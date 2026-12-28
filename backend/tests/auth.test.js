import { describe, it, expect } from "vitest"
import request from "supertest"
import { createApp } from "../src/app.js"
import { signUp, onboardedUser, PASSWORD } from "./helpers.js"
import { upsertStreamUser } from "../src/lib/stream.js"

const app = createApp()

describe("existing auth behaviour (regression guard)", () => {
  it("signs a user up, sets the jwt cookie and creates the Stream user", async () => {
    const { res, user } = await signUp(app, { email: "a@example.com" })
    expect(res.status).toBe(201)
    expect(user.email).toBe("a@example.com")
    expect(user.isOnboarded).toBe(false)
    expect(res.headers["set-cookie"][0]).toMatch(/^jwt=.+; .*HttpOnly/)
    expect(upsertStreamUser).toHaveBeenCalledWith(
      expect.objectContaining({ id: user._id, name: user.fullName })
    )
  })

  it("rejects passwords shorter than 10 characters", async () => {
    const res = await request(app).post("/api/auth/signup")
      .send({ fullName: "A", email: "a@example.com", password: "short" })
    expect(res.status).toBe(400)
  })

  it("rejects a duplicate email", async () => {
    await signUp(app, { email: "dup@example.com" })
    const res = await request(app).post("/api/auth/signup")
      .send({ fullName: "B", email: "dup@example.com", password: PASSWORD })
    expect(res.status).toBe(400)
  })

  it("logs in with the right password and rejects the wrong one", async () => {
    await signUp(app, { email: "login@example.com" })
    const ok = await request(app).post("/api/auth/login").send({ email: "login@example.com", password: PASSWORD })
    expect(ok.status).toBe(200)
    expect(ok.headers["set-cookie"][0]).toMatch(/^jwt=/)
    const bad = await request(app).post("/api/auth/login").send({ email: "login@example.com", password: "wrongpassword1" })
    expect(bad.status).toBe(401)
  })

  it("returns the current user from /loginCheck and 401 without a cookie", async () => {
    const { agent, user } = await signUp(app)
    const me = await agent.get("/api/auth/loginCheck")
    expect(me.status).toBe(200)
    expect(me.body.user._id).toBe(user._id)
    expect((await request(app).get("/api/auth/loginCheck")).status).toBe(401)
  })

  it("logout clears the cookie so the session ends", async () => {
    const { agent } = await signUp(app)
    const out = await agent.post("/api/auth/logout")
    expect(out.status).toBe(200)
    expect((await agent.get("/api/auth/loginCheck")).status).toBe(401)
  })
})

describe("password hashes are never sent to clients", () => {
  it("signup response has no password", async () => {
    const { user } = await signUp(app)
    expect(user).not.toHaveProperty("password")
  })

  it("login response has no password", async () => {
    await signUp(app, { email: "nohash@example.com" })
    const res = await request(app).post("/api/auth/login").send({ email: "nohash@example.com", password: PASSWORD })
    expect(res.body.user).not.toHaveProperty("password")
  })

  it("recommended users expose neither password nor email", async () => {
    const me = await onboardedUser(app)
    await onboardedUser(app)
    const res = await me.agent.get("/api/users")
    expect(res.status).toBe(200)
    expect(res.body).toHaveLength(1)
    expect(res.body[0]).not.toHaveProperty("password")
    expect(res.body[0]).not.toHaveProperty("email")
  })
})

describe("session lifetime", () => {
  it("token expiry matches the 7-day cookie lifetime", async () => {
    const { res } = await signUp(app)
    const cookie = res.headers["set-cookie"][0]
    const token = cookie.match(/^jwt=([^;]+)/)[1]
    const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString())
    expect(payload.exp - payload.iat).toBe(7 * 24 * 60 * 60)
    expect(cookie).toMatch(/Max-Age=604800/)
  })

  it("logout clears the cookie with the same attributes it was set with", async () => {
    const { agent } = await signUp(app)
    const out = await agent.post("/api/auth/logout")
    const cookie = out.headers["set-cookie"][0]
    expect(cookie).toMatch(/^jwt=;/)
    expect(cookie).toMatch(/HttpOnly/)
    expect(cookie).toMatch(/SameSite=Strict/)
  })
})

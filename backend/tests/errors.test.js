import { describe, it, expect } from "vitest"
import request from "supertest"
import jwt from "jsonwebtoken"
import { createApp } from "../src/app.js"
import { onboardedUser, signUp } from "./helpers.js"

const app = createApp()

describe("auth middleware", () => {
  it("returns 401 for a tampered token", async () => {
    const res = await request(app).get("/api/auth/loginCheck").set("Cookie", "jwt=not.a.token")
    expect(res.status).toBe(401)
  })

  it("returns 401 for an expired token", async () => {
    const { user } = await signUp(app)
    const expired = jwt.sign({ userId: user._id, exp: Math.floor(Date.now() / 1000) - 60 }, process.env.JWT_SECRET)
    const res = await request(app).get("/api/auth/loginCheck").set("Cookie", `jwt=${expired}`)
    expect(res.status).toBe(401)
  })

  it("returns 401 for a token signed with another secret", async () => {
    const { user } = await signUp(app)
    const forged = jwt.sign({ userId: user._id }, "other-secret")
    const res = await request(app).get("/api/auth/loginCheck").set("Cookie", `jwt=${forged}`)
    expect(res.status).toBe(401)
  })
})

describe("malformed ids", () => {
  it.each([
    ["post", "/api/users/friend-request/not-an-id"],
    ["put", "/api/users/friend-request/not-an-id/accept"],
  ])("%s %s returns 400", async (method, url) => {
    const { agent } = await onboardedUser(app)
    const res = await agent[method](url)
    expect(res.status).toBe(400)
    expect(res.body).toEqual({ message: "Invalid id" })
  })
})

describe("login validation", () => {
  it("returns 400 when fields are missing", async () => {
    const res = await request(app).post("/api/auth/login").send({ email: "a@example.com" })
    expect(res.status).toBe(400)
  })
})

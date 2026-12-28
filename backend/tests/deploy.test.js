import { describe, it, expect, afterEach } from "vitest"
import request from "supertest"
import { createApp } from "../src/app.js"

const login = (app, ip) =>
  request(app).post("/api/auth/login").set("X-Forwarded-For", ip).send({ email: "x@y.z", password: "wrongpassword" })

describe("health check", () => {
  it("answers without a database round trip", async () => {
    const res = await request(createApp()).get("/api/health")
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ status: "ok" })
  })
})

describe("behind a proxy (TRUST_PROXY)", () => {
  afterEach(() => { delete process.env.TRUST_PROXY })

  it("limits each visitor separately when proxies are trusted", async () => {
    process.env.TRUST_PROXY = "1"
    const app = createApp({ authRateLimit: 1 })
    await login(app, "203.0.113.1")
    expect((await login(app, "203.0.113.1")).status).toBe(429)
    expect((await login(app, "198.51.100.7")).status).not.toBe(429)
  })

  it("supports two proxy hops (Vercel then Render)", async () => {
    process.env.TRUST_PROXY = "2"
    const app = createApp({ authRateLimit: 1 })
    // client, then Vercel's address appended by Render's proxy
    await login(app, "203.0.113.1, 76.76.21.21")
    expect((await login(app, "198.51.100.7, 76.76.21.21")).status).not.toBe(429)
    expect((await login(app, "203.0.113.1, 76.76.21.21")).status).toBe(429)
  })

  it("ignores forwarded addresses by default (regression guard)", async () => {
    const app = createApp({ authRateLimit: 1 })
    await login(app, "203.0.113.1")
    expect((await login(app, "198.51.100.7")).status).toBe(429)
  })
})

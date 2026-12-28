import { describe, it, expect, afterEach } from "vitest"
import request from "supertest"
import { createApp } from "../src/app.js"

const preflight = (app, origin) =>
  request(app).options("/api/auth/login")
    .set("Origin", origin)
    .set("Access-Control-Request-Method", "POST")

describe("CORS", () => {
  afterEach(() => { delete process.env.CLIENT_URL })

  it("allows the local Vite dev server by default (regression guard)", async () => {
    const res = await preflight(createApp(), "http://localhost:5173")
    expect(res.headers["access-control-allow-origin"]).toBe("http://localhost:5173")
    expect(res.headers["access-control-allow-credentials"]).toBe("true")
  })

  it("allows the origin set in CLIENT_URL", async () => {
    process.env.CLIENT_URL = "https://pingmee.example.com"
    const res = await preflight(createApp(), "https://pingmee.example.com")
    expect(res.headers["access-control-allow-origin"]).toBe("https://pingmee.example.com")
  })

  it("does not allow other origins", async () => {
    process.env.CLIENT_URL = "https://pingmee.example.com"
    const res = await preflight(createApp(), "https://evil.example.com")
    // The browser blocks the response because the allowed origin is not the caller's.
    expect(res.headers["access-control-allow-origin"]).not.toBe("https://evil.example.com")
  })
})

describe("security headers", () => {
  it("sets standard security headers", async () => {
    const res = await request(createApp()).get("/api/nothing")
    expect(res.headers["x-content-type-options"]).toBe("nosniff")
    expect(res.headers["x-powered-by"]).toBeUndefined()
  })
})

describe("rate limiting", () => {
  it("limits repeated login attempts", async () => {
    const app = createApp({ authRateLimit: 3 })
    const attempt = () => request(app).post("/api/auth/login").send({ email: "x@example.com", password: "wrongpassword1" })
    for (let i = 0; i < 3; i++) expect((await attempt()).status).toBe(401)
    const blocked = await attempt()
    expect(blocked.status).toBe(429)
    expect(blocked.body).toEqual({ message: "Too many attempts, please try again later" })
  })

  it("does not limit ordinary authenticated requests", async () => {
    const app = createApp({ authRateLimit: 1 })
    for (let i = 0; i < 3; i++) expect((await request(app).get("/api/auth/loginCheck")).status).toBe(401)
  })
})

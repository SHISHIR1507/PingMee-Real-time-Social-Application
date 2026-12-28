import { describe, it, expect } from "vitest"
import request from "supertest"
import { createApp } from "../src/app.js"

describe("app", () => {
  it("returns a JSON 404 for unknown routes", async () => {
    const res = await request(createApp()).get("/api/does-not-exist")
    expect(res.status).toBe(404)
    expect(res.body).toEqual({ message: "Route not found" })
  })

  it("returns a JSON 400 for a malformed JSON body", async () => {
    const res = await request(createApp())
      .post("/api/auth/login")
      .set("Content-Type", "application/json")
      .send('{"email": ')
    expect(res.status).toBe(400)
    expect(res.body).toEqual({ message: "Invalid JSON body" })
  })
})

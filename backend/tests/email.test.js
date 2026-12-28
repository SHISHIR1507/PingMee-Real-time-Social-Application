import { describe, it, expect } from "vitest"
import request from "supertest"
import { createApp } from "../src/app.js"
import { signUp, PASSWORD } from "./helpers.js"
import User from "../src/models/User.model.js"

const app = createApp()

describe("email normalisation", () => {
  it("stores emails trimmed and lower-cased", async () => {
    const { user } = await signUp(app, { email: "  Mixed.Case@Example.COM " })
    expect(user.email).toBe("mixed.case@example.com")
  })

  it("logs in regardless of email case", async () => {
    await signUp(app, { email: "person@example.com" })
    const res = await request(app).post("/api/auth/login").send({ email: " PERSON@example.com", password: PASSWORD })
    expect(res.status).toBe(200)
  })

  it("rejects a second signup that differs only in case", async () => {
    await signUp(app, { email: "same@example.com" })
    const res = await request(app).post("/api/auth/signup")
      .send({ fullName: "B", email: "SAME@example.com", password: PASSWORD })
    expect(res.status).toBe(400)
  })

  it("still logs in a legacy account saved with a mixed-case email", async () => {
    // Create through the model so the password is hashed, then force legacy casing.
    const legacy = await User.create({ fullName: "Legacy", email: "tmp@example.com", password: PASSWORD })
    await User.collection.updateOne({ _id: legacy._id }, { $set: { email: "Legacy@Example.com" } })

    const res = await request(app).post("/api/auth/login").send({ email: "legacy@example.com", password: PASSWORD })
    expect(res.status).toBe(200)
  })
})

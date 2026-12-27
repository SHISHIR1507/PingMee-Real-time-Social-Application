import { describe, it, expect } from "vitest"
import request from "supertest"
import { createApp } from "../src/app.js"
import { signUp, PASSWORD } from "./helpers.js"
import User from "../src/models/User.model.js"
import { upsertStreamUser } from "../src/lib/stream.js"

const app = createApp()

const profile = {
  fullName: "New Name",
  bio: "Hello",
  nativeLanguage: "english",
  learningLanguage: "spanish",
  location: "Paris",
  profilePic: "https://avatar.iran.liara.run/public/5.png",
}

describe("POST /api/auth/onboarding", () => {
  it("saves the profile, marks the user onboarded and syncs Stream (regression guard)", async () => {
    const { agent, user } = await signUp(app)
    const res = await agent.post("/api/auth/onboarding").send(profile)
    expect(res.status).toBe(200)
    expect(res.body.user).toMatchObject({ ...profile, isOnboarded: true })
    expect(res.body.user).not.toHaveProperty("password")
    expect(upsertStreamUser).toHaveBeenLastCalledWith({ id: user._id, name: "New Name", image: profile.profilePic })
  })

  it("reports missing fields (regression guard)", async () => {
    const { agent } = await signUp(app)
    const res = await agent.post("/api/auth/onboarding").send({ fullName: "x" })
    expect(res.status).toBe(400)
    expect(res.body.missingFields).toEqual(["bio", "nativeLanguage", "learningLanguage", "location"])
  })

  it("ignores friends, email, password and isOnboarded sent in the body", async () => {
    const victim = await signUp(app)
    const { agent, user } = await signUp(app, { email: "attacker@example.com" })

    const res = await agent.post("/api/auth/onboarding").send({
      ...profile,
      friends: [victim.user._id],
      email: "changed@example.com",
      password: "plaintext-password",
      isOnboarded: false,
    })

    expect(res.status).toBe(200)
    const saved = await User.findById(user._id)
    expect(saved.friends).toHaveLength(0)
    expect(saved.email).toBe("attacker@example.com")
    expect(saved.isOnboarded).toBe(true)
    const login = await request(app).post("/api/auth/login").send({ email: "attacker@example.com", password: PASSWORD })
    expect(login.status).toBe(200)
  })

  it("keeps the existing picture when profilePic is omitted", async () => {
    const { agent, user } = await signUp(app)
    const { profilePic, ...rest } = profile
    const res = await agent.post("/api/auth/onboarding").send(rest)
    expect(res.status).toBe(200)
    expect(res.body.user.profilePic).toBe(user.profilePic)
  })

  it.each([
    "http://avatar.iran.liara.run/public/5.png",
    "https://evil.example.com/track.png",
    "javascript:alert(1)",
    "not a url",
  ])("rejects profilePic %s", async (profilePic) => {
    const { agent } = await signUp(app)
    const res = await agent.post("/api/auth/onboarding").send({ ...profile, profilePic })
    expect(res.status).toBe(400)
    expect(res.body.message).toBe("Invalid profile picture URL")
  })
})

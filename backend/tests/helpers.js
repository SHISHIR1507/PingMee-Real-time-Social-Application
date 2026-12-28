import request from "supertest"
import User from "../src/models/User.model.js"

let counter = 0

export const PASSWORD = "supersecret123"

// Signs a new user up and returns a supertest agent carrying their cookie.
export async function signUp(app, overrides = {}) {
  counter += 1
  const body = {
    fullName: `User ${counter}`,
    email: `user${counter}@example.com`,
    password: PASSWORD,
    ...overrides,
  }
  const agent = request.agent(app)
  const res = await agent.post("/api/auth/signup").send(body)
  if (res.status !== 201) throw new Error(`signup failed: ${res.status} ${JSON.stringify(res.body)}`)
  return { agent, user: res.body.user, res }
}

// Signs up and marks the user as onboarded with the given profile.
export async function onboardedUser(app, profile = {}) {
  const { agent, user } = await signUp(app)
  await User.findByIdAndUpdate(user._id, {
    isOnboarded: true,
    nativeLanguage: "english",
    learningLanguage: "spanish",
    location: "Earth",
    ...profile,
  })
  return { agent, id: user._id }
}

// Makes two users friends directly in the database.
export async function makeFriends(a, b) {
  await User.findByIdAndUpdate(a, { $addToSet: { friends: b } })
  await User.findByIdAndUpdate(b, { $addToSet: { friends: a } })
}

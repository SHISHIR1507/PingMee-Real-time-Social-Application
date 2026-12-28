import { describe, it, expect } from "vitest"
import { createApp } from "../src/app.js"
import { onboardedUser, makeFriends } from "./helpers.js"
import User from "../src/models/User.model.js"
import FriendRequest from "../src/models/FriendRequest.model.js"

const app = createApp()

const friendIds = async (id) => (await User.findById(id)).friends.map(String)

describe("existing friend flows (regression guard)", () => {
  it("sends a request that shows up as outgoing for the sender and incoming for the recipient", async () => {
    const a = await onboardedUser(app)
    const b = await onboardedUser(app)
    const sent = await a.agent.post(`/api/users/friend-request/${b.id}`)
    expect(sent.status).toBe(200)

    const outgoing = await a.agent.get("/api/users/outgoing-friend-requests")
    expect(outgoing.body.map((r) => r.recipient._id)).toEqual([b.id])

    const incoming = await b.agent.get("/api/users/friend-requests")
    expect(incoming.body.incomingReqs.map((r) => r.sender._id)).toEqual([a.id])
  })

  it("refuses requests to yourself, duplicates and existing friends", async () => {
    const a = await onboardedUser(app)
    const b = await onboardedUser(app)
    const c = await onboardedUser(app)
    expect((await a.agent.post(`/api/users/friend-request/${a.id}`)).status).toBe(400)
    await a.agent.post(`/api/users/friend-request/${b.id}`)
    expect((await a.agent.post(`/api/users/friend-request/${b.id}`)).status).toBe(400)
    expect((await b.agent.post(`/api/users/friend-request/${a.id}`)).status).toBe(400)
    await makeFriends(a.id, c.id)
    expect((await a.agent.post(`/api/users/friend-request/${c.id}`)).status).toBe(400)
  })

  it("accepting makes both users friends; only the recipient may accept", async () => {
    const a = await onboardedUser(app)
    const b = await onboardedUser(app)
    const { body: req } = await a.agent.post(`/api/users/friend-request/${b.id}`)

    expect((await a.agent.put(`/api/users/friend-request/${req._id}/accept`)).status).toBe(403)
    expect((await b.agent.put(`/api/users/friend-request/${req._id}/accept`)).status).toBe(200)

    expect(await friendIds(a.id)).toEqual([b.id])
    expect(await friendIds(b.id)).toEqual([a.id])
    const friends = await a.agent.get("/api/users/friends")
    expect(friends.body.map((f) => f._id)).toEqual([b.id])
  })

  it("returns 404 for an unknown user or request", async () => {
    const a = await onboardedUser(app)
    const missing = "64b7f0f0f0f0f0f0f0f0f0f0"
    expect((await a.agent.post(`/api/users/friend-request/${missing}`)).status).toBe(404)
    expect((await a.agent.put(`/api/users/friend-request/${missing}/accept`)).status).toBe(404)
  })
})

describe("accepted-request notifications", () => {
  it("include the recipient's name and picture so the sender can see who accepted", async () => {
    const a = await onboardedUser(app)
    const b = await onboardedUser(app)
    const { body: req } = await a.agent.post(`/api/users/friend-request/${b.id}`)
    await b.agent.put(`/api/users/friend-request/${req._id}/accept`)

    const res = await a.agent.get("/api/users/friend-requests")
    const [accepted] = res.body.acceptedReqs
    const bUser = await User.findById(b.id)
    expect(accepted.recipient).toMatchObject({ _id: b.id, fullName: bUser.fullName, profilePic: bUser.profilePic })
  })
})

describe("request integrity", () => {
  it("cannot accept a request twice", async () => {
    const a = await onboardedUser(app)
    const b = await onboardedUser(app)
    const { body: req } = await a.agent.post(`/api/users/friend-request/${b.id}`)
    await b.agent.put(`/api/users/friend-request/${req._id}/accept`)
    const again = await b.agent.put(`/api/users/friend-request/${req._id}/accept`)
    expect(again.status).toBe(400)
  })

  it("the database refuses a second request between the same two users, in either direction", async () => {
    const a = await onboardedUser(app)
    const b = await onboardedUser(app)
    await FriendRequest.create({ sender: a.id, recipient: b.id })
    await expect(FriendRequest.create({ sender: a.id, recipient: b.id })).rejects.toThrow(/duplicate key/)
    await expect(FriendRequest.create({ sender: b.id, recipient: a.id })).rejects.toThrow(/duplicate key/)
  })

  it("a request that loses the race returns 400, not 500", async () => {
    const a = await onboardedUser(app)
    const b = await onboardedUser(app)
    const results = await Promise.all([
      a.agent.post(`/api/users/friend-request/${b.id}`),
      b.agent.post(`/api/users/friend-request/${a.id}`),
    ])
    expect(results.map((r) => r.status).sort()).toEqual([200, 400])
    expect(await FriendRequest.countDocuments()).toBe(1)
  })
})

describe("declining, cancelling and unfriending", () => {
  it("the recipient can decline a pending request", async () => {
    const a = await onboardedUser(app)
    const b = await onboardedUser(app)
    const { body: req } = await a.agent.post(`/api/users/friend-request/${b.id}`)
    const res = await b.agent.delete(`/api/users/friend-request/${req._id}`)
    expect(res.status).toBe(200)
    expect(await FriendRequest.countDocuments()).toBe(0)
    expect(await friendIds(a.id)).toEqual([])
  })

  it("the sender can cancel a pending request", async () => {
    const a = await onboardedUser(app)
    const b = await onboardedUser(app)
    const { body: req } = await a.agent.post(`/api/users/friend-request/${b.id}`)
    expect((await a.agent.delete(`/api/users/friend-request/${req._id}`)).status).toBe(200)
    expect(await FriendRequest.countDocuments()).toBe(0)
  })

  it("nobody else can delete a request, and accepted requests cannot be deleted", async () => {
    const a = await onboardedUser(app)
    const b = await onboardedUser(app)
    const c = await onboardedUser(app)
    const { body: req } = await a.agent.post(`/api/users/friend-request/${b.id}`)
    expect((await c.agent.delete(`/api/users/friend-request/${req._id}`)).status).toBe(403)
    await b.agent.put(`/api/users/friend-request/${req._id}/accept`)
    expect((await b.agent.delete(`/api/users/friend-request/${req._id}`)).status).toBe(400)
  })

  it("unfriending removes both sides and allows a fresh request later", async () => {
    const a = await onboardedUser(app)
    const b = await onboardedUser(app)
    const { body: req } = await a.agent.post(`/api/users/friend-request/${b.id}`)
    await b.agent.put(`/api/users/friend-request/${req._id}/accept`)

    const res = await a.agent.delete(`/api/users/friends/${b.id}`)
    expect(res.status).toBe(200)
    expect(await friendIds(a.id)).toEqual([])
    expect(await friendIds(b.id)).toEqual([])
    expect((await b.agent.post(`/api/users/friend-request/${a.id}`)).status).toBe(200)
  })

  it("unfriending someone who is not a friend returns 400", async () => {
    const a = await onboardedUser(app)
    const b = await onboardedUser(app)
    expect((await a.agent.delete(`/api/users/friends/${b.id}`)).status).toBe(400)
    expect((await a.agent.delete(`/api/users/friends/nope`)).status).toBe(400)
  })
})

describe("recommended users", () => {
  it("excludes yourself, friends, people not onboarded and people who already sent you a request", async () => {
    const me = await onboardedUser(app)
    const friend = await onboardedUser(app)
    const requester = await onboardedUser(app)
    const stranger = await onboardedUser(app)
    const notOnboarded = await onboardedUser(app, { isOnboarded: false })
    await makeFriends(me.id, friend.id)
    await requester.agent.post(`/api/users/friend-request/${me.id}`)

    const res = await me.agent.get("/api/users")
    expect(res.body.map((u) => u._id)).toEqual([stranger.id])
    expect(notOnboarded).toBeTruthy()
  })

  it("still lists people you sent a request to, so the UI can show 'Request Sent'", async () => {
    const me = await onboardedUser(app)
    const other = await onboardedUser(app)
    await me.agent.post(`/api/users/friend-request/${other.id}`)
    const res = await me.agent.get("/api/users")
    expect(res.body.map((u) => u._id)).toEqual([other.id])
  })

  it("ranks the best language-exchange partners first", async () => {
    const me = await onboardedUser(app, { nativeLanguage: "english", learningLanguage: "spanish" })
    const unrelated = await onboardedUser(app, { nativeLanguage: "german", learningLanguage: "french" })
    const speaksSpanish = await onboardedUser(app, { nativeLanguage: "spanish", learningLanguage: "french" })
    const perfect = await onboardedUser(app, { nativeLanguage: "spanish", learningLanguage: "english" })

    const res = await me.agent.get("/api/users")
    expect(res.body.map((u) => u._id)).toEqual([perfect.id, speaksSpanish.id, unrelated.id])
  })

  it("pages results with ?limit and ?page, capping limit at 50", async () => {
    const me = await onboardedUser(app)
    const others = []
    for (let i = 0; i < 3; i++) others.push((await onboardedUser(app)).id)

    const page1 = await me.agent.get("/api/users?limit=2&page=1")
    const page2 = await me.agent.get("/api/users?limit=2&page=2")
    expect(page1.body).toHaveLength(2)
    expect(page2.body).toHaveLength(1)
    expect([...page1.body, ...page2.body].map((u) => u._id).sort()).toEqual(others.sort())

    const capped = await me.agent.get("/api/users?limit=1000")
    expect(capped.status).toBe(200)
  })
})

import { describe, it, expect } from "vitest"
import { createApp } from "../src/app.js"
import { onboardedUser, makeFriends, signUp } from "./helpers.js"
import { generateStreamToken, ensureDirectChannel, upsertStreamUser } from "../src/lib/stream.js"
import { vi } from "vitest"

const app = createApp()
const pair = (a, b) => [a, b].sort().join("-")

describe("GET /api/chat/token", () => {
  it("returns a token for the logged-in user (regression guard)", async () => {
    const { agent, id } = await onboardedUser(app)
    const res = await agent.get("/api/chat/token")
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ token: `stream-token-${id}` })
  })

  it("returns 500 when Stream cannot create a token", async () => {
    vi.mocked(generateStreamToken).mockImplementationOnce(() => { throw new Error("no secret") })
    const { agent } = await onboardedUser(app)
    const res = await agent.get("/api/chat/token")
    expect(res.status).toBe(500)
    expect(res.body.token).toBeUndefined()
  })
})

describe("signup when Stream is down", () => {
  it("still creates the account", async () => {
    vi.mocked(upsertStreamUser).mockRejectedValueOnce(new Error("stream down"))
    const { res } = await signUp(app)
    expect(res.status).toBe(201)
  })
})

describe("POST /api/chat/channel/:id", () => {
  it("creates the direct channel with a friend and returns its id", async () => {
    const a = await onboardedUser(app)
    const b = await onboardedUser(app)
    await makeFriends(a.id, b.id)
    const res = await a.agent.post(`/api/chat/channel/${b.id}`)
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ channelId: pair(a.id, b.id) })
    expect(ensureDirectChannel).toHaveBeenCalledWith(a.id, b.id, pair(a.id, b.id))
  })

  it("refuses to open a channel with someone who is not a friend", async () => {
    const a = await onboardedUser(app)
    const b = await onboardedUser(app)
    const res = await a.agent.post(`/api/chat/channel/${b.id}`)
    expect(res.status).toBe(403)
    expect(ensureDirectChannel).not.toHaveBeenCalled()
  })

  it("rejects an invalid id", async () => {
    const a = await onboardedUser(app)
    expect((await a.agent.post(`/api/chat/channel/xyz`)).status).toBe(400)
  })
})

describe("GET /api/chat/call/:callId", () => {
  it("allows a call between two friends", async () => {
    const a = await onboardedUser(app)
    const b = await onboardedUser(app)
    await makeFriends(a.id, b.id)
    const res = await b.agent.get(`/api/chat/call/${pair(a.id, b.id)}`)
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ allowed: true })
  })

  it("refuses a call the user is not part of", async () => {
    const a = await onboardedUser(app)
    const b = await onboardedUser(app)
    const outsider = await onboardedUser(app)
    await makeFriends(a.id, b.id)
    expect((await outsider.agent.get(`/api/chat/call/${pair(a.id, b.id)}`)).status).toBe(403)
  })

  it("refuses a call with someone who is no longer a friend", async () => {
    const a = await onboardedUser(app)
    const b = await onboardedUser(app)
    expect((await a.agent.get(`/api/chat/call/${pair(a.id, b.id)}`)).status).toBe(403)
  })

  it("refuses made-up call ids", async () => {
    const a = await onboardedUser(app)
    expect((await a.agent.get(`/api/chat/call/anything`)).status).toBe(403)
  })
})

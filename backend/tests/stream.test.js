import { describe, it, expect, vi, beforeEach } from "vitest"

// Exercise the real wrapper module against a fake Stream SDK.
vi.unmock("../src/lib/stream.js")

const fakeClient = {
  upsertUsers: vi.fn(),
  createToken: vi.fn(),
  channel: vi.fn(),
}
vi.mock("stream-chat", () => ({ StreamChat: { getInstance: () => fakeClient } }))

const { upsertStreamUser, generateStreamToken, ensureDirectChannel } = await import("../src/lib/stream.js")

beforeEach(() => vi.resetAllMocks())

describe("stream wrapper", () => {
  it("returns the token from Stream", () => {
    fakeClient.createToken.mockReturnValue("tok")
    expect(generateStreamToken("abc")).toBe("tok")
    expect(fakeClient.createToken).toHaveBeenCalledWith("abc")
  })

  it("rethrows token errors instead of returning undefined", () => {
    fakeClient.createToken.mockImplementation(() => { throw new Error("no secret") })
    expect(() => generateStreamToken("abc")).toThrow("no secret")
  })

  it("rethrows upsert errors so callers can decide what to do", async () => {
    fakeClient.upsertUsers.mockRejectedValue(new Error("stream down"))
    await expect(upsertStreamUser({ id: "a" })).rejects.toThrow("stream down")
  })

  it("creates the two-person channel on the server, owned by the requesting user", async () => {
    const create = vi.fn().mockResolvedValue({})
    fakeClient.channel.mockReturnValue({ create })
    await ensureDirectChannel("bbb", "aaa", "aaa-bbb")
    expect(fakeClient.channel).toHaveBeenCalledWith("messaging", "aaa-bbb", {
      members: ["bbb", "aaa"],
      created_by_id: "bbb",
    })
    expect(create).toHaveBeenCalled()
  })
})

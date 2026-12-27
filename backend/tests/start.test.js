import { describe, it, expect, vi } from "vitest"
import { startServer } from "../src/start.js"

describe("startServer", () => {
  it("connects to the database before it starts listening", async () => {
    const calls = []
    const app = { listen: vi.fn((port, cb) => { calls.push("listen"); cb?.() }) }
    const connect = vi.fn(async () => { calls.push("connect") })

    await startServer({ app, connect, port: 1234 })

    expect(calls).toEqual(["connect", "listen"])
    expect(app.listen).toHaveBeenCalledWith(1234, expect.any(Function))
  })

  it("does not listen when the database connection fails", async () => {
    const app = { listen: vi.fn() }
    const connect = vi.fn(async () => { throw new Error("db down") })

    await expect(startServer({ app, connect, port: 1234 })).rejects.toThrow("db down")
    expect(app.listen).not.toHaveBeenCalled()
  })
})

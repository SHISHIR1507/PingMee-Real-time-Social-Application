import { beforeAll, afterAll, afterEach, vi } from "vitest"
import mongoose from "mongoose"
import { MongoMemoryServer } from "mongodb-memory-server"

process.env.JWT_SECRET = "test-secret"
process.env.NODE_ENV = "test"
// Tests sign many users up from one address; the limiter has its own test.
process.env.AUTH_RATE_LIMIT = "10000"

// Stream is a paid external service: replace it with spies in every test.
vi.mock("../src/lib/stream.js", () => ({
  upsertStreamUser: vi.fn(async (userData) => userData),
  generateStreamToken: vi.fn((userId) => `stream-token-${userId}`),
  ensureDirectChannel: vi.fn(async () => {}),
}))

let mongo

beforeAll(async () => {
  mongo = await MongoMemoryServer.create()
  await mongoose.connect(mongo.getUri())
  await Promise.all(Object.values(mongoose.models).map((m) => m.syncIndexes()))
})

afterEach(async () => {
  vi.clearAllMocks()
  const collections = await mongoose.connection.db.collections()
  await Promise.all(collections.map((c) => c.deleteMany({})))
})

afterAll(async () => {
  await mongoose.disconnect()
  await mongo.stop()
})

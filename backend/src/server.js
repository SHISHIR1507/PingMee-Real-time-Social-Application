import dotenv from "dotenv"
dotenv.config()

const { default: connectDB } = await import("./lib/database.js")
const { createApp } = await import("./app.js")
const { startServer } = await import("./start.js")

const PORT = process.env.PORT || 5005

try {
  await startServer({ app: createApp(), connect: connectDB, port: PORT })
} catch (error) {
  console.error("Failed to start server:", error)
  process.exit(1)
}

import express from "express"
import cookieParser from "cookie-parser"
import cors from "cors"
import helmet from "helmet"
import { rateLimit } from "express-rate-limit"

import authRoutes from "./routes/auth.route.js"
import userRoutes from "./routes/user.route.js"
import chatRoutes from "./routes/chat.route.js"

const FIFTEEN_MINUTES = 15 * 60 * 1000

// TRUST_PROXY: how many proxies sit in front of the app ("1" on Render,
// "2" when Vercel forwards /api to Render). Unset means none, so forwarded
// addresses can't be spoofed to dodge the rate limit.
const trustProxySetting = (value) => {
  if (!value) return false
  if (/^\d+$/.test(value)) return Number(value)
  if (value === "true") return true
  return value // a list of trusted addresses or subnets
}

export function createApp({
  authRateLimit = Number(process.env.AUTH_RATE_LIMIT) || 20,
} = {}) {
  const app = express()
  app.set("trust proxy", trustProxySetting(process.env.TRUST_PROXY))

  app.use(helmet())
  app.use(
    cors({
      origin: process.env.CLIENT_URL || "http://localhost:5173",
      credentials: true,
    })
  )

  // Slow down password guessing and mass sign-ups.
  const authLimiter = rateLimit({
    windowMs: FIFTEEN_MINUTES,
    limit: authRateLimit,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { message: "Too many attempts, please try again later" },
  })
  app.use(["/api/auth/login", "/api/auth/signup"], authLimiter)

  app.use(express.json())
  app.use(cookieParser())

  app.get("/api/health", (req, res) => res.json({ status: "ok" }))

  app.use("/api/auth", authRoutes)
  app.use("/api/users", userRoutes)
  app.use("/api/chat", chatRoutes)

  app.use((req, res) => {
    res.status(404).json({ message: "Route not found" })
  })

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") {
      return res.status(400).json({ message: "Invalid JSON body" })
    }
    console.error("Unhandled error:", err)
    res.status(err.status || 500).json({ message: "Internal server error" })
  })

  return app
}

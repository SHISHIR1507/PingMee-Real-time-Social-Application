import express from "express"

import { protectRoute } from "../middlewares/auth.middleware.js"
import { validateId } from "../middlewares/validateId.middleware.js"
import { getStreamToken, openDirectChannel, authorizeCall } from "../controllers/chat.controllers.js"

const router = express.Router()
router.use(protectRoute)

router.get("/token", getStreamToken)
router.post("/channel/:id", validateId, openDirectChannel)
router.get("/call/:callId", authorizeCall)

export default router

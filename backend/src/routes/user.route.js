import express from "express"
import { protectRoute } from "../middlewares/auth.middleware.js"
import { validateId } from "../middlewares/validateId.middleware.js"
import {
    getMyFriends,
    getRecommendedUsers,
    sendFriendRequest,
    acceptFriendRequest,
    deleteFriendRequest,
    removeFriend,
    getFriendRequests,
    getOutGoingFriendRequest,
} from "../controllers/user.controllers.js"

const router = express.Router()

router.use(protectRoute)

router.get("/", getRecommendedUsers)
router.get("/friends", getMyFriends)
router.delete("/friends/:id", validateId, removeFriend)
router.post("/friend-request/:id", validateId, sendFriendRequest)
router.put("/friend-request/:id/accept", validateId, acceptFriendRequest)
router.delete("/friend-request/:id", validateId, deleteFriendRequest)
router.get("/friend-requests", getFriendRequests)
router.get("/outgoing-friend-requests", getOutGoingFriendRequest)

export default router

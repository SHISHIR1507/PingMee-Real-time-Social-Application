import mongoose from "mongoose";
import { generateStreamToken, ensureDirectChannel } from "../lib/stream.js";
import { pairKey } from "../models/FriendRequest.model.js";

const isFriend = (user, otherId) => user.friends.some((f) => f.toString() === otherId)

const getStreamToken=async(req,res)=>{
    try {
        const token=generateStreamToken(req.user.id)
        res.status(200).json({token})
    } catch (error) {
        console.error("Error fetching Stream token:", error.message);
        res.status(500).json({message:"Internal server error"})
    }
}

const openDirectChannel=async(req,res)=>{
    try {
        const friendId=req.params.id
        if(!isFriend(req.user, friendId)){
            return res.status(403).json({message:"You can only chat with friends"})
        }
        const channelId=pairKey(req.user.id, friendId)
        await ensureDirectChannel(req.user.id, friendId, channelId)
        res.status(200).json({channelId})
    } catch (error) {
        console.error("Error opening chat channel:", error.message);
        res.status(500).json({message:"Internal server error"})
    }
}

// A call id is the channel id of two friends: "<idA>-<idB>", sorted.
const authorizeCall=(req,res)=>{
    const ids=req.params.callId.split("-")
    const me=req.user.id
    const valid = ids.length===2
        && ids.every((id)=>mongoose.isValidObjectId(id))
        && pairKey(ids[0], ids[1])===req.params.callId
        && ids.includes(me)
    const otherId = valid ? ids.find((id)=>id!==me) : null
    if(!valid || !otherId || !isFriend(req.user, otherId)){
        return res.status(403).json({message:"You are not allowed to join this call"})
    }
    res.status(200).json({allowed:true})
}

export {getStreamToken, openDirectChannel, authorizeCall}

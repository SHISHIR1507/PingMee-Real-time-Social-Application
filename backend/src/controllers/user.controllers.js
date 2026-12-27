import mongoose from "mongoose";
import User from "../models/User.model.js";
import FriendRequest from "../models/FriendRequest.model.js";

const PUBLIC_PROFILE = "fullName profilePic nativeLanguage learningLanguage location";
const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 50;

const toPositiveInt = (value, fallback) => {
    const n = Number.parseInt(value, 10);
    return Number.isFinite(n) && n > 0 ? n : fallback;
};

const getRecommendedUsers=async(req,res)=>{
    try {
        const currentUser=req.user
        const limit = Math.min(toPositiveInt(req.query.limit, DEFAULT_PAGE_SIZE), MAX_PAGE_SIZE)
        const page = toPositiveInt(req.query.page, 1)

        // People who already asked to be my friend are handled on the notifications page.
        const incoming = await FriendRequest.find({ recipient: currentUser._id, status: "pending" }).select("sender")
        const excluded = [currentUser._id, ...currentUser.friends, ...incoming.map((r) => r.sender)]

        const recommendedUsers = await User.aggregate([
            { $match: { _id: { $nin: excluded }, isOnboarded: true } },
            {
                // Best partners speak what I learn and learn what I speak.
                $addFields: {
                    matchScore: {
                        $add: [
                            { $cond: [{ $and: [
                                { $ne: [currentUser.learningLanguage, ""] },
                                { $eq: ["$nativeLanguage", currentUser.learningLanguage] },
                            ] }, 2, 0] },
                            { $cond: [{ $and: [
                                { $ne: [currentUser.nativeLanguage, ""] },
                                { $eq: ["$learningLanguage", currentUser.nativeLanguage] },
                            ] }, 1, 0] },
                        ],
                    },
                },
            },
            { $sort: { matchScore: -1, _id: 1 } },
            { $skip: (page - 1) * limit },
            { $limit: limit },
            { $project: { password: 0, email: 0, matchScore: 0 } },
        ])
        res.status(200).json(recommendedUsers)

    } catch (error) {
        console.error("Error fetching users:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}
const getMyFriends=async(req,res)=>{
    try {
        const user=await User.findById(req.user.id).populate("friends", PUBLIC_PROFILE)
        res.status(200).json(user.friends)
    } catch (error) {
        console.error("Error fetching friends:", error);
        res.status(500).json({ message: "Internal server error" });
    }

}
const sendFriendRequest=async(req,res)=>{
    try {
        const myId=req.user.id
        const {id:recipientId}=req.params

        if(myId===recipientId){
            return res.status(400).json({message:"You cannot send friend request to yourself"})
        }
        const recipient=await User.findById(recipientId)
        if(!recipient){
            return res.status(404).json({message:"User not found"})
        }
        if(recipient.friends.includes(myId)){
            return res.status(400).json({message:"You are already friends"})
        }
        const existingRequest=await FriendRequest.findOne({
            $or:[
                {sender: myId, recipient: recipientId},
                {sender: recipientId, recipient: myId}
            ]
        })
        if(existingRequest){
            return res.status(400).json({message:"Friend request already exists"})
        }
        const friendRequest=new FriendRequest({
            sender: myId,
            recipient: recipientId,
        })
        await friendRequest.save()
        res.status(200).json(friendRequest)

    } catch (error) {
        if (error.code === 11000) {
            // Another request between the same two users was saved first.
            return res.status(400).json({message:"Friend request already exists"})
        }
        console.error("Error sending friend request:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
}
const acceptFriendRequest=async(req,res)=>{
    try {
        const {id:requestId}=req.params
        const friendRequest=await FriendRequest.findById(requestId)

        if(!friendRequest){
            return res.status(404).json({message:"Friend request not found"})
        }

        // Only recipient can accept the friend request
        if(friendRequest.recipient.toString()!==req.user.id){
            return res.status(403).json({message:"You are not authorized to accept this friend request"})
        }

        // Flip pending -> accepted in one atomic step so a request is only accepted once.
        const claimed = await FriendRequest.findOneAndUpdate(
            { _id: requestId, status: "pending" },
            { status: "accepted" },
            { new: true }
        )
        if(!claimed){
            return res.status(400).json({message:"Friend request is no longer pending"})
        }

        // Update both users' friends lists ($addToSet is safe to repeat)
        await User.bulkWrite([
            { updateOne: { filter: { _id: claimed.sender }, update: { $addToSet: { friends: claimed.recipient } } } },
            { updateOne: { filter: { _id: claimed.recipient }, update: { $addToSet: { friends: claimed.sender } } } },
        ])

        res.status(200).json({message:"Friend request accepted"})
    } catch (error) {
        console.error("Error accepting friend request:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}
// The recipient declines, or the sender cancels, a pending request.
const deleteFriendRequest=async(req,res)=>{
    try {
        const friendRequest=await FriendRequest.findById(req.params.id)
        if(!friendRequest){
            return res.status(404).json({message:"Friend request not found"})
        }
        const me=req.user.id
        if(friendRequest.sender.toString()!==me && friendRequest.recipient.toString()!==me){
            return res.status(403).json({message:"You are not part of this friend request"})
        }
        if(friendRequest.status!=="pending"){
            return res.status(400).json({message:"Only pending requests can be removed"})
        }
        await FriendRequest.deleteOne({ _id: friendRequest._id, status: "pending" })
        res.status(200).json({message:"Friend request removed"})
    } catch (error) {
        console.error("Error removing friend request:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}
const removeFriend=async(req,res)=>{
    try {
        const me=req.user._id
        const friendId=new mongoose.Types.ObjectId(req.params.id)
        if(!req.user.friends.some((f)=>f.equals(friendId))){
            return res.status(400).json({message:"This user is not your friend"})
        }
        await User.bulkWrite([
            { updateOne: { filter: { _id: me }, update: { $pull: { friends: friendId } } } },
            { updateOne: { filter: { _id: friendId }, update: { $pull: { friends: me } } } },
        ])
        // Clear the old request so either user can send a new one.
        await FriendRequest.deleteMany({
            $or:[
                {sender: me, recipient: friendId},
                {sender: friendId, recipient: me},
            ]
        })
        res.status(200).json({message:"Friend removed"})
    } catch (error) {
        console.error("Error removing friend:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}
const getFriendRequests=async(req,res)=>{
    try {
        const incomingReqs=await FriendRequest.find({
            recipient:req.user.id,
            status:"pending"
        }).populate("sender", PUBLIC_PROFILE)

        // Requests I sent that were accepted: show who accepted them.
        const acceptedReqs=await FriendRequest.find({
            sender:req.user.id,
            status:"accepted"
        }).populate("recipient","fullName profilePic location")

        res.status(200).json({incomingReqs,acceptedReqs})
    } catch (error) {
        console.log("Error fetching friend requests:",error.message)
        res.status(500).json({message:"Internal server error"})
    }
}
const getOutGoingFriendRequest=async(req,res)=>{
    try {
        const outgoingReqs=await FriendRequest.find({
            sender:req.user.id,
            status:"pending"
        }).populate("recipient", PUBLIC_PROFILE)
        res.status(200).json(outgoingReqs)
    } catch (error) {
        console.log("Error fetching outgoing friend requests:",error.message)
        res.status(500).json({message:"Internal server error"})
    }
}

export {getRecommendedUsers,getMyFriends,sendFriendRequest,acceptFriendRequest,deleteFriendRequest,removeFriend,getFriendRequests,getOutGoingFriendRequest}

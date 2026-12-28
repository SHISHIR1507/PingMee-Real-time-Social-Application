import {StreamChat} from 'stream-chat';
import dotenv from 'dotenv';
dotenv.config();

const apiKey = process.env.STREAM_API_KEY;
const apiSecret = process.env.STREAM_API_SECRET;

if (!apiKey || !apiSecret) {
    console.error("Stream API key or Secret key is missing")
}

const streamClient = StreamChat.getInstance(apiKey, apiSecret);

// These helpers throw on failure: callers decide whether the error is fatal.
export const upsertStreamUser = async (userData) => {
    await streamClient.upsertUsers([userData]);
    return userData;
}

export const generateStreamToken = (userId) => {
    return streamClient.createToken(userId.toString());
}

// Creates (or reuses) the one-to-one channel. Done on the server so that
// only friends can get a channel.
export const ensureDirectChannel = async (userId, friendId, channelId) => {
    const channel = streamClient.channel("messaging", channelId, {
        members: [userId, friendId],
        created_by_id: userId,
    });
    await channel.create();
}

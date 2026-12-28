import axiosInstance from "./axios";

export const signup=async(signupData) => {
    const response = await axiosInstance.post("/auth/signup", signupData);
    return response.data;
}
export const login=async(loginData) => {
    const response = await axiosInstance.post("/auth/login", loginData);
    return response.data;
}
export const logout=async() => {
    const response = await axiosInstance.post("/auth/logout");
    return response.data;
}
export const getAuthUser=async () => {
      try {
        const response = await axiosInstance.get('/auth/loginCheck');
        return response.data;
      } catch (error) {
        // Not logged in is a normal answer; anything else is a real failure.
        if (error?.response?.status === 401) return null;
        throw error;
      }
}
export const completeOnboarding=async(userData) => {
    const response = await axiosInstance.post("/auth/onboarding", userData);
    return response.data;
}
export const getUserFriends=async() => {
    const response = await axiosInstance.get("/users/friends");
    return response.data;
}
export const getRecommendedUsers=async() => {
    const response = await axiosInstance.get("/users");
    return response.data;
}
export const getOutgoingFriendReqs=async() => {
    const response = await axiosInstance.get("/users/outgoing-friend-requests");
    return response.data;
}
export const sendFriendRequest=async(userId) => {
    const response = await axiosInstance.post(`/users/friend-request/${userId}`);
    return response.data;
}
export const getFriendRequests=async() => {
    const response = await axiosInstance.get("/users/friend-requests");
    return response.data;
}
export const acceptFriendRequest=async(requestId) => {
    const response = await axiosInstance.put(`/users/friend-request/${requestId}/accept`);
    return response.data;
}
export const getStreamToken=async() => {
    const response = await axiosInstance.get("/chat/token");
    return response.data;
}
// Declines (recipient) or cancels (sender) a pending friend request.
export const deleteFriendRequest=async(requestId) => {
    const response = await axiosInstance.delete(`/users/friend-request/${requestId}`);
    return response.data;
}
export const removeFriend=async(friendId) => {
    const response = await axiosInstance.delete(`/users/friends/${friendId}`);
    return response.data;
}
// Asks the server to create the chat channel with a friend; returns { channelId }.
export const openChatChannel=async(friendId) => {
    const response = await axiosInstance.post(`/chat/channel/${friendId}`);
    return response.data;
}
export const authorizeCall=async(callId) => {
    const response = await axiosInstance.get(`/chat/call/${callId}`);
    return response.data;
}

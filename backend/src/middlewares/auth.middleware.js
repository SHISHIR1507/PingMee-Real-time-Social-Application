import jwt from "jsonwebtoken";
import User from "../models/User.model.js";

const unauthorized = (res) => res.status(401).json({ message: "Unauthorized access" });

export const protectRoute = async (req, res, next) => {
    const token = req.cookies.jwt;
    if (!token) return unauthorized(res);

    let decoded;
    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
        // Expired, tampered or wrongly signed token.
        return unauthorized(res);
    }

    try {
        const user = await User.findById(decoded.userId).select("-password");
        if (!user) return unauthorized(res);

        req.user = user;
        next();
    } catch (error) {
        console.error("Error in protectRoute middleware:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

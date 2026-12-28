import jwt from "jsonwebtoken";

const SESSION_SECONDS = 7 * 24 * 60 * 60;

const cookieOptions = () => ({
    httpOnly: true, // not readable from JavaScript
    sameSite: "strict", // not sent on cross-site requests
    secure: process.env.NODE_ENV === "production", // HTTPS only in production
});

export const startSession = (res, userId) => {
    const token = jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: SESSION_SECONDS });
    res.cookie("jwt", token, { ...cookieOptions(), maxAge: SESSION_SECONDS * 1000 });
};

export const endSession = (res) => {
    res.clearCookie("jwt", cookieOptions());
};

import mongoose from "mongoose";

// Rejects requests whose :id route parameter is not a valid ObjectId.
export const validateId = (req, res, next) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: "Invalid id" });
    }
    next();
};

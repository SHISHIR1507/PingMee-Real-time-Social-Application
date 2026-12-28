import mongoose from "mongoose";

const friendRequestSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "accepted"],
      default: "pending",
    },
    // The two user ids, sorted: the same for A->B and B->A.
    pair: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

export const pairKey = (a, b) => [String(a), String(b)].sort().join("-");

friendRequestSchema.pre("validate", function (next) {
  this.pair = pairKey(this.sender, this.recipient);
  next();
});

// At most one request between two users. Requests saved before `pair` existed are left out.
friendRequestSchema.index(
  { pair: 1 },
  { unique: true, partialFilterExpression: { pair: { $exists: true } } }
);

const FriendRequest = mongoose.model("FriendRequest", friendRequestSchema);

export default FriendRequest;

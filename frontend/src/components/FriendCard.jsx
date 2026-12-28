import { Link } from "react-router";
import { motion } from "motion/react";
import { MessageCircleIcon, UserMinusIcon } from "lucide-react";
import Avatar from "./Avatar";
import TiltCard from "./fx/TiltCard";
import LangBridge from "./LangBridge";
import { rise } from "../lib/motion";

const FriendCard = ({ friend, onRemove, isRemoving = false }) => (
  <motion.div variants={rise} layout>
    <TiltCard className="card ring-soft h-full overflow-hidden bg-base-200">
      <div className="flex h-full flex-col gap-4 p-5">
        <div className="flex items-center gap-3">
          <span className="relative">
            <Avatar src={friend.profilePic} alt={friend.fullName} className="size-14 rounded-2xl object-cover" />
            <span className="absolute -bottom-1 -right-1 grid size-5 place-items-center rounded-full bg-primary text-primary-content ring-4 ring-base-200">
              <MessageCircleIcon className="size-3" aria-hidden="true" />
            </span>
          </span>
          <div className="min-w-0">
            <h3 className="truncate text-lg font-bold">{friend.fullName}</h3>
            {friend.location && <p className="truncate text-xs opacity-60">{friend.location}</p>}
          </div>
        </div>

        <LangBridge native={friend.nativeLanguage} learning={friend.learningLanguage} className="flex-wrap" />

        <div className="mt-auto flex">
          <Link to={`/chat/${friend._id}`} className="btn btn-primary flex-1 gap-2">
            <MessageCircleIcon className="size-4" aria-hidden="true" />
            Message
          </Link>
        </div>

        {onRemove && (
          <button
            className="btn btn-ghost btn-sm gap-2 self-start rounded-full text-xs opacity-60 hover:text-error hover:opacity-100"
            onClick={() => onRemove(friend._id)}
            disabled={isRemoving}
            aria-label={`Remove ${friend.fullName}`}
          >
            <UserMinusIcon className="size-3.5" aria-hidden="true" />
            Remove friend
          </button>
        )}
      </div>
    </TiltCard>
  </motion.div>
);

export default FriendCard;

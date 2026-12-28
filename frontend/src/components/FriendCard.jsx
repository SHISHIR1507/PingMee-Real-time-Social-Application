import { capitalize } from "../lib/format";
import { Link } from "react-router";
import Avatar from "./Avatar";
import LanguageFlag from "./LanguageFlag";

const FriendCard = ({ friend, onRemove, isRemoving = false }) => {
  return (
    <div className="card bg-base-200 hover:shadow-md transition-shadow">
      <div className="card-body p-4">
        {/* USER INFO */}
        <div className="flex items-center gap-3 mb-3">
          <div className="avatar size-12">
            <Avatar src={friend.profilePic} alt={friend.fullName} />
          </div>
          <h3 className="font-semibold truncate">{friend.fullName}</h3>
        </div>

        <div className="flex flex-wrap gap-1.5 mb-3">
          <span className="badge badge-secondary text-xs">
            <LanguageFlag language={friend.nativeLanguage} />
            Native: {capitalize(friend.nativeLanguage)}
          </span>
          <span className="badge badge-outline text-xs">
            <LanguageFlag language={friend.learningLanguage} />
            Learning: {capitalize(friend.learningLanguage)}
          </span>
        </div>

        <Link to={`/chat/${friend._id}`} className="btn btn-outline w-full">
          Message
        </Link>

        {onRemove && (
          <button
            className="btn btn-ghost btn-sm w-full mt-2"
            onClick={() => onRemove(friend._id)}
            disabled={isRemoving}
            aria-label={`Remove ${friend.fullName}`}
          >
            Remove friend
          </button>
        )}
      </div>
    </div>
  );
};
export default FriendCard;

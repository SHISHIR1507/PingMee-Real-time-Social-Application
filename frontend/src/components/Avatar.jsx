export const AVATAR_FALLBACK = "/avatar-placeholder.svg";

// A profile picture that falls back to a local image if the remote one fails.
const Avatar = ({ src, alt, className }) => (
  <img
    src={src || AVATAR_FALLBACK}
    alt={alt}
    className={className}
    onError={(e) => {
      if (!e.currentTarget.src.endsWith(AVATAR_FALLBACK)) e.currentTarget.src = AVATAR_FALLBACK;
    }}
  />
);

export default Avatar;

// The app only hands out avatars from this service (see signup and onboarding).
const ALLOWED_HOSTS = ["avatar.iran.liara.run"];

export const isAllowedProfilePic = (value) => {
    if (typeof value !== "string") return false;
    try {
        const url = new URL(value);
        return url.protocol === "https:" && ALLOWED_HOSTS.includes(url.hostname);
    } catch {
        return false;
    }
};

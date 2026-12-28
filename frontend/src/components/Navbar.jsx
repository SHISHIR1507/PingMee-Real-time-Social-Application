import { Link, useLocation } from "react-router";
import Avatar from "./Avatar";
import useAuthUser from "../hooks/useAuthUser";
import useLogout from "../hooks/useLogout";
import { BellIcon, GhostIcon, HomeIcon, LogOutIcon, UsersIcon } from "lucide-react";
import ThemeSelector from "./ThemeSelector.jsx";

const Navbar = () => {
  const { authUser } = useAuthUser();
  const location = useLocation();
  const isChatPage = location.pathname?.startsWith("/chat");
  const { logoutMutation, isPending } = useLogout();

  return (
    <nav className="bg-base-200 border-b border-base-300 sticky top-0 z-30 h-16 flex items-center">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-end w-full">
          {/* LOGO - ONLY IN THE CHAT PAGE */}
          {isChatPage && (
            <div className="pl-5">
              <Link to="/" className="flex items-center gap-2.5">
                <GhostIcon className="size-9 text-primary" aria-hidden="true" />
                <span className="text-3xl font-bold font-mono bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary  tracking-wider">
                  Ping Mee
                </span>
              </Link>
            </div>
          )}

          {/* NAVIGATION FOR SCREENS WITHOUT THE SIDEBAR */}
          <nav aria-label="Mobile" className="flex items-center gap-1 lg:hidden">
            <Link to="/" className="btn btn-ghost btn-circle" aria-label="Home">
              <HomeIcon className="h-6 w-6 text-base-content opacity-70" aria-hidden="true" />
            </Link>
            <Link to="/friends" className="btn btn-ghost btn-circle" aria-label="Friends">
              <UsersIcon className="h-6 w-6 text-base-content opacity-70" aria-hidden="true" />
            </Link>
          </nav>

          <div className="flex items-center gap-3 sm:gap-4 ml-auto">
            <Link to="/notifications" className="btn btn-ghost btn-circle" aria-label="Notifications">
              <BellIcon className="h-6 w-6 text-base-content opacity-70" aria-hidden="true" />
            </Link>
          </div>

          <ThemeSelector />

          <div className="avatar">
            <div className="w-9 rounded-full">
              <Avatar src={authUser?.profilePic} alt="User Avatar" />
            </div>
          </div>

          <button
            className="btn btn-ghost btn-circle"
            onClick={() => logoutMutation()}
            disabled={isPending}
            aria-label="Log out"
          >
            <LogOutIcon className="h-6 w-6 text-base-content opacity-70" aria-hidden="true" />
          </button>
        </div>
      </div>
    </nav>
  );
};
export default Navbar;

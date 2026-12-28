import { Link, useLocation } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { BellIcon, HomeIcon, LogOutIcon, SearchIcon, UsersIcon } from "lucide-react";
import Avatar from "./Avatar";
import Brand from "./Brand";
import ThemeSelector from "./ThemeSelector.jsx";
import useAuthUser from "../hooks/useAuthUser";
import useLogout from "../hooks/useLogout";
import { getFriendRequests } from "../lib/api";
import { openCommandMenu } from "../lib/commandMenu";

const LINKS = [
  { to: "/", label: "Home", icon: HomeIcon },
  { to: "/friends", label: "Friends", icon: UsersIcon },
];

const Navbar = () => {
  const { authUser } = useAuthUser();
  const { pathname } = useLocation();
  const { logoutMutation, isPending } = useLogout();
  const { data: requests } = useQuery({ queryKey: ["friendRequests"], queryFn: getFriendRequests });
  const waiting = requests?.incomingReqs?.length || 0;

  return (
    <>
      <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6">
        <div className="glass ring-soft mx-auto flex h-16 max-w-7xl items-center gap-2 rounded-full pl-4 pr-2 sm:gap-3 sm:pl-5">
          <Brand />

          <nav aria-label="Main" className="mx-auto hidden items-center gap-1 rounded-full bg-base-300/60 p-1 lg:flex">
            {LINKS.map(({ to, label, icon: Icon }) => {
              const active = pathname === to;
              return (
                <Link
                  key={to}
                  to={to}
                  aria-current={active ? "page" : undefined}
                  className={`relative flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${active ? "text-primary-content" : "opacity-70 hover:opacity-100"}`}
                >
                  {active && (
                    <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-primary" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
                  )}
                  <Icon className="relative size-4" aria-hidden="true" />
                  <span className="relative">{label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-1 lg:ml-0">
            <Link
              to="/notifications"
              aria-label="Notifications"
              className={`btn btn-ghost btn-circle relative ${pathname === "/notifications" ? "bg-base-300" : ""}`}
            >
              <BellIcon className={`size-5 ${waiting ? "origin-top animate-[wiggle_1.2s_ease-in-out_infinite]" : ""}`} aria-hidden="true" />
              {waiting > 0 && (
                <motion.span
                  initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 15 }}
                  className="absolute -right-1 -top-0.5 whitespace-nowrap rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-bold leading-none text-accent-content"
                >
                  {waiting} new
                </motion.span>
              )}
            </Link>

            <ThemeSelector />

            <div className="flex items-center gap-2 rounded-full bg-base-300/60 py-1 pl-1 pr-1 sm:pr-3">
              <Avatar src={authUser?.profilePic} alt="User Avatar" className="size-8 rounded-full object-cover ring-2 ring-primary/60" />
              <span className="hidden max-w-[10rem] truncate text-sm font-semibold sm:inline">{authUser?.fullName}</span>
            </div>

            <button className="btn btn-ghost btn-circle" onClick={() => logoutMutation()} disabled={isPending} aria-label="Log out">
              <LogOutIcon className="size-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* App-style dock on small screens */}
      <nav
        aria-label="Mobile"
        className="glass ring-soft fixed inset-x-4 bottom-4 z-40 mx-auto flex max-w-sm items-center justify-around rounded-full p-1.5 lg:hidden"
      >
        {LINKS.map(({ to, label, icon: Icon }) => {
          const active = pathname === to;
          return (
            <Link key={to} to={to} aria-label={label} aria-current={active ? "page" : undefined}
              className={`relative flex flex-1 flex-col items-center gap-0.5 rounded-full py-2 text-[11px] font-semibold ${active ? "text-primary-content" : "opacity-70"}`}>
              {active && <motion.span layoutId="dock-pill" className="absolute inset-0 rounded-full bg-primary" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
              <Icon className="relative size-5" aria-hidden="true" />
              <span className="relative" aria-hidden="true">{label}</span>
            </Link>
          );
        })}
        <button type="button" onClick={openCommandMenu} aria-label="Search"
          className="flex flex-1 flex-col items-center gap-0.5 rounded-full py-2 text-[11px] font-semibold opacity-70">
          <SearchIcon className="size-5" aria-hidden="true" />
          <span aria-hidden="true">Search</span>
        </button>
      </nav>
    </>
  );
};

export default Navbar;

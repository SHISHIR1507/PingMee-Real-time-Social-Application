import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { BellIcon, CommandIcon, HomeIcon, LogOutIcon, MessageCircleIcon, PaletteIcon, SearchIcon, UsersIcon } from "lucide-react";
import { getUserFriends } from "../lib/api";
import { THEMES } from "../constants";
import { useThemeStore } from "../store/useThemeStore";
import useLogout from "../hooks/useLogout";
import Avatar from "./Avatar";
import { EASE } from "../lib/motion";

// ⌘K / Ctrl+K menu: jump to a page, open a chat with a friend, switch theme or log out.
const CommandPalette = () => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const { setTheme } = useThemeStore();
  const { logoutMutation } = useLogout();
  const { data: friends = [] } = useQuery({ queryKey: ["friends"], queryFn: getUserFriends });

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
    }
  }, [open]);

  const items = useMemo(() => {
    const all = [
      ...friends.map((f) => ({
        id: `chat-${f._id}`, group: "People", label: `Chat with ${f.fullName}`,
        icon: <Avatar src={f.profilePic} alt="" className="size-6 rounded-full" />,
        run: () => navigate(`/chat/${f._id}`),
      })),
      { id: "home", group: "Pages", label: "Home", icon: <HomeIcon className="size-4" />, run: () => navigate("/") },
      { id: "friends", group: "Pages", label: "Friends", icon: <UsersIcon className="size-4" />, run: () => navigate("/friends") },
      { id: "inbox", group: "Pages", label: "Notifications", icon: <BellIcon className="size-4" />, run: () => navigate("/notifications") },
      ...THEMES.map((t) => ({
        id: `theme-${t.name}`, group: "Theme", label: `Theme: ${t.label}`,
        icon: <PaletteIcon className="size-4" />, run: () => setTheme(t.name),
      })),
      { id: "logout", group: "Account", label: "Log out", icon: <LogOutIcon className="size-4" />, run: () => logoutMutation() },
    ];
    const q = query.trim().toLowerCase();
    return q ? all.filter((i) => i.label.toLowerCase().includes(q)) : all;
  }, [friends, query, navigate, setTheme, logoutMutation]);

  const choose = (item) => {
    if (!item) return;
    setOpen(false);
    item.run();
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, items.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === "Enter") { e.preventDefault(); choose(items[active]); }
    else if (e.key === "Escape") { e.preventDefault(); setOpen(false); }
  };

  let lastGroup = null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open command menu"
        className="group fixed bottom-6 right-6 z-40 hidden items-center gap-2 rounded-full border border-base-content/10 bg-base-200/80 py-2 pl-3 pr-2 text-sm font-medium shadow-xl backdrop-blur-xl transition hover:-translate-y-0.5 hover:border-primary/40 lg:flex"
      >
        <span className="relative flex size-2.5">
          <span className="absolute inset-0 animate-pulse-ring rounded-full bg-primary" />
          <span className="relative size-2.5 rounded-full bg-primary" />
        </span>
        Ask Pingy
        <kbd className="flex items-center gap-0.5 rounded-full bg-base-300 px-2 py-0.5 text-xs opacity-80">
          <CommandIcon className="size-3" />K
        </kbd>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[60] flex items-start justify-center bg-black/50 p-4 pt-[12vh] backdrop-blur-sm"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}
          >
            <motion.div
              role="dialog" aria-modal="true" aria-label="Command menu"
              className="w-full max-w-xl overflow-hidden rounded-3xl border border-base-content/10 bg-base-200 shadow-2xl"
              initial={{ y: -16, scale: 0.96, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: -10, scale: 0.97, opacity: 0 }}
              transition={{ duration: 0.35, ease: EASE }}
            >
              <div className="flex items-center gap-3 border-b border-base-content/10 px-5">
                <SearchIcon className="size-5 opacity-50" aria-hidden="true" />
                <input
                  ref={inputRef}
                  autoFocus
                  role="combobox"
                  aria-expanded="true"
                  aria-controls="cmdk-list"
                  aria-activedescendant={items[active] ? `cmdk-${items[active].id}` : undefined}
                  aria-label="Search people and pages"
                  placeholder="Search people, pages, themes…"
                  className="h-16 w-full bg-transparent text-base outline-none placeholder:opacity-50"
                  value={query}
                  onChange={(e) => { setQuery(e.target.value); setActive(0); }}
                  onKeyDown={onKeyDown}
                />
                <kbd className="rounded-md bg-base-300 px-2 py-1 text-xs opacity-70">esc</kbd>
              </div>
              <ul id="cmdk-list" role="listbox" data-lenis-prevent className="max-h-[52vh] overflow-y-auto p-2">
                {items.length === 0 && (
                  <li className="px-4 py-10 text-center text-sm opacity-60">Nothing here. Pingy looked everywhere.</li>
                )}
                {items.map((item, i) => {
                  const header = item.group !== lastGroup ? item.group : null;
                  lastGroup = item.group;
                  return (
                    <li key={item.id} role="presentation">
                      {header && <div className="px-3 pb-1 pt-3 text-xs font-semibold opacity-50">{header}</div>}
                      <div
                        id={`cmdk-${item.id}`}
                        role="option"
                        aria-selected={i === active}
                        onMouseEnter={() => setActive(i)}
                        onClick={() => choose(item)}
                        className={`relative flex cursor-pointer items-center gap-3 rounded-2xl px-3 py-3 text-sm transition-colors ${i === active ? "text-primary-content" : ""}`}
                      >
                        {i === active && (
                          <motion.span layoutId="cmdk-active" className="absolute inset-0 rounded-2xl bg-primary" transition={{ type: "spring", stiffness: 500, damping: 38 }} />
                        )}
                        <span className="relative flex size-6 items-center justify-center">{item.icon}</span>
                        <span className="relative font-medium">{item.label}</span>
                        {item.group === "People" && <MessageCircleIcon className="relative ml-auto size-4 opacity-60" aria-hidden="true" />}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default CommandPalette;

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckIcon, PaletteIcon } from "lucide-react";
import { useThemeStore } from "../store/useThemeStore.js";
import { THEMES } from "../constants";
import { EASE } from "../lib/motion";

const ThemeSelector = () => {
  const { theme, setTheme } = useThemeStore();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", esc); };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button className="btn btn-ghost btn-circle" aria-label="Choose theme" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.5, ease: EASE }} className="flex">
          <PaletteIcon className="size-5" aria-hidden="true" />
        </motion.span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="glass ring-soft absolute right-0 top-14 z-50 w-72 origin-top-right rounded-3xl p-2"
          >
            {THEMES.map((t) => (
              <button
                key={t.name}
                onClick={() => { setTheme(t.name); setOpen(false); }}
                className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left transition-colors ${theme === t.name ? "bg-primary/15" : "hover:bg-base-content/5"}`}
              >
                <span className="grid size-10 shrink-0 grid-cols-2 overflow-hidden rounded-xl ring-1 ring-base-content/10">
                  {t.colors.map((c) => <span key={c} style={{ background: c }} />)}
                </span>
                <span className="flex-1">
                  <span className="block text-sm font-semibold">{t.label}</span>
                  <span className="block text-xs opacity-60">{t.hint}</span>
                </span>
                {theme === t.name && <CheckIcon className="size-4 text-primary" aria-hidden="true" />}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ThemeSelector;

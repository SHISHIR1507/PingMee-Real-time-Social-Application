import { create } from "zustand";
import { DEFAULT_THEME, THEME_NAMES } from "../constants";

const KEY = "Ping_Mee-theme";

const readSaved = () => {
  try {
    const saved = localStorage.getItem(KEY);
    return THEME_NAMES.has(saved) ? saved : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
};

export const useThemeStore = create((set) => ({
  theme: readSaved(),
  setTheme: (theme) => {
    if (!THEME_NAMES.has(theme)) return;
    try {
      localStorage.setItem(KEY, theme);
    } catch {
      // storage may be unavailable; the choice still applies for this visit
    }
    set({ theme });
  },
}));

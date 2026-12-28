export const THEMES = [
  { name: "ghost", label: "Ghost", hint: "Forest night", colors: ["#0b1712", "#c4f04a", "#34d3a6", "#ff6b4a"] },
  { name: "mist", label: "Mist", hint: "Morning paper", colors: ["#f3f4ee", "#0d6e57", "#c4f04a", "#ff5b3a"] },
  { name: "midnight", label: "Midnight", hint: "Lights out", colors: ["#060807", "#7cf5c8", "#a78bfa", "#ff6b4a"] },
];

export const DEFAULT_THEME = "ghost";
export const THEME_NAMES = new Set(THEMES.map((t) => t.name));

export const LANGUAGES = [
  "English",
  "Spanish",
  "French",
  "German",
  "Mandarin",
  "Japanese",
  "Korean",
  "Hindi",
  "Russian",
  "Portuguese",
  "Arabic",
  "Italian",
  "Turkish",
  "Dutch",
];

export const LANGUAGE_TO_FLAG = {
  english: "gb",
  spanish: "es",
  french: "fr",
  german: "de",
  mandarin: "cn",
  japanese: "jp",
  korean: "kr",
  hindi: "in",
  russian: "ru",
  portuguese: "pt",
  arabic: "sa",
  italian: "it",
  turkish: "tr",
  dutch: "nl",
};
// Themes with a dark background; used to pick matching third-party themes.
export const DARK_THEMES = new Set(["ghost", "midnight"]);

// Hellos in many languages, for decorative type.
export const GREETINGS = ["Hola", "Bonjour", "こんにちは", "Ciao", "Hallo", "안녕", "Olá", "Привет", "नमस्ते", "مرحبا", "你好", "Merhaba"];

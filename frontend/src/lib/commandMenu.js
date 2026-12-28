// Opens the command menu from anywhere by sending its keyboard shortcut.
export const openCommandMenu = () =>
  window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true }));

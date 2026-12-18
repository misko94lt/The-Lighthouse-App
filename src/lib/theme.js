// Modalità chiara / scura, ricordata nel telefono.
import { useState } from "react";

const KEY = "lh_theme";
export const applyTheme = (t) => { document.documentElement.dataset.theme = t; };
export const savedTheme = () => localStorage.getItem(KEY) || "light";

export function useTheme() {
  const [theme, setTheme] = useState(savedTheme);
  const set = (t) => { localStorage.setItem(KEY, t); applyTheme(t); setTheme(t); };
  return { theme, setTheme: set };
}

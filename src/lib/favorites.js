// Preferiti (il cuore sulle schede). Salvati nel telefono, non servono login.
import { useEffect, useState } from "react";

const KEY = "lh_favorites";
const read = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
};

export function useFavorites() {
  const [favs, setFavs] = useState(read);
  useEffect(() => {
    const sync = () => setFavs(read());
    window.addEventListener("lh-favs", sync);
    window.addEventListener("storage", sync);
    return () => { window.removeEventListener("lh-favs", sync); window.removeEventListener("storage", sync); };
  }, []);
  const toggle = (id) => {
    const cur = read();
    const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
    localStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new Event("lh-favs"));
  };
  return { favs, isFav: (id) => favs.includes(id), toggle };
}

// Il cuore per salvare un artista tra i preferiti.
import { useFavorites } from "../lib/favorites";
import { HeartIcon } from "./Icons";

export default function HeartButton({ id, className = "" }) {
  const { isFav, toggle } = useFavorites();
  const on = isFav(id);
  return (
    <button type="button" className={`heart ${on ? "on" : ""} ${className}`}
      aria-label={on ? "Togli dai preferiti" : "Aggiungi ai preferiti"}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggle(id); }}>
      <HeartIcon on={on} size={20} />
    </button>
  );
}

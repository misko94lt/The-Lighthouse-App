// Il cuore per salvare un artista tra i preferiti.
import { useFavorites } from "../lib/favorites";
import { HeartIcon } from "./Icons";
import { useT } from "../lib/i18n";

export default function HeartButton({ id, className = "" }) {
  const { isFav, toggle } = useFavorites();
  const { t } = useT();
  const on = isFav(id);
  return (
    <button type="button" className={`heart ${on ? "on" : ""} ${className}`}
      aria-label={on ? t("removeFav") : t("addFav")}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggle(id); }}>
      <HeartIcon on={on} size={20} />
    </button>
  );
}

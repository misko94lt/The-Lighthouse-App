// Artisti: ricerca e lista. I filtri finiscono nell'indirizzo
// (es. /artisti?city=milano&style=blackwork) così il link si può condividere.
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { searchArtists, getStyles } from "../lib/api";
import ArtistCard from "../components/ArtistCard";
import { useFavorites } from "../lib/favorites";
import { useT } from "../lib/i18n";
import { usePosition, sortByDistance } from "../lib/geo";

export default function ArtistsPage() {
  const [params, setParams] = useSearchParams();
  const f = {
    text: params.get("q") || "",
    city: params.get("city") || "",
    style: params.get("style") || "",
    maxPrice: Number(params.get("max")) || 0,
    walkIns: params.get("walkin") === "1",
    fav: params.get("fav") === "1",
    near: params.get("near") === "1",
  };
  const [artists, setArtists] = useState(null);
  const [styles, setStyles] = useState([]);
  const [error, setError] = useState("");
  const { favs } = useFavorites();
  const { t, tErr } = useT();
  const { pos, status, locate } = usePosition();
  let list = f.fav && artists ? artists.filter((a) => favs.includes(a.id)) : artists;
  if (f.near && pos && list) list = sortByDistance(list, pos);

  // Se il link ha ?near=1 ma non sappiamo ancora dove sei, chiediamolo.
  useEffect(() => { if (f.near && !pos && status === "idle") locate(); }, [f.near]); // eslint-disable-line react-hooks/exhaustive-deps
  const toggleNear = async () => {
    if (f.near) return setF("near", "");
    if (pos || await locate()) setF("near", "1");
  };

  const setF = (key, value) => {
    const p = new URLSearchParams(params);
    if (value) p.set(key, value); else p.delete(key);
    setParams(p, { replace: true });
  };

  useEffect(() => { getStyles().then(setStyles).catch(() => {}); }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      searchArtists(f).then(setArtists).catch((e) => setError(tErr(e)));
    }, 250); // aspetta che finisci di scrivere
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.toString()]);

  return (
    <>
      <h1 className="display page-title">{t("artistsTitle")}</h1>

      <div className="filters">
        <input type="search" placeholder={t("searchPh")} value={f.text} onChange={(e) => setF("q", e.target.value)} />
        <input type="search" placeholder={t("cityPh")} value={f.city} onChange={(e) => setF("city", e.target.value)} />
        <div className="chips">
          <button className={f.near ? "chip on" : "chip"} onClick={toggleNear} disabled={status === "asking"}>
            {status === "asking" ? t("locating") : `⌖ ${t("nearMe")}`}</button>
          <button className={f.fav ? "chip on" : "chip"} onClick={() => setF("fav", f.fav ? "" : "1")}>{t("favorites")}</button>
          <button className={!f.style ? "chip on" : "chip"} onClick={() => setF("style", "")}>{t("all")}</button>
          {styles.map((s) => (
            <button key={s} className={f.style === s ? "chip on" : "chip"} onClick={() => setF("style", f.style === s ? "" : s)}>{s}</button>
          ))}
        </div>
        <div className="row">
          <select value={f.maxPrice || ""} onChange={(e) => setF("max", e.target.value)}>
            <option value="">{t("anyPrice")}</option>
            <option value="100">{t("upTo", { n: 100 })}</option>
            <option value="150">{t("upTo", { n: 150 })}</option>
            <option value="200">{t("upTo", { n: 200 })}</option>
          </select>
          <label className="check">
            <input type="checkbox" checked={f.walkIns} onChange={(e) => setF("walkin", e.target.checked ? "1" : "")} />
            {t("walkIn")}
          </label>
        </div>
      </div>

      {error && <p className="error">{error}</p>}
      {(status === "denied" || status === "unavailable") && <p className="muted small">{t(status === "denied" ? "locDenied" : "locUnavailable")}</p>}
      {artists === null && !error && <p className="muted">{t("loading")}</p>}
      {list?.length === 0 && <p className="muted">{f.fav ? t("noFavs") : t("noResults")}</p>}
      <div className="list">
        {list?.map((a) => <ArtistCard key={a.id} artist={a} />)}
      </div>
    </>
  );
}

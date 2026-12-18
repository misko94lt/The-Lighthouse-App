// Artisti: ricerca e lista. I filtri finiscono nell'indirizzo
// (es. /artisti?city=milano&style=blackwork) così il link si può condividere.
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { searchArtists, getStyles } from "../lib/api";
import ArtistCard from "../components/ArtistCard";
import { useFavorites } from "../lib/favorites";

export default function ArtistsPage() {
  const [params, setParams] = useSearchParams();
  const f = {
    text: params.get("q") || "",
    city: params.get("city") || "",
    style: params.get("style") || "",
    maxPrice: Number(params.get("max")) || 0,
    walkIns: params.get("walkin") === "1",
    fav: params.get("fav") === "1",
  };
  const [artists, setArtists] = useState(null);
  const [styles, setStyles] = useState([]);
  const [error, setError] = useState("");
  const { favs } = useFavorites();
  const list = f.fav && artists ? artists.filter((a) => favs.includes(a.id)) : artists;

  const setF = (key, value) => {
    const p = new URLSearchParams(params);
    if (value) p.set(key, value); else p.delete(key);
    setParams(p, { replace: true });
  };

  useEffect(() => { getStyles().then(setStyles).catch(() => {}); }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      searchArtists(f).then(setArtists).catch((e) => setError(e.message));
    }, 250); // aspetta che finisci di scrivere
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.toString()]);

  return (
    <>
      <h1 className="display page-title">Artisti</h1>

      <div className="filters">
        <input type="search" placeholder="Cerca artista, studio o stile…" value={f.text} onChange={(e) => setF("q", e.target.value)} />
        <input type="search" placeholder="Città" value={f.city} onChange={(e) => setF("city", e.target.value)} />
        <div className="chips">
          <button className={f.fav ? "chip on" : "chip"} onClick={() => setF("fav", f.fav ? "" : "1")}>♥ Preferiti</button>
          <button className={!f.style ? "chip on" : "chip"} onClick={() => setF("style", "")}>Tutti</button>
          {styles.map((s) => (
            <button key={s} className={f.style === s ? "chip on" : "chip"} onClick={() => setF("style", f.style === s ? "" : s)}>{s}</button>
          ))}
        </div>
        <div className="row">
          <select value={f.maxPrice || ""} onChange={(e) => setF("max", e.target.value)}>
            <option value="">Qualsiasi prezzo</option>
            <option value="100">Fino a €100</option>
            <option value="150">Fino a €150</option>
            <option value="200">Fino a €200</option>
          </select>
          <label className="check">
            <input type="checkbox" checked={f.walkIns} onChange={(e) => setF("walkin", e.target.checked ? "1" : "")} />
            Walk-in
          </label>
        </div>
      </div>

      {error && <p className="error">{error}</p>}
      {artists === null && !error && <p className="muted">Caricamento…</p>}
      {list?.length === 0 && <p className="muted">{f.fav ? "Non hai ancora preferiti: tocca il cuore su un artista." : "Nessun artista trovato con questi filtri."}</p>}
      <div className="list">
        {list?.map((a) => <ArtistCard key={a.id} artist={a} />)}
      </div>
    </>
  );
}

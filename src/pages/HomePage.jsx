// Home: ricerca e lista artisti. I filtri finiscono nell'indirizzo
// (es. /?city=milano&style=blackwork) così il link si può condividere.
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { searchArtists, getStyles } from "../lib/api";
import ArtistCard from "../components/ArtistCard";

export default function HomePage() {
  const [params, setParams] = useSearchParams();
  const f = {
    text: params.get("q") || "",
    city: params.get("city") || "",
    style: params.get("style") || "",
    maxPrice: Number(params.get("max")) || 0,
    walkIns: params.get("walkin") === "1",
  };
  const [artists, setArtists] = useState(null);
  const [styles, setStyles] = useState([]);
  const [error, setError] = useState("");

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
      <section className="hero">
        <h1>Trova il tuo tatuatore.</h1>
        <p className="muted">Recensioni vere, foto dei lavori, prezzi chiari.</p>
      </section>

      <div className="filters">
        <input type="search" placeholder="Nome, studio o stile" value={f.text} onChange={(e) => setF("q", e.target.value)} />
        <input type="search" placeholder="Città" value={f.city} onChange={(e) => setF("city", e.target.value)} />
        <div className="chips">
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
      {artists?.length === 0 && <p className="muted">Nessun artista trovato con questi filtri.</p>}
      <div className="list">
        {artists?.map((a) => <ArtistCard key={a.id} artist={a} />)}
      </div>
    </>
  );
}

// Home: presentazione, i migliori artisti e scorciatoie per stile.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { searchArtists, getStyles } from "../lib/api";
import ArtistCard from "../components/ArtistCard";

export default function HomePage() {
  const [top, setTop] = useState(null);
  const [styles, setStyles] = useState([]);

  useEffect(() => {
    searchArtists().then((l) => setTop(l.slice(0, 3))).catch(() => setTop([]));
    getStyles().then(setStyles).catch(() => {});
  }, []);

  return (
    <>
      <section className="hero">
        <h1>Trova il tuo tatuatore.</h1>
        <p className="muted">Recensioni vere, foto dei lavori, prezzi chiari.</p>
        <Link to="/artisti" className="btn">Cerca artisti</Link>
      </section>

      {styles.length > 0 && (
        <>
          <h2>Stili</h2>
          <div className="chips">
            {styles.map((s) => <Link key={s} to={`/artisti?style=${encodeURIComponent(s)}`} className="chip">{s}</Link>)}
          </div>
        </>
      )}

      <h2>I più votati</h2>
      {top === null && <p className="muted">Caricamento…</p>}
      {top?.length === 0 && <p className="muted">Ancora nessun artista.</p>}
      <div className="list">{top?.map((a) => <ArtistCard key={a.id} artist={a} />)}</div>
    </>
  );
}

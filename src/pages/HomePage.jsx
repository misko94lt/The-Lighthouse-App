// Home: presentazione, i più votati, stili, merch e community.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { searchArtists, getStyles } from "../lib/api";
import { communityPages } from "../lib/links";
import ArtistCard from "../components/ArtistCard";
import Footer from "../components/Footer";
import { InstagramIcon } from "../components/Icons";

export default function HomePage() {
  const [top, setTop] = useState(null);
  const [styles, setStyles] = useState([]);

  useEffect(() => {
    searchArtists().then((l) => setTop(l.slice(0, 3))).catch(() => setTop([]));
    getStyles().then(setStyles).catch(() => {});
  }, []);

  return (
    <>
      <section className="home-hero">
        <div className="kicker">✦ ✦ ✦ &nbsp;Tatuatori recensiti dalla community</div>
        <h1 className="display">Trova il tuo<br />prossimo tattoo</h1>
        <p className="serif">Scopri, recensisci e scegli i migliori tatuatori: la community di The Lighthouse.</p>
        <Link to="/artisti" className="btn btn-light">Esplora gli artisti</Link>
      </section>

      {styles.length > 0 && (
        <>
          <h2 className="section">Lasciati ispirare</h2>
          <p className="serif muted sub">Sfoglia i lavori per stile</p>
          <div className="chips">
            <Link to="/ispirazione" className="chip on">Tutti</Link>
            {styles.map((s) => <Link key={s} to={`/ispirazione?style=${encodeURIComponent(s)}`} className="chip">{s}</Link>)}
          </div>
        </>
      )}

      <h2 className="section">I più votati</h2>
      <p className="serif muted sub">Gli artisti di cui parlano tutti</p>
      {top === null && <p className="muted">Caricamento…</p>}
      {top?.length === 0 && <p className="muted">Ancora nessun artista.</p>}
      <div className="list">{top?.map((a) => <ArtistCard key={a.id} artist={a} />)}</div>

      <section className="manifesto">
        <div className="sparkles">✦ ✦ ✦</div>
        <p className="serif">Non siamo solo un elenco. The Lighthouse è un movimento che unisce chi ama l'inchiostro agli artisti e alla cultura dietro ogni pezzo.</p>
        <Link to="/merch" className="btn btn-ghost">Scopri il merch</Link>
      </section>

      <h2 className="section">Dalla community</h2>
      <p className="serif muted sub">Oltre 2 milioni di persone ispirate dal tatuaggio e dalla cultura street</p>
      <div className="ig-grid">
        {communityPages.map((p) => (
          <a key={p.handle} href={p.url} target="_blank" rel="noreferrer" className="card ig-card">
            <InstagramIcon size={26} />
            <strong>@{p.handle}</strong>
            <span className="muted tiny">Visita →</span>
          </a>
        ))}
      </div>

      <Footer />
    </>
  );
}

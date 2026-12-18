// Ispirazione: tutte le foto dei lavori a mosaico, filtrabili per stile.
// Tocchi una foto, la vedi grande e puoi andare al profilo dell'artista.
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getFeed, getStyles, PAGE_SIZE } from "../lib/api";
import Avatar from "../components/Avatar";
import { VerifiedIcon } from "../components/Icons";

export default function InspirationPage() {
  const [params, setParams] = useSearchParams();
  const style = params.get("style") || "";
  const [styles, setStyles] = useState([]);
  const [photos, setPhotos] = useState(null);
  const [page, setPage] = useState(0);
  const [more, setMore] = useState(false);
  const [open, setOpen] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => { getStyles().then(setStyles).catch(() => {}); }, []);

  // Ricomincia da capo quando cambia lo stile
  useEffect(() => {
    setPhotos(null); setPage(0); setError("");
    getFeed({ style, page: 0 })
      .then((l) => { setPhotos(l); setMore(l.length === PAGE_SIZE); })
      .catch((e) => setError(e.message));
  }, [style]);

  const loadMore = async () => {
    const next = page + 1;
    try {
      const l = await getFeed({ style, page: next });
      setPhotos((old) => [...old, ...l]); setPage(next); setMore(l.length === PAGE_SIZE);
    } catch (e) { setError(e.message); }
  };

  const pick = (s) => {
    const p = new URLSearchParams(params);
    if (s && s !== style) p.set("style", s); else p.delete("style");
    setParams(p, { replace: true });
  };

  return (
    <>
      <h1 className="display page-title">Ispirazione</h1>
      <p className="serif muted sub">Trova lo stile che ti piace, poi l'artista che lo fa</p>
      <div className="chips">
        <button className={!style ? "chip on" : "chip"} onClick={() => pick("")}>Tutti</button>
        {styles.map((s) => <button key={s} className={style === s ? "chip on" : "chip"} onClick={() => pick(s)}>{s}</button>)}
      </div>

      {error && <p className="error">{error}</p>}
      {photos === null && !error && <p className="muted">Caricamento…</p>}
      {photos?.length === 0 && <p className="muted">Ancora nessuna foto{style ? " per questo stile" : ""}. Le foto arrivano dai portfolio degli artisti.</p>}

      <div className="masonry">
        {photos?.map((p) => (
          <button key={p.id} className="tile" onClick={() => setOpen(p)}>
            <img src={p.url} alt={p.caption || `Lavoro di ${p.artists.name}`} loading="lazy" />
            <span className="tile-name">{p.artists.name}</span>
          </button>
        ))}
      </div>
      {more && <button className="btn btn-ghost btn-block" onClick={loadMore}>Carica altre foto</button>}

      {open && (
        <div className="sheet-bg" onClick={() => setOpen(null)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <img src={open.url} alt={open.caption || ""} className="sheet-img" />
            {open.caption && <p className="serif">{open.caption}</p>}
            <div className="row nowrap sheet-artist">
              <Avatar url={open.artists.avatar_url} name={open.artists.name} size={48} />
              <div className="grow">
                <strong className="row">{open.artists.name}{open.artists.verified && <VerifiedIcon size={16} />}</strong>
                <span className="muted small">{[(open.artists.styles || []).slice(0, 2).join(" · "), open.artists.city].filter(Boolean).join(" · ")}</span>
              </div>
            </div>
            <Link to={`/a/${open.artists.slug}`} className="btn btn-block">Vedi l'artista</Link>
            <button className="btn btn-ghost btn-block" onClick={() => setOpen(null)}>Chiudi</button>
          </div>
        </div>
      )}
    </>
  );
}

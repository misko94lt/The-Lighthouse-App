// Pagina profilo di un artista: info, portfolio, recensioni.
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getArtistBySlug, getPhotos, getReviews } from "../lib/api";
import { useAuth } from "../lib/auth";
import Avatar from "../components/Avatar";
import Stars from "../components/Stars";
import ReviewForm from "../components/ReviewForm";
import ClaimBox from "../components/ClaimBox";

export default function ArtistPage() {
  const { slug } = useParams();
  const { user } = useAuth();
  const [artist, setArtist] = useState(undefined);
  const [photos, setPhotos] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [zoom, setZoom] = useState(null);

  const load = async () => {
    const a = await getArtistBySlug(slug);
    setArtist(a);
    if (!a) return;
    document.title = `${a.name} · The Lighthouse`;
    const [p, r] = await Promise.all([getPhotos(a.id), getReviews(a.id)]);
    setPhotos(p);
    setReviews(r);
  };
  useEffect(() => { load(); }, [slug]); // eslint-disable-line react-hooks/exhaustive-deps

  if (artist === undefined) return <p className="muted">Caricamento…</p>;
  if (artist === null) return <p className="muted">Artista non trovato. <Link to="/">Torna alla ricerca</Link></p>;

  const a = artist;
  const myReview = user && reviews.find((r) => r.user_id === user.id);
  const isOwner = user && a.owner_id === user.id;

  const share = () => {
    const url = window.location.href;
    if (navigator.share) navigator.share({ title: a.name, url });
    else navigator.clipboard?.writeText(url);
  };

  return (
    <>
      {a.cover_url && <img className="cover" src={a.cover_url} alt="" />}
      <section className="profile-head">
        <Avatar url={a.avatar_url} name={a.name} size={88} />
        <div className="grow">
          <h1 className="row">{a.name}{a.verified && <span className="badge" title="Profilo verificato">✓</span>}</h1>
          <div className="muted">{[a.studio_name, a.city].filter(Boolean).join(" · ")}</div>
          <div className="row">
            <Stars value={a.rating_avg} />
            <strong>{Number(a.rating_avg).toFixed(1)}</strong>
            <span className="muted">({a.review_count} recensioni)</span>
          </div>
        </div>
      </section>

      <div className="tags">{(a.styles || []).map((s) => <Link key={s} to={`/artisti?style=${encodeURIComponent(s)}`} className="tag">{s}</Link>)}</div>
      {a.bio && <p>{a.bio}</p>}

      <div className="facts">
        {a.price_from ? <div><span className="muted small">Prezzo da</span><strong>€{a.price_from}</strong></div> : null}
        <div><span className="muted small">Walk-in</span><strong>{a.walk_ins ? "Sì" : "No"}</strong></div>
        {a.languages?.length ? <div><span className="muted small">Lingue</span><strong>{a.languages.join(", ").toUpperCase()}</strong></div> : null}
      </div>

      <div className="row actions">
        {a.instagram && <a className="btn" href={`https://instagram.com/${a.instagram}`} target="_blank" rel="noreferrer">Instagram</a>}
        <button className="btn btn-ghost" onClick={share}>Condividi</button>
      </div>

      {photos.length > 0 && (
        <>
          <h2>Lavori</h2>
          <div className="grid">
            {photos.map((p) => <img key={p.id} src={p.url} alt={p.caption || ""} onClick={() => setZoom(p.url)} />)}
          </div>
        </>
      )}

      <h2>Recensioni</h2>
      {!isOwner && <ReviewForm artist={a} existing={myReview} onSaved={load} />}
      {reviews.length === 0 && <p className="muted">Ancora nessuna recensione. Scrivi la prima!</p>}
      {reviews.map((r) => (
        <article key={r.id} className="review">
          <div className="row">
            <strong>{r.profiles?.full_name || "Utente"}</strong>
            <Stars value={r.rating} size={13} />
            <span className="muted small">{new Date(r.created_at).toLocaleDateString("it-IT")}</span>
          </div>
          {r.comment && <p>{r.comment}</p>}
          {r.photo_url && <img className="review-photo" src={r.photo_url} alt="Foto del tatuaggio" onClick={() => setZoom(r.photo_url)} />}
        </article>
      ))}

      {!a.owner_id && <ClaimBox artist={a} />}

      {zoom && <div className="lightbox" onClick={() => setZoom(null)}><img src={zoom} alt="" /></div>}
    </>
  );
}

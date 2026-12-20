// Pagina profilo di un artista: info, portfolio, recensioni.
import { useEffect, useState } from "react";
import { useParams, Link, useNavigate, useSearchParams } from "react-router-dom";
import { getArtistBySlug, getPhotos, getReviews, trackEvent } from "../lib/api";
import { useAuth } from "../lib/auth";
import Avatar from "../components/Avatar";
import ReviewItem from "../components/ReviewItem";
import QuoteForm from "../components/QuoteForm";
import ReviewForm from "../components/ReviewForm";
import ClaimBox from "../components/ClaimBox";
import HeartButton from "../components/HeartButton";
import { directionsUrl } from "../lib/links";
import { useT } from "../lib/i18n";
import { BackIcon, PinIcon, VerifiedIcon, InstagramIcon, GlobeIcon, ShareIcon, NavIcon } from "../components/Icons";

export default function ArtistPage() {
  const { slug } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const wantsReview = params.get("r") === "1";
  const { t } = useT();
  const [artist, setArtist] = useState(undefined);
  const [photos, setPhotos] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [zoom, setZoom] = useState(null);

  const load = async () => {
    const a = await getArtistBySlug(slug);
    setArtist(a);
    if (!a) return;
    document.title = `${a.name} · The Lighthouse`;
    if (!user || a.owner_id !== user.id) trackEvent(a.id, "view");
    const [p, r] = await Promise.all([getPhotos(a.id), getReviews(a.id)]);
    setPhotos(p);
    setReviews(r);
  };
  useEffect(() => { load(); }, [slug]); // eslint-disable-line react-hooks/exhaustive-deps
  // Arrivati dal QR o dalla storia "Recensiscimi": porta subito alle recensioni.
  useEffect(() => {
    if (wantsReview && artist) setTimeout(() => document.getElementById("reviews")?.scrollIntoView({ behavior: "smooth" }), 300);
  }, [wantsReview, artist]);

  if (artist === undefined) return <p className="muted">{t("loading")}</p>;
  if (artist === null) return <p className="muted">{t("artistNotFound")} <Link to="/">{t("backToSearch")}</Link></p>;

  const a = artist;
  const myReview = user && reviews.find((r) => r.user_id === user.id);
  const isOwner = user && a.owner_id === user.id;

  const share = () => {
    const url = window.location.href;
    if (navigator.share) navigator.share({ title: a.name, url });
    else navigator.clipboard?.writeText(url);
  };

  const directions = directionsUrl(a);

  return (
    <>
      <div className="p-cover">
        {a.cover_url ? <img src={a.cover_url} alt="" /> : <div className="ph" />}
        <button className="round-btn p-back" onClick={() => (window.history.length > 1 ? navigate(-1) : navigate("/"))} aria-label={t("back")}><BackIcon /></button>
        <HeartButton id={a.id} className="p-heart" />
      </div>
      <div className="p-avatar"><Avatar url={a.avatar_url} name={a.name} size={96} /></div>

      <h1 className="p-name">{a.name}{a.verified && <span title={t("verified")}><VerifiedIcon size={22} /></span>}</h1>
      <div className="muted">{[a.instagram && `@${a.instagram}`, (a.styles || []).join(" · ")].filter(Boolean).join(" · ")}</div>
      <div className="row muted small p-city"><PinIcon size={16} />{[a.studio_name, a.city].filter(Boolean).join(" · ")}</div>

      <div className="stats">
        <div><strong>{Number(a.rating_avg).toFixed(1)}</strong><span>{t("rating")}</span></div>
        <div><strong>{a.review_count}</strong><span>{t("reviews")}</span></div>
        <div><strong>{a.price_from ? `€${a.price_from}` : "–"}</strong><span>{t("priceFromLabel")}</span></div>
      </div>

      <div className="tags">
        {(a.styles || []).map((s) => <Link key={s} to={`/ispirazione?style=${encodeURIComponent(s)}`} className="tag">{s}</Link>)}
        {a.walk_ins && <span className="tag">{t("walkIn")}</span>}
        {a.languages?.length ? <span className="tag">{a.languages.join(" / ").toUpperCase()}</span> : null}
      </div>
      {a.bio && <p className="serif bio">{a.bio}</p>}

      <div className="row actions">
        {a.instagram
          ? <a className="btn grow center" href={`https://instagram.com/${a.instagram}`} target="_blank" rel="noreferrer" onClick={() => trackEvent(a.id, "instagram")}><InstagramIcon size={18} /> {t("contactIg")}</a>
          : null}
        {a.website && <a className="square-btn" href={a.website} target="_blank" rel="noreferrer" onClick={() => trackEvent(a.id, "website")} aria-label={t("website")}><GlobeIcon /></a>}
        <button className="square-btn" onClick={share} aria-label={t("share")}><ShareIcon /></button>
      </div>
      {!isOwner && a.owner_id && <QuoteForm artist={a} />}
      {directions && <a className="btn btn-ghost btn-block" href={directions} target="_blank" rel="noreferrer" onClick={() => trackEvent(a.id, "directions")}><NavIcon size={18} /> {t("directions")}</a>}

      {photos.length > 0 && (
        <>
          <h2 className="section">{t("portfolio")}</h2>
          <div className="grid">
            {photos.map((p) => <img key={p.id} src={p.url} alt={p.caption || ""} onClick={() => setZoom(p.url)} />)}
          </div>
        </>
      )}

      <h2 className="section" id="reviews">{t("reviews")}</h2>
      {!isOwner && <ReviewForm artist={a} existing={myReview} onSaved={load} autoOpen={wantsReview} />}
      {reviews.length === 0 && <p className="muted">{t("noReviews")}</p>}
      {reviews.map((r) => <ReviewItem key={r.id} review={r} isOwner={isOwner} onChanged={load} onZoom={setZoom} />)}

      {!a.owner_id && <ClaimBox artist={a} />}

      {zoom && <div className="lightbox" onClick={() => setZoom(null)}><img src={zoom} alt="" /></div>}
    </>
  );
}

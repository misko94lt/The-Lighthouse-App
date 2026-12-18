import { Link } from "react-router-dom";
import Stars from "./Stars";
import Avatar from "./Avatar";

export default function ArtistCard({ artist: a }) {
  return (
    <Link to={`/a/${a.slug}`} className="card artist-card">
      <Avatar url={a.avatar_url} name={a.name} />
      <div className="grow">
        <div className="row">
          <strong>{a.name}</strong>
          {a.verified && <span className="badge" title="Profilo verificato">✓</span>}
        </div>
        <div className="muted small">{[a.studio_name, a.city].filter(Boolean).join(" · ")}</div>
        <div className="row small">
          <Stars value={a.rating_avg} size={14} />
          <strong>{Number(a.rating_avg).toFixed(1)}</strong>
          <span className="muted">({a.review_count})</span>
        </div>
        <div className="tags">{(a.styles || []).map((s) => <span key={s} className="tag">{s}</span>)}</div>
      </div>
      {a.price_from ? <div className="price">da €{a.price_from}</div> : null}
    </Link>
  );
}

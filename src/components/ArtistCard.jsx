// Scheda artista grande, con copertina (stile della vecchia demo).
import { Link } from "react-router-dom";
import Stars from "./Stars";
import Avatar from "./Avatar";
import HeartButton from "./HeartButton";
import { PinIcon, VerifiedIcon } from "./Icons";
import { useT } from "../lib/i18n";
import { formatKm } from "../lib/geo";

export default function ArtistCard({ artist: a }) {
  const { t } = useT();
  return (
    <Link to={`/a/${a.slug}`} className="acard">
      <div className="acard-cover">
        {a.cover_url ? <img src={a.cover_url} alt="" loading="lazy" /> : <div className="ph" />}
        <div className="acard-shade" />
        <HeartButton id={a.id} className="acard-heart" />
        <div className="acard-who">
          <Avatar url={a.avatar_url} name={a.name} size={52} />
          <div className="grow">
            <div className="acard-name">{a.name}{a.verified && <VerifiedIcon size={16} />}</div>
            <div className="acard-style">{(a.styles || []).slice(0, 2).join(" · ")}</div>
          </div>
        </div>
      </div>
      <div className="acard-body">
        <div className="row between">
          <span className="row muted small"><PinIcon size={15} />{[a.distance != null && formatKm(a.distance), a.studio_name, a.city].filter(Boolean).join(" · ")}</span>
          {a.price_from ? <strong className="small">{t("priceFrom", { n: a.price_from })}</strong> : null}
        </div>
        <div className="row small">
          <Stars value={a.rating_avg} size={15} />
          <strong>{Number(a.rating_avg).toFixed(1)}</strong>
          <span className="muted">{t("reviewsCount", { n: a.review_count })}</span>
        </div>
      </div>
    </Link>
  );
}

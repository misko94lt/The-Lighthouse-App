// "Il mio studio": il tatuatore vede le sue statistiche e modifica profilo e foto.
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { getMyArtists, getArtistStats } from "../lib/api";
import { useT } from "../lib/i18n";
import ArtistForm from "../components/ArtistForm";
import Avatar from "../components/Avatar";

const KINDS = [
  ["view", "statViews"],
  ["instagram", "statInstagram"],
  ["website", "statWebsite"],
  ["directions", "statDirections"],
];

function Studio({ artist: a, onSaved }) {
  const { t } = useT();
  const [stats, setStats] = useState(null);
  const [editing, setEditing] = useState(false);

  useEffect(() => { getArtistStats(a.id).then(setStats).catch(() => setStats({})); }, [a.id]);

  if (editing) {
    return <ArtistForm mode="owner" artist={a} onCancel={() => setEditing(false)}
      onDone={() => { setEditing(false); onSaved(); }} />;
  }

  const status = { pending: "statusPendingLong", rejected: "statusRejectedLong", approved: "statusLive" }[a.status] || "statusLive";

  return (
    <section className="studio">
      <div className="row nowrap">
        <Avatar url={a.avatar_url} name={a.name} size={56} />
        <div className="grow"><strong className="studio-name">{a.name}</strong><br />
          <span className="muted small">{[a.studio_name, a.city].filter(Boolean).join(" · ")}</span></div>
      </div>
      <p className={`status-banner ${a.status}`}>{t(status)}</p>

      <h3 className="label">{t("last30")}</h3>
      <div className="stat-grid">
        {KINDS.map(([k, label]) => (
          <div key={k} className="card stat">
            <strong>{stats ? stats[k]?.last30 ?? 0 : "…"}</strong>
            <span>{t(label)}</span>
            <span className="muted tiny">{t("totalN", { n: stats ? stats[k]?.total ?? 0 : "…" })}</span>
          </div>
        ))}
      </div>

      <button className="btn btn-block" onClick={() => setEditing(true)}>{t("editProfile")}</button>
      {a.status === "approved" && <Link to={`/a/${a.slug}`} className="btn btn-ghost btn-block">{t("viewProfile")}</Link>}
    </section>
  );
}

export default function StudioPage() {
  const { user } = useAuth();
  const { t } = useT();
  const [params] = useSearchParams();
  const [mine, setMine] = useState(null);

  const load = () => { if (user) getMyArtists(user.id).then(setMine).catch(() => setMine([])); };
  useEffect(load, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!user) return <p><Link to="/login?next=/studio" className="btn">{t("login")}</Link></p>;
  if (mine === null) return <p className="muted">{t("loading")}</p>;

  return (
    <>
      <h1 className="display page-title">{t("myStudio")}</h1>
      <p className="serif muted sub">{t("studioSub")}</p>
      {params.get("new") && <p className="card notice">{t("joinDone")}</p>}
      {mine.length === 0 && (
        <>
          <p className="muted">{t("studioNone")}</p>
          <Link to="/join" className="btn">{t("joinCta")}</Link>
        </>
      )}
      {mine.map((a) => <Studio key={a.id} artist={a} onSaved={load} />)}
    </>
  );
}

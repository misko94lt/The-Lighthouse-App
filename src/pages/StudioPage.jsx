// "Il mio studio": il tatuatore vede le sue statistiche e modifica profilo e foto.
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { getMyArtists, getArtistStats, getStudioQuotes, answerQuote } from "../lib/api";
import { useT } from "../lib/i18n";
import ArtistForm from "../components/ArtistForm";
import Avatar from "../components/Avatar";
import ReviewKit from "../components/ReviewKit";

const KINDS = [
  ["view", "statViews"],
  ["instagram", "statInstagram"],
  ["website", "statWebsite"],
  ["directions", "statDirections"],
  ["quote", "statQuotes"],
];

// Una richiesta di preventivo arrivata allo studio, con risposta o rifiuto.
function QuoteCard({ q, onDone }) {
  const { t, tErr, locale } = useT();
  const [reply, setReply] = useState(q.artist_reply || "");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const send = async (status) => {
    setBusy(true); setMsg("");
    try { await answerQuote(q.id, status, reply.trim()); onDone(); } catch (e) { setMsg(tErr(e)); }
    setBusy(false);
  };
  return (
    <div className={`card quote quote-${q.status}`}>
      <div className="row between">
        <strong>{q.profiles?.full_name || t("user")}</strong>
        <span className="tag tiny">{t(`quoteStatus_${q.status}`)}</span>
      </div>
      <p className="serif">{q.idea}</p>
      <p className="muted small">
        {[q.placement, q.size, q.budget != null && `€${q.budget}`, q.timing].filter(Boolean).join(" · ")}
      </p>
      <p className="small"><strong>{t("quoteContactLabel")}:</strong> {q.contact}</p>
      {q.reference_url && <a href={q.reference_url} target="_blank" rel="noreferrer"><img className="review-photo" src={q.reference_url} alt="" /></a>}
      <p className="muted tiny">{new Date(q.created_at).toLocaleDateString(locale)}</p>
      <textarea rows={3} maxLength={2000} placeholder={t("quoteReplyPh")} value={reply} onChange={(e) => setReply(e.target.value)} />
      {msg && <p className="error">{msg}</p>}
      <div className="row">
        <button className="btn" disabled={busy || !reply.trim()} onClick={() => send("replied")}>{q.status === "replied" ? t("editReply") : t("reply")}</button>
        {q.status !== "declined" && <button className="btn btn-ghost" disabled={busy} onClick={() => send("declined")}>{t("quoteDecline")}</button>}
      </div>
    </div>
  );
}

function Studio({ artist: a, onSaved }) {
  const { t } = useT();
  const [stats, setStats] = useState(null);
  const [editing, setEditing] = useState(false);
  const [quotes, setQuotes] = useState([]);
  const loadQuotes = () => getStudioQuotes(a.id).then(setQuotes).catch(() => setQuotes([]));

  useEffect(() => {
    getArtistStats(a.id).then(setStats).catch(() => setStats({}));
    loadQuotes();
  }, [a.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const newQuotes = quotes.filter((q) => q.status === "new").length;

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

      {a.status === "approved" && <ReviewKit artist={a} />}

      {a.status === "approved" && (
        <>
          <h3 className="label">{t("quotesReceived")}{newQuotes ? ` (${newQuotes})` : ""}</h3>
          {quotes.length === 0 && <p className="muted small">{t("quotesNone")}</p>}
          {quotes.map((q) => <QuoteCard key={q.id} q={q} onDone={loadQuotes} />)}
        </>
      )}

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

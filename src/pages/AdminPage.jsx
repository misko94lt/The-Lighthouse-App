// Pannello Admin: artisti e richieste di rivendicazione.
// Si apre solo per chi ha ruolo "admin" nel database.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { isDemo } from "../lib/supabase";
import { adminListArtists, deleteArtist, getClaims, setClaimStatus, setArtistStatus, getReports, moderateReview } from "../lib/api";
import ArtistForm from "../components/ArtistForm";
import Avatar from "../components/Avatar";
import { useT } from "../lib/i18n";


export default function AdminPage() {
  const { user, profile, isAdmin } = useAuth();
  const { t, tErr, locale } = useT();
  const STATUS = { pending: t("statusPending"), approved: t("statusApproved"), rejected: t("statusRejected") };
  const [tab, setTab] = useState("artists");
  const [artists, setArtists] = useState(null);
  const [claims, setClaims] = useState(null);
  const [reports, setReports] = useState([]);
  const [editing, setEditing] = useState(null); // null = lista, {} = nuovo, artista = modifica
  const [msg, setMsg] = useState("");

  const load = () => {
    adminListArtists().then(setArtists).catch((e) => setMsg(tErr(e)));
    getClaims().then(setClaims).catch((e) => setMsg(tErr(e)));
    getReports().then(setReports).catch(() => setReports([]));
  };
  useEffect(() => { if (isAdmin) load(); }, [isAdmin]);

  if (isDemo) return <Gate>{t("adminDemo")}</Gate>;
  if (!user) return <Gate><Link to="/login?next=/admin" className="btn">{t("login")}</Link></Gate>;
  if (!profile) return <p className="muted">{t("loading")}</p>;
  if (!isAdmin) return <Gate>{t("adminNotAdmin")}</Gate>;

  if (editing) {
    return <ArtistForm artist={editing.id ? editing : null} onCancel={() => setEditing(null)}
      onDone={(saved, isNew) => { load(); setEditing(isNew ? saved : null); if (isNew) setMsg(t("savedAddPhotos")); }} />;
  }

  const remove = async (a) => {
    if (!window.confirm(t("deleteArtistQ", { name: a.name }))) return;
    try { await deleteArtist(a.id); load(); } catch (e) { setMsg(tErr(e)); }
  };
  const decide = async (c, status) => {
    try { await setClaimStatus(c.id, status); load(); } catch (e) { setMsg(tErr(e)); }
  };
  const decideArtist = async (a, status) => {
    try { await setArtistStatus(a.id, status); load(); } catch (e) { setMsg(tErr(e)); }
  };
  const moderate = async (reviewId, hide) => {
    try { await moderateReview(reviewId, hide); load(); } catch (e) { setMsg(tErr(e)); }
  };
  const newStudios = artists?.filter((a) => a.status === "pending") || [];
  // Segnalazioni raggruppate per recensione.
  const reported = Object.values(reports.reduce((acc, rp) => {
    (acc[rp.review_id] ||= { review: rp.reviews, id: rp.review_id, reasons: [] }).reasons.push(rp.reason);
    return acc;
  }, {}));
  const pending = (claims?.filter((c) => c.status === "pending").length || 0) + newStudios.length + reported.length;

  return (
    <>
      <h1 className="display page-title">Admin</h1>
      <p className="serif muted sub">{t("adminSub")}</p>
      <div className="seg">
        <button className={tab === "artists" ? "on" : ""} onClick={() => setTab("artists")}>{t("artistsN", { n: artists?.length ?? "…" })}</button>
        <button className={tab === "claims" ? "on" : ""} onClick={() => setTab("claims")}>{t("requests")}{pending ? ` (${pending})` : ""}</button>
      </div>
      {msg && <p className="error">{msg}</p>}

      {tab === "artists" ? (
        <>
          <button className="btn btn-block" onClick={() => { setMsg(""); setEditing({}); }}>{t("addArtist")}</button>
          <div className="list">
            {artists?.map((a) => (
              <div key={a.id} className="card map-row">
                <Avatar url={a.avatar_url} name={a.name} size={44} />
                <Link to={`/a/${a.slug}`} className="grow plain"><strong>{a.name}</strong>
                  {a.status && a.status !== "approved" && <> <span className="tag tiny">{a.status === "pending" ? STATUS.pending : t("hidden")}</span></>}<br />
                  <span className="muted small">{[a.city, (a.styles || []).join(", ")].filter(Boolean).join(" · ")}</span></Link>
                <button className="link-btn" onClick={() => { setMsg(""); setEditing(a); }}>{t("edit")}</button>
                <button className="link-btn danger" onClick={() => remove(a)}>{t("delete")}</button>
              </div>
            ))}
            {artists?.length === 0 && <p className="muted">{t("noArtistsAdmin")}</p>}
          </div>
        </>
      ) : (
        <div className="list">
          {newStudios.length > 0 && <h3 className="label">{t("pendingArtists")}</h3>}
          {newStudios.map((a) => (
            <div key={a.id} className="card">
              <div className="row nowrap">
                <Avatar url={a.avatar_url} name={a.name} size={44} />
                <div className="grow"><strong>{a.name}</strong><br />
                  <span className="muted small">{[a.studio_name, a.city, (a.styles || []).join(", ")].filter(Boolean).join(" · ")}</span></div>
              </div>
              {a.bio && <p className="serif">"{a.bio}"</p>}
              <p className="muted tiny">{t("submittedBy")} · {new Date(a.created_at).toLocaleDateString(locale)}
                {a.instagram && <> · <a href={`https://instagram.com/${a.instagram.replace(/^@/, "")}`} target="_blank" rel="noreferrer">@{a.instagram.replace(/^@/, "")}</a></>}</p>
              <div className="row">
                <button className="btn" onClick={() => decideArtist(a, "approved")}>{t("approve")}</button>
                <button className="btn btn-ghost" onClick={() => setEditing(a)}>{t("edit")}</button>
                <button className="btn btn-ghost" onClick={() => decideArtist(a, "rejected")}>{t("reject")}</button>
              </div>
            </div>
          ))}
          {reported.length > 0 && <h3 className="label">{t("reportedReviews")}</h3>}
          {reported.map((g) => (
            <div key={g.id} className="card">
              <div className="row between">
                <strong>{g.review?.profiles?.full_name || t("user")} → <Link to={`/a/${g.review?.artists?.slug}`}>{g.review?.artists?.name}</Link></strong>
                <span className="tag tiny">{t("reportsN", { n: g.reasons.length })}</span>
              </div>
              <p className="serif">{"★".repeat(g.review?.rating || 0)} {g.review?.comment ? `"${g.review.comment}"` : ""}</p>
              <ul className="small muted reasons">{g.reasons.map((r, i) => <li key={i}>{r}</li>)}</ul>
              <div className="row">
                <button className="btn" onClick={() => moderate(g.id, true)}>{t("hideReview")}</button>
                <button className="btn btn-ghost" onClick={() => moderate(g.id, false)}>{t("keepReview")}</button>
              </div>
            </div>
          ))}
          {(newStudios.length > 0 || reported.length > 0) && <h3 className="label">{t("profileClaims")}</h3>}
          {claims?.length === 0 && newStudios.length === 0 && reported.length === 0 && <p className="muted">{t("noRequests")}</p>}
          {claims?.map((c) => (
            <div key={c.id} className="card">
              <div className="row between">
                <strong>{c.profiles?.full_name || t("user")} → <Link to={`/a/${c.artists?.slug}`}>{c.artists?.name}</Link></strong>
                <span className="tag">{STATUS[c.status]}</span>
              </div>
              {c.message && <p className="serif">"{c.message}"</p>}
              <p className="muted tiny">{new Date(c.created_at).toLocaleDateString(locale)}</p>
              {c.status === "pending" && (
                <div className="row">
                  <button className="btn" onClick={() => decide(c, "approved")}>{t("approve")}</button>
                  <button className="btn btn-ghost" onClick={() => decide(c, "rejected")}>{t("reject")}</button>
                </div>
              )}
            </div>
          ))}
          <p className="muted tiny">{t("claimHint")}</p>
        </div>
      )}
    </>
  );
}

function Gate({ children }) {
  return (
    <section className="card form auth center">
      <h1 className="display page-title">Admin</h1>
      <p className="muted">{children}</p>
    </section>
  );
}

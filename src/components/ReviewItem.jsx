// Una recensione: foto appena fatto / guarito, risposta dell'artista, "Segnala".
import { useState } from "react";
import { useAuth } from "../lib/auth";
import { replyToReview, reportReview } from "../lib/api";
import { useT } from "../lib/i18n";
import Stars from "./Stars";

function monthLabel(ym, locale) {
  if (!/^\d{4}-\d{2}$/.test(ym || "")) return "";
  const [y, m] = ym.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString(locale, { month: "long", year: "numeric" });
}

export default function ReviewItem({ review: r, isOwner, onChanged, onZoom }) {
  const { user } = useAuth();
  const { t, tErr, locale } = useT();
  const [mode, setMode] = useState(null); // null | "reply" | "report"
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const isAuthor = user && r.user_id === user.id;
  const canReport = user && !isAuthor && !isOwner;
  const month = monthLabel(r.tattoo_month, locale);

  const open = (m) => { setMsg(""); setText(m === "reply" ? r.artist_reply || "" : ""); setMode(mode === m ? null : m); };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setMsg("");
    try {
      if (mode === "reply") { await replyToReview(r.id, text.trim()); setMode(null); onChanged?.(); }
      else { await reportReview({ reviewId: r.id, userId: user.id, reason: text.trim() }); setMode(null); setMsg(t("reportDone")); }
    } catch (err) { setMsg(tErr(err)); }
    setBusy(false);
  };

  return (
    <article className={`card review${r.hidden ? " is-hidden" : ""}`}>
      <div className="row">
        <strong>{r.profiles?.full_name || t("user")}</strong>
        <Stars value={r.rating} size={13} />
        <span className="muted small">{new Date(r.created_at).toLocaleDateString(locale)}</span>
      </div>
      {(r.healed_photo_url || month) && (
        <div className="row review-badges">
          {r.healed_photo_url && <span className="badge">✓ {t("healedBadge")}</span>}
          {month && <span className="muted tiny">{t("tattooedOn", { date: month })}</span>}
        </div>
      )}
      {r.hidden && <p className="muted tiny">{t("hiddenReview")}</p>}
      {r.comment && <p>{r.comment}</p>}

      {(r.photo_url || r.healed_photo_url) && (
        <div className="review-photos">
          {r.photo_url && <figure><img src={r.photo_url} alt={t("tattooPhoto")} onClick={() => onZoom(r.photo_url)} />
            {r.healed_photo_url && <figcaption>{t("freshLabel")}</figcaption>}</figure>}
          {r.healed_photo_url && <figure><img src={r.healed_photo_url} alt={t("healedLabel")} onClick={() => onZoom(r.healed_photo_url)} />
            <figcaption>{t("healedLabel")}</figcaption></figure>}
        </div>
      )}

      {r.artist_reply && (
        <div className="artist-reply">
          <span className="tiny label-sm">{t("artistReply")}</span>
          <p>{r.artist_reply}</p>
        </div>
      )}

      {(isOwner || canReport) && (
        <div className="row review-actions">
          {isOwner && <button className="link-btn" onClick={() => open("reply")}>{r.artist_reply ? t("editReply") : t("reply")}</button>}
          {canReport && <button className="link-btn muted" onClick={() => open("report")}>{t("report")}</button>}
        </div>
      )}

      {mode && (
        <form className="form" onSubmit={submit}>
          <textarea rows={3} maxLength={mode === "reply" ? 1000 : 500} required={mode === "report"}
            placeholder={mode === "reply" ? t("replyPh") : t("reportPh")} value={text} onChange={(e) => setText(e.target.value)} />
          <div className="row">
            <button className="btn" disabled={busy}>{busy ? t("saving") : mode === "reply" ? t("publish") : t("reportSend")}</button>
            <button type="button" className="btn btn-ghost" onClick={() => setMode(null)}>{t("cancel")}</button>
          </div>
        </form>
      )}
      {msg && <p className={msg === t("reportDone") ? "muted small" : "error"}>{msg}</p>}
    </article>
  );
}

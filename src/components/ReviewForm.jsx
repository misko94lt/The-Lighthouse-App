// Modulo per scrivere/modificare la propria recensione.
import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { saveReview, deleteReview, uploadImage } from "../lib/api";
import { isDemo } from "../lib/supabase";
import Stars from "./Stars";
import { useT } from "../lib/i18n";

export default function ReviewForm({ artist, existing, onSaved, autoOpen = false }) {
  const { user } = useAuth();
  const { t, tErr } = useT();
  const [open, setOpen] = useState(autoOpen);
  const [rating, setRating] = useState(existing?.rating || 0);
  const [comment, setComment] = useState(existing?.comment || "");
  const [file, setFile] = useState(null);
  const [healed, setHealed] = useState(null);
  const [month, setMonth] = useState(existing?.tattoo_month || "");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  if (isDemo) return <p className="muted small">{t("reviewsDemo")}</p>;
  if (!user) return <p><Link to={`/login?next=${encodeURIComponent(`/a/${artist.slug}?r=1`)}`} className="btn">{t("loginToReview")}</Link></p>;
  if (!open) return <p><button className="btn" onClick={() => setOpen(true)}>{existing ? t("editReview") : t("writeReview")}</button></p>;

  const submit = async (e) => {
    e.preventDefault();
    if (!rating) return setMsg(t("pickStars"));
    setBusy(true); setMsg("");
    try {
      const photoUrl = file ? await uploadImage(file, user.id) : existing?.photo_url;
      const healedPhotoUrl = healed ? await uploadImage(healed, user.id) : existing?.healed_photo_url;
      await saveReview({ artistId: artist.id, userId: user.id, rating, comment: comment.trim(), photoUrl, healedPhotoUrl, tattooMonth: month });
      setOpen(false);
      onSaved();
    } catch (err) { setMsg(tErr(err)); }
    setBusy(false);
  };

  const remove = async () => {
    if (!window.confirm(t("deleteReviewQ"))) return;
    try { await deleteReview(existing.id); setOpen(false); onSaved(); } catch (err) { setMsg(tErr(err)); }
  };

  return (
    <form className="card form" onSubmit={submit}>
      <Stars value={rating} onChange={setRating} size={28} />
      <textarea placeholder={t("reviewPh")} maxLength={2000} rows={4}
        value={comment} onChange={(e) => setComment(e.target.value)} />
      <label className="small">{t("reviewPhoto")}
        <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0] || null)} />
      </label>
      <label className="small">{t("healedPhoto")}
        <input type="file" accept="image/*" onChange={(e) => setHealed(e.target.files[0] || null)} />
      </label>
      <label className="small">{t("tattooMonth")}
        <input type="month" value={month} max={new Date().toISOString().slice(0, 7)} onChange={(e) => setMonth(e.target.value)} />
      </label>
      {msg && <p className="error">{msg}</p>}
      <div className="row">
        <button className="btn" disabled={busy}>{busy ? t("saving") : t("publish")}</button>
        <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>{t("cancel")}</button>
        {existing && <button type="button" className="link-btn danger" onClick={remove}>{t("delete")}</button>}
      </div>
    </form>
  );
}

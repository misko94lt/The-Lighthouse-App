// Modulo per scrivere/modificare la propria recensione.
import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { saveReview, deleteReview, uploadImage } from "../lib/api";
import { isDemo } from "../lib/supabase";
import Stars from "./Stars";

export default function ReviewForm({ artist, existing, onSaved }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(existing?.rating || 0);
  const [comment, setComment] = useState(existing?.comment || "");
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  if (isDemo) return <p className="muted small">Le recensioni si potranno scrivere quando colleghiamo il database.</p>;
  if (!user) return <p><Link to={`/login?next=/a/${artist.slug}`} className="btn">Accedi per recensire</Link></p>;
  if (!open) return <p><button className="btn" onClick={() => setOpen(true)}>{existing ? "Modifica la tua recensione" : "Scrivi una recensione"}</button></p>;

  const submit = async (e) => {
    e.preventDefault();
    if (!rating) return setMsg("Scegli da 1 a 5 stelle.");
    setBusy(true); setMsg("");
    try {
      const photoUrl = file ? await uploadImage(file, user.id) : existing?.photo_url;
      await saveReview({ artistId: artist.id, userId: user.id, rating, comment: comment.trim(), photoUrl });
      setOpen(false);
      onSaved();
    } catch (err) { setMsg(err.message); }
    setBusy(false);
  };

  const remove = async () => {
    if (!window.confirm("Eliminare la tua recensione?")) return;
    try { await deleteReview(existing.id); setOpen(false); onSaved(); } catch (err) { setMsg(err.message); }
  };

  return (
    <form className="card form" onSubmit={submit}>
      <Stars value={rating} onChange={setRating} size={28} />
      <textarea placeholder="Com'è andata? Pulizia, risultato, guarigione…" maxLength={2000} rows={4}
        value={comment} onChange={(e) => setComment(e.target.value)} />
      <label className="small">Foto del tatuaggio (facoltativa)
        <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0] || null)} />
      </label>
      {msg && <p className="error">{msg}</p>}
      <div className="row">
        <button className="btn" disabled={busy}>{busy ? "Salvataggio…" : "Pubblica"}</button>
        <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>Annulla</button>
        {existing && <button type="button" className="link-btn danger" onClick={remove}>Elimina</button>}
      </div>
    </form>
  );
}

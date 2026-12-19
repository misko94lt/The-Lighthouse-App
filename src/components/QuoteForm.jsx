// "Chiedi un preventivo": il cliente descrive l'idea, l'artista risponde nell'app.
import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { isDemo } from "../lib/supabase";
import { requestQuote, uploadImage } from "../lib/api";
import { useT } from "../lib/i18n";

const EMPTY = { idea: "", placement: "", size: "", budget: "", timing: "", contact: "" };

export default function QuoteForm({ artist }) {
  const { user } = useAuth();
  const { t, tErr } = useT();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState(EMPTY);
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [sent, setSent] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  if (!artist.owner_id) return <p className="muted small">{t("quoteNoOwner")}</p>;
  if (sent) return <p className="card notice">{t("quoteSent")} <Link to="/account">{t("tabAccount")}</Link></p>;
  if (!open) return <button className="btn btn-block" onClick={() => setOpen(true)}>{t("askQuote")}</button>;
  if (isDemo) return <p className="muted small">{t("demoMsg")}</p>;
  if (!user) return <Link to={`/login?next=/a/${artist.slug}`} className="btn btn-block">{t("quoteLogin")}</Link>;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setMsg("");
    try {
      const reference_url = file ? await uploadImage(file, user.id) : null;
      await requestQuote(artist.id, user.id, {
        idea: f.idea.trim(), placement: f.placement.trim() || null, size: f.size.trim() || null,
        budget: f.budget ? Number(f.budget) : null, timing: f.timing.trim() || null,
        contact: f.contact.trim(), reference_url,
      });
      setSent(true); setF(EMPTY);
    } catch (err) { setMsg(tErr(err)); }
    setBusy(false);
  };

  return (
    <form className="card form admin-form quote-form" onSubmit={submit}>
      <h2 className="section">{t("quoteTitle")}</h2>
      <p className="serif muted">{t("quoteSub")}</p>
      <label>{t("quoteIdea")}<textarea rows={4} maxLength={2000} required placeholder={t("quoteIdeaPh")} value={f.idea} onChange={set("idea")} /></label>
      <div className="two">
        <label>{t("quotePlacement")}<input maxLength={100} placeholder={t("quotePlacementPh")} value={f.placement} onChange={set("placement")} /></label>
        <label>{t("quoteSize")}<input maxLength={100} placeholder={t("quoteSizePh")} value={f.size} onChange={set("size")} /></label>
      </div>
      <div className="two">
        <label>{t("quoteBudget")}<input type="number" min="0" inputMode="numeric" value={f.budget} onChange={set("budget")} /></label>
        <label>{t("quoteTiming")}<input maxLength={100} placeholder={t("quoteTimingPh")} value={f.timing} onChange={set("timing")} /></label>
      </div>
      <label>{t("quoteContact")}<input maxLength={200} required placeholder={t("quoteContactPh")} value={f.contact} onChange={set("contact")} /></label>
      <label>{t("quoteRef")}<input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0] || null)} /></label>
      {msg && <p className="error">{msg}</p>}
      <div className="row">
        <button className="btn" disabled={busy}>{busy ? t("saving") : t("quoteSend")}</button>
        <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>{t("cancel")}</button>
      </div>
    </form>
  );
}

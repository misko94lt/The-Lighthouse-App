// "Sei tu questo artista?" -> richiesta di rivendicazione, approvata dall'admin.
import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { claimArtist } from "../lib/api";
import { isDemo } from "../lib/supabase";
import { useT } from "../lib/i18n";

export default function ClaimBox({ artist }) {
  const { user } = useAuth();
  const { t, tErr } = useT();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [state, setState] = useState("");

  if (isDemo) return null;
  return (
    <section className="card claim">
      <strong>{t("claimTitle", { name: artist.name })}</strong>
      <p className="muted small">{t("claimText")}</p>
      {!user ? (
        <Link to={`/login?next=/a/${artist.slug}`} className="btn btn-ghost">{t("claimLogin")}</Link>
      ) : state === "sent" ? (
        <p>{t("claimSent")}</p>
      ) : !open ? (
        <button className="btn btn-ghost" onClick={() => setOpen(true)}>{t("claimBtn")}</button>
      ) : (
        <form className="form" onSubmit={async (e) => {
          e.preventDefault();
          try { await claimArtist({ artistId: artist.id, userId: user.id, message }); setState("sent"); }
          catch (err) { setState(err.code === "23505" ? t("claimDup") : tErr(err)); }
        }}>
          <textarea rows={2} placeholder={t("claimPh")} value={message} onChange={(e) => setMessage(e.target.value)} required />
          {state && <p className="error">{state}</p>}
          <button className="btn">{t("sendRequest")}</button>
        </form>
      )}
    </section>
  );
}

// "Sei tu questo artista?" -> richiesta di rivendicazione, approvata dall'admin.
import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { claimArtist } from "../lib/api";
import { isDemo } from "../lib/supabase";

export default function ClaimBox({ artist }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [state, setState] = useState("");

  if (isDemo) return null;
  return (
    <section className="card claim">
      <strong>Sei {artist.name}?</strong>
      <p className="muted small">Rivendica il profilo gratis per aggiornare foto, bio e prezzi.</p>
      {!user ? (
        <Link to={`/login?next=/a/${artist.slug}`} className="btn btn-ghost">Accedi per rivendicarlo</Link>
      ) : state === "sent" ? (
        <p>Richiesta inviata! Ti contatteremo su Instagram per verificare.</p>
      ) : !open ? (
        <button className="btn btn-ghost" onClick={() => setOpen(true)}>Rivendica profilo</button>
      ) : (
        <form className="form" onSubmit={async (e) => {
          e.preventDefault();
          try { await claimArtist({ artistId: artist.id, userId: user.id, message }); setState("sent"); }
          catch (err) { setState(err.message); }
        }}>
          <textarea rows={2} placeholder="Il tuo Instagram e come contattarti" value={message} onChange={(e) => setMessage(e.target.value)} required />
          {state && <p className="error">{state}</p>}
          <button className="btn">Invia richiesta</button>
        </form>
      )}
    </section>
  );
}

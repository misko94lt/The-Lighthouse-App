// Pannello Admin: artisti e richieste di rivendicazione.
// Si apre solo per chi ha ruolo "admin" nel database.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { isDemo } from "../lib/supabase";
import { searchArtists, deleteArtist, getClaims, setClaimStatus } from "../lib/api";
import ArtistForm from "../components/ArtistForm";
import Avatar from "../components/Avatar";

const STATUS = { pending: "In attesa", approved: "Approvata", rejected: "Rifiutata" };

export default function AdminPage() {
  const { user, profile, isAdmin } = useAuth();
  const [tab, setTab] = useState("artists");
  const [artists, setArtists] = useState(null);
  const [claims, setClaims] = useState(null);
  const [editing, setEditing] = useState(null); // null = lista, {} = nuovo, artista = modifica
  const [msg, setMsg] = useState("");

  const load = () => {
    searchArtists().then(setArtists).catch((e) => setMsg(e.message));
    getClaims().then(setClaims).catch((e) => setMsg(e.message));
  };
  useEffect(() => { if (isAdmin) load(); }, [isAdmin]);

  if (isDemo) return <Gate>Il pannello Admin funziona solo quando l'app è collegata al database Supabase.</Gate>;
  if (!user) return <Gate><Link to="/login?next=/admin" className="btn">Accedi</Link></Gate>;
  if (!profile) return <p className="muted">Caricamento…</p>;
  if (!isAdmin) return <Gate>Questo account non è admin. Per diventarlo serve un comando nel database (vedi README).</Gate>;

  if (editing) {
    return <ArtistForm artist={editing.id ? editing : null} onCancel={() => setEditing(null)}
      onDone={(saved, isNew) => { load(); setEditing(isNew ? saved : null); if (isNew) setMsg("Salvato! Ora puoi aggiungere le foto del portfolio."); }} />;
  }

  const remove = async (a) => {
    if (!window.confirm(`Eliminare ${a.name}? Spariscono anche foto e recensioni.`)) return;
    try { await deleteArtist(a.id); load(); } catch (e) { setMsg(e.message); }
  };
  const decide = async (c, status) => {
    try { await setClaimStatus(c.id, status); load(); } catch (e) { setMsg(e.message); }
  };
  const pending = claims?.filter((c) => c.status === "pending").length || 0;

  return (
    <>
      <h1 className="display page-title">Admin</h1>
      <p className="serif muted sub">Gestisci artisti e richieste: le modifiche vanno subito online</p>
      <div className="seg">
        <button className={tab === "artists" ? "on" : ""} onClick={() => setTab("artists")}>Artisti ({artists?.length ?? "…"})</button>
        <button className={tab === "claims" ? "on" : ""} onClick={() => setTab("claims")}>Richieste{pending ? ` (${pending})` : ""}</button>
      </div>
      {msg && <p className="error">{msg}</p>}

      {tab === "artists" ? (
        <>
          <button className="btn btn-block" onClick={() => { setMsg(""); setEditing({}); }}>+ Aggiungi artista</button>
          <div className="list">
            {artists?.map((a) => (
              <div key={a.id} className="card map-row">
                <Avatar url={a.avatar_url} name={a.name} size={44} />
                <Link to={`/a/${a.slug}`} className="grow plain"><strong>{a.name}</strong><br />
                  <span className="muted small">{[a.city, (a.styles || []).join(", ")].filter(Boolean).join(" · ")}</span></Link>
                <button className="link-btn" onClick={() => { setMsg(""); setEditing(a); }}>Modifica</button>
                <button className="link-btn danger" onClick={() => remove(a)}>Elimina</button>
              </div>
            ))}
            {artists?.length === 0 && <p className="muted">Ancora nessun artista. Aggiungi il primo!</p>}
          </div>
        </>
      ) : (
        <div className="list">
          {claims?.length === 0 && <p className="muted">Nessuna richiesta per ora.</p>}
          {claims?.map((c) => (
            <div key={c.id} className="card">
              <div className="row between">
                <strong>{c.profiles?.full_name || "Utente"} → <Link to={`/a/${c.artists?.slug}`}>{c.artists?.name}</Link></strong>
                <span className="tag">{STATUS[c.status]}</span>
              </div>
              {c.message && <p className="serif">"{c.message}"</p>}
              <p className="muted tiny">{new Date(c.created_at).toLocaleDateString("it-IT")}</p>
              {c.status === "pending" && (
                <div className="row">
                  <button className="btn" onClick={() => decide(c, "approved")}>Approva</button>
                  <button className="btn btn-ghost" onClick={() => decide(c, "rejected")}>Rifiuta</button>
                </div>
              )}
            </div>
          ))}
          <p className="muted tiny">Prima di approvare, verifica su Instagram che sia davvero l'artista. Approvando, il profilo passa a quella persona.</p>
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

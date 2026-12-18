// Accesso / registrazione con email e password.
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { isDemo } from "../lib/supabase";

export default function LoginPage() {
  const { signIn, signUp } = useAuth();
  const [params] = useSearchParams();
  const next = params.get("next")?.startsWith("/") ? params.get("next") : "/";
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  if (isDemo) return <p className="muted">In modalità demo l'accesso è disattivato.</p>;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setMsg("");
    const { data, error } = mode === "login" ? await signIn(email, password) : await signUp(email, password, name);
    setBusy(false);
    if (error) return setMsg(error.message);
    if (mode === "signup" && !data.session) return setMsg("Controlla la tua email e clicca il link di conferma.");
    navigate(next);
  };

  return (
    <form className="card form auth" onSubmit={submit}>
      <h1>{mode === "login" ? "Accedi" : "Crea account"}</h1>
      {mode === "signup" && <input placeholder="Nome" value={name} onChange={(e) => setName(e.target.value)} required />}
      <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
      <input type="password" placeholder="Password (min. 6 caratteri)" minLength={6} value={password}
        onChange={(e) => setPassword(e.target.value)} required autoComplete={mode === "login" ? "current-password" : "new-password"} />
      {msg && <p className="error">{msg}</p>}
      <button className="btn" disabled={busy}>{busy ? "Attendi…" : mode === "login" ? "Accedi" : "Registrati"}</button>
      <button type="button" className="link-btn" onClick={() => { setMode(mode === "login" ? "signup" : "login"); setMsg(""); }}>
        {mode === "login" ? "Non hai un account? Registrati" : "Hai già un account? Accedi"}
      </button>
    </form>
  );
}

// Accesso / registrazione con email e password.
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { isDemo } from "../lib/supabase";
import { useT } from "../lib/i18n";

export default function LoginPage() {
  const { signIn, signUp, signInWithGoogle } = useAuth();
  const { t, tErr } = useT();
  const [params] = useSearchParams();
  const raw = params.get("next") || "";
  const next = raw.startsWith("/") && !raw.startsWith("//") ? raw : "/";
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  if (isDemo) return <p className="muted">{t("loginDemo")}</p>;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setMsg("");
    const { data, error } = mode === "login" ? await signIn(email, password) : await signUp(email, password, name);
    setBusy(false);
    if (error) return setMsg(error.message);
    if (mode === "signup" && !data.session) return setMsg(t("checkEmail"));
    navigate(next);
  };

  return (
    <form className="card form auth" onSubmit={submit}>
      <h1>{mode === "login" ? t("login") : t("createAccount")}</h1>
      <button type="button" className="btn btn-ghost btn-google" onClick={async () => {
        const { error } = await signInWithGoogle(next);
        if (error) setMsg(error.message);
      }}>
        <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.9 6.1C12.5 13.6 17.8 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z"/><path fill="#FBBC05" d="M10.6 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.7 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.2 0-11.5-4.1-13.4-9.8l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>
        {t("google")}
      </button>
      <div className="or"><span>{t("orEmail")}</span></div>
      {mode === "signup" && <input placeholder={t("name")} value={name} onChange={(e) => setName(e.target.value)} required />}
      <input type="email" placeholder={t("email")} value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
      <input type="password" placeholder={t("passwordPh")} minLength={6} value={password}
        onChange={(e) => setPassword(e.target.value)} required autoComplete={mode === "login" ? "current-password" : "new-password"} />
      {msg && <p className="error">{msg}</p>}
      <button className="btn" disabled={busy}>{busy ? t("wait") : mode === "login" ? t("login") : t("signup")}</button>
      <button type="button" className="link-btn" onClick={() => { setMode(mode === "login" ? "signup" : "login"); setMsg(""); }}>
        {mode === "login" ? t("noAccount") : t("haveAccount")}
      </button>
      <p className="tiny muted center">{t("legalAccept")}<Link to="/privacy">{t("legalLink")}</Link></p>
    </form>
  );
}

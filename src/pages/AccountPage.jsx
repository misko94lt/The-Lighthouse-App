// Account: se non sei loggato mostra l'accesso, altrimenti i tuoi dati.
import { useAuth } from "../lib/auth";
import { isDemo } from "../lib/supabase";
import LoginPage from "./LoginPage";

export default function AccountPage() {
  const { user, profile, signOut } = useAuth();
  if (isDemo || !user) return <LoginPage />;
  const roles = { customer: "Cliente", artist: "Artista", admin: "Admin" };
  return (
    <section className="card form auth">
      <h1>{profile?.full_name || "Il tuo account"}</h1>
      <p className="muted">{user.email}</p>
      <p>Ruolo: <strong>{roles[profile?.role] || "Cliente"}</strong></p>
      <button className="btn btn-ghost" onClick={signOut}>Esci</button>
    </section>
  );
}

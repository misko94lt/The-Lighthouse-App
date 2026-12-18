// Account: se non sei loggato mostra l'accesso, altrimenti i tuoi dati.
import { useAuth } from "../lib/auth";
import { isDemo } from "../lib/supabase";
import { Link } from "react-router-dom";
import LoginPage from "./LoginPage";

const SettingsLink = () => <p className="center"><Link to="/impostazioni" className="btn btn-ghost">Impostazioni</Link></p>;

export default function AccountPage() {
  const { user, profile, isAdmin, signOut } = useAuth();
  if (isDemo || !user) return <><LoginPage /><SettingsLink /></>;
  const roles = { customer: "Cliente", artist: "Artista", admin: "Admin" };
  return (
    <section className="card form auth">
      <h1>{profile?.full_name || "Il tuo account"}</h1>
      <p className="muted">{user.email}</p>
      <p>Ruolo: <strong>{roles[profile?.role] || "Cliente"}</strong></p>
      {isAdmin && <Link to="/admin" className="btn">Pannello Admin</Link>}
      <button className="btn btn-ghost" onClick={signOut}>Esci</button>
      <Link to="/impostazioni" className="link-btn">Impostazioni</Link>
    </section>
  );
}

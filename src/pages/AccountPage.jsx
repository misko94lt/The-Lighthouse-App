// Account: se non sei loggato mostra l'accesso, altrimenti i tuoi dati.
import { useAuth } from "../lib/auth";
import { isDemo } from "../lib/supabase";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { getMyArtists } from "../lib/api";
import LoginPage from "./LoginPage";
import { useT } from "../lib/i18n";

function SettingsLink() {
  const { t } = useT();
  return <p className="center"><Link to="/impostazioni" className="btn btn-ghost">{t("settings")}</Link></p>;
}

export default function AccountPage() {
  const { user, profile, isAdmin, signOut } = useAuth();
  const [mine, setMine] = useState([]);
  useEffect(() => { if (user) getMyArtists(user.id).then(setMine).catch(() => {}); }, [user]);
  const { t } = useT();
  if (isDemo || !user) return <><LoginPage /><SettingsLink /></>;
  const roles = { customer: t("roleCustomer"), artist: t("roleArtist"), admin: t("roleAdmin") };
  return (
    <section className="card form auth">
      <h1>{profile?.full_name || t("yourAccount")}</h1>
      <p className="muted">{user.email}</p>
      <p>{t("role")}: <strong>{roles[profile?.role] || roles.customer}</strong></p>
      {mine.length > 0
        ? <Link to="/studio" className="btn">{t("myStudio")}</Link>
        : <Link to="/join" className="btn btn-ghost">{t("joinCta")}</Link>}
      {isAdmin && <Link to="/admin" className="btn">{t("adminPanel")}</Link>}
      <button className="btn btn-ghost" onClick={signOut}>{t("logout")}</button>
      <Link to="/impostazioni" className="link-btn">{t("settings")}</Link>
    </section>
  );
}

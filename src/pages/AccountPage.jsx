// Account: se non sei loggato mostra l'accesso, altrimenti i tuoi dati.
import { useAuth } from "../lib/auth";
import { isDemo } from "../lib/supabase";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { getMyArtists, getMyQuotes, deleteQuote } from "../lib/api";
import Avatar from "../components/Avatar";
import LoginPage from "./LoginPage";
import { useT } from "../lib/i18n";

function SettingsLink() {
  const { t } = useT();
  return <p className="center"><Link to="/impostazioni" className="btn btn-ghost">{t("settings")}</Link></p>;
}

export default function AccountPage() {
  const { user, profile, isAdmin, signOut } = useAuth();
  const [mine, setMine] = useState([]);
  const [quotes, setQuotes] = useState([]);
  const loadQuotes = () => user && getMyQuotes(user.id).then(setQuotes).catch(() => {});
  useEffect(() => {
    if (user) { getMyArtists(user.id).then(setMine).catch(() => {}); loadQuotes(); }
  }, [user]); // eslint-disable-line react-hooks/exhaustive-deps
  const { t, locale } = useT();
  if (isDemo || !user) return <><LoginPage /><SettingsLink /></>;
  const roles = { customer: t("roleCustomer"), artist: t("roleArtist"), admin: t("roleAdmin") };
  const removeQuote = async (q) => {
    if (!window.confirm(t("deleteQuoteQ"))) return;
    try { await deleteQuote(q.id); loadQuotes(); } catch { /* niente */ }
  };
  return (
    <>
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
    {quotes.length > 0 && (
      <section className="my-quotes">
        <h2 className="section">{t("myQuotes")}</h2>
        {quotes.map((q) => (
          <div key={q.id} className={`card quote quote-${q.status}`}>
            <div className="row nowrap">
              <Avatar url={q.artists?.avatar_url} name={q.artists?.name || "?"} size={36} />
              <Link to={`/a/${q.artists?.slug}`} className="grow plain"><strong>{q.artists?.name}</strong></Link>
              <span className="tag tiny">{t(`quoteStatus_${q.status}`)}</span>
            </div>
            <p className="serif muted">{q.idea}</p>
            {q.artist_reply && (
              <div className="artist-reply"><span className="tiny label-sm">{t("artistReply")}</span><p>{q.artist_reply}</p></div>
            )}
            <div className="row between">
              <span className="muted tiny">{new Date(q.created_at).toLocaleDateString(locale)}</span>
              <button className="link-btn danger" onClick={() => removeQuote(q)}>{t("delete")}</button>
            </div>
          </div>
        ))}
      </section>
    )}
    </>
  );
}

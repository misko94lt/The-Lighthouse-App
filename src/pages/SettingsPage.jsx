// Impostazioni: modalità scura e link utili.
import { Link } from "react-router-dom";
import { useTheme } from "../lib/theme";
import { useAuth } from "../lib/auth";
import Logo from "../components/Logo";
import { INSTAGRAM_URL, STORE_URL, COOKIE_URL, PRIVACY_URL, CONTACT_URL } from "../lib/links";

function Toggle({ on, onChange, label, hint }) {
  return (
    <label className="setting">
      <span className="grow"><span className="setting-label">{label}</span>{hint && <span className="muted small">{hint}</span>}</span>
      <input type="checkbox" className="switch" checked={on} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}
const Row = ({ href, to, children }) =>
  to ? <Link to={to} className="setting">{children}<span>›</span></Link>
     : <a href={href} target="_blank" rel="noreferrer" className="setting">{children}<span>›</span></a>;

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { isAdmin } = useAuth();
  return (
    <>
      <h1 className="display page-title">Impostazioni</h1>
      <p className="serif muted sub">Preferenze e privacy</p>

      <h3 className="label">Aspetto</h3>
      <Toggle label="Modalità scura" hint="Passa al tema nero inchiostro" on={theme === "dark"} onChange={(v) => setTheme(v ? "dark" : "light")} />

      <h3 className="label">Il tuo account</h3>
      <Row to="/account">Accesso e profilo</Row>
      <Row to="/artisti?fav=1">I tuoi preferiti</Row>
      {isAdmin && <Row to="/admin">Pannello Admin</Row>}

      <h3 className="label">Seguici</h3>
      <Row href={INSTAGRAM_URL}>Instagram @_thelighthousee</Row>
      <Row href={STORE_URL}>Visita il negozio</Row>

      <h3 className="label">Info</h3>
      <Row href={COOKIE_URL}>Cookie Policy</Row>
      <Row href={PRIVACY_URL}>Privacy Policy</Row>
      <Row href={CONTACT_URL}>Contattaci</Row>

      <div className="center settings-foot">
        <Logo height={56} />
        <p className="muted small">v0.2 · Fatta per chi ama l'inchiostro</p>
      </div>
    </>
  );
}

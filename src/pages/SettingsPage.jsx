// Impostazioni: modalità scura e link utili.
import { Link } from "react-router-dom";
import { useTheme } from "../lib/theme";
import { useAuth } from "../lib/auth";
import { useT, LANGS } from "../lib/i18n";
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
  const { t, lang, setLang } = useT();
  return (
    <>
      <h1 className="display page-title">{t("settings")}</h1>
      <p className="serif muted sub">{t("settingsSub")}</p>

      <h3 className="label">{t("language")}</h3>
      <div className="seg">
        {Object.entries(LANGS).map(([k, label]) => (
          <button key={k} className={lang === k ? "on" : ""} onClick={() => setLang(k)}>{label}</button>
        ))}
      </div>

      <h3 className="label">{t("appearance")}</h3>
      <Toggle label={t("darkMode")} hint={t("darkHint")} on={theme === "dark"} onChange={(v) => setTheme(v ? "dark" : "light")} />

      <h3 className="label">{t("yourAccountH")}</h3>
      <Row to="/account">{t("loginProfile")}</Row>
      <Row to="/artisti?fav=1">{t("yourFavs")}</Row>
      {isAdmin && <Row to="/admin">{t("adminPanel")}</Row>}

      <h3 className="label">{t("followUs")}</h3>
      <Row href={INSTAGRAM_URL}>Instagram @_thelighthousee</Row>
      <Row href={STORE_URL}>{t("visitStore")}</Row>

      <h3 className="label">{t("about")}</h3>
      <Row href={COOKIE_URL}>Cookie Policy</Row>
      <Row href={PRIVACY_URL}>Privacy Policy</Row>
      <Row href={CONTACT_URL}>{t("contactUs")}</Row>

      <div className="center settings-foot">
        <Logo height={56} />
        <p className="muted small">v0.3 · {t("madeFor")}</p>
      </div>
    </>
  );
}

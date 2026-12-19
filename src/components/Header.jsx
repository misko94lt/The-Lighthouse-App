import { Link } from "react-router-dom";
import Logo from "./Logo";
import { InstagramIcon, GearIcon } from "./Icons";
import { INSTAGRAM_URL } from "../lib/links";
import { useT } from "../lib/i18n";

export default function Header() {
  const { t, lang, setLang } = useT();
  return (
    <header className="header">
      <Link to="/" className="logo" aria-label="The Lighthouse, home"><Logo /></Link>
      <div className="row nowrap">
        <button className="lang-btn" onClick={() => setLang(lang === "en" ? "it" : "en")} aria-label={t("language")}>
          {lang === "en" ? "IT" : "EN"}
        </button>
        <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className="icon-btn" aria-label="Instagram"><InstagramIcon /></a>
        <Link to="/impostazioni" className="icon-btn" aria-label={t("settings")}><GearIcon /></Link>
      </div>
    </header>
  );
}

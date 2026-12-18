import { Link } from "react-router-dom";
import Logo from "./Logo";
import { InstagramIcon, GearIcon } from "./Icons";
import { INSTAGRAM_URL } from "../lib/links";

export default function Header() {
  return (
    <header className="header">
      <Link to="/" className="logo" aria-label="The Lighthouse, home"><Logo /></Link>
      <div className="row">
        <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className="icon-btn" aria-label="Instagram"><InstagramIcon /></a>
        <Link to="/impostazioni" className="icon-btn" aria-label="Impostazioni"><GearIcon /></Link>
      </div>
    </header>
  );
}

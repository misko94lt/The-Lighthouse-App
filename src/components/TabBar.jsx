// Barra con i pulsanti in basso, come in un'app.
import { NavLink } from "react-router-dom";
import { useT } from "../lib/i18n";
import { HomeIcon, CompassIcon, GridIcon, PinIcon, BagIcon, UserIcon } from "./Icons";

const tabs = [
  { to: "/", label: "tabHome", end: true, Icon: HomeIcon },
  { to: "/artisti", label: "tabArtists", Icon: CompassIcon },
  { to: "/ispirazione", label: "tabInspo", Icon: GridIcon },
  { to: "/mappa", label: "tabMap", Icon: PinIcon },
  { to: "/merch", label: "tabMerch", Icon: BagIcon },
  { to: "/account", label: "tabAccount", Icon: UserIcon },
];

export default function TabBar() {
  const { t } = useT();
  return (
    <nav className="tabbar">
      {tabs.map(({ to, label, end, Icon }) => (
        <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? "tab on" : "tab")}>
          <Icon />
          <span>{t(label)}</span>
        </NavLink>
      ))}
    </nav>
  );
}

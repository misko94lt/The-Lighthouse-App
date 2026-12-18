// Barra con i pulsanti in basso, come in un'app.
import { NavLink } from "react-router-dom";
import { HomeIcon, CompassIcon, GridIcon, PinIcon, BagIcon, UserIcon } from "./Icons";

const tabs = [
  { to: "/", label: "Home", end: true, Icon: HomeIcon },
  { to: "/artisti", label: "Artisti", Icon: CompassIcon },
  { to: "/ispirazione", label: "Ispira", Icon: GridIcon },
  { to: "/mappa", label: "Mappa", Icon: PinIcon },
  { to: "/merch", label: "Merch", Icon: BagIcon },
  { to: "/account", label: "Account", Icon: UserIcon },
];

export default function TabBar() {
  return (
    <nav className="tabbar">
      {tabs.map(({ to, label, end, Icon }) => (
        <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? "tab on" : "tab")}>
          <Icon />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

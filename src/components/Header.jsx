import { Link } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { isDemo } from "../lib/supabase";

export default function Header() {
  const { user, profile, signOut } = useAuth();
  return (
    <header className="header">
      <Link to="/" className="logo">THE LIGHTHOUSE</Link>
      {!isDemo && (user ? (
        <button className="link-btn" onClick={signOut} title={profile?.full_name || user.email}>Esci</button>
      ) : (
        <Link to="/login" className="link-btn">Accedi</Link>
      ))}
    </header>
  );
}

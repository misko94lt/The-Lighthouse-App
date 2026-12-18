// Le "pagine" dell'app e il loro indirizzo.
import { Routes, Route, Link } from "react-router-dom";
import Header from "./components/Header";
import HomePage from "./pages/HomePage";
import ArtistPage from "./pages/ArtistPage";
import LoginPage from "./pages/LoginPage";
import ArtistsPage from "./pages/ArtistsPage";
import AccountPage from "./pages/AccountPage";
import TabBar from "./components/TabBar";
import MapPage from "./pages/MapPage";
import MerchPage from "./pages/MerchPage";
import SettingsPage from "./pages/SettingsPage";
import AdminPage from "./pages/AdminPage";
import InspirationPage from "./pages/InspirationPage";
import { isDemo } from "./lib/supabase";

export default function App() {
  return (
    <>
      <Header />
      {isDemo && <div className="demo-bar">Modalità demo: dati di esempio</div>}
      <main className="container">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/artisti" element={<ArtistsPage />} />
          <Route path="/ispirazione" element={<InspirationPage />} />
          <Route path="/mappa" element={<MapPage />} />
          <Route path="/merch" element={<MerchPage />} />
          <Route path="/impostazioni" element={<SettingsPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/a/:slug" element={<ArtistPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="*" element={<p className="muted">Pagina non trovata. <Link to="/">Torna alla home</Link></p>} />
        </Routes>
      </main>
      <TabBar />
    </>
  );
}

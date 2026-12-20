// Le "pagine" dell'app e il loro indirizzo.
import { useEffect } from "react";
import { Routes, Route, Link, useLocation } from "react-router-dom";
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
import JoinPage from "./pages/JoinPage";
import StudioPage from "./pages/StudioPage";
import LegalPage from "./pages/LegalPage";
import { isDemo } from "./lib/supabase";
import { useT } from "./lib/i18n";

// Quando cambi pagina, torna in cima (come in un'app vera)
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

export default function App() {
  const { t } = useT();
  return (
    <>
      <ScrollToTop />
      <Header />
      {isDemo && <div className="demo-bar">{t("demoBar")}</div>}
      <main className="container">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/artisti" element={<ArtistsPage />} />
          <Route path="/ispirazione" element={<InspirationPage />} />
          <Route path="/mappa" element={<MapPage />} />
          <Route path="/merch" element={<MerchPage />} />
          <Route path="/impostazioni" element={<SettingsPage />} />
          <Route path="/join" element={<JoinPage />} />
          <Route path="/studio" element={<StudioPage />} />
          <Route path="/privacy" element={<LegalPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/a/:slug" element={<ArtistPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="*" element={<p className="muted">{t("notFound")} <Link to="/">{t("backHome")}</Link></p>} />
        </Routes>
      </main>
      <TabBar />
    </>
  );
}

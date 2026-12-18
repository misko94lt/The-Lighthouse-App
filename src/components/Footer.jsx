// Piè di pagina con logo e link (dalla vecchia demo).
import Logo from "./Logo";
import { STORE_URL, CONTACT_URL, PRIVACY_URL, TERMS_URL, INSTAGRAM_URL } from "../lib/links";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="sparkles">✦ ✦ ✦</div>
      <Logo height={64} size="1.6rem" />
      <p className="serif muted">Un marchio indipendente tra cultura del tatuaggio e streetwear.</p>
      <div className="footer-links">
        <a href={STORE_URL} target="_blank" rel="noreferrer">Shop</a>
        <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer">Instagram</a>
        <a href={CONTACT_URL} target="_blank" rel="noreferrer">Contatti</a>
        <a href={TERMS_URL} target="_blank" rel="noreferrer">Termini</a>
        <a href={PRIVACY_URL} target="_blank" rel="noreferrer">Privacy</a>
      </div>
      <p className="tiny muted">The Lighthouse International S.r.l. · Via S. Kosovel 8, 34149 Trieste · © {new Date().getFullYear()}</p>
    </footer>
  );
}

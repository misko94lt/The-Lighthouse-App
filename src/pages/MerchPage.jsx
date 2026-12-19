// Merch: le magliette The Lighthouse. "Compra" apre il negozio online.
import { products, COLLECTION_URL } from "../lib/merch";
import { useT } from "../lib/i18n";

export default function MerchPage() {
  const { t } = useT();
  return (
    <>
      <h1 className="display page-title">{t("merchTitle")}</h1>
      <p className="serif muted sub">{t("merchSub")}</p>
      <div className="merch-grid">
        {products.map((p) => (
          <a key={p.name} href={p.url} target="_blank" rel="noreferrer" className="card merch-card">
            <img src={p.img} alt={p.name} loading="lazy" />
            <div className="merch-info">
              <strong>{p.name}</strong>
              <span className="muted tiny">{p.sub}</span>
              <div className="row between"><strong>{p.price}</strong><span className="buy">{t("buy")}</span></div>
            </div>
          </a>
        ))}
      </div>
      <a href={COLLECTION_URL} target="_blank" rel="noreferrer" className="btn btn-block">{t("fullCollection")}</a>
      <p className="muted tiny center">{t("payOnSite")}</p>
    </>
  );
}

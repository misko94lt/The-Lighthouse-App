// Merch: le magliette The Lighthouse. "Compra" apre il negozio online.
import { products, COLLECTION_URL } from "../lib/merch";

export default function MerchPage() {
  return (
    <>
      <h1 className="display page-title">Merch shop</h1>
      <p className="serif muted sub">La cultura del tatuaggio da indossare</p>
      <div className="merch-grid">
        {products.map((p) => (
          <a key={p.name} href={p.url} target="_blank" rel="noreferrer" className="card merch-card">
            <img src={p.img} alt={p.name} loading="lazy" />
            <div className="merch-info">
              <strong>{p.name}</strong>
              <span className="muted tiny">{p.sub}</span>
              <div className="row between"><strong>{p.price}</strong><span className="buy">Compra</span></div>
            </div>
          </a>
        ))}
      </div>
      <a href={COLLECTION_URL} target="_blank" rel="noreferrer" className="btn btn-block">Vedi tutta la collezione →</a>
      <p className="muted tiny center">Il pagamento avviene sul sito thelighthouseapparel.com</p>
    </>
  );
}

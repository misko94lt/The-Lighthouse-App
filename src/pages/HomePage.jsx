// Home: presentazione, i più votati, stili, merch e community.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { searchArtists, getStyles } from "../lib/api";
import { communityPages } from "../lib/links";
import ArtistCard from "../components/ArtistCard";
import Footer from "../components/Footer";
import { InstagramIcon } from "../components/Icons";
import { useT } from "../lib/i18n";

export default function HomePage() {
  const { t } = useT();
  const [top, setTop] = useState(null);
  const [styles, setStyles] = useState([]);

  useEffect(() => {
    searchArtists().then((l) => setTop(l.slice(0, 3))).catch(() => setTop([]));
    getStyles().then(setStyles).catch(() => {});
  }, []);

  return (
    <>
      <section className="home-hero">
        <div className="kicker">✦ ✦ ✦ &nbsp;{t("heroKicker")}</div>
        <h1 className="display">{t("heroTitle1")}<br />{t("heroTitle2")}</h1>
        <p className="serif">{t("heroText")}</p>
        <div className="row">
          <Link to="/artisti" className="btn btn-light">{t("heroCta")}</Link>
          <Link to="/artisti?near=1" className="btn btn-outline-light">⌖ {t("nearMeCta")}</Link>
        </div>
      </section>

      {styles.length > 0 && (
        <>
          <h2 className="section">{t("inspoTitle")}</h2>
          <p className="serif muted sub">{t("inspoSub")}</p>
          <div className="chips">
            <Link to="/ispirazione" className="chip on">{t("all")}</Link>
            {styles.map((s) => <Link key={s} to={`/ispirazione?style=${encodeURIComponent(s)}`} className="chip">{s}</Link>)}
          </div>
        </>
      )}

      <h2 className="section">{t("topTitle")}</h2>
      <p className="serif muted sub">{t("topSub")}</p>
      {top === null && <p className="muted">{t("loading")}</p>}
      {top?.length === 0 && <p className="muted">{t("noArtistsYet")}</p>}
      <div className="list">{top?.map((a) => <ArtistCard key={a.id} artist={a} />)}</div>

      <section className="manifesto">
        <div className="sparkles">✦ ✦ ✦</div>
        <p className="serif">{t("manifesto")}</p>
        <Link to="/merch" className="btn btn-ghost">{t("shopMerch")}</Link>
      </section>

      <section className="card join-cta">
        <h2 className="section">{t("joinCtaTitle")}</h2>
        <p className="serif muted">{t("joinCtaText")}</p>
        <Link to="/join" className="btn">{t("joinCta")}</Link>
      </section>

      <h2 className="section">{t("communityTitle")}</h2>
      <p className="serif muted sub">{t("communitySub")}</p>
      <div className="ig-grid">
        {communityPages.map((p) => (
          <a key={p.handle} href={p.url} target="_blank" rel="noreferrer" className="card ig-card">
            <InstagramIcon size={26} />
            <strong>@{p.handle}</strong>
            <span className="muted tiny">{t("visit")}</span>
          </a>
        ))}
      </div>

      <Footer />
    </>
  );
}

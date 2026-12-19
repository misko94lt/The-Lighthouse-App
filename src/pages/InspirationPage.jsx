// Ispirazione: tutte le foto dei lavori a mosaico, filtrabili per stile.
// Tocchi una foto, la vedi grande e puoi andare al profilo dell'artista.
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getFeed, getStyles, PAGE_SIZE } from "../lib/api";
import Avatar from "../components/Avatar";
import { VerifiedIcon } from "../components/Icons";
import { useT } from "../lib/i18n";

export default function InspirationPage() {
  const [params, setParams] = useSearchParams();
  const { t, tErr } = useT();
  const style = params.get("style") || "";
  const [styles, setStyles] = useState([]);
  const [photos, setPhotos] = useState(null);
  const [page, setPage] = useState(0);
  const [more, setMore] = useState(false);
  const [open, setOpen] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => { getStyles().then(setStyles).catch(() => {}); }, []);

  // Ricomincia da capo quando cambia lo stile
  useEffect(() => {
    setPhotos(null); setPage(0); setError("");
    getFeed({ style, page: 0 })
      .then((l) => { setPhotos(l); setMore(l.length === PAGE_SIZE); })
      .catch((e) => setError(tErr(e)));
  }, [style]);

  const loadMore = async () => {
    const next = page + 1;
    try {
      const l = await getFeed({ style, page: next });
      setPhotos((old) => [...old, ...l]); setPage(next); setMore(l.length === PAGE_SIZE);
    } catch (e) { setError(tErr(e)); }
  };

  const pick = (s) => {
    const p = new URLSearchParams(params);
    if (s && s !== style) p.set("style", s); else p.delete("style");
    setParams(p, { replace: true });
  };

  return (
    <>
      <h1 className="display page-title">{t("inspoPage")}</h1>
      <p className="serif muted sub">{t("inspoPageSub")}</p>
      <div className="chips">
        <button className={!style ? "chip on" : "chip"} onClick={() => pick("")}>{t("all")}</button>
        {styles.map((s) => <button key={s} className={style === s ? "chip on" : "chip"} onClick={() => pick(s)}>{s}</button>)}
      </div>

      {error && <p className="error">{error}</p>}
      {photos === null && !error && <p className="muted">{t("loading")}</p>}
      {photos?.length === 0 && <p className="muted">{style ? t("noPhotosStyle") : t("noPhotos")}</p>}

      <div className="masonry">
        {photos?.map((p) => (
          <button key={p.id} className="tile" onClick={() => setOpen(p)}>
            <img src={p.url} alt={p.caption || t("workBy", { name: p.artists.name })} loading="lazy" />
            <span className="tile-name">{p.artists.name}</span>
          </button>
        ))}
      </div>
      {more && <button className="btn btn-ghost btn-block" onClick={loadMore}>{t("loadMore")}</button>}

      {open && (
        <div className="sheet-bg" onClick={() => setOpen(null)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <img src={open.url} alt={open.caption || ""} className="sheet-img" />
            {open.caption && <p className="serif">{open.caption}</p>}
            <div className="row nowrap sheet-artist">
              <Avatar url={open.artists.avatar_url} name={open.artists.name} size={48} />
              <div className="grow">
                <strong className="row">{open.artists.name}{open.artists.verified && <VerifiedIcon size={16} />}</strong>
                <span className="muted small">{[(open.artists.styles || []).slice(0, 2).join(" · "), open.artists.city].filter(Boolean).join(" · ")}</span>
              </div>
            </div>
            <Link to={`/a/${open.artists.slug}`} className="btn btn-block">{t("seeArtist")}</Link>
            <button className="btn btn-ghost btn-block" onClick={() => setOpen(null)}>{t("close")}</button>
          </div>
        </div>
      )}
    </>
  );
}

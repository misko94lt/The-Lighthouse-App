// Mappa: tutti gli artisti con un indirizzo, filtrabili per stile.
// Usa Leaflet con le mappe gratuite di OpenStreetMap.
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { searchArtists, getStyles } from "../lib/api";
import { directionsUrl } from "../lib/links";
import Avatar from "../components/Avatar";
import { NavIcon } from "../components/Icons";
import { useT } from "../lib/i18n";
import { usePosition, sortByDistance, formatKm } from "../lib/geo";

const pin = L.divIcon({ className: "map-pin", html: "<span>✦</span>", iconSize: [30, 30], iconAnchor: [15, 15] });

export default function MapPage() {
  const [all, setAll] = useState(null);
  const [styles, setStyles] = useState([]);
  const [style, setStyle] = useState("");
  const box = useRef(null);
  const map = useRef(null);
  const layer = useRef(null);
  const navigate = useNavigate();
  const { t } = useT();
  const { pos, status, locate } = usePosition();
  const me = useRef(null);

  useEffect(() => {
    searchArtists().then(setAll).catch(() => setAll([]));
    getStyles().then(setStyles).catch(() => {});
  }, []);

  const shown = useMemo(() => {
    const list = (all || []).filter((a) => a.lat != null && a.lng != null && (!style || (a.styles || []).includes(style)));
    return pos ? sortByDistance(list, pos) : list;
  }, [all, style, pos]);

  // Crea la mappa una volta sola
  useEffect(() => {
    map.current = L.map(box.current, { zoomControl: false }).setView([42.5, 12.5], 5);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18, attribution: "© OpenStreetMap",
    }).addTo(map.current);
    layer.current = L.layerGroup().addTo(map.current);
    return () => map.current.remove();
  }, []);

  // Aggiorna i segnaposto quando cambiano artisti o filtro
  useEffect(() => {
    layer.current.clearLayers();
    shown.forEach((a) => {
      L.marker([a.lat, a.lng], { icon: pin, title: a.name })
        .on("click", () => navigate(`/a/${a.slug}`))
        .addTo(layer.current);
    });
    if (pos) return; // con la posizione restiamo centrati su di te
    if (shown.length) map.current.fitBounds(shown.map((a) => [a.lat, a.lng]), { padding: [40, 40], maxZoom: 12 });
  }, [shown, navigate, pos]);

  // Pallino "sei qui" e zoom sulla tua zona
  useEffect(() => {
    if (!pos) return;
    me.current?.remove();
    me.current = L.circleMarker([pos.lat, pos.lng], { radius: 8, color: "#fff", weight: 3, fillColor: "#2f7cf6", fillOpacity: 1 }).addTo(map.current);
    map.current.setView([pos.lat, pos.lng], 12);
  }, [pos]);

  return (
    <>
      <h1 className="display page-title">{t("mapTitle")}</h1>
      <p className="serif muted sub">{t("mapSub")}</p>
      <div className="chips">
        <button className={!style ? "chip on" : "chip"} onClick={() => setStyle("")}>{t("all")}</button>
        {styles.map((s) => <button key={s} className={style === s ? "chip on" : "chip"} onClick={() => setStyle(style === s ? "" : s)}>{s}</button>)}
      </div>
      <div className="map-wrap">
        <div ref={box} className="map" />
        <button className="btn map-locate" onClick={locate} disabled={status === "asking"}>
          {status === "asking" ? t("locating") : `⌖ ${t("nearMe")}`}</button>
      </div>
      {(status === "denied" || status === "unavailable") && <p className="muted small">{t(status === "denied" ? "locDenied" : "locUnavailable")}</p>}
      {all && shown.length === 0 && <p className="muted">{t("mapEmpty")}</p>}
      <div className="list">
        {shown.map((a) => (
          <div key={a.id} className="card map-row">
            <Link to={`/a/${a.slug}`} className="row grow plain">
              <Avatar url={a.avatar_url} name={a.name} size={44} />
              <span className="grow"><strong>{a.name}</strong><br /><span className="muted small">{[a.distance != null && formatKm(a.distance), (a.styles || [])[0], a.city].filter(Boolean).join(" · ")}</span></span>
            </Link>
            <a href={directionsUrl(a)} target="_blank" rel="noreferrer" className="icon-btn" aria-label={t("directions")}><NavIcon /></a>
          </div>
        ))}
      </div>
    </>
  );
}

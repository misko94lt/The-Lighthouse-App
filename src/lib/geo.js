// "Vicino a me": posizione del telefono e distanza dagli studi.
import { useState } from "react";

const KEY = "lh_pos";

// Distanza in km tra due punti (formula dell'emisenoverso).
export function distanceKm(a, b) {
  if (!a || !b || b.lat == null || b.lng == null) return null;
  const R = 6371, rad = (x) => (x * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export const formatKm = (km) => (km == null ? "" : km < 1 ? `${Math.round(km * 1000)} m` : `${km < 10 ? km.toFixed(1) : Math.round(km)} km`);

// Ordina per distanza; chi non ha coordinate va in fondo.
export function sortByDistance(list, pos) {
  return list
    .map((a) => ({ ...a, distance: distanceKm(pos, a) }))
    .sort((x, y) => (x.distance ?? Infinity) - (y.distance ?? Infinity));
}

function saved() {
  try { return JSON.parse(sessionStorage.getItem(KEY)) || null; } catch { return null; }
}

// pos = { lat, lng } oppure null; status = idle | asking | ok | denied | unavailable
export function usePosition() {
  const [pos, setPos] = useState(saved);
  const [status, setStatus] = useState(saved() ? "ok" : "idle");

  const locate = () => new Promise((resolve) => {
    if (!navigator.geolocation) { setStatus("unavailable"); return resolve(null); }
    setStatus("asking");
    navigator.geolocation.getCurrentPosition(
      (p) => {
        const v = { lat: p.coords.latitude, lng: p.coords.longitude };
        sessionStorage.setItem(KEY, JSON.stringify(v));
        setPos(v); setStatus("ok"); resolve(v);
      },
      (err) => { setStatus(err.code === 1 ? "denied" : "unavailable"); resolve(null); },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 10 * 60 * 1000 }
    );
  });

  return { pos, status, locate };
}

// Kit "Recensiscimi": l'artista scarica un'immagine per le storie Instagram
// e un QR code da stampare, con il link al suo profilo per farsi recensire.
import { useState } from "react";
import { useT } from "../lib/i18n";

const INK = "#161514", PAPER = "#f5f3ee", MUTE = "#a29c91";

const loadImage = (src) => new Promise((ok) => {
  if (!src) return ok(null);
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => ok(img);
  img.onerror = () => ok(null);
  img.src = src;
});

// La libreria del QR si scarica solo quando serve.
const qrLib = () => import("qrcode").then((m) => m.default || m);

async function fonts() {
  try {
    await Promise.all([
      document.fonts.load('400 100px "Bebas Neue"'),
      document.fonts.load('italic 500 40px "Playfair Display"'),
      document.fonts.load('500 30px "Outfit"'),
    ]);
  } catch { /* useremo i font di sistema */ }
}

// Testo centrato che va a capo se è troppo largo.
function centerText(ctx, text, y, maxW, lineH) {
  const words = String(text).split(" ");
  const lines = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test;
  }
  lines.push(line);
  lines.forEach((l, i) => ctx.fillText(l, ctx.canvas.width / 2, y + i * lineH));
  return y + lines.length * lineH;
}

function roundedImage(ctx, img, x, y, size) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2);
  ctx.clip();
  const s = Math.min(img.width, img.height);
  ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, x, y, size, size);
  ctx.restore();
}

async function storyImage(a, url, t) {
  await fonts();
  const c = document.createElement("canvas");
  c.width = 1080; c.height = 1920;
  const ctx = c.getContext("2d");
  ctx.fillStyle = INK; ctx.fillRect(0, 0, c.width, c.height);
  ctx.textAlign = "center";

  const [logo, avatar] = await Promise.all([loadImage("/icon-512.png"), loadImage(a.avatar_url)]);
  if (logo) ctx.drawImage(logo, (1080 - 200) / 2, 130, 200, 200);
  ctx.fillStyle = MUTE; ctx.font = '400 44px "Bebas Neue", Impact, sans-serif';
  ctx.fillText("THE LIGHTHOUSE", 540, 390);

  let y = 520;
  if (avatar) { roundedImage(ctx, avatar, 390, y, 300); y += 380; } else y += 60;
  ctx.fillStyle = PAPER; ctx.font = '400 120px "Bebas Neue", Impact, sans-serif';
  y = centerText(ctx, a.name.toUpperCase(), y, 940, 120);
  ctx.font = 'italic 500 54px "Playfair Display", Georgia, serif';
  y = centerText(ctx, t("kitStoryLine"), y + 30, 900, 70);
  ctx.font = '400 64px system-ui, sans-serif';
  ctx.fillText("★ ★ ★ ★ ★", 540, y + 60);
  y += 90;

  const qr = document.createElement("canvas");
  await (await qrLib()).toCanvas(qr, url, { width: 420, margin: 2, color: { dark: INK, light: PAPER } });
  const qy = Math.min(Math.max(y + 80, 1000), 1340);
  ctx.fillStyle = PAPER; ctx.fillRect(330, qy, 420, 420);
  ctx.drawImage(qr, 330, qy);
  ctx.fillStyle = MUTE; ctx.font = '500 34px "Outfit", system-ui, sans-serif';
  ctx.fillText(t("kitScan"), 540, qy + 490);
  return c;
}

async function posterImage(a, url, t) {
  await fonts();
  const c = document.createElement("canvas");
  c.width = 1240; c.height = 1754; // A5 a 210 dpi
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
  ctx.textAlign = "center";
  ctx.fillStyle = INK; ctx.font = '400 150px "Bebas Neue", Impact, sans-serif';
  let y = centerText(ctx, t("kitPosterTitle"), 230, 1100, 150);
  ctx.font = 'italic 500 56px "Playfair Display", Georgia, serif';
  y = centerText(ctx, a.name, y + 20, 1100, 70);
  const qr = document.createElement("canvas");
  await (await qrLib()).toCanvas(qr, url, { width: 760, margin: 1, color: { dark: INK, light: "#ffffff" } });
  ctx.drawImage(qr, 240, y + 60);
  ctx.font = '500 40px "Outfit", system-ui, sans-serif';
  ctx.fillText(t("kitScan"), 620, y + 900);
  ctx.fillStyle = "#6f6a61"; ctx.font = '400 56px "Bebas Neue", Impact, sans-serif';
  ctx.fillText("THE LIGHTHOUSE", 620, 1680);
  return c;
}

// Su telefono apre la condivisione (Instagram, WhatsApp…); altrimenti scarica il file.
async function deliver(canvas, filename) {
  const blob = await new Promise((ok) => canvas.toBlob(ok, "image/png"));
  const file = new File([blob], filename, { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return; } catch (e) { if (e?.name === "AbortError") return; }
  }
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
}

export default function ReviewKit({ artist: a }) {
  const { t } = useT();
  const [busy, setBusy] = useState("");
  const url = `${window.location.origin}/a/${a.slug}?r=1`;

  const make = async (kind) => {
    setBusy(kind);
    try {
      const canvas = kind === "story"
        ? await storyImage(a, `${url}&utm_source=story`, t)
        : await posterImage(a, `${url}&utm_source=qr`, t);
      await deliver(canvas, `lighthouse-${a.slug}-${kind}.png`);
    } finally { setBusy(""); }
  };

  return (
    <div className="card kit">
      <h3 className="label">{t("kitTitle")}</h3>
      <p className="serif muted">{t("kitText")}</p>
      <div className="row">
        <button className="btn" disabled={!!busy} onClick={() => make("story")}>{busy === "story" ? t("kitMaking") : t("kitStory")}</button>
        <button className="btn btn-ghost" disabled={!!busy} onClick={() => make("poster")}>{busy === "poster" ? t("kitMaking") : t("kitPoster")}</button>
      </div>
      <button className="link-btn small" onClick={() => navigator.clipboard?.writeText(url)}>{t("kitCopy")}</button>
    </div>
  );
}

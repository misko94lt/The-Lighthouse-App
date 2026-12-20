// Anteprima del profilo di un artista quando il link viene condiviso.
// WhatsApp, Instagram, Facebook, Telegram ecc. non eseguono l'app (JavaScript):
// leggono solo i tag <meta>. vercel.json manda qui SOLO i loro "robot";
// le persone vedono l'app normale.
const SITE = "https://the-lighthouse-app-26.vercel.app";
const DEFAULT_IMAGE = `${SITE}/og-image.png`;

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const clip = (s, n) => (s && s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s || "");

async function getArtist(slug) {
  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !key || !/^[a-z0-9-]{1,80}$/i.test(slug)) return null;
  const q = `${url}/rest/v1/artists?slug=eq.${encodeURIComponent(slug)}&status=eq.approved`
    + "&select=id,name,studio_name,city,styles,bio,avatar_url,cover_url,rating_avg,review_count&limit=1";
  const r = await fetch(q, { headers: { apikey: key, Authorization: `Bearer ${key}` } });
  if (!r.ok) return null;
  const [a] = await r.json();
  if (!a) return null;
  if (!a.cover_url) {
    // Nessuna copertina: prova la prima foto del portfolio.
    const p = await fetch(`${url}/rest/v1/artist_photos?artist_id=eq.${a.id}&select=url&order=position&limit=1`,
      { headers: { apikey: key, Authorization: `Bearer ${key}` } }).then((x) => (x.ok ? x.json() : [])).catch(() => []);
    a.photo = p[0]?.url;
  }
  return a;
}

export function renderPage({ slug, artist: a }) {
  const path = /^[a-z0-9-]{1,80}$/i.test(slug) ? `/a/${slug}` : "/";
  let title = "The Lighthouse · Find your next tattoo artist";
  let desc = "Tattoo artists reviewed by the community: real reviews, healed photos, quotes.";
  let image = DEFAULT_IMAGE;
  if (a) {
    const where = [a.studio_name, a.city].filter(Boolean).join(", ");
    title = `${a.name}${where ? ` · ${where}` : ""} | The Lighthouse`;
    const rating = a.review_count > 0 ? `★ ${Number(a.rating_avg).toFixed(1)} (${a.review_count} reviews)` : "";
    const styles = (a.styles || []).slice(0, 3).join(", ");
    desc = clip([rating, styles, a.bio].filter(Boolean).join(" · "), 200);
    image = a.cover_url || a.photo || a.avatar_url || DEFAULT_IMAGE;
  }
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}" />
<meta property="og:type" content="profile" />
<meta property="og:site_name" content="The Lighthouse" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(desc)}" />
<meta property="og:image" content="${esc(image)}" />
<meta property="og:url" content="${SITE}${esc(path)}" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="canonical" href="${SITE}${esc(path)}" />
<script>location.replace(${JSON.stringify(path + "?app=1")});</script>
</head><body>
<h1>${esc(title)}</h1><p>${esc(desc)}</p>
<p><a href="${esc(path)}?app=1">Open on The Lighthouse</a></p>
</body></html>`;
}

export default async function handler(req, res) {
  const slug = String(req.query?.slug || "");
  let artist = null;
  try { artist = await getArtist(slug); } catch { /* mostra l'anteprima generica */ }
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=600, stale-while-revalidate=86400");
  res.status(200).send(renderPage({ slug, artist }));
}

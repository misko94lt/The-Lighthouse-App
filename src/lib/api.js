// Tutte le letture/scritture al database in un posto solo.
// Le regole di sicurezza vere sono nel database (supabase/schema.sql).
import { supabase, isDemo } from "./supabase";
import { demoArtists, demoPhotos, demoReviews } from "./demoData";

// Gli errori hanno un "code": l'app lo traduce (vedi strings.js).
const fail = (code, text) => Object.assign(new Error(text), { code });
const demoError = () => fail("demoMsg", "Demo mode: connect Supabase to save data.");

/* ---------- ARTISTI ---------- */
// filtri = { text, city, style, maxPrice, walkIns }
export async function searchArtists(f = {}) {
  let list;
  if (isDemo) {
    list = demoArtists;
  } else {
    let q = supabase.from("artists").select("*").eq("status", "approved");
    if (f.city) q = q.ilike("city", `%${f.city}%`);
    if (f.style) q = q.contains("styles", [f.style]);
    if (f.maxPrice) q = q.lte("price_from", f.maxPrice);
    if (f.walkIns) q = q.eq("walk_ins", true);
    q = q.order("rating_avg", { ascending: false }).order("review_count", { ascending: false }).limit(100);
    const { data, error } = await q;
    if (error) throw error;
    list = data;
  }
  // Filtri fatti qui (in demo tutti; con Supabase solo il testo libero)
  return list.filter((a) => {
    if (isDemo) {
      if (f.city && !(a.city || "").toLowerCase().includes(f.city.toLowerCase())) return false;
      if (f.style && !a.styles.includes(f.style)) return false;
      if (f.maxPrice && a.price_from > f.maxPrice) return false;
      if (f.walkIns && !a.walk_ins) return false;
    }
    if (f.text) {
      const hay = [a.name, a.studio_name, a.city, ...(a.styles || [])].join(" ").toLowerCase();
      if (!hay.includes(f.text.toLowerCase())) return false;
    }
    return true;
  });
}

export async function getArtistBySlug(slug) {
  if (isDemo) return demoArtists.find((a) => a.slug === slug) || null;
  const { data, error } = await supabase.from("artists").select("*").eq("slug", slug).maybeSingle();
  if (error) throw error;
  return data;
}

export async function getPhotos(artistId) {
  if (isDemo) return demoPhotos[artistId] || [];
  const { data, error } = await supabase
    .from("artist_photos").select("*").eq("artist_id", artistId).order("position");
  if (error) throw error;
  return data;
}

// Stili presenti nel database, per il filtro.
export async function getStyles() {
  const list = isDemo ? demoArtists : (await supabase.from("artists").select("styles").eq("status", "approved")).data || [];
  return [...new Set(list.flatMap((a) => a.styles || []))].sort();
}

/* ---------- RECENSIONI ---------- */
export async function getReviews(artistId) {
  if (isDemo) return demoReviews[artistId] || [];
  const { data, error } = await supabase
    .from("reviews")
    .select("*, profiles(full_name)")
    .eq("artist_id", artistId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

// Salva (o aggiorna) la recensione dell'utente per questo artista.
export async function saveReview({ artistId, userId, rating, comment, photoUrl, healedPhotoUrl, tattooMonth }) {
  if (isDemo) throw demoError();
  const { error } = await supabase.from("reviews").upsert(
    { artist_id: artistId, user_id: userId, rating, comment: comment || null, photo_url: photoUrl || null,
      healed_photo_url: healedPhotoUrl || null, tattoo_month: tattooMonth || null },
    { onConflict: "artist_id,user_id" }
  );
  if (error) throw error;
}

export async function deleteReview(id) {
  if (isDemo) throw demoError();
  const { error } = await supabase.from("reviews").delete().eq("id", id);
  if (error) throw error;
}

/* ---------- FOTO ---------- */
// Carica una foto nella cartella dell'utente: images/<id utente>/...
// Rimpicciolisce la foto (lato lungo max 1600 px, JPEG) prima di caricarla:
// una foto del telefono passa da 4-8 MB a circa 300 KB.
async function compressImage(file) {
  if (!/^image\/(jpeg|png|webp|heic|heif)$/.test(file.type) || typeof createImageBitmap !== "function") return file;
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff"; // i PNG trasparenti diventano su bianco, non su nero
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    bmp.close?.();
    const blob = await new Promise((ok) => canvas.toBlob(ok, "image/jpeg", 0.82));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch {
    return file; // formato che il browser non sa leggere: carichiamo l'originale
  }
}

export async function uploadImage(original, userId) {
  if (isDemo) throw demoError();
  const file = await compressImage(original);
  if (file.size > 5 * 1024 * 1024) throw fail("photoTooBig", "The photo is too big (max 5 MB).");
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
  const path = `${userId}/${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from("images").upload(path, file, { contentType: file.type });
  if (error) throw error;
  return supabase.storage.from("images").getPublicUrl(path).data.publicUrl;
}

/* ---------- RIVENDICA PROFILO ---------- */
export async function claimArtist({ artistId, userId, message }) {
  if (isDemo) throw demoError();
  const { error } = await supabase.from("artist_claims").insert({ artist_id: artistId, user_id: userId, message });
  if (error) throw error; // 23505 = richiesta già inviata
}

/* ---------- ADMIN ---------- */
// Funzionano solo se il tuo profilo ha ruolo "admin":
// il database rifiuta queste operazioni a chiunque altro.

// Trasforma "Giulia Neri" in "giulia-neri" (per il link del profilo).
export const slugify = (s) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

export async function saveArtist(fields, id) {
  if (isDemo) throw demoError();
  const q = id
    ? supabase.from("artists").update(fields).eq("id", id)
    : supabase.from("artists").insert(fields);
  const { data, error } = await q.select().single();
  if (error) throw error; // 23505 = link (slug) già usato
  return data;
}

export async function deleteArtist(id) {
  if (isDemo) throw demoError();
  const { error } = await supabase.from("artists").delete().eq("id", id);
  if (error) throw error;
}

export async function addPhoto(artistId, url, position) {
  if (isDemo) throw demoError();
  const { error } = await supabase.from("artist_photos").insert({ artist_id: artistId, url, position });
  if (error) throw error;
}

export async function deletePhoto(id) {
  if (isDemo) throw demoError();
  const { error } = await supabase.from("artist_photos").delete().eq("id", id);
  if (error) throw error;
}

// Richieste "questo profilo è mio", le più recenti prima.
export async function getClaims() {
  if (isDemo) return [];
  const { data, error } = await supabase
    .from("artist_claims")
    .select("*, artists(name, slug), profiles(full_name)")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

// status: "approved" (diventa proprietario del profilo) o "rejected"
export async function setClaimStatus(id, status) {
  if (isDemo) throw demoError();
  const { error } = await supabase.from("artist_claims").update({ status }).eq("id", id);
  if (error) throw error;
}

/* ---------- ISPIRAZIONE ---------- */
// Tutte le foto dei lavori, le più recenti prima, con l'artista che le ha fatte.
// page parte da 0; ogni pagina ha PAGE_SIZE foto.
export const PAGE_SIZE = 30;
export async function getFeed({ style = "", page = 0 } = {}) {
  if (isDemo) {
    const all = demoArtists.flatMap((a) =>
      (demoPhotos[a.id] || []).map((p) => ({ ...p, artists: a })));
    const list = style ? all.filter((p) => p.artists.styles.includes(style)) : all;
    return list.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  }
  let q = supabase
    .from("artist_photos")
    .select("id, url, caption, created_at, artists!inner(id, name, slug, styles, city, avatar_url, verified)");
  q = q.eq("artists.status", "approved");
  if (style) q = q.contains("artists.styles", [style]);
  const { data, error } = await q
    .order("created_at", { ascending: false })
    .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1);
  if (error) throw error;
  return data;
}

/* ---------- STUDIO DEL TATUATORE ---------- */
// Gli studi di cui sono proprietario (anche se ancora in attesa di approvazione).
export async function getMyArtists(userId) {
  if (isDemo || !userId) return [];
  const { data, error } = await supabase.from("artists").select("*").eq("owner_id", userId).order("created_at");
  if (error) throw error;
  return data;
}

// Il tatuatore propone il suo studio: nasce "in attesa", l'admin lo approva.
export async function submitArtist(fields, userId) {
  if (isDemo) throw demoError();
  const { data, error } = await supabase.from("artists")
    .insert({ ...fields, owner_id: userId, status: "pending", verified: false })
    .select().single();
  if (error) throw error;
  return data;
}

// Conta una visita o un clic sul profilo (view, instagram, website, directions, quote).
// Le visite si contano una volta per sessione; il proprietario non conta sé stesso.
export function trackEvent(artistId, kind) {
  if (isDemo) return;
  if (kind === "view") {
    const k = `lh_viewed_${artistId}`;
    if (sessionStorage.getItem(k)) return;
    sessionStorage.setItem(k, "1");
  }
  supabase.from("artist_events").insert({ artist_id: artistId, kind }).then(() => {}, () => {});
}

// Numeri dello studio: { view: { last30, total }, instagram: {...}, ... }
export async function getArtistStats(artistId) {
  if (isDemo) return {};
  const { data, error } = await supabase.rpc("artist_stats", { p_artist: artistId });
  if (error) throw error;
  return Object.fromEntries(data.map((r) => [r.kind, { last30: Number(r.last30), total: Number(r.total) }]));
}

/* ---------- ADMIN: tutti gli studi, anche in attesa ---------- */
export async function adminListArtists() {
  if (isDemo) return demoArtists;
  const { data, error } = await supabase.from("artists").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

export async function setArtistStatus(id, status) {
  if (isDemo) throw demoError();
  const { error } = await supabase.from("artists").update({ status }).eq("id", id);
  if (error) throw error;
}

/* ---------- RECENSIONI: risposta dell'artista e segnalazioni ---------- */
export async function replyToReview(reviewId, reply) {
  if (isDemo) throw demoError();
  const { error } = await supabase.rpc("reply_to_review", { p_review: reviewId, p_reply: reply || "" });
  if (error) throw error;
}

export async function reportReview({ reviewId, userId, reason }) {
  if (isDemo) throw demoError();
  const { error } = await supabase.from("review_reports").insert({ review_id: reviewId, user_id: userId, reason });
  if (error) {
    if (error.code === "23505") throw fail("alreadyReported", "You already reported this review.");
    throw error;
  }
}

// Admin: segnalazioni aperte, con la recensione.
export async function getReports() {
  if (isDemo) return [];
  const { data, error } = await supabase.from("review_reports")
    .select("*, reviews(id, rating, comment, photo_url, hidden, artists(name, slug), profiles(full_name))")
    .eq("status", "open").order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

// Admin: nascondi (o rimetti) una recensione e chiudi le sue segnalazioni.
export async function moderateReview(reviewId, hide) {
  if (isDemo) throw demoError();
  const { error } = await supabase.from("reviews").update({ hidden: hide }).eq("id", reviewId);
  if (error) throw error;
  const r2 = await supabase.from("review_reports").update({ status: "closed" }).eq("review_id", reviewId);
  if (r2.error) throw r2.error;
}

/* ---------- PREVENTIVI ---------- */
// fields = { idea, placement, size, budget, timing, contact, reference_url }
export async function requestQuote(artistId, userId, fields) {
  if (isDemo) throw demoError();
  const { error } = await supabase.from("quote_requests").insert({ ...fields, artist_id: artistId, user_id: userId });
  if (error) throw error;
  trackEvent(artistId, "quote");
}

// Le richieste che ho mandato io (cliente).
export async function getMyQuotes(userId) {
  if (isDemo || !userId) return [];
  const { data, error } = await supabase.from("quote_requests")
    .select("*, artists(name, slug, avatar_url)").eq("user_id", userId).order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

// Le richieste arrivate a uno studio (artista).
export async function getStudioQuotes(artistId) {
  if (isDemo) return [];
  const { data, error } = await supabase.from("quote_requests")
    .select("*, profiles(full_name)").eq("artist_id", artistId).order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

export async function answerQuote(id, status, reply) {
  if (isDemo) throw demoError();
  const { error } = await supabase.rpc("answer_quote", { p_quote: id, p_status: status, p_reply: reply || "" });
  if (error) throw error;
}

export async function deleteQuote(id) {
  if (isDemo) throw demoError();
  const { error } = await supabase.from("quote_requests").delete().eq("id", id);
  if (error) throw error;
}

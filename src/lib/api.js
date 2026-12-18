// Tutte le letture/scritture al database in un posto solo.
// Le regole di sicurezza vere sono nel database (supabase/schema.sql).
import { supabase, isDemo } from "./supabase";
import { demoArtists, demoPhotos, demoReviews } from "./demoData";

const DEMO_MSG = "Modalità demo: collega Supabase per salvare i dati.";

/* ---------- ARTISTI ---------- */
// filtri = { text, city, style, maxPrice, walkIns }
export async function searchArtists(f = {}) {
  let list;
  if (isDemo) {
    list = demoArtists;
  } else {
    let q = supabase.from("artists").select("*");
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
  const list = isDemo ? demoArtists : (await supabase.from("artists").select("styles")).data || [];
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
export async function saveReview({ artistId, userId, rating, comment, photoUrl }) {
  if (isDemo) throw new Error(DEMO_MSG);
  const { error } = await supabase.from("reviews").upsert(
    { artist_id: artistId, user_id: userId, rating, comment: comment || null, photo_url: photoUrl || null },
    { onConflict: "artist_id,user_id" }
  );
  if (error) throw error;
}

export async function deleteReview(id) {
  if (isDemo) throw new Error(DEMO_MSG);
  const { error } = await supabase.from("reviews").delete().eq("id", id);
  if (error) throw error;
}

/* ---------- FOTO ---------- */
// Carica una foto nella cartella dell'utente: images/<id utente>/...
export async function uploadImage(file, userId) {
  if (isDemo) throw new Error(DEMO_MSG);
  if (file.size > 5 * 1024 * 1024) throw new Error("La foto è troppo grande (max 5 MB).");
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
  const path = `${userId}/${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from("images").upload(path, file, { contentType: file.type });
  if (error) throw error;
  return supabase.storage.from("images").getPublicUrl(path).data.publicUrl;
}

/* ---------- RIVENDICA PROFILO ---------- */
export async function claimArtist({ artistId, userId, message }) {
  if (isDemo) throw new Error(DEMO_MSG);
  const { error } = await supabase.from("artist_claims").insert({ artist_id: artistId, user_id: userId, message });
  if (error) {
    if (error.code === "23505") throw new Error("Hai già inviato una richiesta per questo profilo.");
    throw error;
  }
}

/* ---------- ADMIN ---------- */
// Funzionano solo se il tuo profilo ha ruolo "admin":
// il database rifiuta queste operazioni a chiunque altro.

// Trasforma "Giulia Neri" in "giulia-neri" (per il link del profilo).
export const slugify = (s) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

export async function saveArtist(fields, id) {
  if (isDemo) throw new Error(DEMO_MSG);
  const q = id
    ? supabase.from("artists").update(fields).eq("id", id)
    : supabase.from("artists").insert(fields);
  const { data, error } = await q.select().single();
  if (error) {
    if (error.code === "23505") throw new Error("Esiste già un artista con questo link (slug). Cambialo.");
    throw error;
  }
  return data;
}

export async function deleteArtist(id) {
  if (isDemo) throw new Error(DEMO_MSG);
  const { error } = await supabase.from("artists").delete().eq("id", id);
  if (error) throw error;
}

export async function addPhoto(artistId, url, position) {
  if (isDemo) throw new Error(DEMO_MSG);
  const { error } = await supabase.from("artist_photos").insert({ artist_id: artistId, url, position });
  if (error) throw error;
}

export async function deletePhoto(id) {
  if (isDemo) throw new Error(DEMO_MSG);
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
  if (isDemo) throw new Error(DEMO_MSG);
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
  if (style) q = q.contains("artists.styles", [style]);
  const { data, error } = await q
    .order("created_at", { ascending: false })
    .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1);
  if (error) throw error;
  return data;
}

// src/lib/data.js
// Tutte le query al database in un posto solo.
// NB: le scritture (insert/update/delete su artisti e merch) funzioneranno
// SOLO se l'utente loggato è admin — non per una regola dell'app, ma perché
// la Row Level Security nel database (schema.sql) le blocca per tutti gli altri.

import { supabase } from "./supabase";
import * as ImagePicker from "expo-image-picker";

/* ---------- ARTISTI ---------- */
export async function getArtists() {
  const { data, error } = await supabase
    .from("artists")
    .select("*")
    .order("rating", { ascending: false });
  if (error) throw error;
  return data;
}

export async function upsertArtist(artist) {
  // se ha id -> update, altrimenti insert
  const { data, error } = await supabase
    .from("artists")
    .upsert(artist)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteArtist(id) {
  const { error } = await supabase.from("artists").delete().eq("id", id);
  if (error) throw error;
}

/* ---------- MERCH ---------- */
export async function getMerch() {
  const { data, error } = await supabase
    .from("merch")
    .select("*")
    .order("position", { ascending: true });
  if (error) throw error;
  return data;
}

export async function upsertMerch(item) {
  const { data, error } = await supabase.from("merch").upsert(item).select().single();
  if (error) throw error;
  return data;
}

export async function deleteMerch(id) {
  const { error } = await supabase.from("merch").delete().eq("id", id);
  if (error) throw error;
}

/* ---------- RECENSIONI ---------- */
export async function getReviews(artistId) {
  const { data, error } = await supabase
    .from("reviews")
    .select("*, profiles(full_name)")
    .eq("artist_id", artistId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

export async function addReview({ artistId, userId, rating, comment }) {
  // upsert così se l'utente recensisce di nuovo, aggiorna la sua recensione
  const { data, error } = await supabase
    .from("reviews")
    .upsert(
      { artist_id: artistId, user_id: userId, rating, comment },
      { onConflict: "artist_id,user_id" }
    )
    .select()
    .single();
  if (error) throw error;
  return data;
}

/* ---------- UPLOAD FOTO (solo admin) ---------- */
// Sceglie una foto dalla galleria e la carica nel bucket "images".
// Ritorna l'URL pubblico da salvare nell'artista/prodotto.
export async function pickAndUploadImage(folder = "uploads") {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) throw new Error("Permesso galleria negato");

  const res = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    quality: 0.8,
    base64: true,
  });
  if (res.canceled) return null;

  const asset = res.assets[0];
  const ext = (asset.uri.split(".").pop() || "jpg").toLowerCase();
  const path = `${folder}/${Date.now()}.${ext}`;

  // converte base64 in bytes per l'upload
  const bytes = decodeBase64(asset.base64);
  const { error } = await supabase.storage
    .from("images")
    .upload(path, bytes, { contentType: `image/${ext}`, upsert: true });
  if (error) throw error;

  const { data } = supabase.storage.from("images").getPublicUrl(path);
  return data.publicUrl;
}

function decodeBase64(b64) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";
  const lookup = {};
  for (let i = 0; i < chars.length; i++) lookup[chars[i]] = i;
  const len = b64.length;
  let bufferLength = (len * 3) / 4;
  if (b64[len - 1] === "=") bufferLength--;
  if (b64[len - 2] === "=") bufferLength--;
  const bytes = new Uint8Array(bufferLength);
  let p = 0;
  for (let i = 0; i < len; i += 4) {
    const e1 = lookup[b64[i]], e2 = lookup[b64[i + 1]], e3 = lookup[b64[i + 2]], e4 = lookup[b64[i + 3]];
    bytes[p++] = (e1 << 2) | (e2 >> 4);
    if (e3 !== 64) bytes[p++] = ((e2 & 15) << 4) | (e3 >> 2);
    if (e4 !== 64) bytes[p++] = ((e3 & 3) << 6) | (e4 & 63);
  }
  return bytes;
}

/* ============================================================
   PRENOTAZIONI (priorità 1)
   ============================================================ */

// Crea una richiesta di prenotazione (cliente loggato).
export async function createBooking({ artistId, userId, preferredDate, bodyPart, description, referenceUrl, budget }) {
  const { data, error } = await supabase
    .from("bookings")
    .insert({
      artist_id: artistId,
      user_id: userId,
      preferred_date: preferredDate || null,
      body_part: bodyPart || null,
      description: description || null,
      reference_url: referenceUrl || null,
      budget: budget || null,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

// Le prenotazioni del cliente loggato.
export async function getMyBookings(userId) {
  const { data, error } = await supabase
    .from("bookings")
    .select("*, artists(name, avatar_url, city)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

// Tutte le prenotazioni (solo admin le vedrà, per la RLS).
export async function getAllBookings() {
  const { data, error } = await supabase
    .from("bookings")
    .select("*, artists(name), profiles(full_name)")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

// Cambia lo stato di una prenotazione (accetta/rifiuta/completa).
export async function updateBookingStatus(id, status, artistNote) {
  const { data, error } = await supabase
    .from("bookings")
    .update({ status, artist_note: artistNote ?? null })
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

/* ============================================================
   RECENSIONE CON FOTO (priorità 2)
   ============================================================ */

// Come addReview, ma con foto opzionale del tatuaggio.
// "verified" viene impostato in automatico dal database (trigger).
export async function addReviewWithPhoto({ artistId, userId, rating, comment, photoUrl }) {
  const { data, error } = await supabase
    .from("reviews")
    .upsert(
      { artist_id: artistId, user_id: userId, rating, comment, photo_url: photoUrl || null },
      { onConflict: "artist_id,user_id" }
    )
    .select()
    .single();
  if (error) throw error;
  return data;
}

/* ============================================================
   RICERCA ARTISTI CON FILTRI (priorità 3)
   ============================================================ */

// filtri = { text, style, priceMax, walkIns, bodyPart }
export async function searchArtists(filtri = {}) {
  let query = supabase.from("artists").select("*");

  if (filtri.style && filtri.style !== "All") {
    query = query.ilike("style", `%${filtri.style}%`);
  }
  if (filtri.priceMax) {
    query = query.lte("price_from", filtri.priceMax);
  }
  if (filtri.walkIns) {
    query = query.eq("walk_ins", true);
  }
  if (filtri.bodyPart) {
    query = query.contains("body_parts", [filtri.bodyPart]);
  }

  query = query.order("rating", { ascending: false });

  const { data, error } = await query;
  if (error) throw error;

  // filtro testo lato client (nome o città)
  let list = data;
  if (filtri.text) {
    const t = filtri.text.toLowerCase();
    list = list.filter((a) => (a.name + " " + (a.city || "")).toLowerCase().includes(t));
  }
  return list;
}

// Carica una foto (riusa l'upload generico) — per la foto della recensione.
export async function uploadReviewPhoto() {
  return pickAndUploadImage("reviews");
}

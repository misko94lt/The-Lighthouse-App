// Modulo Admin per creare o modificare un artista (con foto).
import { useEffect, useState } from "react";
import { useAuth } from "../lib/auth";
import { saveArtist, uploadImage, slugify, getPhotos, addPhoto, deletePhoto } from "../lib/api";

const list = (s) => s.split(",").map((x) => x.trim().toLowerCase()).filter(Boolean);
const num = (s) => (s === "" || s == null ? null : Number(String(s).replace(",", ".")));

export default function ArtistForm({ artist, onDone, onCancel }) {
  const { user } = useAuth();
  const a = artist || {};
  const [f, setF] = useState({
    name: a.name || "", slug: a.slug || "", studio_name: a.studio_name || "", city: a.city || "",
    address: a.address || "", lat: a.lat ?? "", lng: a.lng ?? "",
    styles: (a.styles || []).join(", "), bio: a.bio || "", instagram: a.instagram || "", website: a.website || "",
    price_from: a.price_from ?? "", walk_ins: !!a.walk_ins, languages: (a.languages || []).join(", "),
    verified: !!a.verified, avatar_url: a.avatar_url || "", cover_url: a.cover_url || "",
  });
  const [slugTouched, setSlugTouched] = useState(!!a.slug);
  const [photos, setPhotos] = useState([]);
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => { if (a.id) getPhotos(a.id).then(setPhotos).catch(() => {}); }, [a.id]);

  const set = (k) => (e) => {
    const v = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setF((old) => ({ ...old, [k]: v, ...(k === "name" && !slugTouched ? { slug: slugify(v) } : {}) }));
  };

  const upload = (k) => async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setBusy(k); setMsg("");
    try { const url = await uploadImage(file, user.id); setF((old) => ({ ...old, [k]: url })); }
    catch (err) { setMsg(err.message); }
    setBusy("");
  };

  const addPortfolio = async (e) => {
    const files = [...e.target.files];
    setBusy("photos"); setMsg("");
    try {
      for (const [i, file] of files.entries()) {
        const url = await uploadImage(file, user.id);
        await addPhoto(a.id, url, photos.length + i);
      }
      setPhotos(await getPhotos(a.id));
    } catch (err) { setMsg(err.message); }
    setBusy(""); e.target.value = "";
  };

  const removePhoto = async (p) => {
    if (!window.confirm("Togliere questa foto dal portfolio?")) return;
    try { await deletePhoto(p.id); setPhotos(photos.filter((x) => x.id !== p.id)); } catch (err) { setMsg(err.message); }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!f.name.trim()) return setMsg("Il nome è obbligatorio.");
    const slug = slugify(f.slug || f.name);
    if (!slug) return setMsg("Il link (slug) non è valido.");
    setBusy("save"); setMsg("");
    try {
      const saved = await saveArtist({
        name: f.name.trim(), slug, studio_name: f.studio_name.trim() || null, city: f.city.trim() || null,
        address: f.address.trim() || null, lat: num(f.lat), lng: num(f.lng),
        styles: list(f.styles), bio: f.bio.trim() || null,
        instagram: f.instagram.trim().replace(/^@/, "") || null, website: f.website.trim() || null,
        price_from: num(f.price_from), walk_ins: f.walk_ins, languages: list(f.languages),
        verified: f.verified, avatar_url: f.avatar_url || null, cover_url: f.cover_url || null,
      }, a.id);
      onDone(saved, !a.id);
    } catch (err) { setMsg(err.message); }
    setBusy("");
  };

  return (
    <form className="card form admin-form" onSubmit={submit}>
      <h2 className="section">{a.id ? "Modifica artista" : "Nuovo artista"}</h2>

      <label>Nome *<input value={f.name} onChange={set("name")} required /></label>
      <label>Link del profilo<span className="muted tiny"> thelighthouse/a/{f.slug || "…"}</span>
        <input value={f.slug} onChange={(e) => { setSlugTouched(true); set("slug")(e); }} /></label>
      <label>Studio<input value={f.studio_name} onChange={set("studio_name")} /></label>
      <label>Città<input value={f.city} onChange={set("city")} /></label>
      <label>Stili <span className="muted tiny">(separati da virgola, es. blackwork, fine line)</span>
        <input value={f.styles} onChange={set("styles")} /></label>
      <label>Bio<textarea rows={3} value={f.bio} onChange={set("bio")} /></label>
      <label>Instagram <span className="muted tiny">(senza @)</span><input value={f.instagram} onChange={set("instagram")} /></label>
      <label>Sito web<input type="url" placeholder="https://…" value={f.website} onChange={set("website")} /></label>
      <label>Prezzo da (€)<input inputMode="numeric" value={f.price_from} onChange={set("price_from")} /></label>
      <label>Lingue <span className="muted tiny">(es. it, en)</span><input value={f.languages} onChange={set("languages")} /></label>
      <label className="check"><input type="checkbox" checked={f.walk_ins} onChange={set("walk_ins")} /> Accetta walk-in</label>
      <label className="check"><input type="checkbox" checked={f.verified} onChange={set("verified")} /> Profilo verificato (spunta)</label>

      <h3 className="label">Mappa</h3>
      <label>Indirizzo completo<input value={f.address} onChange={set("address")} placeholder="Via Roma 1, Milano" /></label>
      <div className="row nowrap">
        <label className="grow">Latitudine<input inputMode="decimal" value={f.lat} onChange={set("lat")} placeholder="45.4642" /></label>
        <label className="grow">Longitudine<input inputMode="decimal" value={f.lng} onChange={set("lng")} placeholder="9.19" /></label>
      </div>
      <p className="muted tiny">Per trovarle: su Google Maps tieni premuto sullo studio, poi tocca i numeri che compaiono per copiarli.</p>

      <h3 className="label">Foto</h3>
      <div className="row nowrap">
        {f.avatar_url ? <img src={f.avatar_url} alt="" className="avatar" style={{ width: 56, height: 56 }} /> : null}
        <label className="grow">Foto profilo {busy === "avatar_url" && "(caricamento…)"}<input type="file" accept="image/*" onChange={upload("avatar_url")} /></label>
      </div>
      <div className="row nowrap">
        {f.cover_url ? <img src={f.cover_url} alt="" style={{ width: 90, height: 56, objectFit: "cover", borderRadius: 8 }} /> : null}
        <label className="grow">Copertina {busy === "cover_url" && "(caricamento…)"}<input type="file" accept="image/*" onChange={upload("cover_url")} /></label>
      </div>

      {a.id ? (
        <>
          <h3 className="label">Portfolio</h3>
          <div className="grid">
            {photos.map((p) => (
              <button type="button" key={p.id} className="thumb" onClick={() => removePhoto(p)} aria-label="Togli foto">
                <img src={p.url} alt="" /><span>✕</span>
              </button>
            ))}
          </div>
          <label>Aggiungi foto dei lavori {busy === "photos" && "(caricamento…)"}
            <input type="file" accept="image/*" multiple onChange={addPortfolio} /></label>
        </>
      ) : <p className="muted tiny">Le foto del portfolio si aggiungono dopo aver salvato l'artista.</p>}

      {msg && <p className="error">{msg}</p>}
      <div className="row">
        <button className="btn" disabled={!!busy}>{busy === "save" ? "Salvataggio…" : "Salva"}</button>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Annulla</button>
      </div>
    </form>
  );
}

// Modulo per creare o modificare un artista (con foto).
// mode: "admin" (tutto), "owner" (il tatuatore modifica il suo), "join" (il tatuatore si iscrive).
import { useEffect, useState } from "react";
import { useAuth } from "../lib/auth";
import { saveArtist, submitArtist, uploadImage, slugify, getPhotos, addPhoto, deletePhoto } from "../lib/api";
import { useT } from "../lib/i18n";

const list = (s) => s.split(",").map((x) => x.trim().toLowerCase()).filter(Boolean);
const num = (s) => (s === "" || s == null ? null : Number(String(s).replace(",", ".")));

export default function ArtistForm({ artist, onDone, onCancel, mode = "admin" }) {
  const { user } = useAuth();
  const { t, tErr } = useT();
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
    catch (err) { setMsg(tErr(err)); }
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
    } catch (err) { setMsg(tErr(err)); }
    setBusy(""); e.target.value = "";
  };

  const removePhoto = async (p) => {
    if (!window.confirm(t("removePhotoQ"))) return;
    try { await deletePhoto(p.id); setPhotos(photos.filter((x) => x.id !== p.id)); } catch (err) { setMsg(tErr(err)); }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!f.name.trim()) return setMsg(t("nameRequired"));
    const slug = slugify(f.slug || f.name);
    if (!slug) return setMsg(t("slugInvalid"));
    setBusy("save"); setMsg("");
    try {
      const fields = {
        name: f.name.trim(), slug, studio_name: f.studio_name.trim() || null, city: f.city.trim() || null,
        address: f.address.trim() || null, lat: num(f.lat), lng: num(f.lng),
        styles: list(f.styles), bio: f.bio.trim() || null,
        instagram: f.instagram.trim().replace(/^@/, "") || null, website: f.website.trim() || null,
        price_from: num(f.price_from), walk_ins: f.walk_ins, languages: list(f.languages),
        avatar_url: f.avatar_url || null, cover_url: f.cover_url || null,
        ...(mode === "admin" ? { verified: f.verified } : {}),
      };
      const saved = mode === "join" && !a.id ? await submitArtist(fields, user.id) : await saveArtist(fields, a.id);
      onDone(saved, !a.id);
    } catch (err) { setMsg(err.code === "23505" ? t("slugTaken") : tErr(err)); }
    setBusy("");
  };

  return (
    <form className="card form admin-form" onSubmit={submit}>
      <h2 className="section">{mode === "join" && !a.id ? t("joinFormTitle") : a.id ? t("editArtist") : t("newArtist")}</h2>

      <label>{t("nameReq")}<input value={f.name} onChange={set("name")} required /></label>
      <label>{t("profileLink")}<span className="muted tiny"> thelighthouse/a/{f.slug || "…"}</span>
        <input value={f.slug} onChange={(e) => { setSlugTouched(true); set("slug")(e); }} /></label>
      <label>{t("studio")}<input value={f.studio_name} onChange={set("studio_name")} /></label>
      <label>{t("city")}<input value={f.city} onChange={set("city")} /></label>
      <label>{t("styles")} <span className="muted tiny">{t("stylesHint")}</span>
        <input value={f.styles} onChange={set("styles")} /></label>
      <label>{t("bio")}<textarea rows={3} value={f.bio} onChange={set("bio")} /></label>
      <label>{t("instagram")} <span className="muted tiny">{t("noAt")}</span><input value={f.instagram} onChange={set("instagram")} /></label>
      <label>{t("website")}<input type="url" placeholder="https://…" value={f.website} onChange={set("website")} /></label>
      <label>{t("priceEur")}<input inputMode="numeric" value={f.price_from} onChange={set("price_from")} /></label>
      <label>{t("languages")} <span className="muted tiny">{t("langHint")}</span><input value={f.languages} onChange={set("languages")} /></label>
      <label className="check"><input type="checkbox" checked={f.walk_ins} onChange={set("walk_ins")} /> {t("acceptsWalkIn")}</label>
      {mode === "admin" && <label className="check"><input type="checkbox" checked={f.verified} onChange={set("verified")} /> {t("verifiedCheck")}</label>}

      <h3 className="label">{t("mapH")}</h3>
      <label>{t("fullAddress")}<input value={f.address} onChange={set("address")} placeholder="Via Roma 1, Milano" /></label>
      <div className="row nowrap">
        <label className="grow">{t("latitude")}<input inputMode="decimal" value={f.lat} onChange={set("lat")} placeholder="45.4642" /></label>
        <label className="grow">{t("longitude")}<input inputMode="decimal" value={f.lng} onChange={set("lng")} placeholder="9.19" /></label>
      </div>
      <p className="muted tiny">{t("coordsHint")}</p>

      <h3 className="label">{t("photos")}</h3>
      <div className="row nowrap">
        {f.avatar_url ? <img src={f.avatar_url} alt="" className="avatar" style={{ width: 56, height: 56 }} /> : null}
        <label className="grow">{t("avatarPhoto")} {busy === "avatar_url" && t("uploading")}<input type="file" accept="image/*" onChange={upload("avatar_url")} /></label>
      </div>
      <div className="row nowrap">
        {f.cover_url ? <img src={f.cover_url} alt="" style={{ width: 90, height: 56, objectFit: "cover", borderRadius: 8 }} /> : null}
        <label className="grow">{t("coverPhoto")} {busy === "cover_url" && t("uploading")}<input type="file" accept="image/*" onChange={upload("cover_url")} /></label>
      </div>

      {a.id ? (
        <>
          <h3 className="label">{t("portfolio")}</h3>
          <div className="grid">
            {photos.map((p) => (
              <button type="button" key={p.id} className="thumb" onClick={() => removePhoto(p)} aria-label={t("removePhoto")}>
                <img src={p.url} alt="" /><span>✕</span>
              </button>
            ))}
          </div>
          <label>{t("addWorkPhotos")} {busy === "photos" && t("uploading")}
            <input type="file" accept="image/*" multiple onChange={addPortfolio} /></label>
        </>
      ) : <p className="muted tiny">{t("photosAfterSave")}</p>}

      {msg && <p className="error">{msg}</p>}
      <div className="row">
        <button className="btn" disabled={!!busy}>{busy === "save" ? t("saving") : mode === "join" && !a.id ? t("sendForReview") : t("save")}</button>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>{t("cancel")}</button>
      </div>
    </form>
  );
}

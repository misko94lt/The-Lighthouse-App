// src/screens/AdminScreen.js
// Visibile SOLO agli admin (vedi navigazione in App.js).
// Anche se qualcuno arrivasse qui, le scritture al database fallirebbero
// per la Row Level Security, che controlla il ruolo lato server.

import React, { useEffect, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, Image, StyleSheet, Alert, Switch } from "react-native";
import { Plus, Trash2, Upload } from "lucide-react-native";
import { getArtists, upsertArtist, deleteArtist, getMerch, upsertMerch, deleteMerch, pickAndUploadImage } from "../lib/data";
import { C, F } from "../lib/theme";

export default function AdminScreen() {
  const [section, setSection] = useState("artists");
  const [artists, setArtists] = useState([]);
  const [merch, setMerch] = useState([]);
  const [editing, setEditing] = useState(null); // {type, item}

  const load = async () => {
    try { setArtists(await getArtists()); setMerch(await getMerch()); } catch (e) {}
  };
  useEffect(() => { load(); }, []);

  if (editing) {
    return editing.type === "artist"
      ? <ArtistForm item={editing.item} onClose={() => { setEditing(null); load(); }} />
      : <MerchForm item={editing.item} onClose={() => { setEditing(null); load(); }} />;
  }

  const list = section === "artists" ? artists : merch;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 16 }}>
      <Text style={s.title}>ADMIN</Text>
      <Text style={s.sub}>Gestisci artisti e merch — salvati nel database</Text>

      <View style={s.tabs}>
        {[["artists", `Artisti (${artists.length})`], ["merch", `Merch (${merch.length})`]].map(([k, l]) => (
          <TouchableOpacity key={k} onPress={() => setSection(k)}
            style={[s.tab, section === k && s.tabOn]}>
            <Text style={[s.tabTxt, section === k && s.tabTxtOn]}>{l}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={s.add}
        onPress={() => setEditing({ type: section === "artists" ? "artist" : "merch", item: null })}>
        <Plus size={18} color={C.white} />
        <Text style={s.addTxt}>AGGIUNGI {section === "artists" ? "ARTISTA" : "PRODOTTO"}</Text>
      </TouchableOpacity>

      {list.map((it) => (
        <TouchableOpacity key={it.id} style={s.item}
          onPress={() => setEditing({ type: section === "artists" ? "artist" : "merch", item: it })}>
          {(it.avatar_url || it.cover_url || it.image_url)
            ? <Image source={{ uri: it.avatar_url || it.cover_url || it.image_url }} style={s.thumb} />
            : <View style={[s.thumb, s.ph]}><Text style={{ color: C.mute }}>✦</Text></View>}
          <View style={{ flex: 1 }}>
            <Text style={s.itemName}>{it.name}</Text>
            <Text style={s.itemSub}>{section === "artists" ? `${it.city || "—"} · ${it.style || "—"}` : it.subtitle}</Text>
          </View>
          <Text style={s.edit}>Modifica</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

/* ---------- Form artista ---------- */
function ArtistForm({ item, onClose }) {
  const [a, setA] = useState(() => ({
    name: "", handle: "", city: "", style: "", price: "$$", bio: "",
    tags: "", verified: false, avatar_url: "", cover_url: "",
    ...item, tags: (item?.tags || []).join(", "),
  }));
  const set = (k, v) => setA((p) => ({ ...p, [k]: v }));

  const upload = async (field) => {
    try { const url = await pickAndUploadImage("artists"); if (url) set(field, url); }
    catch (e) { Alert.alert("Errore", e.message); }
  };

  const save = async () => {
    if (!a.name.trim()) { Alert.alert("Manca il nome"); return; }
    try {
      await upsertArtist({
        ...(item?.id ? { id: item.id } : {}),
        name: a.name, handle: a.handle, city: a.city, style: a.style, price: a.price,
        bio: a.bio, verified: a.verified, avatar_url: a.avatar_url, cover_url: a.cover_url,
        tags: String(a.tags).split(",").map((t) => t.trim()).filter(Boolean),
      });
      onClose();
    } catch (e) { Alert.alert("Errore", e.message); }
  };

  const del = async () => {
    Alert.alert("Eliminare?", "", [
      { text: "Annulla" },
      { text: "Elimina", style: "destructive", onPress: async () => { await deleteArtist(item.id); onClose(); } },
    ]);
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 16 }}>
      <Text style={s.title}>{item ? "MODIFICA" : "NUOVO"} ARTISTA</Text>
      <ImgRow label="Cover" value={a.cover_url} onUpload={() => upload("cover_url")} />
      <ImgRow label="Avatar" value={a.avatar_url} onUpload={() => upload("avatar_url")} />
      <In label="Nome *" v={a.name} on={(t) => set("name", t)} />
      <In label="Instagram" v={a.handle} on={(t) => set("handle", t)} />
      <In label="Città" v={a.city} on={(t) => set("city", t)} />
      <In label="Stile" v={a.style} on={(t) => set("style", t)} />
      <In label="Tag (separati da virgola)" v={a.tags} on={(t) => set("tags", t)} />
      <In label="Bio" v={a.bio} on={(t) => set("bio", t)} multiline />
      <View style={s.switchRow}>
        <Text style={s.label}>Artista verificato</Text>
        <Switch value={a.verified} onValueChange={(v) => set("verified", v)} />
      </View>
      <Buttons onSave={save} onClose={onClose} onDelete={item ? del : null} />
    </ScrollView>
  );
}

/* ---------- Form merch ---------- */
function MerchForm({ item, onClose }) {
  const [m, setM] = useState(() => ({ name: "", subtitle: "", price: "€49,50", image_url: "", shop_url: "", ...item }));
  const set = (k, v) => setM((p) => ({ ...p, [k]: v }));
  const upload = async () => {
    try { const url = await pickAndUploadImage("merch"); if (url) set("image_url", url); }
    catch (e) { Alert.alert("Errore", e.message); }
  };
  const save = async () => {
    if (!m.name.trim()) { Alert.alert("Manca il nome"); return; }
    try { await upsertMerch({ ...(item?.id ? { id: item.id } : {}), ...m }); onClose(); }
    catch (e) { Alert.alert("Errore", e.message); }
  };
  const del = () => Alert.alert("Eliminare?", "", [
    { text: "Annulla" },
    { text: "Elimina", style: "destructive", onPress: async () => { await deleteMerch(item.id); onClose(); } },
  ]);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 16 }}>
      <Text style={s.title}>{item ? "MODIFICA" : "NUOVO"} PRODOTTO</Text>
      <ImgRow label="Foto prodotto" value={m.image_url} onUpload={upload} />
      <In label="Nome *" v={m.name} on={(t) => set("name", t)} />
      <In label="Sottotitolo" v={m.subtitle} on={(t) => set("subtitle", t)} />
      <In label="Prezzo" v={m.price} on={(t) => set("price", t)} />
      <In label="Link store" v={m.shop_url} on={(t) => set("shop_url", t)} />
      <Buttons onSave={save} onClose={onClose} onDelete={item ? del : null} />
    </ScrollView>
  );
}

/* ---------- piccoli componenti riutilizzabili ---------- */
const In = ({ label, v, on, multiline }) => (
  <View style={{ marginBottom: 12 }}>
    <Text style={s.label}>{label}</Text>
    <TextInput style={[s.input, multiline && { minHeight: 70, textAlignVertical: "top" }]}
      value={v} onChangeText={on} multiline={multiline} placeholderTextColor={C.mute} />
  </View>
);

const ImgRow = ({ label, value, onUpload }) => (
  <View style={{ marginBottom: 12 }}>
    <Text style={s.label}>{label}</Text>
    <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
      {value
        ? <Image source={{ uri: value }} style={s.imgPreview} />
        : <View style={[s.imgPreview, s.ph]}><Text style={{ color: C.mute, fontSize: 20 }}>✦</Text></View>}
      <TouchableOpacity style={s.uploadBtn} onPress={onUpload}>
        <Upload size={14} color={C.white} /><Text style={s.uploadTxt}>Carica foto</Text>
      </TouchableOpacity>
    </View>
  </View>
);

const Buttons = ({ onSave, onClose, onDelete }) => (
  <View style={{ flexDirection: "row", gap: 10, marginTop: 8 }}>
    <TouchableOpacity style={s.save} onPress={onSave}><Text style={s.saveTxt}>SALVA</Text></TouchableOpacity>
    <TouchableOpacity style={s.cancel} onPress={onClose}><Text style={s.cancelTxt}>Annulla</Text></TouchableOpacity>
    {onDelete && <TouchableOpacity style={s.del} onPress={onDelete}><Trash2 size={18} color={C.danger} /></TouchableOpacity>}
  </View>
);

const s = StyleSheet.create({
  title: { fontFamily: F.display, fontSize: 28, fontWeight: "900", letterSpacing: 1, color: C.ink },
  sub: { fontStyle: "italic", color: C.mute, marginBottom: 14 },
  tabs: { flexDirection: "row", gap: 8, marginBottom: 14 },
  tab: { flex: 1, padding: 9, borderRadius: 22, borderWidth: 1, borderColor: C.line, alignItems: "center" },
  tabOn: { backgroundColor: C.ink, borderColor: C.ink },
  tabTxt: { color: C.mute, fontWeight: "700" },
  tabTxtOn: { color: C.white },
  add: { flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 8, backgroundColor: C.ink, padding: 12, borderRadius: 10, marginBottom: 16 },
  addTxt: { color: C.white, fontWeight: "800", letterSpacing: 1 },
  item: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 12, padding: 10, marginBottom: 8 },
  thumb: { width: 50, height: 50, borderRadius: 8 },
  ph: { backgroundColor: C.bg2, alignItems: "center", justifyContent: "center" },
  itemName: { fontWeight: "700", color: C.ink, fontSize: 14 },
  itemSub: { color: C.mute, fontSize: 11.5 },
  edit: { color: C.mute, fontSize: 12 },
  label: { fontSize: 12, color: C.mute, marginBottom: 5 },
  input: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 10, padding: 11, color: C.ink },
  switchRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  imgPreview: { width: 90, height: 90, borderRadius: 10, backgroundColor: C.bg2 },
  uploadBtn: { flexDirection: "row", alignItems: "center", gap: 7, backgroundColor: C.ink, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20 },
  uploadTxt: { color: C.white, fontWeight: "700", fontSize: 12.5 },
  save: { flex: 1, backgroundColor: C.ink, borderRadius: 10, padding: 13, alignItems: "center" },
  saveTxt: { color: C.white, fontWeight: "800", letterSpacing: 1 },
  cancel: { paddingHorizontal: 18, justifyContent: "center", borderWidth: 1, borderColor: C.line, borderRadius: 10 },
  cancelTxt: { color: C.mute },
  del: { paddingHorizontal: 14, justifyContent: "center", borderWidth: 1, borderColor: C.line, borderRadius: 10 },
});

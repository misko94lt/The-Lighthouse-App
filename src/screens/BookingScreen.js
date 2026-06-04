// src/screens/BookingScreen.js
// Form di prenotazione. Il cliente lo apre dal pulsante "Book a session"
// nella scheda artista. Invia una richiesta che l'artista/admin gestirà.

import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, Image, StyleSheet, Alert } from "react-native";
import { Upload, Calendar } from "lucide-react-native";
import { createBooking, pickAndUploadImage } from "../lib/data";
import { useAuth } from "../context/AuthContext";
import { C, F } from "../lib/theme";

export default function BookingScreen({ route, navigation }) {
  const { artist } = route.params;
  const { isLoggedIn, user } = useAuth();
  const [date, setDate] = useState("");
  const [bodyPart, setBodyPart] = useState("");
  const [desc, setDesc] = useState("");
  const [budget, setBudget] = useState("");
  const [refUrl, setRefUrl] = useState("");
  const [busy, setBusy] = useState(false);

  const uploadRef = async () => {
    try { const url = await pickAndUploadImage("references"); if (url) setRefUrl(url); }
    catch (e) { Alert.alert("Errore", e.message); }
  };

  const submit = async () => {
    if (!isLoggedIn) { Alert.alert("Accedi", "Devi accedere per prenotare."); return; }
    if (!desc.trim()) { Alert.alert("Descrizione", "Descrivi cosa vorresti tatuare."); return; }
    setBusy(true);
    try {
      await createBooking({
        artistId: artist.id, userId: user.id,
        preferredDate: date, bodyPart, description: desc, referenceUrl: refUrl, budget,
      });
      Alert.alert("Richiesta inviata!", `${artist.name} riceverà la tua richiesta e ti risponderà.`, [
        { text: "OK", onPress: () => navigation.goBack() },
      ]);
    } catch (e) { Alert.alert("Errore", e.message); }
    finally { setBusy(false); }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 18 }}>
      <Text style={s.title}>PRENOTA</Text>
      <Text style={s.sub}>Richiesta per {artist.name}</Text>

      <Text style={s.label}>Data preferita</Text>
      <TextInput style={s.input} placeholder="es. 15 giugno 2026" placeholderTextColor={C.mute} value={date} onChangeText={setDate} />

      <Text style={s.label}>Zona del corpo</Text>
      <TextInput style={s.input} placeholder="es. avambraccio" placeholderTextColor={C.mute} value={bodyPart} onChangeText={setBodyPart} />

      <Text style={s.label}>Cosa vuoi tatuare *</Text>
      <TextInput style={[s.input, { minHeight: 90, textAlignVertical: "top" }]} multiline
        placeholder="Descrivi l'idea, lo stile, la dimensione..." placeholderTextColor={C.mute} value={desc} onChangeText={setDesc} />

      <Text style={s.label}>Budget indicativo</Text>
      <TextInput style={s.input} placeholder="es. 200-300€" placeholderTextColor={C.mute} value={budget} onChangeText={setBudget} />

      <Text style={s.label}>Foto di riferimento (opzionale)</Text>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 16 }}>
        {refUrl
          ? <Image source={{ uri: refUrl }} style={s.ref} />
          : <View style={[s.ref, s.ph]}><Text style={{ color: C.mute, fontSize: 22 }}>✦</Text></View>}
        <TouchableOpacity style={s.upload} onPress={uploadRef}>
          <Upload size={14} color={C.white} /><Text style={s.uploadTxt}>Carica foto</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={[s.btn, busy && { opacity: 0.6 }]} onPress={submit} disabled={busy}>
        <Calendar size={18} color={C.white} />
        <Text style={s.btnTxt}>{busy ? "INVIO..." : "INVIA RICHIESTA"}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  title: { fontFamily: F.display, fontSize: 30, fontWeight: "900", letterSpacing: 1, color: C.ink },
  sub: { fontStyle: "italic", color: C.mute, marginBottom: 18 },
  label: { fontSize: 12, color: C.mute, marginBottom: 5, marginTop: 4 },
  input: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 10, padding: 12, color: C.ink, marginBottom: 8 },
  ref: { width: 80, height: 80, borderRadius: 10 },
  ph: { backgroundColor: C.bg2, alignItems: "center", justifyContent: "center" },
  upload: { flexDirection: "row", alignItems: "center", gap: 7, backgroundColor: C.ink, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20 },
  uploadTxt: { color: C.white, fontWeight: "700", fontSize: 12.5 },
  btn: { flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 8, backgroundColor: C.ink, borderRadius: 12, padding: 15, marginTop: 6 },
  btnTxt: { color: C.white, fontWeight: "800", letterSpacing: 1.5 },
});

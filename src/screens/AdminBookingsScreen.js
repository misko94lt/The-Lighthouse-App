// src/screens/AdminBookingsScreen.js
// L'admin vede tutte le richieste di prenotazione e le gestisce:
// accetta, rifiuta, segna come completata. Quando è "completata", il cliente
// potrà lasciare una recensione VERIFICATA.

import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Alert } from "react-native";
import { getAllBookings, updateBookingStatus } from "../lib/data";
import { C, F } from "../lib/theme";

const STATUS_LABEL = {
  pending: "In attesa", accepted: "Accettata", declined: "Rifiutata",
  completed: "Completata", cancelled: "Annullata",
};

export default function AdminBookingsScreen() {
  const [bookings, setBookings] = useState([]);
  const load = async () => { try { setBookings(await getAllBookings()); } catch (e) {} };
  useEffect(() => { load(); }, []);

  const setStatus = async (id, status) => {
    try { await updateBookingStatus(id, status); load(); }
    catch (e) { Alert.alert("Errore", e.message); }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 16 }}>
      <Text style={s.title}>PRENOTAZIONI</Text>
      <Text style={s.sub}>Richieste dei clienti</Text>

      {bookings.map((b) => (
        <View key={b.id} style={s.card}>
          <View style={s.top}>
            <Text style={s.name}>{b.profiles?.full_name || "Cliente"} → {b.artists?.name}</Text>
            <Text style={[s.badge, s["st_" + b.status]]}>{STATUS_LABEL[b.status]}</Text>
          </View>
          {!!b.preferred_date && <Text style={s.row}>📅 {b.preferred_date}</Text>}
          {!!b.body_part && <Text style={s.row}>📍 {b.body_part}</Text>}
          {!!b.description && <Text style={s.desc}>{b.description}</Text>}
          {!!b.budget && <Text style={s.row}>💰 {b.budget}</Text>}

          <View style={s.actions}>
            {b.status === "pending" && (
              <>
                <TouchableOpacity style={[s.act, s.accept]} onPress={() => setStatus(b.id, "accepted")}>
                  <Text style={s.actTxt}>Accetta</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[s.act, s.decline]} onPress={() => setStatus(b.id, "declined")}>
                  <Text style={[s.actTxt, { color: C.danger }]}>Rifiuta</Text>
                </TouchableOpacity>
              </>
            )}
            {b.status === "accepted" && (
              <TouchableOpacity style={[s.act, s.complete]} onPress={() => setStatus(b.id, "completed")}>
                <Text style={[s.actTxt, { color: C.white }]}>Segna completata</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      ))}
      {!bookings.length && <Text style={s.empty}>Nessuna prenotazione ancora.</Text>}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  title: { fontFamily: F.display, fontSize: 28, fontWeight: "900", letterSpacing: 1, color: C.ink },
  sub: { fontStyle: "italic", color: C.mute, marginBottom: 14 },
  card: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 14, padding: 14, marginBottom: 10 },
  top: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 },
  name: { fontWeight: "800", color: C.ink, fontSize: 14, flex: 1 },
  badge: { fontSize: 10, fontWeight: "800", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 12, overflow: "hidden", color: C.white },
  st_pending: { backgroundColor: "#9a8f7e" },
  st_accepted: { backgroundColor: "#2e7d32" },
  st_declined: { backgroundColor: C.danger },
  st_completed: { backgroundColor: C.ink },
  st_cancelled: { backgroundColor: "#999" },
  row: { color: C.ink, fontSize: 13, marginTop: 3 },
  desc: { color: C.mute, fontSize: 13.5, lineHeight: 19, marginTop: 6 },
  actions: { flexDirection: "row", gap: 8, marginTop: 12 },
  act: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: 20, borderWidth: 1 },
  accept: { backgroundColor: "#e8f5e9", borderColor: "#2e7d32" },
  decline: { backgroundColor: "transparent", borderColor: C.line },
  complete: { backgroundColor: C.ink, borderColor: C.ink },
  actTxt: { fontWeight: "700", fontSize: 13, color: "#2e7d32" },
  empty: { color: C.mute, fontStyle: "italic", textAlign: "center", padding: 30 },
});

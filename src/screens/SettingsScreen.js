// src/screens/SettingsScreen.js
import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Linking, ScrollView } from "react-native";
import { useAuth } from "../context/AuthContext";
import { C, F } from "../lib/theme";

export default function SettingsScreen() {
  const { profile, user, signOut, isAdmin } = useAuth();
  const Row = ({ label, onPress }) => (
    <TouchableOpacity style={s.row} onPress={onPress}>
      <Text style={s.rowTxt}>{label}</Text><Text style={s.chev}>›</Text>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 18 }}>
      <Text style={s.title}>SETTINGS</Text>

      <View style={s.account}>
        <Text style={s.name}>{profile?.full_name || "Cliente"}</Text>
        <Text style={s.email}>{user?.email}</Text>
        <Text style={[s.badge, isAdmin && s.badgeAdmin]}>{isAdmin ? "ADMIN" : "CLIENTE"}</Text>
      </View>

      <Text style={s.head}>FOLLOW US</Text>
      <Row label="Instagram @_thelighthousee" onPress={() => Linking.openURL("https://www.instagram.com/_thelighthousee/")} />
      <Row label="Visita lo store" onPress={() => Linking.openURL("https://thelighthouseapparel.com/collections/t-shirts")} />

      <Text style={s.head}>LEGALE</Text>
      <Row label="Privacy Policy" onPress={() => Linking.openURL("https://thelighthouseapparel.com/policies/privacy-policy")} />
      <Row label="Termini e Condizioni" onPress={() => Linking.openURL("https://thelighthouseapparel.com/policies/terms-of-service")} />

      <TouchableOpacity style={s.logout} onPress={signOut}>
        <Text style={s.logoutTxt}>ESCI</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  title: { fontFamily: F.display, fontSize: 32, fontWeight: "900", letterSpacing: 1, color: C.ink, marginBottom: 16 },
  account: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 14, padding: 16, alignItems: "center" },
  name: { fontSize: 18, fontWeight: "800", color: C.ink },
  email: { color: C.mute, marginTop: 2 },
  badge: { marginTop: 10, fontSize: 11, fontWeight: "800", letterSpacing: 1, color: C.mute, borderWidth: 1, borderColor: C.line, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 4 },
  badgeAdmin: { color: C.white, backgroundColor: C.ink, borderColor: C.ink },
  head: { fontFamily: F.display, fontSize: 15, fontWeight: "900", letterSpacing: 1.5, color: C.ink, marginTop: 26, marginBottom: 4 },
  row: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: C.line },
  rowTxt: { color: C.ink, fontSize: 14.5 },
  chev: { color: C.mute, fontSize: 18 },
  logout: { marginTop: 30, borderWidth: 1, borderColor: C.line, borderRadius: 12, padding: 14, alignItems: "center" },
  logoutTxt: { color: C.danger, fontWeight: "800", letterSpacing: 1 },
});

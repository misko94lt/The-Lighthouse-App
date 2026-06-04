// src/screens/AuthScreen.js
// Login / Registrazione. Chi si registra diventa "customer" automaticamente
// (lo decide il database). Tu diventi admin solo dal pannello Supabase.

import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView } from "react-native";
import { useAuth } from "../context/AuthContext";
import { C, F } from "../lib/theme";

export default function AuthScreen() {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState("login"); // login | signup
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    try {
      if (mode === "login") {
        const { error } = await signIn(email.trim(), pw);
        if (error) throw error;
      } else {
        const { error } = await signUp(email.trim(), pw, name.trim());
        if (error) throw error;
        Alert.alert("Quasi fatto", "Controlla la mail per confermare l'account, poi accedi.");
        setMode("login");
      }
    } catch (e) {
      Alert.alert("Errore", e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={s.wrap}>
      <Text style={s.logo}>THE LIGHTHOUSE</Text>
      <Text style={s.tagline}>Find your next ink</Text>

      {mode === "signup" && (
        <TextInput style={s.input} placeholder="Nome" placeholderTextColor={C.mute}
          value={name} onChangeText={setName} />
      )}
      <TextInput style={s.input} placeholder="Email" placeholderTextColor={C.mute}
        autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
      <TextInput style={s.input} placeholder="Password" placeholderTextColor={C.mute}
        secureTextEntry value={pw} onChangeText={setPw} />

      <TouchableOpacity style={s.btn} onPress={submit} disabled={busy}>
        <Text style={s.btnTxt}>{busy ? "..." : mode === "login" ? "ACCEDI" : "REGISTRATI"}</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => setMode(mode === "login" ? "signup" : "login")}>
        <Text style={s.switch}>
          {mode === "login" ? "Non hai un account? Registrati" : "Hai già un account? Accedi"}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  wrap: { flexGrow: 1, justifyContent: "center", padding: 28, backgroundColor: C.bg },
  logo: { fontFamily: F.display, fontSize: 34, fontWeight: "900", letterSpacing: 3, color: C.ink, textAlign: "center" },
  tagline: { fontFamily: F.body, fontStyle: "italic", color: C.mute, textAlign: "center", marginBottom: 28 },
  input: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 12, padding: 14, fontSize: 15, color: C.ink, marginBottom: 12 },
  btn: { backgroundColor: C.ink, borderRadius: 12, padding: 15, alignItems: "center", marginTop: 6 },
  btnTxt: { color: C.white, fontWeight: "800", letterSpacing: 1.5, fontSize: 15 },
  switch: { color: C.mute, textAlign: "center", marginTop: 18, fontSize: 13 },
});

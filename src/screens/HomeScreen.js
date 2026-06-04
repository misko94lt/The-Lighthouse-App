// src/screens/HomeScreen.js
import React, { useEffect, useState } from "react";
import { View, Text, Image, ScrollView, TouchableOpacity, StyleSheet } from "react-native";
import { MapPin } from "lucide-react-native";
import { getArtists } from "../lib/data";
import Stars from "../components/Stars";
import { C, F } from "../lib/theme";

export default function HomeScreen({ navigation }) {
  const [top, setTop] = useState([]);
  useEffect(() => {
    const load = async () => { try { setTop((await getArtists()).slice(0, 3)); } catch (e) {} };
    return navigation.addListener("focus", load);
  }, [navigation]);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={s.hero}>
        <Text style={s.logo}>THE LIGHTHOUSE</Text>
        <Text style={s.h1}>FIND YOUR{"\n"}NEXT INK</Text>
        <Text style={s.tag}>Discover, rate and book the world's best tattoo artists.</Text>
        <TouchableOpacity style={s.cta} onPress={() => navigation.navigate("Artists")}>
          <Text style={s.ctaTxt}>EXPLORE ARTISTS</Text>
        </TouchableOpacity>
      </View>

      <Text style={s.section}>TOP RATED</Text>
      {top.map((a) => (
        <TouchableOpacity key={a.id} style={s.card}
          onPress={() => navigation.navigate("ArtistDetail", { artist: a })}>
          {a.cover_url
            ? <Image source={{ uri: a.cover_url }} style={s.cover} />
            : <View style={[s.cover, s.ph]}><Text style={{ color: C.mute }}>✦</Text></View>}
          <View style={{ padding: 12 }}>
            <Text style={s.name}>{a.name}</Text>
            <View style={s.row}><MapPin size={12} color={C.ink} /><Text style={s.city}>{a.city}</Text></View>
            <View style={[s.row, { marginTop: 5 }]}>
              <Stars value={a.rating} /><Text style={s.rating}>{Number(a.rating).toFixed(1)}</Text>
            </View>
          </View>
        </TouchableOpacity>
      ))}
      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  hero: { padding: 24, paddingTop: 40, backgroundColor: C.bg2 },
  logo: { fontFamily: F.display, fontSize: 18, fontWeight: "900", letterSpacing: 3, color: C.ink },
  h1: { fontFamily: F.display, fontSize: 46, fontWeight: "900", color: C.ink, marginTop: 12, lineHeight: 46 },
  tag: { fontStyle: "italic", color: C.mute, marginTop: 8, maxWidth: 280 },
  cta: { backgroundColor: C.ink, alignSelf: "flex-start", paddingHorizontal: 24, paddingVertical: 12, borderRadius: 26, marginTop: 16 },
  ctaTxt: { color: C.white, fontWeight: "800", letterSpacing: 1.5 },
  section: { fontFamily: F.display, fontSize: 22, fontWeight: "900", letterSpacing: 1, color: C.ink, padding: 16, paddingBottom: 8 },
  card: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 16, overflow: "hidden", marginHorizontal: 16, marginBottom: 14 },
  cover: { width: "100%", height: 140 },
  ph: { backgroundColor: C.bg2, alignItems: "center", justifyContent: "center" },
  name: { fontSize: 16, fontWeight: "800", color: C.ink },
  row: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 5 },
  city: { fontSize: 12, color: C.mute },
  rating: { fontWeight: "800", color: C.ink },
});

// src/screens/ArtistsScreen.js
import React, { useEffect, useState } from "react";
import { View, Text, TextInput, FlatList, Image, TouchableOpacity, StyleSheet } from "react-native";
import { MapPin } from "lucide-react-native";
import { getArtists } from "../lib/data";
import Stars from "../components/Stars";
import { C, F } from "../lib/theme";

export default function ArtistsScreen({ navigation }) {
  const [artists, setArtists] = useState([]);
  const [q, setQ] = useState("");

  const load = async () => {
    try { setArtists(await getArtists()); } catch (e) {}
  };
  useEffect(() => {
    const unsub = navigation.addListener("focus", load); // ricarica entrando
    return unsub;
  }, [navigation]);

  const list = artists.filter((a) =>
    (a.name + a.city + a.style).toLowerCase().includes(q.toLowerCase())
  );

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={s.header}>
        <Text style={s.title}>ARTISTS</Text>
        <TextInput style={s.search} placeholder="Cerca artista, città o stile..."
          placeholderTextColor={C.mute} value={q} onChangeText={setQ} />
      </View>
      <FlatList
        data={list}
        keyExtractor={(it) => String(it.id)}
        contentContainerStyle={{ padding: 16, gap: 14 }}
        renderItem={({ item }) => (
          <TouchableOpacity style={s.card} onPress={() => navigation.navigate("ArtistDetail", { artist: item })}>
            {item.cover_url ? (
              <Image source={{ uri: item.cover_url }} style={s.cover} />
            ) : (
              <View style={[s.cover, s.placeholder]}><Text style={s.ph}>✦</Text></View>
            )}
            <View style={{ padding: 12 }}>
              <Text style={s.name}>{item.name}</Text>
              <Text style={s.style}>{item.style}</Text>
              <View style={s.row}>
                <MapPin size={13} color={C.ink} />
                <Text style={s.city}>{item.city}</Text>
              </View>
              <View style={[s.row, { marginTop: 6 }]}>
                <Stars value={item.rating} />
                <Text style={s.rating}>{Number(item.rating).toFixed(1)}</Text>
                <Text style={s.reviews}>({item.reviews_count})</Text>
              </View>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const s = StyleSheet.create({
  header: { padding: 16, paddingBottom: 6 },
  title: { fontFamily: F.display, fontSize: 32, fontWeight: "900", letterSpacing: 1, color: C.ink, marginBottom: 10 },
  search: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 24, paddingHorizontal: 16, paddingVertical: 11, color: C.ink },
  card: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 16, overflow: "hidden" },
  cover: { width: "100%", height: 150 },
  placeholder: { backgroundColor: C.bg2, alignItems: "center", justifyContent: "center" },
  ph: { fontSize: 28, color: C.mute },
  name: { fontSize: 17, fontWeight: "800", color: C.ink },
  style: { fontSize: 12, color: C.mute, marginTop: 1 },
  row: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 6 },
  city: { fontSize: 12, color: C.mute },
  rating: { fontSize: 14, fontWeight: "800", color: C.ink },
  reviews: { fontSize: 11, color: C.mute },
});

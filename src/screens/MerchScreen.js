// src/screens/MerchScreen.js
import React, { useEffect, useState } from "react";
import { View, Text, FlatList, Image, TouchableOpacity, StyleSheet, Linking } from "react-native";
import { getMerch } from "../lib/data";
import { C, F } from "../lib/theme";

export default function MerchScreen({ navigation }) {
  const [merch, setMerch] = useState([]);
  const load = async () => { try { setMerch(await getMerch()); } catch (e) {} };
  useEffect(() => navigation.addListener("focus", load), [navigation]);

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <FlatList
        data={merch}
        keyExtractor={(it) => String(it.id)}
        numColumns={2}
        columnWrapperStyle={{ gap: 12, paddingHorizontal: 16 }}
        contentContainerStyle={{ gap: 12, paddingVertical: 16 }}
        ListHeaderComponent={
          <View style={{ paddingHorizontal: 16, paddingBottom: 6 }}>
            <Text style={s.title}>MERCH SHOP</Text>
            <Text style={s.sub}>Tattoo culture you can wear</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity style={s.card} onPress={() => item.shop_url && Linking.openURL(item.shop_url)}>
            {item.image_url ? (
              <Image source={{ uri: item.image_url }} style={s.img} />
            ) : (
              <View style={[s.img, s.ph]}><Text style={{ color: C.mute, fontSize: 24 }}>✦</Text></View>
            )}
            <View style={{ padding: 10 }}>
              <Text style={s.name}>{item.name}</Text>
              <Text style={s.psub}>{item.subtitle}</Text>
              <Text style={s.price}>{item.price}</Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const s = StyleSheet.create({
  title: { fontFamily: F.display, fontSize: 32, fontWeight: "900", letterSpacing: 1, color: C.ink },
  sub: { fontStyle: "italic", color: C.mute, marginTop: 2 },
  card: { flex: 1, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 14, overflow: "hidden" },
  img: { width: "100%", height: 170 },
  ph: { backgroundColor: C.bg2, alignItems: "center", justifyContent: "center" },
  name: { fontWeight: "700", color: C.ink, fontSize: 13.5 },
  psub: { color: C.mute, fontSize: 10.5, marginTop: 1 },
  price: { fontWeight: "900", color: C.ink, fontSize: 16, marginTop: 6 },
});

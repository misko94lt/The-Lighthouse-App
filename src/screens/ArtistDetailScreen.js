// src/screens/ArtistDetailScreen.js
// Dettaglio artista + recensioni. Qualsiasi CLIENTE loggato può lasciare
// una recensione con stelline e commento.

import React, { useEffect, useState } from "react";
import { View, Text, Image, ScrollView, TextInput, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { MapPin, Calendar, Upload, BadgeCheck } from "lucide-react-native";
import { getReviews, addReviewWithPhoto, pickAndUploadImage } from "../lib/data";
import { useAuth } from "../context/AuthContext";
import Stars from "../components/Stars";
import { C, F } from "../lib/theme";

export default function ArtistDetailScreen({ route, navigation }) {
  const { artist } = route.params;
  const { isLoggedIn, user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [myRating, setMyRating] = useState(5);
  const [myComment, setMyComment] = useState("");
  const [myPhoto, setMyPhoto] = useState("");

  const load = async () => {
    try { setReviews(await getReviews(artist.id)); } catch (e) {}
  };
  useEffect(() => { load(); }, []);

  const submit = async () => {
    if (!isLoggedIn) { Alert.alert("Accedi", "Devi accedere per lasciare una recensione."); return; }
    try {
      await addReviewWithPhoto({ artistId: artist.id, userId: user.id, rating: myRating, comment: myComment.trim(), photoUrl: myPhoto });
      setMyComment(""); setMyPhoto("");
      load();
      Alert.alert("Grazie!", "Recensione pubblicata.");
    } catch (e) { Alert.alert("Errore", e.message); }
  };

  const uploadPhoto = async () => {
    try { const url = await pickAndUploadImage("reviews"); if (url) setMyPhoto(url); }
    catch (e) { Alert.alert("Errore", e.message); }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }}>
      {artist.cover_url ? (
        <Image source={{ uri: artist.cover_url }} style={s.cover} />
      ) : (
        <View style={[s.cover, s.ph]}><Text style={{ fontSize: 32, color: C.mute }}>✦</Text></View>
      )}

      <View style={{ padding: 18 }}>
        <Text style={s.name}>{artist.name}</Text>
        <Text style={s.handle}>{artist.handle} · {artist.style}</Text>
        <View style={s.row}><MapPin size={14} color={C.ink} /><Text style={s.city}>{artist.city}</Text></View>

        <View style={[s.row, { marginTop: 10 }]}>
          <Stars value={artist.rating} size={16} />
          <Text style={s.rating}>{Number(artist.rating).toFixed(1)}</Text>
          <Text style={s.reviews}>· {artist.reviews_count} recensioni</Text>
        </View>

        {!!artist.bio && <Text style={s.bio}>{artist.bio}</Text>}

        {/* Prenota */}
        <TouchableOpacity style={s.book} onPress={() => navigation.navigate("Booking", { artist })}>
          <Calendar size={18} color={C.white} />
          <Text style={s.bookTxt}>BOOK A SESSION</Text>
        </TouchableOpacity>

        {/* Lascia una recensione */}
        <Text style={s.section}>LASCIA UNA RECENSIONE</Text>
        <Stars value={myRating} size={26} onChange={setMyRating} />
        <TextInput style={s.input} placeholder="Scrivi un commento..." placeholderTextColor={C.mute}
          multiline value={myComment} onChangeText={setMyComment} />
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginTop: 8 }}>
          {myPhoto
            ? <Image source={{ uri: myPhoto }} style={s.revPhoto} />
            : <View style={[s.revPhoto, s.ph]}><Text style={{ color: C.mute }}>✦</Text></View>}
          <TouchableOpacity style={s.uploadBtn} onPress={uploadPhoto}>
            <Upload size={14} color={C.white} /><Text style={s.uploadTxt}>Foto del tatuaggio</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={s.btn} onPress={submit}>
          <Text style={s.btnTxt}>PUBBLICA</Text>
        </TouchableOpacity>

        {/* Recensioni esistenti */}
        <Text style={s.section}>RECENSIONI</Text>
        {reviews.map((r) => (
          <View key={r.id} style={s.review}>
            <View style={s.reviewTop}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
                <Text style={s.reviewer}>{r.profiles?.full_name || "Cliente"}</Text>
                {r.verified && <BadgeCheck size={14} color="#2e7d32" />}
              </View>
              <Stars value={r.rating} size={12} />
            </View>
            {r.verified && <Text style={s.verifiedTag}>Cliente verificato</Text>}
            {!!r.comment && <Text style={s.comment}>{r.comment}</Text>}
            {!!r.photo_url && <Image source={{ uri: r.photo_url }} style={s.reviewImg} />}
          </View>
        ))}
        {!reviews.length && <Text style={s.empty}>Ancora nessuna recensione. Sii il primo!</Text>}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  cover: { width: "100%", height: 240 },
  book: { flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 8, backgroundColor: C.ink, borderRadius: 12, padding: 14, marginTop: 16 },
  bookTxt: { color: C.white, fontWeight: "800", letterSpacing: 1.5 },
  revPhoto: { width: 70, height: 70, borderRadius: 10 },
  uploadBtn: { flexDirection: "row", alignItems: "center", gap: 7, backgroundColor: C.ink, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20 },
  uploadTxt: { color: C.white, fontWeight: "700", fontSize: 12.5 },
  verifiedTag: { color: "#2e7d32", fontSize: 11, fontWeight: "700", marginBottom: 4 },
  reviewImg: { width: "100%", height: 180, borderRadius: 10, marginTop: 8 },
  ph: { backgroundColor: C.bg2, alignItems: "center", justifyContent: "center" },
  name: { fontSize: 28, fontWeight: "900", color: C.ink },
  handle: { fontSize: 13, color: C.mute, marginTop: 2 },
  row: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 8 },
  city: { fontSize: 13, color: C.ink },
  rating: { fontSize: 16, fontWeight: "800", color: C.ink },
  reviews: { fontSize: 12, color: C.mute },
  bio: { fontSize: 14.5, lineHeight: 22, color: C.ink, marginTop: 14 },
  section: { fontFamily: F.display, fontSize: 16, fontWeight: "900", letterSpacing: 1.5, color: C.ink, marginTop: 26, marginBottom: 10 },
  input: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 12, padding: 12, color: C.ink, minHeight: 60, marginTop: 10, textAlignVertical: "top" },
  btn: { backgroundColor: C.ink, borderRadius: 12, padding: 13, alignItems: "center", marginTop: 10 },
  btnTxt: { color: C.white, fontWeight: "800", letterSpacing: 1.5 },
  review: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 14, padding: 13, marginBottom: 10 },
  reviewTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 5 },
  reviewer: { fontWeight: "700", color: C.ink, fontSize: 13.5 },
  comment: { color: C.mute, fontSize: 13.5, lineHeight: 20 },
  empty: { color: C.mute, fontStyle: "italic", textAlign: "center", padding: 20 },
});

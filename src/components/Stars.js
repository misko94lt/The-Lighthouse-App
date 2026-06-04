// src/components/Stars.js
import React from "react";
import { View, TouchableOpacity } from "react-native";
import { Star } from "lucide-react-native";
import { C } from "../lib/theme";

export default function Stars({ value = 0, size = 14, onChange }) {
  return (
    <View style={{ flexDirection: "row", gap: 2 }}>
      {[1, 2, 3, 4, 5].map((i) => {
        const filled = i <= Math.round(value);
        const star = (
          <Star size={size} color={C.ink} fill={filled ? C.ink : "transparent"} />
        );
        return onChange ? (
          <TouchableOpacity key={i} onPress={() => onChange(i)}>{star}</TouchableOpacity>
        ) : (
          <View key={i}>{star}</View>
        );
      })}
    </View>
  );
}

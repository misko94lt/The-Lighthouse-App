// App.js
// Punto d'ingresso. Decide cosa mostrare:
// - se non sei loggato -> schermata di login
// - se sei loggato -> le tab; la tab ADMIN appare SOLO se sei admin.

import React from "react";
import { View, ActivityIndicator } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Home, Compass, ShoppingBag, ShieldCheck, Settings, Calendar } from "lucide-react-native";

import { AuthProvider, useAuth } from "./src/context/AuthContext";
import { C } from "./src/lib/theme";
import AuthScreen from "./src/screens/AuthScreen";
import HomeScreen from "./src/screens/HomeScreen";
import ArtistsScreen from "./src/screens/ArtistsScreen";
import ArtistDetailScreen from "./src/screens/ArtistDetailScreen";
import MerchScreen from "./src/screens/MerchScreen";
import AdminScreen from "./src/screens/AdminScreen";
import AdminBookingsScreen from "./src/screens/AdminBookingsScreen";
import BookingScreen from "./src/screens/BookingScreen";
import SettingsScreen from "./src/screens/SettingsScreen";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// Stack che contiene la lista artisti + il dettaglio
function ArtistsStack() {
  return (
    <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: C.bg }, headerTintColor: C.ink, headerTitle: "" }}>
      <Stack.Screen name="ArtistsList" component={ArtistsScreen} options={{ headerShown: false }} />
      <Stack.Screen name="ArtistDetail" component={ArtistDetailScreen} />
      <Stack.Screen name="Booking" component={BookingScreen} />
    </Stack.Navigator>
  );
}
function HomeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: C.bg }, headerTintColor: C.ink, headerTitle: "" }}>
      <Stack.Screen name="HomeMain" component={HomeScreen} options={{ headerShown: false }} />
      <Stack.Screen name="ArtistDetail" component={ArtistDetailScreen} />
      <Stack.Screen name="Artists" component={ArtistsScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Booking" component={BookingScreen} />
    </Stack.Navigator>
  );
}

function MainTabs() {
  const { isAdmin } = useAuth(); // <-- decide se mostrare la tab Admin

  const icon = (Icon) => ({ color, size }) => <Icon color={color} size={size} />;

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: C.ink,
        tabBarInactiveTintColor: C.mute,
        tabBarStyle: { backgroundColor: C.bg, borderTopColor: C.line },
      }}
    >
      <Tab.Screen name="Home" component={HomeStack} options={{ tabBarIcon: icon(Home) }} />
      <Tab.Screen name="Artists" component={ArtistsStack} options={{ tabBarIcon: icon(Compass) }} />
      <Tab.Screen name="Merch" component={MerchScreen} options={{ tabBarIcon: icon(ShoppingBag) }} />
      {/* Le schede Admin esistono SOLO per gli admin */}
      {isAdmin && (
        <Tab.Screen name="Admin" component={AdminScreen} options={{ tabBarIcon: icon(ShieldCheck) }} />
      )}
      {isAdmin && (
        <Tab.Screen name="Prenotazioni" component={AdminBookingsScreen} options={{ tabBarIcon: icon(Calendar) }} />
      )}
      <Tab.Screen name="Settings" component={SettingsScreen} options={{ tabBarIcon: icon(Settings) }} />
    </Tab.Navigator>
  );
}

function Root() {
  const { isLoggedIn, loading } = useAuth();
  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: C.bg, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator color={C.ink} />
      </View>
    );
  }
  return (
    <NavigationContainer>
      {isLoggedIn ? <MainTabs /> : <AuthScreen />}
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Root />
    </AuthProvider>
  );
}

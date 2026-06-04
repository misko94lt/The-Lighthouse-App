// src/lib/supabase.js
// Connessione al database Supabase.
// Sostituisci URL e ANON KEY con quelli del TUO progetto:
//   Supabase dashboard -> Project Settings -> API
//
// La "anon key" è pubblica ed è SICURA da mettere nell'app:
// è la Row Level Security nel database (schema.sql) a proteggere i dati,
// non la segretezza di questa chiave.

import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://IL-TUO-PROGETTO.supabase.co";
const SUPABASE_ANON_KEY = "LA-TUA-ANON-KEY";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

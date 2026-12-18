// Connessione a Supabase.
// URL e chiave arrivano dal file ".env" (o dalle impostazioni dell'hosting).
// Se mancano, l'app parte in "modalità demo" con artisti di esempio.
import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = url && key ? createClient(url, key) : null;
export const isDemo = !supabase;

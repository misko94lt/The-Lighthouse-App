// Chi è loggato? Questo "contesto" lo rende disponibile in tutta l'app.
import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "./supabase";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    if (!supabase) return;
    const load = async (u) => {
      setUser(u || null);
      if (!u) return setProfile(null);
      const { data } = await supabase.from("profiles").select("*").eq("id", u.id).maybeSingle();
      setProfile(data);
    };
    supabase.auth.getSession().then(({ data }) => load(data.session?.user));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => { load(s?.user); });
    return () => sub.subscription.unsubscribe();
  }, []);

  const value = {
    user,
    profile,
    isAdmin: profile?.role === "admin",
    signIn: (email, password) => supabase.auth.signInWithPassword({ email, password }),
    signUp: (email, password, fullName) =>
      supabase.auth.signUp({ email, password, options: { data: { full_name: fullName }, emailRedirectTo: window.location.origin } }),
    // Accesso con Google: si apre la pagina di Google e poi si torna qui (su "next").
    signInWithGoogle: (next = "/") =>
      supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.origin + next } }),
    signOut: () => supabase.auth.signOut(),
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

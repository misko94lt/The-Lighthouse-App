// Lingue dell'app: inglese (principale) e italiano.
// Tutti i testi sono in src/lib/strings.js. Per aggiungere una frase:
// mettila lì in tutte e due le lingue e usala con t("chiave").
import { createContext, useContext, useState } from "react";
import { strings } from "./strings";

const KEY = "lh_lang";
export const LANGS = { en: "English", it: "Italiano" };
const saved = () => (LANGS[localStorage.getItem(KEY)] ? localStorage.getItem(KEY) : "en");

const LangContext = createContext(null);

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(saved);
  document.documentElement.lang = lang;
  const setLang = (l) => { localStorage.setItem(KEY, l); setLangState(l); };
  // t("chiave", { n: 3 }) -> testo nella lingua scelta, con {n} sostituito
  const t = (key, vars) => {
    const s = strings[key];
    let out = s ? (s[lang] ?? s.en) : key;
    if (vars) for (const [k, v] of Object.entries(vars)) out = out.replaceAll(`{${k}}`, v);
    return out;
  };
  // Testo di un errore: tradotto se ha un codice conosciuto
  const tErr = (e) => (e?.code && strings[e.code] ? t(e.code) : e?.message || String(e));
  const locale = lang === "it" ? "it-IT" : "en-GB";
  return <LangContext.Provider value={{ lang, setLang, t, tErr, locale }}>{children}</LangContext.Provider>;
}

export const useT = () => useContext(LangContext);

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, HashRouter } from "react-router-dom";
import { AuthProvider } from "./lib/auth";
import { LangProvider } from "./lib/i18n";
import App from "./App";
import "./styles.css";
import { applyTheme, savedTheme } from "./lib/theme";
import { inject } from "@vercel/analytics";

// Statistiche delle visite (Vercel Analytics: senza cookie). Solo sul sito vero.
if (import.meta.env.PROD) inject();

applyTheme(savedTheme()); // chiaro o scuro, come scelto l'ultima volta

// HashRouter solo per le anteprime statiche (indirizzi con #). Di norma BrowserRouter.
const Router = import.meta.env.VITE_HASH_ROUTER ? HashRouter : BrowserRouter;

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Router>
      <LangProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </LangProvider>
    </Router>
  </StrictMode>
);

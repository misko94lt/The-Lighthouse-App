# The Lighthouse — app web (React + Supabase, PWA)

App per scoprire e recensire tatuatori. Si apre dal browser (perfetta per i link
da Instagram), si installa sul telefono come un'app e più avanti andrà anche sul
Play Store con lo stesso codice.

## Cosa fa ora
- **Home**: ricerca per nome/studio/stile, città, stile, prezzo massimo, walk-in.
  I filtri finiscono nel link (es. `/?city=milano&style=blackwork`), quindi si possono condividere.
- **Profilo artista** (`/a/<slug>`): info, prezzi, Instagram, portfolio, recensioni.
- **Recensioni**: chi ha un account scrive una recensione per artista, con foto facoltativa.
  Media voti calcolata dal database.
- **Rivendica profilo**: un tatuatore chiede il suo profilo, l'admin approva.
- **Preferiti** (cuore), **Mappa** degli artisti, **Merch** (link al negozio), **Impostazioni** con modalità scura.
- **Vicino a me**: in Home, Artisti e Mappa; usa la posizione del telefono e ordina gli studi per distanza.
- **Anteprime dei link**: chi condivide un profilo su WhatsApp/Instagram/Telegram vede foto, nome, voto e stili (`api/og.js` + `vercel.json`, solo per i robot delle app).
- **Kit "Fatti recensire"** (in Il mio studio): immagine per le storie e QR da stampare con il link `/a/<nome>?r=1`, che apre subito il modulo recensione.
- **Privacy e Termini** (`/privacy`): bozza da far controllare a un consulente.
- **Foto compresse** prima del caricamento (lato lungo 1600 px, JPEG).
- **Statistiche delle visite**: Vercel Analytics (va attivato in Vercel > progetto > Analytics).
- **Admin** (`/admin`): aggiungi/modifica/elimina artisti con foto e coordinate, approva i nuovi studi e le rivendicazioni.
- **Iscriviti come artista** (`/join`): un tatuatore loggato propone il suo studio; resta nascosto finché l'admin non lo approva.
- **Recensioni affidabili**: foto appena fatto + da guarito, mese del tatuaggio, risposta pubblica dell'artista, "Segnala" (l'admin nasconde o lascia).
- **Chiedi un preventivo** (profilo artista): il cliente descrive l'idea; l'artista risponde da Il mio studio, il cliente legge la risposta in Account.
- **Il mio studio** (`/studio`): il tatuatore vede visite e clic (Instagram, sito, indicazioni) e modifica profilo e foto.
- Tutto è visibile **senza login**; il login serve solo per scrivere.
- Senza Supabase collegato parte in **modalità demo** con 3 artisti di esempio.

## Database
`supabase/schema.sql` → incollalo in Supabase > SQL Editor > Run.
(Cancella e ricrea le tabelle: va usato solo su un database vuoto.)

Aggiornamenti, da eseguire una volta ciascuno, in ordine, nello stesso modo:
- `supabase/002_artist_signup.sql`: iscrizione dei tatuatori e statistiche. Non cancella dati.
- `supabase/003_reviews_quotes.sql`: recensioni affidabili (foto da guarito, risposta dell'artista, segnalazioni) e richieste di preventivo. Non cancella dati.

## Lingue
L'app è in **inglese** (principale) e **italiano**. Si cambia dal pulsante EN/IT in alto o dalle Impostazioni.
Tutti i testi sono in `src/lib/strings.js`: per aggiungere una frase scrivila lì in tutte e due le lingue
e usala nel codice con `t("chiave")`.

## Diventare admin
1. Registrati nell'app (Account > Registrati) con la tua email.
2. In Supabase > SQL Editor esegui (con la TUA email):
   ```sql
   update public.profiles set role = 'admin'
   where id = (select id from auth.users where email = 'tua@email.com');
   ```
3. Riapri l'app: in Account compare "Pannello Admin".

## Collegare Supabase
Servono due valori da Supabase > Project Settings > API:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY` (è pubblica, è sicura nell'app)

Sull'hosting (Vercel o Netlify) si mettono in *Environment Variables*.
In locale: copia `.env.example` come `.env`.

## Comandi
```bash
npm install
npm run dev      # sviluppo
npm run build    # versione finale in dist/
```

## File principali
```
src/App.jsx               pagine e indirizzi
src/pages/HomePage.jsx    ricerca + lista
src/pages/ArtistPage.jsx  profilo artista
src/pages/LoginPage.jsx   accesso / registrazione
src/pages/AdminPage.jsx   pannello admin
src/pages/MapPage.jsx     mappa artisti
src/lib/api.js            tutte le query al database
src/lib/auth.jsx          utente loggato
src/lib/demoData.js       dati di esempio
supabase/schema.sql       tabelle + regole di sicurezza
```

La vecchia app Expo (React Native) è nella cronologia git, commit `d24a750`.

# The Lighthouse — App (Expo + Supabase)

Scheletro funzionante dell'app: clienti che si registrano e recensiscono artisti,
e un pannello Admin visibile **solo a te**. Stesso stile bianco/nero del prototipo.

## Come funziona "admin solo io" (in breve)
- Ogni utente che si registra è **cliente** (`role = 'customer'`), deciso dal database.
- Tu diventi **admin** impostando `role = 'admin'` a mano nel database Supabase (una volta sola).
- La tab **Admin** nell'app appare solo se il tuo ruolo è admin.
- Anche se qualcuno aggirasse l'app, il database **rifiuta** le modifiche da chi non è admin
  (regole "Row Level Security" nello `schema.sql`). La sicurezza vera è lì.

---

## Setup passo-passo

### 1. Crea il progetto Supabase
1. Vai su https://supabase.com → New project (piano gratuito).
2. Apri **SQL Editor**, incolla tutto il contenuto di `supabase/schema.sql`, premi **Run**.
   (Crea tabelle, regole di sicurezza, bucket foto e dati di esempio.)
3. Vai in **Project Settings → API** e copia:
   - **Project URL**
   - **anon public key**

### 2. Collega l'app
Apri `src/lib/supabase.js` e incolla URL e anon key al posto dei segnaposto.

### 3. Installa ed esegui
Sul tuo computer (con Node.js installato):
```bash
npm install
npx expo start
```
Inquadra il QR code con l'app **Expo Go** (scaricala da App Store / Play Store) per
vedere l'app sul tuo telefono in tempo reale.

### 4. Diventa admin (una volta sola)
1. Nell'app, **registrati** con la tua email e confermala.
2. Torna nella **SQL Editor** di Supabase ed esegui (con la TUA email):
   ```sql
   update public.profiles
   set role = 'admin'
   where id = (select id from auth.users where email = 'tua@email.com');
   ```
3. Riapri l'app → ora vedi la scheda **Admin**. Nessun altro la vede.

---

## Struttura dei file
```
App.js                       ← navigazione; mostra Admin solo agli admin
app.json                     ← config Expo (nome, icona, bundle id)
package.json                 ← dipendenze
supabase/schema.sql          ← database + sicurezza + dati esempio
src/lib/supabase.js          ← connessione al database (metti URL e key qui)
src/lib/data.js              ← query: artisti, merch, recensioni, upload foto
src/lib/theme.js             ← colori e font
src/context/AuthContext.js   ← login + ruolo admin/customer
src/screens/
  AuthScreen.js              ← login / registrazione
  HomeScreen.js              ← home + top rated
  ArtistsScreen.js           ← lista artisti + ricerca
  ArtistDetailScreen.js      ← dettaglio + recensioni (i clienti recensiscono qui)
  MerchScreen.js             ← shop
  AdminScreen.js             ← gestione artisti/merch (solo admin)
  SettingsScreen.js          ← account, logout, link
src/components/Stars.js      ← stelline
assets/                      ← qui metti icon.png e splash.png
```

## Da fare prima di pubblicare
- Mettere `icon.png` (1024×1024) e `splash.png` nella cartella `assets/`.
- Caricare il logo in alta risoluzione e usarlo nelle schermate.
- Aggiungere i font del brand (Anton/Bebas) con `expo-font`.
- Per le build finali: `npx eas build` (serve un account Expo).
- Vedi anche la guida `Da-prototipo-ad-app.md` per il quadro completo e i costi degli store.

## Nota onesta
Questo è uno **scheletro funzionante e ben strutturato**, non un'app finita al 100%.
Funziona già: login, lettura artisti/merch dal database, recensioni, pannello admin.
Da rifinire: gestione errori più robusta, conferma email/password reset, immagini del
brand, font custom, e test su entrambi i sistemi. Posso aiutarti a completare ogni pezzo.

---

## Aggiornamento: Prenotazioni, Recensioni verificate, Filtri

Sono state aggiunte le 3 funzioni prioritarie. Per attivarle:

1. Nella SQL Editor di Supabase esegui anche **`supabase/upgrade.sql`**
   (dopo aver già eseguito `schema.sql`).

### Cosa fanno
- **Prenotazioni (priorità 1):** dal profilo artista, "Book a session" apre un form
  (data, zona del corpo, descrizione, budget, foto di riferimento). La richiesta arriva
  nella scheda **Prenotazioni** dell'admin, dove puoi accettare / rifiutare / segnare
  come completata.
- **Recensioni verificate con foto (priorità 2):** i clienti possono allegare la foto
  del tatuaggio. Chi ha una prenotazione **completata** con quell'artista ottiene il
  badge "Cliente verificato" in automatico.
  - Vuoi che SOLO chi ha prenotato possa recensire? Nello `upgrade.sql` c'è un blocco
    commentato da attivare per imporlo.
- **Filtri (priorità 3):** la ricerca artisti supporta stile, prezzo massimo, walk-in
  e zona del corpo (funzione `searchArtists` in `src/lib/data.js`). Gli artisti hanno
  nuovi campi: prezzo da, walk-in, parti del corpo, lingue, coordinate per la mappa.

### File nuovi
```
supabase/upgrade.sql               ← esegui dopo schema.sql
src/screens/BookingScreen.js       ← form prenotazione (cliente)
src/screens/AdminBookingsScreen.js ← gestione prenotazioni (admin)
```
(aggiornati anche ArtistDetailScreen.js, data.js, App.js)

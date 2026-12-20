// Privacy e Termini dell'app (diversi da quelli del negozio online).
// Bozza da far controllare a un consulente prima del lancio.
import { useT } from "../lib/i18n";
import { CONTACT_URL } from "../lib/links";

const UPDATED = "2026-12-20";
const COMPANY = "The Lighthouse International S.r.l., Via S. Kosovel 8, 34149 Trieste (TS), Italia";

const TEXT = {
  en: [
    ["Who we are", `The Lighthouse app is run by ${COMPANY} ("we"). For any privacy request write to us through the contact page.`],
    ["What we collect", [
      "Account: email, name and, if you use Google, your Google profile name and picture.",
      "What you publish: reviews, ratings, photos, replies. These are public and show your name.",
      "Quote requests: your idea, the contact you give and any reference photo. Only the artist you write to and our moderators can see them.",
      "Artist profiles: the information and photos the artist or we enter.",
      "Profile statistics: anonymous counts of visits and clicks on artist profiles, with no link to who you are.",
      "Visit statistics: Vercel Analytics, which uses no cookies and does not identify you.",
    ]],
    ["Location", "\"Near me\" asks your browser for your position only when you tap it. It is used on your phone to sort artists by distance and is never sent to us or stored."],
    ["On your device", "We store on your device only what the app needs to work: your login session, favourites, language and light or dark theme. No advertising or tracking cookies."],
    ["Who processes the data for us", "Supabase (database, photos and login), Vercel (hosting), Google (only if you log in with Google), OpenStreetMap (map tiles) and Google Fonts (fonts). They receive only what is needed to provide their service."],
    ["How long we keep it", "As long as your account exists. Reviews and photos stay online until you delete them or close your account. Quote requests can be deleted by you at any time from Account."],
    ["Your rights", "Under the GDPR you can ask to see, correct, export or delete your data, and you can complain to the Italian data protection authority (Garante Privacy). To delete your account, write to us through the contact page."],
    ["Review rules", [
      "Review only artists who really tattooed you, and only once per artist.",
      "Describe your experience: no insults, threats, discrimination or personal data of others.",
      "Upload only photos you took or have the right to use.",
      "Artists may not review themselves or pay for reviews.",
      "Anyone can report a review. We may hide reviews and remove accounts that break these rules.",
    ]],
    ["Terms of use", [
      "The app helps you find and contact tattoo artists. Any agreement, price, appointment or payment is between you and the artist: we are not a party to it.",
      "Quotes are indicative and not binding until you agree on them with the artist.",
      "Artists are responsible for the information on their profile and for the work they do.",
      "Reviews are the opinion of their authors, not ours.",
      "We may change these terms; the date at the top shows the latest version.",
    ]],
  ],
  it: [
    ["Chi siamo", `L'app The Lighthouse è gestita da ${COMPANY} ("noi"). Per qualsiasi richiesta sulla privacy scrivici dalla pagina contatti.`],
    ["Cosa raccogliamo", [
      "Account: email, nome e, se usi Google, nome e foto del tuo profilo Google.",
      "Quello che pubblichi: recensioni, voti, foto, risposte. Sono pubblici e mostrano il tuo nome.",
      "Richieste di preventivo: la tua idea, il contatto che lasci e l'eventuale foto di riferimento. Le vedono solo l'artista a cui scrivi e i moderatori.",
      "Profili degli artisti: le informazioni e le foto inserite dall'artista o da noi.",
      "Statistiche dei profili: conteggi anonimi di visite e clic sui profili degli artisti, senza collegamento a chi sei.",
      "Statistiche delle visite: Vercel Analytics, che non usa cookie e non ti identifica.",
    ]],
    ["Posizione", "\"Vicino a me\" chiede la posizione al browser solo quando lo tocchi. Serve sul tuo telefono per ordinare gli artisti per distanza e non viene mai inviata a noi né salvata."],
    ["Sul tuo dispositivo", "Salviamo sul tuo dispositivo solo ciò che serve all'app: la sessione di accesso, i preferiti, la lingua e il tema chiaro o scuro. Nessun cookie pubblicitario o di tracciamento."],
    ["Chi tratta i dati per noi", "Supabase (database, foto e accesso), Vercel (hosting), Google (solo se accedi con Google), OpenStreetMap (mappe) e Google Fonts (caratteri). Ricevono solo ciò che serve al loro servizio."],
    ["Per quanto tempo", "Finché esiste il tuo account. Recensioni e foto restano online finché non le elimini o chiudi l'account. Le richieste di preventivo puoi eliminarle quando vuoi da Account."],
    ["I tuoi diritti", "In base al GDPR puoi chiedere di vedere, correggere, esportare o cancellare i tuoi dati, e puoi fare reclamo al Garante Privacy. Per cancellare l'account scrivici dalla pagina contatti."],
    ["Regole delle recensioni", [
      "Recensisci solo artisti che ti hanno davvero tatuato, una volta per artista.",
      "Racconta la tua esperienza: niente insulti, minacce, discriminazioni o dati personali di altri.",
      "Carica solo foto fatte da te o che hai il diritto di usare.",
      "Gli artisti non possono recensire sé stessi né pagare per le recensioni.",
      "Chiunque può segnalare una recensione. Possiamo nascondere recensioni e chiudere account che non rispettano queste regole.",
    ]],
    ["Termini d'uso", [
      "L'app ti aiuta a trovare e contattare tatuatori. Accordi, prezzi, appuntamenti e pagamenti sono tra te e l'artista: noi non ne siamo parte.",
      "I preventivi sono indicativi e non vincolanti finché non li concordi con l'artista.",
      "Gli artisti sono responsabili delle informazioni sul loro profilo e del lavoro che fanno.",
      "Le recensioni sono l'opinione di chi le scrive, non la nostra.",
      "Possiamo aggiornare questi termini; la data in alto indica l'ultima versione.",
    ]],
  ],
};

export default function LegalPage() {
  const { t, lang, locale } = useT();
  const sections = TEXT[lang] || TEXT.en;
  return (
    <article className="legal">
      <h1 className="display page-title">{t("legalTitle")}</h1>
      <p className="muted small">{new Date(UPDATED).toLocaleDateString(locale)}</p>
      {sections.map(([title, body]) => (
        <section key={title}>
          <h2 className="label">{title}</h2>
          {Array.isArray(body) ? <ul>{body.map((x) => <li key={x}>{x}</li>)}</ul> : <p>{body}</p>}
        </section>
      ))}
      <p><a className="btn btn-ghost" href={CONTACT_URL} target="_blank" rel="noreferrer">{t("contact")}</a></p>
    </article>
  );
}

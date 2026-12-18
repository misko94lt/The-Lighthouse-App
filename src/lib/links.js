// Link esterni: negozio, Instagram, pagine della community, indicazioni.
export const STORE_URL = "https://thelighthouseapparel.com/";
export const INSTAGRAM_URL = "https://www.instagram.com/_thelighthousee/";
export const CONTACT_URL = "https://thelighthouseapparel.com/pages/contact";
export const PRIVACY_URL = "https://thelighthouseapparel.com/policies/privacy-policy";
export const COOKIE_URL = "https://thelighthouseapparel.com/pages/cookie-policy";
export const TERMS_URL = "https://thelighthouseapparel.com/policies/terms-of-service";

// Pagine Instagram partner (sezione "Dalla community" in Home)
export const communityPages = [
  { handle: "oldschooltattz", url: "https://www.instagram.com/oldschooltattz/" },
  { handle: "irezumiartist", url: "https://www.instagram.com/irezumiartist/" },
  { handle: "neotradtattz", url: "https://www.instagram.com/neotradtattz/" },
  { handle: "artesobscurae_official", url: "https://www.instagram.com/artesobscurae_official/" },
];

// Apre Google Maps sullo studio (coordinate se ci sono, altrimenti indirizzo).
export function directionsUrl(a) {
  const q = a.lat != null && a.lng != null
    ? `${a.lat},${a.lng}`
    : [a.address, a.city].filter(Boolean).join(", ");
  return q ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}` : null;
}

// Artisti di esempio, usati SOLO quando Supabase non è collegato.
// Immagini finte generate al volo (niente servizi esterni).
const img = (seed) => {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  h = h % 360;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="hsl(${h},12%,22%)"/><circle cx="${30 + (h % 40)}" cy="${35 + (h % 30)}" r="${18 + (h % 15)}" fill="none" stroke="hsl(${h},10%,80%)" stroke-width="3"/><path d="M10 ${70 + (h % 20)} Q50 ${20 + (h % 30)} 90 ${60 + (h % 25)}" fill="none" stroke="hsl(${h},10%,70%)" stroke-width="2"/></svg>`;
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
};

export const demoArtists = [
  { id: "d1", slug: "giulia-neri", name: "Giulia Neri", studio_name: "Ink Atelier", city: "Milano", address: "Via Tortona 12, Milano", lat: 45.4520, lng: 9.1665,
    styles: ["fine line", "botanico"], bio: "Linee sottili e fiori. Lavoro solo su appuntamento.",
    instagram: "giulia.ink", price_from: 120, walk_ins: false, languages: ["it", "en"], verified: true,
    rating_avg: 4.8, review_count: 3, avatar_url: img("giulia"), cover_url: img("giulia-cover") },
  { id: "d2", slug: "marco-blackwork", name: "Marco Rossi", studio_name: "Black Lantern", city: "Torino", address: "Via Po 20, Torino", lat: 45.0687, lng: 7.6930,
    styles: ["blackwork", "geometrico"], bio: "Blackwork pesante e geometrie. Walk-in il sabato.",
    instagram: "marco.blackwork", price_from: 150, walk_ins: true, languages: ["it"], verified: false,
    rating_avg: 4.5, review_count: 2, avatar_url: img("marco"), cover_url: img("marco-cover") },
  { id: "d3", slug: "sara-realism", name: "Sara Bianchi", studio_name: "Faro Tattoo", city: "Roma", address: "Via del Pigneto 30, Roma", lat: 41.8889, lng: 12.5286,
    styles: ["realistico", "ritratti"], bio: "Ritratti realistici in bianco e nero.",
    instagram: "sara.realism", price_from: 200, walk_ins: false, languages: ["it", "es"], verified: true,
    rating_avg: 4.9, review_count: 1, avatar_url: img("sara"), cover_url: img("sara-cover") },
];

export const demoPhotos = Object.fromEntries(
  demoArtists.map((a) => [a.id, [1, 2, 3, 4, 5, 6].map((n) => ({ id: `${a.id}-${n}`, url: img(`${a.slug}-${n}`) }))])
);

export const demoReviews = {
  d1: [
    { id: "r1", rating: 5, comment: "Precisissima, il tatuaggio è guarito perfetto.", created_at: "2026-11-02", profiles: { full_name: "Anna" } },
    { id: "r2", rating: 5, comment: "Studio pulito e lei gentilissima.", created_at: "2026-10-12", profiles: { full_name: "Luca" } },
    { id: "r3", rating: 4, comment: "Bravissima, un po' di attesa.", created_at: "2026-09-20", profiles: { full_name: "Fede" } },
  ],
  d2: [
    { id: "r4", rating: 5, comment: "Il nero più pieno che abbia mai visto.", created_at: "2026-11-15", profiles: { full_name: "Paolo" } },
    { id: "r5", rating: 4, comment: "Ottimo lavoro, prezzo giusto.", created_at: "2026-08-01", profiles: { full_name: "Giada" } },
  ],
  d3: [
    { id: "r6", rating: 5, comment: "Il ritratto di mia nonna sembra una foto.", created_at: "2026-12-01", profiles: { full_name: "Elena" } },
  ],
};

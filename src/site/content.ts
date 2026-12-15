// LULWA BEAUTY LOUNGE — all copy (EN + AR) plus language-neutral data
// (service menu with durations/prices, stylists, opening hours, availability engine, gift options).

export type Lang = 'en' | 'ar';
export type CatId = 'hair' | 'colour' | 'brows' | 'skin' | 'nails';
export type Length = 'short' | 'medium' | 'long';
export type ServiceId =
  | 'blowdry'
  | 'cut'
  | 'treatment'
  | 'updo'
  | 'roots'
  | 'fullcolour'
  | 'balayage'
  | 'gloss'
  | 'browshape'
  | 'browlam'
  | 'lashlift'
  | 'facial'
  | 'express'
  | 'mani'
  | 'gelmani'
  | 'pedi'
  | 'nailart';
export type StylistId = 'rania' | 'hala' | 'noor' | 'maya' | 'lina';
export type LookKind = 'balayage' | 'bob' | 'nails' | 'brows' | 'bridal' | 'updo' | 'gloss' | 'glow';
export type GiftDesign = 'pearl' | 'blush' | 'plum' | 'champagne';
export type PackageId = 'pearl' | 'signature' | 'party';

export interface Spec { dur: number; price: number; }
export interface ServiceData {
  cat: CatId;
  /** base duration (min) + price (JOD), used when there are no variants */
  dur: number;
  price: number;
  /** hair-length variants change both duration and price */
  variants?: Record<Length, Spec>;
  /** small add-ons that only make sense next to another service */
  addon?: boolean;
}

export const catIds: CatId[] = ['hair', 'colour', 'brows', 'skin', 'nails'];
export const lengths: Length[] = ['short', 'medium', 'long'];
export const stylistIds: StylistId[] = ['rania', 'hala', 'noor', 'maya', 'lina'];
export const giftDesigns: GiftDesign[] = ['pearl', 'blush', 'plum', 'champagne'];
export const giftAmounts = [25, 50, 75, 100];
export const giftServiceIds: ServiceId[] = ['facial', 'balayage', 'gelmani', 'lashlift', 'blowdry', 'browlam'];
export const packageIds: PackageId[] = ['pearl', 'signature', 'party'];
export const packagePrices: Record<PackageId, number> = { pearl: 180, signature: 320, party: 590 };

export const services: Record<ServiceId, ServiceData> = {
  blowdry: { cat: 'hair', dur: 40, price: 15, variants: { short: { dur: 30, price: 12 }, medium: { dur: 40, price: 15 }, long: { dur: 50, price: 18 } } },
  cut: { cat: 'hair', dur: 60, price: 25, variants: { short: { dur: 45, price: 20 }, medium: { dur: 60, price: 25 }, long: { dur: 75, price: 30 } } },
  treatment: { cat: 'hair', dur: 30, price: 25 },
  updo: { cat: 'hair', dur: 60, price: 35 },
  roots: { cat: 'colour', dur: 90, price: 35 },
  fullcolour: { cat: 'colour', dur: 135, price: 55, variants: { short: { dur: 120, price: 45 }, medium: { dur: 135, price: 55 }, long: { dur: 150, price: 65 } } },
  balayage: { cat: 'colour', dur: 180, price: 110, variants: { short: { dur: 150, price: 90 }, medium: { dur: 180, price: 110 }, long: { dur: 210, price: 130 } } },
  gloss: { cat: 'colour', dur: 45, price: 25 },
  browshape: { cat: 'brows', dur: 20, price: 6 },
  browlam: { cat: 'brows', dur: 45, price: 22 },
  lashlift: { cat: 'brows', dur: 60, price: 28 },
  facial: { cat: 'skin', dur: 60, price: 35 },
  express: { cat: 'skin', dur: 30, price: 20 },
  mani: { cat: 'nails', dur: 40, price: 12 },
  gelmani: { cat: 'nails', dur: 60, price: 18 },
  pedi: { cat: 'nails', dur: 60, price: 18 },
  nailart: { cat: 'nails', dur: 20, price: 6, addon: true },
};

export const serviceIds = Object.keys(services) as ServiceId[];
/** Order services are actually performed in (colour before cut, cut before blow-dry, nails last). */
export const sequence: ServiceId[] = [
  'roots', 'fullcolour', 'balayage', 'gloss', 'treatment', 'cut', 'blowdry', 'updo',
  'browshape', 'browlam', 'lashlift', 'facial', 'express', 'mani', 'gelmani', 'pedi', 'nailart',
];

export const spec = (id: ServiceId, v: Length | null): Spec => {
  const s = services[id];
  return s.variants && v ? s.variants[v] : { dur: s.dur, price: s.price };
};
export const fromPrice = (id: ServiceId) => {
  const s = services[id];
  return s.variants ? Math.min(...lengths.map((l) => s.variants![l].price)) : s.price;
};

export interface StylistData {
  offers: ServiceId[];
  /** JS weekday the stylist is off (0 = Sun … 6 = Sat) */
  off: number;
  /** portrait palette + shape */
  look: { bg: string; hair: string; accent: string; shape: 'wave' | 'bob' | 'bun' | 'scarf' | 'curls' };
}
export const stylists: Record<StylistId, StylistData> = {
  rania: { offers: ['roots', 'fullcolour', 'balayage', 'gloss', 'cut', 'blowdry', 'treatment'], off: 0, look: { bg: '#efcfc8', hair: '#4a1f3d', accent: '#d6b47e', shape: 'wave' } },
  hala: { offers: ['cut', 'blowdry', 'updo', 'treatment', 'gloss', 'roots'], off: 1, look: { bg: '#ead9c4', hair: '#6b2b45', accent: '#fbf6f1', shape: 'bun' } },
  noor: { offers: ['browshape', 'browlam', 'lashlift', 'facial', 'express'], off: 2, look: { bg: '#e6d3de', hair: '#4a1f3d', accent: '#d6b47e', shape: 'scarf' } },
  maya: { offers: ['mani', 'gelmani', 'pedi', 'nailart', 'browshape'], off: 3, look: { bg: '#f3ddd3', hair: '#8c4a5e', accent: '#4a1f3d', shape: 'bob' } },
  lina: { offers: ['blowdry', 'treatment', 'mani', 'pedi', 'gelmani', 'browshape', 'express'], off: 6, look: { bg: '#f1e6d6', hair: '#5a2a40', accent: '#efcfc8', shape: 'curls' } },
};

/* ---------- opening hours + deterministic availability ---------- */
/** minutes from midnight, keyed by JS weekday. Friday closed. */
export const openHours: Record<number, [number, number] | null> = {
  0: [600, 1200],
  1: [600, 1200],
  2: [600, 1200],
  3: [600, 1200],
  4: [600, 1260],
  5: null,
  6: [600, 1200],
};
export const SLOT_STEP = 30;

const rng = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** Busy blocks [start, end) for one stylist on one day (dayNum = days since 1970-01-01, weekday = JS weekday). */
export const busyBlocks = (who: StylistId, dayNum: number, weekday: number): [number, number][] => {
  const hours = openHours[weekday];
  if (!hours) return [];
  if (stylists[who].off === weekday) return [[hours[0], hours[1]]];
  const r = rng(dayNum * 131 + (stylistIds.indexOf(who) + 1) * 977);
  const out: [number, number][] = [];
  let t = hours[0];
  while (t < hours[1]) {
    if (r() < 0.2) {
      const len = (1 + Math.floor(r() * 3)) * 30;
      out.push([t, Math.min(t + len, hours[1])]);
      t += len + 30;
    } else t += 30;
  }
  return out;
};

export const isFree = (who: StylistId, dayNum: number, weekday: number, a: number, b: number) =>
  busyBlocks(who, dayNum, weekday).every(([s, e]) => b <= s || a >= e);

export interface Segment { id: ServiceId; dur: number; }
/** Try to fit the basket starting at `start`. Returns who does each segment, or null. */
export const fitPlan = (
  segs: Segment[],
  pick: StylistId | 'any',
  dayNum: number,
  weekday: number,
  start: number
): StylistId[] | null => {
  const hours = openHours[weekday];
  if (!hours || !segs.length) return null;
  const total = segs.reduce((n, s) => n + s.dur, 0);
  if (start < hours[0] || start + total > hours[1]) return null;
  const who: StylistId[] = [];
  let t = start;
  for (const seg of segs) {
    const pool = pick === 'any' ? stylistIds.filter((s) => stylists[s].offers.includes(seg.id)) : [pick];
    const prev = who[who.length - 1];
    const ordered = prev && pool.includes(prev) ? [prev, ...pool.filter((p) => p !== prev)] : pool;
    const found = ordered.find((s) => stylists[s].offers.includes(seg.id) && isFree(s, dayNum, weekday, t, t + seg.dur));
    if (!found) return null;
    who.push(found);
    t += seg.dur;
  }
  return who;
};

/* ---------- home art + combos ---------- */
export const combos: { id: string; items: [ServiceId, Length | null][] }[] = [
  { id: 'night', items: [['blowdry', 'medium'], ['gelmani', null]] },
  { id: 'fresh', items: [['cut', 'medium'], ['gloss', null], ['blowdry', 'medium']] },
  { id: 'glow', items: [['browlam', null], ['express', null]] },
];
export const lookbook: { kind: LookKind; cat: CatId | 'bridal' }[] = [
  { kind: 'balayage', cat: 'colour' },
  { kind: 'nails', cat: 'nails' },
  { kind: 'bridal', cat: 'bridal' },
  { kind: 'bob', cat: 'hair' },
  { kind: 'brows', cat: 'brows' },
  { kind: 'gloss', cat: 'colour' },
  { kind: 'updo', cat: 'bridal' },
  { kind: 'glow', cat: 'skin' },
];

const en = {
  brand: { name: 'Lulwa', sub: 'Beauty Lounge', full: 'Lulwa Beauty Lounge', homeLabel: 'Lulwa Beauty Lounge — home' },
  nav: {
    items: [
      { id: 'home', label: 'Home', href: '#/' },
      { id: 'services', label: 'Services', href: '#/services' },
      { id: 'bridal', label: 'Bridal', href: '#/services?s=bridal' },
      { id: 'team', label: 'Our team', href: '#/team' },
      { id: 'gift', label: 'Gift cards', href: '#/gift' },
    ],
    cta: 'Book now',
    basket: 'Your booking',
    basketCount: '{n} services in your booking',
    basketEmpty: 'Your booking is empty',
    menu: 'Menu',
    close: 'Close menu',
    skip: 'Skip to content',
    primary: 'Main',
  },
  common: {
    jod: 'JOD',
    price: '{n} JOD',
    from: 'from {n} JOD',
    min: 'min',
    h: 'h',
    m: 'm',
    am: 'am',
    pm: 'pm',
    add: 'Add',
    added: 'Added',
    remove: 'Remove',
    with: 'with',
    services: '{n} services',
    serviceOne: '1 service',
    total: 'Total',
    today: 'Today',
    tomorrow: 'Tomorrow',
    closed: 'Closed',
    lengthLabel: 'Hair length',
    lengths: { short: 'Short', medium: 'Medium', long: 'Long' } as Record<Length, string>,
    addonNote: 'Add-on',
    addedToast: '{name} added to your booking',
    removedToast: '{name} removed from your booking',
    changedToast: '{name}: {length} — {dur}, {price}',
  },
  cats: {
    hair: { name: 'Hair', blurb: 'Cuts, blow-dries and treatments that last beyond the weekend.' },
    colour: { name: 'Colour', blurb: 'Soft, lived-in colour mixed by hand for your skin tone.' },
    brows: { name: 'Brows & lashes', blurb: 'Threading, lamination and lifts — precise, never harsh.' },
    skin: { name: 'Skin', blurb: 'Hydrating facials for Amman’s dry air.' },
    nails: { name: 'Nails', blurb: 'Clean, long-wearing manicures and calm pedicures.' },
  } as Record<CatId, { name: string; blurb: string }>,
  svc: {
    blowdry: { name: 'Blow-dry', desc: 'Wash, scalp massage and a smooth or bouncy finish.' },
    cut: { name: 'Cut & style', desc: 'Consultation, precision cut and a finished blow-dry.' },
    treatment: { name: 'Bond repair treatment', desc: 'Rebuilds hair after colour or heat. Add before any blow-dry.' },
    updo: { name: 'Event styling', desc: 'Waves, sleek ponies or a soft updo for an evening out.' },
    roots: { name: 'Root touch-up', desc: 'Single-process colour on regrowth up to 3 cm.' },
    fullcolour: { name: 'All-over colour', desc: 'One shade, roots to ends, with a gloss to finish.' },
    balayage: { name: 'Balayage', desc: 'Hand-painted lightness, toned and blow-dried.' },
    gloss: { name: 'Toner & gloss', desc: 'Refreshes faded colour and adds mirror shine.' },
    browshape: { name: 'Brow threading', desc: 'Shape and tidy, mapped to your face.' },
    browlam: { name: 'Brow lamination', desc: 'Brushed-up, fuller brows for six weeks, tint included.' },
    lashlift: { name: 'Lash lift & tint', desc: 'Your own lashes, curled and darkened — no extensions.' },
    facial: { name: 'Pearl hydrating facial', desc: 'Our signature: cleanse, gentle peel, mask and massage.' },
    express: { name: 'Express glow', desc: 'A 30-minute refresh before an event.' },
    mani: { name: 'Classic manicure', desc: 'Shape, cuticle care and polish.' },
    gelmani: { name: 'Gel manicure', desc: 'Chip-free colour for up to three weeks.' },
    pedi: { name: 'Spa pedicure', desc: 'Soak, scrub, massage and polish.' },
    nailart: { name: 'Nail art', desc: 'Pearls, chrome or fine line details — add to any manicure.' },
  } as Record<ServiceId, { name: string; desc: string }>,
  home: {
    kicker: 'Sweifieh, Amman · since 2018',
    hero: ['Your whole look,', 'one booking.'],
    sub: 'Choose your services, see exactly how long it takes and what it costs, then pick a stylist and a time that genuinely fits. No more DMs, no more voice notes.',
    ctaPrimary: 'Build your booking',
    ctaSecondary: 'Browse services',
    heroArt: 'Illustration: a woman’s silhouette with flowing hair inside a pearl arch',
    chipTitle: 'Blow-dry + Gel manicure',
    chipMeta: '1h 40m · 33 JOD',
    chipLabel: 'Example booking',
    rating: '4.9 from 1,200+ Google reviews',
    howKicker: 'How it works',
    howTitle: 'Three choices, and your appointment is set.',
    how: [
      { t: 'Fill your basket', b: 'Add as many services as you like. Hair length adjusts the time and price automatically.' },
      { t: 'Choose who', b: 'Pick a favourite stylist, or let us match each service with the right specialist.' },
      { t: 'Pick a time that fits', b: 'We only show slots long enough for everything you chose — no clashes, no waiting.' },
    ],
    sigKicker: 'Most booked',
    sigTitle: 'Signature services',
    sigLink: 'See the full menu',
    sigIds: ['balayage', 'facial', 'gelmani', 'browlam'] as ServiceId[],
    combosKicker: 'Popular pairings',
    combosTitle: 'Ready-made combinations',
    combosBody: 'One tap adds the whole pairing to your booking — change anything afterwards.',
    combos: {
      night: { t: 'Out tonight', b: 'Blow-dry and a gel manicure, done back to back.' },
      fresh: { t: 'Fresh start', b: 'A new cut, a shine-boosting gloss and a finished blow-dry.' },
      glow: { t: 'Brow & glow', b: 'Laminated brows and a quick facial before an event.' },
    } as Record<string, { t: string; b: string }>,
    comboAdd: 'Add pairing',
    lookKicker: 'Lookbook',
    lookTitle: 'Recent work from the lounge',
    lookAll: 'All',
    lookBridal: 'Bridal',
    looks: {
      balayage: 'Honey balayage, long layers',
      nails: 'Pearl chrome gel, almond shape',
      bridal: 'Soft bridal waves with a pearl veil',
      bob: 'Polished jaw-length bob',
      brows: 'Laminated, brushed-up brows',
      gloss: 'Mocha gloss on dark brunette',
      updo: 'Low sculpted bridal bun',
      glow: 'Pre-wedding glow facial',
    } as Record<LookKind, string>,
    lookNote: 'Illustrations stand in for client photos in this concept.',
    reviewsKicker: 'Kind words',
    reviewsTitle: 'From our chairs',
    revFilterLabel: 'Filter reviews by rating',
    revAll: 'All reviews',
    rev5: '5 stars',
    rev4: '4 stars & up',
    revCount: 'Showing {n} of {total} reviews',
    revEmpty: 'No reviews at this rating yet.',
    reviews: [
      { q: 'I booked balayage and a manicure in two minutes and it told me I’d be done by 3:15. I was done by 3:10.', n: 'Sana A.', s: 'Balayage + gel manicure', rating: 5 },
      { q: 'Finally I know the price before I sit down. Hala is a magician with fine hair.', n: 'Dima K.', s: 'Cut & style', rating: 5 },
      { q: 'My whole bridal party in one inquiry — they planned the timings to the minute.', n: 'Leen H.', s: 'Signature bridal', rating: 5 },
      { q: 'Lovely lounge and a calm chair. The wait was short and the gloss lasted weeks.', n: 'Rana M.', s: 'Gloss', rating: 4 },
      { q: 'Good brow shaping and friendly staff. Parking was the only tricky part.', n: 'Maysa T.', s: 'Brow shape & lash lift', rating: 4 },
    ],
    giftKicker: 'Gift cards',
    giftTitle: 'Give an afternoon of calm.',
    giftBody: 'Design a digital gift card in a minute and send it on WhatsApp — for a birthday, Mother’s Day or just because.',
    giftCta: 'Create a gift card',
    faqKicker: 'Good to know',
    faqTitle: 'Policies & questions',
    faq: [
      { q: 'Do I need to pay a deposit?', a: 'Only for bookings over 60 JOD or anything bridal: a 15 JOD deposit by CliQ secures your stylist’s time and comes off your bill.' },
      { q: 'What if I need to cancel?', a: 'Free cancellation or rescheduling up to 24 hours before. Inside 24 hours the deposit is kept; no-shows on unpaid bookings may be asked for a deposit next time.' },
      { q: 'What if I’m running late?', a: 'We hold your slot for 15 minutes. After that we may shorten a service so the next client isn’t kept waiting.' },
      { q: 'Why are prices “from”?', a: 'Hair length and thickness change the time and product used. Your basket shows the price for the length you choose; your stylist confirms anything extra before starting.' },
      { q: 'Can I bring my daughter?', a: 'Girls aged 8 and up are welcome for cuts, blow-dries and manicures with a parent present.' },
      { q: 'Is the lounge women-only?', a: 'Yes — a private, women-only space with a separate entrance and no street-facing windows.' },
    ],
    visitKicker: 'Visit us',
    visitTitle: 'In the heart of Sweifieh',
    visitBody: 'Two minutes from Wakalat Street, with free valet parking at the door.',
    mapLabel: 'Map: Lulwa Beauty Lounge on Ali Nasouh Al-Taher Street, near Wakalat Street, Sweifieh',
    mapWakalat: 'Wakalat St',
    mapStreet: 'Ali Nasouh Al-Taher',
    mapPark: 'Sweifieh Park',
    mapPin: 'Lulwa',
    directions: 'Get directions',
    whatsapp: 'WhatsApp us',
    directionsBody: 'In the live site this opens Google Maps with the lounge pinned.',
    whatsappBody: 'In the live site this opens a WhatsApp chat with the front desk.',
  },
  servicesPage: {
    kicker: 'The menu',
    title: 'Services & prices',
    intro: 'Every price is in Jordanian dinars and includes a consultation. Choose your hair length where it matters — the time and price update instantly.',
    filterLabel: 'Filter by category',
    all: 'Everything',
    count: '{n} services',
    lengthHint: 'Price and time for',
    addLabel: 'Add {name} to your booking',
    removeLabel: 'Remove {name} from your booking',
    bridalKicker: 'Bridal',
    bridalTitle: 'For the bride, and everyone beside her',
    bridalIntro: 'Hair, make-up, nails and a calm room for your henna night, katb kitab or wedding day. Every package includes a trial and a planned timeline for your party.',
    packages: {
      pearl: {
        name: 'The Pearl',
        tag: 'Bride only',
        items: ['Bridal hair with trial', 'Bridal make-up with trial', 'Gel manicure & spa pedicure', 'Brow threading'],
      },
      signature: {
        name: 'Signature',
        tag: 'Most chosen',
        items: ['Everything in The Pearl', 'Pearl hydrating facial the week before', 'Henna-night hair & make-up', 'Lash lift & tint', 'Private bridal room on the day'],
      },
      party: {
        name: 'Bridal party',
        tag: 'Bride + 4',
        items: ['Signature package for the bride', 'Hair & make-up for four guests', 'Manicures for the party', 'Coffee and sweets for your guests', 'Lounge reserved for the morning'],
      },
    } as Record<PackageId, { name: string; tag: string; items: string[] }>,
    choosePkg: 'Ask about {name}',
    pkgFrom: 'from',
    formTitle: 'Bridal inquiry',
    formIntro: 'Tell us about your day and our bridal coordinator will reply on WhatsApp within one working day.',
    name: 'Your name',
    namePh: 'e.g. Leen Haddad',
    phone: 'Mobile number',
    phonePh: '07X XXX XXXX',
    date: 'Wedding date',
    pkg: 'Package',
    pkgUnsure: 'Not sure yet',
    party: 'People getting ready with us',
    partyHint: 'Including the bride',
    less: 'Fewer people',
    more: 'More people',
    occasions: 'Occasions',
    occasionList: [
      { id: 'henna', t: 'Henna night' },
      { id: 'katb', t: 'Katb kitab' },
      { id: 'wedding', t: 'Wedding day' },
      { id: 'engagement', t: 'Engagement' },
    ],
    trial: 'Trial session',
    trialYes: 'Yes, book a trial',
    trialNo: 'Decide later',
    notes: 'Anything else?',
    notesPh: 'Venue, dress style, hijab styling, inspiration…',
    submit: 'Send inquiry',
    errName: 'Please enter your name.',
    errPhone: 'Enter a Jordanian mobile, e.g. 079 123 4567.',
    errDate: 'Please choose a date in the future.',
    errOcc: 'Choose at least one occasion.',
    errSummary: 'A few details are missing — see the highlighted fields.',
    noticeTitle: 'Inquiry ready to send',
    noticeBody: 'On the live site this goes straight to the bridal coordinator’s inbox and WhatsApp. Here is what she would receive:',
    pvTitle: 'Bridal inquiry — Lulwa Beauty Lounge',
    pvGuests: '{n} people',
    pvTrial: 'Trial',
    pvYes: 'Yes',
    pvLater: 'Decide later',
    pvEst: 'Estimate',
  },
  team: {
    kicker: 'Our team',
    title: 'Five specialists, one calm room',
    intro: 'Every stylist has her own craft. When you book, we only show you people who actually do the services in your basket.',
    portrait: 'Abstract illustrated portrait of {name}',
    offers: 'Services',
    specialties: 'Known for',
    off: 'Day off',
    years: '{n} years at Lulwa',
    bookWith: 'Book with {name}',
    list: [
      { id: 'rania', name: 'Rania', role: 'Creative director · colour', years: 8, bio: 'Rania trained in Beirut and London and still mixes every balayage formula by hand. She founded Lulwa so clients would never again be surprised by a bill.', tags: ['Balayage', 'Grey blending', 'Colour correction'] },
      { id: 'hala', name: 'Hala', role: 'Senior stylist · cuts & bridal hair', years: 6, bio: 'Precise cuts for fine and curly hair, and the calmest hands on a wedding morning. Hala leads our bridal hair team.', tags: ['Fine hair', 'Bridal updos', 'Curly cuts'] },
      { id: 'noor', name: 'Noor', role: 'Brow, lash & skin artist', years: 5, bio: 'Noor maps brows to your bone structure and believes in skin that looks like skin. Her facial is the most rebooked service we offer.', tags: ['Brow mapping', 'Lamination', 'Sensitive skin'] },
      { id: 'maya', name: 'Maya', role: 'Nail artist', years: 4, bio: 'From a perfect nude to hand-painted pearls, Maya’s gel lasts three weeks — and she sterilises every tool in front of you.', tags: ['Gel', 'Fine-line art', 'Pearl chrome'] },
      { id: 'lina', name: 'Lina', role: 'Stylist · all-rounder', years: 2, bio: 'Lina floats between the blow-dry bar and the nail desk, which makes her the easiest to book at short notice.', tags: ['Blow-dries', 'Express glow', 'Short notice'] },
    ] as { id: StylistId; name: string; role: string; years: number; bio: string; tags: string[] }[],
    standardsTitle: 'Our standards',
    standards: [
      { t: 'Sterilised, single-use', b: 'Files and buffers are single-use; metal tools go through a hospital-grade autoclave.' },
      { t: 'Women-only lounge', b: 'Private entrance, no street-facing windows — comfortable with or without hijab.' },
      { t: 'Prices before you sit', b: 'Your basket shows the full price; nothing is added without asking first.' },
    ],
  },
  gift: {
    print: 'Print card',
    kicker: 'Gift cards',
    title: 'Design a gift card',
    intro: 'Pick an amount or a treatment, choose a design and write a note. The card updates as you type, and you can send it straight to WhatsApp.',
    step1: 'What’s it for?',
    modeAmount: 'An amount',
    modeService: 'A treatment',
    amountLabel: 'Amount',
    custom: 'Other amount',
    customHint: 'Between 10 and 500 JOD',
    serviceLabel: 'Treatment',
    step2: 'Choose a design',
    designs: { pearl: 'Pearl', blush: 'Blush arch', plum: 'Plum night', champagne: 'Champagne' } as Record<GiftDesign, string>,
    step3: 'Personalise it',
    to: 'To',
    toPh: 'Her name',
    from: 'From',
    fromPh: 'Your name',
    message: 'Message',
    messagePh: 'Happy birthday, habibti — enjoy some time for you.',
    left: '{n} characters left',
    phone: 'Her WhatsApp number (optional)',
    phonePh: '07X XXX XXXX',
    phoneHint: 'Leave empty to send it to yourself first.',
    previewLabel: 'Live preview of your gift card',
    cardFor: 'For',
    cardFrom: 'From',
    cardDefaultTo: 'Someone lovely',
    cardDefaultFrom: 'You',
    cardValid: 'Valid 12 months · any service',
    cardCode: 'Code',
    send: 'Send via WhatsApp',
    reset: 'Start over',
    errAmount: 'Choose an amount between 10 and 500 JOD.',
    errTo: 'Add her name so the card feels personal.',
    errPhone: 'That doesn’t look like a Jordanian mobile number.',
    noticeTitle: 'Your gift card is ready',
    noticeBody: 'On the live site you would pay by card or CliQ, then WhatsApp opens with this message ready to send:',
    waHello: 'Hi {to}! 💐',
    waLine: '{from} sent you a Lulwa Beauty Lounge gift card:',
    waValue: 'Value',
    waCode: 'Gift code',
    waBook: 'Book at lulwabeauty.jo or reply to this chat.',
    perks: [
      { t: 'Arrives instantly', b: 'Sent on WhatsApp with a unique code — no printing.' },
      { t: 'Any service', b: 'Amount cards cover anything on the menu, including bridal.' },
      { t: '12 months', b: 'Plenty of time; partly used balances stay on the code.' },
    ],
  },
  book: {
    kicker: 'Booking',
    title: 'Build your booking',
    intro: 'Add services, pick a stylist and choose a time — we only show slots long enough for everything in your basket.',
    s1: 'Your services',
    s1Empty: 'Nothing here yet. Add a service below or browse the full menu.',
    s1Browse: 'Browse the full menu',
    quickTitle: 'Quick add',
    s2: 'Choose your stylist',
    s2Locked: 'Add at least one service to see who can do it.',
    any: 'Any available',
    anyNote: 'We match each service with the right specialist — usually the most times to choose from.',
    cantDo: 'Doesn’t offer: {list}',
    canDo: 'Does everything in your basket',
    s3: 'Pick a date & time',
    s3Locked: 'Choose a stylist first.',
    dateLabel: 'Date',
    slotsCount: '{n} times',
    slotsOne: '1 time',
    full: 'Full',
    noSlots: 'No time is long enough for {dur} on this day. Try another date or choose “Any available”.',
    closedDay: 'We’re closed on Fridays — see you Saturday.',
    offDay: '{name} is off this day.',
    parts: { morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening' },
    endsAt: 'You’ll be done around {t}',
    timeLabel: '{start} to {end}',
    s4: 'Your details',
    s4Locked: 'Pick a time to continue.',
    name: 'Full name',
    namePh: 'e.g. Sana Abbadi',
    phone: 'Mobile number',
    phonePh: '07X XXX XXXX',
    phoneHint: 'We send the confirmation and a reminder on WhatsApp.',
    notes: 'Notes for your stylist',
    notesPh: 'Allergies, inspiration, hijab-friendly styling…',
    first: 'This is my first visit to Lulwa',
    submit: 'Request booking',
    errName: 'Please enter your name.',
    errPhone: 'Enter a Jordanian mobile, e.g. 079 123 4567.',
    errBasket: 'Your basket is empty.',
    errTime: 'Choose a time first.',
    summary: 'Booking summary',
    summaryEmpty: 'Your basket is empty',
    totalTime: 'Total time',
    totalPrice: 'Estimated total',
    stylist: 'Stylist',
    when: 'When',
    notChosen: 'Not chosen yet',
    clear: 'Clear basket',
    cleared: 'Basket cleared',
    deposit: 'A 15 JOD deposit by CliQ confirms bookings over 60 JOD.',
    noDeposit: 'No deposit needed — pay at the lounge.',
    policy: 'Free cancellation up to 24 hours before.',
    liveTotal: 'Basket: {count}, {dur}, {price}',
    review: 'Review',
    barLabel: 'Your booking so far',
    noticeTitle: 'Booking request ready',
    noticeBody: 'On the live site this lands in the salon calendar and you get a WhatsApp confirmation within minutes. Here is your summary:',
    pvTitle: 'Lulwa Beauty Lounge — booking request',
    pvDate: 'Date',
    pvTime: 'Time',
    pvServices: 'Services',
    pvTotal: 'Total',
    pvDeposit: 'Deposit',
    pvDepositNone: 'None — pay at the lounge',
    pvNotes: 'Notes',
    pvFirst: 'First visit',
    doneTitle: 'Request sent',
    doneBody: 'We’ve saved your slot for 30 minutes while the front desk confirms on WhatsApp.',
    doneNew: 'Start a new booking',
    doneHome: 'Back to home',
    doneCode: 'Confirmation code: {code}',
    doneEarn: 'You will earn {n} loyalty points at your visit.',
    doneMy: 'View my bookings',
    stylistNames: { any: 'Any available' },
    preStylist: 'Pre-selected: {name}. You can change it below.',
  },
  my: {
    kicker: 'Your account',
    title: 'My bookings',
    intro: 'Bookings made on this device. You can cancel any booking that is still upcoming.',
    pointsLabel: 'Loyalty points',
    pointsValue: '{n} points',
    pointsRule: 'You earn 1 point per JOD on every booking, credited when you visit.',
    empty: 'You have no bookings yet. Build one and it will appear here with its confirmation code.',
    emptyCta: 'Start a booking',
    when: 'When',
    servicesLabel: 'Services',
    stylistLabel: 'Stylist',
    totalLabel: 'Total',
    earns: 'Earns {n} points',
    statusBooked: 'Upcoming',
    statusCancelled: 'Cancelled',
    cancel: 'Cancel booking',
    confirmCancel: 'Yes, cancel it',
    keep: 'Keep booking',
    cancelledToast: 'Booking {code} cancelled.',
    countLive: '{n} bookings listed',
    newBooking: 'Book another visit',
    homeLink: 'Back to home',
  },
  missing: {
    kicker: 'Page not found',
    title: 'We could not find that page.',
    body: 'The link may be out of date. Head back home or browse our services.',
    home: 'Back to home',
    services: 'Browse services',
  },
  footer: {
    tagline: 'A women-only beauty lounge in Sweifieh. Hair, colour, nails, brows & bridal — booked properly.',
    hoursTitle: 'Opening hours',
    hours: [
      { d: 'Sat – Wed', t: '10:00 am – 8:00 pm' },
      { d: 'Thursday', t: '10:00 am – 9:00 pm' },
      { d: 'Friday', t: 'Closed' },
    ],
    visitTitle: 'Find us',
    address: ['Building 14, Ali Nasouh Al-Taher St', 'Sweifieh, Amman'],
    phone: '\u2066+962\u00a06\u00a0581\u00a04420\u2069',
    wa: '+962 79 555 0142',
    navTitle: 'Explore',
    socialTitle: 'Follow',
    socials: ['Instagram', 'TikTok', 'Google reviews'],
    socialNote: 'In the live site this opens Lulwa’s {name}.',
    rights: '© 2026 Lulwa Beauty Lounge. All rights reserved.',
    top: 'Back to top',
  },
};

type Copy = typeof en;

const ar: Copy = {
  brand: { name: 'لؤلؤة', sub: 'بيوتي لاونج', full: 'لؤلؤة بيوتي لاونج', homeLabel: 'لؤلؤة بيوتي لاونج — الرئيسية' },
  nav: {
    items: [
      { id: 'home', label: 'الرئيسية', href: '#/' },
      { id: 'services', label: 'الخدمات', href: '#/services' },
      { id: 'bridal', label: 'العرائس', href: '#/services?s=bridal' },
      { id: 'team', label: 'فريقنا', href: '#/team' },
      { id: 'gift', label: 'بطاقات الهدايا', href: '#/gift' },
    ],
    cta: 'احجزي الآن',
    basket: 'حجزك',
    basketCount: '{n} خدمات في حجزك',
    basketEmpty: 'حجزك فارغ',
    menu: 'القائمة',
    close: 'إغلاق القائمة',
    skip: 'انتقلي إلى المحتوى',
    primary: 'الرئيسية',
  },
  common: {
    jod: 'د.أ',
    price: '{n} د.أ',
    from: 'من {n} د.أ',
    min: 'دقيقة',
    h: 'س',
    m: 'د',
    am: 'ص',
    pm: 'م',
    add: 'أضيفي',
    added: 'مُضافة',
    remove: 'إزالة',
    with: 'مع',
    services: '{n} خدمات',
    serviceOne: 'خدمة واحدة',
    total: 'المجموع',
    today: 'اليوم',
    tomorrow: 'غداً',
    closed: 'مغلق',
    lengthLabel: 'طول الشعر',
    lengths: { short: 'قصير', medium: 'متوسط', long: 'طويل' },
    addonNote: 'إضافة',
    addedToast: 'أُضيفت {name} إلى حجزك',
    removedToast: 'أُزيلت {name} من حجزك',
    changedToast: '{name}: {length} — {dur}، {price}',
  },
  cats: {
    hair: { name: 'الشعر', blurb: 'قصّات وسشوار وعلاجات تدوم لما بعد عطلة الأسبوع.' },
    colour: { name: 'الصبغة', blurb: 'ألوان ناعمة طبيعية الطابع، نخلطها يدوياً لتناسب بشرتك.' },
    brows: { name: 'الحواجب والرموش', blurb: 'خيط وتصفيف ورفع رموش — بدقّة ومن غير قسوة.' },
    skin: { name: 'البشرة', blurb: 'جلسات ترطيب تناسب جوّ عمّان الجاف.' },
    nails: { name: 'الأظافر', blurb: 'مناكير نظيف يدوم طويلاً وباديكير يريح القدمين.' },
  },
  svc: {
    blowdry: { name: 'سشوار', desc: 'غسيل ومساج لفروة الرأس وتصفيف ناعم أو مموّج.' },
    cut: { name: 'قصّ وتصفيف', desc: 'استشارة وقصّة دقيقة وسشوار للختام.' },
    treatment: { name: 'علاج ترميم الشعر', desc: 'يعيد بناء الشعر بعد الصبغة والحرارة. يُضاف قبل السشوار.' },
    updo: { name: 'تسريحة مناسبات', desc: 'ويفي أو ذيل حصان أنيق أو رفعة ناعمة لسهرتك.' },
    roots: { name: 'صبغة جذور', desc: 'لون واحد على الجذور حتى 3 سم.' },
    fullcolour: { name: 'صبغة كاملة', desc: 'درجة واحدة من الجذور للأطراف مع لمعة في النهاية.' },
    balayage: { name: 'بالياج', desc: 'إضاءات مرسومة باليد، مع تونر وسشوار.' },
    gloss: { name: 'تونر ولمعة', desc: 'ينعش اللون الباهت ويمنح لمعاناً كالمرآة.' },
    browshape: { name: 'تحديد الحواجب بالخيط', desc: 'تحديد مرسوم على ملامح وجهك.' },
    browlam: { name: 'لاميناشن الحواجب', desc: 'حواجب ممشّطة وأكثف لستة أسابيع، مع الصبغة.' },
    lashlift: { name: 'رفع وصبغ الرموش', desc: 'رموشك الطبيعية، مرفوعة وأغمق — بلا تركيب.' },
    facial: { name: 'جلسة اللؤلؤة للترطيب', desc: 'جلستنا المميّزة: تنظيف، تقشير لطيف، ماسك ومساج.' },
    express: { name: 'نضارة سريعة', desc: 'انتعاش خلال 30 دقيقة قبل أي مناسبة.' },
    mani: { name: 'مناكير كلاسيك', desc: 'تشكيل، عناية بالجلد وطلاء.' },
    gelmani: { name: 'مناكير جل', desc: 'لون لا يتقشّر حتى ثلاثة أسابيع.' },
    pedi: { name: 'باديكير سبا', desc: 'نقع، تقشير، مساج وطلاء.' },
    nailart: { name: 'رسم أظافر', desc: 'لؤلؤ أو كروم أو خطوط ناعمة — تُضاف لأي مناكير.' },
  },
  home: {
    kicker: 'الصويفية، عمّان · منذ 2018',
    hero: ['إطلالتك كاملة', 'بحجز واحد.'],
    sub: 'اختاري خدماتك، واعرفي بالضبط كم تستغرق وكم تكلّف، ثم اختاري المصففة والوقت المناسب فعلاً. لا رسائل خاصة ولا رسائل صوتية بعد اليوم.',
    ctaPrimary: 'ابدئي حجزك',
    ctaSecondary: 'تصفّحي الخدمات',
    heroArt: 'رسم توضيحي: ظلّ امرأة بشعر منسدل داخل قوس لؤلؤي',
    chipTitle: 'سشوار + مناكير جل',
    chipMeta: '1 س 40 د · 33 د.أ',
    chipLabel: 'مثال على حجز',
    rating: '4.9 من أكثر من 1,200 تقييم على Google',
    howKicker: 'كيف يعمل',
    howTitle: 'ثلاث خطوات، وموعدك جاهز.',
    how: [
      { t: 'املئي سلّتك', b: 'أضيفي ما تشائين من الخدمات، وطول الشعر يعدّل الوقت والسعر تلقائياً.' },
      { t: 'اختاري مع من', b: 'اختاري مصففتك المفضّلة، أو دعينا نوزّع كل خدمة على المختصة المناسبة.' },
      { t: 'اختاري وقتاً يتّسع', b: 'نعرض فقط المواعيد التي تتّسع لكل ما اخترتِه — بلا تضارب ولا انتظار.' },
    ],
    sigKicker: 'الأكثر حجزاً',
    sigTitle: 'خدماتنا المميّزة',
    sigLink: 'القائمة الكاملة',
    sigIds: ['balayage', 'facial', 'gelmani', 'browlam'],
    combosKicker: 'ثنائيات محبوبة',
    combosTitle: 'باقات جاهزة',
    combosBody: 'بلمسة واحدة تُضاف الباقة كاملة لحجزك — ويمكنك تعديل أي شيء بعدها.',
    combos: {
      night: { t: 'سهرة الليلة', b: 'سشوار ومناكير جل، واحدة تلو الأخرى.' },
      fresh: { t: 'بداية جديدة', b: 'قصّة جديدة، تونر للمعان، وسشوار للختام.' },
      glow: { t: 'حواجب ونضارة', b: 'لاميناشن للحواجب وجلسة بشرة سريعة قبل المناسبة.' },
    },
    comboAdd: 'أضيفي الباقة',
    lookKicker: 'من أعمالنا',
    lookTitle: 'أحدث الإطلالات من الصالون',
    lookAll: 'الكل',
    lookBridal: 'العرائس',
    looks: {
      balayage: 'بالياج عسلي مع طبقات طويلة',
      nails: 'جل كروم لؤلؤي، شكل لوزي',
      bridal: 'ويفي ناعم للعروس مع طرحة لؤلؤ',
      bob: 'قصّة بوب أنيقة حتى الفك',
      brows: 'حواجب لاميناشن ممشّطة للأعلى',
      gloss: 'لمعة موكا على بنّي غامق',
      updo: 'شينيون منخفض منحوت للعروس',
      glow: 'جلسة نضارة قبل الزفاف',
    },
    lookNote: 'الرسوم هنا بديل عن صور العميلات في هذا النموذج.',
    reviewsKicker: 'كلمات لطيفة',
    reviewsTitle: 'من عميلاتنا',
    revFilterLabel: 'تصفية التقييمات حسب النجوم',
    revAll: 'كل التقييمات',
    rev5: '5 نجوم',
    rev4: '4 نجوم فأكثر',
    revCount: 'عرض {n} من أصل {total} تقييماً',
    revEmpty: 'لا توجد تقييمات بهذا العدد من النجوم بعد.',
    reviews: [
      { q: 'حجزت بالياج ومناكير خلال دقيقتين، وقال لي الموقع إني سأنتهي 3:15. خلصت 3:10.', n: 'سناء ع.', s: 'بالياج + مناكير جل', rating: 5 },
      { q: 'أخيراً أعرف السعر قبل ما أقعد على الكرسي. هالة ساحرة مع الشعر الناعم.', n: 'ديما ك.', s: 'قصّ وتصفيف', rating: 5 },
      { q: 'كل صديقاتي في استفسار واحد — رتّبوا مواعيدنا بالدقيقة يوم العرس.', n: 'لين ح.', s: 'باقة العروس المميّزة', rating: 5 },
      { q: 'جلسة هادئة ومكان أنيق، والجلوس كان قصيراً. اللمعة ثبتت أسابيع.', n: 'رنا م.', s: 'جلوس لمعان', rating: 4 },
      { q: 'تشكيل حواجب ممتاز والموظفات لطيفات. المواقف كانت الشيء الوحيد الصعب.', n: 'ميساء ت.', s: 'تشكيل حواجب ورفع رموش', rating: 4 },
    ],
    giftKicker: 'بطاقات الهدايا',
    giftTitle: 'أهديها ساعات من الهدوء.',
    giftBody: 'صمّمي بطاقة هدية رقمية خلال دقيقة وأرسليها على واتساب — لعيد ميلاد، لعيد الأم، أو بلا مناسبة.',
    giftCta: 'صمّمي بطاقة هدية',
    faqKicker: 'معلومات تهمّك',
    faqTitle: 'السياسات والأسئلة',
    faq: [
      { q: 'هل أحتاج لدفع عربون؟', a: 'فقط للحجوزات التي تتجاوز 60 د.أ أو حجوزات العرائس: عربون 15 د.أ عبر كليك يثبّت وقت المصففة ويُخصم من فاتورتك.' },
      { q: 'ماذا لو أردت الإلغاء؟', a: 'الإلغاء أو تغيير الموعد مجاني حتى 24 ساعة قبل الموعد. خلال آخر 24 ساعة لا يُستردّ العربون، ومن لا تحضر دون إلغاء قد يُطلب منها عربون في المرة القادمة.' },
      { q: 'ماذا لو تأخرت؟', a: 'نحتفظ بموعدك 15 دقيقة. بعدها قد نختصر الخدمة حتى لا تنتظر العميلة التالية.' },
      { q: 'لماذا الأسعار «تبدأ من»؟', a: 'طول الشعر وكثافته يغيّران الوقت وكمية المنتج. سلّتك تعرض السعر حسب الطول الذي تختارينه، والمصففة تؤكّد أي إضافة قبل البدء.' },
      { q: 'هل يمكنني إحضار ابنتي؟', a: 'أهلاً بالبنات من عمر 8 سنوات فما فوق للقصّ والسشوار والمناكير بحضور الأم.' },
      { q: 'هل الصالون نسائي فقط؟', a: 'نعم — مساحة خاصة للسيدات فقط، بمدخل منفصل ودون نوافذ على الشارع.' },
    ],
    visitKicker: 'زورينا',
    visitTitle: 'في قلب الصويفية',
    visitBody: 'على بُعد دقيقتين من شارع الوكالات، مع خدمة صفّ سيارات مجانية عند الباب.',
    mapLabel: 'خريطة: لؤلؤة بيوتي لاونج في شارع علي نصوح الطاهر قرب شارع الوكالات، الصويفية',
    mapWakalat: 'شارع الوكالات',
    mapStreet: 'علي نصوح الطاهر',
    mapPark: 'حديقة الصويفية',
    mapPin: 'لؤلؤة',
    directions: 'الاتجاهات',
    whatsapp: 'راسلينا على واتساب',
    directionsBody: 'في الموقع الحقيقي يفتح هذا خرائط Google وعليها موقع الصالون.',
    whatsappBody: 'في الموقع الحقيقي يفتح هذا محادثة واتساب مع الاستقبال.',
  },
  servicesPage: {
    kicker: 'القائمة',
    title: 'الخدمات والأسعار',
    intro: 'جميع الأسعار بالدينار الأردني وتشمل الاستشارة. اختاري طول شعرك حيث يلزم — ويتحدّث الوقت والسعر فوراً.',
    filterLabel: 'تصفية حسب الفئة',
    all: 'الكل',
    count: '{n} خدمة',
    lengthHint: 'السعر والوقت لشعر',
    addLabel: 'أضيفي {name} إلى حجزك',
    removeLabel: 'أزيلي {name} من حجزك',
    bridalKicker: 'العرائس',
    bridalTitle: 'للعروس، ولكل من حولها',
    bridalIntro: 'شعر ومكياج وأظافر وغرفة هادئة لليلة الحنّاء أو كتب الكتاب أو يوم العرس. كل باقة تشمل جلسة تجربة وجدولاً زمنياً مرتّباً لكل من معك.',
    packages: {
      pearl: {
        name: 'اللؤلؤة',
        tag: 'للعروس فقط',
        items: ['تسريحة العروس مع تجربة', 'مكياج العروس مع تجربة', 'مناكير جل وباديكير سبا', 'تحديد الحواجب بالخيط'],
      },
      signature: {
        name: 'المميّزة',
        tag: 'الأكثر طلباً',
        items: ['كل ما في باقة اللؤلؤة', 'جلسة اللؤلؤة للترطيب قبل العرس بأسبوع', 'شعر ومكياج ليلة الحنّاء', 'رفع وصبغ الرموش', 'غرفة عروس خاصة يوم العرس'],
      },
      party: {
        name: 'العروس وصديقاتها',
        tag: 'العروس + 4',
        items: ['الباقة المميّزة للعروس', 'شعر ومكياج لأربع ضيفات', 'مناكير للمجموعة', 'قهوة وحلويات لضيفاتك', 'الصالون محجوز لكِ صباحاً'],
      },
    },
    choosePkg: 'استفسري عن باقة {name}',
    pkgFrom: 'من',
    formTitle: 'استفسار العرائس',
    formIntro: 'أخبرينا عن يومك، وستردّ عليكِ منسّقة العرائس على واتساب خلال يوم عمل واحد.',
    name: 'اسمك',
    namePh: 'مثال: لين حدّاد',
    phone: 'رقم الموبايل',
    phonePh: '07X XXX XXXX',
    date: 'تاريخ العرس',
    pkg: 'الباقة',
    pkgUnsure: 'لم أقرّر بعد',
    party: 'عدد من سيتجهّزن معنا',
    partyHint: 'بما فيهنّ العروس',
    less: 'عدد أقل',
    more: 'عدد أكثر',
    occasions: 'المناسبات',
    occasionList: [
      { id: 'henna', t: 'ليلة الحنّاء' },
      { id: 'katb', t: 'كتب الكتاب' },
      { id: 'wedding', t: 'يوم العرس' },
      { id: 'engagement', t: 'الخطوبة' },
    ],
    trial: 'جلسة تجربة',
    trialYes: 'نعم، احجزوا تجربة',
    trialNo: 'أقرّر لاحقاً',
    notes: 'أي تفاصيل أخرى؟',
    notesPh: 'القاعة، ستايل الفستان، لفّة الحجاب، صور للإلهام…',
    submit: 'أرسلي الاستفسار',
    errName: 'يرجى كتابة اسمك.',
    errPhone: 'اكتبي رقم موبايل أردني، مثل \u2066079\u00a0123\u00a04567\u2069.',
    errDate: 'يرجى اختيار تاريخ قادم.',
    errOcc: 'اختاري مناسبة واحدة على الأقل.',
    errSummary: 'بعض التفاصيل ناقصة — راجعي الحقول المحدّدة.',
    noticeTitle: 'الاستفسار جاهز للإرسال',
    noticeBody: 'في الموقع الحقيقي يصل هذا مباشرة إلى بريد منسّقة العرائس وواتسابها. هذا ما ستستلمه:',
    pvTitle: 'استفسار عروس — لؤلؤة بيوتي لاونج',
    pvGuests: '{n} أشخاص',
    pvTrial: 'التجربة',
    pvYes: 'نعم',
    pvLater: 'لاحقاً',
    pvEst: 'التقدير',
  },
  team: {
    kicker: 'فريقنا',
    title: 'خمس مختصّات، وغرفة واحدة هادئة',
    intro: 'لكل مصففة حرفتها. وعند الحجز نعرض لكِ فقط من تقدّم فعلاً الخدمات الموجودة في سلّتك.',
    portrait: 'بورتريه توضيحي تجريدي لـ{name}',
    offers: 'الخدمات',
    specialties: 'تشتهر بـ',
    off: 'يوم العطلة',
    years: '{n} سنوات في لؤلؤة',
    bookWith: 'احجزي مع {name}',
    list: [
      { id: 'rania', name: 'رانيا', role: 'المديرة الإبداعية · الصبغة', years: 8, bio: 'تدرّبت رانيا في بيروت ولندن وما زالت تخلط كل تركيبة بالياج بيدها. أسّست لؤلؤة حتى لا تتفاجأ أي عميلة بالفاتورة مرة أخرى.', tags: ['بالياج', 'تغطية الشيب', 'تصحيح الألوان'] },
      { id: 'hala', name: 'هالة', role: 'مصففة أولى · القصّ وتسريحات العرائس', years: 6, bio: 'قصّات دقيقة للشعر الناعم والكيرلي، وأهدأ يدين في صباح العرس. هالة تقود فريق تسريحات العرائس.', tags: ['الشعر الناعم', 'تسريحات العرائس', 'قصّ الكيرلي'] },
      { id: 'noor', name: 'نور', role: 'خبيرة حواجب ورموش وبشرة', years: 5, bio: 'ترسم نور الحواجب على ملامح عظام وجهك، وتؤمن ببشرة تبدو كالبشرة. جلستها للترطيب هي أكثر خدمة يُعاد حجزها عندنا.', tags: ['رسم الحواجب', 'لاميناشن', 'البشرة الحساسة'] },
      { id: 'maya', name: 'مايا', role: 'فنّانة أظافر', years: 4, bio: 'من النيود المثالي إلى اللؤلؤ المرسوم يدوياً، جل مايا يدوم ثلاثة أسابيع — وتعقّم كل أداة أمامك.', tags: ['جل', 'رسم خطوط ناعمة', 'كروم لؤلؤي'] },
      { id: 'lina', name: 'لينا', role: 'مصففة · متعددة المهارات', years: 2, bio: 'تتنقّل لينا بين ركن السشوار وطاولة الأظافر، ولذلك هي الأسهل حجزاً في اللحظة الأخيرة.', tags: ['السشوار', 'النضارة السريعة', 'المواعيد العاجلة'] },
    ],
    standardsTitle: 'معاييرنا',
    standards: [
      { t: 'تعقيم واستخدام واحد', b: 'المبارد والأدوات الإسفنجية للاستخدام مرة واحدة، والأدوات المعدنية تُعقَّم بجهاز أوتوكلاف طبي.' },
      { t: 'صالون للسيدات فقط', b: 'مدخل خاص دون نوافذ على الشارع — براحتك بالحجاب أو دونه.' },
      { t: 'السعر قبل الجلوس', b: 'سلّتك تعرض السعر كاملاً، ولا يُضاف شيء دون سؤالك أولاً.' },
    ],
  },
  gift: {
    print: 'طباعة البطاقة',
    kicker: 'بطاقات الهدايا',
    title: 'صمّمي بطاقة هدية',
    intro: 'اختاري مبلغاً أو جلسة، ثم التصميم، واكتبي كلمة لطيفة. البطاقة تتحدّث أثناء الكتابة، ويمكنك إرسالها مباشرة على واتساب.',
    step1: 'ماذا تُهدين؟',
    modeAmount: 'مبلغ',
    modeService: 'جلسة',
    amountLabel: 'المبلغ',
    custom: 'مبلغ آخر',
    customHint: 'بين 10 و500 د.أ',
    serviceLabel: 'الجلسة',
    step2: 'اختاري التصميم',
    designs: { pearl: 'لؤلؤي', blush: 'قوس وردي', plum: 'ليلة برقوقية', champagne: 'شامبانيا' },
    step3: 'أضيفي لمستك',
    to: 'إلى',
    toPh: 'اسمها',
    from: 'من',
    fromPh: 'اسمك',
    message: 'الرسالة',
    messagePh: 'كل عام وأنتِ بخير يا حبيبتي — خذي وقتاً لنفسك.',
    left: 'متبقٍّ {n} حرفاً',
    phone: 'رقم واتساب الخاص بها (اختياري)',
    phonePh: '07X XXX XXXX',
    phoneHint: 'اتركيه فارغاً لترسليها لنفسك أولاً.',
    previewLabel: 'معاينة حيّة لبطاقة الهدية',
    cardFor: 'إلى',
    cardFrom: 'من',
    cardDefaultTo: 'شخص عزيز',
    cardDefaultFrom: 'أنتِ',
    cardValid: 'صالحة 12 شهراً · لأي خدمة',
    cardCode: 'الرمز',
    send: 'أرسليها على واتساب',
    reset: 'البدء من جديد',
    errAmount: 'اختاري مبلغاً بين 10 و500 د.أ.',
    errTo: 'أضيفي اسمها لتصبح البطاقة شخصية أكثر.',
    errPhone: 'هذا لا يبدو رقم موبايل أردنياً.',
    noticeTitle: 'بطاقة الهدية جاهزة',
    noticeBody: 'في الموقع الحقيقي تدفعين بالبطاقة أو كليك، ثم يُفتح واتساب وهذه الرسالة جاهزة للإرسال:',
    waHello: 'مرحبا {to}! 💐',
    waLine: '{from} أرسلت لكِ بطاقة هدية من لؤلؤة بيوتي لاونج:',
    waValue: 'القيمة',
    waCode: 'رمز الهدية',
    waBook: 'احجزي عبر lulwabeauty.jo أو بالردّ على هذه المحادثة.',
    perks: [
      { t: 'تصل فوراً', b: 'تُرسل على واتساب برمز خاص — بلا طباعة.' },
      { t: 'لأي خدمة', b: 'بطاقات المبالغ تغطي أي شيء في القائمة، بما فيها العرائس.' },
      { t: '12 شهراً', b: 'وقت كافٍ، والرصيد المتبقي يبقى على الرمز.' },
    ],
  },
  book: {
    kicker: 'الحجز',
    title: 'ابني حجزك',
    intro: 'أضيفي الخدمات، اختاري المصففة والوقت — نعرض فقط المواعيد التي تتّسع لكل ما في سلّتك.',
    s1: 'خدماتك',
    s1Empty: 'لا شيء هنا بعد. أضيفي خدمة من الأسفل أو تصفّحي القائمة الكاملة.',
    s1Browse: 'تصفّحي القائمة الكاملة',
    quickTitle: 'إضافة سريعة',
    s2: 'اختاري المصففة',
    s2Locked: 'أضيفي خدمة واحدة على الأقل لنعرض من تقدّمها.',
    any: 'أي مصففة متاحة',
    anyNote: 'نوزّع كل خدمة على المختصة المناسبة — وغالباً تحصلين على أكبر عدد من المواعيد.',
    cantDo: 'لا تقدّم: {list}',
    canDo: 'تقدّم كل ما في سلّتك',
    s3: 'اختاري اليوم والوقت',
    s3Locked: 'اختاري المصففة أولاً.',
    dateLabel: 'التاريخ',
    slotsCount: '{n} مواعيد',
    slotsOne: 'موعد واحد',
    full: 'محجوز',
    noSlots: 'لا يوجد وقت يتّسع لـ{dur} في هذا اليوم. جرّبي يوماً آخر أو اختاري «أي مصففة متاحة».',
    closedDay: 'نحن مغلقون أيام الجمعة — نراكِ السبت.',
    offDay: '{name} في إجازة هذا اليوم.',
    parts: { morning: 'الصباح', afternoon: 'بعد الظهر', evening: 'المساء' },
    endsAt: 'ستنتهين تقريباً الساعة {t}',
    timeLabel: 'من {start} إلى {end}',
    s4: 'بياناتك',
    s4Locked: 'اختاري وقتاً للمتابعة.',
    name: 'الاسم الكامل',
    namePh: 'مثال: سناء العبادي',
    phone: 'رقم الموبايل',
    phonePh: '07X XXX XXXX',
    phoneHint: 'نرسل التأكيد والتذكير على واتساب.',
    notes: 'ملاحظات للمصففة',
    notesPh: 'حساسية، صور للإلهام، تسريحة تناسب الحجاب…',
    first: 'هذه زيارتي الأولى للؤلؤة',
    submit: 'أرسلي طلب الحجز',
    errName: 'يرجى كتابة اسمك.',
    errPhone: 'اكتبي رقم موبايل أردني، مثل \u2066079\u00a0123\u00a04567\u2069.',
    errBasket: 'سلّتك فارغة.',
    errTime: 'اختاري وقتاً أولاً.',
    summary: 'ملخّص الحجز',
    summaryEmpty: 'سلّتك فارغة',
    totalTime: 'المدة الكاملة',
    totalPrice: 'المجموع التقديري',
    stylist: 'المصففة',
    when: 'الموعد',
    notChosen: 'لم يُحدَّد بعد',
    clear: 'إفراغ السلّة',
    cleared: 'تم إفراغ السلّة',
    deposit: 'عربون 15 د.أ عبر كليك يثبّت الحجوزات فوق 60 د.أ.',
    noDeposit: 'لا حاجة لعربون — الدفع في الصالون.',
    policy: 'الإلغاء مجاني حتى 24 ساعة قبل الموعد.',
    liveTotal: 'السلّة: {count}، {dur}، {price}',
    review: 'المراجعة',
    barLabel: 'حجزك حتى الآن',
    noticeTitle: 'طلب الحجز جاهز',
    noticeBody: 'في الموقع الحقيقي يصل هذا إلى تقويم الصالون وتستلمين تأكيداً على واتساب خلال دقائق. هذا ملخّصك:',
    pvTitle: 'لؤلؤة بيوتي لاونج — طلب حجز',
    pvDate: 'التاريخ',
    pvTime: 'الوقت',
    pvServices: 'الخدمات',
    pvTotal: 'المجموع',
    pvDeposit: 'العربون',
    pvDepositNone: 'لا يوجد — الدفع في الصالون',
    pvNotes: 'ملاحظات',
    pvFirst: 'الزيارة الأولى',
    doneTitle: 'تم إرسال الطلب',
    doneBody: 'حجزنا لكِ الموعد لمدة 30 دقيقة بينما يؤكّد الاستقبال على واتساب.',
    doneNew: 'ابدئي حجزاً جديداً',
    doneHome: 'العودة للرئيسية',
    doneCode: 'رمز التأكيد: {code}',
    doneEarn: 'ستحصلين على {n} نقطة ولاء عند زيارتك.',
    doneMy: 'عرض حجوزاتي',
    stylistNames: { any: 'أي مصففة متاحة' },
    preStylist: 'تم اختيار {name} مسبقاً. يمكنك تغييرها في الأسفل.',
  },
  my: {
    kicker: 'حسابك',
    title: 'حجوزاتي',
    intro: 'الحجوزات التي تمت من هذا الجهاز. يمكنك إلغاء أي حجز ما زال قادماً.',
    pointsLabel: 'نقاط الولاء',
    pointsValue: '{n} نقطة',
    pointsRule: 'تحصلين على نقطة واحدة لكل دينار أردني في كل حجز، وتُضاف عند زيارتك.',
    empty: 'ليس لديك حجوزات بعد. ابدئي حجزاً وسيظهر هنا مع رمز التأكيد.',
    emptyCta: 'ابدئي الحجز',
    when: 'الموعد',
    servicesLabel: 'الخدمات',
    stylistLabel: 'المصففة',
    totalLabel: 'المجموع',
    earns: 'ستحصلين على {n} نقطة',
    statusBooked: 'قادم',
    statusCancelled: 'ملغى',
    cancel: 'إلغاء الحجز',
    confirmCancel: 'نعم، ألغِ الحجز',
    keep: 'الإبقاء على الحجز',
    cancelledToast: 'تم إلغاء الحجز {code}.',
    countLive: '{n} حجوزات',
    newBooking: 'احجزي زيارة أخرى',
    homeLink: 'العودة للرئيسية',
  },
  missing: {
    kicker: 'الصفحة غير موجودة',
    title: 'لم نتمكن من العثور على هذه الصفحة.',
    body: 'ربما الرابط قديم. عودي للرئيسية أو تصفحي خدماتنا.',
    home: 'العودة للرئيسية',
    services: 'تصفح الخدمات',
  },
  footer: {
    tagline: 'صالون تجميل للسيدات فقط في الصويفية. شعر وصبغة وأظافر وحواجب وعرائس — بحجز مرتّب.',
    hoursTitle: 'ساعات العمل',
    hours: [
      { d: 'السبت – الأربعاء', t: '10:00 ص – 8:00 م' },
      { d: 'الخميس', t: '10:00 ص – 9:00 م' },
      { d: 'الجمعة', t: 'مغلق' },
    ],
    visitTitle: 'موقعنا',
    address: ['مبنى 14، شارع علي نصوح الطاهر', 'الصويفية، عمّان'],
    phone: '\u2066+962\u00a06\u00a0581\u00a04420\u2069',
    wa: '+962 79 555 0142',
    navTitle: 'تصفّحي',
    socialTitle: 'تابعينا',
    socials: ['إنستغرام', 'تيك توك', 'تقييمات Google'],
    socialNote: 'في الموقع الحقيقي يفتح هذا صفحة لؤلؤة على {name}.',
    rights: '© 2026 لؤلؤة بيوتي لاونج. جميع الحقوق محفوظة.',
    top: 'العودة للأعلى',
  },
};

export const content: Record<Lang, Copy> = { en, ar };

/* ---------- shared formatters (used by the server template and the client script) ---------- */
export const fill = (s: string, vars: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
export const fmtPrice = (lang: Lang, n: number) => fill(content[lang].common.price, { n });
export const fmtFrom = (lang: Lang, n: number) => fill(content[lang].common.from, { n });
export const fmtDur = (lang: Lang, min: number) => {
  const c = content[lang].common;
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (!h) return `${m} ${c.min}`;
  if (lang === 'ar') return `${h} ${c.h}${m ? ` ${m} ${c.m}` : ''}`;
  return `${h}${c.h}${m ? ` ${m}${c.m}` : ''}`;
};
export const fmtTime = (lang: Lang, min: number) => {
  const c = content[lang].common;
  const h = Math.floor(min / 60);
  const m = min % 60;
  const h12 = ((h + 11) % 12) + 1;
  return `${h12}:${String(m).padStart(2, '0')} ${h < 12 ? c.am : c.pm}`;
};
export const comboTotals = (items: [ServiceId, Length | null][]) =>
  items.reduce((acc, [id, v]) => {
    const s = spec(id, v);
    return { dur: acc.dur + s.dur, price: acc.price + s.price };
  }, { dur: 0, price: 0 });

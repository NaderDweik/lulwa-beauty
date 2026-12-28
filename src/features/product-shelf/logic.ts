// Product shelf: aftercare products matched to the services a visitor booked, and pickup reservations
// with a code. Pure: no DOM. Storage is read and written by the component.
import { content, type Lang, type ServiceId } from '../../site/content';

export type ProductId = 'oil' | 'mask' | 'shampoo' | 'serum' | 'calm' | 'cuticle' | 'hand';

export interface Product {
  id: ProductId;
  price: number; // JOD
  tone: 'champ' | 'blush' | 'plum' | 'mauve';
  services: ServiceId[];
}

export const products: Product[] = [
  { id: 'oil', price: 14, tone: 'champ', services: ['blowdry', 'cut', 'treatment', 'updo'] },
  { id: 'shampoo', price: 12, tone: 'mauve', services: ['cut', 'fullcolour', 'balayage', 'gloss', 'roots'] },
  { id: 'mask', price: 18, tone: 'plum', services: ['roots', 'fullcolour', 'balayage', 'gloss'] },
  { id: 'serum', price: 16, tone: 'champ', services: ['lashlift', 'browlam'] },
  { id: 'calm', price: 15, tone: 'blush', services: ['facial', 'express'] },
  { id: 'cuticle', price: 6, tone: 'blush', services: ['mani', 'gelmani', 'pedi'] },
  { id: 'hand', price: 9, tone: 'mauve', services: ['mani', 'gelmani'] },
];

/** Shown only when the visitor has no saved booking. Labelled as an example on the page. */
export const exampleServices: ServiceId[] = ['balayage', 'gelmani'];

const normal = (s: string) => s.trim().replace(/\s+/g, ' ').toLowerCase();

/** A booked item reads "Balayage (Medium)" in the language of the booking: drop the length part, match by name. */
export function servicesOf(labels: string[]): ServiceId[] {
  const found: ServiceId[] = [];
  const names = Object.entries(content.en.svc).map(([id]) => id as ServiceId);
  for (const raw of labels) {
    if (typeof raw !== 'string') continue;
    const label = normal(raw.replace(/\s*\([^()]*\)\s*$/, ''));
    const id = names.find((n) => [content.en.svc[n].name, content.ar.svc[n].name].some((x) => normal(x) === label));
    if (id && !found.includes(id)) found.push(id);
  }
  return found;
}

/** Products that match at least one of the services, best matches first, then by price. */
export function shelfFor(services: ServiceId[]): { product: Product; matches: number }[] {
  return products
    .map((product) => ({ product, matches: product.services.filter((s) => services.includes(s)).length }))
    .filter((x) => x.matches > 0)
    .sort((a, b) => b.matches - a.matches || a.product.price - b.product.price);
}

export const priceOf = (ids: ProductId[]) => ids.reduce((sum, id) => sum + (products.find((p) => p.id === id)?.price ?? 0), 0);

/** Local calendar day as yyyy-mm-dd. Never toISOString(): it is UTC and shifts the day. */
export const localDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Today and the next six days, for the pickup choice. */
export function pickupDays(today: Date, n = 7): { day: string; date: Date }[] {
  return Array.from({ length: n }, (_, i) => {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
    return { day: localDay(date), date };
  });
}

export interface Reservation { code: string; day: string; items: ProductId[]; createdAt: number }

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const PRODUCT_IDS = products.map((p) => p.id);

export function makeCode(existing: Reservation[], rand: () => number = Math.random): string {
  for (;;) {
    let s = '';
    for (let i = 0; i < 6; i++) s += CODE_CHARS[Math.floor(rand() * CODE_CHARS.length)];
    const code = `PK-${s.slice(0, 3)}-${s.slice(3)}`;
    if (!existing.some((r) => r.code === code)) return code;
  }
}

/** Keeps only well-formed reservations, so a damaged or edited storage value cannot break the page. */
export function parseReservations(raw: unknown): Reservation[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((x): Reservation[] => {
    if (!x || typeof x !== 'object') return [];
    const r = x as Record<string, unknown>;
    const items = Array.isArray(r.items) ? r.items.filter((i): i is ProductId => PRODUCT_IDS.includes(i as ProductId)) : [];
    const ok = typeof r.code === 'string' && /^PK-[A-Z2-9]{3}-[A-Z2-9]{3}$/.test(r.code)
      && typeof r.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.day)
      && typeof r.createdAt === 'number' && items.length > 0;
    return ok ? [{ code: r.code as string, day: r.day as string, items, createdAt: r.createdAt as number }] : [];
  });
}

export const MAX_RESERVATIONS = 10;

export const dayLabel = (lang: Lang, day: string) => {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(lang === 'ar' ? 'ar-u-nu-latn' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'short' });
};

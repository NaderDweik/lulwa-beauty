// Gift cards: reading the card form, its value and code, and the schedule list kept on this device. Pure: no DOM, no network.
import { content, services, spec, fmtPrice, type Lang, type ServiceId } from '../../site/content';
import { DAY_MS, dayNumber } from '../../site/dates';

export const STORE_KEY = 'lulwa:gift-schedule';
export const MAX_SAVED = 30;
/** Every field of the gift form that a scheduled card keeps. */
export const FIELD_NAMES = ['mode', 'amount', 'custom', 'gsvc', 'design', 'to', 'from', 'msg', 'phone', 'when'] as const;
export type CardFields = Record<string, string>;
export interface ScheduledCard { id: string; day: string; fields: CardFields; }

/** Jordanian mobile numbers. Empty is handled by the caller (the number is optional). */
export const phoneOk = (v: string) => /^(?:\+?962|0)?7[789]\d{7}$/.test(v.replace(/[\s\-()]/g, ''));

/** Reads the gift form: `get` returns the value of a named control, or null when there is none. */
export function fieldsOf(get: (name: string) => string | null): CardFields {
  const out: CardFields = {};
  for (const k of FIELD_NAMES) out[k] = (get(k) ?? '').toString();
  return out;
}

/** The card's value in JOD: a treatment's price, or the chosen or typed amount. Anything unreadable is 0. */
export function cardValue(f: CardFields): number {
  if ((f.mode || 'amount') === 'service') {
    const id = f.gsvc as ServiceId;
    if (!Object.hasOwn(services, id)) return 0;
    return spec(id, services[id].variants ? 'medium' : null).price;
  }
  const raw = f.amount || '50';
  return Number((raw === 'custom' ? f.custom : raw) || 0) || 0;
}

/** Problems that stop a card being sent: the amount range, a recipient and a valid number when one is given. */
export function cardErrors(f: CardFields): ('amount' | 'to' | 'phone')[] {
  const out: ('amount' | 'to' | 'phone')[] = [];
  const v = cardValue(f);
  if (!(v >= 10 && v <= 500)) out.push('amount');
  if (!f.to.trim()) out.push('to');
  if (f.phone.trim() && !phoneOk(f.phone.trim())) out.push('phone');
  return out;
}

/** Text shown on the card face, in the given language. Empty recipient or sender fall back on the card defaults. */
export interface CardText { design: string; value: string; svc: string; to: string; from: string; msg: string; code: string; }
export function cardText(f: CardFields, lang: Lang): CardText {
  const value = cardValue(f);
  const to = f.to.trim();
  const from = f.from.trim();
  const svc = (f.mode || 'amount') === 'service' && Object.hasOwn(services, f.gsvc) ? content[lang].svc[f.gsvc as ServiceId].name : '';
  return {
    design: f.design || 'pearl',
    value: value > 0 ? fmtPrice(lang, value) : '—',
    svc,
    to,
    from,
    msg: f.msg.trim(),
    code: giftCode(`${to}|${from}|${value}|${f.design}`),
  };
}

/** A short code from the card's details. Not a security token: it only labels the card. */
export function giftCode(s: string): string {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  const a = (h >>> 0).toString(36).toUpperCase().padStart(7, '0');
  return `LU-${a.slice(0, 4)}-${a.slice(-4)}`;
}

/** The same calendar day one year later (29 February falls back to 28 February). */
export function yearAhead(today: number): number {
  const d = new Date(today * DAY_MS);
  const y = d.getUTCFullYear() + 1;
  const m = d.getUTCMonth();
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return Math.round(Date.UTC(y, m, Math.min(d.getUTCDate(), last)) / DAY_MS);
}

export type DeliveryError = 'empty' | 'bad' | 'past' | 'far';
/** A delivery day: today or later, and at most one year ahead. Dates are calendar days, so no timezone shift. */
export function readDelivery(v: string, today: number): { day: number | null; error: DeliveryError | null } {
  const s = v.trim();
  if (s === '') return { day: null, error: 'empty' };
  const day = dayNumber(s);
  if (day === null) return { day: null, error: 'bad' };
  if (day < today) return { day: null, error: 'past' };
  if (day > yearAhead(today)) return { day: null, error: 'far' };
  return { day, error: null };
}

export type DueState = 'upcoming' | 'today' | 'passed';
export function dueState(day: number, today: number): DueState {
  return day > today ? 'upcoming' : day === today ? 'today' : 'passed';
}

/** ISO dates sort as text, so the list is ordered by day, then by id. */
export function sortSaved(list: ScheduledCard[]): ScheduledCard[] {
  return [...list].sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}

/** Reads what is stored. Anything malformed is dropped, so a damaged or hand-edited value cannot break the page. */
export function parseSaved(raw: string | null): ScheduledCard[] {
  if (!raw) return [];
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(data)) return [];
  const out: ScheduledCard[] = [];
  const seen = new Set<string>();
  for (const item of data) {
    if (out.length >= MAX_SAVED) break;
    if (!item || typeof item !== 'object') continue;
    const o = item as Record<string, unknown>;
    const id = typeof o.id === 'string' && /^[\w-]{1,40}$/.test(o.id) ? o.id : null;
    const day = typeof o.day === 'string' && dayNumber(o.day) !== null ? o.day : null;
    const src = o.fields && typeof o.fields === 'object' && !Array.isArray(o.fields) ? (o.fields as Record<string, unknown>) : null;
    if (!id || !day || !src || seen.has(id)) continue;
    const fields: CardFields = {};
    for (const k of FIELD_NAMES) {
      const v = src[k];
      if (typeof v === 'string') fields[k] = v.slice(0, 160);
    }
    if (!fields.to || !fields.to.trim()) continue;
    seen.add(id);
    out.push({ id, day, fields });
  }
  return sortSaved(out);
}

export const newId = (rand: () => number = Math.random, now: number = Date.now()): string =>
  `g${now.toString(36)}${Math.floor(rand() * 1296).toString(36)}`;

/** Each function returns a new list; the stored list is replaced by the caller. */
export function addCard(list: ScheduledCard[], card: ScheduledCard): ScheduledCard[] {
  return sortSaved([...list, card]);
}
export function updateCard(list: ScheduledCard[], id: string, day: string, fields: CardFields): ScheduledCard[] {
  return sortSaved(list.map((c) => (c.id === id ? { id, day, fields } : c)));
}
export function removeCard(list: ScheduledCard[], id: string): ScheduledCard[] {
  return list.filter((c) => c.id !== id);
}

// Pearl rewards: points from visits that happened, the tier string of pearls, and one birthday treat a year.
// Pure: no DOM, no storage. Days are local calendar days (isoDay), never UTC.
import { isoDay, pointsFor, type Booking } from '../../site/bookings';

/** Tiers from the points earned so far. The string of pearls has one pearl per tier. */
export const tiers = [
  { key: 'ivory', min: 0 },
  { key: 'blush', min: 150 },
  { key: 'champagne', min: 400 },
  { key: 'pearl', min: 800 },
] as const;

export type TierKey = (typeof tiers)[number]['key'];

export function tierFor(points: number) {
  let index = 0;
  tiers.forEach((t, i) => { if (points >= t.min) index = i; });
  const next = tiers[index + 1];
  return { index, key: tiers[index].key, next: next ? next.min : null };
}

/** A visit has happened once its day is past, or today and its end time has passed. */
export function visitEnded(b: Booking, now: Date): boolean {
  const today = isoDay(now);
  if (b.day !== today) return b.day < today;
  return b.start + b.dur <= now.getHours() * 60 + now.getMinutes();
}

export const keptVisits = (list: Booking[], now: Date) =>
  list.filter((b) => b.status === 'booked' && visitEnded(b, now)).sort((a, b) => (a.day + a.start < b.day + b.start ? 1 : -1));

export const upcomingVisits = (list: Booking[], now: Date) =>
  list.filter((b) => b.status === 'booked' && !visitEnded(b, now));

export const pointsOf = (list: Booking[]) => list.reduce((n, b) => n + pointsFor(b.price), 0);

export interface Treat { year: number; code: string }
export interface Rewards { birthMonth: number | null; treat: Treat | null }

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function makeTreatCode(rand: () => number = Math.random): string {
  let s = '';
  for (let i = 0; i < 4; i++) s += CODE_CHARS[Math.floor(rand() * CODE_CHARS.length)];
  return `BD-${s}`;
}

/** Anything damaged or out of range is dropped, so a bad storage value never breaks the page. */
export function parseRewards(raw: unknown): Rewards {
  const none: Rewards = { birthMonth: null, treat: null };
  if (!raw || typeof raw !== 'object') return none;
  const r = raw as { birthMonth?: unknown; treat?: unknown };
  const m = r.birthMonth;
  const birthMonth = typeof m === 'number' && Number.isInteger(m) && m >= 1 && m <= 12 ? m : null;
  let treat: Treat | null = null;
  const t = r.treat as { year?: unknown; code?: unknown } | null | undefined;
  if (t && typeof t === 'object' && Number.isInteger(t.year) && typeof t.code === 'string' && /^BD-[A-Z2-9]{4}$/.test(t.code)) {
    treat = { year: t.year as number, code: t.code };
  }
  return { birthMonth, treat };
}

export type BirthdayState =
  | { kind: 'unset' }
  | { kind: 'later'; month: number }
  | { kind: 'ready' }
  | { kind: 'claimed'; code: string };

/** The treat is for the birthday month, once a year. Today is read from `now`, so it is checked on every use. */
export function birthdayState(r: Rewards, now: Date): BirthdayState {
  if (r.birthMonth === null) return { kind: 'unset' };
  if (now.getMonth() + 1 !== r.birthMonth) return { kind: 'later', month: r.birthMonth };
  if (r.treat && r.treat.year === now.getFullYear()) return { kind: 'claimed', code: r.treat.code };
  return { kind: 'ready' };
}

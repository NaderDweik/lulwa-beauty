// Bridal package comparison and countdown plan. Pure: no DOM. Calendar days use local time;
// never toISOString() for a day, because it shifts the date for people east of UTC.
import type { PackageId } from '../../site/content';

/** Extra person beyond what a package includes (same fee the booking form estimates with). */
export const extraPersonJod = 70;
/** How many people a package covers before the extra fee starts. */
export const includedPeople: Record<PackageId, number> = { pearl: 1, signature: 1, party: 5 };

export type Cover = 'yes' | 'bride' | 'party' | 'no';
export type RowKey = 'hair' | 'makeup' | 'brows' | 'nails' | 'facial' | 'henna' | 'lash' | 'room' | 'guests' | 'coffee';

/** What each package covers, taken from the package list the site already shows. */
export const coverRows: { key: RowKey; pearl: Cover; signature: Cover; party: Cover }[] = [
  { key: 'hair', pearl: 'yes', signature: 'yes', party: 'bride' },
  { key: 'makeup', pearl: 'yes', signature: 'yes', party: 'bride' },
  { key: 'brows', pearl: 'yes', signature: 'yes', party: 'bride' },
  { key: 'nails', pearl: 'yes', signature: 'yes', party: 'party' },
  { key: 'facial', pearl: 'no', signature: 'yes', party: 'bride' },
  { key: 'henna', pearl: 'no', signature: 'yes', party: 'bride' },
  { key: 'lash', pearl: 'no', signature: 'yes', party: 'bride' },
  { key: 'room', pearl: 'no', signature: 'yes', party: 'party' },
  { key: 'guests', pearl: 'no', signature: 'no', party: 'party' },
  { key: 'coffee', pearl: 'no', signature: 'no', party: 'party' },
];

/** Estimate the total for a headcount, the same way the booking form does. */
export function estimate(base: number, pkg: PackageId, people: number): number {
  return base + Math.max(0, people - includedPeople[pkg]) * extraPersonJod;
}

/** A calendar date from YYYY-MM-DD in local time, or null when it is not a real date. */
export function parseDay(v: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(y, mo - 1, d);
  return date.getFullYear() === y && date.getMonth() === mo - 1 && date.getDate() === d ? date : null;
}

/** YYYY-MM-DD in local time. */
export function isoDay(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function addDays(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}

/** Months forward or back, keeping the day but stopping at the end of a shorter month. */
export function shiftMonths(d: Date, n: number): Date {
  const first = new Date(d.getFullYear(), d.getMonth() + n, 1);
  const last = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  return new Date(first.getFullYear(), first.getMonth(), Math.min(d.getDate(), last));
}

/** Whole calendar days from a to b. Uses UTC on the local calendar parts, so DST never adds an hour. */
export function daysBetween(a: Date, b: Date): number {
  const ms = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  return Math.round(ms / 86_400_000);
}

export type StepKey = 'trial' | 'pick' | 'trial2' | 'facial' | 'hands' | 'rest' | 'day';
export interface Step { key: StepKey; date: Date; }

/** The lead-up, from six months out to the day itself. Ascending by date. */
export function planFor(wedding: Date): Step[] {
  return [
    { key: 'trial', date: shiftMonths(wedding, -6) },
    { key: 'pick', date: shiftMonths(wedding, -2) },
    { key: 'trial2', date: addDays(wedding, -28) },
    { key: 'facial', date: addDays(wedding, -7) },
    { key: 'hands', date: addDays(wedding, -3) },
    { key: 'rest', date: addDays(wedding, -1) },
    { key: 'day', date: wedding },
  ];
}

export function stateOf(step: Step, today: Date): 'past' | 'today' | 'upcoming' {
  const n = daysBetween(today, step.date);
  return n < 0 ? 'past' : n === 0 ? 'today' : 'upcoming';
}

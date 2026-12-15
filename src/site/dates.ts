// Calendar dates as YYYY-MM-DD and day numbers (days since 1970-01-01, UTC arithmetic: no timezone drift).
export const DAY_MS = 86400000;
const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Day number of a YYYY-MM-DD string, or null when it is not a real calendar date. */
export function dayNumber(s: string): number | null {
  const m = ISO.exec(s);
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const t = Date.UTC(y, mo - 1, d);
  const dt = new Date(t);
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return Math.round(t / DAY_MS);
}

/** JS weekday (0 = Sunday) of a day number. */
export const weekdayOf = (day: number) => new Date(day * DAY_MS).getUTCDay();

/** The local calendar day of a Date as YYYY-MM-DD, for the date inputs. Never toISOString(). */
export function localISO(now: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
}

/** YYYY-MM-DD of a day number (for filling date inputs). Built from UTC parts, so it never shifts a day. */
export function isoOfDay(day: number): string {
  const dt = new Date(day * DAY_MS);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${dt.getUTCFullYear()}-${p(dt.getUTCMonth() + 1)}-${p(dt.getUTCDate())}`;
}

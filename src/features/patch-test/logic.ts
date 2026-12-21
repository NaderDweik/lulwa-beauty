// Patch-test check: which services need a patch test first, and whether the last one is recent enough. Pure: no DOM.
import { serviceIds, services, type ServiceId } from '../../site/content';
import { DAY_MS, dayNumber } from '../../site/dates';

/** Colour and lash services need a patch test first. */
export const needsPatch = (id: ServiceId): boolean => services[id].cat === 'colour' || id === 'lashlift';
export const patchIds: ServiceId[] = serviceIds.filter(needsPatch);

/** Dates are days only, so ask for 3 days: that always leaves 48 hours, whatever the hour. */
export const MIN_DAYS_BEFORE = 3;
export const MAX_AGE_MONTHS = 12;

/** The day number a number of calendar months earlier, clamped to the end of a shorter month. */
export function shiftMonths(day: number, months: number): number {
  const dt = new Date(day * DAY_MS);
  const y = dt.getUTCFullYear();
  const m = dt.getUTCMonth() + months;
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return Math.round(Date.UTC(y, m, Math.min(dt.getUTCDate(), last)) / DAY_MS);
}

export type PatchStatus =
  | 'pick' | 'none' | 'badAppt' | 'past' | 'badTest' | 'never' | 'afterAppt' | 'tooClose' | 'old' | 'ok';

/** Result for the chosen services, the appointment date and the last patch test (empty = never). Today is passed in. */
export function checkPatch(chosen: ServiceId[], appt: string, lastTest: string, today: string): PatchStatus {
  if (chosen.length === 0) return 'pick';
  if (!chosen.some(needsPatch)) return 'none';
  const a = dayNumber(appt);
  const now = dayNumber(today);
  if (a === null) return 'badAppt';
  if (now !== null && a < now) return 'past';
  const test = lastTest.trim();
  if (test === '') return 'never';
  const t = dayNumber(test);
  if (t === null) return 'badTest';
  if (t >= a) return 'afterAppt';
  if (a - t < MIN_DAYS_BEFORE) return 'tooClose';
  if (t < shiftMonths(a, -MAX_AGE_MONTHS)) return 'old';
  return 'ok';
}

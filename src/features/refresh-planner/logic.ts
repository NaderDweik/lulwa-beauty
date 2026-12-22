// Refresh planner: when roots, gel nails and brows are due again, from the last visit. Pure: no DOM, no storage.
import { content, type ServiceId } from '../../site/content';
import { dayNumber } from '../../site/dates';

export type RefreshId = 'roots' | 'gel' | 'brows';
export interface Refresh { id: RefreshId; service: ServiceId; days: number; }

/** Typical gaps between visits. General guidance: the stylist can always suggest another gap. */
export const REFRESHES: Refresh[] = [
  { id: 'roots', service: 'roots', days: 42 },
  { id: 'gel', service: 'gelmani', days: 21 },
  { id: 'brows', service: 'browshape', days: 28 },
];

/** A week before the due day, the plan says "due soon". */
export const SOON_DAYS = 7;

export type DueState = 'none' | 'later' | 'soon' | 'due';

/** Due day from the last visit, and how close it is to today. A missing visit has no due day. */
export function dueState(lastDay: number | null, days: number, today: number): { state: DueState; due: number | null } {
  if (lastDay === null) return { state: 'none', due: null };
  const due = lastDay + days;
  if (today >= due) return { state: 'due', due };
  if (today >= due - SOON_DAYS) return { state: 'soon', due };
  return { state: 'later', due };
}

/** Reads the typed last-visit date. A visit cannot be in the future: that would be a booking. */
export function readVisit(v: string, today: number): { day: number | null; error: 'bad' | 'future' | null } {
  if (v.trim() === '') return { day: null, error: null };
  const day = dayNumber(v.trim());
  if (day === null) return { day: null, error: 'bad' };
  if (day > today) return { day: null, error: 'future' };
  return { day, error: null };
}

/** The booking record fields the planner reads. */
export interface Visit { day: string; status: string; services: string[]; }

/**
 * Latest past, not cancelled booking that includes the service. Bookings keep the service name as it was
 * shown when booked, so both the English and the Arabic name count, with or without a length in brackets.
 */
export function lastVisitFor(visits: Visit[], service: ServiceId, today: number): number | null {
  const names = [content.en.svc[service].name, content.ar.svc[service].name];
  let best: number | null = null;
  for (const v of visits) {
    if (v.status !== 'booked') continue;
    const d = dayNumber(v.day);
    if (d === null || d > today) continue;
    const hit = v.services.some((label) => names.some((n) => label === n || label.startsWith(`${n} (`)));
    if (hit && (best === null || d > best)) best = d;
  }
  return best;
}

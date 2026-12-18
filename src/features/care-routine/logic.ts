// Aftercare routine: which steps follow which service, the 15-day schedule from a start day,
// saved progress, and a calendar file for reminders. Pure: no DOM, no storage.
// Calendar days use local time; toISOString() is only used for the DTSTAMP timestamp.
import type { ServiceId } from '../../site/content';

export const CARE_SERVICES: ServiceId[] = [
  'blowdry', 'cut', 'treatment', 'roots', 'fullcolour', 'balayage', 'gloss',
  'facial', 'express', 'lashlift', 'browlam', 'mani', 'gelmani', 'pedi',
];

export const CARE_DAYS = 15;

/** Steps per service. `id` is the text key in strings.ts; `day` is days after the visit (0 to 14). */
export const careSteps: Partial<Record<ServiceId, { id: string; day: number }[]>> = {
  blowdry: [{ id: 'blowdry.0', day: 0 }, { id: 'blowdry.1', day: 1 }, { id: 'blowdry.2', day: 3 }],
  cut: [{ id: 'cut.0', day: 0 }, { id: 'cut.1', day: 3 }, { id: 'cut.2', day: 14 }],
  treatment: [{ id: 'treatment.0', day: 0 }, { id: 'treatment.1', day: 3 }, { id: 'treatment.2', day: 7 }],
  roots: [{ id: 'roots.0', day: 0 }, { id: 'roots.1', day: 2 }, { id: 'roots.2', day: 14 }],
  fullcolour: [{ id: 'fullcolour.0', day: 0 }, { id: 'fullcolour.1', day: 2 }, { id: 'fullcolour.2', day: 7 }],
  balayage: [{ id: 'balayage.0', day: 0 }, { id: 'balayage.1', day: 2 }, { id: 'balayage.2', day: 7 }],
  gloss: [{ id: 'gloss.0', day: 0 }, { id: 'gloss.1', day: 3 }, { id: 'gloss.2', day: 14 }],
  facial: [{ id: 'facial.0', day: 0 }, { id: 'facial.1', day: 1 }, { id: 'facial.2', day: 2 }],
  express: [{ id: 'express.0', day: 0 }, { id: 'express.1', day: 3 }],
  lashlift: [{ id: 'lashlift.0', day: 0 }, { id: 'lashlift.1', day: 1 }, { id: 'lashlift.2', day: 2 }],
  browlam: [{ id: 'browlam.0', day: 0 }, { id: 'browlam.1', day: 2 }, { id: 'browlam.2', day: 14 }],
  mani: [{ id: 'mani.0', day: 0 }, { id: 'mani.1', day: 1 }, { id: 'mani.2', day: 7 }],
  gelmani: [{ id: 'gelmani.0', day: 0 }, { id: 'gelmani.1', day: 1 }, { id: 'gelmani.2', day: 14 }],
  pedi: [{ id: 'pedi.0', day: 0 }, { id: 'pedi.1', day: 2 }, { id: 'pedi.2', day: 7 }],
};

export interface Task { service: ServiceId; id: string; key: string; }
export interface Day { index: number; date: Date; tasks: Task[]; }

export function addDays(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}

/** Every task for the chosen services, grouped by day, from the start day. Service order is kept inside a day. */
export function scheduleFor(services: ServiceId[], start: Date): Day[] {
  const chosen = CARE_SERVICES.filter((s) => services.includes(s));
  const days: Day[] = Array.from({ length: CARE_DAYS }, (_, index) => ({ index, date: addDays(start, index), tasks: [] }));
  for (const service of chosen) {
    for (const step of careSteps[service] ?? []) {
      days[step.day].tasks.push({ service, id: step.id, key: taskKey(step.id, step.day) });
    }
  }
  return days;
}

/** Stable key for a task, used to save which ones are done. */
export const taskKey = (id: string, day: number) => `${id}@${day}`;

const bytes = (s: string) => new TextEncoder().encode(s).length;


/** Every task key that really exists, so saved progress cannot point at a step that is not there. */
export const VALID_KEYS = new Set(
  CARE_SERVICES.flatMap((s) => (careSteps[s] ?? []).map((step) => taskKey(step.id, step.day))),
);

/** Saved progress: a start day and the ticked tasks. Anything malformed is dropped. */
export interface CareState { start: string | null; services: ServiceId[]; done: string[]; }
export function parseState(raw: unknown): CareState {
  const empty: CareState = { start: null, services: [], done: [] };
  if (!raw || typeof raw !== 'object') return empty;
  const r = raw as Record<string, unknown>;
  const start = typeof r.start === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.start) ? r.start : null;
  const services = Array.isArray(r.services)
    ? (r.services.filter((x): x is ServiceId => typeof x === 'string' && (CARE_SERVICES as string[]).includes(x)))
    : [];
  const done = Array.isArray(r.done) ? r.done.filter((x): x is string => typeof x === 'string' && VALID_KEYS.has(x)) : [];
  return { start, services: [...new Set(services)], done: [...new Set(done)] };
}

/** Escape text for an iCalendar value (RFC 5545). */
export function icsText(v: string): string {
  return v.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}

/** Fold lines longer than 75 octets, continuing with a space (RFC 5545). */
export function icsFold(line: string): string {
  const out: string[] = [];
  let rest = line;
  let first = true;
  while (bytes(rest) > 75) {
    const limit = first ? 75 : 74;
    let cut = 0;
    let used = 0;
    for (const ch of rest) {
      const b = bytes(ch);
      if (used + b > limit) break;
      used += b;
      cut += ch.length;
    }
    out.push(first ? rest.slice(0, cut) : ` ${rest.slice(0, cut)}`);
    rest = rest.slice(cut);
    first = false;
  }
  out.push(first ? rest : ` ${rest}`);
  return out.join('\r\n');
}

const ymd = (d: Date) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;

/** One all-day event per task. Calendar apps send their own reminder for all-day events. */
export function icsFor(events: { date: Date; summary: string; uid: string }[], stamp: Date): string {
  const dtstamp = stamp.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Lulwa Beauty Lounge//Aftercare//EN', 'CALSCALE:GREGORIAN'];
  for (const e of events) {
    lines.push(
      'BEGIN:VEVENT',
      `UID:${e.uid}-${ymd(e.date)}@lulwa-beauty`,
      `DTSTAMP:${dtstamp}`,
      `DTSTART;VALUE=DATE:${ymd(e.date)}`,
      `DTEND;VALUE=DATE:${ymd(addDays(e.date, 1))}`,
      `SUMMARY:${icsText(e.summary)}`,
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  return lines.map(icsFold).join('\r\n') + '\r\n';
}

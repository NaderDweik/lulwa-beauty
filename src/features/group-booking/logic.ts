// Group visit planner: friends, their services, parallel stylists and the finish time. Pure: no DOM, no storage.
import {
  isFree, openHours, sequence, spec, SLOT_STEP, stylistIds, stylists,
  type Length, type ServiceId, type StylistId,
} from '../../site/content';
import { weekdayOf } from '../../site/dates';

export const MAX_GROUP = 6;
export const NAME_MAX = 30;

export interface Member { name: string; services: ServiceId[]; }
export interface Slot { id: ServiceId; who: StylistId; start: number; end: number; }
export interface MemberPlan { name: string; slots: Slot[] | null; price: number; end: number; }

/** A name is plain text, trimmed, and at most NAME_MAX characters. */
export function cleanName(v: unknown): string {
  if (typeof v !== 'string') return '';
  return [...v.replace(/[\u0000-\u001F\u007F]/g, '').trim()].slice(0, NAME_MAX).join('');
}

/** Start times the salon can open on a JS weekday (minutes from midnight), in SLOT_STEP steps. */
export function startOptions(weekday: number): number[] {
  const h = openHours[weekday];
  if (!h) return [];
  const out: number[] = [];
  for (let t = h[0]; t < h[1]; t += SLOT_STEP) out.push(t);
  return out;
}

const overlaps = (list: [number, number][], a: number, b: number) => list.some(([s, e]) => a < e && s < b);

/**
 * Plan every member's services from one start time. A member's services run one after another;
 * members run in parallel, so the same stylist is never given to two of them at once.
 * A member whose services cannot all fit (busy stylist, or past closing) gets slots: null.
 */
export function planGroup(
  members: Member[], length: Length, dayNum: number, weekday: number, start: number
): MemberPlan[] {
  const hours = openHours[weekday];
  const reserved = new Map<StylistId, [number, number][]>(stylistIds.map((s) => [s, []]));
  return members.map((m) => {
    const ids = sequence.filter((id) => m.services.includes(id));
    const price = ids.reduce((n, id) => n + spec(id, length).price, 0);
    const slots: Slot[] = [];
    let t = start;
    let ok = !!hours && ids.length > 0;
    for (const id of ids) {
      if (!ok) break;
      const dur = spec(id, length).dur;
      const end = t + dur;
      const who = stylistIds.find(
        (s) => stylists[s].offers.includes(id) && isFree(s, dayNum, weekday, t, end) && !overlaps(reserved.get(s)!, t, end)
      );
      if (!who || !hours || end > hours[1]) ok = false;
      else {
        slots.push({ id, who, start: t, end });
        t = end;
      }
    }
    if (!ok) return { name: m.name, slots: null, price, end: start };
    for (const s of slots) reserved.get(s.who)!.push([s.start, s.end]);
    return { name: m.name, slots, price, end: t };
  });
}

/** The time the last member finishes, or null when someone cannot fit. */
export function finishTime(plans: MemberPlan[]): number | null {
  if (plans.length === 0 || plans.some((p) => p.slots === null)) return null;
  return Math.max(...plans.map((p) => p.end));
}

export type GroupStatus = 'date' | 'past' | 'closed' | 'start' | 'timePast' | 'none' | 'nofit' | 'ok';

export interface GroupInput {
  members: Member[];
  day: number | null;
  today: number;
  start: number | null;
  /** minutes from midnight right now, used only when the visit is today */
  nowMin: number;
  length: Length;
}

/** The whole answer for the form: status, who is planned, the finish time and the group total. */
export function checkGroup(input: GroupInput): { status: GroupStatus; plans: MemberPlan[]; end: number | null; total: number; late: string[] } {
  const none = { plans: [], end: null, total: 0, late: [] as string[] };
  const { day, today, start, nowMin, length } = input;
  const members = input.members.filter((m) => m.services.length > 0);
  if (day === null) return { status: 'date', ...none };
  if (day < today) return { status: 'past', ...none };
  const weekday = weekdayOf(day);
  if (startOptions(weekday).length === 0) return { status: 'closed', ...none };
  if (start === null) return { status: 'start', ...none };
  if (day === today && start <= nowMin) return { status: 'timePast', ...none };
  if (members.length === 0) return { status: 'none', ...none };
  const plans = planGroup(members, length, day, weekday, start);
  const end = finishTime(plans);
  const total = plans.reduce((n, p) => n + p.price, 0);
  if (end === null) {
    return { status: 'nofit', plans, end, total, late: plans.filter((p) => p.slots === null).map((p) => p.name) };
  }
  return { status: 'ok', plans, end, total, late: [] };
}

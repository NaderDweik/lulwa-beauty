// Year in beauty: the recap of one calendar year from the visits and looks saved on this device.
// Pure: no DOM, no storage. Years are local calendar years.
import type { Booking } from '../../site/bookings';
import type { ServiceId } from '../../site/content';
import type { BoardItem } from '../look-board/logic';
import { keptVisits } from '../pearl-rewards/logic';
import { servicesOf } from '../product-shelf/logic';

export interface Recap {
  year: number;
  visits: number;
  spend: number; // JOD
  looks: number;
  topService: ServiceId | null;
  topCount: number;
  sample: boolean;
}

/** Shown only when the year has no finished visit. The page and the card both label it as a sample. */
export const SAMPLE = { visits: 6, spend: 430, looks: 4, topService: 'balayage' as ServiceId, topCount: 3 };

export function recapFor(list: Booking[], board: BoardItem[], year: number, now: Date): Recap {
  const visits = keptVisits(list, now).filter((b) => b.day.startsWith(`${year}-`));
  if (visits.length === 0) return { ...SAMPLE, year, sample: true };

  const count = new Map<ServiceId, number>();
  for (const b of visits) for (const id of servicesOf(b.services)) count.set(id, (count.get(id) ?? 0) + 1);
  let topService: ServiceId | null = null;
  let topCount = 0;
  for (const [id, n] of count) if (n > topCount) { topService = id; topCount = n; }

  return {
    year,
    visits: visits.length,
    spend: visits.reduce((sum, b) => sum + b.price, 0),
    looks: board.length,
    topService,
    topCount,
    sample: false,
  };
}

/** The current year and the one before, read when used. */
export const yearChoices = (now: Date) => [now.getFullYear(), now.getFullYear() - 1];

// Turns hair and skin quiz answers into a service basket. Pure: no DOM, no storage.
import { services, stylists, stylistIds, spec, type Length, type ServiceId, type StylistId } from '../../site/content';

export type { Length, ServiceId, StylistId };

export type HairGoal = 'none' | 'blowdry' | 'cut' | 'treatment' | 'updo';
export type ColourGoal = 'none' | 'roots' | 'gloss' | 'fullcolour' | 'balayage';
export type NailGoal = 'none' | 'mani' | 'gelmani' | 'pedi';
export type FaceGoal = 'browshape' | 'browlam' | 'lashlift' | 'express' | 'facial';

export interface QuizAnswers {
  length: Length;
  hair: HairGoal;
  colour: ColourGoal;
  nails: NailGoal;
  face: FaceGoal[];
}

export interface BasketLine {
  id: ServiceId;
  /** hair length, only for services that have length variants */
  v: Length | null;
}

const HAIR: Record<HairGoal, ServiceId[]> = {
  none: [],
  blowdry: ['blowdry'],
  cut: ['cut', 'blowdry'],
  treatment: ['treatment'],
  updo: ['updo'],
};
const COLOUR: Record<ColourGoal, ServiceId[]> = {
  none: [],
  roots: ['roots'],
  gloss: ['gloss'],
  fullcolour: ['fullcolour'],
  balayage: ['balayage'],
};
const NAILS: Record<NailGoal, ServiceId[]> = {
  none: [],
  mani: ['mani'],
  gelmani: ['gelmani'],
  pedi: ['pedi'],
};

/** Each service once, in the order the quiz asks, with the hair length where the service needs one. */
export function basketFor(a: QuizAnswers): BasketLine[] {
  const wanted = [...HAIR[a.hair], ...COLOUR[a.colour], ...NAILS[a.nails], ...a.face];
  const ids = wanted.filter((id, i) => wanted.indexOf(id) === i);
  return ids.map((id) => ({ id, v: services[id].variants ? a.length : null }));
}

export function totalOf(lines: BasketLine[]) {
  return lines.reduce(
    (acc, l) => {
      const s = spec(l.id, l.v);
      return { dur: acc.dur + s.dur, price: acc.price + s.price };
    },
    { dur: 0, price: 0 },
  );
}

/** Stylists who offer every service in the basket. Empty when the basket needs two people. */
export function stylistsFor(lines: BasketLine[]): StylistId[] {
  return stylistIds.filter((s) => lines.every((l) => stylists[s].offers.includes(l.id)));
}

/** One `add` per line, so the booking page can read them back with parseAdd. */
export function basketHref(lines: BasketLine[], stylist?: StylistId): string {
  const parts = lines.map((l) => `add=${l.id}${l.v ? `:${l.v}` : ''}`);
  if (stylist) parts.push(`stylist=${stylist}`);
  return `#/book?${parts.join('&')}`;
}

/** Reads one `add` value: `cut` or `cut:short`. Returns null for anything unknown. */
export function parseAdd(raw: string): { id: ServiceId; v?: Length } | null {
  const [id, len] = raw.split(':');
  if (!id || !(id in services)) return null;
  const sid = id as ServiceId;
  if (len === undefined) return { id: sid };
  if (len !== 'short' && len !== 'medium' && len !== 'long') return null;
  return { id: sid, v: len };
}

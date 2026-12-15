// Shade studio: colour swatches, readable labels on them, and the basket a chosen look becomes.
// Pure: no DOM, no storage.
import type { Length, ServiceId } from '../../site/content';

export interface Shade {
  id: string;
  /** main colour */
  hex: string;
  /** lighter ends for hair (balayage); unused for nails */
  hi: string;
}

export const hairShades: Shade[] = [
  { id: 'espresso', hex: '#3b2118', hi: '#7a4a33' },
  { id: 'caramel', hex: '#7b4a2a', hi: '#d59a5b' },
  { id: 'honey', hex: '#b98a4e', hi: '#f0d39a' },
  { id: 'copper', hex: '#9a4a2e', hi: '#e08a5a' },
  { id: 'plum', hex: '#4a1f3d', hi: '#9a6b84' },
  { id: 'silver', hex: '#8a8590', hi: '#e2dee6' },
];

export const nailShades: Shade[] = [
  { id: 'nude', hex: '#e9c6b8', hi: '#e9c6b8' },
  { id: 'blush', hex: '#efa9b0', hi: '#efa9b0' },
  { id: 'ruby', hex: '#8c1d3a', hi: '#8c1d3a' },
  { id: 'plum', hex: '#4a1f3d', hi: '#4a1f3d' },
  { id: 'champagne', hex: '#d6b47e', hi: '#d6b47e' },
  { id: 'mauve', hex: '#9a6b84', hi: '#9a6b84' },
];

export type Finish = 'full' | 'balayage';

export const findShade = (list: Shade[], id: string): Shade => list.find((s) => s.id === id) ?? list[0];

export interface LookLine {
  id: ServiceId;
  v: Length | null;
}

/** The hair service that matches the finish. Full colour or balayage, priced by length. */
export function hairLine(finish: Finish, length: Length): LookLine {
  return { id: finish === 'balayage' ? 'balayage' : 'fullcolour', v: length };
}

/** Gel manicure, which is where the nail shade is applied. */
export const nailLine = (): LookLine => ({ id: 'gelmani', v: null });

export function lookLines(finish: Finish, length: Length, withNails: boolean): LookLine[] {
  return withNails ? [hairLine(finish, length), nailLine()] : [hairLine(finish, length)];
}

// Look board: saved looks with a note for the stylist. Pure: no DOM, no storage.
import type { LookKind, Length, ServiceId } from '../../site/content';

export const LOOK_KINDS: LookKind[] = ['balayage', 'nails', 'bridal', 'bob', 'brows', 'gloss', 'updo', 'glow'];
export const NOTE_MAX = 160;
export const BOARD_KEY_NAME = 'lulwa:board';

export interface BoardItem { kind: LookKind; note: string; }

/** The service a look most closely books, with the hair length where the service needs one. */
export const lookService: Record<LookKind, { id: ServiceId; v: Length | null } | null> = {
  balayage: { id: 'balayage', v: 'medium' },
  nails: { id: 'gelmani', v: null },
  bridal: null,
  bob: { id: 'cut', v: 'medium' },
  brows: { id: 'browlam', v: null },
  gloss: { id: 'gloss', v: null },
  updo: { id: 'updo', v: null },
  glow: { id: 'facial', v: null },
};

/** A note is plain text, trimmed, and at most NOTE_MAX characters (whole characters, never half a pair). */
export function cleanNote(v: unknown): string {
  if (typeof v !== 'string') return '';
  return [...v.replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, '').trim()].slice(0, NOTE_MAX).join('');
}

/** Saved board: known looks only, once each. Anything else is dropped. */
export function parseBoard(raw: unknown): BoardItem[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<LookKind>();
  const out: BoardItem[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const r = item as Record<string, unknown>;
    const kind = r.kind as LookKind;
    if (!LOOK_KINDS.includes(kind) || seen.has(kind)) continue;
    seen.add(kind);
    out.push({ kind, note: cleanNote(r.note) });
  }
  return out;
}

/** Save the look if it is not on the board, remove it if it is. */
export function toggleLook(board: BoardItem[], kind: LookKind): BoardItem[] {
  if (board.some((i) => i.kind === kind)) return board.filter((i) => i.kind !== kind);
  return [...board, { kind, note: '' }];
}

export function setNote(board: BoardItem[], kind: LookKind, note: string): BoardItem[] {
  return board.map((i) => (i.kind === kind ? { ...i, note: cleanNote(note) } : i));
}

/** Booking link for a look, or null when the look has no single service (bridal goes through the packages). */
export function bookHref(kind: LookKind): string | null {
  const s = lookService[kind];
  if (!s) return null;
  return `#/book?add=${s.id}${s.v ? `:${s.v}` : ''}`;
}

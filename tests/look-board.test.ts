import { test } from 'node:test';
import assert from 'node:assert/strict';
import { services, lookbook } from '../src/site/content';
import {
  LOOK_KINDS, NOTE_MAX, cleanNote, parseBoard, toggleLook, setNote, bookHref, lookService, type BoardItem,
} from '../src/features/look-board/logic';
import { parseAdd } from '../src/features/hair-quiz/logic';

test('every look in the lookbook can be saved, and every look kind is in the list', () => {
  const kinds = new Set(lookbook.map((l) => l.kind));
  assert.equal(kinds.size, LOOK_KINDS.length);
  for (const k of LOOK_KINDS) assert.ok(kinds.has(k), k);
});

test('each look books a real service with the right length, or has no single service', () => {
  for (const kind of LOOK_KINDS) {
    const s = lookService[kind];
    if (!s) {
      assert.equal(kind, 'bridal');
      assert.equal(bookHref(kind), null);
      continue;
    }
    assert.ok(services[s.id], kind);
    assert.equal(s.v !== null, !!services[s.id].variants, `${kind} length matches the service`);
    const href = bookHref(kind)!;
    assert.deepEqual(parseAdd(href.slice('#/book?add='.length)), s.v ? { id: s.id, v: s.v } : { id: s.id });
  }
});

test('notes are plain text, trimmed, and capped by characters (Arabic and emoji intact)', () => {
  assert.equal(cleanNote('  hello\u0007 there  '), 'hello there');
  assert.equal(cleanNote(42), '');
  assert.equal(cleanNote(null), '');
  const long = 'ه'.repeat(NOTE_MAX + 20);
  assert.equal([...cleanNote(long)].length, NOTE_MAX);
  const emoji = '🌙'.repeat(NOTE_MAX + 1);
  const clipped = cleanNote(emoji);
  assert.equal([...clipped].length, NOTE_MAX);
  assert.ok(!/[\uD800-\uDBFF]$/.test(clipped), 'no half surrogate pair at the end');
});

test('a saved board keeps known looks once each, in order, and drops the rest', () => {
  const parsed = parseBoard([
    { kind: 'bob', note: 'shorter' },
    { kind: 'bob', note: 'again' },
    { kind: 'nope', note: 'x' },
    null,
    'balayage',
    { kind: 'glow' },
  ]);
  assert.deepEqual(parsed, [{ kind: 'bob', note: 'shorter' }, { kind: 'glow', note: '' }]);
  assert.deepEqual(parseBoard('junk'), []);
  assert.deepEqual(parseBoard(null), []);
});

test('toggling saves and removes a look, and every look can be on the board at once', () => {
  let board: BoardItem[] = [];
  board = toggleLook(board, 'bob');
  assert.deepEqual(board, [{ kind: 'bob', note: '' }]);
  board = toggleLook(board, 'bob');
  assert.deepEqual(board, []);
  const all = LOOK_KINDS.reduce<BoardItem[]>((b, k) => toggleLook(b, k), []);
  assert.equal(all.length, LOOK_KINDS.length);
});

test('a note changes only its own look', () => {
  const board: BoardItem[] = [{ kind: 'bob', note: '' }, { kind: 'glow', note: 'keep' }];
  assert.deepEqual(setNote(board, 'bob', '  shorter, soft fringe  '), [
    { kind: 'bob', note: 'shorter, soft fringe' },
    { kind: 'glow', note: 'keep' },
  ]);
  assert.deepEqual(setNote(board, 'updo', 'ignored'), board);
});

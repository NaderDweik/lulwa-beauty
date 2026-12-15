import { test } from 'node:test';
import assert from 'node:assert/strict';
import { services, lengths, serviceIds } from '../src/site/content';
import { stylistsFor } from '../src/features/hair-quiz/logic';
import { hairShades, nailShades, findShade, lookLines, hairLine, nailLine, type Finish } from '../src/features/shade-studio/logic';

/** Relative luminance of a #rrggbb colour (WCAG 2.x). */
function luminance(h: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const hex = /^#[0-9a-f]{6}$/;

test('every shade has a valid colour and a unique id', () => {
  for (const list of [hairShades, nailShades]) {
    assert.equal(new Set(list.map((s) => s.id)).size, list.length);
    for (const s of list) {
      assert.match(s.hex, hex, s.id);
      assert.match(s.hi, hex, s.id);
    }
  }
});

test('shade names sit on the chip background at WCAG AA contrast (4.5:1)', () => {
  // the chip text is plum on the selected blush and the resting pearl background
  for (const bg of ['#f8e6e1', '#fbf6f1']) {
    assert.ok(contrast('#4a1f3d', bg) >= 4.5, `plum on ${bg}`);
  }
});

test('the contrast helper matches the WCAG reference value', () => {
  assert.equal(Math.round(contrast('#000000', '#ffffff') * 100) / 100, 21);
});

test('each finish becomes a real hair service priced by the chosen length', () => {
  const finishes: Finish[] = ['full', 'balayage'];
  for (const f of finishes) for (const len of lengths) {
    const line = hairLine(f, len);
    assert.equal(line.id, f === 'balayage' ? 'balayage' : 'fullcolour');
    assert.ok(services[line.id].variants, `${line.id} has length variants`);
    assert.equal(line.v, len);
  }
});

test('looks with nails add a gel manicure, with no length, and never duplicate a service', () => {
  const plain = lookLines('full', 'medium', false);
  const withNails = lookLines('balayage', 'long', true);
  assert.equal(plain.length, 1);
  assert.deepEqual(withNails.map((l) => l.id), ['balayage', 'gelmani']);
  assert.equal(nailLine().v, null);
  assert.equal(services.gelmani.variants, undefined);
  for (const l of withNails) assert.ok(serviceIds.includes(l.id));
});

test('the hair and nail services both have someone who can do them', () => {
  for (const f of ['full', 'balayage'] as Finish[]) {
    assert.ok(stylistsFor([hairLine(f, 'medium')]).length > 0, f);
  }
  assert.ok(stylistsFor([nailLine()]).length > 0);
});

test('an unknown shade id falls back to the first shade', () => {
  assert.equal(findShade(hairShades, 'nope').id, hairShades[0].id);
  assert.equal(findShade(nailShades, 'ruby').id, 'ruby');
});

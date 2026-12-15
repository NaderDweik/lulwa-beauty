import { test } from 'node:test';
import assert from 'node:assert/strict';
import { services, serviceIds, spec, stylists, type Length } from '../src/site/content';
import {
  basketFor, totalOf, stylistsFor, basketHref, parseAdd,
  type FaceGoal, type HairGoal, type ColourGoal, type NailGoal, type QuizAnswers,
} from '../src/features/hair-quiz/logic';

const lengths: Length[] = ['short', 'medium', 'long'];
const hairs: HairGoal[] = ['none', 'blowdry', 'cut', 'treatment', 'updo'];
const colours: ColourGoal[] = ['none', 'roots', 'gloss', 'fullcolour', 'balayage'];
const nails: NailGoal[] = ['none', 'mani', 'gelmani', 'pedi'];
const faces: FaceGoal[] = ['browshape', 'browlam', 'lashlift', 'express', 'facial'];
// every subset of the five face goals
const faceSets: FaceGoal[][] = faces.reduce<FaceGoal[][]>((all, f) => all.concat(all.map((s) => [...s, f])), [[]]);

function everyAnswer(fn: (a: QuizAnswers) => void) {
  for (const length of lengths) for (const hair of hairs) for (const colour of colours)
    for (const nail of nails) for (const face of faceSets) fn({ length, hair, colour, nails: nail, face });
}

test('every answer maps to known services, each once, with a length only where the service has one', () => {
  everyAnswer((a) => {
    const lines = basketFor(a);
    const ids = lines.map((l) => l.id);
    assert.equal(new Set(ids).size, ids.length, 'duplicate service');
    for (const l of lines) {
      assert.ok(serviceIds.includes(l.id), l.id);
      assert.equal(l.v, services[l.id].variants ? a.length : null, `${l.id} length`);
    }
  });
});

test('no answers make an empty basket, and a cut includes the blow-dry', () => {
  assert.deepEqual(basketFor({ length: 'medium', hair: 'none', colour: 'none', nails: 'none', face: [] }), []);
  const ids = basketFor({ length: 'long', hair: 'cut', colour: 'none', nails: 'none', face: [] }).map((l) => l.id);
  assert.deepEqual(ids, ['cut', 'blowdry']);
});

test('totals add up the length-specific time and price', () => {
  // medium cut 60 min / 25 JOD + medium blow-dry 40 min / 15 JOD
  const lines = basketFor({ length: 'medium', hair: 'cut', colour: 'none', nails: 'none', face: [] });
  assert.deepEqual(totalOf(lines), { dur: 100, price: 40 });
  // a long balayage is priced from the long variant, not the base
  const long = basketFor({ length: 'long', hair: 'none', colour: 'balayage', nails: 'none', face: [] });
  assert.deepEqual(totalOf(long), spec('balayage', 'long'));
});

test('stylists returned can actually perform every line; none when the basket needs two people', () => {
  everyAnswer((a) => {
    const lines = basketFor(a);
    for (const s of stylistsFor(lines)) {
      for (const l of lines) assert.ok(stylists[s].offers.includes(l.id), `${s} does not offer ${l.id}`);
    }
  });
  const colourAndNails = basketFor({ length: 'short', hair: 'none', colour: 'balayage', nails: 'mani', face: [] });
  assert.deepEqual(stylistsFor(colourAndNails), []);
  assert.ok(stylistsFor(basketFor({ length: 'short', hair: 'blowdry', colour: 'balayage', nails: 'none', face: [] })).includes('rania'));
});

test('basket links round-trip through the booking page parser', () => {
  everyAnswer((a) => {
    const lines = basketFor(a);
    if (!lines.length) return;
    const href = basketHref(lines, 'rania');
    assert.ok(href.startsWith('#/book?'));
    const parsed = href
      .slice('#/book?'.length)
      .split('&')
      .filter((p) => p.startsWith('add='))
      .map((p) => parseAdd(p.slice(4)));
    assert.deepEqual(parsed, lines.map((l) => ({ id: l.id, ...(l.v ? { v: l.v } : {}) })));
  });
});

test('parseAdd rejects unknown services and lengths', () => {
  assert.equal(parseAdd('nope'), null);
  assert.equal(parseAdd('cut:huge'), null);
  assert.equal(parseAdd(''), null);
  assert.deepEqual(parseAdd('cut:short'), { id: 'cut', v: 'short' });
  assert.deepEqual(parseAdd('mani'), { id: 'mani' });
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lookbook, services, stylists, type ServiceId, type StylistId } from '../src/site/content';
import { meta } from '../src/site/meta';
import { buildIndex, fold, search } from '../src/features/quick-search/logic';

const en = buildIndex('en');
const ar = buildIndex('ar');

test('Arabic folds the same for harakat, alef and hamza forms, taa marbuta and alef maqsura', () => {
  assert.equal(fold('هَالَةُ'), fold('هالة'), 'harakat are ignored');
  assert.equal(fold('أظافر'), fold('اظافر'), 'alef with hamza above');
  assert.equal(fold('إطلالة'), fold('اطلاله'), 'alef with hamza below and taa marbuta');
  assert.equal(fold('آ'), fold('ا'), 'alef with madda');
  assert.equal(fold('مؤخرة'), fold('موخره'), 'hamza on waw');
  assert.equal(fold('ـــ'), '', 'tatweel is removed');
  assert.equal(fold('سماء'), fold('سما'), 'a bare hamza is dropped, the way the search treats hamza spellings');
});

test('Latin search ignores case, accents and extra spaces', () => {
  assert.equal(fold('  Café   Rania '), 'cafe rania');
  assert.equal(search('  RANIA ', en)[0].label, 'Rania');
});

test('empty or blank input shows no results', () => {
  assert.deepEqual(search('', en), []);
  assert.deepEqual(search('   ', ar), []);
  assert.deepEqual(search('zzqqxx', en), []);
});

test('an Arabic query finds the stylist with or without the hamza and taa marbuta', () => {
  const a = search('هالة', ar);
  const b = search('هاله', ar);
  assert.deepEqual(a.map((r) => r.href), b.map((r) => r.href));
  assert.ok(a.some((r) => r.kind === 'stylist' && r.href.includes('stylist=hala')));
});

test('several words must all match the same result', () => {
  const hits = search('rania colour', en);
  assert.ok(hits.some((r) => r.href === '#/book?stylist=rania'), 'Rania offers colour');
  assert.deepEqual(search('rania brows', en).filter((r) => r.kind === 'stylist' && r.href.includes('rania')), [], 'Rania is not a brow artist');
});

test('a label that starts with the word ranks above one that only contains it', () => {
  const hits = search('cut', en);
  assert.ok(hits.length > 0);
  assert.equal(hits[0].key.startsWith('cut'), true);
});

test('results are capped and every result is a real route on the site', () => {
  for (const idx of [en, ar]) {
    const all = search(' ', idx);
    assert.deepEqual(all, [], 'blank does not list everything');
    assert.ok(search('ا', idx, 3).length <= 3, 'the limit holds');
    for (const it of idx) {
      const [path] = it.href.slice(2).split('?');
      assert.ok(it.href.startsWith('#/'), it.href);
      assert.ok(meta.views!.includes(path), `${it.href} points to a view that exists`);
      const params = new URLSearchParams(it.href.split('?')[1] ?? '');
      const add = params.get('add');
      if (add) assert.ok(Object.hasOwn(services, add), `${add} is a service`);
      const who = params.get('stylist');
      if (who) assert.ok(Object.hasOwn(stylists, who as StylistId), `${who} is a stylist`);
      const look = params.get('look');
      if (look) assert.ok(lookbook.some((l) => l.kind === look), `${look} is a look`);
      const cat = params.get('cat');
      if (cat) assert.ok(['hair', 'colour', 'brows', 'skin', 'nails'].includes(cat), `${cat} is a category`);
    }
  }
});

test('the index covers every service, every stylist and every look, in both languages', () => {
  for (const idx of [en, ar]) {
    assert.equal(idx.filter((r) => r.kind === 'service').length, Object.keys(services).length);
    assert.equal(idx.filter((r) => r.kind === 'stylist').length, Object.keys(stylists).length);
    assert.ok(idx.filter((r) => r.kind === 'look').length >= 6);
  }
  assert.ok(en.some((r) => r.href === `#/book?add=${'balayage' as ServiceId}`), 'balayage is searchable');
});

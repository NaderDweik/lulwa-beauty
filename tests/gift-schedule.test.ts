import { test } from 'node:test';
import assert from 'node:assert/strict';
import { services, spec, type ServiceId } from '../src/site/content';
import { dayNumber } from '../src/site/dates';
import {
  MAX_SAVED, addCard, cardErrors, cardText, cardValue, dueState, fieldsOf, giftCode, newId, parseSaved, phoneOk,
  readDelivery, removeCard, sortSaved, updateCard, yearAhead, type CardFields, type ScheduledCard,
} from '../src/features/gift-schedule/logic';

const TODAY = dayNumber('2026-12-15')!;
const card = (over: Partial<CardFields> = {}): CardFields => ({
  mode: 'amount', amount: '50', custom: '', gsvc: 'facial', design: 'pearl', to: 'Rana', from: 'Hala',
  msg: 'Enjoy', phone: '', when: '2026-12-20', ...over,
});

test('a delivery day is today or later, at most one year ahead, and a real calendar day', () => {
  assert.equal(readDelivery('', TODAY).error, 'empty');
  assert.equal(readDelivery('  ', TODAY).error, 'empty');
  assert.equal(readDelivery('15/12/2026', TODAY).error, 'bad');
  assert.equal(readDelivery('2026-02-30', TODAY).error, 'bad', 'no 30 February');
  assert.equal(readDelivery('2026-12-14', TODAY).error, 'past', 'yesterday is refused');
  assert.deepEqual(readDelivery('2026-12-15', TODAY), { day: TODAY, error: null }, 'today is allowed');
  assert.equal(readDelivery('2027-12-15', TODAY).error, null, 'exactly one year ahead is allowed');
  assert.equal(readDelivery('2027-12-16', TODAY).error, 'far', 'one day past a year is refused');
});

test('one year ahead keeps the day, and 29 February falls back to 28 February', () => {
  assert.equal(yearAhead(TODAY), dayNumber('2027-12-15'));
  assert.equal(yearAhead(dayNumber('2028-02-29')!), dayNumber('2029-02-28'));
  assert.equal(yearAhead(dayNumber('2027-02-28')!), dayNumber('2028-02-28'));
});

test('the card value is the treatment price or the amount, and junk is zero', () => {
  assert.equal(cardValue(card({ amount: '75' })), 75);
  assert.equal(cardValue(card({ amount: 'custom', custom: '150' })), 150);
  assert.equal(cardValue(card({ amount: 'custom', custom: '' })), 0);
  assert.equal(cardValue(card({ amount: 'custom', custom: 'lots' })), 0);
  assert.equal(cardValue(card({ amount: '', custom: '' })), 50, 'no amount chosen falls back to 50');
  assert.equal(cardValue(card({ mode: 'service', gsvc: 'facial' })), spec('facial', null).price);
  assert.equal(cardValue(card({ mode: 'service', gsvc: 'nope' })), 0, 'an unknown treatment is worth nothing');
});

test('a card can only be sent with an amount in range, a recipient, and a real number if one is given', () => {
  assert.deepEqual(cardErrors(card()), []);
  assert.deepEqual(cardErrors(card({ amount: 'custom', custom: '5' })), ['amount']);
  assert.deepEqual(cardErrors(card({ amount: 'custom', custom: '501' })), ['amount']);
  assert.deepEqual(cardErrors(card({ to: '   ' })), ['to']);
  assert.deepEqual(cardErrors(card({ phone: '0701234567' })), ['phone']);
  assert.deepEqual(cardErrors(card({ phone: '079 123 4567' })), [], 'spaces are fine');
});

test('phone numbers follow the Jordanian mobile pattern', () => {
  assert.equal(phoneOk('0791234567'), true);
  assert.equal(phoneOk('+962 78 123 4567'), true);
  assert.equal(phoneOk('0701234567'), false);
  assert.equal(phoneOk('079123'), false);
});

test('card text falls back to the treatment name, shows a dash for no value, and codes are stable', () => {
  const amt = cardText(card({ amount: '25', to: '  Rana  ' }), 'en');
  assert.equal(amt.to, 'Rana');
  assert.equal(amt.svc, '', 'amount cards name no treatment');
  assert.equal(cardText(card({ amount: 'custom', custom: '' }), 'en').value, '—');
  const svc = cardText(card({ mode: 'service', gsvc: 'facial' }), 'en');
  assert.ok(svc.svc.length > 0);
  assert.equal(cardText(card(), 'en').code, cardText(card(), 'en').code, 'same card, same code');
  assert.notEqual(giftCode('a|b|50|pearl'), giftCode('a|b|75|pearl'));
  assert.match(giftCode('x'), /^LU-[0-9A-Z]{4}-[0-9A-Z]{4}$/);
});

test('a stored list that is junk, hand-edited or partly broken still loads what is valid', () => {
  assert.deepEqual(parseSaved(null), []);
  assert.deepEqual(parseSaved('{not json'), []);
  assert.deepEqual(parseSaved('{"id":"x"}'), [], 'an object is not a list');
  const good = { id: 'g1', day: '2026-12-20', fields: { to: 'Rana', mode: 'amount', amount: '50' } };
  const raw = JSON.stringify([
    good,
    null,
    'text',
    { ...good, id: 'g2', day: '2026-02-30' },
    { ...good, id: 'g3', fields: { to: '' } },
    { ...good, id: '<script>' },
    { ...good, id: 'g1', day: '2026-12-21' },
    { id: 'g4', day: '2026-12-18', fields: { to: 'Hala', evil: '<b>', msg: 'x'.repeat(400) } },
  ]);
  const out = parseSaved(raw);
  assert.deepEqual(out.map((c) => c.id), ['g4', 'g1'], 'bad items dropped, duplicates dropped, sorted by day');
  assert.equal(out[0].fields.msg.length, 160, 'long text is cut');
  assert.equal('evil' in out[0].fields, false, 'unknown keys are dropped');
});

test('the saved list is capped', () => {
  const many = Array.from({ length: MAX_SAVED + 5 }, (_, i) => ({ id: `g${i}`, day: '2026-12-20', fields: { to: 'A' } }));
  assert.equal(parseSaved(JSON.stringify(many)).length, MAX_SAVED);
});

test('edit keeps the id and moves the day, cancel removes only that card', () => {
  const a: ScheduledCard = { id: 'a', day: '2026-12-20', fields: card() };
  const b: ScheduledCard = { id: 'b', day: '2027-01-02', fields: card({ to: 'Hala' }) };
  let list = sortSaved(addCard([b], a));
  assert.deepEqual(list.map((c) => c.id), ['a', 'b'], 'sorted by day');
  list = updateCard(list, 'b', '2026-12-19', card({ to: 'Hala Two' }));
  assert.deepEqual(list.map((c) => c.id), ['b', 'a'], 'the edited card moves to its new day');
  assert.equal(list[0].fields.to, 'Hala Two');
  assert.equal(updateCard(list, 'zzz', '2026-12-30', card()).length, 2, 'an unknown id changes nothing');
  assert.deepEqual(removeCard(list, 'a').map((c) => c.id), ['b']);
  assert.equal(removeCard(list, 'zzz').length, 2);
});

test('a scheduled card is upcoming, due today, or passed', () => {
  assert.equal(dueState(TODAY + 1, TODAY), 'upcoming');
  assert.equal(dueState(TODAY, TODAY), 'today');
  assert.equal(dueState(TODAY - 1, TODAY), 'passed');
});

test('fields are read through a getter and missing controls become empty text', () => {
  const values: Record<string, string> = { mode: 'service', gsvc: 'facial', to: 'Rana' };
  const f = fieldsOf((k) => (k in values ? values[k] : null));
  assert.equal(f.mode, 'service');
  assert.equal(f.phone, '');
  assert.equal(Object.keys(f).length, 10);
  const serviceIds = Object.keys(services) as ServiceId[];
  assert.ok(serviceIds.includes(f.gsvc as ServiceId));
});

test('new ids differ for different random values', () => {
  const a = newId(() => 0.1, 1000);
  const b = newId(() => 0.9, 1000);
  assert.notEqual(a, b);
  assert.match(a, /^g[0-9a-z]+$/);
});

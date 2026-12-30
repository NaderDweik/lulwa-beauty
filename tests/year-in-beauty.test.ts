import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Booking } from '../src/site/bookings';
import { recapFor, SAMPLE, yearChoices } from '../src/features/year-in-beauty/logic';

const visit = (over: Partial<Booking>): Booking => ({
  code: 'LU-AAAA-BBBB', name: 'Test', phone: '', day: '2026-03-10', start: 600, dur: 60, price: 40,
  services: ['Cut & style'], stylist: 'Rania', status: 'booked', createdAt: 1, ...over,
});
const now = new Date(2026, 11, 15, 12, 0);

test('the recap counts only finished visits of the chosen year', () => {
  const list = [
    visit({ day: '2026-03-10', price: 110, services: ['Balayage (Medium)', 'Gel manicure'] }),
    visit({ day: '2026-05-02', price: 60, services: ['Cut & style'] }),
    visit({ day: '2026-06-02', price: 999, status: 'cancelled' }),
    visit({ day: '2026-12-30', price: 500 }), // still to come
    visit({ day: '2025-04-02', price: 300, services: ['Facial'] }), // last year
  ];
  const r = recapFor(list, [], 2026, now);
  assert.equal(r.sample, false);
  assert.equal(r.visits, 2);
  assert.equal(r.spend, 170);
  assert.equal(r.topService, 'cut');
});

test('the most booked service is the one in the most visits', () => {
  const list = [
    visit({ day: '2026-01-05', services: ['Balayage', 'Cut & style'] }),
    visit({ day: '2026-02-05', services: ['Cut & style'] }),
    visit({ day: '2026-03-05', services: ['Facial'] }),
  ];
  const r = recapFor(list, [], 2026, now);
  assert.equal(r.topService, 'cut');
  assert.equal(r.topCount, 2);
});

test('looks come from the board, whatever the year', () => {
  const board = [{ kind: 'bob' as const, note: '' }, { kind: 'nails' as const, note: '' }];
  assert.equal(recapFor([visit({ day: '2026-01-05' })], board, 2026, now).looks, 2);
});

test('a year with no finished visit is a labelled sample, not the visitor data', () => {
  const r = recapFor([visit({ day: '2026-01-05' })], [], 2025, now);
  assert.equal(r.sample, true);
  assert.equal(r.visits, SAMPLE.visits);
  assert.equal(r.year, 2025);
  assert.equal(recapFor([], [], 2026, now).sample, true);
});

test('only the current year and the one before are offered', () => {
  assert.deepEqual(yearChoices(now), [2026, 2025]);
});

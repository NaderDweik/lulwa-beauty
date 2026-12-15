import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dayLabel, localDay, makeCode, parseReservations, pickupDays, priceOf, servicesOf, shelfFor, type Reservation } from '../src/features/product-shelf/logic';

test('booked items match services in either language, with or without the length', () => {
  assert.deepEqual(servicesOf(['Balayage (Medium)', 'Gel manicure']), ['balayage', 'gelmani']);
  assert.deepEqual(servicesOf(['بالياج (متوسط)']), ['balayage']);
  assert.deepEqual(servicesOf(['Balayage', 'Balayage (Long)']), ['balayage'], 'a service counts once');
  assert.deepEqual(servicesOf(['Unknown treatment', 42 as unknown as string]), []);
});

test('the shelf lists only products that match a booked service, best matches first', () => {
  const shelf = shelfFor(['balayage', 'gelmani']);
  const ids = shelf.map((x) => x.product.id);
  assert.ok(ids.includes('mask') && ids.includes('hand'));
  assert.ok(!ids.includes('serum'), 'lash serum is not for colour or nails');
  assert.ok(shelf.every((x, i) => i === 0 || shelf[i - 1].matches >= x.matches));
  assert.deepEqual(shelfFor(['facial']).map((x) => x.product.id), ['calm']);
});

test('the total adds prices and ignores unknown ids', () => {
  assert.equal(priceOf(['oil', 'mask']), 32);
  assert.equal(priceOf([]), 0);
});

test('pickup days start today and cross the month end in local time', () => {
  const days = pickupDays(new Date(2026, 0, 29, 23, 30), 4).map((d) => d.day);
  assert.deepEqual(days, ['2026-01-29', '2026-01-30', '2026-01-31', '2026-02-01']);
  assert.equal(localDay(new Date(2026, 4, 3)), '2026-05-03');
});

test('codes are well formed and never repeat a saved one', () => {
  const saved: Reservation[] = [{ code: 'PK-AAA-AAA', day: '2026-01-01', items: ['oil'], createdAt: 1 }];
  let calls = 0;
  // The first six draws spell the saved code, so the maker must draw again.
  const rand = () => (calls++ < 6 ? 0 : 0.5);
  const code = makeCode(saved, rand);
  assert.equal(code, 'PK-SSS-SSS');
  assert.match(makeCode([], () => 0.9), /^PK-[A-Z2-9]{3}-[A-Z2-9]{3}$/);
});

test('damaged reservation storage is dropped item by item, never thrown', () => {
  const good = { code: 'PK-ABC-DEF', day: '2026-02-03', items: ['oil', 'nope'], createdAt: 5 };
  const parsed = parseReservations([good, { code: 'bad', day: '2026-02-03', items: ['oil'], createdAt: 1 }, null, 'x', { ...good, items: ['nope'] }]);
  assert.deepEqual(parsed, [{ code: 'PK-ABC-DEF', day: '2026-02-03', items: ['oil'], createdAt: 5 }]);
  assert.deepEqual(parseReservations({ not: 'a list' }), []);
});

test('day labels read in the page language with Latin digits', () => {
  assert.match(dayLabel('ar', '2026-03-05'), /5/);
  assert.doesNotMatch(dayLabel('ar', '2026-03-05'), /[٠-٩]/);
});

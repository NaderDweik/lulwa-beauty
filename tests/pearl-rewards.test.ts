import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Booking } from '../src/site/bookings';
import { birthdayState, keptVisits, makeTreatCode, parseRewards, pointsOf, tierFor, upcomingVisits, visitEnded } from '../src/features/pearl-rewards/logic';

const visit = (over: Partial<Booking>): Booking => ({
  code: 'LU-AAAA-BBBB', name: 'Test', phone: '', day: '2026-03-10', start: 600, dur: 60, price: 40,
  services: ['Cut & style'], stylist: 'Rania', status: 'booked', createdAt: 1, ...over,
});

test('tiers rise at their thresholds and the top tier has no next step', () => {
  assert.equal(tierFor(0).key, 'ivory');
  assert.equal(tierFor(149).key, 'ivory');
  assert.deepEqual({ ...tierFor(150) }, { index: 1, key: 'blush', next: 400 });
  assert.equal(tierFor(5000).next, null);
});

test('a visit counts as kept only after it has ended, in local time', () => {
  const now = new Date(2026, 2, 10, 12, 0); // 12:00 on 10 March
  const morning = visit({ start: 600, dur: 60 }); // 10:00 to 11:00, already over
  const afternoon = visit({ start: 780, dur: 60 }); // 13:00 to 14:00, still ahead
  assert.equal(visitEnded(morning, now), true);
  assert.equal(visitEnded(afternoon, now), false);
  assert.equal(visitEnded(visit({ day: '2026-03-09', start: 1400 }), now), true);
  assert.equal(visitEnded(visit({ day: '2026-03-11', start: 0 }), now), false);
});

test('cancelled and upcoming bookings earn no points yet', () => {
  const now = new Date(2026, 2, 10, 12, 0);
  const list = [
    visit({ day: '2026-02-01', price: 110.9 }),
    visit({ day: '2026-02-01', price: 50, status: 'cancelled' }),
    visit({ day: '2026-04-01', price: 80 }),
  ];
  assert.equal(keptVisits(list, now).length, 1);
  assert.equal(upcomingVisits(list, now).length, 1);
  assert.equal(pointsOf(keptVisits(list, now)), 110, 'one point per whole JOD');
});

test('a birthday treat is claimable once a year, in the birthday month only', () => {
  const march = new Date(2026, 2, 10);
  assert.deepEqual(birthdayState({ birthMonth: null, treat: null }, march), { kind: 'unset' });
  assert.deepEqual(birthdayState({ birthMonth: 7, treat: null }, march), { kind: 'later', month: 7 });
  const july = new Date(2026, 6, 2);
  assert.deepEqual(birthdayState({ birthMonth: 7, treat: null }, july), { kind: 'ready' });
  assert.deepEqual(birthdayState({ birthMonth: 7, treat: { year: 2026, code: 'BD-ABCD' } }, july), { kind: 'claimed', code: 'BD-ABCD' });
  assert.deepEqual(birthdayState({ birthMonth: 7, treat: { year: 2025, code: 'BD-ABCD' } }, july), { kind: 'ready' });
});

test('damaged reward storage is dropped field by field', () => {
  assert.deepEqual(parseRewards({ birthMonth: 13, treat: { year: 2026, code: 'BD-ABCD' } }), { birthMonth: null, treat: { year: 2026, code: 'BD-ABCD' } });
  assert.deepEqual(parseRewards({ birthMonth: '7', treat: { year: 2026, code: '<b>' } }), { birthMonth: null, treat: null });
  assert.deepEqual(parseRewards('junk'), { birthMonth: null, treat: null });
  assert.match(makeTreatCode(() => 0.99), /^BD-[A-Z2-9]{4}$/);
});

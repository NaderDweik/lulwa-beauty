import { test } from 'node:test';
import assert from 'node:assert/strict';
import { packagePrices, packageIds } from '../src/site/content';
import {
  parseDay, isoDay, shiftMonths, daysBetween, planFor, stateOf, estimate, coverRows, extraPersonJod,
} from '../src/features/compare-packages/logic';

test('parseDay accepts only real calendar dates', () => {
  assert.ok(parseDay('2028-02-29'), 'leap day exists in 2028');
  assert.equal(parseDay('2027-02-29'), null, 'no leap day in 2027');
  assert.equal(parseDay('2026-13-01'), null);
  assert.equal(parseDay('2026-04-31'), null);
  assert.equal(parseDay('26-01-01'), null);
  assert.equal(parseDay('2026-1-5'), null);
  assert.equal(parseDay(''), null);
});

test('isoDay gives back the same day that parseDay read', () => {
  for (const v of ['2026-01-01', '2026-12-31', '2028-02-29', '2027-07-04']) {
    assert.equal(isoDay(parseDay(v)!), v);
  }
});

test('shiftMonths keeps the day, or stops at the end of a shorter month', () => {
  const at = (v: string) => parseDay(v)!;
  assert.equal(isoDay(shiftMonths(at('2027-01-31'), 1)), '2027-02-28');
  assert.equal(isoDay(shiftMonths(at('2027-03-31'), -1)), '2027-02-28');
  assert.equal(isoDay(shiftMonths(at('2028-08-31'), -6)), '2028-02-29');
  assert.equal(isoDay(shiftMonths(at('2027-01-15'), -2)), '2026-11-15', 'crosses the year');
  assert.equal(isoDay(shiftMonths(at('2026-12-15'), -6)), '2026-06-15');
});

test('daysBetween counts calendar days across a DST change', () => {
  // clocks went forward in Europe on 29 March 2026: still one calendar day
  assert.equal(daysBetween(parseDay('2026-03-28')!, parseDay('2026-03-29')!), 1);
  assert.equal(daysBetween(parseDay('2026-03-28')!, parseDay('2026-03-30')!), 2);
  assert.equal(daysBetween(parseDay('2026-12-15')!, parseDay('2026-12-15')!), 0);
  assert.equal(daysBetween(parseDay('2026-12-16')!, parseDay('2026-12-15')!), -1);
  assert.equal(daysBetween(parseDay('2026-01-01')!, parseDay('2027-01-01')!), 365);
});

test('the plan runs in order, ends on the wedding day, and starts six months out', () => {
  const wedding = parseDay('2027-06-12')!;
  const steps = planFor(wedding);
  assert.equal(steps.length, 7);
  for (let i = 1; i < steps.length; i++) {
    assert.ok(steps[i].date.getTime() > steps[i - 1].date.getTime(), `${steps[i].key} after ${steps[i - 1].key}`);
  }
  assert.equal(steps.at(-1)!.key, 'day');
  assert.equal(isoDay(steps.at(-1)!.date), '2027-06-12');
  assert.equal(isoDay(steps[0].date), '2026-12-12');
  assert.equal(isoDay(steps.find((s) => s.key === 'facial')!.date), '2027-06-05');
});

test('a step is past, today or upcoming relative to today', () => {
  const wedding = parseDay('2027-06-12')!;
  const steps = planFor(wedding);
  assert.equal(stateOf(steps[0], parseDay('2027-01-01')!), 'past');
  assert.equal(stateOf(steps[0], parseDay('2026-12-12')!), 'today');
  assert.equal(stateOf(steps[6], parseDay('2027-06-01')!), 'upcoming');
});

test('estimates match the booking form: a fixed price, plus the extra fee per person beyond the included', () => {
  assert.equal(estimate(packagePrices.pearl, 'pearl', 1), 180);
  assert.equal(estimate(packagePrices.pearl, 'pearl', 3), 180 + 2 * extraPersonJod);
  assert.equal(estimate(packagePrices.party, 'party', 5), 590);
  assert.equal(estimate(packagePrices.party, 'party', 7), 590 + 2 * extraPersonJod);
  assert.equal(estimate(packagePrices.party, 'party', 2), 590, 'never below the base price');
});

test('the signature package covers everything the pearl does, and every row has all packages', () => {
  for (const row of coverRows) {
    assert.ok(packageIds.every((p) => row[p] !== undefined), row.key);
    if (row.pearl === 'yes') assert.equal(row.signature, 'yes', `${row.key}: Everything in The Pearl`);
  }
  assert.ok(packagePrices.pearl < packagePrices.signature && packagePrices.signature < packagePrices.party);
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { services, serviceIds } from '../src/site/content';
import { patchIds, needsPatch, shiftMonths, checkPatch } from '../src/features/patch-test/logic';
import { dayNumber, localISO } from '../src/site/dates';

const TODAY = '2026-12-15';

test('colour and lash services need a patch test, nothing else does', () => {
  assert.ok(patchIds.length > 0);
  for (const id of serviceIds) {
    const colourOrLash = services[id].cat === 'colour' || id === 'lashlift';
    assert.equal(needsPatch(id), colourOrLash, id);
  }
});

test('dates must be real calendar dates in YYYY-MM-DD form', () => {
  assert.equal(dayNumber('2026-02-30'), null);
  assert.equal(dayNumber('2026-13-01'), null);
  assert.equal(dayNumber('15/12/2026'), null);
  assert.equal(dayNumber('2024-02-29') !== null, true);
  assert.equal(dayNumber('2026-12-16')! - dayNumber('2026-12-15')!, 1);
});

test('months back are clamped to the end of a shorter month and cross years', () => {
  const day = (s: string) => dayNumber(s)!;
  assert.equal(shiftMonths(day('2026-08-31'), -6), day('2026-02-28'));
  assert.equal(shiftMonths(day('2026-03-10'), -6), day('2025-09-10'));
  assert.equal(shiftMonths(day('2027-03-10'), -12), day('2026-03-10'));
});

test('local date string uses the local calendar day, not UTC', () => {
  assert.equal(localISO(new Date(2026, 0, 5, 0, 30)), '2026-01-05');
  assert.equal(localISO(new Date(2026, 11, 31, 23, 59)), '2026-12-31');
});

test('no chosen service asks for nothing; only non-colour services get the "none" answer', () => {
  assert.equal(checkPatch([], '2027-01-10', '', TODAY), 'pick');
  assert.equal(checkPatch(['cut', 'blowdry'], '2027-01-10', '', TODAY), 'none');
  assert.equal(checkPatch(['cut', 'balayage'], '2027-01-10', '', TODAY), 'never');
});

test('a missing or past appointment date is caught, and a bad last-test date too', () => {
  assert.equal(checkPatch(['balayage'], '', '', TODAY), 'badAppt');
  assert.equal(checkPatch(['balayage'], '2026-02-31', '', TODAY), 'badAppt');
  assert.equal(checkPatch(['balayage'], '2026-12-14', '', TODAY), 'past');
  assert.equal(checkPatch(['balayage'], '2026-12-15', '', TODAY), 'never', 'today is still bookable');
  assert.equal(checkPatch(['balayage'], '2027-01-10', 'soon', TODAY), 'badTest');
});

test('the patch test must be at least 3 days before, so 48 hours always pass', () => {
  const appt = '2027-01-10';
  assert.equal(checkPatch(['gloss'], appt, '2027-01-10', TODAY), 'afterAppt');
  assert.equal(checkPatch(['gloss'], appt, '2027-01-09', TODAY), 'tooClose');
  assert.equal(checkPatch(['gloss'], appt, '2027-01-08', TODAY), 'tooClose');
  assert.equal(checkPatch(['gloss'], appt, '2027-01-07', TODAY), 'ok');
});

test('a patch test older than 12 months before the appointment must be repeated', () => {
  assert.equal(checkPatch(['fullcolour'], '2027-03-10', '2026-03-10', TODAY), 'ok', 'exactly 12 months is fine');
  assert.equal(checkPatch(['fullcolour'], '2027-03-10', '2026-03-09', TODAY), 'old');
  assert.equal(checkPatch(['lashlift'], '2027-01-10', '2026-01-09', TODAY), 'old');
});

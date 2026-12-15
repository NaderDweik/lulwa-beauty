import { test } from 'node:test';
import assert from 'node:assert/strict';
import { content, services } from '../src/site/content';
import { dayNumber, isoOfDay } from '../src/site/dates';
import { REFRESHES, SOON_DAYS, dueState, lastVisitFor, readVisit } from '../src/features/refresh-planner/logic';

const TODAY = dayNumber('2026-12-15')!;

test('every refresh is a real service with a sensible gap, and the three are different', () => {
  assert.equal(new Set(REFRESHES.map((r) => r.id)).size, REFRESHES.length);
  for (const r of REFRESHES) {
    assert.ok(services[r.service], r.id);
    assert.ok(r.days >= 14 && r.days <= 90, `${r.id} gap ${r.days} days`);
  }
});

test('no visit means no due day; the three states follow the calendar', () => {
  assert.deepEqual(dueState(null, 42, TODAY), { state: 'none', due: null });
  const last = TODAY - 30; // due in 12 days
  assert.deepEqual(dueState(last, 42, TODAY), { state: 'later', due: last + 42 });
  assert.equal(dueState(TODAY - 35, 42, TODAY).state, 'soon', 'due in exactly 7 days is soon');
  assert.equal(dueState(TODAY - 34, 42, TODAY).state, 'later', 'due in 8 days is not yet soon');
  assert.equal(dueState(TODAY - 42, 42, TODAY).state, 'due', 'due today is due');
  assert.equal(dueState(TODAY - 60, 42, TODAY).state, 'due', 'overdue stays due');
  assert.equal(SOON_DAYS, 7);
});

test('the last visit must be a real day that has already happened', () => {
  assert.deepEqual(readVisit('', TODAY), { day: null, error: null });
  assert.deepEqual(readVisit('  ', TODAY), { day: null, error: null });
  assert.equal(readVisit('2026-02-30', TODAY).error, 'bad');
  assert.equal(readVisit('yesterday', TODAY).error, 'bad');
  assert.equal(readVisit('2026-12-16', TODAY).error, 'future', 'tomorrow is a booking, not a visit');
  assert.deepEqual(readVisit('2026-12-15', TODAY), { day: TODAY, error: null }, 'today is a valid visit');
  assert.deepEqual(readVisit(' 2026-11-01 ', TODAY), { day: dayNumber('2026-11-01'), error: null });
});

test('a due day shows the same calendar date when written back as YYYY-MM-DD', () => {
  const due = dueState(dayNumber('2026-12-31')!, 42, TODAY).due!;
  assert.equal(isoOfDay(due), '2027-02-11');
  assert.equal(isoOfDay(dayNumber('2028-02-29')!), '2028-02-29');
});

test('last visit comes from past, booked records, by English or Arabic name, with or without a length', () => {
  const roots = content.en.svc.roots.name;
  const rootsAr = content.ar.svc.roots.name;
  const visits = [
    { day: '2026-10-01', status: 'booked', services: [roots] },
    { day: '2026-11-05', status: 'booked', services: [`${rootsAr}`, 'Gloss'] },
    { day: '2026-12-20', status: 'booked', services: [roots] },
    { day: '2026-11-20', status: 'cancelled', services: [roots] },
    { day: '2026-11-25', status: 'booked', services: [content.en.svc.gloss.name] },
    { day: '2026-11-28', status: 'booked', services: [`${content.en.svc.gelmani.name}`] },
  ];
  assert.equal(lastVisitFor(visits, 'roots', TODAY), dayNumber('2026-11-05'), 'future and cancelled ignored');
  assert.equal(lastVisitFor(visits, 'gelmani', TODAY), dayNumber('2026-11-28'));
  assert.equal(lastVisitFor(visits, 'browshape', TODAY), null);
});

test('a service name only matches whole, not as the start of a longer name', () => {
  const visits = [{ day: '2026-11-01', status: 'booked', services: [`${content.en.svc.gelmani.name}x`] }];
  assert.equal(lastVisitFor(visits, 'gelmani', TODAY), null);
  const bracket = [{ day: '2026-11-01', status: 'booked', services: [`${content.en.svc.gelmani.name} (Medium)`] }];
  assert.equal(lastVisitFor(bracket, 'gelmani', TODAY), dayNumber('2026-11-01'));
});

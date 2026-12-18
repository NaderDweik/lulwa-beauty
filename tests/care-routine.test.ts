import { test } from 'node:test';
import assert from 'node:assert/strict';
import { services } from '../src/site/content';
import { strings } from '../src/features/care-routine/strings';
import {
  CARE_SERVICES, CARE_DAYS, careSteps, scheduleFor, parseState, icsText, icsFold, icsFor, taskKey,
} from '../src/features/care-routine/logic';

test('every care service has steps, each with a real text in both languages', () => {
  const ids = new Set<string>();
  for (const service of CARE_SERVICES) {
    assert.ok(services[service], service);
    const steps = careSteps[service] ?? [];
    assert.ok(steps.length >= 2, `${service} needs at least two steps`);
    assert.equal(steps[0].day, 0, `${service} starts on the visit day`);
    for (let i = 1; i < steps.length; i++) {
      assert.ok(steps[i].day >= steps[i - 1].day, `${service} steps are in day order`);
    }
    for (const step of steps) {
      assert.ok(step.day >= 0 && step.day < CARE_DAYS, step.id);
      assert.ok(strings.en.steps[step.id as keyof typeof strings.en.steps], `en ${step.id}`);
      assert.ok(strings.ar.steps[step.id as keyof typeof strings.ar.steps], `ar ${step.id}`);
      assert.ok(!ids.has(step.id), `duplicate ${step.id}`);
      ids.add(step.id);
    }
  }
  assert.equal(Object.keys(strings.en.steps).length, ids.size, 'no orphan step texts');
  assert.equal(Object.keys(strings.ar.steps).length, ids.size, 'same texts in Arabic');
});

test('a schedule has every day, every task once, and dates that follow the calendar', () => {
  const start = new Date(2027, 2, 27); // the clocks change in Europe on 28 March 2027
  const days = scheduleFor(CARE_SERVICES, start);
  assert.equal(days.length, CARE_DAYS);
  const total = CARE_SERVICES.reduce((n, s) => n + (careSteps[s]?.length ?? 0), 0);
  const tasks = days.flatMap((d) => d.tasks);
  assert.equal(tasks.length, total);
  assert.equal(new Set(tasks.map((t) => t.key)).size, total, 'task keys are unique');
  assert.equal(days[0].date.getDate(), 27);
  assert.equal(days[4].date.getMonth(), 2, 'still March on day 4');
  assert.equal(days[4].date.getDate(), 31);
  assert.equal(days[5].date.getMonth(), 3, 'April from day 5');
  assert.equal(days[5].date.getDate(), 1);
  assert.equal(days[14].date.getDate(), 10);
});

test('choosing services only shows their steps, in service order inside a day', () => {
  const days = scheduleFor(['pedi', 'blowdry'], new Date(2027, 0, 1));
  const day0 = days[0].tasks.map((t) => t.service);
  assert.deepEqual(day0, ['blowdry', 'pedi'], 'blow-dry comes before pedicure in the menu order');
  assert.ok(days.every((d) => d.tasks.every((t) => t.service === 'blowdry' || t.service === 'pedi')));
  assert.deepEqual(scheduleFor([], new Date(2027, 0, 1)).flatMap((d) => d.tasks), []);
});

test('saved progress keeps only valid services and task keys, and drops the rest', () => {
  assert.deepEqual(parseState(null), { start: null, services: [], done: [] });
  assert.deepEqual(parseState('junk'), { start: null, services: [], done: [] });
  assert.deepEqual(parseState([1, 2]), { start: null, services: [], done: [] });
  const parsed = parseState({
    start: '2027-03-27',
    services: ['cut', 'cut', 'nope', 42, 'pedi'],
    done: [taskKey('cut.0', 0), 'evil<script>', 'cut.0@99', taskKey('cut.0', 0)],
  });
  assert.equal(parsed.start, '2027-03-27');
  assert.deepEqual(parsed.services, ['cut', 'pedi']);
  assert.deepEqual(parsed.done, ['cut.0@0']);
  assert.equal(parseState({ start: '27/03/2027' }).start, null, 'bad start date is dropped');
});

test('calendar text is escaped so a name cannot break the file', () => {
  assert.equal(icsText('a,b;c\\d\nE'), 'a\\,b\\;c\\\\d\\nE');
});

test('long lines are folded to 75 octets, including Arabic, and join back to the original', () => {
  const ascii = 'Balayage: ' + 'x'.repeat(180);
  const arabic = 'احجزي ' .repeat(40);
  for (const line of [ascii, arabic]) {
    const folded = icsFold(line);
    const parts = folded.split('\r\n');
    for (const p of parts) assert.ok(new TextEncoder().encode(p).length <= 75, p);
    const rebuilt = parts.map((p, i) => (i === 0 ? p : p.slice(1))).join('');
    assert.equal(rebuilt, line);
  }
});

test('the calendar file has one all-day event per task, with the day after as the end', () => {
  const days = scheduleFor(['cut'], new Date(2027, 1, 25)); // cut.1 lands on 28 February
  const events = days.flatMap((d) => d.tasks.map((t) => ({ date: d.date, summary: `Cut: ${t.id}`, uid: t.key })));
  const ics = icsFor(events, new Date('2026-12-15T10:00:00Z'));
  const lines = ics.split('\r\n');
  assert.equal(lines.at(-1), '');
  assert.equal(lines.filter((l) => l === 'BEGIN:VEVENT').length, events.length);
  assert.equal(lines.filter((l) => l === 'END:VEVENT').length, events.length);
  assert.ok(lines.includes('DTSTART;VALUE=DATE:20270228'));
  assert.ok(lines.includes('DTEND;VALUE=DATE:20270301'), 'Feb 28 2027 ends on 1 March');
  assert.ok(lines.includes('DTSTAMP:20261215T100000Z'));
  assert.ok(lines.every((l) => new TextEncoder().encode(l).length <= 75));
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isFree, spec, stylists, type Length, type ServiceId } from '../src/site/content';
import {
  NAME_MAX, cleanName, startOptions, planGroup, finishTime, checkGroup, type Member, type MemberPlan,
} from '../src/features/group-booking/logic';

const SUNDAY = 20002; // a Sunday (checked: new Date(20002 * 86400000).getUTCDay() === 0)
const FRIDAY = SUNDAY + 5;
const TODAY = SUNDAY - 30;

/** Every plan that exists must be contiguous, inside opening hours, with a stylist who offers the service and is free. */
function assertValid(plans: MemberPlan[], day: number, weekday: number, start: number, length: Length) {
  const taken = new Map<string, [number, number][]>();
  for (const p of plans) {
    if (!p.slots) continue;
    let t = start;
    for (const slot of p.slots) {
      assert.equal(slot.start, t, `${p.name} runs one service after another`);
      assert.equal(slot.end - slot.start, spec(slot.id, length).dur, `${slot.id} lasts as long as the salon says`);
      assert.ok(stylists[slot.who].offers.includes(slot.id), `${slot.who} offers ${slot.id}`);
      assert.ok(isFree(slot.who, day, weekday, slot.start, slot.end), `${slot.who} is free`);
      const list = taken.get(slot.who) ?? [];
      for (const [a, b] of list) assert.ok(slot.end <= a || slot.start >= b, `${slot.who} is not double-booked`);
      list.push([slot.start, slot.end]);
      taken.set(slot.who, list);
      t = slot.end;
    }
    assert.equal(p.end, t);
  }
}

test('names are plain text, trimmed and capped at NAME_MAX characters', () => {
  assert.equal(cleanName('  Hala  '), 'Hala');
  assert.equal(cleanName('a\u0000b\u0007c'), 'abc');
  assert.equal(cleanName('ش'.repeat(40)).length, NAME_MAX);
  assert.equal(cleanName(undefined), '');
  assert.equal(cleanName({ toString: () => 'x' }), '');
});

test('start times follow opening hours: none on a closed day, half-hour steps up to closing', () => {
  assert.deepEqual(startOptions(5), []);
  const sun = startOptions(0);
  assert.equal(sun[0], 600);
  assert.equal(sun[sun.length - 1], 1170);
  assert.ok(sun.every((t, i) => i === 0 || t - sun[i - 1] === 30));
  assert.ok(startOptions(4).includes(1230), 'Thursday closes later');
});

test('a member gets services one after another, in the salon order, with the summed price', () => {
  const m: Member = { name: 'A', services: ['gloss', 'roots'] };
  let found: MemberPlan | null = null;
  for (let d = SUNDAY; d < SUNDAY + 14 && !found; d++) {
    const [p] = planGroup([m], 'medium', d, 0, 600);
    if (p.slots) found = p;
  }
  assert.ok(found, 'a free Sunday exists for two services');
  assert.deepEqual(found!.slots!.map((s) => s.id), ['roots', 'gloss'], 'salon order, not the order picked');
  assert.equal(found!.price, spec('roots', 'medium').price + spec('gloss', 'medium').price);
});

test('members in parallel never double-book a stylist, for many days and start times', () => {
  const group: Member[] = [
    { name: 'A', services: ['balayage'] },
    { name: 'B', services: ['balayage', 'gloss'] },
    { name: 'C', services: ['mani'] },
    { name: 'D', services: ['cut'] },
  ];
  let fitted = 0;
  for (let d = SUNDAY; d < SUNDAY + 10; d++) {
    for (let start = 600; start < 1140; start += 60) {
      const plans = planGroup(group, 'long', d, 0, start);
      assertValid(plans, d, 0, start, 'long');
      fitted += plans.filter((p) => p.slots).length;
    }
  }
  assert.ok(fitted > 20, "enough members are planned for the check to mean something");
});

test('a service that runs past closing is not planned at all', () => {
  const plans = planGroup([{ name: 'Late', services: ['balayage'] }], 'medium', SUNDAY, 0, 1200 - 60);
  assert.equal(plans[0].slots, null);
  assert.equal(finishTime(plans), null);
});

test('the finish time is the latest member end, and nobody is left out', () => {
  const ok: MemberPlan[] = [
    { name: 'A', slots: [], price: 0, end: 800 },
    { name: 'B', slots: [], price: 0, end: 905 },
  ];
  assert.equal(finishTime(ok), 905);
  assert.equal(finishTime([...ok, { name: 'C', slots: null, price: 0, end: 600 }]), null);
  assert.equal(finishTime([]), null);
});

test('checkGroup reports each problem with the form input, and totals a good plan', () => {
  const base = { members: [{ name: 'A', services: ['cut' as ServiceId] }], today: TODAY, nowMin: 0, length: 'medium' as const };
  assert.equal(checkGroup({ ...base, day: null, start: 600 }).status, 'date');
  assert.equal(checkGroup({ ...base, day: TODAY - 1, start: 600 }).status, 'past');
  assert.equal(checkGroup({ ...base, day: FRIDAY, start: 600 }).status, 'closed');
  assert.equal(checkGroup({ ...base, day: SUNDAY, start: null }).status, 'start');
  assert.equal(checkGroup({ ...base, day: SUNDAY, today: SUNDAY, start: 600, nowMin: 900 }).status, 'timePast');
  assert.equal(checkGroup({ ...base, day: SUNDAY, today: SUNDAY, start: 900, nowMin: 900 }).status, 'timePast', 'the start must be after now');
  assert.equal(checkGroup({ ...base, members: [{ name: 'A', services: [] }], day: SUNDAY, start: 600 }).status, 'none');
  let good: ReturnType<typeof checkGroup> | null = null;
  for (let d = SUNDAY; d < SUNDAY + 14 && !good; d++) {
    const r = checkGroup({ ...base, day: d, start: 600 });
    if (r.status === 'ok') good = r;
  }
  assert.ok(good, 'a free day exists for one haircut');
  assert.equal(good!.total, spec('cut', 'medium').price);
  assert.equal(good!.end, good!.plans[0].end);
});

test('checkGroup names the people who cannot fit, and says so in order', () => {
  const r = checkGroup({
    members: [
      { name: 'Ann', services: ['balayage'] },
      { name: 'Bee', services: ['fullcolour'] },
    ],
    day: SUNDAY, today: TODAY, start: 1140, nowMin: 0, length: 'medium',
  });
  assert.equal(r.status, 'nofit');
  assert.deepEqual(r.late, ['Ann', 'Bee']);
});

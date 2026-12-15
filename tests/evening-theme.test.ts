import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parsePref, resolveTheme } from '../src/features/evening-theme/logic';

test('only the three known choices are kept; anything else follows the device', () => {
  assert.equal(parsePref('light'), 'light');
  assert.equal(parsePref('evening'), 'evening');
  assert.equal(parsePref('system'), 'system');
  for (const junk of [null, undefined, '', 'dark', 'Evening', '{"a":1}', 42, ['light']]) {
    assert.equal(parsePref(junk), 'system', String(junk));
  }
});

test('a chosen theme ignores the device; system follows it', () => {
  assert.equal(resolveTheme('light', true), 'light');
  assert.equal(resolveTheme('evening', false), 'evening');
  assert.equal(resolveTheme('system', true), 'evening');
  assert.equal(resolveTheme('system', false), 'light');
});

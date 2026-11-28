import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAX_FAILURES, WINDOW_MS, blockedFor, clientIp, tooManyMessage } from './loginLimit.ts';

const start = new Date('2026-11-28T10:00:00Z');
const at = (ms: number) => new Date(start.getTime() + ms);

test('blocks only once the limit is reached', () => {
  assert.equal(blockedFor(null, MAX_FAILURES.email, start), 0);
  assert.equal(blockedFor({ count: 4, windowStart: start }, MAX_FAILURES.email, at(1000)), 0);
  assert.equal(
    blockedFor({ count: 5, windowStart: start }, MAX_FAILURES.email, at(60000)),
    WINDOW_MS - 60000,
  );
});

test('the block ends when the window ends', () => {
  assert.equal(blockedFor({ count: 9, windowStart: start }, MAX_FAILURES.email, at(WINDOW_MS)), 0);
  assert.equal(
    blockedFor({ count: 9, windowStart: start }, MAX_FAILURES.email, at(WINDOW_MS + 1)),
    0,
  );
});

test('message rounds up to whole minutes', () => {
  assert.equal(tooManyMessage(14 * 60000 + 1), 'Too many attempts. Try again in 15 minutes.');
  assert.equal(tooManyMessage(500), 'Too many attempts. Try again in 1 minute.');
});

test('client address is the first forwarded one', () => {
  assert.equal(clientIp('203.0.113.7, 10.0.0.1'), '203.0.113.7');
  assert.equal(clientIp(null), null);
  assert.equal(clientIp(' '), null);
});

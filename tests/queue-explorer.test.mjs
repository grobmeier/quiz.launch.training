import test from 'node:test';
import assert from 'node:assert/strict';
import { advance, compare, restore, first } from '../public/labs/artemis-messaging/queues/explore/queue.js';

const delivery = ['queue', 'send', 'start'];
const shared = [...delivery, 'gone', 'commit', 'next', 'startBoth', 'sendTen'];

test('Empty tray before commit is not completion', () => {
  const waiting = restore(['lost', 'send']);
  assert.deepEqual(waiting.waiting, ['Q-01']);
  const active = advance(waiting, 'start');
  assert.deepEqual(active.waiting, []);
  assert.equal(active.holder, 'Alice');
  assert.equal(compare(active).matches, false);
  const done = advance(advance(active, 'gone'), 'commit');
  assert.deepEqual(done.alice, ['Q-01']);
  assert.equal(compare(done).matches, true);
  assert.deepEqual(advance(done, 'replay'), first);
});

test('S02 crash trace keeps Q-01 through disconnect and the second attempt', () => {
  const stopped = restore([...delivery, 'retry', 'stop']);
  assert.equal(stopped.attempt, 1);
  assert.deepEqual(stopped.running, []);
  assert.deepEqual(stopped.waiting, []);
  assert.throws(() => advance(stopped, 'bob'));
  const released = advance(stopped, 'detect');
  assert.deepEqual(released.waiting, stopped.sent);
  const again = advance(released, 'bob');
  assert.equal(again.attempt, 2);
  assert.equal(again.holder, 'Bob');
  const done = advance(again, 'commit');
  assert.deepEqual(done.bob, ['Q-01']);
  assert.deepEqual(done.alice, []);
  assert.equal(compare(done).matches, true);
});

test('Recorded and unequal splits cover the batch once, three new IDs wait after stop', () => {
  const recorded = restore(shared);
  assert.deepEqual(recorded.alice, ['A01', 'A03', 'A05', 'A07', 'A09']);
  assert.deepEqual(recorded.bob, ['A02', 'A04', 'A06', 'A08', 'A10']);
  const uneven = advance(recorded, 'split');
  assert.notEqual(uneven.alice.length, uneven.bob.length);
  for (const batch of [recorded, uneven]) {
    assert.equal(batch.sent.length, 10);
    assert.ok(compare(batch).matches);
    const stopped = advance(batch, 'pause');
    assert.deepEqual(stopped.running, []);
    const backlog = advance(stopped, 'sendThree');
    assert.deepEqual(compare(backlog).missing, ['B01', 'B02', 'B03']);
    assert.deepEqual(backlog.waiting, compare(backlog).missing);
    const done = advance(backlog, 'drain');
    assert.equal(done.sent.length, 13);
    assert.ok(compare(done).matches);
  }
  assert.equal(compare({ ...recorded, bob: recorded.alice }).matches, false);
});

test('Saved progress rejects invalid steps, types and oversized histories', () => {
  for (const history of [null, ['stop'], [['queue']], ['toString'], [...shared, ...Array(20).fill('split')]]) {
    assert.throws(() => restore(history));
  }
});

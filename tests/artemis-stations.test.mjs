import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { lessons } from '../public/labs/artemis-messaging/queues/explore/lessons.js';
import { reference } from '../public/labs/artemis-messaging/queues/explore/reference.js';

for (const [name, steps] of Object.entries(lessons)) {
  test(name + ' has no unreachable steps or dead ends', () => {
    const visit = start => {
      const seen = new Set([start]);
      for (const step of seen) {
        const [view, title, prompt, hint, actions] = steps[step];
        assert.ok(title && prompt && hint && reference[name].phases[view.phase]);
        assert.ok(Object.keys(actions).length);
        for (const target of Object.keys(actions)) seen.add(target);
      }
      return seen;
    };
    assert.deepEqual(visit('start'), new Set(Object.keys(steps)));
    for (const step of Object.keys(steps)) assert.ok(visit(step).has('start'));
  });
}

test('S03 subscribers see three matching IDs each and a late subscriber sees only the next two', () => {
  const { delivered, timeout, complete } = lessons.events;
  assert.deepEqual(delivered[0].counts.map(([n]) => n), [3, 6]);
  assert.equal(timeout[0].rows[2][3], '0 events');
  assert.deepEqual(complete[0].rows.map(row => row[3]), ['E1  E2  E3', 'E1  E2  E3', 'E4  E5']);
  assert.deepEqual(complete[0].counts.map(([n]) => n), [5, 8]);
});

test('S05 distinguishes a commit from a crash or rollback and recovery', () => {
  const counts = step => lessons.recovery[step][0].counts.map(([n]) => n);
  assert.deepEqual(counts('commit'), [1, 1]);
  for (const step of ['rollback', 'crash']) assert.deepEqual(counts(step), [1, 0]);
  for (const step of ['retried', 'recovered']) assert.deepEqual(counts(step), [2, 1]);
});

test('S06 has five receives before repair, one dead letter and a new message after replay', () => {
  const view = step => lessons.recovery[step][0];
  const counts = step => view(step).counts.map(([n]) => n);
  assert.deepEqual(counts('third'), [3, 2, 0]);
  assert.deepEqual(counts('twice'), [4, 2, 0]);
  assert.deepEqual(counts('dead'), [5, 2, 1]);
  assert.equal(view('dead').rows[1][3], 'M2 · Attempt 3');
  assert.deepEqual(counts('repaired'), [5, 2, 1]);
  assert.deepEqual(counts('replay'), [5, 2, 0]);
  assert.deepEqual(counts('fixed'), [6, 3, 0]);
  assert.equal(view('fixed').rows[1][3], 'M4 · Attempt 1');
});

test('An offline bookmark selects the cached shell regardless of station fragment or query', async () => {
  const scope = 'https://example.test/labs/artemis-messaging/queues/explore/';
  const handlers = {};
  const files = [['index.html', 'hash']];
  const self = { registration: { scope }, addEventListener(type, cb) { handlers[type] = cb; } };
  runInNewContext(readFileSync(new URL('../scripts/artemis-worker.js', import.meta.url), 'utf8'), {
    self, files, version: 'test', URL, caches: { open: async () => ({ match: async key => key }) },
  });
  for (const suffix of ['index.html#recovery', 'index.html?trip=1#events', '#queues', 'index.html']) {
    let request;
    handlers.fetch({ request: { method: 'GET', url: scope + suffix }, respondWith(result) { request = result; } });
    assert.equal(await request, scope + 'index.html');
  }
  handlers.fetch({ request: { method: 'GET', url: scope + 'other.js' }, respondWith() { assert.fail(); } });
});

test('The page cannot accept taps before the station module binds its handlers', () => {
  const html = readFileSync(new URL('../public/labs/artemis-messaging/queues/explore/index.html', import.meta.url), 'utf8');
  for (const id of ['save', 'reset', 'print']) {
    assert.match(html, new RegExp('<button id="' + id + '" disabled>'));
  }
});

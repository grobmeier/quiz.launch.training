// Each step is a snapshot. All transitions require an explicit learner action.
const firstBatch = ['E1', 'E2', 'E3'];
const laterBatch = ['E4', 'E5'];
function broadcast(phase, published, billing, late) {
  const desks = [
    ['Billing', billing, 'B'],
    ['Shipping', billing, 'S'],
    ['Late', late, 'L'],
  ];
  return {
    phase, caption: published.length ? 'Published · ' + published.join('  ') : 'Shop · No events yet',
    rows: desks.map(([name, ids, badge]) => [badge, name,
      ids === null ? 'Offline' : ids.length ? 'Finished' : 'Listening',
      ids?.join('  ') || '—', ids === null ? '' : 'active']),
    counts: [[published.length, 'published'], [desks.reduce((n, [, ids]) => n + (ids?.length || 0), 0), 'copies received']],
  };
}
const empty = broadcast(0, [], null, null);
const ready = broadcast(0, [], [], null);
const sent = broadcast(0, firstBatch, firstBatch, null);
const late = broadcast(1, firstBatch, firstBatch, []);
const complete = broadcast(1, [...firstBatch, ...laterBatch], firstBatch, laterBatch);
const events = {
  start: [empty, 'Predict', 'Two teams listen. Who gets the news?',
    'An event announces something that happened, such as “order paid”. Billing needs an invoice. Shipping needs a parcel label.',
    { both: 'Both teams', either: 'One team per event' }],
  both: [empty, 'Try it', 'Will both teams get a copy?',
    'Start both subscribers before the first announcement. A subscriber listens for messages on a topic.',
    { listening: 'Start billing and shipping' }],
  either: [empty, 'Try it', 'Will the teams share the work like a queue?',
    'A topic works like a live broadcast. Connect both subscribers before the shop announces anything.',
    { listening: 'Start billing and shipping' }],
  listening: [ready, 'Two listeners', 'Billing and shipping are ready',
    'Send three announcements. Each team will listen for three messages and then disconnect, just like the Java workers.',
    { delivered: 'Publish three events' }],
  delivered: [sent, 'Compare IDs', 'Three events, six deliveries',
    'Both teams received E1, E2 and E3. Each subscription got a copy. Both workers reached their limit and stopped.',
    { join: 'Connect a late subscriber' }],
  join: [late, 'Predict', 'Can the late subscriber hear yesterday’s news?',
    'This subscription is non-durable. It only listens while connected. The shop has not sent any more events yet.',
    { history: 'It gets all three', silence: 'It gets none' }],
  history: [late, 'Check', 'Try waiting without another announcement',
    'The topic in this example has no replay history for new subscribers. Advance to the end of a separate timed wait.',
    { timeout: 'Wait without publishing' }],
  silence: [late, 'Check', 'Test your prediction',
    'Advance to the end of a separate timed wait. This check needs no real delay.',
    { timeout: 'Wait without publishing' }],
  timeout: [{ ...late, rows: [...late.rows.slice(0, 2), ['L', 'Late', 'Timed out', '0 events', 'holding']] },
    'Timeout', 'The wait ended with zero deliveries',
    'This is expected. The bounded worker exited. Reconnect for the next broadcast. Billing and shipping remain stopped.',
    { rejoin: 'Reconnect the late subscriber' }],
  rejoin: [late, 'Try it', 'Only the late subscriber is listening',
    'Publish two new events. Compare their IDs with the first three.',
    { complete: 'Publish two more events' }],
  complete: [complete, 'Station complete', 'The late subscriber received only E4 and E5',
    'Both original teams heard the first broadcast. The late subscriber only heard the second. A durable subscription can retain work while its consumer is away.',
    { start: 'Replay events' }],
};

function receipt(attempt, status, crash = false) {
  return {
    phase: 0, caption: 'Business ID · ' + (crash ? 'crash-demo' : 'ack-demo'),
    rows: [['1', 'First delivery', status, 'Message M1', 'holding'],
      ['2', 'Redelivery', attempt === 2 ? 'Committed' : '—', attempt === 2 ? 'Message M1' : '—', attempt === 2 ? 'active' : '']],
    counts: [[attempt, 'received'], [Number(status === 'Committed' || attempt === 2), 'committed']],
  };
}
function retry(attempt, stage = 'failed') {
  const replay = ['replay', 'fixed'].includes(stage);
  const fixed = stage === 'fixed';
  const dead = attempt === 3 && !replay;
  const healthy = Number(attempt > 0) + Number(attempt >= 2 || stage === 'third');
  const deliveries = healthy + attempt + Number(fixed);
  return {
    phase: 1, caption: 'Shipping queue · Three business IDs',
    rows: [
      ['1', 'Order 1', healthy ? 'Committed' : 'Waiting', 'Standard', healthy ? 'active' : ''],
      ['2', 'Order 2', dead ? 'Dead letter queue' : fixed ? 'Committed' : replay ? 'Waiting' : attempt ? 'Rolled back' : 'Waiting',
        replay ? 'M4 · ' + (fixed ? 'Attempt 1' : 'Repaired') : 'M2 · ' + (attempt ? 'Attempt ' + attempt : 'Invalid'), fixed ? 'active' : 'holding'],
      ['3', 'Order 3', healthy === 2 ? 'Committed' : 'Waiting', 'Standard', healthy === 2 ? 'active' : ''],
    ],
    counts: [[deliveries, 'received'], [healthy + Number(fixed), 'committed'], [Number(dead), 'in DLQ']],
  };
}
const recovery = {
  start: [receipt(1, 'In progress'), 'Choose an ending', 'What if the worker cannot finish?',
    'A commit confirms a transaction. A rollback cancels it. A crash cuts the connection before the worker can answer. Try each ending with a fresh order.',
    { rollback: 'Roll back', crash: 'Crash before commit', commit: 'Commit' }],
  commit: [receipt(1, 'Committed'), 'Confirmed', 'One delivery was enough',
    'Artemis can remove this message. Try another ending or investigate an order that fails repeatedly.',
    { batch: 'Try three orders', start: 'Compare endings' }],
  rollback: [receipt(1, 'Rolled back'), 'Cancelled', 'The worker explicitly cancelled the transaction',
    'Artemis can offer the same message again after the retry delay. Look for the same business ID and a higher attempt number.',
    { retried: 'Receive again and commit' }],
  crash: [receipt(1, 'Connection lost', true), 'Separate crash run', 'The worker vanished before commit',
    'The crash experiment uses a fresh order called crash-demo. Artemis must first detect the lost connection. Exit 17 is deliberate in the Java lab.',
    { recovered: 'Detect disconnect and retry' }],
  retried: [receipt(2, 'Rolled back'), 'Redelivery', 'Attempt 2 succeeded',
    'The business ID ack-demo and message M1 stayed the same. A rollback let another delivery finish the work.',
    { batch: 'Try three orders', start: 'Compare endings' }],
  recovered: [receipt(2, 'Connection lost', true), 'Redelivery', 'The next worker committed crash-demo',
    'Artemis delivered the same message a second time. A crash can leave work outside the transaction unfinished or already done. Check before repeating a side effect.',
    { batch: 'Try three orders', start: 'Compare endings' }],
  batch: [retry(0), 'Predict', 'Will retrying fix an invalid priority?',
    'Order 2 has an invalid shipping priority. This broker allows three delivery attempts in total. Orders 1 and 3 are healthy.',
    { hope: 'A retry will fix it', broken: 'The data must change' }],
  hope: [retry(1), 'First failure', 'The first try failed',
    'Order 1 committed. The worker rolled back order 2. A retry can help when a network problem clears. Check whether it changes the data.',
    { third: 'Process order 3' }],
  broken: [retry(1), 'First failure', 'Order 2 still has the invalid value',
    'Order 1 committed. The worker rolled back order 2. Order 3 can proceed during the retry delay.',
    { third: 'Process order 3' }],
  third: [retry(1, 'third'), 'Healthy work', 'Order 3 committed',
    'Two orders are complete. Order 2 still has two attempts left. Check the message ID as you retry.',
    { twice: 'Retry order 2' }],
  twice: [retry(2), 'Second failure', 'Same message, same invalid value',
    'A rollback did not change M2. One attempt remains before the broker sets the order aside.',
    { dead: 'Try once more' }],
  dead: [retry(3), 'Attempt limit', 'Five receives for three orders',
    'Two healthy orders committed. Order 2 failed three times. Artemis moved it to the dead letter queue (DLQ), a holding area for failed work.',
    { inspect: 'Inspect the dead letter' }],
  inspect: [retry(3), 'Inspect', 'Order 2 · Message M2 · priorityClass = invalid',
    'A queue browse is a snapshot. It can show attempt 0 here. The worker log shows the three failures. Fix both the message body and its priority property.',
    { repaired: 'Set priority to standard' }],
  repaired: [retry(3), 'Repair prepared', 'The correction is ready',
    'M2 stays in the DLQ until replay. The lab sends the corrected message and removes the failed one in a single transaction.',
    { replay: 'Replay the repaired order' }],
  replay: [retry(3, 'replay'), 'New message', 'Order 2 is back in the shipping queue',
    'The business ID still means order 2. The repaired message has a new technical ID, M4. Its delivery count starts afresh.',
    { fixed: 'Receive and commit M4' }],
  fixed: [retry(3, 'fixed'), 'Station complete', 'All three orders are complete',
    'M4 succeeded on attempt 1. That makes six receives including the repaired message. The business ID connects it to the three failed attempts on M2.',
    { start: 'Replay recovery', batch: 'Repeat the repair' }],
};
export const lessons = { events, recovery };

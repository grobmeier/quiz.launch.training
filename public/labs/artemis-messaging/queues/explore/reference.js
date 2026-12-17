export const reference = {
  events: {
    title: 'Who hears the news?',
    route: 'publish-subscribe',
    phases: ['Two subscribers', 'A late start'],
    intro: 'Think of a topic as a radio channel. The shop broadcasts an event. Each team with its own active subscription gets a copy.',
    guide: `<h2>One announcement, many listeners</h2>
      <p>A queue gives a job to one worker at a time. A topic lets independent subscriptions each receive the same news.</p>
      <ol><li>Start Billing and Shipping. Wait until both are listening.</li>
      <li>Publish three events. Each subscriber commits E1, E2 and E3. Six deliveries came from three announcements.</li>
      <li>Both workers stop after their third event. Connect a new subscriber. It receives no earlier events.</li>
      <li>Publish two more events while the new subscriber listens. It receives E4 and E5.</li></ol>
      <h3>Why does the timed check return zero?</h3>
      <p>The check runs separately. The producer publishes before the subscriber connects. No new event arrives during its wait. This non-durable subscription keeps no history for a late arrival.</p>
      <p>A durable subscription can retain messages published while its consumer is away. It must already exist when those messages arrive.</p>`,
    proof: `<p class="label">Recorded · Java lab · S03</p>
      <p>These are the committed business IDs from a local run. E1 to E5 abbreviate the original IDs in send order.</p>
      <pre>First SEND       E1 E2 E3
Billing COMMIT   E1 E2 E3
Shipping COMMIT  E1 E2 E3
Later SEND       E4 E5
Late COMMIT      E4 E5</pre>
      <p>In a separate run, a new subscriber started after publication. No further event arrived. The bounded worker exited with code 2.</p>
      <pre>TIMEOUT scenario=s03 received=0</pre>
      <h3>In LabMain.java</h3><pre>consumer = session.createConsumer(topic, selector);</pre>
      <p>This creates the live listener. The selector can filter events. This run used no filter.</p>`,
  },
  recovery: {
    title: 'Can we save order 2?',
    route: 'failure-handling',
    phases: ['Three endings', 'Repair an order'],
    intro: 'Imagine a parcel with a bad label. Sending it around again will not fix the address. Follow the delivery attempts, then correct the label.',
    guide: `<h2>Three possible endings</h2>
      <p>Commit means the worker confirms its transaction. Rollback cancels the transaction. A crash leaves Artemis to detect the broken connection. The last two can lead to redelivery.</p>
      <h2>Follow the IDs</h2>
      <ol><li>The business ID identifies the order. The JMS message ID identifies its envelope. The attempt number counts deliveries of that envelope.</li>
      <li>Two healthy orders commit. The worker rolls back order 2 three times. This makes five receives.</li>
      <li>In this lab, the third failure moves the message to a dead letter queue (DLQ). Inspect the failed message there.</li>
      <li>Change the invalid priority to standard in the message body and the message property. Replay it once.</li>
      <li>The repaired order keeps its business ID. It travels in a new envelope. Its first delivery succeeds. Both queues are now empty.</li></ol>`,
    proof: `<p class="label">Recorded · Java lab · S05 and S06</p>
      <p>Two separate runs show what happened after a rollback and a deliberate crash. The second delivery had JMSRedelivered=true in both runs.</p>
      <pre>ack-demo    1 ROLLBACK   2 COMMIT
crash-demo  1 CRASH      2 COMMIT</pre>
      <p>In the next run, each row represents a delivery. We shortened the business IDs to order numbers and the technical IDs to M1 through M4.</p>
      <pre>Order   Message   Try   Result
1       M1        1     COMMIT
2       M2        1     ROLLBACK
3       M3        1     COMMIT
2       M2        2     ROLLBACK
2       M2        3     ROLLBACK

DLQ visible=1 · Repair and replay
2       M4        1     COMMIT
DLQ visible=0 · Queue visible=0</pre>
      <h3>In LabMain.java</h3><pre>session.rollback();</pre>
      <p>The worker cancels a failed delivery. Later the repair tool sends the corrected message and commits the transaction that removes the original from the DLQ.</p>
      <pre>output.send(repaired);
session.commit();</pre>`,
  },
};

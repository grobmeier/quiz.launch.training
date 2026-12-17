// The only saved data is a short list of valid choices. Rebuild all counts on load.
export const first = { step: 'predict', sent: [], waiting: [], alice: [], bob: [], running: [] };
export const order = 'Q-01';
const batch = Array.from({ length: 10 }, (_, i) => 'A' + String(i + 1).padStart(2, '0'));
const extra = ['B01', 'B02', 'B03'];

export const actions = {
  predict: { queue: 'In the queue', shop: 'At the shop', lost: 'It disappears' },
  send: { send: 'Send one order' },
  waiting: { start: 'Start Alice' },
  delivery: { retry: 'Someone can try again', gone: 'The order is gone' },
  decide: { stop: 'Stop before commit', commit: 'Commit' },
  stopped: { detect: 'Detect disconnect' },
  returned: { bob: 'Start Bob' },
  second: { commit: 'Commit' },
  done: { next: 'Try two workers', replay: 'Replay one order' },
  team: { startBoth: 'Start both workers' },
  ready: { sendTen: 'Send ten orders' },
  shared: { pause: 'Stop both workers', split: 'Try a different split' },
  paused: { sendThree: 'Send three more' },
  backlog: { drain: 'Let Alice finish all three' },
  finished: { replay: 'Replay one order', next: 'Replay two workers' },
};

export function advance(s, action) {
  if (typeof action !== 'string' || !Object.hasOwn(actions[s.step], action)) throw new Error('Invalid queue action');
  switch (action) {
    case 'queue': case 'shop': case 'lost':
      return { ...s, step: 'send', prediction: action };
    case 'send':
      return { ...s, step: 'waiting', sent: [order], waiting: [order] };
    case 'start':
      return { ...s, step: 'delivery', running: ['Alice'], waiting: [], holder: 'Alice', attempt: 1 };
    case 'retry': case 'gone':
      return { ...s, step: 'decide', prediction: action };
    case 'stop':
      return { ...s, step: 'stopped', running: [] };
    case 'detect':
      return { ...s, step: 'returned', holder: null, waiting: [order] };
    case 'bob':
      return { ...s, step: 'second', running: ['Bob'], holder: 'Bob', waiting: [], attempt: 2 };
    case 'commit':
      return { ...s, step: 'done', holder: null, running: [], [s.holder.toLowerCase()]: [order] };
    case 'replay':
      return first;
    case 'next':
      return { ...first, step: 'team', team: true };
    case 'startBoth':
      return { ...s, step: 'ready', running: ['Alice', 'Bob'] };
    case 'sendTen': case 'split': {
      // The recorded run alternated. The alternative is a simulated schedule.
      const uneven = action === 'split' && !s.uneven;
      const toAlice = i => uneven ? i % 3 !== 1 : i % 2 === 0;
      return { ...s, step: 'shared', sent: batch, uneven,
        alice: batch.filter((_, i) => toAlice(i)), bob: batch.filter((_, i) => !toAlice(i)) };
    }
    case 'pause':
      return { ...s, step: 'paused', running: [] };
    case 'sendThree':
      return { ...s, step: 'backlog', sent: [...batch, ...extra], waiting: extra };
    case 'drain':
      return { ...s, step: 'finished', waiting: [], alice: [...s.alice, ...s.waiting] };
  }
}

export function compare(s) {
  const committed = [...s.alice, ...s.bob];
  const unique = new Set(committed);
  const missing = s.sent.filter(id => !unique.has(id));
  return { missing, duplicates: committed.length - unique.size,
    matches: !missing.length && s.sent.length === committed.length && unique.size === committed.length };
}

export function restore(history) {
  if (!Array.isArray(history) || history.length > 20) throw new Error('Invalid queue history');
  return history.reduce(advance, first);
}

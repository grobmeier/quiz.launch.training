import { lessons } from './lessons.js';
import { reference } from './reference.js';
import { actions, first, advance, compare, restore } from './queue.js';

const byId = id => document.getElementById(id);
const storageKey = 'artemis-queue-v1';
let history = [];
let state = first;
function lesson(s) {
  const who = s.attempt === 2 ? 'Bob' : 'Alice';
  const guess = actions.predict[s.prediction] || actions.delivery[s.prediction];
  switch (s.step) {
    case 'predict': return ['Predict', 'Where will an order wait if both workers are away?', 'Pick an answer. Then send a message from the shop to find out.'];
    case 'send': return ['Try it', 'Send the first order', 'Your prediction was “' + guess + '”. The shop is the producer. It sends a message with the business ID Q-01.'];
    case 'waiting': return ['Observe', 'Q-01 is waiting in the queue', (s.prediction === 'queue' ? 'You predicted it. ' : 'The broker accepted the message even with both workers away. ') + 'Start Alice, the first consumer. A consumer takes a job from the tray.'];
    case 'delivery': return ['Predict', 'What if Alice stops before she commits?', 'Alice holds Q-01. The tray looks empty, but the job is still open. A commit tells Artemis that the worker has finished this delivery.'];
    case 'decide': return ['Choose an ending', 'What should Alice do?', 'You predicted “' + guess + '” if she stops. Try stopping her or let her confirm the delivery. You can replay either ending.'];
    case 'stopped': return ['Look closely', 'Alice has stopped. The delivery is still open.', 'Artemis needs time to notice a lost connection. Advance the simulation to the moment the broker detects it.'];
    case 'returned': return ['Observe', 'Q-01 is back in the tray', (s.prediction === 'retry' ? 'You predicted it. ' : '') + 'Alice never committed. The broker released the job. Start Bob and check the ID.'];
    case 'second': return ['Redelivery', 'Same ID, second attempt', 'Bob received Q-01. The shop sent only one message. A second delivery gives another worker a chance to finish it.'];
    case 'done': return ['One order complete', who + ' committed Q-01', s.attempt === 2 ? 'Two attempts, one commit. Open the recorded run below to compare the IDs.' : 'One attempt, one commit. Replay and stop Alice before commit to see what Bob receives.'];
    case 'team': return ['New queue', 'Can two workers share one tray?', 'Start Alice and Bob on a fresh queue. These competing consumers take jobs from the same place.'];
    case 'ready': return ['Predict', 'Will each worker receive all ten orders?', 'Both workers are ready. Send a batch and see the result after they finish.'];
    case 'shared': return ['Compare IDs', 'Ten orders, ten commits', 'Each ID appears on one worker’s list. Try a different split to see why the workers do not need equal totals.'];
    case 'paused': return ['Predict', 'Both workers have stopped', 'All ten orders are complete. How many messages will wait if you send three more?'];
    case 'backlog': return ['Observe', 'Three new orders are waiting', 'B01, B02 and B03 have no worker yet. This pile of waiting work is called a backlog. Bring Alice back to clear it.'];
    case 'finished': return ['Station complete', 'All 13 IDs match', 'An empty tray can mean work is still in progress. Here you also have a commit for every ID. Try explaining that difference in your own words.'];
  }
}

function showLedger(s) {
  const ledger = byId('ledger');
  ledger.hidden = !s.team || !s.sent.length;
  if (ledger.hidden) return;
  ledger.replaceChildren();
  const result = compare(s);
  for (const [label, ids] of [['Sent', s.sent], ['Alice', s.alice], ['Bob', s.bob], ['Waiting', s.waiting]]) {
    const row = document.createElement('p');
    const title = document.createElement('b');
    title.textContent = label;
    const list = document.createElement('code');
    list.textContent = ids.join(' ') || '—';
    row.append(title, list);
    ledger.append(row);
  }
  ledger.append(result.matches ? 'Every sent ID committed once.' :
    result.missing.length + ' IDs still need a commit. Duplicate commits: ' + result.duplicates + '.');
}

function render(s) {
  byId('lab').hidden = false;
  document.querySelectorAll('.phases span').forEach((el, i) => {
    if (i === Number(!!s.team)) el.setAttribute('aria-current', 'step');
    else el.removeAttribute('aria-current');
  });
  byId('sent').textContent = s.sent.length + ' sent';
  byId('boxes').replaceChildren(...s.waiting.map(id => {
    const box = document.createElement('span');
    box.className = 'box';
    box.textContent = id;
    return box;
  }));
  byId('trayText').textContent = s.waiting.length ? s.waiting.length + ' waiting' : 'Empty';
  const descriptions = [];
  for (const name of ['Alice', 'Bob']) {
    const id = name.toLowerCase();
    const card = byId(id);
    const holding = name === s.holder;
    const active = s.running.includes(name);
    card.classList.toggle('holding', holding);
    card.classList.toggle('active', active);
    const status = holding ? (active ? 'Q-01 · Attempt ' + s.attempt : 'Stopped · Q-01 open')
      : (active ? 'Ready' : 'Stopped') + (s[id].length ? ' · ' + s[id].length + ' committed' : '');
    card.querySelector('small').textContent = status;
    descriptions.push(name + ' ' + status);
  }
  byId('description').textContent = 'Shop sent ' + s.sent.length + '. Queue ' + (s.waiting.join(', ') || 'empty') + '. ' + descriptions.join('. ');
  byId('counts').replaceChildren(...[
    [s.waiting.length, 'waiting'], [Number(!!s.holder), 'in delivery'], [s.alice.length + s.bob.length, 'committed'],
  ].map(([count, label]) => {
    const item = document.createElement('span');
    const n = document.createElement('b');
    n.textContent = count;
    item.append(n, ' ' + label);
    return item;
  }));
  const [kind, question, hint] = lesson(s);
  byId('kind').textContent = kind;
  byId('question').textContent = question;
  byId('hint').textContent = hint;
  byId('choices').replaceChildren(...Object.entries(actions[s.step]).map(([action, label], index) => {
    const button = document.createElement('button');
    button.setAttribute('aria-describedby', 'question hint counts description');
    if (!index && kind !== 'Predict') button.className = 'primary';
    button.textContent = label;
    button.addEventListener('click', () => {
      state = advance(s, action);
      if (action === 'replay') history = [];
      else if (action === 'next' && s.step === 'finished') history = history.slice(0, history.indexOf('next') + 1);
      else if (action === 'split' && history.at(-1) === 'split') history.pop();
      else history.push(action);
      update();
    });
    return button;
  }));
  showLedger(s);
}

const savedSteps = { events: 'start', recovery: 'start' };
const stationKeys = ['queues', 'events', 'recovery'];
let current;
const original = {
  title: document.querySelector('h1').textContent,
  intro: document.querySelector('.intro').textContent,
  proof: document.querySelector('#proof .inside').innerHTML,
  guide: document.querySelector('#guide .inside').innerHTML,
  phases: ['One order', 'Two workers'],
  route: 'queues',
};
const keyFor = name => 'artemis-' + name + '-v1';

function renderLesson() {
  const section = lessons[current];
  const [snapshot, kind, question, hint, choices] = section[savedSteps[current]];
  const board = byId('board');
  board.replaceChildren();
  const caption = document.createElement('b');
  caption.textContent = snapshot.caption;
  board.append(caption);
  for (const [badge, title, status, value, style] of snapshot.rows) {
    const row = document.createElement('div');
    row.className = 'ticket ' + style;
    for (const [tag, text] of [['i', badge], ['b', title], ['span', status], ['code', value]]) {
      const field = document.createElement(tag);
      field.textContent = text;
      if (tag === 'i') field.setAttribute('aria-hidden', 'true');
      row.append(field);
    }
    board.append(row);
  }
  byId('counts').replaceChildren(...snapshot.counts.map(([n, label]) => {
    const count = document.createElement('span');
    count.textContent = n + ' ' + label;
    return count;
  }));
  document.querySelectorAll('.phases span').forEach((el, i) => {
    if (i === snapshot.phase) el.setAttribute('aria-current', 'step');
    else el.removeAttribute('aria-current');
  });
  byId('kind').textContent = kind;
  byId('question').textContent = question;
  byId('hint').textContent = hint;
  byId('choices').replaceChildren(...Object.entries(choices).map(([step, label], i) => {
    const button = document.createElement('button');
    button.textContent = label;
    if (!i && kind !== 'Predict') button.className = 'primary';
    button.setAttribute('aria-describedby', 'question hint counts board');
    button.onclick = () => {
      savedSteps[current] = step;
      update();
    };
    return button;
  }));
}

function update(focus = true, persist = true) {
  const queue = current === 'queues';
  if (persist) {
    try {
      localStorage.setItem(queue ? storageKey : keyFor(current), queue ? JSON.stringify(history) : savedSteps[current]);
      byId('progress').textContent = 'Step saved in this browser.';
    } catch {
      byId('progress').textContent = 'Storage unavailable. Keep this tab open to retain your step.';
    }
  }
  if (queue) render(state);
  else renderLesson();
  const go = byId('continue');
  go.hidden = queue ? state.step !== 'finished' : current !== 'events' || savedSteps.events !== 'complete';
  go.href = queue ? '#events' : '#recovery';
  go.textContent = queue ? 'Continue to Station 2 · Events →' : 'Continue to Station 3 · Recovery →';
  if (!focus) return;
  byId('choices').firstElementChild.focus({ preventScroll: true });
  byId('choices').scrollIntoView({ block: 'nearest' });
}

function openStation() {
  const target = location.hash.slice(1);
  current = stationKeys.includes(target) ? target : 'queues';
  const queue = current === 'queues';
  const data = queue ? original : reference[current];
  const number = stationKeys.indexOf(current) + 1;
  document.title = data.title + ' · Station ' + number + ' · Apache Artemis Lab';
  document.querySelector('h1').textContent = data.title;
  document.querySelector('.intro').textContent = data.intro;
  document.querySelectorAll('nav a').forEach((a, i) => {
    if (number === i + 1) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  document.querySelectorAll('.phases span').forEach((span, i) => {
    span.textContent = (i + 1) + '  ' + data.phases[i];
  });
  document.querySelectorAll('details').forEach(el => {
    el.open = false;
    el.querySelector('.inside').innerHTML = data[el.id];
  });
  const java = document.querySelector('footer .online');
  java.href = '../../' + data.route + '/';
  java.textContent = 'Run Station ' + number + ' with Java ↗';
  byId('lab').hidden = false;
  byId('lab').setAttribute('aria-label', data.title);
  document.querySelector('.scene').hidden = !queue;
  byId('board').hidden = queue;
  byId('description').textContent = '';
  byId('ledger').hidden = true;
  let valid = true;
  try {
    if (queue) {
      const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
      state = restore(saved);
      history = saved;
    } else {
      const saved = localStorage.getItem(keyFor(current)) || 'start';
      if (!Object.hasOwn(lessons[current], saved)) throw new Error('Invalid station step');
      savedSteps[current] = saved;
    }
  } catch {
    valid = false;
    byId('progress').textContent = 'Storage unavailable or unreadable. Keep this tab open to retain your step.';
  }
  update(false, valid);
}
byId('reset').onclick = () => {
  if (current === 'queues') {
    state = first;
    history = [];
  } else savedSteps[current] = 'start';
  update();
};
window.addEventListener('hashchange', () => {
  openStation();
  window.scrollTo(0, 0);
  document.querySelector('h1').focus({ preventScroll: true });
});
openStation();

let closed;
window.addEventListener('beforeprint', () => {
  closed = document.querySelectorAll('details:not([open])');
  closed.forEach(el => { el.open = true; });
});
window.addEventListener('afterprint', () => closed?.forEach(el => { el.open = false; }));
byId('print').onclick = () => window.print();
byId('reset').disabled = false;
byId('print').disabled = false;

const save = byId('save');
const notice = byId('offline');
function verify(worker, command) {
  return new Promise(resolve => {
    const channel = new MessageChannel();
    const timer = setTimeout(() => resolve(false), 12000);
    channel.port1.onmessage = event => {
      clearTimeout(timer);
      resolve(event.data === true);
    };
    worker.postMessage(command, [channel.port2]);
  });
}
async function offline(download) {
  save.disabled = true;
  const label = save.querySelector('span');
  if (download) label.textContent = 'Saving…';
  let ready = false;
  try {
    const scope = new URL('./', location.href).href;
    const reg = download ? await navigator.serviceWorker.register('./worker.js', { updateViaCache: 'none' })
      : await navigator.serviceWorker.getRegistration(scope);
    if (!reg || reg.scope !== scope) return;
    const worker = reg.installing || reg.waiting;
    if (worker) await new Promise((resolve, reject) => {
      const check = () => {
        if (worker.state === 'activated') resolve();
        if (worker.state === 'redundant') reject(new Error('Incomplete download'));
      };
      worker.addEventListener('statechange', check);
      check();
    });
    if (!reg.active) return;
    ready = await verify(reg.active, 'check');
    if (!ready && download) ready = await verify(reg.active, 'repair');
  } catch {
    ready = false;
  } finally {
    save.disabled = false;
    save.classList.toggle('ready', ready);
    label.textContent = ready ? 'Ready offline' : 'Save offline';
    notice.textContent = ready ? 'All three stations are saved. Bookmark this page and reopen it in the same browser. Clearing site data removes the copy.'
      : download ? 'Could not save. Check your connection and site storage, then try again. You can also save a PDF below.' : '';
  }
}
save.onclick = () => offline(true);
if (location.protocol === 'file:') {
  save.hidden = true;
  document.querySelectorAll('.online').forEach(a => { a.hidden = true; });
  notice.textContent = 'Offline review copy · Open this file in a browser with JavaScript enabled.';
} else if ('serviceWorker' in navigator) {
  offline(false);
} else {
  save.hidden = true;
  notice.textContent = 'Offline saving needs a secure connection and browser storage. You can also save a PDF below.';
}

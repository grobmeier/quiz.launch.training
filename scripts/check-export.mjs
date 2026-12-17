import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { stations, lab } from '../src/app/labs/content/index.mjs';
import { catalogue } from '../src/app/exams-data/catalogue.js';
const root = new URL('../out/', import.meta.url).pathname;
const paths = ['', 'quizzes/', 'labs/', 'labs/langchain-on-the-train/', 'labs/artemis-messaging/', 'labs/artemis-messaging/print/', ...stations.map((s) => `labs/artemis-messaging/${s.id}/`)];
for (const { exam } of catalogue) paths.push(`exams/${exam}/`);
const escapeHtml = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
assert.equal(paths.filter((p) => p.startsWith('exams/')).length, 10, 'Preserve all ten existing exams');
for (const path of paths) {
  const html = readFileSync(join(root,path,'index.html'),'utf8');
  assert.match(html, /<html lang="en"/);
  assert.match(html, /Main navigation/);
  const trackers = html.match(/<script\b[^>]*src="https:\/\/analytics\.grobmeier\.de\/js\/plausible\.js"[^>]*>/g) || [];
  assert.equal(trackers.length, 1, `Exactly one shared Plausible tracker on ${path || '/'}`);
  assert.match(trackers[0], /data-domain="grobmeier\.solutions"/, `Shared analytics site ID on ${path || '/'}`);
  assert.match(trackers[0], /\bdefer(?:=|\s|>)/);
}
for (const quiz of catalogue) {
  const path = `exams/${quiz.exam}/`;
  const html = readFileSync(join(root, path, 'index.html'), 'utf8');
  assert.ok(html.includes(`<title>${escapeHtml(quiz.title)} quiz | Launch Training</title>`), `Quiz title for ${path}`);
  assert.ok(html.includes(`<meta name="description" content="${escapeHtml(quiz.shortDescription)}"`), `Quiz description for ${path}`);
  assert.deepEqual([...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map((match) => match[1]),
    [`https://quiz.grobmeier.solutions/${path}`], `One canonical for ${path}`);
  assert.ok(html.includes(`<h1>${escapeHtml(quiz.title)}</h1>`), `Visible pre-rendered quiz title for ${path}`);
  assert.ok(html.includes(escapeHtml(quiz.fullDescription)), `Visible pre-rendered quiz introduction for ${path}`);
}
const home = readFileSync(join(root,'index.html'),'utf8');
assert.match(home, /Learning hub/);
assert.match(home, /Featured lab/);
assert.match(home, /What would you like to practise/);
assert.equal((home.match(/<article/g) || []).length, 12, 'SSR catalogue includes both labs and ten existing quizzes');
const quizzes = readFileSync(join(root,'quizzes/index.html'),'utf8');
assert.equal((quizzes.match(/<article/g) || []).length, 10, 'Quizzes route initially includes the ten quizzes');
const overview = readFileSync(join(root,'labs/artemis-messaging/index.html'),'utf8');
assert.ok(overview.includes(lab.accessNote));
const explorer = 'labs/artemis-messaging/queues/explore/';
const explorerLink = 'href="/' + explorer + 'index.html"';
assert.ok(overview.includes(explorerLink));
for (const asset of ['index.html', 'station.js', 'station.css', 'queue.js', 'lessons.js', 'reference.js', 'worker.js']) {
  const contents = readFileSync(join(root, explorer, asset), 'utf8');
  assert.ok(contents.length && !/https?:\/\//i.test(contents), 'Standalone local asset: ' + asset);
}
for (const s of stations) {
  const html = readFileSync(join(root,`labs/artemis-messaging/${s.id}/index.html`),'utf8');
  const section = ['', '', '#events', '#recovery'][s.number];
  assert.ok(html.includes('href="/' + explorer + 'index.html' + section + '"'));
  assert.ok(html.includes(s.title));
  assert.equal((html.match(/<legend>/g) || []).length, 3);
  assert.equal((html.match(/<summary>Hint /g) || []).length, 2);
}
const print = readFileSync(join(root,'labs/artemis-messaging/print/index.html'),'utf8');
assert.equal((print.match(/<summary>Hint /g) || []).length, 6);
assert.equal((print.match(/<details open=""/g) || []).length, 7, 'Print expands hints and local reset instructions');
function audit(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir,name);
    if (statSync(path).isDirectory()) { assert.ok(!['solutions','runtime','process-logs'].includes(name)); audit(path); continue; }
    assert.ok(!/\.(?:java|jar|zip|p12|jks|pem|key|log)$/.test(name), `Java/runtime artifact in static export: ${name}`);
    if (/\.(?:html|js|json|txt|md)$/.test(name)) {
      const text=readFileSync(path,'utf8');
      assert.ok(!text.includes('package de.jumpstart;'), `Java source in static export: ${name}`);
      assert.ok(!/class [A-F]Solution\b/.test(text), `Worked solution in ${name}`);
      assert.ok(!/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/.test(text), `Private key in ${name}`);
    }
  }
}
audit(root);
console.log(`Verified ${paths.length} direct static routes, three offline Artemis stations, worksheet and public export boundary.`);

const trainPath = '/labs/langchain-on-the-train/';
const trainHtml = readFileSync(join(root,trainPath,'index.html'),'utf8');
const worker = readFileSync(join(root,trainPath,'worker.js'),'utf8');
const files = JSON.parse(worker.match(/^const files=(\[.*\]),version=/)[1]).map(([url]) => url);
for (const url of [trainPath, trainPath+'course.pdf', '/icons/launch-training-logo.svg']) assert.ok(files.includes(url));
assert.ok(files.some(url => url.endsWith('.css')) && files.some(url => url.endsWith('.js')));
assert.ok(files.every(url => url.startsWith(trainPath) || url.startsWith('/_next/static/') || url === '/icons/launch-training-logo.svg' || url === '/favicon.ico'));
assert.ok(trainHtml.includes('Save for offline use'));
assert.ok(readFileSync(join(root,trainPath,'course.pdf')).subarray(0,5).toString()==='%PDF-');
assert.ok(readFileSync(join(root,'labs/index.html'),'utf8').includes(trainPath));
assert.ok(home.includes(trainPath));

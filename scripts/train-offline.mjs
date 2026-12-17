import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

const route = "/labs/langchain-on-the-train/";
const html = readFileSync("out" + route + "index.html", "utf8");
const urls = new Set([
  route,
  route + "course.pdf",
  "/icons/launch-training-logo.svg",
  "/favicon.ico",
]);
for (const [, url] of html.matchAll(
  /(?:src|href)="(\/_next\/static\/[^"?]+\.(?:js|css))"/g,
))
  urls.add(url);
const files = Array.from(urls, (url) => {
  const bytes = readFileSync("out" + url + (url === route ? "index.html" : ""));
  return [url, "sha256-" + createHash("sha256").update(bytes).digest("base64")];
});
const version =
  "train-lab-" +
  createHash("sha256").update(JSON.stringify(files)).digest("hex");
const template = readFileSync("scripts/train-worker.js", "utf8");
writeFileSync(
  "out" + route + "worker.js",
  `const files=${JSON.stringify(files)},version="${version}";\n${template}`,
);
console.log("Offline course:", files.length, "files");

const artemis = 'out/labs/artemis-messaging/queues/explore/';
const assets = ['index.html', 'station.css', 'queue.js', 'station.js', 'lessons.js', 'reference.js'];
const manifest = assets.map(name => [
  name, 'sha256-' + createHash('sha256').update(readFileSync(artemis + name)).digest('base64'),
]);
const signature = createHash('sha256').update(JSON.stringify(manifest)).digest('hex');
const worker = readFileSync('scripts/artemis-worker.js', 'utf8');
writeFileSync(artemis + 'worker.js', `const files=${JSON.stringify(manifest)},version="artemis-queue-${signature}";\n${worker}`);
console.log('Offline Artemis stations:', assets.length, 'files');

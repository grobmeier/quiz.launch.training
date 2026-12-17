// Emit a standalone print document using the same examples as the interactive lab.
import { lessons } from "../src/app/labs/langchain-on-the-train/lessons.mjs";
import { terms } from "../src/app/labs/langchain-on-the-train/terms.mjs";
import {
  activities,
  stationFor,
  stations,
  versions,
  kind,
  checks,
  examples,
  ruleCode,
} from "../src/app/labs/langchain-on-the-train/activities.mjs";

const escape = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const prose = (s) =>
  escape(s)
    .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .split("\n")
    .filter(Boolean)
    .map((t) => "<p>" + t + "</p>")
    .join("");
const pages = [];
function page(label, body) {
  pages.push(
    `<section><header>LAUNCH TRAINING &nbsp; / &nbsp; ${label}</header><main>${body}</main><footer>LANGCHAIN ON THE TRAIN <span>${pages.length + 1}</span></footer></section>`,
  );
}
page(
  "FIELD GUIDE",
  `<h1>LangChain<br>on the train</h1>
<p class="lead">The board says 9. The assistant says 4.<br>Can you catch the mistake before the train leaves?</p>
<div class="board">DEPARTURES <span>PLATFORM</span><hr>T7 <span>04</span><hr>T8 <span>09</span></div>
<p>Cover the last step of each example. Predict the result. Uncover it and explain what happened. Each lesson has a second page with annotated Python and a saved run. All train data is fictional.</p>
${stations.map(({ title, start }, i) => `<a href="#lesson${start}"><b>0${i + 1} &nbsp; ${title}</b><span>p. ${start * 2}</span></a>`).join("")}
<a href="#terms"><b>Glossary</b><span>p. 34</span></a>
<p>Take the first two stations for a shorter trip. Read the other two to build a safer passenger display. Use the glossary when you meet a new term.</p>
<small>${versions}</small>`,
);
lessons.forEach((l, i) => {
  const n = i + 1,
    a = activities[i],
    label = "Station " + (stationFor(n) + 1) + " &nbsp; / &nbsp; Lesson " + n;
  const cases =
    n === 16
      ? examples.map(([name, ms, expected = "Check board"]) => [
          name,
          ms.map((m) => m.role + " " + m.text).join(", ") || "Empty",
          expected,
        ])
      : a.cases;
  page(
    label,
    `<h2 id="lesson${n}">${l.title}</h2>${prose(l.intro + "\n\n" + l.text)}
 <aside><b>${a.prompt}</b><small>${kind(n)} · worked examples</small>
 ${cases.map(([name, ...steps]) => `<p><b>${name}</b> &nbsp; ${escape(steps.join(" → "))}</p>`).join("")}</aside>
 <h3>${a.check}</h3><p>${a.choices.join(" &nbsp; / &nbsp; ")}</p>
 <p><b>${a.choices[a.correct]}.</b> ${a.reason}</p>`,
  );
  page(
    label + " &nbsp; / &nbsp; Python",
    `<h2>Python beside you</h2>${prose(l.python)}
 <small>Python excerpts · imports can refer to helpers from other lessons</small>
 ${(n === 16 ? [...l.code, ruleCode(checks.map(() => true))] : l.code).map((c) => `<pre>${escape(c)}</pre>`).join("")}
 <h3>Recorded output ${n === 16 ? "· starter rule" : ""}</h3><pre class="result">${escape(l.output)}</pre>
 <h3>${l.question}</h3>${prose(l.answer)}`,
  );
});
for (let i = 0; i < terms.length; i += 13)
  page(
    "Reference",
    `<h2 id="terms${i || ""}">Glossary · ${terms[i][0]} onwards</h2>` +
      terms
        .slice(i, i + 13)
        .map(
          ([name, description]) =>
            `<p class="term"><b>${name}</b> · ${description}</p>`,
        )
        .join(""),
  );
console.log(`<!doctype html><html lang="en"><meta charset="utf-8"><title>LangChain on the train</title>
<style>
@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;color:#11384d;font:17px/1.42 Arial}
section{height:296mm;padding:15mm 17mm;break-after:page;position:relative}section:last-child{break-after:auto}
header,footer,small{font-size:13px;font-weight:700;color:#276774;letter-spacing:1px;text-transform:uppercase;display:block}
header{border-top:5px solid #347a76;padding:12px 0 16px}footer{position:absolute;left:17mm;right:17mm;bottom:12mm;border-top:1px solid #a1c9ca;padding-top:8px}
h1{font-size:4em;line-height:1;margin:.3em 0;letter-spacing:-.05em}h2{font-size:2em;line-height:1.13;margin:0 0 .45em}
h3{font-size:1.1em;margin:1em 0 .4em}p{margin:0 0 .62em}a{display:block;color:#076994;text-decoration:none;padding:10px 0;border-top:1px solid #b5cfd7}a:last-of-type{margin-bottom:1em}
aside,.result{background:#e8f4f4;color:#123b51;padding:1em;margin:1em 0;border-left:5px solid #317574}
aside p{margin:.5em 0 0} pre,.board{padding:1em;color:white;background:#10394f;border-radius:4px;white-space:pre-wrap;overflow-wrap:anywhere;font: .85em/1.26 Menlo,monospace}
.board{font-size:1.25em;letter-spacing:2px;margin:1em 0;color:#ffdc76}hr{border:0;border-bottom:1px solid #68888d}
span{float:right}code{font: .92em Menlo,monospace;color:#006280}.lead{font-size:1.36em}.term{border-top:1px solid #b5cfd7;padding-top:.45em}
</style><body>${pages.join("")}
<script>for(const el of document.querySelectorAll("main")){let size=el.querySelector("pre")?16:17;el.style.fontSize=size+"px";while(el.getBoundingClientRect().bottom+115>el.nextElementSibling.getBoundingClientRect().top&&size>9){size-=0.2;el.style.fontSize=size+"px"}}</script></body></html>`);

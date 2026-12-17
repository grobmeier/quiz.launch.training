"use client";
import { useEffect, useRef, useState } from "react";
import { lessons } from "./lessons.mjs";
import { stations, stationFor, versions, checks } from "./activities.mjs";
import { terms } from "./terms.mjs";
import { Experiment } from "./Experiment";
import { Offline } from "./Offline";
import s from "./train.module.scss";

const key = "launch-training:langchain:1";
const initial = { done: [], last: 0, rules: checks.map(() => false) };
const num = (n) => String(n).padStart(2, "0");
const link = (n) => (n ? "#lesson-" + num(n) : "#route");

function Prose({ text }) {
  return text
    .split("\n")
    .filter(Boolean)
    .map((line, i) => (
      <p key={i}>
        {line
          .split(/(\*\*.+?\*\*|`[^`]+`)/g)
          .map((part, j) =>
            part.startsWith("**") ? (
              <strong key={j}>{part.slice(2, -2)}</strong>
            ) : part.startsWith("`") ? (
              <code key={j}>{part.slice(1, -1)}</code>
            ) : (
              part
            ),
          )}
      </p>
    ));
}

function Board() {
  return (
    <div className={s.board}>
      <div>
        Departures <span>Platform</span>
      </div>
      <div>
        T7 <strong>04</strong>
      </div>
      <div>
        T8 <strong>09</strong>
      </div>
      <small>Fictional timetable</small>
    </div>
  );
}
function Reference() {
  return (
    <>
      <details>
        <summary>Glossary · 76 terms</summary>
        <dl>
          {terms.map(([term, text]) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </details>
      <details>
        <summary>Beyond the desk · tools and service design</summary>
        <h3>How does a service become a tool?</h3>
        <p>
          An API defines how to ask a service for data. An SDK packages calls
          for a language. MCP gives clients a common protocol for discovering
          and calling tools. Either route still needs permissions at the
          service.
        </p>
        <h3>How can you investigate a wrong answer?</h3>
        <p>
          LangSmith can collect traces and compare runs against a dataset. This
          lab keeps its checks in your browser. For a real service, record
          timing, retries and source versions. Keep private content out of logs.
        </p>
        <h3>Would you delegate?</h3>
        <p>
          Deep Agents adds support for planning, files and specialist agents.
          One agent could find trains while another compares hotels. Give each a
          budget and require evidence. Compare with a fixed workflow before
          adding the extra calls.
        </p>
        <h3>Try a second desk</h3>
        <p>
          A passenger asks whether T8 permits bikes. You know its platform and
          where bikes go. Neither fact proves permission. Which policy would you
          retrieve? What would you say if the notice had expired?
        </p>
      </details>
    </>
  );
}

export default function Course() {
  const [n, setN] = useState(0);
  const [progress, setProgress] = useState(initial);
  const [local, setLocal] = useState(true);
  const [ready, setReady] = useState(false);
  const heading = useRef(null);
  useEffect(() => {
    function navigate() {
      if (location.hash === "#main-content") return;
      const id = lessons.findIndex((_, i) => link(i + 1) === location.hash) + 1;
      setN(id);
      if (id) setProgress((p) => ({ ...p, last: id }));
      if (location.hash)
        requestAnimationFrame(() => {
          heading.current?.focus({ preventScroll: true });
          window.scrollTo(0, 0);
        });
    }
    // Read browser state only after the static overview hydrates.
    const init = requestAnimationFrame(() => {
      try {
        const saved = JSON.parse(localStorage.getItem(key));
        if (
          saved &&
          Array.isArray(saved.done) &&
          Array.isArray(saved.rules) &&
          saved.rules.length === checks.length
        )
          setProgress({
            done: lessons
              .map((_, i) => i + 1)
              .filter((id) => saved.done.includes(id)),
            last: lessons[saved.last - 1] ? Number(saved.last) : 0,
            rules: saved.rules.map(Boolean),
          });
      } catch {
        setLocal(false);
      }
      setReady(true);
      navigate();
    });
    window.addEventListener("hashchange", navigate);
    return () => {
      cancelAnimationFrame(init);
      window.removeEventListener("hashchange", navigate);
    };
  }, []);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem(key, JSON.stringify(progress));
      } catch {
        queueMicrotask(() => setLocal(false));
      }
  }, [progress, ready]);
  const { last, done, rules } = progress;
  const current = lessons[n - 1];
  const station = stationFor(n);
  const next = lessons.findIndex((_, i) => !done.includes(i + 1)) + 1;
  const resume = last && !done.includes(last) ? last : next;
  const complete = () =>
    setProgress((p) =>
      p.done.includes(n) ? p : { ...p, done: [...p.done, n] },
    );
  return (
    <main id="main-content" tabIndex={-1} className={s.main}>
      <div className={s.bar}>
        <a href={n ? link(0) : "/labs/"}>← {n ? "All lessons" : "All labs"}</a>
        <span>{done.length} / 16 complete</span>
      </div>
      {!local && (
        <p role="status">
          Storage is unavailable. Progress lasts only while this page stays
          open.
        </p>
      )}
      {n === 0 ? (
        <>
          <div className={s.hero}>
            <div>
              <p className={s.kicker}>Python for beginners · Guided lab</p>
              <h1 ref={heading} tabIndex={-1}>
                LangChain <br />
                <em>on the train</em>
              </h1>
              <p>
                A passenger asks for a platform. The tool says 9. The assistant
                says 4. Can you find the mistake before the train leaves?
              </p>
              <a className={s.primary} href={link(resume || 1)}>
                {!resume
                  ? "Review the journey"
                  : last
                    ? "Continue · Lesson " + num(resume)
                    : "Start with one ticket →"}
              </a>
            </div>
            <Board />
          </div>
          <Offline />
          <h2>Four stations, sixteen lessons</h2>
          <p>
            For a short trip, finish the first two stations. Take the full route
            to fix the display. Each lesson includes Python help. No
            installation or typing required.
          </p>
          <div className={s.route}>
            {stations.map((item, i) => (
              <section key={item.start}>
                <div className={s.kicker}>Station {num(i + 1)}</div>
                <h3>{item.title}</h3>
                <p>{item.focus}</p>
                {lessons.map(
                  ({ title }, j) =>
                    stationFor(j + 1) === i && (
                      <a key={title} href={link(j + 1)}>
                        <b>{num(j + 1)}</b>
                        {title}
                        {done.includes(j + 1) && (
                          <span aria-label="Completed">✓</span>
                        )}
                      </a>
                    ),
                )}
              </section>
            ))}
          </div>
          <p>
            The browser runs small demonstrations and scores your decisions.
            Scripted replies follow fixed cards. Qwen examples replay recorded
            output. The Python examples show how the original experiments
            worked.
          </p>
          <p>{versions}</p>
          <details>
            <summary>Progress on this device</summary>
            <p>
              This browser remembers your last lesson, the steps you finish and
              your display rule. Resetting progress keeps the offline copy.
            </p>
            <button onClick={() => setProgress(initial)}>
              Reset my progress
            </button>
          </details>
        </>
      ) : (
        <article className={s.lesson} key={n}>
          <div className={s.kicker}>
            Station {station + 1} · {stations[station].title} · Lesson {num(n)}
          </div>
          <h1 ref={heading} tabIndex={-1}>
            {current.title}
          </h1>
          <Prose text={current.intro} />
          {n === 1 && <Board />}
          <Prose text={current.text} />
          <Experiment
            n={n}
            rules={rules}
            setRules={(r) => setProgress((p) => ({ ...p, rules: r }))}
          />
          <aside>
            <h3>Python beside you</h3>
            <Prose text={current.python} />
            <details>
              <summary>Read the Python example</summary>
              <p>
                These are excerpts. Imports such as station and local_model
                refer to teaching helpers. The browser does not execute Python.
              </p>
              {current.code.map((code, i) => (
                <pre key={i} tabIndex={0}>
                  {code}
                </pre>
              ))}
            </details>
            <details>
              <summary>Inspect the original run</summary>
              <pre tabIndex={0}>{current.output}</pre>
              <p>{versions}</p>
            </details>
          </aside>
          <details>
            <summary>{current.question}</summary>
            <Prose text={current.answer} />
          </details>
          {n === 7 && (
            <p>
              Short route complete. Can you explain why a successful tool call
              can still lead to a bad reply?
            </p>
          )}
          {n === 16 && (
            <p>
              Final test · Sketch the route from passenger to board and back.
              Which check would you add before showing real departure data?
            </p>
          )}
          <nav className={s.buttons} aria-label="Lesson navigation">
            <a href={link(n - 1)}>← {n === 1 ? "Overview" : "Previous"}</a>
            <a
              className={s.primary}
              href={link(n === 16 ? 0 : n + 1)}
              onClick={complete}
            >
              {n === 16
                ? "Finish and review"
                : done.includes(n)
                  ? "Next lesson →"
                  : "Complete and continue →"}
            </a>
          </nav>
        </article>
      )}
      <Reference />
    </main>
  );
}

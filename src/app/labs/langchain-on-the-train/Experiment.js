import { useState } from "react";
import {
  activities,
  examples,
  checks,
  kind,
  publish,
  ruleCode,
} from "./activities.mjs";
import s from "./train.module.scss";

function Choice({ label, items, selected, choose }) {
  return (
    <div role="group" aria-label={label} className={s.buttons}>
      {items.map((item, i) => (
        <button
          type="button"
          key={item}
          aria-pressed={i === selected}
          onClick={() => choose(i)}
        >
          {item}
        </button>
      ))}
    </div>
  );
}

function Workshop({ rules, setRules }) {
  const results = examples.map(([name, messages, expected = "Check board"]) => {
    const actual = publish(messages, rules);
    return { name, messages, expected, actual, pass: expected === actual };
  });
  const score = results.filter((item) => item.pass).length;
  return (
    <>
      <fieldset>
        <legend>Select the checks to apply before publication</legend>
        {checks.map(([label], i) => (
          <label className={s.toggle} key={label}>
            <input
              type="checkbox"
              checked={rules[i]}
              onChange={() => setRules(rules.map((v, j) => (j === i ? !v : v)))}
            />
            {label}
          </label>
        ))}
      </fieldset>
      <div role="status">
        <h3>{score} / 6 cases passed</h3>
        {score === 6
          ? "All six examples pass. Could the evidence belong to another train?"
          : score === 1
            ? "One lucky match. Inspect the other five cases."
            : "Inspect each failed case. What did the display accept?"}
      </div>
      {results.map(({ name, messages, expected, actual, pass }) => (
        <details key={name}>
          <summary>
            {pass ? "Pass" : "Fix"} · {name} → {actual}
          </summary>
          <p>
            {messages
              .map((m) => m.role + " (" + m.status + ") · " + m.text)
              .join(" → ") || "No messages"}
          </p>
          <p>Expected display · {expected}</p>
        </details>
      ))}
      <p>Python for your rule · the browser evaluates the same checks.</p>
      <pre tabIndex={0}>{ruleCode(rules)}</pre>
      <button onClick={() => setRules(checks.map(() => false))}>
        Restore starter rule
      </button>
    </>
  );
}

export function Experiment({ n, rules, setRules }) {
  const a = activities[n - 1];
  const [option, setOption] = useState(0);
  const [prediction, predict] = useState(null);
  const [count, reveal] = useState(1);
  const [answer, choose] = useState(null);
  const trace = a.cases[option]?.slice(1) ?? [];
  const running = count < trace.length;
  const loop = n === 6;
  return (
    <section className={s.experiment} aria-label="Interactive experiment">
      <div className={s.kicker}>{kind(n)}</div>
      <h3>{a.prompt}</h3>
      {loop && (
        <>
          <Choice
            label="Predict the T8 platform"
            items={["Platform 4", "Platform 9"]}
            selected={prediction}
            choose={predict}
          />
          <p role="status">
            {prediction === 0
              ? "Look again. The row for T8 says 9."
              : prediction === 1
                ? "Yes. Now check the reply against that row."
                : ""}
          </p>
        </>
      )}
      {n === 16 ? (
        <Workshop rules={rules} setRules={setRules} />
      ) : (
        <>
          <Choice
            label="Choose a scenario"
            items={a.cases.map((c) => c[0])}
            selected={option}
            choose={(i) => {
              setOption(i);
              reveal(1);
            }}
          />
          <ol className={s.trace} aria-live="polite">
            {trace.slice(0, count).map((text, i) => (
              <li key={i}>
                {loop && i > 0 && i < 3 ? (
                  <>
                    {text.split("p1")[0]}
                    <mark>p1</mark>
                    {text.split("p1")[1]}
                  </>
                ) : (
                  text
                )}
              </li>
            ))}
          </ol>
          <div className={s.buttons}>
            <button
              className={s.primary}
              onClick={() => reveal(running ? count + 1 : 1)}
            >
              {running ? "Next step →" : "Replay"}
            </button>
            {running && (
              <button onClick={() => reveal(trace.length)}>Reveal all</button>
            )}
            <span>
              {count} of {trace.length}
            </span>
          </div>
          {loop && !running && (
            <>
              {option === 0 ? (
                <p>Now select T8. Keep an eye on the two p1 labels.</p>
              ) : (
                <div>
                  <p>
                    The numbers disagree. Choose a rule for the passenger
                    display.
                  </p>
                  <Choice
                    label="Display rule"
                    items={["Trust the reply", "Require matching text"]}
                    selected={Number(rules[3])}
                    choose={(i) =>
                      setRules(rules.map((v, j) => (j === 3 ? Boolean(i) : v)))
                    }
                  />
                  <p role="status">
                    <strong>
                      Passenger sees · {publish(examples[1][1], rules)}
                    </strong>
                  </p>
                  <p>Your choice carries into lesson 16.</p>
                </div>
              )}
            </>
          )}
        </>
      )}
      <details>
        <summary>Hint</summary>
        <p>{a.hint}</p>
      </details>
      <h3>{a.check}</h3>
      <Choice
        label={a.check}
        items={a.choices}
        selected={answer}
        choose={choose}
      />
      <div role="status">
        {answer !== null && (
          <p>
            <strong>{a.correct === answer ? "Correct." : "Try again."}</strong>{" "}
            {loop && answer === 0
              ? "The request contains T8, exactly as requested."
              : loop && answer === 1
                ? "The tool returned 9, which agrees with the board."
                : a.reason}
          </p>
        )}
      </div>
    </section>
  );
}

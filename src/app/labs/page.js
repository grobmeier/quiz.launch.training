import Link from "next/link";
import { labs } from "../lib/LearningCatalogue.mjs";
import styles from "./ui/labs.module.scss";
export const metadata = {
  title: "Labs | Launch Training",
  description:
    "Guided Java and LangChain labs. Predict, run, break, explain and adapt.",
};
export default function Page() {
  return (
    <main id="main-content" className={styles.main}>
      <p className={styles.eyebrow}>Launch Training</p>
      <h1>Learn by running the experiment.</h1>
      <p className={styles.lead}>
        Make a prediction. Follow the evidence. Change one thing and explain
        what happened.
      </p>
      <section>
        <h2>Available labs</h2>
        <ul className={styles.cards}>
          {labs.map((lab) => (
            <li key={lab.id}>
              <a href={lab.href}>
                <span className={styles.eyebrow}>
                  {lab.device} · {lab.count} stations · {lab.duration}
                </span>
                <h3>{lab.title}</h3>
                <p>{lab.description}</p>
                <span className={styles.action}>Explore the lab →</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
      <Link href="/quizzes/">Browse quizzes →</Link>
    </main>
  );
}

import { lab } from "../labs/content/lab.mjs";
export function quizTopic(exam) {
  if (exam.startsWith("spring-")) return "Spring";
  if (exam.startsWith("sql-")) return "SQL";
  if (exam === "junit") return "Testing";
  return "Java";
}
export const labs = [
  {
    id: lab.id,
    title: lab.title,
    topic: lab.level,
    count: 3,
    device: "Browser or JDK 21",
    duration: lab.duration,
    description:
      "Follow orders through queues, independent subscribers, acknowledgement, retry and dead letters in an offline simulation or with your own Java broker.",
  },
  {
    id: "langchain-on-the-train",
    title: "LangChain on the train",
    topic: "Python for beginners",
    count: 4,
    device: "Browser only",
    duration: "Self-paced",
    description:
      "Trace a passenger’s question through agents, tools and RAG. Fix a wrong platform announcement on your tablet, even offline.",
  },
].map((item) => ({ ...item, kind: "labs", href: `/labs/${item.id}/` }));

export function learningActivities(catalogue) {
  return [
    ...labs,
    ...catalogue.map((item) => ({
      id: item.exam,
      kind: "quizzes",
      topic: quizTopic(item.exam),
      title: item.title.replace(" - ", " "),
      description: item.shortDescription,
      href: `/exams/${item.exam}/`,
    })),
  ];
}
export function filterActivities(activities, format, query) {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return activities.filter(
    (item) =>
      (format === "all" || item.kind === format) &&
      words.every((word) =>
        `${item.title} ${item.topic} ${item.description}`
          .toLowerCase()
          .includes(word),
      ),
  );
}

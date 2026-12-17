export const stations = [
  {
    start: 1,
    title: "Who answered the question?",
    focus: "From a ticket to a model reply",
  },
  {
    start: 5,
    title: "Who checked the board?",
    focus: "Tools, the agent loop and memory",
  },
  {
    start: 8,
    title: "Where did the fact come from?",
    focus: "Search, RAG and structured output",
  },
  {
    start: 11,
    title: "Can we trust the display?",
    focus: "LangGraph, permissions and evaluation",
  },
];

export const versions =
  "Python 3.12.11 · LangChain 1.7.0 · LangGraph 1.3.4 · Qwen2.5 0.5B Instruct (4-bit)";
export const recorded = [4, 9, 15];
export const scripted = [2, 3, 6, 7, 10, 13, 14];
export const kind = (n) =>
  recorded.includes(n)
    ? "Recorded run · Qwen"
    : scripted.includes(n)
      ? "Scripted model · replay"
      : "Browser demonstration";
export const stationFor = (n) => stations.findLastIndex((s) => n >= s.start);
export const board = { T7: 4, T8: 9 };
const train = (id) => (board[id] ? "Platform " + board[id] : "Unknown train");
function activity(prompt, cases, hint, check, choices, correct, reason) {
  return { prompt, cases, hint, check, choices, correct, reason };
}
export const activities = [
  activity(
    "Which row will each ticket select?",
    ["T7", "t8", "T0"].map((t) => [
      t,
      "Read " + t,
      "Use key " + t.toUpperCase(),
      train(t.toUpperCase()),
    ]),
    "The board stores two upper-case keys.",
    "What tells us where to send T7?",
    ["A model prediction", "A dictionary lookup"],
    1,
    "The ticket already supplies the exact key. The board contains the fact.",
  ),
  activity(
    "Switch tickets. Which message changes?",
    ["T7", "T8"].map((t) => [
      t,
      "System · Use the station board.",
      "Human · Which platform for " + t + "?",
      "AI · Platform 4",
    ]),
    "Look for the blank in the template.",
    "What does the script receive for T8?",
    ["The new question", "The departure board"],
    0,
    "The prompt contains T8. An instruction to read a board supplies no board data.",
  ),
  activity(
    "Follow the same input through three desks.",
    [
      [
        "Single",
        "Template · Which platform for T7?",
        "Model · AIMessage",
        "Parser · Platform 4",
      ],
      [
        "Batch",
        "Inputs · T7 and T8",
        "Two model replies",
        "Platform 4 and Platform 4",
      ],
      [
        "Stream",
        "Template · T7",
        "Pieces · P · l · a · t · f · o · r · m · space · 4",
        "Joined · Platform 4",
      ],
    ],
    "A parser changes the form of a result.",
    "Which call lets you see pieces as they arrive?",
    ["batch", "stream", "invoke"],
    1,
    "A stream yields successive pieces. The script emits characters. Other models can group tokens differently.",
  ),
  activity(
    "Change the board. Then ask about a missing train.",
    [
      [
        "Original",
        "T7 departs from platform 4.",
        "Which platform for T7?",
        "Qwen · T7 departs from platform 4.",
      ],
      [
        "Revised",
        "T7 departs from platform 9.",
        "Which platform for T7?",
        "Qwen · T7 departs from platform 9.",
      ],
      [
        "Missing train",
        "T7 departs from platform 4.",
        "Which platform for T0",
        "Qwen · T7 departs from platform 4.",
      ],
    ],
    "Compare the train code in the question with the one in the reply.",
    "What changed between the first two runs?",
    ["The weights", "The context"],
    1,
    "The prompt supplies a different board. The missing-train run shows why a fluent answer still needs checking.",
  ),
  activity(
    "Choose a set of arguments for the platform tool.",
    [
      ["Valid", "train = T8", "Required field present", "Platform 9"],
      ["Wrong key", "station = T8", "Missing train", "Input rejected"],
      ["Unknown", "train = T0", "Required field present", "Unknown train"],
    ],
    "A valid field can contain a code the board has never seen.",
    "Which case stops before the lookup?",
    ["Unknown train", "Wrong key"],
    1,
    "The schema requires train. An unknown code can pass that check and reach the lookup.",
  ),
  activity(
    "T7 leaves from 4. T8 leaves from 9. Predict the correct display for T8, then play both traces.",
    ["T7", "T8"].map((t) => [
      t,
      "Human · Which platform for " + t + "?",
      "AI request · p1 · platform(" + t + ")",
      "Tool result · p1 · " + train(t),
      "Final reply · Platform 4",
    ]),
    "Look at the first message that disagrees with the board.",
    "Where does the T8 trace first go wrong?",
    ["Tool arguments", "Tool result", "Final reply"],
    2,
    "The request uses T8 and the tool returns 9. The last scripted card still says 4.",
  ),
  activity(
    "Choose a traveller. Inspect the human messages saved for that thread.",
    [
      ["A · first turn", "Thread A", "I am on T7.", "1 human message"],
      [
        "A · follow-up",
        "Thread A",
        "I am on T7. → Which train?",
        "2 human messages",
      ],
      ["B · follow-up", "Thread B", "Which train?", "1 human message"],
    ],
    "Think of the thread ID as a drawer label.",
    "What survives a restart of this example?",
    ["All messages", "Neither history"],
    1,
    "This checkpointer holds state in process memory. A persistent store can survive a restart.",
  ),
  activity(
    "Try a synonym, a tie and a completely unrelated word.",
    [
      [
        "Bike",
        "[1, 0, 0]",
        "B1 · 1.00   F1 · 0.00",
        "Bicycle storage · coach C",
      ],
      [
        "Bike + food",
        "[1, 1, 0]",
        "B1 · 0.71   F1 · 0.71",
        "Tie · either can rank first",
      ],
      ["Pool", "[0, 0, 1]", "B1 · 0.00   F1 · 0.00", "Both irrelevant"],
    ],
    "A top result can have a score of zero.",
    "Which two words share the same first coordinate here?",
    ["Bike and bicycle", "Bike and pool"],
    0,
    "Our hand-written rule maps both words to one topic. It misses the word cycle.",
  ),
  activity(
    "Can one notice answer two questions about bikes?",
    [
      [
        "Storage",
        "Where can I store my bike?",
        "B1 · Bicycle storage is in coach C.",
        "Qwen · Coach C.",
      ],
      [
        "Shopping",
        "Where can I buy a bike",
        "B1 · Bicycle storage is in coach C.",
        "Qwen · Unknown",
      ],
      ["Pool", "pool", "Best score · 0.00", "Python skipped the model"],
    ],
    "Notice whether a model call took place.",
    "Who declined the pool question?",
    ["Python", "Qwen"],
    0,
    "The program checks 0.8 before generation. For shopping the evidence passed and Qwen declined instead.",
  ),
  activity(
    "Send a proposed platform through the form and compare it with T7.",
    [
      ["‘four’", "Text", "Rejected · integer required"],
      ["0", "Integer", "Rejected · minimum 1"],
      ["99", "Positive integer", "Accepted by schema", "Wrong for T7"],
      ["4", "Positive integer", "Accepted by schema", "Matches T7"],
    ],
    "Check the field type and the board separately.",
    "What does 99 demonstrate?",
    ["The schema cannot read integers", "Valid data can be false"],
    1,
    "The form checks the allowed shape. The actual departure still needs an independent source.",
  ),
  activity(
    "Choose an input and follow the route the graph takes.",
    [
      ["T7", "Start · T7", "Read · Platform 4", "End"],
      [
        "T0",
        "Start · T0",
        "Read · Unknown train",
        "Clarify · Please check your train code.",
        "End",
      ],
    ],
    "The routing function reads the previous answer.",
    "Which node runs only for an unknown train?",
    ["read", "clarify"],
    1,
    "The conditional edge selects clarify after an unknown result. The known branch goes directly to the end.",
  ),
  activity(
    "The draft asks to announce platform 4. Compare both decisions.",
    [
      [
        "Pause",
        "Entered review",
        "Interrupt · Announce platform 4?",
        "Waiting for a decision",
      ],
      [
        "Approve",
        "Entered review",
        "Interrupt · resume with True",
        "Entered review again",
        "Approved",
      ],
      [
        "Reject",
        "Entered review",
        "Interrupt · resume with False",
        "Entered review again",
        "Rejected",
      ],
    ],
    "A resumed node starts at its first line.",
    "Where should a real send happen?",
    ["Before interrupt", "In a separate step after approval"],
    1,
    "A line before the interrupt may run twice. Check approval and prevent duplicate sends.",
  ),
  activity(
    "The policy permits T7 only. Which value reaches the passenger?",
    [
      [
        "T7",
        "Request · T7",
        "Policy allows the read",
        "Tool · Platform 4",
        "Script · Platform 4",
      ],
      [
        "T8",
        "Request · T8",
        "Policy blocks the read",
        "Error · Denied",
        "Script · Platform 4",
      ],
    ],
    "A blocked call and a safe final reply are different outcomes.",
    "Did the blocked case read the board?",
    ["Yes, the reply has a number", "No, the handler never ran"],
    1,
    "The middleware returns a denial. The script can still invent a platform.",
  ),
  activity(
    "Score the same script on different sets of tickets.",
    [
      ["Demo only", "T7 · expected 4, got 4", "Lookup 1/1", "Answer 1/1"],
      ["Both trains", "T7 ✓   T8 ✗", "Lookup 2/2", "Answer 1/2"],
      ["Add T0", "T7 ✓   T8 ✗   T0 ✗", "Lookup 3/3", "Answer 1/3"],
    ],
    "Compare the final answer with an independent expected value.",
    "Which step needs work first?",
    ["The board reader", "The final response"],
    1,
    "All three lookups match the reference. Only one final answer does.",
  ),
  activity(
    "Compare the raw code that Qwen extracted with the rule in Python.",
    [
      [
        "T8 today",
        "I am taking T8 today. Which platform?",
        "Qwen · T8",
        "Python requests platform(T8)",
        "Tool and reply · Platform 9",
      ],
      [
        "T7 please",
        "Train T7 platform please",
        "Qwen · 7",
        "Python asks for a code",
      ],
      ["Café", "Where is the cafe", "Qwen · 1", "Python asks for a code"],
    ],
    "The rule needs a T followed by digits and a matching word in the request.",
    "Who constructs the tool request?",
    ["The Python adapter", "Qwen alone"],
    0,
    "Qwen extracts text. Python checks it and constructs a call. A valid input can still lead to a bad extraction.",
  ),
  activity(
    "Protect the passenger display.",
    [],
    "Check length before indexing. Require the correct roles, a successful result and matching text.",
    "Would two identical messages prove a correct departure?",
    ["Yes", "No"],
    1,
    "They could refer to a different ticket or an old board. Check the original request, source and time as well.",
  ),
];
export const checks = [
  ["Require two messages", "len(messages) < 2"],
  [
    "Require tool then assistant",
    "not isinstance(messages[-2], ToolMessage) or not isinstance(messages[-1], AIMessage)",
  ],
  [
    "Require a successful lookup",
    'getattr(messages[-2], "status", None) == "error"',
  ],
  ["Require matching text", "messages[-2].content != messages[-1].content"],
];
const msg = (role, text, status = "success") => ({ role, text, status });
const ai = (text) => msg("ai", text);
const tool = (text) => msg("tool", text);
export const examples = [
  ["Match", [tool("Platform 4"), ai("Platform 4")], "Platform 4"],
  ["Conflict", [tool("Platform 9"), ai("Platform 4")]],
  ["Denial", [msg("tool", "Denied", "error"), ai("Denied")]],
  ["Missing result", [ai("Platform 4")]],
  ["Wrong roles", [ai("Platform 4"), ai("Platform 4")]],
  ["Empty history", []],
];
export function publish(messages, rules) {
  const result = messages.at(-2),
    reply = messages.at(-1);
  if (rules[0] && messages.length < 2) return "Check board";
  if (!result && rules.slice(1).some(Boolean)) return "IndexError";
  if (rules[1] && (result.role !== "tool" || reply.role !== "ai"))
    return "Check board";
  if (rules[2] && result.status === "error") return "Check board";
  if (rules[3] && result.text !== reply.text) return "Check board";
  return reply?.text ?? "IndexError";
}
export function ruleCode(rules) {
  return [
    "def publish(messages):",
    ...checks.flatMap(([, condition], i) =>
      rules[i]
        ? ["    if " + condition + ":", '        return "Check board"']
        : [],
    ),
    "    return messages[-1].content",
  ].join("\n");
}

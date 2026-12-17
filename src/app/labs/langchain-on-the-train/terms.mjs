export const terms = [
  [
    "Agent",
    "A program that lets a model request actions in a loop. The station desk handles the whole exchange.",
  ],
  ["Agentic RAG", "An agent decides when to request a search."],
  [
    "AIMessage",
    "A model response. It can contain text, requests for tools, or both.",
  ],
  [
    "API",
    "A contract for calling software. It can work locally or across a network.",
  ],
  ["Batch", "Run the same component on a collection of inputs."],
  [
    "Chain",
    "A series of connected steps. Each step passes its result to the next.",
  ],
  [
    "Checkpoint",
    "A saved snapshot of progress. A checkpointer writes and reads these snapshots.",
  ],
  [
    "Chunk",
    "A piece of a longer document. In a stream, the same word means one piece of output.",
  ],
  [
    "Context",
    "Information the model can use on this call, like papers on a desk.",
  ],
  [
    "Context engineering",
    "Choosing the instructions, evidence, tools and history to supply for a task.",
  ],
  ["Context window", "The token budget for a model request and its response."],
  [
    "Deep Agents",
    "An agent framework with facilities such as planning, file operations and delegation.",
  ],
  ["Document", "Text with metadata such as its source and version."],
  ["Edge", "A transition from one graph step to another."],
  ["Embedding", "A list of numbers that represents an item for comparison."],
  [
    "Evaluation or eval",
    "A repeatable way to score behaviour against criteria.",
  ],
  [
    "Fine-tuning",
    "Further training that changes model weights for a task or behaviour.",
  ],
  ["Graph", "Steps and the possible routes between them."],
  ["Grounding", "Supporting an answer with evidence you can inspect."],
  [
    "Guardrail",
    "A check or constraint intended to limit unwanted behaviour. Ask what it actually blocks.",
  ],
  ["Hallucination", "A fluent but invented or unsupported claim."],
  [
    "Harness",
    "The code around a model that supplies instructions, tools, state and control.",
  ],
  [
    "Human in the loop",
    "A person reviews, supplies information or approves before work continues.",
  ],
  [
    "HumanMessage",
    "A message from the user. The role label user maps to this type.",
  ],
  [
    "Idempotence",
    "Repeating the same operation has the same intended effect as doing it once.",
  ],
  ["Index", "A structure for finding documents efficiently."],
  ["Inference", "Using trained weights to produce a prediction."],
  [
    "Interrupt",
    "A pause that hands control to the caller until a value arrives.",
  ],
  ["Invoke", "Run one component on one input and return its result."],
  [
    "JSON",
    "A text format for structured data. It uses double quotes for property names.",
  ],
  [
    "LangChain",
    "The library that connects model calls, tools and other components.",
  ],
  [
    "LangChain4j",
    "A separate Java library with related concepts and its own API.",
  ],
  [
    "LangGraph",
    "A runtime and library for stateful workflows, including LangChain agents.",
  ],
  [
    "LangSmith",
    "Tools for inspecting traces, testing and evaluating applications. Optional here.",
  ],
  [
    "LCEL",
    "LangChain Expression Language. It includes the pipe syntax for connecting runnables.",
  ],
  ["LLM", "Large language model. It predicts tokens from context."],
  [
    "Long-term memory",
    "Selected information kept for use across conversations.",
  ],
  [
    "MCP",
    "Model Context Protocol. A shared way for applications to expose tools and context.",
  ],
  ["Message", "One contribution to a conversation, with a role and content."],
  ["Metadata", "Labels that describe an item, such as document ID B1."],
  [
    "Middleware",
    "Code that can inspect or change execution around a model or tool call.",
  ],
  ["Model provider", "The service or software supplying access to a model."],
  ["Node", "A unit of work in a graph."],
  [
    "Observability",
    "The ability to understand a run from evidence such as traces, counts and timings.",
  ],
  [
    "Output parser",
    "A component that converts a model result into the form the next step needs.",
  ],
  [
    "Prompt",
    "Input that guides generation. A template creates it from values.",
  ],
  [
    "Prompt injection",
    "Untrusted content that tries to redirect an application through model instructions.",
  ],
  ["Pydantic", "Python library for describing and validating data."],
  [
    "RAG",
    "Retrieval-augmented generation. Supply retrieved evidence before generating an answer.",
  ],
  [
    "ReAct",
    "A pattern that interleaves choosing an action and observing its result. Inspect actions and results.",
  ],
  ["Reducer", "A rule that merges a state update with an existing value."],
  [
    "Reranking",
    "Scoring an initial set of search results again to select better evidence.",
  ],
  ["Retriever", "A component that returns candidate documents for a query."],
  [
    "Runnable",
    "A unit with a common execution interface, including invoke, batch and stream.",
  ],
  [
    "Runtime",
    "The software that executes steps and moves values between them.",
  ],
  [
    "Schema",
    "Rules for the shape of data. They can require train and platform fields.",
  ],
  [
    "SDK",
    "A library and related tools for developers who call a service or platform.",
  ],
  ["Short-term memory", "Conversation state kept within a thread."],
  ["State", "Values the workflow carries between steps."],
  [
    "Store",
    "A place to keep records, often across threads. A vector store specialises in similarity search.",
  ],
  ["Streaming", "Providing pieces of output or updates as work progresses."],
  [
    "Structured output",
    "An answer with named fields a program can read and check.",
  ],
  ["Subagent", "An agent that receives a smaller task from another agent."],
  [
    "System message",
    "Instructions the application supplies to guide the model.",
  ],
  [
    "Temperature",
    "A setting that can change how strongly sampling favours likely tokens.",
  ],
  ["Thread", "A conversation with an ID that groups related runs."],
  ["Token", "A unit the model reads or generates. It may be part of a word."],
  ["Tool", "A named operation with an input description and executable code."],
  ["Tool call", "A request containing the tool name, arguments and a call ID."],
  [
    "ToolMessage",
    "The result of a tool request. Its call ID connects it to that request.",
  ],
  ["Top k", "The maximum number of highest-ranked matches to return."],
  ["Trace", "A record of one execution and its component steps."],
  ["Trajectory", "The sequence of actions and observations on a run."],
  [
    "Vector store",
    "An index that stores vectors and associated documents for similarity search.",
  ],
  ["Weights", "The numerical parameters a model learns during training."],
  [
    "Workflow",
    "A process whose steps and routing rules the developer defines.",
  ],
];

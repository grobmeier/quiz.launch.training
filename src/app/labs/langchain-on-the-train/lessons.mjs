export const lessons = [
  {
    title: "Which platform for T7?",
    intro:
      "Imagine you work at a station information desk. A traveller slips you a ticket marked **T7**. The departure board hangs behind you.\n\nTake a guess. What is the smallest program that can answer the question?",
    text: "Two rows and a lookup will do. Every train and station fact in this course is fictional.\n\nNow imagine the traveller says “My daughter has the tickets. I think we are on T7. Where do we go?” Two jobs appear. Someone must recognise the code in ordinary speech. Someone must read the board.\n\nA **language model** can help with the first job. A **tool** can do the second job. **LangChain** is a Python library that lets you connect those parts and inspect their messages.\n\nKeep this split in mind. A model can write “Platform 4” even when nobody reads the board. We will catch it doing that.\n\n**Predict** what the function returns for a lower-case `t8`. Trace the value from `train` to `platform`.",
    python:
      "`board` is a dictionary, like a Java Map. Each key points to one value. `.get` returns `None` for a missing key here.\n`def` defines a function. `train: str` means “expect text”. `-> str` describes the return type. Indentation groups the lines.\nHere `assert` stops a run when a check fails.",
    code: [
      'board = {"T7": 4, "T8": 9}\n\ndef lookup(train: str) -> str:\n    platform = board.get(train.upper())\n    if platform is None:\n        return "Unknown train"\n    return f"Platform {platform}"\n\ntrain = "T7"\nprint(train, "→", lookup(train))\nassert lookup("t8") == "Platform 9"\nassert lookup("T0") == "Unknown train"',
    ],
    output: "T7 → Platform 4",
    question:
      "If the ticket already has a barcode, would you add a language model?",
    answer:
      "Use the decoded identifier directly. A lookup is cheaper, simpler and easier to test. Add language interpretation only where the input actually needs it.",
  },
  {
    title: "Who said what?",
    intro:
      "A colleague leaves two slips on the desk. One gives a standing instruction. The other contains a passenger’s question. If you stapled them together, how would the next clerk tell them apart?",
    text: "A **message** carries a role and content. The role says who spoke. Content can include text or other data. A **prompt** is the input you prepare for the model. A chat prompt groups messages in order.\n\nA **template** leaves a space for changing information. `prompt.invoke` fills `{train}`. Python now has the complete question. The model still has no board.\n\nIn this lesson a test double plays the clerk. `FakeListChatModel` reads the only reply on a card. You can now distinguish what the application asks from what the model answers.\n\n**Predict** which line changes if you replace T7 with T8.",
    python:
      '`from ... import ...` brings a name into this file. `[...]` keeps items in order. Each pair `(role, text)` is a tuple.\n`{"train": train}` maps the literal key on the left to the current value on the right. `for` visits each message. `message.type` reads one attribute.',
    code: [
      'from langchain_core.prompts import ChatPromptTemplate\nfrom langchain_core.language_models.fake_chat_models import FakeListChatModel\n\nprompt = ChatPromptTemplate.from_messages([\n    ("system", "Use the station board."),\n    ("human", "Which platform for {train}?"),\n])\ntrain = "T7"\nrequest = prompt.invoke({"train": train})\nfor message in request.to_messages():\n    print(message.type, "→", message.content)\n\nmodel = FakeListChatModel(responses=["Platform 4"])\nreply = model.invoke(request)\nprint(reply.type, "→", reply.content)\nassert reply.content == "Platform 4"',
    ],
    output:
      "system → Use the station board.\nhuman → Which platform for T7?\nai → Platform 4",
    question: "Did the model disobey a working tool?",
    answer:
      "There is no tool here. The fake ignores both slips. In a real application, inspect the messages and tool results before you blame the wording.",
  },
  {
    title: "Follow the value through the pipe",
    intro:
      "Picture three desks. The first fills in a form. The second writes a reply. The third copies just the text onto a display. Each desk needs a particular kind of input.",
    text: "A **runnable** is a component you can execute through a common interface. A **chain** connects components in a sequence. LangChain calls this composition style **LCEL**, short for LangChain Expression Language.\n\nStart with `request`, `reply` and `text` below. Then compare those three calls with `chain.invoke(data)`. The pipe builds the sequence. Invocation starts the work.\n\n- `invoke` runs one input.\n- `batch` accepts several inputs. The result order follows the input order.\n- `stream` lets you process pieces as they arrive. This fake emits individual characters. Real providers can group tokens differently.\n\nA **parser** extracts or converts a result. Here `StrOutputParser` gives text. This installed version prints `TextAccessor`, a string subclass. Keep the original message when you need its tool requests.",
    python:
      "The classes with parentheses create objects. `|` has a special meaning for LangChain runnables, much like method composition.\n`type(item).__name__` prints a type name. `list(...)` collects all pieces for inspection. A live display would print each piece inside a loop.",
    code: [
      'from langchain_core.prompts import ChatPromptTemplate\nfrom langchain_core.language_models.fake_chat_models import FakeListChatModel\nfrom langchain_core.output_parsers import StrOutputParser\n\nprompt = ChatPromptTemplate.from_template("Which platform for {train}?")\nmodel = FakeListChatModel(responses=["Platform 4"])\nparser = StrOutputParser()\nchain = prompt | model | parser\n\ndata = {"train": "T7"}\nrequest = prompt.invoke(data)\nreply = model.invoke(request)\ntext = parser.invoke(reply)\nfor item in [data, request, reply, text]:\n    print(type(item).__name__)\nprint("Chain:", chain.invoke(data))\nprint("Batch:", chain.batch([data, {"train": "T8"}]))\nprint("Pieces:", list(chain.stream(data)))\nassert chain.invoke(data) == text',
    ],
    output:
      "dict\nChatPromptValue\nAIMessage\nTextAccessor\nChain: Platform 4\nBatch: ['Platform 4', 'Platform 4']\nPieces: ['P', 'l', 'a', 't', 'f', 'o', 'r', 'm', ' ', '4']",
    question: "Can streaming make an incorrect answer correct?",
    answer:
      "It changes when you see pieces. The fake still reads the same card. The T8 passenger needs platform 9. A faster display gives no new evidence.",
  },
  {
    title: "Let a real model read the board",
    intro:
      "Suppose the departure board changes while the traveller waits. Can the same model give a new answer without another training session?",
    text: "The recorded run uses **Qwen**, a small language model. During training a model learns numerical values called **weights**. During **inference** it uses those weights to predict the next piece of text. It repeats that step to form a reply.\n\nA **token** is one piece in the model’s vocabulary. It can cover part of a word. The **context window** limits how many tokens fit in one request and response. Think of a desk with limited space.\n\nHere we change the board on the desk. The weights stay the same. A plausible invention without evidence is often called a **hallucination**.\n\n`local` wraps a Python function as a runnable. It converts the messages into Qwen’s format and returns generated text. The browser replays recorded responses.",
    python:
      "The dictionary passes named values to the template. \n`for board in [...]` runs the same block twice. The dictionary supplies two template fields. `assert answer` checks only that the answer contains something.",
    code: [
      'from langchain_core.prompts import ChatPromptTemplate\nfrom local_model import local\n\nprompt = ChatPromptTemplate.from_messages([\n    ("system", "Answer in one sentence. Use only the board. If the board lacks the answer, say \'Unknown\'."),\n    ("human", "Board: {board}\\nQuestion: {question}"),\n])\nchain = prompt | local\nquestion = "Which platform for T7?"\nfor board in ["T7 departs from platform 4.", "T7 departs from platform 9."]:\n    print(board)\n    answer = chain.invoke({"board": board, "question": question})\n    print("Qwen:", answer)\n    assert answer',
    ],
    output:
      "T7 departs from platform 4.\nQwen: T7 departs from platform 4.\nT7 departs from platform 9.\nQwen: T7 departs from platform 9.",
    question:
      "If the answer changes, did the model learn a new fact permanently?",
    answer:
      "The request supplied a new fact. A new process loads the same weights. Keeping a fact for later requires storage and a way to present it again.",
  },
  {
    title: "How does a function become a tool?",
    intro:
      "The station desk has a button marked “Read platform”. A clerk must supply a train code. How can a model discover what the button does and what to enter?",
    text: "A **tool** exposes an operation through a name, description and input rules. A **schema** describes the fields and their types. The `@tool` decorator turns the function into an object with this interface.\n\nThe triple-quoted description explains the tool to a potential caller. The type hint tells LangChain the input shape. The dictionary supplies the fact.\n\n`platform.invoke` calls the tool directly. No model needs to participate. When a model requests a call, the application decides whether to execute it.\n\n**Predict** the difference between an unknown train and a missing field.",
    python:
      "`@tool` means roughly “define the function, then replace it with `tool(function)`”. The new object supports `.invoke`.\n`try` attempts the operation. `except ValidationError` handles a particular failure. `else` runs if no exception occurred. `[0]` selects the first item.",
    code: [
      'from langchain.tools import tool\n\n@tool\ndef platform(train: str) -> str:\n    """Read the departure platform for a train code such as T7."""\n    board = {"T7": "Platform 4", "T8": "Platform 9"}\n    return board.get(train.upper(), "Unknown train")',
      'from station import platform\nfrom pydantic import ValidationError\n\nprint(platform.name)\nprint(platform.description)\nprint("Required:", platform.args_schema.model_json_schema()["required"])\nprint(platform.invoke({"train": "T8"}))\ntry:\n    platform.invoke({"station": "T8"})\nexcept ValidationError as error:\n    print("Missing field:", error.errors()[0]["loc"][0])\nelse:\n    raise AssertionError("Expected a missing field error")',
    ],
    output:
      "platform\nRead the departure platform for a train code such as T7.\nRequired: ['train']\nPlatform 9\nMissing field: train",
    question: "Does a valid input mean the caller may use the tool?",
    answer:
      "No. Validation checks the shape. Application permissions control access. See the policy check for an example.",
  },
  {
    title: "Did the model call the tool?",
    intro:
      "Watch a piece of paper travel around the desk. A clerk writes “Please check T7”. Another person reads the board. The clerk sees the answer and writes a reply.\n\nAn **agent** combines a model with a program that can act on its requests. The repeated exchange is the **agent loop**.",
    text: "**The model requests. The runtime executes.** The **runtime** is the code that runs the steps. LangChain’s `create_agent` builds this loop on LangGraph.\n\n1. The first `AIMessage` has an empty body. Its `tool_calls` list holds the request.\n2. LangChain executes `platform`. A `ToolMessage` carries the result. Its `tool_call_id` points back to request `p1`.\n3. The second `AIMessage` has no further request. This run ends.\n\nThe model here follows a two-card script. It ignores tool descriptions and results. The framework still runs the actual Python tool. A live model could request several tools or finish immediately.\n\n`recursion_limit` bounds graph steps. It does not count exactly eight model calls.",
    python:
      "`class Script(...)` inherits behaviour. `self` is this object. The overridden `bind_tools` returns the script itself. `**kwargs` accepts extra named arguments.\n`m.content or m.tool_calls` shows calls when the text is empty. The last item is `messages[-1]`. The previous item is `messages[-2]`.",
    code: [
      'from langchain.messages import AIMessage\nfrom langchain_core.language_models.fake_chat_models import FakeMessagesListChatModel\n\nclass Script(FakeMessagesListChatModel):\n    def bind_tools(self, tools, **kwargs):\n        # The script already contains the call. It ignores tool descriptions.\n        return self\n\ndef rehearsal(train):\n    call = {"name": "platform", "args": {"train": train}, "id": "p1"}\n    return Script(responses=[\n        AIMessage(content="", tool_calls=[call]),\n        AIMessage(content="Platform 4"),\n    ])',
      'from langchain.agents import create_agent\nfrom rehearsal import rehearsal\nfrom station import platform\n\ntrain = "T7"\nagent = create_agent(model=rehearsal(train), tools=[platform])\ninputs = {"messages": [("user", f"Which platform for {train}?")]}\nresult = agent.invoke(inputs, {"recursion_limit": 8})\nmessages = result["messages"]\nfor m in messages:\n    print(m.type, "→", m.content or m.tool_calls)\nprint("Answer matches tool:", messages[-1].content == messages[-2].content)\nassert [m.type for m in messages] == ["human", "ai", "tool", "ai"]\nassert messages[1].tool_calls[0]["id"] == messages[2].tool_call_id',
    ],
    output:
      "human → Which platform for T7?\nai → [{'name': 'platform', 'args': {'train': 'T7'}, 'id': 'p1', 'type': 'tool_call'}]\ntool → Platform 4\nai → Platform 4\nAnswer matches tool: True",
    question:
      "Which part would you repair first if the tool returned 9 and the passenger saw 4?",
    answer:
      "Inspect the final reply and the code that shows it. The lookup already worked. For this exact task, the application could show the verified tool result directly.",
  },
  {
    title: "Who remembers the previous question?",
    intro:
      "Two travellers approach the desk. The first says “I am on T7”. Both then ask “Which train?” Whose notes should the clerk see?",
    text: "A **thread** groups related runs. **State** holds current values such as messages. A **checkpointer** saves snapshots of state as the graph runs. A thread ID helps the checkpointer find the right history.\n\nThe fake always replies “OK”. We inspect the stored human messages directly. That tells us which facts are available, even if a model ignores them.\n\n- **Short-term memory** keeps the conversation within a thread.\n- **Long-term memory** can keep selected facts across threads in a separate store. The application decides which facts to retrieve.\n- **Context** is what the application actually sends on this call. Stored information can exceed the available space.\n\n`InMemorySaver` loses these snapshots when this program exits. A database can preserve them. In a shared service, check who owns each thread before access.",
    python:
      '`turn(thread, question)` groups repeated work. The nested dictionary puts `thread_id` under `configurable`.\nRead `[m.content for m in ... if m.type == "human"]` as “collect the content of each human message”. `len` counts the items.',
    code: [
      'from langchain.agents import create_agent\nfrom langchain_core.language_models.fake_chat_models import FakeListChatModel\nfrom langgraph.checkpoint.memory import InMemorySaver\n\nmodel = FakeListChatModel(responses=["OK"])\nagent = create_agent(model=model, checkpointer=InMemorySaver())\n\ndef turn(thread, question):\n    config = {"configurable": {"thread_id": thread}}\n    result = agent.invoke({"messages": [("user", question)]}, config)\n    history = [m.content for m in result["messages"] if m.type == "human"]\n    print(thread, history)\n    return history\n\nturn("A", "I am on T7.")\nassert len(turn("A", "Which train?")) == 2\nassert len(turn("B", "Which train?")) == 1',
    ],
    output:
      "A ['I am on T7.']\nA ['I am on T7.', 'Which train?']\nB ['Which train?']",
    question:
      "If you give B the same thread ID as A, does the model recognise a new traveller?",
    answer:
      "The checkpointer would select A’s history. A thread ID routes data. The application must enforce identity and access separately.",
  },
  {
    title: "How does ‘bike’ find ‘bicycle’?",
    intro:
      "A notice says “Bicycle storage is in coach C.” A passenger asks about a bike. Exact word search can miss the connection. How could a librarian make these words neighbours?",
    text: "A **document** holds text and labels called **metadata**. An **embedding** represents text as numbers. A **vector store** keeps vectors with the documents. A **retriever** accepts a question and returns candidate documents.\n\nHere you can do the maths on paper. Our homemade embedding has three slots in order. They mean bicycles, food and everything else. We explicitly treat “bike” and “bicycle” as equivalent. Learned embeddings use many coordinates and can generalise beyond written rules.\n\n**Cosine similarity** compares directions. Multiply matching coordinates, add the products and divide by both vector lengths. Matching unit arrows score 1. Perpendicular arrows score 0.\n\nA mixed question gives `[1, 1, 0]`. Its length is √2. Each notice scores 1/√2, about 0.71. ",
    python:
      "`Topics(Embeddings)` supplies the two methods LangChain expects. `int(True)` gives 1. `int(False)` gives 0. `in` checks membership.\n`for doc, score in ...` unpacks a pair. `k=2` requests up to two matches. `[0]` takes the first.",
    code: [
      'from langchain_core.documents import Document\nfrom langchain_core.embeddings import Embeddings\nfrom langchain_core.vectorstores import InMemoryVectorStore\n\nclass Topics(Embeddings):\n    def embed_query(self, text):\n        words = text.lower().replace("?", "").split()\n        bikes = int("bike" in words or "bicycle" in words)\n        food = int("food" in words or "cafe" in words)\n        other = int(not bikes and not food)\n        return [float(bikes), float(food), float(other)]\n\n    def embed_documents(self, texts):\n        return [self.embed_query(text) for text in texts]\n\ndef index():\n    store = InMemoryVectorStore(Topics())\n    store.add_documents([\n        Document(page_content="Bicycle storage is in coach C.", metadata={"id": "B1"}),\n        Document(page_content="The cafe is in coach A.", metadata={"id": "F1"}),\n    ])\n    return store',
      'from search import Topics, index\n\nstore = index()\nquery = "Where can I put my bike?"\nprint("Query:", Topics().embed_query(query))\nfor doc, score in store.similarity_search_with_score(query, k=2):\n    print(doc.metadata["id"], round(float(score), 2), doc.page_content)\nretriever = store.as_retriever(search_kwargs={"k": 1})\nprint("First hit:", retriever.invoke(query)[0].metadata["id"])\nassert len(retriever.invoke(query)) == 1',
    ],
    output:
      "Query: [1.0, 0.0, 0.0]\nB1 1.0 Bicycle storage is in coach C.\nF1 0.0 The cafe is in coach A.\nFirst hit: B1",
    question: "Why does ‘Where can I park my cycle?’ fail?",
    answer:
      "Our dictionary lacks “cycle”. Adding that synonym to the bikes expression would change the score. Rebuild the index whenever the embedding rules change. The Python example builds a fresh index each time.",
  },
  {
    title: "Answer with the handbook open",
    intro:
      "The librarian brings you a paragraph. You put it beside the passenger’s question. The clerk can now answer from the paragraph. This is **retrieval-augmented generation**, or **RAG**.",
    text: "Trace the word “bike”. The retriever finds B1. The application prints the evidence, then inserts its text into the template. Qwen sees the text and question. Python keeps the source ID for inspection.\n\nThis is **two-step RAG**. The program always retrieves before generation. In **agentic RAG**, the model can request search as a tool. That choice adds flexibility and a new failure mode. The agent might skip search.\n\nThe threshold of 0.8 suits this tiny demonstration. A similarity score is no probability of truth. Choose thresholds with labelled examples from the actual application.\n\n**Predict** what happens to a question about a pool. Does Qwen even run?",
    python:
      "`doc, score = ...[0]` takes the best pair from our populated index. `return` immediately leaves the function.\n`chain.invoke` runs only if the early return did not run. `.startswith` tests the first words of the result. A real index can also return an empty list.",
    code: [
      'from langchain_core.prompts import ChatPromptTemplate\nfrom local_model import local\nfrom search import index\n\nprompt = ChatPromptTemplate.from_messages([\n    ("system", "Use only the note. Give a short answer. If the note lacks the answer, say \'Unknown\'."),\n    ("human", "Note: {note}\\nQuestion: {question}"),\n])\nchain = prompt | local\nstore = index()\n\ndef ask(question):\n    doc, score = store.similarity_search_with_score(question, k=1)[0]\n    if score < 0.8:\n        return "No clear match. Skipped the model."\n    print("Evidence:", doc.metadata["id"], doc.page_content)\n    return chain.invoke({"note": doc.page_content, "question": question})\n\nprint(ask("Where can I store my bike?"))\nassert ask("Where is the pool?").startswith("No clear match")',
    ],
    output: "Evidence: B1 Bicycle storage is in coach C.\nCoach C.",
    question: "How can the right notice still produce a wrong answer?",
    answer:
      "The notice can be stale or incomplete. The model can also invent details. Record the question, selected passage, version and answer. Check whether each claim follows from the actual passage.",
  },
  {
    title: "Can software trust a neat form?",
    intro:
      "The departure display needs an integer. A clerk writes “four”. Another writes 99. Which answer can pass a form check? Which answer can you put on the display?",
    text: "**Structured output** gives a program fields it can read. A **Pydantic model** describes and checks a Python record. The word “model” here means a data shape. Qwen is a different kind of model.\n\nFirst Python tries three records. `strict=True` requires an integer here. `ge=1` requires a value greater than or equal to one.\n\nThen `ToolStrategy` uses a tool-shaped request to deliver the record. The agent checks the supplied fields and returns `structured_response`. The script supplies 4 directly. No platform tool runs.\n\nSome providers can enforce a schema during generation. LangChain calls that path `ProviderStrategy`. Either path still needs a check against the actual board.",
    python:
      '`class Departure(BaseModel)` defines fields using annotations. `Field` adds constraints. `row.platform` reads one field.\n`except ValidationError` catches a bad record so the loop can continue. `result["structured_response"]` reads a dictionary entry, then `.platform` reads its attribute.',
    code: [
      'from pydantic import BaseModel, Field, ValidationError\nfrom langchain.agents import create_agent\nfrom langchain.agents.structured_output import ToolStrategy\nfrom langchain.messages import AIMessage\nfrom rehearsal import Script\n\nclass Departure(BaseModel):\n    train: str\n    platform: int = Field(strict=True, ge=1)\n\nfor value in ["four", 0, 99]:\n    try:\n        row = Departure(train="T7", platform=value)\n        print("Accepted:", row)\n    except ValidationError:\n        print("Rejected:", value)\n\ncall = {"name": "Departure", "args": {"train": "T7", "platform": 4}, "id": "s1"}\nmodel = Script(responses=[AIMessage(content="", tool_calls=[call])])\nagent = create_agent(model=model, response_format=ToolStrategy(Departure))\nresult = agent.invoke({"messages": [("user", "Extract T7, platform 4.")]},\n                      {"recursion_limit": 8})\nprint("Parsed:", result["structured_response"])\nassert result["structured_response"].platform == 4',
    ],
    output:
      "Rejected: four\nRejected: 0\nAccepted: train='T7' platform=99\nParsed: train='T7' platform=4",
    question: "What two independent tests would you write?",
    answer:
      "Test the allowed field types and ranges. Separately compare the pair of train and platform with an authoritative record. Nine is possible at this station and still wrong for T7.",
  },
  {
    title: "Draw a railway junction in Python",
    intro:
      "The clerk must ask for clarification when a code is unknown. The rule is exact. Can we draw both paths and let the program follow the correct one?",
    text: '**LangGraph** runs workflows that share state. Think of state as a slip carried through the junction.\n\n- A **node** performs work. `read` adds the answer.\n- An **edge** names the next step. A conditional edge uses a function to choose it.\n- A **state update** contains just the fields a node changes.\n- A **reducer** specifies how to combine updates to a field. Here a later answer replaces an earlier one. Message histories often use `add_messages` to combine messages by ID.\n\n`compile` prepares an executable graph. The drawing shows every route. A **trace** shows one journey through it. `stream_mode="updates"` lets you see node updates as they happen. These are different from the text pieces in lesson 3.\n\nThe agent loop also uses a graph. Here you write the routing rule yourself.',
    python:
      '`TypedDict` describes keys for type checkers. `total=False` lets us omit keys initially. It performs no automatic runtime validation.\n`"clarify" if condition else END` selects one value. `add_node("read", read)` passes the function itself. `read(state)` would call it now.',
    code: [
      'from typing import TypedDict\nfrom langgraph.graph import StateGraph, START, END\nfrom station import platform\n\nclass State(TypedDict, total=False):\n    train: str\n    answer: str\n\ndef read(state):\n    return {"answer": platform.invoke({"train": state["train"]})}\n\ndef route(state):\n    return "clarify" if state["answer"] == "Unknown train" else END\n\ndef clarify(state):\n    return {"answer": "Please check your train code."}\n\nbuilder = StateGraph(State)\nbuilder.add_node("read", read)\nbuilder.add_node("clarify", clarify)\nbuilder.add_edge(START, "read")\nbuilder.add_conditional_edges("read", route, ["clarify", END])\nbuilder.add_edge("clarify", END)\ngraph = builder.compile()\n\ntrain = "T0"\nfor update in graph.stream({"train": train}, stream_mode="updates", version="v1"):\n    print(update)\nassert graph.invoke({"train": "T7"}) == {"train": "T7", "answer": "Platform 4"}',
    ],
    output:
      "{'read': {'answer': 'Unknown train'}}\n{'clarify': {'answer': 'Please check your train code.'}}",
    question: "Why does the first update omit the train code?",
    answer:
      "The node returns only the changed field. LangGraph merges this with the earlier state. The original code remains available.",
  },
  {
    title: "Pause before an announcement",
    intro:
      "A passenger reports a platform change. You prepare an announcement. A supervisor must approve the draft. What happens to your Python function while it waits?",
    text: "An **interrupt** lets the program return a question to its caller. The checkpointer preserves progress. The caller resumes with a value and the same thread ID. During replay, `interrupt` returns that value.\n\n**Count the entries into review.** On resume, execution starts again at the beginning of that node. The line before `interrupt` can run twice.\n\nA **side effect** changes something outside the calculation. Sending an announcement is a side effect. A repeated operation is **idempotent** if repeating it leaves the same intended effect. For a real send, use a unique operation ID and a service that rejects duplicates.\n\nThis example records a status only. A Boolean value stands in for a supervisor’s decision. No announcement goes out.",
    python:
      '`paused["__interrupt__"][0].value` reads the first pending question. `==` compares two values.\nThe example uses `False` for rejection. `Command(resume=choice)` carries the Boolean back into the graph.',
    code: [
      'from typing import TypedDict\nfrom langgraph.graph import StateGraph, START, END\nfrom langgraph.checkpoint.memory import InMemorySaver\nfrom langgraph.types import interrupt, Command\n\nclass State(TypedDict, total=False):\n    draft: str\n    status: str\n\ndef review(state):\n    print("Entered review")\n    approved = interrupt(state["draft"])\n    return {"status": "Approved" if approved else "Rejected"}\n\nbuilder = StateGraph(State)\nbuilder.add_node("review", review)\nbuilder.add_edge(START, "review")\nbuilder.add_edge("review", END)\ngraph = builder.compile(checkpointer=InMemorySaver())\nconfig = {"configurable": {"thread_id": "draft-1"}}\npaused = graph.invoke({"draft": "Announce platform 4?"}, config)\nprint("Paused:", paused["__interrupt__"][0].value)\nchoice = False  # The supervisor rejects this draft.\nresult = graph.invoke(Command(resume=choice), config)\nprint(result["status"])\nassert result["status"] == ("Approved" if choice else "Rejected")',
    ],
    output:
      "Entered review\nPaused: Announce platform 4?\nEntered review\nRejected",
    question: "Where would you place the real send?",
    answer:
      "After approval in a separate node. Check that the approved draft still matches the current draft. Enforce permission at the sender and prevent duplicate sends on retry.",
  },
  {
    title: "Where can you stop a tool call?",
    intro:
      "Give the clerk permission to read T7 only. A request for T8 arrives. How could you prevent the lookup even if the model insists?",
    text: "**Middleware** is code that runs around another operation. Think of a ticket inspector at a gate. `@wrap_tool_call` receives a request and the function that can perform it. The blocked branch never calls that function.\n\nDenied calls still need a result tied to the correct ID. An error message tells the next step what happened. It cannot force the next model reply to be honest.\n\n**Look for the two different outcomes.** We can stop a tool read. The script can still invent a platform. Lesson 16 deals with the display.\n\nA real service must also check the caller’s permissions at the data source. This classroom rule checks a string only. Treat text in retrieved documents as data. A sentence inside a document must never grant access.",
    python:
      "A function can receive another function. `handler(request)` transfers control to the next step. Returning a `ToolMessage` early skips that call.\n`!=` means “differs from”. `tool, reply = ...[-2:]` takes the last two messages in order.",
    code: [
      'from langchain.agents import create_agent\nfrom langchain.agents.middleware import wrap_tool_call\nfrom langchain.messages import ToolMessage\nfrom rehearsal import rehearsal\nfrom station import platform\n\n@wrap_tool_call\ndef check_train(request, handler):\n    call = request.tool_call\n    if call["args"].get("train") != "T7":\n        print("Policy blocked the call")\n        return ToolMessage(content="Denied", tool_call_id=call["id"], status="error")\n    print("Policy allowed the call")\n    return handler(request)\n\ntrain = "T8"\nagent = create_agent(model=rehearsal(train), tools=[platform], middleware=[check_train])\nresult = agent.invoke({"messages": [("user", f"Check {train}")]}, {"recursion_limit": 8})\ntool, reply = result["messages"][-2:]\nprint("Tool result:", tool.content)\nprint("Scripted reply:", reply.content)\nassert tool.content == ("Platform 4" if train == "T7" else "Denied")',
    ],
    output:
      "Policy blocked the call\nTool result: Denied\nScripted reply: Platform 4",
    question: "Could a sentence in the system prompt replace this check?",
    answer:
      "A prompt influences generated output. The guard controls whether the application executes the handler. Keep a separate permission check at the service too.",
  },
  {
    title: "How good is our agent?",
    intro:
      "A colleague demonstrates one perfect answer for T7. Take ten seconds to design a better test. Which two tickets do you hand over?",
    text: "An **evaluation** applies a repeatable check to examples. A **dataset** is the set of inputs and expected results. A **trajectory** is the path the agent took. We score both the path and the final reply.\n\nThe expected answers live independently in `cases`. The first score checks the tool name, arguments, call ID and returned evidence. The second checks exact reply text.\n\nThis makes the failure local. A different search engine would leave the last scripted card unchanged. One case would hide the defect.\n\n**Beware of the denominator.** Three hand-picked examples reveal a bug. They cannot predict real-world accuracy. An exact match suits fixed labels. It can penalise good paraphrases.",
    python:
      "`.items()` gives each key and value. `_` holds a value we ignore. `int(True)` adds one to the count.\n`+=` increases a total. The final assertion preserves the deliberately bad baseline so you can recognise it.",
    code: [
      'from langchain.agents import create_agent\nfrom rehearsal import rehearsal\nfrom station import platform\n\ncases = {"T7": "Platform 4", "T8": "Platform 9", "T0": "Unknown train"}\ncorrect = 0\nevidence = 0\nfor train, expected in cases.items():\n    agent = create_agent(model=rehearsal(train), tools=[platform])\n    result = agent.invoke({"messages": [("user", f"Check {train}")]}, {"recursion_limit": 8})\n    _, request, tool, answer = result["messages"]\n    call = request.tool_calls[0]\n    used_tool = (call["name"] == "platform" and call["args"] == {"train": train}\n                 and call["id"] == tool.tool_call_id and tool.content == expected)\n    evidence += int(used_tool)\n    correct += int(answer.content == expected)\n    print(train, "expected", expected, "| got", answer.content)\nprint("Correct lookup:", evidence, "/", len(cases))\nprint("Correct answer:", correct, "/", len(cases))\nassert (evidence, correct) == (3, 1)',
    ],
    output:
      "T7 expected Platform 4 | got Platform 4\nT8 expected Platform 9 | got Platform 4\nT0 expected Unknown train | got Platform 4\nCorrect lookup: 3 / 3\nCorrect answer: 1 / 3",
    question: "What should you measure after a change?",
    answer:
      "Keep the original cases. Add an unseen train, a denial and a reworded question. Compare lookups, supported answers, refusals and time per run separately. Repeat variable model runs.",
  },
  {
    title: "Can Qwen operate the station desk?",
    intro:
      "This time a real model reads the traveller’s sentence. We give it one small job. Extract a train code. Python decides whether to request the tool and what to show.",
    text: "Read `_generate` twice. On the first visit, `last` is a human message. The model predicts text. Python accepts only a T followed by digits that also appears as a separate word in the request.\n\nOn the second visit, `last` is a tool result. The adapter returns its content directly. That avoids the last-card error from lesson 6.\n\nThis **adapter** translates between the local generator and LangChain’s chat interface. It supports one prearranged tool. Python constructs the call. A model with native tool calling can instead receive several schemas and generate named requests itself.\n\n**Compare two prompts.** In a local trial, a request to return NONE for missing codes produced NONE even for T8. The shorter instruction below produced T8. Test other inputs before you trust it.",
    python:
      "`isinstance` checks an object’s type. `re.fullmatch` checks the entire string. `[0-9]+` means one or more digits. `split()` breaks text at spaces.\n`@property` lets the framework read a method like an attribute. `ChatGeneration` wraps one candidate. `ChatResult` holds the list of candidates. The adapter only supports this one tool.",
    code: [
      'import re\nfrom langchain.agents import create_agent\nfrom langchain.messages import AIMessage, ToolMessage\nfrom langchain_core.language_models import BaseChatModel\nfrom langchain_core.outputs import ChatGeneration, ChatResult\nfrom langchain_core.prompts import ChatPromptTemplate\nfrom local_model import local\nfrom station import platform\n\nprompt = ChatPromptTemplate.from_messages([\n    ("system", "Copy the code that starts with T followed by a digit. Output just the code."),\n    ("human", "{question}"),\n])\nextract = prompt | local\n\nclass Clerk(BaseChatModel):\n    @property\n    def _llm_type(self):\n        return "local-train-clerk"\n\n    def bind_tools(self, tools, **kwargs):\n        # This teaching adapter supports one prearranged tool.\n        return self\n\n    def _generate(self, messages, **kwargs):\n        last = messages[-1]\n        if isinstance(last, ToolMessage):\n            reply = AIMessage(content=last.content)\n        else:\n            code = extract.invoke({"question": last.content}).strip().upper()\n            print("Qwen extracted:", repr(code))\n            if re.fullmatch(r"T[0-9]+", code) and code in last.content.upper().split():\n                call = {"name": "platform", "args": {"train": code}, "id": "p1"}\n                reply = AIMessage(content="", tool_calls=[call])\n            else:\n                reply = AIMessage(content="Please give a code such as T7")\n        return ChatResult(generations=[ChatGeneration(message=reply)])\n\nagent = create_agent(model=Clerk(), tools=[platform])\nquestion = "I am taking T8 today. Which platform?"\nresult = agent.invoke({"messages": [("user", question)]}, {"recursion_limit": 8})\nfor message in result["messages"]:\n    print(message.type, "→", message.content or message.tool_calls)',
    ],
    output:
      "Qwen extracted: 'T8'\nhuman → I am taking T8 today. Which platform?\nai → [{'name': 'platform', 'args': {'train': 'T8'}, 'id': 'p1', 'type': 'tool_call'}]\ntool → Platform 9\nai → Platform 9",
    question: "Would you use this model just to read a printed T8?",
    answer:
      "A direct pattern match would usually suffice. This example makes the model boundary visible. It still cannot resolve multiple codes reliably or understand an ambiguous destination.",
  },
  {
    title: "Your turn at the desk",
    intro:
      "A passenger almost boarded the wrong train. You own the display. The agent can make mistakes. Can you keep the display from repeating them?",
    text: "Start with a display that trusts the last message. An empty history crashes it. An error can even match the final reply. Choose checks to make the display say “Check board” whenever evidence is missing or unreliable.\n\nAim for six passing cases. Turn off one check at a time. Which risk returns?",
    python:
      "Python counts from the end with negative numbers. `messages[-1]` means the last item. A short list can cause an IndexError. Test its length before you index it. An early `return` ends the function.",
    code: ["def publish(messages):\n    return messages[-1].content"],
    output:
      "PASS match → Platform 4\nFIX  conflict → Platform 4\nFIX  denial → Denied\nFIX  missing → Platform 4\nFIX  wrong role → Platform 4\nFIX  empty → IndexError\n1 / 6 checks passed",
    question: "Is it safe to publish any matching pair in a real station?",
    answer:
      "No. This exercise assumes a trusted, single lookup. Check the tool name, request ID, train, source and freshness as well. Bind the evidence to the current user. Add a test where valid messages belong to the wrong ticket.",
  },
];

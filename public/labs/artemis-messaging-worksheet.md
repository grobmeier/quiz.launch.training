# Messaging with Apache Artemis — worksheet

Content version: 1.1.0 | Reference revision: 908dde62b2362ba59498a6c351b62e1bf6e99a4e

https://github.com/grobmeier/artemis-java-jumpstart

Source, exercises and worked solutions are available on GitHub.

An online shop accepts orders while billing and shipping work independently. Follow an order through queues, events and a controlled failure.

## Prepare

- Java classes, loops, exceptions and basic Maven usage. No messaging experience required.

- A supplied JDK 21 and four separate cmd.exe terminals on Windows, or shells on Linux/macOS.

- Use a source checkout for coding. A trainer-supplied runtime ZIP supports all three demonstrations.

- Your own local broker. Docker, administrator rights and a remote broker are not required.

Source route. Start here if you have no runtime ZIP. Clone the repository below or extract the linked source archive. A folder with pom.xml and mvnw.cmd needs a build. Allow network access for the first build.

Runtime route. Extract the complete trainer package. Find lib/broker.jar, lib/lab.jar and scripts in the same project folder. Check Java, skip the three source steps, then open the terminals. You can finish the demonstrations without editing Java.

Keep the folder in the same location after the first broker start. The broker checks the path to protect your messages.

Source ZIP: https://github.com/grobmeier/artemis-java-jumpstart/archive/908dde62b2362ba59498a6c351b62e1bf6e99a4e.zip

The trainer can distribute a verified runtime ZIP and JDK 21 before the session. Extract both and follow RUN.md; local demonstrations need no Maven or network. Editing exercises needs the full source and a build environment. An offline source build additionally requires a prepared Maven Wrapper distribution and dependency/plugin cache. A runtime ZIP alone cannot compile exercises.

Work on your own local broker first. With a partner, alternate driver and navigator every 15–20 minutes: one operates, the other predicts and reconciles IDs. Each person demonstrates one changed condition.

Make your initial prediction before revealing hints or asking AI. AI assistance is optional and subject to company policy. Verify suggestions against your code and logs; do not provide credentials, confidential code or company data. You never need to upload prompts or chat histories.

Record predictions, business-ID sets and explanations locally. Nothing is submitted. All commands run in separate terminals as labelled. For repeats choose fresh namespaces consistently.

## Common setup

Verify java -version and javac -version use the supplied JDK 21. Set JAVA_HOME to its root in every terminal before building or running scripts. Use approved company proxy/certificate settings. Runtime ZIP users skip the source steps. Everyone checks the four terminal folders before broker start.

### Every terminal — environment — Check Java in each terminal

Any directory

Use JDK 21. On Windows, type cmd if your terminal opens PowerShell. Set JAVA_HOME to the JDK folder containing bin. Use set "JAVA_HOME=C:\Tools\jdk-21" and then set "PATH=%JAVA_HOME%\bin;%PATH%" in cmd.exe. In a shell use export JAVA_HOME="/path/to/jdk-21" and then export PATH="$JAVA_HOME/bin:$PATH". Replace the sample path. Repeat in each new terminal before checking the versions.

**Windows cmd.exe**

```bat
java -version
javac -version
echo %JAVA_HOME%
```

**Linux/macOS shell**

```sh
java -version
javac -version
printenv JAVA_HOME
```

Observe: Both version commands report 21. JAVA_HOME names the JDK directory containing bin, not bin itself. Stop here and ask your trainer for the supplied JDK if either command fails.

### Setup terminal — source only — Get the source once

Parent directory for your training checkout

For a fresh clone, run each command in order. Stop if a command fails. The local branch needs no GitHub account. If you extracted the source archive, open its folder and skip these commands. Runtime ZIP users skip to the terminal check.

**Windows cmd.exe**

```bat
git clone https://github.com/grobmeier/artemis-java-jumpstart.git
cd artemis-java-jumpstart
git switch -c feature/my-artemis-lab 908dde62b2362ba59498a6c351b62e1bf6e99a4e
```

**Linux/macOS shell**

```sh
git clone https://github.com/grobmeier/artemis-java-jumpstart.git
cd artemis-java-jumpstart
git switch -c feature/my-artemis-lab 908dde62b2362ba59498a6c351b62e1bf6e99a4e
```

Observe: The project folder contains pom.xml, mvnw.cmd and scripts. Keep this folder open for the next two steps.

### Setup terminal — source checkout only — Check the unbuilt source

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Run this before compilation. It does not need a lab JAR or a broker. If it fails, fix the reported JDK, JAVA_HOME or incomplete-download problem before continuing. Runtime ZIP users skip this source-only step.

**Windows cmd.exe**

```bat
.\scripts\doctor.cmd build
```

**Linux/macOS shell**

```sh
./scripts/doctor.sh build
```

Observe: BUILD_READY. The JDK and Maven Wrapper are present. Network/proxy access is checked during the next build.

### Setup terminal — source checkout only — Build and verify before opening broker terminals

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Only continue after the previous check succeeds. The first build downloads dependencies and runs real broker tests, so allow several minutes. Stop and read the build error if it fails. Runtime ZIP users skip this source-only step.

**Windows cmd.exe**

```bat
.\mvnw.cmd -Ptraining clean verify
```

**Linux/macOS shell**

```sh
./mvnw -Ptraining clean verify
```

Observe: BUILD SUCCESS. The training profile builds editable exercises and separate reference solutions. Its tests verify the reference implementation; green CI does not grade every trainee solution.

### Terminals 1 to 4 — both routes — Open four terminals in the same folder

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Use the lab folder in each window. Change directory with cd /d "C:\Training\Artemis Lab" in cmd.exe or cd "/path/to/lab" in a shell. Substitute your folder. Repeat the Java check above. Run this folder check in each window.

**Windows cmd.exe**

```bat
cd
dir /b scripts\broker.cmd scripts\doctor.cmd scripts\lab.cmd
```

**Linux/macOS shell**

```sh
pwd
ls scripts/broker.sh scripts/doctor.sh scripts/lab.sh
```

Observe: All four windows show the same folder and three scripts. Reserve Terminal 1 for the broker. Use Terminals 2 and 3 for clients and Terminal 4 for extra sends.

### Terminal 1 — broker — Start the broker in the foreground

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Start one broker only. It stays in the foreground. Leave this window open even when no prompt returns. Wait for BROKER_READY. Then switch to Terminal 3.

**Windows cmd.exe**

```bat
.\scripts\broker.cmd start
```

**Linux/macOS shell**

```sh
./scripts/broker.sh start
```

Observe: BROKER_READY. Default TCP address: 127.0.0.1:61616, local loopback only.

### Terminal 3 — inspection — Check the runtime connection

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Use Terminal 3 in the same lab root. The station commands use explicit namespaces. For a repeat, replace the namespace in every cooperating client with a fresh value.

**Windows cmd.exe**

```bat
.\scripts\doctor.cmd runtime
```

**Linux/macOS shell**

```sh
./scripts/doctor.sh runtime
```

Observe: Look for Profile=local and “TCP, authentication successful”. The connection check prints “Broker connection verified.” Older versions print “Port is occupied by the broker.” Both mean success after authentication. Keep Terminal 1 open. Start Station 1 next.

## Troubleshooting

**No prompt after BROKER_READY** — This is normal. Leave Terminal 1 open. Use Terminal 3 for the connection check. A second start in this folder reports “Broker is running or reset is active”.

**Script or build artifact missing** — Check the current folder in this terminal. It must contain scripts. Source needs BUILD SUCCESS. A runtime package needs both JARs under lib. On Linux or macOS, use chmod +x scripts/*.sh and, for source only, chmod +x mvnw if extraction removed execute permissions.

**Port is occupied at startup** — Check whether your own broker already shows BROKER_READY. If another application uses 61616, leave it running. Choose a free port, for example 61620. Set LAB_PORT in every terminal before starting the broker and clients. Use set "LAB_PORT=61620" in cmd.exe or export LAB_PORT=61620 in a shell.

**Broker port is unreachable** — Check that Terminal 1 still shows a running broker. Compare its host and port with the doctor output. Use the same lab folder, local profile and port in each terminal. Repeat the connection check before sending.

**Data path or ownership refused** — Return to the original folder or extract a fresh copy into a new folder. Keep the existing data and ownership markers intact.

**Unexpected count or timeout** — Check the scenario and namespace in each terminal. A namespace separates one experiment from another. For example, change pilot-q1 to pilot-q1b in every S01 command for a new run. Stop the old clients first. Never send a second batch blindly.

lab = finished demos; exercises = editable implementations; solutions = separate worked examples in the training repository. Stop clients and your broker before rebuilding changed source with -Ptraining; Windows may lock running JARs. Restart the broker after BUILD SUCCESS. Green reference CI is not automatic grading of your implementation.

## Station 1: Queues and competing consumers

45 minutes | S01 / S02 · Exercise A

Explain how a queue retains waiting work and how consumers share it.

Shipping workers process order commands. When workers stop, orders should wait. When a second worker joins, it should help with the same backlog.

Topology: Order producer → One queue → Worker Alice / Worker Bob

The producer sends to one queue. Alice and Bob compete for its work; they do not each receive a full copy.

### 1. Predict

If two workers consume the same queue, which orders will each worker receive? What remains available when both workers stop?

My prediction:

____________________________________________________________

### 2. Run

### Terminal 3 — producer / inspection — Send with no worker

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Leave Terminal 2 idle. Terminal 1 must already show BROKER_READY. Use pilot-q1 only for a fresh run. Match id= across SEND and COMMIT. The order number alone can repeat across batches.

**Windows cmd.exe**

```bat
.\scripts\lab.cmd s01 produce --count 10 --namespace pilot-q1
.\scripts\lab.cmd s01 browse --namespace pilot-q1
```

**Linux/macOS shell**

```sh
./scripts/lab.sh s01 produce --count 10 --namespace pilot-q1
./scripts/lab.sh s01 browse --namespace pilot-q1
```

Observe: Ten SEND business IDs and visible=10. Copy the ID set into your worksheet.

### Terminal 2 — worker Alice — Process the waiting batch

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Use the same namespace as the producer. This bounded worker exits after ten deliveries.

**Windows cmd.exe**

```bat
.\scripts\lab.cmd s01 consume --worker alice --count 10 --namespace pilot-q1
```

**Linux/macOS shell**

```sh
./scripts/lab.sh s01 consume --worker alice --count 10 --namespace pilot-q1
```

Observe: Ten COMMIT records. Reconcile the committed business IDs with the sent set.

### Terminal 3 — inspection — Inspect after the worker exits

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Wait for Terminal 2 to finish before browsing.

**Windows cmd.exe**

```bat
.\scripts\lab.cmd s01 browse --namespace pilot-q1
```

**Linux/macOS shell**

```sh
./scripts/lab.sh s01 browse --namespace pilot-q1
```

Observe: visible=0. Browsing is a snapshot and excludes active deliveries.

### Terminal 2 — worker Alice — Start the first competing worker

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Use a new namespace, pilot-q2. Leave Alice running. WAITING means the worker is active. Older versions print TIMEOUT in continuous mode. Start Bob in Terminal 3.

**Windows cmd.exe**

```bat
.\scripts\lab.cmd s02 consume --worker alice --continuous --timeout 300000 --sleep 150 --namespace pilot-q2
```

**Linux/macOS shell**

```sh
./scripts/lab.sh s02 consume --worker alice --continuous --timeout 300000 --sleep 150 --namespace pilot-q2
```

Observe: Wait for READY in Terminal 2.

### Terminal 3 — worker Bob — Start the second competing worker

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Do not publish until BOTH workers show READY. Each worker owns a connection and transacted session.

**Windows cmd.exe**

```bat
.\scripts\lab.cmd s02 consume --worker bob --continuous --timeout 300000 --sleep 150 --namespace pilot-q2
```

**Linux/macOS shell**

```sh
./scripts/lab.sh s02 consume --worker bob --continuous --timeout 300000 --sleep 150 --namespace pilot-q2
```

Observe: Wait for READY in Terminal 3.

### Terminal 4 — producer / inspection — Send shared work

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Only after both READY signals. Keep the workers running until the combined committed set is complete.

**Windows cmd.exe**

```bat
.\scripts\lab.cmd s02 produce --count 10 --namespace pilot-q2
```

**Linux/macOS shell**

```sh
./scripts/lab.sh s02 produce --count 10 --namespace pilot-q2
```

Observe: Look at Terminals 2 and 3 for action=COMMIT. Both workers participate. The union of their committed IDs equals the sent set, and their sets are disjoint in this controlled failure-free run. An equal split or alternating order is not required.

My evidence / sent and committed ID sets:

____________________________________________________________

### 3. Break

### Terminals 2 and 3 — workers — Stop both workers after the complete set

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Use Ctrl+C in each worker terminal after all ten business IDs have committed. Do not crash during processing in this experiment; Station 3 covers that case.

Observe: Both worker processes have exited.

### Terminal 4 — inspection — Check the empty queue before sending

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Both workers must have exited. Stop here if the count differs. Compare the sent and committed IDs before sending more.

**Windows cmd.exe**

```bat
.\scripts\lab.cmd s02 browse --namespace pilot-q2
```

**Linux/macOS shell**

```sh
./scripts/lab.sh s02 browse --namespace pilot-q2
```

Observe: visible=0. Only now send the next batch.

### Terminal 4 — producer / inspection — Create a backlog

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Send three orders while both workers remain stopped.

**Windows cmd.exe**

```bat
.\scripts\lab.cmd s02 produce --count 3 --namespace pilot-q2
.\scripts\lab.cmd s02 browse --namespace pilot-q2
```

**Linux/macOS shell**

```sh
./scripts/lab.sh s02 produce --count 3 --namespace pilot-q2
./scripts/lab.sh s02 browse --namespace pilot-q2
```

Observe: The last browse shows visible=3. Work is retained even though processing has stopped.

My evidence / sent and committed ID sets:

____________________________________________________________

### 4. Explain

- Where did the three waiting orders live after the producer exited?

- Show the sent and committed ID sets. Why do ten total commits not imply ten at each worker?

- Find receive, business work and session.commit() in the Java code. How does a missing commit change the conclusion?

My explanation:

____________________________________________________________

### Staged hints (after prediction)

Hint 1: A queue retains work for its consumers. Two consumers on that queue share deliveries; they are not independent subscriptions.

Hint 2: Use a transacted session per worker. Receive, perform the simulated work, then commit. Use continuous mode when each worker’s share is unknown and compare the combined business-ID set.

### Self-checks

1. A producer sends persistent orders with no worker running. What should you observe?

   A. The orders wait at the broker.

   B. All orders disappear when the producer exits.

   C. A second producer must stay connected.

My answer and reason: ________________________________________

2. Two workers consume one queue. Does each receive a complete copy?

   A. Yes, both must receive all ten orders.

   B. No. They share the work on that queue.

My answer and reason: ________________________________________

3. Which is a valid success criterion for the controlled two-worker run?

   A. Exactly five commits per worker, alternating every time.

   B. The complete combined ID set, no duplicate commits, both workers participating.

My answer and reason: ________________________________________

### Clean up the demonstration

### Terminal 2 — worker — Drain the known three-order backlog

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Both continuous workers must be stopped. Process the three orders created in the Break step.

**Windows cmd.exe**

```bat
.\scripts\lab.cmd s02 consume --worker cleanup --count 3 --namespace pilot-q2
```

**Linux/macOS shell**

```sh
./scripts/lab.sh s02 consume --worker cleanup --count 3 --namespace pilot-q2
```

Observe: Three COMMITs, then process exit.

### Terminal 4 — inspection — Confirm the station is clear

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Wait for the cleanup worker to exit. Leave the local broker running for Station 2.

**Windows cmd.exe**

```bat
.\scripts\lab.cmd s02 browse --namespace pilot-q2
```

**Linux/macOS shell**

```sh
./scripts/lab.sh s02 browse --namespace pilot-q2
```

Observe: visible=0. If your adaptation used another namespace, drain its known remaining count separately.

### 5. Adapt

Runtime ZIP users predict the change and skip to the reflection.

Implement the producer and transacted consumer in AExercise.java. Use the S02 queue. Change the batch size to four. Predict how many commits you will see.

Source only: exercises/src/main/java/de/jumpstart/AExercise.java · https://github.com/grobmeier/artemis-java-jumpstart/blob/908dde62b2362ba59498a6c351b62e1bf6e99a4e/docs/exercises.md

Source only. Finish the demonstration and cleanup first. The exercises launcher exits with code 2 until you implement the task. The lab launcher always runs the finished demo. Stop the clients. Use a fresh namespace for each attempt.

### Terminal 4 — control — Stop the broker before rebuilding

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Close all clients first. Windows can lock running JARs.

**Windows cmd.exe**

```bat
.\scripts\broker.cmd stop
```

**Linux/macOS shell**

```sh
./scripts/broker.sh stop
```

Observe: Wait for Terminal 1 to return to its prompt.

### Terminal 1 — source — Rebuild the edited source

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Run this in the source folder. Stop if the build fails.

**Windows cmd.exe**

```bat
.\mvnw.cmd -Ptraining clean verify
```

**Linux/macOS shell**

```sh
./mvnw -Ptraining clean verify
```

Observe: BUILD SUCCESS checks the reference code. Run your own exercise below to check your changes.

### Terminal 1 — broker — Start the broker in the foreground

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Start one broker only. It stays in the foreground. Leave this window open even when no prompt returns. Wait for BROKER_READY. Then switch to Terminal 3.

**Windows cmd.exe**

```bat
.\scripts\broker.cmd start
```

**Linux/macOS shell**

```sh
./scripts/broker.sh start
```

Observe: BROKER_READY. Default TCP address: 127.0.0.1:61616, local loopback only.

### Terminal 3 — inspection — Check the runtime connection

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Use Terminal 3 in the same lab root. The station commands use explicit namespaces. For a repeat, replace the namespace in every cooperating client with a fresh value.

**Windows cmd.exe**

```bat
.\scripts\doctor.cmd runtime
```

**Linux/macOS shell**

```sh
./scripts/doctor.sh runtime
```

Observe: Look for authentication successful. Now test your changes.

### Terminal 3 — exercise A — Send four orders

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Run your rebuilt producer first.

**Windows cmd.exe**

```bat
.\scripts\exercises.cmd A produce --count 4 --namespace task-a
```

**Linux/macOS shell**

```sh
./scripts/exercises.sh A produce --count 4 --namespace task-a
```

Observe: Four SEND records.

### Terminal 2 — exercise A — Consume the four orders

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Use the same namespace. Compare the IDs with Terminal 3.

**Windows cmd.exe**

```bat
.\scripts\exercises.cmd A consume --worker alice --count 4 --namespace task-a
```

**Linux/macOS shell**

```sh
./scripts/exercises.sh A consume --worker alice --count 4 --namespace task-a
```

Observe: Four matching COMMIT records. The worker exits.

My changed condition, prediction and result:

____________________________________________________________

Which suggestion did you accept or reject, and what evidence informed that decision?

My reflection:

____________________________________________________________

### Completion (self-assessment)

- [ ] I showed waiting work and an empty queue after processing.

- [ ] I reconciled all business IDs and explained shared consumption.

- [ ] I drained the three waiting orders and checked visible=0.

## Station 2: Events and independent subscribers

45 minutes | S03 · Exercise B · S04 optional

Distinguish shared work from independent interest in the same event.

An accepted order matters to both billing and shipping. Each service needs its own complete set of future OrderCreated events, even though they work at different speeds.

Topology: Order events → topic → Billing subscription → Shipping subscription

The topic fans out to independent billing and shipping subscriptions. Both active subscribers receive every published event; they do not share one queue.

### 1. Predict

How will billing and shipping differ from the two workers in Station 1? Which events will a subscriber created after the first batch receive?

My prediction:

____________________________________________________________

### 2. Run

### Terminal 2 — billing — Create the billing interest

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Terminal 1 remains the local broker. Billing and shipping use independent non-durable consumers, each with its own connection. Start the other subscriber and producer within the five-minute receive timeout; if you time out before publishing, restart both in a fresh namespace before sending.

**Windows cmd.exe**

```bat
.\scripts\lab.cmd s03 subscribe --subscription billing --worker billing --count 3 --timeout 300000 --namespace pilot-events
```

**Linux/macOS shell**

```sh
./scripts/lab.sh s03 subscribe --subscription billing --worker billing --count 3 --timeout 300000 --namespace pilot-events
```

Observe: READY in Terminal 2, before publishing.

### Terminal 3 — shipping — Create the shipping interest

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Use the same topic namespace and a separate process. Do not publish yet.

**Windows cmd.exe**

```bat
.\scripts\lab.cmd s03 subscribe --subscription shipping --worker shipping --count 3 --timeout 300000 --namespace pilot-events
```

**Linux/macOS shell**

```sh
./scripts/lab.sh s03 subscribe --subscription shipping --worker shipping --count 3 --timeout 300000 --namespace pilot-events
```

Observe: READY in Terminal 3. Both subscribers must now be ready.

### Terminal 4 — producer — Publish the first three events

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Only after both subscribers show READY. Record the SEND IDs and compare them with each subscriber’s COMMIT set after both exit.

**Windows cmd.exe**

```bat
.\scripts\lab.cmd s03 produce --count 3 --namespace pilot-events
```

**Linux/macOS shell**

```sh
./scripts/lab.sh s03 produce --count 3 --namespace pilot-events
```

Observe: Billing receives all three business event IDs. Shipping independently receives those same three IDs. Repeated IDs across independent subscriptions are expected copies.

### Terminal 2 — late subscriber — Create a late interest

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

The initial billing process has exited. This new non-durable subscriber is created after the first batch. Its CLI subscription label does not register an offline durable identity.

**Windows cmd.exe**

```bat
.\scripts\lab.cmd s03 subscribe --subscription late --worker late --count 2 --timeout 300000 --namespace pilot-events
```

**Linux/macOS shell**

```sh
./scripts/lab.sh s03 subscribe --subscription late --worker late --count 2 --timeout 300000 --namespace pilot-events
```

Observe: READY for late, with no replay of the earlier three events.

### Terminal 4 — producer — Publish two future events

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Wait for late to show READY first. Compare its set only with this second SEND set.

**Windows cmd.exe**

```bat
.\scripts\lab.cmd s03 produce --count 2 --namespace pilot-events
```

**Linux/macOS shell**

```sh
./scripts/lab.sh s03 produce --count 2 --namespace pilot-events
```

Observe: Late receives exactly the two future IDs and exits. It does not receive the original three.

My evidence / sent and committed ID sets:

____________________________________________________________

### 3. Break

### Terminal 4 — producer — Publish before the next subscriber exists

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

All prior bounded subscribers must have exited. Predict the result before sending. Use a fresh namespace for this controlled missing-history experiment.

**Windows cmd.exe**

```bat
.\scripts\lab.cmd s03 produce --count 2 --namespace pilot-late-break
```

**Linux/macOS shell**

```sh
./scripts/lab.sh s03 produce --count 2 --namespace pilot-late-break
```

Observe: Two SEND records. There is no active non-durable subscriber to receive them.

### Terminal 2 — new subscriber — Observe missing history with a bounded wait

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Now subscribe, without sending any new events. The five-second timeout is deliberate. Do not retry indefinitely or assume a networking failure.

**Windows cmd.exe**

```bat
.\scripts\lab.cmd s03 subscribe --subscription after --worker after --count 2 --timeout 5000 --namespace pilot-late-break
```

**Linux/macOS shell**

```sh
./scripts/lab.sh s03 subscribe --subscription after --worker after --count 2 --timeout 5000 --namespace pilot-late-break
```

Observe: READY, then TIMEOUT scenario=s03 received=0 and “Error: Receive timeout expired” with exit code 2. This is the expected result here. This subscriber did not exist for the earlier sends, so the result is expected.

My evidence / sent and committed ID sets:

____________________________________________________________

### 4. Explain

- Compare the two complete first-batch ID sets with Station 1’s shared set. Where was a copy created?

- Why did late receive only the second batch? Why does the CLI label not create durability?

- What would need to be registered before an offline period? Keep durable subscription identity and persistent message delivery as separate properties. S04 is an optional follow-up.

My explanation:

____________________________________________________________

### Staged hints (after prediction)

Hint 1: Independent interests need independent subscriptions. Two consumers on the same queue would divide one copy.

Hint 2: Create each consumer, call connection.start(), then signal READY before publishing. A new non-durable consumer has no prior history. Durable interest must be registered first with a stable identity.

### Self-checks

1. Billing and shipping have separate active subscriptions. Three events are published after both are READY. What is expected?

   A. Three events in total shared between the services.

   B. The complete three-event set at each service.

My answer and reason: ________________________________________

2. A new non-durable subscriber starts after the first three events. What history does it receive?

   A. All previous events because it has a subscription label.

   B. None of that earlier batch; only events published while it is active.

My answer and reason: ________________________________________

3. Which change can retain events for an offline interest?

   A. Register a durable subscription before the offline sends and reconnect with its stable identity.

   B. Create a new non-durable subscription after publishing.

My answer and reason: ________________________________________

### Clean up the demonstration

### Terminals 2 and 3 — subscribers — Close remaining non-durable consumers

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

The bounded subscribers should have exited. Stop any adaptation consumers still running with Ctrl+C. Keep the local broker in Terminal 1 for Station 3.

Observe: No subscriber process remains active. Non-durable subscription resources disappear with their connections; there is no durable identity to unsubscribe in S03.

### 5. Adapt

Runtime ZIP users predict the change and skip to the reflection.

Implement the topic subscriber in BExercise.java. Add analytics as a third service. In this new batch, run analytics and shipping while billing is offline. Predict who will receive the two events.

Source only: exercises/src/main/java/de/jumpstart/BExercise.java · https://github.com/grobmeier/artemis-java-jumpstart/blob/908dde62b2362ba59498a6c351b62e1bf6e99a4e/docs/exercises.md

Source only. Finish the demonstration and cleanup first. The exercises launcher exits with code 2 until you implement the task. The lab launcher always runs the finished demo. Stop the clients. Use a fresh namespace for each attempt.

### Terminal 4 — control — Stop the broker before rebuilding

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Close all clients first. Windows can lock running JARs.

**Windows cmd.exe**

```bat
.\scripts\broker.cmd stop
```

**Linux/macOS shell**

```sh
./scripts/broker.sh stop
```

Observe: Wait for Terminal 1 to return to its prompt.

### Terminal 1 — source — Rebuild the edited source

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Run this in the source folder. Stop if the build fails.

**Windows cmd.exe**

```bat
.\mvnw.cmd -Ptraining clean verify
```

**Linux/macOS shell**

```sh
./mvnw -Ptraining clean verify
```

Observe: BUILD SUCCESS checks the reference code. Run your own exercise below to check your changes.

### Terminal 1 — broker — Start the broker in the foreground

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Start one broker only. It stays in the foreground. Leave this window open even when no prompt returns. Wait for BROKER_READY. Then switch to Terminal 3.

**Windows cmd.exe**

```bat
.\scripts\broker.cmd start
```

**Linux/macOS shell**

```sh
./scripts/broker.sh start
```

Observe: BROKER_READY. Default TCP address: 127.0.0.1:61616, local loopback only.

### Terminal 3 — inspection — Check the runtime connection

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Use Terminal 3 in the same lab root. The station commands use explicit namespaces. For a repeat, replace the namespace in every cooperating client with a fresh value.

**Windows cmd.exe**

```bat
.\scripts\doctor.cmd runtime
```

**Linux/macOS shell**

```sh
./scripts/doctor.sh runtime
```

Observe: Look for authentication successful. Now test your changes.

### Terminal 2 — exercise B — Start analytics

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Use your rebuilt subscriber. Leave it running.

**Windows cmd.exe**

```bat
.\scripts\exercises.cmd B subscribe --worker analytics --subscription analytics --count 2 --timeout 300000 --namespace task-b
```

**Linux/macOS shell**

```sh
./scripts/exercises.sh B subscribe --worker analytics --subscription analytics --count 2 --timeout 300000 --namespace task-b
```

Observe: READY for analytics.

### Terminal 3 — shipping — Start shipping

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Use the finished demo as a second independent subscriber.

**Windows cmd.exe**

```bat
.\scripts\lab.cmd s03 subscribe --worker shipping --subscription shipping --count 2 --timeout 300000 --namespace task-b
```

**Linux/macOS shell**

```sh
./scripts/lab.sh s03 subscribe --worker shipping --subscription shipping --count 2 --timeout 300000 --namespace task-b
```

Observe: READY for shipping.

### Terminal 4 — producer — Publish after both READY signals

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Leave billing offline. Send one batch only.

**Windows cmd.exe**

```bat
.\scripts\lab.cmd s03 produce --count 2 --namespace task-b
```

**Linux/macOS shell**

```sh
./scripts/lab.sh s03 produce --count 2 --namespace task-b
```

Observe: Each active subscriber commits the same two IDs and exits. Billing gets no history.

My changed condition, prediction and result:

____________________________________________________________

Which suggestion did you accept or reject, and what evidence informed that decision?

My reflection:

____________________________________________________________

### Completion (self-assessment)

- [ ] I showed the complete first-batch set at billing and shipping.

- [ ] I explained the late subscriber’s two-event result and expected timeout.

- [ ] I can explain why a new non-durable subscriber misses earlier events.

## Station 3: Acknowledgement, retry and dead letters

60 minutes | S05 / S06 · Exercise D

Explain what is confirmed, what can be delivered again, and how failed work is recovered deliberately.

A shipping worker receives an order and fails before confirming it. Another order contains invalid business data. Recover deliberately without treating a receive as a completed business effect.

Topology: Order queue → Transacted worker · rollback / commit → After 3 failed attempts → DLQ → repair / replay

A transacted worker commits healthy orders or rolls back failed deliveries. After three failed total attempts, invalid work moves to a dead letter queue for inspection and deliberate repaired replay.

### 1. Predict

If a worker receives an order and stops before JMS commit, can that same business ID return? Will waiting and retrying repair an invalid order?

My prediction:

____________________________________________________________

### 2. Run

### Terminal 3 — producer — Send one identifiable order

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

The local broker remains in Terminal 1. Use a fresh namespace for this rollback experiment.

**Windows cmd.exe**

```bat
.\scripts\lab.cmd s05 produce --count 1 --id ack-demo --namespace pilot-ack
```

**Linux/macOS shell**

```sh
./scripts/lab.sh s05 produce --count 1 --id ack-demo --namespace pilot-ack
```

Observe: One SEND. Record its business ID and JMSMessageID separately.

### Terminal 2 — worker — Receive, then roll back

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

This worker intentionally rolls back one delivery and exits. It does not commit a successful business result.

**Windows cmd.exe**

```bat
.\scripts\lab.cmd s05 consume --count 1 --rollback --namespace pilot-ack
```

**Linux/macOS shell**

```sh
./scripts/lab.sh s05 consume --count 1 --rollback --namespace pilot-ack
```

Observe: RECEIVE followed by ROLLBACK for the same business ID.

### Terminal 2 — recovery worker — Receive the rolled-back work again

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Use the same namespace. This run commits the recovered delivery.

**Windows cmd.exe**

```bat
.\scripts\lab.cmd s05 consume --count 1 --timeout 10000 --namespace pilot-ack
```

**Linux/macOS shell**

```sh
./scripts/lab.sh s05 consume --count 1 --timeout 10000 --namespace pilot-ack
```

Observe: Same business ID, JMSRedelivered=true and attempt=2 in this controlled run; then COMMIT. An unavailable delivery count is reported as unknown, not invented.

My evidence / sent and committed ID sets:

____________________________________________________________

### 3. Break

### Terminal 3 — producer — Prepare a fresh crash experiment

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Choose a separate namespace so prior delivery attempts do not affect this comparison.

**Windows cmd.exe**

```bat
.\scripts\lab.cmd s05 produce --count 1 --id crash-demo --namespace pilot-crash
```

**Linux/macOS shell**

```sh
./scripts/lab.sh s05 produce --count 1 --id crash-demo --namespace pilot-crash
```

Observe: One fresh business ID to compare across the crash.

### Terminal 2 — worker — Crash before JMS commit

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

The --crash option deliberately terminates this client process. Expect exit code 17. Keep the broker running. Continue with the recovery worker in the same terminal.

**Windows cmd.exe**

```bat
.\scripts\lab.cmd s05 consume --count 1 --crash --namespace pilot-crash
```

**Linux/macOS shell**

```sh
./scripts/lab.sh s05 consume --count 1 --crash --namespace pilot-crash
```

Observe: RECEIVE, CRASH_BEFORE_JMS_COMMIT and exit 17. There is no successful JMS COMMIT.

### Terminal 2 — recovery worker — Wait for broker detection and redelivery

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

The broker may need several seconds to detect the dead connection. Use the bounded ten-second recovery timeout.

**Windows cmd.exe**

```bat
.\scripts\lab.cmd s05 consume --count 1 --timeout 10000 --namespace pilot-crash
```

**Linux/macOS shell**

```sh
./scripts/lab.sh s05 consume --count 1 --timeout 10000 --namespace pilot-crash
```

Observe: The same business ID returns with redelivery metadata, then commits. Receive alone did not confirm completion.

### Terminal 3 — producer — Send healthy work and one invalid order

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

S06 makes order-2 invalid by setting priorityClass=invalid. Use a fresh namespace for this three-order experiment.

**Windows cmd.exe**

```bat
.\scripts\lab.cmd s06 produce --count 3 --namespace pilot-retry
```

**Linux/macOS shell**

```sh
./scripts/lab.sh s06 produce --count 3 --namespace pilot-retry
```

Observe: Three SEND business IDs. Identify the business ID associated with order-2.

### Terminal 2 — worker — Observe the attempt limit

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

count counts ALL deliveries, including rollbacks. Two healthy deliveries plus three attempts at the invalid order means five receives.

**Windows cmd.exe**

```bat
.\scripts\lab.cmd s06 consume --count 5 --namespace pilot-retry
```

**Linux/macOS shell**

```sh
./scripts/lab.sh s06 consume --count 5 --namespace pilot-retry
```

Observe: Two healthy COMMITs, three ROLLBACKs for the invalid business ID, approximately 500 ms redelivery delay. Three total attempts are two additional retries. Healthy work continues.

### Terminal 3 — inspection — Inspect before repairing

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Wait for the worker to exit. DLQ means dead letter queue: failed work retained for investigation after the attempt limit.

**Windows cmd.exe**

```bat
.\scripts\lab.cmd s06 browse --target dlq --namespace pilot-retry
```

**Linux/macOS shell**

```sh
./scripts/lab.sh s06 browse --target dlq --namespace pilot-retry
```

Observe: Exactly one failed business ID, matching order-2. Browsing does not consume it.

### Terminal 3 — deliberate replay — Repair and replay the known failed order

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

The demonstration repairs priorityClass in both JSON payload and JMS properties, then commits its DLQ receive and new send together. Replaying without fixing invalid data would fail again.

**Windows cmd.exe**

```bat
.\scripts\lab.cmd s06 replay --count 1 --namespace pilot-retry
```

**Linux/macOS shell**

```sh
./scripts/lab.sh s06 replay --count 1 --namespace pilot-retry
```

Observe: REPLAY preserves the business ID and produces a new technical JMS send. Business identity and JMSMessageID are different concepts.

### Terminal 2 — worker — Process the repaired work

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Consume the deliberate replay from the same namespace.

**Windows cmd.exe**

```bat
.\scripts\lab.cmd s06 consume --count 1 --namespace pilot-retry
```

**Linux/macOS shell**

```sh
./scripts/lab.sh s06 consume --count 1 --namespace pilot-retry
```

Observe: One successful COMMIT for the repaired business ID.

My evidence / sent and committed ID sets:

____________________________________________________________

### 4. Explain

- In a transacted session, commit confirms receives and publishes sends against the same broker; rollback reverses both. Find these calls in the Java code.

- AUTO_ACKNOWLEDGE confirms a synchronous delivery when receive returns successfully, or a listener delivery after onMessage returns successfully. Later business failure is not automatically protected.

- CLIENT_ACKNOWLEDGE acknowledges all messages consumed so far in that session, not just the individual message object. These lab workers instead use explicit transacted sessions.

- Compare the business ID and delivery metadata before and after rollback/crash. Explain three total attempts versus two retries and why invalid business data needs repair.

- At-least-once delivery permits duplicates. A JMS commit does not prove an external payment or email happened once. S09’s atomic local H2 effect is a later extension, not an end-to-end exactly-once guarantee.

My explanation:

____________________________________________________________

### Staged hints (after prediction)

Hint 1: Locate the transaction boundary. A receive and an external business effect are different events. An uncommitted delivery can be delivered again.

Hint 2: Rollback priorityClass=invalid; commit healthy work. With three produced messages, count=5 includes two healthy deliveries plus three poison attempts. Repair both payload and property on deliberate replay, preserving the business ID.

### Self-checks

1. A transacted worker crashes after receive and before JMS commit. What must you allow for?

   A. The same business ID can be delivered again.

   B. Receive proves the external business effect happened exactly once.

My answer and reason: ________________________________________

2. The broker permits three total delivery attempts. How many additional retries follow the first attempt?

   A. Three retries.

   B. Two retries.

My answer and reason: ________________________________________

3. What is the deliberate recovery path for invalid business data in the DLQ?

   A. Replay forever until waiting makes the data valid.

   B. Inspect, repair payload and properties, preserve the business ID, then replay and verify.

My answer and reason: ________________________________________

### Clean up the demonstration

### Terminal 3 — inspection — Verify empty input and DLQ

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Wait for the repaired worker to exit. These two snapshots should agree with your recorded commits.

**Windows cmd.exe**

```bat
.\scripts\lab.cmd s06 browse --namespace pilot-retry
.\scripts\lab.cmd s06 browse --target dlq --namespace pilot-retry
```

**Linux/macOS shell**

```sh
./scripts/lab.sh s06 browse --namespace pilot-retry
./scripts/lab.sh s06 browse --target dlq --namespace pilot-retry
```

Observe: Both show visible=0. If either differs, investigate your business-ID evidence before removing anything.

### Terminal 3 — inspection — Check the acknowledgement experiments

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Both recovery workers should already have exited. Drain any adaptation namespace separately using its known count; stop remaining workers.

**Windows cmd.exe**

```bat
.\scripts\lab.cmd s05 browse --namespace pilot-ack
.\scripts\lab.cmd s05 browse --namespace pilot-crash
```

**Linux/macOS shell**

```sh
./scripts/lab.sh s05 browse --namespace pilot-ack
./scripts/lab.sh s05 browse --namespace pilot-crash
```

Observe: Both show visible=0. Continue to the lab recap to stop your owned local broker.

### 5. Adapt

Runtime ZIP users predict the change and skip to the reflection.

Implement the consumer in DExercise.java. Roll back priorityClass=invalid and commit healthy work. Count every receive, including failed attempts. Use the demo for sending, inspection and repair.

Source only: exercises/src/main/java/de/jumpstart/DExercise.java · https://github.com/grobmeier/artemis-java-jumpstart/blob/908dde62b2362ba59498a6c351b62e1bf6e99a4e/docs/exercises.md

Source only. Finish the demonstration and cleanup first. The exercises launcher exits with code 2 until you implement the task. The lab launcher always runs the finished demo. Stop the clients. Use a fresh namespace for each attempt.

### Terminal 4 — control — Stop the broker before rebuilding

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Close all clients first. Windows can lock running JARs.

**Windows cmd.exe**

```bat
.\scripts\broker.cmd stop
```

**Linux/macOS shell**

```sh
./scripts/broker.sh stop
```

Observe: Wait for Terminal 1 to return to its prompt.

### Terminal 1 — source — Rebuild the edited source

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Run this in the source folder. Stop if the build fails.

**Windows cmd.exe**

```bat
.\mvnw.cmd -Ptraining clean verify
```

**Linux/macOS shell**

```sh
./mvnw -Ptraining clean verify
```

Observe: BUILD SUCCESS checks the reference code. Run your own exercise below to check your changes.

### Terminal 1 — broker — Start the broker in the foreground

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Start one broker only. It stays in the foreground. Leave this window open even when no prompt returns. Wait for BROKER_READY. Then switch to Terminal 3.

**Windows cmd.exe**

```bat
.\scripts\broker.cmd start
```

**Linux/macOS shell**

```sh
./scripts/broker.sh start
```

Observe: BROKER_READY. Default TCP address: 127.0.0.1:61616, local loopback only.

### Terminal 3 — inspection — Check the runtime connection

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Use Terminal 3 in the same lab root. The station commands use explicit namespaces. For a repeat, replace the namespace in every cooperating client with a fresh value.

**Windows cmd.exe**

```bat
.\scripts\doctor.cmd runtime
```

**Linux/macOS shell**

```sh
./scripts/doctor.sh runtime
```

Observe: Look for authentication successful. Now test your changes.

### Terminal 3 — producer — Seed a fresh queue

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Send three orders to the S06 destination used by your exercise.

**Windows cmd.exe**

```bat
.\scripts\lab.cmd s06 produce --count 3 --namespace task-d
```

**Linux/macOS shell**

```sh
./scripts/lab.sh s06 produce --count 3 --namespace task-d
```

Observe: Three SEND records. Record the ID for order-2.

### Terminal 2 — exercise D — Test your failure branch

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Run your rebuilt consumer. Stop if the results differ.

**Windows cmd.exe**

```bat
.\scripts\exercises.cmd D consume --count 5 --namespace task-d
```

**Linux/macOS shell**

```sh
./scripts/exercises.sh D consume --count 5 --namespace task-d
```

Observe: Two COMMIT records and three ROLLBACK records for order-2.

### Terminal 3 — inspection — Check the failed order

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Wait for Terminal 2 to exit.

**Windows cmd.exe**

```bat
.\scripts\lab.cmd s06 browse --target dlq --namespace task-d
```

**Linux/macOS shell**

```sh
./scripts/lab.sh s06 browse --target dlq --namespace task-d
```

Observe: Only the recorded ID for order-2 is present. If it differs, do not replay.

### Terminal 3 — recovery — Repair the known order

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Use the demo to repair and consume the order.

**Windows cmd.exe**

```bat
.\scripts\lab.cmd s06 replay --count 1 --namespace task-d
.\scripts\lab.cmd s06 consume --count 1 --namespace task-d
```

**Linux/macOS shell**

```sh
./scripts/lab.sh s06 replay --count 1 --namespace task-d
./scripts/lab.sh s06 consume --count 1 --namespace task-d
```

Observe: REPLAY and COMMIT show the same business ID.

My changed condition, prediction and result:

____________________________________________________________

Which suggestion did you accept or reject, and what evidence informed that decision?

My reflection:

____________________________________________________________

### Completion (self-assessment)

- [ ] I compared one business ID and redelivery metadata across rollback and crash.

- [ ] I distinguished three attempts from two retries and showed the invalid order in the DLQ.

- [ ] I verified repaired replay, empty input/DLQ, and explained the commit boundary without claiming exactly-once.

## Debrief and finish

Each learner demonstrates one changed condition and explains the evidence.

Stop all workers with Ctrl+C. Ask the local broker to stop and wait for its process to exit. A full reset is optional and deletes your owned broker messages; use it only for an exclusively owned local lab after every client and the broker have stopped. Ownership-marker, path and process-lock guards must remain intact. The H2 ledger is separate. Never reset a shared remote broker for an individual exercise.

### Terminal 4 — control — Stop your local broker

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Stop all workers first, request broker stop, then wait for Terminal 1 to exit.

**Windows cmd.exe**

```bat
.\scripts\broker.cmd stop
```

**Linux/macOS shell**

```sh
./scripts/broker.sh stop
```

Observe: Broker process has exited.

### Terminal 4 — control — Optional full local reset

Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).

Only for your stopped, exclusively owned local broker dataset. Never a shared remote broker.

**Windows cmd.exe**

```bat
.\scripts\broker.cmd reset --confirm
```

**Linux/macOS shell**

```sh
./scripts/broker.sh reset --confirm
```

Observe: Owned broker data deleted; H2 ledger preserved.

Optional training-repository extensions: S04 durable subscriptions, S09 atomic local idempotency, selectors and other scenarios. No exactly-once end-to-end guarantee follows from these demonstrations.

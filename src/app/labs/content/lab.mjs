const referenceRevision = '908dde62b2362ba59498a6c351b62e1bf6e99a4e';

export const lab = {
  id: 'artemis-messaging', version: '1.1.0', title: 'Messaging with Apache Artemis',
  level: 'Java foundations', duration: '3 hours 45 minutes',
  repository: 'https://github.com/grobmeier/artemis-java-jumpstart',
  referenceRevision,
  referenceRun: 'https://github.com/grobmeier/artemis-java-jumpstart/actions/runs/50169675772',
  accessNote: 'Source, exercises and worked solutions are available on GitHub.',
  story: 'An online shop accepts orders while billing and shipping work independently. Follow an order through queues, events and a controlled failure.',
  method: ['Predict', 'Run', 'Break', 'Explain', 'Adapt'],
  prerequisites: [
    'Java classes, loops, exceptions and basic Maven usage. No messaging experience required.',
    'A supplied JDK 21 and four separate cmd.exe terminals on Windows, or shells on Linux/macOS.',
    'Use a source checkout for coding. A trainer-supplied runtime ZIP supports all three demonstrations.',
    'Your own local broker. Docker, administrator rights and a remote broker are not required.',
  ],
  preparation: [
    'Source route. Start here if you have no runtime ZIP. Clone the repository below or extract the linked source archive. A folder with pom.xml and mvnw.cmd needs a build. Allow network access for the first build.',
    'Runtime route. Extract the complete trainer package. Find lib/broker.jar, lib/lab.jar and scripts in the same project folder. Check Java, skip the three source steps, then open the terminals. You can finish the demonstrations without editing Java.',
    'Keep the folder in the same location after the first broker start. The broker checks the path to protect your messages.',
  ],
  recovery: [
    ['No prompt after BROKER_READY', 'This is normal. Leave Terminal 1 open. Use Terminal 3 for the connection check. A second start in this folder reports “Broker is running or reset is active”.'],
    ['Script or build artifact missing', 'Check the current folder in this terminal. It must contain scripts. Source needs BUILD SUCCESS. A runtime package needs both JARs under lib. On Linux or macOS, use chmod +x scripts/*.sh and, for source only, chmod +x mvnw if extraction removed execute permissions.'],
    ['Port is occupied at startup', 'Check whether your own broker already shows BROKER_READY. If another application uses 61616, leave it running. Choose a free port, for example 61620. Set LAB_PORT in every terminal before starting the broker and clients. Use set "LAB_PORT=61620" in cmd.exe or export LAB_PORT=61620 in a shell.'],
    ['Broker port is unreachable', 'Check that Terminal 1 still shows a running broker. Compare its host and port with the doctor output. Use the same lab folder, local profile and port in each terminal. Repeat the connection check before sending.'],
    ['Data path or ownership refused', 'Return to the original folder or extract a fresh copy into a new folder. Keep the existing data and ownership markers intact.'],
    ['Unexpected count or timeout', 'Check the scenario and namespace in each terminal. A namespace separates one experiment from another. For example, change pilot-q1 to pilot-q1b in every S01 command for a new run. Stop the old clients first. Never send a second batch blindly.'],
  ],
  setup: [
    { id: 'check-java', terminal: 'Every terminal — environment', title: 'Check Java in each terminal',
      directory: 'Any directory',
      instruction: 'Use JDK 21. On Windows, type cmd if your terminal opens PowerShell. Set JAVA_HOME to the JDK folder containing bin. Use set "JAVA_HOME=C:\\Tools\\jdk-21" and then set "PATH=%JAVA_HOME%\\bin;%PATH%" in cmd.exe. In a shell use export JAVA_HOME="/path/to/jdk-21" and then export PATH="$JAVA_HOME/bin:$PATH". Replace the sample path. Repeat in each new terminal before checking the versions.',
      raw: { windows: ['java -version', 'javac -version', 'echo %JAVA_HOME%'], unix: ['java -version', 'javac -version', 'printenv JAVA_HOME'] },
      evidence: 'Both version commands report 21. JAVA_HOME names the JDK directory containing bin, not bin itself. Stop here and ask your trainer for the supplied JDK if either command fails.' },
    { id: 'get-source', terminal: 'Setup terminal — source only', title: 'Get the source once',
      directory: 'Parent directory for your training checkout',
      instruction: 'For a fresh clone, run each command in order. Stop if a command fails. The local branch needs no GitHub account. If you extracted the source archive, open its folder and skip these commands. Runtime ZIP users skip to the terminal check.',
      raw: { windows: ['git clone https://github.com/grobmeier/artemis-java-jumpstart.git', 'cd artemis-java-jumpstart', `git switch -c feature/my-artemis-lab ${referenceRevision}`],
        unix: ['git clone https://github.com/grobmeier/artemis-java-jumpstart.git', 'cd artemis-java-jumpstart', `git switch -c feature/my-artemis-lab ${referenceRevision}`] },
      evidence: 'The project folder contains pom.xml, mvnw.cmd and scripts. Keep this folder open for the next two steps.' },
    { id: 'check-build', terminal: 'Setup terminal — source checkout only', title: 'Check the unbuilt source',
      instruction: 'Run this before compilation. It does not need a lab JAR or a broker. If it fails, fix the reported JDK, JAVA_HOME or incomplete-download problem before continuing. Runtime ZIP users skip this source-only step.',
      commands: [{ tool: 'doctor', args: 'build' }],
      evidence: 'BUILD_READY. The JDK and Maven Wrapper are present. Network/proxy access is checked during the next build.' },
    { id: 'build-source', terminal: 'Setup terminal — source checkout only', title: 'Build and verify before opening broker terminals',
      instruction: 'Only continue after the previous check succeeds. The first build downloads dependencies and runs real broker tests, so allow several minutes. Stop and read the build error if it fails. Runtime ZIP users skip this source-only step.',
      raw: { windows: ['.\\mvnw.cmd -Ptraining clean verify'], unix: ['./mvnw -Ptraining clean verify'] },
      evidence: 'BUILD SUCCESS. The training profile builds editable exercises and separate reference solutions. Its tests verify the reference implementation; green CI does not grade every trainee solution.' },
    { id: 'terminals', terminal: 'Terminals 1 to 4 — both routes', title: 'Open four terminals in the same folder',
      instruction: 'Use the lab folder in each window. Change directory with cd /d "C:\\Training\\Artemis Lab" in cmd.exe or cd "/path/to/lab" in a shell. Substitute your folder. Repeat the Java check above. Run this folder check in each window.',
      raw: { windows: ['cd', 'dir /b scripts\\broker.cmd scripts\\doctor.cmd scripts\\lab.cmd'], unix: ['pwd', 'ls scripts/broker.sh scripts/doctor.sh scripts/lab.sh'] },
      evidence: 'All four windows show the same folder and three scripts. Reserve Terminal 1 for the broker. Use Terminals 2 and 3 for clients and Terminal 4 for extra sends.' },
    { id: 'broker', terminal: 'Terminal 1 — broker', title: 'Start the broker in the foreground',
      instruction: 'Start one broker only. It stays in the foreground. Leave this window open even when no prompt returns. Wait for BROKER_READY. Then switch to Terminal 3.',
      commands: [{ tool: 'broker', args: 'start' }], evidence: 'BROKER_READY. Default TCP address: 127.0.0.1:61616, local loopback only.' },
    { id: 'doctor', terminal: 'Terminal 3 — inspection', title: 'Check the runtime connection',
      instruction: 'Use Terminal 3 in the same lab root. The station commands use explicit namespaces. For a repeat, replace the namespace in every cooperating client with a fresh value.',
      commands: [{ tool: 'doctor', args: 'runtime' }], evidence: 'Look for Profile=local and “TCP, authentication successful”. The connection check prints “Broker connection verified.” Older versions print “Port is occupied by the broker.” Both mean success after authentication. Keep Terminal 1 open. Start Station 1 next.' },
  ],
  offline: 'The trainer can distribute a verified runtime ZIP and JDK 21 before the session. Extract both and follow RUN.md; local demonstrations need no Maven or network. Editing exercises needs the full source and a build environment. An offline source build additionally requires a prepared Maven Wrapper distribution and dependency/plugin cache. A runtime ZIP alone cannot compile exercises.',
  roles: 'Work on your own local broker first. With a partner, alternate driver and navigator every 15–20 minutes: one operates, the other predicts and reconciles IDs. Each person demonstrates one changed condition.',
  ai: 'Make your initial prediction before revealing hints or asking AI. AI assistance is optional and subject to company policy. Verify suggestions against your code and logs; do not provide credentials, confidential code or company data. You never need to upload prompts or chat histories.',
  reflection: 'Which suggestion did you accept or reject, and what evidence informed that decision?',
  cleanup: 'Stop all workers with Ctrl+C. Ask the local broker to stop and wait for its process to exit. A full reset is optional and deletes your owned broker messages; use it only for an exclusively owned local lab after every client and the broker have stopped. Ownership-marker, path and process-lock guards must remain intact. The H2 ledger is separate. Never reset a shared remote broker for an individual exercise.',
  shutdown: [{ tool: 'broker', args: 'stop' }],
  reset: [{ tool: 'broker', args: 'reset --confirm' }],
  schedule: [['Environment buffer', 20], ['Introduction', 15], ['Queues', 45], ['Publish/subscribe', 45], ['Break', 15], ['Failure handling', 60], ['Debrief and cleanup', 25]],
};

export function commandText(step, platform = 'windows') {
  if (step.raw) return step.raw[platform].join('\n');
  return (step.commands || []).map(({ tool, args }) =>
    `${platform === 'windows' ? `.\\scripts\\${tool}.cmd` : `./scripts/${tool}.sh`}${args ? ` ${args}` : ''}`
  ).join('\n');
}
export const labRoot = 'Lab root: the folder with scripts and either pom.xml (source) or lib/lab.jar (runtime ZIP).';
export const rebuildSteps = [
  { id: 'halt', terminal: 'Terminal 4 — control', title: 'Stop the broker before rebuilding', instruction: 'Close all clients first. Windows can lock running JARs.', commands: lab.shutdown, evidence: 'Wait for Terminal 1 to return to its prompt.' },
  { id: 'compile', terminal: 'Terminal 1 — source', title: 'Rebuild the edited source', instruction: 'Run this in the source folder. Stop if the build fails.', raw: lab.setup.find((step) => step.id === 'build-source').raw, evidence: 'BUILD SUCCESS checks the reference code. Run your own exercise below to check your changes.' },
  ...lab.setup.filter((step) => step.id === 'broker' || step.id === 'doctor').map((step) =>
    step.id === 'doctor' ? { ...step, evidence: 'Look for authentication successful. Now test your changes.' } : step),
];
export const archiveUrl = `${lab.repository}/archive/${lab.referenceRevision}.zip`;
export const exerciseGuide = `${lab.repository}/blob/${lab.referenceRevision}/docs/exercises.md`;
export const exerciseFolder = 'exercises/src/main/java/de/jumpstart';
export const rebuild = 'Source only. Finish the demonstration and cleanup first. The exercises launcher exits with code 2 until you implement the task. The lab launcher always runs the finished demo. Stop the clients. Use a fresh namespace for each attempt.';

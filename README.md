# Launch Training quizzes and labs

A public learning site built with Next.js App Router and exported as static files. The root is a learning hub for Labs and Quizzes. The dedicated quiz catalogue is at `/quizzes/`; existing questions remain at `/exams/<exam-name>/`. Format/topic filters do not alter exam progress. Cards retain Continue/Restart for a started quiz. The first practical lab is **Messaging with Apache Artemis**, with three stations at `/labs/artemis-messaging/`.

The second lab, [LangChain on the train](/labs/langchain-on-the-train/), contains 16 lessons for touch and keyboard users. The browser replays recorded examples and evaluates the display rules. It stores progress and the chosen checks on this device. The lab uses no Python runtime or remote model calls.

## Develop and verify

Use Node 24 LTS (Node 22.13+ is also supported) and npm:

```sh
npm ci
npm run check:content
npm test
npm run build
npm run check:export
```

The production dependency audit is `npm audit --omit=dev`. Build output is `out/`; no Next.js server is required in production. To preview that exact export locally:

```sh
python3 -m http.server 4173 --bind 127.0.0.1 --directory out
```

Open [the Labs preview](http://127.0.0.1:4173/labs/). For active development use `npm run dev`. The site uses its existing system-font stack, so builds do not need to fetch a Google font.

## LangChain course and offline files

Edit the lessons, activities and glossary in `src/app/labs/langchain-on-the-train/`. Keep recorded output distinct from scripted replies and browser calculations. Run `node scripts/train-book.mjs > /tmp/train-book.html` to create the print document. Print it from Chromium at A4 size with backgrounds enabled and browser headers disabled. Save the PDF to `public/labs/langchain-on-the-train/course.pdf`. Check the page breaks and links after each content change.

The build generates a worker from the exported page, local assets and PDF. The worker controls only this lab. Each set of files has a separate cache name. Installation checks the file hashes before activation. A failed installation leaves the previous active copy available. Test the production export on localhost or HTTPS. Save the lab, disconnect, close the tab and reopen the same URL. Check lesson navigation, progress, the final exercise and PDF access. Removing the copy leaves progress intact.

## Artemis learning pages and Java code

Open [the browser lab](/labs/artemis-messaging/queues/explore/index.html) on HTTPS or localhost. Select **Save offline** and wait for **Ready offline**. Bookmark the page. Reopen the bookmark in the same browser without a connection. Check the Queues, Events and Recovery tabs. Each simulation stores its own step locally. Reset affects only the open station.

The static export generates a separate Artemis worker with the file hashes. It saves the three simulations, reading guides and recorded excerpts together. The standalone document loads no analytics or external assets. The Java route and downloads require a connection.

 The Java source, complete worked solutions, trainer guide and runtime artifacts live in the public [Artemis training repository](https://github.com/grobmeier/artemis-java-jumpstart). No invitation is needed to read or clone it; contributors use forks and pull requests unless they have direct write access. Keep the website build independent: link to the training repository rather than embedding Java source, runtime binaries or complete worked solutions in website assets. Never add credentials or private keys to either repository.

Structured lab content lives in `src/app/labs/content/`. The same content drives the learning pages, printable view and Markdown worksheet. After editing it, run `npm run worksheet` and commit the regenerated `public/labs/artemis-messaging-worksheet.md`. CI fails if the download differs from the source. See [maintenance and validation](docs/labs-maintenance.md).

Artemis station self-checks reuse the existing answer presentation and question data shape. They keep state in memory and do not read or write exam scoring/storage. The Java command selector saves the platform in sessionStorage. The site does not send answers to a server. Quizzes and Labs use the same self-hosted Plausible snippet as Grobmeier Solutions: https://analytics.grobmeier.de/js/plausible.js with data-domain="grobmeier.solutions". Analytics remain page-level; no lab answer events were added. The export check requires exactly one matching tracker on each Next.js learning and exam page. Plausible supports one root-domain site ID across its subdomains; the existing pushState integration handles page navigation without a second pageview hook.

## GitHub Actions

**Verify static site** runs on pushes, pull requests and manual dispatch. It installs locked dependencies with Node 24, audits production dependencies, checks the worksheet, runs content tests, builds the static site and checks route coverage/public output boundaries. The verified `static-site` artifact is retained for seven days. It has no training-repository credentials and no deployment permissions.

The `main.yml` workflow publishes pushes to `main` to the established S3/CloudFront site only after its reusable verification job succeeds. Deployment downloads the `static-site` artifact from that same workflow run and checks the payload before loading AWS credentials. It publishes those exact verified files without rebuilding. A failed or skipped verification job prevents deployment. Production runs are serialized without cancelling an in-progress publication.

Feature-branch pushes, pull requests and manual verification runs perform checks only; they do not deploy or load AWS credentials. Review the local/staging preview before approving a merge to `main`, which publishes automatically. The existing bucket, distribution, cache policy and credentials remain in use.

## Generate existing quiz questions

```sh
cd _transform
node transform.js java-constructor.yml
```

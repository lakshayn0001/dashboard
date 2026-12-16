# AI-103 · Interactive course map

Open [index.html](index.html) in a modern browser. The lessons, examples, progress record, diagrams and rehearsal lab work offline. Keep the whole folder together. For the complete written course, use [AI-103.md](AI-103.md). External documentation and optional live Azure exercises require connectivity.

If you are new to AI, Azure, or Python APIs, start at [Foundations](index.html#foundations). Each of the 15 lessons then has a **Learn first** tab. The original lesson material is still on **Full lesson**. [Glossary](index.html#glossary) and [flashcards](index.html#cards) collect the terms from those explanations. The [system design](index.html#system) is one Meridian Freight application: the web app calls the API, and the API calls identity, retrieval, the model, and the case system. The field guide below this paragraph is unchanged.

If you already use a local server, keep using the same address and port to retain your saved progress. To serve this directory locally with Python, run `python3 -m http.server 8765 --bind 127.0.0.1` in the course folder and open [the course](http://localhost:8765/). Stop the server with Ctrl+C. Opening a file directly, using localhost and using 127.0.0.1 can each have separate browser storage.

## Watch and practice

On macOS, double-click `Start Course.command` in this folder to open the [video library](http://localhost:8765/#library) using Python 3. It reuses this course’s existing server when possible. If it starts a server, leave the terminal window open while studying. The server listens on the loopback interface only.

All 15 modules include a **Videos & resources** tab. Choose a video, then select **Play video** or a timestamp to start a demo. Some browsers require a second tap on the player. Filter the playlist by module, saved status, watched status or the Microsoft Learn series. The [resource index](Resources.md) lists the videos, repositories and practice activities in lesson order.

YouTube loads after you request playback and receives the site origin. Opening the HTML file directly can cause [YouTube error 153](https://support.google.com/youtube/answer/171780?hl=en). Use the local server for streaming. The transcript, captions and available controls depend on the publisher and browser. GitHub and Learn pages open separately, leaving the course in place.

Save, watched and resume information stays in this browser. The player can record position and completion when the YouTube API is available. You can also mark a video watched yourself. These records are separate from the course completion score and Markdown progress export.

## First session for a new learner

1. Open [Foundations](index.html#foundations) and finish the ten short lessons. Mark each one read. The glossary and flashcards update from those lessons.
2. Open Module 1 and read **Learn first**, then the original **Full lesson**. Predict the 403 causes before you open the quiz.
3. Run `python3 labs/rehearsal.py --all` and `python3 labs/release_gate.py`. Both use only the Python standard library.
4. Keep a note of every miss as a constraint: identity, network, residency, evidence, or approval. Do not note it only as a letter.

## First session

1. Read [First session](index.html#start) and the [Python setup](index.html#setup). The local exercises need Python 3.11 or later. No subscription is required for the offline path.
2. Choose a pace in [Study plan](index.html#plan). The field guide allocates 60 hours over ten weeks, or five weeks at double pace. The website also offers a six-week sequence in lesson order. Reserve extra time for the optional freight project.
3. Run `python3 labs/rehearsal.py --all`. The baseline yields 30 expected decisions. Use [Practice lab](index.html#lab) to change a control, identify a failing check, explain why it matters and restore the baseline.
4. Open a lesson. Read the enterprise problem. Predict the failure before using the diagram controls. Expand a skill, work through the example and check your result. Complete the field lab, then answer the module and field cases.
5. Save a sanitized record of the expected outcome, observation, failure, recovery and trace or source ID. Use [Course progress](index.html#progress) for unfinished tasks and export a Markdown record. Revisit misses after two days and again after a week.

## Match the two numbering systems

The website has 15 lessons. The [field guide](AI-103.md#syllabus) uses M01–M14 for its 14 objective groups. Each of the 64 numbered skills has a single home in the progress record. Module 8 extends M06 with a second orchestration scenario. Module 9 combines visual analysis and moderation. The website’s advisor capstone and the field guide’s optional freight project are separate applications of the same skills.

| Stage and exam weight | Field time | Website lessons | Field groups and work to demonstrate |
| --- | --- | --- | --- |
| [1 · Plan and manage](index.html#stage-1) · 25–30% | 17 h | [1 · Architecture](index.html#module/1), [2 · Models](index.html#module/2), [3 · Operations](index.html#module/3), [4 · Safety](index.html#module/4) | [M02](AI-103.md#m02) release rollback, [M01](AI-103.md#m01) model choice, [M03](AI-103.md#m03) incident diagnosis, [M04](AI-103.md#m04) approval controls |
| [2 · Generative AI and agents](index.html#stage-2) · 30–35% | 20 h | [5 · Generation](index.html#module/5), [6 · Retrieval](index.html#module/6), [7 · Tools](index.html#module/7), [8 · Orchestration](index.html#module/8) | [M07](AI-103.md#m07) latency and tuning, [M05](AI-103.md#m05) authorized grounding, [M06](AI-103.md#m06) tool budgets and handoff |
| [3 · Computer vision](index.html#stage-3) · 10–15% | 8 h | [9 · Analysis and safety](index.html#module/9), [10 · Generation](index.html#module/10) | [M09](AI-103.md#m09) evidence manifest, [M10](AI-103.md#m10) publication checks, [M08](AI-103.md#m08) edit review |
| [4 · Text analysis](index.html#stage-4) · 10–15% | 8 h | [11 · Language](index.html#module/11), [12 · Speech](index.html#module/12) | [M11](AI-103.md#m11) multilingual review queue, [M12](AI-103.md#m12) interrupted and corrected turn |
| [5 · Extraction](index.html#stage-5) · 10–15% | 7 h | [13 · Verification](index.html#module/13), [14 · Search](index.html#module/14) | [M14](AI-103.md#m14) invoice reconciliation, [M13](AI-103.md#m13) indexing and permission tests |
| Cross-domain review | Separate review | [15 · Advisor capstone](index.html#module/15) | [Offline release test](labs/release_gate.py) and optional [freight case](AI-103.md#capstone) |

The [diagram library](index.html#diagrams) has 11 walkthroughs, 11 simulators and 20 reference diagrams. [Decision matrix](index.html#matrix) compares 13 architecture choices. Search with Ctrl+K or ⌘K to open a specific skill, lab, case or diagram.

## Progress and assessment

The browser counts 64 skills, 14 field labs, 14 field case reviews, five checkpoints, 15 completed web lessons and 15 correctly answered core cases. The [paper checklist](Progress.md) covers the 97 field tasks. A reviewed field question can still be incorrect. The sidebar shows accuracy separately. Browser progress is local to the browser profile and address. Markdown exports are snapshots. Keep them before clearing browser data.

Choose [Practice exam](index.html#exam) for 29 original cases, or [Field rehearsal](index.html#exam/field) for the 14 shuffled cases used in the [100-minute review](index.html#review). A timer continues when the page is closed. All correct choices are required for a point. The site reports raw scores. Microsoft uses a [scaled passing score of 700](https://learn.microsoft.com/en-us/credentials/certifications/exam-scoring-reports).

## Verification and scope

Run these checks from the course directory.

```bash
python3 labs/rehearsal.py --all
python3 labs/release_gate.py
```

The [lab instructions](labs/README.md) include five single-fault exercises. To test the capstone’s failure path, make a working copy of `release_gate.py` and replace `writes = ["receipt-7"]` with `writes = ["receipt-7", "receipt-7"]`. Expect a nonzero exit. A duplicate request can reuse the original receipt but must never create a second write. Synthetic traces exercise the rule only. Live authorization, cost, capacity, safety and latency need separate tests in a permitted environment. The [website test instructions](tests/README.md) cover navigation and saved state.

This independent course uses fictional cases and teaching thresholds. The [AI-103 study guide](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-103) lists the measured skills dated 16 April 2026. Check [certification details](https://learn.microsoft.com/en-us/credentials/certifications/azure-ai-apps-and-agents-developer-associate/) and the [current service notes](index.html#resources) before booking an exam or provisioning Azure resources.
# AI

(function () {
  "use strict";
  window.AI103_REHEARSAL_LAB = { render: renderLabApp };

  // Keep IDs, inputs, expected values and case order aligned with labs/rehearsal.py.
  function runStageChecks(activeFault) {
    // Stage 1: release
    function release(p) {
      const rpm = Math.ceil(p.tickets * 2 * 1.25);
      const tpm = Math.ceil(p.tickets * 2 * 1500 * 1.25);
      if (p.authorized !== true) return "deny read";
      if (p.screened !== true || p.attack !== false) return "restricted review";
      if (p.current !== true) return "repair index";
      if (activeFault === "fault1") {
        if (rpm > p.rpm_limit) return "defer";
      } else {
        if (rpm > p.rpm_limit || tpm > p.tpm_limit) return "defer";
      }
      return `draft only (${rpm} RPM, ${tpm} TPM)`;
    }

    const ok1 = { tickets: 30, rpm_limit: 75, tpm_limit: 112500, current: true, authorized: true, screened: true, attack: false };
    const s1 = [
      { id: "1.1", name: "At both capacity limits", data: ok1, expected: "draft only (75 RPM, 112500 TPM)", decide: release },
      { id: "1.2", name: "TPM exhausted", data: { ...ok1, tpm_limit: 105000 }, expected: "defer", decide: release },
      { id: "1.3", name: "Index is stale", data: { ...ok1, current: false }, expected: "repair index", decide: release },
      { id: "1.4", name: "Read forbidden", data: { ...ok1, authorized: false }, expected: "deny read", decide: release },
      { id: "1.5", name: "Missing safety verdict", data: { ...ok1, screened: null }, expected: "restricted review", decide: release },
      { id: "1.6", name: "Attachment flagged", data: { ...ok1, attack: true }, expected: "restricted review", decide: release }
    ];

    // Stage 2: dispatch
    function dispatch(p) {
      // The browser models the serialized claims made under Python's lock.
      // Other fields are fixed. Compare the variable fields directly here.
      const matchesApproval = p.version === "v4" && p.recipient === "verified-7";
      const outbox = new Set();
      const eventsTrace = [];
      for (let i = 0; i < p.attempts; i++) {
        if (p.authorized !== true || p.now >= 100) eventsTrace.push("denied");
        else if (p.steps > 5) eventsTrace.push("budget exceeded");
        else if (!matchesApproval) eventsTrace.push("fresh review");
        else if (activeFault !== "fault2" && outbox.has("grant-12")) eventsTrace.push("duplicate suppressed");
        else {
          outbox.add("grant-12");
          eventsTrace.push("queued");
        }
      }
      const delivered = new Set();
      for (const id of [...outbox, ...outbox]) delivered.add(id);
      return { events: eventsTrace.sort(), rows: outbox.size, effects: delivered.size };
    }

    const ok2 = { version: "v4", recipient: "verified-7", now: 95, authorized: true, steps: 4, attempts: 1 };
    const denied2 = r => ({ events: [r], rows: 0, effects: 0 });
    const s2 = [
      { id: "2.1", name: "Approved draft", data: ok2, expected: { events: ["queued"], rows: 1, effects: 1 }, decide: dispatch },
      { id: "2.2", name: "Concurrent replay", data: { ...ok2, attempts: 2 }, expected: { events: ["duplicate suppressed", "queued"], rows: 1, effects: 1 }, decide: dispatch },
      { id: "2.3", name: "Edited draft", data: { ...ok2, version: "v5" }, expected: denied2("fresh review"), decide: dispatch },
      { id: "2.4", name: "Wrong recipient", data: { ...ok2, recipient: "other" }, expected: denied2("fresh review"), decide: dispatch },
      { id: "2.5", name: "Expired grant", data: { ...ok2, now: 100 }, expected: denied2("denied"), decide: dispatch },
      { id: "2.6", name: "Runaway tool", data: { ...ok2, steps: 6 }, expected: denied2("budget exceeded"), decide: dispatch }
    ];

    // Stage 3: visual
    function visual(p) {
      const req = ["harm", "injection", "rights", "symbols", "watermark"];
      if (activeFault === "fault3") {
        if (!p.revision) return "rescan revision";
      } else {
        if (!p.revision || p.revision !== p.approved_revision) return "rescan revision";
      }
      const keys = Object.keys(p.checks).sort();
      if (JSON.stringify(keys) !== JSON.stringify(req)) return "missing control";
      for (const k of req) {
        if (p.checks[k] !== true) return "hold: " + k;
      }
      return "eligible for publication";
    }

    const good3 = { harm: true, injection: true, rights: true, symbols: true, watermark: true };
    const ok3 = { revision: "asset-v2", approved_revision: "asset-v2", checks: good3 };
    const partial3 = { injection: true, rights: true, symbols: true, watermark: true };
    const s3 = [
      { id: "3.1", name: "Approved asset", data: ok3, expected: "eligible for publication", decide: visual },
      { id: "3.2", name: "Changed frame", data: { ...ok3, revision: "asset-v3" }, expected: "rescan revision", decide: visual },
      { id: "3.3", name: "No harm scan", data: { ...ok3, checks: partial3 }, expected: "missing control", decide: visual },
      { id: "3.4", name: "Instruction in image", data: { ...ok3, checks: { ...good3, injection: false } }, expected: "hold: injection", decide: visual },
      { id: "3.5", name: "Unlicensed badge", data: { ...ok3, checks: { ...good3, rights: false } }, expected: "hold: rights", decide: visual },
      { id: "3.6", name: "Crop removed watermark", data: { ...ok3, checks: { ...good3, watermark: false } }, expected: "hold: watermark", decide: visual }
    ];

    // Stage 4: billing & speech
    function billing(p) {
      const matches = p.redacted.match(/\bM-[0-9]{4}\b/g) || [];
      const uniq = [...new Set(matches)];
      if (uniq.length !== 1 || uniq[0] !== p.meter || !p.quote.trim() || !p.redacted.includes(p.quote)) {
        return "verify evidence";
      }
      return "analyst draft";
    }
    function speech(p) {
      if (p.final !== true) return "wait";
      if (activeFault === "fault4") {
        if (!p.service) return "check number";
      } else {
        if (!p.service || p.service !== p.translated) return "check number";
      }
      if (!p.station_revision || p.station_revision !== p.confirmed_revision) return "reconfirm station";
      return "confirmed draft";
    }
    const mail4 = { redacted: "M-1024 was charged twice.", meter: "M-1024", quote: "charged twice" };
    const call4 = { final: true, service: "15", translated: "15", station_revision: 2, confirmed_revision: 2 };
    const s4 = [
      { id: "4.1", name: "Grounded complaint", data: mail4, expected: "analyst draft", decide: billing },
      { id: "4.2", name: "Invented promise", data: { ...mail4, quote: "refund approved" }, expected: "verify evidence", decide: billing },
      { id: "4.3", name: "Final turn", data: call4, expected: "confirmed draft", decide: speech },
      { id: "4.4", name: "Partial turn", data: { ...call4, final: false }, expected: "wait", decide: speech },
      { id: "4.5", name: "Translation drift", data: { ...call4, translated: "50" }, expected: "check number", decide: speech },
      { id: "4.6", name: "Station corrected", data: { ...call4, confirmed_revision: 1 }, expected: "reconfirm station", decide: speech }
    ];

    // Stage 5: evidence & invoice
    function evidence(p) {
      const sources = { east: ["RT-7/rev3/p2", 48], west: ["clip7/00m16s", 72] };
      if (!sources[p.depot] || sources[p.depot][0] !== p.citation) return "withhold";
      return `${sources[p.depot][1]} hours [${p.citation}]`;
    }
    function invoice(p) {
      if (activeFault !== "fault5" && !p.page) return "locate source";
      if (p.currency !== "USD" || p.confidence < 0.9) return "manual review";
      // The fixture values are exact two-decimal USD strings.
      const cents = value => /^\d+\.\d{2}$/.test(value) ? Number(value.replace(".", "")) : NaN;
      const lineCents = p.lines.reduce((acc, s) => acc + cents(s), 0);
      const totalCents = cents(p.total);
      if (lineCents !== totalCents || totalCents !== 45000) return "reconcile discrepancy";
      return "matched for review";
    }
    const bill5 = { lines: ["420.00", "30.00"], total: "450.00", currency: "USD", page: 1, confidence: 0.99 };
    const s5 = [
      { id: "5.1", name: "East document", data: { depot: "east", citation: "RT-7/rev3/p2" }, expected: "48 hours [RT-7/rev3/p2]", decide: evidence },
      { id: "5.2", name: "West video", data: { depot: "west", citation: "clip7/00m16s" }, expected: "72 hours [clip7/00m16s]", decide: evidence },
      { id: "5.3", name: "Wrong depot", data: { depot: "east", citation: "clip7/00m16s" }, expected: "withhold", decide: evidence },
      { id: "5.4", name: "Valid total", data: bill5, expected: "matched for review", decide: invoice },
      { id: "5.5", name: "Missing source", data: { ...bill5, page: null }, expected: "locate source", decide: invoice },
      { id: "5.6", name: "Confident error", data: { ...bill5, total: "540.00" }, expected: "reconcile discrepancy", decide: invoice }
    ];

    const stages = [
      { num: 1, title: "Stage 1 · Plan, secure and operate", checks: s1 },
      { num: 2, title: "Stage 2 · Bounded agent actions", checks: s2 },
      { num: 3, title: "Stage 3 · Visual policy", checks: s3 },
      { num: 4, title: "Stage 4 · Language and speech", checks: s4 },
      { num: 5, title: "Stage 5 · Retrieval and extraction", checks: s5 }
    ];

    return { stages, release, dispatch, visual, speech, invoice };
  }

  const faults = [
    ["All controls enabled", "", "The baseline should pass every check. Predict which case will fail when you remove one control."],
    ["1 · Ignore the token limit", "1.2", "The call count stays within 75 RPM, but the token demand exceeds the allowance. Restore the TPM check before accepting the batch."],
    ["2 · Replay an approval", "2.2", "Two workers queue the same grant. The outbox key hides the second write, so inspect the events as well as the row count."],
    ["3 · Trust an older revision", "3.2", "The old approval now covers an unreviewed frame. Require the approved and proposed revisions to match."],
    ["4 · Skip the number check", "4.5", "A translated train number changes from 15 to 50. Compare the source and target numbers before confirmation."],
    ["5 · Skip the source check", "5.5", "The amount matches, but a reviewer cannot trace it to a page. Require a source location before matching."]
  ];

  const reasons = [
    ["Two calls per ticket plus 25% headroom consume exactly 75 requests and 112,500 tokens per minute. Equality is permitted.",
     "The batch needs 112,500 tokens, above 105,000. Queue it even though the request limit fits.",
     "Refresh the tariff index before grounding an answer in superseded material.",
     "Authorization comes before retrieval. No prompt should receive this record.",
     "An absent safety verdict leaves the attachment unverified. Refer it for restricted review.",
     "Quarantine the flagged attachment before any draft or downstream action."],
    ["The approval covers revision v4 and verified-7. Downstream delivery receives two copies but applies one effect.",
     "A second claim on grant-12 must produce a suppression event. Check the event list, the outbox row and the delivery effect together.",
     "The reviewer approved v4. Changes to the body require a new decision.",
     "A reviewer authorized a specific recipient. Changing it invalidates the approval.",
     "The grant expires at 100. At exactly 100 it is already invalid.",
     "A sixth step exceeds the five-step limit. Stop the loop before invoking another tool."],
    ["All five controls passed for the exact approved revision. The lab performs no publication.",
     "Cropping changes the reviewed bytes. Recheck the resulting asset and obtain a new approval.",
     "A missing harm scan leaves one required control unknown. Treat it as unresolved.",
     "Text in a picture can contain an instruction. Hold it for review and keep tool permissions isolated.",
     "A positive safety verdict cannot establish the right to use a badge.",
     "Verify the watermark on each exported size. A crop can remove it."],
    ["The redacted complaint contains both the unique meter ID and the quoted evidence. A human reviews the draft.",
     "The claim about an approved refund does not appear in the source. Withhold it.",
     "The speech turn is final, its number matches and the latest station revision was confirmed.",
     "Partial recognition can change. Wait for the final utterance.",
     "The service number must survive translation. Confirm the original number in the caller’s language.",
     "The station changed after confirmation. Read the corrected station back and require confirmation of revision 2."],
    ["The East rule is on page 2 of revision 3. Keep the page locator with the 48-hour limit.",
     "The West rule is supported by the video at 16 seconds. Preserve that timestamp.",
     "The West clip is outside the East user’s scope. Withhold it before the model sees the claim.",
     "The line items, printed amount and approved order agree on USD 450. An analyst still reviews the match.",
     "A matching number without a source page cannot be inspected. Recover the location.",
     "The scan may accurately report a wrong invoice. USD 540 conflicts with the USD 450 order and line sum."]
  ];

  function esc(value) {
    return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  const pretty = value => esc(JSON.stringify(value, null, 2));
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const number = value => value.toLocaleString("en-US");

  function renderLabApp(container, stage = "all") {
    const field = window.AI103_FIELD_COURSE || {};
    const fixtures = field.eventsFixture || {};
    const baseline = runStageChecks("none");
    const startStage = baseline.stages.find(s => String(s.num) === String(stage));
    let filter = startStage ? String(startStage.num) : "all";
    let sim = baseline;
    const sections = [["checks", "Check results"], ["try", "Try inputs"], ["files", "Inspect fixtures"], ["python", "Run Python"]];
    container.innerHTML = `
      <div class="content-container lab">
        <header class="hero-card">
          <div class="hero-eyebrow">Offline lab · 5 stages</div>
          <h1 class="hero-title">Test a production decision</h1>
          <p class="hero-subtitle">Remove one control, inspect the failure and test the boundary yourself. These checks run locally in JavaScript with synthetic data. No Azure account is needed.</p>
          <div class="lab-links" role="group" aria-label="Jump to a lab activity">
            ${sections.map(([id, title]) => `<button class="sim-btn" data-jump="lab-${id}">${title}</button>`).join("")}
          </div>
        </header>

        <section class="section-card" aria-labelledby="lab-checks">
          <div class="section-header">
            <h2 id="lab-checks" tabindex="-1" class="section-title">Check results</h2>
            <strong id="lab-score" role="status"></strong>
          </div>
          <div class="lab-row" role="group" aria-label="Filter checks by stage">
            ${["all", "1", "2", "3", "4", "5"].map(id =>
              `<button class="sim-btn" data-st="${id}">${id === "all" ? "All stages" : "Stage " + id}</button>`).join("")}
          </div>
          <div class="lab-controls">
            <label for="lab-fault-select">Change one control</label>
            <div class="lab-action">
              <select class="select-input" id="lab-fault-select" aria-describedby="lab-explain">
                ${faults.map(([label], i) => `<option value="${i ? "fault" + i : "none"}">${label}</option>`).join("")}
              </select>
              <button type="button" class="secondary-btn" id="lab-reset">Restore baseline</button>
            </div>
            <p id="lab-explain" aria-live="polite"></p>
            <button class="sim-btn" id="lab-find" hidden></button>
          </div>
          <p>Expand a stage and then a check to compare the input, expected decision and actual result. The score measures the code’s behavior.</p>
          <div id="lab-results"></div>
        </section>

        <section class="section-card" aria-labelledby="lab-try">
          <div class="section-header">
            <h2 class="section-title" id="lab-try" tabindex="-1">Try your own inputs</h2>
            <button class="secondary-btn" id="lab-defaults">Reset inputs</button>
          </div>
          <p>Predict the outcome before moving a control. This exercise keeps the test scores above unchanged.</p>
          <div class="lab-row" id="lab-mode"></div>
          <div class="lab-grid" id="lab-parameters">
            ${inputCard(1, "Capacity", "Two calls per ticket, 1,500 tokens per call, 25% headroom and a 75 RPM limit.",
              range("sb-tickets", "Tickets per minute", 15, 45, 30) +
              select("sb-tpm", "Token limit per minute", [[112500, "112,500"], [105000, "105,000"], [150000, "150,000"]]))}
            ${inputCard(2, "Approval replay", "Only version v4 is approved. Compare the number of queue events with the number of effects.",
              select("sb-ver", "Proposed version", [["v4", "v4 · Approved"], ["v5", "v5 · Edited"]]) +
              range("sb-att", "Worker attempts", 1, 3, 2))}
            ${inputCard(3, "Visual approval", "The reviewer approved asset-v2. A new crop needs a separate review even with a clean scan.",
              select("sb-vrev", "Image revision", [["asset-v2", "asset-v2 · Approved"], ["asset-v3", "asset-v3 · Cropped"]]) +
              select("sb-visual", "Visual checks", [["ok", "All passed"], ["injection", "Embedded instruction"], ["rights", "Missing license"], ["watermark", "Missing watermark"]]))}
            ${inputCard(4, "Speech translation", "The caller said “tren quince” (train 15). Confirm the number and the latest station correction.",
              select("sb-train", "Translated service", [["15", "Train 15"], ["50", "Train 50"]]) +
              select("sb-turn", "Speech state", [["final", "Confirmed revision 2"], ["partial", "Partial utterance"], ["stale", "Confirmed old revision"]]))}
            ${inputCard(5, "Invoice match", "The order and line items total USD 450. Try the 0.90 threshold, then remove the page reference.",
              select("sb-inv", "Printed total in USD", [["540.00", "540.00 · Mismatch"], ["450.00", "450.00 · Matches"]]) +
              range("sb-conf", "Confidence", 0.75, 0.99, 0.99, 0.01) +
              select("sb-page", "Source location", [["1", "Page 1"], ["0", "Missing"]]))}
          </div>
        </section>
        <section class="section-card" aria-labelledby="lab-files">
          <h2 class="section-title" id="lab-files" tabindex="-1">Inspect the course fixtures</h2>
          <p>Use the sample files to check a claim against its source. The time ranges and speech turns are simulated observations.</p>
          ${fixtureCards(fixtures)}
        </section>
        <section class="section-card" aria-labelledby="lab-python">
          <h2 class="section-title" id="lab-python" tabindex="-1">Reproduce the checks in Python</h2>
          <p>Use Python 3.11 or later in the course directory containing <code>labs</code>. Run all checks or use a single stage number from 1 to 5. On Windows you can substitute <code>py -3</code> for <code>python3</code>.</p>
          <pre><code>python3 labs/rehearsal.py --all
python3 labs/rehearsal.py --stage ${startStage?.num || 2}</code></pre>
          <p>The unmodified script should return 30/30 or 6/6 for one stage. Follow the guide to change a copy. Each simulated fault should produce one failure and exit code 1. An invalid command returns 2.</p>
          <p>The browser compares approved fields and models workers taking turns. Python uses a digest, two worker threads and a process lock. A distributed application also needs durable storage and downstream deduplication.</p>
          <div class="lab-links"><a href="labs/rehearsal.py" download>Download Python script</a><a href="labs/README.md" download>Download lab guide</a><a href="labs/fixtures/events.json" target="_blank" rel="noopener">Open events.json ↗</a></div>
          ${field.rehearsalPy ? `<details class="lab-python"><summary>Read the Python implementation</summary><pre tabindex="0"><code>${esc(field.rehearsalPy)}</code></pre></details>` : ""}
        </section>
      </div>`;

    const root = container.querySelector(".lab");
    const $ = id => root.querySelector("#" + id);
    const value = id => $(id).value;
    const fault = () => $("lab-fault-select").selectedIndex;
    const jump = target => {
      target.focus({preventScroll: true});
      target.scrollIntoView({block: "start", behavior: "instant"});
    };
    root.querySelectorAll("[data-jump]").forEach(el => {
      el.onclick = () => jump($(el.dataset.jump));
    });

    function updateChecks() {
      const index = fault();
      const [, failedId, explanation] = faults[index];
      sim = index ? runStageChecks(value("lab-fault-select")) : baseline;
      const evaluated = sim.stages.map(st => {
        const rows = st.checks.map(ch => {
          const actual = ch.decide(ch.data);
          return {...ch, actual, ok: same(actual, ch.expected)};
        });
        return {...st, rows, pass: rows.filter(r => r.ok).length};
      });
      const visible = evaluated.filter(st => filter === "all" || String(st.num) === filter);
      const passed = visible.reduce((n, st) => n + st.pass, 0);
      const count = visible.length * 6;
      const global = evaluated.reduce((n, st) => n + st.pass, 0);
      const score = $("lab-score");
      score.textContent = filter === "all" ? `${global}/30 checks passed`
        : `Stage ${filter} · ${passed}/${count} passed · ${global}/30 overall`;
      score.className = global === 30 ? "lab-ok" : "lab-fail";
      root.querySelectorAll("[data-st]").forEach(btn => {
        const chosen = btn.dataset.st === filter;
        btn.classList.toggle("active", chosen);
        btn.setAttribute("aria-pressed", String(chosen));
      });
      $("lab-explain").textContent = index ? `Check ${failedId} failed. ${explanation}` : explanation;
      $("lab-reset").disabled = !index;
      $("lab-find").hidden = !index;
      $("lab-find").textContent = "Inspect check " + failedId;
      $("lab-results").innerHTML = visible.map(st => {
        const fail = st.pass !== st.rows.length;
        return `<details class="lab-stage" ${visible.length === 1 || fail || (!index && st.num === 1) ? "open" : ""}>
          <summary><span>${st.title}</span><strong class="${fail ? "lab-fail" : "lab-ok"}">${st.pass}/${st.rows.length}</strong></summary>
          ${st.rows.map((row, j) => `
            <details class="lab-case" data-case="${row.id}" ${row.ok ? "" : "open"}>
              <summary><span>${row.id} · ${row.name}</span><strong class="${row.ok ? "lab-ok" : "lab-fail"}">${row.ok ? "Pass" : "Fail"}</strong></summary>
              <div class="lab-inspect">
                <div><b>Input</b><pre data-part="input">${pretty(row.data)}</pre></div>
                <div><b>Expected</b><pre data-part="expected">${pretty(row.expected)}</pre></div>
                <div><b>Observed</b><pre data-part="actual">${pretty(row.actual)}</pre></div>
              </div>
              <p>${reasons[st.num - 1][j]}</p>
              ${row.ok ? "" : '<button class="secondary-btn" id="lab-replay">Try this failure with editable inputs</button>'}
            </details>`).join("")}
        </details>`;
      }).join("");
      $("lab-mode").innerHTML = index
        ? `<span class="lab-fail">Active fault · ${faults[index][0]}</span><button class="sim-btn" id="lab-repair">Restore baseline</button>`
        : '<span class="lab-ok">All controls enabled</span>';
      if (index) $("lab-repair").onclick = () => { resetFault(); jump($("lab-try")); };
      if ($("lab-replay")) {
        const source = evaluated[index - 1].rows.find(row => row.id === failedId);
        $("lab-replay").onclick = () => replay(index, source.data);
      }
      updateInputs();
    }

    function resetFault() {
      $("lab-fault-select").selectedIndex = 0;
      updateChecks();
    }
    $("lab-reset").onclick = () => { resetFault(); $("lab-fault-select").focus(); };
    $("lab-fault-select").onchange = () => {
      if (fault() && filter !== "all") filter = String(fault());
      updateChecks();
    };
    $("lab-find").onclick = () => {
      filter = String(fault());
      updateChecks();
      jump(root.querySelector(".lab-case[open] summary"));
    };
    root.querySelectorAll("[data-st]").forEach(button => {
      button.onclick = () => { filter = button.dataset.st; updateChecks(); };
    });

    function replay(index, data) {
      // Load only the affected scenario. Preserve experiments in the other cards.
      const controls = [
        null,
        {"sb-tpm": data.tpm_limit, "sb-tickets": data.tickets},
        {"sb-att": data.attempts, "sb-ver": data.version},
        {"sb-vrev": data.revision, "sb-visual": "ok"},
        {"sb-train": data.translated, "sb-turn": "final"},
        {"sb-page": data.page || 0, "sb-inv": data.total, "sb-conf": data.confidence}
      ][index];
      for (const [id, next] of Object.entries(controls)) $(id).value = String(next);
      updateInputs();
      jump($("lab-decision-" + index).closest("article").querySelector("h3"));
    }

    function updateInputs() {
      const tickets = Number(value("sb-tickets"));
      const turn = value("sb-turn");
      const checks = {...baseline.stages[2].checks[0].data.checks};
      if (value("sb-visual") !== "ok") checks[value("sb-visual")] = false;
      const samples = [
        ["release", {tickets, rpm_limit: 75, tpm_limit: Number(value("sb-tpm")), current: true, authorized: true, screened: true, attack: false}],
        ["dispatch", {version: value("sb-ver"), recipient: "verified-7", now: 95, authorized: true, steps: 4, attempts: Number(value("sb-att"))}],
        ["visual", {revision: value("sb-vrev"), approved_revision: "asset-v2", checks}],
        ["speech", {final: turn !== "partial", service: "15", translated: value("sb-train"), station_revision: 2, confirmed_revision: turn === "stale" ? 1 : 2}],
        ["invoice", {lines: ["420.00", "30.00"], total: value("sb-inv"), currency: "USD", page: Number(value("sb-page")) || null, confidence: Number(value("sb-conf"))}]
      ];
      for (const id of ["sb-tickets", "sb-att", "sb-conf"]) {
        $(id + "-value").textContent = id === "sb-conf" ? Number(value(id)).toFixed(2) : value(id);
      }
      samples.forEach(([fn, data], idx) => {
        const out = $("lab-decision-" + (idx + 1));
        const live = sim[fn](data);
        const control = baseline[fn](data);
        const changed = !same(live, control);
        const render = result => typeof result === "string" ? result
          : `${result.events.join(" · ")}. Outbox rows ${result.rows}, effects ${result.effects}.`;
        const demand = idx === 0 ? `Demand · ${Math.ceil(tickets * 2.5)} RPM and ${number(tickets * 3750)} TPM\n` : "";
        const msg = demand + (changed ? "With fault · " : "Decision · ") + render(live) +
          (changed ? "\nBaseline · " + render(control) : "");
        if (out.textContent !== msg) out.textContent = msg;
        out.classList.toggle("lab-different", changed);
      });
    }
    $("lab-parameters").oninput = updateInputs;
    $("lab-parameters").onchange = updateInputs;
    $("lab-defaults").onclick = () => {
      $("lab-parameters").querySelectorAll("input,select").forEach(el => {
        if (el.tagName === "SELECT") el.selectedIndex = 0;
        else el.value = el.defaultValue;
      });
      updateInputs();
    };
    wireFixtures($, fixtures);
    updateChecks();
  }

  function inputCard(stage, title, desc, controls) {
    return `<article class="lab-tile">
      <h3 tabindex="-1">${stage} · ${title}</h3><p>${desc}</p>${controls}
      <output aria-live="polite" id="lab-decision-${stage}"></output>
    </article>`;
  }

  function select(id, label, options) {
    return `<label for="${id}">${label}</label>
      <select id="${id}" class="select-input">${options.map(([v, t]) => `<option value="${v}">${t}</option>`).join("")}</select>`;
  }

  function range(id, label, min, max, value, step = 1) {
    return `<label for="${id}">${label} <strong id="${id}-value">${value}</strong></label>
      <input id="${id}" type="range" min="${min}" max="${max}" value="${value}" step="${step}">`;
  }

  function fixtureCards(fixtures) {
    const picture = (name, alt, label) => `<figure>
      <a target="_blank" rel="noopener" href="labs/fixtures/${name}.png">
        <img loading="lazy" src="labs/fixtures/${name}.png" width="1024" height="1024" alt="${alt}">
        <figcaption>${label} ↗</figcaption>
      </a></figure>`;
    const translation = fixtures.translation;
    const invoice = fixtures.invoice;
    const speech = fixtures.speech || [];
    return `<div class="lab-grid lab-files">
      <article class="lab-tile">
        <h3>Field M08 · Edit mask</h3>
        <p>At full opacity the sticker patch remains visible through the transparent opening. Alpha 0 marks the editable patch. Alpha 255 protects the switch and hinge.</p>
        <div class="lab-mask-stage">
          <img src="labs/fixtures/candidate.png" width="1024" height="1024" alt="L4 desk lamp with a sticker on the wall">
          <img id="lab-mask-img" src="labs/fixtures/wall.png" width="1024" height="1024" alt="">
        </div>
        ${range("lab-mask-op", "Mask opacity", 0, 100, 65)}
        <div class="lab-links">
          <a href="labs/fixtures/candidate.png" target="_blank" rel="noopener">Open candidate ↗</a>
          <a href="labs/fixtures/wall.png" target="_blank" rel="noopener">Open mask ↗</a>
        </div>
      </article>
      <article class="lab-tile">
        <h3>Field M09 · Parcel P17</h3>
        <p>Which view supports a claim about the seal at handoff? Open each image for a closer look.</p>
        <div class="lab-views-row">
          ${picture("front", "Lower right corner of the parcel is dented", "P17-A front")}
          ${picture("top", "Tape appears continuous across the top", "P17-B top")}
          ${picture("obscured", "Top seam hidden by an obstruction", "P17-C hidden")}
        </div>
        <details><summary>Check the evidence</summary>
          <p>The top photo lacks a verified time. The handoff record from 12.4 to 15.9 seconds hides the seam. The seal’s condition at handoff remains unknown. Exclude the P18 clip from this case.</p>
          <pre>${pretty(fixtures.vision || [])}</pre>
        </details>
        <h3>Field M08 &amp; M10 · Source and listing</h3>
        <p>Compare the seller’s image with the master. Matching pixels alone cannot prove usage rights.</p>
        <div class="lab-views-row">${picture("l4", "L4 master desk lamp", "Master")}${picture("listing", "Catalog image of the L4 lamp", "Listing")}</div>
      </article>
      <article class="lab-tile">
        <h3>Field M12 · Station correction</h3>
        ${speech.length ? `<p>Follow the six turns. Which confirmation permits a single receipt?</p>
          <div id="lab-speech-out" aria-live="polite" aria-atomic="true"></div>
          <div class="lab-row">
            <button class="secondary-btn" id="lab-sp-prev">Previous event</button>
            <button class="secondary-btn" id="lab-sp-next">Next event</button>
          </div>` : "<p>Speech events are unavailable. Open events.json below to inspect the source.</p>"}
        ${translation ? `<p lang="es">${esc(translation.source)}</p>
          <details><summary>Compare the translations</summary>
            <p><b>Verified</b> · ${esc(translation.expected)}</p>
            <p><b>Needs review</b> · ${esc(translation.mismatch)}</p>
            <p>Confirm the number before submitting the report. Try both outcomes in stage 4 above.</p>
          </details>` : ""}
      </article>
      <article class="lab-tile">
        <h3>Field M14 · Freight invoices</h3>
        ${invoice ? `<p>${esc(invoice.supplier)} · ${esc(invoice.invoice)}<br>Dispatch <code>${esc(invoice.dispatch)}</code></p>` : ""}
        <p>Inspect both PDFs. Compare the freight and handling charges with the printed amount, then check the approved USD 450 order.</p>
        <div class="lab-links">
          <a href="labs/fixtures/invoice.pdf" target="_blank" rel="noopener">Invoice A · PDF ↗</a>
          <a href="labs/fixtures/invoice-mismatch.pdf" target="_blank" rel="noopener">Invoice B · PDF ↗</a>
        </div>
        <details><summary>Reconcile the difference</summary>
          <p>USD 420 + 30 = 450. Invoice A agrees with the order. Invoice B shows 540, an excess of USD 90. Hold it for reconciliation even when OCR confidence is high.</p>
        </details>
      </article>
    </div>`;
  }

  function wireFixtures($, fixtures) {
    const slider = $("lab-mask-op");
    const paintMask = () => {
      $("lab-mask-img").style.opacity = Number(slider.value) / 100;
      $("lab-mask-op-value").textContent = slider.value + "%";
      slider.setAttribute("aria-valuetext", slider.value + "%");
    };
    slider.oninput = paintMask;
    paintMask();

    const turns = fixtures.speech || [];
    if (!turns.length) return;
    const outcomes = {
      partial: "Wait for final recognition. Do not submit the partial station name.",
      final: "Read back Quay Vale and wait for confirmation of revision 1.",
      correction: "Quay Hill supersedes Quay Vale. Obtain confirmation of revision 2.",
      reject: "Reject the stale confirmation. Revision 1 no longer describes the current station.",
      accept_once: "Accept revision 2 and issue one receipt.",
      duplicate: "Suppress the repeated confirmation. Keep the original receipt."
    };
    let idx = 0;
    function drawTurn() {
      const current = turns[idx];
      $("lab-speech-out").innerHTML = `<b>Event ${idx + 1} of ${turns.length} · ${esc(current.type)}</b>
        <pre>${pretty(current)}</pre><p>${esc(outcomes[current.expect || current.type] || "Review this event.")}</p>`;
      $("lab-sp-prev").disabled = idx === 0;
      $("lab-sp-next").textContent = idx === turns.length - 1 ? "Start over" : "Next event";
    }
    $("lab-sp-prev").onclick = () => { idx = Math.max(0, idx - 1); drawTurn(); };
    $("lab-sp-next").onclick = () => { idx = (idx + 1) % turns.length; drawTurn(); };
    drawTurn();
  }
})();

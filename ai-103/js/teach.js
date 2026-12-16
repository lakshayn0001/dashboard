/* Beginner teaching layer. Original lessons stay in place. This file only adds explanations. */
(function () {
  const READ_KEY = "ai103_teach_read_v1";
  const CARD_KEY = "ai103_teach_cards_v1";

  function esc(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function inline(value) {
    return esc(value)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  }

  function paras(value) {
    return String(value || "")
      .trim()
      .split(/\n\n+/)
      .filter(Boolean)
      .map(function (part) {
        return "<p>" + inline(part).replace(/\n/g, "<br>") + "</p>";
      })
      .join("");
  }

  function list(items, ordered) {
    const tag = ordered ? "ol" : "ul";
    return "<" + tag + " class=\"teach-list\">" + (items || []).map(function (item) {
      return "<li>" + inline(item) + "</li>";
    }).join("") + "</" + tag + ">";
  }

  function store(key) {
    try {
      const parsed = JSON.parse(localStorage.getItem(key) || "{}");
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (error) {
      return {};
    }
  }

  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (error) { /* progress stays on the page */ }
  }

  function data() {
    return {
      foundations: window.AI103_TEACH_FOUNDATIONS || [],
      modules: window.AI103_TEACH_MODULES || {},
      notes: window.AI103_CODE_NOTES || {},
      extraTerms: window.AI103_TEACH_TERMS || [],
      extraCards: window.AI103_TEACH_CARDS || [],
      objectives: window.AI103_TEACH_OBJECTIVES || []
    };
  }

  function lessonById(id) {
    return data().foundations.find(function (lesson) { return lesson.id === id; });
  }

  function collectLessons() {
    const pack = data();
    const rows = pack.foundations.map(function (lesson) {
      return { kind: "foundation", id: lesson.id, title: lesson.title, href: "foundations/" + lesson.id, lesson: lesson };
    });
    Object.keys(pack.modules).sort(function (a, b) { return Number(a) - Number(b); }).forEach(function (id) {
      const mod = pack.modules[id];
      (mod.concepts || []).forEach(function (concept) {
        rows.push({ kind: "module", id: concept.id, title: concept.title, href: "module/" + id + "/learn", lesson: concept, moduleId: Number(id) });
      });
    });
    return rows;
  }

  function collectTerms() {
    const terms = [];
    collectLessons().forEach(function (row) {
      (row.lesson.terms || []).forEach(function (pair) {
        terms.push({ term: pair[0], def: pair[1], href: row.href, group: row.kind === "foundation" ? "Foundations" : "Module " + row.moduleId });
      });
    });
    data().extraTerms.forEach(function (term) { terms.push(term); });
    const seen = new Set();
    return terms.filter(function (term) {
      const key = term.term.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).sort(function (a, b) { return a.term.localeCompare(b.term); });
  }

  function collectCards() {
    const cards = [];
    collectLessons().forEach(function (row) {
      if (!row.lesson.card) return;
      cards.push({
        id: row.id,
        front: row.lesson.card[0],
        back: row.lesson.card[1],
        href: row.href,
        group: row.kind === "foundation" ? "Foundations" : "Module " + row.moduleId
      });
    });
    data().extraCards.forEach(function (card) { cards.push(card); });
    return cards;
  }

  function flow(items, label) {
    if (!items || !items.length) return "";
    const steps = items.map(function (item, index) {
      const name = typeof item === "string" ? item : item.name;
      const detail = typeof item === "string" ? item : item.detail;
      return "<button type=\"button\" class=\"flow-step\" data-detail=\"" + esc(detail) + "\"><span>" + (index + 1) + "</span>" + esc(name) + "</button>";
    }).join("<span class=\"flow-arrow\" aria-hidden=\"true\">→</span>");
    return "<div class=\"teach-flow\"><p class=\"teach-kicker\">" + esc(label) + "</p><div class=\"flow-rail\" data-flow>" + steps + "</div><p class=\"flow-detail\"></p></div>";
  }

  function mistakes(rows) {
    if (!rows || !rows.length) return "";
    return "<div class=\"table-wrap\"><table class=\"course-table\"><thead><tr><th>What you see</th><th>Why it happens</th><th>What to do</th></tr></thead><tbody>" +
      rows.map(function (row) {
        return "<tr><td><strong>" + inline(row[0]) + "</strong></td><td>" + inline(row[1]) + "</td><td>" + inline(row[2]) + "</td></tr>";
      }).join("") + "</tbody></table></div>";
  }

  function knowledgeCheck(check, id) {
    if (!check) return "";
    const options = check.options.map(function (option) {
      return "<button type=\"button\" class=\"check-opt\" data-key=\"" + esc(option[0]) + "\"><span>" + esc(option[0]) + "</span>" + inline(option[1]) + "</button>";
    }).join("");
    return "<div class=\"teach-check\" id=\"" + esc(id) + "\" data-correct=\"" + esc(check.correct) + "\">" +
      "<p class=\"teach-kicker\">Knowledge check</p>" +
      paras(check.scenario) +
      "<h4>" + inline(check.question) + "</h4>" +
      "<div class=\"check-options\">" + options + "</div>" +
      "<button type=\"button\" class=\"primary-btn check-go\">Check answer</button>" +
      "<div class=\"check-result\" hidden></div>" +
      "<p class=\"check-why\" hidden>" + inline(check.why) + "</p></div>";
  }

  function codeBlock(code) {
    if (!code) return "";
    const lines = String(code.code || "").split("\n").map(function (line) {
      return "<div class=\"teach-code-line\"><code>" + esc(line) + "</code></div>";
    }).join("");
    const notes = (code.notes || []).map(function (note) {
      return "<li><strong>" + inline(note.label) + ".</strong> " + inline(note.says) + "</li>";
    }).join("");
    return "<div class=\"teach-code\"><div class=\"teach-code-bar\"><span>" + esc(code.language || "text") + "</span><strong>" + esc(code.title || "Example") + "</strong>" +
      "<button type=\"button\" class=\"code-btn teach-copy\">Copy</button></div><pre>" + lines + "</pre>" +
      (notes ? "<ol class=\"teach-notes\">" + notes + "</ol>" : "") + "</div>";
  }

  function conceptHtml(concept, index) {
    const anchor = "teach-" + (concept.id || index);
    return "<article class=\"teach-concept\" id=\"" + esc(anchor) + "\">" +
      "<header class=\"teach-concept-head\"><p class=\"teach-kicker\">Concept " + (index + 1) + "</p><h3>" + esc(concept.title) + "</h3></header>" +
      section("1. What is it?", paras(concept.what)) +
      section("2. Why do we need it?", paras(concept.why)) +
      section("3. What happens without it?", paras(concept.without)) +
      section("4. How does it work?", paras(concept.howIntro) + list(concept.how, true)) +
      section("5. Practical IT example", paras(concept.example)) +
      section("6. Architecture", flow(concept.diagram, "Select a box. The note under the row explains that part.")) +
      section("7. Request and response flow", flow(concept.flow, "Follow one request from the user to the answer.")) +
      section("8. Hands-on implementation", paras(concept.handsOn)) +
      section("9. Code explanation", codeBlock(concept.code) || paras(concept.codeNote || "The original code for this module stays on the Code tab. Line notes there explain the course samples.")) +
      section("10. Production considerations", paras(concept.production)) +
      section("11. Common mistakes", paras(concept.mistakeIntro) + mistakes(concept.mistakes)) +
      section("12. AI-103 exam relevance", paras(concept.exam)) +
      section("13. Knowledge check", knowledgeCheck(concept.check, anchor + "-check")) +
      (concept.refs ? "<ul class=\"teach-refs\">" + concept.refs.map(function (ref) {
        return "<li><a href=\"" + esc(ref[1]) + "\" target=\"_blank\" rel=\"noopener noreferrer\">" + esc(ref[0]) + "</a></li>";
      }).join("") + "</ul>" : "") +
      "</article>";
  }

  function section(title, body) {
    return "<section class=\"teach-section\"><h4>" + esc(title) + "</h4>" + (body || "") + "</section>";
  }

  function systemModel() {
    return window.AI103_SYSTEM || null;
  }

  function nodeById(sys, id) {
    return sys.nodes.find(function (node) { return node.id === id; });
  }

  function systemFocus(scope) {
    const sys = systemModel();
    if (!sys || !scope) return { sys: sys, focus: null, key: null };
    if (scope.moduleId && sys.modules[scope.moduleId]) {
      return { sys: sys, focus: sys.modules[scope.moduleId], key: Number(scope.moduleId) };
    }
    if (scope.foundationId && sys.foundations[scope.foundationId]) {
      return { sys: sys, focus: sys.foundations[scope.foundationId], key: scope.foundationId };
    }
    return { sys: sys, focus: null, key: null };
  }

  function hopsFor(sys, focus, key) {
    return sys.hops.filter(function (hop) {
      if (key == null) return true;
      if (hop.only && hop.only.indexOf(key) >= 0) return true;
      if (hop.only) return false;
      if (!focus) return true;
      return hop.nodes.some(function (id) { return focus.indexOf(id) >= 0; });
    });
  }

  function systemHtml(scope, link) {
    const picked = systemFocus(scope);
    const sys = picked.sys;
    if (!sys) return "";
    const hops = hopsFor(sys, picked.focus, picked.key);
    const planes = sys.planes.map(function (plane) {
      const nodes = sys.nodes.filter(function (node) { return node.plane === plane.id; }).map(function (node) {
        const dim = picked.focus && picked.focus.indexOf(node.id) < 0;
        return "<button type=\"button\" class=\"sys-node" + (node.refused ? " is-refused" : "") + "\" data-node=\"" + esc(node.id) + "\" data-dim=\"" + (dim ? "true" : "false") + "\" aria-pressed=\"false\">" + esc(node.name) + "</button>";
      }).join("");
      return "<section class=\"sys-plane\"><h3>" + esc(plane.name) + "</h3><p>" + esc(plane.detail) + "</p>" + nodes + "</section>";
    }).join("");
    const steps = hops.map(function (hop, index) {
      return "<li><button type=\"button\" class=\"sys-hop\" data-hop=\"" + esc(hop.id) + "\" aria-pressed=\"false\"><span>" + (index + 1) + "</span>" + esc(hop.name) + "</button></li>";
    }).join("");
    const lead = scope
      ? "Highlighted boxes are the part this lesson changes. Dimmed boxes are the rest of the same system. Select a box or a step."
      : sys.summary + "\n\nSelect a box to see what that part receives and returns. Select a step to follow one hop.";
    return "<section class=\"section-card sys-design\" data-sys>" +
      "<p class=\"teach-kicker\">System design</p><h2>" + esc(sys.name) + "</h2>" + paras(lead) +
      "<div class=\"sys-planes\">" + planes + "</div>" +
      "<h3>Request path</h3><ol class=\"sys-hops\">" + steps + "</ol>" +
      "<div class=\"sys-detail\" aria-live=\"polite\"></div>" +
      (link && scope ? "<p><a href=\"#system" + (scope.moduleId ? "/" + esc(scope.moduleId) : scope.foundationId ? "/" + esc(scope.foundationId) : "") + "\">Open this view on the system page</a></p>" : "") +
      "</section>";
  }

  function systemRules() {
    const sys = systemModel();
    if (!sys) return "";
    return "<section class=\"section-card\"><h2 class=\"section-title\">Who may call whom</h2>" +
      "<div class=\"table-wrap\"><table class=\"course-table\"><thead><tr><th>From</th><th>To</th><th>Allowed</th><th>Why</th></tr></thead><tbody>" +
      sys.rules.map(function (row) {
        return "<tr><td>" + esc(row[0]) + "</td><td>" + esc(row[1]) + "</td><td><strong>" + esc(row[2]) + "</strong></td><td>" + esc(row[3]) + "</td></tr>";
      }).join("") + "</tbody></table></div></section>";
  }

  function bindSystem(root) {
    const sys = systemModel();
    if (!sys) return;
    root.querySelectorAll("[data-sys]").forEach(function (board) {
      const nodes = Array.from(board.querySelectorAll(".sys-node"));
      const hops = Array.from(board.querySelectorAll(".sys-hop"));
      const detail = board.querySelector(".sys-detail");
      function showNode(id) {
        const node = nodeById(sys, id);
        if (!node || !detail) return;
        nodes.forEach(function (button) { button.setAttribute("aria-pressed", String(button.dataset.node === id)); });
        hops.forEach(function (button) { button.setAttribute("aria-pressed", "false"); });
        detail.innerHTML = "<h3>" + esc(node.name) + "</h3>" +
          "<p><strong>What it does.</strong> " + inline(node.does) + "</p>" +
          "<p><strong>What it receives.</strong> " + inline(node.receives) + "</p>" +
          "<p><strong>What it returns.</strong> " + inline(node.returns) + "</p>" +
          "<p><strong>Authentication.</strong> " + inline(node.auth) + "</p>" +
          "<p><strong>Limit.</strong> " + inline(node.avoid) + "</p>";
      }
      function showHop(id) {
        const hop = sys.hops.find(function (item) { return item.id === id; });
        if (!hop || !detail) return;
        const selected = new Set(hop.nodes);
        nodes.forEach(function (button) { button.setAttribute("aria-pressed", String(selected.has(button.dataset.node))); });
        hops.forEach(function (button) { button.setAttribute("aria-pressed", String(button.dataset.hop === id)); });
        const path = hop.nodes.map(function (nodeId) {
          const node = nodeById(sys, nodeId);
          return node ? node.name : nodeId;
        }).join(" → ");
        detail.innerHTML = "<h3>" + esc(hop.name) + "</h3><p><strong>Path.</strong> " + esc(path) + "</p><p>" + inline(hop.detail) + "</p>";
      }
      nodes.forEach(function (button) {
        button.addEventListener("click", function () { showNode(button.dataset.node); });
      });
      hops.forEach(function (button) {
        button.addEventListener("click", function () { showHop(button.dataset.hop); });
      });
      if (hops[0]) showHop(hops[0].dataset.hop);
    });
  }

  function bind(root) {
    bindSystem(root);
    root.querySelectorAll("[data-flow]").forEach(function (rail) {
      const steps = Array.from(rail.querySelectorAll(".flow-step"));
      const detail = rail.parentElement.querySelector(".flow-detail");
      function pick(button) {
        steps.forEach(function (step) { step.setAttribute("aria-pressed", String(step === button)); });
        if (detail) detail.textContent = button.dataset.detail || "";
      }
      steps.forEach(function (button) { button.addEventListener("click", function () { pick(button); }); });
      if (steps[0]) pick(steps[0]);
    });
    root.querySelectorAll(".teach-check").forEach(function (box) {
      const result = box.querySelector(".check-result");
      const why = box.querySelector(".check-why");
      const buttons = Array.from(box.querySelectorAll(".check-opt"));
      let selected = "";
      buttons.forEach(function (button) {
        button.addEventListener("click", function () {
          selected = button.dataset.key;
          buttons.forEach(function (item) { item.setAttribute("aria-pressed", String(item === button)); });
        });
      });
      box.querySelector(".check-go").addEventListener("click", function () {
        result.hidden = false;
        if (!selected) {
          result.dataset.state = "wait";
          result.textContent = "Choose one answer, then check it.";
          return;
        }
        const ok = selected === box.dataset.correct;
        result.dataset.state = ok ? "ok" : "no";
        result.innerHTML = "<strong>" + (ok ? "Correct. " : "Look again. The expected choice is " + esc(box.dataset.correct) + ". ") + "</strong>" + (why ? why.innerHTML : "");
      });
    });
    root.querySelectorAll(".teach-copy").forEach(function (button) {
      button.addEventListener("click", function () {
        const text = Array.from(button.closest(".teach-code").querySelectorAll(".teach-code-line code")).map(function (line) {
          return line.textContent;
        }).join("\n");
        const done = function () { button.textContent = "Copied"; setTimeout(function () { button.textContent = "Copy"; }, 1200); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done).catch(done);
        else done();
      });
    });
  }

  function shell(title, kicker, body) {
    return "<div class=\"content-container lesson teach-page\"><header class=\"lesson-head\"><p class=\"hero-eyebrow\">" + esc(kicker) + "</p><h1>" + esc(title) + "</h1></header>" + body + "</div>";
  }

  function renderFoundations(main, id) {
    const lessons = data().foundations;
    const current = lessonById(id) || null;
    const read = store(READ_KEY);
    if (!current) {
      const objectiveRows = data().objectives.map(function (row) {
        return "<tr><td><strong>" + inline(row[0]) + "</strong></td><td>" + inline(row[1]) + "</td><td><a href=\"#module/" + esc(row[2]) + "/learn\">Module " + esc(row[2]) + "</a></td></tr>";
      }).join("");
      main.innerHTML = shell("Start here if these words are new", "Foundations · before Module 1",
        "<section class=\"section-card teach-lead\">" + paras("This path teaches the words the rest of the course uses: an API, a cloud resource, an identity, a model, a token, an embedding, retrieval, and an agent. The original 15 modules stay complete. Open **Learn first** inside any module after you can explain the matching foundation lesson.\n\nThe running story is Meridian Freight, the company in the written capstone. A customer asks about a damaged return. The application must not invent a refund. Each foundation lesson shows one piece of that system. Module 15 uses a second company, Contoso Global Wealth, for the advisor copilot. There is no SupplyGuard project in this folder.") +
        "<p><a class=\"primary-btn\" href=\"#foundations/" + esc(lessons[0] ? lessons[0].id : "") + "\">Begin with the first lesson</a> <a class=\"secondary-btn\" href=\"#system\">Open the system design</a></p></section>" +
        systemHtml(null) + systemRules() +
        "<section class=\"section-card\"><h2 class=\"section-title\">Foundation lessons</h2><ol class=\"teach-path\">" +
        lessons.map(function (lesson, index) {
          const mark = read[lesson.id] ? "Read" : "New";
          return "<li><a href=\"#foundations/" + esc(lesson.id) + "\"><span>" + (index + 1) + "</span><strong>" + esc(lesson.title) + "</strong><small>" + mark + "</small></a></li>";
        }).join("") + "</ol></section>" +
        "<section class=\"section-card\"><h2 class=\"section-title\">Where the official exam skills are practiced</h2>" +
        paras("Microsoft published the English skills measured for AI-103 as of 16 April 2026. This table is a study map from those skill groups to this course. It is not a Microsoft document. Open the study guide again before you book the exam.") +
        "<div class=\"table-wrap\"><table class=\"course-table\"><thead><tr><th>Official skill group</th><th>What you practice here</th><th>Start</th></tr></thead><tbody>" + objectiveRows + "</tbody></table></div>" +
        "<p class=\"teach-refs\"><a href=\"https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-103\" target=\"_blank\" rel=\"noopener noreferrer\">AI-103 study guide</a></p></section>");
      bind(main);
      return;
    }
    const index = lessons.findIndex(function (lesson) { return lesson.id === current.id; });
    const prev = lessons[index - 1];
    const next = lessons[index + 1];
    main.innerHTML = shell(current.title, "Foundations · lesson " + (index + 1) + " of " + lessons.length,
      "<p class=\"teach-jump\"><a href=\"#foundations\">All foundation lessons</a> · <a href=\"#system/" + esc(current.id) + "\">Show these boxes on the system</a></p>" +
      conceptHtml(current, index) +
      "<div class=\"module-footer-nav\"><a class=\"secondary-btn\" href=\"#" + (prev ? "foundations/" + prev.id : "foundations") + "\">← " + (prev ? "Previous" : "All lessons") + "</a>" +
      "<button type=\"button\" class=\"sim-btn\" id=\"teach-mark\">" + (read[current.id] ? "Marked as read" : "Mark lesson as read") + "</button>" +
      "<a class=\"primary-btn\" href=\"#" + (next ? "foundations/" + next.id : "module/1/learn") + "\">" + (next ? "Next lesson" : "Module 1") + " →</a></div>");
    const button = main.querySelector("#teach-mark");
    button.addEventListener("click", function () {
      const saved = store(READ_KEY);
      saved[current.id] = Date.now();
      save(READ_KEY, saved);
      button.textContent = "Marked as read";
    });
    bind(main);
  }

  function renderGlossary(main) {
    const terms = collectTerms();
    main.innerHTML = shell("Glossary", "Terms used in this course",
      "<section class=\"section-card\"><label class=\"picker\" for=\"teach-glossary-filter\">Search terms<input id=\"teach-glossary-filter\" class=\"select-input\" type=\"search\" placeholder=\"Try token, RBAC, or RAG\"></label>" +
      "<p id=\"teach-glossary-count\"></p><div id=\"teach-glossary-list\"></div></section>");
    const input = main.querySelector("#teach-glossary-filter");
    const listHost = main.querySelector("#teach-glossary-list");
    const count = main.querySelector("#teach-glossary-count");
    function draw() {
      const query = input.value.trim().toLowerCase();
      const shown = terms.filter(function (term) {
        return !query || (term.term + " " + term.def).toLowerCase().includes(query);
      });
      count.textContent = shown.length + " of " + terms.length + " terms";
      listHost.innerHTML = shown.map(function (term) {
        return "<article class=\"glossary-item\"><h3>" + esc(term.term) + "</h3><p>" + inline(term.def) + "</p><a href=\"#" + esc(term.href || "glossary") + "\">" + esc(term.group || "Open") + "</a></article>";
      }).join("") || "<p>No term contains that text.</p>";
    }
    input.addEventListener("input", draw);
    draw();
  }

  function renderCards(main) {
    const cards = collectCards();
    const progress = store(CARD_KEY);
    main.innerHTML = shell("Revision flashcards", "Say the answer before you flip the card",
      "<section class=\"section-card flash-wrap\"><label class=\"picker\" for=\"teach-card-filter\">Set<select id=\"teach-card-filter\" class=\"select-input\"><option value=\"all\">All cards (" + cards.length + ")</option></select></label>" +
      "<p id=\"teach-card-count\"></p><button type=\"button\" class=\"flashcard\" id=\"teach-flashcard\" aria-pressed=\"false\"><span class=\"flash-face flash-front\"></span><span class=\"flash-face flash-back\"></span></button>" +
      "<div class=\"flash-actions\"><button type=\"button\" class=\"secondary-btn\" id=\"teach-card-prev\">Previous</button><button type=\"button\" class=\"sim-btn\" id=\"teach-card-flip\">Flip</button><button type=\"button\" class=\"primary-btn\" id=\"teach-card-next\">Next</button></div>" +
      "<div class=\"flash-actions\"><button type=\"button\" class=\"sim-btn\" id=\"teach-card-again\">Still learning</button><button type=\"button\" class=\"sim-btn\" id=\"teach-card-known\">I can explain this</button></div>" +
      "<p><a id=\"teach-card-link\" href=\"#foundations\">Open the lesson</a></p></section>");
    const filter = main.querySelector("#teach-card-filter");
    const groups = Array.from(new Set(cards.map(function (card) { return card.group; })));
    groups.forEach(function (group) {
      const option = document.createElement("option");
      option.value = group;
      option.textContent = group;
      filter.append(option);
    });
    let index = 0;
    const face = main.querySelector("#teach-flashcard");
    function visible() {
      const group = filter.value;
      return cards.filter(function (card) { return group === "all" || card.group === group; });
    }
    function draw() {
      const rows = visible();
      if (!rows.length) return;
      if (index >= rows.length) index = 0;
      const card = rows[index];
      face.setAttribute("aria-pressed", "false");
      face.querySelector(".flash-front").textContent = card.front;
      face.querySelector(".flash-back").textContent = card.back;
      const known = progress[card.id] === "known";
      main.querySelector("#teach-card-count").textContent = "Card " + (index + 1) + " of " + rows.length + (known ? " · marked as explainable" : "");
      const link = main.querySelector("#teach-card-link");
      link.href = "#" + card.href;
      link.textContent = "Open " + card.group;
    }
    function mark(state) {
      const rows = visible();
      if (!rows[index]) return;
      progress[rows[index].id] = state;
      save(CARD_KEY, progress);
      index = (index + 1) % rows.length;
      draw();
    }
    face.addEventListener("click", function () { face.setAttribute("aria-pressed", String(face.getAttribute("aria-pressed") !== "true")); });
    main.querySelector("#teach-card-flip").addEventListener("click", function () { face.click(); });
    main.querySelector("#teach-card-prev").addEventListener("click", function () { const rows = visible(); index = (index - 1 + rows.length) % rows.length; draw(); });
    main.querySelector("#teach-card-next").addEventListener("click", function () { const rows = visible(); index = (index + 1) % rows.length; draw(); });
    main.querySelector("#teach-card-again").addEventListener("click", function () { mark("again"); });
    main.querySelector("#teach-card-known").addEventListener("click", function () { mark("known"); });
    filter.addEventListener("change", function () { index = 0; draw(); });
    draw();
  }

  function moduleHtml(moduleId) {
    const mod = data().modules[moduleId];
    if (!mod) return "<section class=\"section-card\"><p>The beginner notes for this module are not loaded.</p></section>";
    const concepts = (mod.concepts || []).map(conceptHtml).join("");
    const prereq = (mod.prerequisites || []).map(function (id) {
      const lesson = lessonById(id);
      return lesson ? "<a href=\"#foundations/" + esc(id) + "\">" + esc(lesson.title) + "</a>" : "";
    }).filter(Boolean).join("") || "<span>Foundations</span>";
    return "<section class=\"section-card teach-lead\"><p class=\"teach-kicker\">Learn first · beginner path</p><h2>" + esc(mod.title) + "</h2>" +
      paras(mod.promise) + "<p class=\"teach-bridge\">" + inline(mod.bridge || "") + "</p>" +
      "<p class=\"teach-prereq\"><strong>Read first.</strong> " + prereq + "</p>" +
      "<p>The sections below explain the ideas in plain language. The original tables, field skills, diagrams, code, labs, and cases are still in this module. A different company name in the original scenario is a practice label for the same boxes.</p></section>" +
      systemHtml({ moduleId: String(moduleId) }, true) + concepts;
  }

  function labHtml(moduleId) {
    const lab = data().modules[moduleId] && data().modules[moduleId].lab;
    if (!lab) return "";
    const blocks = [
      ["Lab objective", lab.objective],
      ["Prerequisites", lab.prerequisites],
      ["Required Azure resources", lab.resources],
      ["Azure portal", lab.portal],
      ["Why the commands exist", lab.cli],
      ["Python SDK", lab.sdk],
      ["Dependencies and environment", lab.env],
      ["Authentication", lab.auth],
      ["Expected result", lab.expected],
      ["Verification", lab.verify],
      ["Security", lab.security],
      ["Cost", lab.cost],
      ["Cleanup", lab.cleanup]
    ];
    return "<section class=\"section-card teach-lab\"><p class=\"teach-kicker\">Lab coach</p><h2>How to run this lab without guessing</h2>" +
      paras("The original lab steps are preserved under this coach. Read the objective, then predict the failure, then run the step. A command is there because a specific Azure or Python action must happen.") +
      blocks.map(function (block) { return "<h3>" + esc(block[0]) + "</h3>" + paras(block[1]); }).join("") +
      mistakes(lab.errors) + "</section>";
  }

  function attachCodeNotes(list, moduleId) {
    const notes = data().notes[moduleId] || {};
    Array.from(list.querySelectorAll(".code-card")).forEach(function (card) {
      const title = card.querySelector(".code-title span:last-child");
      const key = title ? title.textContent : "";
      const rows = notes[key];
      if (!rows || !rows.length) return;
      const html = "<div class=\"teach-code-notes\"><h3>What this sample is doing</h3><ol class=\"teach-notes\">" + rows.map(function (note) {
        return "<li><strong>" + inline(note.label) + ".</strong> " + inline(note.says) + "</li>";
      }).join("") + "</ol></div>";
      card.insertAdjacentHTML("afterend", html);
    });
  }

  function index(add) {
    data().foundations.forEach(function (lesson) {
      add("foundations/" + lesson.id, "Foundations", lesson.title, lesson.what);
    });
    Object.keys(data().modules).forEach(function (id) {
      const mod = data().modules[id];
      add("module/" + id + "/learn", "Module " + id + " · Learn first", mod.title, mod.promise);
    });
    add("glossary", "Foundations", "Glossary of AI-103 terms", collectTerms().map(function (term) { return term.term; }).join(" "));
    add("cards", "Foundations", "Revision flashcards", "recall practice");
    if (systemModel()) add("system", "Foundations", "Meridian Freight decision-support system", systemModel().summary);
  }

  function renderSystem(main, part) {
    const sys = systemModel();
    if (!sys) {
      main.innerHTML = shell("System design", "Unavailable", "<p>The system model did not load.</p>");
      return;
    }
    const moduleScope = part && sys.modules[part] ? { moduleId: String(part) } : null;
    const foundationScope = !moduleScope && part && sys.foundations[part] ? { foundationId: part } : null;
    const scope = moduleScope || foundationScope;
    const note = scope
      ? "This page highlights one lesson. The boxes and the request path are the same system."
      : "NordVault, AeroDesk, LedgerWise, and the other lesson names are practice labels for these boxes. Meridian Freight is the system the written capstone builds. Contoso Global Wealth in Module 15 uses the same controls on portfolio files and a wire hold. There is no SupplyGuard project in this folder.";
    main.innerHTML = shell("One system across the course", "System design",
      (scope ? "<p class=\"teach-jump\"><a href=\"#system\">Show every box</a></p>" : "") +
      paras(note) + systemHtml(scope) + (scope ? "" : systemRules()));
    bind(main);
  }

  window.AI103_TEACH = {
    renderFoundations: renderFoundations,
    renderGlossary: renderGlossary,
    renderCards: renderCards,
    moduleHtml: moduleHtml,
    labHtml: labHtml,
    attachCodeNotes: attachCodeNotes,
    bind: bind,
    index: index,
    renderSystem: renderSystem
  };
})();

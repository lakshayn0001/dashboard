// Opt-in DOM regression checks. Run from any directory with jsdom on NODE_PATH.
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM, VirtualConsole } = require('jsdom');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const issues = new Set();
let route = 'startup', checks = 0, codeExamples = 0, scrollTarget, download;
function check(value, label) {
  checks++;
  if (!value) issues.add(`${route} · ${label}`);
}

const consoleEvents = new VirtualConsole();
for (const name of ['jsdomError', 'error']) {
  consoleEvents.on(name, error => check(false, error.message || String(error)));
}
const page = new JSDOM(read('index.html'), {
  url: 'https://course.example/index.html',
  runScripts: 'outside-only',
  pretendToBeVisual: true,
  virtualConsole: consoleEvents
});
const w = page.window, doc = w.document;
const byId = id => doc.getElementById(id);
const main = byId('main-content');
const all = (selector, host = doc) => Array.from(host.querySelectorAll(selector));
const click = id => byId(id).click();
const routes = new Set(), visited = new Set();
const normalize = s => s.replace(/\s+/g, ' ').trim();

// jsdom has no layout, system clipboard or file chooser. Keep all state in memory.
w.HTMLElement.prototype.scrollIntoView = function () { scrollTarget = this; };
w.HTMLElement.prototype.scrollTo = () => {};
w.HTMLElement.prototype.showModal = function () { this.open = true; };
w.HTMLElement.prototype.close = function () { this.open = false; };
w.matchMedia = () => ({ matches: false, addEventListener() {} });
w.confirm = () => true;
w.URL.createObjectURL = blob => { download = blob; return 'blob:local'; };
w.URL.revokeObjectURL = () => {};
w.navigator.clipboard = { writeText: async text => { w.copied = text; } };
w.addEventListener('click', event => {
  if (event.target.closest('a[download]')) event.preventDefault();
});
w.fetch = () => { throw new Error('Unexpected network request'); };

const anchors = text => [...text.matchAll(/<a id="([^"]+)"/g)].map(match => match[1]);
const guide = read('AI-103.md'), progress = read('Progress.md');
const documents = new Map([['AI-103.md', guide], ['Progress.md', progress], ['labs/README.md', read('labs/README.md')]]);
const links = text => [...text.replace(/```[\s\S]*?```/g, '').matchAll(/!?\[[^\]\n]+\]\(([^)\s]+)\)/g)].map(m => m[1]);

function validateLink(url, file = 'index.html') {
  if (!url) return check(false, 'Empty URL in ' + file);
  if (/^(https?:|blob:|data:)/.test(url)) return;
  if (file === 'index.html' && url.startsWith('#')) {
    if (!byId(url.slice(1))) routes.add(url.slice(1));
    return;
  }
  const [relative, id] = url.split('#');
  const dest = relative ? path.posix.join(path.posix.dirname(file), relative) : file;
  check(fs.existsSync(path.join(root, dest)), 'Missing file ' + dest);
  if (id && documents.has(dest)) check(anchors(documents.get(dest)).includes(id), 'Missing anchor ' + url);
}

function inspect() {
  const ids = all('[id]').map(node => node.id);
  check(ids.length === new Set(ids).size, 'Duplicate IDs');
  check(normalize(main.textContent).length > 10, 'Empty page');
  for (const attr of ['for', 'aria-controls', 'aria-labelledby', 'aria-describedby']) {
    for (const node of all('[' + attr + ']')) {
      for (const id of node.getAttribute(attr).split(/\s+/)) check(byId(id), `${attr} points to missing #${id}`);
    }
  }
  for (const node of all('a[href],link[href],img[src],script[src]')) {
    validateLink(node.getAttribute('href') || node.getAttribute('src'));
  }
  for (const img of all('img')) check(img.hasAttribute('alt'), 'Missing image description ' + img.src);
  for (const path of all('svg [d]')) check(!/undefined|NaN/.test(path.getAttribute('d')), 'Invalid SVG path');
}

function auditData(C, F, units) {
  for (const [file, text] of documents) for (const url of links(text)) validateLink(url, file);
  const ids = units.map(u => u.id);
  check(new Set(ids).size === ids.length, 'Duplicate field IDs');
  check(ids.slice().sort().join() === anchors(guide).sort().join(), 'Guide anchors differ from field IDs');
  check(ids.filter(id => id.startsWith('skill-')).length === 64, 'Expected 64 skills');
  for (const unit of units) {
    const section = guide.split(`<a id="${unit.id}"></a>`)[1]?.split('<a id="')[0] || '';
    check(section.includes(unit.title), 'Guide title mismatch ' + unit.id);
    if (unit.prompt) {
      check([unit.prompt, unit.rationale, `**${unit.correct}.**`, ...unit.options.map(o => o.text)]
        .every(s => section.includes(s)), 'Case mismatch ' + unit.id);
    } else {
      check(section.includes((unit.markdown || unit.introMarkdown).trim()), 'Guide content mismatch ' + unit.id);
    }
    if (/^skill-|-(lab|case)$|^check-/.test(unit.id)) {
      check(progress.includes('AI-103.md#' + unit.id + ')'), 'Missing progress link ' + unit.id);
    }
  }
  for (const [key, file] of Object.entries({
    progressTemplate: 'Progress.md', rehearsalPy: 'labs/rehearsal.py', smokePy: 'labs/smoke.py',
    requirementsCore: 'labs/requirements-core.txt', labsReadme: 'labs/README.md'
  })) check(F[key].trim() === read(file).trim(), 'Outdated embedded copy of ' + file);
  check(JSON.stringify(F.eventsFixture) === JSON.stringify(JSON.parse(read('labs/fixtures/events.json'))), 'Lab events mismatch');
  check(C.domainMap.flatMap(d => d.moduleIds).join() === C.modules.map(m => m.id).join(), 'Domain coverage');
}

function visit(id) {
  route = id;
  visited.add(id);
  w.history.replaceState(null, '', '#' + id);
  scrollTarget = null;
  w.dispatchEvent(new w.HashChangeEvent('hashchange'));
  inspect();
  const key = id.split('/')[0];
  const expected = /^(m\d+|skill-)/.test(id) ? 'module' : /^(stage|check)-/.test(id) ||
    w.AI103_FIELD_COURSE.topSections[id] ? 'plan' : key;
  check(main.dataset.view === expected, 'Unexpected page ' + main.dataset.view);
  if (key === 'module') check(main.querySelector('.module-tabs .active')?.hash === '#' + id, 'Wrong lesson tab');
  if (expected === 'module' && key !== 'module') {
    const target = byId('usk-' + id) || byId('task-' + id);
    check(target && scrollTarget === target, 'Field link missed target');
    if (key.startsWith('skill-')) check(target?.open && byId('body-' + id)?.textContent.length > 100, 'Skill closed or empty');
  }
}

function auditLesson(m, fields, answers, fieldStems) {
  visit('module/' + m.id);
  check(main.querySelector('h1')?.textContent === m.title, 'Lesson title mismatch');
  const cards = all('#module-code-list .code-card');
  check(cards.length === m.codeExamples.length, 'Code example count');
  for (const [i, example] of m.codeExamples.entries()) {
    if (!cards[i]) continue;
    codeExamples++;
    if (m.id === 15 && example.title.includes('Offline release gate')) {
      check(example.code === read('labs/release_gate.py').trimEnd(), 'Capstone differs from the downloadable Python script');
    }
    const displayed = all('.line-code', cards[i]).map(line => line.textContent).join('\n');
    check(displayed === example.code, 'Rendered code differs from ' + example.title);
    cards[i].querySelector('[id$="-copy"]').click();
    check(w.copied === example.code, 'Copied code differs from ' + example.title);
  }
  click('toggle-mod-complete');
  check(byId('toggle-mod-complete').getAttribute('aria-pressed') === 'true', 'Completion toggle');
  for (const task of all('[data-task]', main)) if (!task.checked) task.click();
  for (const button of all('[data-msvg]', main)) {
    button.click();
    validateLink(byId('mod-svg-img').getAttribute('src'));
  }
  for (const card of all('.quiz-card', main)) {
    const q = card.id === 'module-quiz-mount' ? m.quiz : fields.find(f => 'task-' + f.case.id === card.id)?.case;
    if (!q) { check(false, 'Unknown quiz ' + card.id); continue; }
    const keys = [q.correct].flat();
    const scenario = normalize(card.querySelector('.quiz-scenario').textContent);
    check(!answers.has(scenario), 'Repeated quiz scenario');
    answers.set(scenario, keys);
    if (q.prompt) fieldStems.add(scenario);
    const action = card.querySelector('.primary-btn');
    check(action.disabled, 'Answer enabled without a selection');
    for (const key of keys) card.querySelector(`[data-opt="${key}"]`).click();
    action.click();
    check(card.querySelector('.answer-review strong')?.textContent.includes('Correct'), 'Quiz grading ' + card.id);
  }
}

function auditLab() {
  visit('lab');
  check(all('[data-case]').length === 30 && byId('lab-score').textContent.includes('30/30'), 'Baseline');
  for (const [i, id] of ['1.2', '2.2', '3.2', '4.5', '5.5'].entries()) {
    visit('lab/' + (i + 1));
    const select = byId('lab-fault-select');
    select.value = 'fault' + (i + 1);
    select.dispatchEvent(new w.Event('change'));
    check(main.querySelector('.lab-case[open]')?.dataset.case === id, 'Wrong failed check');
    click('lab-replay');
    check(byId('lab-decision-' + (i + 1)).textContent.includes('Baseline'), 'Replay result');
    click('lab-reset');
    check(byId('lab-score').textContent.includes('30/30'), 'Reset');
  }
}

function auditExam(answers, fieldStems) {
  visit('exam');
  const defaults = [...answers.keys()];
  click('exam-start');
  const total = answers.size;
  check(all('#question-grid button').length === total, 'Default question count');
  const seen = new Set();
  for (let i = 0; i < total; i++) {
    if (i === 0) click('exam-flag');
    if (i === 1) {
      visit('overview');
      visit('exam');
      click('exam-prev');
      check(byId('exam-flag').getAttribute('aria-pressed') === 'true', 'Flag lost on resume');
      click('exam-next');
    }
    const stem = normalize(byId('exam-question').querySelector('.quiz-scenario').textContent);
    check(stem === defaults[i], 'Default case order ' + (i+1));
    check(answers.has(stem) && !seen.has(stem), 'Unknown or duplicate question ' + (i+1));
    seen.add(stem);
    for (const key of answers.get(stem) || []) byId('exam-question').querySelector(`[data-opt="${key}"]`).click();
    if (i < total - 1) click('exam-next');
  }
  click('exam-submit');
  check(main.querySelector('h1').textContent.includes(`${total} of ${total} correct`), 'Final score');
  check(all('.review-item').length === total, 'Answer review count');
  inspect();
  click('new-attempt');
  for (const option of all('#exam-domain option').slice(1)) {
    byId('exam-domain').value = option.value;
    click('exam-start');
    const n = Number(option.textContent.match(/\((\d+)\)/)?.[1]);
    check(all('#question-grid button').length === n, 'Question count for ' + option.value);
    click('exam-submit');
    click('new-attempt');
  }
  if (doc.querySelector('#exam-domain option[value="FIELD"]')) {
    visit('exam/field');
    check(byId('exam-domain').value === 'FIELD' && byId('shuffle-cases').checked, 'Field rehearsal defaults');
    // Make shuffle deterministic so a valid random permutation never flakes.
    const random = w.Math.random;
    w.Math.random = () => 0;
    click('exam-start');
    w.Math.random = random;
    const shuffled = new Set();
    for (let i = 0; i < fieldStems.size; i++) {
      const stem = normalize(byId('exam-question').querySelector('.quiz-scenario').textContent);
      check(fieldStems.has(stem), 'Non-field question in field session');
      shuffled.add(stem);
      if (i < fieldStems.size - 1) click('exam-next');
    }
    check(shuffled.size === fieldStems.size && [...shuffled].join() !== [...fieldStems].join(), 'Field shuffle');
    click('exam-submit');
    click('new-attempt');
    visit('exam');
  }
  byId('exam-duration').value = '10';
  click('exam-start');
  const now = w.Date.now;
  w.Date.now = () => now() + 11 * 60000;
  w.dispatchEvent(new w.Event('pageshow'));
  w.Date.now = now;
  check(main.textContent.includes('Time expired'), 'Timer did not submit');
}

async function auditMedia(C) {
  const {videos,modules,extras} = w.AI103_MATERIALS;
  const directory = read('Resources.md');
  const pick = selector => main.querySelector(selector);
  const update = (node, value, type) => {
    node.value = value;
    node.dispatchEvent(new w.Event(type));
  };
  const score = byId('sidebar-progress-pct').textContent;
  check(videos.length===36 && new Set(videos.map(v=>v.id)).size===36, 'Duplicate or missing session');
  check(videos.filter(v=>v.ep).every((v,i)=>v.ep===i+1) && videos.filter(v=>v.ep).length===26, 'Episode sequence');
  check(modules.length===C.modules.length, 'Incomplete resource map');
  for (const m of C.modules) {
    visit('module/'+m.id+'/media');
    const material = modules.find(r=>r.module===m.id);
    const available = all('.queue-entry',main);
    check(available.length>0 && available.every(b=>videos.some(v=>v.id===b.dataset.video && v.module===m.id)), 'Wrong module videos');
    for(const url of [material.repo,material.learn]) {
      check(all('.media-source').some(a=>a.href===url && a.target==='_blank'), 'Missing related link');
      check(directory.includes(url), 'Resource missing from Markdown');
    }
  }
  for (const type of ['github','learn']) {
    visit('library/'+type);
    const total = modules.length+extras.filter(e=>e.type===type).length;
    check(all('.resource-entry').length===total,'Directory count');
    update(pick('.media-tools select'),'domain-1','change');
    check(all('.resource-entry').length===4,'Domain filter');
    update(pick('.media-tools input'),'xyz-not-a-course-topic','input');
    check(!pick('.resource-entry'),'Empty filter');
    visit('library/'+type+'/12');
    check(pick('.resource-entry.is-pinned').textContent.includes('Module 12'),'Search destination');
  }
  visit('library');
  check(!pick('iframe') && !doc.querySelector('script[src*="youtube"]'), 'Player loaded before a user action');
  update(pick('.queue-filters select'),'series','change');
  check(all('.queue-entry').length===26,'Series filter');
  update(pick('.queue-filters input'),'Foundry IQ','input');
  check(pick('[data-video="'+videos[9].id+'"]'), 'Video keyword filter');
  pick('[data-video="'+videos[9].id+'"]').click();
  check(w.location.hash==='#library/'+videos[9].id && !pick('iframe'), 'Playlist changed location or started playback');
  pick('[data-save]').click();
  visit('library');
  update(pick('.queue-filters select'),'saved','change');
  check(all('.queue-entry').length===1&&pick('.queue-entry').dataset.video===videos[9].id,'Saved filter');

  // Simulate YouTube's optional events. jsdom never loads a network resource.
  let events, position, destroyed=0, plays=0;
  w.YT={Player:class {
    constructor(frame,options){ events=options.events; position=Number(new URL(frame.src).searchParams.get('start')); }
    destroy(){destroyed++;}
    seekTo(seconds){position=seconds;}
    playVideo(){plays++;}
    getCurrentTime(){return position;}
  }};
  for (const v of videos) {
    visit('library/'+v.id);
    check(directory.includes('#library/'+v.id+')'),'Video missing from Markdown');
    check(/^[\w-]{11}$/.test(v.id) && pick('.video-body h2').textContent===v.title,'Video ID or title mismatch');
    check(!pick('iframe'),'Previous video not removed');
    const before = w.location.href;
    const jump = v.jumps[0]?.[0]||0;
    pick('[data-time="'+jump+'"]').click();
    await Promise.resolve();
    const frame=pick('iframe'), url=new URL(frame.src);
    check(all('iframe').length===1 && w.location.href===before, 'Playback navigated away');
    check(url.origin==='https://www.youtube-nocookie.com' && url.pathname==='/embed/'+v.id,'Unexpected player host or ID');
    check(url.searchParams.get('start')===String(jump) && url.searchParams.get('playsinline')==='1','Player offset or inline settings');
    check(frame.title.includes(v.title) && frame.referrerPolicy==='strict-origin-when-cross-origin','Missing title or origin policy');
    events.onReady();
    for(const [time] of v.jumps) {
      const previous=plays;
      pick('[data-time="'+time+'"]').click();
      check(plays===previous+1 && position===time && pick('iframe')===frame,'Chapter did not reuse player');
    }
  }
  const final=videos.at(-1);
  events.onStateChange({data:1});
  position=95;
  events.onStateChange({data:2});
  visit('library');
  check(destroyed===videos.length && pick('.video-poster').textContent.includes('01:35'),'Cleanup or resume');
  pick('.video-poster').click();
  await Promise.resolve();
  check(position===95,'Resume timestamp');
  events.onStateChange({data:0});
  check(pick('[data-watched]').getAttribute('aria-pressed')==='true','Video completion');
  events.onError({data:153});
  check(!pick('.video-message').hidden && pick('.video-message').textContent.includes('localhost'),'Embed error guidance');
  visit('library/'+final.id);
  check(!pick('.video-poster').textContent.includes('Resume'),'Completed video retained stale timestamp');
  check(byId('sidebar-progress-pct').textContent===score,'Videos altered course completion');
  delete w.YT;
  visit('overview');
}



async function run() {
  for (const script of all('script[src]')) {
    const src = script.getAttribute('src');
    w.eval(read(src) + '\n//# sourceURL=' + src);
  }
  await new Promise(resolve => w.addEventListener('load', resolve, { once: true }));
  const C = w.AI103_COURSE, F = w.AI103_FIELD_COURSE, D = w.AI103_DIAGRAMS;
  const fields = F.stages.flatMap(s => s.modules);
  const units = [...Object.values(F.topSections), ...F.stages.flatMap(s =>
    [s, ...s.modules.flatMap(m => [m, ...m.skills, m.lab, m.case]), s.checkpoint])];
  auditData(C, F, units);
  await auditMedia(C);
  visit('overview');
  click('theme-toggle');
  check(doc.documentElement.dataset.theme === 'dark', 'Theme toggle');
  click('open-search-btn');
  for (const item of units.filter(t => t.id.startsWith('skill-'))) {
    byId('search-modal-input').value = item.title;
    byId('search-modal-input').dispatchEvent(new w.Event('input'));
    check(doc.querySelector(`.search-hit[href="#${item.id}"]`), 'Not searchable ' + item.id);
  }
  click('close-search-btn');
  const answers = new Map(), fieldStems = new Set();
  for (const m of C.modules) auditLesson(m, fields, answers, fieldStems);
  check(answers.size === C.modules.length + fields.length, 'Case bank incomplete');
  for (const unit of units) {
    visit(unit.id);
    if (unit.id.startsWith('check-')) main.querySelector('[data-task]').click();
    if (unit.markdown) {
      const shown = all('a[href],img[src]', main).map(n => n.getAttribute('href') || n.getAttribute('src'));
      for (const url of links(unit.markdown)) check(shown.includes(url.replace(/\.png$/, '.svg')) || shown.includes(url), 'Missing link ' + url);
    }
  }
  visit('progress');
  const items = all('.track-item');
  const completed = all('.track-check.complete').length;
  const minimum = 2 * C.modules.length + 2 * fields.length + F.stages.length + fields.flatMap(f => f.skills).length;
  check(completed >= minimum && items.length >= completed, 'Lost task completions');
  check(parseInt(byId('sidebar-progress-pct').textContent) === Math.floor(100 * completed / items.length), 'Progress percentage');
  click('show-remaining');
  check(all('.track-item').length === items.length - completed, 'Unfinished task filter');
  click('export-progress');
  check(download?.size > 1000, 'Missing progress export');
  for (const [mode, list] of [['animated', D.animatedCatalog], ['simulators', D.catalog], ['fieldsvgs', D.fieldSvgs]]) {
    for (const item of list) {
      visit(`diagrams/${mode}/${item.id}`);
      check((byId('diagram-picker') || byId('fsvg-select')).value === item.id, 'Wrong diagram');
    }
  }
  C.decisionMatrix.forEach((_, i) => {
    visit('matrix/' + i);
    check(byId('wiz-select').selectedIndex === i, 'Matrix selection');
  });
  auditLab();
  auditExam(answers, fieldStems);
  for (const id of routes) if (!visited.has(id)) visit(id);
  if (issues.size) throw new Error([...issues].join('\n'));
  console.log(`Passed ${checks} checks across ${visited.size} routes, ${codeExamples} code examples, ${answers.size} practice cases and ${w.AI103_MATERIALS.videos.length} videos.`);
}

run().catch(err => {
  console.error('Failed at #' + route, err);
  process.exitCode = 1;
}).finally(() => w.close());

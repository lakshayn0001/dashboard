/**
 * Original IELTS Academic practice papers, a band 9 marks analyser, and practice reminders.
 * Listening and Reading are marked from the answer key. Writing and Speaking use the public
 * descriptors as a checklist. None of this is an official examiner score.
 */
(function () {
  'use strict';

  const ATTEMPTS_KEY = 'dashboard_ielts_attempts_v1';
  const DONE_KEY = 'dashboard_ielts_done_v1';
  const LISTENING_BANDS = [[39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5], [13, 4.5], [10, 4], [7, 3.5], [5, 3], [3, 2.5], [1, 1], [0, 0]];
  const READING_BANDS = [[39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [1, 1], [0, 0]];
  const WRITING_CRITERIA = [
    ['task', 'Task achievement or task response'],
    ['coherence', 'Coherence and cohesion'],
    ['lexical', 'Lexical resource'],
    ['grammar', 'Grammatical range and accuracy']
  ];
  const SPEAKING_CRITERIA = [
    ['fluency', 'Fluency and coherence'],
    ['lexical', 'Lexical resource'],
    ['grammar', 'Grammatical range and accuracy'],
    ['pronunciation', 'Pronunciation']
  ];
  const RUBRIC = {
    9: 'Band 9. Fully developed, precise, and controlled. Only rare slips, if any.',
    8: 'Band 8. Well developed and flexible, with occasional slips that do not block meaning.',
    7: 'Band 7. Clear and relevant. Some repetition or errors, and they rarely cause strain.',
    6: 'Band 6. Understandable and on topic. Ideas or sentences stay simpler, and errors are more frequent.',
    5: 'Band 5. The main idea is partly there. Development is thin, or errors often get in the way.'
  };

  const state = {
    tests: [],
    sessions: [],
    attempts: [],
    done: {},
    running: null,
    clock: null,
    cue: null,
    activeSessionId: ''
  };

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function readJSON(key) {
    try {
      const value = JSON.parse(localStorage.getItem(key) || 'null');
      return value && typeof value === 'object' ? value : (key === ATTEMPTS_KEY ? [] : {});
    } catch (error) {
      return key === ATTEMPTS_KEY ? [] : {};
    }
  }

  function bandFromRaw(raw, table) {
    for (let i = 0; i < table.length; i += 1) {
      if (raw >= table[i][0]) return table[i][1];
    }
    return 0;
  }

  function roundBand(value) {
    if (!isFinite(value)) return 0;
    const scaled = Math.round(value * 1000) / 1000;
    const whole = Math.floor(scaled + 1e-9);
    const frac = scaled - whole;
    if (frac < 0.25) return whole;
    if (frac < 0.75) return whole + 0.5;
    return whole + 1;
  }

  function bandText(band) {
    const number = Number(band);
    if (!isFinite(number)) return '–';
    return number.toFixed(1);
  }

  function norm(value) {
    return String(value || '').toLowerCase().replace(/[£$,]/g, '').replace(/\s+/g, ' ').trim();
  }

  function tight(value) {
    return norm(value).replace(/[^a-z0-9]/g, '');
  }

  function gapCorrect(given, accept) {
    const list = Array.isArray(accept) ? accept : [accept];
    const g = norm(given);
    const t = tight(given);
    if (!g) return false;
    return list.some(function (answer) {
      return norm(answer) === g || (t && tight(answer) === t);
    });
  }

  function questionsIn(test) {
    const rows = [];
    (test.parts || []).forEach(function (part) {
      (part.questions || []).forEach(function (question) { rows.push(question); });
    });
    return rows;
  }

  function todayIST() {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  }

  function postAlerts() {
    const bridge = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.cockpit;
    if (!bridge) return;
    bridge.postMessage({
      type: 'schedule-ielts',
      sessions: state.sessions.map(function (session) {
        return { id: session.id, title: session.title, date: session.date };
      }),
      done: Object.keys(state.done).filter(function (key) { return state.done[key]; })
    });
  }

  function saveDone() {
    localStorage.setItem(DONE_KEY, JSON.stringify(state.done));
    postAlerts();
  }

  function mount() {
    return document.getElementById('ielts-app');
  }

  function moduleName(module) {
    return { listening: 'Listening', reading: 'Reading', writing: 'Writing', speaking: 'Speaking' }[module] || module;
  }

  function testsFor(module) {
    return state.tests.filter(function (test) { return test.module === module; });
  }

  function latestByModule() {
    const found = {};
    state.attempts.forEach(function (attempt) {
      if (!found[attempt.module] || found[attempt.module].at < attempt.at) found[attempt.module] = attempt;
    });
    return found;
  }

  function render() {
    const root = mount();
    if (!root) return;
    const running = state.running;
    root.innerHTML = running ? renderRunner(running) : (renderPractice() + renderAnalyser());
    if (!root.dataset.bound) {
      bind(root);
      root.dataset.bound = 'true';
    }
    updateProgress(root);
  }

  function renderPractice() {
    const today = todayIST();
    const open = state.sessions.filter(function (session) {
      return session.date <= today && !state.done[session.id];
    });
    const upcoming = state.sessions.filter(function (session) {
      return session.date > today && !state.done[session.id];
    }).slice(0, 8);
    const modules = ['listening', 'reading', 'writing', 'speaking'].map(function (module) {
      const papers = testsFor(module).map(function (test) {
        return '<div class="ielts-paper"><span>' + esc(test.title) + ' · ' + test.minutes + ' min</span>' +
          '<button type="button" data-start="' + esc(test.id) + '">Start</button></div>';
      }).join('');
      return '<article id="papers-' + module + '" class="ielts-module"><strong>' + moduleName(module) + '</strong>' +
        '<a class="study-return" href="#ielts-study" data-study-module="' + module + '">Study ' + moduleName(module) + '</a><div class="ielts-papers">' + papers + '</div></article>';
    }).join('');
    const sessionRow = function (session) {
      return '<div class="ielts-session"><span>' + esc(session.date) + ' · ' + esc(session.title) + '</span>' +
        '<button type="button" data-start="' + esc(session.testId) + '" data-session="' + esc(session.id) + '">Start</button></div>';
    };
    return '<section id="ielts-practice" class="ielts-block">' +
      '<p class="ielts-kicker">Band 9 practice</p>' +
      '<h2>Four modules, several papers in each</h2>' +
      '<p class="ielts-note">These are original practice papers for a band 9 target. They are not past IELTS papers. The reading passages are shorter than a full exam passage, so use them to train the question types. The 40-question band table is unchanged. Listening is read aloud by this device, once per section, as on a computer-delivered test. Reading and listening are marked from the answer key. Writing and speaking use the public band descriptors as a checklist.</p>' +
      '<div class="ielts-targets">' +
      '<div class="ielts-target"><strong>Listening</strong><span>Usual band 9 is 39–40 out of 40.</span></div>' +
      '<div class="ielts-target"><strong>Academic reading</strong><span>Usual band 9 is 39–40 out of 40.</span></div>' +
      '<div class="ielts-target"><strong>Writing</strong><span>Task 2 counts twice Task 1. Band 9 needs every criterion at 9.</span></div>' +
      '<div class="ielts-target"><strong>Speaking</strong><span>Band 9 needs all four criteria at 9.</span></div>' +
      '</div>' +
      '<div class="ielts-modules">' + modules + '</div>' +
      '<h3 style="margin-top:16px">Still open</h3>' +
      '<p class="ielts-note">A paper stays here until you submit it. Daily Cockpit reminds you at 6:00 pm the day before, at 7:00 am on the day, and again at 7:00 pm while it is still open.</p>' +
      '<div class="ielts-plan">' + (open.length ? open.map(sessionRow).join('') : '<p class="ielts-note">No practice paper is waiting from today or earlier.</p>') + '</div>' +
      '<h3 style="margin-top:16px">Coming up</h3>' +
      '<div class="ielts-plan">' + (upcoming.length ? upcoming.map(sessionRow).join('') : '<p class="ielts-note">The planned papers through 18 January are done.</p>') + '</div>' +
      '</section>';
  }

  function answerField(question) {
    if (question.type === 'gap') {
      return '<input type="text" data-qid="' + esc(question.id) + '" autocomplete="off" aria-label="Answer ' + question.n + '">';
    }
    const options = question.type === 'tfng'
      ? ['True', 'False', 'Not given']
      : (question.options || []);
    return options.map(function (option) {
      return '<label><input type="radio" name="q-' + esc(question.id) + '" data-qid="' + esc(question.id) + '" value="' + esc(option) + '"> ' + esc(option) + '</label>';
    }).join('');
  }

  function renderObjective(test) {
    const parts = (test.parts || []).map(function (part, index) {
      const body = test.module === 'listening'
        ? '<div class="ielts-player" data-player="' + index + '">' +
          '<p class="ielts-note">Press play. This Mac reads the section once. The words stay hidden while you listen, then you answer on the right.</p>' +
          '<p><button type="button" class="ielts-play" data-play="' + index + '">Play section ' + (index + 1) + ' once</button></p>' +
          '<p class="ielts-note" data-play-status="' + index + '">Not played yet.</p>' +
          '<div class="ielts-script" hidden data-script="' + index + '"></div></div>'
        : '<div class="ielts-passage">' + esc(part.passage || '') + '</div>';
      const questions = (part.questions || []).map(function (question) {
        return '<div class="ielts-q"><p><strong>' + question.n + '.</strong> ' + esc(question.prompt) + '</p>' + answerField(question) + '</div>';
      }).join('');
      return '<section class="ielts-split"><div class="ielts-listen"><h3>' + esc(part.title) + '</h3>' + body + '</div><div>' + questions + '</div></section>';
    }).join('');
    return parts + '<div class="ielts-actions"><button type="button" class="ielts-primary" data-submit>Submit and mark</button> <button type="button" data-leave>Leave without saving</button></div>';
  }

  function rubricSelect(name) {
    const options = Object.keys(RUBRIC).sort(function (a, b) { return Number(b) - Number(a); }).map(function (band) {
      return '<option value="' + band + '">' + esc(RUBRIC[band]) + '</option>';
    }).join('');
    return '<select data-rubric="' + esc(name) + '"><option value="">Choose the line that fits</option>' + options + '</select>';
  }

  function renderWriting(test) {
    const task = function (key, title, minWords) {
      const rows = WRITING_CRITERIA.map(function (pair) {
        return '<p class="ielts-rubric">' + esc(pair[1]) + ' ' + rubricSelect(key + '-' + pair[0]) + '</p>';
      }).join('');
      return '<section><h3>' + title + '</h3><p class="ielts-note">' + esc(test[key].prompt) + '</p>' +
        (test[key].data ? '<pre class="ielts-passage">' + esc(test[key].data) + '</pre>' : '') +
        '<p class="ielts-note">Write at least ' + minWords + ' words. Under-length answers are penalised on the real test. This checklist is valid as a band estimate only when you meet that length.</p>' +
        '<label class="ielts-essay">Your answer<textarea data-essay="' + key + '"></textarea></label>' +
        '<p class="ielts-note" data-words="' + key + '">0 words</p>' + rows + '</section>';
    };
    return task('task1', 'Task 1', test.task1.minWords) + task('task2', 'Task 2', test.task2.minWords) +
      '<div class="ielts-actions"><button type="button" class="ielts-primary" data-submit>Save the mark</button> <button type="button" data-leave>Leave without saving</button></div>';
  }

  function renderSpeaking(test) {
    const part1 = (test.part1 || []).map(function (line) { return '<li>' + esc(line) + '</li>'; }).join('');
    const points = (test.part2.points || []).map(function (line) { return '<li>' + esc(line) + '</li>'; }).join('');
    const part3 = (test.part3 || []).map(function (line) { return '<li>' + esc(line) + '</li>'; }).join('');
    const rows = SPEAKING_CRITERIA.map(function (pair) {
      return '<p class="ielts-rubric">' + esc(pair[1]) + ' ' + rubricSelect('speaking-' + pair[0]) + '</p>';
    }).join('');
    return '<section><h3>Part 1</h3><ul>' + part1 + '</ul>' +
      '<h3>Part 2</h3><p class="ielts-note">' + esc(test.part2.topic) + '</p><ul>' + points + '</ul>' +
      '<p class="ielts-note">You should talk about the cue card. One minute to prepare, then up to two minutes to speak.</p>' +
      '<p><button type="button" data-cue>Start part 2 timer</button> <strong data-cue-label>Ready</strong></p>' +
      '<p><button type="button" data-record>Record your answer</button></p><div data-playback></div>' +
      '<h3>Part 3</h3><ul>' + part3 + '</ul>' + rows +
      '<div class="ielts-actions"><button type="button" class="ielts-primary" data-submit>Save the mark</button> <button type="button" data-leave>Leave without saving</button></div></section>';
  }

  function renderRunner(run) {
    const test = run.test;
    const body = test.module === 'writing' ? renderWriting(test) : (test.module === 'speaking' ? renderSpeaking(test) : renderObjective(test));
    return '<section id="ielts-practice" class="ielts-block">' +
      '<div class="ielts-timerbar"><div><p class="ielts-kicker">' + esc(moduleName(test.module)) + '</p><h2>' + esc(test.title) + '</h2></div>' +
      '<div class="ielts-clock" data-clock>' + formatClock(run.left) + '</div></div>' +
      '<p class="ielts-note" data-progress></p>' + body + '</section>';
  }

  function formatClock(seconds) {
    const safe = Math.max(0, seconds);
    const minutes = Math.floor(safe / 60);
    const rest = safe % 60;
    return String(minutes).padStart(2, '0') + ':' + String(rest).padStart(2, '0');
  }

  function renderAnalyser() {
    const latest = latestByModule();
    const order = ['listening', 'reading', 'writing', 'speaking'];
    const bands = order.map(function (module) { return latest[module] ? latest[module].band : null; });
    const ready = bands.every(function (band) { return band != null; });
    const overall = ready ? roundBand(bands.reduce(function (sum, band) { return sum + band; }, 0) / 4) : null;
    const average = ready ? bands.reduce(function (sum, band) { return sum + band; }, 0) / 4 : null;
    const rows = order.map(function (module) {
      const attempt = latest[module];
      if (!attempt) return '<tr><td>' + moduleName(module) + '</td><td>No paper yet</td><td>–</td><td>Submit one paper in this module.</td></tr>';
      return '<tr><td>' + moduleName(module) + '</td><td>' + esc(attempt.detail) + '</td><td>' + bandText(attempt.band) + '</td><td>' + esc(attempt.gap) + '</td></tr>';
    }).join('');
    const history = state.attempts.slice().reverse().slice(0, 12).map(function (attempt) {
      const when = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }).format(new Date(attempt.at));
      return '<tr><td>' + esc(when) + '</td><td>' + esc(attempt.title) + '</td><td>' + esc(attempt.detail) + '</td><td>' + bandText(attempt.band) + '</td></tr>';
    }).join('');
    const nineLine = !ready
      ? 'Submit one paper in each module. The overall band is the average of the four latest bands, rounded the IELTS way: .25 and .75 round up.'
      : 'Latest four-skill average ' + average.toFixed(2) + ' rounds to ' + bandText(overall) + '. An overall 9 needs an average of at least 8.75. Three 9s and an 8.5 do that. Three 8.5s and a 9 average 8.625, which rounds to 8.5.';
    return '<section id="ielts-analyser" class="ielts-block">' +
      '<p class="ielts-kicker">Marks analyser</p>' +
      '<h2>Gap to band 9</h2>' +
      '<p class="ielts-band">' + (ready ? bandText(overall) : '–') + '</p>' +
      '<p class="ielts-note">' + esc(nineLine) + '</p>' +
      '<p class="ielts-note">Listening and Academic Reading use the raw-score ranges most often published for a 40-question paper. Band 9 on that table is 39 or 40. A live test form can move a boundary by about one raw mark. Writing weights Task 2 twice Task 1. Writing and Speaking bands are your placement on the public descriptors. They are a practice estimate, not an official score.</p>' +
      '<table class="ielts-table"><thead><tr><th>Module</th><th>Latest</th><th>Band</th><th>To reach 9</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<h3 style="margin-top:16px">Recent papers</h3>' +
      (history ? '<table class="ielts-table"><thead><tr><th>When</th><th>Paper</th><th>Result</th><th>Band</th></tr></thead><tbody>' + history + '</tbody></table>' : '<p class="ielts-note">No paper has been submitted in this browser yet.</p>') +
      '</section>';
  }

  function collectObjective(test) {
    const root = mount();
    const missed = [];
    let raw = 0;
    questionsIn(test).forEach(function (question) {
      let given = '';
      if (question.type === 'gap') {
        const field = root.querySelector('[data-qid="' + question.id + '"]');
        given = field ? field.value : '';
      } else {
        const picked = root.querySelector('input[name="q-' + question.id + '"]:checked');
        given = picked ? picked.value : '';
      }
      const correct = question.type === 'gap' ? gapCorrect(given, question.accept) : norm(given) === norm(question.answer);
      if (correct) raw += 1;
      else missed.push({ n: question.n, prompt: question.prompt, yours: given || 'blank', answer: question.type === 'gap' ? question.accept[0] : question.answer, why: question.why });
    });
    const total = questionsIn(test).length;
    const table = test.module === 'listening' ? LISTENING_BANDS : READING_BANDS;
    const band = bandFromRaw(raw, table);
    const gap = raw >= 39
      ? 'This raw score is in the usual band 9 range.'
      : 'Band 9 on the usual table starts at 39. You need ' + (39 - raw) + ' more correct answers.';
    return { raw: raw, total: total, band: band, detail: raw + '/' + total, gap: gap, missed: missed };
  }

  function wordCount(text) {
    const trimmed = String(text || '').trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
  }

  function readRubric(prefix, criteria) {
    const root = mount();
    const scores = [];
    for (let i = 0; i < criteria.length; i += 1) {
      const field = root.querySelector('[data-rubric="' + prefix + '-' + criteria[i][0] + '"]');
      const value = Number(field && field.value);
      if (!value) return null;
      scores.push(value);
    }
    return scores;
  }

  function collectWriting(test) {
    const root = mount();
    const task1 = readRubric('task1', WRITING_CRITERIA);
    const task2 = readRubric('task2', WRITING_CRITERIA);
    if (!task1 || !task2) return { error: 'Choose a descriptor for every writing criterion.' };
    const words1 = wordCount(root.querySelector('[data-essay="task1"]').value);
    const words2 = wordCount(root.querySelector('[data-essay="task2"]').value);
    const short = [];
    if (words1 < test.task1.minWords) short.push('Task 1 is ' + words1 + ' words. The instruction is at least ' + test.task1.minWords + '.');
    if (words2 < test.task2.minWords) short.push('Task 2 is ' + words2 + ' words. The instruction is at least ' + test.task2.minWords + '.');
    const mean = function (scores) { return scores.reduce(function (sum, score) { return sum + score; }, 0) / scores.length; };
    const average = (mean(task1) + (2 * mean(task2))) / 3;
    const band = roundBand(average);
    const low = WRITING_CRITERIA.filter(function (pair, index) {
      return task1[index] < 9 || task2[index] < 9;
    }).map(function (pair) { return pair[1]; });
    let gap = 'Every selected descriptor is band 9, and both tasks meet the word instruction.';
    if (low.length || short.length) {
      gap = 'Band 9 needs every criterion at 9 on both tasks, with Task 1 at least 150 words and Task 2 at least 250.';
      if (low.length) gap += ' Still below 9: ' + low.join(', ') + '.';
      if (short.length) gap += ' ' + short.join(' ');
    }
    return {
      band: band,
      detail: 'Task 1 ' + bandText(roundBand(mean(task1))) + ', Task 2 ' + bandText(roundBand(mean(task2))) + ', ' + words1 + '/' + words2 + ' words',
      gap: gap,
      missed: []
    };
  }

  function collectSpeaking() {
    const scores = readRubric('speaking', SPEAKING_CRITERIA);
    if (!scores) return { error: 'Choose a descriptor for every speaking criterion.' };
    const average = scores.reduce(function (sum, score) { return sum + score; }, 0) / scores.length;
    const band = roundBand(average);
    const low = SPEAKING_CRITERIA.filter(function (pair, index) { return scores[index] < 9; }).map(function (pair) { return pair[1]; });
    const gap = low.length
      ? 'Band 9 needs all four criteria at 9. Still below 9: ' + low.join(', ') + '.'
      : 'Every selected speaking descriptor is band 9.';
    return { band: band, detail: scores.map(bandText).join(' / '), gap: gap, missed: [] };
  }

  function markSession(testId) {
    const today = todayIST();
    let sessionId = state.activeSessionId;
    if (!sessionId || state.done[sessionId]) {
      const match = state.sessions.find(function (session) {
        return session.testId === testId && session.date <= today && !state.done[session.id];
      });
      sessionId = match ? match.id : '';
    }
    if (!sessionId || state.done[sessionId]) return;
    state.done[sessionId] = { at: new Date().toISOString(), testId: testId };
    saveDone();
  }

  function finish(result) {
    const run = state.running;
    if (!run) return;
    stopClocks();
    const attempt = {
      at: new Date().toISOString(),
      testId: run.test.id,
      module: run.test.module,
      title: run.test.title,
      band: result.band,
      detail: result.detail,
      gap: result.gap,
      missed: result.missed || []
    };
    state.attempts.push(attempt);
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(state.attempts.slice(-40)));
    markSession(run.test.id);
    state.running = null;
    state.activeSessionId = '';
    const root = mount();
    root.innerHTML = renderResult(attempt) + renderAnalyser();
  }

  function renderResult(attempt) {
    const missed = (attempt.missed || []).map(function (row) {
      return '<div class="ielts-q ielts-miss"><p><strong>' + row.n + '.</strong> ' + esc(row.prompt) + '</p>' +
        '<p class="ielts-note">Yours: ' + esc(row.yours) + '. Answer: ' + esc(row.answer) + '. ' + esc(row.why) + '</p></div>';
    }).join('');
    return '<section class="ielts-block"><p class="ielts-kicker">Result</p><h2>' + esc(attempt.title) + '</h2>' +
      '<p class="ielts-band">' + bandText(attempt.band) + '</p><p class="ielts-note">' + esc(attempt.detail) + '. ' + esc(attempt.gap) + '</p>' +
      (missed ? '<h3>Review the ones you missed</h3>' + missed : '<p class="ielts-note">Nothing to review on the answer key.</p>') +
      '<div class="ielts-actions"><button type="button" class="ielts-primary" data-home>Back to the papers</button></div></section>';
  }

  function stopSpeech() {
    if (state.speechKeep) clearInterval(state.speechKeep);
    state.speechKeep = null;
    state.utterances = [];
    if (window.speechSynthesis) window.speechSynthesis.cancel();
  }

  function stopClocks() {
    if (state.clock) clearInterval(state.clock);
    if (state.cue) clearInterval(state.cue);
    state.clock = null;
    state.cue = null;
    stopSpeech();
  }

  function startTest(testId, sessionId) {
    const test = state.tests.find(function (item) { return item.id === testId; });
    if (!test) return;
    stopClocks();
    state.activeSessionId = sessionId || '';
    state.running = { test: test, left: test.minutes * 60, played: {} };
    render();
    const root = mount();
    state.clock = setInterval(function () {
      if (!state.running) return;
      state.running.left -= 1;
      const clock = root.querySelector('[data-clock]');
      if (clock) {
        clock.textContent = formatClock(state.running.left);
        if (state.running.left < 60) clock.setAttribute('data-low', 'true');
      }
      if (state.running.left <= 0) {
        clearInterval(state.clock);
        state.clock = null;
        submitRunning();
      }
    }, 1000);
    const practice = document.getElementById('ielts-practice');
    if (practice) practice.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function submitRunning() {
    const run = state.running;
    if (!run) return;
    let result;
    if (run.test.module === 'writing') result = collectWriting(run.test);
    else if (run.test.module === 'speaking') result = collectSpeaking();
    else result = collectObjective(run.test);
    if (result.error) {
      const note = mount().querySelector('.ielts-timerbar + .ielts-note');
      if (note) note.textContent = result.error;
      return;
    }
    finish(result);
  }

  function showScript(index, message) {
    const run = state.running;
    if (run && run.scriptShown && run.scriptShown[index]) return;
    if (run) {
      run.scriptShown = run.scriptShown || {};
      run.scriptShown[index] = true;
      run.played[index] = true;
    }
    const part = run && run.test.parts[index];
    const box = mount().querySelector('[data-script="' + index + '"]');
    const status = mount().querySelector('[data-play-status="' + index + '"]');
    const button = mount().querySelector('[data-play="' + index + '"]');
    if (box && part) {
      box.hidden = false;
      box.textContent = part.script;
    }
    if (status) status.textContent = message;
    if (button) {
      button.disabled = true;
      button.textContent = 'Section ' + (index + 1) + ' is open';
    }
  }

  function englishVoice(voices) {
    return voices.find(function (voice) { return /en-GB|en_GB/.test(voice.lang); })
      || voices.find(function (voice) { return /^en/i.test(voice.lang || ''); })
      || null;
  }

  function whenVoices(done) {
    const synth = window.speechSynthesis;
    const ready = synth.getVoices();
    if (ready && ready.length) {
      done(ready);
      return;
    }
    let finished = false;
    const finish = function () {
      if (finished) return;
      finished = true;
      done(synth.getVoices() || []);
    };
    const previous = synth.onvoiceschanged;
    synth.onvoiceschanged = function () {
      if (typeof previous === 'function') previous();
      finish();
    };
    synth.getVoices();
    setTimeout(finish, 800);
  }

  function playSection(index) {
    const run = state.running;
    if (!run || run.played[index]) return;
    const part = run.test.parts[index];
    const script = part && part.script;
    if (!script) return;
    const button = mount().querySelector('[data-play="' + index + '"]');
    const status = mount().querySelector('[data-play-status="' + index + '"]');
    if (!window.speechSynthesis) {
      showScript(index, 'This browser has no read-aloud. The script is shown once.');
      return;
    }
    if (button) {
      button.disabled = true;
      button.textContent = 'Starting section ' + (index + 1);
    }
    if (status) status.textContent = 'Starting the voice…';
    whenVoices(function (voices) {
      if (!state.running || state.running.played[index]) return;
      const queue = [];
      let buf = '';
      String(script).split('').forEach(function (character) {
        buf += character;
        if (/[.!?]/.test(character) && buf.trim().length > 40) {
          queue.push(buf.trim());
          buf = '';
        }
      });
      if (buf.trim()) queue.push(buf.trim());
      if (!queue.length) queue.push(script);
      const voice = englishVoice(voices);
      let started = false;
      let cursor = 0;
      stopSpeech();
      const speakNext = function () {
        if (!state.running || cursor >= queue.length) {
          if (button) button.textContent = 'Section ' + (index + 1) + ' has been played';
          if (status) status.textContent = 'Finished. This section is not played again.';
          return;
        }
        const utterance = new SpeechSynthesisUtterance(queue[cursor]);
        utterance.rate = 0.92;
        if (voice) utterance.voice = voice;
        state.utterances.push(utterance);
        utterance.onstart = function () {
          started = true;
          run.played[index] = true;
          if (button) button.textContent = 'Playing section ' + (index + 1);
          if (status) status.textContent = 'Playing. Answer on the right. You hear this once.';
        };
        utterance.onerror = function () {
          if (!state.running || (state.running.scriptShown && state.running.scriptShown[index])) return;
          stopSpeech();
          showScript(index, 'The voice stopped. The script is shown once so you can finish the section.');
        };
        utterance.onend = function () {
          cursor += 1;
          speakNext();
        };
        window.speechSynthesis.speak(utterance);
      };
      speakNext();
      setTimeout(function () {
        if (started || !state.running || state.running.played[index]) return;
        const synth = window.speechSynthesis;
        if (synth && (synth.speaking || synth.pending)) return;
        stopSpeech();
        showScript(index, 'This Mac did not start the voice. The script is shown once so you can still do the section.');
      }, 2000);
    });
  }

  function bind(root) {
    root.addEventListener('click', function (event) {
      const start = event.target.closest('[data-start]');
      if (start) {
        startTest(start.dataset.start, start.dataset.session || '');
        return;
      }
      if (event.target.closest('[data-submit]')) {
        submitRunning();
        return;
      }
      if (event.target.closest('[data-home]')) {
        render();
        return;
      }
      if (event.target.closest('[data-leave]')) {
        stopClocks();
        state.running = null;
        render();
        return;
      }
      const play = event.target.closest('[data-play]');
      if (play) playSection(Number(play.dataset.play));
      if (event.target.closest('[data-cue]')) startCue();
      if (event.target.closest('[data-record]')) toggleRecord(event.target.closest('[data-record]'));
    });
    root.addEventListener('input', function (event) {
      const essay = event.target.closest('[data-essay]');
      if (essay) {
        const count = root.querySelector('[data-words="' + essay.dataset.essay + '"]');
        if (count) count.textContent = wordCount(essay.value) + ' words';
      }
      updateProgress(root);
    });
    updateProgress(root);
    root.addEventListener('change', function () { updateProgress(root); });
  }

  function updateProgress(root) {
    const progress = root.querySelector('[data-progress]');
    if (!progress || !state.running) return;
    const test = state.running.test;
    if (test.module === 'writing' || test.module === 'speaking') {
      progress.textContent = test.module === 'writing'
        ? 'Task 2 counts twice Task 1. Choose a descriptor only after you have written.'
        : 'Place the whole speaking test on the four descriptors after you finish.';
      return;
    }
    const total = questionsIn(test).length;
    let answered = 0;
    questionsIn(test).forEach(function (question) {
      if (question.type === 'gap') {
        const field = root.querySelector('[data-qid="' + question.id + '"]');
        if (field && field.value.trim()) answered += 1;
      } else if (root.querySelector('input[name="q-' + question.id + '"]:checked')) answered += 1;
    });
    progress.textContent = answered + ' of ' + total + ' answered. Band 9 on the usual table needs 39.';
  }

  function startCue() {
    if (state.cue) clearInterval(state.cue);
    let phase = 'prep';
    let left = 60;
    const label = mount().querySelector('[data-cue-label]');
    const tick = function () {
      if (label) label.textContent = (phase === 'prep' ? 'Prepare ' : 'Speak ') + left + 's';
      left -= 1;
      if (left < 0 && phase === 'prep') {
        phase = 'talk';
        left = 120;
      } else if (left < 0) {
        if (label) label.textContent = 'Part 2 time is up';
        clearInterval(state.cue);
        state.cue = null;
      }
    };
    tick();
    state.cue = setInterval(tick, 1000);
  }

  function toggleRecord(button) {
    const playback = mount().querySelector('[data-playback]');
    if (!navigator.mediaDevices || !window.MediaRecorder) {
      if (playback) playback.textContent = 'This browser cannot record. Speak the answers, then use the checklist.';
      return;
    }
    if (state.recorder && state.recorder.state === 'recording') {
      state.recorder.stop();
      button.textContent = 'Record your answer';
      return;
    }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      const recorder = new MediaRecorder(stream);
      const chunks = [];
      state.recorder = recorder;
      recorder.ondataavailable = function (event) { if (event.data.size) chunks.push(event.data); };
      recorder.onstop = function () {
        stream.getTracks().forEach(function (track) { track.stop(); });
        if (!playback) return;
        const audio = document.createElement('audio');
        audio.controls = true;
        audio.src = URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType || 'audio/webm' }));
        playback.innerHTML = '';
        playback.appendChild(audio);
      };
      recorder.start();
      button.textContent = 'Stop recording';
    }).catch(function () {
      if (playback) playback.textContent = 'The microphone stayed off. You can still mark the speaking checklist.';
    });
  }

  function loadLocalPapers() {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'data/ielts/offline.js';
      script.onload = () => resolve(window.ieltsOffline);
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  async function boot() {
    if (!mount()) return;
    state.attempts = readJSON(ATTEMPTS_KEY);
    if (!Array.isArray(state.attempts)) state.attempts = [];
    state.done = readJSON(DONE_KEY);
    try {
      if (location.protocol === 'file:') {
        const local = await loadLocalPapers();
        state.tests = local.tests;
        state.sessions = local.sessions;
      } else {
        const responses = await Promise.all([fetch('data/ielts/tests.json'), fetch('data/ielts/plan.json')]);
        if (!responses[0].ok || !responses[1].ok) throw new Error('load');
        const tests = await responses[0].json();
        const plan = await responses[1].json();
        state.tests = tests.tests || [];
        state.sessions = plan.sessions || [];
      }
    } catch (error) {
      mount().innerHTML = '<section class="ielts-block"><p class="ielts-note">The practice papers did not load. Open this page from Daily Cockpit or the local server.</p></section>';
      return;
    }
    render();
    if (location.hash === '#ielts-practice' || location.hash === '#ielts-analyser') {
      document.querySelector(location.hash)?.scrollIntoView();
    }
    postAlerts();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

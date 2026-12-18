/**
 * Month calendar. A date opens the work for that day:
 * saved daily plans, tasks written in data/my_tasks.json, and tasks added in this browser.
 */
(function () {
  'use strict';

  const USER_KEY = 'dashboard_user_tasks_v1';
  const DONE_KEY = 'dashboard_task_done_v1';
  const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const STREAMS = ['cat', 'ml', 'dsa', 'job', 'germany', 'health', 'ai-103', 'upsc', 'mba', 'ielts', 'dmat', 'other'];

  const state = {
    today: '',
    year: 2026,
    month: 12,
    selected: '',
    planDates: new Set(),
    alerts: {},
    fileTasks: {},
    userTasks: {},
    done: {},
    plans: {},
    fileOk: false
  };

  function pad(n) {
    return String(n).padStart(2, '0');
  }

  function iso(year, month, day) {
    return year + '-' + pad(month) + '-' + pad(day);
  }

  function todayIST() {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(new Date());
  }

  function parseISO(value) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || '');
    if (!match) return null;
    return { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
  }

  function shiftMonth(year, month, delta) {
    const date = new Date(Date.UTC(year, month - 1 + delta, 1));
    return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1 };
  }

  function daysInMonth(year, month) {
    return new Date(Date.UTC(year, month, 0)).getUTCDate();
  }

  function mondayIndex(year, month, day) {
    const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
    return (weekday + 6) % 7;
  }

  function readStore(key) {
    try {
      const parsed = JSON.parse(localStorage.getItem(key) || '{}');
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (error) {
      return {};
    }
  }

  function writeStore(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (error) { /* this browser is not storing the list */ }
  }

  function esc(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function monthLabel(year, month) {
    return new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' }).format(new Date(Date.UTC(year, month - 1, 1)));
  }

  function dayLabel(value) {
    const parts = parseISO(value);
    if (!parts) return value;
    return new Intl.DateTimeFormat('en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC'
    }).format(new Date(Date.UTC(parts.year, parts.month - 1, parts.day)));
  }

  function deadlineDate(value) {
    const match = /^(\d{4}-\d{2}-\d{2})/.exec(String(value || ''));
    return match ? match[1] : '';
  }

  function taskList(value) {
    return Array.isArray(value) ? value.filter(function (item) { return item && item.title; }) : [];
  }

  function hasOwnWork(date) {
    return taskList(state.fileTasks[date]).length > 0 || taskList(state.userTasks[date]).length > 0;
  }

  function monthBefore(date) {
    const parts = parseISO(date);
    if (!parts) return '';
    let month = parts.month - 1;
    let year = parts.year;
    if (month < 1) {
      month = 12;
      year -= 1;
    }
    const day = Math.min(parts.day, daysInMonth(year, month));
    return iso(year, month, day);
  }

  function deadlineInstant(date) {
    const parts = parseISO(date);
    if (!parts) return 0;
    // The last moment of that calendar day in India (UTC+5:30, no daylight saving).
    return Date.UTC(parts.year, parts.month - 1, parts.day + 1) - (5.5 * 60 * 60 * 1000);
  }

  function isApplyTask(task) {
    const title = String(task.title || '');
    if (/checkpoint|milestone|prelims|mains begins|notification|scores due|recommended file|book the gre/i.test(title)) return false;
    if (task.kind === 'Application') return true;
    return /apply|application|registration closes|last date/i.test(title);
  }

  function shortApplyTitle(title) {
    return String(title)
      .replace(/\s+(summer |winter )?application closes$/i, '')
      .replace(/\s+last date to apply$/i, '')
      .replace(/\s+registration closes$/i, '')
      .replace(/\s+last date$/i, '')
      .replace(/\s+application$/i, '');
  }

  function applyDeadlines() {
    const rows = [];
    function take(date, tasks) {
      if (!parseISO(date)) return;
      taskList(tasks).forEach(function (task) {
        if (!isApplyTask(task)) return;
        rows.push({
          date: date,
          title: task.title,
          id: task.id || task.title,
          stream: task.stream || 'other'
        });
      });
    }
    Object.keys(state.fileTasks).forEach(function (date) { take(date, state.fileTasks[date]); });
    Object.keys(state.userTasks).forEach(function (date) { take(date, state.userTasks[date]); });
    rows.sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? -1 : 1;
      return a.title.localeCompare(b.title);
    });
    return rows;
  }

  function pendingApplies() {
    const today = state.today || todayIST();
    return applyDeadlines().filter(function (row) {
      if (state.done[doneKey(row.date, row.id)]) return false;
      const notice = monthBefore(row.date);
      return notice && notice <= today;
    });
  }

  function postPending() {
    const bridge = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.cockpit;
    if (!bridge) return;
    bridge.postMessage({
      type: 'schedule-pending',
      pending: pendingApplies().map(function (row) {
        return { id: row.id, title: row.title, date: row.date };
      }),
      done: Object.keys(state.done)
    });
  }

  function formatLeft(ms) {
    if (ms <= 0) return 'Closed';
    const total = Math.floor(ms / 1000);
    const days = Math.floor(total / 86400);
    const hours = Math.floor((total % 86400) / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const seconds = total % 60;
    const two = function (n) { return String(n).padStart(2, '0'); };
    if (days > 0) return days + 'd ' + two(hours) + 'h ' + two(minutes) + 'm';
    return two(hours) + 'h ' + two(minutes) + 'm ' + two(seconds) + 's';
  }

  function soonState(ms) {
    if (ms <= 0) return 'closed';
    if (ms < 3 * 86400000) return 'now';
    if (ms < 14 * 86400000) return 'soon';
    return 'later';
  }

  function paintTimers() {
    const list = document.querySelector('#day-calendar .day-cal-timer-list');
    if (!list) return;
    const scroll = list.scrollTop;
    const open = pendingApplies();
    if (!open.length) {
      list.innerHTML = '<p class="day-cal-empty">No application is pending. The calendar shows the next one a month before its deadline.</p>';
      postPending();
      return;
    }
    list.innerHTML = open.map(function (row) {
      const left = deadlineInstant(row.date) - Date.now();
      const when = new Intl.DateTimeFormat('en-GB', {
        day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'
      }).format(new Date(Date.UTC.apply(null, (function () {
        const parts = parseISO(row.date);
        return [parts.year, parts.month - 1, parts.day];
      })())));
      const name = shortApplyTitle(row.title);
      const leftText = left > 0 ? formatLeft(left) : 'Still open';
      const soon = left > 0 ? soonState(left) : 'open';
      return '<div class="day-cal-timer" data-soon="' + soon + '" title="' + esc(row.title) + '">' +
        '<input type="checkbox" data-pending-date="' + esc(row.date) + '" data-pending-id="' + esc(row.id) + '" aria-label="Mark ' + esc(name) + ' done">' +
        '<button type="button" data-date="' + esc(row.date) + '">' +
        '<span class="day-cal-timer-left" data-deadline="' + esc(row.date) + '">' + esc(leftText) + '</span>' +
        '<span class="day-cal-timer-name">' + esc(name) + '</span>' +
        '<span class="day-cal-timer-when">' + esc(when) + '</span></button></div>';
    }).join('');
    list.scrollTop = scroll;
    postPending();
  }

  function tickTimers() {
    const nodes = document.querySelectorAll('#day-calendar [data-deadline]');
    nodes.forEach(function (node) {
      const left = deadlineInstant(node.getAttribute('data-deadline')) - Date.now();
      const card = node.closest('.day-cal-timer');
      const stays = card && card.querySelector('[data-pending-id]');
      if (stays && left <= 0) {
        node.textContent = 'Still open';
        card.setAttribute('data-soon', 'open');
        return;
      }
      node.textContent = formatLeft(left);
      if (card) card.setAttribute('data-soon', soonState(left));
    });
  }

  async function fetchJSON(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(String(response.status));
    return response.json();
  }

  async function loadSources() {
    try {
      const index = await fetchJSON('data/plan_index.json');
      state.planDates = new Set(Array.isArray(index.dates) ? index.dates : []);
      state.alerts = index.alerts && typeof index.alerts === 'object' ? index.alerts : {};
      state.fileOk = true;
    } catch (error) {
      state.fileOk = false;
    }
    try {
      const mine = await fetchJSON('data/my_tasks.json');
      Object.keys(mine).forEach(function (key) {
        if (key.charAt(0) === '_') delete mine[key];
      });
      state.fileTasks = mine;
    } catch (error) {
      state.fileTasks = {};
    }
    state.userTasks = readStore(USER_KEY);
    state.done = readStore(DONE_KEY);
  }

  async function planFor(date) {
    if (Object.prototype.hasOwnProperty.call(state.plans, date)) return state.plans[date];
    if (!state.planDates.has(date)) {
      state.plans[date] = null;
      return null;
    }
    try {
      state.plans[date] = await fetchJSON('data/history/' + date + '.json');
    } catch (error) {
      state.plans[date] = null;
    }
    return state.plans[date];
  }

  function itemsFor(date, plan) {
    const items = [];
    taskList(state.alerts[date]).forEach(function (alert, index) {
      items.push({
        id: 'due-' + index,
        source: 'plan',
        kind: 'Deadline',
        title: alert.title,
        details: alert.action,
        start: '',
        end: '',
        stream: 'deadline'
      });
    });
    if (plan && Array.isArray(plan.urgent_alerts)) {
      plan.urgent_alerts.forEach(function (alert, index) {
        if (deadlineDate(alert.deadline) !== date) return;
        if (taskList(state.alerts[date]).some(function (item) { return item.title === alert.title; })) return;
        items.push({
          id: 'alert-' + index,
          source: 'plan',
          kind: 'Deadline',
          title: alert.title,
          details: alert.action,
          start: '',
          end: '',
          stream: 'deadline'
        });
      });
    }
    if (plan && Array.isArray(plan.blocks)) {
      plan.blocks.forEach(function (block) {
        items.push({
          id: block.id,
          source: 'plan',
          kind: 'Scheduled',
          title: block.title,
          details: block.details,
          start: block.start || '',
          end: block.end || '',
          stream: block.stream || '',
          links: block.links || []
        });
      });
    }
    applyDeadlines().forEach(function (row) {
      if (monthBefore(row.date) !== date) return;
      if (state.done[doneKey(row.date, row.id)]) return;
      items.push({
        id: row.id,
        doneDate: row.date,
        source: 'notice',
        kind: 'One month before',
        title: 'One month left: ' + row.title,
        details: 'The deadline is ' + row.date + '. This day is one month before that, so it shows here instead of waiting for the last day.',
        start: '',
        end: '',
        stream: row.stream || 'other',
        links: [{ href: 'deadlines_calendar.html?date=' + row.date, label: 'Open the deadline' }]
      });
    });
    taskList(state.fileTasks[date]).forEach(function (task, index) {
      items.push({
        id: task.id || ('file-' + index),
        source: 'file',
        title: task.title,
        details: task.details || '',
        start: task.start || '',
        end: task.end || '',
        stream: task.stream || 'other',
        kind: task.kind || 'Your list',
        cost: task.cost || '',
        links: task.links || []
      });
    });
    taskList(state.userTasks[date]).forEach(function (task) {
      items.push({
        id: task.id,
        source: 'mine',
        kind: task.kind || 'Added here',
        title: task.title,
        details: task.details || '',
        start: task.start || '',
        end: task.end || '',
        stream: task.stream || 'other',
        cost: task.cost || '',
        links: task.links || []
      });
    });
    items.sort(function (a, b) {
      if (!a.start && b.start) return 1;
      if (a.start && !b.start) return -1;
      if (a.start !== b.start) return a.start < b.start ? -1 : 1;
      return a.title.localeCompare(b.title);
    });
    return items;
  }

  function doneKey(date, id) {
    return date + '|' + id;
  }

  function rootEl() {
    return document.getElementById('day-calendar');
  }

  function paintGrid() {
    const grid = document.querySelector('#day-calendar .day-cal-grid');
    const label = document.querySelector('#day-calendar .day-cal-month');
    if (!grid || !label) return;
    label.textContent = monthLabel(state.year, state.month);
    const lead = mondayIndex(state.year, state.month, 1);
    const count = daysInMonth(state.year, state.month);
    const cells = [];
    for (let i = 0; i < lead; i += 1) cells.push('<button type="button" class="day-cal-cell" data-outside="true" tabindex="-1" aria-hidden="true"></button>');
    for (let day = 1; day <= count; day += 1) {
      const date = iso(state.year, state.month, day);
      const dots = [];
      if (state.planDates.has(date)) dots.push('<i data-kind="plan" title="Saved plan"></i>');
      if (taskList(state.alerts[date]).length) dots.push('<i data-kind="due" title="Deadline"></i>');
      if (hasOwnWork(date)) dots.push('<i data-kind="mine" title="Your task"></i>');
      if (applyDeadlines().some(function (row) {
        return monthBefore(row.date) === date && !state.done[doneKey(row.date, row.id)];
      })) dots.push('<i data-kind="notice" title="One month before a deadline"></i>');
      cells.push(
        '<button type="button" class="day-cal-cell" data-date="' + date + '" data-today="' + (date === state.today) + '" aria-pressed="' + (date === state.selected) + '">' +
          '<span class="day-cal-num">' + day + '</span>' +
          (dots.length ? '<span class="day-cal-dots">' + dots.join('') + '</span>' : '') +
        '</button>'
      );
    }
    grid.innerHTML = cells.join('');
  }

  function paintPanel(plan, items) {
    const panel = document.querySelector('#day-calendar .day-cal-panel-body');
    if (!panel) return;
    const summary = plan && plan.summary ? '<p class="day-cal-summary">' + esc(plan.summary) + '</p>' : '';
    const status = state.fileOk
      ? ''
      : '<p class="day-cal-status">Saved plans did not load. Open this site from the local server or GitHub Pages. Tasks you add here still stay in this browser.</p>';
    const list = items.length
      ? '<ul class="day-cal-list">' + items.map(function (item) {
        const doneOn = item.doneDate || state.selected;
        const done = !!state.done[doneKey(doneOn, item.id)];
        const time = item.start ? esc(item.start + (item.end ? '–' + item.end : '')) : 'Any time';
        const links = (item.links || []).map(function (link) {
          const href = typeof link === 'string' ? link : link.href;
          if (!href) return '';
          const external = /^https?:/.test(href);
          const fallback = (href.split('/').pop() || 'Open').replace(/\.html.*$/, '').replace(/[_-]+/g, ' ');
          const label = typeof link === 'string' ? fallback : (link.label || fallback);
          return '<a href="' + esc(href) + '"' + (external ? ' target="_blank" rel="noopener noreferrer"' : '') + '>' + esc(label) + '</a>';
        }).join(' ');
        return '<li class="day-cal-task" data-done="' + done + '">' +
          '<input type="checkbox" data-done-id="' + esc(item.id) + '"' + (item.doneDate ? ' data-done-date="' + esc(item.doneDate) + '"' : '') + (done ? ' checked' : '') + ' aria-label="Mark ' + esc(item.title) + ' done">' +
          '<div><p class="day-cal-task-title">' + esc(item.title) + '</p>' +
          '<div class="day-cal-meta"><span>' + time + '</span><span>' + esc(item.stream || item.kind) + '</span>' +
          (item.cost ? '<span>' + esc(item.cost) + '</span>' : '') +
          '<span class="day-cal-source">' + esc(item.kind) + '</span></div>' +
          (item.details ? '<p>' + esc(item.details) + '</p>' : '') +
          (links ? '<p>' + links + '</p>' : '') +
          (item.source === 'mine' ? '<button type="button" class="day-cal-remove" data-remove-id="' + esc(item.id) + '">Remove</button>' : '') +
          '</div></li>';
      }).join('') + '</ul>'
      : '<p class="day-cal-empty">Nothing is scheduled for this date. Add the work below, or write it in data/my_tasks.json under "' + esc(state.selected) + '".</p>';
    panel.innerHTML = '<h3>' + esc(dayLabel(state.selected)) + '</h3>' + status + summary + list;
  }

  async function showSelected() {
    const plan = await planFor(state.selected);
    paintGrid();
    paintPanel(plan, itemsFor(state.selected, plan));
    paintTimers();
  }

  function select(date) {
    const parts = parseISO(date);
    if (!parts) return;
    state.selected = date;
    state.year = parts.year;
    state.month = parts.month;
    showSelected();
  }

  function viewMode() {
    const root = rootEl();
    return (root && root.dataset.mode) || 'full';
  }

  function shell() {
    const streamOptions = STREAMS.map(function (stream) {
      return '<option value="' + stream + '">' + stream + '</option>';
    }).join('');
    const kind = viewMode();
    const head = kind === 'timing' ? '' :
      '<div class="day-cal-head"><div><p class="day-cal-kicker">Calendar</p><h2>What to do on this date</h2>' +
      '<p class="day-cal-note">Green is a saved plan. Red is a deadline. Amber is a task you added. Blue is one month before an application deadline.</p></div>' +
      '<div class="day-cal-nav"><button type="button" data-month="-1" aria-label="Previous month">←</button>' +
      '<strong class="day-cal-month"></strong>' +
      '<button type="button" data-month="1" aria-label="Next month">→</button>' +
      '<button type="button" class="day-cal-today" data-today-jump>Today</button></div></div>';
    const timers = kind === 'calendar' ? '' :
      '<div class="day-cal-timers"><p class="day-cal-kicker">Time left to apply</p>' +
      '<p class="day-cal-note">These stay here until you mark them done. The calendar shows each one a month before the deadline.</p>' +
      '<div class="day-cal-timer-list" aria-live="polite"><p class="day-cal-empty">Loading application dates.</p></div></div>';
    const board = kind === 'timing' ? '' :
      '<div class="day-cal-layout"><div><div class="day-cal-weekdays">' + WEEKDAYS.map(function (day) { return '<span>' + day + '</span>'; }).join('') + '</div>' +
      '<div class="day-cal-grid"></div></div>' +
      '<div class="day-cal-panel"><div class="day-cal-panel-body"></div>' +
      '<form class="day-cal-form"><h4>Add a task for the selected date</h4>' +
      '<label>Task<input name="task" required maxlength="160" placeholder="What has to be done"></label>' +
      '<div class="day-cal-times"><label>Start<input name="start" type="time"></label><label>End<input name="end" type="time"></label></div>' +
      '<label>What to do<textarea name="details" rows="3" maxlength="600" placeholder="The actual work, not only the title"></textarea></label>' +
      '<label>Track<select name="stream">' + streamOptions + '</select></label>' +
      '<button class="day-cal-save" type="submit">Save on this date</button>' +
      '<p class="day-cal-status">Saved in this browser. To keep it with the project, copy the same date into data/my_tasks.json.</p></form></div></div>';
    return '<div class="day-cal' + (kind === 'timing' ? ' is-timing' : '') + '">' + head + timers + board + '</div>';
  }

  function bind(root) {
    root.addEventListener('click', function (event) {
      const month = event.target.closest('[data-month]');
      if (month) {
        const next = shiftMonth(state.year, state.month, Number(month.dataset.month));
        state.year = next.year;
        state.month = next.month;
        paintGrid();
        return;
      }
      if (event.target.closest('[data-today-jump]')) {
        select(state.today);
        return;
      }
      const cell = event.target.closest('[data-date]');
      if (cell) {
        if (viewMode() === 'timing') {
          window.location.href = 'deadlines_calendar.html?date=' + cell.dataset.date;
          return;
        }
        select(cell.dataset.date);
        return;
      }
      const remove = event.target.closest('[data-remove-id]');
      if (remove) {
        const list = taskList(state.userTasks[state.selected]).filter(function (task) { return task.id !== remove.dataset.removeId; });
        if (list.length) state.userTasks[state.selected] = list;
        else delete state.userTasks[state.selected];
        writeStore(USER_KEY, state.userTasks);
        delete state.done[doneKey(state.selected, remove.dataset.removeId)];
        writeStore(DONE_KEY, state.done);
        showSelected();
      }
    });
    root.addEventListener('change', function (event) {
      const box = event.target.closest('[data-done-id]');
      if (!box) return;
      const key = doneKey(box.dataset.doneDate || state.selected, box.dataset.doneId);
      if (box.checked) state.done[key] = true;
      else delete state.done[key];
      writeStore(DONE_KEY, state.done);
      const card = box.closest('.day-cal-task');
      if (card) card.dataset.done = String(box.checked);
      paintTimers();
      paintGrid();
    });
    root.addEventListener('change', function (event) {
      const box = event.target.closest('[data-pending-id]');
      if (!box) return;
      const key = doneKey(box.dataset.pendingDate, box.dataset.pendingId);
      if (box.checked) state.done[key] = true;
      else delete state.done[key];
      writeStore(DONE_KEY, state.done);
      paintTimers();
      paintGrid();
    });
    const formEl = root.querySelector('.day-cal-form');
    if (formEl) formEl.addEventListener('submit', function (event) {
      event.preventDefault();
      const form = event.currentTarget;
      const field = function (name) { return (form.querySelector('[name="' + name + '"]') || {}).value || ''; };
      const title = field('task').trim();
      if (!title) return;
      const task = {
        id: 'mine-' + Date.now().toString(36),
        title: title,
        details: field('details').trim(),
        start: field('start'),
        end: field('end'),
        stream: field('stream') || 'other'
      };
      const list = taskList(state.userTasks[state.selected]);
      list.push(task);
      state.userTasks[state.selected] = list;
      writeStore(USER_KEY, state.userTasks);
      form.reset();
      showSelected();
    });
  }

  async function boot() {
    const root = rootEl();
    if (!root) return;
    state.today = todayIST();
    const start = parseISO(state.today) || { year: 2026, month: 12, day: 17 };
    state.year = start.year;
    state.month = start.month;
    state.selected = state.today;
    const asked = parseISO(new URLSearchParams(window.location.search).get('date'));
    if (asked && viewMode() !== 'timing') {
      state.selected = new URLSearchParams(window.location.search).get('date');
      state.year = asked.year;
      state.month = asked.month;
    }
    state.userTasks = readStore(USER_KEY);
    state.done = readStore(DONE_KEY);
    root.innerHTML = shell();
    bind(root);
    paintGrid();
    setInterval(tickTimers, 1000);
    await loadSources();
    await showSelected();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/**
 * assets/js/shell.js
 * Universal Application Shell for Lakshay Nagpal's Cockpit Dashboard.
 * 
 * Renders into <div id="app-shell">:
 * - 1 Unified Responsive Sidebar (Desktop fixed + Mobile slide-over drawer)
 * - 1 Unified Top Navigation Bar
 * - Canonical navigation: Today, Calendar, CAT, Germany, Career, Learn, ML Roadmap, AI-103
 * - Active-page dynamic sub-navigation ("On this page")
 * - Dynamic profile badges (loaded from data/profile.json if present; hidden otherwise)
 * - Footer with LinkedIn, GitHub, Portfolio
 */

(function () {
  'use strict';

  // Canonical Navigation Structure
  const NAV_ITEMS = [
    { label: 'Today', href: 'index.html', key: 'today', icon: '⚡' },
    { label: 'Calendar', href: 'deadlines_calendar.html', key: 'calendar', icon: '🗓️' },
    { label: 'IELTS', href: 'ielts.html', key: 'ielts', icon: '📝' },
    {
      label: 'dMAT',
      href: 'dmat.html',
      key: 'dmat',
      icon: '🧩',
      matchPaths: [
        'dmat.html',
        'dmat-exams.html',
        'dmat-figures.html',
        'dmat-equations.html',
        'dmat-latin.html',
        'dmat-gam-maths.html',
        'dmat-gam-science.html',
        'dmat-gam-business.html',
        'dmat-gam-research.html',
        'dmat-cs.html',
        'dmat-sit.html'
      ]
    },
    { label: 'CAT', href: 'cat_2026_syllabus_roadmap.html', key: 'cat', icon: '🐯' },
    { label: 'Germany', href: 'german_universities_evaluation.html', key: 'germany', icon: '🇩🇪' },
    { label: 'German Learner', href: 'german_learner.html', key: 'german_learner', icon: '🗣️' },
    { label: 'Career', href: 'profile.html', key: 'career', icon: '👤' },
    {
      label: 'Learn',
      href: 'learning_hub.html',
      key: 'learn',
      icon: '🧠',
      matchPaths: ['learning_hub.html', 'typescript_curriculum.html', 'dsa_master_tracker.html']
    },
    { label: 'ML Roadmap', href: 'machine_learning_roadmap.html', key: 'ml', icon: '📈' },
    { label: 'AI-103', href: 'ai-103/index.html', key: 'ai103', icon: '🤖' }
  ];

  // Per-Page "On this page" Anchor Definitions
  const SUB_NAV_CONFIG = {
    'index.html': [
      { label: 'Calendar', href: '#section-calendar', icon: '🗓️' },
      { label: 'The Goal', href: '#section-goal-map', icon: '🎯' },
      { label: "Today's Agenda", href: '#section-daily-plan', icon: '📅' },
      { label: 'All Things To Do', href: '#section-master-todos', icon: '✅' },
      { label: 'Strategic Portals', href: '#section-portals', icon: '🚀' }
    ],
    'ielts.html': [
      { label: 'Study material', href: '#ielts-study', icon: '📚' },
      { label: 'Your window', href: '#ielts-window', icon: '📅' },
      { label: 'Book', href: '#ielts-book', icon: '📝' },
      { label: 'Fee', href: '#ielts-fee', icon: '₹' },
      { label: 'Practice', href: '#ielts-practice', icon: '✍️' },
      { label: 'Analyser', href: '#ielts-analyser', icon: '📊' }
    ],
    'dmat.html': [
      { label: 'Practice exams', href: 'dmat-exams.html', icon: '⏱' },
      { label: 'Lessons', href: '#dmat-lessons', icon: '📚' },
      { label: 'The test', href: '#dmat-architecture', icon: '🏗️' },
      { label: 'Scores', href: '#dmat-score', icon: '📊' },
      { label: 'Before you book', href: '#dmat-admissions', icon: '🎓' }
    ],
    'dmat-figures.html': [
      { label: 'The task', href: '#task', icon: '1' },
      { label: 'Movement', href: '#move', icon: '2' },
      { label: 'Turn and colour', href: '#turn', icon: '3' },
      { label: 'Edges', href: '#edge', icon: '4' },
      { label: 'Two objects', href: '#two', icon: '5' }
    ],
    'dmat-equations.html': [
      { label: 'The rules', href: '#rules', icon: '1' },
      { label: 'Undo and swap', href: '#undo', icon: '2' },
      { label: 'Two lines', href: '#two', icon: '3' },
      { label: 'Brackets', href: '#signs', icon: '4' },
      { label: 'Bounds', href: '#bounds', icon: '5' }
    ],
    'dmat-latin.html': [
      { label: 'The grid', href: '#grid', icon: '1' },
      { label: 'One letter left', href: '#single', icon: '2' },
      { label: 'Hidden letter', href: '#hidden', icon: '3' },
      { label: 'A pair', href: '#pair', icon: '4' },
      { label: 'Full grid', href: '#full', icon: '5' }
    ],
    'dmat-gam-maths.html': [
      { label: 'Vectors', href: '#vectors', icon: '1' },
      { label: 'Functions', href: '#functions', icon: '2' },
      { label: 'Logic', href: '#logic', icon: '3' },
      { label: 'Steps of a program', href: '#trace', icon: '4' },
      { label: 'Chance', href: '#chance', icon: '5' }
    ],
    'dmat-gam-science.html': [
      { label: 'Pressure', href: '#pressure', icon: '1' },
      { label: 'Floating', href: '#float', icon: '2' },
      { label: 'Motion', href: '#motion', icon: '3' },
      { label: 'Units', href: '#units', icon: '4' },
      { label: 'Experiments', href: '#lab', icon: '5' }
    ],
    'dmat-gam-business.html': [
      { label: 'The goal', href: '#goal', icon: '1' },
      { label: 'Order size', href: '#order', icon: '2' },
      { label: 'Costs', href: '#costs', icon: '3' },
      { label: 'Break-even', href: '#even', icon: '4' },
      { label: 'Tables', href: '#tables', icon: '5' }
    ],
    'dmat-gam-research.html': [
      { label: 'The question', href: '#question', icon: '1' },
      { label: 'Methods', href: '#methods', icon: '2' },
      { label: 'Cause', href: '#cause', icon: '3' },
      { label: 'A test result', href: '#test', icon: '4' },
      { label: 'An argument', href: '#argument', icon: '5' }
    ],
    'dmat-cs.html': [
      { label: 'Only if asked', href: '#only', icon: '1' },
      { label: 'Memory', href: '#memory', icon: '2' },
      { label: 'Logic circuits', href: '#logic', icon: '3' },
      { label: 'Matrices', href: '#matrices', icon: '4' },
      { label: 'Security', href: '#security', icon: '5' }
    ],
    'dmat-sit.html': [
      { label: 'Pace', href: '#pace', icon: '1' },
      { label: 'Guessing', href: '#guess', icon: '2' },
      { label: 'Six weeks', href: '#weeks', icon: '3' },
      { label: 'Booklets', href: '#books', icon: '4' }
    ],
    'deadlines_calendar.html': [
      { label: 'Date tasks', href: '#section-day-calendar', icon: '🗓️' },
      { label: 'Countdown & Status', href: '#quick-stats', icon: '⚡' },
      { label: 'Official Deadlines', href: '#official-deadlines', icon: '🏛️' },
      { label: 'Prerequisite Tasks', href: '#prerequisite-tasks', icon: '📋' },
      { label: 'Clash & Decision Branch', href: '#clash-analysis', icon: '⚔️' },
      { label: '14-Week Action Blueprint', href: '#week-by-week', icon: '🗓️' },
      { label: 'Daily Allocation Matrix', href: '#daily-allocation', icon: '⏰' }
    ],
    'cat_2026_syllabus_roadmap.html': [
      { label: 'Official Syllabus Truth', href: '#official', icon: '📜' },
      { label: 'Target Institutes Audit', href: '#shortlisting', icon: '🎯' },
      { label: 'CAT Test Architecture', href: '#structure', icon: '🏗️' },
      { label: 'Daily Workload Loop', href: '#loop', icon: '🔄' },
      { label: 'What to Actively Ignore', href: '#ignore', icon: '🚫' },
      { label: 'Sectional Checklists', href: '#checklists', icon: '📝' },
      { label: 'Practice Portals', href: '#links', icon: '🔗' },
      { label: '72-Day Master Timetable', href: '#timetable', icon: '📅' }
    ],
    'german_universities_evaluation.html': [
      { label: 'Executive Summary Verdict', href: '#executive-summary', icon: '⚖️' },
      { label: 'Profile & Bavarian Grade Audit', href: '#profile', icon: '🎓' },
      { label: 'MSc vs MBA Comparison', href: '#degrees', icon: '📊' },
      { label: 'Target University Shortlist', href: '#universities', icon: '🏛️' },
      { label: 'Tuition & Living Costs', href: '#costs', icon: '💶' },
      { label: 'Career Transition & Salaries', href: '#transition', icon: '💼' },
      { label: 'Strategic Q&A Overview', href: '#qa', icon: '❓' }
    ],
    'german_learner.html': [
      { label: 'Alphabet & Sounds', href: '#alphabet', icon: '🔤' },
      { label: 'Greetings & Basics', href: '#basics', icon: '👋' },
      { label: 'Pronouns & Questions', href: '#pronouns', icon: '❓' },
      { label: 'Calendar & Time', href: '#calendar-time', icon: '📅' },
      { label: 'Noun Gender Gym', href: '#nouns', icon: '🏷️' },
      { label: 'Verbs & Conjugation', href: '#verbs', icon: '⚡' },
      { label: 'Adjectives & Opposites', href: '#adjectives', icon: '🎨' },
      { label: 'Conjunctions & Syntax', href: '#conjunctions', icon: '🧩' },
      { label: 'Dialogue Bank (49)', href: '#dialogues', icon: '💬' },
      { label: '8-Week Roadmap', href: '#roadmap', icon: '🗓️' }
    ],
    'profile.html': [
      { label: 'Candidate Identity & Bio', href: '#profile-header', icon: '👤' },
      { label: 'Technical Stack & Internals', href: '#tech-stack', icon: '💻' },
      { label: 'Professional Work Experience', href: '#experience', icon: '💼' },
      { label: 'Verified Qualifications', href: '#qualifications', icon: '📜' },
      { label: 'Application Field Shortcuts', href: '#quick-copy', icon: '⚡' },
      { label: 'Cold Email Generator', href: '#cold-email', icon: '✉️' },
      { label: 'Global Job Portals (99 Sites)', href: '#job-portals', icon: '🌐' },
      { label: 'Original Resume', href: 'resume.html', icon: '📄' },
      { label: 'German CV', href: 'Lakshay_Nagpal_CV.html', icon: '🇩🇪' },
      { label: 'Lebenslauf', href: 'lebenslauf_de.html', icon: '📋' }
    ],
    'learning_hub.html': [
      { label: 'Track 0: DSA Problem Bank (247 Qs)', href: '#dsa-track', icon: '⚡' },
      { label: 'Track 1: Production TypeScript', href: '#typescript-track', icon: '📘' },
      { label: 'Track 2: System Design', href: '#system-design-track', icon: '🏗️' },
      { label: 'Track 3: Cloud & DevOps', href: '#cloud-devops-track', icon: '☁️' },
      { label: 'Track 4: Applied AI Systems', href: '#applied-ai-track', icon: '🤖' },
      { label: 'Track 5: Database Engineering', href: '#databases-track', icon: '🗄️' }
    ],
    'typescript_curriculum.html': [
      { label: 'Curriculum Hero & Studio', href: '#scratchpad', icon: '⚡' },
      { label: 'Levels 1–4: Core to Internals', href: '#section-0', icon: '📘' },
      { label: 'Levels 5–7: React, Node & API', href: '#section-4', icon: '⚛️' },
      { label: 'Levels 8–10: Production & Interview', href: '#section-7', icon: '🎯' },
      { label: 'Appendices A–G: Practice & Katas', href: '#section-10', icon: '📋' }
    ],
    'dsa_master_tracker.html': [
      { label: 'Master Stats & Coverage', href: '#stats', icon: '📊' },
      { label: '6-Phase Order Roadmap', href: '#roadmap', icon: '🗺️' },
      { label: 'Company Weight Matrix', href: '#company-matrix', icon: '🏢' },
      { label: 'Pattern Cheat Sheet', href: '#cheat-sheet', icon: '⚡' },
      { label: 'Curated Problem Library', href: '#problems', icon: '📚' }
    ],
    'machine_learning_roadmap.html': [
      { label: 'Overview & Daily Loop', href: '#ml-overview', icon: '🎯' },
      { label: '6-Phase Roadmap', href: '#phases', icon: '🗺️' },
      { label: 'YouTube Video Library', href: '#videos', icon: '📺' },
      { label: 'GitHub Repositories', href: '#github', icon: '💻' },
      { label: 'Free Books & Courses', href: '#materials', icon: '📚' },
      { label: 'Portfolio Projects', href: '#projects', icon: '🚀' }
    ]
  };

  function getCurrentPageName() {
    let path = window.location.pathname || '';
    if (!path || path.endsWith('/')) return 'index.html';
    const segs = path.split('/');
    const last = segs[segs.length - 1];
    return last || 'index.html';
  }

  function isItemActive(item, currentPage) {
    if (item.href === currentPage) return true;
    if (item.matchPaths && item.matchPaths.includes(currentPage)) return true;
    return false;
  }

  function renderShell() {
    const mountEl = document.getElementById('app-shell');
    if (!mountEl) return;

    const currentPage = getCurrentPageName();
    let currentNavLabel = 'Cockpit';
    for (const item of NAV_ITEMS) {
      if (isItemActive(item, currentPage)) {
        currentNavLabel = item.label;
        break;
      }
    }

    // Older WKWebView entries can have a fresh script but stale HTML or CSS.
    // Refresh only those resources, keeping the port and local progress intact.
    const desktop = !!nativeAlerts();
    const version = '20261217-study';
    if (desktop) {
      if (currentPage === 'ielts.html' && !document.getElementById('ielts-study') &&
          !new URLSearchParams(location.search).has('v')) {
        const url = new URL(location.href);
        url.searchParams.set('v', version);
        location.replace(url.href);
        return;
      }
      const stylesheet = document.querySelector('link[href="assets/css/shell.css"]');
      if (stylesheet) stylesheet.href += '?v=' + version;
    }
    const ieltsPage = currentPage === 'ielts.html' ? '' : 'ielts.html?v=' + version;

    // Build Navigation HTML
    let navHtml = '';
    NAV_ITEMS.forEach(item => {
      const active = isItemActive(item, currentPage);
      const href = desktop && item.key === 'ielts'
        ? (ieltsPage || '#ielts-study') : item.href;
      navHtml += `
        <a href="${href}" class="shell-nav-item ${active ? 'active is-active' : ''}" data-nav-key="${item.key}">
          <span class="shell-nav-icon">${item.icon}</span>
          <span class="shell-nav-text">${item.label}</span>
        </a>
      `;

      // Sub-items appear ONLY under the active page
      if (active) {
        const subItems = SUB_NAV_CONFIG[currentPage] || [];
        if (subItems.length > 0) {
          navHtml += `<div class="shell-subnav shell-sub-nav">`;
          subItems.forEach(sub => {
            navHtml += `
              <a href="${sub.href}" class="shell-subnav-item" onclick="handleSubNavClick(event, '${sub.href}')">
                <span>${sub.icon}</span>
                <span>${sub.label}</span>
              </a>
            `;
          });
          navHtml += `</div>`;
        }
      }
    });

    // Shell Markup
    mountEl.innerHTML = `
      <!-- Backdrop for mobile drawer -->
      <div id="shell-backdrop" class="hidden" onclick="toggleShellDrawer(false)"></div>

      <!-- Desktop & Mobile Sidebar Drawer -->
      <aside id="shell-sidebar">
        <div>
          <!-- Brand Header: No hardcoded VERIFIED chip or stat badges -->
          <div class="shell-brand">
            <a href="profile.html" class="shell-profile-row" title="View Full Candidate Profile & Bio">
              <img src="assets/lakshay_photo.jpg" alt="Lakshay Nagpal" class="shell-avatar" onerror="this.style.display='none'; document.getElementById('shell-avatar-fallback').style.display='flex';" />
              <div id="shell-avatar-fallback" class="shell-avatar-fallback" style="display:none;">LN</div>
              <div class="shell-brand-info">
                <div class="shell-candidate-name">Lakshay Nagpal</div>
                <div class="shell-candidate-role">Full-Stack Engineer</div>
              </div>
            </a>
            <!-- Dynamic Badges: populated ONLY if data/profile.json is present -->
            <div id="shell-badges"></div>
          </div>

          <!-- Navigation Scroll Container -->
          <div class="shell-nav-scroll">
            <div class="shell-section-label">Navigation</div>
            ${navHtml}
          </div>
        </div>

        <!-- Sidebar Footer: LinkedIn, GitHub, Portfolio -->
        <div class="shell-footer">
          <a href="https://www.linkedin.com/in/lakshay-nagpal/" target="_blank" rel="noreferrer" class="shell-footer-link" title="LinkedIn Profile">
            LinkedIn
          </a>
          <a href="https://github.com/lakshayn0001" target="_blank" rel="noreferrer" class="shell-footer-link" title="GitHub Profile">
            GitHub
          </a>
          <a href="https://lakshayn0001.github.io/Portfolio/" target="_blank" rel="noreferrer" class="shell-footer-link" title="Developer Portfolio">
            Portfolio
          </a>
        </div>
      </aside>

      <!-- Sticky Top Navigation Bar -->
      <header id="shell-topbar">
        <div class="shell-topbar-left">
          <button id="shell-menu-btn" class="shell-menu-toggle" onclick="toggleShellDrawer(true)" aria-label="Open Navigation Menu">
            <svg style="width: 18px; height: 18px;" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>
            </svg>
          </button>
          <div class="shell-page-crumb">
            <a href="index.html" class="text-stone-700 hover:text-stone-950 font-bold transition-colors">Cockpit</a>
            <span class="shell-page-crumb-sep">/</span>
            <span class="shell-page-crumb-name">${currentNavLabel}</span>
          </div>
        </div>

        ${desktop ? `
          <nav aria-label="Study shortcuts" class="shell-study-links">
            <a class="shell-topbar-btn" href="${currentPage === 'dmat-exams.html' ? '#exam' : 'dmat-exams.html'}">dMAT exams</a>
            <a class="shell-topbar-btn" href="${ieltsPage}#ielts-study">IELTS study</a>
            <a class="shell-topbar-btn" href="${ieltsPage}#ielts-app">IELTS papers</a>
          </nav>
        ` : ''}

        <div class="shell-topbar-right">
          <button type="button" id="btnToggleNotifications" class="shell-alert">Turn on alerts</button>
          <a href="assets/Lakshay_Nagpal_Resume_Original.pdf" download="Lakshay_Nagpal_Resume_Original.pdf" class="shell-topbar-btn" title="Download resume">Resume</a>
        </div>
      </header>
    `;

    // Attempt to load profile badges dynamically from data/profile.json
    loadProfileBadges();
    setupDrawerListeners();
    tidyPages();
    bindAlerts();
    postIeltsPracticeAlerts();
  }

  function postIeltsPracticeAlerts() {
    const bridge = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.cockpit;
    if (!bridge) return;
    let done = {};
    try {
      done = JSON.parse(localStorage.getItem('dashboard_ielts_done_v1') || '{}') || {};
    } catch (error) {
      done = {};
    }
    fetch('data/ielts/plan.json').then(function (response) {
      if (!response.ok) throw new Error(String(response.status));
      return response.json();
    }).then(function (plan) {
      const sessions = Array.isArray(plan.sessions) ? plan.sessions : [];
      bridge.postMessage({
        type: 'schedule-ielts',
        sessions: sessions.map(function (session) {
          return { id: session.id, title: session.title, date: session.date };
        }),
        done: Object.keys(done).filter(function (key) { return done[key]; })
      });
    }).catch(function () {});
  }

  function tidyPages() {
    document.body.classList.add('cockpit-calm');
    const page = getCurrentPageName();
    if (page === 'index.html') layoutToday();
    if (page === 'deadlines_calendar.html') layoutCalendar();
  }

  function layoutToday() {
    const plan = document.getElementById('section-daily-plan');
    const cal = document.getElementById('section-calendar');
    const strip = document.getElementById('today-strip');
    if (!plan || !cal || document.querySelector('.today-board')) return;
    const board = document.createElement('div');
    board.className = 'today-board';
    const side = document.createElement('aside');
    side.className = 'today-side';
    const alerts = document.createElement('div');
    alerts.id = 'today-alerts';
    alerts.className = 'today-alerts';
    const clock = document.getElementById('liveClockIST');
    if (clock && clock.parentElement) alerts.appendChild(clock.parentElement);
    const button = document.getElementById('btnToggleNotifications');
    if (button) alerts.appendChild(button);
    plan.parentNode.insertBefore(board, plan);
    const stale = document.getElementById('stalePlanWarning');
    if (stale) board.appendChild(stale);
    board.appendChild(plan);
    side.appendChild(alerts);
    side.appendChild(cal);
    board.appendChild(side);
    ['section-goal-map', 'section-master-todos', 'section-portals', 'urgentAlertsBanner'].forEach(function (id) {
      const el = document.getElementById(id);
      if (el) el.classList.add('today-hide');
    });
    if (strip) strip.classList.add('today-hide');
    const footer = document.querySelector('footer');
    if (footer) footer.classList.add('today-hide');
  }

  function layoutCalendar() {
    const tools = document.getElementById('calendar-tools');
    if (tools) tools.classList.add('today-hide');
    const button = document.getElementById('btnToggleNotifications');
    if (button) button.classList.add('today-hide');
    const anchor = document.getElementById('section-day-calendar');
    let node = anchor && anchor.nextElementSibling;
    while (node) {
      node.classList.add('today-hide');
      node = node.nextElementSibling;
    }
    const footer = document.querySelector('footer');
    if (footer) footer.classList.add('today-hide');
  }

  function foldSection(id, title) {
    const el = document.getElementById(id);
    if (!el || el.closest('.cockpit-fold')) return;
    const details = document.createElement('details');
    details.className = 'cockpit-fold';
    const summary = document.createElement('summary');
    summary.textContent = title;
    el.parentNode.insertBefore(details, el);
    details.appendChild(summary);
    details.appendChild(el);
  }

  function foldAfter(id, title) {
    const anchor = document.getElementById(id);
    if (!anchor || !anchor.parentNode || anchor.parentNode.querySelector(':scope > .cockpit-fold')) return;
    const rest = [];
    let node = anchor.nextElementSibling;
    while (node) {
      rest.push(node);
      node = node.nextElementSibling;
    }
    if (!rest.length) return;
    const details = document.createElement('details');
    details.className = 'cockpit-fold';
    const summary = document.createElement('summary');
    summary.textContent = title;
    anchor.parentNode.insertBefore(details, rest[0]);
    details.appendChild(summary);
    rest.forEach(function (el) { details.appendChild(el); });
  }

  function nativeAlerts() {
    return window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.cockpit;
  }

  function paintAlert(status) {
    const btn = document.getElementById('btnToggleNotifications');
    if (!btn) return;
    btn.classList.remove('is-on', 'is-blocked');
    if (status === 'granted') {
      btn.textContent = 'Alerts on';
      btn.classList.add('is-on');
      btn.title = 'Deadline and study alerts are on';
    } else if (status === 'denied') {
      btn.textContent = 'Unblock';
      btn.classList.add('is-blocked');
      btn.title = 'Notifications are blocked. Click to open settings and allow Daily Cockpit.';
    } else if (status === 'unsupported') {
      btn.textContent = 'Alerts unavailable';
      btn.title = 'This window cannot show notifications';
    } else {
      btn.textContent = 'Turn on alerts';
      btn.title = 'Allow deadline and study alerts';
    }
  }

  function bindAlerts() {
    window.__cockpitNotificationResult = function (status) {
      window.__cockpitAlertStatus = status;
      paintAlert(status);
    };
    window.CockpitAlerts = {
      enable: function () {
        const bridge = nativeAlerts();
        if (bridge) {
          const type = window.__cockpitAlertStatus === 'denied' ? 'unblock-notifications' : 'enable-notifications';
          bridge.postMessage({ type: type });
          return;
        }
        if (!('Notification' in window)) {
          paintAlert('unsupported');
          return;
        }
        if (Notification.permission === 'denied') {
          paintAlert('denied');
          return;
        }
        Notification.requestPermission().then(function (permission) {
          paintAlert(permission === 'granted' ? 'granted' : permission === 'denied' ? 'denied' : 'default');
          if (permission === 'granted' && typeof window.startNotificationLoop === 'function') window.startNotificationLoop();
        });
      },
      sync: function () {
        if (window.__cockpitAlertStatus) {
          paintAlert(window.__cockpitAlertStatus);
          return;
        }
        if (!nativeAlerts() && 'Notification' in window) {
          const permission = Notification.permission;
          paintAlert(permission === 'granted' ? 'granted' : permission === 'denied' ? 'denied' : 'default');
        }
      }
    };
    window.enableNotifications = window.CockpitAlerts.enable;
    const btn = document.getElementById('btnToggleNotifications');
    if (btn) btn.addEventListener('click', function () { window.CockpitAlerts.enable(); });
    window.CockpitAlerts.sync();
  }

  async function loadProfileBadges() {
    const badgeEl = document.getElementById('shell-badges');
    if (!badgeEl) return;
    try {
      const res = await fetch('data/profile.json');
      if (res.ok) {
        const data = await res.json();
        if (data && data.badges && Array.isArray(data.badges) && data.badges.length > 0) {
          badgeEl.innerHTML = data.badges
            .map(b => `<span class="shell-badge-pill">${b}</span>`)
            .join('');
          badgeEl.style.display = 'flex';
          return;
        }
      }
    } catch (e) {
      // Profile data absent; badges remain hidden
    }
    badgeEl.style.display = 'none';
  }

  function toggleShellDrawer(open) {
    const sidebar = document.getElementById('shell-sidebar');
    const backdrop = document.getElementById('shell-backdrop');
    if (!sidebar || !backdrop) return;

    if (open) {
      sidebar.classList.add('is-open');
      backdrop.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
    } else {
      sidebar.classList.remove('is-open');
      backdrop.classList.add('hidden');
      document.body.style.overflow = '';
    }
  }

  function handleSubNavClick(e, href) {
    // If mobile, close drawer after click
    if (window.innerWidth < 1024) {
      toggleShellDrawer(false);
    }
  }

  function setupDrawerListeners() {
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        toggleShellDrawer(false);
      }
    });

    // Expose global drawer toggle for backward compatibility if any button calls toggleSidebar
    window.handleSubNavClick = handleSubNavClick;
    window.toggleShellDrawer = toggleShellDrawer;
    window.toggleSidebar = (open) => toggleShellDrawer(open);
  }

  // Auto-init on DOMContentLoaded or immediate if document ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderShell);
  } else {
    renderShell();
  }

})();

/* Norming survey, ROUND 2 (SURVEY_ID "norming2").
   Plain JavaScript, no build step. Every rater-facing text is in texts.js; settings are in config.js.
   Personal information (name, student ID, email, phone) is sent only in the "participant" payload,
   never in response rows, session events, the download file or the URL. */
(function () {
  'use strict';

  // texts.js or config.js with a typo (a missing comma or quote) cannot be read at all:
  // say so on the page instead of showing a blank page.
  if (typeof TEXTS === 'undefined' || typeof CONFIG === 'undefined') {
    const file = typeof TEXTS === 'undefined' ? 'texts.js' : 'config.js';
    document.getElementById('app').innerHTML =
      '<div class="card"><h1>Lỗi trong ' + file + '</h1><p>Không đọc được tệp ' + file +
      '. Hãy kiểm tra lần sửa gần nhất: thường là thiếu một dấu phẩy hoặc một dấu nháy.</p>' +
      '<p>(' + file + ' cannot be read: check the last edit for a missing comma or quote.)</p></div>';
    return;
  }

  const T = TEXTS;
  const C = CONFIG;
  // Groups of texts that the code looks inside; if one is missing, use an empty group so the
  // page still works (the red bar then lists what is missing).
  ['fields.rater_id', 'fields.full_name', 'fields.student_id', 'fields.email', 'fields.phone',
    'langName', 'partName', 'famBlockNote', 'concBlockNote'].forEach(function (path) {
    let o = T;
    path.split('.').forEach(function (k) {
      if (!o[k] || typeof o[k] !== 'object') o[k] = {};
      o = o[k];
    });
  });

  // Field lists: must match Code.gs exactly.
  const RESPONSE_FIELDS = ['row_id', 'rater_id', 'session', 'task', 'block', 'trial_index', 'item_id',
    'item_type', 'language', 'stimulus', 'response', 'response_type', 'rt_ms', 'first_key_ms',
    'presented_at', 'seed', 'survey_version', 'test_mode', 'extra'];
  const SESSION_FIELDS = ['rater_id', 'session', 'event', 'detail', 'user_agent', 'survey_version', 'test_mode'];
  const PARTICIPANT_FIELDS = ['rater_id', 'full_name', 'student_id', 'email', 'phone', 'consented_at',
    'survey_version', 'test_mode'];

  // Every text the survey takes from texts.js. If one is missing (for example a line deleted while
  // pasting), a red bar at the top of the page names it, so it shows up in your own test run.
  const REQUIRED_TEXTS = [
    'pageTitle', 'welcomeTitle', 'studyInfoHtml', 'durationText', 'deviceAdviceText', 'participantHeading',
    'confidentialityHtml', 'raterIdShown', 'fields.rater_id.label', 'fields.rater_id.hint',
    'fields.rater_id.error', 'fields.full_name.label', 'fields.full_name.error', 'fields.student_id.label',
    'fields.student_id.error', 'fields.email.label', 'fields.email.error', 'fields.phone.label',
    'fields.phone.error', 'consentCheckbox', 'consentError', 'startButton', 'resumeTitle', 'resumeText',
    'continueButton', 'loading', 'loadError', 'notReadyTitle', 'notReadyText', 'testBadge',
    'offlineNotice', 'langName.zh', 'langName.vi', 'langName.en', 'partName.familiarity',
    'partName.concreteness', 'partName.similarity', 'partName.meaning_en', 'blockSuffix', 'practiceCount',
    'practiceDoneTitle', 'practiceDoneText', 'startMainButton', 'famIntroTitle', 'famIntroHtml',
    'famBlockTitle', 'famBlockText', 'famBlockNote.zh', 'famBlockNote.vi', 'famBlockNote.en',
    'famQuestion', 'famLow', 'famHigh', 'concIntroTitle', 'concIntroHtml', 'concBlockTitle',
    'concBlockText', 'concBlockNote.zh', 'concBlockNote.vi', 'concBlockNote.en', 'concQuestion', 'concLow',
    'concHigh', 'concDkn', 'simIntroTitle', 'simIntroHtml', 'soundQuestion', 'soundLow', 'soundHigh',
    'simDkn', 'simSuggest', 'answerBoth', 'meaningQuestion', 'meaningLow', 'meaningHigh', 'suggestNote',
    'suggestPlaceholder', 'menIntroTitle', 'menIntroHtml', 'menDkn', 'menSuggest', 'checkSingle',
    'checkPair', 'breakTitle', 'breakBlockText', 'breakTaskText', 'midBreakTitle', 'midBreakHtml',
    'midBreak2Html', 'midBreakWait', 'endTitle', 'endText', 'commentLabel', 'commentPlaceholder',
    'finishButton', 'savingTitle', 'savingText', 'doneTitle', 'doneText', 'failTitle', 'failHtml',
    'retryButton', 'downloadButton'];

  const ORDERS = [['zh', 'vi', 'en'], ['zh', 'en', 'vi'], ['vi', 'zh', 'en'],
    ['vi', 'en', 'zh'], ['en', 'zh', 'vi'], ['en', 'vi', 'zh']];
  const CHECK_VALUES = [2, 3, 5, 6];
  const LOCK_MS = 300;      // responses in the first 300 ms after a stimulus appears are ignored
  const ADVANCE_MS = 180;   // the chosen button stays highlighted this long before the next item
  const PAGE_LOCK_MS = 400; // page buttons ignore clicks this long, so a double click can't skip a page
  const BATCH_EVERY = 20;   // completed trials per batch of rows

  // ---------- small helpers ----------
  function fnv1a(str) {
    let hash = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      hash ^= str.charCodeAt(i);
      hash = Math.imul(hash, 0x01000193);
    }
    return hash >>> 0;
  }
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(list, rand) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }
  function fmt(text, vars) {
    return String(text).replace(/\{(\w+)\}/g, function (m, k) {
      return vars && Object.prototype.hasOwnProperty.call(vars, k) ? vars[k] : m;
    });
  }
  function pad3(n) { return String(n).padStart(3, '0'); }
  function nowIso() { return new Date().toISOString(); }

  function h(tag, attrs) {
    const node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        const v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === 'class') node.className = v;
        else if (k === 'html') node.innerHTML = v;
        else if (k === 'text') node.textContent = v;
        else if (k.slice(0, 2) === 'on') node.addEventListener(k.slice(2), v);
        else node.setAttribute(k, v === true ? '' : String(v));
      });
    }
    for (let i = 2; i < arguments.length; i++) {
      [].concat(arguments[i]).forEach(function (kid) {
        if (kid === null || kid === undefined || kid === false) return;
        node.appendChild(typeof kid === 'string' ? document.createTextNode(kid) : kid);
      });
    }
    return node;
  }

  // ---------- mode and rater ID ----------
  const params = new URLSearchParams(location.search);
  const host = location.hostname;
  const IS_LOCAL = location.protocol === 'file:' || host === '' || host === 'localhost' ||
    host === '127.0.0.1' || host === '[::1]';
  const MOCK = !C.SCRIPT_URL && IS_LOCAL;      // local testing: nothing is sent
  const NOT_READY = !C.SCRIPT_URL && !IS_LOCAL; // online but not connected: don't start
  const TEST = params.get('test') === '1';
  const mockLog = [];
  window.__mockLog = mockLog;

  function normId(s) { return String(s || '').replace(/\s+/g, '').toUpperCase(); }
  function validId(s) { return /^[A-Z0-9_-]{1,20}$/.test(s); }
  let raterId = normId(params.get('id'));
  if (!validId(raterId)) raterId = '';

  function blockOrder(id) {
    const m = id.match(/\d+/);
    const n = m ? parseInt(m[0], 10) : fnv1a(id);
    return ORDERS[n % 6];
  }

  // ---------- saved progress (localStorage) ----------
  function storeKey(id) { return C.SURVEY_ID + ':' + (TEST ? 'test' : 'live') + ':' + id; }
  function loadState(id) {
    try {
      const s = localStorage.getItem(storeKey(id));
      return s ? JSON.parse(s) : null;
    } catch (e) { return null; }
  }
  let state = null;
  function save() {
    if (!state) return;
    try { localStorage.setItem(storeKey(state.raterId), JSON.stringify(state)); } catch (e) { /* storage full or blocked */ }
  }
  function newState(id) {
    return {
      surveyId: C.SURVEY_ID, surveyVersion: C.SURVEY_VERSION, raterId: id, test: TEST,
      step: 0, consentedAt: null, participantSent: false,
      queue: [], nextQid: 1,         // payloads waiting for {"status":"ok"}
      rows: [], events: [],          // everything this rater produced (for the download file)
      pendingRows: [], trialsSinceBatch: 0,
      breakStarts: {}, finished: false,
    };
  }

  // ---------- sending ----------
  let sending = false;
  let failStreak = 0;
  let retryTimer = null;
  let onQueueChange = null;

  function payloadOf(item) {
    const p = { token: C.TOKEN, kind: item.kind };
    if (item.kind === 'responses') p.rows = item.body;
    else if (item.kind === 'session') p.event = item.body;
    else if (item.kind === 'participant') p.participant = item.body;
    return p;
  }

  async function post(payload) {
    if (MOCK) {
      mockLog.push(JSON.parse(JSON.stringify(payload)));
      console.log('[mock] POST ' + payload.kind, payload);
      return true;
    }
    const res = await fetch(C.SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
    });
    const reply = await res.json();
    return !!reply && reply.status === 'ok';
  }

  function enqueue(kind, body) {
    state.queue.push({ qid: state.nextQid++, kind: kind, body: body });
    save();
    kick();
  }

  async function kick() {
    if (!state || sending) return;
    if (!state.queue.length) { notify(); return; }
    if (retryTimer) { clearTimeout(retryTimer); retryTimer = null; }
    sending = true;
    const item = state.queue[0];
    let ok = false;
    try { ok = await post(payloadOf(item)); } catch (e) { ok = false; }
    sending = false;
    if (ok) {
      const i = state.queue.findIndex(function (q) { return q.qid === item.qid; });
      if (i >= 0) state.queue.splice(i, 1); // personal information leaves the device's storage here
      if (item.kind === 'participant') state.participantSent = true;
      failStreak = 0;
      save();
      notify();
      kick();
    } else {
      failStreak++;
      notify();
      const delay = Math.min(60000, 2000 * Math.pow(2, Math.min(failStreak - 1, 5)));
      retryTimer = setTimeout(kick, delay);
    }
  }

  function notify() {
    const box = document.getElementById('notice');
    const show = !!state && state.queue.length > 0 && failStreak >= 2 && !state.finished;
    box.textContent = show ? T.offlineNotice : '';
    box.hidden = !show;
    if (onQueueChange) onQueueChange();
  }

  function flushRows() {
    state.trialsSinceBatch = 0;
    if (!state.pendingRows.length) return;
    const rows = state.pendingRows;
    state.pendingRows = [];
    enqueue('responses', rows);
  }

  function pick(obj, fields) {
    const out = {};
    fields.forEach(function (f) { out[f] = obj[f] === undefined || obj[f] === null ? '' : obj[f]; });
    return out;
  }

  function sessionEvent(event, detail) {
    const e = pick({
      rater_id: state.raterId, session: 1, event: event, detail: detail || '',
      user_agent: navigator.userAgent, survey_version: C.SURVEY_VERSION, test_mode: TEST,
    }, SESSION_FIELDS);
    state.events.push(e);
    enqueue('session', e);
  }

  function rowId(task, block, index) {
    return [C.SURVEY_ID + (TEST ? '_test' : ''), state.raterId, task]
      .concat(block ? [block] : []).concat([pad3(index)]).join('_');
  }

  function makeRow(step, o) {
    return pick({
      row_id: rowId(o.task, o.block, step.trialIndex),
      rater_id: state.raterId,
      session: 1,
      task: o.task,
      block: o.block || '',
      trial_index: step.trialIndex,
      item_id: step.itemId,
      item_type: step.itemType,
      language: o.language,
      stimulus: o.stimulus,
      response: o.response,
      response_type: o.responseType,
      rt_ms: o.rt,
      first_key_ms: '',
      presented_at: o.presentedAt,
      seed: step.seed,
      survey_version: C.SURVEY_VERSION,
      test_mode: TEST,
      extra: o.extra ? JSON.stringify(o.extra) : '',
    }, RESPONSE_FIELDS);
  }

  // ---------- the sequence of screens ----------
  let items = null;
  let steps = [];
  let taskTotals = {};

  function seedFor(task, block) {
    return fnv1a(C.SURVEY_ID + '|' + state.raterId + '|' + task + '|' + (block || ''));
  }

  function buildSteps() {
    const order = blockOrder(state.raterId);
    const targets = items.targets;
    const out = [];

    function addWordTask(task, practice) {
      out.push({ type: 'page', key: task === 'familiarity' ? 'famIntro' : 'concIntro', taskKey: task });
      order.forEach(function (lang, bi) {
        const blockPos = bi + 1;
        const seed = seedFor(task, lang);
        const main = shuffle(targets.map(function (t) {
          return { itemId: t.item_id, itemType: 'target', text: t[lang] };
        }), mulberry32(seed));
        const crand = mulberry32(fnv1a('checks|' + seed));
        const pos = 5 + Math.floor(crand() * (main.length - 5 + 1)); // after at least 5 main trials
        const expected = CHECK_VALUES[Math.floor(crand() * CHECK_VALUES.length)];
        main.splice(pos, 0, {
          itemId: 'CHECK_' + task + '_' + lang, itemType: 'attention_instructed',
          expected: expected, text: fmt(T.checkSingle, { n: expected }),
        });
        out.push({ type: 'blockIntro', taskKey: task, lang: lang, blockPos: blockPos });
        let ti = 0;
        const prac = practice[lang] || [];
        prac.forEach(function (p, pi) {
          out.push({ type: 'trial', kind: 'word', taskKey: task, task: task, lang: lang, blockPos: blockPos,
            trialIndex: ++ti, itemId: p.item_id, itemType: 'practice', text: p.text, seed: seed,
            practiceN: pi + 1, practiceTotal: prac.length });
        });
        out.push({ type: 'practiceDone', taskKey: task, lang: lang, blockPos: blockPos });
        main.forEach(function (m) {
          out.push({ type: 'trial', kind: 'word', taskKey: task, task: task, lang: lang, blockPos: blockPos,
            trialIndex: ++ti, itemId: m.itemId, itemType: m.itemType, text: m.text,
            expected: m.expected, seed: seed });
        });
        if (bi < order.length - 1) out.push({ type: 'blockBreak', taskKey: task, lang: lang, blockPos: blockPos });
      });
      lastTrial().taskEnd = task;
    }

    function addPairTask(task, practice, left) {
      out.push({ type: 'page', key: task === 'similarity' ? 'simIntro' : 'menIntro', taskKey: task });
      const seed = seedFor(task, '');
      const main = shuffle(targets.filter(function (t) { return t[left]; }).map(function (t) {
        return { itemId: t.item_id, itemType: 'target', left: t[left], zh: t.zh };
      }), mulberry32(seed));
      const crand = mulberry32(fnv1a('checks|' + seed));
      const n = main.length;
      const half = Math.floor(n / 2);
      const p1 = 5 + Math.floor(crand() * (half - 5 + 1));      // first half, after the 5th trial
      const p2 = half + 1 + Math.floor(crand() * (n - half));   // second half
      const checks = [1, 2].map(function (k) {
        const e = CHECK_VALUES[Math.floor(crand() * 4)];
        if (task === 'similarity') {   // as in round 1: the same number on both questions
          return { itemId: 'CHECK_similarity_' + k, itemType: 'attention_instructed',
            expectedSound: e, expectedMeaning: e, text: fmt(T.checkPair, { n: e }) };
        }
        return { itemId: 'CHECK_meaning_en_' + k, itemType: 'attention_instructed',
          expected: e, text: fmt(T.checkSingle, { n: e }) };
      });
      main.splice(p2, 0, checks[1]);
      main.splice(p1, 0, checks[0]);
      let ti = 0;
      const kind = task === 'similarity' ? 'vz' : 'ez';
      practice.forEach(function (p, pi) {
        out.push({ type: 'trial', kind: kind, taskKey: task, trialIndex: ++ti, itemId: p.item_id,
          itemType: 'practice', left: p[left], zh: p.zh, seed: seed,
          practiceN: pi + 1, practiceTotal: practice.length });
      });
      out.push({ type: 'practiceDone', taskKey: task });
      main.forEach(function (m) {
        out.push({ type: 'trial', kind: kind, taskKey: task, trialIndex: ++ti, itemId: m.itemId,
          itemType: m.itemType, left: m.left, zh: m.zh, text: m.text, expected: m.expected,
          expectedSound: m.expectedSound, expectedMeaning: m.expectedMeaning, seed: seed });
      });
      lastTrial().taskEnd = task === 'similarity' ? 'similarity_sound+similarity_meaning' : 'similarity_meaning_en';
    }

    function lastTrial() {
      for (let i = out.length - 1; i >= 0; i--) if (out[i].type === 'trial') return out[i];
      return null;
    }

    addWordTask('familiarity', items.practice.familiarity);
    out.push({ type: 'longBreak', key: 'afterFam' });
    addWordTask('concreteness', items.practice.concreteness);
    out.push({ type: 'longBreak', key: 'afterConc' });
    addPairTask('similarity', items.practice.similarity, 'vi');
    out.push({ type: 'shortBreak' });
    addPairTask('meaning_en', items.practice.meaning_en, 'en');
    out.push({ type: 'end' });

    taskTotals = {};
    out.forEach(function (s) {
      if (s.type === 'trial') {
        s.progIndex = taskTotals[s.taskKey] || 0;
        taskTotals[s.taskKey] = s.progIndex + 1;
      }
    });
    steps = out;
  }

  // ---------- rendering ----------
  const app = document.getElementById('app');
  let keyHandler = null;
  let timers = [];
  function later(fn, ms) { const id = setTimeout(fn, ms); timers.push(id); return id; }
  function every(fn, ms) { const id = setInterval(fn, ms); timers.push(id); return id; }
  function clearTimers() {
    timers.forEach(function (id) { clearTimeout(id); clearInterval(id); });
    timers = [];
  }

  function card() {
    const kids = Array.prototype.slice.call(arguments);
    return h.apply(null, ['div', { class: 'card' }].concat(kids));
  }
  function show() {
    app.innerHTML = '';
    for (let i = 0; i < arguments.length; i++) if (arguments[i]) app.appendChild(arguments[i]);
    window.scrollTo(0, 0);
  }
  function pageButton(label, onClick) {
    const b = h('button', { type: 'button', class: 'btn', disabled: true }, label);
    later(function () { b.disabled = false; }, PAGE_LOCK_MS);
    b.addEventListener('click', function () { if (!b.disabled) { b.disabled = true; onClick(); } });
    return b;
  }

  function renderBadges() {
    const box = document.getElementById('badges');
    box.innerHTML = '';
    const missing = REQUIRED_TEXTS.filter(function (path) {
      const v = path.split('.').reduce(function (o, k) { return o && typeof o === 'object' ? o[k] : undefined; }, T);
      return typeof v !== 'string';
    });
    if (missing.length) {
      box.appendChild(h('div', { class: 'badge missing',
        text: 'Lỗi trong texts.js, thiếu các mục (missing): ' + missing.join(', ') }));
    }
    if (MOCK) box.appendChild(h('div', { class: 'badge mock', text: 'MÔ PHỎNG (mock): không gửi dữ liệu, chỉ để kiểm tra trên máy' }));
    if (TEST) box.appendChild(h('div', { class: 'badge test', text: T.testBadge }));
  }

  function setTopbar(step) {
    const bar = document.getElementById('topbar');
    const key = step && step.taskKey;
    if (!key) { bar.hidden = true; return; }
    bar.hidden = false;
    const total = taskTotals[key] || 1;
    const done = step.type === 'trial' ? step.progIndex : (step.type === 'page' ? 0 : countDone(key));
    const block = step.lang && step.blockPos ? fmt(T.blockSuffix, { pos: step.blockPos, lang: T.langName[step.lang] }) : '';
    document.getElementById('task-label').textContent = (T.partName[key] || '') + block;
    document.getElementById('progress-fill').style.width = Math.round((100 * done) / total) + '%';
    document.getElementById('progress-text').textContent = step.itemType === 'practice'
      ? fmt(T.practiceCount, { n: step.practiceN, total: step.practiceTotal })
      : done + '/' + total;
  }
  function countDone(key) {
    let n = 0;
    for (let i = 0; i < state.step; i++) if (steps[i].type === 'trial' && steps[i].taskKey === key) n++;
    return n;
  }

  function next() {
    state.step++;
    save();
    render();
  }

  function render() {
    keyHandler = null;
    onQueueChange = null;
    clearTimers();
    if (!state) { renderWelcome(); return; }
    if (state.finished) { renderSaving(); return; }
    if (resumePending) { renderResume(); return; }
    const step = steps[state.step] || { type: 'end' };
    setTopbar(step);
    if (step.type === 'page') renderPage(step);
    else if (step.type === 'blockIntro') renderBlockIntro(step);
    else if (step.type === 'practiceDone') renderPracticeDone();
    else if (step.type === 'blockBreak') renderBlockBreak(step);
    else if (step.type === 'longBreak') renderLongBreak(step);
    else if (step.type === 'shortBreak') renderShortBreak();
    else if (step.type === 'trial' && step.kind === 'word') renderWordTrial(step);
    else if (step.type === 'trial' && step.kind === 'vz') renderPairVZ(step);
    else if (step.type === 'trial' && step.kind === 'ez') renderPairEZ(step);
    else renderEnd();
  }

  function renderMessage(title, text) {
    document.getElementById('topbar').hidden = true;
    show(card(title ? h('h1', { text: title }) : null, h('p', { text: text })));
  }

  // Shown once when a rater reopens the link with saved progress
  let resumePending = false;
  function renderResume() {
    document.getElementById('topbar').hidden = true;
    show(card(h('h1', { text: T.resumeTitle }), h('p', { text: T.resumeText }),
      h('div', { class: 'actions' }, pageButton(T.continueButton, function () {
        resumePending = false;
        render();
      }))));
  }

  // ---------- welcome page ----------
  function renderWelcome() {
    document.getElementById('topbar').hidden = true;
    const needId = !raterId;

    function field(key, type, autocomplete, extraAttrs) {
      const id = 'f-' + key;
      const t = T.fields[key];
      const input = h('input', Object.assign({ id: id, type: type, autocomplete: autocomplete,
        'aria-describedby': id + '-err' }, extraAttrs || {}));
      const err = h('div', { class: 'error', id: id + '-err', 'aria-live': 'polite' });
      const wrap = h('div', { class: 'field' },
        h('label', { for: id, text: t.label }),
        t.hint ? h('div', { class: 'field-hint', text: t.hint }) : null,
        input, err);
      return { input: input, err: err, wrap: wrap };
    }

    const f = {};
    if (needId) f.rater_id = field('rater_id', 'text', 'off', { maxlength: 20, autocapitalize: 'characters' });
    f.full_name = field('full_name', 'text', 'name', { maxlength: 120 });
    f.student_id = field('student_id', 'text', 'off', { maxlength: 40 });
    f.email = field('email', 'email', 'email', { maxlength: 120, inputmode: 'email' });
    f.phone = field('phone', 'tel', 'tel', { maxlength: 20, inputmode: 'tel' });
    const consent = h('input', { type: 'checkbox', id: 'f-consent' });
    const consentErr = h('div', { class: 'error', 'aria-live': 'polite' });
    const startBtn = h('button', { type: 'button', class: 'btn', onclick: onStart }, T.startButton);

    function onStart() {
      let firstBad = null;
      function bad(item, message) {
        item.err.textContent = message;
        item.wrap.classList.add('invalid');
        if (!firstBad) firstBad = item.input;
      }
      Object.keys(f).forEach(function (k) { f[k].err.textContent = ''; f[k].wrap.classList.remove('invalid'); });
      consentErr.textContent = '';

      let id = raterId;
      if (needId) {
        id = normId(f.rater_id.input.value);
        if (!validId(id)) bad(f.rater_id, T.fields.rater_id.error);
      }
      const name = f.full_name.input.value.trim().replace(/\s+/g, ' ');
      const sid = f.student_id.input.value.trim();
      const email = f.email.input.value.trim();
      let phone = f.phone.input.value.trim().replace(/[\s.\-]/g, '');
      if (/^\+84\d{9}$/.test(phone)) phone = '0' + phone.slice(3);
      if (!name) bad(f.full_name, T.fields.full_name.error);
      if (!sid) bad(f.student_id, T.fields.student_id.error);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) bad(f.email, T.fields.email.error);
      if (!/^0\d{9}$/.test(phone)) bad(f.phone, T.fields.phone.error);
      if (!consent.checked) {
        consentErr.textContent = T.consentError;
        if (!firstBad) firstBad = consent;
      }
      if (firstBad) { firstBad.focus(); return; }
      startSurvey(id, { full_name: name, student_id: sid, email: email, phone: phone });
    }

    show(card(
      h('h1', { text: T.welcomeTitle }),
      h('div', { html: T.studyInfoHtml }),
      h('div', { class: 'note' },
        h('p', { class: 'note-main', text: T.durationText }),
        h('p', { text: T.deviceAdviceText })),
      h('section', { class: 'section' },
        h('h2', { text: T.participantHeading }),
        h('div', { class: 'confidential', html: T.confidentialityHtml }),
        needId ? null : h('p', { class: 'id-shown', text: fmt(T.raterIdShown, { id: raterId }) }),
        Object.keys(f).map(function (k) { return f[k].wrap; }),
        h('label', { class: 'consent', for: 'f-consent' }, consent, h('span', { text: T.consentCheckbox })),
        consentErr,
        h('div', { class: 'actions' }, startBtn))));
  }

  function startSurvey(id, info) {
    if (!raterId) {
      raterId = id;
      params.set('id', id); // only the rater ID goes into the address, never personal information
      history.replaceState(null, '', location.pathname + '?' + params.toString());
    }
    const existing = loadState(raterId);
    if (existing && existing.consentedAt) {
      state = existing;
      buildSteps();
      resumePending = !state.finished;
      render();
      kick();
      return;
    }
    state = newState(raterId);
    buildSteps();
    state.consentedAt = nowIso();
    enqueue('participant', pick(Object.assign({}, info, {
      rater_id: raterId, consented_at: state.consentedAt, survey_version: C.SURVEY_VERSION, test_mode: TEST,
    }), PARTICIPANT_FIELDS));
    sessionEvent('start', JSON.stringify({ block_order: blockOrder(raterId).join(',') }));
    save();
    render();
  }

  // ---------- pages between trials ----------
  function renderPage(step) {
    const pages = {
      famIntro: [T.famIntroTitle, T.famIntroHtml],
      concIntro: [T.concIntroTitle, T.concIntroHtml],
      simIntro: [T.simIntroTitle, T.simIntroHtml],
      menIntro: [T.menIntroTitle, T.menIntroHtml],
    };
    const p = pages[step.key];
    const note = fmt(T.suggestNote, { max: C.LOW_RATING_MAX });
    show(card(h('h1', { text: p[0] }), h('div', { html: fmt(p[1], { suggestNote: note, max: C.LOW_RATING_MAX }) }),
      h('div', { class: 'actions' }, pageButton(T.continueButton, next))));
  }

  function renderBlockIntro(step) {
    const fam = step.taskKey === 'familiarity';
    const lang = T.langName[step.lang];
    const note = (fam ? T.famBlockNote : T.concBlockNote)[step.lang];
    show(card(h('h2', { text: fmt(fam ? T.famBlockTitle : T.concBlockTitle, { pos: step.blockPos, lang: lang }) }),
      h('p', { text: fmt(fam ? T.famBlockText : T.concBlockText, { lang: lang }) }),
      note ? h('p', { class: 'block-note', text: note }) : null,
      h('div', { class: 'actions' }, pageButton(T.continueButton, next))));
  }

  function renderPracticeDone() {
    show(card(h('h2', { text: T.practiceDoneTitle }),
      h('p', { text: T.practiceDoneText }),
      h('div', { class: 'actions' }, pageButton(T.startMainButton, next))));
  }

  function renderBlockBreak(step) {
    show(card(h('h2', { text: T.breakTitle }),
      h('p', { text: fmt(T.breakBlockText, { pos: step.blockPos }) }),
      h('div', { class: 'actions' }, pageButton(T.continueButton, next))));
  }

  function renderLongBreak(step) {
    const key = String(state.step);
    if (!state.breakStarts[key]) { state.breakStarts[key] = Date.now(); save(); }
    const startedAt = state.breakStarts[key];
    const html = step.key === 'afterFam' ? T.midBreakHtml : T.midBreak2Html;
    const status = h('p', { class: 'countdown' });
    const btn = h('button', { type: 'button', class: 'btn', disabled: true }, T.continueButton);
    btn.addEventListener('click', function () { if (!btn.disabled) { btn.disabled = true; next(); } });
    function tick() {
      const left = Math.ceil(C.BREAK_SECONDS - (Date.now() - startedAt) / 1000);
      if (left > 0) {
        status.textContent = fmt(T.midBreakWait, { s: left });
        btn.disabled = true;
      } else {
        status.textContent = '';
        btn.disabled = false;
      }
    }
    tick();
    every(tick, 500);
    show(card(h('h1', { text: T.midBreakTitle }),
      h('div', { html: html }),
      status,
      h('div', { class: 'actions' }, btn)));
  }

  function renderShortBreak() {
    show(card(h('h1', { text: T.breakTitle }), h('p', { text: T.breakTaskText }),
      h('div', { class: 'actions' }, pageButton(T.continueButton, next))));
  }

  // ---------- trials ----------
  function scale(onPick, low, high, labelId) {
    const buttons = [];
    const row = h('div', { class: 'scale', role: 'radiogroup', 'aria-labelledby': labelId });
    for (let v = 1; v <= 7; v++) {
      const b = h('button', { type: 'button', class: 'opt', role: 'radio', 'aria-checked': 'false',
        onclick: (function (val) { return function () { onPick(val, false); }; })(v) }, String(v));
      buttons.push(b);
      row.appendChild(b);
    }
    const ends = h('div', { class: 'ends' }, h('span', { text: '1 = ' + low }), h('span', { text: '7 = ' + high }));
    return {
      row: row,
      ends: ends,
      set: function (val) {
        buttons.forEach(function (b, i) {
          const on = i + 1 === val;
          b.classList.toggle('on', on);
          b.setAttribute('aria-checked', on ? 'true' : 'false');
        });
      },
    };
  }

  function wordNode(text, lang, size) {
    return h('div', { class: 'word' + (lang === 'zh' ? ' zh' : '') + (size ? ' ' + size : ''),
      lang: lang === 'zh' ? 'zh-Hans' : lang, text: text });
  }

  function isDigitKey(e) { return /^[1-7]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey; }

  function startClock() {
    const t0 = performance.now();
    const clock = { presentedAt: nowIso(), locked: true, rt: function () { return Math.round(performance.now() - t0); } };
    later(function () { clock.locked = false; }, LOCK_MS);
    return clock;
  }

  function completeTrial(step, rows) {
    rows.forEach(function (r) { state.rows.push(r); state.pendingRows.push(r); });
    state.trialsSinceBatch++;
    if (state.trialsSinceBatch >= BATCH_EVERY) flushRows();
    if (step.taskEnd) {
      flushRows();
      sessionEvent('task_complete', step.taskEnd);
    }
    next();
  }

  // Familiarity and concreteness: one word, one rating.
  function renderWordTrial(step) {
    const clock = startClock();
    const isCheck = step.itemType === 'attention_instructed';
    const isConc = step.task === 'concreteness';
    const qid = 'q-' + state.step;
    let done = false;
    const sc = scale(choose, isConc ? T.concLow : T.famLow, isConc ? T.concHigh : T.famHigh, qid);

    function choose(v) {
      if (clock.locked || done) return;
      done = true;
      sc.set(v);
      const rt = clock.rt();
      later(function () { finish(String(v), 'rating', rt); }, ADVANCE_MS);
    }
    function dkn() {
      if (clock.locked || done) return;
      done = true;
      finish('', 'DKN', clock.rt());
    }
    function finish(response, type, rt) {
      const extra = { block_pos: step.blockPos };
      if (isCheck) extra.expected = step.expected;
      completeTrial(step, [makeRow(step, {
        task: step.task, block: step.lang, language: step.lang, stimulus: step.text,
        response: response, responseType: type, rt: rt, presentedAt: clock.presentedAt, extra: extra,
      })]);
    }
    keyHandler = function (e) { if (isDigitKey(e)) { e.preventDefault(); choose(Number(e.key)); } };

    show(card(h('div', { class: 'trial' },
      h('div', { class: 'stim' }, isCheck ? h('div', { class: 'checktext', text: step.text }) : wordNode(step.text, step.lang)),
      h('div', { class: 'question' },
        h('div', { class: 'q-text', id: qid, text: isConc ? T.concQuestion : T.famQuestion }), sc.row, sc.ends),
      isConc ? h('button', { type: 'button', class: 'btn secondary dkn', onclick: dkn }, T.concDkn) : null)));
  }

  function pairDisplay(step, leftLang) {
    if (step.itemType === 'attention_instructed') {
      return h('div', { class: 'pair' }, h('div', { class: 'pair-cell pair-check' },
        h('div', { class: 'checktext', text: step.text })));
    }
    return h('div', { class: 'pair' },
      h('div', { class: 'pair-cell' }, wordNode(step.left, leftLang)),
      h('div', { class: 'pair-cell' }, wordNode(step.zh, 'zh')));
  }

  function suggestBox(labelText, onSubmit) {
    const lid = 'sg-' + state.step;
    const input = h('input', { type: 'text', maxlength: 60, placeholder: T.suggestPlaceholder,
      autocomplete: 'off', 'aria-labelledby': lid });
    const hint = h('span', { class: 'hint', 'aria-live': 'polite' });
    const box = h('div', { class: 'suggest', hidden: true },
      h('label', { id: lid, text: labelText }), input,
      h('div', { class: 'actions' }, h('button', { type: 'button', class: 'btn', onclick: onSubmit }, T.continueButton), hint));
    return { box: box, input: input, hint: hint };
  }

  // Vietnamese-Chinese: sound and meaning on one screen.
  function renderPairVZ(step) {
    const clock = startClock();
    const isCheck = step.itemType === 'attention_instructed';
    const stimulus = isCheck ? step.text : step.left + '|' + step.zh;
    const qs = 'qs-' + state.step;
    const qm = 'qm-' + state.step;
    let sound = null, meaning = null, soundRt = null, meaningRt = null;
    let soundChanges = 0, meaningChanges = 0, boxOpen = false, done = false;

    const scS = scale(pickSound, T.soundLow, T.soundHigh, qs);
    const scM = scale(pickMeaning, T.meaningLow, T.meaningHigh, qm);
    const qSound = h('div', { class: 'question active' }, h('div', { class: 'q-text', id: qs, text: T.soundQuestion }), scS.row, scS.ends);
    const qMeaning = h('div', { class: 'question' }, h('div', { class: 'q-text', id: qm, text: T.meaningQuestion }), scM.row, scM.ends);
    const sg = suggestBox(T.simSuggest, submitBox);

    function active() { return sound === null ? 'sound' : (meaning === null ? 'meaning' : null); }
    function refresh() {
      qSound.classList.toggle('active', active() === 'sound');
      qMeaning.classList.toggle('active', active() === 'meaning');
    }
    function pickSound(v) {
      if (clock.locked || done) return;
      if (sound !== null && sound !== v) soundChanges++;
      sound = v; soundRt = clock.rt(); scS.set(v); sg.hint.textContent = '';
      refresh(); maybeAdvance();
    }
    function pickMeaning(v, byKey) {
      if (clock.locked || done) return;
      if (meaning !== null && meaning !== v) meaningChanges++;
      meaning = v; meaningRt = clock.rt(); scM.set(v);
      if (!isCheck && v <= C.LOW_RATING_MAX) {
        boxOpen = true; sg.box.hidden = false;
        if (byKey) sg.input.focus();
      } else {
        boxOpen = false; sg.box.hidden = true;
      }
      refresh(); maybeAdvance();
    }
    function maybeAdvance() {
      if (sound !== null && meaning !== null && !boxOpen) {
        done = true;
        later(function () { finish(false, '', null); }, ADVANCE_MS);
      }
    }
    function submitBox() {
      if (done) return;
      if (sound === null) { sg.hint.textContent = T.answerBoth; return; }
      done = true;
      finish(false, sg.input.value.trim().replace(/\s+/g, ' '), clock.rt());
    }
    function dkn() {
      if (clock.locked || done) return;
      done = true;
      const rt = clock.rt();
      sound = null; meaning = null; soundRt = rt; meaningRt = rt;
      finish(true, '', null);
    }
    function finish(isDkn, suggestion, suggestRt) {
      const base = { language: 'vi-zh', stimulus: stimulus, presentedAt: clock.presentedAt };
      const exS = { changes: soundChanges };
      const exM = { changes: meaningChanges };
      if (isCheck) { exS.expected = step.expectedSound; exM.expected = step.expectedMeaning; }
      const rows = [
        makeRow(step, Object.assign({}, base, { task: 'similarity_sound', response: isDkn ? '' : String(sound),
          responseType: isDkn ? 'DKN' : 'rating', rt: soundRt, extra: exS })),
        makeRow(step, Object.assign({}, base, { task: 'similarity_meaning', response: isDkn ? '' : String(meaning),
          responseType: isDkn ? 'DKN' : 'rating', rt: meaningRt, extra: exM })),
      ];
      if (!isDkn && suggestion) {
        rows.push(makeRow(step, Object.assign({}, base, { task: 'suggestion_vi', response: suggestion,
          responseType: 'text', rt: suggestRt, extra: { rating: meaning } })));
      }
      completeTrial(step, rows);
    }
    keyHandler = function (e) {
      if (document.activeElement === sg.input) {
        if (e.key === 'Enter') { e.preventDefault(); submitBox(); }
        return; // digits type into the box
      }
      if (isDigitKey(e)) {
        const a = active();
        if (!a) return;
        e.preventDefault();
        if (a === 'sound') pickSound(Number(e.key)); else pickMeaning(Number(e.key), true);
      } else if (e.key === 'Enter' && boxOpen) {
        e.preventDefault();
        submitBox();
      }
    };

    show(card(h('div', { class: 'trial' },
      pairDisplay(step, 'vi'), qSound, qMeaning, sg.box,
      h('button', { type: 'button', class: 'btn secondary dkn', onclick: dkn }, T.simDkn))));
  }

  // English-Chinese: meaning only.
  function renderPairEZ(step) {
    const clock = startClock();
    const isCheck = step.itemType === 'attention_instructed';
    const stimulus = isCheck ? step.text : step.left + '|' + step.zh;
    const qm = 'qm-' + state.step;
    let meaning = null, meaningRt = null, changes = 0, boxOpen = false, done = false;
    const scM = scale(pickMeaning, T.meaningLow, T.meaningHigh, qm);
    const sg = suggestBox(T.menSuggest, submitBox);

    function pickMeaning(v, byKey) {
      if (clock.locked || done) return;
      if (meaning !== null && meaning !== v) changes++;
      meaning = v; meaningRt = clock.rt(); scM.set(v);
      if (!isCheck && v <= C.LOW_RATING_MAX) {
        boxOpen = true; sg.box.hidden = false;
        if (byKey) sg.input.focus();
      } else {
        boxOpen = false; sg.box.hidden = true;
        done = true;
        later(function () { finish(false, '', null); }, ADVANCE_MS);
      }
    }
    function submitBox() {
      if (done) return;
      done = true;
      finish(false, sg.input.value.trim().replace(/\s+/g, ' '), clock.rt());
    }
    function dkn() {
      if (clock.locked || done) return;
      done = true;
      meaningRt = clock.rt();
      finish(true, '', null);
    }
    function finish(isDkn, suggestion, suggestRt) {
      const base = { language: 'en-zh', stimulus: stimulus, presentedAt: clock.presentedAt };
      const ex = { changes: changes };
      if (isCheck) ex.expected = step.expected;
      const rows = [makeRow(step, Object.assign({}, base, { task: 'similarity_meaning_en',
        response: isDkn ? '' : String(meaning), responseType: isDkn ? 'DKN' : 'rating', rt: meaningRt, extra: ex }))];
      if (!isDkn && suggestion) {
        rows.push(makeRow(step, Object.assign({}, base, { task: 'suggestion_en', response: suggestion,
          responseType: 'text', rt: suggestRt, extra: { rating: meaning } })));
      }
      completeTrial(step, rows);
    }
    keyHandler = function (e) {
      if (document.activeElement === sg.input) {
        if (e.key === 'Enter') { e.preventDefault(); submitBox(); }
        return;
      }
      if (isDigitKey(e)) {
        if (boxOpen) return; // change a rating by clicking once the box is open
        e.preventDefault();
        pickMeaning(Number(e.key), true);
      } else if (e.key === 'Enter' && boxOpen) {
        e.preventDefault();
        submitBox();
      }
    };

    show(card(h('div', { class: 'trial' },
      pairDisplay(step, 'en'),
      h('div', { class: 'question active' }, h('div', { class: 'q-text', id: qm, text: T.meaningQuestion }), scM.row, scM.ends),
      sg.box,
      h('button', { type: 'button', class: 'btn secondary dkn', onclick: dkn }, T.menDkn))));
  }

  // ---------- end ----------
  function renderEnd() {
    document.getElementById('topbar').hidden = true;
    const box = h('textarea', { id: 'f-comment', rows: 4, maxlength: 2000, placeholder: T.commentPlaceholder });
    show(card(h('h1', { text: T.endTitle }), h('p', { text: T.endText }),
      h('label', { class: 'comment-label', for: 'f-comment', text: T.commentLabel }), box,
      h('div', { class: 'actions' }, pageButton(T.finishButton, function () {
        const comment = box.value.trim();
        if (comment) sessionEvent('comment', comment);
        flushRows();
        sessionEvent('session_complete', '');
        state.finished = true;
        save();
        render();
      }))));
  }

  function renderSaving() {
    document.getElementById('topbar').hidden = true;
    function update() {
      if (!state.queue.length) { renderDone(); return; }
      if (failStreak >= 3) {
        const retry = h('button', { type: 'button', class: 'btn' }, T.retryButton);
        retry.addEventListener('click', function () {
          retry.disabled = true;
          setTimeout(function () { retry.disabled = false; }, 2000);
          if (retryTimer) { clearTimeout(retryTimer); retryTimer = null; }
          kick();
        });
        show(card(h('h1', { text: T.failTitle }), h('div', { html: T.failHtml }),
          h('div', { class: 'actions' }, retry,
            h('button', { type: 'button', class: 'btn secondary', onclick: downloadAnswers }, T.downloadButton))));
      } else {
        show(card(h('h1', { text: T.savingTitle }), h('p', { text: T.savingText })));
      }
    }
    let last = null;
    onQueueChange = function () {
      const mode = !state.queue.length ? 'done' : (failStreak >= 3 ? 'fail' : 'saving');
      if (mode !== last) { last = mode; update(); }
    };
    onQueueChange();
    kick();
  }

  function renderDone() {
    onQueueChange = null;
    show(card(h('h1', { text: T.doneTitle }), h('p', { text: T.doneText }),
      MOCK ? h('div', { class: 'actions' }, h('button', { type: 'button', class: 'btn secondary', onclick: downloadMock }, 'Tải dữ liệu mô phỏng (JSON)')) : null));
  }

  function downloadJson(data, name) {
    const blob = new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' });
    const a = h('a', { href: URL.createObjectURL(blob), download: name });
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
  // The rater's own answers, without personal information.
  function downloadAnswers() {
    downloadJson({
      survey_id: C.SURVEY_ID, survey_version: C.SURVEY_VERSION, rater_id: state.raterId, test_mode: TEST,
      exported_at: nowIso(), rows: state.rows, events: state.events,
    }, C.SURVEY_ID + '_' + state.raterId + '_answers.json');
  }
  function downloadMock() { downloadJson(mockLog, C.SURVEY_ID + '_mock_payloads.json'); }

  // ---------- start ----------
  document.addEventListener('keydown', function (e) {
    if (e.repeat) return;
    if (keyHandler) keyHandler(e);
  });
  window.addEventListener('online', function () { kick(); });
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden' && state && !state.finished && state.consentedAt) flushRows();
  });

  async function init() {
    document.title = T.pageTitle;
    renderBadges();
    if (NOT_READY) { renderMessage(T.notReadyTitle, T.notReadyText); return; }
    show(card(h('p', { text: T.loading })));
    try {
      const res = await fetch('stimuli/items.json', { cache: 'no-cache' });
      items = await res.json();
    } catch (e) {
      renderMessage('', T.loadError);
      return;
    }
    if (raterId) {
      const saved = loadState(raterId);
      if (saved && saved.consentedAt) {
        state = saved;
        buildSteps();
        resumePending = !state.finished;
      }
    }
    render();
    if (state) kick();
  }

  init();
})();

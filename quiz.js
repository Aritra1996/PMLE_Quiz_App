(() => {
  const STORAGE_DONE_KEY = 'pmle_completed_chapters_v1';
  const DEFAULT_OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E'];

  const defaultQuizState = () => ({
    version: 1,
    questionStats: {},
    attempts: []
  });

  function loadStore(storageKey) {
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return defaultQuizState();
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return defaultQuizState();
      return {
        version: 1,
        questionStats: parsed.questionStats && typeof parsed.questionStats === 'object' ? parsed.questionStats : {},
        attempts: Array.isArray(parsed.attempts) ? parsed.attempts : []
      };
    } catch {
      return defaultQuizState();
    }
  }

  function saveStore(storageKey, qs) {
    localStorage.setItem(storageKey, JSON.stringify(qs));
  }

  function shuffle(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function makeEl(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    for (const [key, val] of Object.entries(attrs)) {
      if (val === undefined || val === null || val === false) continue;
      if (key === 'className') node.className = val;
      else if (key === 'textContent') node.textContent = val;
      else if (key.startsWith('on') && typeof val === 'function') {
        node.addEventListener(key.slice(2).toLowerCase(), val);
      } else if (val === true) {
        node.setAttribute(key, '');
      } else {
        node.setAttribute(key, String(val));
      }
    }
    for (const child of Array.isArray(children) ? children : [children]) {
      if (child === null || child === undefined || child === false) continue;
      node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
    }
    return node;
  }

  function formatDuration(sec) {
    const s = Math.max(0, Math.round(sec || 0));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return m > 0 ? `${m}m ${rem}s` : `${rem}s`;
  }

  function formatDate(iso) {
    try {
      return new Date(iso).toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return iso || '';
    }
  }

  function statusForPct(pct, attempted) {
    if (!attempted) return { key: 'untested', label: 'Not Tested' };
    if (pct < 60) return { key: 'weak', label: 'Weak' };
    if (pct < 80) return { key: 'review', label: 'Needs Review' };
    return { key: 'strong', label: 'Strong' };
  }

  function arraysEqual(a, b) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) return false;
    }
    return true;
  }

  function getCorrectOrigIndices(q) {
    if (Array.isArray(q.answerIndices) && q.answerIndices.length > 0) {
      return Array.from(new Set(q.answerIndices)).sort((a, b) => a - b);
    }
    return typeof q.answerIndex === 'number' ? [q.answerIndex] : [];
  }

  function isMultiSelectQuestion(q) {
    return Boolean(q.isMultiSelect || getCorrectOrigIndices(q).length > 1);
  }

  function getOptionLetter(q, idx) {
    if (q && Array.isArray(q.optionLetters) && q.optionLetters[idx]) {
      return q.optionLetters[idx];
    }
    return DEFAULT_OPTION_LETTERS[idx] || String(idx + 1);
  }

  function isSafeHttpUrl(rawUrl) {
    try {
      const parsed = new URL(rawUrl);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
      return false;
    }
  }

  function shortUrlLabel(rawUrl) {
    try {
      const u = new URL(rawUrl);
      const host = u.hostname.replace(/^www\./, '');
      const segments = u.pathname.split('/').filter(Boolean);
      const tail = segments.length > 0 ? segments[segments.length - 1] : '';
      const compactPath = segments.length > 1
        ? `/${segments[0]}/…/${tail}`
        : tail
          ? `/${tail}`
          : '';
      const label = `${host}${compactPath}`;
      return label.length > 52 ? `${label.slice(0, 49)}…` : label;
    } catch {
      return rawUrl.length > 52 ? `${rawUrl.slice(0, 49)}…` : rawUrl;
    }
  }

  function appendLineWithLinks(target, line) {
    const urlPattern = /\[?(https?:\/\/[^\s\]<>()]+)\]?/g;
    let cursor = 0;
    let match;
    while ((match = urlPattern.exec(line)) !== null) {
      const fullMatch = match[0];
      let url = match[1];
      const wrappedInBrackets = fullMatch.startsWith('[') && fullMatch.endsWith(']');
      let trailing = '';
      if (!wrappedInBrackets) {
        const trailMatch = url.match(/[.,;:!?]+$/);
        if (trailMatch) {
          trailing = trailMatch[0];
          url = url.slice(0, -trailing.length);
        }
      }

      if (match.index > cursor) {
        target.appendChild(document.createTextNode(line.slice(cursor, match.index)));
      }

      if (isSafeHttpUrl(url)) {
        target.appendChild(makeEl('a', {
          href: url,
          target: '_blank',
          rel: 'noopener noreferrer',
          className: 'inline-ref-link',
          title: url,
          textContent: wrappedInBrackets ? shortUrlLabel(url) : url
        }));
      } else {
        target.appendChild(document.createTextNode(fullMatch));
      }

      if (trailing) {
        target.appendChild(document.createTextNode(trailing));
      }
      cursor = match.index + fullMatch.length;
    }

    if (cursor < line.length) {
      target.appendChild(document.createTextNode(line.slice(cursor)));
    }
  }

  function renderRichText(text, className = 'explanation-body') {
    const wrap = makeEl('div', { className });
    const normalized = String(text || '').replace(/\r\n/g, '\n').trim();
    if (!normalized) return wrap;

    const paragraphs = normalized.split(/\n{2,}/);
    for (const para of paragraphs) {
      const p = makeEl('p');
      const lines = para.split('\n');
      lines.forEach((line, idx) => {
        if (idx > 0) p.appendChild(document.createElement('br'));
        appendLineWithLinks(p, line);
      });
      wrap.appendChild(p);
    }
    return wrap;
  }

  let toastTimer = null;
  function showToast(msg) {
    let existing = document.querySelector('.toast');
    if (!existing) {
      existing = makeEl('div', { className: 'toast', role: 'status', 'aria-live': 'polite' });
      document.body.appendChild(existing);
    }
    existing.textContent = msg;
    existing.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      existing.hidden = true;
    }, 2800);
  }

  function openConfirmDialog({ title, message, confirmLabel = 'Confirm', danger = false }) {
    return new Promise((resolve) => {
      const dlg = makeEl('dialog', { className: 'quiz-dialog' });
      dlg.appendChild(makeEl('h2', { textContent: title }));
      dlg.appendChild(makeEl('p', { textContent: message }));
      const actions = makeEl('div', { className: 'dialog-actions' });
      actions.appendChild(makeEl('button', {
        type: 'button',
        className: 'btn',
        textContent: 'Cancel',
        onClick: () => dlg.close('cancel')
      }));
      actions.appendChild(makeEl('button', {
        type: 'button',
        className: danger ? 'btn btn-danger-soft' : 'btn btn-primary',
        textContent: confirmLabel,
        onClick: () => dlg.close('confirm')
      }));
      dlg.appendChild(actions);
      dlg.addEventListener('close', () => {
        const result = dlg.returnValue === 'confirm';
        dlg.remove();
        resolve(result);
      });
      document.body.appendChild(dlg);
      dlg.showModal();
    });
  }

  function buildSegmentedToggle(currentValue, options, onChange) {
    const wrap = makeEl('div', { className: 'segmented', role: 'group' });
    for (const opt of options) {
      wrap.appendChild(makeEl('button', {
        type: 'button',
        textContent: opt.label,
        'aria-pressed': String(currentValue === opt.value),
        onClick: () => onChange(opt.value)
      }));
    }
    return wrap;
  }

  function createQuizController(config) {
    let hub = null;
    let container = null;
    let bank = [];
    let bankById = new Map();
    let chapterCounts = new Map();
    let moduleCounts = new Map();
    let quizState = loadStore(config.storageKey);
    let session = null;
    let lastResult = null;
    let reviewFilter = 'all';
    let subView = 'hub';

    const ui = {
      overallLength: config.defaultLength || '20',
      overallFeedback: 'exam',
      overallOrder: config.defaultOrder || 'shuffled',
      prioritizeWeak: false,
      sectionId: 'mod-1',
      sectionFeedback: 'practice',
      sectionOrder: config.defaultOrder || 'shuffled',
      chapterNum: 1,
      chapterFeedback: 'practice',
      chapterOrder: config.defaultOrder || 'shuffled',
      wrongFilter: 'unresolved',
      wrongScope: 'overall',
      wrongSectionId: 'mod-1',
      wrongChapterNum: 1,
      wrongFeedback: 'practice'
    };

    function notifyChanged() {
      if (hub && typeof config.onStateChanged === 'function') {
        config.onStateChanged(hub);
      }
    }

    function getModules() {
      return hub ? hub.getModules() : [];
    }

    function getChapterTitle(chNum) {
      const pages = hub ? hub.getPages() : [];
      const found = pages.find((p) => p.number === chNum);
      if (found) return found.title;
      const q = bank.find((item) => item.chapter === chNum && item.chapterTitle);
      return q ? q.chapterTitle : `Chapter ${chNum}`;
    }

    function getModuleTitle(modId) {
      const found = getModules().find((m) => m.id === modId);
      return found ? found.title : modId;
    }

    function isUnresolvedWrong(qid) {
      const st = quizState.questionStats[qid];
      return Boolean(st && st.lastResult === 'wrong');
    }

    function isEverMissed(qid) {
      const st = quizState.questionStats[qid];
      return Boolean(st && st.wrong > 0);
    }

    function getScopedPool({ mode, scopeId, filter = 'all' }) {
      let pool = bank;
      if (mode === 'section') pool = bank.filter((q) => q.moduleId === scopeId);
      else if (mode === 'chapter') pool = bank.filter((q) => q.chapter === Number(scopeId));
      if (filter === 'unresolved') pool = pool.filter((q) => isUnresolvedWrong(q.id));
      else if (filter === 'ever_missed') pool = pool.filter((q) => isEverMissed(q.id));
      return pool;
    }

    function sortSequential(pool) {
      return pool.slice().sort((a, b) => {
        const an = typeof a.sourceQuestionNumber === 'number' ? a.sourceQuestionNumber : a.chapter * 1000;
        const bn = typeof b.sourceQuestionNumber === 'number' ? b.sourceQuestionNumber : b.chapter * 1000;
        return an - bn || String(a.id).localeCompare(String(b.id));
      });
    }

    function computeGroupStats(questions) {
      let attemptedQ = 0;
      let totalAttempts = 0;
      let totalCorrect = 0;
      let unresolvedWrong = 0;
      let everMissed = 0;

      for (const q of questions) {
        const st = quizState.questionStats[q.id];
        if (!st) continue;
        if (st.attempts > 0) {
          attemptedQ += 1;
          totalAttempts += st.attempts;
          totalCorrect += st.correct;
        }
        if (st.lastResult === 'wrong') unresolvedWrong += 1;
        if (st.wrong > 0) everMissed += 1;
      }

      const pct = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;
      return {
        totalQ: questions.length,
        attemptedQ,
        totalAttempts,
        totalCorrect,
        pct,
        unresolvedWrong,
        everMissed,
        status: statusForPct(pct, totalAttempts)
      };
    }

    function getSummary() {
      const stats = computeGroupStats(bank);
      return {
        totalQuestions: stats.totalQ,
        attempted: stats.attemptedQ,
        unresolvedWrong: stats.unresolvedWrong,
        everMissed: stats.everMissed,
        attemptsCount: quizState.attempts.length,
        overallPct: stats.pct,
        coveredChapters: chapterCounts.size
      };
    }

    function getCountForChapter(chNum) {
      return chapterCounts.get(Number(chNum)) || 0;
    }

    function getCountForModule(modId) {
      return moduleCounts.get(modId) || 0;
    }

    function getSectionStatsList() {
      return getModules().map((mod) => {
        const qs = bank.filter((q) => q.moduleId === mod.id);
        return { mod, stats: computeGroupStats(qs) };
      });
    }

    function getWeakChapters() {
      const chapterNums = Array.from(chapterCounts.keys()).sort((a, b) => a - b);
      const rows = [];
      for (const ch of chapterNums) {
        const qs = bank.filter((q) => q.chapter === ch);
        const st = computeGroupStats(qs);
        if (st.totalAttempts === 0) continue;
        if (st.unresolvedWrong > 0 || st.pct < 80) {
          rows.push({ chapter: ch, title: getChapterTitle(ch), stats: st });
        }
      }
      rows.sort((a, b) =>
        a.stats.pct - b.stats.pct ||
        b.stats.unresolvedWrong - a.stats.unresolvedWrong ||
        a.chapter - b.chapter
      );
      return rows;
    }

    function selectWeightedQuestions(pool, count) {
      const modStats = new Map();
      for (const { mod, stats } of getSectionStatsList()) {
        modStats.set(mod.id, stats);
      }
      const weighted = pool.map((q) => {
        const st = quizState.questionStats[q.id];
        const ms = modStats.get(q.moduleId);
        let weight = 1;
        if (!st || st.attempts === 0) weight += 2;
        else if (st.lastResult === 'wrong') weight += 5;
        else if (st.wrong > 0) weight += 2;
        if (ms && ms.totalAttempts > 0 && ms.pct < 60) weight += 3;
        else if (ms && ms.totalAttempts > 0 && ms.pct < 80) weight += 1.5;
        return { q, score: Math.random() * weight };
      });
      weighted.sort((a, b) => b.score - a.score);
      return weighted.slice(0, count).map((w) => w.q);
    }

    function buildQuestionRunItems(rawQuestions) {
      return rawQuestions.map((q) => {
        const correctOrigSet = new Set(getCorrectOrigIndices(q));
        const indexed = q.options.map((text, origIndex) => ({
          text,
          origIndex,
          origLetter: getOptionLetter(q, origIndex)
        }));
        const arranged = config.shuffleOptions ? shuffle(indexed) : indexed;
        const correctDisplayIndices = [];
        arranged.forEach((opt, displayIdx) => {
          if (correctOrigSet.has(opt.origIndex)) correctDisplayIndices.push(displayIdx);
        });
        return {
          q,
          isMulti: isMultiSelectQuestion(q),
          requiredCount: correctDisplayIndices.length,
          options: arranged,
          correctDisplayIndices,
          selectedDisplayIndices: [],
          confirmed: false
        };
      });
    }

    function startQuiz(options = {}) {
      const {
        mode = 'overall',
        scopeId = 'all',
        filter = 'all',
        length = 'all',
        feedbackMode = null,
        prioritizeWeak = false,
        order = config.defaultOrder || 'shuffled',
        specificIds = null,
        customLabel = null
      } = options;

      let pool;
      if (Array.isArray(specificIds) && specificIds.length > 0) {
        pool = specificIds.map((id) => bankById.get(id)).filter(Boolean);
      } else {
        pool = getScopedPool({ mode, scopeId, filter });
      }

      if (pool.length === 0) {
        const msg = filter === 'unresolved'
          ? 'No unresolved wrong answers in this scope!'
          : filter === 'ever_missed'
            ? 'No previously missed questions in this scope yet!'
            : 'No questions available for this selection.';
        showToast(msg);
        return false;
      }

      const useSequential = config.allowOrderToggle && order === 'sequential' && !prioritizeWeak;
      let picked;
      const numericLen = length !== 'all' ? Number(length) : 0;
      if (numericLen > 0 && pool.length > numericLen) {
        if (prioritizeWeak) {
          picked = selectWeightedQuestions(pool, numericLen);
        } else if (useSequential) {
          picked = sortSequential(pool).slice(0, numericLen);
        } else {
          picked = shuffle(pool).slice(0, numericLen);
        }
      } else {
        picked = useSequential ? sortSequential(pool) : shuffle(pool);
      }

      const defaultFeedback = (mode === 'overall' && filter === 'all') ? 'exam' : 'practice';
      let scopeLabel = customLabel || `All ${chapterCounts.size} Covered Chapters`;
      if (!customLabel) {
        if (mode === 'overall' && bank.length > 0 && chapterCounts.size === 73) {
          scopeLabel = 'All 73 Chapters';
        } else if (mode === 'section') {
          scopeLabel = getModuleTitle(scopeId);
        } else if (mode === 'chapter') {
          scopeLabel = `Ch. ${String(scopeId).padStart(2, '0')} — ${getChapterTitle(Number(scopeId))}`;
        }
      }

      session = {
        mode,
        scopeId,
        scopeLabel,
        filter,
        order: useSequential ? 'sequential' : 'shuffled',
        feedbackMode: feedbackMode || defaultFeedback,
        items: buildQuestionRunItems(picked),
        index: 0,
        startedAt: Date.now(),
        submitted: false
      };

      subView = 'runner';
      render();
      window.scrollTo({ top: 0, behavior: 'auto' });
      return true;
    }

    function isItemCorrect(item) {
      const selected = item.selectedDisplayIndices.slice().sort((a, b) => a - b);
      return arraysEqual(selected, item.correctDisplayIndices);
    }

    function recordAnswer(item) {
      const selectedOrig = item.selectedDisplayIndices
        .map((dIdx) => item.options[dIdx]?.origIndex)
        .filter((v) => typeof v === 'number')
        .sort((a, b) => a - b);
      const correctOrig = getCorrectOrigIndices(item.q);
      const isCorrect = arraysEqual(selectedOrig, correctOrig);
      const prev = quizState.questionStats[item.q.id] || {
        attempts: 0,
        correct: 0,
        wrong: 0,
        lastResult: null,
        lastSelected: null,
        lastAnsweredAt: null,
        streak: 0
      };
      quizState.questionStats[item.q.id] = {
        attempts: prev.attempts + 1,
        correct: prev.correct + (isCorrect ? 1 : 0),
        wrong: prev.wrong + (isCorrect ? 0 : 1),
        lastResult: isCorrect ? 'correct' : 'wrong',
        lastSelected: item.isMulti ? selectedOrig : (selectedOrig[0] ?? -1),
        lastAnsweredAt: new Date().toISOString(),
        streak: isCorrect ? prev.streak + 1 : 0
      };
      return {
        questionId: item.q.id,
        chapter: item.q.chapter,
        moduleId: item.q.moduleId,
        selectedIndices: selectedOrig,
        selectedIndex: selectedOrig[0] ?? -1,
        correctIndices: correctOrig,
        correctIndex: correctOrig[0] ?? -1,
        isCorrect
      };
    }

    function finishSession() {
      if (!session || session.submitted) return;
      session.submitted = true;
      // Merge onto the latest persisted state so concurrent open tabs never overwrite each other.
      quizState = loadStore(config.storageKey);
      const answers = [];
      let score = 0;
      for (const item of session.items) {
        const res = recordAnswer(item);
        if (res.isCorrect) score += 1;
        answers.push(res);
      }

      const total = session.items.length;
      const pct = total > 0 ? Math.round((score / total) * 100) : 0;
      const attempt = {
        id: `${config.instanceId}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        completedAt: new Date().toISOString(),
        mode: session.mode,
        scopeId: session.scopeId,
        scopeLabel: session.scopeLabel,
        filter: session.filter,
        order: session.order,
        feedbackMode: session.feedbackMode,
        score,
        total,
        pct,
        durationSec: Math.round((Date.now() - session.startedAt) / 1000),
        answers
      };

      quizState.attempts.unshift(attempt);
      if (quizState.attempts.length > 200) {
        quizState.attempts = quizState.attempts.slice(0, 200);
      }
      saveStore(config.storageKey, quizState);
      if (window.PMLECloudSync && typeof window.PMLECloudSync.recordAttempt === 'function') {
        window.PMLECloudSync.recordAttempt(config.instanceId, attempt, quizState.questionStats);
      }
      notifyChanged();

      lastResult = attempt;
      reviewFilter = 'all';
      session = null;
      subView = 'results';
      render();
      window.scrollTo({ top: 0, behavior: 'auto' });
    }

    function getStateSnapshot() {
      return {
        version: 1,
        questionStats: quizState.questionStats,
        attempts: quizState.attempts
      };
    }

    function applyStateSnapshot(qs, options = {}) {
      if (!qs || typeof qs !== 'object') return false;
      if (typeof qs.questionStats !== 'object' || !Array.isArray(qs.attempts)) return false;
      quizState = {
        version: 1,
        questionStats: qs.questionStats,
        attempts: qs.attempts
      };
      saveStore(config.storageKey, quizState);
      if (!options.skipCloud && window.PMLECloudSync && typeof window.PMLECloudSync.replaceBankSnapshot === 'function') {
        window.PMLECloudSync.replaceBankSnapshot(config.instanceId, quizState);
      }
      lastResult = null;
      session = null;
      subView = 'hub';
      notifyChanged();
      render();
      return true;
    }

    function applyRemoteState(qs) {
      if (!qs || typeof qs !== 'object') return false;
      if (typeof qs.questionStats !== 'object' || !Array.isArray(qs.attempts)) return false;
      quizState = {
        version: 1,
        questionStats: qs.questionStats,
        attempts: qs.attempts
      };
      saveStore(config.storageKey, quizState);
      notifyChanged();
      if (subView !== 'runner') {
        render();
      }
      return true;
    }

    function exportProgress() {
      if (hub && typeof hub.exportAllProgress === 'function') {
        hub.exportAllProgress();
        return;
      }
      const completed = hub ? hub.getCompletedChapters() : JSON.parse(localStorage.getItem(STORAGE_DONE_KEY) || '[]');
      const payload = {
        app: 'PMLE_Quiz_App',
        exportedAt: new Date().toISOString(),
        version: 2,
        completedChapters: completed,
        quizState: config.instanceId === 'quiz' ? getStateSnapshot() : undefined,
        examState: config.instanceId === 'exam' ? getStateSnapshot() : undefined
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `pmle-study-progress-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('Progress exported as JSON.');
    }

    function triggerImport() {
      const input = makeEl('input', { type: 'file', accept: 'application/json,.json' });
      input.addEventListener('change', async () => {
        const file = input.files && input.files[0];
        if (!file) return;
        try {
          const text = await file.text();
          const data = JSON.parse(text);
          if (!data || typeof data !== 'object') {
            throw new Error('Invalid JSON file');
          }
          if (hub && typeof hub.importAllProgress === 'function') {
            const restored = hub.importAllProgress(data);
            showToast(restored);
            return;
          }
          const targetState = config.instanceId === 'exam' ? data.examState : data.quizState;
          if (!targetState) throw new Error(`Missing ${config.instanceId}State field`);
          if (!applyStateSnapshot(targetState)) throw new Error('Invalid state structure');
          showToast('Progress imported successfully.');
        } catch (err) {
          showToast(`Import failed: ${err.message}`);
        }
      });
      input.click();
    }

    async function resetData() {
      const confirmed = await openConfirmDialog({
        title: config.resetTitle,
        message: config.resetMessage,
        confirmLabel: config.resetLabel,
        danger: true
      });
      if (!confirmed) return;
      quizState = defaultQuizState();
      saveStore(config.storageKey, quizState);
      if (window.PMLECloudSync && typeof window.PMLECloudSync.resetBank === 'function') {
        window.PMLECloudSync.resetBank(config.instanceId);
      }
      notifyChanged();
      lastResult = null;
      session = null;
      subView = 'hub';
      render();
      showToast(`${config.shortLabel} data reset.`);
    }

    function openNav(hash) {
      if (hub && typeof hub.openInNewTab === 'function') {
        hub.openInNewTab(hash);
      } else if (hub) {
        if (hash.startsWith('#chapter=')) hub.openChapterReader(Number(hash.slice(9)));
        else if (hash.startsWith('#mod-')) hub.showLibraryView(hash.slice(1));
        else hub.showLibraryView();
      }
    }

    function buildStartHash(opts = {}) {
      const p = config.routePrefix;
      const params = new URLSearchParams();
      params.set('mode', opts.mode || 'overall');
      if (opts.scopeId !== undefined && opts.scopeId !== null) params.set('scope', String(opts.scopeId));
      if (opts.filter && opts.filter !== 'all') params.set('filter', opts.filter);
      if (opts.length !== undefined && opts.length !== null) params.set('length', String(opts.length));
      if (opts.feedbackMode) params.set('feedback', opts.feedbackMode);
      if (opts.order) params.set('order', opts.order);
      if (opts.prioritizeWeak) params.set('weak', '1');
      if (opts.domainId) params.set('domain', opts.domainId);
      if (opts.customLabel) params.set('label', opts.customLabel);
      return `#${p}/start?${params.toString()}`;
    }

    function renderReferencesAndRelated(q) {
      const nodes = [];

      if (config.showQuestionMeta && Array.isArray(q.secondaryChapters) && q.secondaryChapters.length > 0) {
        const relChips = q.secondaryChapters.map((ch) => makeEl('button', {
          type: 'button',
          className: 'secondary-ch-chip',
          textContent: `Ch. ${String(ch).padStart(2, '0')}`,
          title: `Read Chapter ${String(ch).padStart(2, '0')}: ${getChapterTitle(ch)}`,
          onClick: () => openNav(`#chapter=${ch}`)
        }));
        nodes.push(makeEl('div', { className: 'meta-links-row' }, [
          makeEl('span', { className: 'meta-links-label', textContent: 'Related chapters:' }),
          ...relChips
        ]));
      }

      if (config.showReferences && Array.isArray(q.references) && q.references.length > 0) {
        const seen = new Set();
        const refLinks = [];
        for (const raw of q.references) {
          if (typeof raw !== 'string' || !isSafeHttpUrl(raw) || seen.has(raw)) continue;
          seen.add(raw);
          refLinks.push(makeEl('a', {
            href: raw,
            target: '_blank',
            rel: 'noopener noreferrer',
            className: 'reference-pill',
            title: raw,
            textContent: `${shortUrlLabel(raw)} ↗`
          }));
        }
        if (refLinks.length > 0) {
          nodes.push(makeEl('div', { className: 'references-block' }, [
            makeEl('div', { className: 'meta-links-label', textContent: 'Official references:' }),
            makeEl('div', { className: 'reference-links' }, refLinks)
          ]));
        }
      }

      if (config.showQuestionMeta && Array.isArray(q.flags) && q.flags.includes('contains_fictional_link_disclaimer')) {
        nodes.push(makeEl('div', {
          className: 'explanation-note',
          textContent: 'Note: The original PDF explanation includes a disclaimer about placeholder links.'
        }));
      }

      return nodes;
    }

    function renderMetaBadges(q, { showMultiHint = false, requiredCount = 1 } = {}) {
      const items = [
        makeEl('span', { className: 'chapter-num', textContent: `CHAPTER ${String(q.chapter).padStart(2, '0')}` }),
        makeEl('span', { className: 'style-tag', textContent: getModuleTitle(q.moduleId) })
      ];
      if (config.showQuestionMeta && typeof q.sourceQuestionNumber === 'number') {
        items.push(makeEl('span', {
          className: 'style-tag source-q-tag',
          textContent: `PDF Q#${String(q.sourceQuestionNumber).padStart(3, '0')}`
        }));
      }
      if (q.difficulty) {
        items.push(makeEl('span', { className: 'style-tag', textContent: q.difficulty }));
      }
      if (config.showQuestionMeta && q.classificationConfidence && q.classificationConfidence !== 'high') {
        items.push(makeEl('span', {
          className: 'style-tag confidence-tag',
          title: q.classificationReason || 'Topic classification confidence',
          textContent: `${q.classificationConfidence} match`
        }));
      }
      if (showMultiHint && requiredCount > 1) {
        items.push(makeEl('span', {
          className: 'status-pill multi-hint-pill',
          textContent: `Select ${requiredCount} answers`
        }));
      }
      return items;
    }

    function renderExplanationContent(text) {
      if (config.richExplanations) {
        return renderRichText(text, 'explanation-body');
      }
      return makeEl('div', { className: 'explanation-body', textContent: text });
    }

    function renderHub() {
      const summary = getSummary();
      const overallStatus = statusForPct(summary.overallPct, summary.attempted);
      const root = makeEl('div', { className: 'quiz-shell' });

      root.appendChild(makeEl('section', { className: 'quiz-header' }, [
        makeEl('div', {}, [
          makeEl('div', { className: 'hero-eyebrow', textContent: config.eyebrow }),
          makeEl('h1', { textContent: config.title }),
          makeEl('p', {
            className: 'quiz-header-sub',
            textContent: config.subtitle(bank.length, chapterCounts.size)
          })
        ]),
        makeEl('button', {
          type: 'button',
          className: 'btn',
          textContent: '← Back to Study Hub',
          onClick: () => openNav('')
        })
      ]));

      // KPI Strip
      root.appendChild(makeEl('section', { className: 'quiz-kpi-grid', 'aria-label': `${config.shortLabel} statistics` }, [
        makeEl('div', { className: 'kpi-card' }, [
          makeEl('div', { className: 'kpi-label', textContent: 'Overall Accuracy' }),
          makeEl('div', {
            className: `kpi-value ${overallStatus.key === 'weak' ? 'is-weak' : overallStatus.key === 'review' ? 'is-mid' : overallStatus.key === 'strong' ? 'is-strong' : ''}`,
            textContent: summary.attempted > 0 ? `${summary.overallPct}%` : '—'
          }),
          makeEl('div', { className: 'kpi-meta', textContent: overallStatus.label })
        ]),
        makeEl('div', { className: 'kpi-card' }, [
          makeEl('div', { className: 'kpi-label', textContent: 'Questions Practiced' }),
          makeEl('div', { className: 'kpi-value', textContent: `${summary.attempted} / ${summary.totalQuestions}` }),
          makeEl('div', { className: 'kpi-meta', textContent: `${Math.round((summary.attempted / Math.max(1, summary.totalQuestions)) * 100)}% bank coverage` })
        ]),
        makeEl('div', { className: 'kpi-card' }, [
          makeEl('div', { className: 'kpi-label', textContent: 'Wrong Answers Queue' }),
          makeEl('div', {
            className: `kpi-value ${summary.unresolvedWrong > 0 ? 'is-weak' : 'is-strong'}`,
            textContent: String(summary.unresolvedWrong)
          }),
          makeEl('div', { className: 'kpi-meta', textContent: `${summary.everMissed} ever missed` })
        ]),
        makeEl('div', { className: 'kpi-card' }, [
          makeEl('div', { className: 'kpi-label', textContent: 'Tests Completed' }),
          makeEl('div', { className: 'kpi-value', textContent: String(summary.attemptsCount) }),
          makeEl('div', { className: 'kpi-meta', textContent: `${chapterCounts.size} / 73 chapters covered` })
        ])
      ]));

      // Launchers
      root.appendChild(makeEl('h2', { className: 'quiz-section-title', textContent: 'Start a Test' }));
      const launchers = makeEl('section', { className: 'launcher-grid' });

      // 1. Overall Card
      const lenOptions = config.lengthOptions.map((v) => ({
        v,
        l: v === 'all' ? `All (${bank.length})` : v === '65' ? '65 questions (Exam length)' : `${v} questions`
      }));
      const lenSelect = makeEl('select', {
        className: 'quiz-select',
        'aria-label': 'Number of questions',
        onChange: (e) => { ui.overallLength = e.target.value; }
      }, lenOptions.map((o) => makeEl('option', {
        value: o.v,
        textContent: o.l,
        selected: ui.overallLength === o.v
      })));

      const weakCheck = makeEl('input', {
        type: 'checkbox',
        checked: ui.prioritizeWeak,
        onChange: (e) => { ui.prioritizeWeak = e.target.checked; render(); }
      });

      const overallControls = [
        makeEl('div', { className: 'field-row' }, [
          makeEl('span', { className: 'field-label', textContent: 'Length' }),
          lenSelect
        ]),
        makeEl('div', { className: 'field-row' }, [
          makeEl('span', { className: 'field-label', textContent: 'Mode' }),
          buildSegmentedToggle(ui.overallFeedback, [
            { value: 'exam', label: 'Exam' },
            { value: 'practice', label: 'Practice' }
          ], (val) => { ui.overallFeedback = val; render(); })
        ])
      ];

      if (config.allowOrderToggle) {
        overallControls.push(makeEl('div', { className: 'field-row' }, [
          makeEl('span', { className: 'field-label', textContent: 'Order' }),
          buildSegmentedToggle(ui.overallOrder, [
            { value: 'shuffled', label: 'Shuffled' },
            { value: 'sequential', label: 'PDF Order' }
          ], (val) => { ui.overallOrder = val; render(); })
        ]));
      }

      overallControls.push(makeEl('label', { className: 'check-row' }, [
        weakCheck,
        'Prioritize weak sections & missed items'
      ]));
      overallControls.push(makeEl('div', { className: 'launcher-actions' }, [
        makeEl('button', {
          type: 'button',
          className: 'btn btn-primary',
          textContent: config.featuredBtnLabel,
          onClick: () => openNav(buildStartHash({
            mode: 'overall',
            scopeId: 'all',
            filter: 'all',
            length: ui.overallLength,
            feedbackMode: ui.overallFeedback,
            prioritizeWeak: ui.prioritizeWeak,
            order: ui.overallOrder
          }))
        })
      ]));

      launchers.appendChild(makeEl('article', { className: 'launcher-card is-featured' }, [
        makeEl('div', {}, [
          makeEl('div', { className: 'launcher-eyebrow', textContent: config.featuredEyebrow }),
          makeEl('h3', { textContent: config.featuredTitle }),
          makeEl('p', { textContent: config.featuredDesc })
        ]),
        makeEl('div', { className: 'launcher-controls' }, overallControls)
      ]));

      // 2. Section-wise Card
      const sectionList = getSectionStatsList();
      const secSelect = makeEl('select', {
        className: 'quiz-select',
        'aria-label': 'Select study section',
        onChange: (e) => { ui.sectionId = e.target.value; render(); }
      }, sectionList.map(({ mod, stats }) => makeEl('option', {
        value: mod.id,
        textContent: `${mod.title} (${stats.totalQ} Q${stats.unresolvedWrong ? `, ${stats.unresolvedWrong} wrong` : ''})`,
        selected: ui.sectionId === mod.id
      })));
      const selSecStats = sectionList.find((x) => x.mod.id === ui.sectionId)?.stats || { unresolvedWrong: 0, totalQ: 0 };

      const secControls = [
        makeEl('div', { className: 'field-row' }, [secSelect]),
        makeEl('div', { className: 'field-row' }, [
          makeEl('span', { className: 'field-label', textContent: 'Mode' }),
          buildSegmentedToggle(ui.sectionFeedback, [
            { value: 'practice', label: 'Practice' },
            { value: 'exam', label: 'Exam' }
          ], (val) => { ui.sectionFeedback = val; render(); })
        ])
      ];
      if (config.allowOrderToggle) {
        secControls.push(makeEl('div', { className: 'field-row' }, [
          makeEl('span', { className: 'field-label', textContent: 'Order' }),
          buildSegmentedToggle(ui.sectionOrder, [
            { value: 'shuffled', label: 'Shuffled' },
            { value: 'sequential', label: 'PDF Order' }
          ], (val) => { ui.sectionOrder = val; render(); })
        ]));
      }
      secControls.push(makeEl('div', { className: 'launcher-actions' }, [
        makeEl('button', {
          type: 'button',
          className: 'btn btn-primary',
          disabled: selSecStats.totalQ === 0,
          textContent: `Start Section (${selSecStats.totalQ})`,
          onClick: () => openNav(buildStartHash({
            mode: 'section',
            scopeId: ui.sectionId,
            filter: 'all',
            feedbackMode: ui.sectionFeedback,
            order: ui.sectionOrder
          }))
        }),
        makeEl('button', {
          type: 'button',
          className: 'btn btn-danger-soft',
          disabled: selSecStats.unresolvedWrong === 0,
          textContent: `Retry Wrong (${selSecStats.unresolvedWrong})`,
          onClick: () => openNav(buildStartHash({
            mode: 'section',
            scopeId: ui.sectionId,
            filter: 'unresolved',
            feedbackMode: 'practice',
            order: ui.sectionOrder
          }))
        })
      ]));

      launchers.appendChild(makeEl('article', { className: 'launcher-card' }, [
        makeEl('div', {}, [
          makeEl('div', { className: 'launcher-eyebrow', textContent: '6 Study Sections' }),
          makeEl('h3', { textContent: config.sectionCardTitle }),
          makeEl('p', { textContent: 'Focus on one of the 6 core PMLE modules from Foundations to BigQuery ML.' })
        ]),
        makeEl('div', { className: 'launcher-controls' }, secControls)
      ]));

      // 3. Chapter-wise Card (omits 0-question chapters cleanly)
      const chapters = Array.from(chapterCounts.keys()).sort((a, b) => a - b);
      if (!chapters.includes(ui.chapterNum) && chapters.length > 0) ui.chapterNum = chapters[0];
      const chSelect = makeEl('select', {
        className: 'quiz-select',
        'aria-label': 'Select chapter',
        onChange: (e) => { ui.chapterNum = Number(e.target.value); render(); }
      }, chapters.map((ch) => {
        const st = computeGroupStats(bank.filter((q) => q.chapter === ch));
        return makeEl('option', {
          value: String(ch),
          textContent: `Ch. ${String(ch).padStart(2, '0')} — ${getChapterTitle(ch)} (${st.totalQ} Q${st.unresolvedWrong ? `, ${st.unresolvedWrong} wrong` : ''})`,
          selected: ui.chapterNum === ch
        });
      }));
      const selChStats = computeGroupStats(bank.filter((q) => q.chapter === ui.chapterNum));

      const chControls = [
        makeEl('div', { className: 'field-row' }, [chSelect]),
        makeEl('div', { className: 'field-row' }, [
          makeEl('span', { className: 'field-label', textContent: 'Mode' }),
          buildSegmentedToggle(ui.chapterFeedback, [
            { value: 'practice', label: 'Practice' },
            { value: 'exam', label: 'Exam' }
          ], (val) => { ui.chapterFeedback = val; render(); })
        ])
      ];
      if (config.allowOrderToggle) {
        chControls.push(makeEl('div', { className: 'field-row' }, [
          makeEl('span', { className: 'field-label', textContent: 'Order' }),
          buildSegmentedToggle(ui.chapterOrder, [
            { value: 'shuffled', label: 'Shuffled' },
            { value: 'sequential', label: 'PDF Order' }
          ], (val) => { ui.chapterOrder = val; render(); })
        ]));
      }
      chControls.push(makeEl('div', { className: 'launcher-actions' }, [
        makeEl('button', {
          type: 'button',
          className: 'btn btn-primary',
          disabled: selChStats.totalQ === 0,
          textContent: `Start Ch. ${String(ui.chapterNum).padStart(2, '0')} (${selChStats.totalQ})`,
          onClick: () => openNav(buildStartHash({
            mode: 'chapter',
            scopeId: ui.chapterNum,
            filter: 'all',
            feedbackMode: ui.chapterFeedback,
            order: ui.chapterOrder
          }))
        }),
        makeEl('button', {
          type: 'button',
          className: 'btn btn-danger-soft',
          disabled: selChStats.unresolvedWrong === 0,
          textContent: `Retry Wrong (${selChStats.unresolvedWrong})`,
          onClick: () => openNav(buildStartHash({
            mode: 'chapter',
            scopeId: ui.chapterNum,
            filter: 'unresolved',
            feedbackMode: 'practice',
            order: ui.chapterOrder
          }))
        })
      ]));

      launchers.appendChild(makeEl('article', { className: 'launcher-card' }, [
        makeEl('div', {}, [
          makeEl('div', { className: 'launcher-eyebrow', textContent: `Targeted Drill · ${chapters.length}/73 Covered` }),
          makeEl('h3', { textContent: config.chapterCardTitle }),
          makeEl('p', { textContent: config.chapterDesc })
        ]),
        makeEl('div', { className: 'launcher-controls' }, chControls)
      ]));

      // 4. Wrong Answers Retry Card
      if (!chapters.includes(ui.wrongChapterNum) && chapters.length > 0) ui.wrongChapterNum = chapters[0];
      const wrongScopeId = ui.wrongScope === 'section'
        ? ui.wrongSectionId
        : ui.wrongScope === 'chapter'
          ? ui.wrongChapterNum
          : 'all';
      const wrongPool = getScopedPool({
        mode: ui.wrongScope,
        scopeId: wrongScopeId,
        filter: ui.wrongFilter
      });

      const wrongControls = [
        makeEl('div', { className: 'field-row' }, [
          makeEl('span', { className: 'field-label', textContent: 'Queue' }),
          buildSegmentedToggle(ui.wrongFilter, [
            { value: 'unresolved', label: 'Unresolved' },
            { value: 'ever_missed', label: 'Ever Missed' }
          ], (val) => { ui.wrongFilter = val; render(); })
        ]),
        makeEl('div', { className: 'field-row' }, [
          makeEl('span', { className: 'field-label', textContent: 'Scope' }),
          buildSegmentedToggle(ui.wrongScope, [
            { value: 'overall', label: 'Overall' },
            { value: 'section', label: 'Section' },
            { value: 'chapter', label: 'Chapter' }
          ], (val) => { ui.wrongScope = val; render(); })
        ])
      ];

      if (ui.wrongScope === 'section') {
        wrongControls.push(makeEl('div', { className: 'field-row' }, [
          makeEl('select', {
            className: 'quiz-select',
            'aria-label': 'Wrong answers section',
            onChange: (e) => { ui.wrongSectionId = e.target.value; render(); }
          }, sectionList.map(({ mod }) => {
            const cnt = getScopedPool({ mode: 'section', scopeId: mod.id, filter: ui.wrongFilter }).length;
            return makeEl('option', {
              value: mod.id,
              textContent: `${mod.title} (${cnt})`,
              selected: ui.wrongSectionId === mod.id
            });
          }))
        ]));
      } else if (ui.wrongScope === 'chapter') {
        wrongControls.push(makeEl('div', { className: 'field-row' }, [
          makeEl('select', {
            className: 'quiz-select',
            'aria-label': 'Wrong answers chapter',
            onChange: (e) => { ui.wrongChapterNum = Number(e.target.value); render(); }
          }, chapters.map((ch) => {
            const cnt = getScopedPool({ mode: 'chapter', scopeId: ch, filter: ui.wrongFilter }).length;
            return makeEl('option', {
              value: String(ch),
              textContent: `Ch. ${String(ch).padStart(2, '0')} — ${getChapterTitle(ch)} (${cnt})`,
              selected: ui.wrongChapterNum === ch
            });
          }))
        ]));
      }

      wrongControls.push(makeEl('div', { className: 'launcher-actions' }, [
        makeEl('button', {
          type: 'button',
          className: 'btn btn-danger-soft',
          disabled: wrongPool.length === 0,
          textContent: wrongPool.length > 0 ? `Practice Wrong Answers (${wrongPool.length})` : 'No Wrong Answers in Scope',
          onClick: () => openNav(buildStartHash({
            mode: ui.wrongScope,
            scopeId: wrongScopeId,
            filter: ui.wrongFilter,
            feedbackMode: ui.wrongFeedback
          }))
        })
      ]));

      launchers.appendChild(makeEl('article', { className: 'launcher-card is-wrong' }, [
        makeEl('div', {}, [
          makeEl('div', { className: 'launcher-eyebrow', textContent: 'Mistake Review' }),
          makeEl('h3', { textContent: 'Retry Wrong Answers' }),
          makeEl('p', { textContent: 'Drill only questions you got wrong — overall, by section, or by chapter. Unresolved items clear once answered correctly.' })
        ]),
        makeEl('div', { className: 'launcher-controls' }, wrongControls)
      ]));

      root.appendChild(launchers);

      // Section Readiness Grid
      root.appendChild(makeEl('h2', { className: 'quiz-section-title', textContent: 'Section Readiness (6 Modules)' }));
      const rGrid = makeEl('section', { className: 'readiness-grid' });
      for (const { mod, stats } of sectionList) {
        rGrid.appendChild(makeEl('article', { className: `readiness-card status-${stats.status.key}` }, [
          makeEl('div', { className: 'readiness-top' }, [
            makeEl('div', {}, [
              makeEl('div', { className: 'readiness-range', textContent: `CH ${String(mod.min).padStart(2, '0')}–${String(Math.min(mod.max, 73)).padStart(2, '0')}` }),
              makeEl('h3', { className: 'readiness-title', textContent: mod.title })
            ]),
            makeEl('span', { className: `status-pill status-${stats.status.key}`, textContent: stats.status.label })
          ]),
          makeEl('div', { className: 'meter-row' }, [
            makeEl('div', { className: 'meter-track' }, [
              makeEl('div', {
                className: `meter-fill status-${stats.status.key}`,
                style: `inline-size:${stats.totalAttempts > 0 ? stats.pct : 0}%`
              })
            ]),
            makeEl('span', { className: 'meter-pct', textContent: stats.totalAttempts > 0 ? `${stats.pct}%` : '—' })
          ]),
          makeEl('div', { className: 'readiness-meta' }, [
            makeEl('span', { textContent: `Practiced: ${stats.attemptedQ} / ${stats.totalQ} Q` }),
            makeEl('span', { textContent: `Unresolved wrong: ${stats.unresolvedWrong}` })
          ]),
          makeEl('div', { className: 'readiness-actions' }, [
            makeEl('button', {
              type: 'button',
              className: 'btn btn-primary btn-sm',
              disabled: stats.totalQ === 0,
              textContent: 'Practice Section',
              onClick: () => openNav(buildStartHash({ mode: 'section', scopeId: mod.id, filter: 'all', feedbackMode: 'practice', order: ui.sectionOrder }))
            }),
            stats.unresolvedWrong > 0 ? makeEl('button', {
              type: 'button',
              className: 'btn btn-danger-soft btn-sm',
              textContent: `Retry Wrong (${stats.unresolvedWrong})`,
              onClick: () => openNav(buildStartHash({ mode: 'section', scopeId: mod.id, filter: 'unresolved', feedbackMode: 'practice' }))
            }) : null,
            makeEl('button', {
              type: 'button',
              className: 'btn btn-sm',
              textContent: 'Read Module',
              onClick: () => openNav(`#${mod.id}`)
            })
          ])
        ]));
      }
      root.appendChild(rGrid);

      // Weak Chapters + History
      const split = makeEl('section', { className: 'analytics-split' });
      const weakChapters = getWeakChapters();
      const weakCard = makeEl('div', { className: 'panel-card' }, [
        makeEl('h3', {}, [
          makeEl('span', { textContent: 'Weak Chapters to Review' }),
          makeEl('span', { className: 'status-pill status-weak', textContent: `${weakChapters.length}` })
        ])
      ]);
      if (weakChapters.length === 0) {
        weakCard.appendChild(makeEl('div', {
          className: 'muted-empty',
          textContent: summary.attemptsCount === 0
            ? `Complete ${/^[aeiou]/i.test(config.shortLabel) ? 'an' : 'a'} ${config.shortLabel.toLowerCase()} test to surface your weak chapters here.`
            : 'No weak chapters right now — great work!'
        }));
      } else {
        const list = makeEl('div', { className: 'list-stack' });
        for (const row of weakChapters.slice(0, 15)) {
          list.appendChild(makeEl('div', { className: 'list-row' }, [
            makeEl('div', { className: 'list-row-main' }, [
              makeEl('div', { className: 'list-row-title', textContent: `Ch. ${String(row.chapter).padStart(2, '0')}: ${row.title}` }),
              makeEl('div', { className: 'list-row-meta', textContent: `${row.stats.pct}% accuracy · ${row.stats.unresolvedWrong} wrong` })
            ]),
            makeEl('div', { className: 'list-row-actions' }, [
              makeEl('button', {
                type: 'button',
                className: 'btn btn-sm',
                textContent: 'Read',
                onClick: () => openNav(`#chapter=${row.chapter}`)
              }),
              makeEl('button', {
                type: 'button',
                className: row.stats.unresolvedWrong > 0 ? 'btn btn-danger-soft btn-sm' : 'btn btn-primary btn-sm',
                textContent: row.stats.unresolvedWrong > 0 ? `Retry (${row.stats.unresolvedWrong})` : 'Practice',
                onClick: () => openNav(buildStartHash({
                  mode: 'chapter',
                  scopeId: row.chapter,
                  filter: row.stats.unresolvedWrong > 0 ? 'unresolved' : 'all',
                  feedbackMode: 'practice'
                }))
              })
            ])
          ]));
        }
        weakCard.appendChild(list);
      }
      split.appendChild(weakCard);

      const histCard = makeEl('div', { className: 'panel-card' }, [
        makeEl('h3', {}, [
          makeEl('span', { textContent: 'Recent Test Results' }),
          makeEl('span', { className: 'status-pill', textContent: `${quizState.attempts.length} saved` })
        ])
      ]);
      if (quizState.attempts.length === 0) {
        histCard.appendChild(makeEl('div', {
          className: 'muted-empty',
          textContent: `Your completed ${config.shortLabel.toLowerCase()} attempts will appear here with full answer review.`
        }));
      } else {
        const list = makeEl('div', { className: 'list-stack' });
        for (const att of quizState.attempts.slice(0, 10)) {
          const st = statusForPct(att.pct, att.total);
          const filterTag = att.filter && att.filter !== 'all'
            ? ` · ${att.filter === 'unresolved' ? 'Wrong Retry' : 'Ever Missed'}`
            : '';
          list.appendChild(makeEl('div', { className: 'list-row' }, [
            makeEl('div', { className: 'list-row-main' }, [
              makeEl('div', { className: 'list-row-title', textContent: att.scopeLabel }),
              makeEl('div', {
                className: 'list-row-meta',
                textContent: `${att.score}/${att.total} (${att.pct}%)${filterTag} · ${formatDuration(att.durationSec)} · ${formatDate(att.completedAt)}`
              })
            ]),
            makeEl('div', { className: 'list-row-actions' }, [
              makeEl('span', { className: `status-pill status-${st.key}`, textContent: `${att.pct}%` }),
              makeEl('button', {
                type: 'button',
                className: 'btn btn-sm',
                textContent: 'Review',
                onClick: () => openNav(`#${config.routePrefix}/review?id=${encodeURIComponent(att.id)}`)
              })
            ])
          ]));
        }
        histCard.appendChild(list);
      }
      split.appendChild(histCard);
      root.appendChild(split);

      // Backup / Reset bar
      root.appendChild(makeEl('section', { className: 'data-bar' }, [
        makeEl('span', { textContent: 'Results are saved locally (separate from the other bank). Export JSON backs up completed chapters, Quizzes, and Exam Bank together.' }),
        makeEl('div', { className: 'data-bar-actions' }, [
          makeEl('button', { type: 'button', className: 'btn btn-sm', textContent: 'Export Progress JSON', onClick: exportProgress }),
          makeEl('button', { type: 'button', className: 'btn btn-sm', textContent: 'Import Progress JSON', onClick: triggerImport }),
          makeEl('button', { type: 'button', className: 'btn btn-danger-soft btn-sm', textContent: config.resetLabel, onClick: resetData })
        ])
      ]));

      return root;
    }

    function toggleOption(item, displayIdx, isPractice) {
      if (isPractice && item.confirmed) return;
      if (item.isMulti) {
        const existingPos = item.selectedDisplayIndices.indexOf(displayIdx);
        if (existingPos >= 0) {
          item.selectedDisplayIndices.splice(existingPos, 1);
        } else if (item.selectedDisplayIndices.length >= item.requiredCount) {
          showToast(`Select exactly ${item.requiredCount} answers (uncheck one first).`);
          return;
        } else {
          item.selectedDisplayIndices.push(displayIdx);
          item.selectedDisplayIndices.sort((a, b) => a - b);
        }
      } else {
        item.selectedDisplayIndices = [displayIdx];
        if (isPractice) item.confirmed = true;
      }
      render();
    }

    function renderRunner() {
      const item = session.items[session.index];
      const total = session.items.length;
      const isPractice = session.feedbackMode === 'practice';
      const isLast = session.index === total - 1;
      const answeredCount = session.items.filter((i) => i.selectedDisplayIndices.length > 0).length;
      const partialCount = session.items.filter((i) => i.isMulti && i.selectedDisplayIndices.length > 0 && i.selectedDisplayIndices.length < i.requiredCount).length;
      const pct = Math.round(((session.index + 1) / total) * 100);
      const locked = isPractice && item.confirmed;

      const root = makeEl('div', { className: 'quiz-shell' });
      const wrap = makeEl('div', { className: 'runner-wrap' });

      wrap.appendChild(makeEl('div', { className: 'runner-topbar' }, [
        makeEl('button', {
          type: 'button',
          className: 'btn btn-sm',
          textContent: `← Exit ${config.shortLabel}`,
          onClick: async () => {
            if (answeredCount > 0) {
              const ok = await openConfirmDialog({
                title: `Exit current ${config.shortLabel.toLowerCase()}?`,
                message: `You have answered ${answeredCount} of ${total} questions. Exiting now will discard this attempt.`,
                confirmLabel: 'Exit',
                danger: true
              });
              if (!ok) return;
            }
            session = null;
            subView = 'hub';
            render();
          }
        }),
        makeEl('div', { className: 'runner-meta' }, [
          makeEl('strong', { textContent: session.scopeLabel }),
          makeEl('span', { textContent: '·' }),
          makeEl('span', { textContent: isPractice ? 'Practice Mode' : 'Exam Mode' }),
          config.allowOrderToggle ? makeEl('span', { textContent: '·' }) : null,
          config.allowOrderToggle ? makeEl('span', { textContent: session.order === 'sequential' ? 'PDF Order' : 'Shuffled' }) : null,
          makeEl('span', { textContent: '·' }),
          makeEl('span', { textContent: `Question ${session.index + 1} of ${total}` })
        ])
      ]));

      wrap.appendChild(makeEl('div', { className: 'runner-progress-track' }, [
        makeEl('div', { className: 'runner-progress-fill', style: `inline-size:${pct}%` })
      ]));

      const card = makeEl('article', { className: 'question-card' });
      card.appendChild(makeEl('div', { className: 'question-badges' }, renderMetaBadges(item.q, {
        showMultiHint: item.isMulti,
        requiredCount: item.requiredCount
      })));
      card.appendChild(makeEl('h2', { className: 'question-stem', textContent: item.q.question }));

      const optsList = makeEl('div', {
        className: 'options-list',
        role: item.isMulti ? 'group' : 'radiogroup',
        'aria-label': item.isMulti ? `Select ${item.requiredCount} answer options` : 'Answer options'
      });

      item.options.forEach((opt, displayIdx) => {
        const isSelected = item.selectedDisplayIndices.includes(displayIdx);
        const isCorrectOpt = item.correctDisplayIndices.includes(displayIdx);
        const cls = ['option-btn'];
        if (locked) {
          if (isCorrectOpt) cls.push('is-correct');
          else if (isSelected) cls.push('is-wrong');
        } else if (isSelected) {
          cls.push('is-selected');
        }

        const keyLetter = config.shuffleOptions ? (DEFAULT_OPTION_LETTERS[displayIdx] || String(displayIdx + 1)) : opt.origLetter;
        optsList.appendChild(makeEl('button', {
          type: 'button',
          className: cls.join(' '),
          role: item.isMulti ? 'checkbox' : 'radio',
          'aria-checked': String(isSelected),
          disabled: locked,
          onClick: () => toggleOption(item, displayIdx, isPractice)
        }, [
          makeEl('span', {
            className: `option-key${item.isMulti ? ' is-multi' : ''}`,
            textContent: keyLetter
          }),
          makeEl('span', { textContent: opt.text })
        ]));
      });
      card.appendChild(optsList);

      if (item.isMulti && !locked) {
        card.appendChild(makeEl('div', { className: 'multi-status-row' }, [
          makeEl('span', {
            textContent: `Selected ${item.selectedDisplayIndices.length} of ${item.requiredCount} required answers`
          }),
          isPractice ? makeEl('button', {
            type: 'button',
            className: 'btn btn-primary btn-sm',
            disabled: item.selectedDisplayIndices.length !== item.requiredCount,
            textContent: 'Check Answer',
            onClick: () => {
              item.confirmed = true;
              render();
            }
          }) : null
        ]));
      }

      if (locked) {
        const right = isItemCorrect(item);
        const correctLetters = item.correctDisplayIndices
          .map((dIdx) => config.shuffleOptions ? (DEFAULT_OPTION_LETTERS[dIdx] || String(dIdx + 1)) : item.options[dIdx].origLetter)
          .join(', ');
        const boxChildren = [
          makeEl('div', {
            className: 'explanation-title',
            textContent: right ? 'Correct!' : `Incorrect — Correct Answer${item.isMulti ? 's' : ''}: ${correctLetters}`
          }),
          renderExplanationContent(item.q.explanation),
          ...renderReferencesAndRelated(item.q),
          makeEl('div', { style: 'margin-block-start:0.65rem' }, [
            makeEl('button', {
              type: 'button',
              className: 'btn btn-sm',
              textContent: `Read Chapter ${String(item.q.chapter).padStart(2, '0')}`,
              onClick: () => openNav(`#chapter=${item.q.chapter}`)
            })
          ])
        ];
        card.appendChild(makeEl('div', { className: `explanation-box ${right ? 'is-correct' : 'is-wrong'}` }, boxChildren));
      }

      const maxKey = item.options.length;
      const leftFooter = makeEl('div', { className: 'runner-footer-group' }, [
        makeEl('button', {
          type: 'button',
          className: 'btn',
          disabled: session.index === 0,
          textContent: '← Prev',
          onClick: () => {
            session.index -= 1;
            render();
          }
        }),
        makeEl('span', { className: 'kbd-hint', textContent: `Keys: 1–${maxKey} select · Enter ${item.isMulti && isPractice && !locked ? 'check/next' : 'next'}` })
      ]);

      const rightFooter = makeEl('div', { className: 'runner-footer-group' });
      if (!isLast) {
        rightFooter.appendChild(makeEl('button', {
          type: 'button',
          className: 'btn btn-primary',
          disabled: isPractice && !item.confirmed,
          textContent: 'Next Question →',
          onClick: () => {
            session.index += 1;
            render();
          }
        }));
      }
      if (isLast || (!isPractice && answeredCount === total)) {
        rightFooter.appendChild(makeEl('button', {
          type: 'button',
          className: 'btn btn-primary',
          disabled: isPractice ? !item.confirmed : answeredCount === 0,
          textContent: isLast ? 'Finish & View Results' : `Submit Test (${answeredCount}/${total})`,
          onClick: async () => {
            if (!isPractice && (answeredCount < total || partialCount > 0)) {
              const parts = [];
              if (answeredCount < total) parts.push(`${total - answeredCount} unanswered`);
              if (partialCount > 0) parts.push(`${partialCount} incomplete multi-select`);
              const ok = await openConfirmDialog({
                title: 'Submit test now?',
                message: `You have ${parts.join(' and ')} question(s). They will be graded as incorrect.`,
                confirmLabel: 'Submit Anyway'
              });
              if (!ok) return;
            }
            finishSession();
          }
        }));
      }

      card.appendChild(makeEl('div', { className: 'runner-footer' }, [leftFooter, rightFooter]));
      wrap.appendChild(card);
      root.appendChild(wrap);
      return root;
    }

    function formatAnswerLines(q, indices) {
      if (!Array.isArray(indices) || indices.length === 0) return '(No answer selected)';
      return indices
        .filter((i) => i >= 0 && i < q.options.length)
        .map((i) => `${getOptionLetter(q, i)}. ${q.options[i]}`)
        .join('\n');
    }

    function renderResults() {
      const att = lastResult;
      if (!att) {
        subView = 'hub';
        return renderHub();
      }
      const st = statusForPct(att.pct, att.total);
      const missedIds = att.answers.filter((a) => !a.isCorrect).map((a) => a.questionId);
      const root = makeEl('div', { className: 'quiz-shell' });
      const wrap = makeEl('div', { className: 'runner-wrap' });

      wrap.appendChild(makeEl('section', { className: 'results-banner' }, [
        makeEl('div', {}, [
          makeEl('div', { className: 'hero-eyebrow', textContent: `${config.shortLabel} Results · ${att.scopeLabel}` }),
          makeEl('div', { className: `score-big status-${st.key}`, textContent: `${att.score} / ${att.total} (${att.pct}%)` }),
          makeEl('div', {
            className: 'kpi-meta',
            style: 'margin-block-start:0.4rem',
            textContent: `${st.label} · Completed in ${formatDuration(att.durationSec)} · ${formatDate(att.completedAt)}`
          })
        ]),
        makeEl('div', { className: 'runner-footer-group' }, [
          missedIds.length > 0 ? makeEl('button', {
            type: 'button',
            className: 'btn btn-danger-soft',
            textContent: `Retry Missed (${missedIds.length})`,
            onClick: () => openNav(`#${config.routePrefix}/retry?id=${encodeURIComponent(att.id)}`)
          }) : null,
          makeEl('button', {
            type: 'button',
            className: 'btn btn-primary',
            textContent: `Back to ${config.shortLabel}`,
            onClick: () => {
              subView = 'hub';
              render();
            }
          })
        ])
      ]));

      // Per-section breakdown
      const sectionMap = new Map();
      for (const ans of att.answers) {
        const q = bankById.get(ans.questionId);
        const mid = ans.moduleId || (q && q.moduleId);
        if (!mid) continue;
        const cur = sectionMap.get(mid) || { total: 0, correct: 0 };
        cur.total += 1;
        if (ans.isCorrect) cur.correct += 1;
        sectionMap.set(mid, cur);
      }
      if (sectionMap.size > 1) {
        const bCard = makeEl('div', { className: 'panel-card', style: 'margin-block-end:1.25rem' }, [
          makeEl('h3', { textContent: 'Breakdown by Section' })
        ]);
        const list = makeEl('div', { className: 'list-stack' });
        for (const [mid, data] of sectionMap.entries()) {
          const mpct = Math.round((data.correct / data.total) * 100);
          const mst = statusForPct(mpct, data.total);
          list.appendChild(makeEl('div', { className: 'list-row' }, [
            makeEl('div', { className: 'list-row-main' }, [
              makeEl('div', { className: 'list-row-title', textContent: getModuleTitle(mid) }),
              makeEl('div', { className: 'list-row-meta', textContent: `${data.correct} / ${data.total} correct (${mpct}%)` })
            ]),
            makeEl('div', { className: 'list-row-actions' }, [
              makeEl('span', { className: `status-pill status-${mst.key}`, textContent: mst.label }),
              makeEl('button', {
                type: 'button',
                className: 'btn btn-sm',
                textContent: 'Read Module',
                onClick: () => openNav(`#${mid}`)
              })
            ])
          ]));
        }
        bCard.appendChild(list);
        wrap.appendChild(bCard);
      }

      wrap.appendChild(makeEl('div', { className: 'quiz-section-title' }, [
        makeEl('span', { textContent: 'Answer Review' }),
        buildSegmentedToggle(reviewFilter, [
          { value: 'all', label: `All (${att.answers.length})` },
          { value: 'wrong', label: `Incorrect (${missedIds.length})` }
        ], (val) => { reviewFilter = val; render(); })
      ]));

      const visible = reviewFilter === 'wrong'
        ? att.answers.filter((a) => !a.isCorrect)
        : att.answers;

      if (visible.length === 0) {
        wrap.appendChild(makeEl('div', { className: 'muted-empty', textContent: 'No incorrect answers in this attempt!' }));
      } else {
        for (const ans of visible) {
          const q = bankById.get(ans.questionId);
          if (!q) continue;
          const selIndices = Array.isArray(ans.selectedIndices)
            ? ans.selectedIndices
            : (typeof ans.selectedIndex === 'number' && ans.selectedIndex >= 0 ? [ans.selectedIndex] : []);
          const rightIndices = getCorrectOrigIndices(q);
          const yourText = formatAnswerLines(q, selIndices);
          const rightText = formatAnswerLines(q, rightIndices);

          wrap.appendChild(makeEl('article', { className: `review-card ${ans.isCorrect ? 'is-correct' : 'is-wrong'}` }, [
            makeEl('div', { className: 'question-badges' }, [
              makeEl('span', { className: `status-pill ${ans.isCorrect ? 'status-strong' : 'status-weak'}`, textContent: ans.isCorrect ? 'Correct' : 'Incorrect' }),
              ...renderMetaBadges(q)
            ]),
            makeEl('h3', { className: 'review-stem', textContent: q.question }),
            makeEl('div', { className: 'review-answer-line' }, [
              makeEl('strong', { textContent: `Your answer${selIndices.length > 1 ? 's' : ''}: ` }),
              makeEl('span', { className: 'review-answer-text', textContent: yourText })
            ]),
            !ans.isCorrect ? makeEl('div', { className: 'review-answer-line' }, [
              makeEl('strong', { textContent: `Correct answer${rightIndices.length > 1 ? 's' : ''}: ` }),
              makeEl('span', { className: 'review-answer-text', textContent: rightText })
            ]) : null,
            makeEl('div', { className: 'review-explanation' }, [
              renderExplanationContent(q.explanation),
              ...renderReferencesAndRelated(q)
            ]),
            makeEl('div', { style: 'margin-block-start:0.65rem' }, [
              makeEl('button', {
                type: 'button',
                className: 'btn btn-sm',
                textContent: `Read Chapter ${String(q.chapter).padStart(2, '0')}`,
                onClick: () => openNav(`#chapter=${q.chapter}`)
              })
            ])
          ]));
        }
      }

      root.appendChild(wrap);
      return root;
    }

    function render() {
      if (!container) return;
      container.innerHTML = '';
      if (bank.length === 0) {
        container.appendChild(makeEl('div', { className: 'quiz-shell' }, [
          makeEl('div', { className: 'empty-state', textContent: config.emptyMessage })
        ]));
        return;
      }
      if (subView === 'runner' && session) container.appendChild(renderRunner());
      else if (subView === 'results' && lastResult) container.appendChild(renderResults());
      else container.appendChild(renderHub());
    }

    function handleRoute(hash) {
      const p = config.routePrefix;
      const base = `#${config.hubRoute || p}`;
      if (hash === base) {
        if (subView !== 'runner') subView = 'hub';
        render();
        return;
      }
      if (hash === `${base}/overall`) {
        startQuiz({
          mode: 'overall',
          scopeId: 'all',
          filter: 'all',
          length: ui.overallLength,
          feedbackMode: ui.overallFeedback,
          order: ui.overallOrder
        });
        return;
      }
      const secMatch = hash.match(new RegExp(`^#${p}/section/([\\w-]+)$`));
      if (secMatch) {
        startQuiz({ mode: 'section', scopeId: secMatch[1], filter: 'all', feedbackMode: 'practice', order: ui.sectionOrder });
        return;
      }
      const chMatch = hash.match(new RegExp(`^#${p}/chapter/(\\d+)$`));
      if (chMatch) {
        startQuiz({ mode: 'chapter', scopeId: Number(chMatch[1]), filter: 'all', feedbackMode: 'practice', order: ui.chapterOrder });
        return;
      }
      const wrongMatch = hash.match(new RegExp(`^#${p}/wrong/(overall|section|chapter)(?:/([\\w-]+))?$`));
      if (wrongMatch) {
        const scope = wrongMatch[1];
        const id = scope === 'overall' ? 'all' : scope === 'chapter' ? Number(wrongMatch[2]) : wrongMatch[2];
        startQuiz({ mode: scope, scopeId: id, filter: 'unresolved', feedbackMode: 'practice' });
        return;
      }
      const startMatch = hash.match(new RegExp(`^#${p}/start\\?(.*)$`));
      if (startMatch) {
        quizState = loadStore(config.storageKey);
        const params = new URLSearchParams(startMatch[1]);
        const mode = params.get('mode') || 'overall';
        const rawScope = params.get('scope') || 'all';
        const scopeId = mode === 'chapter' ? Number(rawScope) : rawScope;
        const filter = params.get('filter') || 'all';
        const length = params.get('length') || undefined;
        const feedbackMode = params.get('feedback') || 'practice';
        const order = params.get('order') || config.defaultOrder;
        const prioritizeWeak = params.get('weak') === '1';
        const domainId = params.get('domain');
        let specificIds;
        let customLabel = params.get('label') || undefined;

        if (domainId) {
          const bankType = config.instanceId === 'exam' ? 'exam' : 'quiz';
          const info = window.PMLEReport && typeof window.PMLEReport.getDomainSession === 'function'
            ? window.PMLEReport.getDomainSession(domainId, bankType, filter)
            : null;
          if (!info || info.ids.length === 0) {
            showToast('No matching questions found for this section.');
            subView = 'hub';
            render();
            return;
          }
          specificIds = info.ids;
          if (!customLabel) customLabel = info.label;
        }

        const started = startQuiz({
          mode,
          scopeId,
          filter,
          length,
          feedbackMode,
          prioritizeWeak,
          order,
          specificIds,
          customLabel
        });
        if (!started) {
          subView = 'hub';
          render();
        }
        return;
      }
      const reviewMatch = hash.match(new RegExp(`^#${p}/review\\?(.*)$`));
      if (reviewMatch) {
        quizState = loadStore(config.storageKey);
        const id = new URLSearchParams(reviewMatch[1]).get('id');
        const att = id ? quizState.attempts.find((a) => a.id === id) : null;
        if (att) {
          lastResult = att;
          reviewFilter = 'all';
          subView = 'results';
          render();
          window.scrollTo({ top: 0, behavior: 'auto' });
        } else {
          showToast('Saved attempt not found.');
          subView = 'hub';
          render();
        }
        return;
      }
      const retryMatch = hash.match(new RegExp(`^#${p}/retry\\?(.*)$`));
      if (retryMatch) {
        quizState = loadStore(config.storageKey);
        const id = new URLSearchParams(retryMatch[1]).get('id');
        const att = id ? quizState.attempts.find((a) => a.id === id) : null;
        const missedIds = att ? att.answers.filter((a) => !a.isCorrect).map((a) => a.questionId) : [];
        if (att && missedIds.length > 0) {
          const started = startQuiz({
            mode: att.mode,
            scopeId: att.scopeId,
            filter: 'unresolved',
            specificIds: missedIds,
            feedbackMode: 'practice',
            customLabel: `Missed from ${att.scopeLabel}`
          });
          if (!started) {
            subView = 'hub';
            render();
          }
        } else {
          showToast('No missed questions to retry for this attempt.');
          subView = 'hub';
          render();
        }
        return;
      }
      subView = 'hub';
      render();
    }

    function handleKeyDown(e) {
      if (!container || container.hidden || subView !== 'runner' || !session) return;
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA') return;
      const item = session.items[session.index];
      const isPractice = session.feedbackMode === 'practice';
      if (/^[1-5]$/.test(e.key) && !(isPractice && item.confirmed)) {
        const idx = Number(e.key) - 1;
        if (idx < item.options.length) {
          toggleOption(item, idx, isPractice);
        }
      } else if (e.key === 'Enter') {
        if (isPractice && item.isMulti && !item.confirmed && item.selectedDisplayIndices.length === item.requiredCount) {
          item.confirmed = true;
          render();
          return;
        }
        if (isPractice && !item.confirmed) return;
        if (session.index < session.items.length - 1) {
          session.index += 1;
          render();
        } else {
          finishSession();
        }
      }
    }

    function indexBank(items) {
      bank = Array.isArray(items) ? items : [];
      bankById = new Map(bank.map((q) => [q.id, q]));
      chapterCounts = new Map();
      moduleCounts = new Map();
      for (const q of bank) {
        chapterCounts.set(q.chapter, (chapterCounts.get(q.chapter) || 0) + 1);
        moduleCounts.set(q.moduleId, (moduleCounts.get(q.moduleId) || 0) + 1);
      }
    }

    function init(studyHubBridge) {
      hub = studyHubBridge;
      container = document.getElementById(config.containerId);
      indexBank(config.getBank());
      window.addEventListener('keydown', handleKeyDown);
      window.addEventListener('storage', (e) => {
        if (e.key === config.storageKey || e.key === null) {
          quizState = loadStore(config.storageKey);
          notifyChanged();
          // Avoid interrupting an active quiz runner; finishSession() merges on save.
          if (subView !== 'runner') {
            render();
          }
        }
      });
      notifyChanged();
      render();
    }

    return {
      init,
      refresh: render,
      handleRoute,
      startQuiz,
      getSummary,
      getCountForChapter,
      getCountForModule,
      getStateSnapshot,
      applyStateSnapshot,
      applyRemoteState
    };
  }

  window.PMLEQuiz = createQuizController({
    instanceId: 'quiz',
    containerId: 'quizzes-view',
    storageKey: 'pmle_quiz_state_v1',
    routePrefix: 'quiz',
    hubRoute: 'quizzes',
    shortLabel: 'Quiz',
    eyebrow: 'Practice & Diagnostics',
    title: 'PMLE Quizzes & Weak Areas',
    subtitle: (n, cov) => `${n} chapter-aligned study questions across ${cov}/73 chapters and 6 study sections. Track accuracy, find weak areas, and retry wrong answers at any scope.`,
    featuredEyebrow: 'Full Exam Mix',
    featuredTitle: 'Overall Chapters Test',
    featuredDesc: 'Shuffled mock test spanning all 73 chapters with optional weak-area weighting.',
    featuredBtnLabel: 'Start Overall Test',
    sectionCardTitle: 'Section-Wise Quiz',
    chapterCardTitle: 'Chapter-Wise Quiz',
    chapterDesc: 'Test your recall on any individual chapter (01–73), including the 10 exam scenarios in Ch. 73.',
    lengthOptions: ['10', '20', '30', '50', 'all'],
    defaultLength: '20',
    defaultOrder: 'shuffled',
    shuffleOptions: true,
    allowOrderToggle: false,
    showQuestionMeta: false,
    showReferences: false,
    richExplanations: false,
    resetTitle: 'Reset all quiz history?',
    resetMessage: 'This clears all saved Quizzes attempts, accuracy stats, and wrong-answer queues in this browser. Chapter checkmarks and Exam Bank history stay intact.',
    resetLabel: 'Reset Quiz Data',
    emptyMessage: 'No quiz questions loaded yet. Run `python3 build_site.py` to generate quiz_data/questions.js.',
    getBank: () => (Array.isArray(window.PMLE_QUIZ_BANK) ? window.PMLE_QUIZ_BANK : []),
    onStateChanged: (hub) => hub.onQuizStateChanged && hub.onQuizStateChanged()
  });

  window.PMLEExamBank = createQuizController({
    instanceId: 'exam',
    containerId: 'exam-bank-view',
    storageKey: 'pmle_exam_state_v1',
    routePrefix: 'exam-bank',
    hubRoute: 'exam-bank',
    shortLabel: 'Exam Bank',
    eyebrow: 'PDF Practice Question Bank',
    title: 'PMLE Exam Bank & Diagnostics',
    subtitle: (n, cov) => `${n} real-style exam questions across ${cov}/73 chapters and 6 study sections. Original A–D/E option order is preserved so explanations match option letters.`,
    featuredEyebrow: 'Full Mock Exam',
    featuredTitle: 'Overall Exam Bank Test',
    featuredDesc: 'Mock exam from the full PDF bank with a real-exam 65-question option, weak-area weighting, and full explanations.',
    featuredBtnLabel: 'Start Mock Exam',
    sectionCardTitle: 'Section-Wise Practice',
    chapterCardTitle: 'Chapter-Wise Practice',
    chapterDesc: 'Drill any covered chapter from the PDF exam bank. Includes multi-select and 5-option questions.',
    lengthOptions: ['10', '20', '30', '50', '65', 'all'],
    defaultLength: '65',
    defaultOrder: 'shuffled',
    shuffleOptions: false,
    allowOrderToggle: true,
    showQuestionMeta: true,
    showReferences: true,
    richExplanations: true,
    resetTitle: 'Reset all Exam Bank history?',
    resetMessage: 'This clears all saved Exam Bank attempts, accuracy stats, and wrong-answer queues in this browser. Chapter checkmarks and Quizzes history stay intact.',
    resetLabel: 'Reset Exam Bank Data',
    emptyMessage: 'No Exam Bank questions loaded yet. Ensure exam_questions/questions.js exists.',
    getBank: () => (Array.isArray(window.PMLE_EXAM_QUESTIONS) ? window.PMLE_EXAM_QUESTIONS : []),
    onStateChanged: (hub) => hub.onExamStateChanged && hub.onExamStateChanged()
  });

  window.PMLEQuizUtils = { showToast };
})();

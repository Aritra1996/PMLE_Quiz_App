(() => {
  const STORAGE_QUIZ_KEY = 'pmle_quiz_state_v1';
  const STORAGE_DONE_KEY = 'pmle_completed_chapters_v1';
  const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

  const defaultQuizState = () => ({
    version: 1,
    questionStats: {},
    attempts: []
  });

  function loadQuizState() {
    try {
      const raw = localStorage.getItem(STORAGE_QUIZ_KEY);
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

  function saveQuizState(qs) {
    localStorage.setItem(STORAGE_QUIZ_KEY, JSON.stringify(qs));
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

  let hub = null;
  let container = null;
  let bank = [];
  let bankById = new Map();
  let quizState = loadQuizState();
  let session = null; // Active quiz runner state
  let lastResult = null; // Completed attempt for review screen
  let reviewFilter = 'all'; // 'all' | 'wrong'
  let subView = 'hub'; // 'hub' | 'runner' | 'results'
  let toastTimer = null;

  // Hub UI selections (preserved across re-renders)
  const ui = {
    overallLength: '20',
    overallFeedback: 'exam',
    prioritizeWeak: false,
    sectionId: 'mod-1',
    sectionFeedback: 'practice',
    chapterNum: 1,
    chapterFeedback: 'practice',
    wrongFilter: 'unresolved', // 'unresolved' | 'ever_missed'
    wrongScope: 'overall', // 'overall' | 'section' | 'chapter'
    wrongSectionId: 'mod-1',
    wrongChapterNum: 1,
    wrongFeedback: 'practice'
  };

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
      const cancelBtn = makeEl('button', {
        type: 'button',
        className: 'btn',
        textContent: 'Cancel',
        onClick: () => dlg.close('cancel')
      });
      const okBtn = makeEl('button', {
        type: 'button',
        className: danger ? 'btn btn-danger-soft' : 'btn btn-primary',
        textContent: confirmLabel,
        onClick: () => dlg.close('confirm')
      });
      actions.appendChild(cancelBtn);
      actions.appendChild(okBtn);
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

  function getModules() {
    return hub ? hub.getModules() : [];
  }

  function getChapterTitle(chNum) {
    const pages = hub ? hub.getPages() : [];
    const found = pages.find((p) => p.number === chNum);
    return found ? found.title : `Chapter ${chNum}`;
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

  function matchesWrongFilter(qid, filter) {
    if (filter === 'unresolved') return isUnresolvedWrong(qid);
    if (filter === 'ever_missed') return isEverMissed(qid);
    return true;
  }

  function getScopedPool({ mode, scopeId, filter = 'all' }) {
    let pool = bank;
    if (mode === 'section') pool = bank.filter((q) => q.moduleId === scopeId);
    else if (mode === 'chapter') pool = bank.filter((q) => q.chapter === Number(scopeId));
    if (filter === 'unresolved') pool = pool.filter((q) => isUnresolvedWrong(q.id));
    else if (filter === 'ever_missed') pool = pool.filter((q) => isEverMissed(q.id));
    return pool;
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
      overallPct: stats.pct
    };
  }

  function getSectionStatsList() {
    return getModules().map((mod) => {
      const qs = bank.filter((q) => q.moduleId === mod.id);
      return { mod, stats: computeGroupStats(qs) };
    });
  }

  function getWeakChapters() {
    const chapterNums = Array.from(new Set(bank.map((q) => q.chapter))).sort((a, b) => a - b);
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
    // Give higher priority to unresolved wrong, then unseen, then low-accuracy modules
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
      // Randomized jitter so repeated tests stay varied
      return { q, score: Math.random() * weight };
    });
    weighted.sort((a, b) => b.score - a.score);
    return weighted.slice(0, count).map((w) => w.q);
  }

  function buildQuestionRunItems(rawQuestions) {
    return rawQuestions.map((q) => {
      const indexed = q.options.map((text, origIndex) => ({ text, origIndex }));
      const shuffled = shuffle(indexed);
      const correctDisplayIdx = shuffled.findIndex((o) => o.origIndex === q.answerIndex);
      return {
        q,
        options: shuffled,
        correctDisplayIdx,
        selectedDisplayIdx: null,
        confirmed: false
      };
    });
  }

  function startQuiz(config) {
    const {
      mode = 'overall',
      scopeId = 'all',
      filter = 'all',
      length = 'all',
      feedbackMode = null,
      prioritizeWeak = false,
      specificIds = null,
      customLabel = null
    } = config;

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
          : 'No quiz questions available for this selection.';
      showToast(msg);
      return false;
    }

    let picked;
    if (length !== 'all' && Number(length) > 0 && pool.length > Number(length)) {
      picked = prioritizeWeak
        ? selectWeightedQuestions(pool, Number(length))
        : shuffle(pool).slice(0, Number(length));
    } else {
      picked = shuffle(pool);
    }

    const defaultFeedback = (mode === 'overall' && filter === 'all') ? 'exam' : 'practice';
    let scopeLabel = customLabel || 'All 73 Chapters';
    if (!customLabel) {
      if (mode === 'section') scopeLabel = getModuleTitle(scopeId);
      else if (mode === 'chapter') scopeLabel = `Ch. ${String(scopeId).padStart(2, '0')} — ${getChapterTitle(Number(scopeId))}`;
    }

    session = {
      mode,
      scopeId,
      scopeLabel,
      filter,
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

  function recordAnswer(item) {
    const chosen = item.options[item.selectedDisplayIdx];
    const selectedOrigIdx = chosen ? chosen.origIndex : -1;
    const isCorrect = item.selectedDisplayIdx === item.correctDisplayIdx;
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
      lastSelected: selectedOrigIdx,
      lastAnsweredAt: new Date().toISOString(),
      streak: isCorrect ? prev.streak + 1 : 0
    };
    return {
      questionId: item.q.id,
      chapter: item.q.chapter,
      moduleId: item.q.moduleId,
      selectedIndex: selectedOrigIdx,
      correctIndex: item.q.answerIndex,
      isCorrect
    };
  }

  function finishSession() {
    if (!session || session.submitted) return;
    session.submitted = true;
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
      id: `att_${Date.now()}`,
      completedAt: new Date().toISOString(),
      mode: session.mode,
      scopeId: session.scopeId,
      scopeLabel: session.scopeLabel,
      filter: session.filter,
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
    saveQuizState(quizState);
    if (hub && hub.onQuizStateChanged) hub.onQuizStateChanged();

    lastResult = attempt;
    reviewFilter = 'all';
    session = null;
    subView = 'results';
    render();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function exportProgress() {
    const completed = hub ? hub.getCompletedChapters() : JSON.parse(localStorage.getItem(STORAGE_DONE_KEY) || '[]');
    const payload = {
      app: 'PMLE_Quiz_App',
      exportedAt: new Date().toISOString(),
      version: 1,
      completedChapters: completed,
      quizState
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
        if (!data || typeof data !== 'object' || !data.quizState) {
          throw new Error('Missing quizState field');
        }
        const qs = data.quizState;
        if (typeof qs.questionStats !== 'object' || !Array.isArray(qs.attempts)) {
          throw new Error('Invalid quizState structure');
        }
        quizState = {
          version: 1,
          questionStats: qs.questionStats,
          attempts: qs.attempts
        };
        saveQuizState(quizState);
        if (Array.isArray(data.completedChapters) && hub && hub.setCompletedChapters) {
          hub.setCompletedChapters(data.completedChapters);
        }
        if (hub && hub.onQuizStateChanged) hub.onQuizStateChanged();
        subView = 'hub';
        render();
        showToast('Progress imported successfully.');
      } catch (err) {
        showToast(`Import failed: ${err.message}`);
      }
    });
    input.click();
  }

  async function resetQuizData() {
    const confirmed = await openConfirmDialog({
      title: 'Reset all quiz history?',
      message: 'This clears all saved test attempts, accuracy stats, and wrong-answer queues in this browser. Chapter completion checkmarks will stay intact.',
      confirmLabel: 'Reset Quiz Data',
      danger: true
    });
    if (!confirmed) return;
    quizState = defaultQuizState();
    saveQuizState(quizState);
    if (hub && hub.onQuizStateChanged) hub.onQuizStateChanged();
    lastResult = null;
    session = null;
    subView = 'hub';
    render();
    showToast('Quiz data reset.');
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

  function renderHub() {
    const summary = getSummary();
    const overallStatus = statusForPct(summary.overallPct, summary.attempted);
    const root = makeEl('div', { className: 'quiz-shell' });

    // Header
    root.appendChild(makeEl('section', { className: 'quiz-header' }, [
      makeEl('div', {}, [
        makeEl('div', { className: 'hero-eyebrow', textContent: 'Practice & Diagnostics' }),
        makeEl('h1', { textContent: 'PMLE Quizzes & Weak Areas' }),
        makeEl('p', {
          className: 'quiz-header-sub',
          textContent: `${bank.length} exam-style questions across all 73 chapters and 6 study sections. Track accuracy, find weak areas, and retry wrong answers at any scope.`
        })
      ]),
      makeEl('button', {
        type: 'button',
        className: 'btn',
        textContent: '← Back to Study Hub',
        onClick: () => hub && hub.showLibraryView()
      })
    ]));

    // KPI Strip
    const kpiGrid = makeEl('section', { className: 'quiz-kpi-grid', 'aria-label': 'Quiz statistics' }, [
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
        makeEl('div', { className: 'kpi-meta', textContent: 'Saved in this browser' })
      ])
    ]);
    root.appendChild(kpiGrid);

    // Launchers
    root.appendChild(makeEl('h2', { className: 'quiz-section-title', textContent: 'Start a Test' }));
    const launchers = makeEl('section', { className: 'launcher-grid' });

    // 1. Overall Test Card
    const lenSelect = makeEl('select', {
      className: 'quiz-select',
      'aria-label': 'Number of questions',
      onChange: (e) => { ui.overallLength = e.target.value; }
    }, [
      { v: '10', l: '10 questions' },
      { v: '20', l: '20 questions' },
      { v: '30', l: '30 questions' },
      { v: '50', l: '50 questions' },
      { v: 'all', l: `All (${bank.length})` }
    ].map((o) => makeEl('option', { value: o.v, textContent: o.l, selected: ui.overallLength === o.v })));

    const weakCheck = makeEl('input', {
      type: 'checkbox',
      checked: ui.prioritizeWeak,
      onChange: (e) => { ui.prioritizeWeak = e.target.checked; }
    });

    launchers.appendChild(makeEl('article', { className: 'launcher-card is-featured' }, [
      makeEl('div', {}, [
        makeEl('div', { className: 'launcher-eyebrow', textContent: 'Full Exam Mix' }),
        makeEl('h3', { textContent: 'Overall Chapters Test' }),
        makeEl('p', { textContent: 'Shuffled mock test spanning all 73 chapters with optional weak-area weighting.' })
      ]),
      makeEl('div', { className: 'launcher-controls' }, [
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
        ]),
        makeEl('label', { className: 'check-row' }, [weakCheck, 'Prioritize weak sections & missed items']),
        makeEl('div', { className: 'launcher-actions' }, [
          makeEl('button', {
            type: 'button',
            className: 'btn btn-primary',
            textContent: 'Start Overall Test',
            onClick: () => startQuiz({
              mode: 'overall',
              scopeId: 'all',
              filter: 'all',
              length: ui.overallLength,
              feedbackMode: ui.overallFeedback,
              prioritizeWeak: ui.prioritizeWeak
            })
          })
        ])
      ])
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

    launchers.appendChild(makeEl('article', { className: 'launcher-card' }, [
      makeEl('div', {}, [
        makeEl('div', { className: 'launcher-eyebrow', textContent: '6 Study Sections' }),
        makeEl('h3', { textContent: 'Section-Wise Quiz' }),
        makeEl('p', { textContent: 'Focus on one of the 6 core PMLE modules from Foundations to BigQuery ML.' })
      ]),
      makeEl('div', { className: 'launcher-controls' }, [
        makeEl('div', { className: 'field-row' }, [secSelect]),
        makeEl('div', { className: 'field-row' }, [
          makeEl('span', { className: 'field-label', textContent: 'Mode' }),
          buildSegmentedToggle(ui.sectionFeedback, [
            { value: 'practice', label: 'Practice' },
            { value: 'exam', label: 'Exam' }
          ], (val) => { ui.sectionFeedback = val; render(); })
        ]),
        makeEl('div', { className: 'launcher-actions' }, [
          makeEl('button', {
            type: 'button',
            className: 'btn btn-primary',
            textContent: `Start Section (${selSecStats.totalQ})`,
            onClick: () => startQuiz({
              mode: 'section',
              scopeId: ui.sectionId,
              filter: 'all',
              feedbackMode: ui.sectionFeedback
            })
          }),
          makeEl('button', {
            type: 'button',
            className: 'btn btn-danger-soft',
            disabled: selSecStats.unresolvedWrong === 0,
            textContent: `Retry Wrong (${selSecStats.unresolvedWrong})`,
            onClick: () => startQuiz({
              mode: 'section',
              scopeId: ui.sectionId,
              filter: 'unresolved',
              feedbackMode: 'practice'
            })
          })
        ])
      ])
    ]));

    // 3. Chapter-wise Card
    const chapters = Array.from(new Set(bank.map((q) => q.chapter))).sort((a, b) => a - b);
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

    launchers.appendChild(makeEl('article', { className: 'launcher-card' }, [
      makeEl('div', {}, [
        makeEl('div', { className: 'launcher-eyebrow', textContent: 'Targeted Drill' }),
        makeEl('h3', { textContent: 'Chapter-Wise Quiz' }),
        makeEl('p', { textContent: 'Test your recall on any individual chapter (01–73), including the 10 exam scenarios in Ch. 73.' })
      ]),
      makeEl('div', { className: 'launcher-controls' }, [
        makeEl('div', { className: 'field-row' }, [chSelect]),
        makeEl('div', { className: 'field-row' }, [
          makeEl('span', { className: 'field-label', textContent: 'Mode' }),
          buildSegmentedToggle(ui.chapterFeedback, [
            { value: 'practice', label: 'Practice' },
            { value: 'exam', label: 'Exam' }
          ], (val) => { ui.chapterFeedback = val; render(); })
        ]),
        makeEl('div', { className: 'launcher-actions' }, [
          makeEl('button', {
            type: 'button',
            className: 'btn btn-primary',
            textContent: `Start Ch. ${String(ui.chapterNum).padStart(2, '0')} (${selChStats.totalQ})`,
            onClick: () => startQuiz({
              mode: 'chapter',
              scopeId: ui.chapterNum,
              filter: 'all',
              feedbackMode: ui.chapterFeedback
            })
          }),
          makeEl('button', {
            type: 'button',
            className: 'btn btn-danger-soft',
            disabled: selChStats.unresolvedWrong === 0,
            textContent: `Retry Wrong (${selChStats.unresolvedWrong})`,
            onClick: () => startQuiz({
              mode: 'chapter',
              scopeId: ui.chapterNum,
              filter: 'unresolved',
              feedbackMode: 'practice'
            })
          })
        ])
      ])
    ]));

    // 4. Wrong Answers Retry Card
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
        onClick: () => startQuiz({
          mode: ui.wrongScope,
          scopeId: wrongScopeId,
          filter: ui.wrongFilter,
          feedbackMode: ui.wrongFeedback
        })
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
      const card = makeEl('article', { className: `readiness-card status-${stats.status.key}` }, [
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
            textContent: 'Practice Section',
            onClick: () => startQuiz({ mode: 'section', scopeId: mod.id, filter: 'all', feedbackMode: 'practice' })
          }),
          stats.unresolvedWrong > 0 ? makeEl('button', {
            type: 'button',
            className: 'btn btn-danger-soft btn-sm',
            textContent: `Retry Wrong (${stats.unresolvedWrong})`,
            onClick: () => startQuiz({ mode: 'section', scopeId: mod.id, filter: 'unresolved', feedbackMode: 'practice' })
          }) : null,
          makeEl('button', {
            type: 'button',
            className: 'btn btn-sm',
            textContent: 'Read Module',
            onClick: () => hub && hub.showLibraryView(mod.id)
          })
        ])
      ]);
      rGrid.appendChild(card);
    }
    root.appendChild(rGrid);

    // Weak Chapters + Attempt History
    const split = makeEl('section', { className: 'analytics-split' });

    // Weak Chapters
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
          ? 'Complete a quiz to surface your weak chapters here.'
          : 'No weak chapters right now — great work!'
      }));
    } else {
      const list = makeEl('div', { className: 'list-stack' });
      for (const row of weakChapters.slice(0, 12)) {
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
              onClick: () => hub && hub.openChapterReader(row.chapter)
            }),
            makeEl('button', {
              type: 'button',
              className: row.stats.unresolvedWrong > 0 ? 'btn btn-danger-soft btn-sm' : 'btn btn-primary btn-sm',
              textContent: row.stats.unresolvedWrong > 0 ? `Retry (${row.stats.unresolvedWrong})` : 'Practice',
              onClick: () => startQuiz({
                mode: 'chapter',
                scopeId: row.chapter,
                filter: row.stats.unresolvedWrong > 0 ? 'unresolved' : 'all',
                feedbackMode: 'practice'
              })
            })
          ])
        ]));
      }
      weakCard.appendChild(list);
    }
    split.appendChild(weakCard);

    // Recent Attempts History
    const histCard = makeEl('div', { className: 'panel-card' }, [
      makeEl('h3', {}, [
        makeEl('span', { textContent: 'Recent Test Results' }),
        makeEl('span', { className: 'status-pill', textContent: `${quizState.attempts.length} saved` })
      ])
    ]);
    if (quizState.attempts.length === 0) {
      histCard.appendChild(makeEl('div', {
        className: 'muted-empty',
        textContent: 'Your completed quiz attempts will appear here with full answer review.'
      }));
    } else {
      const list = makeEl('div', { className: 'list-stack' });
      for (const att of quizState.attempts.slice(0, 10)) {
        const st = statusForPct(att.pct, att.total);
        const filterTag = att.filter && att.filter !== 'all' ? ` · ${att.filter === 'unresolved' ? 'Wrong Retry' : 'Ever Missed'}` : '';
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
              onClick: () => {
                lastResult = att;
                reviewFilter = 'all';
                subView = 'results';
                render();
                window.scrollTo({ top: 0, behavior: 'auto' });
              }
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
      makeEl('span', { textContent: 'Results are saved in browser localStorage. Export JSON to back up or move progress to another device.' }),
      makeEl('div', { className: 'data-bar-actions' }, [
        makeEl('button', { type: 'button', className: 'btn btn-sm', textContent: 'Export Progress JSON', onClick: exportProgress }),
        makeEl('button', { type: 'button', className: 'btn btn-sm', textContent: 'Import Progress JSON', onClick: triggerImport }),
        makeEl('button', { type: 'button', className: 'btn btn-danger-soft btn-sm', textContent: 'Reset Quiz Data', onClick: resetQuizData })
      ])
    ]));

    return root;
  }

  function renderRunner() {
    const item = session.items[session.index];
    const total = session.items.length;
    const isPractice = session.feedbackMode === 'practice';
    const isLast = session.index === total - 1;
    const answeredCount = session.items.filter((i) => i.selectedDisplayIdx !== null).length;
    const pct = Math.round(((session.index + 1) / total) * 100);

    const root = makeEl('div', { className: 'quiz-shell' });
    const wrap = makeEl('div', { className: 'runner-wrap' });

    wrap.appendChild(makeEl('div', { className: 'runner-topbar' }, [
      makeEl('button', {
        type: 'button',
        className: 'btn btn-sm',
        textContent: '← Exit Quiz',
        onClick: async () => {
          if (answeredCount > 0) {
            const ok = await openConfirmDialog({
              title: 'Exit current quiz?',
              message: `You have answered ${answeredCount} of ${total} questions. Exiting now will discard this attempt.`,
              confirmLabel: 'Exit Quiz',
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
        makeEl('span', { textContent: '·' }),
        makeEl('span', { textContent: `Question ${session.index + 1} of ${total}` })
      ])
    ]));

    wrap.appendChild(makeEl('div', { className: 'runner-progress-track' }, [
      makeEl('div', { className: 'runner-progress-fill', style: `inline-size:${pct}%` })
    ]));

    const card = makeEl('article', { className: 'question-card' });
    const badges = makeEl('div', { className: 'question-badges' }, [
      makeEl('span', { className: 'chapter-num', textContent: `CHAPTER ${String(item.q.chapter).padStart(2, '0')}` }),
      makeEl('span', { className: 'style-tag', textContent: getModuleTitle(item.q.moduleId) }),
      item.q.difficulty ? makeEl('span', { className: 'style-tag', textContent: item.q.difficulty }) : null
    ]);
    card.appendChild(badges);
    card.appendChild(makeEl('h2', { className: 'question-stem', textContent: item.q.question }));

    const optsList = makeEl('div', { className: 'options-list', role: 'radiogroup', 'aria-label': 'Answer options' });
    const locked = isPractice && item.confirmed;
    item.options.forEach((opt, displayIdx) => {
      const cls = ['option-btn'];
      if (locked) {
        if (displayIdx === item.correctDisplayIdx) cls.push('is-correct');
        else if (displayIdx === item.selectedDisplayIdx) cls.push('is-wrong');
      } else if (displayIdx === item.selectedDisplayIdx) {
        cls.push('is-selected');
      }

      optsList.appendChild(makeEl('button', {
        type: 'button',
        className: cls.join(' '),
        role: 'radio',
        'aria-checked': String(displayIdx === item.selectedDisplayIdx),
        disabled: locked,
        onClick: () => {
          item.selectedDisplayIdx = displayIdx;
          if (isPractice) item.confirmed = true;
          render();
        }
      }, [
        makeEl('span', { className: 'option-key', textContent: OPTION_LETTERS[displayIdx] }),
        makeEl('span', { textContent: opt.text })
      ]));
    });
    card.appendChild(optsList);

    if (locked) {
      const right = item.selectedDisplayIdx === item.correctDisplayIdx;
      card.appendChild(makeEl('div', { className: `explanation-box ${right ? 'is-correct' : 'is-wrong'}` }, [
        makeEl('div', { className: 'explanation-title', textContent: right ? 'Correct!' : `Incorrect — Correct Answer: ${OPTION_LETTERS[item.correctDisplayIdx]}` }),
        makeEl('div', { textContent: item.q.explanation }),
        makeEl('div', { style: 'margin-block-start:0.55rem' }, [
          makeEl('button', {
            type: 'button',
            className: 'btn btn-sm',
            textContent: `Read Chapter ${String(item.q.chapter).padStart(2, '0')}`,
            onClick: () => hub && hub.openChapterReader(item.q.chapter)
          })
        ])
      ]));
    }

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
      makeEl('span', { className: 'kbd-hint', textContent: 'Keys: 1–4 select · Enter next' })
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
          if (!isPractice && answeredCount < total) {
            const ok = await openConfirmDialog({
              title: 'Submit with unanswered questions?',
              message: `You answered ${answeredCount} of ${total} questions. Unanswered questions will be marked incorrect.`,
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
        makeEl('div', { className: 'hero-eyebrow', textContent: `Quiz Results · ${att.scopeLabel}` }),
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
          onClick: () => startQuiz({
            mode: att.mode,
            scopeId: att.scopeId,
            filter: 'unresolved',
            specificIds: missedIds,
            feedbackMode: 'practice',
            customLabel: `Missed from ${att.scopeLabel}`
          })
        }) : null,
        makeEl('button', {
          type: 'button',
          className: 'btn btn-primary',
          textContent: 'Back to Quiz Hub',
          onClick: () => {
            subView = 'hub';
            render();
          }
        })
      ])
    ]));

    // Per-section breakdown when more than 1 section was covered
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
              onClick: () => hub && hub.showLibraryView(mid)
            })
          ])
        ]));
      }
      bCard.appendChild(list);
      wrap.appendChild(bCard);
    }

    // Answer review filter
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
        const yourOpt = ans.selectedIndex >= 0 ? q.options[ans.selectedIndex] : '(No answer selected)';
        const rightOpt = q.options[q.answerIndex];
        wrap.appendChild(makeEl('article', { className: `review-card ${ans.isCorrect ? 'is-correct' : 'is-wrong'}` }, [
          makeEl('div', { className: 'question-badges' }, [
            makeEl('span', { className: `status-pill ${ans.isCorrect ? 'status-strong' : 'status-weak'}`, textContent: ans.isCorrect ? 'Correct' : 'Incorrect' }),
            makeEl('span', { className: 'chapter-num', textContent: `CHAPTER ${String(q.chapter).padStart(2, '0')}` })
          ]),
          makeEl('h3', { style: 'margin:0.4rem 0 0.55rem;font-size:0.98rem', textContent: q.question }),
          makeEl('div', { className: 'review-answer-line' }, [
            makeEl('strong', { textContent: 'Your answer: ' }),
            yourOpt
          ]),
          !ans.isCorrect ? makeEl('div', { className: 'review-answer-line' }, [
            makeEl('strong', { textContent: 'Correct answer: ' }),
            rightOpt
          ]) : null,
          makeEl('p', {
            style: 'margin:0.5rem 0 0.65rem;font-size:0.86rem;color:var(--text-muted);line-height:1.45',
            textContent: q.explanation
          }),
          makeEl('button', {
            type: 'button',
            className: 'btn btn-sm',
            textContent: `Read Chapter ${String(q.chapter).padStart(2, '0')}`,
            onClick: () => hub && hub.openChapterReader(q.chapter)
          })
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
        makeEl('div', {
          className: 'empty-state',
          textContent: 'No quiz questions loaded yet. Run `python3 build_site.py` to generate quiz_data/questions.js.'
        })
      ]));
      return;
    }
    if (subView === 'runner' && session) container.appendChild(renderRunner());
    else if (subView === 'results' && lastResult) container.appendChild(renderResults());
    else container.appendChild(renderHub());
  }

  function handleRoute(hash) {
    if (hash === '#quizzes') {
      if (subView !== 'runner') subView = 'hub';
      render();
      return;
    }
    if (hash === '#quiz/overall') {
      startQuiz({ mode: 'overall', scopeId: 'all', filter: 'all', length: ui.overallLength, feedbackMode: ui.overallFeedback });
      return;
    }
    const secMatch = hash.match(/^#quiz\/section\/([\w-]+)$/);
    if (secMatch) {
      startQuiz({ mode: 'section', scopeId: secMatch[1], filter: 'all', feedbackMode: 'practice' });
      return;
    }
    const chMatch = hash.match(/^#quiz\/chapter\/(\d+)$/);
    if (chMatch) {
      startQuiz({ mode: 'chapter', scopeId: Number(chMatch[1]), filter: 'all', feedbackMode: 'practice' });
      return;
    }
    const wrongMatch = hash.match(/^#quiz\/wrong\/(overall|section|chapter)(?:\/([\w-]+))?$/);
    if (wrongMatch) {
      const scope = wrongMatch[1];
      const id = scope === 'overall' ? 'all' : scope === 'chapter' ? Number(wrongMatch[2]) : wrongMatch[2];
      startQuiz({ mode: scope, scopeId: id, filter: 'unresolved', feedbackMode: 'practice' });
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
    if (['1', '2', '3', '4'].includes(e.key) && !(isPractice && item.confirmed)) {
      const idx = Number(e.key) - 1;
      if (idx < item.options.length) {
        item.selectedDisplayIdx = idx;
        if (isPractice) item.confirmed = true;
        render();
      }
    } else if (e.key === 'Enter') {
      if (isPractice && !item.confirmed) return;
      if (session.index < session.items.length - 1) {
        session.index += 1;
        render();
      } else {
        finishSession();
      }
    }
  }

  function init(studyHubBridge) {
    hub = studyHubBridge;
    container = document.getElementById('quizzes-view');
    bank = Array.isArray(window.PMLE_QUIZ_BANK) ? window.PMLE_QUIZ_BANK : [];
    bankById = new Map(bank.map((q) => [q.id, q]));
    window.addEventListener('keydown', handleKeyDown);
    if (hub && hub.onQuizStateChanged) hub.onQuizStateChanged();
    render();
  }

  window.PMLEQuiz = {
    init,
    refresh: render,
    handleRoute,
    startQuiz,
    getSummary
  };
})();

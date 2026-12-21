(() => {
  const STORAGE_PREFS_KEY = 'pmle_report_prefs_v1';
  const STORAGE_QUIZ_KEY = 'pmle_quiz_state_v1';
  const STORAGE_EXAM_KEY = 'pmle_exam_state_v1';
  const PRIOR_STRENGTH = 6;
  const PASS_BAR = 70;
  const LOGISTIC_SCALE = 7.5;
  const EXAM_SOURCE_WEIGHT = 1.5;

  const GRADE_META = {
    meets: { key: 'meets', label: 'Meets', rank: 3, prior: 0.84 },
    borderline: { key: 'borderline', label: 'Borderline', rank: 2, prior: 0.62 },
    dnm: { key: 'dnm', label: 'Does Not Meet', rank: 1, prior: 0.42 },
    untested: { key: 'untested', label: 'Not Tested', rank: 0, prior: 0.5 }
  };

  // Official Google Cloud PMLE Exam Guide sections (101% due to Google's rounding; normalized internally)
  const OFFICIAL_DOMAINS = [
    {
      id: 'dom-1',
      num: 1,
      title: 'Section 1: Architecting low-code AI solutions',
      shortTitle: 'Low-Code AI Solutions',
      weight: 13,
      defaultBaseline: 'dnm',
      chapters: [40, 41, 42, 43, 44, 45, 47, 52, 53, 66, 67, 69, 70, 71, 72]
    },
    {
      id: 'dom-2',
      num: 2,
      title: 'Section 2: Collaborating within and across teams to manage data and models',
      shortTitle: 'Data & Model Collaboration',
      weight: 16,
      defaultBaseline: 'dnm',
      chapters: [1, 23, 24, 25, 26, 27, 28, 30, 31, 32, 33, 48, 49, 54, 55, 68]
    },
    {
      id: 'dom-3',
      num: 3,
      title: 'Section 3: Scaling prototypes into ML models',
      shortTitle: 'Scaling Prototypes into ML',
      weight: 21,
      defaultBaseline: 'borderline',
      chapters: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 38, 50, 51, 73]
    },
    {
      id: 'dom-4',
      num: 4,
      title: 'Section 4: Serving and scaling models',
      shortTitle: 'Serving & Scaling Models',
      weight: 20,
      defaultBaseline: 'dnm',
      chapters: [18, 19, 29, 35, 39, 46, 56, 57, 58, 59, 60, 61, 65]
    },
    {
      id: 'dom-5',
      num: 5,
      title: 'Section 5: Automating and orchestrating ML pipelines',
      shortTitle: 'ML Pipeline Automation',
      weight: 18,
      defaultBaseline: 'borderline',
      chapters: [20, 36, 37, 62]
    },
    {
      id: 'dom-6',
      num: 6,
      title: 'Section 6: Monitoring AI solutions',
      shortTitle: 'Monitoring AI Solutions',
      weight: 13,
      defaultBaseline: 'dnm',
      chapters: [21, 22, 34, 63, 64]
    }
  ];

  const defaultBaselineGrades = () => {
    const out = {};
    for (const d of OFFICIAL_DOMAINS) out[d.id] = d.defaultBaseline;
    return out;
  };

  const defaultPrefs = () => ({
    version: 1,
    sourceMode: 'combined', // 'combined' | 'exam' | 'quiz'
    useBaselinePrior: true,
    domainSort: 'official', // 'official' | 'weakest' | 'weight'
    baseline: {
      date: '2026-09-26',
      result: 'Fail',
      label: '', // Optional local-only note (kept out of source code)
      grades: defaultBaselineGrades()
    }
  });

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(STORAGE_PREFS_KEY);
      if (!raw) return defaultPrefs();
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return defaultPrefs();
      const base = parsed.baseline && typeof parsed.baseline === 'object' ? parsed.baseline : {};
      const grades = { ...defaultBaselineGrades(), ...(base.grades && typeof base.grades === 'object' ? base.grades : {}) };
      for (const d of OFFICIAL_DOMAINS) {
        if (!['meets', 'borderline', 'dnm'].includes(grades[d.id])) {
          grades[d.id] = d.defaultBaseline;
        }
      }
      return {
        version: 1,
        sourceMode: ['combined', 'exam', 'quiz'].includes(parsed.sourceMode) ? parsed.sourceMode : 'combined',
        useBaselinePrior: typeof parsed.useBaselinePrior === 'boolean' ? parsed.useBaselinePrior : true,
        domainSort: ['official', 'weakest', 'weight'].includes(parsed.domainSort) ? parsed.domainSort : 'official',
        baseline: {
          date: typeof base.date === 'string' && base.date ? base.date : '2026-09-26',
          result: ['Fail', 'Pass'].includes(base.result) ? base.result : 'Fail',
          label: typeof base.label === 'string' ? base.label.slice(0, 80) : '',
          grades
        }
      };
    } catch {
      return defaultPrefs();
    }
  }

  function savePrefs(p) {
    localStorage.setItem(STORAGE_PREFS_KEY, JSON.stringify(p));
  }

  function loadBankState(key) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return { questionStats: {}, attempts: [] };
      const parsed = JSON.parse(raw);
      return {
        questionStats: parsed && typeof parsed.questionStats === 'object' ? parsed.questionStats : {},
        attempts: parsed && Array.isArray(parsed.attempts) ? parsed.attempts : []
      };
    } catch {
      return { questionStats: {}, attempts: [] };
    }
  }

  function gradeFromPct(pct, attempted) {
    if (!attempted) return GRADE_META.untested;
    if (pct >= 78) return GRADE_META.meets;
    if (pct >= 60) return GRADE_META.borderline;
    return GRADE_META.dnm;
  }

  function sampleConfidence(attempted) {
    if (attempted >= 25) return { key: 'solid', label: 'Solid' };
    if (attempted >= 10) return { key: 'moderate', label: 'Moderate' };
    if (attempted > 0) return { key: 'low', label: 'Low sample' };
    return { key: 'none', label: 'No data' };
  }

  function computePassProbability(weightedScorePct) {
    return Math.round((1 / (1 + Math.exp(-(weightedScorePct - PASS_BAR) / LOGISTIC_SCALE))) * 100);
  }

  function formatShortDate(isoOrDate) {
    if (!isoOrDate) return '—';
    try {
      const d = isoOrDate.length === 10 ? new Date(`${isoOrDate}T00:00:00`) : new Date(isoOrDate);
      return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return isoOrDate;
    }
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

  function makeSvgEl(tag, attrs = {}, children = []) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === undefined || v === null || v === false) continue;
      node.setAttribute(k, String(v));
    }
    for (const c of Array.isArray(children) ? children : [children]) {
      if (c) node.appendChild(c);
    }
    return node;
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

  function computeBankSubsetStats(questions, statsMap) {
    let attemptedQ = 0;
    let totalAttempts = 0;
    let totalCorrect = 0;
    let unresolvedWrong = 0;
    const wrongIds = [];
    const allIds = [];

    for (const q of questions) {
      allIds.push(q.id);
      const st = statsMap[q.id];
      if (!st) continue;
      if (st.attempts > 0) {
        attemptedQ += 1;
        totalAttempts += st.attempts;
        totalCorrect += st.correct;
      }
      if (st.lastResult === 'wrong') {
        unresolvedWrong += 1;
        wrongIds.push(q.id);
      }
    }

    const pct = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;
    return {
      totalQ: questions.length,
      attemptedQ,
      totalAttempts,
      totalCorrect,
      pct,
      unresolvedWrong,
      wrongIds,
      allIds
    };
  }

  function computeCombinedStats(quizBank, examBank, quizStats, examStats, sourceMode) {
    const qSt = computeBankSubsetStats(quizBank, quizStats);
    const eSt = computeBankSubsetStats(examBank, examStats);

    const includeQuiz = sourceMode === 'combined' || sourceMode === 'quiz';
    const includeExam = sourceMode === 'combined' || sourceMode === 'exam';
    const examMult = sourceMode === 'combined' ? EXAM_SOURCE_WEIGHT : 1;

    const weightedAttempts = (includeQuiz ? qSt.totalAttempts : 0) + (includeExam ? eSt.totalAttempts * examMult : 0);
    const weightedCorrect = (includeQuiz ? qSt.totalCorrect : 0) + (includeExam ? eSt.totalCorrect * examMult : 0);
    const attemptedQ = (includeQuiz ? qSt.attemptedQ : 0) + (includeExam ? eSt.attemptedQ : 0);
    const totalQ = (includeQuiz ? qSt.totalQ : 0) + (includeExam ? eSt.totalQ : 0);
    const unresolvedWrong = (includeQuiz ? qSt.unresolvedWrong : 0) + (includeExam ? eSt.unresolvedWrong : 0);
    const practicePct = weightedAttempts > 0 ? Math.round((weightedCorrect / weightedAttempts) * 100) : null;

    return {
      quiz: qSt,
      exam: eSt,
      attemptedQ,
      totalQ,
      weightedAttempts,
      weightedCorrect,
      unresolvedWrong,
      practicePct,
      confidence: sampleConfidence(attemptedQ),
      grade: gradeFromPct(practicePct ?? 0, weightedAttempts)
    };
  }

  function computeReportModel({
    pages,
    modules,
    completedSet,
    quizBank,
    examBank,
    quizState,
    examState,
    prefs
  }) {
    const quizStats = quizState.questionStats || {};
    const examStats = examState.questionStats || {};
    const totalWeight = OFFICIAL_DOMAINS.reduce((sum, d) => sum + d.weight, 0);

    let weightedSum = 0;
    let totalWeightedAttempts = 0;
    let totalAttemptedQ = 0;
    let totalAvailableQ = 0;
    let totalUnresolvedWrong = 0;
    let totalQuizDone = 0;
    let totalExamDone = 0;

    const domainReports = OFFICIAL_DOMAINS.map((dom) => {
      const chSet = new Set(dom.chapters);
      const qQs = quizBank.filter((q) => chSet.has(q.chapter));
      const eQs = examBank.filter((q) => chSet.has(q.chapter));
      const stats = computeCombinedStats(qQs, eQs, quizStats, examStats, prefs.sourceMode);

      const baselineKey = prefs.baseline?.grades?.[dom.id] || dom.defaultBaseline;
      const baselineMeta = GRADE_META[baselineKey] || GRADE_META.dnm;

      let effectiveRatio;
      let effectiveScorePct;
      let usingPrior = false;
      if (prefs.useBaselinePrior) {
        effectiveRatio = (stats.weightedCorrect + PRIOR_STRENGTH * baselineMeta.prior) / (stats.weightedAttempts + PRIOR_STRENGTH);
        effectiveScorePct = Math.round(effectiveRatio * 100);
        usingPrior = stats.weightedAttempts === 0;
      } else {
        effectiveRatio = stats.weightedAttempts > 0 ? stats.weightedCorrect / stats.weightedAttempts : 0;
        effectiveScorePct = stats.practicePct ?? 0;
      }

      const effectiveGrade = stats.weightedAttempts > 0
        ? gradeFromPct(stats.practicePct ?? 0, stats.weightedAttempts)
        : (prefs.useBaselinePrior ? GRADE_META.untested : GRADE_META.untested);

      const chaptersDone = dom.chapters.filter((ch) => completedSet.has(String(ch))).length;

      // Per-chapter rows inside this domain
      const chapterRows = dom.chapters.map((ch) => {
        const page = pages.find((p) => p.number === ch);
        const cq = qQs.filter((q) => q.chapter === ch);
        const ce = eQs.filter((q) => q.chapter === ch);
        const cStats = computeCombinedStats(cq, ce, quizStats, examStats, prefs.sourceMode);
        const cRatio = prefs.useBaselinePrior
          ? (cStats.weightedCorrect + 2 * baselineMeta.prior) / (cStats.weightedAttempts + 2)
          : (cStats.weightedAttempts > 0 ? cStats.weightedCorrect / cStats.weightedAttempts : 0);
        const cGap = Math.max(0, 80 - cRatio * 100);
        return {
          chapter: ch,
          title: page ? page.title : `Chapter ${ch}`,
          completed: completedSet.has(String(ch)),
          domainId: dom.id,
          domainWeight: dom.weight,
          stats: cStats,
          roiScore: (dom.weight / totalWeight) * cGap
        };
      });

      let delta = null;
      if (stats.weightedAttempts > 0) {
        const diff = effectiveGrade.rank - baselineMeta.rank;
        if (diff > 0) delta = { key: 'up', label: '↑ Upgraded' };
        else if (diff < 0) delta = { key: 'down', label: '↓ Dropped' };
        else delta = { key: 'same', label: '→ Same' };
      }

      const roiScore = (dom.weight / totalWeight) * Math.max(0, 80 - effectiveScorePct);

      weightedSum += dom.weight * effectiveRatio;
      totalWeightedAttempts += stats.weightedAttempts;
      totalAttemptedQ += stats.attemptedQ;
      totalAvailableQ += stats.totalQ;
      totalUnresolvedWrong += stats.unresolvedWrong;
      totalQuizDone += stats.quiz.attemptedQ;
      totalExamDone += stats.exam.attemptedQ;

      return {
        domain: dom,
        normalizedWeightPct: Math.round((dom.weight / totalWeight) * 1000) / 10,
        baseline: baselineMeta,
        stats,
        effectiveScorePct,
        usingPrior,
        effectiveGrade,
        delta,
        roiScore,
        chaptersDone,
        chaptersTotal: dom.chapters.length,
        chapterRows
      };
    });

    const weightedScorePct = totalWeight > 0 ? Math.round((weightedSum / totalWeight) * 1000) / 10 : 0;
    const passProbability = (totalWeightedAttempts === 0 && !prefs.useBaselinePrior)
      ? null
      : computePassProbability(weightedScorePct);

    const overallConfidence = totalAttemptedQ >= 80
      ? { key: 'solid', label: 'Reliable Estimate' }
      : totalAttemptedQ >= 25
        ? { key: 'moderate', label: 'Building Confidence' }
        : { key: 'low', label: 'Early Estimate' };

    const overallRawPct = totalWeightedAttempts > 0
      ? Math.round((domainReports.reduce((s, d) => s + d.stats.weightedCorrect, 0) / totalWeightedAttempts) * 100)
      : null;

    // Study Hub module summary (6 modules)
    const moduleReports = modules.map((mod) => {
      const mq = quizBank.filter((q) => q.moduleId === mod.id);
      const me = examBank.filter((q) => q.moduleId === mod.id);
      const stats = computeCombinedStats(mq, me, quizStats, examStats, prefs.sourceMode);
      const modPages = pages.filter((p) => p.number >= mod.min && p.number <= mod.max);
      const doneCount = modPages.filter((p) => completedSet.has(String(p.number))).length;
      return {
        mod,
        stats,
        chaptersDone: doneCount,
        chaptersTotal: modPages.length
      };
    });

    // Combined attempt timeline (last 20)
    const combinedAttempts = [];
    if (prefs.sourceMode !== 'exam') {
      for (const a of quizState.attempts || []) {
        combinedAttempts.push({ ...a, source: 'quiz', sourceLabel: 'Quiz' });
      }
    }
    if (prefs.sourceMode !== 'quiz') {
      for (const a of examState.attempts || []) {
        combinedAttempts.push({ ...a, source: 'exam', sourceLabel: 'Exam Bank' });
      }
    }
    combinedAttempts.sort((a, b) => String(a.completedAt).localeCompare(String(b.completedAt)));
    const recentAttempts = combinedAttempts.slice(-20);

    // Top ROI focus chapters (prioritize weak/untested chapters in high-weight DNM domains)
    const allChapters = domainReports.flatMap((d) => d.chapterRows);
    const focusChapters = allChapters
      .filter((c) => c.stats.totalQ > 0 && (c.stats.unresolvedWrong > 0 || c.stats.practicePct === null || c.stats.practicePct < 80))
      .sort((a, b) =>
        b.stats.unresolvedWrong - a.stats.unresolvedWrong ||
        b.roiScore - a.roiScore ||
        a.chapter - b.chapter
      )
      .slice(0, 6);

    const chaptersCompletedCount = pages.filter((p) => completedSet.has(String(p.number))).length;

    return {
      totalWeight,
      weightedScorePct,
      passProbability,
      overallConfidence,
      overallRawPct,
      totalAttemptedQ,
      totalAvailableQ,
      totalUnresolvedWrong,
      totalQuizDone,
      totalExamDone,
      chaptersCompletedCount,
      chaptersTotal: pages.length,
      domainReports,
      moduleReports,
      recentAttempts,
      focusChapters
    };
  }

  function renderGaugeSvg(probability, weightedScorePct) {
    const hasProb = typeof probability === 'number';
    const pct = hasProb ? Math.max(0, Math.min(100, probability)) : 0;
    const toneClass = !hasProb
      ? 'is-none'
      : pct >= 75
        ? 'is-strong'
        : pct >= 50
          ? 'is-mid'
          : 'is-weak';

    // Semi-circle arc radius 78 centered at (100, 96)
    const radius = 78;
    const arcLength = Math.PI * radius;
    const dashOffset = arcLength * (1 - pct / 100);
    const trackPath = `M ${100 - radius} 96 A ${radius} ${radius} 0 0 1 ${100 + radius} 96`;

    const svg = makeSvgEl('svg', {
      viewBox: '0 0 200 116',
      class: 'gauge-svg',
      role: 'img',
      'aria-label': hasProb
        ? `Estimated exam pass probability ${pct} percent`
        : 'Pass probability awaiting practice data'
    }, [
      makeSvgEl('path', { d: trackPath, class: 'gauge-track' }),
      hasProb ? makeSvgEl('path', {
        d: trackPath,
        class: `gauge-fill ${toneClass}`,
        'stroke-dasharray': `${arcLength}`,
        'stroke-dashoffset': `${dashOffset}`
      }) : null,
      makeSvgEl('text', { x: 100, y: 78, class: `gauge-value ${toneClass}`, 'text-anchor': 'middle' },
        document.createTextNode(hasProb ? `${pct}%` : '—')
      ),
      makeSvgEl('text', { x: 100, y: 98, class: 'gauge-sub', 'text-anchor': 'middle' },
        document.createTextNode(hasProb ? `Weighted score: ${weightedScorePct}%` : 'Practice to estimate')
      )
    ]);
    return svg;
  }

  function renderTrendSvg(attempts) {
    if (!attempts || attempts.length === 0) {
      return makeEl('div', {
        className: 'muted-empty',
        textContent: 'Complete tests in Quizzes or Exam Bank to plot your score trend here.'
      });
    }

    const W = 600;
    const H = 190;
    const padL = 36;
    const padR = 16;
    const padT = 18;
    const padB = 28;
    const innerW = W - padL - padR;
    const innerH = H - padT - padB;

    const xFor = (i) => attempts.length === 1 ? padL + innerW / 2 : padL + (i / (attempts.length - 1)) * innerW;
    const yFor = (pct) => padT + innerH * (1 - Math.max(0, Math.min(100, pct)) / 100);

    const children = [];
    for (const tick of [0, 50, 70, 100]) {
      const y = yFor(tick);
      children.push(makeSvgEl('line', {
        x1: padL,
        y1: y,
        x2: W - padR,
        y2: y,
        class: tick === 70 ? 'trend-pass-line' : 'trend-grid-line'
      }));
      children.push(makeSvgEl('text', {
        x: padL - 6,
        y: y + 4,
        class: 'trend-axis-label',
        'text-anchor': 'end'
      }, document.createTextNode(`${tick}%`)));
    }

    if (attempts.length > 1) {
      const pts = attempts.map((a, i) => `${xFor(i).toFixed(1)},${yFor(a.pct).toFixed(1)}`).join(' ');
      children.push(makeSvgEl('polyline', { points: pts, class: 'trend-line' }));
    }

    attempts.forEach((a, i) => {
      const cx = xFor(i);
      const cy = yFor(a.pct);
      const cls = a.source === 'exam' ? 'trend-dot is-exam' : 'trend-dot is-quiz';
      children.push(makeSvgEl('circle', { cx, cy, r: 4.5, class: cls }, [
        makeSvgEl('title', {}, document.createTextNode(`${a.sourceLabel}: ${a.scopeLabel} — ${a.pct}% (${a.score}/${a.total})`))
      ]));
    });

    children.push(makeSvgEl('text', {
      x: W - padR,
      y: yFor(70) - 5,
      class: 'trend-pass-label',
      'text-anchor': 'end'
    }, document.createTextNode('~70% est. pass')));

    return makeEl('div', { className: 'trend-wrap' }, [
      makeSvgEl('svg', {
        viewBox: `0 0 ${W} ${H}`,
        class: 'trend-svg',
        role: 'img',
        'aria-label': `Score trend across last ${attempts.length} attempts`
      }, children),
      makeEl('div', { className: 'trend-legend' }, [
        makeEl('span', { className: 'legend-item' }, [makeEl('span', { className: 'legend-dot is-quiz' }), 'Quizzes']),
        makeEl('span', { className: 'legend-item' }, [makeEl('span', { className: 'legend-dot is-exam' }), 'Exam Bank']),
        makeEl('span', { className: 'legend-item' }, [makeEl('span', { className: 'legend-dash' }), '~70% est. pass bar'])
      ])
    ]);
  }

  let hub = null;
  let container = null;
  let prefs = loadPrefs();

  function openBaselineEditor() {
    const dlg = makeEl('dialog', { className: 'quiz-dialog report-dialog' });
    dlg.appendChild(makeEl('h2', { textContent: 'Edit Official Exam Baseline' }));
    dlg.appendChild(makeEl('p', {
      textContent: 'Stored only in your browser localStorage (never committed to Git). Update after a retake or add a personal note.'
    }));

    const labelInput = makeEl('input', {
      type: 'text',
      className: 'search-input report-input',
      value: prefs.baseline.label || '',
      placeholder: 'Optional note or attempt ID (local only)'
    });
    const dateInput = makeEl('input', {
      type: 'date',
      className: 'search-input report-input',
      value: prefs.baseline.date || '2026-09-26'
    });
    const resultSelect = makeEl('select', { className: 'quiz-select' }, [
      makeEl('option', { value: 'Fail', textContent: 'Fail', selected: prefs.baseline.result === 'Fail' }),
      makeEl('option', { value: 'Pass', textContent: 'Pass', selected: prefs.baseline.result === 'Pass' })
    ]);

    const form = makeEl('div', { className: 'baseline-form' }, [
      makeEl('label', { className: 'baseline-field' }, [makeEl('span', { textContent: 'Label / ID (optional)' }), labelInput]),
      makeEl('div', { className: 'baseline-row-2' }, [
        makeEl('label', { className: 'baseline-field' }, [makeEl('span', { textContent: 'Exam Date' }), dateInput]),
        makeEl('label', { className: 'baseline-field' }, [makeEl('span', { textContent: 'Result' }), resultSelect])
      ])
    ]);

    const gradeSelects = {};
    for (const dom of OFFICIAL_DOMAINS) {
      const sel = makeEl('select', { className: 'quiz-select' }, [
        makeEl('option', { value: 'dnm', textContent: 'Does Not Meet', selected: prefs.baseline.grades[dom.id] === 'dnm' }),
        makeEl('option', { value: 'borderline', textContent: 'Borderline', selected: prefs.baseline.grades[dom.id] === 'borderline' }),
        makeEl('option', { value: 'meets', textContent: 'Meets', selected: prefs.baseline.grades[dom.id] === 'meets' })
      ]);
      gradeSelects[dom.id] = sel;
      form.appendChild(makeEl('label', { className: 'baseline-field' }, [
        makeEl('span', { textContent: `Sec ${dom.num}: ${dom.shortTitle} (~${dom.weight}%)` }),
        sel
      ]));
    }
    dlg.appendChild(form);

    const actions = makeEl('div', { className: 'dialog-actions', style: 'margin-block-start:1rem;flex-wrap:wrap' }, [
      makeEl('button', {
        type: 'button',
        className: 'btn btn-ghost',
        textContent: 'Reset Default',
        onClick: () => {
          const def = defaultPrefs().baseline;
          prefs.baseline = def;
          savePrefs(prefs);
          dlg.close('reset');
          render();
        }
      }),
      makeEl('button', { type: 'button', className: 'btn', textContent: 'Cancel', onClick: () => dlg.close('cancel') }),
      makeEl('button', {
        type: 'button',
        className: 'btn btn-primary',
        textContent: 'Save Baseline',
        onClick: () => {
          const nextGrades = {};
          for (const dom of OFFICIAL_DOMAINS) nextGrades[dom.id] = gradeSelects[dom.id].value;
          prefs.baseline = {
            label: labelInput.value.trim().slice(0, 80),
            date: dateInput.value || '2026-09-26',
            result: resultSelect.value === 'Pass' ? 'Pass' : 'Fail',
            grades: nextGrades
          };
          savePrefs(prefs);
          dlg.close('save');
          render();
        }
      })
    ]);
    dlg.appendChild(actions);
    dlg.addEventListener('close', () => dlg.remove());
    document.body.appendChild(dlg);
    dlg.showModal();
  }

  function launchDomainSession(bankType, ids, label, filter = 'all') {
    if (!hub || !ids || ids.length === 0) return;
    const ctrl = bankType === 'exam' ? window.PMLEExamBank : window.PMLEQuiz;
    if (!ctrl) return;
    const started = ctrl.startQuiz({
      mode: 'overall',
      scopeId: 'domain',
      filter,
      specificIds: ids,
      feedbackMode: 'practice',
      customLabel: label
    });
    if (started) {
      if (bankType === 'exam') hub.showExamBankView('#exam-bank');
      else hub.showQuizzesView('#quizzes');
    }
  }

  function launchChapter(bankType, chNum) {
    if (!hub) return;
    if (bankType === 'exam') hub.showExamBankView(`#exam-bank/chapter/${chNum}`);
    else hub.showQuizzesView(`#quiz/chapter/${chNum}`);
  }

  function render() {
    if (!container || !hub) return;
    const pages = hub.getPages();
    const modules = hub.getModules();
    const completedSet = new Set(hub.getCompletedChapters().map(String));
    const quizBank = Array.isArray(window.PMLE_QUIZ_BANK) ? window.PMLE_QUIZ_BANK : [];
    const examBank = Array.isArray(window.PMLE_EXAM_QUESTIONS) ? window.PMLE_EXAM_QUESTIONS : [];
    const quizState = window.PMLEQuiz ? window.PMLEQuiz.getStateSnapshot() : loadBankState(STORAGE_QUIZ_KEY);
    const examState = window.PMLEExamBank ? window.PMLEExamBank.getStateSnapshot() : loadBankState(STORAGE_EXAM_KEY);

    const model = computeReportModel({
      pages,
      modules,
      completedSet,
      quizBank,
      examBank,
      quizState,
      examState,
      prefs
    });

    container.innerHTML = '';
    const root = makeEl('div', { className: 'quiz-shell report-shell' });

    // Header
    root.appendChild(makeEl('section', { className: 'quiz-header' }, [
      makeEl('div', {}, [
        makeEl('div', { className: 'hero-eyebrow', textContent: 'Personal Exam Diagnostics' }),
        makeEl('h1', { textContent: 'PMLE Readiness & Progress Report' }),
        makeEl('p', {
          className: 'quiz-header-sub',
          textContent: `Tracks your progress across all ${model.chaptersTotal} chapters, ${quizBank.length} Quizzes, and ${examBank.length} Exam Bank questions — mapped directly to Google Cloud's 6 official PMLE exam sections.`
        })
      ]),
      makeEl('button', {
        type: 'button',
        className: 'btn',
        textContent: '← Back to Study Hub',
        onClick: () => hub.showLibraryView()
      })
    ]));

    // Controls Bar
    const priorCheck = makeEl('input', {
      type: 'checkbox',
      checked: prefs.useBaselinePrior,
      onChange: (e) => {
        prefs.useBaselinePrior = e.target.checked;
        savePrefs(prefs);
        render();
      }
    });

    root.appendChild(makeEl('section', { className: 'report-controls-bar' }, [
      makeEl('div', { className: 'field-row' }, [
        makeEl('span', { className: 'field-label', textContent: 'Score Source' }),
        buildSegmentedToggle(prefs.sourceMode, [
          { value: 'combined', label: 'Combined (Exam 1.5×)' },
          { value: 'exam', label: 'Exam Bank' },
          { value: 'quiz', label: 'Quizzes' }
        ], (val) => {
          prefs.sourceMode = val;
          savePrefs(prefs);
          render();
        })
      ]),
      makeEl('div', { className: 'report-controls-right' }, [
        makeEl('label', { className: 'check-row' }, [
          priorCheck,
          `Include ${formatShortDate(prefs.baseline.date)} baseline prior`
        ]),
        makeEl('button', {
          type: 'button',
          className: 'btn btn-sm',
          textContent: 'Edit Baseline',
          onClick: openBaselineEditor
        })
      ])
    ]));

    // Hero: Pass Probability Gauge + KPIs
    const baselineTag = prefs.baseline.label
      ? `${prefs.baseline.label} · ${formatShortDate(prefs.baseline.date)} · ${prefs.baseline.result}`
      : `Official Baseline: ${formatShortDate(prefs.baseline.date)} · ${prefs.baseline.result}`;

    const gaugeCard = makeEl('article', { className: 'report-gauge-card' }, [
      makeEl('div', { className: 'gauge-top' }, [
        makeEl('span', { className: 'kpi-label', textContent: 'Estimated Pass Probability' }),
        makeEl('span', {
          className: `status-pill ${model.overallConfidence.key === 'solid' ? 'status-strong' : model.overallConfidence.key === 'moderate' ? 'status-review' : 'status-weak'}`,
          textContent: model.overallConfidence.label
        })
      ]),
      renderGaugeSvg(model.passProbability, model.weightedScorePct),
      makeEl('div', { className: 'gauge-baseline-line', textContent: baselineTag }),
      makeEl('details', { className: 'formula-details' }, [
        makeEl('summary', { textContent: 'How this estimate is calculated' }),
        makeEl('p', {
          textContent: 'Each official section is weighted by Google Cloud\'s published share (13, 16, 21, 20, 18, 13; normalized by 101). Combined mode weights Exam Bank attempts 1.5× higher than Quizzes. When the baseline prior is enabled, each section starts with k=6 pseudo-questions (Does Not Meet = 42%, Borderline = 62%, Meets = 84%) that fade smoothly as you practice. Pass probability uses a logistic curve centered at an estimated ~70% passing bar. This is a study heuristic, not an official Google score.'
        })
      ])
    ]);

    const kpiGrid = makeEl('div', { className: 'report-kpi-grid' }, [
      makeEl('div', { className: 'kpi-card' }, [
        makeEl('div', { className: 'kpi-label', textContent: 'Chapters Completed' }),
        makeEl('div', { className: 'kpi-value', textContent: `${model.chaptersCompletedCount} / ${model.chaptersTotal}` }),
        makeEl('div', { className: 'kpi-meta', textContent: `${Math.round((model.chaptersCompletedCount / Math.max(1, model.chaptersTotal)) * 100)}% read` })
      ]),
      makeEl('div', { className: 'kpi-card' }, [
        makeEl('div', { className: 'kpi-label', textContent: 'Unique Qs Practiced' }),
        makeEl('div', { className: 'kpi-value', textContent: `${model.totalAttemptedQ} / ${model.totalAvailableQ}` }),
        makeEl('div', { className: 'kpi-meta', textContent: `Quiz: ${model.totalQuizDone} · Exam: ${model.totalExamDone}` })
      ]),
      makeEl('div', { className: 'kpi-card' }, [
        makeEl('div', { className: 'kpi-label', textContent: 'Practice Accuracy' }),
        makeEl('div', {
          className: `kpi-value ${model.overallRawPct === null ? '' : model.overallRawPct >= 78 ? 'is-strong' : model.overallRawPct >= 60 ? 'is-mid' : 'is-weak'}`,
          textContent: model.overallRawPct !== null ? `${model.overallRawPct}%` : '—'
        }),
        makeEl('div', { className: 'kpi-meta', textContent: prefs.sourceMode === 'combined' ? 'Exam 1.5× weighted' : prefs.sourceMode === 'exam' ? 'Exam Bank only' : 'Quizzes only' })
      ]),
      makeEl('div', { className: 'kpi-card' }, [
        makeEl('div', { className: 'kpi-label', textContent: 'Unresolved Wrong' }),
        makeEl('div', {
          className: `kpi-value ${model.totalUnresolvedWrong > 0 ? 'is-weak' : 'is-strong'}`,
          textContent: String(model.totalUnresolvedWrong)
        }),
        makeEl('div', { className: 'kpi-meta', textContent: model.totalUnresolvedWrong > 0 ? 'Ready to retry' : 'Queue clear' })
      ])
    ]);

    root.appendChild(makeEl('section', { className: 'report-hero' }, [gaugeCard, kpiGrid]));

    // Official 6-Section Breakdown
    const sortedDomains = model.domainReports.slice();
    if (prefs.domainSort === 'weakest') {
      sortedDomains.sort((a, b) => a.effectiveScorePct - b.effectiveScorePct || b.domain.weight - a.domain.weight);
    } else if (prefs.domainSort === 'weight') {
      sortedDomains.sort((a, b) => b.domain.weight - a.domain.weight || a.effectiveScorePct - b.effectiveScorePct);
    }

    root.appendChild(makeEl('div', { className: 'quiz-section-title' }, [
      makeEl('span', { textContent: 'Official PMLE Exam Sections (Baseline vs. Current)' }),
      buildSegmentedToggle(prefs.domainSort, [
        { value: 'official', label: '1–6' },
        { value: 'weakest', label: 'Weakest' },
        { value: 'weight', label: 'Weight' }
      ], (val) => {
        prefs.domainSort = val;
        savePrefs(prefs);
        render();
      })
    ]));

    const dGrid = makeEl('section', { className: 'domain-grid' });
    for (const d of sortedDomains) {
      const displayPct = d.stats.weightedAttempts > 0 ? d.stats.practicePct : (d.usingPrior ? d.effectiveScorePct : null);
      const barPct = displayPct ?? 0;
      const barTone = d.stats.weightedAttempts > 0
        ? (d.effectiveGrade.key === 'meets' ? 'status-strong' : d.effectiveGrade.key === 'borderline' ? 'status-review' : 'status-weak')
        : (d.usingPrior ? `grade-${d.baseline.key}` : '');

      const chapterListDetails = makeEl('details', { className: 'domain-chapters-details' }, [
        makeEl('summary', { textContent: `View ${d.chaptersTotal} mapped chapters (${d.chaptersDone}/${d.chaptersTotal} read)` }),
        makeEl('div', { className: 'list-stack', style: 'margin-block-start:0.55rem' }, d.chapterRows.map((row) => {
          const chGrade = gradeFromPct(row.stats.practicePct ?? 0, row.stats.weightedAttempts);
          return makeEl('div', { className: 'list-row' }, [
            makeEl('div', { className: 'list-row-main' }, [
              makeEl('div', {
                className: 'list-row-title',
                textContent: `Ch. ${String(row.chapter).padStart(2, '0')}: ${row.title}`
              }),
              makeEl('div', {
                className: 'list-row-meta',
                textContent: `${row.completed ? 'Read' : 'Unread'} · Q:${row.stats.quiz.attemptedQ}/${row.stats.quiz.totalQ} · E:${row.stats.exam.attemptedQ}/${row.stats.exam.totalQ}${row.stats.practicePct !== null ? ` · ${row.stats.practicePct}%` : ''}`
              })
            ]),
            makeEl('div', { className: 'list-row-actions' }, [
              makeEl('span', { className: `status-pill grade-${chGrade.key}`, textContent: chGrade.label }),
              makeEl('button', { type: 'button', className: 'btn btn-sm', textContent: 'Read', onClick: () => hub.openChapterReader(row.chapter) }),
              row.stats.quiz.totalQ > 0 ? makeEl('button', { type: 'button', className: 'btn btn-sm', textContent: 'Quiz', onClick: () => launchChapter('quiz', row.chapter) }) : null,
              row.stats.exam.totalQ > 0 ? makeEl('button', { type: 'button', className: 'btn btn-sm', textContent: 'Exam', onClick: () => launchChapter('exam', row.chapter) }) : null
            ])
          ]);
        }))
      ]);

      dGrid.appendChild(makeEl('article', { className: `domain-card grade-border-${d.stats.weightedAttempts > 0 ? d.effectiveGrade.key : d.baseline.key}` }, [
        makeEl('div', { className: 'domain-top' }, [
          makeEl('div', { className: 'domain-title-wrap' }, [
            makeEl('div', { className: 'domain-weight-line' }, [
              makeEl('span', { className: 'chapter-num', textContent: `~${d.domain.weight}% EXAM WEIGHT` }),
              d.delta ? makeEl('span', { className: `delta-pill delta-${d.delta.key}`, textContent: d.delta.label }) : null
            ]),
            makeEl('h3', { className: 'domain-title', textContent: d.domain.title })
          ])
        ]),
        makeEl('div', { className: 'grade-compare-row' }, [
          makeEl('span', { className: 'grade-compare-item' }, [
            makeEl('span', { className: 'grade-caption', textContent: 'Baseline:' }),
            makeEl('span', { className: `status-pill grade-${d.baseline.key}`, textContent: d.baseline.label })
          ]),
          makeEl('span', { className: 'grade-arrow', 'aria-hidden': 'true', textContent: '→' }),
          makeEl('span', { className: 'grade-compare-item' }, [
            makeEl('span', { className: 'grade-caption', textContent: 'Current:' }),
            makeEl('span', { className: `status-pill grade-${d.effectiveGrade.key}`, textContent: d.effectiveGrade.label })
          ]),
          makeEl('span', { className: 'sample-tag', textContent: d.stats.confidence.label })
        ]),
        makeEl('div', { className: 'meter-row' }, [
          makeEl('div', { className: 'meter-track' }, [
            makeEl('div', { className: `meter-fill ${barTone}`, style: `inline-size:${barPct}%` })
          ]),
          makeEl('span', {
            className: 'meter-pct',
            textContent: d.stats.practicePct !== null
              ? `${d.stats.practicePct}%`
              : (d.usingPrior ? `~${d.effectiveScorePct}%` : '—')
          })
        ]),
        makeEl('div', { className: 'readiness-meta' }, [
          makeEl('span', { textContent: `Quiz: ${d.stats.quiz.attemptedQ}/${d.stats.quiz.totalQ}${d.stats.quiz.totalAttempts ? ` (${d.stats.quiz.pct}%)` : ''}` }),
          makeEl('span', { textContent: `Exam Bank: ${d.stats.exam.attemptedQ}/${d.stats.exam.totalQ}${d.stats.exam.totalAttempts ? ` (${d.stats.exam.pct}%)` : ''}` }),
          makeEl('span', { textContent: `Wrong: ${d.stats.unresolvedWrong}` })
        ]),
        makeEl('div', { className: 'readiness-actions' }, [
          d.stats.exam.totalQ > 0 ? makeEl('button', {
            type: 'button',
            className: 'btn btn-primary btn-sm',
            textContent: `Practice Exam (${d.stats.exam.totalQ})`,
            onClick: () => launchDomainSession('exam', d.stats.exam.allIds, d.domain.shortTitle)
          }) : null,
          d.stats.quiz.totalQ > 0 ? makeEl('button', {
            type: 'button',
            className: 'btn btn-sm',
            textContent: `Practice Quiz (${d.stats.quiz.totalQ})`,
            onClick: () => launchDomainSession('quiz', d.stats.quiz.allIds, d.domain.shortTitle)
          }) : null,
          d.stats.exam.unresolvedWrong > 0 ? makeEl('button', {
            type: 'button',
            className: 'btn btn-danger-soft btn-sm',
            textContent: `Retry Exam Wrong (${d.stats.exam.unresolvedWrong})`,
            onClick: () => launchDomainSession('exam', d.stats.exam.wrongIds, `Missed · ${d.domain.shortTitle}`, 'unresolved')
          }) : null,
          d.stats.quiz.unresolvedWrong > 0 ? makeEl('button', {
            type: 'button',
            className: 'btn btn-danger-soft btn-sm',
            textContent: `Retry Quiz Wrong (${d.stats.quiz.unresolvedWrong})`,
            onClick: () => launchDomainSession('quiz', d.stats.quiz.wrongIds, `Missed · ${d.domain.shortTitle}`, 'unresolved')
          }) : null
        ]),
        chapterListDetails
      ]));
    }
    root.appendChild(dGrid);

    // Split 1: Highest-ROI Next Steps + Score Trend Chart
    const splitTop = makeEl('section', { className: 'analytics-split' });

    const roiCard = makeEl('div', { className: 'panel-card' }, [
      makeEl('h3', {}, [
        makeEl('span', { textContent: 'Highest-ROI Study Priorities' }),
        makeEl('span', { className: 'status-pill status-weak', textContent: `Top ${model.focusChapters.length}` })
      ])
    ]);
    if (model.focusChapters.length === 0) {
      roiCard.appendChild(makeEl('div', { className: 'muted-empty', textContent: 'All chapters are at 80%+ mastery — keep it sharp with full 65-question mock exams!' }));
    } else {
      roiCard.appendChild(makeEl('div', { className: 'list-stack' }, model.focusChapters.map((c) => makeEl('div', { className: 'list-row' }, [
        makeEl('div', { className: 'list-row-main' }, [
          makeEl('div', { className: 'list-row-title', textContent: `Ch. ${String(c.chapter).padStart(2, '0')}: ${c.title}` }),
          makeEl('div', {
            className: 'list-row-meta',
            textContent: `~${c.domainWeight}% section · ${c.stats.practicePct !== null ? `${c.stats.practicePct}% acc` : 'Untested'}${c.stats.unresolvedWrong ? ` · ${c.stats.unresolvedWrong} wrong` : ''}`
          })
        ]),
        makeEl('div', { className: 'list-row-actions' }, [
          makeEl('button', { type: 'button', className: 'btn btn-sm', textContent: 'Read', onClick: () => hub.openChapterReader(c.chapter) }),
          c.stats.exam.totalQ > 0 ? makeEl('button', { type: 'button', className: 'btn btn-primary btn-sm', textContent: 'Exam', onClick: () => launchChapter('exam', c.chapter) }) : null,
          c.stats.quiz.totalQ > 0 ? makeEl('button', { type: 'button', className: 'btn btn-sm', textContent: 'Quiz', onClick: () => launchChapter('quiz', c.chapter) }) : null
        ])
      ]))));
    }
    splitTop.appendChild(roiCard);

    const trendCard = makeEl('div', { className: 'panel-card' }, [
      makeEl('h3', {}, [
        makeEl('span', { textContent: 'Recent Score Trend' }),
        makeEl('span', { className: 'status-pill', textContent: `${model.recentAttempts.length} shown` })
      ]),
      renderTrendSvg(model.recentAttempts)
    ]);
    splitTop.appendChild(trendCard);
    root.appendChild(splitTop);

    // Split 2: Strong vs Weak Sections (Study Modules + Official Domains)
    const strongDomains = model.domainReports.filter((d) => d.stats.weightedAttempts > 0 && d.effectiveGrade.key === 'meets');
    const weakDomains = model.domainReports.filter((d) =>
      (d.stats.weightedAttempts > 0 && d.effectiveGrade.key !== 'meets') ||
      (d.stats.weightedAttempts === 0 && prefs.useBaselinePrior && d.baseline.key !== 'meets')
    );

    const splitSW = makeEl('section', { className: 'analytics-split' });
    const strongCard = makeEl('div', { className: 'panel-card' }, [
      makeEl('h3', {}, [
        makeEl('span', { textContent: 'Strong Official Sections (Meets)' }),
        makeEl('span', { className: 'status-pill grade-meets', textContent: String(strongDomains.length) })
      ])
    ]);
    if (strongDomains.length === 0) {
      strongCard.appendChild(makeEl('div', { className: 'muted-empty', textContent: 'No official sections at Meets (≥78%) yet. Keep practicing to flip Borderline and Does Not Meet sections green!' }));
    } else {
      strongCard.appendChild(makeEl('div', { className: 'list-stack' }, strongDomains.map((d) => makeEl('div', { className: 'list-row' }, [
        makeEl('div', { className: 'list-row-main' }, [
          makeEl('div', { className: 'list-row-title', textContent: d.domain.shortTitle }),
          makeEl('div', { className: 'list-row-meta', textContent: `~${d.domain.weight}% weight · ${d.stats.practicePct}% accuracy · ${d.stats.attemptedQ} Q practiced` })
        ]),
        makeEl('span', { className: 'status-pill grade-meets', textContent: 'Meets' })
      ]))));
    }
    splitSW.appendChild(strongCard);

    const weakCard = makeEl('div', { className: 'panel-card' }, [
      makeEl('h3', {}, [
        makeEl('span', { textContent: 'Needs Work (Borderline / Does Not Meet)' }),
        makeEl('span', { className: 'status-pill grade-dnm', textContent: String(weakDomains.length) })
      ])
    ]);
    if (weakDomains.length === 0) {
      weakCard.appendChild(makeEl('div', { className: 'muted-empty', textContent: 'Every section meets competency — ready for a full mock exam!' }));
    } else {
      weakCard.appendChild(makeEl('div', { className: 'list-stack' }, weakDomains.map((d) => {
        const g = d.stats.weightedAttempts > 0 ? d.effectiveGrade : d.baseline;
        return makeEl('div', { className: 'list-row' }, [
          makeEl('div', { className: 'list-row-main' }, [
            makeEl('div', { className: 'list-row-title', textContent: d.domain.shortTitle }),
            makeEl('div', {
              className: 'list-row-meta',
              textContent: `~${d.domain.weight}% weight · ${d.stats.practicePct !== null ? `${d.stats.practicePct}% practice` : 'Baseline only'}`
            })
          ]),
          makeEl('div', { className: 'list-row-actions' }, [
            makeEl('span', { className: `status-pill grade-${g.key}`, textContent: g.label }),
            d.stats.exam.totalQ > 0 ? makeEl('button', {
              type: 'button',
              className: 'btn btn-primary btn-sm',
              textContent: 'Practice',
              onClick: () => launchDomainSession('exam', d.stats.exam.allIds, d.domain.shortTitle)
            }) : null
          ])
        ]);
      })));
    }
    splitSW.appendChild(weakCard);
    root.appendChild(splitSW);

    // Study Hub Modules Overview (6 modules)
    root.appendChild(makeEl('h2', { className: 'quiz-section-title', textContent: 'Progress by Study Module (6 Modules)' }));
    const mGrid = makeEl('section', { className: 'readiness-grid' });
    for (const m of model.moduleReports) {
      const mGrade = gradeFromPct(m.stats.practicePct ?? 0, m.stats.weightedAttempts);
      mGrid.appendChild(makeEl('article', { className: `readiness-card grade-border-${mGrade.key}` }, [
        makeEl('div', { className: 'readiness-top' }, [
          makeEl('div', {}, [
            makeEl('div', { className: 'readiness-range', textContent: `CH ${String(m.mod.min).padStart(2, '0')}–${String(Math.min(m.mod.max, 73)).padStart(2, '0')} · ${m.chaptersDone}/${m.chaptersTotal} read` }),
            makeEl('h3', { className: 'readiness-title', textContent: m.mod.title })
          ]),
          makeEl('span', { className: `status-pill grade-${mGrade.key}`, textContent: mGrade.label })
        ]),
        makeEl('div', { className: 'meter-row' }, [
          makeEl('div', { className: 'meter-track' }, [
            makeEl('div', { className: `meter-fill grade-${mGrade.key}`, style: `inline-size:${m.stats.practicePct ?? 0}%` })
          ]),
          makeEl('span', { className: 'meter-pct', textContent: m.stats.practicePct !== null ? `${m.stats.practicePct}%` : '—' })
        ]),
        makeEl('div', { className: 'readiness-meta' }, [
          makeEl('span', { textContent: `Quiz: ${m.stats.quiz.attemptedQ}/${m.stats.quiz.totalQ}` }),
          makeEl('span', { textContent: `Exam Bank: ${m.stats.exam.attemptedQ}/${m.stats.exam.totalQ}` }),
          makeEl('span', { textContent: `Wrong: ${m.stats.unresolvedWrong}` })
        ])
      ]));
    }
    root.appendChild(mGrid);

    // Unified Backup Bar
    root.appendChild(makeEl('section', { className: 'data-bar' }, [
      makeEl('span', { textContent: 'All report preferences, baseline edits, chapter checkmarks, Quizzes, and Exam Bank progress are saved locally.' }),
      makeEl('div', { className: 'data-bar-actions' }, [
        makeEl('button', { type: 'button', className: 'btn btn-sm', textContent: 'Export Progress JSON', onClick: () => hub.exportAllProgress && hub.exportAllProgress() }),
        makeEl('button', {
          type: 'button',
          className: 'btn btn-sm',
          textContent: 'Import Progress JSON',
          onClick: () => {
            const input = makeEl('input', { type: 'file', accept: 'application/json,.json' });
            input.addEventListener('change', async () => {
              const file = input.files && input.files[0];
              if (!file) return;
              try {
                const msg = hub.importAllProgress(JSON.parse(await file.text()));
                if (window.PMLEQuizUtils) window.PMLEQuizUtils.showToast(msg);
              } catch (err) {
                if (window.PMLEQuizUtils) window.PMLEQuizUtils.showToast(`Import failed: ${err.message}`);
              }
            });
            input.click();
          }
        })
      ])
    ]));

    container.appendChild(root);
  }

  function init(studyHubBridge) {
    hub = studyHubBridge;
    container = document.getElementById('report-view');
    render();
  }

  window.PMLEReport = {
    init,
    refresh: render,
    getPrefsSnapshot: () => JSON.parse(JSON.stringify(prefs)),
    applyPrefsSnapshot: (next) => {
      if (!next || typeof next !== 'object') return false;
      savePrefs(next);
      prefs = loadPrefs();
      render();
      return true;
    },
    __test: {
      OFFICIAL_DOMAINS,
      computeReportModel,
      computePassProbability,
      gradeFromPct,
      defaultPrefs
    }
  };
})();

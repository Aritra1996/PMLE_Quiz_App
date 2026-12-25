// Firebase Auth (Google Sign-In) + Firestore Enterprise cross-device sync
// Zero-build ES module loaded directly from GitHub Pages via Google's official Firebase CDN.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js';
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile
} from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  writeBatch
} from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js';

const STORAGE_DONE_KEY = 'pmle_completed_chapters_v1';
const STORAGE_THEME_KEY = 'pmle_theme_v1';
const STORAGE_QUIZ_KEY = 'pmle_quiz_state_v1';
const STORAGE_EXAM_KEY = 'pmle_exam_state_v1';
const STORAGE_PREFS_KEY = 'pmle_report_prefs_v2';
const MAX_ATTEMPTS_CACHE = 200;
const BATCH_CHUNK_SIZE = 400;
const SYNTHETIC_EMAIL_DOMAIN = 'users.swift-folio-ng33w.firebaseapp.com';
const USERNAME_RE = /^[a-z0-9][a-z0-9._-]{1,22}[a-z0-9]$/;

const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write'
};

const DEFAULT_REPORT_PREFS = {
  version: 1,
  sourceMode: 'combined',
  useBaselinePrior: true,
  domainSort: 'official',
  baseline: {
    date: '2026-09-26',
    result: 'Fail',
    label: '',
    grades: {
      'dom-1': 'dnm',
      'dom-2': 'dnm',
      'dom-3': 'dnm',
      'dom-4': 'dnm',
      'dom-5': 'dnm',
      'dom-6': 'dnm'
    }
  }
};

// Pure normalization & idempotent merge helpers (aligned with firestore.rules)
function normalizeCompleted(arr) {
  const out = new Set();
  if (Array.isArray(arr)) {
    for (const item of arr) {
      const s = String(item).trim().slice(0, 16);
      if (s) out.add(s);
      if (out.size >= 200) break;
    }
  }
  return Array.from(out).sort((a, b) => {
    const na = Number(a);
    const nb = Number(b);
    if (!Number.isNaN(na) && !Number.isNaN(nb)) return na - nb;
    return a.localeCompare(b);
  });
}

function mergeCompleted(localArr, cloudArr) {
  return normalizeCompleted([...(Array.isArray(localArr) ? localArr : []), ...(Array.isArray(cloudArr) ? cloudArr : [])]);
}

function normalizeTheme(val) {
  return val === 'dark' ? 'dark' : 'light';
}

function normalizeEmail(val) {
  const s = typeof val === 'string' ? val.trim().slice(0, 320) : '';
  return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+[.][a-zA-Z]{2,}$/.test(s) ? s : '';
}

function normalizePhotoUrl(val) {
  const s = typeof val === 'string' ? val.trim().slice(0, 2048) : '';
  return /^https?:\/\//.test(s) ? s : '';
}

function normalizeDisplayName(val) {
  return typeof val === 'string' ? val.trim().slice(0, 120) : '';
}

function normalizeUsername(raw) {
  return typeof raw === 'string' ? raw.trim().toLowerCase() : '';
}

function validateUsername(raw) {
  const u = normalizeUsername(raw);
  if (!u) return { ok: false, error: 'Please enter a username.' };
  if (u.length < 3 || u.length > 24) return { ok: false, error: 'Username must be 3–24 characters.' };
  if (u.includes('..')) return { ok: false, error: 'Username cannot contain consecutive dots (..).' };
  if (!USERNAME_RE.test(u)) {
    return {
      ok: false,
      error: 'Use letters, numbers, dots (.), underscores (_), or hyphens (-), starting and ending with a letter or number.'
    };
  }
  return { ok: true, username: u };
}

function usernameToEmail(raw) {
  const v = validateUsername(raw);
  if (!v.ok) return null;
  return `${v.username}@${SYNTHETIC_EMAIL_DOMAIN}`;
}

function isUsernameEmail(email) {
  return typeof email === 'string' && email.toLowerCase().endsWith(`@${SYNTHETIC_EMAIL_DOMAIN}`);
}

function getAccountLabel(user) {
  if (!user) return '';
  if (isUsernameEmail(user.email)) {
    const handle = (user.displayName || user.email.split('@')[0] || '').trim();
    return handle ? `@${handle}` : 'Account';
  }
  return user.email || user.displayName || 'Google account';
}

function formatAuthError(err, mode = 'login') {
  const code = err && err.code ? err.code : '';
  if (code === 'auth/email-already-in-use') {
    return 'That username is already taken. Try logging in or pick another username.';
  }
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return 'Incorrect username or password.';
  }
  if (code === 'auth/weak-password') {
    return 'Password must be at least 6 characters.';
  }
  if (code === 'auth/operation-not-allowed') {
    return "Username/password sign-in isn't enabled yet in Firebase Console (Authentication → Sign-in method → Email/Password).";
  }
  if (code === 'auth/too-many-requests') {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Network error. Check your connection and try again.';
  }
  if (code === 'auth/invalid-email') {
    return 'Please enter a valid username (letters, numbers, ., _, -).';
  }
  const verb = mode === 'register' ? 'Registration' : 'Sign-in';
  return `${verb} failed: ${err && err.message ? err.message : String(err)}`;
}

function normalizeReportPrefs(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const base = src.baseline && typeof src.baseline === 'object' ? src.baseline : {};
  const grades = { ...DEFAULT_REPORT_PREFS.baseline.grades };
  if (base.grades && typeof base.grades === 'object') {
    for (const key of Object.keys(DEFAULT_REPORT_PREFS.baseline.grades)) {
      if (['meets', 'borderline', 'dnm'].includes(base.grades[key])) {
        grades[key] = base.grades[key];
      }
    }
  }
  const versionNum = Number(src.version);
  return {
    version: Number.isInteger(versionNum) && versionNum >= 1 && versionNum <= 10 ? versionNum : 1,
    sourceMode: ['combined', 'exam', 'quiz'].includes(src.sourceMode) ? src.sourceMode : 'combined',
    useBaselinePrior: typeof src.useBaselinePrior === 'boolean' ? src.useBaselinePrior : true,
    domainSort: ['official', 'weakest', 'weight'].includes(src.domainSort) ? src.domainSort : 'official',
    baseline: {
      date: typeof base.date === 'string' && base.date.trim() ? base.date.trim().slice(0, 32) : '2026-09-26',
      result: ['Fail', 'Pass'].includes(base.result) ? base.result : 'Fail',
      label: typeof base.label === 'string' ? base.label.slice(0, 80) : '',
      grades
    }
  };
}

function normalizeStatEntry(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const correct = Math.max(0, Math.round(Number(raw.correct) || 0));
  const wrong = Math.max(0, Math.round(Number(raw.wrong) || 0));
  const attempts = Math.max(correct + wrong, Math.max(0, Math.round(Number(raw.attempts) || 0)));
  const lastResult = raw.lastResult === 'correct' || raw.lastResult === 'wrong' ? raw.lastResult : null;
  const lastAnsweredAt = typeof raw.lastAnsweredAt === 'string' ? raw.lastAnsweredAt.slice(0, 40) : null;
  const streak = Math.max(0, Math.round(Number(raw.streak) || 0));
  let lastSelected = null;
  if (Array.isArray(raw.lastSelected)) {
    lastSelected = raw.lastSelected.map((n) => Math.round(Number(n))).filter((n) => Number.isFinite(n)).slice(0, 10);
  } else if (typeof raw.lastSelected === 'number' && Number.isFinite(raw.lastSelected)) {
    lastSelected = Math.round(raw.lastSelected);
  }
  return { attempts, correct, wrong, lastResult, lastSelected, lastAnsweredAt, streak };
}

function normalizeQuestionStats(raw) {
  const out = {};
  if (!raw || typeof raw !== 'object') return out;
  let count = 0;
  for (const [qid, val] of Object.entries(raw)) {
    if (count >= 1000) break;
    const clean = normalizeStatEntry(val);
    if (!clean) continue;
    out[String(qid).slice(0, 120)] = clean;
    count += 1;
  }
  return out;
}

function mergeQuestionStats(localStats, cloudStats) {
  const local = normalizeQuestionStats(localStats);
  const cloud = normalizeQuestionStats(cloudStats);
  const merged = {};
  const keys = new Set([...Object.keys(local), ...Object.keys(cloud)]);
  for (const k of keys) {
    if (Object.keys(merged).length >= 1000) break;
    const l = local[k];
    const c = cloud[k];
    if (l && !c) {
      merged[k] = l;
    } else if (c && !l) {
      merged[k] = c;
    } else {
      const tL = Date.parse(l.lastAnsweredAt || '') || 0;
      const tC = Date.parse(c.lastAnsweredAt || '') || 0;
      const newer = tL >= tC ? l : c;
      const correct = Math.max(l.correct, c.correct);
      const wrong = Math.max(l.wrong, c.wrong);
      const attempts = Math.max(Math.max(l.attempts, c.attempts), correct + wrong);
      merged[k] = {
        attempts,
        correct,
        wrong,
        lastResult: newer.lastResult,
        lastSelected: newer.lastSelected,
        lastAnsweredAt: newer.lastAnsweredAt,
        streak: newer.streak
      };
    }
  }
  return merged;
}

function sanitizeAttemptId(rawId, bankType) {
  const base = typeof rawId === 'string' && rawId.trim()
    ? rawId.trim().replace(/[\/#?%\s]+/g, '_')
    : `${bankType}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  return base.slice(0, 120);
}

function normalizeScopeId(scopeId) {
  if (typeof scopeId === 'number' && Number.isInteger(scopeId) && scopeId >= 0 && scopeId <= 9999) {
    return scopeId;
  }
  if (typeof scopeId === 'number' && Number.isFinite(scopeId)) {
    const r = Math.round(scopeId);
    if (r >= 0 && r <= 9999) return r;
  }
  return String(scopeId ?? 'all').slice(0, 64);
}

function normalizeAttemptForLocal(raw, bankType) {
  if (!raw || typeof raw !== 'object') return null;
  const total = Math.min(1000, Math.max(0, Math.round(Number(raw.total) || 0)));
  const score = Math.min(total, Math.max(0, Math.round(Number(raw.score) || 0)));
  const pct = Math.min(100, Math.max(0, Math.round(Number(raw.pct) || (total > 0 ? (score / total) * 100 : 0))));
  const durationSec = Math.min(604800, Math.max(0, Math.round(Number(raw.durationSec) || 0)));
  const completedAt = typeof raw.completedAt === 'string' && raw.completedAt.trim()
    ? raw.completedAt.trim().slice(0, 40)
    : new Date().toISOString();
  const answers = Array.isArray(raw.answers) ? raw.answers.slice(0, 500) : [];
  return {
    id: sanitizeAttemptId(raw.id, bankType),
    completedAt,
    mode: ['overall', 'section', 'chapter'].includes(raw.mode) ? raw.mode : 'overall',
    scopeId: normalizeScopeId(raw.scopeId),
    scopeLabel: typeof raw.scopeLabel === 'string' ? raw.scopeLabel.slice(0, 200) : '',
    filter: ['all', 'unresolved', 'ever_missed'].includes(raw.filter) ? raw.filter : 'all',
    order: ['shuffled', 'sequential'].includes(raw.order) ? raw.order : 'shuffled',
    feedbackMode: ['exam', 'practice'].includes(raw.feedbackMode) ? raw.feedbackMode : 'practice',
    score,
    total,
    pct,
    durationSec,
    answers
  };
}

function mergeAttempts(localAttempts, cloudAttempts, bankType) {
  const byId = new Map();
  for (const raw of [...(Array.isArray(cloudAttempts) ? cloudAttempts : []), ...(Array.isArray(localAttempts) ? localAttempts : [])]) {
    const clean = normalizeAttemptForLocal(raw, bankType);
    if (!clean) continue;
    if (!byId.has(clean.id)) {
      byId.set(clean.id, clean);
    }
  }
  return Array.from(byId.values())
    .sort((a, b) => (Date.parse(b.completedAt) || 0) - (Date.parse(a.completedAt) || 0))
    .slice(0, MAX_ATTEMPTS_CACHE);
}

function readJsonLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function stableJson(obj) {
  return JSON.stringify(obj);
}

function createCloudSync() {
  let auth = null;
  let db = null;
  let currentUser = null;
  let syncState = 'signed_out'; // 'signed_out' | 'signing_in' | 'syncing' | 'synced' | 'error'
  let lastSyncedAt = null;
  let lastError = null;
  let configError = null;
  let unsubs = [];
  let isMerging = false;
  let menuOpen = false;
  let cachedProfileCreatedAt = null;
  let dialogMode = 'login'; // 'login' | 'register'
  let dialogError = '';
  let dialogBusy = false;
  let showPassword = false;

  const ui = {
    slot: null,
    alert: null,
    alertMsg: null,
    alertActions: null,
    dialog: null
  };

  function isEmbedded() {
    try {
      return window.self !== window.top;
    } catch {
      return true;
    }
  }

  function standaloneUrl() {
    const u = new URL(window.location.href);
    if (u.hostname === '127.0.0.1') u.hostname = 'localhost';
    return u.toString();
  }

  function handleFirestoreError(error, operationType, path) {
    const u = auth ? auth.currentUser : null;
    const errInfo = {
      error: error instanceof Error ? error.message : String(error),
      operationType,
      path,
      authInfo: {
        userId: u ? u.uid : null,
        email: u ? u.email : null,
        emailVerified: u ? u.emailVerified : null,
        isAnonymous: u ? u.isAnonymous : null,
        tenantId: u ? u.tenantId : null,
        providerInfo: u && Array.isArray(u.providerData)
          ? u.providerData.map((p) => ({ providerId: p.providerId, email: p.email }))
          : []
      }
    };
    console.error('Firestore Error: ', JSON.stringify(errInfo));
    setStatus('error', errInfo.error);
    showAuthAlert(`Cloud sync error (${operationType}): ${errInfo.error}`, false);
    return new Error(JSON.stringify(errInfo));
  }

  function setStatus(nextState, errMsg = null) {
    syncState = nextState;
    lastError = errMsg;
    if (nextState === 'synced') {
      lastSyncedAt = new Date().toISOString();
    }
    renderAuthUI();
    updateStatusHints();
  }

  function updateStatusHints() {
    const hints = document.querySelectorAll('.sync-status-hint');
    let text = 'Local only — sign in to sync progress across devices.';
    if (currentUser) {
      const label = getAccountLabel(currentUser);
      if (syncState === 'syncing') text = `Syncing with ${label}…`;
      else if (syncState === 'error') text = 'Sync issue — changes stay saved locally in this browser.';
      else text = `Synced with ${label}.`;
    }
    for (const el of hints) {
      el.textContent = text;
    }
  }

  function showAuthAlert(message, showOpenInBrowser) {
    if (!ui.alert || !ui.alertMsg || !ui.alertActions) return;
    ui.alertMsg.textContent = message;
    ui.alertActions.innerHTML = '';
    if (showOpenInBrowser) {
      const link = document.createElement('a');
      link.href = standaloneUrl();
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.className = 'btn btn-primary btn-sm';
      link.textContent = 'Open in Browser to Sign In';
      ui.alertActions.appendChild(link);
    }
    const dismiss = document.createElement('button');
    dismiss.type = 'button';
    dismiss.className = 'btn btn-sm';
    dismiss.textContent = 'Dismiss';
    dismiss.addEventListener('click', hideAuthAlert);
    ui.alertActions.appendChild(dismiss);
    ui.alert.hidden = false;
  }

  function hideAuthAlert() {
    if (ui.alert) ui.alert.hidden = true;
  }

  function makeGoogleIcon() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('class', 'auth-google-icon');
    const paths = [
      ['#4285F4', 'M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.83z'],
      ['#34A853', 'M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.27v3.11A12 12 0 0 0 12 24z'],
      ['#FBBC05', 'M5.28 14.3a7.2 7.2 0 0 1 0-4.6V6.59H1.27a12 12 0 0 0 0 10.82l4.01-3.11z'],
      ['#EA4335', 'M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.59l4.01 3.11C6.23 6.86 8.88 4.75 12 4.75z']
    ];
    for (const [fill, d] of paths) {
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('fill', fill);
      p.setAttribute('d', d);
      svg.appendChild(p);
    }
    return svg;
  }

  function renderAuthUI() {
    if (!ui.slot) return;
    ui.slot.innerHTML = '';

    if (configError) {
      return;
    }

    if (!currentUser) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn auth-btn';
      btn.disabled = syncState === 'signing_in';
      const label = document.createElement('span');
      label.textContent = syncState === 'signing_in' ? 'Signing in…' : 'Sign in';
      btn.appendChild(label);
      btn.title = 'Sign in or register to sync progress across devices';
      btn.addEventListener('click', () => openAuthDialog('login'));
      ui.slot.appendChild(btn);
      return;
    }

    const dotClass = syncState === 'synced' ? 'is-synced' : syncState === 'syncing' ? 'is-syncing' : syncState === 'error' ? 'is-error' : '';
    const statusLabel = syncState === 'synced'
      ? 'Synced'
      : syncState === 'syncing'
        ? 'Syncing…'
        : syncState === 'error'
          ? 'Sync error'
          : 'Connected';

    const accountLabel = getAccountLabel(currentUser);
    const chipLabel = isUsernameEmail(currentUser.email)
      ? accountLabel
      : (currentUser.displayName || currentUser.email || 'Account').split(' ')[0];
    const avatarChar = isUsernameEmail(currentUser.email)
      ? accountLabel.replace(/^@/, '').charAt(0).toUpperCase() || 'U'
      : (currentUser.displayName || currentUser.email || 'U').charAt(0).toUpperCase();

    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'account-chip';
    chip.setAttribute('aria-haspopup', 'menu');
    chip.setAttribute('aria-expanded', String(menuOpen));
    chip.title = `${accountLabel} — ${statusLabel}`;

    const photo = normalizePhotoUrl(currentUser.photoURL);
    if (photo) {
      const img = document.createElement('img');
      img.src = photo;
      img.alt = '';
      img.className = 'account-avatar';
      img.referrerPolicy = 'no-referrer';
      chip.appendChild(img);
    } else {
      const initial = document.createElement('span');
      initial.className = 'account-avatar';
      initial.textContent = avatarChar;
      chip.appendChild(initial);
    }

    const nameSpan = document.createElement('span');
    nameSpan.className = 'account-name';
    nameSpan.textContent = chipLabel;
    chip.appendChild(nameSpan);

    const dot = document.createElement('span');
    dot.className = `sync-dot ${dotClass}`;
    dot.setAttribute('aria-hidden', 'true');
    chip.appendChild(dot);

    chip.addEventListener('click', (e) => {
      e.stopPropagation();
      menuOpen = !menuOpen;
      renderAuthUI();
    });
    ui.slot.appendChild(chip);

    const menu = document.createElement('div');
    menu.className = 'account-menu';
    menu.setAttribute('role', 'menu');
    menu.hidden = !menuOpen;
    menu.addEventListener('click', (e) => e.stopPropagation());

    const header = document.createElement('div');
    header.className = 'account-menu-header';
    const emailEl = document.createElement('div');
    emailEl.className = 'account-menu-email';
    emailEl.textContent = accountLabel || 'Signed in';
    const statusEl = document.createElement('div');
    statusEl.className = 'account-menu-status';
    const menuDot = document.createElement('span');
    menuDot.className = `sync-dot ${dotClass}`;
    statusEl.appendChild(menuDot);
    statusEl.appendChild(document.createTextNode(statusLabel));
    header.appendChild(emailEl);
    header.appendChild(statusEl);
    menu.appendChild(header);

    const syncBtn = document.createElement('button');
    syncBtn.type = 'button';
    syncBtn.className = 'account-menu-item';
    syncBtn.setAttribute('role', 'menuitem');
    syncBtn.textContent = 'Sync now';
    syncBtn.addEventListener('click', () => {
      menuOpen = false;
      renderAuthUI();
      if (currentUser) mergeAndAttachListeners(currentUser);
    });
    menu.appendChild(syncBtn);

    const signOutBtn = document.createElement('button');
    signOutBtn.type = 'button';
    signOutBtn.className = 'account-menu-item';
    signOutBtn.setAttribute('role', 'menuitem');
    signOutBtn.textContent = 'Sign out (keep local copy)';
    signOutBtn.addEventListener('click', () => {
      menuOpen = false;
      signOutUser({ clearLocal: false });
    });
    menu.appendChild(signOutBtn);

    const signOutClearBtn = document.createElement('button');
    signOutClearBtn.type = 'button';
    signOutClearBtn.className = 'account-menu-item is-danger';
    signOutClearBtn.setAttribute('role', 'menuitem');
    signOutClearBtn.textContent = 'Sign out & clear local data';
    signOutClearBtn.addEventListener('click', () => {
      menuOpen = false;
      signOutUser({ clearLocal: true });
    });
    menu.appendChild(signOutClearBtn);

    ui.slot.appendChild(menu);
  }

  function unsubscribeAll() {
    for (const u of unsubs) {
      try { u(); } catch { /* ignore */ }
    }
    unsubs = [];
  }

  function buildAttemptDoc(raw, bankType, uid) {
    const clean = normalizeAttemptForLocal(raw, bankType);
    if (!clean) return null;
    return {
      ownerId: uid,
      bankType,
      ...clean,
      updatedAt: serverTimestamp()
    };
  }

  function buildUserDoc(uid, user, mergedProfile, existingCreatedAt) {
    const rawName = user.displayName || (isUsernameEmail(user.email) ? user.email.split('@')[0] : '');
    return {
      uid,
      email: normalizeEmail(user.email),
      displayName: normalizeDisplayName(rawName),
      photoURL: normalizePhotoUrl(user.photoURL),
      theme: normalizeTheme(mergedProfile.theme),
      completedChapters: normalizeCompleted(mergedProfile.completedChapters),
      reportPrefs: normalizeReportPrefs(mergedProfile.reportPrefs),
      createdAt: existingCreatedAt || serverTimestamp(),
      updatedAt: serverTimestamp()
    };
  }

  async function commitAttemptsInChunks(uid, bankType, attemptsList) {
    for (let i = 0; i < attemptsList.length; i += BATCH_CHUNK_SIZE) {
      const chunk = attemptsList.slice(i, i + BATCH_CHUNK_SIZE);
      const batch = writeBatch(db);
      for (const att of chunk) {
        const docData = buildAttemptDoc(att, bankType, uid);
        if (!docData) continue;
        batch.set(doc(db, 'users', uid, 'attempts', docData.id), docData);
      }
      await batch.commit();
    }
  }

  function applyLocalStateFromCloud(profile, quizState, examState) {
    if (profile) {
      if (Array.isArray(profile.completedChapters) && window.PMLEStudyHub?.applyRemoteCompleted) {
        window.PMLEStudyHub.applyRemoteCompleted(profile.completedChapters);
      }
      if (profile.theme && window.PMLEStudyHub?.applyRemoteTheme) {
        window.PMLEStudyHub.applyRemoteTheme(profile.theme);
      }
      if (profile.reportPrefs && window.PMLEReport?.applyRemotePrefs) {
        window.PMLEReport.applyRemotePrefs(profile.reportPrefs);
      }
    }
    if (quizState && window.PMLEQuiz?.applyRemoteState) {
      window.PMLEQuiz.applyRemoteState(quizState);
    }
    if (examState && window.PMLEExamBank?.applyRemoteState) {
      window.PMLEExamBank.applyRemoteState(examState);
    }
  }

  async function mergeAndAttachListeners(user) {
    if (!user || !db) return;
    unsubscribeAll();
    isMerging = true;
    setStatus('syncing');
    const uid = user.uid;

    try {
      const userRef = doc(db, 'users', uid);
      const quizBankRef = doc(db, 'users', uid, 'banks', 'quiz');
      const examBankRef = doc(db, 'users', uid, 'banks', 'exam');
      const attemptsCol = collection(db, 'users', uid, 'attempts');
      const attemptsQuery = query(attemptsCol, orderBy('completedAt', 'desc'), limit(400));

      const [userSnap, quizSnap, examSnap, attemptsSnap] = await Promise.all([
        getDoc(userRef).catch((e) => { throw handleFirestoreError(e, OperationType.GET, `users/${uid}`); }),
        getDoc(quizBankRef).catch((e) => { throw handleFirestoreError(e, OperationType.GET, `users/${uid}/banks/quiz`); }),
        getDoc(examBankRef).catch((e) => { throw handleFirestoreError(e, OperationType.GET, `users/${uid}/banks/exam`); }),
        getDocs(attemptsQuery).catch((e) => { throw handleFirestoreError(e, OperationType.LIST, `users/${uid}/attempts`); })
      ]);

      // Read latest localStorage values
      const localCompleted = readJsonLocal(STORAGE_DONE_KEY, []);
      const localTheme = localStorage.getItem(STORAGE_THEME_KEY) || document.documentElement.getAttribute('data-theme') || 'light';
      const localPrefs = readJsonLocal(STORAGE_PREFS_KEY, DEFAULT_REPORT_PREFS);
      const localQuiz = readJsonLocal(STORAGE_QUIZ_KEY, { version: 1, questionStats: {}, attempts: [] });
      const localExam = readJsonLocal(STORAGE_EXAM_KEY, { version: 1, questionStats: {}, attempts: [] });

      const cloudUser = userSnap.exists() ? userSnap.data() : null;
      cachedProfileCreatedAt = cloudUser ? cloudUser.createdAt : null;

      const mergedProfile = {
        theme: cloudUser ? normalizeTheme(cloudUser.theme) : normalizeTheme(localTheme),
        completedChapters: mergeCompleted(localCompleted, cloudUser ? cloudUser.completedChapters : []),
        reportPrefs: cloudUser ? normalizeReportPrefs(cloudUser.reportPrefs) : normalizeReportPrefs(localPrefs)
      };

      const cloudQuizStats = quizSnap.exists() ? quizSnap.data().questionStats : {};
      const cloudExamStats = examSnap.exists() ? examSnap.data().questionStats : {};

      const cloudQuizAttempts = [];
      const cloudExamAttempts = [];
      const existingAttemptIds = new Set();
      attemptsSnap.forEach((d) => {
        const data = d.data();
        existingAttemptIds.add(d.id);
        if (data.bankType === 'exam') cloudExamAttempts.push(data);
        else cloudQuizAttempts.push(data);
      });

      const mergedQuizStats = mergeQuestionStats(localQuiz.questionStats, cloudQuizStats);
      const mergedExamStats = mergeQuestionStats(localExam.questionStats, cloudExamStats);
      const mergedQuizAttempts = mergeAttempts(localQuiz.attempts, cloudQuizAttempts, 'quiz');
      const mergedExamAttempts = mergeAttempts(localExam.attempts, cloudExamAttempts, 'exam');

      // Persist profile if missing or local had extra completed chapters
      const needsProfileWrite = !cloudUser
        || stableJson(normalizeCompleted(cloudUser.completedChapters)) !== stableJson(mergedProfile.completedChapters)
        || normalizeEmail(cloudUser.email) !== normalizeEmail(user.email)
        || normalizeDisplayName(cloudUser.displayName) !== normalizeDisplayName(user.displayName)
        || normalizePhotoUrl(cloudUser.photoURL) !== normalizePhotoUrl(user.photoURL);

      if (needsProfileWrite) {
        const profilePayload = buildUserDoc(uid, user, mergedProfile, cachedProfileCreatedAt);
        await setDoc(userRef, profilePayload).catch((e) => {
          throw handleFirestoreError(e, OperationType.WRITE, `users/${uid}`);
        });
        if (!cachedProfileCreatedAt) {
          const fresh = await getDoc(userRef).catch(() => null);
          if (fresh && fresh.exists()) cachedProfileCreatedAt = fresh.data().createdAt;
        }
      }

      // Persist bank stats if missing or merged differs from cloud
      if (!quizSnap.exists() || stableJson(normalizeQuestionStats(cloudQuizStats)) !== stableJson(mergedQuizStats)) {
        await setDoc(quizBankRef, {
          ownerId: uid,
          bankType: 'quiz',
          version: 1,
          questionStats: mergedQuizStats,
          updatedAt: serverTimestamp()
        }).catch((e) => { throw handleFirestoreError(e, OperationType.WRITE, `users/${uid}/banks/quiz`); });
      }

      if (!examSnap.exists() || stableJson(normalizeQuestionStats(cloudExamStats)) !== stableJson(mergedExamStats)) {
        await setDoc(examBankRef, {
          ownerId: uid,
          bankType: 'exam',
          version: 1,
          questionStats: mergedExamStats,
          updatedAt: serverTimestamp()
        }).catch((e) => { throw handleFirestoreError(e, OperationType.WRITE, `users/${uid}/banks/exam`); });
      }

      // Upload local-only attempts not yet in Firestore
      const missingQuizAttempts = mergedQuizAttempts.filter((a) => !existingAttemptIds.has(a.id));
      const missingExamAttempts = mergedExamAttempts.filter((a) => !existingAttemptIds.has(a.id));
      if (missingQuizAttempts.length > 0) {
        await commitAttemptsInChunks(uid, 'quiz', missingQuizAttempts).catch((e) => {
          throw handleFirestoreError(e, OperationType.WRITE, `users/${uid}/attempts`);
        });
      }
      if (missingExamAttempts.length > 0) {
        await commitAttemptsInChunks(uid, 'exam', missingExamAttempts).catch((e) => {
          throw handleFirestoreError(e, OperationType.WRITE, `users/${uid}/attempts`);
        });
      }

      // Apply merged state locally without triggering loopback writes
      applyLocalStateFromCloud(
        mergedProfile,
        { version: 1, questionStats: mergedQuizStats, attempts: mergedQuizAttempts },
        { version: 1, questionStats: mergedExamStats, attempts: mergedExamAttempts }
      );

      // Attach real-time listeners gated on authenticated uid
      if (!auth.currentUser || auth.currentUser.uid !== uid) return;

      unsubs.push(onSnapshot(
        userRef,
        (snap) => {
          if (!snap.exists()) return;
          const data = snap.data();
          if (data.createdAt) cachedProfileCreatedAt = data.createdAt;
          applyLocalStateFromCloud({
            completedChapters: normalizeCompleted(data.completedChapters),
            theme: normalizeTheme(data.theme),
            reportPrefs: normalizeReportPrefs(data.reportPrefs)
          }, null, null);
        },
        (err) => handleFirestoreError(err, OperationType.GET, `users/${uid}`)
      ));

      unsubs.push(onSnapshot(
        quizBankRef,
        (snap) => {
          if (!snap.exists()) return;
          const local = readJsonLocal(STORAGE_QUIZ_KEY, { version: 1, questionStats: {}, attempts: [] });
          const nextStats = normalizeQuestionStats(snap.data().questionStats);
          if (window.PMLEQuiz?.applyRemoteState) {
            window.PMLEQuiz.applyRemoteState({ version: 1, questionStats: nextStats, attempts: Array.isArray(local.attempts) ? local.attempts : [] });
          }
        },
        (err) => handleFirestoreError(err, OperationType.GET, `users/${uid}/banks/quiz`)
      ));

      unsubs.push(onSnapshot(
        examBankRef,
        (snap) => {
          if (!snap.exists()) return;
          const local = readJsonLocal(STORAGE_EXAM_KEY, { version: 1, questionStats: {}, attempts: [] });
          const nextStats = normalizeQuestionStats(snap.data().questionStats);
          if (window.PMLEExamBank?.applyRemoteState) {
            window.PMLEExamBank.applyRemoteState({ version: 1, questionStats: nextStats, attempts: Array.isArray(local.attempts) ? local.attempts : [] });
          }
        },
        (err) => handleFirestoreError(err, OperationType.GET, `users/${uid}/banks/exam`)
      ));

      unsubs.push(onSnapshot(
        attemptsQuery,
        (snap) => {
          const qAtts = [];
          const eAtts = [];
          snap.forEach((d) => {
            const data = d.data();
            const clean = normalizeAttemptForLocal(data, data.bankType === 'exam' ? 'exam' : 'quiz');
            if (!clean) return;
            if (data.bankType === 'exam') eAtts.push(clean);
            else qAtts.push(clean);
          });
          const localQ = readJsonLocal(STORAGE_QUIZ_KEY, { version: 1, questionStats: {}, attempts: [] });
          const localE = readJsonLocal(STORAGE_EXAM_KEY, { version: 1, questionStats: {}, attempts: [] });
          if (window.PMLEQuiz?.applyRemoteState) {
            window.PMLEQuiz.applyRemoteState({
              version: 1,
              questionStats: normalizeQuestionStats(localQ.questionStats),
              attempts: qAtts.slice(0, MAX_ATTEMPTS_CACHE)
            });
          }
          if (window.PMLEExamBank?.applyRemoteState) {
            window.PMLEExamBank.applyRemoteState({
              version: 1,
              questionStats: normalizeQuestionStats(localE.questionStats),
              attempts: eAtts.slice(0, MAX_ATTEMPTS_CACHE)
            });
          }
        },
        (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/attempts`)
      ));

      hideAuthAlert();
      setStatus('synced');
    } catch {
      // handleFirestoreError already logged and updated alert/status
    } finally {
      isMerging = false;
    }
  }

  function closeAuthDialog() {
    if (ui.dialog && ui.dialog.open) {
      ui.dialog.close();
    }
    dialogError = '';
    dialogBusy = false;
  }

  function openAuthDialog(mode = 'login') {
    dialogMode = mode === 'register' ? 'register' : 'login';
    dialogError = '';
    dialogBusy = false;
    showPassword = false;
    if (!ui.dialog) {
      signInWithGoogle();
      return;
    }
    renderAuthDialog();
    if (!ui.dialog.open) {
      ui.dialog.showModal();
    }
    const firstInput = ui.dialog.querySelector('#auth-username-input');
    if (firstInput) firstInput.focus();
  }

  function renderAuthDialog(preserveUsername = '', preservePassword = '', preserveConfirm = '') {
    const dlg = ui.dialog;
    if (!dlg) return;
    dlg.innerHTML = '';

    const isRegister = dialogMode === 'register';

    const header = document.createElement('div');
    header.className = 'auth-dialog-header';
    const title = document.createElement('h2');
    title.id = 'auth-dialog-title';
    title.textContent = isRegister ? 'Create account' : 'Sign in to sync progress';
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'auth-dialog-close';
    closeBtn.setAttribute('aria-label', 'Close sign-in dialog');
    closeBtn.textContent = '×';
    closeBtn.addEventListener('click', closeAuthDialog);
    header.appendChild(title);
    header.appendChild(closeBtn);
    dlg.appendChild(header);

    const tabs = document.createElement('div');
    tabs.className = 'auth-mode-tabs';
    tabs.setAttribute('role', 'tablist');
    for (const [m, text] of [['login', 'Log in'], ['register', 'Register']]) {
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.className = 'auth-mode-tab';
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-selected', String(dialogMode === m));
      tab.textContent = text;
      tab.disabled = dialogBusy;
      tab.addEventListener('click', () => {
        if (dialogMode === m) return;
        const curUser = dlg.querySelector('#auth-username-input')?.value || '';
        dialogMode = m;
        dialogError = '';
        renderAuthDialog(curUser, '', '');
      });
      tabs.appendChild(tab);
    }
    dlg.appendChild(tabs);

    const form = document.createElement('form');
    form.className = 'auth-form';
    form.noValidate = true;

    const userField = document.createElement('div');
    userField.className = 'auth-field';
    const userLabel = document.createElement('label');
    userLabel.htmlFor = 'auth-username-input';
    userLabel.textContent = 'Username';
    const userInput = document.createElement('input');
    userInput.id = 'auth-username-input';
    userInput.className = 'auth-input';
    userInput.type = 'text';
    userInput.name = 'username';
    userInput.autocomplete = 'username';
    userInput.autocapitalize = 'none';
    userInput.spellcheck = false;
    userInput.maxLength = 24;
    userInput.placeholder = isRegister ? 'e.g. aritra_96' : 'Enter your username';
    userInput.value = preserveUsername;
    userInput.disabled = dialogBusy;
    userField.appendChild(userLabel);
    userField.appendChild(userInput);
    if (isRegister) {
      const hint = document.createElement('div');
      hint.className = 'auth-field-hint';
      hint.textContent = '3–24 characters: letters, numbers, ., _, or -';
      userField.appendChild(hint);
    }
    form.appendChild(userField);

    const pwField = document.createElement('div');
    pwField.className = 'auth-field';
    const pwLabel = document.createElement('label');
    pwLabel.htmlFor = 'auth-password-input';
    pwLabel.textContent = 'Password';
    const pwWrap = document.createElement('div');
    pwWrap.className = 'auth-password-wrap';
    const pwInput = document.createElement('input');
    pwInput.id = 'auth-password-input';
    pwInput.className = 'auth-input';
    pwInput.type = showPassword ? 'text' : 'password';
    pwInput.name = 'password';
    pwInput.autocomplete = isRegister ? 'new-password' : 'current-password';
    pwInput.placeholder = isRegister ? 'At least 6 characters' : 'Enter your password';
    pwInput.value = preservePassword;
    pwInput.disabled = dialogBusy;
    const pwToggle = document.createElement('button');
    pwToggle.type = 'button';
    pwToggle.className = 'auth-pw-toggle';
    pwToggle.setAttribute('aria-label', showPassword ? 'Hide password' : 'Show password');
    pwToggle.textContent = showPassword ? 'Hide' : 'Show';
    pwToggle.addEventListener('click', () => {
      showPassword = !showPassword;
      pwInput.type = showPassword ? 'text' : 'password';
      const cInput = dlg.querySelector('#auth-confirm-input');
      if (cInput) cInput.type = showPassword ? 'text' : 'password';
      pwToggle.textContent = showPassword ? 'Hide' : 'Show';
      pwToggle.setAttribute('aria-label', showPassword ? 'Hide password' : 'Show password');
    });
    pwWrap.appendChild(pwInput);
    pwWrap.appendChild(pwToggle);
    pwField.appendChild(pwLabel);
    pwField.appendChild(pwWrap);
    form.appendChild(pwField);

    let confirmInput = null;
    if (isRegister) {
      const cField = document.createElement('div');
      cField.className = 'auth-field';
      const cLabel = document.createElement('label');
      cLabel.htmlFor = 'auth-confirm-input';
      cLabel.textContent = 'Confirm password';
      confirmInput = document.createElement('input');
      confirmInput.id = 'auth-confirm-input';
      confirmInput.className = 'auth-input';
      confirmInput.type = showPassword ? 'text' : 'password';
      confirmInput.name = 'confirmPassword';
      confirmInput.autocomplete = 'new-password';
      confirmInput.placeholder = 'Re-enter your password';
      confirmInput.value = preserveConfirm;
      confirmInput.disabled = dialogBusy;
      cField.appendChild(cLabel);
      cField.appendChild(confirmInput);
      form.appendChild(cField);

      const note = document.createElement('div');
      note.className = 'auth-form-note';
      note.textContent = "No email required. Please remember your password — automatic password reset isn't available.";
      form.appendChild(note);
    }

    if (dialogError) {
      const errBox = document.createElement('div');
      errBox.className = 'auth-form-error';
      errBox.setAttribute('role', 'alert');
      errBox.textContent = dialogError;
      form.appendChild(errBox);
    }

    const submitBtn = document.createElement('button');
    submitBtn.type = 'submit';
    submitBtn.className = 'btn btn-primary auth-submit-btn';
    submitBtn.disabled = dialogBusy;
    submitBtn.textContent = dialogBusy
      ? (isRegister ? 'Creating account…' : 'Logging in…')
      : (isRegister ? 'Create account' : 'Log in');
    form.appendChild(submitBtn);

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (dialogBusy) return;
      const uVal = userInput.value;
      const pVal = pwInput.value;
      const cVal = confirmInput ? confirmInput.value : '';
      if (isRegister) {
        await registerWithUsername(uVal, pVal, cVal);
      } else {
        await signInWithUsername(uVal, pVal);
      }
    });

    dlg.appendChild(form);

    const divider = document.createElement('div');
    divider.className = 'auth-divider';
    divider.innerHTML = '<span>or</span>';
    dlg.appendChild(divider);

    const googleBtn = document.createElement('button');
    googleBtn.type = 'button';
    googleBtn.className = 'btn auth-btn auth-google-full';
    googleBtn.disabled = dialogBusy;
    googleBtn.appendChild(makeGoogleIcon());
    const gLabel = document.createElement('span');
    gLabel.textContent = 'Continue with Google';
    googleBtn.appendChild(gLabel);
    googleBtn.addEventListener('click', () => {
      signInWithGoogle();
    });
    dlg.appendChild(googleBtn);
  }

  async function registerWithUsername(rawUsername, password, confirmPassword) {
    if (!auth) return false;
    const v = validateUsername(rawUsername);
    if (!v.ok) {
      dialogError = v.error;
      renderAuthDialog(rawUsername, password, confirmPassword);
      return false;
    }
    if (!password || password.length < 6) {
      dialogError = 'Password must be at least 6 characters.';
      renderAuthDialog(rawUsername, password, confirmPassword);
      return false;
    }
    if (password !== confirmPassword) {
      dialogError = 'Passwords do not match.';
      renderAuthDialog(rawUsername, password, confirmPassword);
      return false;
    }
    const email = `${v.username}@${SYNTHETIC_EMAIL_DOMAIN}`;
    hideAuthAlert();
    dialogError = '';
    dialogBusy = true;
    renderAuthDialog(rawUsername, password, confirmPassword);
    setStatus('signing_in');
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      try {
        await updateProfile(cred.user, { displayName: v.username });
      } catch {
        // Non-fatal; buildUserDoc falls back to the username extracted from synthetic email.
      }
      closeAuthDialog();
      return true;
    } catch (err) {
      dialogBusy = false;
      dialogError = formatAuthError(err, 'register');
      renderAuthDialog(rawUsername, password, confirmPassword);
      setStatus('signed_out', dialogError);
      return false;
    }
  }

  async function signInWithUsername(rawUsername, password) {
    if (!auth) return false;
    const v = validateUsername(rawUsername);
    if (!v.ok) {
      dialogError = v.error;
      renderAuthDialog(rawUsername, password);
      return false;
    }
    if (!password) {
      dialogError = 'Please enter your password.';
      renderAuthDialog(rawUsername, password);
      return false;
    }
    const email = `${v.username}@${SYNTHETIC_EMAIL_DOMAIN}`;
    hideAuthAlert();
    dialogError = '';
    dialogBusy = true;
    renderAuthDialog(rawUsername, password);
    setStatus('signing_in');
    try {
      await signInWithEmailAndPassword(auth, email, password);
      closeAuthDialog();
      return true;
    } catch (err) {
      dialogBusy = false;
      dialogError = formatAuthError(err, 'login');
      renderAuthDialog(rawUsername, password);
      setStatus('signed_out', dialogError);
      return false;
    }
  }

  async function signInWithGoogle() {
    if (!auth) return;
    if (window.location.hostname === '127.0.0.1') {
      const u = new URL(window.location.href);
      u.hostname = 'localhost';
      window.location.replace(u.toString());
      return;
    }
    if (isEmbedded()) {
      closeAuthDialog();
      showAuthAlert('Google Sign-In is restricted inside embedded preview frames. You can still use username & password here, or open the site in a browser tab.', true);
      return;
    }
    hideAuthAlert();
    dialogError = '';
    dialogBusy = true;
    if (ui.dialog && ui.dialog.open) renderAuthDialog();
    setStatus('signing_in');
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      closeAuthDialog();
    } catch (err) {
      dialogBusy = false;
      const code = err && err.code ? err.code : '';
      if (code === 'auth/popup-blocked' || code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request' || code === 'auth/unauthorized-domain') {
        const msg = code === 'auth/unauthorized-domain'
          ? `This domain (${window.location.hostname}) is not authorized for Google Sign-In yet.`
          : 'Sign-in popup was closed or blocked by the browser.';
        if (ui.dialog && ui.dialog.open) {
          dialogError = msg;
          renderAuthDialog();
        }
        showAuthAlert(msg, true);
      } else {
        const msg = `Sign-in failed: ${err && err.message ? err.message : String(err)}`;
        if (ui.dialog && ui.dialog.open) {
          dialogError = msg;
          renderAuthDialog();
        } else {
          showAuthAlert(msg, false);
        }
      }
      setStatus('signed_out', err && err.message ? err.message : String(err));
    }
  }

  async function signOutUser({ clearLocal = false } = {}) {
    unsubscribeAll();
    cachedProfileCreatedAt = null;
    try {
      if (auth) await signOut(auth);
    } catch { /* ignore */ }
    if (clearLocal) {
      localStorage.removeItem(STORAGE_DONE_KEY);
      localStorage.removeItem(STORAGE_QUIZ_KEY);
      localStorage.removeItem(STORAGE_EXAM_KEY);
      localStorage.removeItem(STORAGE_PREFS_KEY);
      localStorage.removeItem(STORAGE_THEME_KEY);
      if (window.PMLEStudyHub?.applyRemoteCompleted) window.PMLEStudyHub.applyRemoteCompleted([]);
      if (window.PMLEStudyHub?.applyRemoteTheme) window.PMLEStudyHub.applyRemoteTheme('light');
      if (window.PMLEQuiz?.applyRemoteState) window.PMLEQuiz.applyRemoteState({ version: 1, questionStats: {}, attempts: [] });
      if (window.PMLEExamBank?.applyRemoteState) window.PMLEExamBank.applyRemoteState({ version: 1, questionStats: {}, attempts: [] });
      if (window.PMLEReport?.applyRemotePrefs) window.PMLEReport.applyRemotePrefs(DEFAULT_REPORT_PREFS);
      if (window.PMLEQuizUtils?.showToast) window.PMLEQuizUtils.showToast('Signed out and cleared local data.');
    } else if (window.PMLEQuizUtils?.showToast) {
      window.PMLEQuizUtils.showToast('Signed out. Local copy kept in this browser.');
    }
    hideAuthAlert();
    currentUser = null;
    setStatus('signed_out');
  }

  async function writeProfilePatch(patch) {
    if (!currentUser || !db || isMerging) return;
    const uid = currentUser.uid;
    try {
      setStatus('syncing');
      const userRef = doc(db, 'users', uid);
      const completed = patch.completedChapters ?? readJsonLocal(STORAGE_DONE_KEY, []);
      const theme = patch.theme ?? (localStorage.getItem(STORAGE_THEME_KEY) || 'light');
      const reportPrefs = patch.reportPrefs ?? readJsonLocal(STORAGE_PREFS_KEY, DEFAULT_REPORT_PREFS);
      const payload = buildUserDoc(uid, currentUser, { completedChapters: completed, theme, reportPrefs }, cachedProfileCreatedAt);
      await setDoc(userRef, payload);
      setStatus('synced');
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `users/${uid}`);
    }
  }

  async function recordAttempt(bankType, attempt, questionStats) {
    if (!currentUser || !db || isMerging) return;
    const uid = currentUser.uid;
    try {
      setStatus('syncing');
      const normalizedType = bankType === 'exam' ? 'exam' : 'quiz';
      const attemptDoc = buildAttemptDoc(attempt, normalizedType, uid);
      const batch = writeBatch(db);
      if (attemptDoc) {
        batch.set(doc(db, 'users', uid, 'attempts', attemptDoc.id), attemptDoc);
      }
      batch.set(doc(db, 'users', uid, 'banks', normalizedType), {
        ownerId: uid,
        bankType: normalizedType,
        version: 1,
        questionStats: normalizeQuestionStats(questionStats),
        updatedAt: serverTimestamp()
      });
      await batch.commit();
      setStatus('synced');
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `users/${uid}/banks/${bankType}`);
    }
  }

  async function replaceBankSnapshot(bankType, state) {
    if (!currentUser || !db || isMerging) return;
    const uid = currentUser.uid;
    const normalizedType = bankType === 'exam' ? 'exam' : 'quiz';
    try {
      setStatus('syncing');
      await setDoc(doc(db, 'users', uid, 'banks', normalizedType), {
        ownerId: uid,
        bankType: normalizedType,
        version: 1,
        questionStats: normalizeQuestionStats(state && state.questionStats),
        updatedAt: serverTimestamp()
      });
      if (Array.isArray(state && state.attempts) && state.attempts.length > 0) {
        await commitAttemptsInChunks(uid, normalizedType, state.attempts.slice(0, MAX_ATTEMPTS_CACHE));
      }
      setStatus('synced');
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `users/${uid}/banks/${normalizedType}`);
    }
  }

  async function resetBank(bankType) {
    if (!currentUser || !db) return;
    const uid = currentUser.uid;
    const normalizedType = bankType === 'exam' ? 'exam' : 'quiz';
    try {
      setStatus('syncing');
      const snap = await getDocs(collection(db, 'users', uid, 'attempts'));
      const toDelete = [];
      snap.forEach((d) => {
        if ((d.data().bankType === 'exam' ? 'exam' : 'quiz') === normalizedType) {
          toDelete.push(d.ref);
        }
      });
      for (let i = 0; i < toDelete.length; i += BATCH_CHUNK_SIZE) {
        const batch = writeBatch(db);
        for (const ref of toDelete.slice(i, i + BATCH_CHUNK_SIZE)) {
          batch.delete(ref);
        }
        await batch.commit();
      }
      await setDoc(doc(db, 'users', uid, 'banks', normalizedType), {
        ownerId: uid,
        bankType: normalizedType,
        version: 1,
        questionStats: {},
        updatedAt: serverTimestamp()
      });
      setStatus('synced');
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, `users/${uid}/banks/${normalizedType}`);
    }
  }

  async function init() {
    ui.slot = document.getElementById('auth-slot');
    ui.alert = document.getElementById('auth-alert');
    ui.alertMsg = document.getElementById('auth-alert-msg');
    ui.alertActions = document.getElementById('auth-alert-actions');
    ui.dialog = document.getElementById('auth-dialog');

    if (ui.dialog) {
      ui.dialog.addEventListener('click', (e) => {
        if (e.target === ui.dialog) {
          closeAuthDialog();
        }
      });
    }

    document.addEventListener('click', () => {
      if (menuOpen) {
        menuOpen = false;
        renderAuthUI();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menuOpen) {
        menuOpen = false;
        renderAuthUI();
      }
    });

    try {
      const res = await fetch('./firebase-applet-config.json', { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const config = await res.json();
      if (!config || !config.apiKey || !config.projectId) {
        throw new Error('Incomplete Firebase config');
      }
      const app = initializeApp(config);
      auth = getAuth(app);
      db = config.firestoreDatabaseId
        ? getFirestore(app, config.firestoreDatabaseId)
        : getFirestore(app);

      onAuthStateChanged(auth, (user) => {
        currentUser = user;
        if (!user) {
          unsubscribeAll();
          cachedProfileCreatedAt = null;
          setStatus('signed_out');
          return;
        }
        closeAuthDialog();
        renderAuthUI();
        mergeAndAttachListeners(user);
      });
    } catch (err) {
      configError = err instanceof Error ? err.message : String(err);
      console.warn('Cloud sync unavailable (staying in local mode):', configError);
      renderAuthUI();
      updateStatusHints();
    }
  }

  return {
    init,
    openAuthDialog,
    registerWithUsername,
    signInWithUsername,
    signInWithGoogle,
    signOutUser,
    saveCompleted: (arr) => writeProfilePatch({ completedChapters: normalizeCompleted(arr) }),
    saveTheme: (theme) => writeProfilePatch({ theme: normalizeTheme(theme) }),
    saveReportPrefs: (prefs) => writeProfilePatch({ reportPrefs: normalizeReportPrefs(prefs) }),
    recordAttempt,
    replaceBankSnapshot,
    resetBank,
    getStatus: () => ({
      state: syncState,
      label: getAccountLabel(currentUser),
      user: currentUser ? { uid: currentUser.uid, email: currentUser.email, displayName: currentUser.displayName } : null,
      lastSyncedAt,
      error: lastError
    }),
    updateStatusHints,
    __test: {
      normalizeCompleted,
      mergeCompleted,
      normalizeReportPrefs,
      normalizeQuestionStats,
      mergeQuestionStats,
      normalizeAttemptForLocal,
      mergeAttempts,
      normalizeUsername,
      validateUsername,
      usernameToEmail,
      isUsernameEmail,
      getAccountLabel,
      formatAuthError
    }
  };
}

window.PMLECloudSync = createCloudSync();
window.PMLECloudSync.init();

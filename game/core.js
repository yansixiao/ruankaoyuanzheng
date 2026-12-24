/* 高项远征 · 规则核心：答题记录、奖励、成就、每日一题 Game API */
'use strict';

/* ================= 成就 ================= */
const ACHIEVEMENTS = [
  { id: 'first', name: '初入书院', desc: '答对第一道题', icon: 'book' },
  { id: 'combo10', name: '十连顺', desc: '单次连续答对 10 题', icon: 'bolt' },
  { id: 'boss1', name: '初斩首领', desc: '击败第 1 位章节首领', icon: 'skull' },
  { id: 'boss5', name: '斩将五员', desc: '击败 5 位章节首领', icon: 'crown' },
  { id: 'boss20', name: '威震夜书院', desc: '击败 20 位章节首领', icon: 'trophy' },
  { id: 'q100', name: '百题斩', desc: '累计答对 100 题次', icon: 'target' },
  { id: 'q500', name: '五百题斩', desc: '累计答对 500 题次', icon: 'layers' },
  { id: 'q1500', name: '千五题斩', desc: '累计答对 1500 题次', icon: 'trophy' },
  { id: 'examPass', name: '金榜题名', desc: '全真模考达到 45 分及格线', icon: 'sparkles' },
  { id: 'examHigh', name: '高项通达', desc: '全真模考达到 60 分', icon: 'crown' },
  { id: 'daily7', name: '七日不辍', desc: '每日一题连续答对 7 天', icon: 'calendar' },
  { id: 'allDone', name: '全书通读', desc: '全部 3778 题至少答对一次', icon: 'book' }
];
const ACH_BY_ID = new Map(ACHIEVEMENTS.map((a) => [a.id, a]));

/* ================= 奖励 ================= */
function award(xp, coins) {
  const before = levelInfo(save.xp).level;
  save.xp = Math.max(0, (save.xp || 0) + (xp || 0));
  save.coins = Math.max(0, (save.coins || 0) + (coins || 0));
  const after = levelInfo(save.xp);
  if (after.level > before) syncAchievementStore();
  if (after.level > before) setTimeout(() => levelUpFx(after), 80);
  return after;
}

/* 独立成就代号存储：用于“跨存档也保留见识过”的记录（非必需，保存以便导出） */
function syncAchievementStore() {
  try {
    const cur = JSON.parse(localStorage.getItem(ACH_STORE_KEY) || '{}');
    cur.seen = cur.seen || [];
    for (const k of Object.keys(save.ach)) if (cur.seen.indexOf(k) < 0) cur.seen.push(k);
    localStorage.setItem(ACH_STORE_KEY, JSON.stringify(cur));
  } catch (e) { /* noop */ }
}

function recordAnswer(q, picked, correct, opts) {
  opts = opts || {};
  if (!q) return { xp: 0, coins: 0 };
  const combo = Math.max(0, Number(opts.combo) || 0);
  const mode = opts.mode || 'practice';
  const prev = save.progress[q.id] || { r: 0, w: 0, streak: 0, last: 0 };
  const p = { r: prev.r || 0, w: prev.w || 0, streak: prev.streak || 0, last: Date.now() };
  if (correct) {
    p.r++; p.streak = (p.streak || 0) + 1;
    save.stats.correct = (save.stats.correct || 0) + 1;
    delete save.wrong[q.id];
  } else {
    p.w++; p.streak = 0;
    const old = save.wrong[q.id];
    save.wrong[q.id] = { n: ((old && old.n) || 0) + 1, last: Date.now() };
  }
  save.progress[q.id] = p;
  if (typeof coachRecordAnswer === 'function') coachRecordAnswer(q, correct);
  save.stats.attempts = (save.stats.attempts || 0) + 1;
  save.stats.bestCombo = Math.max(save.stats.bestCombo || 0, correct ? combo + 1 : 0);

  if (mode === 'daily') {
    const today = todayKey();
    if (correct) {
      if (save.daily.date !== today) {
        save.daily.streak = save.daily.date === yesterdayKey() ? (save.daily.streak || 0) + 1 : 1;
        save.daily.date = today;
      }
      save.daily.best = Math.max(save.daily.best || 0, save.daily.streak || 0);
    } else {
      save.daily.date = today;
      save.daily.streak = 0;
    }
  }

  let xp = 0, coins = 0;
  if (!opts.silent) {
    xp = correct ? 10 + Math.min(10, combo * 2) : 2;
    coins = correct ? 5 + Math.min(5, Math.floor(combo / 2)) : 0;
    award(xp, coins);
  }
  persist();
  return { xp, coins };
}

function checkAchievements() {
  const out = [];
  const unlock = (id) => { if (!save.ach[id]) { save.ach[id] = Date.now(); out.push(id); } };
  if ((save.stats.correct || 0) >= 1) unlock('first');
  if ((save.stats.bestCombo || 0) >= 10) unlock('combo10');
  const bosses = CHAPTERS.filter((c) => save.chapters[c.id] && save.chapters[c.id].bossDefeated).length;
  if (bosses >= 1) unlock('boss1');
  if (bosses >= 5) unlock('boss5');
  if (bosses >= 20) unlock('boss20');
  if ((save.stats.correct || 0) >= 100) unlock('q100');
  if ((save.stats.correct || 0) >= 500) unlock('q500');
  if ((save.stats.correct || 0) >= 1500) unlock('q1500');
  if (save.trialBest.mock && save.trialBest.mock.pass) unlock('examPass');
  if (save.trialBest.mock && save.trialBest.mock.score >= 60) unlock('examHigh');
  if ((save.daily.streak || 0) >= 7) unlock('daily7');
  let rightOnce = 0;
  for (const q of QUESTIONS) { const p = save.progress[q.id]; if (p && p.r > 0) rightOnce++; }
  if (rightOnce >= TOTAL_Q) unlock('allDone');
  if (out.length) {
    save.coins = (save.coins || 0) + out.length * 20;
    syncAchievementStore();
    persist();
  }
  return out;
}

function notifyAchievements(ids) {
  if (!ids || !ids.length) return;
  ids.forEach((id, i) => {
    const a = ACH_BY_ID.get(id);
    if (!a) return;
    setTimeout(() => toast('成就解锁 · ' + a.name, 'ach', 'star'), 180 + i * 260);
  });
  sfx('ach');
  confetti(36);
}

/* ================= 每日一题（Game API 单题回合） ================= */
const ga = {
  seed: 1,
  qid: null,
  picked: null,
  skipped: false,
  status: 'playing',
  result: null
};

function gaCurrentQuestion() {
  return ga.qid != null ? QUESTION_BY_ID.get(ga.qid) || null : null;
}

function pickGaQuestion(seed) {
  if (!QUESTIONS.length) return null;
  const rng = mulberry32(seed >>> 0);
  const r = rng();
  return QUESTIONS[Math.min(QUESTIONS.length - 1, Math.floor(r * QUESTIONS.length))];
}

function gaReset(seed, opts) {
  opts = opts || {};
  let s;
  if (seed === undefined || seed === null || !isFinite(Number(seed))) s = (Math.random() * 0xffffffff) >>> 0;
  else s = Number(seed) >>> 0;
  ga.seed = s;
  const q = pickGaQuestion(s);
  ga.qid = q ? q.id : null;
  ga.picked = null;
  ga.skipped = false;
  ga.status = 'playing';
  ga.result = null;
  if (!opts.silent) {
    sfx('click');
    gaAfterChange();
  }
  return true;
}

function gaStep(action) {
  if (ga.status !== 'playing') return false;
  const q = gaCurrentQuestion();
  if (!q) return false;
  const id = (action && typeof action === 'object') ? action.id : action;
  if (id === 'skip') {
    ga.skipped = true;
    ga.picked = null;
    ga.status = 'lost';
    ga.result = 'skipped';
    if (typeof guideComplete === 'function') guideComplete('daily');
    sfx('click');
    gaAfterChange();
    return true;
  }
  const m = /^opt-(\d+)$/.exec(String(id));
  if (!m) return false;
  const idx = Number(m[1]);
  if (!(idx >= 0 && idx < q.o.length)) return false;

  // 已经作答过：幂等返回
  if (ga.picked != null || ga.skipped) return false;

  ga.picked = idx;
  ga.skipped = false;
  const correct = idx === q.a;
  ga.status = correct ? 'won' : 'lost';
  ga.result = correct ? 'right' : 'wrong';

  const res = recordAnswer(q, idx, correct, { mode: 'daily', combo: 0 });
  const ach = checkAchievements();
  notifyAchievements(ach);
  if (typeof guideComplete === 'function') guideComplete('daily');
  sfx(correct ? 'correct' : 'wrong');
  if (correct) sparks(window.innerWidth / 2, Math.min(window.innerHeight - 80, 380), '#e8c47c');
  gaAfterChange();
  return true;
}

function gaAfterChange() {
  if (typeof view !== 'undefined' && typeof render === 'function') {
    if (view === 'home') render();
  }
}

/* Game API：自动检查直接读取这套接口 */
window.__GA__ = {
  version: 1,
  reset: function (seed) { return gaReset(seed === undefined ? undefined : seed); },
  state: function () {
    return { seed: ga.seed, qid: ga.qid, picked: ga.picked, skipped: ga.skipped, status: ga.status };
  },
  status: function () { return ga.status; },
  legalActions: function () {
    if (ga.status !== 'playing') return [];
    const q = gaCurrentQuestion();
    const acts = [];
    if (q) {
      for (let i = 0; i < q.o.length; i++) {
        acts.push({ id: 'opt-' + i, label: LETTERS[i] || String(i + 1), type: 'answer' });
      }
    }
    acts.push({ id: 'skip', label: '换一题', idle: true, type: 'skip' });
    return acts;
  },
  step: function (action) {
    const id = (action && typeof action === 'object') ? action.id : action;
    return gaStep(id);
  },
  progress: function () { return ga.status === 'won' ? 1 : 0; },
  snapshot: function () { return JSON.parse(JSON.stringify(window.__GA__.state())); },
  restore: function (snap) {
    if (!snap || typeof snap !== 'object') return false;
    const q = QUESTION_BY_ID.get(Number(snap.qid));
    ga.seed = Number(snap.seed) >>> 0;
    if (q) ga.qid = q.id;
    else { const alt = pickGaQuestion(ga.seed); ga.qid = alt ? alt.id : ga.qid; }
    ga.picked = snap.picked == null ? null : Number(snap.picked);
    ga.skipped = !!snap.skipped;
    ga.status = (snap.status === 'won' || snap.status === 'lost') ? snap.status : 'playing';
    ga.result = ga.status === 'won' ? 'right' : ga.status === 'lost' ? (ga.skipped ? 'skipped' : 'wrong') : null;
    gaAfterChange();
    return true;
  },
  actionTags: function () { return []; },
  phase: function () { return ga.status === 'playing' ? 'question' : 'result'; }
};

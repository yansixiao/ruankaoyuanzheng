/* 高项远征 · 应用控制器：会话、考试、事件、启动 */
'use strict';

/* ================= 章节会话 ================= */
function chapterPool(cid) {
  return (CH_QS.get(Number(cid)) || []).slice();
}

/* ===== 未完成练习会话的保存与恢复（v0.24） ===== */
function syncQuizActive() {
  if (!session || session.finished) { save.quizActive = null; return; }
  if (session.mode === 'guide' || session.mode === 'guidewrong') return;
  save.quizActive = {
    mode: session.mode,
    title: session.title,
    qids: session.qs.map((q) => q.id),
    idx: session.idx,
    answers: session.answers,
    picked: session.picked,
    revealed: session.revealed,
    hearts: session.hearts,
    maxHearts: session.maxHearts,
    bossHp: session.bossHp,
    maxBossHp: session.maxBossHp,
    bossName: session.bossName,
    bossHit: session.bossHit,
    combo: session.combo,
    maxCombo: session.maxCombo,
    right: session.right,
    wrong: session.wrong,
    eliminated: (session.eliminated || []).slice(),
    hint: session.hint,
    chapterId: session.chapterId,
    gained: { xp: session.gained.xp, coins: session.gained.coins },
    deadline: session.deadline,
    timedSec: session.timedSec,
    startedAt: session.startedAt,
    replay: session.replay,
    achUnlocked: (session.achUnlocked || []).slice(),
    reviveUsed: session.reviveUsed,
    firstBossKill: session.firstBossKill,
    origin: session.origin || ui.origin || 'home',
    updatedAt: Date.now()
  };
}

function hydrateQuizActive() {
  const a = save.quizActive;
  if (!a || !Array.isArray(a.qids) || !a.qids.length) return false;
  if (a.deadline && Date.now() > a.deadline) {
    save.quizActive = null;
    persist();
    toast('上次的限时练习已超时，进度已清空', 'info', 'clock');
    return false;
  }
  const qs = [];
  for (const id of a.qids) {
    const q = QUESTION_BY_ID.get(Number(id));
    if (!q) { save.quizActive = null; persist(); return false; }
    qs.push(q);
  }
  session = {
    mode: a.mode,
    title: a.title,
    qs: qs,
    idx: Math.min(a.idx, qs.length - 1),
    answers: Object.assign({}, a.answers),
    picked: a.picked,
    revealed: !!a.revealed,
    hearts: a.hearts,
    maxHearts: a.maxHearts,
    bossHp: a.bossHp,
    maxBossHp: a.maxBossHp,
    bossName: a.bossName,
    bossHit: !!a.bossHit,
    combo: a.combo,
    maxCombo: a.maxCombo,
    right: a.right,
    wrong: a.wrong,
    eliminated: (a.eliminated || []).slice(),
    hint: a.hint,
    chapterId: a.chapterId,
    gained: { xp: a.gained.xp, coins: a.gained.coins },
    deadline: a.deadline,
    timedSec: a.timedSec,
    startedAt: a.startedAt,
    finished: false,
    win: false,
    stars: 0,
    reason: '',
    replay: a.replay || { type: a.mode, cid: a.chapterId },
    achUnlocked: (a.achUnlocked || []).slice(),
    reviveUsed: !!a.reviveUsed,
    firstBossKill: !!a.firstBossKill,
    origin: a.origin || 'home'
  };
  ui.origin = session.origin;
  view = 'quiz';
  ui.modal = null;
  closeModal();
  render();
  scrollTop();
  return true;
}

function startSession(opts) {
  if (!opts || !opts.qs || !opts.qs.length) {
    toast('没有可用的题目', 'bad', 'x');
    return false;
  }
  closeModal();
  ui.origin = (NAV_IDS.indexOf(view) >= 0) ? view : (ui.origin || 'home');
  const qs = opts.qs.slice();
  session = {
    mode: opts.mode,
    title: opts.title,
    qs: qs,
    idx: 0,
    answers: {},
    picked: null,
    revealed: false,
    hearts: opts.maxHearts || 0,
    maxHearts: opts.maxHearts || 0,
    bossHp: opts.bossHp || 0,
    maxBossHp: opts.bossHp || 0,
    bossName: opts.bossName || '',
    bossHit: false,
    combo: 0,
    maxCombo: 0,
    right: 0,
    wrong: 0,
    eliminated: [],
    hint: '',
    chapterId: opts.chapterId != null ? opts.chapterId : null,
    gained: { xp: 0, coins: 0 },
    deadline: opts.deadline || 0,
    timedSec: opts.timedSec || 0,
    startedAt: Date.now(),
    finished: false,
    win: false,
    stars: 0,
    reason: '',
    replay: opts.replay || { type: opts.mode, cid: opts.chapterId != null ? opts.chapterId : null },
    achUnlocked: [],
    reviveUsed: false,
    firstBossKill: false,
    origin: ui.origin || 'home'
  };
  view = 'quiz';
  closeModal();
  syncQuizActive();
  persist();
  render();
  scrollTop();
  return true;
}

function startChapter(cid) {
  cid = Number(cid);
  const c = CH_BY_ID.get(cid);
  if (!c) return false;
  const pool = chapterPool(cid);
  if (!pool.length) { toast('本章暂无题目', 'info', 'book'); return false; }
  const qs = shuffle(pool).slice(0, Math.min(10, pool.length));
  return startSession({
    mode: 'chapter',
    title: chapterLabel(c) + ' · ' + c.title,
    qs: qs,
    maxHearts: 3,
    chapterId: cid,
    replay: { type: 'chapter', cid: cid }
  });
}

function startBoss(cid) {
  cid = Number(cid);
  const c = CH_BY_ID.get(cid);
  if (!c) return false;
  const pool = chapterPool(cid);
  if (!pool.length) { toast('本章暂无题目', 'info', 'book'); return false; }
  const qs = shuffle(pool).slice(0, Math.min(10, pool.length));
  return startSession({
    mode: 'boss',
    title: '首领战 · ' + c.boss,
    qs: qs,
    maxHearts: 3,
    bossHp: 8,
    bossName: c.boss,
    chapterId: cid,
    replay: { type: 'boss', cid: cid }
  });
}

function startAll(cid) {
  cid = Number(cid);
  const c = CH_BY_ID.get(cid);
  if (!c) return false;
  const pool = chapterPool(cid);
  if (!pool.length) { toast('本章暂无题目', 'info', 'book'); return false; }
  return startSession({
    mode: 'all',
    title: c.title + ' · 全章刷题',
    qs: shuffle(pool),
    chapterId: cid,
    replay: { type: 'all', cid: cid }
  });
}

function startChapterWrong(cid) {
  cid = Number(cid);
  const c = CH_BY_ID.get(cid);
  if (!c) return false;
  const pool = chapterPool(cid).filter((q) => save.wrong[q.id]);
  if (!pool.length) { toast('本章还没有错题', 'info', 'book'); return false; }
  return startSession({
    mode: 'chapterWrong',
    title: '错题重练 · ' + c.title,
    qs: shuffle(pool).slice(0, 20),
    chapterId: cid,
    replay: { type: 'chapterWrong', cid: cid }
  });
}

function startWrongPractice(cid, query) {
  const ch = cid ? CH_BY_ID.get(Number(cid)) : null;
  const q = String(query || '').trim();
  const tokens = typeof practiceQueryTokens === 'function' ? practiceQueryTokens(q) : [];
  const pool = Object.keys(save.wrong).map(Number).filter((id) => QUESTION_BY_ID.has(id) && (!ch || QUESTION_BY_ID.get(id).c === ch.id)).map((id) => QUESTION_BY_ID.get(id)).filter((item) => typeof practiceMatchesQuery !== 'function' || practiceMatchesQuery(item, tokens));
  if (!pool.length) { toast(q ? ('没有匹配「' + q + '」的错题') : (ch ? ('本章错题本还是空的：' + chapterLabel(ch)) : '错题本还是空的'), 'info', 'book'); return false; }
  return startSession({
    mode: 'wrong',
    title: '错题本 · ' + (ch ? chapterLabel(ch) + ' · ' : '') + (q ? '搜索「' + q + '」· ' : '') + (ch || q ? '重练' : '随机重练'),
    qs: shuffle(pool).slice(0, 20),
    replay: { type: 'wrong', cid: ch ? ch.id : null, q: q || null }
  });
}

function startFavPractice(cid, query) {
  const ch = cid ? CH_BY_ID.get(Number(cid)) : null;
  const q = String(query || '').trim();
  const tokens = typeof practiceQueryTokens === 'function' ? practiceQueryTokens(q) : [];
  const pool = Object.keys(save.fav).map(Number).filter((id) => QUESTION_BY_ID.has(id) && (!ch || QUESTION_BY_ID.get(id).c === ch.id)).map((id) => QUESTION_BY_ID.get(id)).filter((item) => typeof practiceMatchesQuery !== 'function' || practiceMatchesQuery(item, tokens));
  if (!pool.length) { toast(q ? ('没有匹配「' + q + '」的收藏题') : (ch ? ('本章收藏夹还是空的：' + chapterLabel(ch)) : '收藏夹还是空的'), 'info', 'star'); return false; }
  return startSession({
    mode: 'fav',
    title: '收藏夹 · ' + (ch ? chapterLabel(ch) + ' · ' : '') + (q ? '搜索「' + q + '」· ' : '') + (ch || q ? '重练' : '随机重练'),
    qs: shuffle(pool).slice(0, 20),
    replay: { type: 'fav', cid: ch ? ch.id : null, q: q || null }
  });
}

function startOneQuestion(id, kind) {
  const q = QUESTION_BY_ID.get(Number(id));
  if (!q) { toast('这道题暂时找不到，可能已从题库移除', 'info', 'book'); return false; }
  const isFav = kind === 'fav';
  const isWrong = kind === 'wrong';
  return startSession({
    mode: 'retryone',
    title: (isFav ? '收藏夹 · ' : isWrong ? '错题本 · ' : '') + '单题重做',
    qs: [q],
    replay: { type: 'retryone', id: q.id, kind: isFav ? 'fav' : 'wrong' }
  });
}

let dailyTrialCache = { date: '', qs: [] };
function dailyTrialQuestions() {
  const key = todayKey();
  if (dailyTrialCache.date === key && dailyTrialCache.qs.length) return dailyTrialCache.qs.slice();
  const rng = mulberry32(hashStr('gaoxiang-dailytrial-' + key));
  const qs = seededShuffle(QUESTIONS.slice(), rng).slice(0, 10);
  dailyTrialCache = { date: key, qs: qs };
  return qs.slice();
}

function startDailyTrial() {
  return startSession({
    mode: 'dailytrial',
    title: '每日一练 · 十题',
    qs: dailyTrialQuestions(),
    deadline: Date.now() + 10 * 60 * 1000,
    timedSec: 10 * 60,
    replay: { type: 'dailytrial' }
  });
}

function startQuickTrial() {
  return startSession({
    mode: 'quicktrial',
    title: '限时刷题 · 二十题',
    qs: shuffle(QUESTIONS.slice()).slice(0, 20),
    deadline: Date.now() + 30 * 60 * 1000,
    timedSec: 30 * 60,
    replay: { type: 'quicktrial' }
  });
}

/* ================= 会话内操作 ================= */
function loseHeart(s) {
  if (!s) return true;
  if (save.items.shield > 0) {
    save.items.shield--;
    persist();
    toast('护心镜自动生效，挡下这一次掉心', 'good', 'shield');
    return false;
  }
  s.hearts = Math.max(0, s.hearts - 1);
  if (s.hearts <= 0 && !s.reviveUsed && save.items.revive > 0) {
    s.reviveUsed = true;
    save.items.revive--;
    s.hearts = 1;
    persist();
    toast('还魂丹生效，复活 1 心', 'ach', 'revive');
    sfx('ach');
    return false;
  }
  return s.hearts <= 0;
}

function answerQuiz(idx, giveup) {
  if (!session || session.finished || session.revealed) return;
  const q = session.qs[session.idx];
  if (!q) return;
  if (giveup) {
    idx = -1;
  } else {
    if (idx < 0 || idx >= q.o.length) return;
    if (session.eliminated && session.eliminated.indexOf(idx) >= 0) return;
  }

  const correct = idx === q.a;
  session.answers[q.id] = { p: idx, c: correct };
  session.picked = idx;
  session.revealed = true;

  if (correct) {
    session.right++;
    session.combo++;
    session.maxCombo = Math.max(session.maxCombo, session.combo);
  } else {
    session.wrong++;
    session.combo = 0;
  }

  const rw = recordAnswer(q, idx, correct, { mode: session.mode, combo: correct ? session.combo - 1 : 0 });
  session.gained.xp += rw.xp;
  session.gained.coins += rw.coins;

  let dead = false;
  if (session.maxBossHp > 0) {
    if (correct) {
      session.bossHp = Math.max(0, session.bossHp - 1);
      session.bossHit = true;
    } else {
      dead = loseHeart(session);
    }
  } else if (session.maxHearts > 0 && !correct) {
    dead = loseHeart(session);
  }

  const ach = checkAchievements();
  if (ach.length) {
    session.achUnlocked = session.achUnlocked.concat(ach);
    notifyAchievements(ach);
  }

  sfx(correct ? 'correct' : 'wrong');
  if (correct) {
    try { sparks(window.innerWidth / 2, Math.min(window.innerHeight - 80, 360), '#e8c47c'); } catch (e) { /* noop */ }
  }

  if (session.maxBossHp > 0 && session.bossHp <= 0) {
    finishSession('boss');
    return;
  }
  if (dead || (session.maxHearts > 0 && session.hearts <= 0)) {
    finishSession('hearts');
    return;
  }
  if (session.idx >= session.qs.length - 1) {
    finishSession('done');
    return;
  }
  syncQuizActive();
  persist();
  render();
}

function nextQuestion() {
  if (!session || session.finished) return;
  if (!session.revealed) return;
  if (session.idx >= session.qs.length - 1) {
    finishSession('done');
    return;
  }
  session.idx++;
  session.picked = null;
  session.revealed = false;
  session.eliminated = [];
  session.hint = '';
  session.bossHit = false;
  syncQuizActive();
  persist();
  render();
  scrollTop();
}

function useEye() {
  if (!session || session.finished || session.revealed) return;
  if (!save.items.eye || save.items.eye <= 0) return;
  if (session.eliminated && session.eliminated.length) return;
  const q = session.qs[session.idx];
  if (!q) return;
  const wrongs = [];
  for (let i = 0; i < q.o.length; i++) if (i !== q.a) wrongs.push(i);
  if (!wrongs.length) return;
  const pick = wrongs[Math.floor(Math.random() * wrongs.length)];
  save.items.eye--;
  session.eliminated = [pick];
  session.hint = '已排除选项 ' + (LETTERS[pick] || (pick + 1)) + '（错误答案）';
  sfx('click');
  syncQuizActive();
  persist();
  render();
}

function startKnowPractice(cid) {
  cid = Number(cid);
  const ch = CH_BY_ID.get(cid);
  const pool = chapterPool(cid);
  if (!ch || !pool.length) { toast('这一章暂时没有可练的题目', 'info', 'book'); return false; }
  const picked = shuffle(pool).slice(0, Math.min(5, pool.length));
  return startSession({
    mode: 'knowpractice',
    title: '第' + ch.n + '章 · 5 题快速练',
    qs: picked,
    chapterId: cid,
    replay: { type: 'knowpractice', cid: cid }
  });
}

function finishSession(reason) {
  const s = session;
  if (!s || s.finished) return;
  s.finished = true;
  if (s.mode === 'guide') guideComplete('quiz');
  if (s.mode === 'guidewrong') guideComplete('wrong');
  const total = s.qs.length;
  const pct = total ? s.right / total : 0;

  let win;
  if (s.mode === 'boss') win = s.bossHp <= 0;
  else if (s.mode === 'chapter') win = s.hearts > 0 && reason !== 'hearts';
  else if (s.mode === 'dailytrial') win = s.right >= 6;
  else win = total > 0 && pct >= 0.6;
  s.win = win;

  let stars;
  if (s.mode === 'boss' || s.mode === 'chapter') {
    stars = win ? (s.wrong === 0 ? 3 : 2) : 0;
  } else {
    stars = pct >= 0.9 ? 3 : pct >= 0.7 ? 2 : pct >= 0.5 ? 1 : 0;
  }
  s.stars = stars;
  s.reason = reason || 'done';

  const chId = s.chapterId;
  let firstKill = false;
  if (chId && (s.mode === 'chapter' || s.mode === 'boss' || s.mode === 'all')) {
    const ch = save.chapters[chId] || { runs: 0, best: 0, bossDefeated: false };
    ch.runs = (ch.runs || 0) + 1;
    ch.best = Math.max(ch.best || 0, s.right);
    if (s.mode === 'boss' && win) {
      if (!ch.bossDefeated) firstKill = true;
      ch.bossDefeated = true;
    }
    save.chapters[chId] = ch;
  }

  if (s.mode === 'dailytrial') {
    const today = todayKey();
    const dt = save.dailyTrial || { date: '', best: 0, done: 0 };
    if (dt.date === today) {
      dt.best = Math.max(dt.best || 0, s.right);
      dt.done = (dt.done || 0) + 1;
    } else {
      dt.date = today;
      dt.best = s.right;
      dt.done = 1;
    }
    save.dailyTrial = dt;
  }

  let bonusXp = 0, bonusCoins = 0;
  if (win) {
    bonusXp = 20;
    bonusCoins = s.mode === 'boss' ? 25 : 10;
    award(bonusXp, bonusCoins);
    s.gained.xp += bonusXp;
    s.gained.coins += bonusCoins;
  }

  const newAch = checkAchievements();
  if (newAch.length) s.achUnlocked = s.achUnlocked.concat(newAch);

  save.history.unshift({
    mode: s.mode,
    title: s.title,
    right: s.right,
    total: total,
    pct: Math.round(pct * 100),
    win: win,
    ok: win,
    t: Date.now()
  });
  if (save.history.length > 80) save.history.length = 80;
  s.firstBossKill = firstKill;
  if (s.mode !== 'guide' && s.mode !== 'guidewrong') save.quizActive = null;
  persist();

  if (win) {
    sfx('win');
    confetti(s.mode === 'boss' ? 70 : 44);
  } else {
    sfx('lose');
  }
  if (firstKill) toast('首领「' + (s.bossName || '') + '」已击败！额外 +15 铜钱', 'ach', 'skull');
  if (newAch.length) notifyAchievements(newAch);
  render();
  scrollTop();
}

function exitQuiz() {
  if (session && session.mode !== 'guide' && session.mode !== 'guidewrong') {
    save.quizActive = null;
    persist();
  }
  session = null;
  let target = ui.origin || 'home';
  if (NAV_IDS.indexOf(target) < 0 && target !== 'guide') target = 'home';
  view = target;
  ui.modal = null;
  closeModal();
  render();
  scrollTop();
}

function retrySession() {
  if (!session) return;
  const r = session.replay || {};
  const cid = session.chapterId;
  let ok = false;
  const oldPersisted = session.mode !== 'guide' && session.mode !== 'guidewrong';
  session = null;
  if (oldPersisted) { save.quizActive = null; persist(); }
  if (r.type === 'chapter') ok = startChapter(cid);
  else if (r.type === 'boss') ok = startBoss(cid);
  else if (r.type === 'all') ok = startAll(cid);
  else if (r.type === 'chapterWrong') ok = startChapterWrong(cid);
  else if (r.type === 'wrong') ok = startWrongPractice(r.cid, r.q);
  else if (r.type === 'fav') ok = startFavPractice(r.cid, r.q);
  else if (r.type === 'retryone') ok = startOneQuestion(r.id, r.kind);
  else if (r.type === 'dailytrial') ok = startDailyTrial();
  else if (r.type === 'quicktrial') ok = startQuickTrial();
  else if (r.type === 'guide') { ui.origin = 'guide'; guideStartQuiz(); ok = !!session; }
  else if (r.type === 'guidewrong') { ui.origin = 'guide'; guideStartWrong(); ok = !!session; }
  else if (r.type === 'knowpractice') ok = startKnowPractice(cid);
  else if (r.type === 'examretry') ok = startExamRetry(r.ids);
  if (!ok || !session) {
    let target = ui.origin || 'home';
    if (NAV_IDS.indexOf(target) < 0 && target !== 'guide') target = 'home';
    view = target;
    render();
  }
}


/* 考试结果「重做本次错题」：把答错与未答题目拼成一次重练会话 */
function startExamRetry(ids) {
  const r = examResult || (save.exam && save.exam.lastResult) || null;
  let idList = Array.isArray(ids) ? ids.map(Number) : null;
  if (!idList) {
    const rev = r && Array.isArray(r.review) ? r.review : [];
    idList = rev.filter((it) => {
      const q = QUESTION_BY_ID.get(Number(it.id));
      return q && (it.picked == null ? -1 : Number(it.picked)) !== q.a;
    }).map((it) => Number(it.id));
  }
  const seen = new Set();
  const qs = [];
  for (const id of idList) {
    if (seen.has(id)) continue;
    seen.add(id);
    const q = QUESTION_BY_ID.get(Number(id));
    if (q) qs.push(q);
  }
  if (!qs.length) { toast('本次没有可重练的错题', 'info', 'book'); return false; }
  const title = (r && r.mode === 'mock' ? '模考' : '小测') + '错题重练 · ' + qs.length + ' 题';
  return startSession({
    mode: 'examretry',
    title: title,
    qs: qs,
    replay: { type: 'examretry', ids: qs.map((q) => Number(q.id)) }
  });
}

function exitQuizToPracticeWrong() {
  session = null;
  ui.practiceTab = 'wrong';
  ui.qFilter = '';
  ui.origin = 'practice';
  view = 'practice';
  ui.modal = null;
  closeModal();
  render();
  scrollTop();
}

/* ================= 考试 ================= */
function apportion(total, chapters) {
  const counts = chapters.map((c) => c.count);
  const sum = counts.reduce((a, b) => a + b, 0) || 1;
  const raw = counts.map((c) => total * c / sum);
  const base = raw.map(Math.floor);
  let used = base.reduce((a, b) => a + b, 0);
  const order = raw.map((v, i) => ({ i: i, frac: v - Math.floor(v), count: counts[i] }))
    .sort((a, b) => (b.frac - a.frac) || (b.count - a.count) || (a.i - b.i));
  let k = 0;
  while (used < total && order.length) {
    base[order[k % order.length].i] += 1;
    used += 1;
    k += 1;
  }
  return base;
}

function hydrateExam(active) {
  if (!active || !Array.isArray(active.qids) || !active.qids.length) return null;
  const qs = [];
  for (const id of active.qids) {
    const q = QUESTION_BY_ID.get(Number(id));
    if (q) qs.push(q);
  }
  if (!qs.length) return null;
  const mode = active.mode === 'quick' ? 'quick' : 'mock';
  const durationSec = num(active.durationSec, mode === 'quick' ? 30 * 60 : 150 * 60);
  return {
    mode: mode,
    title: active.title || (mode === 'quick' ? '随堂小测 · 20题' : '全真模考 · 75题'),
    qs: qs,
    idx: clamp(num(active.idx, 0), 0, qs.length - 1),
    answers: active.answers && typeof active.answers === 'object' ? active.answers : {},
    flagged: active.flagged && typeof active.flagged === 'object' ? active.flagged : {},
    startedAt: num(active.startedAt, Date.now()),
    durationSec: durationSec,
    deadline: num(active.deadline, Date.now() + durationSec * 1000),
    warn5: false, warn1: false
  };
}

function saveExam() {
  if (!exam || !exam.qs || !exam.qs.length) return;
  save.exam.active = {
    mode: exam.mode,
    title: exam.title,
    qids: exam.qs.map((q) => q.id),
    idx: exam.idx,
    answers: exam.answers,
    flagged: exam.flagged,
    startedAt: exam.startedAt,
    durationSec: exam.durationSec,
    deadline: exam.deadline
  };
  persist();
}

function beginExam(mode) {
  mode = mode === 'quick' ? 'quick' : 'mock';
  let qs;
  if (mode === 'mock') {
    const chapters = CH_WITH_Q;
    const quotas = apportion(75, chapters);
    let picked = [];
    chapters.forEach((c, i) => {
      const pool = shuffle(chapterPool(c.id));
      picked = picked.concat(pool.slice(0, quotas[i]));
    });
    qs = shuffle(picked);
    while (qs.length > 75) qs.pop();
    if (qs.length < 75) {
      const have = new Set(qs.map((q) => q.id));
      const rest = shuffle(QUESTIONS.filter((q) => !have.has(q.id)));
      qs = qs.concat(rest.slice(0, 75 - qs.length));
    }
  } else {
    qs = shuffle(QUESTIONS.slice()).slice(0, 20);
  }
  const durationSec = mode === 'mock' ? 150 * 60 : 30 * 60;
  const now = Date.now();
  exam = {
    mode: mode,
    title: mode === 'mock' ? '全真模考 · 75题' : '随堂小测 · 20题',
    qs: qs,
    idx: 0,
    answers: {},
    flagged: {},
    startedAt: now,
    durationSec: durationSec,
    deadline: now + durationSec * 1000,
    warn5: false, warn1: false
  };
  examResult = null;
  ui.origin = 'trials';
  view = 'exam';
  ui.modal = null;
  closeModal();
  saveExam();
  render();
  scrollTop();
  try { tick(); } catch (e) { /* noop */ }
}

function enterExam() {
  if (!exam) exam = hydrateExam(save.exam && save.exam.active);
  if (!exam) {
    view = 'trials';
    ui.origin = 'trials';
    ui.modal = null;
    closeModal();
    render();
    scrollTop();
    return;
  }
  view = 'exam';
  ui.origin = 'trials';
  ui.modal = null;
  closeModal();
  render();
  scrollTop();
  try { tick(); } catch (e) { /* noop */ }
}

function examPick(idx) {
  if (!exam) return;
  const q = exam.qs[exam.idx];
  if (!q) return;
  if (idx < 0 || idx >= q.o.length) return;
  exam.answers[q.id] = idx;
  saveExam();
  sfx('click');
  render();
}

function examStep(delta) {
  if (!exam) return;
  const ni = clamp(exam.idx + delta, 0, exam.qs.length - 1);
  if (ni === exam.idx) return;
  exam.idx = ni;
  saveExam();
  render();
  scrollTop();
}

function examJump(i) {
  if (!exam) return;
  const ni = clamp(Number(i) || 0, 0, exam.qs.length - 1);
  exam.idx = ni;
  saveExam();
  render();
  scrollTop();
}

function examFlag() {
  if (!exam) return;
  const q = exam.qs[exam.idx];
  if (!q) return;
  if (exam.flagged[q.id]) delete exam.flagged[q.id];
  else exam.flagged[q.id] = 1;
  saveExam();
  sfx('click');
  render();
}

function leaveExam() {
  if (!exam) return;
  saveExam();
  exam = null;
  view = 'trials';
  ui.origin = 'trials';
  render();
  toast('考试进度已保存，可在试炼场继续', 'info', 'clock');
  scrollTop();
}

function discardActiveExam() {
  save.exam.active = null;
  exam = null;
  persist();
  if (view === 'exam') view = 'trials';
  render();
  toast('已放弃这场考试', 'info', 'trash');
  scrollTop();
}

function submitExam(auto) {
  if (!exam || !exam.qs || !exam.qs.length) return;
  const now = Date.now();
  const mode = exam.mode;
  const total = exam.qs.length;
  let right = 0, wrong = 0, unanswered = 0;
  const wrongIds = [];
  const bd = new Map();

  for (const q of exam.qs) {
    const picked = exam.answers[q.id];
    const answered = picked != null;
    const correct = answered && picked === q.a;
    let b = bd.get(q.c);
    if (!b) {
      const c = CH_BY_ID.get(q.c);
      b = { id: q.c, title: c ? chapterLabel(c) + ' · ' + c.title : '其他', total: 0, right: 0 };
      bd.set(q.c, b);
    }
    b.total++;
    if (answered) {
      recordAnswer(q, picked, correct, { mode: 'exam', combo: 0, silent: true });
    }
    if (correct) {
      right++;
      b.right++;
    } else if (answered) {
      wrong++;
      wrongIds.push(q.id);
    } else {
      unanswered++;
      const oldW = save.wrong[q.id];
      save.wrong[q.id] = { n: ((oldW && oldW.n) || 0) + 1, last: now };
      if (save.progress[q.id]) save.progress[q.id].streak = 0;
    }
  }

  const pct = total ? Math.round((right / total) * 100) : 0;
  const pass = mode === 'mock' ? right >= 45 : pct >= 60;
  const usedMs = Math.min(Math.max(0, now - exam.startedAt), exam.durationSec * 1000);

  if (mode === 'mock' || mode === 'quick') {
    const prev = save.trialBest[mode];
    const better = !prev || right > prev.score || (right === prev.score && pass && !prev.pass);
    if (better) {
      save.trialBest[mode] = { score: right, total: total, pct: pct, pass: pass };
    } else if (!prev.pass && pass) {
      prev.pass = true;
    }
  }

  const xpGain = 20 + right * 2;
  const coinGain = 10 + Math.floor(right / 2);
  award(xpGain, coinGain);
  const ach = checkAchievements();

  const review = exam.qs.map((q) => ({
    id: q.id,
    picked: exam.answers[q.id] != null ? exam.answers[q.id] : -1
  }));
  const result = {
    mode: mode,
    title: exam.title,
    review: review,
    score: right,
    total: total,
    pct: pct,
    pass: pass,
    right: right,
    wrong: wrong,
    unanswered: unanswered,
    breakdown: Array.from(bd.values()).sort((a, b) => a.id - b.id),
    wrongIds: wrongIds,
    durationSec: exam.durationSec,
    usedMs: usedMs,
    t: now,
    xpGain: xpGain,
    coinGain: coinGain,
    ach: ach
  };

  save.exam.lastResult = result;
  save.exam.history.unshift(Object.assign({}, result));
  if (save.exam.history.length > 50) save.exam.history.length = 50;
  save.exam.active = null;

  exam = null;
  examResult = result;
  view = 'examResult';
  ui.origin = 'trials';
  ui.modal = null;
  persist();
  closeModal();

  if (pass) { sfx('win'); confetti(60); }
  else { sfx('lose'); }
  if (auto) toast('时间到，已自动交卷', 'info', 'clock');
  if (ach.length) notifyAchievements(ach);
  render();
  scrollTop();
}

/* ================= 导航与其他操作 ================= */
function go(v, tab) {
  if (v !== 'home' && v !== 'practice' && v !== 'dojo' && v !== 'trials' && v !== 'academy' && v !== 'guide') v = 'home';
  if (view === 'quiz' && session && !session.finished) {
    openModal('confirm-leave');
    return;
  }
  if (view === 'exam' && exam) {
    saveExam();
    exam = null;
    toast('考试进度已保存，可在试炼场继续', 'info', 'clock');
  }
  session = null;
  if (typeof dojoCaptureScroll === 'function') dojoCaptureScroll();
  if (view === 'dojo' && typeof dojoSavePos === 'function') dojoSavePos();
  ui.qFilter = '';
  if (v === 'dojo') {
    // 进演武堂默认回到上次停留；指定页签则恢复该模块停留，不再清零翻页找
    dojoEnter(tab || null);
  } else if (v === 'practice' && tab) {
    ui.practiceTab = tab;
  }
  ui.origin = v === 'guide' ? 'home' : v;
  view = v;
  ui.modal = null;
  closeModal();
  if (save.uiPos) {
    save.uiPos.view = v;
    save.uiPos.practiceTab = ui.practiceTab;
    save.uiPos.updatedAt = Date.now();
    persist();
  }
  render();
  if (v !== 'dojo') scrollTop();
}

function buyItem(id) {
  const it = ITEMS[id];
  if (!it) return;
  if ((save.coins || 0) < it.price) {
    toast('铜钱不足，去答题赚一点吧', 'bad', 'coin');
    return;
  }
  save.coins -= it.price;
  save.items[id] = (save.items[id] || 0) + 1;
  persist();
  sfx('buy');
  toast('购入 ' + it.name + ' ×1', 'good', 'bag');
  render();
}

function copyExport() {
  const ta = document.getElementById('export-text');
  if (!ta) return;
  ta.focus();
  ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
  if (!ok && navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(ta.value).then(function () {
      toast('存档已复制到剪贴板', 'good', 'copy');
    }).catch(function () {
      toast('复制失败，请手动全选复制', 'bad', 'x');
    });
    return;
  }
  toast(ok ? '存档已复制到剪贴板' : '复制失败，请手动全选复制', ok ? 'good' : 'bad', ok ? 'copy' : 'x');
}

function doImport() {
  const ta = document.getElementById('import-text');
  if (!ta) return;
  let raw;
  try { raw = JSON.parse(ta.value.trim()); }
  catch (e) { toast('导入失败：不是合法的 JSON', 'bad', 'x'); return; }
  if (!raw || typeof raw !== 'object' || !raw.progress || typeof raw.progress !== 'object' || Array.isArray(raw.progress)) {
    toast('导入失败：这不是高项远征的存档', 'bad', 'x');
    return;
  }
  save = normalizeSave(raw);
  persist();
  exam = hydrateExam(save.exam && save.exam.active);
  examResult = save.exam.lastResult || null;
  session = null;
  view = 'home';
  ui.origin = 'home';
  ui.practiceTab = (save.uiPos && save.uiPos.practiceTab) || 'mastery';
  if (typeof dojoRestoreUI === 'function') dojoRestoreUI(null);
  ui.modal = null;
  applyMotion();
  applyBigFont();
  gaReset(undefined, { silent: true });
  render();
  toast('存档已导入', 'good', 'check');
  scrollTop();
}

function resetAllProgress() {
  save = defaultSave();
  persist();
  try { localStorage.removeItem(ACH_STORE_KEY); } catch (e) { /* noop */ }
  session = null;
  exam = null;
  examResult = null;
  view = 'home';
  ui.origin = 'home';
  ui.practiceTab = 'mastery';
  ui.modal = null;
  ui.limits = { wrong: 20, fav: 20 };
  if (typeof dojoRestoreUI === 'function') dojoRestoreUI(null);
  applyMotion();
  applyBigFont();
  gaReset(undefined, { silent: true });
  render();
  toast('全部进度已清空', 'info', 'trash');
  scrollTop();
}

/* ================= 计时器 ================= */
function tick() {
  if (view === 'exam' && exam) {
    const left = Math.max(0, exam.deadline - Date.now());
    const el = document.getElementById('exam-timer');
    if (el) {
      el.innerHTML = icon('clock') + '<span>' + fmtClock(left) + '</span>';
      el.classList.toggle('low', left <= 300000);
    }
    if (left > 0) {
      if (left <= 60000 && !exam.warn1) {
        exam.warn1 = true;
        exam.warn5 = true;
        toast('还剩 1 分钟，到点会自动交卷', 'bad', 'clock');
      } else if (left <= 300000 && !exam.warn5) {
        exam.warn5 = true;
        const unans = exam.qs.length - Object.keys(exam.answers).length;
        toast('还剩 5 分钟' + (unans > 0 ? '，还有 ' + unans + ' 题未答' : '，已全部作答，记得检查'), 'bad', 'clock');
      }
    }
    if (left <= 0) { try { submitExam(true); } catch (e) { /* noop */ } }
    return;
  }
  if (view === 'quiz' && session && !session.finished && session.deadline) {
    const left = Math.max(0, session.deadline - Date.now());
    const el = document.getElementById('quiz-timer');
    if (el) {
      el.innerHTML = icon('clock') + '<span>' + fmtClock(left) + '</span>';
      el.classList.toggle('heart', left <= 60000);
    }
    const line = document.getElementById('quiz-timer-line');
    if (line) {
      const pct = session.timedSec ? clamp((left / (session.timedSec * 1000)) * 100, 0, 100) : 0;
      const bar = line.querySelector('i');
      if (bar) bar.style.width = pct + '%';
      line.classList.toggle('low', left <= 60000);
    }
    if (left <= 0) { try { finishSession('timeout'); } catch (e) { /* noop */ } }
  }
}

/* ================= 事件 ================= */
document.addEventListener('click', function (e) {
  try { ensureAudio(); } catch (err) { /* noop */ }
  const t = e.target;
  if (!t || !t.closest) return;
  const back = t.closest('.modal-backdrop');
  if (back && t === back) { closeModal(); return; }
  const el = t.closest('[data-act]');
  if (!el) return;
  if (el.disabled) return;
  const act = el.dataset.act;

  switch (act) {
    case 'go': go(el.dataset.view, el.dataset.tab); break;
    case 'open-gsearch': openModal('gsearch'); { const gi = setTimeout(function () { const ge = document.getElementById('gsearch'); if (ge) ge.focus(); }, 40); } break;
    case 'gsearch-go': gsearchLive(); break;
    case 'gsearch-open': gsearchOpen(el.dataset.kind, el.dataset.id); break;
    case 'gsearch-tag': gsearchTag(el.dataset.q || ''); break;
    case 'gsearch-more': if (typeof gsToggleGroup === 'function') gsToggleGroup(el.dataset.title || ''); break;
    case 'exam-retry-wrong': startExamRetry(); break;
    case 'view-exam-result': {
      examResult = save.exam.lastResult || null;
      if (examResult) { view = 'examResult'; ui.origin = 'trials'; render(); scrollTop(); }
      else toast('还没有考试结果', 'info', 'clock');
      break;
    }
    case 'view-exam-history': {
      const ht = Number(el.dataset.t);
      const hit = (save.exam.history || []).find((h) => h && Number(h.t) === ht);
      if (hit) { examResult = hit; view = 'examResult'; ui.origin = 'trials'; closeModal(); render(); scrollTop(); }
      else toast('这条考试记录找不到了', 'info', 'clock');
      break;
    }
    case 'guide-step': guideStep(el.dataset.id); break;
    case 'coach-continue': coachStartContinue(); break;
    case 'coach-queue': openModal('coach-queue'); break;
    case 'coach-queue-due': if (!coachStartQueue(null)) toast('今天没有到期的复测，过几天再来', 'info', 'clock'); break;
    case 'coach-queue-start': if (!coachStartQueue(el.dataset.id)) toast('这个概念的复测暂时无法开始', 'info', 'clock'); break;
    case 'coach-variant': coachStartPair(el.dataset.id); break;
    case 'coach-begin': if (coachUI) { coachUI.phase = 'quiz'; render(); scrollTop(); } break;
    case 'coach-answer': coachAnswer(Number(el.dataset.idx)); break;
    case 'coach-next': coachNext(); break;
    case 'coach-home': coachUI = null; view = 'home'; render(); scrollTop(); break;
    case 'guide-read': guideReadDone(); break;
    case 'answer-giveup': answerQuiz(-1, true); break;
    case 'summary-guide': { session = null; ui.modal = null; closeModal(); ui.origin = 'guide'; view = 'guide'; render(); scrollTop(); break; }
    case 'dojo-tab': dojoTabClick(el.dataset.tab); break;
    case 'dojo-list': dojoList(el.dataset.tab); break;
    case 'dojo-resume': go('dojo'); break;
    case 'dojo-fresh': dojoFresh(); break;
    case 'know-filter': knowFilter(el.dataset.filter); break;
    case 'know-answer': knowAnswer(Number(el.dataset.idx)); break;
    case 'know-quiz-again': knowQuizAgain(); break;
    case 'know-open': knowOpen(el.dataset.id); break;
    case 'know-nav': knowNav(el.dataset.id); break;
    case 'know-search': knowSearch(); break;
    case 'know-clear': knowClear(); break;
    case 'know-practice': startKnowPractice(el.dataset.cid); break;
    case 'itto-area': ittoArea(el.dataset.area); break;
    case 'itto-open': ittoOpen(el.dataset.pid, !!(el.closest && el.closest('#itto-area'))); break;
    case 'itto-item': ittoItem(el.dataset.item, el.dataset.role); break;
    case 'itto-search': ittoSearch(); break;
    case 'itto-clear': ittoClearSearch(); break;
    case 'calc-topic': calcOpen(el.dataset.id); break;
    case 'calc-check': calcCheck(); break;
    case 'calc-reveal': calcReveal(); break;
    case 'calc-prev': calcMove(-1); break;
    case 'calc-next': calcMove(1); break;
    case 'case-topic': caseOpen(el.dataset.id); break;
    case 'case-reveal': caseReveal(); break;
    case 'case-rate': caseRate(el.dataset.ok === '1'); break;
    case 'case-prev': caseMove(-1); break;
    case 'case-next': caseMove(1); break;
    case 'thesis-topic': thesisPick(el.dataset.id); break;
    case 'thesis-fill': thesisFill(); break;
    case 'thesis-save': thesisSave(); break;
    case 'thesis-check': thesisCheck(el.dataset.id); break;
    case 'toggle-sound': {
      save.settings.sound = !save.settings.sound;
      persist();
      if (save.settings.sound) { ensureAudio(); sfx('click'); }
      render();
      toast(save.settings.sound ? '音效已开启' : '音效已关闭', 'info', save.settings.sound ? 'sound' : 'mute');
      break;
    }
    case 'toggle-motion': {
      save.settings.motion = !save.settings.motion;
      persist();
      applyMotion();
      render();
      toast(save.settings.motion ? '动效已开启' : '动效已关闭', 'info', 'sparkles');
      break;
    }
    case 'toggle-bigfont': {
      save.settings.bigFont = !save.settings.bigFont;
      persist();
      applyBigFont();
      render();
      toast(save.settings.bigFont ? '大字模式已开启' : '大字模式已关闭', 'info', 'book');
      break;
    }
    case 'open-chapter': openModal('chapter', { id: Number(el.dataset.id) }); break;
    case 'close-modal': closeModal(); break;
    case 'start-chapter': startChapter(el.dataset.id); break;
    case 'start-boss': startBoss(el.dataset.id); break;
    case 'start-all': startAll(el.dataset.id); break;
    case 'start-chapter-wrong': startChapterWrong(el.dataset.id); break;
    case 'practice-wrong': startWrongPractice(el.dataset.cid || null, el.dataset.q || ''); break;
    case 'practice-fav': startFavPractice(el.dataset.cid || null, el.dataset.q || ''); break;
    case 'redo-one': startOneQuestion(el.dataset.id, el.dataset.kind); break;
    case 'redo-from-modal': {
      if (typeof view !== 'undefined' && view === 'quiz' && session && !session.finished) { toast('先答完或退出当前练习，再重做这道题', 'info', 'target'); break; }
      if (typeof view !== 'undefined' && view === 'exam' && exam) { toast('先交卷或暂离这场考试，再重做这道题', 'info', 'target'); break; }
      const rid = Number(el.dataset.id);
      if (!QUESTION_BY_ID.has(rid)) break;
      const rkind = save.fav[rid] ? 'fav' : (save.wrong[rid] ? 'wrong' : 'plain');
      closeModal();
      startOneQuestion(rid, rkind);
      break;
    }
    case 'q-filter': {
      ui.qFilter = el.dataset.cid || '';
      ui.limits = { wrong: 20, fav: 20 };
      const keepY = window.scrollY || 0;
      render();
      window.scrollTo({ top: keepY, behavior: 'instant' });
      break;
    }
    case 'q-search': {
      const qEl = document.getElementById('q-search');
      ui.qSearch = qEl ? String(qEl.value || '').trim() : '';
      ui.limits = { wrong: 20, fav: 20 };
      const qy = window.scrollY || 0;
      render();
      window.scrollTo({ top: qy, behavior: 'instant' });
      break;
    }
    case 'q-clear': {
      ui.qSearch = '';
      ui.limits = { wrong: 20, fav: 20 };
      const cy = window.scrollY || 0;
      render();
      window.scrollTo({ top: cy, behavior: 'instant' });
      break;
    }
    case 'q-sort': {
      ui.qSort = el.dataset.sort === 'count' ? 'count' : 'recent';
      ui.limits = { wrong: 20, fav: 20 };
      const sy = window.scrollY || 0;
      sfx('click');
      render();
      window.scrollTo({ top: sy, behavior: 'instant' });
      break;
    }
    case 'practice-tab':
      ui.practiceTab = el.dataset.tab === 'wrong' || el.dataset.tab === 'fav' || el.dataset.tab === 'ach' || el.dataset.tab === 'history' ? el.dataset.tab : 'mastery';
      ui.qFilter = '';
      ui.qSearch = '';
      if (save.uiPos) { save.uiPos.view = 'practice'; save.uiPos.practiceTab = ui.practiceTab; persist(); }
      render();
      scrollTop();
      break;
    case 'view-question': openModal('question', { id: Number(el.dataset.id) }); break;
    case 'modal-know': if (el.dataset.id && typeof gsearchOpen === 'function') gsearchOpen('know', el.dataset.id); break;
    case 'toggle-fav': {
      const id = Number(el.dataset.id);
      if (!QUESTION_BY_ID.has(id)) break;
      if (save.fav[id]) delete save.fav[id];
      else save.fav[id] = Date.now();
      persist();
      sfx('click');
      if (ui.modal && ui.modal.type === 'question') {
        /* v0.29：题解弹窗里收藏只刷新弹窗与列表星标，避免整页重绘把展开的回顾折叠 */
        document.querySelectorAll('.li-star[data-act="toggle-fav"][data-id="' + id + '"]').forEach((b) => b.classList.toggle('on', !!save.fav[id]));
        renderModal();
      } else {
        render();
      }
      break;
    }
    case 'quiz-fav': {
      const id = Number(el.dataset.id);
      if (!QUESTION_BY_ID.has(id)) break;
      if (save.fav[id]) delete save.fav[id];
      else save.fav[id] = Date.now();
      persist();
      sfx('click');
      const on = !!save.fav[id];
      el.className = 'btn btn-sm quiz-fav-btn ' + (on ? 'btn-primary' : 'btn-paper');
      el.innerHTML = icon('star') + ' ' + (on ? '已收藏（点击取消）' : '收藏本题');
      el.setAttribute('aria-pressed', on ? 'true' : 'false');
      toast(on ? '已收藏到收藏夹' : '已取消收藏', 'good', 'star');
      break;
    }
    case 'load-more': {
      const k = el.dataset.kind === 'fav' ? 'fav' : 'wrong';
      ui.limits[k] = (ui.limits[k] || 20) + 20;
      render();
      break;
    }
    case 'ga-answer': gaStep('opt-' + Number(el.dataset.idx)); break;
    case 'ga-skip': gaStep('skip'); break;
    case 'ga-reset': gaReset(); break;
    case 'start-daily-trial': startDailyTrial(); break;
    case 'start-quick-trial': startQuickTrial(); break;
    case 'start-exam': {
      const mode = el.dataset.mode === 'quick' ? 'quick' : 'mock';
      const active = save.exam && save.exam.active;
      if (exam || active) {
        if (exam) saveExam();
        else exam = hydrateExam(active);
        openModal('confirm-exam', { mode: mode });
      } else {
        beginExam(mode);
      }
      break;
    }
    case 'resume-quiz': hydrateQuizActive(); break;
    case 'discard-quiz': openModal('confirm-quiz-discard'); break;
    case 'do-discard-quiz': closeModal(); save.quizActive = null; persist(); render(); toast('已放弃上次的练习', 'info', 'x'); break;
    case 'resume-exam': closeModal(); enterExam(); break;
    case 'discard-exam': openModal('confirm-discard-exam'); break;
    case 'do-discard-exam': closeModal(); discardActiveExam(); break;
    case 'confirm-start-exam': {
      const mode = el.dataset.mode === 'quick' ? 'quick' : 'mock';
      exam = null;
      save.exam.active = null;
      closeModal();
      beginExam(mode);
      break;
    }
    case 'buy-item': buyItem(el.dataset.item); break;
    case 'open-export': openModal('export'); break;
    case 'open-import': openModal('import'); break;
    case 'copy-export': copyExport(); break;
    case 'do-import': doImport(); break;
    case 'sync-upload': syncReadInputsFromDOM(); syncUpload(); break;
    case 'sync-download': syncReadInputsFromDOM(); syncDownload(); break;
    case 'sync-test': syncReadInputsFromDOM(); syncTestConnection(); break;
    case 'sync-toggle-auto': {
      syncReadInputsFromDOM();
      syncState.auto = !syncState.auto;
      syncSaveState();
      render();
      toast(syncState.auto ? '自动同步已开启' : '自动同步已关闭，仍可手动上传/下载', 'info', 'refresh');
      break;
    }
    case 'sync-conflict-cloud': closeModal(); syncDownload({ confirmed: true }); break;
    case 'sync-conflict-local': closeModal(); syncUpload({ force: true }); break;
    case 'sync-download-confirm': closeModal(); syncApplyPendingDownload(); break;
    case 'open-reset': openModal('confirm-reset'); break;
    case 'do-reset': closeModal(); resetAllProgress(); break;
    case 'answer': answerQuiz(Number(el.dataset.idx)); break;
    case 'use-eye': useEye(); break;
    case 'next-q': nextQuestion(); break;
    case 'quiz-back':
      if (session && !session.finished) openModal('confirm-leave');
      else exitQuiz();
      break;
    case 'confirm-leave': closeModal(); exitQuiz(); break;
    case 'summary-retry': retrySession(); break;
    case 'summary-leave': exitQuiz(); break;
    case 'summary-wrong': exitQuizToPracticeWrong(); break;
    case 'exam-pick': examPick(Number(el.dataset.idx)); break;
    case 'exam-next': examStep(1); break;
    case 'exam-prev': examStep(-1); break;
    case 'exam-jump': examJump(el.dataset.i); break;
    case 'exam-flag': examFlag(); break;
    case 'exam-submit': openModal('confirm-submit'); break;
    case 'confirm-submit': closeModal(); submitExam(false); break;
    case 'leave-exam': leaveExam(); break;
    default: break;
  }
}, false);

document.addEventListener('keydown', function (e) {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const t = e.target || {};
  const tag = (t.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select' || t.isContentEditable) return;

  if (e.key === 'Escape' || e.key === 'Esc') {
    if (ui.modal) { e.preventDefault(); closeModal(); }
    return;
  }
  if (ui.modal) return;

  function pickIndex() {
    if (/^[1-9]$/.test(e.key)) return Number(e.key) - 1;
    if (/^[a-hA-H]$/.test(e.key)) return e.key.toLowerCase().charCodeAt(0) - 97;
    return -1;
  }

  if (view === 'home' && ga.status === 'playing') {
    const idx = pickIndex();
    if (idx >= 0) {
      const q = gaCurrentQuestion();
      if (q && idx < q.o.length) { e.preventDefault(); gaStep('opt-' + idx); }
    }
    return;
  }

  if (view === 'quiz' && session && !session.finished) {
    if (!session.revealed) {
      const q = session.qs[session.idx];
      const idx = pickIndex();
      if (idx >= 0 && q && idx < q.o.length) { e.preventDefault(); answerQuiz(idx); }
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      nextQuestion();
    } else if ((e.key === 'Enter' || e.key === ' ') && tag !== 'button' && tag !== 'a') {
      e.preventDefault();
      nextQuestion();
    }
    return;
  }

  if (view === 'exam' && exam) {
    if (e.key === 'ArrowRight') { e.preventDefault(); examStep(1); return; }
    if (e.key === 'ArrowLeft') { e.preventDefault(); examStep(-1); return; }
    if (e.key === 'f' || e.key === 'F') { e.preventDefault(); examFlag(); return; }
    const q = exam.qs[exam.idx];
    const idx = pickIndex();
    if (idx >= 0 && q && idx < q.o.length) { e.preventDefault(); examPick(idx); }
  }
}, false);

window.addEventListener('beforeunload', function () {
  try { if (exam && view === 'exam') saveExam(); } catch (e) { /* noop */ }
  try { if (typeof dojoCaptureScroll === 'function') dojoCaptureScroll(); if (typeof dojoSavePos === 'function' && view === 'dojo') dojoSavePos(); } catch (e) { /* noop */ }
});

document.addEventListener('visibilitychange', function () {
  if (!document.hidden) {
    try { tick(); } catch (e) { /* noop */ }
  }
});

/* ================= 启动 ================= */
function init() {
  window.__GA_READY__ = false;
  save = loadSave();
  applyMotion();
  applyBigFont();

  let seed;
  try {
    const sp = new URLSearchParams(location.search).get('seed');
    if (sp != null && sp !== '' && isFinite(Number(sp))) seed = Number(sp);
  } catch (e) { seed = undefined; }
  gaReset(seed, { silent: true });

  exam = hydrateExam(save.exam && save.exam.active);
  examResult = save.exam.lastResult || null;
  if (save.quizActive && save.quizActive.deadline && Date.now() > save.quizActive.deadline) {
    save.quizActive = null;
    persist();
  }
  // 续学：刷新/重开回到上次主页签与演武堂停留（进行中的考试优先）
  if (typeof dojoRestoreUI === 'function') dojoRestoreUI(null);
  if (save.uiPos) {
    ui.practiceTab = save.uiPos.practiceTab || 'mastery';
    const rv = save.uiPos.view;
    if (['home', 'practice', 'dojo', 'trials', 'academy', 'guide'].indexOf(rv) >= 0) {
      view = rv;
      ui.origin = rv === 'guide' ? 'home' : rv;
      if (rv === 'dojo' && typeof dojoEnter === 'function') dojoEnter(null);
    }
  }
  if (save.exam && save.exam.active) {
    view = 'trials';
    ui.origin = 'trials';
  }

  setupDust();
  render();
  if (typeof syncCheckOnStart === 'function') { try { syncCheckOnStart(); } catch (e) { /* 同步失败不阻塞游戏 */ } }
  try { tick(); } catch (e) { /* noop */ }
  setInterval(tick, 500);

  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      window.__GA_READY__ = true;
    });
  });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();

/* 全局搜索快捷键：Ctrl/⌘+K 任意位置；/ 在非输入框、无弹窗时；已被其它弹窗占用时让路 */
document.addEventListener('keydown', function (e) {
  if (!e) return;
  const t = e.target || {};
  const tag = (t.tagName || '').toLowerCase();
  const typing = tag === 'input' || tag === 'textarea' || tag === 'select' || t.isContentEditable;
  const isK = (e.key === 'k' || e.key === 'K') && (e.ctrlKey || e.metaKey) && !e.altKey;
  const isSlash = e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey && !typing;
  if (!isK && !isSlash) return;
  if (ui.modal && ui.modal.type !== 'gsearch') return;
  e.preventDefault();
  if (!(ui.modal && ui.modal.type === 'gsearch')) openModal('gsearch');
  const ge = document.getElementById('gsearch');
  if (ge) { ge.focus(); if (ge.select) ge.select(); }
  else setTimeout(function () { const g2 = document.getElementById('gsearch'); if (g2) { g2.focus(); if (g2.select) g2.select(); } }, 40);
});

/* 修炼错题本/收藏夹关键词搜索：输入框里按 Enter 触发搜索 */
document.addEventListener('keydown', function (e) {
  if (!e || e.key !== 'Enter') return;
  if (e.target && e.target.id === 'calc-answer') {
    e.preventDefault();
    if (view === 'dojo' && e.target && typeof calcCheck === 'function') calcCheck();
    return;
  }
  if (view !== 'practice') return;
  if (e.target && e.target.id === 'q-search') {
    e.preventDefault();
    const btn = document.querySelector('[data-act="q-search"]');
    if (btn) btn.click();
  }
});

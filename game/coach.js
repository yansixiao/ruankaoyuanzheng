/* 高项远征 · 陪练模式：易混概念对 + 游戏项目场景 + 分层解析 + 1/3/7 天间隔复测
 * 设计原则（edward 验证有效）：打开不用选，首页一个“继续陪练”直达下一小块；
 * 先场景后术语，讲完立刻判断，答错讲区别再变体复测；错题概念进复测队列。
 */
'use strict';

const COACH = (typeof window !== 'undefined' && window.GA_COACH) || { concepts: [], pairs: [] };
const COACH_BY_ID = new Map(COACH.concepts.map((c) => [c.id, c]));
const COACH_PAIR_BY_ID = new Map(COACH.pairs.map((p) => [p.id, p]));
const COACH_INTERVALS = [1, 3, 7]; // 答错后 1 天、答对后 3 天、再答对 7 天、再答对掌握

function coachAddDays(key, n) {
  const p = String(key || '').split('-').map(Number);
  const d = new Date(p[0] || 2026, (p[1] || 1) - 1, p[2] || 1);
  d.setDate(d.getDate() + n);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function coachToday() { return typeof todayKey === 'function' ? todayKey() : coachAddDays('2026-01-01', 0); }

/* ---------- 存档与种子 ---------- */
function coachEnsure() {
  if (typeof save === 'undefined' || !save) return { seeded: true, concepts: {}, pairsDone: {} };
  if (!save.coach || typeof save.coach !== 'object') save.coach = { seeded: false, concepts: {}, pairsDone: {} };
  const co = save.coach;
  if (!co.concepts || typeof co.concepts !== 'object') co.concepts = {};
  if (!co.pairsDone || typeof co.pairsDone !== 'object') co.pairsDone = {};
  if (!co.seeded) {
    co.seeded = true;
    const fresh = !(save.stats && save.stats.attempts) && !Object.keys(save.progress || {}).length && !Object.keys(save.wrong || {}).length;
    if (fresh) {
      // edward 已学种子（2026-12-24 对话陪练）：范围管理整章已串，3 个曾答错点优先复测。
      // 仅在无任何进度时生效，绝不覆盖已有存档；重置进度后会重新种子。
      const today = coachToday();
      for (const p of COACH.pairs) if (p.a === '范围管理') co.pairsDone[p.id] = today;
      for (const c of COACH.concepts) {
        if (c.a !== '范围管理') continue;
        co.concepts[c.id] = { state: 'learning', stage: 1, due: coachAddDays(today, 7), wrong: 0, right: 1, last: today };
      }
      for (const id of ['gold-plating', 'product-scope', 'validate-scope']) {
        co.concepts[id] = { state: 'review', stage: 0, due: coachAddDays(today, 1), wrong: 1, right: 0, last: today, seedWrong: true };
      }
      if (typeof persist === 'function') persist();
    }
  }
  return co;
}

/* 纯调度：给定旧条目与对错，算新条目（供测试） */
function coachSchedule(entry, correct, today) {
  const e = Object.assign({ state: 'learning', stage: 0, due: null, wrong: 0, right: 0 }, entry || {});
  e.last = today;
  if (!correct) {
    e.wrong++; e.stage = 0; e.state = 'review'; e.due = coachAddDays(today, COACH_INTERVALS[0]);
    return e;
  }
  e.right++;
  if (e.state === 'review' || e.due) {
    e.stage = Math.min(3, (e.stage || 0) + 1);
    if (e.stage >= 3) { e.state = 'mastered'; e.due = null; }
    else { e.state = 'review'; e.due = coachAddDays(today, COACH_INTERVALS[e.stage]); }
  } else {
    e.state = 'learning';
  }
  return e;
}

function coachDueConcepts(today) {
  const co = coachEnsure();
  today = today || coachToday();
  return Object.keys(co.concepts)
    .filter((id) => COACH_BY_ID.has(id) && co.concepts[id].due && co.concepts[id].due <= today && co.concepts[id].state !== 'mastered')
    .sort((a, b) => String(co.concepts[a].due).localeCompare(String(co.concepts[b].due)))
    .map((id) => COACH_BY_ID.get(id));
}

function coachNextPair() {
  const co = coachEnsure();
  return COACH.pairs.find((p) => !co.pairsDone[p.id]) || null;
}

/* 下一小块：到期复测优先，其次下一个概念对，再其次今日带学 */
function coachNextBlock() {
  const due = coachDueConcepts();
  if (due.length) {
    const take = due.slice(0, 5);
    return { kind: 'review', title: '到期复测 · ' + take.map((c) => c.n).join('、'), count: take.length, mins: Math.max(2, take.length * 2), concepts: take, dueTotal: due.length };
  }
  const pair = coachNextPair();
  if (pair) return { kind: 'pair', title: pair.t, count: 2, mins: 4, pair: pair };
  return { kind: 'guide', title: '今日带学 · 下一步', count: 5, mins: 10 };
}

/* ---------- 概念匹配 ---------- */
function coachTextHit(text, word) { return !!word && text.indexOf(word) >= 0; }
function coachMatchConcepts(q, limit) {
  if (!q) return [];
  const stem = String(q.q || '');
  const opts = (q.o || []).join(' ');
  const expl = String(q.e || '');
  const chN = (typeof CH_BY_ID !== 'undefined' && CH_BY_ID.get(q.c)) ? CH_BY_ID.get(q.c).n : null;
  const scored = [];
  for (const c of COACH.concepts) {
    let s = 0;
    const words = [c.n].concat(c.k || []);
    for (const w of words) {
      if (!w || w.length < 2) continue;
      if (coachTextHit(stem, w)) s += w === c.n ? 7 : 5;
      else if (coachTextHit(opts, w)) s += w === c.n ? 5 : 3;
      else if (coachTextHit(expl, w)) s += 1;
    }
    if (s > 0 && chN != null && c.ch === chN) s += 2;
    if (s > 0) scored.push({ c: c, s: s });
  }
  scored.sort((a, b) => b.s - a.s);
  return scored.slice(0, limit || 3).map((x) => x.c);
}
function coachConceptForOption(text) {
  const t = String(text || '');
  let best = null;
  for (const c of COACH.concepts) {
    const words = [c.n].concat(c.k || []);
    for (const w of words) {
      if (w && w.length >= 2 && t.indexOf(w) >= 0 && (!best || w.length > best.len)) best = { c: c, len: w.length };
    }
  }
  return best ? best.c : null;
}

/* ---------- 分层陪练解析（结构化，供测试；HTML 在下方） ---------- */
function coachExplainData(q, picked) {
  const matched = coachMatchConcepts(q, 3);
  const main = matched[0] || null;
  const correctText = (q.o && q.o[q.a]) || '';
  const negative = /不正确|错误的是|不包括|不属于|不恰当|不是/.test(String(q.q || ''));
  const correctConcept = coachConceptForOption(correctText) || main;
  let conclusion;
  if (negative) {
    conclusion = '这题是反着问的（选不正确/不包括的一项），先把题干的“不”字圈出来。正确选项是「' + correctText + '」，这个说法站不住脚' +
      (main ? '。本题考点「' + main.n + '」：' + main.one + ' ' + main.diff : '，其余选项的说法都成立。');
  } else if (main) {
    conclusion = '这题考「' + main.n + '」' + (main.pair && COACH_PAIR_BY_ID.get(main.pair) ? '（易混对：' + COACH_PAIR_BY_ID.get(main.pair).t + '）' : '') +
      '。选「' + correctText + '」。判断依据：' + main.diff;
  } else if (correctConcept) {
    conclusion = '这题考「' + correctConcept.n + '」。选「' + correctText + '」，因为' + correctConcept.one;
  } else {
    conclusion = '先抓题干关键词，再逐项排除。正确选项是「' + correctText + '」，理由看下方原解析，并用判断框架复核一遍。';
  }
  const options = (q.o || []).map((text, i) => {
    const oc = coachConceptForOption(text);
    let note;
    if (i === q.a) {
      note = negative
        ? '这正是题目要找的“不对的一项”' + (oc ? '。它涉及「' + oc.n + '」：' + oc.one : '。')
        : (main && oc && oc.id !== main.id ? '对。回到考点「' + main.n + '」：' + main.diff : (oc ? '对。' + oc.one : '对，与题干关键词对应，理由见原解析。'));
    } else if (oc && correctConcept && oc.id !== correctConcept.id) {
      note = '这是「' + oc.n + '」：' + oc.one + ' 和本题要选的「' + correctConcept.n + '」区别在于：' + (oc.diff || correctConcept.diff || '看主语和问法分辨。');
    } else if (oc) {
      note = '涉及「' + oc.n + '」：' + oc.one + (negative ? ' 这个说法本身成立，所以不是要选的“不正确”项。' : ' 但题干问的不是这个角度。');
    } else {
      note = negative
        ? '这个说法本身成立，不是题目要找的错误项；反着问的题先确认每个选项对不对。'
        : '题干没有指向这个说法。用框架排除：先找主语（功能还是工作）、再问是输入还是输出、谁提出的变更、发生在哪个阶段。';
    }
    return { i: i, text: text, correct: i === q.a, picked: picked === i, note: note, conceptId: oc ? oc.id : null };
  });
  const pair = main && main.pair ? COACH_PAIR_BY_ID.get(main.pair) : (correctConcept && correctConcept.pair ? COACH_PAIR_BY_ID.get(correctConcept.pair) : null);
  return {
    matched: matched.map((c) => c.id),
    main: main, correctConcept: correctConcept, negative: negative,
    conclusion: conclusion,
    scene: main ? main.scene : '把题干换成你的项目：签到活动、策划口头加需求、抽奖界面验收、版本上线——先想这件事在你项目里长什么样，再对术语。',
    options: options,
    hook: main ? main.hook : '先找主语，再问输入输出，最后看谁拍板。',
    pair: pair || null,
    fallback: !main
  };
}

function coachExplainHTML(q, picked) {
  const d = coachExplainData(q, picked);
  const L = (typeof LETTERS !== 'undefined') ? LETTERS : 'ABCDEFGH';
  const e = (typeof esc === 'function') ? esc : function (s) { return String(s == null ? '' : s); };
  const opts = d.options.map((o) =>
    '<li class="coach-opt' + (o.correct ? ' ok' : '') + (o.picked && !o.correct ? ' bad' : '') + '">' +
    '<b>' + (L[o.i] || (o.i + 1)) + '.</b> ' + e(o.text) + (o.picked ? ' <span class="coach-tag">你的选择</span>' : '') +
    '<div>' + e(o.note) + '</div></li>').join('');
  const variantBtn = d.pair
    ? '<button class="btn btn-paper btn-sm" data-act="coach-variant" data-id="' + d.pair.id + '">变体复测 · ' + e(d.pair.t) + '</button>'
    : '';
  return '<div class="explain-box coach-box">' +
    '<span class="ex-label">陪练解析</span>' +
    '<div class="coach-layer"><b>① 一句话结论</b><p>' + e(d.conclusion) + '</p></div>' +
    '<div class="coach-layer"><b>② 放到你的项目里</b><p>' + e(d.scene) + '</p></div>' +
    '<div class="coach-layer"><b>③ 选项辨析</b><ul class="coach-opts">' + opts + '</ul></div>' +
    '<div class="coach-layer"><b>④ 记忆钩子</b><p class="coach-hook">' + e(d.hook) + '</p></div>' +
    (d.pair ? '<div class="coach-layer"><b>⑤ 易混概念对</b><p>' + e(d.pair.t) + ' —— ' + e(d.pair.hook) + '</p></div>' : '') +
    (variantBtn ? '<div class="coach-actions">' + variantBtn + '<span class="coach-note">答错的概念已进 1/3/7 天复测队列</span></div>' : '') +
    '<div class="coach-layer coach-origin"><b>原解析</b><p>' + e(q.e || '本题暂无解析。') + '</p></div>' +
    '</div>';
}

/* ---------- 答题记录钩子（core.recordAnswer 调用） ---------- */
function coachRecordAnswer(q, correct) {
  try {
    const co = coachEnsure();
    const matched = coachMatchConcepts(q, 2);
    if (!matched.length) return;
    const today = coachToday();
    // 答错：主概念进复测队列；答对：只推进已在队列中的概念，避免队列被刷题灌满
    const targets = correct ? matched.filter((c) => co.concepts[c.id] && co.concepts[c.id].due) : [matched[0]];
    for (const c of targets) {
      co.concepts[c.id] = coachSchedule(co.concepts[c.id], correct, today);
      if (!correct) co.concepts[c.id].lastQid = q.id;
    }
    if (targets.length && typeof persist === 'function') persist();
  } catch (err) { /* 陪练记录失败不影响答题 */ }
}

/* ---------- 首页主按钮 ---------- */
function coachHomeCardHTML() {
  coachEnsure();
  const b = coachNextBlock();
  const co = save.coach;
  const mastered = Object.keys(co.concepts).filter((id) => co.concepts[id].state === 'mastered').length;
  const inQueue = Object.keys(co.concepts).filter((id) => co.concepts[id].due).length;
  const sub = b.kind === 'review'
    ? '有 ' + b.dueTotal + ' 个概念到期复测，先把错过的焊牢，再学新的。变体题优先，不是原题重刷。'
    : b.kind === 'pair'
      ? '一个易混概念对：先看游戏项目场景，再做判断题，答错立刻变体复测。不用选章节，点下去就开始。'
      : '概念对已学完，接着走今日带学下一步。';
  return '<section class="panel coach-card">' +
    '<div class="gc-head"><span class="gc-badge">陪练</span><b>继续陪练</b>' +
    '<span class="gc-progress">已掌握 ' + mastered + ' · 复测队列 ' + inQueue + '</span></div>' +
    '<p class="gc-desc">下一小块：<b>' + esc(b.title) + '</b> · ' + b.count + ' 题 · 约 ' + b.mins + ' 分钟</p>' +
    '<p class="gc-sub">' + esc(sub) + '</p>' +
    '<div class="gc-foot"><button class="btn btn-primary btn-lg coach-main-btn" data-act="coach-continue">继续陪练 ' + icon('arrowRight') + '</button>' +
    '<button class="btn btn-ghost" data-act="go" data-view="guide">今日带学</button>' +
    '<button class="btn btn-ghost" data-act="go" data-view="practice" data-tab="wrong">错题本</button></div>' +
    '</section>';
}

/* ---------- 概念对 / 复测会话 ---------- */
let coachUI = null; // {kind:'pair'|'review', pair, items:[{conceptId,q,why,teach}], idx, phase, picked, results:[]}

function coachPairItems(pair) {
  return pair.qs.map((q, i) => ({ conceptId: pair.cs[0], pairId: pair.id, q: q, why: q.why, variant: i > 0 }));
}
function coachReviewItems(concepts) {
  const items = [];
  for (const c of concepts) {
    const pair = c.pair ? COACH_PAIR_BY_ID.get(c.pair) : null;
    if (pair) {
      const entry = save.coach.concepts[c.id] || {};
      const q = pair.qs[Math.min(pair.qs.length - 1, (entry.stage || 0) % pair.qs.length)];
      items.push({ conceptId: c.id, pairId: pair.id, q: q, why: q.why, teach: c.scene + ' ' + c.diff, hook: c.hook });
    } else if (typeof QUESTIONS !== 'undefined') {
      const entry = save.coach.concepts[c.id] || {};
      const pool = QUESTIONS.filter((q) => q.id !== entry.lastQid && coachMatchConcepts(q, 1)[0] && coachMatchConcepts(q, 1)[0].id === c.id);
      if (pool.length) {
        const q = pool[Math.floor(Math.random() * pool.length)];
        items.push({ conceptId: c.id, pairId: null, q: q, why: coachExplainData(q, q.a).conclusion, teach: c.scene + ' ' + c.diff, hook: c.hook });
      }
    }
  }
  return items;
}

function coachStartContinue() {
  coachEnsure();
  const b = coachNextBlock();
  if (b.kind === 'review') {
    const items = coachReviewItems(b.concepts);
    if (items.length) {
      coachUI = { kind: 'review', title: b.title, items: items, idx: 0, phase: 'teach', picked: null, results: [] };
      view = 'coach'; render(); scrollTop(); return true;
    }
  }
  if (b.kind === 'pair') return coachStartPair(b.pair.id);
  view = 'guide'; render(); scrollTop(); return true;
}
function coachStartPair(pairId) {
  const pair = COACH_PAIR_BY_ID.get(pairId);
  if (!pair) return false;
  coachEnsure();
  coachUI = { kind: 'pair', title: pair.t, pair: pair, items: coachPairItems(pair), idx: 0, phase: 'teach', picked: null, results: [] };
  if (typeof closeModal === 'function') closeModal();
  view = 'coach'; render(); scrollTop(); return true;
}
function coachAnswer(idx) {
  if (!coachUI || coachUI.phase !== 'quiz') return;
  const item = coachUI.items[coachUI.idx];
  if (!item || idx < 0 || idx >= item.q.o.length) return;
  coachUI.picked = idx;
  coachUI.phase = 'feedback';
  const correct = idx === item.q.a;
  coachUI.results.push(correct);
  const co = coachEnsure();
  const today = coachToday();
  const ids = coachUI.kind === 'pair' && coachUI.pair ? coachUI.pair.cs : [item.conceptId];
  for (const id of ids) {
    if (!COACH_BY_ID.has(id)) continue;
    if (!correct) co.concepts[id] = coachSchedule(co.concepts[id], false, today);
    else if (co.concepts[id] && co.concepts[id].due) co.concepts[id] = coachSchedule(co.concepts[id], true, today);
    else if (!co.concepts[id]) co.concepts[id] = { state: 'learning', stage: 1, due: coachAddDays(today, 1), wrong: 0, right: 1, last: today };
  }
  if (typeof persist === 'function') persist();
  if (typeof sfx === 'function') sfx(correct ? 'correct' : 'wrong');
  render(); scrollTop();
}
function coachNext() {
  if (!coachUI) return;
  const item = coachUI.items[coachUI.idx];
  const correct = coachUI.picked === item.q.a;
  // 概念对：主问题答对可直接完成；答错必须做变体题。复测：逐题推进。
  if (coachUI.kind === 'pair' && coachUI.idx === 0 && correct) { coachFinish(); return; }
  if (coachUI.idx >= coachUI.items.length - 1) { coachFinish(); return; }
  coachUI.idx++; coachUI.picked = null; coachUI.phase = 'quiz';
  render(); scrollTop();
}
function coachFinish() {
  const co = coachEnsure();
  if (coachUI && coachUI.kind === 'pair' && coachUI.pair) {
    co.pairsDone[coachUI.pair.id] = coachToday();
    if (typeof persist === 'function') persist();
  }
  if (coachUI) coachUI.phase = 'done';
  render(); scrollTop();
}

function coachHTML() {
  if (!coachUI) { coachStartContinue(); if (!coachUI) return ''; }
  const ui2 = coachUI;
  const head = '<div class="quiz-topbar"><button class="quiz-back" data-act="coach-home">' + icon('arrowLeft') + ' 回首页</button>' +
    '<div class="quiz-mode">' + esc(ui2.title) + ' <span class="tag gold">' + (ui2.kind === 'review' ? '间隔复测' : '概念对陪练') + '</span></div>' +
    '<div class="quiz-hud"><span class="hud-pill">' + icon('book') + ' ' + Math.min(ui2.idx + 1, ui2.items.length) + ' / ' + ui2.items.length + '</span></div></div>';
  if (ui2.phase === 'done') {
    const right = ui2.results.filter(Boolean).length;
    const next = coachNextBlock();
    return '<div class="quiz-shell">' + head + '<div class="quiz-paper paper coach-paper">' +
      '<div class="qtext">这一小块完成：答对 ' + right + ' / ' + ui2.results.length + '。</div>' +
      '<p class="coach-teach">答错的概念已排进 1/3/7 天复测，答对的会在到期时用变体题再确认一次——错一次记得最牢，别怕错。</p>' +
      '<p class="coach-teach">下一小块：<b>' + esc(next.title) + '</b> · ' + next.count + ' 题 · 约 ' + next.mins + ' 分钟</p>' +
      '<div class="coach-actions"><button class="btn btn-primary btn-lg" data-act="coach-continue">继续陪练 ' + icon('arrowRight') + '</button>' +
      '<button class="btn btn-paper" data-act="coach-home">回首页</button></div></div></div>';
  }
  const item = ui2.items[ui2.idx];
  if (ui2.phase === 'teach') {
    let teach = '';
    if (ui2.kind === 'pair' && ui2.pair) {
      teach = '<div class="coach-layer"><b>先看场景</b><p>' + esc(ui2.pair.scene) + '</p></div>' +
        ui2.pair.teach.map((t) => '<p class="coach-teach">' + esc(t) + '</p>').join('') +
        '<div class="coach-layer"><b>记忆钩子</b><p class="coach-hook">' + esc(ui2.pair.hook) + '</p></div>';
    } else {
      const c = COACH_BY_ID.get(item.conceptId);
      teach = '<div class="coach-layer"><b>复测前先回想：' + esc(c ? c.n : '') + '</b><p>' + esc(item.teach || '') + '</p></div>' +
        '<div class="coach-layer"><b>记忆钩子</b><p class="coach-hook">' + esc(item.hook || '') + '</p></div>' +
        '<p class="coach-teach">下面是变体题，换了场景问同一个概念——判断得出来，才算真的记住。</p>';
    }
    return '<div class="quiz-shell">' + head + '<div class="quiz-paper paper coach-paper">' + teach +
      '<div class="coach-actions"><button class="btn btn-primary btn-lg" data-act="coach-begin">开始判断题 ' + icon('arrowRight') + '</button></div></div></div>';
  }
  const q = item.q;
  const answered = ui2.phase === 'feedback';
  const opts = q.o.map((text, i) => {
    let cls = 'option'; let mark = '';
    if (answered) {
      if (i === q.a) { cls += ' correct'; mark = '<span class="opt-mark">' + icon('check') + ' 正确答案</span>'; }
      else if (i === ui2.picked) { cls += ' wrong'; mark = '<span class="opt-mark" style="color:#9a3026">' + icon('x') + ' 你的选择</span>'; }
      else cls += ' dim';
    }
    return '<button class="' + cls + '" data-act="coach-answer" data-idx="' + i + '"' + (answered ? ' disabled' : '') + '><span class="letter">' + (LETTERS[i] || (i + 1)) + '</span><span class="opt-text">' + esc(text) + '</span>' + mark + '</button>';
  }).join('');
  let foot = '';
  if (answered) {
    const correct = ui2.picked === q.a;
    const isLast = ui2.idx >= ui2.items.length - 1 || (ui2.kind === 'pair' && ui2.idx === 0 && correct);
    foot = '<div class="explain-box coach-box"><span class="ex-label">' + (correct ? '答对了' : '错得值，这正是考试的坑') + '</span>' +
      '<p class="coach-teach">' + esc(item.why || '') + '</p>' +
      (!correct && ui2.kind === 'pair' && ui2.idx === 0 ? '<p class="coach-teach">记住区别，马上用一道变体题验一下——换个场景你还能判断出来，才算焊住。</p>' : '') +
      '</div><div class="coach-actions"><button class="btn btn-primary btn-lg" data-act="coach-next">' +
      (isLast ? '完成这一小块' : (!correct && ui2.kind === 'pair' && ui2.idx === 0 ? '来一道变体题' : '下一题')) + ' ' + icon('arrowRight') + '</button></div>';
  }
  return '<div class="quiz-shell">' + head + '<div class="quiz-paper paper coach-paper">' +
    '<div class="qtext"><span class="qnum">' + (ui2.idx + 1) + '.</span>' + esc(q.q) + '</div>' +
    '<div class="options">' + opts + '</div>' + foot + '</div></div>';
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { COACH, coachAddDays, coachSchedule, coachMatchConcepts, coachConceptForOption, coachExplainData };
}

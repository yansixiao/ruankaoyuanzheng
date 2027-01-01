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
    // 过程名+题型优先：题干主语是某过程（“控制范围”过程/控制范围的输入…）时，
    // 该过程概念压过条目里出现的单个概念词，避免组合题抓错主概念
    if (COACH_PROCESSES.indexOf(c.n) >= 0 &&
        (stem.indexOf('“' + c.n + '”') >= 0 || stem.indexOf(c.n + '过程') >= 0 ||
         stem.indexOf(c.n + '的输入') >= 0 || stem.indexOf(c.n + '的输出') >= 0 || stem.indexOf(c.n + '的工具') >= 0)) s += 20;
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

/* ---------- 过程名识别（主概念：过程名+题型优先，关键词只作辅助） ---------- */
const COACH_PROCESSES = ['制定项目章程', '制定项目管理计划', '指导与管理项目工作', '管理项目知识', '监控项目工作', '实施整体变更控制', '结束项目或阶段',
'规划范围管理', '收集需求', '定义范围', '创建WBS', '创建 WBS', '确认范围', '控制范围',
'规划进度管理', '定义活动', '排列活动顺序', '估算活动持续时间', '制定进度计划', '控制进度',
'规划成本管理', '估算成本', '制定预算', '控制成本',
'规划质量管理', '管理质量', '控制质量',
'规划资源管理', '估算活动资源', '获取资源', '建设团队', '管理团队', '控制资源',
'规划沟通管理', '管理沟通', '监督沟通',
'规划风险管理', '识别风险', '实施定性风险分析', '实施定量风险分析', '规划风险应对', '实施风险应对', '监督风险',
'规划采购管理', '实施采购', '控制采购',
'识别干系人', '规划干系人参与', '管理干系人参与', '监督干系人参与'];
function coachProcessInStem(stem) {
const s = String(stem || '');
let best = null;
for (const p of COACH_PROCESSES) {
const idx = s.indexOf(p);
if (idx < 0) continue;
// 过程名出现在编号条目之前才算题干主语；条目里出现的过程名是被判定对象
const circledIdx = s.search(/[①②③④⑤⑥⑦⑧⑨⑩]/);
if (circledIdx >= 0 && idx > circledIdx) continue;
if (!best || p.length > best.length) best = p;
}
return best? best.replace(/\s/g, ''): null;
}
function coachConceptByName(name) {
if (!name) return null;
return COACH.concepts.find((c) => c.n === name) || null;
}

/* ---------- 因果链教学数据（概念对 / 知识锦囊 / 组合解析共用） ---------- */
const COACH_CAUSAL = COACH.causal || {};
function coachCausalData(processName) {
return processName && COACH_CAUSAL[processName]? COACH_CAUSAL[processName]: null;
}
function coachCausalForConcept(concept) {
if (!concept) return null;
if (COACH_CAUSAL[concept.n]) return { name: concept.n, data: COACH_CAUSAL[concept.n]};
for (const name of Object.keys(COACH_CAUSAL)) {
if (COACH_CAUSAL[name].cid && COACH_CAUSAL[name].cid === concept.id) return { name: name, data: COACH_CAUSAL[name]};
}
return null;
}
function coachCausalHTML(processName, compact) {
const d = coachCausalData(processName);
if (!d) return '';
const e = (typeof esc === 'function')? esc: function (s) { return String(s == null? '': s);};
if (compact) {
return '<div class="coach-layer coach-causal"><b>为什么是这样 · ' + e(processName) + '</b><p>' + e(d.problem) + '</p>' +
'<p class="coach-hook">' + e(d.hook) + '</p></div>';
}
const inputs = (d.inputs || []).map((x) => '<li><b>' + e(x.n) + '</b>——' + e(x.why) + '</li>').join('');
const outputs = (d.outputs || []).map((x) => '<li><b>' + e(x.n) + '</b> → ' + e(x.to) + '</li>').join('');
return '<div class="coach-layer coach-causal"><b>为什么是这样 · ' + e(processName) + '的因果链</b>' +
'<p><b>解决什么问题：</b>' + e(d.problem) + '</p>' +
(d.scene? '<p><b>放到你的项目里：</b>' + e(d.scene) + '</p>': '') +
(inputs? '<p><b>输入为什么需要</b>（缺了它，哪一步判断就做不了）：</p><ul class="coach-chain">' + inputs + '</ul>': '') +
'<p><b>类别为什么这样分：</b>' + e(d.category) + '</p>' +
'<p><b>工具为什么用：</b>' + e(d.tools) + '</p>' +
(outputs? '<p><b>输出为什么产生、流向哪里：</b></p><ul class="coach-chain">' + outputs + '</ul>': '') +
'<p class="coach-hook">' + e(d.hook) + '</p></div>';
}

/* ---------- ITTO 分类词典 ---------- */
const COACH_ITTO_ITEMS = COACH.ittoItems || [];
function coachClassifyItem(text) {
const t = String(text || '').replace(/[\s。；;、,，：:（）()]/g, '');
if (!t) return null;
let best = null;
for (const it of COACH_ITTO_ITEMS) {
const n = it.n.replace(/\s/g, '');
if (t === n) return it;
if (t.indexOf(n) >= 0 && (!best || n.length > best.n.length)) best = it;
}
if (best) return best;
// 后缀规则（类别由产生时机决定）：子计划=规矩，基准=尺子，登记册/日志=台账
if (/管理计划$/.test(t) || /参与计划$/.test(t)) return { n: t, cat: '项目管理计划组件（子计划）', role: '事先约定的规矩：这一领域怎么管、偏差怎么处理', byRule: true};
if (/基准$/.test(t)) return { n: t, cat: '项目管理计划组件（基准）', role: '对照的尺子：批准后量偏差的依据', byRule: true};
if (/(登记册|日志)$/.test(t)) return { n: t, cat: '项目文件', role: '执行中不断更新的台账', byRule: true};
if (/变更请求$/.test(t)) return { n: t, cat: '过程输出', role: '判断之后开出的单子，批准后才实施', byRule: true};
return null;
}

/* ---------- 组合题 / 归属题解析（优先于单概念匹配） ---------- */
const COACH_CIRCLED = '①②③④⑤⑥⑦⑧⑨⑩';
function coachParseCombo(q) {
if (!q ||!q.o || q.o.length < 2) return null;
const stem = String(q.q || '');
const marks = stem.match(/[①②③④⑤⑥⑦⑧⑨⑩]/g);
if (!marks || marks.length < 3) return null;
const comboOpts = q.o.filter((o) => /^[①②③④⑤⑥⑦⑧⑨⑩、，,;；\s]+$/.test(String(o).trim()));
if (comboOpts.length < 2) return null;
const parts = stem.split(/([①②③④⑤⑥⑦⑧⑨⑩])/);
const items = [];
for (let i = 1; i < parts.length; i += 2) {
let text = String(parts[i + 1] || '');
text = text.replace(/【[^】]*】/g, ' ');
// 条目后若跟整句问法（。之后还有问句），只取第一句
const cut = text.search(/[。]\s*(以下|下列|其中|正确|错误)/);
if (cut > 0) text = text.slice(0, cut);
text = text.replace(/^[\s：:、,，；;]+/, '').replace(/[\s。；;、,，]+$/, '').trim();
if (text) items.push({ mark: parts[i], num: COACH_CIRCLED.indexOf(parts[i]) + 1, text: text});
}
if (items.length < 3) return null;
const sets = q.o.map((o) => {
const ms = String(o).match(/[①②③④⑤⑥⑦⑧⑨⑩]/g) || [];
return ms.map((m) => COACH_CIRCLED.indexOf(m) + 1);
});
if (!sets[q.a] ||!sets[q.a].length) return null;
const have = new Set(items.map((x) => x.num));
const allNums = Array.from(new Set(sets.flat())).sort((a, b) => a - b);
for (const n of allNums) {
if (!have.has(n)) items.push({ mark: COACH_CIRCLED[n - 1], num: n, text: '（题干未给出' + COACH_CIRCLED[n - 1] + '原文）', missing: true });
}
items.sort((a, b) => a.num - b.num);
const sequence = sets.some((set) => new Set(set).size !== set.length);
return { items: items, sets: sets, correctSet: sets[q.a], sequence: sequence };
}
function coachComboCriterion(stem, items) {
const s = String(stem || '');
const negative = /不包括|不属于|不正确|错误的是|不是/.test(s);
const avgLen = items.reduce((a, x) => a + x.text.length, 0) / Math.max(1, items.length);
if (/项目管理计划组件|计划组件/.test(s)) return { kind: 'category', label: '项目管理计划组件', negative: negative,
standard: '判定标准是类别归属，不是“会不会用到”：计划组件是开工前约定好的规矩（子计划）和尺子（基准）；执行中更新的台账是项目文件，判断之后才产生的单子是输出——后两类哪怕这个过程天天用，也不算计划组件。'};
if (/项目文件/.test(s) &&!/项目管理计划/.test(s)) return { kind: 'category', label: '项目文件', negative: negative,
standard: '判定标准是类别归属：项目文件是执行中不断更新的台账；开工前定的规矩和尺子是计划组件，判断之后才产生的单子是输出。'};
if (/输入/.test(s) &&!/输出/.test(s)) return { kind: 'io', label: '输入', negative: negative,
standard: '判定标准是流向：输入是干活前拿着的东西（规矩、尺子、台账、原始记录）；干完判断后才产生的叫输出，干活的手法叫工具与技术。'};
if (/输出/.test(s) &&!/输入/.test(s)) return { kind: 'io', label: '输出', negative: negative,
standard: '判定标准是流向：输出是这个过程判断/干活之后才产生的东西；拿着去干活的规矩、尺子、台账是输入，手边的方法是工具与技术。'};
if (/工具与技术|工具和技术|使用的工具|工具包括|技术包括/.test(s)) return { kind: 'io', label: '工具与技术', negative: negative,
standard: '判定标准是类别归属：工具与技术是干活的手法；规矩、尺子、台账是输入或文件，做出来的东西是输出。'};
if (avgLen > 14 || /说法|描述|正确的是|正确的有/.test(s)) return { kind: 'statement', label: '说法成立', negative: negative,
standard: '这是组合判断题：逐条判断每句话成立不成立，再拼组合。不要先看选项，先把每条的真假定下来。'};
return { kind: 'category', label: '属于题干所问类别', negative: negative,
standard: '判定标准是类别归属，不是“沾不沾边”：逐条问它是什么时候产生、起什么作用，再决定选不选。'};
}
function coachEvidence(expl, itemText) {
const e = String(expl || '');
if (!e ||!itemText) return '';
const key = itemText.replace(/[\s，。；、：:（）()]/g, '').slice(0, 8);
if (key.length < 4) return '';
const sentences = e.split(/[。\n；]/).map((x) => x.trim()).filter(Boolean);
const hit = sentences.find((x) => x.replace(/[\s，。；、：:（）()]/g, '').indexOf(key) >= 0 && x.length <= 160);
return hit || '';
}
function coachSequenceExplainData(q, picked, combo) {
const L = 'ABCDEFGH';
const order = combo.sets[q.a];
const nameOf = (n) => { const it = combo.items.find((x) => x.num === n); return it ? it.mark + it.text : String(n); };
const items = order.map((n, idx) => {
const it = combo.items.find((x) => x.num === n) || { mark: COACH_CIRCLED[n - 1], text: '' };
return { mark: it.mark, num: n, text: it.text, verdict: true, badge: '第' + (idx + 1) + '步', known: false,
cat: '流程顺序', role: '', why: '正确流程的第' + (idx + 1) + '步。顺序题先想因果：谁必须在谁之前发生、谁的结果是谁的输入，再拼序列，不要拿选项互猜。细节依据看下方原解析。' };
});
const options = (q.o || []).map((text, i) => {
const set = combo.sets[i] || [];
let note;
if (i === q.a) note = '对。正确顺序：' + order.map((n) => COACH_CIRCLED[n - 1]).join('→') + '。';
else {
let diffAt = set.findIndex((n, idx) => n !== order[idx]);
if (diffAt < 0) diffAt = Math.min(set.length, order.length);
note = '从第' + (diffAt + 1) + '步开始和正确流程分叉：这里应是「' + nameOf(order[diffAt]) + '」，你选的顺序这一步是「' + nameOf(set[diffAt]) + '」。回想因果：这一步的输入是谁的输出？';
}
return { i: i, text: text, correct: i === q.a, picked: picked === i, note: note };
});
return { combo: true, sequence: true, matched: [], main: null, mainLabel: '流程顺序判定', processName: null, causal: null,
criterion: { kind: 'sequence', label: '流程顺序', negative: false, standard: '' }, negative: false,
conclusion: '这是流程顺序题，判定标准是因果先后，不是选哪几条。正确顺序是 ' + order.map((n) => COACH_CIRCLED[n - 1]).join('→') + '，即 ' + (L[q.a] || '') + '「' + q.o[q.a] + '」。',
scene: '把每一步换成你版本发布的动作：拉代码、改、提审、合并——谁的结果是谁的输入，顺序自然就出来了。',
items: items, options: options, hook: '顺序题先排因果：输入从哪来，输出到哪去。', pair: null, fallback: false };
}
function coachComboExplainData(q, picked, combo) {
if (combo.sequence) return coachSequenceExplainData(q, picked, combo);
const stem = String(q.q || '');
const processName = coachProcessInStem(stem);
const causal = coachCausalData(processName);
const main = coachConceptByName(processName);
const crit = coachComboCriterion(stem, combo.items);
const correctText = (q.o && q.o[q.a]) || '';
const L = 'ABCDEFGH';
const items = combo.items.map((it) => {
const inCorrect = combo.correctSet.indexOf(it.num) >= 0;
const cls = (crit.kind === 'statement' && it.text.length > 12) ? null : coachClassifyItem(it.text);
// 因果链里这个条目为什么需要（输入推导优先）
let chainWhy = '';
if (causal) {
const hitIn = (causal.inputs || []).find((x) => it.text.indexOf(x.n.split('/')[0]) >= 0 || x.n.indexOf(it.text) >= 0);
const hitOut = (causal.outputs || []).find((x) => it.text.indexOf(x.n.split('/')[0]) >= 0 || x.n.indexOf(it.text) >= 0);
if (hitIn) chainWhy = hitIn.why;
else if (hitOut) chainWhy = '它是判断之后才产生的，流向：' + hitOut.to;
}
let why;
if (it.missing) {
why = '题库这道题题干缺了' + it.mark + '的原文，不编造。按正确答案它' + (inCorrect ? '应选' : '不应选') + '，内容依据看下方原解析。';
} else if (cls) {
why = cls.role + '。';
if (chainWhy) why += chainWhy + '。';
if (crit.kind!== 'statement') {
why += inCorrect
? '它属于「' + crit.label + '」，所以选。'
: '它不属于「' + crit.label + '」' + (processName? '——哪怕「' + processName + '」会用到它，类别不对也不能选': '') + '，所以不选。';
} else {
why += inCorrect? '这条说法成立，所以选。': '这条说法不成立，所以不选。';
}
} else {
const ev = coachEvidence(q.e, it.text);
why = (crit.kind === 'statement' ? '逐条判断说法真假，不贴类别标签。按正确答案它' : '分类词典未收录这一条，不硬编归属。按正确答案它') + (inCorrect? '应选': '不应选') +
(crit.kind === 'statement'? (inCorrect? '（说法成立）': '（说法不成立）'): '') +
'，依据看下方原解析' + (ev? '；原解析提到：“' + ev + '”': '') + '。';
if (chainWhy) why = chainWhy + '。' + why;
}
return { mark: it.mark, num: it.num, text: it.text, verdict: inCorrect, known:!!cls,
cat: cls? cls.cat: (crit.kind === 'statement' ? '说法判定' : '未收录（降级）'), role: cls? cls.role: '', why: why};
});
const options = (q.o || []).map((text, i) => {
const set = combo.sets[i] || [];
const extra = set.filter((n) => combo.correctSet.indexOf(n) < 0);
const missing = combo.correctSet.filter((n) => set.indexOf(n) < 0);
const nameOf = (n) => { const it = items.find((x) => x.num === n); return it? it.mark + it.text: String(n);};
let note;
if (i === q.a) note = '对。逐条判定后应选的就是这一组：' + combo.correctSet.map(nameOf).join('、') + '。';
else {
const bits = [];
if (extra.length) bits.push('多选了 ' + extra.map(nameOf).join('、') + '（类别不对或说法不成立，见逐条判定）');
if (missing.length) bits.push('漏选了 ' + missing.map(nameOf).join('、') + '（它属于「' + crit.label + '」，不能因为不眼熟就排除）');
note = bits.join('；') + '。组合题的错法就是换错条目——先逐条定真假/类别，再拼组合，不要拿选项互相猜。';
}
return { i: i, text: text, correct: i === q.a, picked: picked === i, note: note};
});
const mainLabel = processName
? '「' + processName + '」的' + (crit.label === '项目管理计划组件'? '输入构成（项目管理计划组件）': crit.label)
: '组合判定（' + crit.label + '）';
const wrongPicked = picked!= null && picked!== q.a;
const conclusion = '这题考' + mainLabel + '，不是考某一个条目本身。' + crit.standard +
' 逐条判定后应选 ' + combo.correctSet.map((n) => COACH_CIRCLED[n - 1]).join('') + '，即 ' + (L[q.a] || '') + '「' + correctText + '」。' +
(wrongPicked? '你选的组合错在换错了条目，下面逐条看你断在哪一环。': '');
return {
combo: true, matched: main? [main.id]: [], main: main, mainLabel: mainLabel,
processName: processName, causal: causal, criterion: crit, negative: crit.negative,
conclusion: conclusion,
scene: causal && causal.scene? causal.scene
: (main? main.scene: '把题干换成你的项目：签到活动、策划口头加需求、抽奖界面验收、版本上线——先想每条东西在你项目里是什么时候产生、起什么作用，再分类。'),
items: items, options: options,
hook: causal? causal.hook: '先分筐再选组合：规矩和尺子是计划组件，台账是项目文件，单子是输出，手法是工具。',
pair: main && main.pair? COACH_PAIR_BY_ID.get(main.pair): null,
fallback: false
};
}

/* ---------- 分层陪练解析（结构化，供测试；HTML 在下方） ---------- */
function coachExplainData(q, picked) {
  const combo = coachParseCombo(q);
  if (combo) return coachComboExplainData(q, picked, combo);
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
  if (d.combo) return coachComboExplainHTML(q, picked, d);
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


function coachComboExplainHTML(q, picked, d) {
  const L = (typeof LETTERS !== 'undefined') ? LETTERS : 'ABCDEFGH';
  const e = (typeof esc === 'function') ? esc : function (s) { return String(s == null ? '' : s); };
  const items = d.items.map((it) =>
    '<li class="coach-item' + (it.verdict ? ' ok' : ' no') + '">' +
    '<span class="coach-verdict">' + e(it.badge || (it.verdict ? '✓ 选' : '✗ 不选')) + '</span>' +
    '<b>' + e(it.mark) + e(it.text) + '</b>' +
    '<span class="coach-cat">' + e(it.cat) + '</span>' +
    '<div>' + e(it.why) + '</div></li>').join('');
  const opts = d.options.map((o) =>
    '<li class="coach-opt' + (o.correct ? ' ok' : '') + (o.picked && !o.correct ? ' bad' : '') + '">' +
    '<b>' + (L[o.i] || (o.i + 1)) + '.</b> ' + e(o.text) + (o.picked ? ' <span class="coach-tag">你的选择</span>' : '') +
    '<div>' + e(o.note) + '</div></li>').join('');
  const variantBtn = d.pair
    ? '<button class="btn btn-paper btn-sm" data-act="coach-variant" data-id="' + d.pair.id + '">变体复测 · ' + e(d.pair.t) + '</button>'
    : '';
  return '<div class="explain-box coach-box">' +
    '<span class="ex-label">陪练解析 · 组合题逐条判定</span>' +
    '<div class="coach-layer"><b>① 一句话结论</b><p>' + e(d.conclusion) + '</p></div>' +
    (d.processName ? coachCausalHTML(d.processName, false) : '') +
    '<div class="coach-layer"><b>② 放到你的项目里</b><p>' + e(d.scene) + '</p></div>' +
    '<div class="coach-layer"><b>③ 逐条判定</b><ul class="coach-items">' + items + '</ul></div>' +
    '<div class="coach-layer"><b>④ 选项组合差在哪</b><ul class="coach-opts">' + opts + '</ul></div>' +
    '<div class="coach-layer"><b>⑤ 记忆钩子</b><p class="coach-hook">' + e(d.hook) + '</p></div>' +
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

/* ---------- 复测队列（v0.31）：把排队中的概念列出来，可按到期或单个提前复测 ---------- */
function coachDaysBetween(fromKey, toKey) {
  const p = String(fromKey || '').split('-').map(Number);
  const q = String(toKey || '').split('-').map(Number);
  const a = Date.UTC(p[0] || 2026, (p[1] || 1) - 1, p[2] || 1);
  const b = Date.UTC(q[0] || 2026, (q[1] || 1) - 1, q[2] || 1);
  return Math.round((b - a) / 86400000);
}
function coachQueueEntries() {
  const co = coachEnsure();
  const today = coachToday();
  return Object.keys(co.concepts)
    .filter((id) => COACH_BY_ID.has(id) && co.concepts[id] && co.concepts[id].due && co.concepts[id].state !== 'mastered')
    .map((id) => {
      const entry = co.concepts[id];
      return { concept: COACH_BY_ID.get(id), entry: entry, due: String(entry.due), days: coachDaysBetween(today, entry.due) };
    })
    .sort((a, b) => a.due.localeCompare(b.due) || (b.entry.wrong || 0) - (a.entry.wrong || 0) || a.concept.n.localeCompare(b.concept.n));
}
function coachQueueHTML() {
  const list = coachQueueEntries();
  const due = list.filter((x) => x.days <= 0);
  let body;
  if (!list.length) {
    body = '<div class="cq-empty">' + icon('clock') + ' 复测队列是空的——答错一道陪练题，对应概念就会按 1 / 3 / 7 天排进来；到期后用变体题再确认一次，答对三次变已掌握。</div>';
  } else {
    const rows = list.map((x) => {
      const c = x.concept; const e = x.entry;
      const when = x.days < 0 ? '已过期 ' + (-x.days) + ' 天' : x.days === 0 ? '今天到期' : x.days + ' 天后到期';
      const stage = (Number(e.stage) || 0);
      return '<div class="cq-row' + (x.days <= 0 ? ' is-due' : '') + '">' +
        '<div class="cq-main"><b>' + esc(c.n) + '</b>' +
        '<small>' + when + '（' + esc(x.due) + '）· 第 ' + (stage + 1) + ' 段 / 3 · 错 ' + (e.wrong || 0) + ' 次 · 对 ' + (e.right || 0) + ' 次</small></div>' +
        '<button class="btn ' + (x.days <= 0 ? 'btn-primary' : 'btn-paper') + ' btn-sm" data-act="coach-queue-start" data-id="' + esc(c.id) + '">' + (x.days <= 0 ? '开始复测' : '提前复测') + '</button></div>';
    }).join('');
    body = '<p class="cq-sum">队列共 ' + list.length + ' 个概念 · 今日到期 ' + due.length + ' 个。' + (due.length ? '到期的会优先排在下一小块前面。' : '今天没有到期的，也可以点任意一个提前复测。') + '</p>' +
      '<div class="cq-list">' + rows + '</div>';
  }
  const foot = (due.length ? '<button class="btn btn-primary btn-lg" data-act="coach-queue-due">' + icon('target') + ' 开始复测到期（' + due.length + ' 个）</button>' : '') +
    '<button class="btn btn-paper" data-act="coach-continue">继续陪练</button>' +
    '<button class="btn btn-paper" data-act="close-modal">关闭</button>';
  return '<div class="modal-backdrop"><div class="modal-card" role="dialog" aria-modal="true" aria-label="复测队列">' +
    '<button class="modal-close" data-act="close-modal" aria-label="关闭">' + icon('close') + '</button>' +
    '<div class="modal-head"><div><h3>复测队列</h3><p>答错的概念按 1 / 3 / 7 天间隔排进这里：到期的先用变体题复测，答对三次变已掌握；答错会回到第 1 段重新排。</p></div></div>' +
    '<div class="modal-body">' + body + '<div class="modal-actions">' + foot + '</div></div>' +
  '</div></div>';
}
function coachStartQueue(conceptId) {
  coachEnsure();
  const all = coachQueueEntries();
  const list = conceptId
    ? all.filter((x) => x.concept.id === conceptId)
    : all.filter((x) => x.days <= 0).slice(0, 5);
  if (!list.length) return false;
  const concepts = list.map((x) => x.concept);
  const items = coachReviewItems(concepts);
  if (!items.length) return false;
  if (typeof closeModal === 'function') closeModal();
  coachUI = { kind: 'review', title: (conceptId ? '复测 · ' : '到期复测 · ') + concepts.map((c) => c.n).join('、'), items: items, idx: 0, phase: 'teach', picked: null, results: [] };
  view = 'coach'; render(); scrollTop(); return true;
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
    '<button type="button" class="gc-progress coach-queue-open" data-act="coach-queue" title="查看复测队列" aria-label="查看复测队列">已掌握 ' + mastered + ' · 复测队列 ' + inQueue + '</button></div>' +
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
  if (b.kind === 'review' && coachStartQueue(null)) return true;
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


/* 答错回指因果链断点：不是只报结论，指出哪一环没想通 */
function coachBreakpointHTML(ui2) {
  const ids = ui2.kind === 'pair' && ui2.pair ? ui2.pair.cs : [ui2.items[ui2.idx].conceptId];
  for (const id of ids) {
    const c = COACH_BY_ID.get(id);
    const hit = c ? coachCausalForConcept(c) : null;
    if (hit) {
      return '<p class="coach-teach"><b>回看因果链断点（' + esc(hit.name) + '）：</b>' + esc(hit.data.category) +
        ' 钩子：' + esc(hit.data.hook) + '</p>';
    }
  }
  return '';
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
      const causalProcs = ui2.pair.cs.map((id) => COACH_BY_ID.get(id)).filter(Boolean)
        .map((c) => coachCausalForConcept(c)).filter(Boolean);
      const causalHTML = causalProcs.length && causalProcs.length <= 2
        ? causalProcs.map((x) => coachCausalHTML(x.name, false)).join('')
        : causalProcs.map((x) => coachCausalHTML(x.name, true)).join('');
      teach = '<div class="coach-layer"><b>先看场景</b><p>' + esc(ui2.pair.scene) + '</p></div>' +
        ui2.pair.teach.map((t) => '<p class="coach-teach">' + esc(t) + '</p>').join('') +
        causalHTML +
        '<div class="coach-layer"><b>记忆钩子</b><p class="coach-hook">' + esc(ui2.pair.hook) + '</p></div>' +
        '<p class="coach-teach">为什么是这样先讲清了，下面判断题只是验一下你能不能自己推出来。</p>';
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
      (!correct ? coachBreakpointHTML(ui2) : '') +
      (!correct && ui2.kind === 'pair' && ui2.idx === 0 ? '<p class="coach-teach">记住区别，马上用一道变体题验一下——换个场景你还能判断出来，才算焊住。</p>' : '') +
      '</div><div class="coach-actions"><button class="btn btn-primary btn-lg" data-act="coach-next">' +
      (isLast ? '完成这一小块' : (!correct && ui2.kind === 'pair' && ui2.idx === 0 ? '来一道变体题' : '下一题')) + ' ' + icon('arrowRight') + '</button></div>';
  }
  return '<div class="quiz-shell">' + head + '<div class="quiz-paper paper coach-paper">' +
    '<div class="qtext"><span class="qnum">' + (ui2.idx + 1) + '.</span>' + esc(q.q) + '</div>' +
    '<div class="options">' + opts + '</div>' + foot + '</div></div>';
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { COACH, coachAddDays, coachSchedule, coachMatchConcepts, coachConceptForOption, coachExplainData, coachParseCombo, coachClassifyItem, coachCausalData, coachCausalForConcept, coachProcessInStem };
}

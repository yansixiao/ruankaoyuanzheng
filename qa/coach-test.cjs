/* 陪练模式测试：概念词典完整性 / 解析生成器 / 复测队列调度 / 种子与到期优先
 * 运行：node qa/coach-test.cjs（零依赖，Node 内置 assert）
 */
'use strict';
const assert = require('assert');
const path = require('path');
const root = path.join(__dirname, '..');

global.window = {};
require(path.join(root, 'game/data/questions.js'));
require(path.join(root, 'game/data/coach.js'));
const BANK = global.window.GA_BANK;
const COACH = global.window.GA_COACH;
global.CH_BY_ID = new Map(BANK.chapters.map((c) => [c.id, c]));
global.QUESTIONS = BANK.questions;
global.LETTERS = 'ABCDEFGH';
global.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
global.icon = () => '<svg></svg>';
let fakeToday = '2026-12-24';
global.todayKey = () => fakeToday;
global.persist = () => {};
global.save = null;

const coach = require(path.join(root, 'game/coach.js'));
let pass = 0;
function ok(name, fn) { fn(); pass++; console.log('PASS', name); }

/* ---------- 数据完整性 ---------- */
ok('概念与概念对数量达标', () => {
  assert(COACH.concepts.length >= 70, 'concepts=' + COACH.concepts.length);
  assert(COACH.pairs.length >= 16, 'pairs=' + COACH.pairs.length);
});
ok('范围+整合概念对完整覆盖', () => {
  const scope = COACH.pairs.filter((p) => p.a === '范围管理');
  const integ = COACH.pairs.filter((p) => p.a === '整合管理');
  assert(scope.length >= 8 && integ.length >= 8, scope.length + '/' + integ.length);
  for (const id of ['validate-vs-control', 'gold-vs-creep', 'product-vs-project', 'charter-vs-plan', 'data-info-report']) {
    assert(COACH.pairs.some((p) => p.id === id), 'missing pair ' + id);
  }
});
ok('引用完整性：pair.cs / concept.pair / 题目答案下标', () => {
  const cids = new Set(COACH.concepts.map((c) => c.id));
  const pids = new Set(COACH.pairs.map((p) => p.id));
  assert.strictEqual(cids.size, COACH.concepts.length, '概念 id 重复');
  for (const p of COACH.pairs) {
    for (const id of p.cs) assert(cids.has(id), p.id + ' 引用不存在概念 ' + id);
    assert(p.qs.length >= 2, p.id + ' 至少主问题+变体题');
    for (const q of p.qs) assert(q.a >= 0 && q.a < q.o.length && q.why, p.id + ' 题目不合法');
    assert(p.scene && p.teach.length >= 2 && p.hook, p.id + ' 讲解不完整');
  }
  for (const c of COACH.concepts) {
    if (c.pair) assert(pids.has(c.pair), c.id + ' 引用不存在概念对 ' + c.pair);
    assert(c.one && c.scene && c.hook && c.diff, c.id + ' 概念卡不完整');
  }
});

/* ---------- 匹配与解析生成 ---------- */
ok('范围题匹配到产品/项目范围', () => {
  const q = BANK.questions.find((x) => x.id === 8794);
  const ids = coach.coachMatchConcepts(q, 3).map((c) => c.id);
  assert(ids.includes('product-scope') && ids.includes('project-scope'), ids.join(','));
});
ok('分层解析字段齐全且选项辨析非空', () => {
  const q = BANK.questions.find((x) => x.id === 8794);
  const d = coach.coachExplainData(q, 1);
  assert(d.conclusion.includes('产品范围') && d.scene && d.hook && d.pair);
  assert.strictEqual(d.options.length, q.o.length);
  for (const o of d.options) assert(o.note && o.note.length > 8, '选项辨析为空');
  assert(d.options[1].picked && !d.options[1].correct);
});
ok('反向题识别', () => {
  const q = BANK.questions.find((x) => x.id === 8618);
  const d = coach.coachExplainData(q, 0);
  assert.strictEqual(d.negative, true);
  assert(d.conclusion.includes('反着问') && d.conclusion.includes('整合'));
});
ok('未匹配题优雅降级不空白不胡编', () => {
  const q = { id: -1, c: 999, q: 'Which word means hello in French?', o: ['Bonjour', 'Gracias', 'Danke', 'Ciao'], a: 0, e: 'Bonjour.' };
  const d = coach.coachExplainData(q, 1);
  assert.strictEqual(d.fallback, true);
  assert(d.conclusion && d.scene && d.hook);
  for (const o of d.options) assert(o.note.length > 8);
});
ok('题库匹配覆盖率（报告用，阈值防回归）', () => {
  let hit = 0;
  for (const q of BANK.questions) if (coach.coachMatchConcepts(q, 1).length) hit++;
  const pct = hit / BANK.questions.length;
  console.log('  coverage', hit + '/' + BANK.questions.length, (pct * 100).toFixed(1) + '%');
  assert(pct > 0.6, 'coverage regressed: ' + pct);
  for (const n of [8, 9]) {
    const ch = BANK.chapters.find((c) => c.n === n);
    const qs = BANK.questions.filter((q) => q.c === ch.id);
    const h = qs.filter((q) => coach.coachMatchConcepts(q, 1).length).length;
    console.log('  ch' + n, h + '/' + qs.length);
    assert(h / qs.length > 0.9, 'ch' + n + ' coverage low');
  }
});

/* ---------- 复测队列调度 ---------- */
ok('1/3/7 天间隔调度', () => {
  let e = coach.coachSchedule(null, false, '2026-12-24');
  assert.deepStrictEqual([e.state, e.stage, e.due], ['review', 0, '2026-12-25']);
  e = coach.coachSchedule(e, true, '2026-12-25');
  assert.deepStrictEqual([e.state, e.stage, e.due], ['review', 1, '2026-12-28']);
  e = coach.coachSchedule(e, true, '2026-12-28');
  assert.deepStrictEqual([e.state, e.stage, e.due], ['review', 2, '2027-01-04']);
  e = coach.coachSchedule(e, true, '2027-01-04');
  assert.deepStrictEqual([e.state, e.due], ['mastered', null]);
  e = coach.coachSchedule(e, false, '2027-01-10');
  assert.deepStrictEqual([e.state, e.stage, e.due], ['review', 0, '2027-01-11']);
});

/* ---------- 种子与到期优先（需要 coach 内部函数，经全局 save 驱动） ---------- */
// coach.js 未导出 ensure/nextBlock，这里用 vm 重新加载一份拿到内部函数
const fs = require('fs');
const vm = require('vm');
function loadCoachInternals() {
  const src = fs.readFileSync(path.join(root, 'game/coach.js'), 'utf8') +
    '\n;module.exports={coachEnsure,coachNextBlock,coachDueConcepts,coachRecordAnswer,coachHomeCardHTML,coachExplainHTML};';
  const m = { exports: {} };
  const sandbox = Object.assign(Object.create(null), global, { module: m, exports: m.exports, console });
  sandbox.window = global.window;
  vm.runInNewContext(src, sandbox, { filename: 'coach.js' });
  return m.exports;
}
ok('新存档种子：范围已学、3 个错点明天到期、下一块整合', () => {
  global.save = { stats: { attempts: 0 }, progress: {}, wrong: {}, coach: { seeded: false, concepts: {}, pairsDone: {} } };
  const inner = loadCoachInternals();
  const co = inner.coachEnsure();
  for (const id of ['gold-plating', 'product-scope', 'validate-scope']) {
    assert.strictEqual(co.concepts[id].due, '2026-12-25', id);
    assert.strictEqual(co.concepts[id].state, 'review');
  }
  const next = inner.coachNextBlock();
  assert.strictEqual(next.kind, 'pair');
  assert.strictEqual(next.pair.a, '整合管理');
  const html = inner.coachHomeCardHTML();
  assert(html.includes('继续陪练') && html.includes('coach-continue'));
});
ok('已有进度不种子不覆盖', () => {
  global.save = { stats: { attempts: 50 }, progress: { 1: { r: 1 } }, wrong: {}, coach: { seeded: false, concepts: {}, pairsDone: {} } };
  const inner = loadCoachInternals();
  const co = inner.coachEnsure();
  assert.strictEqual(Object.keys(co.pairsDone).length, 0);
  assert.strictEqual(Object.keys(co.concepts).length, 0);
});
ok('到期复测优先于新概念对', () => {
  global.save = { stats: { attempts: 50 }, progress: { 1: { r: 1 } }, wrong: {},
    coach: { seeded: true, concepts: { 'gold-plating': { state: 'review', stage: 0, due: '2026-12-24', wrong: 1, right: 0 } }, pairsDone: {} } };
  const inner = loadCoachInternals();
  const next = inner.coachNextBlock();
  assert.strictEqual(next.kind, 'review');
  assert(next.title.includes('镀金'));
});
ok('答错入队、答对推进（recordAnswer 钩子）', () => {
  global.save = { stats: { attempts: 50 }, progress: { 1: { r: 1 } }, wrong: {}, coach: { seeded: true, concepts: {}, pairsDone: {} } };
  const inner = loadCoachInternals();
  const q = { id: 424242, c: BANK.chapters.find((c) => c.n === 9).id, q: '团队主动增加需求外功能属于镀金还是范围蔓延？', o: ['镀金', '范围蔓延'], a: 0, e: '' };
  inner.coachRecordAnswer(q, false);
  const ids = Object.keys(global.save.coach.concepts);
  assert(ids.length >= 1 && global.save.coach.concepts[ids[0]].due === '2026-12-25', JSON.stringify(global.save.coach.concepts));
  fakeToday = '2026-12-25';
  inner.coachRecordAnswer(q, true);
  assert.strictEqual(global.save.coach.concepts[ids[0]].due, '2026-12-28');
  fakeToday = '2026-12-24';
});
ok('解析 HTML 分层齐全', () => {
  global.save = { stats: { attempts: 0 }, progress: {}, wrong: {}, coach: { seeded: false, concepts: {}, pairsDone: {} } };
  const inner = loadCoachInternals();
  const q = BANK.questions.find((x) => x.id === 8794);
  const html = inner.coachExplainHTML(q, 1);
  for (const s of ['一句话结论', '放到你的项目里', '选项辨析', '记忆钩子', '易混概念对', '变体复测', '原解析']) {
    assert(html.includes(s), 'missing layer ' + s);
  }
});

console.log('\ncoach-test: ' + pass + '/' + pass + ' PASS');

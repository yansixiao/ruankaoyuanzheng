/* 组合题/归属题解析 + 教学因果链测试
 * 运行：node qa/combo-test.cjs（零依赖）
 * 背景：用户实测第9章控制范围计划组件题，旧解析抓错主概念为「需求跟踪矩阵」；
 * 且纠正方向：教学阶段先讲清为什么（因果链），组合题逐条判定只是补救。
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
global.LETTERS = 'ABCDEFGH';
global.esc = (s) => String(s == null ? '' : s);
const coach = require(path.join(root, 'game/coach.js'));
let pass = 0;
function ok(name, fn) { fn(); pass++; console.log('PASS', name); }

/* ---------- 本题回归（id 8973，用户截图题） ---------- */
ok('本题主概念=控制范围输入构成，不是需求跟踪矩阵', () => {
  const q = BANK.questions.find((x) => x.id === 8973);
  const d = coach.coachExplainData(q, 3); // 用户选 D
  assert.strictEqual(d.combo, true);
  assert.strictEqual(d.main.id, 'control-scope');
  assert(d.mainLabel.includes('控制范围') && d.mainLabel.includes('输入构成'));
  assert(d.conclusion.includes('类别归属') && d.conclusion.includes('会不会用到'));
  assert.strictEqual(coach.coachMatchConcepts(q, 1)[0].id, 'control-scope', '过程名优先匹配');
});
ok('本题六条判定全对且引用因果链推导', () => {
  const q = BANK.questions.find((x) => x.id === 8973);
  const d = coach.coachExplainData(q, 3);
  assert.deepStrictEqual(d.items.map((i) => i.verdict), [true, true, true, false, true, false]);
  assert(d.items[0].cat.includes('基准') && d.items[0].why.includes('工期') && d.items[0].why.includes('成本'));
  assert(d.items[1].why.includes('需求怎么跟踪'));
  assert(d.items[2].why.includes('偏差确认后怎么走流程'));
  assert.strictEqual(d.items[3].cat, '项目文件');
  assert(d.items[3].why.includes('台账') && d.items[3].why.includes('会用到'));
  assert(d.items[4].why.includes('范围说明书+WBS+WBS词典') && d.items[4].why.includes('尺子'));
  assert.strictEqual(d.items[5].cat, '过程输出');
  assert(d.items[5].why.includes('判断之后') && d.items[5].why.includes('整体变更控制'));
  assert(d.hook.includes('两把尺') && d.hook.includes('两本规矩') && d.hook.includes('矩阵是台账'));
  assert(d.scene.includes('抽奖保底'));
  assert(d.options[3].note.includes('多选了') && d.options[3].note.includes('④') && d.options[3].note.includes('⑥'));
  assert(d.options[3].note.includes('漏选了') && d.options[3].note.includes('①') && d.options[3].note.includes('⑤'));
});

/* ---------- 教学因果链数据 ---------- */
ok('控制范围因果链含两把尺+两本规矩推导与类别逻辑', () => {
  const c = coach.coachCausalData('控制范围');
  assert(c && c.problem.includes('口头加需求'));
  const inputs = c.inputs.map((x) => x.n + x.why).join(' ');
  for (const k of ['范围基准', '绩效测量基准', '需求管理计划', '变更管理计划', '偏没偏', '工期']) {
    assert(inputs.includes(k), 'causal input missing ' + k);
  }
  assert(c.category.includes('两把尺') && c.category.includes('两本规矩'));
  assert(c.category.includes('台账') && c.category.includes('输出'));
  assert(c.category.includes('什么时候产生'));
  assert(c.tools.includes('偏差分析'));
  assert(c.outputs.some((o) => o.n === '变更请求' && o.to.includes('整体变更控制')));
});
ok('因果链覆盖：范围6+整合7全填，高频过程示范填充', () => {
  const scope = ['规划范围管理', '收集需求', '定义范围', '创建WBS', '确认范围', '控制范围'];
  const integ = ['制定项目章程', '制定项目管理计划', '指导与管理项目工作', '管理项目知识', '监控项目工作', '实施整体变更控制', '结束项目或阶段'];
  for (const n of scope.concat(integ)) {
    const c = coach.coachCausalData(n);
    assert(c && c.problem && c.inputs.length >= 2 && c.category && c.tools && c.outputs.length >= 1 && c.hook, 'causal incomplete ' + n);
  }
  const total = Object.keys(COACH.causal).length;
  console.log('  causal coverage', total + '/49');
  assert(total >= 25);
  for (const n of ['控制进度', '控制成本', '控制质量', '监督风险']) assert(coach.coachCausalData(n), n);
  assert.strictEqual(coach.coachCausalData('获取资源'), null, '未填充应明确降级为 null');
});
ok('ITTO 分类词典覆盖与后缀规则', () => {
  assert(COACH.ittoItems.length >= 140, 'ittoItems=' + COACH.ittoItems.length);
  assert.strictEqual(coach.coachClassifyItem('需求跟踪矩阵').cat, '项目文件');
  assert(coach.coachClassifyItem('绩效测量基准').cat.includes('计划组件'));
  assert.strictEqual(coach.coachClassifyItem('变更请求').cat, '过程输出');
  assert(coach.coachClassifyItem('偏差分析').cat.includes('工具'));
  assert(coach.coachClassifyItem('某领域管理计划').cat.includes('子计划'), '后缀规则');
  assert.strictEqual(coach.coachClassifyItem('量子纠缠基础设施'), null, '未收录不编造');
});

/* ---------- 组合题覆盖与跨章节抽查 ---------- */
ok('组合题覆盖统计（防回归）', () => {
  const circ = BANK.questions.filter((q) => /[①②③④⑤⑥⑦⑧⑨⑩]/.test(q.q));
  let parsed = 0, known = 0, total = 0, catQ = 0, catKnown = 0, catTotal = 0;
  for (const q of circ) {
    if (!coach.coachParseCombo(q)) continue;
    parsed++;
    const d = coach.coachExplainData(q, q.a);
    total += d.items.length;
    known += d.items.filter((i) => i.known).length;
    if (d.criterion.kind !== 'statement') {
      catQ++; catTotal += d.items.length;
      catKnown += d.items.filter((i) => i.known).length;
    }
    if (d.sequence) {
      assert.deepStrictEqual(d.items.map((i) => i.num), coach.coachParseCombo(q).sets[q.a], 'sequence order q' + q.id);
      continue;
    }
    // 逐条判定必须与正确答案组合一致
    const verdictSet = d.items.filter((i) => i.verdict).map((i) => i.num).sort();
    const correctSet = (q.o[q.a].match(/[①②③④⑤⑥⑦⑧⑨⑩]/g) || [])
      .map((m) => '①②③④⑤⑥⑦⑧⑨⑩'.indexOf(m) + 1).sort();
    assert.deepStrictEqual(verdictSet, correctSet, 'verdict mismatch q' + q.id);
    for (const it of d.items) assert(it.why && it.why.length > 10, 'why empty q' + q.id);
  }
  console.log('  circled', circ.length, 'combo parsed', parsed,
    'known items', known + '/' + total, (known / total * 100).toFixed(1) + '%',
    '| category/io Q', catQ, 'known', catKnown + '/' + catTotal, (catKnown / catTotal * 100).toFixed(1) + '%');
  assert(parsed >= 245, 'combo parse regressed ' + parsed);
});
ok('跨章节抽查：逐条判定、无硬贴类别', () => {
  const samples = [8626, 8801, 9023, 9281, 9748, 7724]; // 整合/范围/进度/质量/风险/信息化
  for (const id of samples) {
    const q = BANK.questions.find((x) => x.id === id);
    const d = coach.coachExplainData(q, (q.a + 1) % q.o.length);
    assert.strictEqual(d.combo, true, 'not combo ' + id);
    assert(d.items.length >= 4 && d.conclusion && d.hook);
    for (const it of d.items) {
      assert(it.why.length > 10);
      if (!it.known) assert(it.why.includes('不硬编') || it.why.includes('不贴类别标签'), 'unknown must degrade honestly ' + id);
    }
  }
  const tech = coach.coachExplainData(BANK.questions.find((x) => x.id === 7724), 0);
  assert(!tech.mainLabel.includes('工具与技术'), '新技术基础设施不应误判为工具题');
  const prog = coach.coachExplainData(BANK.questions.find((x) => x.id === 9023), 0);
  assert(prog.mainLabel.includes('排列活动顺序') && prog.items.every((i) => i.known), '进度项目文件题应全分类');
});
ok('普通单概念题保持六层解析不变', () => {
  const q = BANK.questions.find((x) => x.id === 8794);
  const d = coach.coachExplainData(q, 1);
  assert(!d.combo && d.conclusion && d.scene && d.hook && d.options.length === q.o.length);
});

console.log('\nALL PASS', pass);

/* 演武堂续学定位 + 知识锦囊陪练化测试
 * 运行：node qa/dojo-test.cjs（零依赖，Node 内置 assert + vm 沙盒加载游戏脚本）
 */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.join(__dirname, '..');

const store = {};
const sandbox = {
  console, setTimeout, clearTimeout, setInterval, clearInterval,
  localStorage: {
    getItem: (k) => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: (k) => { delete store[k]; }
  },
  document: {
    addEventListener: () => {},
    querySelector: () => null,
    querySelectorAll: () => [],
    getElementById: () => null,
    documentElement: { classList: { add: () => {}, remove: () => {} } }
  },
  navigator: {},
  location: { search: '' },
  requestAnimationFrame: (fn) => fn()
};
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
sandbox.window.addEventListener = () => {};
sandbox.window.scrollY = 0;
sandbox.window.scrollTo = () => {};
sandbox.__rendered = 0;
sandbox.render = () => { sandbox.__rendered++; };
sandbox.scrollTop = () => {};
sandbox.toast = () => {};
sandbox.sfx = () => {};
sandbox.closeModal = () => {};
vm.createContext(sandbox);

const files = [
  'game/data/questions.js', 'game/data/calc.js', 'game/data/calc-extra.js', 'game/data/case.js',
  'game/data/exam.js', 'game/data/know-a.js', 'game/data/know-b.js', 'game/data/know-c.js',
  'game/data/know-d.js', 'game/data/know-e.js', 'game/data/itto.js', 'game/data/itto-detail.js',
  'game/data/itto-defs.js', 'game/data/itto-why.js', 'game/data/coach.js',
  'game/util.js', 'game/core.js', 'game/guide.js', 'game/coach.js', 'game/dojo.js'
];
let code = files.map((f) => fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n');
code += `
;globalThis.__T = {
  normalizeSave, defaultSave, normalizeUiPos,
  dojoPos, dojoSavePos, dojoRestoreUI, dojoEnter, dojoFresh, dojoResumeLabel, dojoHasResume,
  dojoHTML, dojoHomeHintHTML, knowTabHTML, knowDetailHTML, knowOpen, knowNav, knowFilter,
  knowMatchConcept, knowCoachData, knowState, knowFilterSections, knowPickQuiz, knowAnswer,
  knowData, calcOpen, caseOpen, calcDetailHTML, caseDetailHTML,
  get save() { return save; }, set save(v) { save = v; },
  get view() { return view; }, set view(v) { view = v; },
  get dojoTab() { return dojoTab; },
  get knowUI() { return knowUI; }, set knowUI(v) { knowUI = v; },
  get calcUI() { return calcUI; }, get caseUI() { return caseUI; },
  get pendingScroll() { return _dojoPendingScroll; }
};`;
vm.runInContext(code, sandbox, { filename: 'game-bundle.js' });
const T = sandbox.__T;
let pass = 0;
function ok(name, fn) { fn(); pass++; console.log('PASS', name); }
function freshSave() { T.save = T.defaultSave(); T.view = 'dojo'; }

/* ---------- 老存档兼容与位置清洗 ---------- */
ok('老存档无 uiPos 时补默认且进度不丢', () => {
  const qid = sandbox.GA_BANK.questions[0].id;
  const out = T.normalizeSave({ xp: 120, progress: { [qid]: { r: 2, w: 1, streak: 2, last: 1 } } });
  assert.strictEqual(out.xp, 120);
  assert.strictEqual(out.progress[qid].r, 2);
  assert.strictEqual(out.uiPos.view, 'home');
  assert.strictEqual(out.uiPos.dojo.tab, 'journey');
  assert.strictEqual(Object.keys(out.dojo.knowCoach).length, 0);
});
ok('坏 uiPos 被清洗不崩', () => {
  const out = T.normalizeUiPos({
    view: 'hack', practiceTab: 'x',
    dojo: { tab: 'nope', scrollY: -5, know: { sectionId: 123, query: 'x'.repeat(200), filter: 'bad', quiz: { source: 'evil' } }, calc: { idx: 99999 } }
  });
  assert.strictEqual(out.view, 'home');
  assert.strictEqual(out.dojo.tab, 'journey');
  assert.strictEqual(out.dojo.scrollY, 0);
  assert.strictEqual(out.dojo.know.sectionId, null);
  assert.strictEqual(out.dojo.know.query.length, 60);
  assert.strictEqual(out.dojo.know.filter, 'all');
  assert.strictEqual(out.dojo.know.quiz, null);
  assert.strictEqual(out.dojo.calc.idx, 500);
});

/* ---------- 续学位置存取往返 ---------- */
ok('锦囊位置/搜索/筛选/判断题状态往返不丢', () => {
  freshSave();
  T.knowOpen('k9-validate');
  assert.strictEqual(T.knowUI.sectionId, 'k9-validate');
  T.knowUI.query = '确认范围';
  T.knowUI.filter = 'review';
  const html = T.knowDetailHTML(); // 生成判断题并写入 knowUI.quiz
  assert(html.includes('立刻判断一题'));
  assert(T.knowUI.quiz && T.knowUI.quiz.q, 'quiz generated');
  T.dojoSavePos();
  const label = T.dojoResumeLabel();
  assert(label.includes('知识锦囊') && label.includes('确认范围'), label);
  // 模拟离开后内存被清、重新进入
  T.knowUI = { sectionId: null, query: '', filter: 'all', quiz: null, resumed: false };
  T.dojoEnter(null);
  assert.strictEqual(T.dojoTab, 'know');
  assert.strictEqual(T.knowUI.sectionId, 'k9-validate');
  assert.strictEqual(T.knowUI.query, '确认范围');
  assert.strictEqual(T.knowUI.filter, 'review');
  assert.strictEqual(T.knowUI.resumed, true);
  const html2 = T.knowDetailHTML();
  assert(html2.includes('上次学到这里'), 'resume banner');
  assert(html2.includes('data-resume-anchor="know-k9-validate"'), 'highlight anchor');
});
ok('演武堂入口与续学条双入口齐全', () => {
  const bar = T.dojoHTML();
  assert(bar.includes('回到上次位置') && bar.includes('从头浏览'));
  const hint = T.dojoHomeHintHTML();
  assert(hint.includes('演武堂上次') && hint.includes('直达上次位置') && hint.includes('从头浏览'));
});
ok('从头浏览清位置不清掌握状态', () => {
  T.save.dojo.knowCoach['k9-validate'] = { state: 'mastered', stage: 3, due: null, wrong: 0, right: 3 };
  T.dojoFresh();
  assert.strictEqual(T.dojoTab, 'journey');
  assert.strictEqual(T.knowUI.sectionId, null);
  assert.strictEqual(T.save.dojo.knowCoach['k9-validate'].state, 'mastered');
});
ok('计算/案例停留题号恢复', () => {
  freshSave();
  const calcTopic = sandbox.GA_CALC.topics[0];
  T.calcOpen(calcTopic.id);
  T.calcUI.idx = 1; T.calcUI.input = '42'; T.calcUI.revealed = true;
  T.dojoSavePos();
  T.dojoRestoreUI('calc');
  assert.strictEqual(T.calcUI.topicId, calcTopic.id);
  assert.strictEqual(T.calcUI.idx, 1);
  assert.strictEqual(T.calcUI.input, '42');
  assert.strictEqual(T.calcUI.revealed, true);
  assert(T.calcDetailHTML().includes('陪练一句'));
  const ch = sandbox.GA_CASE.chapters[0];
  T.caseOpen(ch.id);
  T.caseUI.idx = 0; T.caseUI.draft = '我的提纲';
  T.dojoSavePos();
  T.dojoRestoreUI('case');
  assert.strictEqual(T.caseUI.chapterId, String(ch.id));
  assert.strictEqual(T.caseUI.draft, '我的提纲');
  assert(T.caseDetailHTML().includes('陪练一句'));
});

/* ---------- 知识锦囊陪练卡 ---------- */
ok('范围考点匹配概念词典并生成陪练卡', () => {
  freshSave();
  const sec = T.knowData().sections.find((s) => s.id === 'k9-validate');
  const cd = T.knowCoachData(sec);
  assert(cd.concept, 'concept matched');
  assert(cd.one && cd.scene && cd.confuse && cd.hook);
  assert(cd.scene.length > 20);
  const quiz = T.knowPickQuiz(sec);
  assert(quiz && quiz.q && quiz.q.o.length >= 2 && quiz.q.a >= 0);
  T.knowOpen('k9-validate');
  const html = T.knowDetailHTML();
  for (const kw of ['一句话', '放到你的项目里', '和谁最容易混', '记忆钩子', '核心考点', '立刻判断一题', '下一个考点']) {
    assert(html.includes(kw), 'missing ' + kw);
  }
});
ok('未匹配考点结构化降级不空白', () => {
  const secs = T.knowData().sections;
  let fallback = null;
  for (const sec of secs) {
    const cd = T.knowCoachData(sec);
    assert(cd.one && cd.scene && cd.confuse && cd.hook, sec.id + ' 陪练字段为空');
    if (cd.fallback && !fallback) fallback = sec;
  }
  assert(fallback, '应存在降级考点样本');
  const cd = T.knowCoachData(fallback);
  assert(cd.scene.includes('你的项目') || cd.scene.includes('项目里'));
  console.log('  降级样本:', fallback.id, fallback.title);
});
ok('锦囊判断题答错进复测队列、答对排到期确认', () => {
  freshSave();
  T.knowOpen('k9-validate');
  T.knowDetailHTML();
  const quiz = T.knowUI.quiz;
  const wrongIdx = quiz.q.o.findIndex((_, i) => i !== quiz.q.a);
  T.knowAnswer(wrongIdx);
  let entry = T.save.dojo.knowCoach['k9-validate'];
  assert(entry && entry.state === 'review' && entry.due, JSON.stringify(entry));
  assert.strictEqual(T.knowState(T.knowData().sections.find((s) => s.id === 'k9-validate')), 'learning'); // due 是明天，今天还不算到期
  entry.due = '2000-01-01';
  assert.strictEqual(T.knowState(T.knowData().sections.find((s) => s.id === 'k9-validate')), 'review');
  // 换题后答对推进
  T.knowUI.quiz = null; T.save.uiPos.dojo.know.quiz = null;
  T.knowDetailHTML();
  T.knowAnswer(T.knowUI.quiz.q.a);
  entry = T.save.dojo.knowCoach['k9-validate'];
  assert(entry.right >= 1 && entry.due > '2000-01-01', JSON.stringify(entry));
});
ok('状态筛选与列表徽标/上次标记', () => {
  freshSave();
  T.save.dojo.knowCoach['k9-validate'] = { state: 'mastered', stage: 3, due: null, wrong: 0, right: 3 };
  T.save.dojo.knowCoach['k9-wbs'] = { state: 'review', stage: 0, due: '2000-01-01', wrong: 1, right: 0 };
  const secs = T.knowData().sections;
  assert(T.knowFilterSections(secs, 'mastered', '').some((s) => s.id === 'k9-validate'));
  assert(T.knowFilterSections(secs, 'review', '').some((s) => s.id === 'k9-wbs'));
  assert(!T.knowFilterSections(secs, 'new', '').some((s) => s.id === 'k9-validate'));
  assert(T.knowFilterSections(secs, 'all', '确认范围').length >= 1);
  T.knowOpen('k9-wbs');
  T.knowUI.sectionId = null;
  const html = T.knowTabHTML();
  assert(html.includes('已掌握') && html.includes('待复测') && html.includes('上次学到这里'));
  assert(html.includes('data-act="know-filter"'));
});
ok('123 考点全部能生成陪练卡与判断题或明确降级', () => {
  freshSave();
  const secs = T.knowData().sections;
  assert.strictEqual(secs.length, 123);
  let pairQuiz = 0, bankQuiz = 0, noQuiz = 0, matched = 0;
  for (const sec of secs) {
    const cd = T.knowCoachData(sec);
    if (cd.concept) matched++;
    const quiz = T.knowPickQuiz(sec);
    if (!quiz) noQuiz++;
    else if (quiz.source === 'pair') pairQuiz++;
    else bankQuiz++;
  }
  console.log('  概念匹配 ' + matched + '/123 · 概念对题 ' + pairQuiz + ' · 本章真题 ' + bankQuiz + ' · 无题降级 ' + noQuiz);
  assert(matched >= 40, 'matched=' + matched);
  assert(pairQuiz + bankQuiz >= 110, 'quiz coverage');
});

console.log('\nALL PASS (' + pass + ')');

/* 高项远征 · 零基础带学：每天 4 小步，照着做就行 */
'use strict';

const GUIDE_STEPS = [
  { id: 'read', ic: 'book', title: '读一个考点', mins: '约 2 分钟', desc: '用人话先看懂一个知识点：核心考点、口诀和易错提醒。', btn: '去读今天的考点' },
  { id: 'quiz', ic: 'target', title: '做 5 道题', mins: '约 4 分钟', desc: '只做 5 道。不会就点「不会，直接看解析」，错了也没关系。', btn: '开始 5 道题' },
  { id: 'wrong', ic: 'refresh', title: '把错题弄懂', mins: '约 2 分钟', desc: '做错的题自动进错题本。重练一遍，答对就移出；没有错题就直接过关。', btn: '重练错题' },
  { id: 'daily', ic: 'bolt', title: '答今天的每日一题', mins: '约 1 分钟', desc: '睡前热热身，答对还能续上每日连对。', btn: '去答每日一题' }
];

function guideEnsure() {
  if (!save.guide || typeof save.guide !== 'object') save.guide = {};
  const today = todayKey();
  if (save.guide.date !== today) {
    save.guide.date = today;
    save.guide.steps = {};
  }
  if (!save.guide.steps || typeof save.guide.steps !== 'object') save.guide.steps = {};
  if (!save.guide.knowRead || typeof save.guide.knowRead !== 'object') save.guide.knowRead = {};
  if (!save.guide.doneDays || typeof save.guide.doneDays !== 'object') save.guide.doneDays = {};
  return save.guide;
}
function guideDayShift(key, delta) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(key || ''));
  if (!m) return '';
  return todayKey(new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + delta));
}
function guideDoneDays() {
  const g = guideEnsure();
  const out = {};
  Object.keys(g.doneDays).forEach(function (k) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(k)) out[k] = 1;
  });
  return out;
}
function guideTotalDays() { return Object.keys(guideDoneDays()).length; }
function guideStreak() {
  const days = guideDoneDays();
  const today = todayKey();
  let cursor = days[today] ? today : guideDayShift(today, -1);
  let n = 0;
  while (days[cursor]) { n++; cursor = guideDayShift(cursor, -1); }
  return n;
}
function guideRecordDay() {
  const g = guideEnsure();
  const today = todayKey();
  if (!g.doneDays[today]) { g.doneDays[today] = Date.now(); return true; }
  return false;
}
function guideStepDone(id) { return !!guideEnsure().steps[id]; }
function guideDoneCount() {
  const g = guideEnsure();
  return GUIDE_STEPS.filter(function (s) { return !!g.steps[s.id]; }).length;
}
function guideAllDone() { return guideDoneCount() >= GUIDE_STEPS.length; }
function guideCurrentStep() {
  const g = guideEnsure();
  return GUIDE_STEPS.find(function (s) { return !g.steps[s.id]; }) || null;
}
function guideComplete(id) {
  const g = guideEnsure();
  if (!g.steps[id]) {
    g.steps[id] = Date.now();
    if (guideAllDone()) guideRecordDay();
    persist();
    return true;
  }
  return false;
}
function guideKnowSection() {
  const d = knowData();
  if (!d.sections.length) return null;
  const read = guideEnsure().knowRead || {};
  const fresh = d.sections.find(function (s) { return !read[s.id]; });
  return fresh || d.sections[0] || null;
}
function guideTargetChapterId(sec) {
  if (!sec) return null;
  const m = /第\s*(\d+)\s*章/.exec(String(sec.group || ''));
  if (!m) return null;
  const n = Number(m[1]);
  const c = CHAPTERS.find(function (ch) { return Number(ch.n) === n && CH_QS.get(ch.id) && CH_QS.get(ch.id).length; });
  return c ? c.id : null;
}
function guideQuizQuestions() {
  const sec = guideKnowSection();
  const cid = guideTargetChapterId(sec);
  let pool = cid ? CH_QS.get(cid) : null;
  if (!pool || !pool.length) pool = QUESTIONS;
  return shuffle(pool).slice(0, Math.min(5, pool.length));
}
function guideStartQuiz() {
  const qs = guideQuizQuestions();
  if (!qs.length) { toast('暂时没有可用的题目', 'bad', 'x'); return false; }
  ui.origin = 'guide';
  return startSession({ mode: 'guide', title: '今日带学 · 5 道题', qs: qs, replay: { type: 'guide' } });
}
function guideStartWrong() {
  const pool = Object.keys(save.wrong).map(Number).filter(function (id) { return QUESTION_BY_ID.has(id); }).map(function (id) { return QUESTION_BY_ID.get(id); });
  if (!pool.length) {
    guideComplete('wrong');
    sfx('ach');
    toast('今天没有错题，第 3 步直接过关', 'good', 'check');
    render();
    return false;
  }
  ui.origin = 'guide';
  return startSession({ mode: 'guidewrong', title: '今日带学 · 错题重练', qs: shuffle(pool).slice(0, Math.min(5, pool.length)), replay: { type: 'guidewrong' } });
}
function guideStep(id) {
  if (id === 'read') {
    const sec = guideKnowSection();
    if (!sec) { toast('知识锦囊还没准备好', 'info', 'book'); return; }
    go('dojo', 'know');
    knowOpen(String(sec.id));
  } else if (id === 'quiz') {
    guideStartQuiz();
  } else if (id === 'wrong') {
    guideStartWrong();
  } else if (id === 'daily') {
    go('home');
    setTimeout(function () {
      const el = document.querySelector('.daily-card');
      if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }, 80);
  }
}
function guideReadDone() {
  const sec = knowSectionById(knowUI.sectionId);
  if (!sec) return;
  guideEnsure();
  save.guide.knowRead[String(sec.id)] = Date.now();
  if (typeof knowMarkRead === 'function') knowMarkRead(sec);
  persist();
  const first = guideComplete('read');
  sfx(first ? 'ach' : 'click');
  toast(first ? '读懂了，第 1 步完成' : '已标记为读懂', 'good', 'check');
  render();
}
function guideCardHTML() {
  guideEnsure();
  const done = guideDoneCount();
  const total = GUIDE_STEPS.length;
  const cur = guideCurrentStep();
  const complete = !cur;
  const sec = cur && cur.id === 'read' ? guideKnowSection() : null;
  const desc = complete
    ? '今天的 4 步全部做完了。明天再来，或者去试炼场加练。'
    : ('今天还差 ' + (total - done) + ' 步 · 下一步：' + cur.title + (sec ? '（推荐：' + sec.title + '）' : ''));
  const streak = guideStreak();
  const totalDays = guideTotalDays();
  const streakText = !totalDays
    ? '打卡还没开始：今天做完 4 步，记下第 1 天'
    : (streak > 0
      ? ('已连续带学 <b>' + streak + '</b> 天 · 累计 <b>' + totalDays + '</b> 天')
      : ('连续带学中断了 · 今天做完 4 步重新连上（累计 <b>' + totalDays + '</b> 天）'));
  return '<section class="panel guide-card' + (complete ? ' complete' : '') + '">' +
    '<div class="gc-head"><span class="gc-badge">零基础</span><b>今日带学</b><span class="gc-progress">' + done + ' / ' + total + ' 步</span></div>' +
    '<div class="gc-bar"><i style="width:' + Math.round((done / total) * 100) + '%"></i></div>' +
    '<p class="gc-desc">' + esc(desc) + '</p>' +
    '<p class="gc-sub">每天 4 小步，约 10 分钟；不用懂基础，照着做就行。不会就点「不会，直接看解析」。</p>' +
    '<p class="gc-streak">' + icon('calendar') + ' ' + streakText + '</p>' +
    '<div class="gc-foot"><button class="btn btn-primary" data-act="go" data-view="guide">' + (complete ? '看看今天的带学' : (done > 0 ? '继续今天的带学' : '开始今天的带学')) + ' ' + icon('arrowRight') + '</button>' +
      (complete ? '<span class="gc-done">' + icon('check') + ' 今日已完成</span>' : '') +
    '</div>' +
  '</section>';
}
function guideHTML() {
  guideEnsure();
  const done = guideDoneCount();
  const total = GUIDE_STEPS.length;
  const cur = guideCurrentStep();
  const sec = guideKnowSection();
  const wrongCount = Object.keys(save.wrong || {}).length;
  const streak = guideStreak();
  const totalDays = guideTotalDays();
  const streakLine = !totalDays
    ? '还没开始带学打卡：今天做完 4 步，就算第 1 天'
    : (streak > 0
      ? '已连续带学 ' + streak + ' 天 · 累计 ' + totalDays + ' 天'
      : '连续带学中断了 · 今天做完 4 步就能重新连上（累计 ' + totalDays + ' 天）');
  const steps = GUIDE_STEPS.map(function (st, i) {
    const isDone = guideStepDone(st.id);
    const isCur = !!cur && cur.id === st.id;
    let extra = '';
    if (st.id === 'read' && sec) extra = '<div class="gs-extra">今天推荐：' + esc(sec.title) + '（' + esc(sec.group || '综合知识') + '）</div>';
    if (st.id === 'wrong') extra = '<div class="gs-extra">' + (wrongCount ? '错题本里有 ' + wrongCount + ' 题，重练一轮就过关。' : '错题本现在是空的，点一下直接过关。') + '</div>';
    let action = '';
    if (isDone) {
      if (st.id === 'read' && sec) action = '<button class="btn btn-paper btn-sm" data-act="guide-step" data-id="read">再读一个考点</button>';
    } else {
      action = '<button class="btn ' + (isCur ? 'btn-primary' : 'btn-paper') + ' btn-sm" data-act="guide-step" data-id="' + st.id + '">' + st.btn + ' ' + icon('arrowRight') + '</button>';
    }
    return '<li class="guide-step' + (isDone ? ' done' : '') + (isCur ? ' current' : '') + '">' +
      '<div class="gs-num">' + (isDone ? icon('check') : String(i + 1)) + '</div>' +
      '<div class="gs-body"><div class="gs-title-row"><b>' + st.title + '</b><span class="gs-min">' + st.mins + '</span>' +
        (isDone ? '<span class="gs-done-tag">已完成</span>' : (isCur ? '<span class="gs-cur-tag">现在做这一步</span>' : '<span class="gs-todo-tag">待完成</span>')) +
      '</div><p class="gs-desc">' + st.desc + '</p>' + extra +
      (action ? '<div class="gs-actions">' + action + '</div>' : '') +
      '</div></li>';
  }).join('');
  return '<div class="guide-shell">' +
    '<div class="guide-head"><div><div class="eyebrow">零基础带学</div><h1 class="hero-title" style="font-size:34px">照着做，就能过。</h1>' +
      '<p class="section-sub">不用先懂专业名词。每天 4 小步、约 10 分钟：读一个考点 → 做 5 道题 → 把错题弄懂 → 答每日一题。' +
      (cur ? '' : ' 今天 4 步都做完了，可以继续去章节地图或试炼场加练。') + '</p>' +
      '<p class="guide-streak">' + icon('calendar') + ' ' + esc(streakLine) + '</p></div>' +
      '<div class="guide-progress"><b>' + done + ' / ' + total + '</b><small>今日完成</small><div class="gc-bar"><i style="width:' + Math.round((done / total) * 100) + '%"></i></div></div>' +
    '</div>' +
    '<div class="guide-tip">' + icon('info') + ' 做题遇到不会的，直接点「不会，直接看解析」——算错不要紧，错题会自动收进错题本，下一步就是把它弄懂。</div>' +
    '<ol class="guide-steps">' + steps + '</ol>' +
    '<div class="guide-foot"><button class="btn btn-paper" data-act="go" data-view="home">' + icon('arrowLeft') + ' 回首页</button>' +
      '<button class="btn btn-paper" data-act="go" data-view="trials">' + icon('trials') + ' 去试炼场</button>' +
      '<span class="muted" style="font-size:12px">进度按天重置，旧存档自动补字段。</span></div>' +
  '</div>';
}

/* 高项远征 · 基础工具：题库索引、图标、音效、存档、特效 */
'use strict';

window.__GA_READY__ = false;

/* ================= 数据索引 ================= */
const BANK = window.GA_BANK;
const QUESTIONS = BANK.questions;
const NOTES = BANK.notes || [];
const CHAPTERS = BANK.chapters;
const QUESTION_BY_ID = new Map(QUESTIONS.map((q) => [q.id, q]));
const NOTE_BY_ID = new Map(NOTES.map((q) => [q.id, q]));
const CH_BY_ID = new Map(CHAPTERS.map((c) => [c.id, c]));
const CH_QS = new Map(CHAPTERS.map((c) => [c.id, []]));
for (const q of QUESTIONS) {
  if (CH_QS.has(q.c)) CH_QS.get(q.c).push(q);
}
const TOTAL_Q = QUESTIONS.length;
const CH_WITH_Q = CHAPTERS.filter((c) => c.count > 0);
const LETTERS = 'ABCDEFGH';

const NAVS = [
  { id: 'home', label: '首页', icon: 'home' },
  { id: 'practice', label: '修炼', icon: 'practice' },
  { id: 'dojo', label: '演武', icon: 'sparkles' },
  { id: 'trials', label: '试炼', icon: 'trials' },
  { id: 'academy', label: '书院', icon: 'academy' }
];
const NAV_LABEL = { home: '首页', practice: '修炼', dojo: '演武堂', trials: '试炼场', academy: '书院', guide: '今天的带学' };
const NAV_IDS = NAVS.map((n) => n.id);

const MODE_LABEL = {
  chapter: '章节闯关', boss: '首领战', all: '全章刷题', chapterWrong: '错题重练',
  wrong: '错题本', fav: '收藏练习', dailytrial: '每日一练', quicktrial: '限时刷题',
  daily: '每日一题', exam: '考试', guide: '带学闯关', guidewrong: '错题重练', knowpractice: '随堂练习', coachreview: '间隔复测', examretry: '错题重练', retryone: '单题重做'
};

const ITEMS = {
  eye: { id: 'eye', name: '慧眼符', icon: 'eye', price: 50, desc: '作答前使用，排除 1 个错误选项。章节闯关、首领战、错题重练中都能用。' },
  shield: { id: 'shield', name: '护心镜', icon: 'shield', price: 100, desc: '答错时自动抵挡 1 次掉心。章节闯关与首领战有效，每场每面镜挡一次。' },
  revive: { id: 'revive', name: '还魂丹', icon: 'revive', price: 150, desc: '3 心耗尽时自动复活 1 心，每场限用 1 颗。' }
};

/* ================= 小工具 ================= */
const $ = (sel, root = document) => (root || document).querySelector(sel);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}

function mulberry32(a) {
  a = a >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}

function seededShuffle(arr, rng) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}

function todayKey(d) {
  d = d || new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function yesterdayKey() { return todayKey(new Date(Date.now() - 86400000)); }

function fmtDate(ts) {
  if (!ts) return '';
  const d = new Date(ts);
  return (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}
function fmtClock(ms) {
  ms = Math.max(0, ms);
  const total = Math.floor(ms / 1000);
  const s = total % 60, m = Math.floor(total / 60) % 60, h = Math.floor(total / 3600);
  if (h > 0) return h + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}

function chapterLabel(c) {
  if (!c) return '';
  return c.n > 0 ? ('第 ' + c.n + ' 章') : '番外';
}

/* ================= 图标 ================= */
const ICONS = {
  search: '<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5 21 21"/>',
  home: '<path d="M3 11.2 12 4l9 7.2"/><path d="M5.5 9.8V20h13V9.8"/><path d="M10 20v-5.5h4V20"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
  practice: '<path d="M4 6.2C4 4.98 4.98 4 6.2 4H20v14.5H6.2C4.98 18.5 4 19.4 4 20.5z"/><path d="M4 6.2v14.3"/><path d="M8 8.5h8M8 12h6"/>',
  trials: '<path d="M12 3 4.5 6.5v5.2c0 4.7 3.2 7.9 7.5 9.3 4.3-1.4 7.5-4.6 7.5-9.3V6.5z"/><path d="m8.8 12 2.2 2.2 4.2-4.4"/>',
  academy: '<path d="M3 9.2 12 4.5l9 4.7-9 4.7z"/><path d="M7 11.6v4.7c2.2 1.5 7.8 1.5 10 0v-4.7"/><path d="M21 9.5v5"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.4v9.2M9.4 9.8c0-1 1.1-1.8 2.6-1.8s2.6.8 2.6 1.8-1 1.6-2.6 1.9-2.6.8-2.6 1.9 1.1 1.8 2.6 1.8 2.6-.8 2.6-1.8"/>',
  heart: '<path d="M12 20s-7.5-4.4-7.5-9.4A4.1 4.1 0 0 1 12 8.2a4.1 4.1 0 0 1 7.5 2.4C19.5 15.6 12 20 12 20z"/>',
  star: '<path fill="currentColor" stroke="none" d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.2-5.8 3.2 1.1-6.5L2.6 9.4l6.5-.9z"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15.5H6.5A2.5 2.5 0 0 0 4 21z"/><path d="M4 5.5v15.5M8 7.5h8M8 11h6"/>',
  clock: '<circle cx="12" cy="12" r="8.6"/><path d="M12 7.2V12l3.2 2"/>',
  arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  arrowLeft: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  chevronRight: '<path d="m9 5 7 7-7 7"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  skull: '<path d="M12 3.5c-4.4 0-7.5 3.2-7.5 7.2 0 2.3 1 4 2.6 5.2v2.6h9.8v-2.6c1.6-1.2 2.6-2.9 2.6-5.2 0-4-3.1-7.2-7.5-7.2z"/><circle cx="9.2" cy="11" r="1.3" fill="currentColor" stroke="none"/><circle cx="14.8" cy="11" r="1.3" fill="currentColor" stroke="none"/><path d="M10.5 16.5v2M13.5 16.5v2"/>',
  crown: '<path d="M4 18h16M4.5 8l4.2 4L12 5l3.3 7 4.2-4-1.6 8H6.1z"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a2 2 0 0 0 2 4M16 6h3a2 2 0 0 1-2 4"/><path d="M12 13v4M9 20h6M10 17h4"/>',
  refresh: '<path d="M4 12a8 8 0 0 1 14-5.3L20 9"/><path d="M20 4.5V9h-4.5"/><path d="M20 12a8 8 0 0 1-14 5.3L4 15"/><path d="M4 19.5V15h4.5"/>',
  sound: '<path d="M4 9.5v5h3.2l4.3 3.5v-12L7.2 9.5z"/><path d="M15 9a4.2 4.2 0 0 1 0 6M17.5 6.5a8 8 0 0 1 0 11"/>',
  mute: '<path d="M4 9.5v5h3.2l4.3 3.5v-12L7.2 9.5z"/><path d="m15.5 9.5 5 5M20.5 9.5l-5 5"/>',
  download: '<path d="M12 4v11M7.5 11 12 15.5 16.5 11"/><path d="M4.5 19.5h15"/>',
  upload: '<path d="M12 16V5M7.5 9.5 12 5l4.5 4.5"/><path d="M4.5 19.5h15"/>',
  trash: '<path d="M4.5 6.5h15M9 6.5V4.5h6v2M6.5 6.5l.9 13h9.2l.9-13"/><path d="M10 10v6M14 10v6"/>',
  eye: '<path d="M2.8 12S6 5.8 12 5.8 21.2 12 21.2 12 18 18.2 12 18.2 2.8 12 2.8 12z"/><circle cx="12" cy="12" r="2.8"/>',
  shield: '<path d="M12 3 5 6v5.4c0 4.6 2.9 7.7 7 9.1 4.1-1.4 7-4.5 7-9.1V6z"/><path d="m9 12 2 2 4-4"/>',
  revive: '<path d="M12 20.5c-1.8-2.1-6.5-4.9-6.5-9.4A4 4 0 0 1 12 8.4a4 4 0 0 1 6.5 2.7c0 4.5-4.7 7.3-6.5 9.4z"/><path d="M12 9.5v5M9.5 12h5"/>',
  bag: '<path d="M5 8.5h14l1 11.5H4z"/><path d="M8.5 8.5V7a3.5 3.5 0 0 1 7 0v1.5"/>',
  sparkles: '<path d="M12 3.5 13.6 9l5.4 1.6-5.4 1.6L12 17.7l-1.6-5.5L5 10.6 10.4 9z"/><path d="M19 3.5v3M17.5 5h3M5 17v3M3.5 18.5h3"/>',
  flag: '<path d="M6 21V4"/><path d="M6 5h11l-2.2 3.5L17 12H6"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.6"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/>',
  layers: '<path d="m12 4 8.5 4.5L12 13 3.5 8.5z"/><path d="m4 12 8 4.2 8-4.2M4 15.5 12 19.7l8-4.2"/>',
  info: '<circle cx="12" cy="12" r="8.6"/><path d="M12 11v5.5M12 7.6v.1"/>',
  calendar: '<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M8 3.5v4M16 3.5v4M4 10h16"/>',
  bolt: '<path d="M13 3 5.5 13.5H11l-1 7.5 8-11H12.5z"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  edit: '<path d="M4 20h4l11-11-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  play: '<path d="M8 5.5v13l11-6.5z"/>',
  filter: '<path d="M4 5h16l-6 7.5V19l-4-2v-4.5z"/>'
};

function icon(name, cls) {
  const p = ICONS[name] || ICONS.info;
  return '<svg class="icon' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
}

/* ================= 等级 ================= */
const LEVEL_TITLES = ['书童', '学徒', '童生', '秀才', '举人', '贡士', '进士', '探花', '榜眼', '状元', '文曲星'];
function levelInfo(xp) {
  xp = Math.max(0, Number(xp) || 0);
  let level = 1;
  while (level < LEVEL_TITLES.length && xp >= 45 * level * (level + 1)) level++;
  const base = 45 * (level - 1) * level;
  const next = 45 * level * (level + 1);
  const pct = level >= LEVEL_TITLES.length ? 100 : clamp(Math.round(((xp - base) / (next - base)) * 100), 0, 100);
  return { level, title: LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)], pct, cur: xp - base, need: next - base };
}

/* ================= 存档 ================= */
const SAVE_KEY = 'gaoxiang-save-v2';
const ACH_STORE_KEY = 'gaoxiang-ach-v1';

function defaultSave() {
  return {
    v: 2,
    xp: 0,
    coins: 0,
    progress: {},
    wrong: {},
    fav: {},
    chapters: {},
    ach: {},
    stats: { correct: 0, attempts: 0, bestCombo: 0 },
    daily: { date: '', streak: 0, best: 0 },
    dailyTrial: { date: '', best: 0, done: 0 },
    trialBest: { mock: null, quick: null },
    exam: { active: null, lastResult: null, history: [] },
    items: { eye: 0, shield: 0, revive: 0 },
    settings: { sound: true, motion: true, bigFont: false },
    history: [],
    dojo: { calc: {}, cases: {}, thesis: { topic: 'integration', outline: { topic: 'integration', text: '', t: 0 }, checks: {} }, itto: { seen: {} }, knowCoach: {} },
    guide: { date: '', steps: {}, knowRead: {}, doneDays: {} },
    coach: { seeded: false, concepts: {}, pairsDone: {} },
    /* 续学位置：主页签 + 演武堂各模块上次停留（进出不丢，不用翻页找） */
    uiPos: {
      view: 'home', practiceTab: 'mastery', updatedAt: 0,
      dojo: {
        tab: 'journey', scrollY: 0, label: '',
        journey: { openSteps: null, scrollY: 0 },
        calc: { topicId: null, idx: 0, input: '', revealed: false, scrollY: 0 },
        case: { chapterId: null, idx: 0, draft: '', revealed: false, scrollY: 0 },
        thesis: { topicId: 'integration', draft: null, scrollY: 0 },
        know: { sectionId: null, query: '', filter: 'all', scrollY: 0, quiz: null },
        itto: { areaId: 'integration', pid: 'integration-charter', query: '', scrollY: 0 }
      }
    },
    /* 上次没做完的练习会话（非考试）：刷新/关闭后可继续 */
    quizActive: null
  };
}

function deepMerge(base, extra) {
  const out = Array.isArray(base) ? base.slice() : Object.assign({}, base);
  if (!extra || typeof extra !== 'object') return out;
  for (const k of Object.keys(extra)) {
    const v = extra[k];
    if (v && typeof v === 'object' && !Array.isArray(v) && out[k] && typeof out[k] === 'object' && !Array.isArray(out[k])) {
      out[k] = deepMerge(out[k], v);
    } else {
      out[k] = v;
    }
  }
  return out;
}

function num(v, d) { const n = Number(v); return isFinite(n) ? n : (d || 0); }
function nonNegInt(v) { return Math.max(0, Math.floor(num(v, 0))); }

/* 续学位置清洗：只接受已知枚举与有界字符串/数字，坏数据回落默认，绝不让老存档崩掉 */
function normalizeUiPos(raw) {
  const d = defaultSave().uiPos;
  if (!raw || typeof raw !== 'object') return d;
  const str = (v, max) => (typeof v === 'string' ? v.slice(0, max || 80) : '');
  const idOrNull = (v) => (typeof v === 'string' && v && v.length <= 80 ? v : null);
  const scroll = (v) => clamp(Math.floor(num(v, 0)), 0, 200000);
  const views = ['home', 'practice', 'dojo', 'trials', 'academy', 'guide'];
  const tabs = ['journey', 'calc', 'case', 'thesis', 'know', 'itto'];
  const ptabs = ['mastery', 'wrong', 'fav', 'ach', 'history'];
  const filters = ['all', 'new', 'learning', 'review', 'mastered'];
  const rd = (raw.dojo && typeof raw.dojo === 'object') ? raw.dojo : {};
  const sub = (k) => (rd[k] && typeof rd[k] === 'object' ? rd[k] : {});
  const j = sub('journey'), ca = sub('calc'), cs = sub('case'), th = sub('thesis'), kn = sub('know'), it = sub('itto');
  let quiz = null;
  if (kn.quiz && typeof kn.quiz === 'object' && (kn.quiz.source === 'pair' || kn.quiz.source === 'bank')) {
    quiz = {
      source: kn.quiz.source,
      pairId: idOrNull(kn.quiz.pairId), conceptId: idOrNull(kn.quiz.conceptId),
      qid: (typeof kn.quiz.qid === 'number' && isFinite(kn.quiz.qid)) ? kn.quiz.qid : null,
      qIndex: clamp(nonNegInt(kn.quiz.qIndex), 0, 20),
      picked: (typeof kn.quiz.picked === 'number' && kn.quiz.picked >= 0 && kn.quiz.picked <= 7) ? Math.floor(kn.quiz.picked) : null
    };
  }
  return {
    view: views.indexOf(raw.view) >= 0 ? raw.view : 'home',
    practiceTab: ptabs.indexOf(raw.practiceTab) >= 0 ? raw.practiceTab : 'mastery',
    updatedAt: num(raw.updatedAt, 0),
    dojo: {
      tab: tabs.indexOf(rd.tab) >= 0 ? rd.tab : 'journey',
      scrollY: scroll(rd.scrollY),
      label: str(rd.label, 120),
      journey: {
        openSteps: Array.isArray(j.openSteps) ? j.openSteps.filter((x) => typeof x === 'number' && x >= 0 && x < 30).slice(0, 30) : null,
        scrollY: scroll(j.scrollY)
      },
      calc: { topicId: idOrNull(ca.topicId), idx: clamp(nonNegInt(ca.idx), 0, 500), input: str(ca.input, 40), revealed: !!ca.revealed, scrollY: scroll(ca.scrollY) },
      case: { chapterId: idOrNull(cs.chapterId), idx: clamp(nonNegInt(cs.idx), 0, 500), draft: str(cs.draft, 4000), revealed: !!cs.revealed, scrollY: scroll(cs.scrollY) },
      thesis: { topicId: idOrNull(th.topicId) || 'integration', draft: typeof th.draft === 'string' ? th.draft.slice(0, 20000) : null, scrollY: scroll(th.scrollY) },
      know: {
        sectionId: idOrNull(kn.sectionId), query: str(kn.query, 60),
        filter: filters.indexOf(kn.filter) >= 0 ? kn.filter : 'all',
        scrollY: scroll(kn.scrollY), quiz: quiz
      },
      itto: { areaId: idOrNull(it.areaId) || 'integration', pid: idOrNull(it.pid) || 'integration-charter', query: str(it.query, 60), scrollY: scroll(it.scrollY) }
    }
  };
}

/* 未完成练习会话清洗：只认白名单模式与题库内 qid，坏数据直接丢弃 */
function normalizeQuizActive(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const modes = ['chapter', 'boss', 'all', 'chapterWrong', 'wrong', 'fav', 'retryone', 'dailytrial', 'quicktrial', 'knowpractice', 'examretry'];
  if (modes.indexOf(raw.mode) < 0) return null;
  if (!Array.isArray(raw.qids) || !raw.qids.length || raw.qids.length > 4000) return null;
  const qids = [];
  for (const v of raw.qids) {
    const n = Number(v);
    if (!QUESTION_BY_ID.has(n)) return null;
    qids.push(n);
  }
  const idx = clamp(nonNegInt(raw.idx), 0, qids.length - 1);
  const originViews = ['home', 'practice', 'dojo', 'trials', 'academy', 'guide'];
  const origin = originViews.indexOf(raw.origin) >= 0 ? raw.origin : 'home';
  const answers = {};
  const ra = raw.answers && typeof raw.answers === 'object' ? raw.answers : {};
  for (const k of Object.keys(ra)) {
    const n = Number(k);
    const a = ra[k];
    if (!QUESTION_BY_ID.has(n) || !a || typeof a !== 'object') continue;
    answers[n] = { p: Math.floor(num(a.p, -1)), c: !!a.c };
  }
  let replay = { type: raw.mode };
  if (raw.replay && typeof raw.replay === 'object' && typeof raw.replay.type === 'string') {
    try { replay = JSON.parse(JSON.stringify(raw.replay)); } catch (e) { replay = { type: raw.mode }; }
  }
  const elim = Array.isArray(raw.eliminated) ? raw.eliminated.filter((x) => Number.isInteger(Number(x)) && Number(x) >= 0 && Number(x) < 8).map(Number).slice(0, 4) : [];
  const ach = Array.isArray(raw.achUnlocked) ? raw.achUnlocked.filter((x) => typeof x === 'string').slice(0, 50) : [];
  return {
    mode: raw.mode,
    title: typeof raw.title === 'string' ? raw.title.slice(0, 120) : '',
    qids: qids,
    idx: idx,
    answers: answers,
    picked: raw.picked == null ? null : Math.floor(num(raw.picked, 0)),
    revealed: !!raw.revealed,
    hearts: nonNegInt(raw.hearts),
    maxHearts: nonNegInt(raw.maxHearts),
    bossHp: nonNegInt(raw.bossHp),
    maxBossHp: nonNegInt(raw.maxBossHp),
    bossName: typeof raw.bossName === 'string' ? raw.bossName.slice(0, 80) : '',
    bossHit: !!raw.bossHit,
    combo: nonNegInt(raw.combo),
    maxCombo: nonNegInt(raw.maxCombo),
    right: nonNegInt(raw.right),
    wrong: nonNegInt(raw.wrong),
    eliminated: elim,
    hint: typeof raw.hint === 'string' ? raw.hint.slice(0, 120) : '',
    chapterId: raw.chapterId != null && CH_BY_ID.has(Number(raw.chapterId)) ? Number(raw.chapterId) : null,
    gained: { xp: nonNegInt(raw.gained && raw.gained.xp), coins: nonNegInt(raw.gained && raw.gained.coins) },
    deadline: num(raw.deadline, 0),
    timedSec: nonNegInt(raw.timedSec),
    startedAt: num(raw.startedAt, Date.now()),
    replay: replay,
    achUnlocked: ach,
    reviveUsed: !!raw.reviveUsed,
    firstBossKill: !!raw.firstBossKill,
    origin: origin,
    updatedAt: num(raw.updatedAt, 0)
  };
}

function normalizeSave(raw) {
  const merged = deepMerge(defaultSave(), raw && typeof raw === 'object' ? raw : {});
  const out = defaultSave();
  out.xp = Math.max(0, num(merged.xp, 0));
  out.coins = nonNegInt(merged.coins);

  const prog = {};
  const rawProg = merged.progress && typeof merged.progress === 'object' ? merged.progress : {};
  for (const k of Object.keys(rawProg)) {
    const id = Number(k);
    const p = rawProg[k];
    if (!QUESTION_BY_ID.has(id) || !p || typeof p !== 'object') continue;
    prog[id] = { r: nonNegInt(p.r), w: nonNegInt(p.w), streak: nonNegInt(p.streak), last: num(p.last, 0) };
  }
  out.progress = prog;

  const wrong = {};
  const rawWrong = merged.wrong && typeof merged.wrong === 'object' ? merged.wrong : {};
  for (const k of Object.keys(rawWrong)) {
    const id = Number(k);
    if (!QUESTION_BY_ID.has(id)) continue;
    const w = rawWrong[k] || {};
    wrong[id] = { n: Math.max(1, nonNegInt(w.n || 1)), last: num(w.last, 0) };
  }
  out.wrong = wrong;

  const fav = {};
  const rawFav = merged.fav && typeof merged.fav === 'object' ? merged.fav : {};
  for (const k of Object.keys(rawFav)) {
    const id = Number(k);
    if (QUESTION_BY_ID.has(id) && rawFav[k]) fav[id] = num(rawFav[k], 1) || 1;
  }
  out.fav = fav;

  const chs = {};
  const rawCh = merged.chapters && typeof merged.chapters === 'object' ? merged.chapters : {};
  for (const k of Object.keys(rawCh)) {
    const id = Number(k);
    if (!CH_BY_ID.has(id)) continue;
    const c = rawCh[k] || {};
    chs[id] = { runs: nonNegInt(c.runs), best: nonNegInt(c.best), bossDefeated: !!c.bossDefeated };
  }
  out.chapters = chs;

  const ach = {};
  const rawAch = merged.ach && typeof merged.ach === 'object' ? merged.ach : {};
  for (const k of Object.keys(rawAch)) {
    if (typeof ACH_BY_ID !== 'undefined' && ACH_BY_ID.has(k) && rawAch[k]) ach[k] = num(rawAch[k], 1) || 1;
  }
  out.ach = ach;

  out.stats = {
    correct: nonNegInt(merged.stats && merged.stats.correct),
    attempts: nonNegInt(merged.stats && merged.stats.attempts),
    bestCombo: nonNegInt(merged.stats && merged.stats.bestCombo)
  };
  out.daily = {
    date: String((merged.daily && merged.daily.date) || ''),
    streak: nonNegInt(merged.daily && merged.daily.streak),
    best: nonNegInt(merged.daily && merged.daily.best)
  };
  out.dailyTrial = {
    date: String((merged.dailyTrial && merged.dailyTrial.date) || ''),
    best: nonNegInt(merged.dailyTrial && merged.dailyTrial.best),
    done: nonNegInt(merged.dailyTrial && merged.dailyTrial.done)
  };
  const tb = merged.trialBest && typeof merged.trialBest === 'object' ? merged.trialBest : {};
  const cleanBest = (b, mode) => {
    if (!b || typeof b !== 'object') return null;
    const total = mode === 'mock' ? 75 : 20;
    const score = clamp(nonNegInt(b.score), 0, total);
    const pct = clamp(nonNegInt(b.pct), 0, 100);
    return { score, total, pct, pass: !!b.pass };
  };
  out.trialBest = { mock: cleanBest(tb.mock, 'mock'), quick: cleanBest(tb.quick, 'quick') };

  const ex = merged.exam && typeof merged.exam === 'object' ? merged.exam : {};
  out.exam = { active: null, lastResult: null, history: [] };
  if (ex.active && typeof ex.active === 'object' && Array.isArray(ex.active.qids) && ex.active.qids.length && (ex.active.mode === 'mock' || ex.active.mode === 'quick')) {
    out.exam.active = ex.active;
  }
  if (ex.lastResult && typeof ex.lastResult === 'object') out.exam.lastResult = ex.lastResult;
  out.exam.history = Array.isArray(ex.history) ? ex.history.filter((x) => x && typeof x === 'object').slice(0, 50) : [];

  out.items = {
    eye: nonNegInt(merged.items && merged.items.eye),
    shield: nonNegInt(merged.items && merged.items.shield),
    revive: nonNegInt(merged.items && merged.items.revive)
  };
  out.settings = {
    sound: !(merged.settings && merged.settings.sound === false),
    motion: !(merged.settings && merged.settings.motion === false),
    bigFont: !!(merged.settings && merged.settings.bigFont === true)
  };
  out.history = Array.isArray(merged.history) ? merged.history.filter((x) => x && typeof x === 'object').slice(0, 80) : [];
  out.dojo = deepMerge(defaultSave().dojo, merged.dojo && typeof merged.dojo === 'object' ? merged.dojo : {});
  if (!out.dojo || typeof out.dojo !== 'object') out.dojo = defaultSave().dojo;
  out.guide = deepMerge(defaultSave().guide, merged.guide && typeof merged.guide === 'object' ? merged.guide : {});
  out.coach = deepMerge(defaultSave().coach, merged.coach && typeof merged.coach === 'object' ? merged.coach : {});
  if (!out.dojo.knowCoach || typeof out.dojo.knowCoach !== 'object' || Array.isArray(out.dojo.knowCoach)) out.dojo.knowCoach = {};
  out.uiPos = normalizeUiPos(merged.uiPos);
  out.quizActive = normalizeQuizActive(merged.quizActive);
  out.v = 2;
  return out;
}

function loadSave() {
  let raw = null;
  try { raw = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) { raw = null; }
  try { return normalizeSave(raw); } catch (e) { return defaultSave(); }
}

function persist() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* 存储不可用时静默 */ }
}

/* ================= 章节/全局统计 ================= */
function chapterStats(cid) {
  const c = CH_BY_ID.get(cid);
  const qs = CH_QS.get(cid) || [];
  let answered = 0, mastered = 0, wrong = 0, fav = 0;
  for (const q of qs) {
    const p = save.progress[q.id];
    if (p) { answered++; if ((p.streak || 0) >= 2) mastered++; }
    if (save.wrong[q.id]) wrong++;
    if (save.fav[q.id]) fav++;
  }
  const total = c ? c.count : qs.length;
  const ch = (save.chapters[cid] || { runs: 0, best: 0, bossDefeated: false });
  return {
    cid, total, answered, mastered, wrong, fav,
    pct: total ? Math.round((mastered / total) * 100) : 0,
    answeredPct: total ? Math.round((answered / total) * 100) : 0,
    runs: ch.runs || 0, best: ch.best || 0, bossDefeated: !!ch.bossDefeated
  };
}

function globalStats() {
  const ps = Object.values(save.progress);
  let answered = 0, mastered = 0;
  for (const p of ps) { answered++; if ((p.streak || 0) >= 2) mastered++; }
  const bosses = CHAPTERS.filter((c) => save.chapters[c.id] && save.chapters[c.id].bossDefeated).length;
  const attempts = save.stats.attempts || 0;
  return {
    answered, mastered,
    correct: save.stats.correct || 0,
    accuracy: attempts ? Math.round(((save.stats.correct || 0) / attempts) * 100) : 0,
    wrong: Object.keys(save.wrong).length,
    fav: Object.keys(save.fav).length,
    bosses,
    total: TOTAL_Q
  };
}

function nextChapter() {
  let pick = null;
  for (const c of CH_WITH_Q) {
    const st = chapterStats(c.id);
    if (st.mastered < c.count) { pick = c; break; }
  }
  return pick || CH_WITH_Q[0] || CHAPTERS[0];
}

/* ================= 音效 ================= */
let audioCtx = null;
function ensureAudio() {
  if (!audioCtx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    } catch (e) { audioCtx = null; }
  }
  if (audioCtx && audioCtx.state === 'suspended') { try { audioCtx.resume(); } catch (e) { /* noop */ } }
  return audioCtx;
}
function tone(freq, dur, type, gain, delay) {
  if (!audioCtx) return;
  const t = audioCtx.currentTime + (delay || 0);
  const o = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  o.type = type || 'sine';
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain || 0.04, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(audioCtx.destination);
  o.start(t); o.stop(t + dur + 0.03);
}
function sfx(kind) {
  if (!save.settings.sound) return;
  if (!ensureAudio()) return;
  if (kind === 'click') { tone(680, 0.05, 'triangle', 0.022); }
  else if (kind === 'correct') { tone(660, 0.1, 'triangle', 0.05); tone(880, 0.14, 'triangle', 0.05, 0.09); }
  else if (kind === 'wrong') { tone(220, 0.16, 'sawtooth', 0.03); tone(165, 0.22, 'sawtooth', 0.028, 0.12); }
  else if (kind === 'win') { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.05, i * 0.1)); }
  else if (kind === 'lose') { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.25, 'sine', 0.04, i * 0.13)); }
  else if (kind === 'ach') { [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.18, 'triangle', 0.045, i * 0.08)); }
  else if (kind === 'buy') { tone(988, 0.08, 'triangle', 0.04); tone(1319, 0.12, 'triangle', 0.04, 0.07); }
  else if (kind === 'level') { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.25, 'triangle', 0.05, i * 0.09)); }
}

/* ================= 提示 / 特效 ================= */
function toast(msg, type, ic) {
  const root = document.getElementById('toast-root');
  if (!root) return;
  while (root.children.length >= 3) root.removeChild(root.firstChild);
  const el = document.createElement('div');
  el.className = 'toast ' + (type || '');
  const name = ic || (type === 'bad' ? 'x' : type === 'good' ? 'check' : type === 'ach' ? 'star' : 'info');
  el.innerHTML = icon(name) + '<span>' + esc(msg) + '</span>';
  root.appendChild(el);
  setTimeout(() => {
    el.classList.add('out');
    setTimeout(() => el.remove(), 320);
  }, 2600);
}

function confetti(n) {
  if (!save.settings.motion) return;
  const layer = document.getElementById('fx-layer');
  if (!layer) return;
  const colors = ['#e8c47c', '#f7e2b4', '#c9652a', '#bd4438', '#4fb3a1', '#8b6cf6'];
  for (let i = 0; i < (n || 50); i++) {
    const s = document.createElement('span');
    s.className = 'confetti';
    s.style.left = (Math.random() * 100) + 'vw';
    s.style.top = '-14px';
    s.style.background = colors[i % colors.length];
    s.style.setProperty('--dur', (1.2 + Math.random() * 1.4) + 's');
    s.style.setProperty('--tx', (Math.random() * 240 - 120) + 'px');
    s.style.setProperty('--ty', (window.innerHeight + 60) + 'px');
    s.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');
    s.style.animationDelay = (Math.random() * 0.3) + 's';
    layer.appendChild(s);
    setTimeout(() => s.remove(), 3200);
  }
}

function sparks(x, y, color) {
  if (!save.settings.motion) return;
  const layer = document.getElementById('fx-layer');
  if (!layer) return;
  for (let i = 0; i < 12; i++) {
    const s = document.createElement('span');
    s.className = 'spark';
    s.style.left = x + 'px';
    s.style.top = y + 'px';
    s.style.background = color || '#f7e2b4';
    const a = Math.random() * Math.PI * 2;
    const d = 30 + Math.random() * 60;
    s.style.setProperty('--tx', (Math.cos(a) * d) + 'px');
    s.style.setProperty('--ty', (Math.sin(a) * d) + 'px');
    s.style.animationDelay = (Math.random() * 0.08) + 's';
    layer.appendChild(s);
    setTimeout(() => s.remove(), 900);
  }
}

function levelUpFx(info) {
  if (!save.settings.motion) return;
  const layer = document.getElementById('fx-layer');
  if (!layer) return;
  const el = document.createElement('div');
  el.className = 'lv-toast';
  el.innerHTML = '<div class="lt-title">LEVEL UP · LV.' + info.level + '</div><div class="lt-name">' + esc(info.title) + '</div>';
  layer.appendChild(el);
  setTimeout(() => el.remove(), 2000);
  sfx('level');
}

function applyMotion() {
  document.documentElement.classList.toggle('no-motion', !save.settings.motion);
}

function applyBigFont() {
  document.documentElement.classList.toggle('big-font', !!(save.settings && save.settings.bigFont === true));
}

function setupDust() {
  const dust = document.getElementById('dust-layer');
  if (!dust) return;
  let html = '';
  for (let i = 0; i < 18; i++) {
    const size = (2 + Math.random() * 3).toFixed(1);
    html += '<span class="mote" style="left:' + (Math.random() * 100).toFixed(1) + '%;top:' + (72 + Math.random() * 30).toFixed(1) + '%;width:' + size + 'px;height:' + size + 'px;animation-duration:' + (18 + Math.random() * 26).toFixed(1) + 's;animation-delay:-' + (Math.random() * 30).toFixed(1) + 's;--dx:' + (Math.random() * 120 - 60).toFixed(0) + 'px"></span>';
  }
  dust.innerHTML = html;
}

/* ================= 应用级状态（视图、存档、会话） ================= */
let save = defaultSave();
let view = 'home';
let ui = { origin: 'home', practiceTab: 'mastery', limits: { wrong: 20, fav: 20 }, modal: null, qFilter: '', qSearch: '', qSort: 'recent' };
let session = null;
let exam = null;
let examResult = null;

function scrollTop() {
  try { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); }
  catch (e) { try { window.scrollTo(0, 0); } catch (e2) { /* noop */ } }
}

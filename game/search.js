'use strict';
/* ================= 全局搜索 ================= */
/* 顶栏搜索：题库 / 知识锦囊 / 十大管理 ITTO / 计算 / 案例 / 论文，一个输入框全站找 */

function gsNorm(s) { return String(s == null ? '' : s).toLowerCase().replace(/\s+/g, ' ').trim(); }
function gsTokens(q) { return gsNorm(q).split(' ').filter(Boolean); }
function gsFlat(v) {
  if (v == null) return '';
  if (typeof v === 'string') return v;
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  if (Array.isArray(v)) return v.map(gsFlat).join(' ');
  if (typeof v === 'object') return Object.keys(v).map((k) => gsFlat(v[k])).join(' ');
  return '';
}
function gsHit(text, tokens) {
  const h = gsNorm(text);
  if (!h) return false;
  for (let i = 0; i < tokens.length; i++) if (h.indexOf(tokens[i]) < 0) return false;
  return true;
}
function gsExcerpt(text, tokens, maxLen) {
  const s = String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
  if (s.length <= maxLen) return s;
  const low = s.toLowerCase();
  let pos = -1;
  for (let i = 0; i < tokens.length; i++) {
    const at = low.indexOf(tokens[i]);
    if (at >= 0 && (pos < 0 || at < pos)) pos = at;
  }
  if (pos < 0) pos = 0;
  const start = Math.max(0, pos - Math.floor(maxLen / 3));
  return (start > 0 ? '…' : '') + s.slice(start, start + maxLen) + (start + maxLen < s.length ? '…' : '');
}
function gsEsc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function gsItemHTML(kind, id, tag, title, sub) {
  return '<button class="gs-item" data-act="gsearch-open" data-kind="' + kind + '" data-id="' + gsEsc(String(id)) + '">' +
    '<b>' + (tag ? '<em>' + gsEsc(tag) + '</em>' : '') + gsEsc(title) + '</b>' +
    (sub ? '<span>' + gsEsc(sub) + '</span>' : '') + '</button>';
}

let gsExpanded = {};
const GS_LIMITS = { '题库': 8, '知识锦囊': 6, '十大管理 ITTO': 6, '计算演武': 5, '案例擂场': 5, '论文工坊': 4 };
function gsLimit(title) { return GS_LIMITS[title] || 8; }
function gsShown(title, arr) { return gsExpanded[title] ? arr : arr.slice(0, gsLimit(title)); }

function gsBuild(raw) {
  const tokens = gsTokens(raw);
  const out = { raw: String(raw == null ? '' : raw).trim(), tokens: tokens, groups: [], total: 0 };
  if (!tokens.length) return out;

  /* 题库 */
  try {
    const qs = [];
    const list = (typeof QUESTIONS !== 'undefined' && Array.isArray(QUESTIONS)) ? QUESTIONS : [];
    for (let i = 0; i < list.length; i++) {
      const q = list[i];
      if (!q || !q.q) continue;
      const c = (typeof CH_BY_ID !== 'undefined' && CH_BY_ID) ? CH_BY_ID.get(q.c) : null;
      const hay = [q.q, (q.o || []).join(' '), q.e || '', c ? ('第' + c.n + '章 ' + c.title + ' ' + (c.full || '')) : ''].join(' ');
      if (gsHit(hay, tokens)) qs.push(q);
    }
    if (qs.length) {
      out.groups.push({ title: '题库', count: qs.length, limit: gsLimit('题库'), items: gsShown('题库', qs).map((q) => {
        const c = (typeof CH_BY_ID !== 'undefined' && CH_BY_ID) ? CH_BY_ID.get(q.c) : null;
        return gsItemHTML('question', q.id, c ? ('第' + c.n + '章') : '题库', gsExcerpt(q.q, tokens, 64), gsExcerpt(q.e || q.q, tokens, 96));
      }) });
    }
  } catch (e) { /* 题库未加载时忽略 */ }

  /* 知识锦囊 */
  try {
    if (typeof knowData === 'function') {
      const secs = knowData().sections || [];
      const hits = secs.filter((sec) => gsHit(knowText(sec), tokens));
      if (hits.length) {
        out.groups.push({ title: '知识锦囊', count: hits.length, limit: gsLimit('知识锦囊'), items: gsShown('知识锦囊', hits).map((sec) => {
          const first = (sec.points || []).map((p) => (typeof p === 'string' ? p : ((p && p.t ? p.t : '') + ' ' + (p && p.d ? p.d : '')))).join(' ');
          return gsItemHTML('know', sec.id, sec.group || '考点', sec.title, gsExcerpt(sec.summary || first, tokens, 96));
        }) });
      }
    }
  } catch (e) { /* ignore */ }

  /* 十大管理 ITTO */
  try {
    const itto = window.GA_ITTO;
    if (itto && Array.isArray(itto.areas)) {
      const procs = [];
      itto.areas.forEach((a) => {
        (a.processes || []).forEach((p) => {
          const hay = [a.name, p.name, p.group, p.purpose, (p.inputs || []).join(' '), (p.tools || []).join(' '), (p.outputs || []).join(' ')].join(' ');
          if (gsHit(hay, tokens)) procs.push({ p: p, a: a });
        });
      });
      if (procs.length) {
        out.groups.push({ title: '十大管理 ITTO', count: procs.length, limit: gsLimit('十大管理 ITTO'), items: gsShown('十大管理 ITTO', procs).map((x) =>
          gsItemHTML('itto', x.p.id, x.a.name + ' · ' + (x.p.group || ''), x.p.name, gsExcerpt(x.p.purpose || '', tokens, 96))
        ) });
      }
    }
  } catch (e) { /* ignore */ }

  /* 计算 */
  try {
    if (typeof calcData === 'function') {
      const topics = calcData().topics || [];
      const hits = topics.filter((t) => gsHit(gsFlat(t), tokens));
      if (hits.length) {
        out.groups.push({ title: '计算演武', count: hits.length, limit: gsLimit('计算演武'), items: gsShown('计算演武', hits).map((t) =>
          gsItemHTML('calc', t.id, t.group || '计算', t.title, gsExcerpt(t.essence || gsFlat(t.formulas || ''), tokens, 96))
        ) });
      }
    }
  } catch (e) { /* ignore */ }

  /* 案例 */
  try {
    if (typeof caseData === 'function') {
      const chapters = caseData().chapters || [];
      const hits = chapters.filter((ch) => gsHit(gsFlat(ch), tokens));
      if (hits.length) {
        out.groups.push({ title: '案例擂场', count: hits.length, limit: gsLimit('案例擂场'), items: gsShown('案例擂场', hits).map((ch) =>
          gsItemHTML('case', ch.id, '案例', ch.title, gsExcerpt(ch.how || gsFlat(ch.frameworks || ''), tokens, 96))
        ) });
      }
    }
  } catch (e) { /* ignore */ }

  /* 论文 */
  try {
    if (typeof THESIS_TOPICS !== 'undefined' && Array.isArray(THESIS_TOPICS)) {
      const hits = THESIS_TOPICS.filter((t) => gsHit(gsFlat(t), tokens));
      if (hits.length) {
        out.groups.push({ title: '论文工坊', count: hits.length, limit: gsLimit('论文工坊'), items: gsShown('论文工坊', hits).map((t) =>
          gsItemHTML('thesis', t.id, t.group || '论文', t.name, gsExcerpt(t.angle || (t.processes || []).join(' '), tokens, 96))
        ) });
      }
    }
  } catch (e) { /* ignore */ }

  out.total = out.groups.reduce((n, g) => n + g.count, 0);
  return out;
}

function gsHintHTML() {
  const tags = ['挣值', '关键路径', '干系人', '范围蔓延', '信息化', 'WBS'];
  return '<div class="gs-hint">' +
    '<div class="gs-hint-title">' + icon('search') + ' 搜一次，题库、考点、ITTO、计算、案例、论文一起找。</div>' +
    '<div>输入一个关键词，或者点下面的常用词：</div>' +
    '<div class="gs-tags">' + tags.map((t) => '<button class="gs-tag" data-act="gsearch-tag" data-q="' + gsEsc(t) + '">' + gsEsc(t) + '</button>').join('') + '</div>' +
    '</div>';
}

function gsMoreHTML(g) {
  const lim = g.limit || g.items.length;
  if (g.count <= lim) return '';
  const open = g.items.length >= g.count;
  return '<div class="gs-more-row"><button class="btn btn-paper btn-sm gs-more" data-act="gsearch-more" data-title="' + gsEsc(g.title) + '" data-on="' + (open ? '0' : '1') + '">' +
    (open ? '收起（只看前 ' + lim + ' 条）' : '展开全部（共 ' + g.count + ' 条）') + '</button></div>';
}

function gsResultsHTML(res) {
  if (!res || !res.tokens || !res.tokens.length) return gsHintHTML();
  if (!res.groups.length) {
    return '<div class="gs-empty">没有找到「' + gsEsc(res.raw) + '」相关的内容。换个词，或少输几个字试试。</div>';
  }
  return '<div class="gs-sum">共找到 ' + res.total + ' 条与「' + gsEsc(res.raw) + '」相关的内容</div>' +
    res.groups.map((g) => '<div class="gs-group"><div class="gs-group-head">' + gsEsc(g.title) +
      '<small>' + g.count + ' 条' + (g.count > g.items.length ? ' · 显示前 ' + g.items.length + ' 条' : '') + '</small></div>' +
      g.items.join('') + gsMoreHTML(g) + '</div>').join('');
}

function gsearchHTML() {
  const raw = (ui.modal && ui.modal.query) || '';
  return '<div class="modal-backdrop"><div class="modal-card wide gs-modal" role="dialog" aria-modal="true" aria-label="全局搜索">' +
    '<button class="modal-close" data-act="close-modal" aria-label="关闭">' + icon('close') + '</button>' +
    '<div class="modal-head"><div><h3>' + icon('search') + ' 全局搜索</h3><p>题库 · 知识锦囊 · 十大管理 ITTO · 计算 · 案例 · 论文，一次搜全。快捷键 Ctrl+K 或 / 打开，Esc 关闭。</p></div></div>' +
    '<div class="modal-body">' +
      '<div class="gs-searchrow"><input id="gsearch" class="gs-input" type="search" autocomplete="off" spellcheck="false" placeholder="输入关键词，如：挣值、干系人、关键路径、WBS" value="' + gsEsc(raw) + '" aria-label="搜索关键词">' +
      '<button class="btn btn-primary" data-act="gsearch-go">' + icon('search') + ' 搜索</button></div>' +
      '<div id="gs-results" class="gs-results">' + (gsTokens(raw).length ? gsResultsHTML(gsBuild(raw)) : gsHintHTML()) + '</div>' +
      '<div class="modal-actions"><button class="btn btn-paper" data-act="close-modal">关闭</button></div>' +
    '</div></div></div>';
}

function gsearchLive() {
  if (!ui.modal || ui.modal.type !== 'gsearch') return;
  const el = document.getElementById('gsearch');
  if (!el) return;
  if (String(el.value) !== String(ui.modal.query || '')) gsExpanded = {};
  ui.modal.query = el.value;
  const box = document.getElementById('gs-results');
  if (box) box.innerHTML = gsTokens(el.value).length ? gsResultsHTML(gsBuild(el.value)) : gsHintHTML();
}

function gsToggleGroup(title) {
  if (!ui.modal || ui.modal.type !== 'gsearch') return;
  const el = document.getElementById('gsearch');
  const box = document.getElementById('gs-results');
  if (!el || !box) return;
  gsExpanded[title] = !gsExpanded[title];
  const st = box.scrollTop;
  box.innerHTML = gsTokens(el.value).length ? gsResultsHTML(gsBuild(el.value)) : gsHintHTML();
  box.scrollTop = st;
  const btns = box.querySelectorAll('[data-act="gsearch-more"]');
  for (let i = 0; i < btns.length; i++) {
    if (btns[i].getAttribute('data-title') === title) {
      try { btns[i].focus({ preventScroll: true }); } catch (e2) { btns[i].focus(); }
      break;
    }
  }
}
function gsearchTag(q) {
  const el = document.getElementById('gsearch');
  if (!el) return;
  el.value = q;
  gsearchLive();
  el.focus();
}

function gsEnsureDojo() {
  if (typeof view !== 'undefined' && view === 'quiz' && session && !session.finished) {
    toast('先答完或退出当前练习，再跳转', 'info', 'target');
    return false;
  }
  if (typeof view !== 'undefined' && view === 'exam' && exam) {
    toast('先交卷或暂离这场考试，再跳转', 'info', 'target');
    return false;
  }
  ui.modal = null;
  closeModal();
  if (view !== 'dojo') {
    session = null;
    if (typeof dojoCaptureScroll === 'function') dojoCaptureScroll();
    view = 'dojo';
    ui.origin = 'dojo';
    if (save.uiPos) { save.uiPos.view = 'dojo'; save.uiPos.updatedAt = Date.now(); persist(); }
  }
  return true;
}

function gsearchOpen(kind, id) {
  if (kind === 'question') { openModal('question', { id: Number(id) }); return; }
  if (!gsEnsureDojo()) return;
  if (kind === 'know') {
    knowUI.query = '';
    knowUI.filter = 'all';
    knowOpen(id);
    return;
  }
  if (kind === 'itto') {
    ittoUI.query = '';
    ittoOpen(id, false);
    return;
  }
  if (kind === 'calc') { calcOpen(id); return; }
  if (kind === 'case') { caseOpen(id); return; }
  if (kind === 'thesis') { dojoTab = 'thesis'; dojoSavePos(); thesisPick(id); return; }
}

document.addEventListener('input', function (e) {
  if (e.target && e.target.id === 'gsearch') gsearchLive();
});

document.addEventListener('keydown', function (e) {
  if (!e.target || e.target.id !== 'gsearch') return;
  if (e.key === 'Enter') { e.preventDefault(); gsearchLive(); }
  else if (e.key === 'Escape' || e.key === 'Esc') { e.preventDefault(); closeModal(); }
});

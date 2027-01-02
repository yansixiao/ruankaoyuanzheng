/* 高项远征 · 界面渲染 */
'use strict';

/* ================= 顶栏 / 底部导航 ================= */
function activeNav() {
  const nav = NAV_IDS.indexOf(view) >= 0 ? view : (ui.origin || 'home');
  return nav === 'guide' ? 'home' : nav;
}

function topbarHTML() {
  const lv = levelInfo(save.xp);
  const active = activeNav();
  const nav = NAVS.map((n) => '<button class="nav-btn ' + (active === n.id ? 'active' : '') + '" data-act="go" data-view="' + n.id + '">' + icon(n.icon) + '<span>' + n.label + '</span></button>').join('');
  return '<div class="topbar-inner">' +
    '<div class="brand"><span class="brand-seal">项</span><span class="brand-text"><b>高项远征</b><small>信息系统项目管理师 · 第 4 版</small></span></div>' +
    '<nav class="main-nav" aria-label="主导航">' + nav + '</nav>' +
    '<div class="hud">' +
      '<div class="lv-badge" title="Lv.' + lv.level + ' · ' + lv.title + '">' + lv.level + '</div>' +
      '<div class="hud-info"><div class="hud-title">Lv.' + lv.level + ' · ' + lv.title + '</div><div class="xp-bar"><i style="width:' + lv.pct + '%"></i></div></div>' +
      '<div class="coin-chip" title="铜钱">' + icon('coin') + '<span>' + (save.coins || 0) + '</span></div>' +
      '<button class="icon-btn" data-act="open-gsearch" aria-label="全局搜索" title="全局搜索（题库/考点/ITTO/计算/案例/论文）">' + icon('search') + '</button>' +
      '<button class="icon-btn" data-act="toggle-sound" aria-label="' + (save.settings.sound ? '关闭音效' : '开启音效') + '">' + icon(save.settings.sound ? 'sound' : 'mute') + '</button>' +
    '</div>' +
  '</div>';
}

function bottomNavHTML() {
  const active = activeNav();
  return NAVS.map((n) => '<button class="bottom-btn ' + (active === n.id ? 'active' : '') + '" data-act="go" data-view="' + n.id + '">' + icon(n.icon) + '<span>' + n.label + '</span></button>').join('');
}

/* ================= 首页 ================= */
function heroArt() {
  return '<svg viewBox="0 0 560 560" fill="none" aria-hidden="true">' +
    '<defs>' +
      '<linearGradient id="hgold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2d2"/><stop offset=".5" stop-color="#e8c47c"/><stop offset="1" stop-color="#b48a45"/></linearGradient>' +
      '<linearGradient id="hroof" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a4a7c"/><stop offset="1" stop-color="#161d3c"/></linearGradient>' +
      '<linearGradient id="hbody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#26325e"/><stop offset="1" stop-color="#11162c"/></linearGradient>' +
      '<linearGradient id="hpage" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#e9d4a8"/></linearGradient>' +
      '<radialGradient id="hglow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#f3cf85" stop-opacity=".55"/><stop offset="1" stop-color="#f3cf85" stop-opacity="0"/></radialGradient>' +
    '</defs>' +
    '<circle cx="290" cy="260" r="205" stroke="rgba(232,196,124,.16)" stroke-width="1.5"/>' +
    '<circle cx="290" cy="260" r="160" stroke="rgba(232,196,124,.1)" stroke-width="1"/>' +
    '<circle cx="300" cy="255" r="230" fill="url(#hglow)" opacity=".5"/>' +
    '<g>' +
      '<rect x="272" y="118" width="56" height="58" rx="4" fill="url(#hbody)" stroke="rgba(232,196,124,.35)"/>' +
      '<path d="M236 150 Q300 96 364 150 L352 164 Q300 124 248 164 Z" fill="url(#hroof)" stroke="rgba(232,196,124,.5)" stroke-width="1.5"/>' +
      '<path d="M300 96 V64" stroke="url(#hgold)" stroke-width="3" stroke-linecap="round"/><circle cx="300" cy="60" r="7" fill="url(#hgold)"/>' +
      '<rect x="246" y="176" width="108" height="74" rx="4" fill="url(#hbody)" stroke="rgba(232,196,124,.32)"/>' +
      '<path d="M198 208 Q300 138 402 208 L388 224 Q300 166 212 224 Z" fill="url(#hroof)" stroke="rgba(232,196,124,.5)" stroke-width="1.5"/>' +
      '<rect x="224" y="250" width="152" height="98" rx="4" fill="url(#hbody)" stroke="rgba(232,196,124,.3)"/>' +
      '<path d="M166 296 Q300 208 434 296 L416 316 Q300 244 184 316 Z" fill="url(#hroof)" stroke="rgba(232,196,124,.55)" stroke-width="1.5"/>' +
      '<rect x="284" y="132" width="32" height="24" rx="4" fill="#ffdf9f" opacity=".85"/>' +
      '<rect x="270" y="196" width="24" height="28" rx="4" fill="#ffdf9f" opacity=".8"/><rect x="306" y="196" width="24" height="28" rx="4" fill="#ffdf9f" opacity=".8"/>' +
      '<rect x="248" y="280" width="30" height="36" rx="4" fill="#ffdf9f" opacity=".85"/><rect x="322" y="280" width="30" height="36" rx="4" fill="#ffdf9f" opacity=".85"/>' +
      '<path d="M286 348 V312 A14 14 0 0 1 314 312 V348 Z" fill="#3a1e1a" stroke="rgba(232,196,124,.5)"/>' +
      '<ellipse cx="300" cy="356" rx="150" ry="14" fill="#0c1024" opacity=".8"/>' +
    '</g>' +
    '<g transform="rotate(-6 300 450)">' +
      '<ellipse cx="300" cy="505" rx="170" ry="22" fill="#f3cf85" opacity=".13"/>' +
      '<path d="M300 432 C258 408 206 404 168 418 L162 480 C206 466 258 470 300 496 Z" fill="url(#hpage)" stroke="#b48a45" stroke-width="1.5"/>' +
      '<path d="M300 432 C342 408 394 404 432 418 L438 480 C394 466 342 470 300 496 Z" fill="url(#hpage)" stroke="#b48a45" stroke-width="1.5"/>' +
      '<path d="M300 432 V496" stroke="#8a6330" stroke-width="2"/>' +
      '<g stroke="#b59764" stroke-width="1.6" opacity=".75">' +
        '<path d="M186 436 C216 428 250 430 280 442"/><path d="M184 452 C216 444 250 446 280 458"/><path d="M182 468 C214 460 250 462 282 476"/>' +
        '<path d="M414 436 C384 428 350 430 320 442"/><path d="M416 452 C384 444 350 446 320 458"/><path d="M418 468 C386 460 350 462 318 476"/>' +
      '</g>' +
    '</g>' +
    '<g stroke="rgba(232,196,124,.35)" stroke-width="1"><path d="M118 60 V136"/><path d="M448 30 V160"/><path d="M74 240 V330"/></g>' +
    '<g class="float-lantern"><circle cx="118" cy="152" r="26" fill="#f3cf85" opacity=".25"/><rect x="106" y="136" width="24" height="30" rx="10" fill="#c8493c" stroke="#f7dca0"/><rect x="109" y="132" width="18" height="5" rx="2" fill="#e8c47c"/><rect x="109" y="166" width="18" height="5" rx="2" fill="#e8c47c"/><path d="M118 171 V184" stroke="#e8c47c"/></g>' +
    '<g class="float-lantern d2"><circle cx="448" cy="176" r="26" fill="#f3cf85" opacity=".25"/><rect x="436" y="160" width="24" height="30" rx="10" fill="#c8493c" stroke="#f7dca0"/><rect x="439" y="156" width="18" height="5" rx="2" fill="#e8c47c"/><rect x="439" y="190" width="18" height="5" rx="2" fill="#e8c47c"/><path d="M448 195 V208" stroke="#e8c47c"/></g>' +
    '<g class="float-lantern d3"><circle cx="74" cy="340" r="22" fill="#f3cf85" opacity=".22"/><rect x="63" y="326" width="22" height="28" rx="9" fill="#c8493c" stroke="#f7dca0"/><rect x="66" y="322" width="16" height="4" rx="2" fill="#e8c47c"/></g>' +
    '<g fill="#ffe9bd"><circle class="twinkle-dot" cx="196" cy="82" r="2.2"/><circle class="twinkle-dot" cx="392" cy="66" r="1.8" style="animation-delay:-.9s"/><circle class="twinkle-dot" cx="486" cy="246" r="2" style="animation-delay:-1.7s"/><circle class="twinkle-dot" cx="86" cy="212" r="1.6" style="animation-delay:-2.1s"/><circle class="twinkle-dot" cx="372" cy="330" r="1.4" style="animation-delay:-.4s"/></g>' +
    '<g fill="none" stroke="rgba(232,196,124,.35)" stroke-width="1.2"><path d="M150 96 l7 12 -7 12 -7-12z"/><path d="M470 96 l5 9 -5 9 -5-9z"/></g>' +
  '</svg>';
}

function heroHTML() {
  const next = nextChapter();
  return '<section class="hero">' +
    '<div class="hero-copy">' +
      '<div class="eyebrow">信息系统项目管理师 · 第 4 版</div>' +
      '<h1 class="hero-title">高项<span>远征</span></h1>' +
      '<p class="hero-sub">3778 道章节真题，26 卷知识地图；考程、计算、案例、论文与知识锦囊都在演武堂。章节闯关、首领战、每日一练与全真模考同在一盏灯下——每晚翻几页，把第四版熬成自己的。</p>' +
      '<div class="hero-actions">' +
        '<button class="btn btn-primary btn-lg coach-main-btn" data-act="coach-continue">' + icon('target') + ' 继续陪练</button>' +
        '<button class="btn btn-ghost btn-lg" data-act="open-chapter" data-id="' + next.id + '">' + icon('book') + ' 章节地图 · 第 ' + (next.n || 0) + ' 章</button>' +
        '<button class="btn btn-ghost btn-lg" data-act="go" data-view="trials">' + icon('trials') + ' 试炼场</button>' +
      '</div>' +
      '<div class="hero-meta"><span><i></i>题库 3778 题</span><span><i></i>25 章可作答</span><span><i></i>错题本 · 收藏 · 本地存档</span><span><i></i>第 4 版</span></div>' +
    '</div>' +
    '<div class="hero-art">' + heroArt() + '</div>' +
    '<div class="hero-seal">高项<br/>第4版</div>' +
  '</section>';
}

function chapterCardHTML(c) {
  const st = chapterStats(c.id);
  if (c.note || c.count === 0) {
    return '<button class="chapter-card calc" style="--accent:' + c.color + '" data-act="open-chapter" data-id="' + c.id + '">' +
      '<div class="ch-top"><span class="ch-glyph">' + esc(c.glyph) + '</span><div><div class="ch-num">第 ' + (c.n || 0) + ' 章 · 专题</div><div class="ch-no">' + esc(c.title) + '</div></div></div>' +
      '<div class="ch-title">' + esc(c.title) + '</div>' +
      '<div class="ch-meta"><span>本章全是计算题</span></div>' +
      '<div class="ch-bar"><i style="width:0"></i></div>' +
      '<div class="ch-foot"><span class="note-flag">' + icon('info') + ' 专题提示</span><span class="pct">查看 ' + icon('chevronRight') + '</span></div>' +
    '</button>';
  }
  const done = st.mastered >= c.count;
  const left = c.count - st.mastered;
  return '<button class="chapter-card ' + (done ? 'done' : '') + '" style="--accent:' + c.color + '" data-act="open-chapter" data-id="' + c.id + '">' +
    '<div class="ch-top"><span class="ch-glyph">' + esc(c.glyph) + '</span><div><div class="ch-num">' + chapterLabel(c) + '</div><div class="ch-no">' + c.count + ' 题 · 已答 ' + st.answered + '</div></div></div>' +
    '<div class="ch-title">' + esc(c.title) + '</div>' +
    '<div class="ch-meta"><span>掌握 ' + st.mastered + '/' + c.count + '</span><span class="dot"></span><span>' + (done ? '全部掌握' : '待掌握 ' + left) + '</span></div>' +
    '<div class="ch-bar"><i style="width:' + st.pct + '%"></i></div>' +
    '<div class="ch-foot"><span>' + (st.bossDefeated ? '<span class="boss-flag">' + icon('skull') + ' 首领已斩</span>' : '<span class="boss-flag">' + icon('skull') + ' ' + esc(c.boss) + '</span>') + '</span><span class="pct">' + st.pct + '% ' + icon('chevronRight') + '</span></div>' +
  '</button>';
}

function dailyCardHTML() {
  const q = gaCurrentQuestion();
  if (!q) return '';
  const c = CH_BY_ID.get(q.c) || { n: 0, title: '高项', full: '高项' };
  const inPlay = ga.status === 'playing';
  const answered = !inPlay;
  const opts = q.o.map((text, i) => {
    let cls = 'option';
    let mark = '';
    if (answered) {
      if (i === q.a) { cls += ' correct'; mark = '<span class="opt-mark">' + icon('check') + ' 正确答案</span>'; }
      else if (i === ga.picked) { cls += ' wrong'; mark = '<span class="opt-mark" style="color:#9a3026">' + icon('x') + ' 你的选择</span>'; }
      else { cls += ' dim'; }
    }
    return '<button class="' + cls + '" data-act="ga-answer" data-idx="' + i + '" data-ga-action="opt-' + i + '"' + (answered ? ' disabled' : '') + '>' +
      '<span class="letter">' + (LETTERS[i] || (i + 1)) + '</span><span class="opt-text">' + esc(text) + '</span>' + mark + '</button>';
  }).join('');

  const dFav = !!save.fav[q.id];
  const dFavBtn = '<button class="btn btn-sm quiz-fav-btn ' + (dFav ? 'btn-primary' : 'btn-paper') + '" data-act="quiz-fav" data-id="' + q.id + '" aria-pressed="' + (dFav ? 'true' : 'false') + '">' + icon('star') + ' ' + (dFav ? '已收藏（点击取消）' : '收藏本题') + '</button>';
  let foot;
  if (answered) {
    let note;
    if (ga.skipped) note = '<span class="result-note"><span style="color:#8a7758">已跳过，正确答案如上，不计入错题本</span></span>';
    else if (ga.result === 'right') note = '<span class="result-note ok">' + icon('check') + ' 回答正确 · 今日连对 ' + (save.daily.date === todayKey() ? (save.daily.streak || 0) : 0) + ' 天</span>';
    else note = '<span class="result-note bad">' + icon('x') + ' 回答错误 · 已收入错题本</span>';
    foot = '<div class="daily-foot">' + note +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">' + dFavBtn + '<button class="btn btn-paper btn-sm" data-act="ga-reset" data-ga-ui="restart">' + icon('refresh') + ' 换一题</button>' +
      '<button class="btn btn-primary btn-sm" data-act="open-chapter" data-id="' + q.c + '">' + (c.n > 0 ? '去第 ' + c.n + ' 章闯关' : '去「' + esc(c.title) + '」闯关') + ' ' + icon('chevronRight') + '</button></div></div>';
  } else {
    foot = '<div class="daily-foot"><span style="font-size:12px;color:#8a7758">答错会自动收进错题本并显示解析；键盘 1-4 或 A-D 也能作答。</span>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">' + dFavBtn + '<button class="btn btn-paper btn-sm" data-act="ga-skip" data-ga-action="skip">' + icon('refresh') + ' 跳过本题</button></div></div>';
  }
  const explain = answered ? coachExplainHTML(q, ga.picked) : '';
  return '<section class="daily-card paper" aria-label="每日一题">' +
    '<div class="daily-head"><span class="seal-mini">题</span><span class="d-title">每日一题 · 热身</span><span class="d-sub">今日连对 ' + (save.daily.date === todayKey() ? (save.daily.streak || 0) : 0) + ' 天 · 最佳 ' + (save.daily.best || 0) + ' 天</span></div>' +
    '<div class="qtext"><span class="qnum">' + chapterLabel(c) + '</span>' + esc(q.q) + '</div>' +
    '<div class="options">' + opts + '</div>' + explain + foot +
  '</section>';
}

function homeHTML() {
  const st = globalStats();
  const next = nextChapter();
  const quick = '<div class="home-quick">' +
    '<button class="panel mini-card" data-act="go" data-view="practice" data-tab="wrong"><span class="mini-icon">' + icon('book') + '</span><span><b>错题本 · ' + st.wrong + ' 题</b><small>答错的题自动收进来，答对即移出</small></span><span class="mini-go">去复习 ' + icon('chevronRight') + '</span></button>' +
    '<button class="panel mini-card" data-act="go" data-view="practice" data-tab="fav"><span class="mini-icon">' + icon('star') + '</span><span><b>收藏夹 · ' + st.fav + ' 题</b><small>把易混的知识点钉在这里</small></span><span class="mini-go">去看看 ' + icon('chevronRight') + '</span></button>' +
  '</div>';
  const dojo = '<div class="section-head" style="margin-top:24px"><div><div class="section-title">演武堂</div><div class="section-sub">考程 · 计算 · 案例 · 论文 · 锦囊：把知识练成能上考场的手艺</div></div></div>' +
    (typeof dojoHomeHintHTML === 'function' ? dojoHomeHintHTML() : '') +
    '<div class="home-quick dojo-quick">' +
    '<button class="panel mini-card" data-act="go" data-view="dojo" data-tab="journey"><span class="mini-icon">' + icon('calendar') + '</span><span><b>考程 · 报名到领证</b><small>官方三科规则、完整时间线与流程</small></span><span class="mini-go">看清楚 ' + icon('chevronRight') + '</span></button>' +
    '<button class="panel mini-card" data-act="go" data-view="dojo" data-tab="calc"><span class="mini-icon">' + icon('layers') + '</span><span><b>计算演武场</b><small>公式 + 步骤 + 可检查答案的计算题</small></span><span class="mini-go">去演算 ' + icon('chevronRight') + '</span></button>' +
    '<button class="panel mini-card" data-act="go" data-view="dojo" data-tab="case"><span class="mini-icon">' + icon('flag') + '</span><span><b>案例擂台</b><small>找茬/分析/默写技巧与得分点</small></span><span class="mini-go">去拆题 ' + icon('chevronRight') + '</span></button>' +
    '<button class="panel mini-card" data-act="go" data-view="dojo" data-tab="thesis"><span class="mini-icon">' + icon('edit') + '</span><span><b>论文工坊</b><small>结构框架、选题提纲与交卷自检</small></span><span class="mini-go">搭骨架 ' + icon('chevronRight') + '</span></button>' +
    '<button class="panel mini-card" data-act="go" data-view="dojo" data-tab="know"><span class="mini-icon">' + icon('book') + '</span><span><b>知识锦囊</b><small>综合知识高频考点、口诀与易错点</small></span><span class="mini-go">翻锦囊 ' + icon('chevronRight') + '</span></button>' +
    '<button class="panel mini-card" data-act="go" data-view="dojo" data-tab="itto"><span class="mini-icon">' + icon('target') + '</span><span><b>十大管理图谱</b><small>点过程看 ITTO，点文件工具查关联</small></span><span class="mini-go">理关系 ' + icon('chevronRight') + '</span></button>' +
    '<button class="panel mini-card" data-act="go" data-view="practice" data-tab="mastery"><span class="mini-icon">' + icon('target') + '</span><span><b>综合知识刷题</b><small>按章节掌握度推进，错题自动收入错题本</small></span><span class="mini-go">去刷题 ' + icon('chevronRight') + '</span></button>' +
    '</div>';
  return heroHTML() + coachHomeCardHTML() + guideCardHTML() + dojo + quick + dailyCardHTML() +
    '<div class="section-head"><div><div class="section-title">章节地图</div><div class="section-sub">26 卷 · 已答 ' + st.answered + ' / ' + TOTAL_Q + ' · 掌握 ' + st.mastered + ' 题 · 已斩首领 ' + st.bosses + ' / 25</div></div>' +
    '<div class="muted" style="font-size:12px">掌握 = 同一题连续答对 2 次</div></div>' +
    '<div class="chapter-grid">' + CHAPTERS.map(chapterCardHTML).join('') + '</div>' +
    '<div class="hr"></div>' +
    '<p class="muted" style="font-size:12px;text-align:center;line-height:1.9">题库来源：<a href="' + esc(BANK.meta.source) + '" target="_blank" rel="noopener">m.zqs3.top 软考高项题库</a> · 第 4 版 · 共 ' + BANK.meta.total + ' 题（可作答 ' + BANK.meta.playable + ' 题 + ' + BANK.meta.noteCount + ' 条专题提示）<br/>所有进度只保存在本机浏览器，可在「书院」导出备份。' +
    (next ? '' : '') + '</p>';
}

/* ================= 修炼 ================= */
function overviewMainHTML(st) {
  const pct = TOTAL_Q ? st.mastered / TOTAL_Q : 0;
  const r = 36;
  const circ = 2 * Math.PI * r;
  const dash = circ * pct;
  return '<div class="panel ov-main">' +
    '<div class="ring-wrap"><svg viewBox="0 0 86 86"><circle cx="43" cy="43" r="' + r + '" fill="none" stroke="rgba(255,255,255,.09)" stroke-width="7"/>' +
    '<circle cx="43" cy="43" r="' + r + '" fill="none" stroke="url(#ringGrad)" stroke-width="7" stroke-linecap="round" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + (circ - dash).toFixed(1) + '"/>' +
    '<defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8c47c"/><stop offset="1" stop-color="#c9652a"/></linearGradient></defs></svg>' +
    '<div class="ring-txt"><b>' + Math.round(pct * 100) + '%</b><small>掌握</small></div></div>' +
    '<div><div class="ov-title">夜书院修习录</div><div class="ov-sub">已掌握 ' + st.mastered + ' / ' + TOTAL_Q + ' 题 · 累计答对 ' + st.correct + ' 题次<br/>每日连对 ' + (save.daily.date === todayKey() ? (save.daily.streak || 0) : 0) + ' 天 · 最高连对 ' + (save.stats.bestCombo || 0) + ' 题</div></div>' +
  '</div>';
}

function subnavBtn(tab, label, ic, cnt) {
  return '<button class="subnav-btn ' + (ui.practiceTab === tab ? 'active' : '') + '" data-act="practice-tab" data-tab="' + tab + '">' + icon(ic) + ' ' + label + (cnt !== '' && cnt != null ? '<span class="cnt">' + cnt + '</span>' : '') + '</button>';
}

function weakChaptersHTML() {
  const rows = CH_WITH_Q.map((c) => {
    const qs = CH_QS.get(c.id) || [];
    let attempts = 0, right = 0;
    for (const q of qs) {
      const p = save.progress[q.id];
      if (!p) continue;
      attempts += (p.r || 0) + (p.w || 0);
      right += (p.r || 0);
    }
    return { c, attempts, right, acc: attempts ? Math.round((right / attempts) * 100) : 0, wrong: chapterStats(c.id).wrong };
  }).filter((x) => x.attempts >= 5).sort((a, b) => a.acc - b.acc || b.attempts - a.attempts || a.c.n - b.c.n).slice(0, 3);
  const head = '<div class="weak-title">' + icon('target') + ' <b>薄弱章节推荐</b><small>按正确率从低到高排；每章答满 5 题次才会进入推荐。</small></div>';
  if (!rows.length) {
    return '<div class="weak-box">' + head + '<div class="weak-empty">先做几章：每章答满 5 题次后，这里会自动挑出最该补的章节，告诉你下一步先刷哪一章。</div></div>';
  }
  const list = rows.map((x) =>
    '<div class="weak-row" style="--accent:' + (x.c.color || '#b48a45') + '">' +
      '<span class="weak-glyph">' + esc(x.c.glyph) + '</span>' +
      '<div class="weak-main"><b>' + chapterLabel(x.c) + ' · ' + esc(x.c.title) + '</b>' +
      '<small>正确率 ' + x.acc + '% · 已做 ' + x.attempts + ' 题次 · 错题 ' + x.wrong + ' 道</small></div>' +
      '<button class="btn btn-primary btn-sm weak-go" data-act="open-chapter" data-id="' + x.c.id + '">去补这一章 ' + icon('chevronRight') + '</button>' +
    '</div>').join('');
  return '<div class="weak-box">' + head + '<div class="weak-list">' + list + '</div></div>';
}

function masteryListHTML() {
  const rows = CH_WITH_Q.map((c) => {
    const s = chapterStats(c.id);
    return '<button class="mastery-row" style="--accent:' + c.color + '" data-act="open-chapter" data-id="' + c.id + '">' +
      '<span class="mr-glyph">' + esc(c.glyph) + '</span>' +
      '<span class="mr-main"><span class="mr-name"><span>' + chapterLabel(c) + ' · ' + esc(c.title) + '</span><small>' + s.mastered + '/' + c.count + '</small></span>' +
      '<span class="mr-bar"><i style="width:' + s.pct + '%"></i></span></span>' +
    '</button>';
  }).join('');
  return weakChaptersHTML() + '<div class="mastery-list">' + rows + '</div><p class="muted" style="font-size:12px;margin-top:12px">点击任一章节可查看详情、闯关或挑战首领。第 21 章为计算专题提示，不在可作答章节内。</p>';
}

function practiceQueryTokens(query) {
  return String(query || '').toLowerCase().replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
}
function practiceMatchesQuery(q, tokens) {
  if (!tokens || !tokens.length) return true;
  const c = CH_BY_ID.get(q.c) || {};
  const hay = [q.q, (q.o || []).join(' '), q.e || '', c.title || '', c.full || ''].join(' ').toLowerCase();
  return tokens.every((t) => hay.indexOf(t) >= 0);
}

function questionListHTML(kind) {
  const isWrong = kind === 'wrong';
  const sortMode = isWrong && ui.qSort === 'count' ? 'count' : 'recent';
  const wrongRecent = (a, b) => ((save.wrong[b] && save.wrong[b].last) || 0) - ((save.wrong[a] && save.wrong[a].last) || 0);
  const wrongCount = (a, b) => (((save.wrong[b] && save.wrong[b].n) || 1) - ((save.wrong[a] && save.wrong[a].n) || 1)) || wrongRecent(a, b);
  const ids = isWrong
    ? Object.keys(save.wrong).map(Number).filter((id) => QUESTION_BY_ID.has(id)).sort(sortMode === 'count' ? wrongCount : wrongRecent)
    : Object.keys(save.fav).map(Number).filter((id) => QUESTION_BY_ID.has(id)).sort((a, b) => (Number(save.fav[b]) || 0) - (Number(save.fav[a]) || 0));
  const limit = ui.limits[kind] || 20;
  const title = isWrong ? '错题本' : '收藏夹';
  const baseSub = isWrong ? ('共 ' + ids.length + ' 题 · 答对后自动移出 · ' + (sortMode === 'count' ? '按错误次数排序' : '按最近答错排序')) : ('共 ' + ids.length + ' 题 · 点星标可取消收藏');
  if (!ids.length) {
    return '<div class="list-head"><div><div class="lh-title">' + icon(isWrong ? 'book' : 'star') + ' ' + title + '</div><div class="lh-sub">' + baseSub + '</div></div></div>' +
      '<div class="panel empty-state"><div class="big">' + icon(isWrong ? 'book' : 'star') + '</div><div>' + (isWrong ? '错题本还是空的。去闯关或模考，答错的题会自动收进来。' : '收藏夹还是空的。做每日一题或刷题时点星标，把易混的题钉在这里。') + '</div>' +
      '<div style="margin-top:14px"><button class="btn btn-primary" data-act="go" data-view="home">' + icon('book') + ' 去首页热身</button></div></div>';
  }
  const counts = {};
  ids.forEach((id) => { const cid = QUESTION_BY_ID.get(id).c; counts[cid] = (counts[cid] || 0) + 1; });
  const chapters = Object.keys(counts).map(Number).filter((cid) => CH_BY_ID.has(cid)).sort((a, b) => (CH_BY_ID.get(a).n || 0) - (CH_BY_ID.get(b).n || 0));
  let active = ui.qFilter ? String(ui.qFilter) : '';
  if (active && !chapters.some((cid) => String(cid) === active)) active = '';
  const queryRaw = String(ui.qSearch || '').trim();
  const tokens = practiceQueryTokens(queryRaw);
  const byChapter = active ? ids.filter((id) => String(QUESTION_BY_ID.get(id).c) === active) : ids;
  const filtered = tokens.length ? byChapter.filter((id) => practiceMatchesQuery(QUESTION_BY_ID.get(id), tokens)) : byChapter;
  const shown = filtered.slice(0, limit);
  const activeCh = active ? CH_BY_ID.get(Number(active)) : null;
  const sub = baseSub + (activeCh ? ' · 当前只看 ' + chapterLabel(activeCh) : '') + (queryRaw ? ' · 搜索「' + esc(queryRaw) + '」匹配 ' + filtered.length + ' 题' : '');
  const searchRow = '<div class="itto-searchrow know-searchrow q-searchrow">' +
    '<input id="q-search" class="dojo-input" type="search" placeholder="搜题干 / 选项 / 解析，如：挣值、关键路径" value="' + esc(queryRaw) + '" autocomplete="off">' +
    '<button class="btn btn-paper btn-sm" data-act="q-search">搜索</button>' +
    (queryRaw ? '<button class="btn btn-ghost btn-sm" data-act="q-clear">清空</button>' : '') +
  '</div>';
  const filterRow = chapters.length >= 2
    ? '<div class="q-filter-row"><span class="qf-label">按章节筛选</span>' +
      '<button class="qf-chip ' + (active ? '' : 'active') + '" data-act="q-filter" data-cid="">全部 <b>' + ids.length + '</b></button>' +
      chapters.map((cid) => '<button class="qf-chip ' + (active === String(cid) ? 'active' : '') + '" data-act="q-filter" data-cid="' + cid + '">' + esc(chapterLabel(CH_BY_ID.get(cid))) + ' <b>' + counts[cid] + '</b></button>').join('') +
      '</div>'
    : '';
  const sortRow = isWrong
    ? '<div class="q-sort-row"><span class="qf-label">排序</span>' +
      '<button class="qf-chip ' + (sortMode === 'recent' ? 'active' : '') + '" data-act="q-sort" data-sort="recent" aria-pressed="' + (sortMode === 'recent') + '">最近答错</button>' +
      '<button class="qf-chip ' + (sortMode === 'count' ? 'active' : '') + '" data-act="q-sort" data-sort="count" aria-pressed="' + (sortMode === 'count') + '">错误次数多</button>' +
      '</div>'
    : '';
  const qAttr = queryRaw ? ' data-q="' + esc(queryRaw) + '"' : '';
  const practiceLabel = queryRaw ? ('重练匹配 ' + Math.min(20, filtered.length) + ' 题') : ((active ? '重练本章 ' : '随机重练 ') + Math.min(20, filtered.length) + ' 题');
  const items = shown.map((id) => {
    const q = QUESTION_BY_ID.get(id);
    const c = CH_BY_ID.get(q.c) || { n: 0, title: '高项', glyph: '?' };
    const w = save.wrong[id];
    const p = save.progress[id];
    return '<div class="list-item" style="--accent:' + (c.color || '#b48a45') + '">' +
      '<span class="li-badge">' + esc(c.glyph) + '</span>' +
      '<div class="li-main"><div class="li-q">' + esc(q.q) + '</div><div class="li-meta"><span class="tag">' + chapterLabel(c) + '</span>' +
        (isWrong ? '<span>错 ' + ((w && w.n) || 1) + ' 次</span><span>连对 ' + ((p && p.streak) || 0) + '</span>' : '') +
        (p && (p.streak || 0) >= 2 ? '<span class="tag green">已掌握</span>' : '') +
      '</div></div>' +
      '<div class="li-actions"><button class="li-star ' + (save.fav[id] ? 'on' : '') + '" data-act="toggle-fav" data-id="' + id + '" aria-label="收藏">' + icon('star') + '</button>' +
      '<button class="btn btn-ghost btn-sm" data-act="redo-one" data-id="' + id + '" data-kind="' + kind + '">' + icon('refresh') + ' 重做</button>' +
      '<button class="btn btn-ghost btn-sm" data-act="view-question" data-id="' + id + '">' + icon('eye') + ' 看题解</button></div>' +
    '</div>';
  }).join('');
  const head = '<div class="list-head"><div><div class="lh-title">' + icon(isWrong ? 'book' : 'star') + ' ' + title + '</div><div class="lh-sub">' + sub + '</div></div>' +
    (filtered.length ? '<button class="btn btn-primary btn-sm" data-act="practice-' + kind + '"' + (active ? ' data-cid="' + active + '"' : '') + qAttr + '>' + icon('refresh') + ' ' + practiceLabel + '</button>' : '') + '</div>';
  if (!filtered.length) {
    return head + searchRow + sortRow + filterRow +
      '<div class="panel empty-state"><div class="big">' + icon('search') + '</div><div>' + (queryRaw ? '没有找到匹配「' + esc(queryRaw) + '」的题：换个关键词，或少输几个字。' : (isWrong ? '这一章没有错题。' : '这一章没有收藏的题。')) + '</div>' +
      ((queryRaw || active) ? '<div style="margin-top:14px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap">' + (queryRaw ? '<button class="btn btn-ghost" data-act="q-clear">' + icon('refresh') + ' 清空搜索</button>' : '') + (active ? '<button class="btn btn-ghost" data-act="q-filter" data-cid="">' + icon('refresh') + ' 显示全部章节</button>' : '') + '</div>' : '') + '</div>';
  }
  return head + searchRow + sortRow + filterRow + '<div class="list">' + items + '</div>' +
    (filtered.length > limit ? '<div class="load-more"><button class="btn btn-ghost btn-sm" data-act="load-more" data-kind="' + kind + '">加载更多（' + Math.min(limit, filtered.length) + ' / ' + filtered.length + '）</button></div>' : '');
}

function achHTML() {
  const cards = ACHIEVEMENTS.map((a) => {
    const got = save.ach[a.id];
    return '<div class="ach-card ' + (got ? '' : 'locked') + '"><div class="ach-icon">' + icon(got ? a.icon : 'lock') + '</div>' +
      '<div><b>' + a.name + '</b><small>' + a.desc + '</small><div class="ach-state">' + (got ? '已解锁 · ' + fmtDate(got) : '未解锁') + '</div></div></div>';
  }).join('');
  return '<div class="list-head"><div><div class="lh-title">' + icon('trophy') + ' 成就</div><div class="lh-sub">已解锁 ' + Object.keys(save.ach).length + ' / ' + ACHIEVEMENTS.length + ' · 每解锁一个奖励 20 铜钱</div></div></div>' +
    '<div class="ach-grid">' + cards + '</div>';
}

function weekTrendHTML() {
  const items = [];
  for (const h of (save.history || [])) if (h && h.t) items.push(h);
  for (const h of ((save.exam && save.exam.history) || [])) if (h && h.t) items.push(h);
  const now = new Date();
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    days.push({
      key: todayKey(d),
      label: i === 0 ? '今天' : '周' + '日一二三四五六'[d.getDay()],
      date: (d.getMonth() + 1) + '/' + d.getDate(),
      total: 0, right: 0, n: 0
    });
  }
  const byKey = {};
  days.forEach((d) => { byKey[d.key] = d; });
  for (const h of items) {
    const d = byKey[todayKey(new Date(h.t))];
    if (!d) continue;
    const total = Math.max(0, Math.round(Number(h.total) || 0));
    const right = Math.min(total, Math.max(0, Math.round(Number(h.right) || 0)));
    d.total += total; d.right += right; d.n += 1;
  }
  const weekTotal = days.reduce((s, d) => s + d.total, 0);
  if (!weekTotal && !days.some((d) => d.n)) return '';
  const weekRight = days.reduce((s, d) => s + d.right, 0);
  const activeDays = days.filter((d) => d.total > 0 || d.n > 0).length;
  const acc = weekTotal ? Math.round(weekRight / weekTotal * 100) : 0;
  const max = Math.max(1, ...days.map((d) => d.total));
  const todayK = todayKey();
  const cols = days.map((d) => {
    const h = d.total ? Math.max(6, Math.round(d.total / max * 100)) : 0;
    const pct = d.total ? Math.round(d.right / d.total * 100) : 0;
    return '<div class="trend-col' + (d.key === todayK ? ' today' : '') + '" title="' + d.date + ' · ' + d.total + ' 题 · 正确率 ' + pct + '%">' +
      '<span class="trend-num">' + (d.total || '') + '</span>' +
      '<span class="trend-barwrap"><i class="trend-bar" style="height:' + h + '%"></i></span>' +
      '<span class="trend-day">' + d.label + '</span></div>';
  }).join('');
  return '<div class="panel trend-card" aria-label="近 7 天学习趋势">' +
    '<div class="trend-head"><div class="trend-title">近 7 天学习趋势</div>' +
    '<div class="trend-sum">做题 <b>' + weekTotal + '</b> 题 · 答对 <b>' + weekRight + '</b> 题 · 正确率 <b>' + acc + '%</b> · 学了 <b>' + activeDays + '</b> 天</div></div>' +
    '<div class="trend-chart">' + cols + '</div></div>';
}

function historyHTML() {
  const rows = [];
  for (const h of (save.history || [])) rows.push(h);
  for (const h of ((save.exam && save.exam.history) || [])) rows.push(h);
  rows.sort((a, b) => (b.t || 0) - (a.t || 0));
  if (!rows.length) {
    return '<div class="panel empty-state"><div class="big">' + icon('clock') + '</div><div>还没有练习记录，去闯一章吧。</div></div>';
  }
  const html = rows.slice(0, 60).map((h) => {
    const label = MODE_LABEL[h.mode] || (h.mode === 'mock' ? '全真模考' : h.mode === 'quick' ? '随堂小测' : h.mode || '练习');
    const ok = h.ok != null ? h.ok : h.win != null ? h.win : h.pass;
    return '<div class="history-row"><span class="hr-mode">' + label + '</span><span class="hr-title">' + esc(h.title || '') + '</span>' +
      (ok ? '<span class="tag green">过</span>' : '<span class="tag">' + (h.right != null ? h.right + '/' + h.total : '') + '</span>') +
      '<span class="hr-score">' + (h.right != null ? h.right + '/' + h.total + ' · ' : '') + (h.pct != null ? h.pct + '%' : '') + '</span>' +
      '<span class="hr-date">' + fmtDate(h.t) + '</span></div>';
  }).join('');
  return weekTrendHTML() + '<div class="list-head" style="margin-top:14px"><div><div class="lh-title">' + icon('clock') + ' 最近的练习</div><div class="lh-sub">最近 ' + Math.min(60, rows.length) + ' 条（含考试）</div></div></div><div class="history-list">' + html + '</div>';
}

function practiceHTML() {
  const st = globalStats();
  const tab = ui.practiceTab || 'mastery';
  let body = '';
  if (tab === 'mastery') body = masteryListHTML();
  else if (tab === 'wrong') body = questionListHTML('wrong');
  else if (tab === 'fav') body = questionListHTML('fav');
  else if (tab === 'ach') body = achHTML();
  else body = historyHTML();
  return '<div class="section-head"><div><div class="section-title">修炼</div><div class="section-sub">把答错的题磨成会的题，把收藏的题磨成熟的题。</div></div></div>' +
    '<div class="overview-strip">' + overviewMainHTML(st) +
      '<div class="panel ov-cell"><b>' + st.answered + '</b><small>已答</small></div>' +
      '<div class="panel ov-cell"><b>' + st.accuracy + '%</b><small>累计正确率</small></div>' +
      '<div class="panel ov-cell"><b>' + st.wrong + '</b><small>错题</small></div>' +
      '<div class="panel ov-cell"><b>' + st.bosses + '</b><small>已斩首领</small></div>' +
    '</div>' +
    '<div class="subnav">' +
      subnavBtn('mastery', '章节掌握', 'layers', '') +
      subnavBtn('wrong', '错题本', 'book', st.wrong) +
      subnavBtn('fav', '收藏夹', 'star', st.fav) +
      subnavBtn('ach', '成就', 'trophy', Object.keys(save.ach).length + '/' + ACHIEVEMENTS.length) +
      subnavBtn('history', '练习记录', 'clock', '') +
    '</div>' + body;
}

/* ================= 试炼 ================= */
function trialsHTML() {
  const st = globalStats();
  const today = todayKey();
  const dt = save.dailyTrial || { date: '', best: 0, done: 0 };
  const mock = save.trialBest.mock;
  const quick = save.trialBest.quick;
  const active = save.exam.active;
  let resume = '';
  if (active) {
    const left = Math.max(0, (active.deadline || 0) - Date.now());
    resume = '<div class="resume-banner">' + icon('clock') + '<div><b>' + esc(active.title || '考试') + ' · 进行中</b><div>已答 ' + Object.keys(active.answers || {}).length + ' / ' + (active.qids || []).length + ' 题 · 剩余 ' + fmtClock(left) + '</div></div>' +
      '<button class="btn btn-primary btn-sm" data-act="resume-exam">' + icon('play') + ' 继续考试</button>' +
      '<button class="btn btn-danger btn-sm" data-act="discard-exam">' + icon('trash') + ' 放弃</button></div>';
  }
  const lr = save.exam.lastResult;
  const lastResult = lr ? '<div class="last-result-row"><span>' + icon('book') + ' 上次成绩：' + esc(lr.title || (lr.mode === 'mock' ? '全真模考' : '随堂小测')) + ' · ' + lr.score + '/' + lr.total + ' · ' + (lr.pass ? '通过' : '未通过') + '</span>' +
    '<button class="btn btn-paper btn-sm" data-act="view-exam-result">' + icon('book') + ' 查看逐题解析</button></div>' : '';
  const bosses = CH_WITH_Q.map((c) => {
    const ch = save.chapters[c.id] || {};
    return '<button class="boss-card ' + (ch.bossDefeated ? 'defeated' : '') + '" style="--accent:' + c.color + '" data-act="open-chapter" data-id="' + c.id + '">' +
      '<span class="bc-glyph">' + esc(c.glyph) + '</span><span><b>' + esc(c.boss) + '</b><small>' + chapterLabel(c) + ' · ' + (ch.bossDefeated ? '已击败 · 点击再战' : '未击败') + '</small></span></button>';
  }).join('');
  const examHist = (save.exam.history || []).slice(0, 12).map((h) => {
    return '<div class="history-row"><span class="hr-mode">' + (h.mode === 'mock' ? '全真模考' : '随堂小测') + '</span><span class="hr-title">' + esc(h.title || '') + '</span>' +
      (h.pass ? '<span class="tag green">通过</span>' : '<span class="tag red">未过</span>') +
      '<span class="hr-score">' + (h.mode === 'mock' ? h.score + '/75 分' : h.score + '/20 题 · ' + h.pct + '%') + '</span><span class="hr-date">' + fmtDate(h.t) + '</span>' +
      (Array.isArray(h.review) ? '<button class="btn btn-paper btn-sm hr-view" data-act="view-exam-history" data-t="' + Number(h.t || 0) + '">' + icon('book') + ' 逐题解析</button>' : '') + '</div>';
  }).join('');
  return '<div class="section-head"><div><div class="section-title">试炼场</div><div class="section-sub">每日一练、全真模考与首领名录。所有考试进度自动保存在本机。</div></div></div>' +
    resume + lastResult +
    '<div class="trial-top">' +
      '<div class="daily-banner">' +
        '<div class="db-top"><span class="tag gold">' + icon('calendar') + ' 每日一练</span><span class="tag">' + (dt.date === today ? '今日已练 ' + dt.best + '/10' : '今日未练') + '</span></div>' +
        '<div class="db-title">十题一盏茶</div>' +
        '<div class="db-desc">每天 10 道按日期固定的随机题，限时 10 分钟，即时反馈。答错自动进错题本；答对 6 题即通过。每日一题的热身则始终随机，可反复练。</div>' +
        '<div class="db-meta"><span class="tag">10 题</span><span class="tag gold">10 分钟</span><span class="tag">今日最佳 ' + (dt.date === today ? dt.best + '/10' : '—') + '</span></div>' +
        '<div class="db-actions"><button class="btn btn-primary" data-act="start-daily-trial">' + icon('play') + ' 开始今日一练</button>' +
        '<button class="btn btn-ghost" data-act="start-quick-trial">' + icon('clock') + ' 限时刷题 · 20 题</button></div>' +
      '</div>' +
      '<div class="exam-cards">' +
        '<button class="exam-card" data-act="start-exam" data-mode="mock">' +
          '<span class="exam-icon">' + icon('target') + '</span><span class="ec-main"><b>全真模考</b><small>75 题 · 150 分钟 · 45 分及格 · 按章节配额组卷<br/>交卷后看逐章得分与错题</small></span>' +
          '<span class="ec-right"><span class="ec-best">' + (mock ? '最佳 ' + mock.score + '/75' + (mock.pass ? ' · 已过' : '') : '尚未应考') + '</span><span class="exam-cta">开始 ' + icon('chevronRight') + '</span></span>' +
        '</button>' +
        '<button class="exam-card" data-act="start-exam" data-mode="quick">' +
          '<span class="exam-icon">' + icon('clock') + '</span><span class="ec-main"><b>随堂小测</b><small>20 题 · 30 分钟 · 60% 及格 · 即时交卷看解析<br/>适合碎片时间检验</small></span>' +
          '<span class="ec-right"><span class="ec-best">' + (quick ? '最佳 ' + quick.pct + '% · ' + quick.score + '/20' : '尚未应考') + '</span><span class="exam-cta">开始 ' + icon('chevronRight') + '</span></span>' +
        '</button>' +
      '</div>' +
    '</div>' +
    '<div class="section-head"><div><div class="section-title">首领名录</div><div class="section-sub">已斩 ' + st.bosses + ' / 25 · 每章首领需答对 8 题（10 题、3 心、8 血）</div></div></div>' +
    '<div class="boss-grid">' + bosses + '</div>' +
    '<div class="section-head"><div><div class="section-title">考试记录</div></div></div>' +
    (examHist ? '<div class="history-list">' + examHist + '</div>' : '<div class="panel empty-state" style="padding:24px"><div>还没有考试记录，先来一场随堂小测热热身吧。</div></div>') +
    '<div class="hr"></div><p class="muted" style="font-size:12px;text-align:center">题库共 ' + BANK.meta.total + ' 题，第 4 版；首页的「每日一题」答完可点击「换一题」继续。</p>';
}

/* ================= 答题会话 ================= */
function bossPanelHTML() {
  if (!session || !(session.mode === 'boss' || session.maxBossHp > 0)) return '';
  const pips = [];
  for (let i = 0; i < session.maxBossHp; i++) pips.push('<i class="' + (i < session.bossHp ? '' : 'dead') + '"></i>');
  return '<div class="boss-panel ' + (session.bossHit ? 'boss-hit' : '') + '">' +
    '<div class="boss-face">' + esc((session.bossName || '首').slice(0, 1)) + '</div>' +
    '<div class="boss-info"><div class="boss-name">' + esc(session.bossName) + ' <span class="tag red">首领</span></div>' +
    '<div class="boss-sub">答对 1 题削 1 血 · 耗尽 ' + session.maxBossHp + ' 血即可击败 · 剩余血量 ' + session.bossHp + '</div>' +
    '<div class="boss-hp">' + pips.join('') + '</div></div></div>';
}

function quizItemsHTML() {
  const eyeLeft = save.items.eye || 0;
  const disabled = (!eyeLeft || session.revealed || (session.eliminated && session.eliminated.length > 0)) ? ' disabled' : '';
  return '<div class="items-row">' +
    '<button class="item-btn" data-act="use-eye"' + disabled + ' title="排除 1 个错误选项">' + icon('eye') + ' 慧眼符 <span class="cnt">' + eyeLeft + '</span></button>' +
    '<span class="item-btn" title="答错时自动抵挡 1 次掉心">' + icon('shield') + ' 护心镜 <span class="cnt">' + (save.items.shield || 0) + '</span></span>' +
    '<span class="item-btn" title="心归零时自动复活 1 心">' + icon('revive') + ' 还魂丹 <span class="cnt">' + (save.items.revive || 0) + '</span></span>' +
  '</div>';
}

function quizHTML() {
  if (!session) return homeHTML();
  if (session.finished) return summaryHTML();
  const q = session.qs[session.idx];
  if (!q) return summaryHTML();
  const c = CH_BY_ID.get(q.c) || { n: 0, title: '高项', color: '#b48a45' };
  const total = session.qs.length;
  const n = session.idx + 1;
  const answered = !!session.revealed;
  const eliminated = session.eliminated || [];

  const opts = q.o.map((text, i) => {
    let cls = 'option';
    let mark = '';
    const isPicked = session.picked === i;
    if (answered) {
      if (i === q.a) { cls += ' correct'; mark = '<span class="opt-mark">' + icon('check') + ' 正确答案</span>'; }
      else if (isPicked) { cls += ' wrong'; mark = '<span class="opt-mark" style="color:#9a3026">' + icon('x') + ' 你的选择</span>'; }
      else { cls += ' dim'; }
      if (isPicked) cls += (i === q.a ? ' just-right' : ' just-wrong');
    } else if (eliminated.indexOf(i) >= 0) {
      cls += ' eliminated';
    }
    const dis = answered || eliminated.indexOf(i) >= 0 ? ' disabled' : '';
    return '<button class="' + cls + '" data-act="answer" data-idx="' + i + '"' + dis + '><span class="letter">' + (LETTERS[i] || (i + 1)) + '</span><span class="opt-text">' + esc(text) + '</span>' + mark + '</button>';
  }).join('');

  let hearts = '';
  if (session.maxHearts > 0) {
    let h = '';
    for (let i = 0; i < session.maxHearts; i++) h += '<span class="' + (i < session.hearts ? '' : 'lost') + '">' + icon('heart') + '</span>';
    hearts = '<span class="hud-pill heart" title="剩余心数">' + h + '</span>';
  }
  const combo = session.combo > 0 ? '<span class="hud-pill combo ' + (session.combo >= 3 ? 'hot' : '') + '">' + icon('bolt') + ' 连对 ' + session.combo + '</span>' : '';
  let timerPill = '';
  let timerLine = '';
  if (session.deadline) {
    const left = Math.max(0, session.deadline - Date.now());
    const low = left <= 60000;
    const pctLeft = session.timedSec ? clamp((left / (session.timedSec * 1000)) * 100, 0, 100) : 0;
    timerPill = '<span class="hud-pill ' + (low ? 'heart' : '') + '" id="quiz-timer">' + icon('clock') + '<span>' + fmtClock(left) + '</span></span>';
    timerLine = '<div class="timer-line ' + (low ? 'low' : '') + '" id="quiz-timer-line"><i style="width:' + pctLeft + '%"></i></div>';
  }

  const resultChip = answered
    ? (session.picked === q.a ? '<span class="result-chip ok">' + icon('check') + ' 回答正确</span>' : (session.picked === -1 ? '<span class="result-chip bad">' + icon('x') + ' 已看解析</span>' : '<span class="result-chip bad">' + icon('x') + ' 回答错误</span>'))
    : '';
  const hint = session.hint ? '<div class="hint-box"><b>' + (session.hint.indexOf('慧眼符') === 0 ? '慧眼符' : '提示') + '</b> · ' + esc(session.hint) + '</div>' : '';
  const explain = answered ? coachExplainHTML(q, session.picked) : '';
  const nextLabel = session.idx === total - 1 ? '查看结算' : '下一题';
  const hintText = answered ? '' : (session.maxHearts > 0 ? '答错会失去 1 心' : '选择答案后立即显示对错与解析');
  const keyHint = answered ? (session.idx === total - 1 ? 'Enter / 空格 / → 查看结算' : 'Enter / 空格 / → 下一题') : '键盘 1-4 或 A-D 作答';
  const isFav = !!save.fav[q.id];
  const favBtn = '<button class="btn btn-sm quiz-fav-btn ' + (isFav ? 'btn-primary' : 'btn-paper') + '" data-act="quiz-fav" data-id="' + q.id + '" aria-pressed="' + (isFav ? 'true' : 'false') + '">' + icon('star') + ' ' + (isFav ? '已收藏（点击取消）' : '收藏本题') + '</button>';

  return '<div class="quiz-shell">' +
    '<div class="quiz-topbar">' +
      '<button class="quiz-back" data-act="quiz-back">' + icon('arrowLeft') + ' 返回</button>' +
      '<div class="quiz-mode">' + esc(session.title) + ' <span class="tag gold">' + (MODE_LABEL[session.mode] || '练习') + '</span></div>' +
      '<div class="quiz-hud">' + combo + hearts + timerPill + '<span class="hud-pill">' + icon('book') + ' ' + n + ' / ' + total + '</span></div>' +
    '</div>' +
    '<div class="progress-line"><i style="width:' + Math.round((n / total) * 100) + '%"></i></div>' +
    timerLine +
    bossPanelHTML() +
    '<div class="quiz-paper paper">' +
      '<div class="paper-seal">' + esc((c.title || '高项').slice(0, 2)) + '</div>' +
      '<div class="paper-head"><div class="ph-left"><span class="tag">' + chapterLabel(c) + ' · ' + esc(c.title) + '</span>' + resultChip + '</div></div>' +
      '<div class="qtext"><span class="qnum">' + n + '.</span>' + esc(q.q) + '</div>' +
      '<div class="options">' + opts + '</div>' +
      hint + explain +
      '<div class="quiz-bottom">' +
        '<div class="left">' + quizItemsHTML() + '<span class="key-hint">' + keyHint + '</span></div>' +
        '<div class="quiz-actions">' +
          favBtn +
          (answered ? '<button class="btn btn-primary btn-next" data-act="next-q">' + nextLabel + ' ' + icon('arrowRight') + '</button>' : '<button class="btn btn-paper btn-next" data-act="answer-giveup">不会，直接看解析</button>') +
        '</div>' +
      '</div>' +
    '</div>' +
  '</div>';
}

function summaryHTML() {
  const s = session;
  const total = s.qs.length;
  const answeredCount = s.right + s.wrong;
  const unanswered = Math.max(0, total - answeredCount);
  const pct = total ? Math.round((s.right / total) * 100) : 0;
  const c = s.chapterId ? CH_BY_ID.get(s.chapterId) : null;
  let seal, sealCls, title, sub;
  if (s.mode === 'boss') {
    seal = s.win ? '斩将' : '败退';
    sealCls = s.win ? 'boss' : 'lose';
    title = (s.win ? '击败 ' : '惜败 ') + (s.bossName || '首领');
    sub = s.win ? '首领已伏诛 · 剩余 ' + s.hearts + ' 心' : '心已耗尽，首领仍镇守着本章';
  } else if (s.mode === 'chapter') {
    seal = s.win ? '通关' : '失守';
    sealCls = s.win ? 'win' : 'lose';
    title = (c ? c.title : '章节') + ' · ' + (s.win ? '通关' : '失守');
    sub = s.win ? '十题已过，心火未灭' : '三心归零，再来一次';
  } else if (s.mode === 'dailytrial') {
    seal = s.win ? '通过' : '未过';
    sealCls = s.win ? 'win' : 'lose';
    title = '每日一练 · 十题';
    sub = s.win ? '及格线 6 / 10，今日十题守住了' : '及格线 6 / 10，把错题吃透再练一次';
  } else if (s.mode === 'quicktrial') {
    seal = s.win ? '通过' : '未过';
    sealCls = s.win ? 'win' : 'lose';
    title = '限时刷题 · 二十题';
    sub = s.win ? '及格线 60%，这把稳了' : '及格线 60%，回去错题本磨一磨';
  } else if (s.mode === 'knowpractice') {
    seal = s.win ? '掌握' : '再看一遍';
    sealCls = s.win ? 'win' : 'lose';
    title = s.title || '知识锦囊 · 5 题快速练';
    sub = s.win ? '答对 ' + s.right + ' / ' + total + '，这一章的核心考点稳了' : '答对 ' + s.right + ' / ' + total + '，答错的题已进错题本，回锦囊再看一眼';
  } else if (s.mode === 'examretry') {
    seal = s.win ? '完成' : '待续';
    sealCls = s.win ? 'win' : 'lose';
    title = s.title || '本次错题重练';
    sub = '答对 ' + s.right + ' / ' + total + '，答错的题已进错题本' + ((s.wrong || 0) + unanswered === 0 ? '。这些题已经会了' : '，再回看一遍解析');
  } else if (s.mode === 'retryone') {
    seal = s.win ? '完成' : '待续';
    sealCls = s.win ? 'win' : 'lose';
    title = s.title || '单题重做';
    const fromWrong = String(s.title || '').indexOf('错题本') === 0;
    sub = s.win ? '答对了，这道题已经吃透' + (fromWrong ? '，已从错题本移出' : '') : '答错了，解析已展开；再看一遍解析，或者去错题本找它';
  } else {
    seal = s.win ? '完成' : '待续';
    sealCls = s.win ? 'win' : 'lose';
    title = s.title || '练习完成';
    sub = s.mode === 'all' ? '本章 ' + total + ' 题全部过了一遍' : '即时反馈练习 · 答错自动进错题本';
  }
  const stars = [1, 2, 3].map((i) => '<svg class="star ' + (i <= s.stars ? 'on' : '') + '" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.2-5.8 3.2 1.1-6.5L2.6 9.4l6.5-.9z"/></svg>').join('');

  const review = [];
  for (const q of s.qs) {
    const a = s.answers[q.id];
    if (!a || !a.c) review.push({ q, a: a || null });
  }
  const shownReview = review;
  const reviewHTML = '<div class="wm-list">' + shownReview.map((it, i) => {
    const q = it.q;
    const yours = it.a ? ('你的答案：' + (LETTERS[it.a.p] || '?') + '. ' + esc(q.o[it.a.p] || '')) : '未作答';
    return '<div class="wm-item"><div class="wm-q">' + (i + 1) + '. ' + esc(q.q) + '</div><div class="wm-yours">' + yours + '</div><div class="wm-right"><b>正确答案：' + (LETTERS[q.a] || '?') + '. ' + esc(q.o[q.a] || '') + '</b></div><div class="wm-ex">' + esc(q.e || '本题暂无解析。') + '</div></div>';
  }).join('') + '</div>';
  const wrongOnly = review.filter((it) => it.a).length;

  const origin = ui.origin || 'home';
  const backLabel = NAV_LABEL[origin] || '返回';
  const achRow = (s.achUnlocked && s.achUnlocked.length)
    ? '<div class="ach-unlock-row">' + s.achUnlocked.map((id) => { const a = ACH_BY_ID.get(id); return a ? '<span class="ach-unlock">' + icon('star') + ' ' + a.name + '</span>' : ''; }).join('') + '</div>'
    : '';

  return '<div class="summary-wrap"><div class="summary-card paper">' +
    '<div class="result-seal ' + sealCls + '">' + seal + '</div>' +
    '<div class="summary-title">' + esc(title) + '</div>' +
    '<div class="summary-sub">' + esc(sub) + '</div>' +
    '<div class="stars-row">' + stars + '</div>' +
    '<div class="sum-grid">' +
      '<div class="sum-cell"><b>' + s.right + '</b><small>答对</small></div>' +
      '<div class="sum-cell"><b>' + s.wrong + '</b><small>答错</small></div>' +
      '<div class="sum-cell"><b>' + unanswered + '</b><small>未答</small></div>' +
      '<div class="sum-cell"><b>' + pct + '%</b><small>正确率</small></div>' +
    '</div>' +
    '<div class="rewards-row">' +
      '<span class="reward-chip">' + icon('bolt') + ' +' + (s.gained.xp || 0) + ' 阅历</span>' +
      '<span class="reward-chip">' + icon('coin') + ' +' + (s.gained.coins || 0) + ' 铜钱</span>' +
      (s.maxCombo >= 3 ? '<span class="reward-chip">' + icon('bolt') + ' 最高连对 ' + s.maxCombo + '</span>' : '') +
    '</div>' + achRow +
    (review.length ? '<details class="wrong-mini" open><summary>错题与未答回顾（' + review.length + ' 题）' + (wrongOnly ? ' · 错题已收入错题本' : '') + '</summary>' + reviewHTML +
      '</details>' : '') +
    '<div class="summary-actions">' +
      (s.mode === 'guide' || s.mode === 'guidewrong' ? '<button class="btn btn-primary" data-act="summary-guide">' + icon('arrowRight') + ' 继续今天的带学</button>' : '') +
      '<button class="btn ' + (s.mode === 'guide' || s.mode === 'guidewrong' ? 'btn-paper' : 'btn-primary') + '" data-act="summary-retry">' + icon('refresh') + ' 再来一次</button>' +
      '<button class="btn btn-paper" data-act="summary-leave">' + icon('arrowLeft') + ' 返回' + backLabel + '</button>' +
      (s.wrong > 0 ? '<button class="btn btn-paper" data-act="summary-wrong">' + icon('book') + ' 去错题本</button>' : '') +
    '</div>' +
  '</div></div>';
}

/* ================= 考试 ================= */
function examHTML() {
  if (!exam) return trialsHTML();
  const q = exam.qs[exam.idx];
  if (!q) return examResultHTML();
  const c = CH_BY_ID.get(q.c) || { n: 0, title: '高项', color: '#b48a45' };
  const total = exam.qs.length;
  const picked = exam.answers[q.id];
  const flagged = !!exam.flagged[q.id];
  const left = Math.max(0, exam.deadline - Date.now());
  const low = left <= 300000;
  const answeredCount = Object.keys(exam.answers).length;
  const opts = q.o.map((text, i) => '<button class="option ' + (picked === i ? 'selected' : '') + '" data-act="exam-pick" data-idx="' + i + '"><span class="letter">' + (LETTERS[i] || (i + 1)) + '</span><span class="opt-text">' + esc(text) + '</span></button>').join('');
  const sheet = exam.qs.map((qq, i) => {
    const a = exam.answers[qq.id] != null;
    const f = !!exam.flagged[qq.id];
    return '<button class="sheet-num ' + (a ? 'answered ' : '') + (f ? 'flagged ' : '') + (i === exam.idx ? 'current' : '') + '" data-act="exam-jump" data-i="' + i + '" aria-label="第 ' + (i + 1) + ' 题">' + (i + 1) + '</button>';
  }).join('');
  return '<div class="exam-shell">' +
    '<div class="exam-top">' +
      '<button class="quiz-back" data-act="leave-exam">' + icon('arrowLeft') + ' 暂离</button>' +
      '<div class="exam-title">' + esc(exam.title) + '</div>' +
      '<span class="tag gold">' + (exam.mode === 'mock' ? '全真模考' : '随堂小测') + '</span>' +
      '<span class="exam-timer ' + (low ? 'low' : '') + '" id="exam-timer">' + icon('clock') + '<span>' + fmtClock(left) + '</span></span>' +
    '</div>' +
    '<div class="exam-layout">' +
      '<div><div class="exam-paper paper">' +
        '<div class="paper-seal">' + esc((c.title || '高项').slice(0, 2)) + '</div>' +
        '<div class="paper-head"><div class="ph-left"><span class="tag">' + chapterLabel(c) + ' · ' + esc(c.title) + '</span><span class="tag">第 ' + (exam.idx + 1) + ' / ' + total + ' 题</span></div></div>' +
        '<div class="qtext"><span class="qnum">' + (exam.idx + 1) + '.</span>' + esc(q.q) + '</div>' +
        '<div class="options">' + opts + '</div>' +
        '<div class="exam-keys">键盘 1-4 或 A-D 作答 · ← → 切换题目 · F 标记本题</div>' +
        '<div class="exam-nav">' +
          '<div class="en-left"><button class="btn btn-paper btn-sm" data-act="exam-prev"' + (exam.idx === 0 ? ' disabled' : '') + '>' + icon('arrowLeft') + ' 上一题</button>' +
          '<button class="btn btn-paper btn-sm" data-act="exam-next"' + (exam.idx === total - 1 ? ' disabled' : '') + '>下一题 ' + icon('arrowRight') + '</button></div>' +
          '<div class="en-right"><button class="item-btn flag-btn ' + (flagged ? 'active' : '') + '" data-act="exam-flag">' + icon('flag') + ' ' + (flagged ? '取消标记' : '标记本题') + '</button></div>' +
        '</div>' +
      '</div></div>' +
      '<aside class="panel exam-side">' +
        '<h4>答题卡 <small>已答 ' + answeredCount + ' / ' + total + '</small></h4>' +
        '<div class="sheet-grid">' + sheet + '</div>' +
        '<div class="sheet-legend"><span><i class="g"></i>已答</span><span><i class="d"></i>标记</span><span><i></i>未答</span></div>' +
        '<div class="side-actions">' +
          '<button class="btn btn-primary" data-act="exam-submit">' + icon('check') + ' 交卷</button>' +
          '<button class="btn btn-ghost" data-act="leave-exam">' + icon('clock') + ' 暂离（自动保存）</button>' +
        '</div>' +
      '</aside>' +
    '</div>' +
  '</div>';
}

function examResultHTML() {
  const r = examResult || (save.exam && save.exam.lastResult) || null;
  if (!r) {
    return '<div class="panel empty-state"><div class="big">' + icon('target') + '</div><div>还没有考试结果。</div><div style="margin-top:14px"><button class="btn btn-primary" data-act="go" data-view="trials">' + icon('trials') + ' 去试炼场</button></div></div>';
  }
  const isMock = r.mode === 'mock';
  const isHistory = !!(examResult && save.exam && save.exam.lastResult && examResult !== save.exam.lastResult);
  const scope = isMock ? '分' : '题';
  const label = isMock ? '全真模考' : '随堂小测';
  const breakdown = (r.breakdown || []).map((b) => {
    const pct = b.total ? Math.round((b.right / b.total) * 100) : 0;
    return '<div class="eb-row"><span class="eb-name">' + esc(b.title) + '</span><span class="eb-bar"><i style="width:' + pct + '%"></i></span><span class="eb-val">' + b.right + '/' + b.total + '</span></div>';
  }).join('');
  const achRow = (r.ach && r.ach.length)
    ? '<div class="ach-unlock-row">' + r.ach.map((id) => { const a = ACH_BY_ID.get(id); return a ? '<span class="ach-unlock">' + icon('star') + ' ' + a.name + '</span>' : ''; }).join('') + '</div>'
    : '';
  const reviewItems = Array.isArray(r.review) ? r.review.map((it, i) => {
    const q = QUESTION_BY_ID.get(Number(it.id));
    if (!q) return null;
    const picked = it.picked == null ? -1 : Number(it.picked);
    return { q: q, picked: picked, no: i + 1, wrong: picked !== q.a };
  }).filter(Boolean) : [];
  const reviewList = reviewItems.filter((x) => x.wrong);
  const reviewHTML = reviewList.map((it) => {
    const q = it.q;
    const c = CH_BY_ID.get(q.c) || { n: 0, title: '高项' };
    const yours = it.picked >= 0 ? (LETTERS[it.picked] || '?') + '. ' + esc(q.o[it.picked] || '') : '未作答';
    return '<div class="er-item"><div class="er-head"><b>第 ' + it.no + ' 题</b><span class="tag">' + esc(chapterLabel(c)) + ' · ' + esc(c.title) + '</span>' + (it.picked < 0 ? '<span class="er-unanswered">未作答</span>' : '<span class="er-wrong">答错</span>') + '<button type="button" class="er-view" data-act="view-question" data-id="' + q.id + '">' + icon('eye') + ' 看题解</button></div>' +
      '<div class="er-q">' + esc(q.q) + '</div>' +
      '<div class="er-line er-bad">你的答案：' + yours + '</div>' +
      '<div class="er-line er-ok">正确答案：' + (LETTERS[q.a] || '?') + '. ' + esc(q.o[q.a] || '') + '</div>' +
      '<div class="er-ex">' + esc(q.e || '本题暂无解析。') + '</div></div>';
  }).join('');
  const allHTML = reviewItems.map((it) => {
    const q = it.q;
    const c = CH_BY_ID.get(q.c) || { n: 0, title: '高项' };
    const yours = it.picked >= 0 ? (LETTERS[it.picked] || '?') + '. ' + esc(q.o[it.picked] || '') : '未作答';
    return '<div class="eall-item"><div class="eall-head"><b>第 ' + it.no + ' 题</b><span class="tag">' + esc(chapterLabel(c)) + ' · ' + esc(c.title) + '</span>' + (it.wrong ? (it.picked < 0 ? '<span class="eall-wrong">未作答</span>' : '<span class="eall-wrong">答错</span>') : '<span class="eall-right">答对</span>') + '<button type="button" class="er-view" data-act="view-question" data-id="' + q.id + '">' + icon('eye') + ' 看题解</button></div>' +
      '<div class="eall-q">' + esc(q.q) + '</div>' +
      '<div class="eall-line ' + (it.wrong ? 'eall-bad' : 'eall-ok') + '">你的答案：' + yours + '</div>' +
      '<div class="eall-line eall-ok">正确答案：' + (LETTERS[q.a] || '?') + '. ' + esc(q.o[q.a] || '') + '</div>' +
      '<div class="eall-ex">' + esc(q.e || '本题暂无解析。') + '</div></div>';
  }).join('');
  const reviewBlock = Array.isArray(r.review)
    ? ((reviewList.length
      ? '<details class="wrong-mini exam-review"><summary>错题与未答回顾（' + reviewList.length + ' 题）· 点开逐题看解析</summary><div class="er-list">' + reviewHTML + '</div></details>'
      : '<div class="exam-review-empty">' + icon('check') + ' 全对，本次没有错题。</div>') +
      (allHTML ? '<details class="wrong-mini exam-all"><summary>全部题目解析（' + reviewItems.length + ' 题）· 含答对题目</summary><div class="eall-list">' + allHTML + '</div></details>' : ''))
    : '<div class="exam-legacy-note">' + icon('info') + ' 这条较早的考试记录只保存了成绩，没有逐题内容（v0.30 起每次考试都会保存，可回看逐题解析）。</div>';
  return '<div class="summary-wrap"><div class="summary-card paper">' +
    '<div class="result-seal ' + (r.pass ? 'win' : 'lose') + '">' + (r.pass ? '金榜' : '再战') + '</div>' +
    '<div class="summary-title">' + esc(r.title || label) + '</div>' +
    '<div class="summary-sub">' + label + ' · ' + fmtDate(r.t) + (r.usedMs != null ? ' · 用时 ' + fmtClock(r.usedMs) : '') + (isHistory ? ' · 历史记录回看' : '') + '</div>' +
    '<div class="exam-result-score"><div class="score-big">' + r.score + '<small> / ' + r.total + ' ' + scope + '</small></div>' +
      '<div class="exam-pass ' + (r.pass ? 'pass' : 'fail') + '">' + (r.pass ? '通过' : '未通过') + '</div></div>' +
    '<div class="summary-sub">' + (isMock ? '及格线 45 / 75 分' : '及格线 60%（12 / 20 题）') + '</div>' +
    '<div class="sum-grid">' +
      '<div class="sum-cell"><b>' + r.right + '</b><small>答对</small></div>' +
      '<div class="sum-cell"><b>' + r.wrong + '</b><small>答错</small></div>' +
      '<div class="sum-cell"><b>' + r.unanswered + '</b><small>未答</small></div>' +
      '<div class="sum-cell"><b>' + r.pct + '%</b><small>正确率</small></div>' +
    '</div>' +
    (r.unanswered ? '<div class="exam-unans-note">' + icon('info') + ' 未答的 ' + r.unanswered + ' 题已收入错题本，可点「重做错题」连未答一起练。</div>' : '') +
    '<div class="rewards-row"><span class="reward-chip">' + icon('bolt') + ' +' + (r.xpGain || 0) + ' 阅历</span><span class="reward-chip">' + icon('coin') + ' +' + (r.coinGain || 0) + ' 铜钱</span></div>' +
    achRow +
    '<div class="hr" style="margin:20px 0"></div>' +
    '<div style="text-align:left"><div style="font-family:var(--serif);font-size:19px;color:#2f2518;margin-bottom:8px">逐章得分</div><div class="exam-breakdown">' + (breakdown || '<div class="muted">暂无</div>') + '</div></div>' +
    reviewBlock +
    '<div class="summary-actions">' +
      (reviewList.length ? '<button class="btn btn-primary" data-act="exam-retry-wrong" title="重做本次答错与未答的 ' + reviewList.length + ' 题">' + icon('refresh') + ' 重做错题 ' + reviewList.length + ' 题</button>' : '') +
      '<button class="btn ' + (reviewList.length ? 'btn-paper' : 'btn-primary') + '" data-act="go" data-view="trials">' + icon('arrowLeft') + ' 返回试炼场</button>' +
      ((r.wrong || r.unanswered) ? '<button class="btn btn-paper" data-act="go" data-view="practice" data-tab="wrong">' + icon('book') + ' 去错题本（' + reviewList.length + '）</button>' : '') +
      '<button class="btn btn-paper" data-act="start-exam" data-mode="' + r.mode + '">' + icon('refresh') + ' 再考一次</button>' +
    '</div>' +
  '</div></div>';
}

/* ================= 书院 ================= */
function academyHTML() {
  const cards = Object.values(ITEMS).map((it) => {
    const owned = save.items[it.id] || 0;
    const poor = (save.coins || 0) < it.price;
    return '<div class="item-card">' +
      '<div class="ic-head"><span class="ic-icon">' + icon(it.icon) + '</span><span><b>' + it.name + '</b><div class="ic-owned">已拥有 ' + owned + '</div></span></div>' +
      '<p>' + it.desc + '</p>' +
      '<div class="ic-buy"><span class="ic-price">' + icon('coin') + ' ' + it.price + '</span>' +
      '<button class="btn btn-primary btn-sm" data-act="buy-item" data-item="' + it.id + '"' + (poor ? ' disabled' : '') + '>' + icon('bag') + ' 购买</button></div>' +
    '</div>';
  }).join('');
  return '<div class="section-head"><div><div class="section-title">书院</div><div class="section-sub">铜钱、道具与存档都在这里。当前铜钱 ' + (save.coins || 0) + '，答对和通关都会赚铜钱。</div></div></div>' +
    '<div class="shop-grid">' + cards + '</div>' +
    '<div class="section-head"><div><div class="section-title">设置</div><div class="section-sub">音效、动效、大字与本机存档管理</div></div></div>' +
    '<div class="settings-grid">' +
      '<div class="setting-row"><div class="sr-main"><b>音效</b><small>答对答错、升级与成就提示音（浏览器限制下首次点击后才会发声）</small></div><button class="switch ' + (save.settings.sound ? 'on' : '') + '" data-act="toggle-sound" aria-label="音效开关"></button></div>' +
      '<div class="setting-row"><div class="sr-main"><b>动效</b><small>灯笼、星点、彩带与答对动画</small></div><button class="switch ' + (save.settings.motion ? 'on' : '') + '" data-act="toggle-motion" aria-label="动效开关"></button></div>' +
      '<div class="setting-row"><div class="sr-main"><b>大字模式</b><small>把题面、选项、解析与知识卡正文放大，长时间读题更省眼</small></div><button class="switch ' + (save.settings.bigFont ? 'on' : '') + '" data-act="toggle-bigfont" aria-label="大字模式开关"></button></div>' +
      '<div class="setting-row"><div class="sr-main"><b>存档备份</b><small>导出 JSON 留个底，导入即可在另一台设备继续</small></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-ghost btn-sm" data-act="open-export">' + icon('download') + ' 导出</button><button class="btn btn-ghost btn-sm" data-act="open-import">' + icon('upload') + ' 导入</button></div></div>' +
      (typeof syncSettingsHTML === 'function' ? syncSettingsHTML() : '') +
      '<div class="setting-row"><div class="sr-main"><b>重置进度</b><small>清空全部等级、铜钱、错题本、收藏与记录，不可恢复</small></div><button class="btn btn-danger btn-sm" data-act="open-reset">' + icon('trash') + ' 重置</button></div>' +
    '</div>' +
    '<div class="panel credits" style="margin-top:16px">' +
      '<b>高项远征 · 信息系统项目管理师（第 4 版）</b><br/>' +
      '题库共 ' + BANK.meta.total + ' 题（可作答 ' + BANK.meta.playable + ' 题 + ' + BANK.meta.noteCount + ' 条专题提示），抓取自 <a href="' + esc(BANK.meta.source) + '" target="_blank" rel="noopener">' + esc(BANK.meta.source) + '</a>。' +
      '25 章可作答 + 超纲知识点；第 21 章在原题库中为计算专题提示。<br/>' +
      '本游戏是个人备考工具，题目与解析版权归原题库所有；所有进度只存在本机浏览器，清除浏览器数据会丢失进度，记得导出备份。<br/>' +
      '题库生成时间：' + esc(new Date(BANK.meta.generatedAt).toLocaleString('zh-CN')) + '。<br/>' +
      '规则：章节闯关 10 题 · 3 心，答完且心不为 0 即通关；首领战 10 题 · 3 心 · 首领 8 血，答对削 1 血，耗尽即胜利；全章刷题按顺序过完本章全部题目；连续答对同一题 2 次记为「掌握」。' +
    '</div>';
}

/* ================= 弹窗 ================= */
function dialogHTML(title, sub, body, buttons) {
  return '<div class="modal-backdrop"><div class="modal-card narrow" role="dialog" aria-modal="true">' +
    '<button class="modal-close" data-act="close-modal" aria-label="关闭">' + icon('close') + '</button>' +
    '<div class="modal-head"><div><h3>' + title + '</h3>' + (sub ? '<p>' + sub + '</p>' : '') + '</div></div>' +
    '<div class="modal-body">' + (body || '') + '<div class="modal-actions">' + buttons + '</div></div>' +
  '</div></div>';
}

function chapterModalHTML(c) {
  let body;
  if (c.note || c.count === 0) {
    body = '<div class="cm-quote">' + esc(c.note || '本章暂无题目。') + '</div>' +
      '<p class="cm-note">原题库中本章只有这一条计算专题提示，没有可作答的选择题。计算题建议配合《计算题专题精萃》练习；其他 25 章共 ' + BANK.meta.playable + ' 道可作答真题都可以在本游戏里练。</p>' +
      '<div class="cm-actions">' +
        '<button class="btn btn-primary span2" data-act="close-modal">' + icon('check') + ' 知道了，去刷别的章</button>' +
        '<button class="btn btn-paper" data-act="go" data-view="trials">' + icon('target') + ' 去全真模考</button>' +
        '<button class="btn btn-paper" data-act="close-modal">' + icon('arrowLeft') + ' 返回章节地图</button>' +
      '</div>';
  } else {
    const st = chapterStats(c.id);
    body = '<div class="cm-stats">' +
        '<div class="cm-stat"><b>' + st.answered + '</b><small>已答</small></div>' +
        '<div class="cm-stat"><b>' + st.mastered + '</b><small>掌握</small></div>' +
        '<div class="cm-stat"><b>' + st.pct + '%</b><small>掌握率</small></div>' +
        '<div class="cm-stat"><b>' + st.wrong + '</b><small>错题</small></div>' +
      '</div>' +
      '<div class="cm-progress"><i style="width:' + st.answeredPct + '%"></i></div>' +
      '<div class="cm-boss"><span class="cm-boss-icon">' + icon('skull') + '</span>' +
        '<div><b>' + esc(c.boss) + '</b><small>' + (st.bossDefeated ? '已被击败 · 可再次挑战' : '10 题 · 8 血 · 3 心 · 答对削 1 血') + '</small></div>' +
        '<span class="tag ' + (st.bossDefeated ? 'green' : 'red') + '">' + (st.bossDefeated ? '已斩' : '未斩') + '</span></div>' +
      '<div class="cm-actions">' +
        '<button class="btn btn-primary" data-act="start-chapter" data-id="' + c.id + '">' + icon('book') + ' 章节闯关 · 10 题</button>' +
        '<button class="btn btn-boss" data-act="start-boss" data-id="' + c.id + '">' + icon('skull') + ' 首领战 · ' + esc(c.boss) + '</button>' +
        '<button class="btn btn-paper" data-act="start-all" data-id="' + c.id + '">' + icon('layers') + ' 全章刷题 · ' + c.count + ' 题</button>' +
        '<button class="btn btn-paper" data-act="start-chapter-wrong" data-id="' + c.id + '"' + (st.wrong ? '' : ' disabled') + '>' + icon('refresh') + ' 错题重练' + (st.wrong ? ' · ' + st.wrong + ' 题' : '（无）') + '</button>' +
      '</div>' +
      '<p class="cm-note">闯关与首领战：答错失 1 心（护心镜可自动抵挡一次，还魂丹可在心归零时复活 1 心）；答完 10 题还剩心即通关。首领战答对 1 题削 1 血，耗尽 8 血获胜。全章刷题按随机顺序过完本章所有题目，即时看解析。错题重练从本章错题中随机抽最多 20 题。</p>';
  }
  return '<div class="modal-backdrop"><div class="modal-card" role="dialog" aria-modal="true" aria-label="' + esc(c.full || c.title) + '" style="--accent:' + c.color + '">' +
    '<button class="modal-close" data-act="close-modal" aria-label="关闭">' + icon('close') + '</button>' +
    '<div class="modal-banner"><span class="mb-glyph">' + esc(c.glyph) + '</span><div><div class="mb-eyebrow">' + (c.full || (chapterLabel(c) + ' ' + c.title)) + ' · ' + (c.count || 0) + ' 题</div><h3>' + esc(c.title) + '</h3>' +
      '<div class="mb-sub">' + (c.note || c.count === 0 ? '计算专题提示' : ('镇守首领：' + c.boss)) + '</div></div></div>' +
    '<div class="modal-body">' + body + '</div>' +
  '</div></div>';
}

function questionModalHTML(id) {
  const q = QUESTION_BY_ID.get(id) || NOTE_BY_ID.get(id);
  if (!q) return '';
  const c = CH_BY_ID.get(q.c) || { full: '题目', glyph: '?', color: '#b48a45', title: '题目', n: 0 };
  const isNote = !QUESTION_BY_ID.has(q.id);
  let body;
  if (isNote) {
    body = '<div class="cm-quote">' + esc(q.q) + '</div><p class="cm-note">原题库中本章只有这一条计算专题提示，没有可作答的选择题。</p>' +
      '<div class="modal-actions"><button class="btn btn-paper" data-act="close-modal">知道了</button></div>';
  } else {
    const p = save.progress[q.id] || { r: 0, w: 0, streak: 0 };
    const fav = !!save.fav[q.id];
    const kSec = c.n ? knowFirstSectionId(c.n) : null;
    const opts = q.o.map((t, i) => '<div class="option modal-option ' + (i === q.a ? 'correct' : '') + '" style="cursor:default"><span class="letter">' + (LETTERS[i] || (i + 1)) + '</span><span class="opt-text">' + esc(t) + '</span>' + (i === q.a ? '<span class="opt-mark">' + icon('check') + ' 正确答案</span>' : '') + '</div>').join('');
    body = '<div class="qtext">' + esc(q.q) + '</div>' +
      '<div class="options">' + opts + '</div>' +
      coachExplainHTML(q, null) +
      '<div style="color:#7d6d52;margin-top:12px;display:flex;gap:10px;flex-wrap:wrap;font-size:12px"><span>答对 ' + p.r + ' 次</span><span>答错 ' + p.w + ' 次</span><span>连对 ' + p.streak + '</span>' + ((p.streak || 0) >= 2 ? '<span class="tag green">已掌握</span>' : '') + '</div>' +
      '<div class="modal-actions">' +
        '<button class="btn btn-primary" data-act="redo-from-modal" data-id="' + q.id + '">' + icon('refresh') + ' 重做本题</button>' +
        (kSec ? '<button class="btn btn-paper" data-act="modal-know" data-id="' + kSec + '">' + icon('book') + ' 看本章考点</button>' : '') +
        '<button class="btn btn-paper" data-act="toggle-fav" data-id="' + q.id + '">' + icon('star') + ' ' + (fav ? '取消收藏' : '收藏本题') + '</button>' +
        '<button class="btn btn-paper" data-act="close-modal">关闭</button>' +
      '</div>';
  }
  return '<div class="modal-backdrop"><div class="modal-card" role="dialog" aria-modal="true" aria-label="题解" style="--accent:' + (c.color || '#b48a45') + '">' +
    '<button class="modal-close" data-act="close-modal" aria-label="关闭">' + icon('close') + '</button>' +
    '<div class="modal-banner"><span class="mb-glyph">' + esc(c.glyph || '题') + '</span><div><div class="mb-eyebrow">' + esc(c.full || '题目') + '</div><h3>' + (isNote ? '计算专题提示' : '题目解析') + '</h3><div class="mb-sub">题号 ' + q.id + ' · ' + (isNote ? '专题' : '单选') + '</div></div></div>' +
    '<div class="modal-body">' + body + '</div>' +
  '</div></div>';
}

function modalHTML() {
  if (!ui.modal) return '';
  const m = ui.modal;
  if (m.type === 'chapter') {
    const c = CH_BY_ID.get(m.id);
    return c ? chapterModalHTML(c) : '';
  }
  if (m.type === 'question') return questionModalHTML(m.id);
  if (m.type === 'gsearch') return gsearchHTML();
  if (m.type === 'itto-assoc') return ittoAssocHTML(m);
  if (m.type === 'coach-queue') return coachQueueHTML();
  if (m.type === 'confirm-leave') {
    return dialogHTML('离开这次练习？', '离开后当前这场练习的进度不会保留；已作答的题目仍会计入进度和错题本。', '',
      '<button class="btn btn-paper" data-act="close-modal">继续练习</button><button class="btn btn-danger" data-act="confirm-leave">离开</button>');
  }
  if (m.type === 'confirm-exam') {
    const label = m.mode === 'quick' ? '随堂小测' : '全真模考';
    return dialogHTML('重新开始' + label + '？', '已有一场未交卷的考试，重新开始将放弃当前这场考试的作答。', '',
      '<button class="btn btn-paper" data-act="close-modal">继续当前考试</button><button class="btn btn-danger" data-act="confirm-start-exam" data-mode="' + m.mode + '">放弃并重新开始</button>');
  }
  if (m.type === 'confirm-submit') {
    const ans = exam ? Object.keys(exam.answers || {}).length : 0;
    const total = exam ? exam.qs.length : 0;
    const marked = exam ? Object.keys(exam.flagged || {}).length : 0;
    const un = total - ans;
    const unNums = exam ? exam.qs.map((q, i) => exam.answers[q.id] == null ? i + 1 : 0).filter(Boolean) : [];
    const mkNums = exam ? exam.qs.map((q, i) => exam.flagged[q.id] ? i + 1 : 0).filter(Boolean) : [];
    const fmtNums = (arr) => arr.length > 12 ? arr.slice(0, 12).join('、') + '… 共 ' + arr.length + ' 题' : arr.join('、');
    const numsLine = (unNums.length ? '未答题号：' + fmtNums(unNums) + '。' : '') + (mkNums.length ? '标记题号：' + fmtNums(mkNums) + '。' : '');
    return dialogHTML('确认交卷？', '已答 ' + ans + ' 题，未答 ' + un + ' 题' + (marked ? '，标记 ' + marked + ' 题' : '') + '。' + numsLine + (un ? '交卷后未答的 ' + un + ' 题会自动收入错题本，答案不能修改。' : '交卷后不能修改答案。'), '',
      '<button class="btn btn-paper" data-act="close-modal">继续答题</button><button class="btn btn-primary" data-act="confirm-submit">' + icon('check') + ' 确认交卷</button>');
  }
  if (m.type === 'confirm-quiz-discard') {
    return dialogHTML('放弃上次的练习？', '这场练习的作答进度会被丢弃；已经答过的题仍计入已答、错题本和收藏。', '',
      '<button class="btn btn-paper" data-act="close-modal">保留练习</button><button class="btn btn-danger" data-act="do-discard-quiz">放弃练习</button>');
  }
  if (m.type === 'confirm-discard-exam') {
    return dialogHTML('放弃这场考试？', '本场考试不会记入成绩，作答内容将被丢弃。', '',
      '<button class="btn btn-paper" data-act="close-modal">保留考试</button><button class="btn btn-danger" data-act="do-discard-exam">放弃考试</button>');
  }
  if (m.type === 'confirm-reset') {
    return dialogHTML('清空全部进度？', '等级、铜钱、错题本、收藏、成就、考试记录都会清空，无法恢复。建议先在书院导出存档。', '',
      '<button class="btn btn-paper" data-act="close-modal">取消</button><button class="btn btn-danger" data-act="do-reset">确认清空</button>');
  }
  if (m.type === 'sync-conflict') {
    const c = (typeof syncPendingConflict !== 'undefined' && syncPendingConflict) || {};
    return dialogHTML('云端有更新的存档',
      '云端版本 ' + (c.rev || '?') + '，更新于 ' + syncFmtTime(c.updatedAt) + '，来自「' + esc(c.device || '另一台设备') + '」。本机也有未同步的改动，选一份保留，另一份会被覆盖（服务器留有历史版本）。', '',
      '<button class="btn btn-primary" data-act="sync-conflict-cloud">' + icon('download') + ' 用云端覆盖本机</button>' +
      '<button class="btn btn-danger" data-act="sync-conflict-local">' + icon('upload') + ' 用本机覆盖云端</button>' +
      '<button class="btn btn-paper" data-act="close-modal">取消</button>');
  }
  if (m.type === 'sync-download') {
    const d = (typeof syncPendingDownload !== 'undefined' && syncPendingDownload) || {};
    return dialogHTML('从云端下载存档？',
      '云端版本 ' + (d.rev || '?') + '，更新于 ' + syncFmtTime(d.updatedAt) + '，来自「' + esc(d.device || '另一台设备') + '」。下载会覆盖本机当前进度（本机续学位置保留）。', '',
      '<button class="btn btn-primary" data-act="sync-download-confirm">' + icon('download') + ' 确认下载并覆盖</button>' +
      '<button class="btn btn-paper" data-act="close-modal">取消</button>');
  }
  if (m.type === 'export') {
    const txt = JSON.stringify(save, null, 1);
    return '<div class="modal-backdrop"><div class="modal-card wide" role="dialog" aria-modal="true">' +
      '<button class="modal-close" data-act="close-modal" aria-label="关闭">' + icon('close') + '</button>' +
      '<div class="modal-head"><div><h3>导出存档</h3><p>复制下面的整段 JSON 保存好；换设备时在「导入」里粘贴即可恢复全部进度、错题本、收藏与考试记录。</p></div></div>' +
      '<div class="modal-body"><textarea class="modal-input" id="export-text" rows="10" readonly>' + esc(txt) + '</textarea>' +
      '<div class="modal-actions"><button class="btn btn-primary" data-act="copy-export">' + icon('copy') + ' 复制存档</button><button class="btn btn-paper" data-act="close-modal">关闭</button></div></div>' +
    '</div></div>';
  }
  if (m.type === 'import') {
    return '<div class="modal-backdrop"><div class="modal-card wide" role="dialog" aria-modal="true">' +
      '<button class="modal-close" data-act="close-modal" aria-label="关闭">' + icon('close') + '</button>' +
      '<div class="modal-head"><div><h3>导入存档</h3><p>粘贴之前导出的存档 JSON。导入会覆盖当前进度；不合法或不是本游戏的存档会被拒绝。</p></div></div>' +
      '<div class="modal-body"><textarea class="modal-input" id="import-text" rows="10" placeholder="{ &quot;v&quot;: 2, ... }"></textarea>' +
      '<div class="modal-actions"><button class="btn btn-primary" data-act="do-import">' + icon('upload') + ' 导入并覆盖</button><button class="btn btn-paper" data-act="close-modal">取消</button></div></div>' +
    '</div></div>';
  }
  return '';
}

function renderModal() {
  const root = document.getElementById('modal-root');
  if (!root) return;
  if (!ui.modal) {
    root.innerHTML = '';
    document.documentElement.classList.remove('modal-open');
    return;
  }
  root.innerHTML = modalHTML();
  document.documentElement.classList.add('modal-open');
}

function openModal(type, data) {
  ui.modal = Object.assign({ type: type }, data || {});
  sfx('click');
  renderModal();
}

function closeModal() {
  if (!ui.modal) return;
  ui.modal = null;
  renderModal();
}

/* v0.24 未完成练习的续做横幅：刷新/关闭后在任意非答题页可见 */
function resumeBannerHTML() {
  const a = save && save.quizActive;
  if (!a || !Array.isArray(a.qids) || !a.qids.length) return '';
  const total = a.qids.length;
  const at = Math.min(total, Math.max(1, (Number(a.idx) || 0) + 1));
  const names = { chapter: '章节闯关', boss: '首领战', all: '全章刷题', chapterWrong: '错题重练', wrong: '错题本重练', fav: '收藏夹重练', retryone: '单题重做', dailytrial: '每日一练', quicktrial: '限时刷题', knowpractice: '随堂练习', examretry: '小测错题重练' };
  const label = names[a.mode] || (typeof MODE_LABEL !== 'undefined' && MODE_LABEL[a.mode]) || '练习';
  return '<div class="panel resume-quiz-banner"><span class="rqb-ic">' + icon('clock') + '</span>' +
    '<div class="rqb-text"><b>上次的练习还没做完</b><small>' + esc(a.title || label) + ' · 进行到第 ' + at + ' / ' + total + ' 题</small></div>' +
    '<div class="rqb-actions"><button class="btn btn-primary btn-sm" data-act="resume-quiz">' + icon('arrowRight') + ' 继续练习</button>' +
    '<button class="btn btn-paper btn-sm" data-act="discard-quiz">' + icon('x') + ' 放弃</button></div></div>';
}

/* ================= 渲染入口 ================= */
function render() {
  const tb = document.getElementById('topbar');
  if (tb) tb.innerHTML = topbarHTML();
  const sc = document.getElementById('screen');
  if (sc) {
    let html;
    if (view === 'practice') html = practiceHTML();
    else if (view === 'dojo') html = dojoHTML();
    else if (view === 'trials') html = trialsHTML();
    else if (view === 'academy') html = academyHTML();
    else if (view === 'quiz') html = quizHTML();
    else if (view === 'exam') html = examHTML();
    else if (view === 'examResult') html = examResultHTML();
    else if (view === 'guide') html = guideHTML();
    else if (view === 'coach') html = coachHTML();
    else html = homeHTML();
    if (view !== 'quiz' && view !== 'exam' && view !== 'examResult') html = resumeBannerHTML() + html;
    sc.innerHTML = html;
  }
  const bn = document.getElementById('bottom-nav');
  if (bn) bn.innerHTML = bottomNavHTML();
  renderModal();
  if (view === 'dojo' && typeof dojoAfterRender === 'function') dojoAfterRender();
  if (view === 'quiz' && session && session.deadline) {
    try { tick(); } catch (e) { /* noop */ }
  }
}

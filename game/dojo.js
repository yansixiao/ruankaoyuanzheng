/* 高项远征 · 演武堂：考程 / 计算演武场 / 案例擂台 / 论文工坊 */
'use strict';

const DOJO_TABS = [
  { id: 'journey', label: '考程', icon: 'calendar' },
  { id: 'calc', label: '计算演武', icon: 'layers' },
  { id: 'case', label: '案例擂台', icon: 'flag' },
  { id: 'thesis', label: '论文工坊', icon: 'edit' },
  { id: 'know', label: '知识锦囊', icon: 'book' },
  { id: 'itto', label: '十大管理图谱', icon: 'target' }
];
let dojoTab = 'journey';
let calcUI = { topicId: null, idx: 0, revealed: false, result: '', input: '' };
let caseUI = { chapterId: null, idx: 0, revealed: false, draft: '' };
let thesisDraft = null;
let thesisTopicId = 'integration';
let knowUI = { sectionId: null, query: '', filter: 'all', quiz: null, resumed: false };
let _dojoPendingScroll = null; // {y, anchor} 渲染后恢复滚动并高亮
let _dojoScrollTimer = null;
let ittoUI = { areaId: 'integration', pid: 'integration-charter', query: '' };
let _ittoIdx = null;

const THESIS_TOPICS = [
  { id: 'integration', group: '知识域', name: '项目整合管理', angle: '变更控制 / 项目收尾 / 知识管理',
    processes: ['制定项目章程：授权、干系人、章程内容', '制定项目管理计划：三大基准、专家判断、开工大会', '指导与管理项目工作：执行、审批、变更请求', '管理项目知识：显性/隐性知识、知识库、复盘', '监控项目工作：工作绩效报告、偏差、纠正措施', '实施整体变更控制：变更管理委员会、影响分析、CCB 审批', '结束项目或阶段：验收、移交、经验教训、资源释放'] },
  { id: 'scope', group: '知识域', name: '项目范围管理', angle: '需求管理 / WBS / 范围蔓延',
    processes: ['规划范围管理：范围管理计划、需求管理计划', '收集需求：访谈、焦点小组、问卷、原型、需求跟踪矩阵', '定义范围：项目范围说明书、可交付成果、验收标准、除外责任', '创建 WBS：分解原则、工作包、WBS 词典、范围基准', '确认范围：可交付成果验收、正式签字、与质量控制区分', '控制范围：防蔓延、变更控制、偏差分析'] },
  { id: 'schedule', group: '知识域', name: '项目进度管理', angle: '关键路径 / 进度压缩 / 进度纠偏',
    processes: ['规划进度管理：进度管理计划、计量单位、控制临界值', '定义活动：活动清单、活动属性、里程碑清单', '排列活动顺序：PDM、依赖关系、提前量与滞后量', '估算活动持续时间：类比、参数、三点估算、自下而上', '制定进度计划：关键路径法、资源优化、进度压缩、进度基准', '控制进度：挣值进度偏差、横道图、资源平衡与赶工'] },
  { id: 'cost', group: '知识域', name: '项目成本管理', angle: '挣值分析 / 成本超支 / 预算制定',
    processes: ['规划成本管理：成本管理计划、精确度、控制临界值', '估算成本：类比、参数、自下而上、三点估算、准备金', '制定预算：成本汇总、储备分析（应急储备与管理储备）、成本基准', '控制成本：挣值分析 CV/SV/CPI/SPI/ETC/EAC、预测、纠正措施'] },
  { id: 'quality', group: '知识域', name: '项目质量管理', angle: '质量保证 / 质量控制 / 质量标准落地',
    processes: ['规划质量管理：质量测量指标、质量管理计划、质量成本', '管理质量：质量审计、过程分析、质量报告、面向 X 的设计', '控制质量：核对单、测试、因果图、控制图、帕累托图、检查、缺陷修复'] },
  { id: 'resource', group: '知识域', name: '项目资源管理', angle: '团队建设 / 冲突管理 / 资源平衡',
    processes: ['规划资源管理：资源管理计划、资源分解结构、团队章程', '估算活动资源：自下而上、参数估算、资源日历', '获取资源：谈判、预分派、虚拟团队', '建设团队：培训、团队建设活动、集中办公、认可与奖励、塔克曼阶梯', '管理团队：冲突管理、绩效评估、人际关系技能', '控制资源：资源使用监控、资源平衡、设备/材料控制'] },
  { id: 'communication', group: '知识域', name: '项目沟通管理', angle: '沟通模型 / 干系人沟通 / 沟通失效',
    processes: ['规划沟通管理：沟通需求分析、沟通渠道数 n(n-1)/2、沟通管理计划', '管理沟通：信息发送、反馈、沟通技术、沟通方法', '监督沟通：沟通有效性、干系人反馈、调整沟通策略'] },
  { id: 'risk', group: '知识域', name: '项目风险管理', angle: '风险识别 / 定性定量分析 / 应急储备',
    processes: ['规划风险管理：风险管理计划、风险概率与影响矩阵', '识别风险：头脑风暴、德尔菲、访谈、风险登记册', '实施定性风险分析：概率影响评估、风险分类、风险优先级', '实施定量风险分析：敏感性分析、决策树、蒙特卡洛模拟、期望货币价值', '规划风险应对：规避、转移、减轻、接受（消极）；开拓、分享、提高、接受（积极）', '实施风险应对：风险责任人、权变措施', '监督风险：风险审计、储备分析、次生风险'] },
  { id: 'procurement', group: '知识域', name: '项目采购管理', angle: '合同选择 / 采购流程 / 供应商纠纷',
    processes: ['规划采购管理：自制或外购分析、采购策略、工作说明书 SOW、合同类型', '实施采购：招标、投标人会议、建议书评估、合同谈判、协议', '控制采购：合同变更、绩效审查、采购审计、索赔管理、记录管理系统'] },
  { id: 'stakeholder', group: '知识域', name: '项目干系人管理', angle: '权力利益方格 / 干系人参与 / 期望管理',
    processes: ['识别干系人：权力利益方格、干系人登记册、权力影响方格', '规划干系人参与：参与度评估矩阵、干系人参与计划', '管理干系人参与：沟通、谈判、冲突管理、提升支持度', '监督干系人参与：参与度评估、反馈、调整策略'] },
  { id: 'pd-stakeholder', group: '绩效域', name: '干系人绩效域', angle: '干系人满意度 / 参与度 / 期望管理',
    processes: ['识别干系人并建立协作关系', '定期了解干系人需求与期望变化', '让干系人参与项目决策与交付', '衡量干系人满意度并持续改进'] },
  { id: 'pd-team', group: '绩效域', name: '团队绩效域', angle: '团队文化 / 领导力 / 高绩效团队',
    processes: ['建立共同目标与清晰角色', '营造信任、协作、心理安全的团队文化', '提升团队能力与授权', '关注团队绩效与个人成长'] },
  { id: 'pd-lifecycle', group: '绩效域', name: '开发方法和生命周期绩效域', angle: '交付节奏 / 开发生命周期 / 项目阶段',
    processes: ['选择匹配项目的开发方法（预测/迭代/增量/混合）', '定义项目阶段与交付节奏', '合理设置关卡与验收节点', '平衡速度、成本、质量与风险'] },
  { id: 'pd-planning', group: '绩效域', name: '规划绩效域', angle: '规划充分性 / 估算 / 计划调整',
    processes: ['以整体视角制定项目计划', '持续滚动规划并响应变化', '各基准相互协调（范围/进度/成本）', '平衡规划投入与不确定性'] },
  { id: 'pd-work', group: '绩效域', name: '项目工作绩效域', angle: '执行效率 / 采购 / 变更 / 持续改进',
    processes: ['管理项目工作与交付节奏', '管理实物资源与采购', '管理变更与依赖关系', '持续测量与改进工作过程'] },
  { id: 'pd-delivery', group: '绩效域', name: '交付绩效域', angle: '需求实现 / 交付验收 / 业务价值',
    processes: ['明确并跟踪需求实现', '按验收标准交付可交付成果', '关注项目交付对业务成果的贡献', '平衡范围、进度、成本与质量'] },
  { id: 'pd-measurement', group: '绩效域', name: '测量绩效域', angle: '度量指标 / 绩效报告 / 数据驱动决策',
    processes: ['建立有效的度量指标与仪表板', '收集并分析绩效数据', '基于数据驱动决策与纠偏', '关注度量本身的有效性与成本'] },
  { id: 'pd-uncertainty', group: '绩效域', name: '不确定性绩效域', angle: '风险 / 复杂性 / 模糊性 / 易变性',
    processes: ['识别并应对风险与机会', '管理项目复杂性与相互依赖', '在模糊与快速变化中保持适应', '预留储备并制定权变方案'] }
];

const THESIS_CHECKS = [
  { id: 'bg', label: '开头写了项目背景：规模、周期、预算、组织结构与我的职责' },
  { id: 'proc', label: '围绕题目知识域，挑 3–4 个关键过程深写做法与工具' },
  { id: 'case', label: '正文有 1–2 个真实的问题/冲突，以及解决过程和结果' },
  { id: 'data', label: '至少给出了 2 个可验证的量化指标（进度、成本、缺陷率等）' },
  { id: 'summary', label: '摘要是「背景 + 方法 + 成效」，与正文一致' },
  { id: 'words', label: '篇幅达到自己的训练目标（官方未统一规定字数，常建议 2000 字以上），结构完整、有结尾' },
  { id: 'terms', label: '使用了第 4 版术语（绩效域、裁剪、价值交付等）' },
  { id: 'reflect', label: '写了不足与反思（如期望管理、需求变更控制待改进）' }
];

const THESIS_STRUCTURE = [
  { name: '摘要', meta: '建议约 300 字（非官方）', points: ['一句话项目背景与本人角色', '题目知识域的核心做法', '项目结果与量化成效', '不必写成正文压缩版，忌空话套话'] },
  { name: '正文', meta: '建议约 1700–2100 字（非官方）', points: ['开篇：项目基本情况与个人职责（不必大段照抄背景）', '主体：选 3–4 个过程/绩效要点详写「怎么做 + 用了什么工具 + 遇到什么 + 如何解决」', '转折：至少一个真实冲突/风险及处理', '收尾：成效数据与经验教训'] },
  { name: '结尾', meta: '建议约 150–200 字（非官方）', points: ['总结项目成果与价值', '坦诚不足与后续改进方向', '不要写口号，不要引入新论据'] }
];

function dojoEnsureSave() {
  if (!save.dojo || typeof save.dojo !== 'object') save.dojo = { calc: {}, cases: {}, thesis: {} };
  if (!save.dojo.calc || typeof save.dojo.calc !== 'object') save.dojo.calc = {};
  if (!save.dojo.cases || typeof save.dojo.cases !== 'object') save.dojo.cases = {};
  if (!save.dojo.thesis || typeof save.dojo.thesis !== 'object') save.dojo.thesis = {};
  if (!save.dojo.itto || typeof save.dojo.itto !== 'object') save.dojo.itto = { seen: {} };
  if (!save.dojo.itto.seen || typeof save.dojo.itto.seen !== 'object') save.dojo.itto.seen = {};
  if (!save.dojo.knowCoach || typeof save.dojo.knowCoach !== 'object') save.dojo.knowCoach = {};
  return save.dojo;
}
function calcData() {
  const base = (window.GA_CALC && Array.isArray(window.GA_CALC.topics)) ? window.GA_CALC : { intro: [], topics: [] };
  const extra = (window.GA_CALC_EXTRA && Array.isArray(window.GA_CALC_EXTRA.topics)) ? window.GA_CALC_EXTRA.topics : [];
  return { intro: base.intro || [], topics: base.topics.concat(extra) };
}
function caseData() { return (window.GA_CASE && Array.isArray(window.GA_CASE.chapters)) ? window.GA_CASE : { methods: [], chapters: [] }; }
function examData() { return window.GA_EXAM || null; }
function knowData() {
  const out = { sections: [], intro: '', sources: [] };
  [window.GA_KNOW_A, window.GA_KNOW_B, window.GA_KNOW_C, window.GA_KNOW_D, window.GA_KNOW_E, window.GA_KNOW].forEach((d) => {
    if (d && Array.isArray(d.sections)) {
      out.sections = out.sections.concat(d.sections);
      if (!out.intro && d.intro) out.intro = d.intro;
      if (d.source) out.sources.push(d.source);
    }
  });
  if (window.GA_KNOW_A && window.GA_KNOW_B) {
    const chs = [];
    out.sections.forEach((sec) => { if (sec.group && chs.indexOf(sec.group) < 0) chs.push(sec.group); });
    const nums = chs.map((g) => { const m = /第\s*(\d+)\s*章/.exec(g); return m ? Number(m[1]) : 99; }).filter((n) => n !== 99).sort((a, b) => a - b);
    const hasC = !!(window.GA_KNOW_C && window.GA_KNOW_C.sections && window.GA_KNOW_C.sections.length);
    const hasD = !!(window.GA_KNOW_D && window.GA_KNOW_D.sections && window.GA_KNOW_D.sections.length);
    const hasE = !!(window.GA_KNOW_E && window.GA_KNOW_E.sections && window.GA_KNOW_E.sections.length);
    const complete = hasC && hasD && hasE;
    out.intro = '覆盖《综合知识》一本通（2027年·野人软考）' + (nums.length ? '第 ' + nums[0] + (nums[nums.length - 1] !== nums[0] ? '—' + nums[nums.length - 1] : '') + ' 章' : '') + '（' + chs.length + ' 章）：' + chs.join('、') + '。按原书“掌握/熟悉/了解”标注、口诀与考情优先级整理；要点为原创重述，保留关键术语、数字与分类，口诀按 OCR 修正后保留。' + (complete ? '当前已收入全书两册（P1—443）的考点卡片。' : '注：综合知识一本通第 2 部分（P223—443）的锦囊仍在整理，第 14 章及之后的卡片稍后补充。');
  }
  return out;
}

/* ================= 续学定位：进出不丢位置，不用翻页找 =================
 * 位置存 save.uiPos.dojo（util.normalizeUiPos 清洗，老存档自动补默认）。
 * 切页签不再清掉各模块状态；离开/滚动/输入时落盘；回来直达并高亮。 */
function dojoPos() {
  if (!save.uiPos || typeof save.uiPos !== 'object') save.uiPos = defaultSave().uiPos;
  if (!save.uiPos.dojo || typeof save.uiPos.dojo !== 'object') save.uiPos.dojo = defaultSave().uiPos.dojo;
  return save.uiPos.dojo;
}
function dojoTabLabel(tab) {
  const t = DOJO_TABS.filter((x) => x.id === tab)[0];
  return t ? t.label : '考程';
}
/* 当前停留的一行人话标签，如「知识锦囊 · 第9章 项目范围管理 · 确认范围与控制范围」 */
function dojoResumeLabel() {
  const pos = dojoPos();
  if (pos.label) return pos.label;
  return dojoComputeLabel(pos.tab);
}
function dojoComputeLabel(tab) {
  tab = tab || dojoTab;
  const pos = dojoPos();
  try {
    if (tab === 'know') {
      const sec = knowSectionById(knowUI.sectionId || pos.know.sectionId);
      if (sec) return '知识锦囊 · ' + (sec.group || '') + ' · ' + sec.title;
      return '知识锦囊 · 考点目录' + (knowUI.query ? '（搜「' + knowUI.query + '」）' : '');
    }
    if (tab === 'calc') {
      const t = calcTopicById(calcUI.topicId || pos.calc.topicId);
      if (t) return '计算演武 · ' + t.title + ' · 第 ' + ((calcUI.topicId ? calcUI.idx : pos.calc.idx) + 1) + ' 题';
      return '计算演武 · 专题列表';
    }
    if (tab === 'case') {
      const ch = caseChapterById(caseUI.chapterId || pos.case.chapterId);
      if (ch) return '案例擂台 · ' + ch.title + ' · 第 ' + ((caseUI.chapterId ? caseUI.idx : pos.case.idx) + 1) + ' 题';
      return '案例擂台 · 章节列表';
    }
    if (tab === 'thesis') {
      const t = THESIS_TOPICS.filter((x) => x.id === thesisTopicId)[0];
      return '论文工坊' + (t ? ' · ' + t.name : '');
    }
    if (tab === 'itto') {
      const idx = ittoIndex();
      const proc = idx.procById[ittoUI.pid || pos.itto.pid];
      const area = idx.areaById[ittoUI.areaId || pos.itto.areaId];
      return '十大管理图谱' + (area ? ' · ' + area.name : '') + (proc ? ' · ' + proc.name : '');
    }
  } catch (e) { /* 数据未就绪时退回页签名 */ }
  return dojoTabLabel(tab);
}
function dojoHasResume() {
  const pos = dojoPos();
  return !!(pos.updatedAt || pos.label || pos.know.sectionId || pos.calc.topicId || pos.case.chapterId || pos.tab !== 'journey');
}
/* 把当前内存状态写进存档位置（滚动单独节流写） */
function dojoSavePos() {
  try {
    const pos = dojoPos();
    pos.tab = dojoTab;
    pos.calc = { topicId: calcUI.topicId || null, idx: calcUI.idx || 0, input: calcUI.input || '', revealed: !!calcUI.revealed, scrollY: pos.calc.scrollY || 0 };
    pos.case = { chapterId: caseUI.chapterId || null, idx: caseUI.idx || 0, draft: caseUI.draft || '', revealed: !!caseUI.revealed, scrollY: pos.case.scrollY || 0 };
    pos.thesis = { topicId: thesisTopicId || 'integration', draft: thesisDraft, scrollY: pos.thesis.scrollY || 0 };
    pos.know = {
      sectionId: knowUI.sectionId || null, query: knowUI.query || '', filter: knowUI.filter || 'all',
      scrollY: pos.know.scrollY || 0,
      quiz: knowUI.quiz ? {
        source: knowUI.quiz.source, pairId: knowUI.quiz.pairId || null, conceptId: knowUI.quiz.conceptId || null,
        qid: (typeof knowUI.quiz.qid === 'number' ? knowUI.quiz.qid : null),
        qIndex: knowUI.quiz.qIndex || 0, picked: knowUI.quiz.picked
      } : null
    };
    pos.itto = { areaId: ittoUI.areaId, pid: ittoUI.pid, query: ittoUI.query || '', scrollY: pos.itto.scrollY || 0 };
    pos.label = dojoComputeLabel(dojoTab);
    save.uiPos.updatedAt = Date.now();
    if (typeof persist === 'function') persist();
  } catch (e) { /* 位置保存失败不影响学习 */ }
}
function dojoCaptureScroll() {
  try {
    if (typeof view !== 'undefined' && view !== 'dojo') return;
    const pos = dojoPos();
    const y = Math.max(0, Math.floor((typeof window !== 'undefined' && window.scrollY) || 0));
    pos.scrollY = y;
    if (pos[dojoTab] && typeof pos[dojoTab] === 'object') pos[dojoTab].scrollY = y;
    if (typeof persist === 'function') persist();
  } catch (e) { /* noop */ }
}
/* 从存档恢复各模块 UI 状态（不渲染）。tab 可指定只恢复到某页签。 */
function dojoRestoreUI(tab) {
  const pos = dojoPos();
  dojoTab = DOJO_TABS.some((t) => t.id === (tab || pos.tab)) ? (tab || pos.tab) : 'journey';
  calcUI = { topicId: pos.calc.topicId || null, idx: pos.calc.idx || 0, revealed: !!pos.calc.revealed, result: pos.calc.revealed ? 'seen' : '', input: pos.calc.input || '' };
  if (calcUI.topicId && !calcTopicById(calcUI.topicId)) { calcUI.topicId = null; calcUI.idx = 0; }
  caseUI = { chapterId: pos.case.chapterId || null, idx: pos.case.idx || 0, revealed: !!pos.case.revealed, draft: pos.case.draft || '' };
  if (caseUI.chapterId && !caseChapterById(caseUI.chapterId)) { caseUI.chapterId = null; caseUI.idx = 0; }
  knowUI = {
    sectionId: pos.know.sectionId || null, query: pos.know.query || '',
    filter: pos.know.filter || 'all', quiz: pos.know.quiz || null, resumed: false
  };
  if (knowUI.sectionId && !knowSectionById(knowUI.sectionId)) { knowUI.sectionId = null; knowUI.quiz = null; }
  ittoUI = { areaId: pos.itto.areaId || 'integration', pid: pos.itto.pid || 'integration-charter', query: pos.itto.query || '' };
  thesisTopicId = THESIS_TOPICS.some((t) => t.id === pos.thesis.topicId) ? pos.thesis.topicId : 'integration';
  thesisDraft = (typeof pos.thesis.draft === 'string') ? pos.thesis.draft : null;
  return dojoTab;
}
function dojoQueueScroll(y, anchor) {
  _dojoPendingScroll = { y: Math.max(0, Number(y) || 0), anchor: anchor || null };
}
/* render() 后调用：恢复滚动 + 高亮“上次学到这里”锚点 */
function dojoAfterRender() {
  if (!_dojoPendingScroll) return;
  const pending = _dojoPendingScroll;
  _dojoPendingScroll = null;
  const apply = function () {
    try {
      let el = null;
      if (pending.anchor && typeof document !== 'undefined') {
        el = document.querySelector('[data-resume-anchor="' + pending.anchor + '"]');
      }
      if (el) {
        el.classList.add('resume-flash');
        if (el.scrollIntoView) el.scrollIntoView({ block: 'center', behavior: 'instant' });
        setTimeout(function () { try { el.classList.remove('resume-flash'); } catch (e) { /* noop */ } }, 2600);
      } else if (pending.y > 0 && typeof window !== 'undefined' && window.scrollTo) {
        window.scrollTo({ top: pending.y, behavior: 'instant' });
      }
    } catch (e) { /* noop */ }
  };
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(apply); else apply();
}
function dojoAnchorFor(tab) {
  const pos = dojoPos();
  if (tab === 'know' && knowUI.sectionId) return 'know-' + knowUI.sectionId;
  if (tab === 'calc' && calcUI.topicId) return 'calc-detail';
  if (tab === 'case' && caseUI.chapterId) return 'case-detail';
  if (tab === 'itto') return 'itto-area';
  return null;
}
/* 进入演武堂：tab 为空=回到上次位置；指定 tab=进该模块并恢复其停留 */
function dojoEnter(tab) {
  dojoRestoreUI(tab || null);
  knowUI.resumed = true;
  const pos = dojoPos();
  const y = (pos[dojoTab] && pos[dojoTab].scrollY) || pos.scrollY || 0;
  dojoQueueScroll(y, y > 400 ? null : dojoAnchorFor(dojoTab));
  dojoSavePos();
}
function dojoResume() {
  if (typeof view !== 'undefined') view = 'dojo';
  dojoEnter(null);
  render();
}
function dojoFresh() {
  // 从头浏览：清掉停留位置，回到考程页签与各模块列表（学习进度/掌握状态不动）
  const pos = dojoPos();
  const fresh = defaultSave().uiPos.dojo;
  save.uiPos.dojo = fresh;
  save.uiPos.updatedAt = Date.now();
  calcUI = { topicId: null, idx: 0, revealed: false, result: '', input: '' };
  caseUI = { chapterId: null, idx: 0, revealed: false, draft: '' };
  knowUI = { sectionId: null, query: '', filter: 'all', quiz: null, resumed: false };
  ittoUI = { areaId: 'integration', pid: 'integration-charter', query: '' };
  thesisDraft = null;
  dojoTab = 'journey';
  if (typeof persist === 'function') persist();
  if (typeof view !== 'undefined') view = 'dojo';
  render(); scrollTop();
  if (typeof toast === 'function') toast('已从头浏览，学习进度和掌握状态都还在', 'info', 'refresh');
}
function dojoSetTab(tab, silent) {
  if (tab && !DOJO_TABS.some((t) => t.id === tab)) tab = 'journey';
  dojoCaptureScroll();
  dojoTab = tab || 'journey';
  // 切页签保留各模块停留（专题/考点/题号/搜索），不再清零
  dojoSavePos();
  if (!silent) {
    const pos = dojoPos();
    const y = (pos[dojoTab] && pos[dojoTab].scrollY) || 0;
    dojoQueueScroll(y, y > 400 ? null : dojoAnchorFor(dojoTab));
    render();
  }
}
function dojoReset() { dojoRestoreUI(null); }
function dojoTabClick(tab) {
  // 点当前页签：若在详情里，先退回该模块列表（保留搜索/筛选）；否则切页签并恢复停留
  if (tab === dojoTab) {
    if (tab === 'calc' && calcUI.topicId) { dojoList('calc'); return; }
    if (tab === 'case' && caseUI.chapterId) { dojoList('case'); return; }
    if (tab === 'know' && knowUI.sectionId) { dojoList('know'); return; }
  }
  dojoSetTab(tab, false);
}
function dojoList(tab) {
  dojoCaptureScroll();
  if (tab === 'calc') { calcUI.topicId = null; calcUI.idx = 0; calcUI.revealed = false; calcUI.result = ''; }
  if (tab === 'case') { caseUI.chapterId = null; caseUI.idx = 0; caseUI.revealed = false; }
  if (tab === 'know') { knowUI.sectionId = null; knowUI.quiz = null; knowUI.resumed = false; }
  dojoTab = tab;
  dojoSavePos();
  const pos = dojoPos();
  dojoQueueScroll((pos[tab] && pos[tab].scrollY) || 0, null);
  render();
}
function dojoResumeBarHTML() {
  if (!dojoHasResume()) return '';
  return '<div class="dojo-resume-bar" data-resume-anchor="dojo-resume">' +
    '<span class="drb-main">' + icon('target') + '<span>上次学到这里：<b>' + esc(dojoResumeLabel()) + '</b></span></span>' +
    '<span class="drb-actions"><button class="btn btn-primary btn-sm" data-act="dojo-resume">回到上次位置</button>' +
    '<button class="btn btn-ghost btn-sm" data-act="dojo-fresh">从头浏览</button></span></div>';
}
function dojoHomeHintHTML() {
  if (!dojoHasResume()) return '';
  return '<div class="dojo-home-hint"><span>' + icon('target') + ' 演武堂上次：<b>' + esc(dojoResumeLabel()) + '</b></span>' +
    '<span class="dhh-actions"><button class="btn btn-primary btn-sm" data-act="dojo-resume">直达上次位置 ' + icon('arrowRight') + '</button>' +
    '<button class="btn btn-ghost btn-sm" data-act="dojo-fresh">从头浏览</button></span></div>';
}

function starsHTML(n) {
  const k = Math.max(0, Math.min(5, Number(n) || 0));
  let s = '';
  for (let i = 0; i < 5; i++) s += '<span class="dstar ' + (i < k ? 'on' : '') + '">' + icon('star') + '</span>';
  return '<span class="dstars" title="重要度 ' + k + '/5">' + s + '</span>';
}
function multiLine(s) {
  return esc(String(s == null ? '' : s)).replace(/\r?\n/g, '<br/>');
}

function dojoHTML() {
  dojoEnsureSave();
  const tabs = DOJO_TABS.map((t) => '<button class="subnav-btn ' + (dojoTab === t.id ? 'active' : '') + '" data-act="dojo-tab" data-tab="' + t.id + '">' + icon(t.icon) + ' ' + t.label + '</button>').join('');
  let body = '';
  if (dojoTab === 'calc') body = calcTabHTML();
  else if (dojoTab === 'case') body = caseTabHTML();
  else if (dojoTab === 'thesis') body = thesisTabHTML();
  else if (dojoTab === 'know') body = knowTabHTML();
  else if (dojoTab === 'itto') body = ittoTabHTML();
  else body = journeyTabHTML();
  return '<div class="section-head"><div><div class="section-title">演武堂</div><div class="section-sub">不止会选：考程心里有数 · 计算一步一步会 · 案例抓住得分点 · 论文搭得起骨架 · 锦囊记得住重点。离开再回来，会直接回到你上次学到的地方。</div></div></div>' +
    '<div class="subnav">' + tabs + '</div>' + dojoResumeBarHTML() + body;
}

/* ================= 考程 ================= */
function journeyTabHTML() {
  const ex = examData();
  if (!ex) {
    return '<div class="panel empty-state" style="padding:30px"><div><b>考程资料整理中</b></div><div class="muted" style="margin-top:6px">整理完成后会在这里展示官方考试安排与三科规则。</div></div>';
  }
  const facts = (ex.keyFacts || []).map((f) => '<div class="kf"><small>' + esc(f.label) + '</small><b>' + esc(f.value) + '</b>' + (f.note ? '<p>' + esc(f.note) + '</p>' : '') + '</div>').join('');
  const subjects = (ex.subjects || []).map((s) => {
    const rows = ['duration', 'format', 'score', 'pass', 'mode'].filter((k) => s[k]).map((k) => '<div class="sc-row"><span>' + ({ duration: '时长', format: '题型/题量', score: '满分', pass: '合格线', mode: '方式' }[k]) + '</span><span>' + esc(s[k]) + '</span></div>').join('');
    return '<div class="subject-card"><div class="sc-name">' + esc(s.name) + '</div>' + rows + (s.tip ? '<div class="sc-tip">' + esc(s.tip) + '</div>' : '') + '</div>';
  }).join('');
  const timeline = (ex.schedule || []).map((t) => '<div class="tl-item ' + esc(t.tone || '') + '"><span class="tl-dot"></span><span class="tl-date">' + esc(t.date) + '</span><span class="tl-body"><span class="tl-title">' + esc(t.title) + '</span><span class="tl-desc">' + multiLine(t.desc || '') + '</span></span></div>').join('');
  const savedOpen = dojoPos().journey.openSteps;
  const steps = (ex.steps || []).map((st, i) => '<details class="step-card" data-step-idx="' + i + '" ' + ((savedOpen ? savedOpen.indexOf(i) >= 0 : i < 2) ? 'open' : '') + '><summary><span class="st-num">' + (i + 1) + '</span><b>' + esc(st.title) + '</b>' + icon('chevronRight') + '</summary>' +
    '<p class="step-desc">' + multiLine(st.desc || '') + '</p>' +
    ((st.tips && st.tips.length) ? '<ul class="step-tips">' + st.tips.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '') +
    '</details>').join('');
  const sources = (ex.sources || []).map((s) => '<li><a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.title) + '</a>' + (s.note ? ' <span class="muted">— ' + esc(s.note) + '</span>' : '') + '</li>').join('');
  return '<div class="dojo-hero panel">' +
      '<div class="dh-icon">' + icon('flag') + '</div>' +
      '<div><div class="dh-eyebrow">软考高项 · 考试全流程</div><div class="dh-title">' + esc(ex.headline || '') + '</div><div class="dh-text">' + multiLine(ex.intro || '') + '</div>' +
      '<div class="dh-meta"><span class="tag gold">信息核对日期 ' + esc(ex.asof || '') + '</span>' + (ex.nextExam ? '<span class="tag">下一场：' + esc(ex.nextExam) + '</span>' : '') + '</div></div>' +
    '</div>' +
    (facts ? '<div class="keyfacts">' + facts + '</div>' : '') +
    '<div class="section-head" style="margin-top:22px"><div><div class="section-title">三科怎么考</div><div class="section-sub">' + esc(ex.passRule || '成绩与合格标准以官方公告为准') + '</div></div></div>' +
    '<div class="subject-grid">' + subjects + '</div>' +
    '<div class="section-head" style="margin-top:22px"><div><div class="section-title">从报名到领证</div><div class="section-sub">通用流程，具体以当年各省通知为准</div></div></div>' +
    '<div class="step-cards">' + steps + '</div>' +
    (timeline ? '<div class="section-head" style="margin-top:22px"><div><div class="section-title">关键时间线</div><div class="section-sub">' + esc(ex.scheduleNote || '2026 年安排供参考；下一年度以官方公告为准') + '</div></div></div><div class="timeline">' + timeline + '</div>' : '') +
    '<div class="section-head" style="margin-top:22px"><div><div class="section-title">三科怎么练</div><div class="section-sub">在《高项远征》里的对应入口</div></div></div>' +
    '<div class="dojo-actions">' +
      '<button class="btn btn-primary" data-act="go" data-view="trials">' + icon('target') + ' 综合知识 · 全真模考</button>' +
      '<button class="btn btn-paper" data-act="dojo-tab" data-tab="case">' + icon('flag') + ' 案例分析 · 案例擂台</button>' +
      '<button class="btn btn-paper" data-act="dojo-tab" data-tab="thesis">' + icon('edit') + ' 论文 · 论文工坊</button>' +
    '</div>' +
    (sources ? '<div class="section-head" style="margin-top:22px"><div><div class="section-title">来源与提醒</div></div></div><ul class="src-list">' + sources + '</ul>' : '') +
    '<div class="dojo-note">' + icon('info') + '<span>' + multiLine(ex.note || '各地报名时间与考务安排略有差异，务必以中国计算机技术职业资格网及当地软考办最新通知为准。') + '</span></div>';
}

/* ================= 计算演武场 ================= */
function calcItems(topic) {
  const out = [];
  (topic.examples || []).forEach((it, i) => out.push(Object.assign({ key: 'e' + i, kindLabel: '例题' }, it)));
  (topic.exercises || []).forEach((it, i) => out.push(Object.assign({ key: 'x' + i, kindLabel: '练习' }, it)));
  return out;
}
function calcTopicById(id) { return calcData().topics.filter((t) => t.id === id)[0] || null; }
function calcProgress(topicId) {
  const rec = dojoEnsureSave().calc[topicId] || {};
  const keys = Object.keys(rec);
  let ok = 0;
  keys.forEach((k) => { if (rec[k] && rec[k].ok) ok++; });
  return { seen: keys.length, ok };
}
function calcRecord(topicId) {
  const all = dojoEnsureSave().calc;
  if (!all[topicId] || typeof all[topicId] !== 'object') all[topicId] = {};
  return all[topicId];
}
function parseAnswerNumber(raw) {
  if (raw == null) return null;
  let s = String(raw).trim();
  if (!s) return null;
  s = s.replace(/[，,\s]/g, '');
  const m = s.match(/[-+]?\d+(?:\.\d+)?/);
  if (!m) return null;
  const v = Number(m[0]);
  return isFinite(v) ? v : null;
}
function calcTabHTML() {
  if (calcUI.topicId) return calcDetailHTML();
  const data = calcData();
  if (!data.topics.length) {
    return '<div class="panel empty-state" style="padding:30px"><div><b>计算题库整理中</b></div><div class="muted" style="margin-top:6px">整理完成后会在这里按专题展示公式、例题和练习。</div></div>';
  }
  const intro = (data.intro || []).map((x) => '<li>' + esc(x) + '</li>').join('');
  const groups = [];
  data.topics.forEach((t) => {
    const g = t.group || '专题';
    let obj = groups.filter((x) => x.name === g)[0];
    if (!obj) { obj = { name: g, items: [] }; groups.push(obj); }
    obj.items.push(t);
  });
  const html = groups.map((g) => {
    const cards = g.items.map((t) => {
      const items = calcItems(t);
      const p = calcProgress(t.id);
      const pct = items.length ? Math.round(p.seen / items.length * 100) : 0;
      const isLast = dojoPos().calc.topicId === t.id;
      return '<button class="panel dojo-topic' + (isLast ? ' is-last' : '') + '" data-act="calc-topic" data-id="' + esc(t.id) + '" data-resume-anchor="calc-' + esc(t.id) + '">' +
        '<span class="dt-icon">' + icon('layers') + '</span>' +
        '<span class="dt-main"><span class="dt-title">' + esc(t.title) + '</span>' +
        '<span class="dt-sub">' + esc(t.essence || '') + '</span>' +
        '<span class="dt-meta">' + (isLast ? '<span class="tag gold">上次学到这里 · 第 ' + ((dojoPos().calc.idx || 0) + 1) + ' 题</span>' : '') + starsHTML(t.star) + '<span class="tag">' + (t.formulas ? t.formulas.length : 0) + ' 条公式</span><span class="tag">' + items.length + ' 道例题/练习</span>' +
        '<span class="dt-prog">' + (p.seen ? '已练 ' + p.seen + '/' + items.length + ' · 做对 ' + p.ok : '未开始') + '</span></span>' +
        '<span class="dt-bar"><i style="width:' + pct + '%"></i></span></span>' +
        '</button>';
    }).join('');
    return '<div class="dojo-group"><div class="dojo-group-title">' + esc(g.name) + '</div><div class="dojo-grid">' + cards + '</div></div>';
  }).join('');
  return '<div class="dojo-hero panel"><div class="dh-icon">' + icon('layers') + '</div><div><div class="dh-eyebrow">计算演武场</div><div class="dh-title">一步一步算，算完再看答案</div><div class="dh-text">把公式拆开、把步骤写全。数值题直接填答案检查，答错可以重试，或者点「看解析」。每道题都来自《高项计算》一本通+习题集（2026年），标了原书页码。</div>' +
    (intro ? '<ul class="dh-list">' + intro + '</ul>' : '') + '</div></div>' + html;
}
function calcDetailHTML() {
  const t = calcTopicById(calcUI.topicId);
  if (!t) { calcUI.topicId = null; return calcTabHTML(); }
  const items = calcItems(t);
  const total = items.length;
  const it = items[calcUI.idx] || null;
  const p = calcProgress(t.id);
  const formulas = (t.formulas || []).map((f) => '<div class="formula-card"><div class="fc-name">' + esc(f.name || '') + '</div><div class="fc-formula">' + multiLine(f.formula || '') + '</div>' + (f.note ? '<div class="fc-note">' + esc(f.note) + '</div>' : '') + '</div>').join('');
  const pitfalls = (t.pitfalls || []).map((x) => '<li>' + esc(x) + '</li>').join('');
  let itemHtml = '';
  if (!it) {
    itemHtml = '<div class="panel empty-state" style="padding:22px"><div>这个专题暂时只有公式与要点，原书对应位置没有可抽取的例题。</div></div>';
  } else {
    const isNum = typeof it.answerValue === 'number' && isFinite(it.answerValue);
    const revealed = calcUI.revealed;
    const steps = (it.steps || []).map((s) => '<li>' + esc(s) + '</li>').join('');
    let fb = '';
    if (calcUI.result === 'ok') fb = '<div class="dojo-result ok">' + icon('check') + '<span>回答正确' + (isNum ? '：' + esc(String(it.answerValue)) + (it.unit ? ' ' + esc(it.unit) : '') : '') + '</span></div>';
    else if (calcUI.result === 'wrong') fb = '<div class="dojo-result bad">' + icon('x') + '<span>还不对，再检查一下条件、单位和计算过程；也可以直接点「看解析」。</span></div>';
    else if (calcUI.result === 'seen') fb = '<div class="dojo-result seen">' + icon('eye') + '<span>已展开解析，把步骤顺一遍再下一题。</span></div>';
    else if (calcUI.result === 'empty') fb = '<div class="dojo-result seen">' + icon('info') + '<span>先填一个数值再检查。</span></div>';
    itemHtml = '<div class="dojo-paper-wrap"><div class="quiz-paper paper dojo-paper">' +
      '<div class="paper-head"><div class="ph-left"><span class="tag gold">' + esc(t.title) + '</span><span class="tag">' + esc(it.kindLabel) + '</span><span class="tag">第 ' + (calcUI.idx + 1) + ' / ' + total + ' 题</span></div><div class="ph-right">' + (it.sourcePage ? '<span class="muted" style="font-size:12px">原书 P' + esc(it.sourcePage) + '</span>' : '') + '<span class="paper-seal">演算</span></div></div>' +
      '<div class="qtext">' + multiLine(it.q) + '</div>' +
      (isNum ?
        '<div class="calc-answer-row"><input class="dojo-input" id="calc-answer" inputmode="decimal" autocomplete="off" spellcheck="false" placeholder="输入数值" value="' + esc(revealed ? String(it.answerValue) : calcUI.input) + '"' + (revealed ? ' disabled' : '') + '/>' + (it.unit ? '<span class="dojo-unit">单位：' + esc(it.unit) + '</span>' : '') +
        '<button class="btn btn-primary" data-act="calc-check"' + (revealed ? ' disabled' : '') + '>' + icon('check') + ' 检查答案</button></div>' +
        '<div class="dojo-text-hint">输入数值后点「检查答案」，或按 Enter 检查答案；答对自动展开步骤，不会就先点「看解析」。</div>'
        : '<div class="dojo-text-hint">' + (revealed ? '' : '这是文字/框架类题目：先在草稿纸上列出要点，再点「看解析」对照。') + '</div>') +
      fb +
      (revealed ?
        (steps ? '<div class="dojo-steps"><h4>思路与步骤</h4><ol>' + steps + '</ol></div>' : '') +
        '<div class="explain-box"><b>答案：</b>' + multiLine(it.answer || '') + '</div>'
        : '') +
      '<div class="dojo-footbar">' +
        '<button class="btn btn-paper btn-sm" data-act="calc-prev"' + (calcUI.idx > 0 ? '' : ' disabled') + '>' + icon('arrowLeft') + ' 上一题</button>' +
        (!revealed ? '<button class="btn btn-paper btn-sm" data-act="calc-reveal">' + icon('eye') + ' 看解析</button>' : '') +
        '<span class="spacer"></span>' +
        (calcUI.idx < total - 1 ?
          '<button class="btn btn-primary" data-act="calc-next">下一题 ' + icon('arrowRight') + '</button>' :
          '<button class="btn btn-primary" data-act="dojo-list" data-tab="calc">' + icon('check') + ' 本专题已完成，返回列表</button>') +
      '</div></div></div>';
  }
  return '<div class="dojo-crumbs" data-resume-anchor="calc-detail"><button class="btn btn-ghost btn-sm" data-act="dojo-list" data-tab="calc">' + icon('arrowLeft') + ' 返回专题列表</button><span class="tag gold">' + esc(t.group || '计算') + '</span>' + starsHTML(t.star) + '</div>' +
    '<div class="dojo-topic-head"><h2 class="dojo-title">' + esc(t.title) + '</h2><p class="dojo-essence">' + esc(t.essence || '') + '</p><div class="dojo-prog">已练 ' + p.seen + ' / ' + items.length + ' · 做对 ' + p.ok + '</div></div>' +
    '<div class="dojo-coach-hint">' + icon('target') + '<span><b>陪练一句：</b>先别套公式，先说清这题在你项目里算什么——排期够不够、成本超没超、挣值偏多少；把题干数字对应到签到活动/版本上线的工时和预算上，再动手算。' + ((t.pitfalls && t.pitfalls[0]) ? '<br/><b>钩子：</b>' + esc(t.pitfalls[0]) : '') + '</span></div>' +
    (formulas ? '<div class="dojo-formulas">' + formulas + '</div>' : '') +
    (pitfalls ? '<div class="dojo-pitfalls"><h4>' + icon('warning') + ' 易错点</h4><ul>' + pitfalls + '</ul></div>' : '') +
    itemHtml;
}
function calcOpen(id) {
  const pos = dojoPos();
  const resume = pos.calc.topicId === String(id);
  calcUI = {
    topicId: String(id),
    idx: resume ? Math.min(pos.calc.idx || 0, Math.max(0, calcItems(calcTopicById(id) || { examples: [], exercises: [] }).length - 1)) : 0,
    revealed: resume ? !!pos.calc.revealed : false, result: resume && pos.calc.revealed ? 'seen' : '', input: resume ? (pos.calc.input || '') : ''
  };
  dojoTab = 'calc'; dojoSavePos();
  dojoQueueScroll(resume ? (pos.calc.scrollY || 0) : 0, 'calc-detail');
  render();
}
function calcCheck() {
  const t = calcTopicById(calcUI.topicId);
  if (!t) return;
  const items = calcItems(t);
  const it = items[calcUI.idx];
  if (!it || calcUI.revealed) return;
  if (typeof it.answerValue !== 'number' || !isFinite(it.answerValue)) { calcReveal(); return; }
  const inp = document.getElementById('calc-answer');
  const raw = inp ? inp.value : calcUI.input;
  calcUI.input = raw;
  if (/^[A-Ha-h]$/.test(String(raw).trim())) {
    calcUI.result = 'empty';
    render();
    toast('这题请填写算出的数值，不需要输入选项字母', 'info');
    return;
  }
  const v = parseAnswerNumber(raw);
  if (v === null) { calcUI.result = 'empty'; render(); return; }
  const ans = it.answerValue;
  const tol = Math.max(0.01, Math.abs(ans) * 0.005);
  const ok = Math.abs(v - ans) <= tol;
  const rec = calcRecord(t.id);
  const prev = rec[it.key] || null;
  if (ok) {
    rec[it.key] = { ok: true, seen: true, tries: (prev && prev.tries ? prev.tries : 0) + 1, at: Date.now() };
    calcUI.revealed = true;
    calcUI.result = 'ok';
    if (!prev || !prev.ok) {
      award(5, 2);
      toast('答对了：阅历 +5 · 铜钱 +2', 'good', 'check');
    }
    persist(); dojoSavePos();
    try { sfx('correct'); sparks(window.innerWidth / 2, 180, '#e8c47c'); } catch (e) { /* noop */ }
  } else {
    rec[it.key] = { ok: (prev && prev.ok) || false, seen: true, tries: ((prev && prev.tries) || 0) + 1, at: Date.now() };
    calcUI.result = 'wrong';
    persist();
    try { sfx('wrong'); } catch (e) { /* noop */ }
  }
  render();
}
function calcReveal() {
  const t = calcTopicById(calcUI.topicId);
  if (!t) return;
  const items = calcItems(t);
  const it = items[calcUI.idx];
  if (!it || calcUI.revealed) return;
  const rec = calcRecord(t.id);
  const prev = rec[it.key];
  if (!prev) rec[it.key] = { ok: false, seen: true, tries: 0, at: Date.now() };
  calcUI.revealed = true;
  calcUI.result = 'seen';
  persist(); dojoSavePos();
  render();
}
function calcMove(delta) {
  const t = calcTopicById(calcUI.topicId);
  if (!t) return;
  const items = calcItems(t);
  const ni = calcUI.idx + delta;
  if (ni < 0 || ni >= items.length) return;
  calcUI.idx = ni;
  calcUI.revealed = false;
  calcUI.result = '';
  calcUI.input = '';
  dojoSavePos();
  render(); scrollTop();
}

/* ================= 案例擂台 ================= */
function caseItems(ch) {
  const out = [];
  (ch.examples || []).forEach((it, i) => out.push(Object.assign({ key: 'e' + i, kindLabel: '例题' }, it)));
  (ch.exercises || []).forEach((it, i) => out.push(Object.assign({ key: 'x' + i, kindLabel: '练习' }, it)));
  return out;
}
function caseChapterById(id) { return caseData().chapters.filter((c) => String(c.id) === String(id))[0] || null; }
function caseChapterProgress(chId) {
  const rec = dojoEnsureSave().cases[chId] || {};
  const keys = Object.keys(rec);
  let mastered = 0;
  keys.forEach((k) => { if (rec[k] && rec[k].mastered) mastered++; });
  return { seen: keys.length, mastered };
}
function caseRecord(chId) {
  const all = dojoEnsureSave().cases;
  if (!all[chId] || typeof all[chId] !== 'object') all[chId] = {};
  return all[chId];
}
function caseTabHTML() {
  if (caseUI.chapterId) return caseDetailHTML();
  const data = caseData();
  if (!data.chapters.length && !(data.methods || []).length) {
    return '<div class="panel empty-state" style="padding:30px"><div><b>案例资料整理中</b></div><div class="muted" style="margin-top:6px">整理完成后会在这里展示答题技巧、章节案例与参考答案。</div></div>';
  }
  const methods = (data.methods || []).map((m) => '<div class="subject-card method-card"><div class="sc-name">' + esc(m.title) + '</div><ul class="tpl-list">' + (m.points || []).map((p) => '<li>' + esc(p) + '</li>').join('') + '</ul></div>').join('');
  const chapters = data.chapters.map((c) => {
    const items = caseItems(c);
    const p = caseChapterProgress(String(c.id));
    const pct = items.length ? Math.round(p.mastered / items.length * 100) : 0;
    const isLast = dojoPos().case.chapterId === String(c.id);
    return '<button class="panel dojo-topic' + (isLast ? ' is-last' : '') + '" data-act="case-topic" data-id="' + esc(String(c.id)) + '" data-resume-anchor="case-' + esc(String(c.id)) + '">' +
      '<span class="dt-icon">' + icon('flag') + '</span>' +
      '<span class="dt-main"><span class="dt-title">' + esc(c.title) + '</span>' +
      '<span class="dt-sub">' + esc(c.how || '') + '</span>' +
      '<span class="dt-meta">' + (isLast ? '<span class="tag gold">上次学到这里 · 第 ' + ((dojoPos().case.idx || 0) + 1) + ' 题</span>' : '') + starsHTML(c.star) + '<span class="tag">' + items.length + ' 道案例</span>' +
      '<span class="dt-prog">' + (p.seen ? '已练 ' + p.seen + '/' + items.length + ' · 掌握 ' + p.mastered : '未开始') + '</span></span>' +
      '<span class="dt-bar"><i style="width:' + pct + '%"></i></span></span>' +
      '</button>';
  }).join('');
  return '<div class="dojo-hero panel"><div class="dh-icon">' + icon('flag') + '</div><div><div class="dh-eyebrow">案例擂台</div><div class="dh-title">先自己写得分点，再看参考答案</div><div class="dh-text">案例题不是玄学：找茬、分析、默写各有套路。这里把《高项案例》一本通+习题集（2026年）里的题型技巧、章节考题、参考答案与得分点都摆出来。每题先写提纲再对答案，自评「会了」才算掌握。</div></div></div>' +
    (methods ? '<div class="dojo-group"><div class="dojo-group-title">答题技巧与备考方法</div><div class="subject-grid">' + methods + '</div></div>' : '') +
    '<div class="dojo-group"><div class="dojo-group-title">章节案例</div><div class="dojo-grid">' + chapters + '</div></div>';
}
function caseDetailHTML() {
  const ch = caseChapterById(caseUI.chapterId);
  if (!ch) { caseUI.chapterId = null; return caseTabHTML(); }
  const items = caseItems(ch);
  const total = items.length;
  const it = items[caseUI.idx] || null;
  const p = caseChapterProgress(String(ch.id));
  const fws = (ch.frameworks || []).map((x) => '<li>' + esc(x) + '</li>').join('');
  let itemHtml = '';
  if (!it) {
    itemHtml = '<div class="panel empty-state" style="padding:22px"><div>本章暂时没有可练习的完整案例，先看上面的答题框架。</div></div>';
  } else {
    const rec = caseRecord(String(ch.id));
    const cur = rec[it.key] || null;
    const revealed = caseUI.revealed;
    const points = (it.points || []).map((x) => '<li>' + esc(x) + '</li>').join('');
    itemHtml = '<div class="dojo-paper-wrap"><div class="quiz-paper paper dojo-paper">' +
      '<div class="paper-head"><div class="ph-left"><span class="tag gold">' + esc(ch.title) + '</span><span class="tag">' + esc(it.kindLabel) + (it.type ? ' · ' + esc(it.type) : '') + '</span><span class="tag">第 ' + (caseUI.idx + 1) + ' / ' + total + ' 题</span></div><div class="ph-right">' + (it.sourcePage ? '<span class="muted" style="font-size:12px">原书 P' + esc(it.sourcePage) + '</span>' : '') + '<span class="paper-seal">案例</span></div></div>' +
      '<div class="case-q">' + multiLine(it.q) + '</div>' +
      (it.ask ? '<div class="case-ask"><b>问题：</b>' + multiLine(it.ask) + '</div>' : '') +
      (!revealed ?
        '<textarea id="case-draft" class="dojo-textarea" rows="4" placeholder="先写下你的答案要点（写关键词即可），再点「对答案」。">' + esc(caseUI.draft || '') + '</textarea>' +
        '<div class="dojo-actions"><button class="btn btn-primary" data-act="case-reveal">' + icon('check') + ' 对答案</button><span class="muted" style="font-size:12px">提示：先分点写，再对照得分点</span></div>'
        :
        (points ? '<div class="dojo-steps"><h4>得分点 / 参考要点</h4><ul>' + points + '</ul></div>' : '') +
        '<div class="explain-box"><b>参考答案：</b>' + multiLine(it.answer || '（见得分点）') + '</div>' +
        '<div class="dojo-actions case-rate-row"><span class="muted" style="font-size:12.5px">对照完后，自评一下：</span>' +
          '<button class="btn btn-paper btn-sm" data-act="case-rate" data-ok="0">' + icon('refresh') + ' 再练练</button>' +
          '<button class="btn btn-primary btn-sm" data-act="case-rate" data-ok="1">' + icon('check') + ' 会了' + (calcUI ? '' : '') + '</button>' +
        '</div>' +
        '<div class="muted" style="font-size:11.5px;margin-top:6px">自评「会了」会计入本章掌握进度，首次掌握还有小奖励。' + (cur && cur.mastered ? ' 本题已掌握。' : '') + '</div>') +
      '<div class="dojo-footbar">' +
        '<button class="btn btn-paper btn-sm" data-act="case-prev"' + (caseUI.idx > 0 ? '' : ' disabled') + '>' + icon('arrowLeft') + ' 上一题</button>' +
        '<span class="spacer"></span>' +
        (caseUI.idx < total - 1 ? '<button class="btn btn-paper btn-sm" data-act="case-next">跳过 / 下一题 ' + icon('arrowRight') + '</button>' : '<button class="btn btn-paper btn-sm" data-act="dojo-list" data-tab="case">' + icon('check') + ' 本章练完，返回列表</button>') +
      '</div></div></div>';
  }
  return '<div class="dojo-crumbs" data-resume-anchor="case-detail"><button class="btn btn-ghost btn-sm" data-act="dojo-list" data-tab="case">' + icon('arrowLeft') + ' 返回案例列表</button>' + starsHTML(ch.star) + '</div>' +
    '<div class="dojo-topic-head"><h2 class="dojo-title">' + esc(ch.title) + '</h2><p class="dojo-essence">' + esc(ch.how || '') + '</p><div class="dojo-prog">已练 ' + p.seen + ' / ' + total + ' · 掌握 ' + p.mastered + '</div></div>' +
    '<div class="dojo-coach-hint">' + icon('target') + '<span><b>陪练一句：</b>把案例换成你的版本上线复盘——先找谁拍板、哪条基准（范围/进度/成本）被突破、变更走没走流程，再对照得分点。' + ((ch.frameworks && ch.frameworks[0]) ? '<br/><b>钩子：</b>' + esc(ch.frameworks[0]) : '') + '</span></div>' +
    (fws ? '<div class="dojo-pitfalls"><h4>' + icon('layers') + ' 答题框架</h4><ul>' + fws + '</ul></div>' : '') +
    itemHtml;
}
function caseOpen(id) {
  const pos = dojoPos();
  const resume = pos.case.chapterId === String(id);
  const ch = caseChapterById(id);
  caseUI = {
    chapterId: String(id),
    idx: resume ? Math.min(pos.case.idx || 0, Math.max(0, caseItems(ch || {}).length - 1)) : 0,
    revealed: resume ? !!pos.case.revealed : false, draft: resume ? (pos.case.draft || '') : ''
  };
  dojoTab = 'case'; dojoSavePos();
  dojoQueueScroll(resume ? (pos.case.scrollY || 0) : 0, 'case-detail');
  render();
}
function caseReveal() {
  const ch = caseChapterById(caseUI.chapterId);
  if (!ch) return;
  const items = caseItems(ch);
  const it = items[caseUI.idx];
  if (!it || caseUI.revealed) return;
  const ta = document.getElementById('case-draft');
  if (ta) caseUI.draft = ta.value;
  const rec = caseRecord(String(ch.id));
  if (!rec[it.key]) rec[it.key] = { seen: true, mastered: false, at: Date.now() };
  else rec[it.key].seen = true;
  caseUI.revealed = true;
  persist(); dojoSavePos();
  render();
}
function caseRate(ok) {
  const ch = caseChapterById(caseUI.chapterId);
  if (!ch) return;
  const items = caseItems(ch);
  const it = items[caseUI.idx];
  if (!it) return;
  const rec = caseRecord(String(ch.id));
  const prev = rec[it.key] || { seen: true, mastered: false };
  const firstMaster = ok && !prev.mastered;
  rec[it.key] = { seen: true, mastered: !!ok, at: Date.now() };
  persist();
  if (firstMaster) {
    award(6, 3);
    toast('掌握一个案例得分框架：阅历 +6 · 铜钱 +3', 'good', 'check');
    try { sfx('ach'); } catch (e) { /* noop */ }
  }
  if (caseUI.idx < items.length - 1) {
    caseUI.idx++;
    caseUI.revealed = false;
    caseUI.draft = '';
    dojoSavePos();
    render(); scrollTop();
  } else {
    toast('本章案例已练完', 'good', 'flag');
    caseUI = { chapterId: null, idx: 0, revealed: false, draft: '' };
    dojoSavePos();
    render(); scrollTop();
  }
}
function caseMove(delta) {
  const ch = caseChapterById(caseUI.chapterId);
  if (!ch) return;
  const items = caseItems(ch);
  const ni = caseUI.idx + delta;
  if (ni < 0 || ni >= items.length) return;
  caseUI.idx = ni;
  caseUI.revealed = false;
  caseUI.draft = '';
  dojoSavePos();
  render(); scrollTop();
}

/* ================= 论文工坊 ================= */
function thesisSaved() {
  const th = dojoEnsureSave().thesis;
  if (!th.outline || typeof th.outline !== 'object') th.outline = { topic: 'integration', text: '', t: 0 };
  if (!th.checks || typeof th.checks !== 'object') th.checks = {};
  if (!th.topic) th.topic = 'integration';
  return th;
}
function thesisInit() {
  const th = thesisSaved();
  if (THESIS_TOPICS.some((t) => t.id === th.topic)) thesisTopicId = th.topic;
}
function thesisMakeOutline(t) {
  const dots = t.processes || [];
  const lines = [];
  lines.push('题目：论信息系统项目的' + t.name + '（自拟，结合题目要求）');
  lines.push('摘要：2025 年，我担任某市政务云平台项目的项目经理，项目周期 10 个月，预算 1200 万元。本文结合项目实践，从' + t.name + '角度，论述了' + dots.slice(0, 2).map((x) => x.split('：')[0]).join('、') + '等过程的做法与成效，项目按期上线，验收一次通过。');
  lines.push('正文：');
  lines.push('一、项目背景与我的职责：组织背景、项目规模、周期、预算、团队与我的角色，引出' + t.name + '的重要性。');
  lines.push('二、' + t.name + '的实践：');
  dots.forEach((d, i) => lines.push('  ' + (i + 1) + '. ' + d + '——写清做了什么、用了什么工具、遇到什么问题、如何解决、结果数据。'));
  lines.push('三、成效与反思：量化结果（进度、成本、质量、满意度）；不足与改进。');
  lines.push('结尾：总结收获，展望价值交付。');
  return lines.join('\n');
}
function thesisTabHTML() {
  const th = thesisSaved();
  thesisInit();
  const topic = THESIS_TOPICS.filter((t) => t.id === thesisTopicId)[0] || THESIS_TOPICS[0];
  const chips = THESIS_TOPICS.map((t) => '<button class="chip ' + (t.id === topic.id ? 'on' : '') + '" data-act="thesis-topic" data-id="' + t.id + '">' + esc(t.name.replace('项目', '')) + '</button>').join('');
  const struct = THESIS_STRUCTURE.map((s) => '<div class="subject-card"><div class="sc-name">' + esc(s.name) + ' <small>' + esc(s.meta) + '</small></div><ul class="tpl-list">' + s.points.map((p) => '<li>' + esc(p) + '</li>').join('') + '</ul></div>').join('');
  const checks = THESIS_CHECKS.map((c) => '<button class="check-row ' + (th.checks[c.id] ? 'on' : '') + '" data-act="thesis-check" data-id="' + c.id + '"><span class="ck">' + (th.checks[c.id] ? icon('check') : '') + '</span><span>' + esc(c.label) + '</span></button>').join('');
  const draft = thesisDraft != null ? thesisDraft : (th.outline.text || '');
  const procs = (topic.processes || []).map((x) => '<li>' + esc(x) + '</li>').join('');
  return '<div class="dojo-hero panel"><div class="dh-icon">' + icon('edit') + '</div><div><div class="dh-eyebrow">论文工坊</div><div class="dh-title">先搭骨架，再填血肉</div><div class="dh-text">论文不是作文比赛，而是「项目实践 + 知识域方法 + 量化成效」的证明。这里帮你定结构、选过程、列提纲、做自检；写作素材要换成你自己真实做过的项目。</div>' +
    '<div class="dh-meta"><span class="tag gold">建议预留 45 分钟练提纲</span><span class="tag">正文优先写「怎么做 + 结果」</span><span class="tag">具体字数与时长见「考程」</span></div></div></div>' +
    '<div class="dojo-coach-hint">' + icon('target') + '<span><b>陪练一句：</b>论文别背模板，把你做过的签到活动/小游戏版本当项目背景：哪次策划口头加需求、哪次验收扯皮、你怎么用「' + esc(topic.name) + '」的方法处理、结果数字是多少——这就是阅卷人想看的实践证据。当前选题上次停在「' + esc(topic.name) + '」，草稿会自动记住。</span></div>' +
    '<div class="dojo-group"><div class="dojo-group-title">论文结构</div><div class="subject-grid">' + struct + '</div></div>' +
    '<div class="dojo-group"><div class="dojo-group-title">选题与过程框架</div><div class="topic-chips">' + chips + '</div>' +
      '<div class="panel thesis-topic-panel"><b>' + esc(topic.name) + '</b><span class="tag" style="margin-left:8px">' + esc(topic.group) + '</span>' + (topic.angle ? '<span class="tag gold" style="margin-left:6px">常考角度：' + esc(topic.angle) + '</span>' : '') +
      '<ul class="tpl-list">' + procs + '</ul></div></div>' +
    '<div class="dojo-group"><div class="dojo-group-title">提纲练习 · 当前：' + esc(topic.name) + '</div>' +
      '<textarea id="thesis-outline" class="dojo-textarea dark" rows="9" placeholder="点「填入模板提纲」生成骨架，再改成你真实项目的内容……">' + esc(draft) + '</textarea>' +
      '<div class="dojo-actions"><button class="btn btn-paper" data-act="thesis-fill">' + icon('sparkles') + ' 填入模板提纲</button><button class="btn btn-primary" data-act="thesis-save">' + icon('download') + ' 保存提纲</button>' + (th.outline.t ? '<span class="muted" style="font-size:12px">上次保存：' + fmtDate(th.outline.t) + '</span>' : '') + '</div></div>' +
    '<div class="dojo-group"><div class="dojo-group-title">交卷前自检清单</div><div class="check-list">' + checks + '</div></div>' +
    '<div class="dojo-note">' + icon('info') + '<span>论文考试规则以「考程」中的官方信息为准：机考、120 分钟、不得提前交卷；官方未公布统一字数要求，本页字数为备考建议。准备 2–3 个真实项目背景，每个知识域各备 2 个可讲的实例与数据，考场才能不慌。</span></div>';
}
function thesisPick(id) {
  if (!THESIS_TOPICS.some((t) => t.id === id)) return;
  const ta = document.getElementById('thesis-outline');
  if (ta) thesisDraft = ta.value;
  thesisTopicId = id;
  const th = thesisSaved();
  th.topic = id;
  persist();
  dojoSavePos();
  render();
}
function thesisFill() {
  const topic = THESIS_TOPICS.filter((t) => t.id === thesisTopicId)[0];
  if (!topic) return;
  thesisDraft = thesisMakeOutline(topic);
  render();
  toast('已填入提纲模板，改成你自己的项目吧', 'info', 'sparkles');
}
function thesisSave() {
  const ta = document.getElementById('thesis-outline');
  const text = ta ? ta.value : (thesisDraft || '');
  thesisDraft = text;
  const th = thesisSaved();
  th.outline = { topic: thesisTopicId, text: text, t: Date.now() };
  th.topic = thesisTopicId;
  persist();
  dojoSavePos();
  render();
  toast('提纲已保存到本机', 'good', 'download');
}
function thesisCheck(id) {
  const th = thesisSaved();
  if (!THESIS_CHECKS.some((c) => c.id === id)) return;
  th.checks[id] = !th.checks[id];
  persist();
  render();
}

/* 输入框回车处理 */

/* ================= 知识锦囊（综合知识一本通 OCR 提取） ================= */
function knowSectionById(id) { return knowData().sections.filter((x) => String(x.id) === String(id))[0] || null; }
function knowPointsHTML(pts) {
  if (!pts || !pts.length) return '';
  return '<div class="know-points">' + pts.map((p, i) => {
    if (typeof p === 'string') return '<div class="kp"><span class="kp-num">' + (i + 1) + '</span><span class="kp-text">' + multiLine(p) + '</span></div>';
    return '<div class="kp"><span class="kp-num">' + (i + 1) + '</span><span class="kp-text">' + (p.t ? '<b class="kp-t">' + esc(p.t) + '</b>' : '') + (p.d ? multiLine(p.d) : '') + '</span></div>';
  }).join('') + '</div>';
}
function knowText(sec) {
  const pts = (sec.points || []).map((p) => typeof p === 'string' ? p : ((p && p.t ? p.t : '') + ' ' + (p && p.d ? p.d : ''))).join(' ');
  return [sec.title, sec.group, sec.summary, pts, (sec.mnemonics || []).join(' '), (sec.traps || []).join(' ')].join(' ').toLowerCase();
}
/* ---------- 知识锦囊陪练化：考点=陪练卡（场景→易混→钩子→立刻判断→复测） ---------- */
function knowCoachStore() {
  const d = dojoEnsureSave();
  if (!d.knowCoach || typeof d.knowCoach !== 'object') d.knowCoach = {};
  return d.knowCoach;
}
function knowChapterNum(sec) {
  const m = /第\s*(\d+)\s*章/.exec(String((sec && sec.group) || ''));
  return m ? Number(m[1]) : null;
}
function knowFirstSectionId(chN) {
  const n = Number(chN);
  if (!n) return null;
  const sec = knowData().sections.find((s) => knowChapterNum(s) === n);
  return sec ? sec.id : null;
}
function knowPointText(p) {
  if (!p) return '';
  return typeof p === 'string' ? p : (((p.t || '') + ' ' + (p.d || '')).trim());
}
/* 用概念词典匹配考点：标题权重最高，其次摘要/要点；同章加分。匹配不到返回 null 走降级。 */
function knowMatchConcept(sec) {
  if (!sec || typeof COACH === 'undefined' || !COACH.concepts) return null;
  const title = String(sec.title || '');
  const body = [sec.summary || ''].concat((sec.points || []).map(knowPointText)).join(' ');
  const chN = knowChapterNum(sec);
  let best = null;
  for (const c of COACH.concepts) {
    let s = 0;
    const words = [c.n].concat(c.k || []);
    for (const w of words) {
      if (!w || w.length < 2) continue;
      if (title.indexOf(w) >= 0) s += w === c.n ? 10 : 6;
      else if (body.indexOf(w) >= 0) s += w === c.n ? 4 : 2;
    }
    if (s > 0 && chN != null && c.ch === chN) s += 3;
    if (s >= 6 && (!best || s > best.s)) best = { c: c, s: s };
  }
  return best ? best.c : null;
}
/* 陪练卡数据：优先概念词典，匹配不到用考点自身要点结构化降级（不编造新事实） */
function knowCoachData(sec) {
  const concept = knowMatchConcept(sec);
  const pair = concept && concept.pair && typeof COACH_PAIR_BY_ID !== 'undefined' ? COACH_PAIR_BY_ID.get(concept.pair) : null;
  const pts = sec.points || [];
  const firstPt = pts.length ? knowPointText(pts[0]) : '';
  const summary = String(sec.summary || '').trim();
  const one = concept ? concept.one
    : (summary ? summary.split(/[。；]/)[0] + '。' : (firstPt ? firstPt.slice(0, 90) : '先看核心考点第一条，抓住这个考点在解决什么问题。'));
  const scene = concept ? concept.scene
    : '把「' + sec.title + '」放到你的项目里想一遍：签到活动、策划口头加需求、抽奖界面验收、版本上线——哪一步会碰到它？先想出你项目里对应的那件事，再回头看要点，术语就挂得住了。' +
      (firstPt ? ' 本考点的落点是：' + firstPt.slice(0, 110) : '');
  let confuse;
  if (pair) confuse = '易混对「' + pair.t + '」：' + (concept.diff || pair.hook);
  else if (concept && concept.diff) confuse = concept.diff;
  else if (sec.traps && sec.traps.length) confuse = '最容易栽在这里：' + sec.traps[0];
  else confuse = '和相邻考点最容易混的是问法角度：先看题干问的是定义、作用、流程还是输出，再对号入座，不要看到熟词就选。';
  let hook = '';
  if (sec.mnemonics && sec.mnemonics.length) hook = sec.mnemonics[0];
  else if (concept && concept.hook) hook = concept.hook;
  else {
    const titles = pts.map((p) => (p && p.t) ? p.t : '').filter(Boolean).slice(0, 4);
    hook = titles.length ? '按顺序记：' + titles.join(' → ') : '先抓主语，再问输入输出，最后看谁拍板。';
  }
  const causal = concept && typeof coachCausalForConcept === 'function' ? coachCausalForConcept(concept) : null;
  return { concept: concept, pair: pair, one: one, scene: scene, confuse: confuse, hook: hook, causal: causal, fallback: !concept };
}
/* 掌握状态：锦囊自己的记录 + 概念复测队列 + 带学已读，三者合并判断 */
function knowState(sec) {
  const entry = knowCoachStore()[String(sec.id)] || null;
  const concept = knowMatchConcept(sec);
  const coEntry = concept && typeof save !== 'undefined' && save.coach && save.coach.concepts ? save.coach.concepts[concept.id] : null;
  const today = typeof coachToday === 'function' ? coachToday() : todayKey();
  const read = !!(save.guide && save.guide.knowRead && save.guide.knowRead[String(sec.id)]);
  if ((entry && entry.state === 'mastered') || (coEntry && coEntry.state === 'mastered')) return 'mastered';
  if ((entry && entry.due && entry.due <= today) || (coEntry && coEntry.due && coEntry.due <= today && coEntry.state !== 'mastered')) return 'review';
  if (entry || coEntry || read) return 'learning';
  return 'new';
}
function knowStateLabel(st) {
  return { new: '未学', learning: '学习中', review: '待复测', mastered: '已掌握' }[st] || '未学';
}
function knowStateTag(st) {
  const cls = st === 'mastered' ? 'green' : st === 'review' ? 'red' : st === 'learning' ? 'gold' : '';
  return '<span class="tag ' + cls + ' know-state">' + knowStateLabel(st) + '</span>';
}
function knowFilterSections(sections, filter, query) {
  const q = String(query || '').trim().toLowerCase();
  const toks = q.split(/\s+/).filter(Boolean);
  return sections.filter((sec) => {
    if (filter && filter !== 'all' && knowState(sec) !== filter) return false;
    if (!toks.length) return true;
    const t = knowText(sec);
    return toks.every((k) => t.indexOf(k) >= 0);
  });
}
/* 立刻判断一题：概念对题优先（变体轮换），其次本章题库确定性抽一题 */
function knowPickQuiz(sec) {
  const data = knowCoachData(sec);
  const entry = knowCoachStore()[String(sec.id)] || {};
  if (data.pair && data.pair.qs && data.pair.qs.length) {
    const qi = Math.abs(hashStr(String(sec.id)) + (entry.wrong || 0)) % data.pair.qs.length;
    const q = data.pair.qs[qi];
    return { source: 'pair', pairId: data.pair.id, conceptId: data.concept ? data.concept.id : null, qIndex: qi, qid: null, q: q, why: q.why, picked: null };
  }
  const cid = (typeof guideTargetChapterId === 'function') ? guideTargetChapterId(sec) : null;
  let pool = cid && typeof CH_QS !== 'undefined' ? (CH_QS.get(cid) || []) : [];
  if (!pool.length && typeof QUESTIONS !== 'undefined') {
    const kw = String(sec.title || '').replace(/^\d+(\.\d+)?\s*/, '').slice(0, 6);
    pool = QUESTIONS.filter((q) => kw && String(q.q || '').indexOf(kw) >= 0);
  }
  if (!pool.length) return null;
  // 优先与概念匹配的题，其次确定性抽题（同一考点每次进来是同一题，答错后换下一道）
  let candidates = pool;
  if (data.concept && typeof coachMatchConcepts === 'function') {
    const hit = pool.filter((q) => { const m = coachMatchConcepts(q, 1)[0]; return m && m.id === data.concept.id; });
    if (hit.length) candidates = hit;
  }
  const q = candidates[Math.abs(hashStr(String(sec.id)) + (entry.wrong || 0)) % candidates.length];
  return { source: 'bank', pairId: null, conceptId: data.concept ? data.concept.id : null, qIndex: 0, qid: q.id, q: q, why: null, picked: null };
}
function knowQuizRestore(sec) {
  const saved = knowUI.quiz;
  if (saved && saved.sectionId === String(sec.id) && saved.q) return saved;
  const posQuiz = dojoPos().know.quiz;
  if (posQuiz && knowUI.sectionId === String(sec.id)) {
    if (posQuiz.source === 'pair' && posQuiz.pairId && typeof COACH_PAIR_BY_ID !== 'undefined') {
      const pair = COACH_PAIR_BY_ID.get(posQuiz.pairId);
      if (pair && pair.qs[posQuiz.qIndex]) {
        return { source: 'pair', pairId: pair.id, conceptId: posQuiz.conceptId, qIndex: posQuiz.qIndex, qid: null, q: pair.qs[posQuiz.qIndex], why: pair.qs[posQuiz.qIndex].why, picked: posQuiz.picked, sectionId: String(sec.id) };
      }
    }
    if (posQuiz.source === 'bank' && posQuiz.qid != null && typeof QUESTION_BY_ID !== 'undefined' && QUESTION_BY_ID.has(posQuiz.qid)) {
      const q = QUESTION_BY_ID.get(posQuiz.qid);
      return { source: 'bank', pairId: null, conceptId: posQuiz.conceptId, qIndex: 0, qid: q.id, q: q, why: null, picked: posQuiz.picked, sectionId: String(sec.id) };
    }
  }
  const picked = knowPickQuiz(sec);
  if (picked) picked.sectionId = String(sec.id);
  return picked;
}
function knowQuizHTML(sec) {
  const quiz = knowQuizRestore(sec);
  knowUI.quiz = quiz;
  if (!quiz) {
    return '<div class="know-coach-box"><h4>' + icon('target') + ' 立刻判断一题</h4><p class="coach-teach">这个考点暂时没有配套判断题。先读要点和钩子；这类计算型考点去「计算演武」专题里动手算一遍，比看更记得牢。</p></div>';
  }
  const q = quiz.q;
  const answered = quiz.picked != null;
  const opts = q.o.map((text, i) => {
    let cls = 'option'; let mark = '';
    if (answered) {
      if (i === q.a) { cls += ' correct'; mark = '<span class="opt-mark">' + icon('check') + ' 正确答案</span>'; }
      else if (i === quiz.picked) { cls += ' wrong'; mark = '<span class="opt-mark" style="color:#9a3026">' + icon('x') + ' 你的选择</span>'; }
      else cls += ' dim';
    }
    return '<button class="' + cls + '" data-act="know-answer" data-idx="' + i + '"' + (answered ? ' disabled' : '') + '><span class="letter">' + (LETTERS[i] || (i + 1)) + '</span><span class="opt-text">' + esc(text) + '</span>' + mark + '</button>';
  }).join('');
  let foot = '';
  if (answered) {
    const correct = quiz.picked === q.a;
    const entry = knowCoachStore()[String(sec.id)] || {};
    foot = '<div class="know-quiz-result ' + (correct ? 'ok' : 'bad') + '"><b>' + (correct ? '答对了' : '错得值，这正是考试的坑') + '</b>' +
      (quiz.source === 'pair'
        ? '<p class="coach-teach">' + esc(quiz.why || '') + '</p>'
        : (typeof coachExplainHTML === 'function' ? coachExplainHTML(q, quiz.picked) : '<p class="coach-teach">' + esc(q.e || '') + '</p>')) +
      '<p class="coach-note">' + (correct
        ? '这个考点已记为学习中，到期会用变体题再确认一次。'
        : '已进 1/3/7 天复测队列' + (entry.due ? '，下次复测 ' + esc(entry.due) : '') + '。记住区别，点「下一个考点」继续，不用回列表翻页。') + '</p>' +
      '<div class="coach-actions"><button class="btn btn-paper btn-sm" data-act="know-quiz-again">换一道判断题</button></div></div>';
  }
  return '<div class="know-coach-box" data-resume-anchor="know-quiz"><h4>' + icon('target') + ' 立刻判断一题' +
    '<span class="tag" style="margin-left:8px">' + (quiz.source === 'pair' ? '概念对判断题' : '本章真题') + '</span></h4>' +
    '<div class="qtext know-qtext">' + esc(q.q) + '</div><div class="options">' + opts + '</div>' + foot + '</div>';
}
function knowAnswer(idx) {
  const sec = knowSectionById(knowUI.sectionId);
  if (!sec) return;
  const quiz = knowQuizRestore(sec);
  if (!quiz || quiz.picked != null || idx < 0 || idx >= quiz.q.o.length) return;
  quiz.picked = idx;
  knowUI.quiz = quiz;
  const correct = idx === quiz.q.a;
  const store = knowCoachStore();
  const today = typeof coachToday === 'function' ? coachToday() : todayKey();
  const prev = store[String(sec.id)] || null;
  store[String(sec.id)] = (typeof coachSchedule === 'function')
    ? coachSchedule(prev, correct, today)
    : { state: correct ? 'learning' : 'review', stage: 0, due: correct ? null : today, wrong: correct ? 0 : 1, right: correct ? 1 : 0, last: today };
  if (correct && (!prev || !prev.due) && store[String(sec.id)].state === 'learning') {
    // 首次答对也排一次到期确认，避免“看过=学会”的错觉
    store[String(sec.id)].stage = 1;
    store[String(sec.id)].due = typeof coachAddDays === 'function' ? coachAddDays(today, 3) : today;
  }
  // 复用概念复测队列：概念对题记到概念上；真题走 coachRecordAnswer
  try {
    if (quiz.source === 'bank' && typeof coachRecordAnswer === 'function') coachRecordAnswer(quiz.q, correct);
    else if (quiz.conceptId && typeof COACH_BY_ID !== 'undefined' && COACH_BY_ID.has(quiz.conceptId) && typeof coachEnsure === 'function') {
      const co = coachEnsure();
      if (!correct) co.concepts[quiz.conceptId] = coachSchedule(co.concepts[quiz.conceptId], false, today);
      else if (co.concepts[quiz.conceptId] && co.concepts[quiz.conceptId].due) co.concepts[quiz.conceptId] = coachSchedule(co.concepts[quiz.conceptId], true, today);
    }
  } catch (e) { /* 复测记录失败不影响答题 */ }
  if (typeof sfx === 'function') sfx(correct ? 'correct' : 'wrong');
  dojoSavePos();
  persist();
  render();
  const el = document.querySelector('[data-resume-anchor="know-quiz"]');
  if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center', behavior: 'instant' });
}
function knowQuizAgain() {
  const sec = knowSectionById(knowUI.sectionId);
  if (!sec) return;
  const store = knowCoachStore();
  const entry = store[String(sec.id)] || { state: 'learning', stage: 0, due: null, wrong: 0, right: 0 };
  entry.wrong = (entry.wrong || 0) + 1; // 借 wrong 计数轮换题目，不改变掌握状态
  store[String(sec.id)] = entry;
  knowUI.quiz = null;
  dojoPos().know.quiz = null;
  persist();
  render();
  const el = document.querySelector('[data-resume-anchor="know-quiz"]');
  if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center', behavior: 'instant' });
}
function knowMarkRead(sec) {
  if (!sec) return;
  const store = knowCoachStore();
  if (!store[String(sec.id)]) {
    const today = typeof coachToday === 'function' ? coachToday() : todayKey();
    store[String(sec.id)] = { state: 'learning', stage: 0, due: null, wrong: 0, right: 0, last: today };
    persist();
  }
}

function knowTabHTML() {
  if (knowUI.sectionId) return knowDetailHTML();
  const data = knowData();
  if (!data.sections.length) {
    return '<div class="panel empty-state" style="padding:30px"><div><b>知识锦囊整理中</b></div><div class="muted" style="margin-top:6px">正在从《综合知识》一本通里整理高频考点、记忆口诀与易错点。</div></div>';
  }
  const q = String(knowUI.query || '').trim();
  const filter = knowUI.filter || 'all';
  const matched = knowFilterSections(data.sections, filter, q);
  const counts = { all: data.sections.length, new: 0, learning: 0, review: 0, mastered: 0 };
  data.sections.forEach((sec) => { counts[knowState(sec)]++; });
  const groups = [];
  const seen = {};
  matched.forEach((sec) => {
    const g = sec.group || '综合知识';
    if (!seen[g]) { seen[g] = { name: g, items: [] }; groups.push(seen[g]); }
    seen[g].items.push(sec);
  });
  const filterRow = '<div class="know-filterrow">' + [
    ['all', '全部'], ['new', '未学'], ['learning', '学习中'], ['review', '待复测'], ['mastered', '已掌握']
  ].map((f) => '<button class="qf-chip ' + (filter === f[0] ? 'active' : '') + '" data-act="know-filter" data-filter="' + f[0] + '">' + f[1] + ' <b>' + counts[f[0]] + '</b></button>').join('') + '</div>';
  const searchRow = '<div class="itto-searchrow know-searchrow">' +
    '<input id="know-search" class="dojo-input" type="search" placeholder="搜考点，如：挣值、风险、合同、WBS" value="' + esc(q) + '" autocomplete="off">' +
    '<button class="btn btn-paper btn-sm" data-act="know-search">搜索</button>' +
    (q ? '<button class="btn btn-ghost btn-sm" data-act="know-clear">清空</button>' : '') +
    '</div>' + filterRow +
    ((q || filter !== 'all') ? '<div class="know-searchinfo muted">共 ' + data.sections.length + ' 个考点 · 当前显示 ' + matched.length + ' 个' + (q ? ' · 关键词「' + esc(q) + '」' : '') + '（搜索和筛选会被记住，离开再回来还在）</div>' : '');
  const lastId = dojoPos().know.sectionId;
  const body = groups.length ? groups.map((g) => '<div class="dojo-group"><div class="dojo-group-title">' + esc(g.name) + ' <span class="muted" style="font-weight:400;font-size:12px">' + g.items.length + ' 个考点</span></div><div class="dojo-grid">' +
    g.items.map((sec) => {
      const st = knowState(sec);
      const isLast = lastId === String(sec.id);
      return '<button class="panel dojo-topic' + (isLast ? ' is-last' : '') + '" data-act="know-open" data-id="' + esc(String(sec.id)) + '" data-resume-anchor="know-' + esc(String(sec.id)) + '">' +
        '<span class="dt-icon">' + icon('book') + '</span>' +
        '<span class="dt-main"><span class="dt-title">' + esc(sec.title) + '</span>' +
        '<span class="dt-sub">' + esc(sec.summary || '') + '</span>' +
        '<span class="dt-meta">' + (isLast ? '<span class="tag gold">上次学到这里</span>' : '') + knowStateTag(st) + starsHTML(sec.star || 3) + ((sec.mnemonics && sec.mnemonics.length) ? '<span class="tag gold">口诀 ' + sec.mnemonics.length + '</span>' : '') + ((sec.points && sec.points.length) ? '<span class="tag">要点 ' + sec.points.length + '</span>' : '') + '</span></span>' +
        '</button>';
    }).join('') + '</div></div>').join('') :
    '<div class="panel empty-state" style="padding:30px"><div><b>这个筛选下没有考点</b></div><div class="muted" style="margin-top:6px">换个状态或关键词试试；待复测为空是好事，说明到期错题都清完了。</div></div>';
  return '<div class="dojo-hero panel"><div class="dh-icon">' + icon('book') + '</div><div><div class="dh-eyebrow">知识锦囊 · 陪练版</div><div class="dh-title">一个考点一张陪练卡：场景、易混、钩子、立刻判断</div><div class="dh-text">不再只是要点清单。点开任意考点：先用一句话说清它解决什么问题，放到你的游戏项目里，再讲和谁最容易混、怎么记，最后立刻做一道判断题——答错进复测队列，答对排到期确认。学完点「下一个考点」连续走，不用回列表翻页。</div>' +
    (data.intro ? '<div class="dh-text" style="margin-top:8px;opacity:.86">' + multiLine(data.intro) + '</div>' : '') +
    '<div class="dh-meta"><span class="tag gold">' + data.sections.length + ' 个考点</span><span class="tag">已掌握 ' + counts.mastered + '</span><span class="tag">待复测 ' + counts.review + '</span><span class="tag">未学 ' + counts.new + '</span></div></div></div>' +
    searchRow + body;
}
function knowDetailHTML() {
  const sec = knowSectionById(knowUI.sectionId);
  if (!sec) { knowUI.sectionId = null; return knowTabHTML(); }
  const data = knowData();
  const idx = data.sections.findIndex((x) => String(x.id) === String(sec.id));
  const prev = idx > 0 ? data.sections[idx - 1] : null;
  const next = idx >= 0 && idx < data.sections.length - 1 ? data.sections[idx + 1] : null;
  const cd = knowCoachData(sec);
  const st = knowState(sec);
  const entry = knowCoachStore()[String(sec.id)] || null;
  const mn = (sec.mnemonics || []).map((m) => '<li>' + multiLine(m) + '</li>').join('');
  const traps = (sec.traps || []).map((m) => '<li>' + multiLine(m) + '</li>').join('');
  const kpCid = (typeof guideTargetChapterId === 'function') ? guideTargetChapterId(sec) : null;
  return '<div class="dojo-crumbs" data-resume-anchor="know-' + esc(String(sec.id)) + '"><button class="btn btn-ghost btn-sm" data-act="dojo-list" data-tab="know">' + icon('arrowLeft') + ' 返回锦囊目录</button>' + starsHTML(sec.star || 3) + knowStateTag(st) +
      (entry && entry.due && st !== 'mastered' ? '<span class="tag">下次复测 ' + esc(entry.due) + '</span>' : '') +
      (sec.sourcePage ? '<span class="muted" style="font-size:12px">资料 P' + esc(sec.sourcePage) + '</span>' : '') + '</div>' +
    (knowUI.resumed ? '<div class="dojo-resume-bar in-detail">' + icon('target') + '<span>上次学到这里：<b>' + esc(sec.group || '') + ' · ' + esc(sec.title) + '</b>，接着往下看就行，不用重新翻。</span></div>' : '') +
    '<div class="dojo-topic-head"><h2 class="dojo-title">' + esc(sec.title) + '</h2>' +
      '<p class="dojo-essence"><b>一句话：</b>' + esc(cd.one) + '</p></div>' +
    '<div class="know-coach-box"><h4>' + icon('sparkles') + ' 放到你的项目里</h4><p class="coach-teach">' + esc(cd.scene) + '</p></div>' +
    (cd.causal && typeof coachCausalHTML === 'function'
      ? '<div class="know-coach-box">' + coachCausalHTML(cd.causal.name, false) + '</div>'
      : '<div class="know-coach-box"><h4>' + icon('target') + ' 为什么是这样</h4><p class="coach-teach">这个考点还没有配套的因果链讲解（已填充范围/整合及进度、成本、质量、风险高频过程）。先抓一句话和场景，把它放到你的项目里想清“不做会怎样、输入缺了哪步做不了”，再做下面的判断题；要点细节看核心考点，不硬编。</p></div>') +
    '<div class="know-coach-box warn"><h4>' + icon('warning') + ' 和谁最容易混</h4><p class="coach-teach">' + esc(cd.confuse) + '</p></div>' +
    '<div class="know-coach-box gold"><h4>' + icon('book') + ' 记忆钩子</h4><p class="coach-hook">' + esc(cd.hook) + '</p>' +
      (mn ? '<ul class="know-mn">' + mn + '</ul>' : '') + '</div>' +
    (sec.points && sec.points.length ? '<div class="dojo-pitfalls know-box"><h4>' + icon('book') + ' 核心考点（原要点）</h4>' + knowPointsHTML(sec.points) + '</div>' : '') +
    (traps ? '<div class="dojo-pitfalls know-box red"><h4>' + icon('warning') + ' 易错提醒</h4><ul>' + traps + '</ul></div>' : '') +
    knowQuizHTML(sec) +
    '<div class="dojo-footbar know-flowbar">' +
      '<button class="btn btn-paper btn-sm" data-act="know-nav" data-id="' + (prev ? esc(String(prev.id)) : '') + '"' + (prev ? '' : ' disabled') + '>' + icon('arrowLeft') + ' 上一个</button>' +
      (kpCid ? '<button class="btn btn-paper btn-sm" data-act="know-practice" data-cid="' + esc(String(kpCid)) + '">' + icon('target') + ' 练本章 5 题</button>' : '') +
      '<button class="btn btn-paper btn-sm" data-act="guide-read">' + icon('check') + ' 我读懂了</button>' +
      '<span class="spacer"></span>' +
      '<button class="btn btn-primary" data-act="know-nav" data-id="' + (next ? esc(String(next.id)) : '') + '"' + (next ? '' : ' disabled') + '>' +
        (next ? '下一个考点：' + esc(next.title) : '已是最后一个考点') + ' ' + icon('arrowRight') + '</button>' +
    '</div>' +
    '<p class="muted" style="font-size:12px;margin-top:8px">第 ' + (idx + 1) + ' / ' + data.sections.length + ' 个考点 · 离开再回来会直接回到这里，判断题和作答状态也会保留。</p>';
}
function knowOpen(id) {
  const pos = dojoPos();
  const same = pos.know.sectionId === String(id);
  knowUI.sectionId = String(id);
  knowUI.resumed = same;
  if (!same) knowUI.quiz = null;
  dojoTab = 'know';
  dojoSavePos();
  dojoQueueScroll(same ? (pos.know.scrollY || 0) : 0, 'know-' + String(id));
  render();
}
function knowNav(id) {
  if (!id) return;
  knowUI.sectionId = String(id);
  knowUI.quiz = null;
  knowUI.resumed = false;
  dojoPos().know.quiz = null;
  dojoTab = 'know';
  dojoSavePos();
  render(); scrollTop();
}
function knowSearch() {
  const el = document.getElementById('know-search');
  knowUI.query = el ? String(el.value || '').trim() : '';
  knowUI.sectionId = null;
  knowUI.quiz = null;
  dojoSavePos();
  render();
  if (knowUI.query) { const info = document.querySelector('.know-searchinfo'); if (info && info.scrollIntoView) info.scrollIntoView({ block: 'center' }); }
}
function knowClear() { knowUI.query = ''; knowUI.sectionId = null; knowUI.quiz = null; dojoSavePos(); render(); scrollTop(); }
function knowFilter(f) {
  if (['all', 'new', 'learning', 'review', 'mastered'].indexOf(f) < 0) f = 'all';
  knowUI.filter = f;
  knowUI.sectionId = null;
  dojoSavePos();
  render();
}



/* ================= 十大管理 ITTO 图谱 ================= */
function ittoRaw() {
  const d = window.GA_ITTO;
  return (d && Array.isArray(d.areas)) ? d : { areas: [], source: '', note: '' };
}
function ittoNorm(s) {
  return ittoParse(s).base;
}
function ittoParse(s) {
  let rest = String(s == null ? '' : s).trim();
  let upd = false;
  const groups = [];
  let mm;
  while (rest) {
    const last = rest.slice(-1);
    if (last !== ')' && last !== '）') break;
    let depth = 0, open = -1;
    for (let i = rest.length - 1; i >= 0; i--) {
      const ch = rest[i];
      if (ch === ')' || ch === '）') depth++;
      else if (ch === '(' || ch === '（') { depth--; if (depth === 0) { open = i; break; } }
    }
    if (open <= 0) break;
    groups.unshift(rest.slice(open + 1, rest.length - 1).trim());
    rest = rest.slice(0, open).trim();
  }
  const subs = [];
  groups.forEach((g) => {
    if (/^更新/.test(g)) upd = true;
    const t = g.replace(/^更新\s*[；;、，,]?\s*/, '').trim();
    if (t) t.split(/[、，,;；\/]+/).forEach((x) => { const v = x.trim(); if (v && subs.indexOf(v) < 0) subs.push(v); });
  });
  return { base: rest, subs: subs, upd: upd };
}
function ittoDetailRaw() {
  const d = window.GA_ITTO_DETAIL;
  return (d && typeof d === 'object') ? d : null;
}
function ittoProcItems(proc) {
  const d = ittoDetailRaw();
  const rec = d ? d[proc.name] : null;
  if (rec && Array.isArray(rec.inputs) && Array.isArray(rec.tools) && Array.isArray(rec.outputs)) {
    return { inputs: rec.inputs, tools: rec.tools, outputs: rec.outputs };
  }
  return { inputs: proc.inputs || [], tools: proc.tools || [], outputs: proc.outputs || [] };
}
function ittoDefs() {
  const d = window.GA_ITTO_DEFS;
  return (d && typeof d === 'object') ? d : {};
}
function ittoDef(name) {
  const defs = ittoDefs();
  const pick = (k) => (k && typeof defs[k] === 'string' && defs[k].trim()) ? defs[k].trim() : '';
  let hit = pick(name);
  if (hit) return hit;
  const parsed = ittoParse(name);
  hit = pick(parsed.base);
  if (hit) return hit;
  for (let i = 0; i < parsed.subs.length; i++) {
    hit = pick(ittoParse(parsed.subs[i]).base);
    if (hit) return hit;
  }
  return '';
}
function ittoWhyRaw() {
  const d = window.GA_ITTO_WHY;
  return (d && typeof d === 'object') ? d : {};
}
function ittoWhyProc(name) {
  const d = ittoWhyRaw();
  const rec = d[name];
  return (rec && typeof rec === 'object') ? rec : null;
}
function ittoProcByName(name) {
  const idx = ittoIndex();
  for (let i = 0; i < idx.procOrder.length; i++) {
    const p = idx.procById[idx.procOrder[i]];
    if (p && p.name === name) return p;
  }
  return null;
}
function ittoWhyLookup(procName, role, itemName) {
  const rec = ittoWhyProc(procName);
  if (!rec) return '';
  const bucket = role === 'tool' ? rec.tools : (role === 'in' ? rec.inputs : rec.outputs);
  if (!bucket || typeof bucket !== 'object') return '';
  const raw = String(itemName == null ? '' : itemName).trim();
  const parsed = ittoParse(raw);
  const base = parsed.base || raw;
  const tries = [raw, base].concat(parsed.subs.map((x) => ittoParse(x).base));
  for (let i = 0; i < tries.length; i++) {
    const v = bucket[tries[i]];
    if (typeof v === 'string' && v.trim()) return v.trim();
  }
  // 子项归属到父级条目：例如“干系人分析”是“数据分析”的子项，用父级条目的“为什么”
  const proc = ittoProcByName(procName);
  if (proc) {
    const items = ittoProcItems(proc);
    const list = role === 'tool' ? items.tools : (role === 'in' ? items.inputs : items.outputs);
    for (let i = 0; i < list.length; i++) {
      const pi = ittoParse(list[i]);
      const hit = pi.subs.some((x) => {
        const sb = ittoParse(x).base || x;
        return sb === base || sb === raw || sb.indexOf(base) === 0 || base.indexOf(sb) === 0;
      });
      if (hit && typeof bucket[pi.base] === 'string' && bucket[pi.base].trim()) return bucket[pi.base].trim();
    }
  }
  return '';
}
function ittoBaseList(names) {
  const out = [];
  (names || []).forEach((n) => {
    const b = ittoParse(n).base;
    if (b && out.indexOf(b) < 0) out.push(b);
  });
  return out;
}
function ittoIndex() {
  if (_ittoIdx) return _ittoIdx;
  const raw = ittoRaw();
  const idx = { areas: raw.areas, areaById: {}, procById: {}, procOrder: [], byKey: {}, searchItems: [] };
  raw.areas.forEach((a) => {
    idx.areaById[a.id] = a;
    a.processes.forEach((p) => {
      idx.procById[p.id] = p;
      p.areaId = a.id;
      idx.procOrder.push(p.id);
    });
  });
  function addFile(name, role, pid) {
    const p = ittoParse(name);
    if (!p.base) return;
    const targets = [p.base].concat(p.subs);
    targets.forEach((nm) => {
      const key = 'f:' + nm;
      if (!idx.byKey[key]) idx.byKey[key] = { key: key, name: nm, ins: [], outs: [] };
      const list = role === 'in' ? idx.byKey[key].ins : idx.byKey[key].outs;
      if (list.indexOf(pid) < 0) list.push(pid);
    });
  }
  function addTool(name, pid) {
    const p = ittoParse(name);
    if (!p.base) return;
    const targets = [p.base].concat(p.subs);
    targets.forEach((nm) => {
      const key = 't:' + nm;
      if (!idx.byKey[key]) idx.byKey[key] = { key: key, name: nm, tools: [] };
      if (idx.byKey[key].tools.indexOf(pid) < 0) idx.byKey[key].tools.push(pid);
    });
  }
  raw.areas.forEach((a) => {
    a.processes.forEach((p) => {
      const items = ittoProcItems(p);
      (items.inputs || []).forEach((n) => addFile(n, 'in', p.id));
      (items.tools || []).forEach((n) => addTool(n, p.id));
      (items.outputs || []).forEach((n) => addFile(n, 'out', p.id));
    });
  });
  Object.keys(idx.byKey).forEach((k) => idx.searchItems.push(idx.byKey[k]));
  _ittoIdx = idx;
  return idx;
}
function ittoRelated(name, role) {
  const idx = ittoIndex();
  const raw = String(name == null ? '' : name).trim();
  const base = ittoParse(raw).base || raw;
  const prefix = role === 'tool' ? 't:' : 'f:';
  const tries = role === 'tool' ? [raw, base] : [ittoNorm(raw), base, raw];
  for (let i = 0; i < tries.length; i++) {
    const k = prefix + tries[i];
    if (idx.byKey[k]) return idx.byKey[k];
  }
  return { key: prefix + base, name: ittoNormalName(raw), ins: [], outs: [], tools: [] };
}
function ittoNormalName(name) { return String(name == null ? '' : name).trim(); }
function ittoGroupLabel(g) { return g === '计划' ? '规划' : g; }
function ittoSeen() {
  const d = dojoEnsureSave();
  if (!d.itto.seen || typeof d.itto.seen !== 'object') d.itto.seen = {};
  return d.itto.seen;
}
function ittoScrollArea() {
  const el = document.getElementById('itto-area');
  if (!el) { scrollTop(); return; }
  const y = el.getBoundingClientRect().top + window.scrollY - 72;
  try { window.scrollTo({ top: y, behavior: 'instant' }); }
  catch (e) { try { window.scrollTo(0, y); } catch (e2) { /* noop */ } }
}
function ittoArea(areaId) {
  const idx = ittoIndex();
  const a = idx.areaById[areaId];
  if (!a) return;
  ittoUI.areaId = a.id;
  const pos = dojoPos();
  const savedProc = idx.procById[pos.itto.pid];
  if (savedProc && savedProc.areaId === a.id) ittoOpen(savedProc.id, false);
  else if (a.processes[0]) ittoOpen(a.processes[0].id, false);
}
function ittoOpen(pid, keepScroll) {
  const idx = ittoIndex();
  const p = idx.procById[pid];
  if (!p) return;
  const seen = ittoSeen();
  if (!seen[pid]) { seen[pid] = 1; persist(); }
  ittoUI.areaId = p.areaId;
  ittoUI.pid = pid;
  ui.modal = null;
  dojoTab = 'itto'; dojoSavePos();
  render();
  if (!keepScroll) ittoScrollArea();
}
function ittoItem(name, role) {
  ui.modal = { type: 'itto-assoc', item: String(name == null ? '' : name), role: role === 'tool' ? 'tool' : (role === 'out' ? 'out' : 'in') };
  renderModal();
}
function ittoSearch() {
  const el = document.getElementById('itto-search');
  ittoUI.query = el ? String(el.value || '').trim() : '';
  dojoSavePos();
  render();
}
function ittoClearSearch() { ittoUI.query = ''; dojoSavePos(); render(); }

function ittoMapHTML(idx) {
  const areas = idx.areas;
  const n = areas.length || 1;
  const CX = 380, CY = 255;
  let lines = '', nodes = '';
  areas.forEach((a, i) => {
    const ang = (-90 + i * 360 / n) * Math.PI / 180;
    const x = CX + 292 * Math.cos(ang), y = CY + 196 * Math.sin(ang);
    lines += '<line class="im-line" x1="' + CX + '" y1="' + CY + '" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '"/>';
    nodes += '<g class="im-node' + (ittoUI.areaId === a.id ? ' on' : '') + '" data-act="itto-area" data-area="' + a.id + '" transform="translate(' + x.toFixed(1) + ',' + y.toFixed(1) + ')" role="button" tabindex="0">' +
      '<rect x="-68" y="-25" width="136" height="50" rx="15" style="--accent:' + a.color + '"/>' +
      '<circle cx="-48" cy="0" r="13" fill="' + a.color + '"/>' +
      '<text class="im-glyph" x="-48" y="4.5">' + esc(a.glyph) + '</text>' +
      '<text class="im-name" x="-30" y="-2">' + esc(a.short) + '管理</text>' +
      '<text class="im-count" x="-30" y="14">' + a.processes.length + ' 个过程</text>' +
      '</g>';
  });
  const svg = '<svg class="itto-map" viewBox="0 0 760 510" role="img" aria-label="十大管理关系图">' + lines +
    '<circle class="im-root" cx="' + CX + '" cy="' + CY + '" r="56"/>' +
    '<text class="im-root-t1" x="' + CX + '" y="' + (CY - 4) + '">十大管理</text>' +
    '<text class="im-root-t2" x="' + CX + '" y="' + (CY + 17) + '">49 个过程 · 点领域</text>' + nodes + '</svg>';
  const mob = '<div class="itto-map-mobile">' + areas.map((a) =>
    '<button class="itto-mnode' + (ittoUI.areaId === a.id ? ' on' : '') + '" data-act="itto-area" data-area="' + a.id + '">' +
    '<span class="im-dot" style="background:' + a.color + '">' + esc(a.glyph) + '</span><b>' + esc(a.short) + '管理</b><small>' + a.processes.length + ' 过程</small></button>').join('') + '</div>';
  return '<div class="itto-map-wrap">' + svg + mob + '</div>';
}
function ittoSearchResultsHTML(idx) {
  const q = String(ittoUI.query || '').trim().toLowerCase();
  if (!q) return '';
  const procs = [];
  idx.areas.forEach((a) => a.processes.forEach((p) => {
    if (p.name.toLowerCase().indexOf(q) >= 0 || a.name.toLowerCase().indexOf(q) >= 0 || ittoGroupLabel(p.group).indexOf(q) >= 0) procs.push(p);
  }));
  const items = idx.searchItems.filter((b) => b.name.toLowerCase().indexOf(q) >= 0);
  const total = procs.length + items.length;
  if (!total) return '<div class="itto-results"><div class="itto-res-empty">没有找到匹配的过程、文件或工具，换个关键词试试。</div></div>';
  const procHTML = procs.slice(0, 14).map((p) => {
    const a = idx.areaById[p.areaId];
    return '<button class="itto-resbtn" data-act="itto-open" data-pid="' + p.id + '"><small>' + esc(a.short) + '管理 · ' + esc(ittoGroupLabel(p.group)) + '过程组</small><b>' + esc(p.name) + '</b></button>';
  }).join('');
  const itemHTML = items.slice(0, 20).map((b) => {
    const isTool = !!(b.tools && b.tools.length);
    const labels = [];
    if (isTool) labels.push('工具 ' + b.tools.length);
    if (b.ins && b.ins.length) labels.push('输入 ' + b.ins.length);
    if (b.outs && b.outs.length) labels.push('输出 ' + b.outs.length);
    return '<button class="itto-resbtn item" data-act="itto-item" data-item="' + esc(b.name) + '" data-role="' + (isTool ? 'tool' : 'in') + '"><small>' + labels.join(' · ') + '</small><b>' + esc(b.name) + '</b></button>';
  }).join('');
  return '<div class="itto-results"><div class="itto-res-head">搜索「' + esc(ittoUI.query) + '」：' + total + ' 条匹配 <button class="itto-clear" data-act="itto-clear">清空</button></div>' +
    (procHTML ? '<div class="itto-res-sub">过程（' + procs.length + '）</div><div class="itto-res-grid">' + procHTML + '</div>' : '') +
    (itemHTML ? '<div class="itto-res-sub">文件 / 工具（' + items.length + '）</div><div class="itto-res-grid">' + itemHTML + '</div>' : '') + '</div>';
}
function ittoFlowHTML(area, proc) {
  const order = ['启动', '计划', '执行', '监控', '收尾'];
  const groups = [];
  area.processes.forEach((p) => { if (groups.indexOf(p.group) < 0) groups.push(p.group); });
  groups.sort((a, b) => order.indexOf(a) - order.indexOf(b));
  const parts = groups.map((g) =>
    '<div class="itto-flow-group"><span class="ifg-name">' + esc(ittoGroupLabel(g)) + '过程组</span>' +
    area.processes.filter((p) => p.group === g).map((p) =>
      '<button class="itto-pchip' + (p.id === proc.id ? ' on' : '') + (dojoPos().itto.pid === p.id ? ' is-last' : '') + '" data-act="itto-open" data-pid="' + p.id + '">' + esc(p.name) + (dojoPos().itto.pid === p.id ? ' · 上次' : '') + '</button>').join('') + '</div>');
  return '<div class="itto-area-head"><span class="itto-area-glyph" style="background:' + area.color + '">' + esc(area.glyph) + '</span>' +
    '<h3>' + esc(area.name) + '</h3><span class="tag">' + area.processes.length + ' 个过程</span>' +
    '<span class="tag">' + esc(groups.map(ittoGroupLabel).join(' → ')) + '</span></div>' +
    '<div class="itto-flow">' + parts.join('<span class="itto-sep">→</span>') + '</div>';
}
function ittoChipsHTML(names, role, procName) {
  return (names || []).map((rawName) => {
    const p = ittoParse(rawName);
    if (!p.base) return '';
    const rel = ittoRelated(p.base, role);
    const why = ittoWhyLookup(procName, role, p.base);
    const whyLine = why ? '<div class="itto-why-line">' + esc(why) + '</div>' : '';
    let tip = '';
    if (role === 'tool') tip = '作为工具与技术出现在 ' + (rel.tools || []).length + ' 个过程';
    else if (role === 'in') tip = '由 ' + (rel.outs || []).length + ' 个过程产出，点击查看';
    else tip = '被 ' + (rel.ins || []).length + ' 个过程使用，点击查看';
    if (p.upd) tip += '（更新或新增）';
    const mDef = ittoDef(p.base);
    if (mDef) tip += ' ｜ 定义：' + mDef;
    if (why) tip += ' ｜ 为什么：' + why;
    const main = '<button class="itto-chip ' + role + '" data-act="itto-item" data-item="' + esc(p.base) + '" data-role="' + role + '" title="' + esc(tip) + '">' + esc(p.base) + '</button>';
    if (!p.subs.length) return '<div class="itto-chipblock">' + main + whyLine + '</div>';
    const subs = p.subs.map((s) => {
      const r = ittoRelated(s, role);
      const n = role === 'tool' ? (r.tools || []).length : (role === 'in' ? (r.ins || []).length : (r.outs || []).length);
      const st = role === 'tool' ? '作为工具与技术出现在 ' + n + ' 个过程' : (role === 'in' ? '作为输入出现在 ' + n + ' 个过程' : '作为输出出现在 ' + n + ' 个过程');
      const label = ittoParse(s).base || s;
      const sDef = ittoDef(s);
      const sTip = s + ' · ' + st + (sDef ? ' ｜ 定义：' + sDef : '');
      return '<button class="itto-subchip" data-act="itto-item" data-item="' + esc(s) + '" data-role="' + role + '" title="' + esc(sTip) + '">' + esc(label) + '</button>';
    }).join('');
    return '<div class="itto-chipblock">' + main + whyLine + '<div class="itto-subchips">' + subs + '</div></div>';
  }).join('');
}
function ittoProcChip(pid, idx) {
  const p = idx.procById[pid];
  if (!p) return '';
  const a = idx.areaById[p.areaId];
  return '<button class="irproc" data-act="itto-open" data-pid="' + pid + '" title="' + esc(a.name + ' · ' + ittoGroupLabel(p.group) + '过程组') + '">' + esc(p.name) + '</button>';
}
function ittoRouteRow(kind, name, idx) {
  const rel = ittoRelated(name, kind);
  const list = kind === 'out' ? (rel.ins || []) : (rel.outs || []);
  let html;
  if (!list.length) html = '<span class="irmuted">暂无其他过程引用</span>';
  else {
    html = list.slice(0, 5).map((pid) => ittoProcChip(pid, idx)).join('');
    if (list.length > 5) html += '<button class="irmore" data-act="itto-item" data-item="' + esc(name) + '" data-role="' + kind + '">等 ' + list.length + ' 个 · 查看全部</button>';
  }
  const tag = kind === 'out' ? '输出' : '输入';
  return '<div class="itto-route"><span class="irtag ir' + kind + '">' + tag + '</span>' +
    '<button class="iritem" data-act="itto-item" data-item="' + esc(name) + '" data-role="' + kind + '">' + esc(name) + '</button>' +
    '<span class="irarrow">' + (kind === 'out' ? '→ 用于' : '← 来自') + '</span><span class="irprocs">' + html + '</span></div>';
}
function ittoRoutesHTML(proc, idx) {
  const items = ittoProcItems(proc);
  const rows = [];
  ittoBaseList(items.inputs).forEach((n) => rows.push(ittoRouteRow('in', n, idx)));
  ittoBaseList(items.outputs).forEach((n) => rows.push(ittoRouteRow('out', n, idx)));
  if (!rows.length) return '';
  return '<details class="itto-routes" open><summary>' + icon('target') + ' 数据流向：输入从哪来、输出去哪了</summary>' + rows.join('') + '</details>';
}
function ittoDetailHTML(area, proc, idx) {
  const items = ittoProcItems(proc);
  const inList = ittoBaseList(items.inputs), toolList = ittoBaseList(items.tools), outList = ittoBaseList(items.outputs);
  const whyRec = ittoWhyProc(proc.name);
  const logicBlock = (whyRec && whyRec.logic)
    ? '<div class="itto-logic"><div class="itto-logic-title">' + icon('info') + ' 为什么这么串（输入 → 工具 → 输出）</div><p>' + esc(whyRec.logic) + '</p></div>'
    : '';
  return '<div class="itto-detail panel"><div class="itto-crumb">' + esc(area.name) + ' · ' + esc(ittoGroupLabel(proc.group)) + '过程组</div>' +
    '<h4>' + esc(proc.name) + '</h4>' + (proc.purpose ? '<p class="itto-purpose">' + esc(proc.purpose) + '</p>' : '') + logicBlock +
    '<div class="itto-grid">' +
      '<div class="itto-col"><h5>' + icon('arrowRight') + ' 输入 <span class="cnt">' + inList.length + '</span></h5><div class="itto-chips">' + ittoChipsHTML(items.inputs, 'in', proc.name) + '</div></div>' +
      '<div class="itto-col"><h5>' + icon('layers') + ' 工具与技术 <span class="cnt">' + toolList.length + '</span></h5><div class="itto-chips">' + ittoChipsHTML(items.tools, 'tool', proc.name) + '</div></div>' +
      '<div class="itto-col"><h5>' + icon('flag') + ' 输出 <span class="cnt">' + outList.length + '</span></h5><div class="itto-chips">' + ittoChipsHTML(items.outputs, 'out', proc.name) + '</div></div>' +
    '</div>' +
    '<div class="itto-tip">' + icon('info') + ' 每个条目下面的小字回答“为什么”：为什么需要它、用它做什么、产出它做什么用。点条目看它还在哪些过程出现；点过程名可跳转。</div>' +
    ittoRoutesHTML(proc, idx) + '</div>';
}
function ittoTabHTML() {
  dojoEnsureSave();
  const raw = ittoRaw();
  const idx = ittoIndex();
  if (!idx.areas.length) return '<div class="empty-state panel">十大管理 ITTO 数据尚未载入。</div>';
  const seen = ittoSeen();
  const seenN = idx.procOrder.filter((id) => seen[id]).length;
  const pct = Math.round(seenN * 100 / Math.max(1, idx.procOrder.length));
  let area = idx.areaById[ittoUI.areaId] || idx.areas[0];
  let proc = idx.procById[ittoUI.pid];
  if (!proc || proc.areaId !== area.id) proc = area.processes[0];
  return '<div class="dojo-hero panel"><div class="dh-icon">' + icon('target') + '</div><div class="itto-hero-copy">' +
    '<div class="dh-eyebrow">十大管理 · 过程与 ITTO</div>' +
    '<div class="dh-title">把 49 个过程的输入、输出和工具串起来看</div>' +
    '<div class="dh-text">' + esc(raw.source) + '</div>' +
    '<div class="dh-meta"><span class="tag gold">10 个管理领域</span><span class="tag">49 个过程</span><span class="tag">' + (ittoDetailRaw() ? '含子项明细' : '顶层 ITTO') + '</span><span class="tag">已看 ' + seenN + ' / ' + idx.procOrder.length + '</span></div>' +
    '<div class="itto-note">' + esc(raw.note) + '</div>' +
    '</div></div>' +
    '<div class="itto-progress"><div class="bar"><i style="width:' + pct + '%"></i></div><span>' + seenN + ' / ' + idx.procOrder.length + ' 个过程已看</span></div>' +
    ittoMapHTML(idx) +
    '<div class="itto-searchrow"><input id="itto-search" class="dojo-input" type="search" placeholder="搜过程 / 文件 / 工具，例如：风险登记册" value="' + esc(ittoUI.query || '') + '" autocomplete="off"><button class="btn btn-paper btn-sm" data-act="itto-search">搜索</button></div>' +
    ittoSearchResultsHTML(idx) +
    '<div class="itto-area" id="itto-area">' + ittoFlowHTML(area, proc) + ittoDetailHTML(area, proc, idx) + '</div>';
}
function ittoAssocHTML(m) {
  const idx = ittoIndex();
  const role = m.role === 'tool' ? 'tool' : 'in';
  const rel = ittoRelated(m.item, role);
  const group = (label, pids, whyRole) => {
    if (!pids || !pids.length) return '';
    return '<div class="ia-group"><div class="ia-head">' + label + ' <span class="ia-cnt">' + pids.length + ' 个过程</span></div><div class="ia-list">' +
      pids.map((pid) => {
        const p = idx.procById[pid];
        if (!p) return '';
        const a = idx.areaById[p.areaId];
        const why = ittoWhyLookup(p.name, whyRole, m.item);
        return '<button class="ia-proc" data-act="itto-open" data-pid="' + pid + '"><small>' + esc(a.name) + ' · ' + esc(ittoGroupLabel(p.group)) + '过程组</small>' +
          '<span class="ia-proc-name">' + esc(p.name) + '</span>' +
          (why ? '<span class="ia-why"><b>为什么</b>' + esc(why) + '</span>' : '') + '</button>';
      }).join('') + '</div></div>';
  };
  const def = ittoDef(m.item);
  let body = '<div class="ia-def"><div class="ia-def-label">定义</div><p>' + (def ? esc(def) : '暂无定义。') + '</p></div>';
  if (role === 'tool') body += group('作为工具与技术出现', rel.tools, 'tool');
  else body += group('作为输入出现', rel.ins, 'in') + group('作为输出出现', rel.outs, 'out');
  if (!body) body = '<div class="ia-empty">暂无其他过程引用这个条目。</div>';
  body += '<div class="ia-note">条目按基础名称归并（“（更新）”表示更新或新增）；子项可以单独点击查看关联；点击过程名会跳转到该过程的 ITTO 详情。</div>';
  return dialogHTML(esc(m.item), '十大管理 · 过程关联', '<div class="itto-assoc">' + body + '</div>',
    '<button class="btn btn-paper" data-act="close-modal">关闭</button>');
}

/* 续学捕获：滚动（节流）、输入草稿/搜索词、考程展开状态，离开即落盘 */
if (typeof window !== 'undefined' && window.addEventListener) {
  window.addEventListener('scroll', function () {
    if (typeof view === 'undefined' || view !== 'dojo') return;
    if (_dojoScrollTimer) return;
    _dojoScrollTimer = setTimeout(function () { _dojoScrollTimer = null; dojoCaptureScroll(); }, 250);
  }, { passive: true });
}
document.addEventListener('input', function (e) {
  if (typeof view === 'undefined' || view !== 'dojo' || !e.target) return;
  const id = e.target.id;
  if (id === 'calc-answer') { calcUI.input = e.target.value; dojoSavePos(); }
  else if (id === 'case-draft') { caseUI.draft = e.target.value; dojoSavePos(); }
  else if (id === 'thesis-outline') { thesisDraft = e.target.value; dojoSavePos(); }
  else if (id === 'know-search') { knowUI.query = String(e.target.value || '').trim(); dojoSavePos(); }
  else if (id === 'itto-search') { ittoUI.query = String(e.target.value || '').trim(); dojoSavePos(); }
});
document.addEventListener('toggle', function (e) {
  const el = e.target;
  if (!el || !el.classList || !el.classList.contains('step-card')) return;
  const open = [];
  document.querySelectorAll('.step-card').forEach(function (card) {
    if (card.open) open.push(Number(card.dataset.stepIdx || 0));
  });
  dojoPos().journey.openSteps = open;
  dojoSavePos();
}, true);

document.addEventListener('keydown', function (e) {
  if (!e || e.key !== 'Enter') return;
  if (view !== 'dojo') return;
  if (e.target && e.target.id === 'calc-answer' && !calcUI.revealed) {
    e.preventDefault();
    calcCheck();
  } else if (e.target && e.target.id === 'itto-search') {
    e.preventDefault();
    ittoSearch();
  } else if (e.target && e.target.id === 'know-search') {
    e.preventDefault();
    knowSearch();
  }
});


if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    dojoPos, dojoResumeLabel, dojoComputeLabel, dojoHasResume, dojoSavePos, dojoRestoreUI,
    knowMatchConcept, knowCoachData, knowState, knowFilterSections, knowPickQuiz,
    knowData, calcData, caseData, DOJO_TABS
  };
}

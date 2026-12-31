# 《高项远征》交付说明（v0.30 · 2026-12-31）

- 构建摘要：`sha256:8eca6c00089fc05a852750919627c45e9e2cfff63865fa614bc49df270d588d2`
- 合并说明：2026-12-25 已把远端主线新功能（陪练模式、演武堂续学定位与知识锦囊陪练化、教学因果链/组合题解析、云同步）并入本版；对应 Node 测试 `qa/dojo-test.cjs` 11 项、`qa/coach-test.cjs` 14/14、`qa/combo-test.cjs` 8 项、`qa/sync-test.cjs` 10 项全部通过。
- 项目目录：`/Users/mac/Documents/deepseek-harness/default-workspace/game-anything/ruankao-gaoxiang-game`
- 入口：`game/index.html`（纯静态、零依赖，数据都在 `game/data/`）

## 一、怎么玩

| 方式 | 地址 / 文件 | 说明 |
| --- | --- | --- |
| 官方临时预览 | http://127.0.0.1:61992/game/index.html | 本次 `ga next --preview` 生成的预览，**仅本机可访问**，依赖预览进程存活 |
| 线上（GitHub Pages） | https://yansixiao.github.io/ruankaoyuanzheng/ | 公开仓库，push main 后由 GitHub Actions 自动部署；本版本需 push 后生效 |
| 本机侍服 | http://127.0.0.1:31924/game/index.html | `ga serve`，本机可访问，依赖进程存活 |
| 直接打开 | `file:///Users/mac/Documents/deepseek-harness/default-workspace/game-anything/ruankao-gaoxiang-game/game/index.html` | 双击 `game/index.html` 即可，离线可玩，进度存本机浏览器 localStorage |
| 压缩包 | `dist/gaoxiang-yuanzheng-playable.zip` | 解压后打开里面的 `index.html` 也一样（进度从新浏览器存档开始） |

首次打开即进入首页，无欢迎页、无强制引导。顶栏/底部导航：**首页 · 修炼 · 演武 · 试炼 · 书院**。
- **顶栏新增全局搜索（v0.20）**：点顶栏放大镜打开搜索弹窗，一个输入框同时搜**题库**（题干/选项/解析/章名）、**知识锦囊**、**十大管理 ITTO**、**计算演武**、**案例擂台**、**论文工坊**，空格分词 AND；结果按来源分组带计数，点题目直接开题解弹窗，点考点/过程/专题/案例/论文直达对应页面；答题或考试进行中点非题目结果会提示先答完/交卷，避免丢进度。

- **首页**：**今日带学卡片（零基础 4 小步）**、每日一题（Game-Anything 状态机接口；**v0.18 也支持「收藏本题 / 已收藏（点击取消）」一键收藏，不改变答题状态**）、演武堂 7 张快捷卡、错题本/收藏夹入口、26 章章节地图、连续远征。
- **修炼**：总览（掌握/已答/正确率/错题/首领）、章节掌握、错题本、收藏夹、成就 12 项、练习记录；看题解、重练错题/收藏、收藏切换；**v0.21 错题本/收藏夹每题新增「重做」按钮**（单题直练、答对即移出错题本、总结页可「再来一次」）；**v0.22 题解弹窗新增「重做本题」**（错题本/收藏夹列表的「看题解」、全局搜索点题、知识点关联弹窗等任何题解弹窗底部都有主按钮「重做本题」，点一下直接 1 题直练；第21章专题提示等无题目的条目不会出现该按钮；练习进行中或考试中点击会提示先完成再重做，不打断当前作答）；**v0.19 错题本/收藏夹新增关键词搜索**（搜题干/选项/解析/章节名，空格分词 AND，可与章节 chip 叠加；显示「搜索「…」匹配 N 题」，重练按钮变「重练匹配 N 题」且只出匹配题，标题带关键词；无结果给空态并区分「清空搜索」/「显示全部章节」）；**v0.11 错题本/收藏夹按章节筛选**（带数量的章节 chip，筛选后「随机重练」只练本章；该章答对清空后自动回到「全部」）；**v0.12 练习记录新增「近 7 天学习趋势」**（7 天做题柱状图 + 周做题/答对/正确率/学习天数，含练习与考试记录，旧记录按天汇总）。
- **试炼**：每日一练（10 题 10 分钟，答对 6 题通过）、限时刷题（20 题 30 分钟，即时解析）、**全真模考（75 题 150 分钟，45 分通过；训练口径，非官方试卷）**、随堂小测（20 题 30 分钟，考试模式：交卷后看解析/答题卡/标记/暂离自动保存）、**v0.13 考试结果逐题解析回顾**（模考/小测交卷后可展开「错题与未答回顾」，逐题看题干、你的答案、正确答案与解析；刷新后可从试炼场「查看逐题解析」再进；**v0.14 新增「重做错题 N 题」**：把本次答错+未答题目拼成一场错题重练，答完可「再来一次」回到同一组题；**v0.15 新增「全部题目解析（N 题）· 含答对题目」**：结果页可展开看全部题目（答对也显示「答对」绿标、你的答案/正确答案/解析），全对时也能回看全部解析；**v0.23 考试交卷时未答题自动收入错题本**：确认交卷弹窗显示已答与未答数量并提示未答题将收入错题本，结果页提示「未答的 N 题已收入错题本，可点「重做错题」连未答一起练」，错题本里可直接重做/重练；未答题不计已答次数，只增加错题次数；**v0.28 考试页新增快捷键提示**（键盘 1-4 或 A-D 作答 · ← → 切换题目 · F 标记本题，手机端隐藏）与**最后 5 分钟/1 分钟提醒**（各弹一次 toast，5 分钟提醒未答数量，1 分钟提示到点自动交卷）；**v0.29 考试结果逐题可看题解**（结果页「错题与未答回顾」与「全部题目解析」每题都有「看题解」按钮，点开题解弹窗可看陪练解析、收藏本题、重做本题；答对题也可看题解；在题解弹窗里收藏不会折叠已展开的回顾）；**v0.30 历史考试记录可回看逐题解析**（试炼场「考试记录」每行新增「逐题解析」按钮，点开可回看该次考试的结果页、逐题回顾与全部解析，顶部标注「历史记录回看」；回看历史不改写「上次成绩」；v0.30 起每次考试都会保存完整逐题内容，较早只保存了成绩的记录会显示说明；旧记录仍可查看成绩与重做错题））、25 首领名录（10 题 3 心 8 血）、考试记录。
- **书院**：慧眼符/护心镜/还魂丹（铜钱购买）、音效/动效/**大字模式**开关、存档导出/导入、重置进度、题库来源。
- **演武**（本轮新增）：**考程、计算演武、案例擂台、论文工坊、知识锦囊、十大管理图谱** 六个标签，下方详述。
- 章节闯关：10 题 3 心即时解析；**v0.16 结算页「错题与未答回顾」逐题补上解析并列出全部题目（不再只列前 8 题，列表区域可滚动，手机也不截断）**；**v0.17 答题页底部新增「收藏本题 / 已收藏（点击取消）」按钮，作答前后都能一键把当前题钉进收藏夹，答完题不用再回错题本找**；**v0.18 首页每日一题同样支持「收藏本题 / 已收藏（点击取消）」一键收藏（不改变 GA 答题状态）**；首领战：10 题 3 心 8 血；全章刷题：本章全部题随机；章节错题重练：错题≤20 题。错题自动入错题本，答对移出；同题连续答对 2 次记为“掌握”。
- 答题支持键盘 1–4 / A–D、Enter 下一题；移动端有底部导航，390px 无横向溢出。

## 二、内容清单

| 模块 | 来源 | 数量 |
| --- | --- | --- |
| 综合知识题库 | m.zqs3.top 软考高项第 4 版题库（26 章） | **3779 条**：3778 道可作答单选（全部带解析）+ 第 21 章 1 条专题提示；4 选项 3770 题、5 选项 6 题、6 选项 2 题；超纲章 439 题全部收入 |
| 考程 | 官方来源核实（报告 `research/exam-process-2026.md`，访问日 2026-12-21） | 2026 安排、三科规则、报名/准考证/成绩/证书完整流程 8 步、来源 9 条 |
| 计算演武场 | 《5【高项计算】一本通+习题集 2026》PDF 366 页 | **26 个专题 / 94 道题**（例题 56 + 练习 38；数值题 77 + 文本题 17；公式 127 条、易错 138 条）；含工程经济学、运筹学、决策/估算、合同补充、进度计算（关键路径/时差/网络图/资源优化/赶工）、成本挣值（PV/EV/AC、EAC/ETC/VAC/TCPI、BAC） |
| 案例擂台 | 《6【高项案例】一本通+习题集 2026》PDF 259 页 | **14 章 / 39 道案例**（例题 23 + 习题 16）+ 4 类答题方法 27 条（找茬/分析/默写/备考误区） |
| 论文工坊 | 历年论文件结构 + 知识域/绩效域 | 摘要/正文/结尾结构、18 个选题框架（10 大知识域+8 绩效域）、提纲编辑保存、8 项交卷自检、字数建议（非官方） |
| 知识锦囊 | 《综合知识》一本通（2027 年·野人软考）扫描件 OCR：第 1 部分 P1—222 + 第 2 部分 P223—443 | **123 个考点 / 868 条要点 / 65 条口诀 / 341 条易错**，覆盖第 1—25 章（第 25 章为“课外知识 人工智能和十五五规划”）；第 2 部分 P443 前的附录（ITTO/CMMI 等）未做成考点卡；v0.8 补齐 2.1.1 计算机软硬件、17.6 监督干系人参与、22.3.2 数字化转型内容六项；**v0.9 支持关键词搜索**（按标题/章节/摘要/要点/口诀/易错点全文匹配，显示“共 123 个考点 · 关键词「x」匹配 N 个”，可一键清空，无结果有空态）；**v0.10 考点详情页可一键「练本章 5 题」**（按所属章节随机 5 题，答错进错题本，结算页可再来一次或返回演武堂） |
| 十大管理图谱 | 一本通第 2 部分附录一 ITTO（资料 P383—403）+ 第四版教材表（博客园躺柒/CSDN 交叉核对）；子项由子代理按 OCR + CSDN/PMBOK6 重建 | **10 个领域 / 49 个过程**；顶层 ITTO **667 条**（输入 239、工具 247、输出 181）；**子项 795 个**（输入 362、工具 212、输出 221），133 个条目带子项、49 个过程全部有子项；每个条目可点开跨过程关联弹窗，**弹窗顶部显示条目定义**（238 条定义：工具 150 + 文件/成果 88），弹窗里点过程名跳转；**过程详情有「为什么这么串」逻辑块（49 段），每个输入/工具/输出条目下有「为什么」小字（667 条），关联弹窗里每个过程下也有对应「为什么」**；支持搜索过程/文件/工具 |

## 三、本轮升级要点

1. **考程**（`game/data/exam.js`）：2026 年高项**只在上半年开考**，分 5 月 23 日、24 日两批机考；综合知识+案例分析上午连考共 240 分钟（综合 150/120 分钟），下午论文 120 分钟不得提前交卷；每科 45 分及格、**三科须一次通过**；截至 2026-12-21 **2027 年安排尚未发布**（信息核对日期已打在页面）；题量与论文字数**官方未公布**，页面与论文工坊均标注“非官方/建议”。
2. **计算演武场**：每个专题给“考情/本质→公式卡→易错点→题目（先自己算→检查答案→看思路步骤）”，数值题容差判对（首次答对 +5 阅历 +2 铜钱），进度存 `save.dojo.calc`。
3. **案例擂台**：先写提纲再“对答案”，自评“会了/再练练”，首次“会了”+6 阅历 +3 铜钱，进度存 `save.dojo.cases`。
4. **论文工坊**：选题框架 18 个，一键填充结构模板，提纲自动保存，8 项自检可勾选，进度存 `save.dojo.thesis`。
5. **知识锦囊**：按章节分组的 123 张考点卡（亮点星、口诀数、要点数），点开看核心考点、记忆口诀、易错提醒、资料页码。第 2 部分（第 13 章尾—第 25 章）已并入，首页/演武 intro 会显示“全书两册（P1—443）”。**v0.9 新增搜索**：列表顶部输入关键词（空格分词 AND，搜标题/章节/摘要/要点/口诀/易错点），回车或点「搜索」筛选，显示匹配数；无结果显示空态；点「清空」恢复全部 123 张。**v0.10 新增「练本章 5 题」**：任意考点详情页底部（「我读懂了」旁）有「练本章 5 题」按钮，按该考点所属章节随机抽 5 题进入快速练习（模式 `knowpractice`），不会的仍可点「不会，直接看解析」，答错自动进错题本；结算页显示 `第N章 · 5 题快速练`，答对 ≥3 即“掌握”，否则“再看一遍”，可「再来一次」或返回演武堂。
6. 原有 3778 题、章节/首领/错题/收藏/成就/商店/模考/导出导入等全部保留；新增演武后旧 65 项 E2E 全过。
7. **十大管理图谱**（`game/data/itto.js` + `itto-detail.js` + `itto-defs.js` + `itto-why.js`，`dojo.js` 图谱模块）：演武堂新增第六个标签「十大管理图谱」+ 首页第 7 张快捷卡。十个领域围成环形思维导图（手机端为 2 列卡片）；点领域进入该领域流程链（启动/规划/执行/监控/收尾），再点过程看三列 ITTO；每个主条目/子项（如 项目管理计划（更新；范围管理计划…））都可点击弹出「过程关联」，弹窗顶部有「定义」区块（如点干系人分析会显示：系统收集和分析干系人的定量与定性信息，判断哪些干系人的利益应被考虑、谁会影响项目或被项目影响以及影响的方式和程度……；鼠标悬停条目 chip 也能看到定义 title）；文件分“作为输入出现/作为输出出现”、工具列“作为工具与技术出现”，弹窗里的过程名一点即跳转到该过程 ITTO；输入下方还有「数据流向：输入从哪来、输出去哪了」；顶部搜索支持过程名、文件、工具（例：风险登记册、焦点小组、矩阵型）。**因果解释（v0.6 新增）**：过程详情顶部有「为什么这么串 · 输入 → 工具 → 输出」一段逻辑说明（49 个过程各 1 段），三列里每个输入/工具/输出主条目下方紧跟一行“为什么 …”（共 667 条，说明为什么需要/用来做什么/产出给谁用），打开关联弹窗时每个关联过程下也给出“为什么”（例如点“干系人分析”：识别干系人为什么需要它、监督干系人参与为什么需要它）；子项（如“干系人分析”属于“数据分析”）自动取父级条目的解释。已看进度存 `save.dojo.itto.seen`，旧存档自动补字段。
8. 内联 SVG favicon（`index.html` `<link rel="icon" href="data:image/svg+xml,...">`），消除线上首次加载时对 `/favicon.ico` 的 404 请求。
10. **知识锦囊补全（v0.8）**：`know-a.js` 补 `2.1.1 计算机软硬件`（了解级，资料 P45，3 要点）；`know-c.js` 补 `17.6 监督干系人参与`（掌握级，资料 P279，8 要点/1 口诀/4 易错，含 ITO、干系人参与度评估矩阵、输出要点）；`know-d.js` 补 `22.3.2 数字化转型内容`六项（组织数字文化、数字人才队伍、数字化绩效评价、业务模式创新、数字化产品和服务、数字化营销，资料 P335，6 要点/1 口诀/3 易错）。合计 123 个考点 / 868 条要点 / 65 条口诀 / 341 条易错，第 2/17/22 章补齐。
11. **知识锦囊搜索（v0.9）**：`dojo.js` 的 `knowUI` 增加 `query`，`knowText(sec)` 拼接标题/章节/摘要/要点/口诀/易错做小写匹配，`knowTabHTML()` 渲染 `#know-search`、搜索/清空按钮与计数 `.know-searchinfo`、无结果空态；`app.js` click switch 加 `know-search`/`know-clear`；`style.css` 加 `.know-searchrow`/`.know-searchinfo`；`dojo-test.cjs` 增至 37 项、`online-guide-check.cjs` 增至 21 项覆盖搜索筛选与清空。
12. **知识锦囊 → 练本章 5 题（v0.10）**：`dojo.js` 的 `knowDetailHTML()` 在 `我读懂了` 前加 `data-act="know-practice" data-cid="…"` 按钮（`guideTargetChapterId(sec)` 定位章节）；`util.js` MODE_LABEL 增 `knowpractice:'随堂练习'`；`app.js` 新增 `startKnowPractice(cid)`（章节随机 5 题，replay.type=`knowpractice`）、click switch 接 `know-practice`、`retrySession()` 支持 `knowpractice`；`views.js` summaryHTML 增 knowpractice 分支（掌握/再看一遍）；`know-test.cjs` 增至 42 项，`online-guide-check.cjs` 增至 23 项。
13. **错题本/收藏夹按章节筛选（v0.11）**：`views.js` 的 `questionListHTML()` 从当前错题/收藏题里汇总章节并渲染 `.q-filter-row`（`全部 N` + 各章 `第 X 章 n`，≥2 章才显示）；筛选状态存 `ui.qFilter`，筛选后列表/计数/「加载更多」按筛选结果计算，按钮文案变「重练本章 n 题」并带 `data-cid`；`app.js` 的 `startWrongPractice(cid)` / `startFavPractice(cid)` 只抽该章题目、标题带章节、`replay.cid` 保留章节，`retrySession()` 透传；`q-filter` 点击在 `render()` 后保持滚动位置；切 tab 清空筛选；`style.css` 加 `.q-filter-row/.qf-chip`（移动端 chip 高 40px）；`tools/filter-test.cjs` 新增 34 项断言，`online-guide-check.cjs` 增至 29 项。
14. **练习记录 · 近 7 天学习趋势（v0.12）**：`views.js` 新增 `weekTrendHTML()`，合并 `save.history` 与 `save.exam.history` 按本地日期（`todayKey`）汇总最近 7 天：每天做题数（柱高按当周最大值等比，零数据 0%，有数据最少 6%）、今日高亮；顶部显示周做题数、答对数、正确率、学习天数；`historyHTML()` 在列表上方插入该趋势卡并把列表标题改为「最近的练习」；`style.css` 追加 `.trend-card/.trend-head/.trend-chart/.trend-col/.trend-num/.trend-barwrap/.trend-bar/.trend-day` 与 760px 移动端样式；`tools/trend-test.cjs` 24 项断言（通过 8 天前记录验证 7 天窗口、含考试记录、汇总数字、柱高、空状态、移动端 390px 无溢出）。

18. **结算错题回顾补解析·全量列出（v0.16）**：`views.js` 的 `summaryHTML()`（章节闯关/首领战/每日一练/限时刷题/知识锦囊练题/考试错题重练等非考试结算共用）把 `review` 从 `slice(0, 8)` 改为全量，每条 `.wm-item` 增加 `.wm-q/.wm-yours/.wm-right/.wm-ex` 四行（题干、你的答案、正确答案、解析，解析缺省「本题暂无解析。」）；列表包在 `.wm-list` 里；删除「还有 N 题，这里只列前 8 题」提示；`style.css` 加 `.wrong-mini .wm-list{max-height:460px;overflow:auto}`、`.wm-ex` 虚线上分隔解析与 760px 移动端 360px 高度；`tools/summary-review-test.cjs` 新增 **9 项**断言（三心耗尽后 3 错+7 未答共 10 条、无前 8 截断、标题「错题与未答回顾（10 题）」、每题带解析、前 3 题有你的答案/正确答案/解析、题干·解析与题库一致、错题数标记、移动端 390 无溢出且 10 条解析、0 报错）。
19. **答题页收藏本题（v0.17）**：`views.js` 的 `quizHTML()` 按 `save.fav[q.id]` 渲染收藏按钮（`class="btn btn-sm quiz-fav-btn"`、`data-act="quiz-fav"`、`data-id`、`aria-pressed`、文案「收藏本题」/「已收藏（点击取消）」），右侧按钮组改为 `.quiz-actions`；`app.js` click switch 新增 `case 'quiz-fav'`——切换 `save.fav[q.id]` 时间戳、`persist()`、原地更新按钮 class/HTML/`aria-pressed`（**不整页 render**，不打断作答与滚动）、`toast('已收藏到收藏夹' / '已取消收藏')`；`style.css` 末尾加 `.quiz-actions/.quiz-fav-btn` 与 760px 移动端铺满布局；`tools/quiz-fav-test.cjs` 新增 **15 项**断言（按钮出现与初始态、点击变已收藏并写存档与弹提示、答错后收藏保持且正常出解析、取消收藏、下一题不串状态、修炼收藏夹可见并取消移除、移动端 390 不溢出且可点、0 报错），`online-guide-check.cjs` 增至 **39 项**。
20. **首页每日一题收藏本题（v0.18）**：`views.js` 的 `dailyCardHTML()` 在未答/已答的 `.daily-foot` 都渲染收藏按钮（复用 `.quiz-fav-btn`、`data-act="quiz-fav"`、`data-id`、`aria-pressed`、文案「收藏本题」/「已收藏（点击取消）」；已答时与「换一题」「去第N章闯关」并排，未答时与「跳过本题」并排）；`app.js` 复用既有 `quiz-fav` 原地切换（不整页 render、不改 `window.__GA__` 的 seed/qid/picked/status）；`online-guide-check.cjs` 增至 **42 项**；`tools/daily-fav-test.cjs` 新增 **14 项**断言（按钮出现与初始态、点击收藏写 `save.fav[qid]` 且 GA state 完全不变、toast、刷新后同 seed 收藏保持、取消收藏、作答后保持且解析正常、换一题后按钮与存档一致、移动端 390 无溢出可点、0 报错）。
21. **错题本/收藏夹关键词搜索（v0.19）**：`game/util.js` ui 增 `qSearch:""`；`game/views.js` 新增 `practiceQueryTokens(query)`（小写按空格分词）与 `practiceMatchesQuery(q, tokens)`（题干+选项+解析+章名 AND 匹配）；`questionListHTML(kind)` 增加 `.q-searchrow`（`#q-search` 输入 + `[data-act="q-search"]` 搜索 + `[data-act="q-clear"]` 清空），先章节筛选后关键词过滤，副标题显示「搜索「kw」匹配 N 题」，主按钮变「重练匹配 N 题」+ `data-q`，无结果空态按原因给「清空搜索」/「显示全部章节」；`game/app.js` `startWrongPractice(cid, query)` / `startFavPractice(cid, query)` 按关键词过滤题池、标题加 `搜索「q」·`、replay 带 `q`，`retrySession` 透传 `q`；`practice-tab` 清空 `qSearch`；click 加 `q-search`/`q-clear` 与 `practice-wrong/fav` 传 `data-q`；文件末尾新增 Enter 键触发搜索监听；`game/style.css` 追加 `.q-searchrow` 与 42px 输入框；`tools/qsearch-test.cjs` **25/25 PASS**，`online-guide-check.cjs` 增至 **46 项**。
22. **全局搜索（v0.20）**：新增 `game/search.js`（`index.html` 在 `sync.js` 后、`app.js` 前加载）：`gsBuild(raw)` 一次扫描题库（`QUESTIONS`，题干+选项+解析+章名，全量计数、最多显示 8 条）、知识锦囊（`knowText`，前 6）、十大管理 ITTO（领域/过程/过程组/purpose/输入/工具/输出，前 6）、计算专题（全字段，前 5）、案例章节（前 5）、论文选题（前 4）；`gsTokens` 小写按空格分词 AND，`gsExcerpt` 截取命中片段；`gsearchHTML()` 渲染 `.modal-card.wide.gs-modal`（`#gsearch` 输入、`[data-act="gsearch-go"]` 搜索、常用词 chips `gsearch-tag`、分组结果 `.gs-group/.gs-item`、空态 `.gs-empty`）；`gsearchOpen(kind,id)` 题目 → `openModal("question",{id})`，其余先 `gsEnsureDojo()`（quiz/exam 未完成时 toast 并中止，否则关弹窗切 `view="dojo"`、`ui.origin="dojo"`）再 `knowOpen/ittoOpen/calcOpen/caseOpen/thesisPick`；`app.js` click switch 加 `open-gsearch/gsearch-go/gsearch-open/gsearch-tag`，`search.js` 自带 input 实时搜索与 Enter/Esc 监听；`views.js` `topbarHTML()` 加放大镜按钮、`modalHTML()` 加 `gsearch` 分支；`util.js` ICONS 补 `search`；`style.css` 追加 `.gs-*` 样式与移动端适配；`tools/gsearch-test.cjs` **30/30 PASS**，`online-guide-check.cjs` 增至 **51 项**。
23. **错题本/收藏夹单题重做（v0.21）**：`game/views.js` 的 `questionListHTML(kind)` 在每个 `.list-item` 的操作区新增 `<button data-act="redo-one" data-id data-kind>`（「重做」，与星标/重做/看题解并排，移动端纵向叠放）；`game/app.js` 新增 `startOneQuestion(id, kind)`（`mode:"retryone"`、标题「错题本 · 单题重做」/「收藏夹 · 单题重做」、`qs:[q]`、`replay:{type:"retryone", id, kind}`），click 加 `redo-one`，`retrySession()` 透传；`game/util.js` `MODE_LABEL` 加 `retryone:"单题重做"`；`game/views.js` `summaryHTML()` 加 `retryone` 分支（答对：「答对了，这道题已经吃透，已从错题本移出」；答错：「答错了，解析已展开…」）；答对走既有 `recordAnswer` 从 `save.wrong` 移出，收藏题答错不取消收藏并自动进错题本；`tools/redoone-test.cjs` **20/20 PASS**，`online-guide-check.cjs` 增至 **53 项**。
24. **题解弹窗「重做本题」（v0.22）**：`game/views.js` 的 `questionModalHTML()` 在 `.modal-actions` 首位新增 `<button class="btn btn-primary" data-act="redo-from-modal" data-id="q.id">`（`icon("refresh")` + 「重做本题」，仅当题目存在时渲染；`toggle-fav` 改为 `btn-paper` 保持次按钮层级，原「关闭」仍为 `btn-paper`）；`game/app.js` click switch 新增 `case "redo-from-modal"`：quiz 进行中且未完成 → `toast("先答完或退出当前练习，再重做这道题")` 并中止；exam 进行中 → `toast("先交卷或暂离这场考试，再重做这道题")` 并中止；否则 `closeModal()` 后调用 `startOneQuestion(rid, rkind)`，`rkind` 按 `save.fav[rid]`（收藏夹）/`save.wrong[rid]`（错题本）/其余（空前缀）决定标题，`startOneQuestion()` 标题也据此显示「收藏夹 · 单题重做」/「错题本 · 单题重做」/「单题重做」；第 21 章专题提示等无 `q` 的 note 弹窗不渲染重做按钮；`tools/modredo-test.cjs` 新增 **23 项**断言（错题本题解弹窗有按钮→重做→答对移出错题本；收藏本题分析→「收藏夹 · 单题重做」→答对收藏仍在；全局搜索点题→「单题重做」无前缀、答对不提示移出；专题提示无按钮；练习/考试进行中拦截并提示；取消收藏更新、Esc 关闭、移动端按钮尺寸与流程；0 报错）；`online-guide-check.cjs` 增至 **55 项**。
25. **考试未答题自动收入错题本（v0.23）**：`game/app.js` 的 `submitExam()` 在未答分支把 `save.wrong[q.id]` 写入 `{ n: (旧次数||0)+1, last: now }`（不调用 `recordAnswer`，故不增加 `stats.attempts`、不写 `save.progress`；若该题已有进度则把 `streak` 清零，保证后续答对能按既有规则移出错题本）；`game/views.js` 的确认交卷弹窗文案追加「交卷后未答的 N 题会自动收入错题本，答案不能修改。」，`examResultHTML()` 在统计卡后新增 `.exam-unans-note` 提示（有未答时显示「未答的 N 题已收入错题本，可点「重做错题」连未答一起练。」），结果页「去错题本」按钮计数改为错题+未答；`game/style.css` 加 `.exam-unans-note` 样式；`tools/unans-test.cjs` 新增 **17 项**断言（小测只答 3 题（2 对 1 错、17 未答）→ 确认弹窗文案、结果统计、错题本 18 题含 17 未答、答对题不入、未答次数=1、attempts 仍为 3、未答不写 progress、`lastResult.wrongIds` 仍只含答错、结果提示、去错题本计数 18、错题本列表 18 条；全对 20 题时错题本为空且无提示）；`online-guide-check.cjs` 增至 **57 项**。
26. **继续上次练习（v0.24）**：`game/util.js` 的 `defaultSave()` 新增 `quizActive: null`，新增 `normalizeQuizActive(raw)`（模式白名单、qid 全部必须在题库、idx 夹紧、answers 只保留合法题、replay 深拷贝、字段限界；坏数据直接丢弃），`normalizeSave()` 写回 `out.quizActive`；`game/app.js` 新增 `syncQuizActive()`（把非带学的未完成 `session` 序列化为 `save.quizActive`：mode/title/qids/idx/answers/picked/revealed/hearts/maxHearts/bossHp/maxBossHp/bossName/bossHit/combo/maxCombo/right/wrong/eliminated/hint/chapterId/gained/deadline/timedSec/startedAt/replay/achUnlocked/reviveUsed/firstBossKill/origin/updatedAt，`guide`/`guidewrong` 不写入）与 `hydrateQuizActive()`（过期的限时会话直接清空并提示；按 qids 重建 session、`ui.origin=session.origin`、`view='quiz'`、关弹窗、render、滚动到顶）；`startSession()` 记录 `origin` 并在 render 前 `syncQuizActive(); persist()`，`answerQuiz`/`nextQuestion`/`useEye` 后同步保存，`finishSession()`/`exitQuiz()`/`retrySession()` 清空，`init()` 清理过期 `quizActive`；click switch 加 `resume-quiz`→`hydrateQuizActive()`、`discard-quiz`→`openModal('confirm-quiz-discard')`、`do-discard-quiz`→清空并提示；`game/views.js` 新增 `resumeBannerHTML()`（`.panel.resume-quiz-banner`：标题、模式/标题 + 「进行到第 N / M 题」、`resume-quiz` 继续练习、`discard-quiz` 放弃），`render()` 在非 quiz/exam/examResult 页面顶部注入，`modalHTML()` 加 `confirm-quiz-discard` 二次确认；`game/style.css` 追加横幅样式与 760px 移动端 44px 按钮；考试与今日带学（guide/guidewrong）不参与该机制；`tools/resume-test.cjs` 新增 **21 项**断言（章节答 1 题后刷新出现横幅并显示「第 2 / 10 题」、继续回第 2 题保留题序/已答/答对、二次刷新仍第 3 题、确认离开清空、放弃需确认、首领战恢复 Boss 血量/心数/进度、过期 quicktrial 自动清理、带学不写入、390 移动端无溢出且按钮高 44 并可继续；0 报错）；`online-guide-check.cjs` 增至 **60 项**（新增刷新后出现续做横幅、继续练习恢复进度到 2 / 10、确认离开清空横幅）。
27. **大字模式（v0.25）**：书院设置新增「大字模式」开关，`save.settings.bigFont` 持久化（默认关闭，`util.js` 的 `defaultSave()/normalizeSave()` 显式清洗，`applyBigFont()` 在 `html` 上切换 `.big-font`，并在启动/导入/重置时同步）；开启后只放大阅读文字不改布局配色：题面（quiz 19→22px、exam 18→21px、dojo 17.5→20.5px、题解弹窗 16→19px）、选项（15→17px 等）、解析（14→16px）、知识卡一句话/陪练说明/核心考点（16px）、易错提醒、结算错题与全部解析条目（17px/15.5px）；760px 以下另给移动档（题面 19.5px、选项 16.5px、解析 15px 等），390 宽无横向溢出；`views.js` 设置区新增开关行与说明，`app.js` 新增 `toggle-bigfont` 动作与提示；`tools/bigfont-test.cjs` 新增 **15 项**断言（默认关闭、开关/持久化/刷新后生效、题面 19→22/选项 15→17/解析 14→16、知识卡一句话 16px、关闭后移除与落盘、重置后回到关闭、390 移动端题面 19.5px 且无横向溢出、0 报错）；`online-guide-check.cjs` 增至 **66 项**（开关存在、开启落盘、刷新后仍生效并恢复）。
28. **错题本按错误次数排序（v0.26）**：`game/util.js` 的 `ui` 默认增 `qSort: 'recent'`；`game/views.js` 的 `questionListHTML(kind)` 对错题本计算 `sortMode = ui.qSort === 'count' ? 'count' : 'recent'`，分别按错误次数降序（次数相同再按最近答错降序）与按最近答错（同次数新在前）排序，副标题显示「按错误次数排序」/「按最近答错排序」；搜索框下方、章节筛选上方新增「排序」行（`.q-sort-row`，标签 + 两个 `.qf-chip`：`data-act="q-sort" data-sort="recent"`「最近答错」、`data-sort="count"`「错误次数多」，带 active 与 aria-pressed），仅错题本显示，收藏夹不受影响，空结果状态保留该行便于直接切回；`game/app.js` 新增 click case：切 `ui.qSort`、重置 limits 并 render（保持滚动位置）；排序选择不持久化、刷新回默认「最近答错」；`game/style.css` 新增 `.q-sort-row` 布局与 760px 移动端适配；`tools/qsort-test.cjs` 新增 **17 项**断言（错题本出现排序行、默认「最近答错」、切「错误次数多」后按次数/同次数新在前、顺序与无做题时统计一致、副标题切换、切换保留章节筛选、空结果态仍可切回、收藏夹不显示该行、刷新回默认、移动端 390 无溢出且可切换、0 报错）；`online-guide-check.cjs` 增至 **66 项**（默认最近答错、错误次数多排序、切回最近答错）。
29. **答题后键盘直接进下一题（v0.27）**：`game/app.js` 的全局 `keydown` 在练习会话已揭示答案（`session.revealed`）且未结束时新增 `ArrowRight` 分支调用 `nextQuestion()`（与既有 Enter/空格并存；未作答时 → 不跳题，焦点在按钮上也生效，完成/结算页无副作用）；`game/views.js` 的 `quizHTML()` 键位提示改为「Enter / 空格 / → 下一题」（最后一题分支文案为「查看结算」；实际最后一题作答会直接进入结算页）；覆盖所有普通练习会话（章节、首领、全章、错题、收藏、带学、知识锦囊、限时、每日练等，均由同一 quiz 视图与 `nextQuestion()` 处理）；`tools/keynext-test.cjs` 新增 **15 项**断言（未作答 → 不跳题；答对后提示含 →；→ 进第 2 题且 picked/revealed 复位；数字键作答后 → 进第 3 题；焦点在下一题按钮上 → 仍生效；Enter 仍可用；走到第 10 题作答直接进结算、结算页 → 无副作用；移动端提示与 → 跳题、无横向溢出、0 报错）；`online-guide-check.cjs` 增至 **68 项**。
30. **考试体验补强（v0.28）**：`game/app.js` 的 `hydrateExam()` 与 `beginExam()` 初始化 `warn5/warn1` 标志，`tick()` 的 exam 分支在 `#exam-timer` 更新后按剩余时间触发两次 toast——`left<=300000 && !warn5` 时提示「还剩 5 分钟，还有 N 题未答」（已全部作答则提示检查），`left<=60000 && !warn1` 时提示「还剩 1 分钟，到点会自动交卷」（各自仅一次）；`game/views.js` 的 `examHTML()` 在 `.options` 后插入 `.exam-keys` 快捷键提示（键盘 1-4 或 A-D 作答 · ← → 切换题目 · F 标记本题）；`game/style.css` 追加 `.exam-keys` 样式并在 ≤760px 隐藏；`tools/examux-test.cjs` 新增 **14 项**断言（快捷键提示、数字键作答、←/→ 切题、F 标记/取消、5 分钟提醒与 low 状态、1 分钟提醒、提醒不重复、到点自动交卷进结果页、移动端隐藏提示无溢出、0 报错）；`online-guide-check.cjs` 增至 **69 项**。
31. **考试结果逐题看题解（v0.29）**：`game/views.js` 的 `examResultHTML()` 在「错题与未答回顾」每条 `.er-head` 与「全部题目解析」每条 `.eall-head` 末尾各加 `<button type="button" class="er-view" data-act="view-question" data-id="q.id">`（眼睛图标 + 「看题解」），点击复用题解弹窗（陪练解析、收藏本题/取消收藏、重做本题）；`game/style.css` 新增 `.er-head .er-view, .eall-head .er-view` 按钮样式（`margin-left:auto`，小号圆角 pill，11.5px 字号，移动端 11px）；`game/app.js` 的 `toggle-fav` case 改为：若 `ui.modal && ui.modal.type === 'question'` 只同步页面 `.li-star[data-act="toggle-fav"][data-id]` 的 `on` 样式并 `renderModal()`（不再整页 `render()`，避免结果页已展开的 `.exam-review`/`.exam-all` `<details>` 被折叠），其余场景照旧；`tools/examview-test.cjs` 新增 **16 项**断言（小节：错题与未答回顾入口、17 条回顾=2 错+15 未答都有看题解按钮、按钮题号与答错题一致、点按钮打开题解弹窗且题干与题号一致、弹窗含重做本题与收藏本题、弹窗内收藏/取消收藏、关闭弹窗后回顾保持展开、全部解析 20 条都有按钮、答对题也能看题解、弹窗内重做本题进单题练习、退出回试炼场、移动端 390 无横向溢出且 17 个按钮、移动端可开弹窗；0 报错）；`online-guide-check.cjs` 增至 **71 项**（新增 v0.29 两条：错题/未答回顾与全部解析各 20 个 `.er-view` 按钮；点开题解弹窗见「题目解析」）。
32. **历史考试记录回看逐题解析（v0.30）**：`game/app.js` 的 `submitExam()` 改为把完整结果对象（含 `review` 逐题记录）写入 `save.exam.history.unshift(...)`（上限 50 条，之前只存摘要）；新增 click case `view-exam-history`：按 `data-t` 在 `save.exam.history` 中查找该次记录，命中则 `examResult=hit`、`view='examResult'`、`ui.origin='trials'`、关弹窗并渲染，找不到 toast「这条考试记录找不到了」；`game/views.js` 的 `trialsHTML()` 在历史行渲染 `Array.isArray(h.review)` 时追加 `<button class="btn btn-paper btn-sm hr-view" data-act="view-exam-history" data-t="…">`（book 图标 + 「逐题解析」）；`examResultHTML()` 增加 `isHistory = !!(examResult && save.exam && save.exam.lastResult && examResult !== save.exam.lastResult)`，`.summary-sub` 末尾显示「 · 历史记录回看」，`reviewBlock` 遇无 `review` 的旧记录渲染 `.exam-legacy-note` 说明（「这条较早的考试记录只保存了成绩，没有逐题内容（v0.30 起每次考试都会保存，可回看逐题解析）。」），不崩；`game/style.css` 新增 `.history-row .hr-view`（移动端行内换行、按钮靠右）与 `.exam-legacy-note` 样式；`tools/examhistory-test.cjs` 新增 **16 项**断言（两次小测 3/20 与 20/20 → 两次 history 均含 20 条 review、试炼场历史两行各带按钮、回看旧记录显示历史回看且分数/回顾一致、不改写 lastResult、可回看更早记录、历史结果可「重做该次错题」并退出回试炼场、旧版无 review 不显示按钮且显示说明、移动端 390 无溢出且可打开历史结果；0 报错）；`online-guide-check.cjs` 增至 **74 项**（新增 v0.30 三条：交卷后 `save.exam.history[0].review.length===20`；试炼场历史行 `view-exam-history` 按钮存在并可点击；点开后结果页显示「历史记录回看」且返回上次结果）。

17. **考试结果全部题目解析（v0.15）**：`views.js` 的 `examResultHTML()` 把 `review` 映射改成 `reviewItems`（保留顺序与对错标记），`reviewList` 只取错题与未答；在原有 `exam-review` 折叠下再渲染 `<details class="wrong-mini exam-all"><summary>全部题目解析（N 题）· 含答对题目</summary><div class="eall-list">…</div></details>`，每条 `.eall-item` 含题号/章节/答对·答错·未作答标记、题干、你的答案、正确答案、解析，答对时「你的答案」显示绿色；`style.css` 追加 `.exam-all/.eall-list/.eall-item/.eall-head/.eall-right/.eall-wrong/.eall-q/.eall-line/.eall-bad/.eall-ok/.eall-ex` 与 760px 移动端样式；原有 `.exam-review/.er-item` 结构与计数不变（错题与未答回顾独立保留）；`tools/review-test.cjs` 从 15 项增至 **23 项**（全部解析入口/默认折叠/20 条/10 答对+10 错或未答/第 1 题答对标记/顺序·题干·标记与存档一致/移动端 20 条无溢出/全对仍 20 条答对且无错题标记），`online-guide-check.cjs` 增至 **37 项**。
16. **考试结果一键重做错题（v0.14）**：`app.js` 新增 `startExamRetry(ids)`——从 `examResult`/`save.exam.lastResult.review` 里挑出答错与未答题目（未答也包含），去重后以 `mode:'examretry'`、`title:'小测/模考错题重练 · N 题'`、`replay:{type:'examretry', ids}` 启动会话；`retrySession()` 支持 `examretry` 让「再来一次」回到同一组题；click switch 加 `exam-retry-wrong`；`util.js` MODE_LABEL 增 `examretry:'错题重练'`；`views.js` 的 `examResultHTML()` 在有错题时于行动区首位渲染主按钮「重做错题 N 题」（`data-act="exam-retry-wrong"`，title 写明重做本次答错与未答的 N 题），全对时不显示；`summaryHTML()` 增 examretry 分支（完成/待续，答对 N/N 文案）；`tools/exam-retry-test.cjs` 新增 **14 项**断言，`online-guide-check.cjs` 增至 **35 项**。
15. **考试结果逐题解析回顾（v0.13）**：`app.js` 的 `submitExam()` 在结果对象里保存 `review: [{id, picked}]`（`picked` 未答记 -1，随 `save.exam.lastResult` 落盘）；`views.js` 的 `examResultHTML()` 渲染可展开的 `<details class="wrong-mini exam-review">错题与未答回顾（N 题）· 点开逐题看解析</details>`，逐题显示题号/章节·过程组/答错或未作答、题干、你的答案、正确答案、解析，全部答对时显示「全对，本次没有错题。」；`trialsHTML()` 有上次成绩时显示 `.last-result-row` 与「查看逐题解析」按钮（`data-act="view-exam-result"`），`app.js` 增加对应 click case（`examResult=save.exam.lastResult`、`view='examResult'`、`ui.origin='trials'`）；`app.js` 的 `go()` 与 `exitQuizToPracticeWrong()` 清空 `ui.qFilter`，避免从结算页进错题本时仍带着旧章节筛选；`style.css` 追加 `.last-result-row/.exam-review/.er-list/.er-item/.er-head/.er-wrong/.er-unanswered/.er-q/.er-line/.er-bad/.er-ok/.er-ex/.exam-review-empty` 与 760px 移动端样式；`tools/review-test.cjs` 新增 15 项断言，`online-guide-check.cjs` 增至 32 项。
9. **零基础带学（v0.7 新增，按“完全零基础也要能照着过”来做）**：首页新增「今日带学」卡片，4 小步进度按天重置（`save.guide`）：① 读一个考点（自动推荐下一个未读知识锦囊，详情页点「我读懂了」）② 做 5 道题（所读章节随机 5 题）③ 把错题弄懂（错题本重练≤5 题；无错题直接过关）④ 答每日一题（首页 GA 每日一题）。做题页新增「不会，直接看解析」按钮（`data-act="answer-giveup"`），点后按错入错题本并显示正确答案、解析与「已看解析」标记；带学结算页有「继续今天的带学」按钮。涉及 `guide.js` 及 `app.js`/`views.js`/`core.js`/`dojo.js`/`style.css` 的接线。

## 四、数据来源与已知限制（请务必读）

- 题库来自你提供的 m.zqs3.top（账号登录后抓取 26 章），全部为站点原始题干/选项/答案/解析，**第 4 版**；**未逐题人工校对**答案与解析，遇到争议以教材/官方大纲为准；第 21 章“项目管理科学基础”站点本身只有一条“看计算题专题”的提示；31 组题干重复保留（不合并，保证题量完整）。
- 题库站点有 1 条具体小瑕疵未修：原文中的“【25年新规】/【25上2批】”等来源标注保留在题干里；个别题干正则清理只去 HTML 标签。
- 计算/案例/综合知识三份一本通：计算、案例有文本层，直接抽取；综合知识是扫描件，用 macOS Vision OCR 后由子代理**原创概括**重写为知识卡（非逐字复制），口诀保留原书（OCR 错字已按读音修正并注含义）。OCR 与表格可能有残留误差；已知并已处理的歧义：2016 下案例 15 F 历时按 BAC 反推 7 天、2018 上案例压缩表 B 赶工费按解析取 17 万、4.2 例 4 E 完成率取 70%、4.2 例 3 保留答案 2、2013 下案例 8 改非典型 EAC、进度/挣值专题的 6 个来源题彼此存在取整/负号/投资档位/条件冲突按答案与解析重构。详见 `calc-extra` 子代理回报与 `research/exam-process-2026.md`。
- **综合知识一本通现已含两册**：第 1 部分 P1—222（第 1—13 章）+ 第 2 部分 P223—443（第 13 章尾—第 25 章）。第 2 部分 OCR 的印刷页脚与资料连续页码相差 21 页，卡片上统一标“资料 P”（对应两册连续编号 1—443），不等同印刷页脚；第 25 章在 P361 左右结束，其后的附录（管理输入输出工具与技术 ITTO、CMMI/OPM 等）未做成考点卡。第 21 章知识卡公式部分借用了计算分册内容补写；第 24 章标准规范 OCR 仅 3 条 GB/T；第 22 章原 OCR 截断处已补回 PAGE 113 的「数字化转型内容」六项；第 17 章已补回 17.6 监督干系人参与；第 2 章补回 2.1.1 计算机软硬件（2.1.5 信息技术的发展只有目录、OCR 无正文，未收录）；第 2/17/22 章新增卡片为编写时依据 OCR 原文整理，未逐条人工核对。
- 计算演武场的 26 个专题只覆盖《高项计算一本通+习题集 2026》PDF 里出现的专题（工程经济学、运筹学、决策/估算、合同与补充、进度计算、成本挣值），其他计算题型未另行补充。
- 案例：OCR 不完整的少量习题省略（第 20 章习题 4、第 18 章习题 8 问题 4），第 7 章只留 1 道习题控制体积，第 19 章拆为“配置/变更”两章，第 5/18/20 章无例题仅有习题。
- 十大管理图谱：**顶层条目**按第四版教材 ITTO 表与一本通附录一整理（博客园躺柒、CSDN 为个人笔记，非官方来源）；**子项 795 个**由子代理依据 OCR 附录 + CSDN/第四版/PMBOK6 交叉重建，因扫描件表格列错位、网页表有删节，未逐条人工校对，个别子项可能与最新教材原表有出入（例如 制定项目章程的“立项管理文件”未展开子项、规划质量管理的“项目管理计划（更新）”未列子项、管理项目知识输入“经验教训登记册”按标准补入、部分工具决策/进度压缩等只保留顶层）。过程的“一句话作用”为编写时概括，不是官方原文。**ITTO 条目定义 238 条**（工具 150 + 文件/成果 88）依据一本通附录五「第四版 135 个工具和技术简介」、附录七「常见项目管理名词通俗解释」的 OCR 与第四版教材知识整理为 1–2 句备考速查释义，未逐条人工核对，个别口径可能与最新教材有细微出入；权威仍以第四版教材与官方大纲为准。**“为什么”因果说明 49 段 + 667 条**由编写时依据第四版 ITTO/教材逻辑撰写（说明该输入为什么需要、该工具用来做什么、该输出给谁用），属于助记性解释，非官方原文，未逐条人工核对。
- 考程：2026 年批次、报名/缴费/准考证日期为官方信息，但**各省窗口不同**（如广东、福建 2026 时间不同），报名以你所在省公告为准；页面“2027 年 2—3 月发布”等为历史节奏推测（已标注非官方）；官方未公布 2026 年题量（75/3/1）与论文字数，游戏里对应的模考为**训练口径**（75 题/150 分钟/45 分），论文工坊给的是“建议字数（非官方）”。
- 预览链接依赖当前会话进程；关闭后可用 `file://` 或重新运行 `ga serve` / `ga next --preview`（见下）。仓库已开源在 GitHub（https://github.com/yansixiao/ruankaoyuanzheng ，`main` 分支，`.gitignore` 排除 requirements.json/production/dist/qa 截图与子集报告/缓存，README 已写），push 后由 GitHub Actions 自动部署到 GitHub Pages：**https://yansixiao.github.io/ruankaoyuanzheng/** （构建发布的是 `game/` 目录，访问根路径即可）。

## 五、验证与未验证项

**已执行并通过：**
- `tools/filter-test.cjs`：**34/34 PASS**、console/page errors 为空（file:// 直开；造数据 4 错题 / 25 收藏跨 3 章：chip 数量与计数、筛选后列表、按章重练只出本章题、答对移出错题后自动回到全部、收藏 25 题分页筛选 20/23 与加载更多 23、重练返回保留筛选、移动端 390×844 无溢出且 chip 高 40px）。
- `tools/e2e-full.cjs`：**65/65 PASS**、console/page errors 为空（Chrome 无头，1280×800 桌面 + 390×844 移动；覆盖首页/GA API/每日一题/章节闯关/首领/结算/错题/收藏/成就/记录/试炼/全真模考/限时刷题/小测/暂离恢复/商店三道具/慧眼符/护心镜/导入导出/重置/音效与动效开关/移动端/file:// 直接打开）。
- `tools/dojo-test.cjs`：**37/37 PASS**、0 报错（file:// 直开；桌面 1280×900 + 手机 390×844；覆盖考程 3 科/10 时间线/8 步骤、计算输入校验与进度、案例揭示与自评、论文 18 选题/模板/保存/刷新持久化/自检、锦囊 123 节/详情/上一下一、**知识锦囊搜索：搜索框存在、搜“挣值”匹配≥2 且<123 并显示匹配数、无结果空态、清空恢复 123**、六个标签在移动端无横向溢出）。
- `tools/know-test.cjs`：**42/42 PASS**、0 报错（file:// 直开；校验 123 节/868 要点/65 口诀/341 易错/25 章、三张新卡 2.1.1 / 17.6 / 22.3.2 的标题·要点数·口诀·易错·资料页码·关键内容渲染、**v0.10 练本章 5 题：按钮存在且指向第 2 章、进入 5 题 quiz（第2章 · 5 题快速练 / 随堂练习 / 1 / 5）、全对结算 100%、返回演武堂**、移动端无横向溢出与按钮 44px 高）。
- `tools/trend-test.cjs`：**24/24 PASS**、console/page errors 为空（file:// 直开；造 1 条 8 天前记录验证窗口排除、today 两条 5/10+3/5=15、yesterday 4/10、3 天前 exam.history 30/75：7 列/今日高亮/柱高 20%-13%-100%/周汇总「做题 100 题 · 答对 42 题 · 正确率 42% · 学了 3 天」/title/列表 5 行含 8 天前/空存档无趋势卡/移动端 390×844 无溢出）。
- `tools/daily-fav-test.cjs`：**14/14 PASS**、0 报错（file:// 直开；桌面 1280×900 + 手机 390×844：首页每日一题出现收藏按钮且初始 aria-pressed=false、点击变「已收藏（点击取消）」并写 `save.fav[qid]` 且 `window.__GA__.state()` 完全不变、弹出收藏提示、刷新后同 seed 收藏保持、再点取消并写回存档、重新收藏并答错后按钮仍已收藏且解析/结果正常、点「换一题」后按钮状态与存档一致、移动端 390 按钮宽 106 高 40 无溢出可点、0 报错）。
- `tools/quiz-fav-test.cjs`：**15/15 PASS**、0 报错（file:// 直开；桌面 1280×900 + 手机 390×844：章节闯关答题页出现收藏按钮、初始「收藏本题」aria-pressed=false、点击变「已收藏（点击取消）」并写入 `save.fav[qid]` 且弹提示、答错后收藏保持且解析正常、再点取消、重新收藏后下一题不串状态、修炼收藏夹可见该题星标并在收藏夹取消后移除、移动端 390 按钮宽 330 高 40 无溢出且可收藏）。
- `tools/gsearch-test.cjs`：**30/30 PASS**、0 报错（file:// 直开；桌面 1280×900 + 手机 390×844：顶栏搜索按钮、弹窗自动聚焦、常用词、搜「挣值」命中 题库/知识锦囊/计算/论文 4 组并显示总数、点题库结果打开题解弹窗、关闭不残留、搜「干系人」命中 ITTO 并跳到过程详情、搜「双代号」命中计算并打开专题、搜「项目风险管理」命中案例并打开章节、搜「信息与信息化」命中知识并打开考点、搜「不确定性绩效域」命中论文并打开选题、无结果空态、Esc 与关闭按钮、Enter 搜索、移动端 370 宽弹窗无溢出并点题库结果开解析）。
- `tools/qsearch-test.cjs`：**25/25 PASS**、0 报错（file:// 直开；桌面 1280×900 + 手机 390×844：错题本/收藏夹出现搜索框且初始为空、Enter 搜索剩 1 题、副标题「搜索「…」匹配 1 题」、按钮「重练匹配 1 题」+data-q、重练只出匹配题且标题含关键词、答对移出错题后自动空态、空态保留关键词、清空恢复、搜不到显示空态且无重练按钮、章节筛选与关键词无交集给两个清空入口、「显示全部章节」保留关键词恢复 1 条、收藏夹切 tab 清空搜索、收藏夹搜索后重练 1 题且「再来一次」保留搜索、返回仍保留搜索、移动端无溢出且输入框 42 高/按钮 44 高）。
- `tools/summary-review-test.cjs`：**9/9 PASS**、0 报错（file:// 直开；第 1 章章节闯关连错 3 题三心耗尽 → 3 错 + 7 未答共 10 条回顾：不再只列前 8 题、折叠标题统计 10 题、每题都带解析、前 3 题有你的答案/正确答案/解析、逐题题干与解析与题库一致、移动端 390 无横向溢出且保留 10 条解析）。
- `tools/review-test.cjs`：**23/23 PASS**、0 报错（file:// 直开；随堂小测 20 题造 10 对/5 错/5 未答：结果页折叠回顾 10 条、5 错+5 未答、第 11 题排最前、题干/答案/解析/标记与存档一致、`lastResult.review` 长度 20、刷新后试炼场「上次成绩」可再进逐题解析、移动端 390×844 无溢出、全对显示「全对，本次没有错题。」且不显示错题回顾；**v0.15 全部题目解析**：入口「全部题目解析（20 题）· 含答对题目」默认折叠、展开 20 条、10 条答对（`.eall-right`）+10 条错/未答（`.eall-wrong`）、第 1 题标记答对且含答案与解析、顺序/题干/标记与存档一致、移动端全长 20 条无溢出、全对时仍可看全部 20 条答对且无错题标记）。
- `tools/exam-retry-test.cjs`：**14/14 PASS**、0 报错（file:// 直开；小测 10 对/5 错/5 未答：无成绩时无按钮、结果页按钮文案与位置、点击进入 10 题错题重练且全部来自本次错题+未答、replay=examretry、全部答对总结页 100%、再来一次回同一组题、刷新后入口与按钮仍可用、移动端 390 按钮可见无溢出、全对时无按钮）。
- `tools/guide-test.cjs`：**36/36 PASS**、0 报错（file:// 直开；首页带学卡→4 步全流程：读考点→点「我读懂了」→5 题带学（含「不会，直接看解析」）→错题重练→每日一题→4/4 完成；刷新持久化；改旧日期自动重置；移动端 390×844 无横向溢出、按钮≥44px）。
- `tools/itto-test.cjs`：**78/78 PASS**、0 报错（file:// 直开；桌面 1280×900 + 手机 390×844；覆盖 10 域 49 过程与子项数据校验、238 条定义全覆盖校验（所有唯一条目都有定义）、因果解释数据 49 过程/667 条 why/49 段 logic 校验、环形图 10 节点、领域流程链、三列 ITTO、主条目/子项（焦点小组、需求文件、项目章程、数据分析、矩阵型、干系人分析）关联弹窗及定义显示、**过程详情“为什么”逻辑块、每个条目 why 行、干系人分析弹窗里 2 个关联过程各自的 why 行**、弹窗内过程跳转（定义范围、实施采购）、搜索 风险登记册/识别风险、已看进度与刷新持久化、移动端 why/定义块与无横向溢出）。
- 官方子集 `ga verify --only launch,render,input`：**PASS**（loads, API complete, no errors / drawn and alive on supported platforms / pointer on "opt-0", state changed; all 5 actions clickable）；报告 `qa/subsets/launch-render-input/verification.json`，截图 `qa/shots/opening-1280x800-zh-CN.png`、`opening-390x844-zh-CN.png`。
- 当前构建摘要与预览/侍服一致：`sha256:8eca6c00089fc05a852750919627c45e9e2cfff63865fa614bc49df270d588d2`（serve 31924 与 preview 61992 已重启为 v0.30 快照；e2e-full 65/65、filter 34/34、know 42/42、dojo 37/37、guide 36/36、itto 78/78、review 23/23、exam-retry 14/14、trend 24/24、summary-review 9/9、quiz-fav 15/15、daily-fav 14/14、qsearch 25/25、gsearch 30/30、redoone 20/20、modredo 23/23、unans 17/17、resume 21/21、bigfont 15/15、qsort 17/17、keynext 15/15、examux 14/14、examview 16/16、examhistory 16/16 在最新构建上跑通；远端 Node 测试 dojo 11 / coach 14 / combo 8 / sync 10 仍通过）。
- `tools/redoone-test.cjs`：**20/20 PASS**、0 报错（错题本/收藏夹每题有「重做」、进入 1 题单题重做、答对移出错题本并提示、答错收藏题保留并进错题本、再来一次仍是同一题、移动端无溢出可点）。
- `tools/modredo-test.cjs`：**23/23 PASS**、0 报错（题解弹窗「重做本题」：错题本/收藏夹/全局搜索题都可直接单题重做，答对移出错题本、收藏保留，第21章专题提示无按钮，练习/考试进行中点击被提示拦下且不打断当前作答，移动端无溢出、0 报错）。
- `tools/resume-test.cjs`：**21/21 PASS**、0 报错（未完成练习续做：章节/首领战刷新后出现横幅并恢复题序·已答·答对·Boss 血量·心数·进度、继续练习回到原题、二次刷新仍可续、确认离开与放弃续做清空存档、过期限时练习自动清理、今日带学不写入、移动端 390 无溢出且按钮 44px 可继续）。
- `tools/bigfont-test.cjs`：**15/15 PASS**、0 报错（大字模式：默认关闭、书院开关存在且开/关落盘与 toast、刷新后生效、题面 19→22px/选项 15→17px/解析 14→16px、知识卡一句话 16px、关闭恢复、重置后回到关闭、390 移动端题面 19.5px 无横向溢出）。
- `tools/keynext-test.cjs`：**15/15 PASS**、0 报错（答题后键盘 → 下一题：未作答 → 不跳题、答对后提示含 →、→ 进下一题并复位 picked/revealed、数字键作答后 → 进下一题、焦点在下一题按钮上 → 仍生效、Enter 仍可用、最后一题作答直接进结算且结算页无副作用、移动端提示与 → 跳题、无横向溢出）。
- `tools/examux-test.cjs`：**14/14 PASS**、0 报错（考试页快捷键提示、数字键作答、←/→ 切题、F 标记/取消、5 分钟提醒与 low 状态、1 分钟提醒且不重复、到点自动交卷进结果页、移动端隐藏键盘提示且无横向溢出）。
- `tools/examview-test.cjs`：**16/16 PASS**、0 报错（考试结果逐题回顾可看题解：错题与未答回顾 17 条（2 错+15 未答）全部带「看题解」按钮且题号与答错题一致、点开题解弹窗题干一致、弹窗含重做本题与收藏本题、弹窗内收藏/取消收藏正常、关闭弹窗后回顾仍展开、全部解析 20 条带按钮、答对题也能看题解、弹窗内重做本题进入单题练习并可退出回试炼场、移动端 390 无横向溢出且 17 个按钮并可开弹窗）。
- `tools/examhistory-test.cjs`：**16/16 PASS**、0 报错（历史考试记录回看：两次小测历史各保留 20 条 review、试炼场历史两行各带逐题解析按钮、回看旧记录显示「历史记录回看」且分数/错题回顾一致、不改写上次成绩、历史结果可重做该次错题并退出回试炼场、旧版无 review 不显示按钮且显示说明不崩、移动端 390 无横向溢出并可打开历史结果）。
- `tools/qsort-test.cjs`：**17/17 PASS**、0 报错（错题本排序：默认「最近答错」、切「错误次数多」后次数高者在前且同次数新在前、副标题正确、章节筛选叠加保留、空结果态仍可切回、收藏夹不显示、刷新回默认、移动端 390 无横向溢出可切换）。
- `tools/online-guide-check.cjs`：**74/74 PASS**（含 v0.30 历史记录回看三条断言：交卷后 `save.exam.history[0].review.length===20`、试炼场历史行 `view-exam-history` 按钮存在、点开后显示「历史记录回看」并恢复上次结果；含 v0.29 逐题回顾看题解断言：错题/未答回顾与全部解析各 20 个 `.er-view[data-act="view-question"]` 按钮、点击打开题解弹窗见「题目解析」；含 v0.28 考试页快捷键断言：随堂小测打开后 `.exam-keys` 含键盘 1-4 或 A-D / 切换题目 / 标记本题；含 v0.27 键盘 → 下一题断言：答题后提示含 Enter/→/下一题、按 → 进入第 2 题且 revealed=false 并恢复 2 / 10；含 v0.26 排序断言：默认最近答错、点「错误次数多」排第一为错最多题且副标题含按错误次数排序、切回最近答错恢复；含 v0.25 大字模式断言：书院设置开关存在且初始关闭、点击后 html 加 `.big-font` 且 `save.settings.bigFont=true`、刷新后仍生效并恢复；含 v0.24 续做断言：章节闯关答 1 题后刷新首页出现 `.resume-quiz-banner` 且文案含「第 2 / 10 题」、点继续练习回到 2 / 10 且保留 1 题已答与 1 题答对、确认离开后横幅消失；含 v0.23 未答题自动入错题本断言：交卷前错题本为空，快测交卷 1 错 19 未答后错题本增加 20 题且结果页出现「未答的 19 题已收入错题本」提示；含 v0.22 题解弹窗「重做本题」断言：题解弹窗有按钮且文案正确、点它进入单题重做 1 / 1 quiz；含 v0.21 单题重做断言：错题本列表有「重做」按钮、点它进入「错题本 · 单题重做」1 题 quiz；含 v0.20 全局搜索断言：顶栏打开搜索弹窗、搜「挣值」命中题库+知识锦囊+计算、点题库结果打开题解弹窗含「题目解析」、搜「干系人」有 ITTO 结果并可跳转到过程详情；含 v0.19 错题本/收藏夹关键词搜索断言：搜索框存在、过滤出 1 题、重练进入过滤后的 1 题 quiz、清空恢复 2 题）（含 v0.9 搜索筛选/清空、v0.10 练本章 5 题、v0.11 错题本/收藏夹按章筛选与清空、v0.13 考试结果逐题解析回顾、v0.14 重做错题（含未答）进入错题重练、v0.15 全部题目解析入口与 20 条状态标记、**v0.17 答题页收藏按钮存在并可切换**、**v0.18 首页每日一题收藏按钮存在/切换/取消且 GA state 不变**断言；本地 serve 与官方预览 61992 各已跑通，consoleErrors []、badHttp []；push 后 GitHub Pages 线上再跑一遍）。

**未完成 / 未验证（如实披露）：**
- **完整 `ga verify` 未通过、也未在最新构建上重跑**：更早的完整运行在 i18n、feel、a11y、onboarding、readability、copy、firstlook、ux、notext、anim、art、world、outcome、difficulty、coverage、groundTruth、env、mastery 等套件失败，controls/audio 未跑，原因是这些套件面向固定视口、零滚动的游戏（要求单屏无滚动、全文字号≥18px、随机玩家胜率≤5% 且胜利至少 20 步、需 headless 规则内核与训练环境契约等），与长页面刷题应用不匹配；本轮没有修这些项，只做了 launch/render/input 子集验证与自测。`qa/verification.json` 与 `qa/subsets/…/verification.json` 请以最新文件为准。
- 未做**独立需求评审**（`ga next` 仍提示 Complete the outstanding independent requirements review）、未做**独立盲玩**（`qa/playtest-v2.json` 不存在）、未写 `qa/audio-route.json`（音频为 WebAudio 合成、需用户手势，无音频路由表）、未提供 `qa/environment.json`/训练环境契约。
- 未生成 `ga next --delivered` 正式交付回执（需完整验证与独立评审）；本次为**临时预览 + 本地文件**交付。
- 预览仅本机（官方 preview）；公网地址为 GitHub Pages（https://yansixiao.github.io/ruankaoyuanzheng/ ，需 push 后等 Actions 部署完成）；未在 Safari/Firefox 实测（只测 Chrome 150 无头）；未做多用户/多人；手机端只测 390×844 视口。
- 数据层：题库答案未逐题人工核验；PDF OCR/概括可能有少量错误（见第四节）；考程信息截至 2026-12-21，2027 公告发布后需更新 `game/data/exam.js` 与考程页。
- 演武新增进度只存浏览器 localStorage，与旧存档兼容（旧档自动补 `dojo` 默认字段）；清浏览器数据会丢进度，请用书院导出备份。

## 六、复查与重新构建

环境：macOS 12.7.6 x86_64、Chrome 150、Node v24；所有 ga 命令需要 `GA_CHROMIUM_CHANNEL=chrome`，serve 需要 `XDG_STATE_HOME`。在 `game-anything/` 目录下：

```bash
# 本地侍服（本机）
GA_CHROMIUM_CHANNEL=chrome XDG_STATE_HOME="$PWD/.state" \
  node node_modules/game-anything/harness/cli/ga.mjs serve ruankao-gaoxiang-game --json
# 官方临时预览（生成链接后保持进程存活）
GA_CHROMIUM_CHANNEL=chrome XDG_STATE_HOME="$PWD/.state" \
  node node_modules/game-anything/harness/cli/ga.mjs next ruankao-gaoxiang-game --preview --json
# 自测
node tools/e2e-full.cjs
node tools/dojo-test.cjs
node tools/know-test.cjs
node tools/guide-test.cjs
node tools/itto-test.cjs
node tools/itto-detail-check.cjs
node tools/filter-test.cjs
node tools/trend-test.cjs
node tools/review-test.cjs
node tools/summary-review-test.cjs
node tools/exam-retry-test.cjs
node tools/quiz-fav-test.cjs
node tools/daily-fav-test.cjs
node tools/qsearch-test.cjs
node tools/gsearch-test.cjs
node tools/redoone-test.cjs
node tools/modredo-test.cjs
node tools/unans-test.cjs
node tools/resume-test.cjs
node tools/bigfont-test.cjs
node tools/qsort-test.cjs
node tools/keynext-test.cjs
node tools/examux-test.cjs
node tools/examview-test.cjs
node tools/examhistory-test.cjs
# 官方子集验证
GA_CHROMIUM_CHANNEL=chrome XDG_STATE_HOME="$PWD/.state" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" \
  node node_modules/game-anything/harness/cli/ga.mjs verify ruankao-gaoxiang-game --only launch,render,input
# 官方起手截图
GA_CHROMIUM_CHANNEL=chrome XDG_STATE_HOME="$PWD/.state" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" \
  node node_modules/game-anything/harness/cli/ga.mjs shots ruankao-gaoxiang-game --opening
# 改代码后打包（在 game/ 目录内）
cd ruankao-gaoxiang-game/game && zip -qr ../dist/gaoxiang-yuanzheng-playable.zip .
```

> 注意：`ga serve` / `ga next --preview` 启动时对项目做快照，**修改 `game/` 后必须重启进程**预览才会变。

## 七、附：Clash Verge（与本游戏无关，单独汇报）

- Clash Verge 2.6.0 已装入 `/Applications/Clash Verge.app` 并可启动，未开系统代理（避免断网），当前没有成功订阅。
- 二维码解码出的订阅上游已失效（内层 404、外层 400 无节点），无法导入；需要你从 LinkCube 后台重新复制订阅链接，再跑 `clash://install-config?url=<新链接>&name=LinkCube` 导入。凭据不写入本文件。

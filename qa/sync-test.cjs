/* 云同步前端测试：令牌隔离 / 上传下载 / 409 冲突 / 空云端 / 防抖 / 断网不抛错
 * 运行：node qa/sync-test.cjs（零依赖，Node 内置 assert + vm）
 */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const SRC = fs.readFileSync(path.join(__dirname, '..', 'game', 'sync.js'), 'utf8');
const FAKE_TOKEN = 'test-token-not-real';

function makeEnv(opts) {
  opts = opts || {};
  const store = new Map();
  if (opts.syncState) store.set('gaoxiang-sync-v1', JSON.stringify(opts.syncState));
  const env = {
    store,
    toasts: [],
    modals: [],
    fetchCalls: [],
    timers: [],
    persistCalls: 0,
    renders: 0
  };
  const ctx = {
    console: { log() {}, warn() {}, error() {} },
    module: { exports: {} },
    navigator: { userAgent: opts.ua || 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)' },
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k)
    },
    document: {
      addEventListener() {},
      getElementById: () => null
    },
    setTimeout: (fn, ms) => { env.timers.push({ fn, ms }); return env.timers.length; },
    clearTimeout: (id) => { if (env.timers[id - 1]) env.timers[id - 1].fn = null; },
    fetch: async (url, options) => {
      env.fetchCalls.push({ url, options: options || {} });
      if (opts.fetchImpl) return opts.fetchImpl(url, options || {}, env);
      throw new Error('no fetch stub');
    },
    toast: (msg, type) => env.toasts.push({ msg, type }),
    esc: (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])),
    icon: () => '<svg></svg>',
    save: opts.save || { v: 2, xp: 120, progress: { 1: { streak: 2 } }, uiPos: { view: 'dojo', dojo: { scrollY: 999 } }, exam: { active: null, lastResult: null } },
    persist: () => { env.persistCalls++; },
    normalizeSave: (raw) => JSON.parse(JSON.stringify(raw)),
    render: () => { env.renders++; },
    openModal: (type) => env.modals.push(type),
    closeModal: () => {},
    hydrateExam: () => null,
    applyMotion: () => {},
    gaReset: () => {},
    dojoRestoreUI: () => {},
    scrollTop: () => {},
    view: 'academy',
    ui: { origin: 'academy', practiceTab: 'mastery', modal: null },
    session: null,
    exam: null,
    examResult: null
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(SRC, ctx, { filename: 'sync.js' });
  env.ctx = ctx;
  env.api = ctx.module.exports;
  env.state = () => env.api.getSyncState();
  env.savedState = () => JSON.parse(store.get('gaoxiang-sync-v1'));
  return env;
}

function jsonRes(status, data) {
  return { status, ok: status >= 200 && status < 300, json: async () => data };
}

let pass = 0;
async function ok(name, fn) { await fn(); pass++; console.log('PASS', name); }

(async () => {
  await ok('设备名按 UA 猜：手机/电脑', async () => {
    assert.strictEqual(makeEnv().state().deviceName, '手机');
    assert.strictEqual(makeEnv({ ua: 'Mozilla/5.0 (Windows NT 10.0)' }).state().deviceName, '电脑');
  });

  await ok('上传：令牌只在请求头、不进请求体，uiPos 不上传，成功更新 lastRev', async () => {
    const env = makeEnv({
      syncState: { token: FAKE_TOKEN, deviceName: '手机', lastRev: 3, auto: true, dirty: true },
      fetchImpl: async () => jsonRes(200, { ok: true, rev: 4, updatedAt: '2026-12-25T10:00:00+08:00' })
    });
    const r = await env.api.syncUpload();
    assert.strictEqual(r.ok, true);
    assert.strictEqual(env.fetchCalls.length, 1);
    const call = env.fetchCalls[0];
    assert.strictEqual(call.url, 'https://edward-sync.go.altare.global/save');
    assert.strictEqual(call.options.method, 'PUT');
    assert.strictEqual(call.options.headers.Authorization, 'Bearer ' + FAKE_TOKEN);
    assert(!call.options.body.includes(FAKE_TOKEN), '令牌不得出现在请求体');
    const body = JSON.parse(call.options.body);
    assert.strictEqual(body.baseRev, 3);
    assert.strictEqual(body.device, '手机');
    assert.strictEqual(body.save.xp, 120);
    assert(!('uiPos' in body.save), 'uiPos 纯本机字段不上传');
    assert.strictEqual(env.state().lastRev, 4);
    assert.strictEqual(env.state().dirty, false);
    assert(env.state().lastSyncAt, 'lastSyncAt 已记录');
    assert.strictEqual(env.savedState().lastRev, 4, '状态已落 localStorage');
  });

  await ok('409 冲突：弹冲突窗、lastRev 不变；force 强传成功', async () => {
    let n = 0;
    const env = makeEnv({
      syncState: { token: FAKE_TOKEN, deviceName: '电脑', lastRev: 2, auto: false, dirty: true },
      fetchImpl: async () => (++n === 1
        ? jsonRes(409, { error: 'conflict', rev: 5, updatedAt: '2026-12-25T09:00:00+08:00', device: '手机' })
        : jsonRes(200, { ok: true, rev: 6, updatedAt: '2026-12-25T10:00:00+08:00' }))
    });
    const r1 = await env.api.syncUpload();
    assert.strictEqual(r1.ok, false);
    assert.strictEqual(r1.error, 'conflict');
    assert.deepStrictEqual(env.modals, ['sync-conflict']);
    assert.strictEqual(env.api.getSyncPendingConflict().device, '手机');
    assert.strictEqual(env.state().lastRev, 2, '冲突时不推进版本');
    const r2 = await env.api.syncUpload({ force: true });
    assert.strictEqual(r2.ok, true);
    assert.strictEqual(JSON.parse(env.fetchCalls[1].options.body).force, true);
    assert.strictEqual(env.state().lastRev, 6);
  });

  await ok('下载空云端：提示先上传，本机存档不动', async () => {
    const env = makeEnv({
      syncState: { token: FAKE_TOKEN, lastRev: 0, auto: false },
      fetchImpl: async () => jsonRes(200, { rev: 0, updatedAt: null, device: null, save: null })
    });
    const before = JSON.stringify(env.ctx.save);
    const r = await env.api.syncDownload();
    assert.strictEqual(r.error, 'empty');
    assert.strictEqual(JSON.stringify(env.ctx.save), before);
    assert(env.toasts.some((t) => t.msg.includes('云端暂无存档')));
  });

  await ok('下载确认流：先弹窗，确认后覆盖并保留本机 uiPos、dirty 清除', async () => {
    const cloudSave = { v: 2, xp: 999, progress: { 7: { streak: 1 } }, exam: { active: null, lastResult: null } };
    const env = makeEnv({
      syncState: { token: FAKE_TOKEN, lastRev: 1, auto: false, dirty: true },
      fetchImpl: async () => jsonRes(200, { rev: 8, updatedAt: '2026-12-25T08:00:00+08:00', device: '手机', save: cloudSave })
    });
    const r1 = await env.api.syncDownload();
    assert.strictEqual(r1.error, 'need-confirm');
    assert.deepStrictEqual(env.modals, ['sync-download']);
    assert.strictEqual(env.ctx.save.xp, 120, '确认前不覆盖');
    const r2 = env.api.syncApplyPendingDownload();
    assert.strictEqual(r2.ok, true);
    assert.strictEqual(env.ctx.save.xp, 999);
    assert.strictEqual(env.ctx.save.uiPos.dojo.scrollY, 999, '本机续学位置保留');
    assert.strictEqual(env.state().lastRev, 8);
    assert.strictEqual(env.state().dirty, false, '应用云端存档不打 dirty');
    assert(env.persistCalls >= 1, '已 persist 落盘');
  });

  await ok('自动上传防抖：多次 persist 只发一次 PUT', async () => {
    const env = makeEnv({
      syncState: { token: FAKE_TOKEN, lastRev: 1, auto: true, dirty: false },
      fetchImpl: async () => jsonRes(200, { ok: true, rev: 2, updatedAt: '2026-12-25T10:00:00+08:00' })
    });
    env.ctx.persist(); env.ctx.persist(); env.ctx.persist();
    assert.strictEqual(env.persistCalls, 3, '原 persist 语义保留');
    assert.strictEqual(env.state().dirty, true);
    const live = env.timers.filter((t) => t.fn);
    assert.strictEqual(live.length, 1, '防抖合并为一个定时器');
    assert.strictEqual(live[0].ms, 8000);
    live[0].fn();
    await new Promise((r) => setImmediate(r));
    assert.strictEqual(env.fetchCalls.length, 1, '只发一次上传');
    assert.strictEqual(env.state().dirty, false);
  });

  await ok('断网：上传/下载/启动检查都不抛错', async () => {
    const env = makeEnv({
      syncState: { token: FAKE_TOKEN, lastRev: 1, auto: true, dirty: true },
      fetchImpl: async () => { throw new Error('offline'); }
    });
    assert.strictEqual((await env.api.syncUpload()).error, 'network');
    assert.strictEqual((await env.api.syncDownload()).error, 'network');
    assert.strictEqual((await env.api.syncCheckOnStart()).error, 'network');
    assert.strictEqual(env.state().dirty, true, '失败保留 dirty 下次再试');
  });

  await ok('401 令牌错误友好提示；无令牌不发请求', async () => {
    const env = makeEnv({
      syncState: { token: FAKE_TOKEN, lastRev: 0, auto: false },
      fetchImpl: async () => jsonRes(401, { error: 'unauthorized' })
    });
    assert.strictEqual((await env.api.syncUpload()).error, 'unauthorized');
    assert(env.toasts.some((t) => t.msg.includes('令牌不对')));

    const env2 = makeEnv({ fetchImpl: async () => jsonRes(200, { ok: true, rev: 1 }) });
    assert.strictEqual((await env2.api.syncUpload()).error, 'no-token');
    assert.strictEqual((await env2.api.syncDownload()).error, 'no-token');
    assert.strictEqual(env2.fetchCalls.length, 0);
  });

  await ok('启动检查：云端更新且本机干净自动下载；本机脏只提醒不覆盖', async () => {
    const cloudSave = { v: 2, xp: 555, progress: {}, exam: { active: null, lastResult: null } };
    const clean = makeEnv({
      syncState: { token: FAKE_TOKEN, lastRev: 2, auto: true, dirty: false },
      save: { v: 2, xp: 0, progress: {}, uiPos: { view: 'home' }, exam: { active: null, lastResult: null } },
      fetchImpl: async () => jsonRes(200, { rev: 3, updatedAt: '2026-12-25T08:00:00+08:00', device: '电脑', save: cloudSave })
    });
    const r1 = await clean.api.syncCheckOnStart();
    assert.strictEqual(r1.action, 'downloaded');
    assert.strictEqual(clean.ctx.save.xp, 555);
    assert.strictEqual(clean.state().lastRev, 3);

    const dirty = makeEnv({
      syncState: { token: FAKE_TOKEN, lastRev: 2, auto: true, dirty: true },
      fetchImpl: async () => jsonRes(200, { rev: 3, updatedAt: '2026-12-25T08:00:00+08:00', device: '电脑', save: cloudSave })
    });
    const r2 = await dirty.api.syncCheckOnStart();
    assert.strictEqual(r2.action, 'reminded');
    assert.strictEqual(dirty.ctx.save.xp, 120, '本机有改动时绝不自动覆盖');

    /* 从未同步但本机有进度：同样不自动覆盖 */
    const never = makeEnv({
      syncState: { token: FAKE_TOKEN, lastRev: 0, auto: true, dirty: false },
      fetchImpl: async () => jsonRes(200, { rev: 3, updatedAt: '2026-12-25T08:00:00+08:00', device: '电脑', save: cloudSave })
    });
    assert.strictEqual((await never.api.syncCheckOnStart()).action, 'reminded');
    assert.strictEqual(never.ctx.save.xp, 120);
  });

  await ok('设置区块 HTML：password 令牌框/设备名/开关/三按钮齐全', async () => {
    const env = makeEnv({ syncState: { token: FAKE_TOKEN, deviceName: '手机', lastRev: 4, auto: true } });
    const html = env.api.syncSettingsHTML();
    assert(html.includes('type="password"') && html.includes('id="sync-token"'));
    assert(html.includes('id="sync-device"'));
    for (const act of ['sync-upload', 'sync-download', 'sync-test', 'sync-toggle-auto']) {
      assert(html.includes('data-act="' + act + '"'), '缺按钮 ' + act);
    }
    assert(html.includes('本地存档始终保留'));
  });

  console.log('\n全部通过：' + pass + ' 项');
})().catch((e) => { console.error('FAIL', e); process.exit(1); });

/* ================= 云同步 =================
 * 手机/电脑进度互通：整包同步主存档到自建小后端。
 * 令牌只存在本机 localStorage 的独立键里，绝不进主存档、绝不随存档上传。
 * 本地存档始终兜底：同步任何失败都静默/提示，不阻塞学习。
 */
const SYNC_KEY = 'gaoxiang-sync-v1';
const SYNC_API = 'https://edward-sync.go.altare.global';
const SYNC_DEBOUNCE_MS = 8000;

function syncGuessDevice() {
  const ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
  if (/iPhone|iPad|Android|Mobile/i.test(ua)) return '手机';
  return '电脑';
}

function syncDefaultState() {
  return {
    token: '',
    deviceName: syncGuessDevice(),
    lastRev: 0,
    lastSyncAt: '',
    auto: true,
    dirty: false,
    cloudRev: null,
    cloudUpdatedAt: '',
    cloudDevice: ''
  };
}

function syncLoadState() {
  let raw = null;
  try { raw = JSON.parse(localStorage.getItem(SYNC_KEY) || 'null'); } catch (e) { raw = null; }
  const st = Object.assign(syncDefaultState(), raw && typeof raw === 'object' ? raw : {});
  st.token = typeof st.token === 'string' ? st.token : '';
  st.deviceName = typeof st.deviceName === 'string' && st.deviceName ? st.deviceName : syncGuessDevice();
  st.lastRev = Number(st.lastRev) || 0;
  st.auto = st.auto !== false;
  st.dirty = !!st.dirty;
  return st;
}

let syncState = syncLoadState();
let syncPendingConflict = null;   /* 409 时云端信息 {rev, updatedAt, device} */
let syncPendingDownload = null;   /* 待确认下载的云端数据 {rev, updatedAt, device, save} */
let syncApplyingRemote = false;   /* 应用云端存档期间 persist 不打 dirty */
let syncAutoTimer = null;
let syncConflictNotifiedRev = 0;

function syncSaveState() {
  try { localStorage.setItem(SYNC_KEY, JSON.stringify(syncState)); } catch (e) { /* 存储不可用时静默 */ }
}

function syncFmtTime(iso) {
  if (!iso) return '未知时间';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return String(iso);
  try { return d.toLocaleString('zh-CN', { hour12: false }); } catch (e) { return d.toLocaleString(); }
}

function syncToast(msg, type, ic) {
  if (typeof toast === 'function') toast(msg, type || 'info', ic);
}

function syncRenderSettings() {
  if (typeof render === 'function' && typeof view !== 'undefined' && view === 'academy') render();
}

/* 上传体：主存档深拷贝，剔除纯本机的续学位置；令牌不在存档里，也绝不拼进请求体 */
function syncBuildUploadBody(force) {
  const copy = JSON.parse(JSON.stringify(typeof save !== 'undefined' ? save : {}));
  delete copy.uiPos;
  const body = { baseRev: syncState.lastRev, device: syncState.deviceName, save: copy };
  if (force) body.force = true;
  return body;
}

function syncFetch(path, options) {
  const opts = Object.assign({}, options || {});
  opts.headers = Object.assign({
    'Authorization': 'Bearer ' + syncState.token,
    'Content-Type': 'application/json'
  }, opts.headers || {});
  return fetch(SYNC_API + path, opts);
}

async function syncUpload(opts) {
  opts = opts || {};
  if (!syncState.token) {
    if (!opts.silent) syncToast('先在下面填同步令牌，两台设备填同一个即可互通', 'bad', 'x');
    return { ok: false, error: 'no-token' };
  }
  let res;
  try {
    res = await syncFetch('/save', { method: 'PUT', body: JSON.stringify(syncBuildUploadBody(!!opts.force)) });
  } catch (e) {
    console.warn('[sync] upload network failed', e);
    if (!opts.silent) syncToast('上传失败：连不上同步服务器，本地进度不受影响', 'bad', 'x');
    return { ok: false, error: 'network' };
  }
  let data = {};
  try { data = await res.json(); } catch (e) { data = {}; }
  if (res.status === 200 && data.ok) {
    syncState.lastRev = Number(data.rev) || syncState.lastRev;
    syncState.cloudRev = syncState.lastRev;
    syncState.cloudUpdatedAt = data.updatedAt || '';
    syncState.cloudDevice = syncState.deviceName;
    syncState.lastSyncAt = new Date().toISOString();
    syncState.dirty = false;
    syncPendingConflict = null;
    syncSaveState();
    if (!opts.silent) { syncToast('已上传到云端（版本 ' + syncState.lastRev + '）', 'good', 'check'); syncRenderSettings(); }
    return { ok: true, rev: syncState.lastRev };
  }
  if (res.status === 409) {
    syncPendingConflict = {
      rev: Number(data.rev) || 0,
      updatedAt: data.updatedAt || '',
      device: data.device || '另一台设备'
    };
    syncState.cloudRev = syncPendingConflict.rev;
    syncState.cloudUpdatedAt = syncPendingConflict.updatedAt;
    syncState.cloudDevice = syncPendingConflict.device;
    syncSaveState();
    if (opts.silent) {
      if (syncConflictNotifiedRev !== syncPendingConflict.rev) {
        syncConflictNotifiedRev = syncPendingConflict.rev;
        syncToast('云端有更新的存档（来自' + syncPendingConflict.device + '），去书院设置里决定保留哪份', 'info', 'info');
      }
    } else if (typeof openModal === 'function') {
      openModal('sync-conflict');
    }
    return { ok: false, error: 'conflict', conflict: syncPendingConflict };
  }
  if (res.status === 401) {
    if (!opts.silent) syncToast('令牌不对，检查一下两台设备填的是不是同一个', 'bad', 'x');
    return { ok: false, error: 'unauthorized' };
  }
  console.warn('[sync] upload failed', res.status, data);
  if (!opts.silent) syncToast('上传失败（' + res.status + '），本地进度不受影响', 'bad', 'x');
  return { ok: false, error: 'http-' + res.status };
}

/* 把云端存档应用到本机（做法与导入存档一致，另保留本机续学位置） */
function syncApplyRemote(data) {
  const localUiPos = (typeof save !== 'undefined' && save && save.uiPos) ? save.uiPos : null;
  save = normalizeSave(data.save);
  if (localUiPos) save.uiPos = localUiPos;
  syncApplyingRemote = true;
  try { persist(); } finally { syncApplyingRemote = false; }
  syncState.lastRev = Number(data.rev) || 0;
  syncState.cloudRev = syncState.lastRev;
  syncState.cloudUpdatedAt = data.updatedAt || '';
  syncState.cloudDevice = data.device || '';
  syncState.lastSyncAt = new Date().toISOString();
  syncState.dirty = false;
  syncPendingDownload = null;
  syncPendingConflict = null;
  syncSaveState();
  if (typeof hydrateExam === 'function') exam = hydrateExam(save.exam && save.exam.active);
  if (typeof examResult !== 'undefined') examResult = save.exam.lastResult || null;
  if (typeof session !== 'undefined') session = null;
  if (typeof view !== 'undefined') view = 'home';
  if (typeof ui !== 'undefined') { ui.origin = 'home'; ui.practiceTab = (save.uiPos && save.uiPos.practiceTab) || 'mastery'; ui.modal = null; }
  if (typeof dojoRestoreUI === 'function') dojoRestoreUI(null);
  if (typeof applyMotion === 'function') applyMotion();
  if (typeof gaReset === 'function') gaReset(undefined, { silent: true });
  if (typeof render === 'function') render();
  if (typeof scrollTop === 'function') scrollTop();
}

function syncApplyPendingDownload() {
  if (!syncPendingDownload) return { ok: false, error: 'nothing-pending' };
  const data = syncPendingDownload;
  syncApplyRemote(data);
  syncToast('已从云端下载存档（版本 ' + syncState.lastRev + '）', 'good', 'check');
  return { ok: true, rev: syncState.lastRev };
}

async function syncDownload(opts) {
  opts = opts || {};
  if (!syncState.token) {
    if (!opts.silent) syncToast('先在下面填同步令牌，两台设备填同一个即可互通', 'bad', 'x');
    return { ok: false, error: 'no-token' };
  }
  let res;
  try {
    res = await syncFetch('/save', { method: 'GET' });
  } catch (e) {
    console.warn('[sync] download network failed', e);
    if (!opts.silent) syncToast('下载失败：连不上同步服务器，本地进度不受影响', 'bad', 'x');
    return { ok: false, error: 'network' };
  }
  let data = {};
  try { data = await res.json(); } catch (e) { data = {}; }
  if (res.status === 401) {
    if (!opts.silent) syncToast('令牌不对，检查一下两台设备填的是不是同一个', 'bad', 'x');
    return { ok: false, error: 'unauthorized' };
  }
  if (res.status !== 200) {
    if (!opts.silent) syncToast('下载失败（' + res.status + '），本地进度不受影响', 'bad', 'x');
    return { ok: false, error: 'http-' + res.status };
  }
  syncState.cloudRev = Number(data.rev) || 0;
  syncState.cloudUpdatedAt = data.updatedAt || '';
  syncState.cloudDevice = data.device || '';
  syncSaveState();
  if (!data.rev || !data.save || typeof data.save !== 'object') {
    if (!opts.silent) { syncToast('云端暂无存档，先在有进度的设备上点「上传到云端」', 'info', 'info'); syncRenderSettings(); }
    return { ok: false, error: 'empty' };
  }
  if (!opts.confirmed) {
    syncPendingDownload = data;
    if (typeof openModal === 'function') openModal('sync-download');
    return { ok: false, error: 'need-confirm', rev: data.rev, updatedAt: data.updatedAt, device: data.device };
  }
  syncApplyRemote(data);
  if (!opts.silent) syncToast('已从云端下载存档（版本 ' + syncState.lastRev + '）', 'good', 'check');
  return { ok: true, rev: syncState.lastRev };
}

async function syncTestConnection() {
  let res;
  try {
    res = await fetch(SYNC_API + '/health');
  } catch (e) {
    console.warn('[sync] health check failed', e);
    syncToast('连不上同步服务器，检查网络后再试', 'bad', 'x');
    return { ok: false, error: 'network' };
  }
  let data = {};
  try { data = await res.json(); } catch (e) { data = {}; }
  if (res.status === 200 && data.ok) {
    syncState.cloudRev = Number(data.rev) || 0;
    syncState.cloudUpdatedAt = data.updatedAt || '';
    syncSaveState();
    syncToast(data.rev
      ? '连接正常，云端存档版本 ' + data.rev + '（' + syncFmtTime(data.updatedAt) + '）'
      : '连接正常，云端暂无存档', 'good', 'check');
    syncRenderSettings();
    return { ok: true, rev: data.rev };
  }
  syncToast('服务器响应异常（' + res.status + '）', 'bad', 'x');
  return { ok: false, error: 'http-' + res.status };
}

/* 本机是否已有值得保护的进度（从未同步过时防自动覆盖） */
function syncLocalHasProgress() {
  if (typeof save === 'undefined' || !save) return false;
  return (save.xp || 0) > 0 || Object.keys(save.progress || {}).length > 0;
}

/* 启动静默检查：云端更新且本机无未上传改动才自动下载；有改动只提醒 */
async function syncCheckOnStart() {
  if (!syncState.token || !syncState.auto) return { ok: false, error: 'disabled' };
  let res;
  try {
    res = await syncFetch('/save', { method: 'GET' });
  } catch (e) {
    console.warn('[sync] startup check failed', e);
    return { ok: false, error: 'network' };
  }
  if (res.status !== 200) return { ok: false, error: 'http-' + res.status };
  let data = {};
  try { data = await res.json(); } catch (e) { return { ok: false, error: 'bad-json' }; }
  const cloudRev = Number(data.rev) || 0;
  syncState.cloudRev = cloudRev;
  syncState.cloudUpdatedAt = data.updatedAt || '';
  syncState.cloudDevice = data.device || '';
  syncSaveState();
  if (!cloudRev || !data.save) return { ok: true, action: 'cloud-empty' };
  if (cloudRev > syncState.lastRev) {
    const localDirty = syncState.dirty || (syncState.lastRev === 0 && syncLocalHasProgress());
    if (!localDirty) {
      syncApplyRemote(data);
      syncToast('已同步云端进度（版本 ' + cloudRev + '，来自' + (data.device || '另一台设备') + '）', 'good', 'check');
      return { ok: true, action: 'downloaded', rev: cloudRev };
    }
    syncToast('云端有更新的存档（来自' + (data.device || '另一台设备') + '），本机也有未上传改动，去书院设置里手动处理', 'info', 'info');
    return { ok: true, action: 'reminded', rev: cloudRev };
  }
  if (cloudRev === syncState.lastRev && syncState.dirty) syncScheduleAutoUpload();
  return { ok: true, action: 'up-to-date', rev: cloudRev };
}

/* 自动上传：persist 后防抖 8 秒，失败静默（dirty 保留，下次 persist 再试） */
function syncScheduleAutoUpload() {
  if (!syncState.token || !syncState.auto) return;
  if (syncAutoTimer) clearTimeout(syncAutoTimer);
  syncAutoTimer = setTimeout(function () {
    syncAutoTimer = null;
    syncUpload({ silent: true });
  }, SYNC_DEBOUNCE_MS);
}

function syncMarkDirty() {
  if (syncApplyingRemote) return;
  if (!syncState.dirty) {
    syncState.dirty = true;
    syncSaveState();
  }
  syncScheduleAutoUpload();
}

/* 挂钩 persist：原语义不变，只多打 dirty 标记 + 防抖自动上传 */
if (typeof persist === 'function') {
  const _syncOrigPersist = persist;
  persist = function () {
    _syncOrigPersist();
    syncMarkDirty();
  };
}

/* 设置页输入：打字即保存（不重渲染，免丢焦点）；点按钮前再从 DOM 兜底读一次 */
function syncReadInputsFromDOM() {
  if (typeof document === 'undefined') return;
  const t = document.getElementById('sync-token');
  if (t) syncState.token = String(t.value || '').trim();
  const d = document.getElementById('sync-device');
  if (d && String(d.value || '').trim()) syncState.deviceName = String(d.value).trim();
  syncSaveState();
}

if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('input', function (e) {
    if (!e.target) return;
    if (e.target.id === 'sync-token') {
      syncState.token = String(e.target.value || '').trim();
      syncSaveState();
    } else if (e.target.id === 'sync-device') {
      syncState.deviceName = String(e.target.value || '').trim() || syncGuessDevice();
      syncSaveState();
    }
  });
}

function syncStatusText() {
  if (!syncState.token) return '未配置：填入令牌后即可与另一台设备互通';
  let s = '本机版本 ' + syncState.lastRev;
  if (syncState.lastSyncAt) s += ' · 上次同步 ' + syncFmtTime(syncState.lastSyncAt);
  else s += ' · 尚未同步过';
  if (syncState.cloudRev != null) s += ' · 云端版本 ' + syncState.cloudRev;
  if (syncState.dirty) s += ' · 本机有未上传改动';
  return s;
}

/* 书院设置区「云同步」区块（views.js 调用） */
function syncSettingsHTML() {
  const st = syncState;
  return '<div class="setting-row sync-row"><div class="sync-box">' +
    '<div class="sr-main"><b>云同步</b><small>手机和电脑填同一个令牌即可互通进度。本地存档始终保留，同步失败不影响学习；第一次用，先在有进度的设备点「上传到云端」，另一台再点「从云端下载」。</small></div>' +
    '<div class="sync-grid">' +
      '<label class="sync-field"><span>同步令牌</span><input class="sync-input" id="sync-token" type="password" autocomplete="off" placeholder="两台设备填同一个令牌" value="' + esc(st.token) + '"/></label>' +
      '<label class="sync-field"><span>设备名</span><input class="sync-input" id="sync-device" type="text" maxlength="20" placeholder="如：手机 / 电脑" value="' + esc(st.deviceName) + '"/></label>' +
      '<div class="sync-field sync-auto"><span>自动同步</span><button class="switch ' + (st.auto ? 'on' : '') + '" data-act="sync-toggle-auto" aria-label="自动同步开关"></button><small>启动时拉取更新，进度变化后自动上传</small></div>' +
    '</div>' +
    '<div class="sync-status">' + esc(syncStatusText()) + '</div>' +
    '<div class="sync-actions">' +
      '<button class="btn btn-primary btn-sm" data-act="sync-upload">' + icon('upload') + ' 上传到云端</button>' +
      '<button class="btn btn-ghost btn-sm" data-act="sync-download">' + icon('download') + ' 从云端下载</button>' +
      '<button class="btn btn-paper btn-sm" data-act="sync-test">' + icon('check') + ' 测试连接</button>' +
    '</div>' +
  '</div></div>';
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    SYNC_KEY, SYNC_API, SYNC_DEBOUNCE_MS,
    syncGuessDevice, syncLoadState, syncSaveState, syncFmtTime,
    syncBuildUploadBody, syncUpload, syncDownload, syncApplyPendingDownload,
    syncTestConnection, syncCheckOnStart, syncScheduleAutoUpload, syncMarkDirty,
    syncStatusText, syncSettingsHTML, syncLocalHasProgress,
    getSyncState: function () { return syncState; },
    getSyncPendingConflict: function () { return syncPendingConflict; },
    getSyncPendingDownload: function () { return syncPendingDownload; }
  };
}

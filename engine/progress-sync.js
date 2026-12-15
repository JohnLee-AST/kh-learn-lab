/**
 * KH Learn-Lab 进度码（可选云备份）
 *
 * 设计边界：
 * - 默认关闭；本地 localStorage 始终是主存储。
 * - 开启后生成 12 位 base62 随机进度码，KV 中 key 即进度码，value 只含题目 ID 与完成状态。
 * - 不上报、不存储任何身份信息；请求不带凭据（credentials: 'omit'）。
 * - 未配置云端地址、网络失败、服务异常时都不阻塞页面，也不改动本地进度。
 *
 * 云端地址配置：index.html 中的
 *   <meta name="kh-learn-lab-api" content="https://your-worker.example.workers.dev">
 * 或直接修改下方 DEFAULT_API_URL 常量。两者都为空时自动退化为纯本地模式。
 */

import {
  loadProgress,
  saveProgress,
  mergeProgress,
  onProgressChange,
} from './storage.js';

/** 云端 API 基址（不带结尾斜杠）。留空表示未配置。 */
export const DEFAULT_API_URL = '';

/** 同步状态存本地，仅含开关与进度码，不含身份信息。旧 key 首次读取时一次性迁移并保留作回退。 */
export const SYNC_STORAGE_KEY = 'kh-learn-lab.sync.v1';
export const LEGACY_SYNC_STORAGE_KEY = 'learn-lab.sync.v1';

const API_META_NAME = 'kh-learn-lab-api';
const CODE_PATTERN = /^[0-9A-Za-z]{12}$/;
const BASE62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const PUSH_DEBOUNCE_MS = 900;
const REQUEST_TIMEOUT_MS = 8000;

const syncListeners = new Set();
let applyingRemote = false;
let pushTimer = null;
let pushInFlight = false;

/* ------------------------------------------------------------------ */
/* 配置                                                                */
/* ------------------------------------------------------------------ */

function trimBase(value) {
  return String(value || '').trim().replace(/\/+$/, '');
}

/**
 * 读取云端 API 基址：优先 meta 标签，其次 DEFAULT_API_URL。
 * @returns {string} 未配置时返回空字符串
 */
export function getApiBase() {
  let fromMeta = '';
  try {
    if (typeof document !== 'undefined' && document.querySelector) {
      const meta = document.querySelector(`meta[name="${API_META_NAME}"]`);
      fromMeta = meta ? meta.getAttribute('content') || '' : '';
    }
  } catch (error) {
    fromMeta = '';
  }
  return trimBase(fromMeta) || trimBase(DEFAULT_API_URL);
}

/** @returns {boolean} 是否已配置云端地址 */
export function isSyncConfigured() {
  return getApiBase() !== '';
}

/* ------------------------------------------------------------------ */
/* 进度码                                                              */
/* ------------------------------------------------------------------ */

function randomBytes(length) {
  const bytes = new Uint8Array(length);
  try {
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      crypto.getRandomValues(bytes);
      return bytes;
    }
  } catch (error) {
    // 降级到 Math.random
  }
  for (let i = 0; i < length; i += 1) {
    bytes[i] = Math.floor(Math.random() * 256);
  }
  return bytes;
}

/**
 * 生成 12 位 base62 进度码。用拒绝采样避免取模偏差。
 * @returns {string}
 */
export function generateProgressCode() {
  const chars = [];
  while (chars.length < 12) {
    const bytes = randomBytes(16);
    for (let i = 0; i < bytes.length && chars.length < 12; i += 1) {
      // 62 * 4 = 248，丢弃 248 以上以保证均匀分布
      if (bytes[i] >= 248) continue;
      chars.push(BASE62[bytes[i] % 62]);
    }
  }
  return chars.join('');
}

/**
 * @param {string} code
 * @returns {boolean} 是否为 12 位 base62
 */
export function isValidProgressCode(code) {
  return typeof code === 'string' && CODE_PATTERN.test(code);
}

/* ------------------------------------------------------------------ */
/* 同步状态                                                            */
/* ------------------------------------------------------------------ */

function getStore() {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch (error) {
    return null;
  }
}

function defaultSyncState() {
  return { enabled: false, code: '', lastSyncAt: 0, lastError: '' };
}

function notifySyncListeners(state) {
  syncListeners.forEach((listener) => {
    try {
      listener({ ...state, configured: isSyncConfigured() });
    } catch (error) {
      // 单个订阅者异常不影响其他订阅者
    }
  });
}

function loadSyncState() {
  const store = getStore();
  if (!store) return defaultSyncState();

  try {
    let raw = store.getItem(SYNC_STORAGE_KEY);
    let fromLegacy = false;

    if (!raw) {
      raw = store.getItem(LEGACY_SYNC_STORAGE_KEY);
      fromLegacy = Boolean(raw);
    }

    if (!raw) return defaultSyncState();

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return defaultSyncState();

    const code = isValidProgressCode(parsed.code) ? parsed.code : '';
    const next = {
      enabled: parsed.enabled === true && code !== '',
      code,
      lastSyncAt: Number.isFinite(parsed.lastSyncAt) ? parsed.lastSyncAt : 0,
      lastError: typeof parsed.lastError === 'string' ? parsed.lastError : '',
    };

    if (fromLegacy) {
      try {
        store.setItem(SYNC_STORAGE_KEY, JSON.stringify(next));
      } catch (error) {
        // 迁移失败时保留旧 key，本次仍使用已读到的状态
      }
    }

    return next;
  } catch (error) {
    return defaultSyncState();
  }
}

function saveSyncState(state) {
  const next = {
    enabled: state.enabled === true && Boolean(state.code),
    code: isValidProgressCode(state.code) ? state.code : '',
    lastSyncAt: Number.isFinite(state.lastSyncAt) ? state.lastSyncAt : 0,
    lastError: typeof state.lastError === 'string' ? state.lastError : '',
  };

  const store = getStore();
  if (store) {
    try {
      store.setItem(SYNC_STORAGE_KEY, JSON.stringify(next));
    } catch (error) {
      // 忽略写入失败，页面仍可继续使用
    }
  }

  notifySyncListeners(next);
  return next;
}

function patchSyncState(patch) {
  return saveSyncState({ ...loadSyncState(), ...patch });
}

function markSynced() {
  return patchSyncState({ lastSyncAt: Date.now(), lastError: '' });
}

function markError(reason) {
  const state = loadSyncState();
  if (state.lastError === reason) return state;
  return patchSyncState({ lastError: reason });
}

/**
 * 读取当前同步状态。
 * @returns {{enabled:boolean, code:string, configured:boolean, lastSyncAt:number, lastError:string}}
 */
export function getSyncState() {
  return { ...loadSyncState(), configured: isSyncConfigured() };
}

/**
 * 订阅同步状态变化（开关、进度码、时间、错误）。
 * @param {(state: object) => void} listener
 * @returns {() => void} 取消订阅
 */
export function onSyncStateChange(listener) {
  if (typeof listener !== 'function') return () => {};
  syncListeners.add(listener);
  return () => {
    syncListeners.delete(listener);
  };
}

/* ------------------------------------------------------------------ */
/* 网络                                                                */
/* ------------------------------------------------------------------ */

async function requestJson(method, code, payload) {
  const base = getApiBase();
  if (!base) return { configured: false, ok: false, reason: 'not_configured', status: 0, data: null };

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS) : null;

  try {
    const response = await fetch(`${base}/progress/${encodeURIComponent(code)}`, {
      method,
      mode: 'cors',
      credentials: 'omit',
      cache: 'no-store',
      headers: payload ? { 'Content-Type': 'application/json' } : undefined,
      body: payload ? JSON.stringify(payload) : undefined,
      signal: controller ? controller.signal : undefined,
    });

    let data = null;
    try {
      data = await response.json();
    } catch (error) {
      data = null;
    }

    return { configured: true, ok: response.ok, status: response.status, data };
  } catch (error) {
    return { configured: true, ok: false, reason: 'network_error', status: 0, data: null };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function readRemoteProgress(data) {
  if (!data || typeof data !== 'object') return null;
  const progress = data.progress;
  if (!progress || typeof progress !== 'object') return null;
  if (!progress.courses || typeof progress.courses !== 'object') return null;
  return progress;
}

async function pullRemote(code) {
  const result = await requestJson('GET', code);

  if (!result.configured) return { status: 'not_configured' };
  if (result.status === 404) return { status: 'not_found' };
  if (!result.ok) return { status: 'error', reason: result.reason || 'http_error' };

  const progress = readRemoteProgress(result.data);
  if (!progress) return { status: 'error', reason: 'invalid_remote' };

  return {
    status: 'ok',
    progress,
    updatedAt: Number.isFinite(result.data.updatedAt) ? result.data.updatedAt : 0,
  };
}

async function pushLocal(code) {
  const result = await requestJson('POST', code, { progress: loadProgress() });
  return result.ok;
}

function applyRemote(progress) {
  applyingRemote = true;
  try {
    saveProgress(progress);
  } finally {
    applyingRemote = false;
  }
}

/* ------------------------------------------------------------------ */
/* 对外操作                                                            */
/* ------------------------------------------------------------------ */

/**
 * 开启云备份：无进度码则生成；拉取云端 → 与本地并集合并 → 回推。
 * 已存在同一进度码时等价于一次手动同步。
 * @param {string} [code]
 * @returns {Promise<{ok:boolean, code?:string, merged?:boolean, created?:boolean, reason?:string, message?:string}>}
 */
export async function enableSync(code) {
  const state = loadSyncState();
  const requested = typeof code === 'string' ? code.trim() : '';
  const nextCode = requested || state.code || generateProgressCode();

  if (!isValidProgressCode(nextCode)) {
    return { ok: false, reason: 'invalid_code', message: '进度码应为 12 位字母或数字。' };
  }

  if (!isSyncConfigured()) {
    return {
      ok: false,
      reason: 'not_configured',
      message: '当前未配置云端地址，进度只保存在本机浏览器。',
    };
  }

  patchSyncState({ enabled: true, code: nextCode, lastError: '' });

  const remote = await pullRemote(nextCode);

  if (remote.status === 'not_configured') {
    patchSyncState({ enabled: false });
    return {
      ok: false,
      reason: 'not_configured',
      message: '当前未配置云端地址，进度只保存在本机浏览器。',
    };
  }

  if (remote.status === 'ok') {
    applyRemote(mergeProgress(loadProgress(), remote.progress));
    const pushed = await pushLocal(nextCode);
    if (!pushed) {
      markError('push_failed');
      return {
        ok: true,
        code: nextCode,
        merged: true,
        reason: 'push_failed',
        message: '云端进度已合并到本机，这次上传暂未成功，稍后改动进度时会自动重试。',
      };
    }
    markSynced();
    return { ok: true, code: nextCode, merged: true };
  }

  if (remote.status === 'not_found') {
    const pushed = await pushLocal(nextCode);
    if (!pushed) {
      markError('push_failed');
      return {
        ok: true,
        code: nextCode,
        reason: 'push_failed',
        message: '已生成进度码，但首次上传暂未成功，进度仍保存在本机。',
      };
    }
    markSynced();
    return { ok: true, code: nextCode, created: true };
  }

  markError(remote.reason || 'network_error');
  return {
    ok: false,
    reason: remote.reason || 'network_error',
    code: nextCode,
    message: '暂时连不上云端，进度仍保存在本机，可稍后再试。',
  };
}

/**
 * 用进度码恢复：拉取云端 → 与本地并集合并 → 回推合并结果。
 * @param {string} code
 * @returns {Promise<{ok:boolean, code?:string, merged?:boolean, uploaded?:boolean, reason?:string, message?:string}>}
 */
export async function restoreFromCode(code) {
  const nextCode = typeof code === 'string' ? code.trim() : '';

  if (!isValidProgressCode(nextCode)) {
    return { ok: false, reason: 'invalid_code', message: '请输入 12 位字母或数字的进度码。' };
  }

  if (!isSyncConfigured()) {
    return {
      ok: false,
      reason: 'not_configured',
      message: '当前未配置云端地址，暂时无法用进度码恢复。',
    };
  }

  const remote = await pullRemote(nextCode);

  if (remote.status === 'not_found') {
    return {
      ok: false,
      reason: 'not_found',
      message: '没有找到这个进度码对应的记录，请检查是否输错。',
    };
  }

  if (remote.status !== 'ok') {
    return {
      ok: false,
      reason: remote.reason || 'network_error',
      message: '暂时读不到云端记录，本机进度没有受影响。',
    };
  }

  const merged = mergeProgress(loadProgress(), remote.progress);
  applyRemote(merged);
  patchSyncState({ enabled: true, code: nextCode, lastError: '' });

  const pushed = await pushLocal(nextCode);
  if (pushed) markSynced();
  else markError('push_failed');

  return {
    ok: true,
    code: nextCode,
    merged: true,
    uploaded: pushed,
    reason: pushed ? '' : 'push_failed',
  };
}

/**
 * 关闭云备份：停止自动推送，保留本地进度与进度码。
 * @returns {{ok:boolean, code:string, enabled:boolean}}
 */
export function disableSync() {
  const state = loadSyncState();
  if (pushTimer) {
    clearTimeout(pushTimer);
    pushTimer = null;
  }
  saveSyncState({ ...state, enabled: false, lastError: '' });
  return { ok: true, code: state.code, enabled: false };
}

/**
 * 复制进度码；不支持剪贴板 API 时降级为临时文本框 + execCommand。
 * @param {string} code
 * @returns {Promise<boolean>} 是否复制成功
 */
export async function copyProgressCode(code) {
  const value = typeof code === 'string' ? code.trim() : '';
  if (!value) return false;

  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch (error) {
    // 走降级方案
  }

  if (typeof document === 'undefined' || !document.body) return false;

  try {
    const helper = document.createElement('textarea');
    helper.value = value;
    helper.setAttribute('readonly', '');
    helper.style.position = 'fixed';
    helper.style.top = '-1000px';
    helper.style.opacity = '0';
    document.body.appendChild(helper);
    helper.select();
    helper.setSelectionRange(0, value.length);
    const ok = typeof document.execCommand === 'function' && document.execCommand('copy');
    document.body.removeChild(helper);
    return Boolean(ok);
  } catch (error) {
    return false;
  }
}

/* ------------------------------------------------------------------ */
/* 防抖推送                                                            */
/* ------------------------------------------------------------------ */

function schedulePush() {
  const state = loadSyncState();
  if (!state.enabled || !state.code || !isSyncConfigured()) return;

  if (pushTimer) clearTimeout(pushTimer);
  pushTimer = setTimeout(async () => {
    pushTimer = null;
    if (pushInFlight) {
      schedulePush();
      return;
    }

    const current = loadSyncState();
    if (!current.enabled || !current.code) return;

    pushInFlight = true;
    try {
      const ok = await pushLocal(current.code);
      if (ok) markSynced();
      else markError('push_failed');
    } finally {
      pushInFlight = false;
    }
  }, PUSH_DEBOUNCE_MS);
}

onProgressChange(() => {
  if (applyingRemote) return;
  schedulePush();
});

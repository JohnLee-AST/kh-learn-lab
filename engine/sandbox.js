/**
 * 浏览器内的 Python 运行环境。
 * 固定 Pyodide 版本从 CDN 加载，放在 Worker 里执行；主线程负责超时后终止 Worker。
 */

import { t } from './i18n.js';

export const PYODIDE_VERSION = '0.26.4';
export const PYODIDE_INDEX_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

const DEFAULT_TIMEOUT_MS = 10000;
const LOAD_TIMEOUT_MS = 120000;
const MAX_TEXT_LENGTH = 20000;

const LOAD_FAILED = () => t('运行环境加载失败，请检查网络后重试。', 'Failed to load the Python runtime. Check your network and try again.');

let worker = null;
let nextId = 0;
let ready = false;
let queue = Promise.resolve();
let preloadTask = null;

/** @type {Map<number, { resolve: Function, timer: number, kind: string, output: string, error: string }>} */
const pending = new Map();

export function isPythonReady() {
  return ready;
}

function clip(text) {
  const value = String(text ?? '');
  if (value.length <= MAX_TEXT_LENGTH) return value;
  return `${value.slice(0, MAX_TEXT_LENGTH)}\n${t('…（输出过长，已截断）', '… (output truncated)')}`;
}

function terminateWorker() {
  if (worker) {
    worker.terminate();
    worker = null;
  }
  ready = false;
}

function failPending(message) {
  const entries = Array.from(pending.values());
  pending.clear();
  entries.forEach((entry) => {
    clearTimeout(entry.timer);
    entry.resolve({ ok: false, output: entry.output, error: message });
  });
}

function handleMessage(event) {
  const data = event.data || {};

  if (data.type === 'chunk') {
    const entry = pending.get(data.id);
    if (!entry || !data.text) return;
    const key = data.stream === 'stderr' ? 'error' : 'output';
    const room = MAX_TEXT_LENGTH - entry[key].length;
    if (room > 0) entry[key] += String(data.text).slice(0, room);
    return;
  }

  if (data.type !== 'result') return;

  const entry = pending.get(data.id);
  if (!entry) return;
  pending.delete(data.id);
  clearTimeout(entry.timer);

  if (data.runtime) ready = true;
  if (!data.ok && entry.kind === 'init') terminateWorker();

  entry.resolve({
    ok: Boolean(data.ok),
    output: String(data.output ?? entry.output),
    error: data.loadFailed ? LOAD_FAILED() : String(data.error ?? entry.error),
  });
}

function ensureWorker() {
  if (worker) return worker;

  const next = new Worker(new URL('./pyodide-worker.js', import.meta.url));
  next.addEventListener('message', handleMessage);
  next.addEventListener('error', (event) => {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    console.warn('[sandbox] Worker 加载或运行失败：', event && (event.message || event.type));
    terminateWorker();
    failPending(LOAD_FAILED());
  });

  worker = next;
  return worker;
}

function dispatch(payload, timeoutMs, kind) {
  return new Promise((resolve) => {
    let target;
    try {
      target = ensureWorker();
    } catch (err) {
      resolve({
        ok: false,
        output: '',
        error: t(`无法启动运行环境：${err && err.message ? err.message : err}`, `Could not start the runtime: ${err && err.message ? err.message : err}`),
      });
      return;
    }

    const id = ++nextId;
    const timer = setTimeout(() => {
      const entry = pending.get(id);
      if (!entry) return;
      pending.delete(id);
      terminateWorker();
      failPending(t('运行已中断。', 'The run was interrupted.'));
      const seconds = Math.round(timeoutMs / 100) / 10;
      resolve({
        ok: false,
        output: entry.output,
        error: kind === 'init'
          ? t(`运行环境加载超时（超过 ${seconds} 秒）。`, `Loading the runtime timed out after ${seconds} seconds.`)
          : t(
            `运行超时（超过 ${seconds} 秒），已停止运行。检查是否有一直不结束的循环。`,
            `Timed out after ${seconds} seconds and stopped. Check for a loop that never ends.`,
          ),
      });
    }, Math.max(1000, timeoutMs));

    pending.set(id, { resolve, timer, kind, output: '', error: '' });
    target.postMessage({ ...payload, id });
  });
}

function send(payload, timeoutMs, kind) {
  const task = queue.then(
    () => dispatch(payload, timeoutMs, kind),
    () => dispatch(payload, timeoutMs, kind),
  );
  queue = task.then(
    () => undefined,
    () => undefined,
  );
  return task;
}

/**
 * 在浏览器里运行一段 Python 代码。
 * @param {string} code
 * @param {{ timeoutMs?: number }} [options]
 * @returns {Promise<{ ok: boolean, output: string, error: string }>}
 */
export async function runPython(code, { timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
  if (typeof code !== 'string') {
    return { ok: false, output: '', error: t('代码必须是一段文本。', 'Code must be a string.') };
  }

  const limit = Number.isFinite(timeoutMs) ? Math.max(1000, timeoutMs) : DEFAULT_TIMEOUT_MS;
  const result = await send({ type: 'run', code }, limit, 'run');

  return {
    ok: Boolean(result.ok),
    output: clip(result.output),
    error: clip(result.error),
  };
}

/**
 * 提前加载 Pyodide，减少第一次点击运行时的等待。
 * @param {{ timeoutMs?: number }} [options]
 * @returns {Promise<{ ok: boolean, error: string }>}
 */
export function preloadPython({ timeoutMs = LOAD_TIMEOUT_MS } = {}) {
  if (ready) return Promise.resolve({ ok: true, error: '' });
  if (!preloadTask) {
    preloadTask = send({ type: 'init' }, timeoutMs, 'init')
      .then((result) => ({ ok: Boolean(result.ok), error: result.error || '' }))
      .finally(() => {
        preloadTask = null;
      });
  }
  return preloadTask;
}

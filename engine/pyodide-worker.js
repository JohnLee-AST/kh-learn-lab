/**
 * Pyodide 运行线程。
 * 由 engine/sandbox.js 创建；固定版本从 CDN 加载，主线程在超时后直接终止本线程。
 */

const PYODIDE_VERSION = '0.26.4';
const PYODIDE_INDEX_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

let runtimePromise = null;

function loadRuntime() {
  if (!runtimePromise) {
    runtimePromise = (async () => {
      importScripts(`${PYODIDE_INDEX_URL}pyodide.js`);
      const pyodide = await self.loadPyodide({ indexURL: PYODIDE_INDEX_URL });
      try {
        // 练习不需要键盘输入，遇到 input() 直接结束，避免卡住。
        pyodide.setStdin({ stdin: () => null });
      } catch (err) {
        // 个别版本没有 setStdin，忽略即可。
      }
      return pyodide;
    })();
    runtimePromise.catch(() => {
      runtimePromise = null;
    });
  }
  return runtimePromise;
}

function formatError(err) {
  const raw = err && err.message ? err.message : String(err);
  return raw.replace(/^PythonError:\s*/, '').trim();
}

function createCapture(id, stream) {
  let text = '';
  return {
    push(chunk) {
      if (chunk === null || chunk === undefined) return;
      const piece = String(chunk);
      if (!piece) return;
      if (text.length < 20000) {
        text += piece.slice(0, 20000 - text.length);
      }
      self.postMessage({ type: 'chunk', id, stream, text: piece });
    },
    get value() {
      return text;
    },
  };
}

function pushLines(capture, chunk) {
  let text = chunk === null || chunk === undefined ? '' : String(chunk);
  if (!text) return;
  if (!text.endsWith('\n')) text += '\n';
  capture.push(text);
}

function postFailure(id, message) {
  self.postMessage({ type: 'result', id, ok: false, output: '', error: message, runtime: false, loadFailed: true });
}

self.addEventListener('message', async (event) => {
  const data = event.data || {};
  if (typeof data.id !== 'number' || !data.type) return;

  if (data.type === 'init') {
    try {
      await loadRuntime();
      self.postMessage({ type: 'result', id: data.id, ok: true, output: '', error: '', runtime: true });
    } catch (err) {
      postFailure(data.id, '运行环境加载失败，请检查网络后重试。');
    }
    return;
  }

  if (data.type !== 'run') return;

  let pyodide;
  try {
    pyodide = await loadRuntime();
  } catch (err) {
    postFailure(data.id, '运行环境加载失败，请检查网络后重试。');
    return;
  }

  const stdout = createCapture(data.id, 'stdout');
  const stderr = createCapture(data.id, 'stderr');
  let ok = true;

  try {
    pyodide.setStdout({ batched: (text) => pushLines(stdout, text) });
    pyodide.setStderr({ batched: (text) => pushLines(stderr, text) });
    await pyodide.runPythonAsync(String(data.code ?? ''));
  } catch (err) {
    ok = false;
    stderr.push(`${formatError(err)}\n`);
  }

  self.postMessage({
    type: 'result',
    id: data.id,
    ok,
    output: stdout.value,
    error: stderr.value,
    runtime: true,
  });
});

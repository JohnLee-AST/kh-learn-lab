/**
 * Python 课程课时页共用运行时（双语）。
 * 每页只需按约定写 [data-exercise] 区块，并引入本文件。
 */

import { runPython, preloadPython, isPythonReady, PYODIDE_VERSION } from '../../engine/sandbox.js';
import { judgeText, feedback } from '../../engine/judge.js';
import { isDone, setDone, onProgressChange } from '../../engine/storage.js';
import { t } from '../../engine/i18n.js';

const COURSE_ID = 'python';
const engineStatus = document.getElementById('engine-status');
const lessonProgress = document.getElementById('lesson-progress');
const lessonProgressBar = document.getElementById('lesson-progress-bar');
const contexts = [];
let warming = false;
let engineState = 'idle';

function renderEngineStatus() {
  if (!engineStatus) return;
  const messages = {
    idle: t(
      `运行环境：尚未加载（首次运行会从 CDN 加载 Pyodide ${PYODIDE_VERSION}）`,
      `Runtime: not loaded yet (the first run downloads Pyodide ${PYODIDE_VERSION} from a CDN)`,
    ),
    loading: t(
      `运行环境：正在加载 Pyodide ${PYODIDE_VERSION}，请稍候…`,
      `Runtime: loading Pyodide ${PYODIDE_VERSION}, please wait…`,
    ),
    ready: t(
      `运行环境：就绪（Pyodide ${PYODIDE_VERSION}）`,
      `Runtime: ready (Pyodide ${PYODIDE_VERSION})`,
    ),
    failed: t(
      '运行环境：加载失败，请检查网络后刷新页面重试',
      'Runtime: failed to load. Check your network and reload the page.',
    ),
  };
  engineStatus.textContent = messages[engineState];
}

function setEngineState(state) {
  engineState = state;
  renderEngineStatus();
}

function renderBusy(ctx) {
  ctx.runBtn.disabled = ctx.busy;
  ctx.judgeBtn.disabled = ctx.busy;
  if (ctx.resetBtn) ctx.resetBtn.disabled = ctx.busy;
  ctx.runBtn.textContent = ctx.busy ? t('运行中…', 'Running…') : t('运行', 'Run');
  ctx.judgeBtn.textContent = t('判定', 'Check');
  if (ctx.resetBtn) ctx.resetBtn.textContent = t('重置示例', 'Reset');
}

function renderOutput(ctx) {
  if (ctx.running) {
    ctx.output.textContent = t('正在运行…', 'Running…');
    return;
  }
  if (!ctx.lastRun) {
    ctx.output.textContent = t('还没有运行。', 'Not run yet.');
    return;
  }
  const blocks = [];
  if (ctx.lastRun.stdout) blocks.push(ctx.lastRun.stdout.replace(/\n$/, ''));
  if (ctx.lastRun.error) {
    blocks.push(`${t('运行错误：', 'Runtime error:')}\n${ctx.lastRun.error.trim()}`);
  }
  ctx.output.textContent = blocks.join('\n\n') || t('（没有输出）', '(no output)');
}

function renderFeedback(ctx) {
  const state = ctx.feedbackState;
  if (!state) {
    ctx.feedback.hidden = true;
    ctx.feedback.textContent = '';
    ctx.feedback.className = 'feedback';
    return;
  }

  if (state.type === 'judge') {
    const result = feedback(state.ok, state.zh, state.en);
    ctx.feedback.textContent = result.message;
    ctx.feedback.className = `feedback ${result.ok ? 'is-ok' : 'is-error'}`;
  } else {
    ctx.feedback.textContent = t(state.zh, state.en);
    ctx.feedback.className = 'feedback is-error';
  }
  ctx.feedback.hidden = false;
}

function renderDoneChip(ctx) {
  if (!ctx.chip) return;
  ctx.chip.textContent = isDone(COURSE_ID, ctx.id) ? t('已完成', 'Done') : t('未完成', 'Not done');
}

function renderLessonProgress() {
  if (!lessonProgress) return;
  const done = contexts.filter((ctx) => isDone(COURSE_ID, ctx.id)).length;
  const total = contexts.length || 1;
  lessonProgress.textContent = t(
    `本课已完成 ${done} / ${total} 个练习`,
    `Lesson progress: ${done} / ${total} exercises`,
  );
  if (lessonProgressBar) lessonProgressBar.style.width = `${Math.round((done / total) * 100)}%`;
}

function renderAll() {
  renderEngineStatus();
  contexts.forEach((ctx) => {
    renderBusy(ctx);
    renderOutput(ctx);
    renderFeedback(ctx);
    renderDoneChip(ctx);
  });
  renderLessonProgress();
}

async function execute(ctx, shouldJudge) {
  if (ctx.busy) return;

  ctx.busy = true;
  ctx.running = true;
  ctx.feedbackState = null;
  renderBusy(ctx);
  renderFeedback(ctx);
  renderOutput(ctx);

  const firstLoad = !isPythonReady();
  if (firstLoad) setEngineState('loading');

  const result = await runPython(ctx.editor.value, { timeoutMs: firstLoad ? 60000 : 15000 });
  ctx.busy = false;
  ctx.running = false;

  ctx.lastRun = { stdout: result.output || '', error: result.error || '' };
  renderBusy(ctx);

  if (result.ok) {
    setEngineState('ready');
  } else if (/加载失败|Failed to load/.test(ctx.lastRun.error)) {
    setEngineState('failed');
  }
  renderOutput(ctx);

  if (!shouldJudge) {
    if (ctx.lastRun.error) {
      ctx.feedbackState = {
        type: 'notice',
        zh: '代码没有顺利跑完，先看输出区的报错信息。',
        en: 'The code did not finish. Read the error in the output area.',
      };
      renderFeedback(ctx);
    }
    return;
  }

  if (ctx.lastRun.error) {
    if (/超时|Timed out/i.test(ctx.lastRun.error)) {
      ctx.feedbackState = {
        type: 'judge',
        ok: false,
        zh: '检查代码里是否有一直不结束的循环',
        en: 'Check whether a loop never ends',
      };
    } else {
      ctx.feedbackState = { type: 'judge', ok: false, zh: ctx.failHintZh, en: ctx.failHintEn };
    }
    renderFeedback(ctx);
    return;
  }

  const ok = judgeText(ctx.lastRun.stdout, ctx.expected);
  ctx.feedbackState = {
    type: 'judge',
    ok,
    zh: ok ? ctx.passHintZh : ctx.failHintZh,
    en: ok ? ctx.passHintEn : ctx.failHintEn,
  };
  renderFeedback(ctx);

  if (ok) {
    setDone(COURSE_ID, ctx.id, true);
    renderDoneChip(ctx);
    renderLessonProgress();
  }
}

function warmEngine() {
  if (warming || isPythonReady()) return;
  warming = true;
  setEngineState('loading');
  preloadPython({ timeoutMs: 120000 })
    .then((result) => {
      if (result.ok) {
        setEngineState('ready');
      } else {
        setEngineState('failed');
        if (result.error) console.warn('[sandbox]', result.error);
      }
    })
    .finally(() => {
      warming = false;
    });
}

document.querySelectorAll('[data-exercise]').forEach((section) => {
  const id = section.dataset.exercise;
  const editor = section.querySelector('[data-role="code"]');
  const runBtn = section.querySelector('[data-role="run"]');
  const judgeBtn = section.querySelector('[data-role="judge"]');
  const resetBtn = section.querySelector('[data-role="reset"]');
  const output = section.querySelector('[data-role="output"]');
  const feedbackEl = section.querySelector('[data-role="feedback"]');
  const chip = section.querySelector('[data-role="done-chip"]');

  if (!id || !editor || !runBtn || !judgeBtn || !output || !feedbackEl) return;

  const ctx = {
    id,
    expected: section.dataset.expected || '',
    passHintZh: section.dataset.passHintZh || section.dataset.passHint || '结果正确，已记入本地进度',
    passHintEn: section.dataset.passHintEn || 'Correct. This exercise is saved to your local progress',
    failHintZh: section.dataset.failHintZh || section.dataset.failHint || '对照任务说明里的预期输出，一步步检查',
    failHintEn: section.dataset.failHintEn || 'Compare your output with the expected output step by step',
    editor,
    starter: editor.value,
    runBtn,
    judgeBtn,
    resetBtn,
    output,
    feedback: feedbackEl,
    chip,
    busy: false,
    running: false,
    lastRun: null,
    feedbackState: null,
  };

  runBtn.addEventListener('click', () => execute(ctx, false));
  judgeBtn.addEventListener('click', () => execute(ctx, true));

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      editor.value = ctx.starter;
      ctx.lastRun = null;
      ctx.feedbackState = null;
      renderOutput(ctx);
      renderFeedback(ctx);
    });
  }

  editor.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      execute(ctx, false);
    }
  });

  editor.addEventListener('focus', warmEngine, { once: true });
  runBtn.addEventListener('pointerenter', warmEngine, { once: true });
  contexts.push(ctx);
});

renderAll();

onProgressChange(() => {
  contexts.forEach(renderDoneChip);
  renderLessonProgress();
});

document.addEventListener('kh-learn-lab:langchange', renderAll);

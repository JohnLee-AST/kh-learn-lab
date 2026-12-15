/**
 * KH Learn-Lab 本地进度存储
 *
 * localStorage key：kh-learn-lab.progress.v1
 * 旧版 learn-lab.progress.v1 会在首次读取时一次性迁移到新 key；旧 key 保留作回退，不再写入，之后以新 key 为准。
 * 数据结构：
 *   {
 *     "version": 1,
 *     "courses": {
 *       "co": { "co-binary-1": true },
 *       "python": { "py-01-ex1": true }
 *     }
 *   }
 *
 * 只保存题目 ID 与完成状态，不保存姓名、年龄、学校、邮箱、手机号等任何身份信息。
 */

export const STORAGE_KEY = 'kh-learn-lab.progress.v1';
export const LEGACY_STORAGE_KEY = 'learn-lab.progress.v1';
export const PROGRESS_VERSION = 1;

const listeners = new Set();
let listeningStorageEvent = false;

function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function emptyProgress() {
  return { version: PROGRESS_VERSION, courses: {} };
}

function readVersion(value) {
  return Number.isInteger(value) && value > 0 ? value : PROGRESS_VERSION;
}

/**
 * 把任意输入收敛成合法进度结构：只保留值为 true 的题目记录。
 * 非法字段一律丢弃，不抛错。
 */
function sanitizeProgress(progress) {
  const result = emptyProgress();
  if (!isPlainObject(progress)) return result;

  result.version = readVersion(progress.version);
  const courses = isPlainObject(progress.courses) ? progress.courses : {};

  Object.keys(courses).forEach((courseId) => {
    const questions = courses[courseId];
    if (!isPlainObject(questions)) return;

    const doneMap = {};
    Object.keys(questions).forEach((questionId) => {
      if (questions[questionId] === true) doneMap[questionId] = true;
    });

    if (Object.keys(doneMap).length > 0) result.courses[courseId] = doneMap;
  });

  return result;
}

function getStore() {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch (error) {
    // 某些浏览器隐私模式下访问 localStorage 会抛错
    return null;
  }
}

function cloneProgress(progress) {
  return sanitizeProgress(progress);
}

function notify(progress) {
  listeners.forEach((listener) => {
    try {
      listener(cloneProgress(progress));
    } catch (error) {
      // 单个订阅者出错不影响其他订阅者与调用方
    }
  });
}

/**
 * 读取进度；数据缺失或损坏时返回空结构，不抛错。
 * @returns {{version:number, courses:Object<string, Object<string, boolean>>}}
 */
export function loadProgress() {
  const store = getStore();
  if (!store) return emptyProgress();

  try {
    let raw = store.getItem(STORAGE_KEY);
    let fromLegacy = false;

    if (!raw) {
      raw = store.getItem(LEGACY_STORAGE_KEY);
      fromLegacy = Boolean(raw);
    }

    if (!raw) return emptyProgress();

    const parsed = sanitizeProgress(JSON.parse(raw));

    if (fromLegacy) {
      try {
        store.setItem(STORAGE_KEY, JSON.stringify(parsed));
      } catch (error) {
        // 迁移失败时保留旧 key，本次仍返回已读到的进度
      }
    }

    return parsed;
  } catch (error) {
    return emptyProgress();
  }
}

/**
 * 写入进度并通知订阅者。
 * @param {object} progress
 * @returns {object} 实际写入的规范化进度
 */
export function saveProgress(progress) {
  const next = sanitizeProgress(progress);
  const store = getStore();

  if (store) {
    try {
      store.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (error) {
      // 存储空间不足或被禁用时保持内存态可用
    }
  }

  notify(next);
  return next;
}

/**
 * @param {string} courseId
 * @param {string} questionId
 * @returns {boolean}
 */
export function isDone(courseId, questionId) {
  if (!courseId || !questionId) return false;
  const progress = loadProgress();
  const course = progress.courses[courseId];
  return Boolean(course && course[questionId] === true);
}

/**
 * 设置单题完成状态；done=false 时撤销完成状态。
 * @param {string} courseId
 * @param {string} questionId
 * @param {boolean} [done=true]
 * @returns {object} 更新后的进度
 */
export function setDone(courseId, questionId, done = true) {
  if (!courseId || !questionId) return loadProgress();

  const progress = loadProgress();
  const course = progress.courses[courseId] || {};

  if (done) {
    if (course[questionId] === true) return progress;
    course[questionId] = true;
  } else {
    if (course[questionId] !== true) return progress;
    delete course[questionId];
  }

  progress.courses[courseId] = course;
  return saveProgress(progress);
}

/**
 * 订阅进度变化。
 * @param {(progress: object) => void} listener
 * @returns {() => void} 取消订阅
 */
export function onProgressChange(listener) {
  if (typeof listener !== 'function') return () => {};

  listeners.add(listener);

  // 同一浏览器的其他标签页写入时，同步刷新本页订阅者
  if (!listeningStorageEvent && typeof window !== 'undefined' && window.addEventListener) {
    listeningStorageEvent = true;
    window.addEventListener('storage', (event) => {
      if (event.key && event.key !== STORAGE_KEY && event.key !== LEGACY_STORAGE_KEY) return;
      notify(loadProgress());
    });
  }

  return () => {
    listeners.delete(listener);
  };
}

/**
 * 合并两份进度：完成状态取并集，true 优先，绝不把已完成降级为未完成。
 * 入参不会被修改。
 * @param {object} a
 * @param {object} b
 * @returns {object}
 */
export function mergeProgress(a, b) {
  const left = sanitizeProgress(a);
  const right = sanitizeProgress(b);
  const merged = {
    version: Math.max(readVersion(left.version), readVersion(right.version)),
    courses: {},
  };

  [left, right].forEach((source) => {
    Object.keys(source.courses).forEach((courseId) => {
      const target = merged.courses[courseId] || {};
      const questions = source.courses[courseId];

      Object.keys(questions).forEach((questionId) => {
        if (questions[questionId] === true) target[questionId] = true;
      });

      if (Object.keys(target).length > 0) merged.courses[courseId] = target;
    });
  });

  return merged;
}

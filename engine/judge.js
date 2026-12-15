/**
 * 判定与反馈工具：只比较结果，不展开讲解原理。
 * 接口约定见 _coordination/CONTRACT.md 与 BILINGUAL.md。
 */

import { t } from './i18n.js';

function toText(value) {
  if (value === null || value === undefined) return '';
  return String(value);
}

/**
 * 整理文本：统一换行、可选折叠空白、去首尾空白。
 * @param {unknown} value
 * @param {{ trim?: boolean, collapseWhitespace?: boolean }} [options]
 * @returns {string}
 */
export function normalizeText(value, options = {}) {
  const { trim = true, collapseWhitespace = true } = options;
  let text = toText(value).replace(/\r\n?/g, '\n');

  if (collapseWhitespace) {
    text = text
      .split('\n')
      .map((line) => line.replace(/[ \t\f\v]+/g, ' ').trim())
      .join('\n');
  }

  if (trim) text = text.trim();
  return text;
}

/**
 * 比较两段文本（默认忽略大小写与多余空白）。
 * @param {unknown} actual
 * @param {unknown} expected
 * @param {{ trim?: boolean, caseSensitive?: boolean, collapseWhitespace?: boolean }} [options]
 * @returns {boolean}
 */
export function judgeText(actual, expected, options = {}) {
  const { trim = true, caseSensitive = false, collapseWhitespace = true } = options;

  const prepare = (value) => {
    const text = normalizeText(value, { trim, collapseWhitespace });
    return caseSensitive ? text : text.toLowerCase();
  };

  return prepare(actual) === prepare(expected);
}

/**
 * 比较选择题答案。
 * @param {unknown} actual
 * @param {unknown} expected
 * @returns {boolean}
 */
export function judgeChoice(actual, expected) {
  if (actual === null || actual === undefined) return false;
  return toText(actual).trim().toLowerCase() === toText(expected).trim().toLowerCase();
}

function cleanHint(value) {
  return toText(value)
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^[。！？!?.,，；;：:\s]+/, '')
    .replace(/[。！？!?.,，；;：:\s]+$/, '');
}

/**
 * 生成“对/错 + 一句提示”的反馈，中英各一句。
 * @param {boolean} ok
 * @param {string} [hintZh]
 * @param {string} [hintEn]
 * @returns {{ ok: boolean, message: string }}
 */
export function feedback(ok, hintZh, hintEn = hintZh) {
  const passed = Boolean(ok);
  const text = t(cleanHint(hintZh), cleanHint(hintEn));
  const prefix = passed ? t('对。', 'Correct.') : t('还不对。', 'Not quite.');

  if (!text) return { ok: passed, message: prefix };
  return { ok: passed, message: `${prefix}${t('', ' ')}${text}${t('。', '.')}` };
}

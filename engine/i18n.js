/**
 * KH Learn-Lab 语言切换（中 / 英）
 *
 * 约定（见 _coordination/BILINGUAL.md）：
 * - localStorage key：kh-learn-lab.lang，值 zh / en，默认 zh，非法值回退 zh；
 *   旧版 learn-lab.lang 会在首次读取时一次性迁移到新 key；旧 key 保留作回退，不再写入；
 * - 同步 <html lang>；
 * - 静态文案用 .i18n-zh / .i18n-en 两个块，由 CSS 根据 html[lang] 显隐；
 * - 切换按钮为 [data-lang-toggle]，按钮文案由本模块更新；
 * - 切换后派发 kh-learn-lab:langchange 事件，语言不影响题目 ID、进度数据与 URL。
 */

export const LANG_STORAGE_KEY = 'kh-learn-lab.lang';
export const LEGACY_LANG_STORAGE_KEY = 'learn-lab.lang';
export const LANG_EVENT = 'kh-learn-lab:langchange';

const DEFAULT_LANG = 'zh';
const LANG_ZH = 'zh';
const LANG_EN = 'en';

let cachedLang = null;
let bound = false;

function readStoredLang() {
  try {
    const current = localStorage.getItem(LANG_STORAGE_KEY);
    if (current === LANG_EN || current === LANG_ZH) return current;

    const legacy = localStorage.getItem(LEGACY_LANG_STORAGE_KEY);
    if (legacy === LANG_EN || legacy === LANG_ZH) {
      localStorage.setItem(LANG_STORAGE_KEY, legacy);
      return legacy;
    }

    return DEFAULT_LANG;
  } catch (error) {
    return DEFAULT_LANG;
  }
}

function isDocumentReady() {
  return typeof document !== 'undefined';
}

/**
 * 当前语言。
 * @returns {'zh' | 'en'}
 */
export function getLang() {
  if (cachedLang === LANG_ZH || cachedLang === LANG_EN) return cachedLang;
  cachedLang = readStoredLang();
  return cachedLang;
}

function applyLang(lang) {
  if (!isDocumentReady()) return;

  document.documentElement.lang = lang;

  const toggles = document.querySelectorAll('[data-lang-toggle]');
  const nextLabel = lang === LANG_ZH ? 'EN' : '中文';
  const ariaLabel = lang === LANG_ZH ? 'Switch to English' : '切换到中文';
  const title = lang === LANG_ZH ? 'Switch to English' : '切换到中文';

  toggles.forEach((toggle) => {
    toggle.textContent = nextLabel;
    toggle.setAttribute('aria-label', ariaLabel);
    toggle.setAttribute('title', title);
    toggle.setAttribute('lang', lang === LANG_ZH ? 'en' : 'zh');
  });

  const root = document.documentElement;
  const titleZh = root.getAttribute('data-title-zh');
  const titleEn = root.getAttribute('data-title-en');
  if (titleZh && titleEn) document.title = lang === LANG_EN ? titleEn : titleZh;

  document.dispatchEvent(new CustomEvent(LANG_EVENT, { detail: { lang } }));
}

/**
 * 设置语言并持久化。
 * @param {'zh' | 'en'} lang
 * @returns {'zh' | 'en'} 实际生效的语言
 */
export function setLang(lang) {
  const next = lang === LANG_EN ? LANG_EN : LANG_ZH;
  cachedLang = next;

  try {
    localStorage.setItem(LANG_STORAGE_KEY, next);
  } catch (error) {
    // 存储不可用时仅当前页面生效
  }

  applyLang(next);
  return next;
}

/**
 * 按当前语言取文本。
 * @param {string} zh
 * @param {string} [en]
 * @returns {string}
 */
export function t(zh, en) {
  if (getLang() === LANG_EN) return typeof en === 'string' ? en : zh;
  return zh;
}

/**
 * 初始化：应用当前语言、绑定切换按钮与跨标签页同步。
 * 可重复调用。
 * @param {ParentNode} [root]
 * @returns {'zh' | 'en'}
 */
export function initI18n(root = document) {
  if (!isDocumentReady()) return getLang();

  const lang = getLang();
  applyLang(lang);

  if (!bound) {
    bound = true;

    root.addEventListener('click', (event) => {
      const target = event.target;
      if (!target || typeof target.closest !== 'function') return;
      const trigger = target.closest('[data-lang-toggle]');
      if (!trigger) return;
      event.preventDefault();
      setLang(getLang() === LANG_ZH ? LANG_EN : LANG_ZH);
    });

    if (typeof window !== 'undefined' && window.addEventListener) {
      window.addEventListener('storage', (event) => {
        if (event.key !== LANG_STORAGE_KEY && event.key !== LEGACY_LANG_STORAGE_KEY) return;
        const next = event.newValue === LANG_EN
          ? LANG_EN
          : event.newValue === LANG_ZH
            ? LANG_ZH
            : readStoredLang();
        cachedLang = next;
        applyLang(cachedLang);
      });
    }
  }

  return lang;
}

if (isDocumentReady()) {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => initI18n(), { once: true });
  } else {
    initI18n();
  }
}

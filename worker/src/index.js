/**
 * KH Learn-Lab 进度码服务（Cloudflare Worker）
 *
 * 接口：
 *   GET  /progress/:code  → 200 { code, progress, updatedAt } / 404 { error: "not_found" }
 *   POST /progress/:code  → body { progress: { version: 1, courses: {...} } }
 *                          → 200 { ok: true, updatedAt }
 *   OPTIONS /progress/:code → 204（CORS 预检）
 *
 * 约束：
 * - 进度码固定 12 位 base62（[0-9A-Za-z]），随机生成，防止枚举；
 * - 请求体上限 8192 字节（按流累计，超限立即中止），只接受 { progress: { version, courses } } 结构；
 * - KV 绑定名 PROGRESS_KV，key 直接使用进度码；
 * - 不做身份校验，也不记录、不返回任何身份信息；不打印请求内容或访客信息；
 * - 所有响应带 CORS 头，错误统一为 JSON。
 */

const CODE_PATTERN = /^[0-9A-Za-z]{12}$/;
const MAX_BODY_BYTES = 8192;
const MAX_COURSES = 24;
const MAX_QUESTIONS = 1200;
const MAX_KEY_LENGTH = 64;
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Max-Age': '86400',
};

function jsonResponse(payload, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...CORS_HEADERS,
      ...extraHeaders,
    },
  });
}

function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidKey(value) {
  if (typeof value !== 'string') return false;
  if (value.length === 0 || value.length > MAX_KEY_LENGTH) return false;
  if (FORBIDDEN_KEYS.has(value)) return false;
  return !/[\u0000-\u001f\u007f]/.test(value);
}

/**
 * 校验并收敛进度结构；非法返回 null。
 * 只保留完成状态为 true 的题目，杜绝夹带其他字段。
 * @returns {{version: number, courses: Object} | null}
 */
function normalizeProgress(input) {
  if (!isPlainObject(input)) return null;
  if (input.version !== 1) return null;
  if (!isPlainObject(input.courses)) return null;

  const courseIds = Object.keys(input.courses);
  if (courseIds.length > MAX_COURSES) return null;

  const courses = {};
  let doneCount = 0;

  for (const courseId of courseIds) {
    if (!isValidKey(courseId)) return null;

    const questions = input.courses[courseId];
    if (!isPlainObject(questions)) return null;

    const questionIds = Object.keys(questions);
    if (questionIds.length > MAX_QUESTIONS) return null;

    const doneMap = {};
    for (const questionId of questionIds) {
      if (!isValidKey(questionId)) return null;

      const done = questions[questionId];
      if (typeof done !== 'boolean') return null;

      if (done) {
        doneMap[questionId] = true;
        doneCount += 1;
        if (doneCount > MAX_QUESTIONS) return null;
      }
    }

    if (Object.keys(doneMap).length > 0) courses[courseId] = doneMap;
  }

  return { version: 1, courses };
}

function parseStoredProgress(raw) {
  if (!raw) return null;
  try {
    const stored = JSON.parse(raw);
    if (!isPlainObject(stored) || !isPlainObject(stored.progress)) return null;
    return stored;
  } catch (error) {
    return null;
  }
}

async function handleGet(code, env) {
  let raw;
  try {
    raw = await env.PROGRESS_KV.get(code);
  } catch (error) {
    return jsonResponse({ error: 'storage_error' }, 500);
  }

  const stored = parseStoredProgress(raw);
  if (!stored) return jsonResponse({ error: 'not_found' }, 404);

  return jsonResponse({
    code,
    progress: stored.progress,
    updatedAt: Number.isFinite(stored.updatedAt) ? stored.updatedAt : 0,
  });
}

async function readBody(request) {
  const declared = Number(request.headers.get('content-length') || 0);
  if (Number.isFinite(declared) && declared > MAX_BODY_BYTES) {
    return { tooLarge: true };
  }

  if (!request.body) return { error: 'empty_body' };

  const reader = request.body.getReader();
  const chunks = [];
  let total = 0;

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;

      total += value.byteLength;
      if (total > MAX_BODY_BYTES) {
        try {
          await reader.cancel();
        } catch (cancelError) {
          // 取消失败不影响返回 413
        }
        return { tooLarge: true };
      }
      chunks.push(value);
    }
  } catch (error) {
    return { error: 'invalid_body' };
  }

  if (total === 0) return { error: 'empty_body' };

  const buffer = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    buffer.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return { buffer };
}

async function handlePost(request, code, env) {
  const body = await readBody(request);
  if (body.tooLarge) return jsonResponse({ error: 'payload_too_large' }, 413);
  if (body.error) return jsonResponse({ error: body.error }, 400);

  let payload;
  try {
    payload = JSON.parse(new TextDecoder().decode(body.buffer));
  } catch (error) {
    return jsonResponse({ error: 'invalid_json' }, 400);
  }

  if (!isPlainObject(payload) || !isPlainObject(payload.progress)) {
    return jsonResponse({ error: 'invalid_progress' }, 400);
  }

  const progress = normalizeProgress(payload.progress);
  if (!progress) return jsonResponse({ error: 'invalid_progress' }, 400);

  const updatedAt = Date.now();

  try {
    await env.PROGRESS_KV.put(code, JSON.stringify({ progress, updatedAt }));
  } catch (error) {
    return jsonResponse({ error: 'storage_error' }, 500);
  }

  return jsonResponse({ ok: true, updatedAt });
}

async function handleRequest(request, env) {
  const url = new URL(request.url);
  const segments = url.pathname.split('/').filter(Boolean);

  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: { ...CORS_HEADERS, 'Cache-Control': 'no-store' },
    });
  }

  if (segments.length !== 2 || segments[0] !== 'progress') {
    return jsonResponse({ error: 'not_found' }, 404);
  }

  const code = segments[1];
  if (!CODE_PATTERN.test(code)) {
    return jsonResponse({ error: 'invalid_code' }, 400);
  }

  if (!env || !env.PROGRESS_KV) {
    return jsonResponse({ error: 'kv_not_configured' }, 500);
  }

  if (request.method === 'GET') return handleGet(code, env);
  if (request.method === 'POST') return handlePost(request, code, env);

  return jsonResponse({ error: 'method_not_allowed' }, 405, {
    Allow: 'GET, POST, OPTIONS',
  });
}

export default {
  async fetch(request, env) {
    try {
      return await handleRequest(request, env);
    } catch (error) {
      return jsonResponse({ error: 'internal_error' }, 500);
    }
  },
};

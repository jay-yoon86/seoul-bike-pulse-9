/**
 * 따릉이 운영 콘솔 · 팀 공용 AI 중계 서버 (Cloudflare Worker)
 *
 *  - POST /gemini       → Google Gemini API (Secret: GEMINI_API_KEY, 선택 변수: GEMINI_MODEL)   ← 대시보드 기본
 *  - POST /v1/messages  → Anthropic Claude API (Secret: ANTHROPIC_API_KEY)                       ← 크레딧이 있을 때
 *
 * 대시보드(GitHub Pages)에 API 키를 넣으면 누구나 볼 수 있으므로, 키는 이 Worker의 Secret(ANTHROPIC_API_KEY)에만 둔다.
 * 대시보드의 Anthropic SDK가 baseURL을 이 Worker로 바꿔 /v1/messages 를 보내면, Worker가 키를 붙여 Anthropic API로 넘긴다.
 *
 * 비용 보호 (진짜 상한은 Claude Console의 워크스페이스 월 지출 한도):
 *  - 허용한 사이트(Origin)에서 온 요청만 받는다
 *  - 모델 고정, 답변 길이(max_tokens) 상한, 대화 길이·요청 크기 제한, 도구 사용 불가
 *  - 접속 IP당 1분 요청 수 제한
 */
const ALLOWED_ORIGINS = [
  'https://jay-yoon86.github.io',   // 공개 페이지
  'http://127.0.0.1:8765',          // 로컬 미리보기
  'http://localhost:8765',
];
const MODEL = 'claude-opus-5-5';
const MAX_TOKENS = 2000;            // 답변 1건 출력 상한
const MAX_MESSAGES = 12;            // 최근 대화만 전달
const MAX_BODY_BYTES = 200_000;     // 요청 크기 상한(화면 맥락 + 사업 자료 발췌)
const PER_MINUTE = 10;              // IP당 1분 요청 수
const ALLOWED_BETAS = new Set(['server-side-fallback-2026-07-01']);
const GEMINI_DEFAULT_MODEL = 'gemini-flash-latest';   // Google이 최신 Flash 모델로 연결하는 별칭
// 기본 모델이 한도 초과(429)·붐빔(503)·무응답일 때 차례로 시도. 모델마다 무료 한도가 따로 계산된다.
// 앞쪽 3개는 답변 품질이 좋은 Flash 계열(각 하루 20회), 뒤쪽 2개는 가벼운 Flash-Lite 계열(각 하루 500회)
const GEMINI_FALLBACKS = ['gemini-3.6-flash', 'gemini-3-flash-preview', 'gemini-flash-lite-latest', 'gemini-3.1-flash-lite'];
const GEMINI_WAIT_MS = 20_000;                        // 모델 하나당 첫 응답 대기 시간
const GEMINI_READ_MS = 45_000;                        // 답 전체를 받는 데 기다리는 시간
// 확인된 무료 등급 일일 한도(모델별). 예비 모델 한도는 확인되면 추가한다. 초기화: 미국 태평양 시간 자정
// AI Studio 비율 제한 화면 기준(2026-12-14, 무료 등급): Flash 하루 20회·분당 5회, Flash-Lite 하루 500회·분당 15회
const GEMINI_DAILY_LIMIT = { 'gemini-flash-latest': 20, 'gemini-3.6-flash': 20, 'gemini-3-flash-preview': 20, 'gemini-flash-lite-latest': 500, 'gemini-3.1-flash-lite': 500 };
const GEMINI_MAX_OUTPUT = 4096;                       // 답변 1건 출력 상한(생각 토큰 포함)

const hits = new Map();   // IP → [시각들] (Worker 인스턴스별 간이 제한)

function corsHeaders(req) {
  const origin = req.headers.get('Origin') || '';
  return {
    'Access-Control-Allow-Origin': ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0],
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': req.headers.get('Access-Control-Request-Headers') || 'content-type',
    'Access-Control-Max-Age': '86400',
    'Access-Control-Expose-Headers': 'x-ai-model',
    'Vary': 'Origin',
  };
}
// Anthropic API와 같은 오류 형태로 돌려주면 대시보드 SDK가 오류 종류를 그대로 구분한다
function apiError(req, status, type, message) {
  return new Response(JSON.stringify({ type: 'error', error: { type, message } }),
    { status, headers: { ...corsHeaders(req), 'content-type': 'application/json' } });
}
function overLimit(ip) {
  const now = Date.now(), list = (hits.get(ip) || []).filter(t => now - t < 60_000);
  list.push(now); hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > PER_MINUTE;
}

/* 사용 횟수: KV(바인딩 이름 USAGE)에 '태평양 시간 날짜 × 모델'별로 센다. KV가 없으면 세지 않는다 */
function ptNow() {
  const f = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
  const p = Object.fromEntries(f.formatToParts(new Date()).map(x => [x.type, x.value]));
  const left = (24 * 3600 - (+p.hour * 3600 + +p.minute * 60 + +p.second)) * 1000;
  return { date: `${p.year}-${p.month}-${p.day}`, resetAt: new Date(Date.now() + left).toISOString() };
}
async function bump(env, model, exhausted) {
  if (!env.USAGE) return;
  const k = `u:${ptNow().date}:${model}`;
  let cur = { n: 0 }; try { cur = JSON.parse(await env.USAGE.get(k)) || cur; } catch {}
  if (exhausted) cur.out = true; else cur.n = (cur.n || 0) + 1;
  await env.USAGE.put(k, JSON.stringify(cur), { expirationTtl: 2 * 86400 });
}
async function usage(req, env) {
  const { date, resetAt } = ptNow();
  const first = (env.GEMINI_MODEL || GEMINI_DEFAULT_MODEL).replace(/[^a-zA-Z0-9.\-]/g, '');
  const models = [];
  for (const m of [first, ...GEMINI_FALLBACKS.filter(x => x !== first)]) {
    let cur = { n: 0 }; try { cur = (env.USAGE && JSON.parse(await env.USAGE.get(`u:${date}:${m}`))) || cur; } catch {}
    const limit = GEMINI_DAILY_LIMIT[m] ?? null;
    models.push({ model: m, used: cur.n || 0, limit, exhausted: !!cur.out || (limit != null && (cur.n || 0) >= limit) });
  }
  return new Response(JSON.stringify({ counting: !!env.USAGE, date, resetAt, models }),
    { headers: { ...corsHeaders(req), 'content-type': 'application/json', 'cache-control': 'no-store' } });
}

/* Gemini: 대시보드가 보낸 {system, messages:[{role,content}]} → Gemini streamGenerateContent(SSE)로 변환해 그대로 흘려보낸다 */
async function gemini(req, env) {
  const raw = await req.text();
  if (raw.length > MAX_BODY_BYTES) return apiError(req, 413, 'request_too_large', '질문과 맥락이 너무 길어요.');
  let body; try { body = JSON.parse(raw); } catch { return apiError(req, 400, 'invalid_request_error', 'JSON 형식이 아니에요.'); }
  const contents = (Array.isArray(body.messages) ? body.messages : []).slice(-MAX_MESSAGES)
    .filter(m => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content.slice(0, 8000) }] }));
  while (contents.length && contents[0].role !== 'user') contents.shift();
  if (!contents.length) return apiError(req, 400, 'invalid_request_error', '질문이 없어요.');
  const first = (env.GEMINI_MODEL || GEMINI_DEFAULT_MODEL).replace(/[^a-zA-Z0-9.\-]/g, '');
  const payload = JSON.stringify({
    ...(typeof body.system === 'string' ? { systemInstruction: { parts: [{ text: body.system }] } } : {}),
    contents,
    generationConfig: { maxOutputTokens: GEMINI_MAX_OUTPUT },
  });
  // 모델마다: 붐빔(503)·서버 오류·무응답이면 1번 더 시도, 무료 한도 초과(429)면 바로 다음(예비) 모델로
  // 사용자가 고른 답변 방식: auto(고급→예비 자동), pro(Flash 계열만), lite(Flash-Lite 계열만)
  const tier = ['pro', 'lite'].includes(body.tier) ? body.tier : 'auto';
  const chain = [first, ...GEMINI_FALLBACKS.filter(m => m !== first)];
  const models = tier === 'pro' ? chain.filter(m => !/lite/.test(m)) : tier === 'lite' ? chain.filter(m => /lite/.test(m)) : chain;
  let upstream = null, model = models[0], full = '';
  const today = ptNow().date;
  outer: for (const m of models) {
    if (env.USAGE && m !== models[models.length - 1]) {
      try { const c = JSON.parse(await env.USAGE.get(`u:${today}:${m}`)); if (c && (c.out || (GEMINI_DAILY_LIMIT[m] && c.n >= GEMINI_DAILY_LIMIT[m]))) continue; } catch {}
    }
    for (let attempt = 0; attempt < 2; attempt++) {
      model = m;
      const ctl = new AbortController(); let timer = setTimeout(() => ctl.abort(), GEMINI_WAIT_MS);
      try {
        upstream = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:streamGenerateContent?alt=sse`, {
          method: 'POST', signal: ctl.signal,
          headers: { 'content-type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
          body: payload,
        });
        // 답을 끝까지 받아 본다: Google이 답하는 도중 '붐빔(UNAVAILABLE)'으로 끊는 경우가 있어서,
        // 끝 표시(finishReason)가 없으면 잘린 답으로 보고 다시 시도한다
        if (upstream.ok) {
          clearTimeout(timer); timer = setTimeout(() => ctl.abort(), GEMINI_READ_MS);
          const txt = await upstream.text();
          if (/"finishReason"/.test(txt)) { full = txt; }
          else upstream = null;
        }
      } catch { upstream = null; }
      clearTimeout(timer);
      if (full) break outer;
      if (upstream && upstream.status === 429) { await bump(env, m, true); continue outer; }
      if (upstream && upstream.status === 404) continue outer;   // 이 키로 쓸 수 없는 모델 이름이면 다음 모델로
      if (upstream && ![500, 502, 503, 504].includes(upstream.status)) break outer;
    }
  }
  if (full) {
    await bump(env, model, false);
    return new Response(full, { headers: { ...corsHeaders(req), 'content-type': 'text/event-stream; charset=utf-8', 'x-ai-model': model } });
  }
  if (!upstream) return apiError(req, 503, 'overloaded_error', 'Gemini가 지금 붐벼요. 잠시 뒤 다시 시도해 주세요.');
  if (upstream.status === 429) return apiError(req, 429, 'rate_limit_error',
    tier === 'pro' ? '고급 모델 오늘 한도를 모두 썼어요. 「빠른 답변」이나 「자동」을 골라 주세요.' : '오늘 질문 한도를 모두 썼어요. 오후 5시(한국 시간)에 초기화돼요.');
  return new Response(upstream.body, {
    status: upstream.status,
    headers: { ...corsHeaders(req), 'content-type': upstream.headers.get('content-type') || 'application/json', 'x-ai-model': model },
  });
}

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders(req) });
    const url = new URL(req.url);
    if (req.method === 'GET' && url.pathname === '/usage') {
      if (!ALLOWED_ORIGINS.includes(req.headers.get('Origin') || '')) return apiError(req, 403, 'permission_error', '허용되지 않은 사이트에서 온 요청이에요.');
      return usage(req, env);
    }
    if (req.method === 'GET' && url.pathname === '/models') {
      if (!ALLOWED_ORIGINS.includes(req.headers.get('Origin') || '')) return apiError(req, 403, 'permission_error', '허용되지 않은 사이트에서 온 요청이에요.');
      const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000', { headers: { 'x-goog-api-key': env.GEMINI_API_KEY } });
      const j = await r.json().catch(() => ({}));
      const names = (j.models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => m.name.replace('models/', ''));
      return new Response(JSON.stringify({ status: r.status, names }), { headers: { ...corsHeaders(req), 'content-type': 'application/json' } });
    }
    const route = url.pathname === '/gemini' ? 'gemini' : url.pathname === '/v1/messages' ? 'claude' : null;
    if (req.method !== 'POST' || !route) return apiError(req, 404, 'not_found_error', 'Not found');
    if (!ALLOWED_ORIGINS.includes(req.headers.get('Origin') || '')) return apiError(req, 403, 'permission_error', '허용되지 않은 사이트에서 온 요청이에요.');
    const keyName = route === 'gemini' ? 'GEMINI_API_KEY' : 'ANTHROPIC_API_KEY';
    if (!env[keyName]) return apiError(req, 500, 'api_error', `중계 서버에 ${keyName}가 등록되지 않았어요.`);

    const ip = req.headers.get('CF-Connecting-IP') || 'unknown';
    if (env.LIMITER) { const { success } = await env.LIMITER.limit({ key: ip }); if (!success) return apiError(req, 429, 'rate_limit_error', '요청이 많아요. 1분 뒤 다시 시도해 주세요.'); }
    else if (overLimit(ip)) return apiError(req, 429, 'rate_limit_error', '요청이 많아요. 1분 뒤 다시 시도해 주세요.');
    if (route === 'gemini') return gemini(req, env);

    const raw = await req.text();
    if (raw.length > MAX_BODY_BYTES) return apiError(req, 413, 'request_too_large', '질문과 맥락이 너무 길어요.');
    let body; try { body = JSON.parse(raw); } catch { return apiError(req, 400, 'invalid_request_error', 'JSON 형식이 아니에요.'); }
    if (!Array.isArray(body.messages) || !body.messages.length) return apiError(req, 400, 'invalid_request_error', 'messages가 비었어요.');

    // 허용한 필드만 골라 다시 만든다 (모델 고정 · 길이 상한 · 도구 제외)
    const messages = body.messages.slice(-MAX_MESSAGES)
      .filter(m => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
      .map(m => ({ role: m.role, content: m.content.slice(0, 8000) }));
    while (messages.length && messages[0].role !== 'user') messages.shift();
    if (!messages.length) return apiError(req, 400, 'invalid_request_error', '질문이 없어요.');
    const out = {
      model: MODEL,
      max_tokens: Math.min(Number(body.max_tokens) || MAX_TOKENS, MAX_TOKENS),
      messages,
      stream: body.stream === true,
      ...(typeof body.system === 'string' ? { system: body.system } : {}),
    };
    const betas = (req.headers.get('anthropic-beta') || '').split(',').map(s => s.trim()).filter(b => ALLOWED_BETAS.has(b));
    if (betas.length && body.fallbacks === 'default') out.fallbacks = 'default';

    const upstream = await fetch('https://api.anthropic.com/v1/messages' + (betas.length ? '?beta=true' : ''), {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
        ...(betas.length ? { 'anthropic-beta': betas.join(',') } : {}),
      },
      body: JSON.stringify(out),
    });
    return new Response(upstream.body, {
      status: upstream.status,
      headers: { ...corsHeaders(req), 'content-type': upstream.headers.get('content-type') || 'application/json' },
    });
  },
};

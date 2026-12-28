// 인스타 계정 연결 링크 (2026-12-28). 세운 님이 맥 앞에 없어도 휴대폰에서 링크를 열고 「허용」만 누르면
// 그 계정의 토큰이 KV에 잠깐 저장된다. 맥 작업이 KV에서 꺼내 GitHub 비밀값(IG_<P>_TOKEN·_ID)에 넣고 지운다.
// 공식 흐름: 통합 로그인을 포함한 Instagram API (비즈니스용 Facebook 로그인 기반, 2026-10 문서)
//   https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/get-started
// 받는 토큰은 비즈니스 통합 시스템 사용자 토큰(graph.facebook.com 용). 만료는 앱 구성(config_id)이 정한다.
// 비밀값: META_APP_SECRET. 변수: META_APP_ID, CONFIG_ID, ALLOWED(쉼표로 구분한 허용 계정).
const GRAPH = "https://graph.facebook.com/v23.0";

const page = (title, body, status = 200) => new Response(
  `<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>${title}</title>
<body style="font:20px/1.6 system-ui,sans-serif;max-width:32rem;margin:3rem auto;padding:0 1.2rem;color:#1e293b">
<h1 style="font-size:1.6rem">${title}</h1>${body}</body></html>`,
  { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "referrer-policy": "no-referrer" } });

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

async function json(res, what) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.error || data.error_message) throw new Error(`${what}: ${data.error_message || data.error?.message || res.status}`);
  return data;
}

export async function handle(req, env, fetcher = fetch) {
  const url = new URL(req.url);
  const redirectUri = `${url.origin}/callback`;
  const allowed = String(env.ALLOWED || "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);

  if (url.pathname === "/" || url.pathname === "/start") {
    const state = crypto.randomUUID();
    await env.IG_CONNECT.put(`state:${state}`, "1", { expirationTtl: 900 });
    const auth = new URL("https://www.facebook.com/dialog/oauth");
    auth.search = new URLSearchParams({
      client_id: env.META_APP_ID, config_id: env.CONFIG_ID, redirect_uri: redirectUri,
      response_type: "code", override_default_response_type: "true", prompt: "login", state,
    }).toString();
    return Response.redirect(auth.toString(), 302);
  }

  if (url.pathname === "/callback") {
    const q = url.searchParams;
    if (q.get("error")) return page("연결을 취소했어요", `<p>${esc(q.get("error_description") || q.get("error"))}</p><p>다시 하시려면 처음 링크를 여세요.</p>`, 400);
    const state = q.get("state") || "";
    if (!state || !(await env.IG_CONNECT.get(`state:${state}`))) return page("링크가 만료됐어요", "<p>처음 링크를 다시 열어 주세요(15분 안에 끝내야 해요).</p>", 400);
    await env.IG_CONNECT.delete(`state:${state}`);
    const code = (q.get("code") || "").replace(/#_$/, "");
    try {
      const tok = await json(await fetcher(`${GRAPH}/oauth/access_token?${new URLSearchParams({ client_id: env.META_APP_ID, client_secret: env.META_APP_SECRET, redirect_uri: redirectUri, code })}`), "토큰");
      const q = (o) => new URLSearchParams({ ...o, access_token: tok.access_token });
      const me = await json(await fetcher(`${GRAPH}/me?${q({ fields: "client_business_id" })}`), "비즈니스 확인");
      const accts = (await json(await fetcher(`${GRAPH}/me/assigned_instagram_accounts?${q({ fields: "id,username" })}`), "계정 확인")).data || [];
      const now = Date.now(), saved = [], skipped = [];
      for (const a of accts) {
        const username = String(a.username || "").toLowerCase();
        if (!allowed.includes(username)) { skipped.push(username); continue; }
        await env.IG_CONNECT.put(`token:${username}`, JSON.stringify({
          username, user_id: String(a.id), token: tok.access_token, client_business_id: me.client_business_id || null,
          expires_at: tok.expires_in ? new Date(now + Number(tok.expires_in) * 1000).toISOString() : null, saved_at: new Date(now).toISOString(),
        }), { expirationTtl: 7 * 86400 });
        saved.push(username);
      }
      if (!saved.length) return page("연결할 계정이 없어요", `<p>${skipped.length ? `공유된 계정(@${skipped.map(esc).join(", @")})이 연결 대상이 아니에요.` : "인스타 계정이 공유되지 않았어요."} 처음 링크를 다시 열고 연결할 계정을 골라 주세요.</p>`, 403);
      return page("연결됐어요", `<p><b>@${saved.map(esc).join(", @")}</b> 계정이 연결됐어요. 이 창은 닫으셔도 돼요.</p>`);
    } catch (e) {
      return page("연결하지 못했어요", `<p>${esc(e.message)}</p><p>잠시 뒤 처음 링크를 다시 열어 주세요.</p>`, 502);
    }
  }

  return new Response("not found", { status: 404 });
}

export default { fetch: (req, env) => handle(req, env) };

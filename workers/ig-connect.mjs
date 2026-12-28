// 인스타 계정 연결 링크 (2026-12-28). 세운 님이 맥 앞에 없어도 휴대폰에서 링크를 열고 「허용」만 누르면
// 그 계정의 장기 토큰(60일)이 KV에 잠깐 저장된다. 맥 작업이 KV에서 꺼내 GitHub 비밀값(IG_<P>_TOKEN·_ID)에 넣고 지운다.
// 공식 흐름: Instagram API with Instagram Login (Business Login)
//   https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/business-login
// 비밀값: IG_APP_ID(인스타 앱 ID), IG_APP_SECRET(인스타 앱 시크릿). 변수: ALLOWED(쉼표로 구분한 허용 계정).
const SCOPES = "instagram_business_basic,instagram_business_content_publish";
const GRAPH = "https://graph.instagram.com";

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
    const auth = new URL("https://www.instagram.com/oauth/authorize");
    auth.search = new URLSearchParams({
      enable_fb_login: "0", force_reauth: "true", client_id: env.IG_APP_ID,
      redirect_uri: redirectUri, response_type: "code", scope: SCOPES, state,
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
      const short = await json(await fetcher("https://api.instagram.com/oauth/access_token", {
        method: "POST",
        body: new URLSearchParams({ client_id: env.IG_APP_ID, client_secret: env.IG_APP_SECRET, grant_type: "authorization_code", redirect_uri: redirectUri, code }),
      }), "짧은 토큰");
      const long = await json(await fetcher(`${GRAPH}/access_token?${new URLSearchParams({ grant_type: "ig_exchange_token", client_secret: env.IG_APP_SECRET, access_token: short.access_token })}`), "장기 토큰");
      const me = await json(await fetcher(`${GRAPH}/v23.0/me?${new URLSearchParams({ fields: "user_id,username", access_token: long.access_token })}`), "계정 확인");
      const username = String(me.username || "").toLowerCase();
      if (!allowed.includes(username)) return page("이 계정은 연결 대상이 아니에요", `<p>@${esc(username)} 계정으로 로그인하셨어요. 연결할 계정으로 바꿔 다시 열어 주세요.</p>`, 403);
      const now = Date.now();
      await env.IG_CONNECT.put(`token:${username}`, JSON.stringify({
        username, user_id: String(me.user_id), token: long.access_token,
        expires_at: new Date(now + (Number(long.expires_in) || 5184000) * 1000).toISOString(), saved_at: new Date(now).toISOString(),
      }), { expirationTtl: 7 * 86400 });
      return page("연결됐어요", `<p><b>@${esc(username)}</b> 계정이 연결됐어요. 이 창은 닫으셔도 돼요.</p>`);
    } catch (e) {
      return page("연결하지 못했어요", `<p>${esc(e.message)}</p><p>잠시 뒤 처음 링크를 다시 열어 주세요.</p>`, 502);
    }
  }

  return new Response("not found", { status: 404 });
}

export default { fetch: (req, env) => handle(req, env) };

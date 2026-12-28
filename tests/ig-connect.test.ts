import { test } from "node:test";
import assert from "node:assert/strict";
import { handle } from "../workers/ig-connect.mjs";

const kv = () => { const m = new Map<string, string>(); return { m, get: async (k: string) => m.get(k) ?? null, put: async (k: string, v: string) => void m.set(k, v), delete: async (k: string) => void m.delete(k) }; };
const env = (store = kv()) => ({ IG_CONNECT: store, META_APP_ID: "app", META_APP_SECRET: "sec", CONFIG_ID: "cfg", ALLOWED: "checkfirst.82,oiyo_net" });
const ok = (o: object) => new Response(JSON.stringify(o), { status: 200 });

test("start redirects to Instagram login with a stored state", async () => {
    const e = env();
    const r = await handle(new Request("https://x.dev/start"), e);
    const loc = new URL(r.headers.get("location")!);
    assert.equal(loc.host, "www.facebook.com");
    assert.equal(loc.searchParams.get("config_id"), "cfg");
    assert.equal(loc.searchParams.get("redirect_uri"), "https://x.dev/callback");
    assert.ok(e.IG_CONNECT.m.has(`state:${loc.searchParams.get("state")}`));
});

test("callback exchanges the code and stores only allowed accounts", async () => {
    const e = env(); e.IG_CONNECT.m.set("state:s1", "1"); e.IG_CONNECT.m.set("state:s2", "1");
    const calls: string[] = [];
    const f = (user: string) => async (u: string | URL | Request) => { calls.push(String(u)); return String(u).includes("oauth/access_token") ? ok({ access_token: "long" }) : String(u).includes("assigned_instagram_accounts") ? ok({ data: [{ id: "178", username: user }] }) : ok({ client_business_id: "biz" }); };
    const r = await handle(new Request("https://x.dev/callback?code=abc%23_&state=s1"), e, f("checkfirst.82"));
    assert.equal(r.status, 200);
    assert.deepEqual((({ token, user_id, client_business_id }) => ({ token, user_id, client_business_id }))(JSON.parse(e.IG_CONNECT.m.get("token:checkfirst.82")!)), { token: "long", user_id: "178", client_business_id: "biz" });
    assert.ok(!e.IG_CONNECT.m.has("state:s1"));
    const bad = await handle(new Request("https://x.dev/callback?code=abc&state=s2"), e, f("someone"));
    assert.equal(bad.status, 403);
    assert.ok(!e.IG_CONNECT.m.has("token:someone"));
    assert.equal((await handle(new Request("https://x.dev/callback?code=abc&state=nope"), e, f("x"))).status, 400);
});

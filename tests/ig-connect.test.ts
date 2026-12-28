import { describe, expect, it } from "vitest";
// @ts-expect-error plain JS worker
import { handle } from "../workers/ig-connect.mjs";

const kv = () => { const m = new Map<string, string>(); return { m, get: async (k: string) => m.get(k) ?? null, put: async (k: string, v: string) => void m.set(k, v), delete: async (k: string) => void m.delete(k) }; };
const env = (store = kv()) => ({ IG_CONNECT: store, IG_APP_ID: "app", IG_APP_SECRET: "sec", ALLOWED: "checkfirst.82,oiyo_net" });
const ok = (o: object) => new Response(JSON.stringify(o), { status: 200 });

describe("ig-connect", () => {
  it("start redirects to Instagram login with a stored state", async () => {
    const e = env();
    const r = await handle(new Request("https://x.dev/start"), e);
    const loc = new URL(r.headers.get("location")!);
    expect(loc.host).toBe("www.instagram.com");
    expect(loc.searchParams.get("redirect_uri")).toBe("https://x.dev/callback");
    expect(e.IG_CONNECT.m.has(`state:${loc.searchParams.get("state")}`)).toBe(true);
  });

  it("callback exchanges the code and stores only allowed accounts", async () => {
    const e = env(); e.IG_CONNECT.m.set("state:s1", "1"); e.IG_CONNECT.m.set("state:s2", "1");
    const calls: string[] = [];
    const f = (user: string) => async (u: string) => { calls.push(String(u)); return String(u).includes("oauth/access_token") ? ok({ access_token: "short" }) : String(u).includes("ig_exchange_token") ? ok({ access_token: "long", expires_in: 5184000 }) : ok({ user_id: "178", username: user }); };
    const r = await handle(new Request("https://x.dev/callback?code=abc%23_&state=s1"), e, f("checkfirst.82"));
    expect(r.status).toBe(200);
    expect(JSON.parse(e.IG_CONNECT.m.get("token:checkfirst.82")!)).toMatchObject({ token: "long", user_id: "178" });
    expect(e.IG_CONNECT.m.has("state:s1")).toBe(false);
    const bad = await handle(new Request("https://x.dev/callback?code=abc&state=s2"), e, f("someone"));
    expect(bad.status).toBe(403);
    expect(e.IG_CONNECT.m.has("token:someone")).toBe(false);
    expect(await (await handle(new Request("https://x.dev/callback?code=abc&state=nope"), e, f("x"))).status).toBe(400);
  });
});

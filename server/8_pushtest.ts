// 알림 시험: 누른 사람 자신의 폰에만 8초 뒤에 알림을 하나 보낸다. 로그인 확인은 아래에서 직접 한다
import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";
const env = (k: string) => Deno.env.get(k) || "";
const secret = () => { try { const o = JSON.parse(env("SUPABASE_SECRET_KEYS")); return o.default || Object.values(o)[0]; } catch { return ""; } };
const db = createClient(env("SUPABASE_URL"), (env("SUPABASE_SERVICE_ROLE_KEY") || secret()) as string, { auth: { persistSession: false } });
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-region, x-supabase-api-version" };
const out = (o: unknown) => new Response(JSON.stringify(o), { headers: { ...cors, "Content-Type": "application/json" } });
async function send(login: string, subs: any[], k: any) {
  await new Promise((r) => setTimeout(r, 8000));
  for (const s of subs) {
    try {
      const body = JSON.stringify({ type: "update", t: Date.now(), title: "헌이네톡 알림 시험", body: "알림이 잘 와요!" });
      const d = webpush.generateRequestDetails(s.sub, body, { TTL: 300, urgency: "high", vapidDetails: { subject: "mailto:admin@a-messenger.invalid", publicKey: k.publicKey, privateKey: k.privateKey } });
      const x = await fetch(d.endpoint, { method: "POST", headers: d.headers as any, body: d.body as any });
      console.log("pushtest", login, x.status, x.ok ? "" : (await x.text()).slice(0, 200));
      if (x.status === 404 || x.status === 410) await db.from("push_subs").delete().eq("endpoint", s.endpoint);
    } catch (e) { console.log("pushtest error", login, (e as Error).message); }
  }
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const { data: u } = await db.auth.getUser((req.headers.get("Authorization") || "").replace(/^Bearer /i, ""));
    if (!u?.user) return out({ error: "다시 로그인해 주세요." });
    const { data: me } = await db.from("members").select("id,login").eq("id", u.user.id).maybeSingle();
    if (!me) return out({ error: "가족만 쓸 수 있어요." });
    const { data: subs } = await db.from("push_subs").select("endpoint,sub").eq("member", me.id);
    const { data: v } = await db.from("app_secret").select("v").eq("k", "vapid").maybeSingle();
    if (!subs?.length || !v) return out({ phones: 0 });
    (globalThis as any).EdgeRuntime.waitUntil(send(me.login, subs, JSON.parse(v.v)));
    return out({ phones: subs.length });
  } catch (e) { return out({ error: "서버 오류: " + (e as Error).message }); }
});

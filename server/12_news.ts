// 새 버전이 올라가면 가족 모두의 폰에 업데이트 알림을 한 번 보낸다. 버전은 부른 쪽이 아니라 공개된 version.json 에서 직접 읽으므로 누가 불러도 거짓 알림을 보낼 수 없다
import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";
const env = (k: string) => Deno.env.get(k) || "";
const secret = () => { try { const o = JSON.parse(env("SUPABASE_SECRET_KEYS")); return o.default || Object.values(o)[0]; } catch { return ""; } };
const db = createClient(env("SUPABASE_URL"), (env("SUPABASE_SERVICE_ROLE_KEY") || secret()) as string, { auth: { persistSession: false } });
const out = (o: unknown) => new Response(JSON.stringify(o), { headers: { "Content-Type": "application/json" } });
const num = (v: string) => v.split(".").map(Number).reduce((a, b) => a * 10000 + b, 0);
Deno.serve(async () => {
  try {
    const j = await (await fetch("https://kyujin7878-ship-it.github.io/Family-chat/version.json?t=" + Date.now())).json(), v = String(j.version || "");
    if (!/^\d+\.\d+$/.test(v)) return out({ error: "version" });
    const { data: old } = await db.from("app_secret").select("v").eq("k", "news").maybeSingle();
    if (old && num(v) <= num(old.v)) return out({ version: v, sent: 0 });
    // 동시에 두 번 불려도 한 번만 보낸다
    if (old) { const { data } = await db.from("app_secret").update({ v }).eq("k", "news").eq("v", old.v).select("k"); if (!data?.length) return out({ version: v, sent: 0 }); }
    else { const { error } = await db.from("app_secret").insert({ k: "news", v }); if (error) return out({ version: v, sent: 0 }); }
    await db.from("app_secret").upsert({ k: "version", v }); // 앱이 같은 알림을 또 보내지 않게
    const { data: key } = await db.from("app_secret").select("v").eq("k", "vapid").maybeSingle(), k = JSON.parse(key!.v);
    const { data: subs } = await db.from("push_subs").select("endpoint,sub,prefs"), note = String(j.notes || "").slice(0, 60);
    const r = await Promise.all((subs || []).map(async (s: any) => { try {
      const d = webpush.generateRequestDetails(s.sub, JSON.stringify({ type: "update", title: "헌이네톡 업데이트", body: `새 버전 ${v}이 나왔어요${note ? ": " + note : ""}. 앱을 열어 업데이트를 눌러 주세요.`, silent: s.prefs?.sound === false, t: Date.now() }), { TTL: 86400, urgency: "high", vapidDetails: { subject: "mailto:admin@a-messenger.invalid", publicKey: k.publicKey, privateKey: k.privateKey } });
      const x = await fetch(d.endpoint, { method: "POST", headers: d.headers as any, body: d.body as any }); return x.ok ? 1 : 0; } catch { return 0; } }));
    return out({ version: v, phones: r.length, sent: r.reduce((a: number, b: number) => a + b, 0) });
  } catch (e) { return out({ error: (e as Error).message }); }
});

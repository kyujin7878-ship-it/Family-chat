// 에이 서버 함수. Supabase > Edge Functions 에서 이름을 a 로 만들고 전체를 붙여넣기. (Verify JWT 는 끄기: 로그인 확인은 아래에서 직접 함)
import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

const env = (k: string) => Deno.env.get(k) || "";
const secret = () => { try { const o = JSON.parse(env("SUPABASE_SECRET_KEYS")); return o.default || Object.values(o)[0]; } catch { return ""; } };
const db = createClient(env("SUPABASE_URL"), (env("SUPABASE_SERVICE_ROLE_KEY") || secret()) as string, { auth: { persistSession: false } });
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-region, x-supabase-api-version" };
const out = (o: unknown) => new Response(JSON.stringify(o), { headers: { ...cors, "Content-Type": "application/json" } });
const mail = (login: string) => login + "@a-messenger.invalid";

async function get(k: string) { const { data } = await db.from("app_secret").select("v").eq("k", k).maybeSingle(); return data?.v as string | undefined; }
async function put(k: string, v: string) { await db.from("app_secret").upsert({ k, v }); }

async function vapid() {
  let v = await get("vapid");
  if (!v) {
    await db.from("app_secret").upsert({ k: "vapid", v: JSON.stringify(webpush.generateVAPIDKeys()) }, { onConflict: "k", ignoreDuplicates: true });
    v = await get("vapid");
  }
  return JSON.parse(v!);
}
// 안드로이드 앱(APK)으로 보내는 길: 구글 FCM
let gtok = { v: "", exp: 0 };
async function google() {
  const sa = JSON.parse(env("FCM_SA")); if (gtok.exp > Date.now()) return { sa, t: gtok.v };
  const u8 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)), e = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const now = Math.floor(Date.now() / 1000), te = new TextEncoder();
  const head = e(te.encode('{"alg":"RS256","typ":"JWT"}')) + "." + e(te.encode(JSON.stringify({ iss: sa.client_email, scope: "https://www.googleapis.com/auth/firebase.messaging", aud: sa.token_uri, iat: now, exp: now + 3600 })));
  const key = await crypto.subtle.importKey("pkcs8", u8(sa.private_key.replace(/-----[^-]+-----|\s/g, "")), { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const r = await fetch(sa.token_uri, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: head + "." + e(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, te.encode(head))) }) });
  const j = await r.json(); if (!j.access_token) throw new Error("fcm auth"); gtok = { v: j.access_token, exp: Date.now() + 3000000 }; return { sa, t: gtok.v };
}
async function fcm(s: any, p: Record<string, unknown>, ttl: number) {
  const { sa, t } = await google(), data: Record<string, string> = {}; for (const [k, v] of Object.entries(p)) if (v != null) data[k] = String(v);
  const x = await fetch(`${env("FCM_BASE") || "https://fcm.googleapis.com"}/v1/projects/${sa.project_id}/messages:send`, { method: "POST", headers: { Authorization: "Bearer " + t, "Content-Type": "application/json" }, body: JSON.stringify({ message: { token: s.sub.fcm, data, android: { priority: "HIGH", ttl: ttl + "s" } } }) });
  if (x.status === 404 || (x.status === 400 && /registration token/i.test(await x.text()))) await db.from("push_subs").delete().eq("endpoint", s.endpoint);
  return x.ok ? 1 : 0;
}
async function push(to: string[], payload: Record<string, unknown>, ttl = 2419200) {
  if (!to.length) return 0;
  const k = await vapid();
  const { data } = await db.from("push_subs").select("endpoint,sub,prefs").in("member", to);
  const r = await Promise.all((data || []).map(async (s: any) => {
    try {
      // 폰마다 정한 알림 설정을 여기서 지킨다
      const f = s.prefs || {}, p: Record<string, unknown> = { ...payload, silent: f.sound === false };
      if (p.type === "call" && f.call === false) return 0;
      if (p.type === "msg") {
        if (f[p.chat === "family" ? "group" : "dm"] === false || Number(f.mute?.[p.chat as string] || 0) > Date.now()) return 0;
        if (f.preview === false) { p.body = "새 메시지"; delete p.c; }
      }
      if (s.sub.fcm) return await fcm(s, p, ttl);
      if (p.type === "unring") return 0;
      const d = webpush.generateRequestDetails(s.sub, JSON.stringify(p), {
        TTL: ttl, urgency: "high", vapidDetails: { subject: "mailto:admin@a-messenger.invalid", publicKey: k.publicKey, privateKey: k.privateKey },
      });
      const x = await fetch(d.endpoint, { method: "POST", headers: d.headers as any, body: d.body as any });
      if (x.status === 404 || x.status === 410) await db.from("push_subs").delete().eq("endpoint", s.endpoint);
      return x.ok ? 1 : 0;
    } catch { return 0; }
  }));
  return r.reduce((a: number, b: number) => a + b, 0);
}
const newer = (a: string, b: string) => {
  const x = a.split(".").map(Number), y = b.split(".").map(Number);
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return false;
};

async function signup(b: any) {
  const login = String(b.login || "").trim().toLowerCase(), name = String(b.name || "").trim().slice(0, 20), pw = String(b.pw || "");
  if (String(b.code || "").trim().toUpperCase() !== await get("invite")) return { error: "초대 코드가 맞지 않아요." };
  if (!/^[a-z0-9_.-]{3,20}$/.test(login)) return { error: "닉네임을 골라 주세요." };
  if (!name) return { error: "이름을 적어 주세요." };
  if (!/^[0-9a-f]{64}$/.test(pw) || !b.check) return { error: "앱을 새로 열고 다시 해 주세요." };
  const { data: had } = await db.from("members").select("id").eq("login", login).maybeSingle();
  if (had) return { error: "taken" };
  const { count } = await db.from("members").select("id", { count: "exact", head: true });
  if ((count || 0) >= Number(await get("max_members") || 4)) return { error: "정해진 가족 인원이 모두 가입했어요." };
  if (count && String(b.check) !== await get("keycheck")) return { error: "관리자가 보낸 초대 링크를 눌러 들어와 주세요." };
  const { data, error } = await db.auth.admin.createUser({ email: mail(login), password: pw, email_confirm: true });
  if (error || !data.user) return { error: /already|exist/i.test(error?.message || "") ? "taken" : "가입하지 못했어요: " + error?.message };
  const { error: e2 } = await db.from("members").insert({ id: data.user.id, login, name, color: count || 0, owner: !count });
  if (!count && !e2) await put("keycheck", String(b.check));
  if (e2) { await db.auth.admin.deleteUser(data.user.id); return { error: "가입하지 못했어요. 다시 시도해 주세요." }; }
  return { ok: true };
}

export async function handle(req: Request) {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const b = await req.json();
    if (b.action === "signup") return out(await signup(b));
    const { data: u } = await db.auth.getUser((req.headers.get("Authorization") || "").replace(/^Bearer /i, ""));
    if (!u?.user) return out({ error: "다시 로그인해 주세요." });
    const { data: all } = await db.from("members").select("*");
    const me = (all || []).find((m: any) => m.id === u.user!.id);
    if (!me) return out({ error: "가족만 쓸 수 있어요." });
    const ids = (all || []).map((m: any) => m.id);
    const others = (chat: string) => ids.filter((i: string) => i !== me.id && (chat === "family" || chat.split("_").includes(i)));
    const mine = (chat: string) => chat === "family" || chat.split("_").includes(me.id);

    switch (b.action) {
      case "vapid": return out({ key: (await vapid()).publicKey });
      case "subscribe": {
        const ep = String(b.sub?.endpoint || "");
        if (!ep.startsWith("https://") && !(ep.startsWith("fcm:") && ep === "fcm:" + b.sub.fcm)) return out({ error: "알림 주소가 올바르지 않아요." });
        const { error } = await db.from("push_subs").upsert({ endpoint: ep, member: me.id, sub: b.sub, prefs: b.prefs && typeof b.prefs === "object" ? b.prefs : {} });
        return out(error ? { error: error.message } : { ok: true });
      }
      case "unsubscribe": await db.from("push_subs").delete().eq("endpoint", String(b.endpoint)).eq("member", me.id); return out({ ok: true });
      case "push": {
        const { data: m } = await db.from("messages").select("*").eq("id", String(b.id)).maybeSingle();
        if (!m || m.author !== me.id) return out({ error: "없는 메시지예요." });
        // 내용은 암호문이라 서버도 모른다. 폰의 알림 처리기가 풀어서 보여 준다
        return out({ sent: await push(others(m.chat), { type: "msg", chat: m.chat, id: m.id, author: me.id, name: me.name, title: m.chat === "family" ? "우리 가족" : me.name, body: m.chat === "family" ? me.name + ": 새 메시지" : "새 메시지", ...(m.body.length < 2800 ? { c: m.body } : {}) }) });
      }
      case "ring": {
        const chat = String(b.chat); if (!mine(chat)) return out({ error: "권한이 없어요." });
        return out({ sent: await push(others(chat), { type: "call", chat, title: me.name + "님의 음성통화", body: chat === "family" ? "우리 가족 통화 · 눌러서 받기" : "눌러서 받기" }, 45) });
      }
      case "unring": {
        const chat = String(b.chat); if (!mine(chat)) return out({ error: "권한이 없어요." });
        return out({ sent: await push(others(chat), { type: "unring", chat }, 45) });
      }
      case "ice": {
        const ice: unknown[] = [{ urls: ["stun:stun.cloudflare.com:3478", "stun:stun.l.google.com:19302"] }];
        try {
          if (env("TURN_KEY_ID") && env("TURN_KEY_TOKEN")) {
            const r = await fetch(`https://rtc.live.cloudflare.com/v1/turn/keys/${env("TURN_KEY_ID")}/credentials/generate-ice-servers`, {
              method: "POST", headers: { Authorization: "Bearer " + env("TURN_KEY_TOKEN"), "Content-Type": "application/json" }, body: '{"ttl":43200}' });
            const j = await r.json(); if (j.iceServers) ice.push(...[j.iceServers].flat());
          } else if (env("METERED_URL")) { const j = await (await fetch(env("METERED_URL"))).json(); if (Array.isArray(j)) ice.push(...j); }
        } catch { /* 중계 서버 없이 진행 */ }
        return out({ ice, relay: ice.length > 1 });
      }
      case "announce": {
        const v = String(b.version || ""); if (!/^\d+(\.\d+){1,2}$/.test(v)) return out({ error: "버전 오류" });
        const old = await get("version");
        if (old && !newer(v, old)) return out({ sent: 0 });
        await put("version", v);
        return out({ sent: old ? await push(ids.filter((i: string) => i !== me.id), { type: "update", title: "에이 업데이트", body: `새 버전(${v})이 나왔어요. 앱 아래쪽 업데이트 버튼을 눌러 주세요.` }) : 0 });
      }
    }
    const setPw = async (uid: string) => {
      if (!/^[0-9a-f]{64}$/.test(String(b.pw))) return { error: "비밀번호를 바꾸지 못했어요." };
      const { error } = await db.auth.admin.updateUserById(uid, { password: String(b.pw) });
      return error ? { error: error.message } : { ok: true };
    };
    if (b.action === "setpw") return out(await setPw(me.id));
    if (!me.owner) return out({ error: "관리자만 할 수 있어요." });
    switch (b.action) {
      case "invite": return out({ code: await get("invite") });
      case "resetpw": {
        if (!ids.includes(b.uid)) return out({ error: "없는 사람이에요." });
        return out(await setPw(b.uid));
      }
      case "remove": {
        if (!ids.includes(b.uid) || b.uid === me.id) return out({ error: "내보낼 수 없는 사람이에요." });
        const { error } = await db.auth.admin.deleteUser(b.uid);
        return out(error ? { error: error.message } : { ok: true });
      }
    }
    return out({ error: "알 수 없는 요청" });
  } catch (e) { return out({ error: "서버 오류: " + (e as Error).message }); }
}
Deno.serve(handle);

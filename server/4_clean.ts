// 저장공간이 900MB 를 넘으면 채팅의 오래된 사진·동영상부터 800MB 아래로 비운다. 로그인 확인은 아래에서 직접 한다
import { createClient } from "npm:@supabase/supabase-js@2";
const env = (k: string) => Deno.env.get(k) || "";
const secret = () => { try { const o = JSON.parse(env("SUPABASE_SECRET_KEYS")); return o.default || Object.values(o)[0]; } catch { return ""; } };
const db = createClient(env("SUPABASE_URL"), (env("SUPABASE_SERVICE_ROLE_KEY") || secret()) as string, { auth: { persistSession: false } });
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-region, x-supabase-api-version" };
const out = (o: unknown) => new Response(JSON.stringify(o), { headers: { ...cors, "Content-Type": "application/json" } });
const MB = 1048576;
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const { data: u } = await db.auth.getUser((req.headers.get("Authorization") || "").replace(/^Bearer /i, ""));
    if (!u?.user) return out({ error: "다시 로그인해 주세요." });
    const { data: me } = await db.from("members").select("id").eq("id", u.user.id).maybeSingle();
    if (!me) return out({ error: "가족만 쓸 수 있어요." });
    const { data, error } = await db.rpc("old_videos", { hi: 900 * MB, lo: 800 * MB });
    if (error) throw error;
    const names = (data || []) as string[];
    if (names.length) { const { error: e } = await db.storage.from("media").remove(names); if (e) throw e; }
    return out({ removed: names.length });
  } catch (e) { return out({ error: "정리하지 못했어요: " + (e as Error).message }); }
});

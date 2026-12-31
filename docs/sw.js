// 수정해서 올릴 때마다 이 버전과 version.json 을 같이 올리면, 가족 폰에 업데이트 버튼이 뜹니다.
importScripts("crypt.js");
const VERSION = "2.05";
const SHELL = "a-shell-" + VERSION;
const FILES = ["./", "app.js", "stickers.js", "board.js", "video.js", "call1.mp3", "call2.mp3", "crypt.js", "style.css", "font.woff2", "config.js", "supabase.js", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
// 아직 서버 주소가 없던 화면은 버튼을 누를 수 없으니 저절로 새 버전으로 바꾼다
let auto = false;
async function wasWaiting() { for (const k of await caches.keys()) if (k.startsWith("a-shell-") && k !== SHELL) { if (/-1\.[23]$/.test(k)) return true; /* 로그인 화면에 업데이트 버튼이 없던 버전 */ const r = await (await caches.open(k)).match(new URL("config.js", self.registration.scope).href); if (r && /url:\s*""/.test(await r.text())) return true; } return false; }
self.addEventListener("install", e => e.waitUntil((async () => {
  const c = await caches.open(SHELL);
  await Promise.all(FILES.map(async f => {
    const r = await fetch(f + "?v=" + VERSION, { cache: "reload" });
    if (!r.ok) throw new Error(f);
    await c.put(new URL(f, self.registration.scope).href, r);
  }));
  if (await wasWaiting()) { auto = true; self.skipWaiting(); }
})()));
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("a-shell-") && k !== SHELL) await caches.delete(k);
  await self.clients.claim();
  if (auto) for (const w of await self.clients.matchAll({ type: "window" })) w.navigate(w.url).catch(() => {});
})()));
self.addEventListener("message", e => {
  if (e.data === "update") self.skipWaiting();
  if (e.data === "version") e.ports[0].postMessage(VERSION);
});
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.endsWith("version.json") || u.pathname.endsWith("sw.js")) return;
  if (!u.href.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(SHELL);
    const hit = await c.match(e.request.mode === "navigate" ? self.registration.scope : e.request, { ignoreSearch: true });
    return hit || fetch(e.request);
  })());
});
self.addEventListener("push", e => e.waitUntil((async () => {
  let d = {}; try { d = e.data.json(); } catch {}
  const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
  if (d.type !== "update" && wins.some(w => w.visibilityState === "visible" && w.focused)) return;
  if (d.c) try {
    if (await Crypt.load()) { const o = await Crypt.openJson(d.chat, d.c, [d.id, d.chat, d.author].join("|")), t = o.b || (o.k === "image" ? "사진" : o.k === "video" ? "동영상" : "새 메시지"); d.body = (d.chat === "family" ? d.name + ": " : "") + t.slice(0, 200); }
  } catch {}
  await self.registration.showNotification(d.title || "도헌이톡", {
    body: d.body || "", icon: "icon-192.png", badge: "badge.png", tag: d.type + (d.chat || ""), renotify: true,
    data: d, requireInteraction: d.type === "call", silent: !!d.silent, ...(d.silent ? {} : { vibrate: d.type === "call" ? [600, 300, 600, 300, 600, 300, 600] : [150] }), timestamp: Date.now(),
    actions: d.type === "call" ? [{ action: "answer", title: "받기" }, { action: "decline", title: "거절" }] : [],
  });
})()));
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil((async () => {
    const d = e.notification.data || {}, answer = e.action === "answer", hash = d.chat ? "#" + (answer ? "answer-" : "") + d.chat : "";
    const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    if (e.action === "decline") { wins.forEach(w => w.postMessage({ decline: true })); return; }
    if (wins[0]) { wins[0].postMessage({ open: d.chat || "", answer }); return wins[0].focus(); }
    return self.clients.openWindow(self.registration.scope + hash);
  })());
});

// 수정해서 올릴 때마다 이 버전과 version.json 을 같이 올리면, 가족 폰에 업데이트 버튼이 뜹니다.
importScripts("crypt.js");
const VERSION = "1.0";
const SHELL = "a-shell-" + VERSION;
const FILES = ["./", "app.js", "crypt.js", "style.css", "config.js", "supabase.js", "manifest.webmanifest", "icon-192.png"];
self.addEventListener("install", e => e.waitUntil((async () => {
  const c = await caches.open(SHELL);
  await Promise.all(FILES.map(async f => {
    const r = await fetch(f + "?v=" + VERSION, { cache: "reload" });
    if (!r.ok) throw new Error(f);
    await c.put(new URL(f, self.registration.scope).href, r);
  }));
})()));
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("a-shell-") && k !== SHELL) await caches.delete(k);
  await self.clients.claim();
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
  await self.registration.showNotification(d.title || "에이", {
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

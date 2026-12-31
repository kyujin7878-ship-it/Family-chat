"use strict";
const VERSION = "2.05";
const COLORS = ["#c9678c", "#d58a72", "#9a78b8", "#c0739f", "#b0647a", "#8d7fb0"];
const FAMILY = "family", MAX = 100 * 1048576, PAGE = 60;
const $ = s => document.querySelector(s);
const cfg = window.A_CONFIG || {};

/* ---------- 작은 도구 ---------- */
function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (k === "style") Object.assign(e.style, v);
    else if (k in e && k !== "list") e[k] = v; else e.setAttribute(k, v);
  }
  e.append(...kids.flat().filter(x => x != null && x !== false));
  return e;
}
const ICONS = {
  back: "M15 5l-7 7 7 7", gear: "M4 7h16M4 12h16M4 17h16", phone: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z",
  clip: "M20 11l-8.5 8.5a5 5 0 0 1-7-7L13 4a3.4 3.4 0 0 1 5 5l-8.5 8.300a1.700 1.700 0 0 1-2.400-2.400L15 7", send: "M3 20.500l18.500-8.500L3 3.500v6.700l12 1.800-12 1.800z",
  close: "M6 6l12 12M18 6L6 18", bell: "M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4", mute: "M6 16V11a6 6 0 0 1 9-5.200M18 11v5l2 2H8M10 21h4M4 4l16 16", reply: "M9 7l-5 5 5 5M4 12h10a6 6 0 0 1 6 6v1", copy: "M9 9h11v11H9zM5 15H4V4h11v1", trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13",
  mic: "M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3ZM5 11a7 7 0 0 0 14 0M12 18v3", down: "M6 9l6 6 6-6", sync: "M20 11a8 8 0 0 0-14.3-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14.3 4L20 15M20 20v-5h-5", save: "M12 4v11M7 11l5 5 5-5M5 20h14",
  play: "M8 5l12 7-12 7z", loud: "M4 9v6h4l5 4V5L8 9ZM16.500 8.500a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12", plus: "M12 5v14M5 12h14", user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0", chat: "M12 4c-5 0-9 3.200-9 7.300 0 2.600 1.600 4.800 4 6.100L6.200 21l4-2.500c.6.1 1.200.1 1.800.1 5 0 9-3.200 9-7.300S17 4 12 4Z", more: "M5 12h.01M12 12h.01M19 12h.01",
  cog: "M10.1 5.1L10.3 2.3L13.7 2.3L13.9 5.1L15.5 5.7L17.7 4.0L20.0 6.3L18.3 8.5L18.9 10.1L21.7 10.3L21.7 13.7L18.9 13.9L18.3 15.5L20.0 17.7L17.7 20.0L15.5 18.3L13.9 18.9L13.7 21.7L10.3 21.7L10.1 18.9L8.5 18.3L6.3 20.0L4.0 17.7L5.7 15.5L5.1 13.9L2.3 13.7L2.3 10.3L5.1 10.1L5.7 8.5L4.0 6.3L6.3 4.0L8.5 5.7ZM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z",
  pen: "M4 20l1-4.500L16.500 4a2 2 0 0 1 3 0l.500.500a2 2 0 0 1 0 3L8.500 19 4 20ZM14.500 6l3.500 3.500",
  image: "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.500 9h.01",
  video: "M4 6.500h10a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2ZM16 10.500l6-3.500v10l-6-3.500", flip: "M4 8h3l1.500-2h7L17 8h3v11H4zM8.500 13.500a3.500 3.500 0 0 1 6.300-2M15.500 13.500a3.500 3.500 0 0 1-6.300 2M15.200 9.500v2.200H13M8.800 17.500v-2.200H11", micoff: "M9 9v2a3 3 0 0 0 4.500 2.600M15 11V6a3 3 0 0 0-5.700-1.300M5 11a7 7 0 0 0 11 5.700M19 11a7 7 0 0 1-.700 3M12 18v3M4 4l16 16",
  home: "M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6", one: "M5 12l4 4 10-10",
};
function icon(n) { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); const p = document.createElementNS(s.namespaceURI, "path"); p.setAttribute("d", ICONS[n]); s.append(p); return s; }
const ib = (n, label, on, cls = "") => h("button", { className: "ib " + cls, "aria-label": label, title: label, type: "button", onclick: on }, icon(n));
let toastT; function toast(t) { $(".toast")?.remove(); document.body.append(h("div", { className: "toast", role: "status" }, t)); clearTimeout(toastT); toastT = setTimeout(() => $(".toast")?.remove(), 3500); }
const ls = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { } } };
const hm = d => new Date(d).toLocaleTimeString("ko-KR", { hour: "numeric", minute: "2-digit" });
const dayKey = d => new Date(d).toDateString();
const dayName = d => { const x = new Date(d), n = new Date(); if (dayKey(x) === dayKey(n)) return "오늘"; n.setDate(n.getDate() - 1); if (dayKey(x) === dayKey(n)) return "어제"; return x.toLocaleDateString("ko-KR", { year: x.getFullYear() === new Date().getFullYear() ? undefined : "numeric", month: "long", day: "numeric", weekday: "short" }); };
const mmss = s => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
const uuid = () => crypto.randomUUID();
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ---------- 상태 ---------- */
const AN = window.AndroidA || null; // APK 안에서 열렸을 때만 있는 폰 기능 연결
const S = { me: null, members: [], msgs: new Map(), more: new Map(), reads: new Map(), chat: null, reply: null, edit: null, chans: new Map(), pres: new Map(), typing: new Map(), drafts: new Map(), vapid: null, upd: false };
const SID = uuid();
let sb;
const member = id => S.members.find(m => m.id === id);
const dm = id => [S.me.id, id].sort().join("_");
const chats = () => [FAMILY, ...S.members.filter(m => m.id !== S.me.id).map(m => dm(m.id))];
const other = chat => member(chat.split("_").find(i => i !== S.me.id));
const title = chat => chat === FAMILY ? "헌이네톡방" : other(chat)?.name || "나간 가족";
const callTitle = (chat, by) => chat === FAMILY ? (member(by)?.name || "가족") + " - 전체전화" : title(chat); // 엄마 - 전체전화
const list = chat => S.msgs.get(chat) || [];
const summary = m => m.kind === "file" ? m.body : m.kind === "image" ? (m.body || "사진") : m.kind === "video" ? (m.body || "동영상") : m.kind === "call" ? (m.meta?.vid ? "영상통화" : "보이스톡") : m.body;
const color = m => COLORS[((parseInt(m?.login?.slice(6)) || 1) - 1) % COLORS.length];
function avatar(chat, m) {
  if (chat === FAMILY) return h("div", { className: "av four" }, ...S.members.slice(0, 4).map(x => h("i", { style: { background: color(x) } }, x.name.slice(0, 1))));
  const u = Pics.sm.get("av-" + m?.id) || Pics.val.get("av-" + m?.id); return h("div", { className: "av", "data-u": m?.id || "", style: { background: color(m) } }, (m?.name || "?").trim().slice(0, 1), u && h("img", { className: "pf", src: u, alt: "" }));
}
const online = uid => !!member(uid)?.active; // 접속 중 = 로그인한 상태. 앱을 꺼도 로그아웃하기 전까지는 접속 중이다

async function fn(action, body = {}) {
  const { data, error } = await sb.functions.invoke("a", { body: { action, ...body } });
  if (error) throw new Error("서버에 연결하지 못했어요.");
  if (data.error) throw new Error(/관리/.test(data.error) ? "지금은 할 수 없어요." : data.error);
  return data;
}

/* ---------- 로그인 ---------- */
const FIRST = "0000"; // 처음 비밀번호는 모두 같다. 시험 단계라 닉네임과 0000 만으로 들어온다 (config.js 의 test)
const loginId = i => "family" + (+i + 1); // 화면에는 닉네임만 보인다
const ANDROID_WEB = !AN && /Android/.test(navigator.userAgent);
function installScreen() { // 안드로이드 브라우저에서 열면 앱부터 받게 한다
  const full = location.href.split("#")[0];
  const out = "kakaotalk://web/openExternal?url=" + encodeURIComponent(full), kakao = /KAKAOTALK/i.test(navigator.userAgent);
  $(".login")?.remove(); $("#app").style.display = "none";
  document.body.append(h("div", { className: "login" }, h("form", { onsubmit: e => e.preventDefault() }, h("img", { src: "icon-192.png", alt: "" }), h("h1", {}, "도헌이톡"),
    ...(kakao ? [h("p", { className: "step" }, "설치하려면 브라우저로 열어 주세요."), h("a", { className: "btn", href: out }, "브라우저로 열기")] : [
      h("p", { className: "step" }, "1. 앱을 받아 설치하세요."), h("a", { className: "btn", href: "A.apk", download: "A.apk" }, "앱 받기"),
      h("p", { className: "hint" }, "‘출처를 알 수 없는 앱’ 안내가 나오면 설정에서 허용을 켜고 돌아오세요."),
      h("p", { className: "step" }, "2. 설치가 끝나면 홈 화면에서 도헌이톡을 여세요.")]))));
  if (kakao) setTimeout(() => { location.href = out; }, 400);
}
function loginScreen(err) { // 가입과 로그인을 한 화면에서. 처음이면 자동으로 가입된다
  if (/^#join-/.test(location.hash)) history.replaceState(null, "", "./"); // 예전 초대 링크
  Crypt.useText(cfg.test.key);
  const saved = ls.get("a-login"), names = JSON.parse(ls.get("a-names") || "{}");
  const f = h("form", { onsubmit: submit },
    h("img", { src: "icon-192.png", alt: "" }), h("h1", {}, "도헌이톡"),
    h("select", { className: "in", name: "who", required: true, "aria-label": "닉네임 선택" },
      h("option", { value: "", disabled: true, selected: saved == null }, "닉네임 선택"), ...cfg.family.map((n, i) => h("option", { value: String(i), selected: saved === String(i) }, names[loginId(i)] || n))),
    h("input", { className: "in", name: "pw", type: "password", placeholder: "비밀번호", required: true, autocomplete: "current-password" }),
    h("p", { className: "err", role: "alert" }, err || ""),
    h("button", { className: "btn", name: "go" }, "시작하기"));
  $("#app").replaceChildren(); $(".login")?.remove();
  $("#app").style.display = "none"; document.body.append(h("div", { className: "login" }, f));
  async function submit(e) {
    e.preventDefault(); const v = Object.fromEntries(new FormData(f)), E = f.querySelector(".err"), login = loginId(v.who); E.textContent = ""; f.go.disabled = true;
    const signIn = async pw => { const { error } = await sb.auth.signInWithPassword({ email: login + "@a-messenger.invalid", password: pw }); if (error && !/invalid/i.test(error.message)) throw new Error("연결하지 못했어요. 인터넷을 확인해 주세요."); return !error; };
    try {
      const auth = await Crypt.password(login, v.pw);
      if (!await signIn(auth)) {
        if (v.pw !== FIRST) throw new Error("비밀번호가 맞지 않아요. 처음이면 0000이에요.");
        try { await fn("signup", { code: cfg.test.code, name: cfg.family[v.who], login, pw: auth, check: await Crypt.check() }); } catch (x) { throw x.message === "taken" ? new Error("비밀번호가 맞지 않아요.") : x; }
        if (!await signIn(auth)) throw new Error("다시 시도해 주세요.");
      }
      await Crypt.save(); ls.set("a-login", v.who); keep(login, auth);
      await enter();
    } catch (x) { E.textContent = x.message; f.go.disabled = false; }
  }
}

// 로그아웃 버튼을 누르기 전에는 로그인이 풀리지 않게 한다. 비밀번호가 아니라 거기서 만든 로그인 값만 폰에 둔다
function keep(login, auth) { ls.set("a-auto", login ? JSON.stringify({ login, auth }) : null); }
async function relogin() { // true: 다시 로그인됨, false: 로그인 화면으로, null: 인터넷 문제라 기다림
  let a; try { a = JSON.parse(ls.get("a-auto")); } catch { } if (!a) return ls.get("a-auth") ? null : false;
  const { error } = await sb.auth.signInWithPassword({ email: a.login + "@a-messenger.invalid", password: a.auth }).catch(e => ({ error: e }));
  if (!error) return true; if (error.code !== "invalid_credentials" && !/invalid login/i.test(error.message || "")) return null; keep(null); return false; // 비밀번호가 바뀌었거나 내보내진 경우
}
async function enter() {
  let { data: { session } } = await sb.auth.getSession();
  if (!Crypt.has()) await Crypt.load(); if (!Crypt.has() && cfg.test) { Crypt.useText(cfg.test.key); await Crypt.save().catch(() => { }); }
  if (!session) { const r = await relogin(); if (r === null) return retryLater(); if (!r) return loginScreen(); ({ data: { session } } = await sb.auth.getSession()); if (!session) return retryLater(); }
  if (!Crypt.has()) { await sb.auth.signOut({ scope: "local" }); return loginScreen("다시 로그인해 주세요."); }
  await sb.realtime.setAuth();
  const { data, error } = await sb.from("members").select("*").order("login");
  if (error) { shell(); return retryLater(); }
  S.members = data; S.me = data.find(m => m.id === session.user.id);
  if (!S.me) { // 정말 내보내진 것인지 서버에 확인한 뒤에만 로그아웃한다
    const gone = await fn("vapid").then(() => false, x => /가족만/.test(x.message)); if (!gone) return retryLater();
    keep(null); await sb.auth.signOut({ scope: "local" }); return loginScreen("가족 명단에 없는 아이디예요."); }
  if (S.me.active === false) { S.me.active = true; sb.from("members").update({ active: true }).eq("id", S.me.id).then(() => { }); }
  if (S.me.ver !== VERSION) { S.me.ver = VERSION; sb.from("members").update({ ver: VERSION }).eq("id", S.me.id).then(() => { }, () => { }); }
  $(".login")?.remove(); $("#app").style.display = "";
  AN?.setKey(Crypt.text());
  shell(); await sync(); listen(); route(); notifySetup(false); announce(); Bg.load(); Fig.load(); takeShared(); setTimeout(bigCall, 5000);
}
function retryLater() { $("#app").replaceChildren(h("div", { className: "empty" }, "연결 중이에요…")); setTimeout(enter, 3000); }

/* ---------- 불러오기와 실시간 ---------- */
const aad = m => [m.id, m.chat, m.author].join("|");
async function dec(rows) { // 받은 암호문을 폰에서 푼다
  return Promise.all(rows.map(async r => { if (r.kind === "call") return { ...r, author: r.meta?.by || r.author }; try { const o = await Crypt.openJson(r.chat, r.body, aad(r)); return { ...r, kind: ["image", "video", "file"].includes(o.k) ? o.k : "text", body: String(o.b || ""), meta: o.m || {}, edited: !!o.e }; } catch { return { ...r, kind: "text", body: "풀 수 없는 메시지예요.", path: null, meta: {} }; } }));
}
function merge(chat, rows) {
  const map = new Map(list(chat).map(m => [m.id, m]));
  for (const r of rows) { const old = map.get(r.id); if (old?.local) URL.revokeObjectURL(old.local); map.set(r.id, r); }
  S.msgs.set(chat, [...map.values()].sort((a, b) => a.created_at < b.created_at ? -1 : a.created_at > b.created_at ? 1 : 0));
}
async function sync() {
  const [mem, reads, ...pages] = await Promise.all([
    sb.from("members").select("*").order("login"), sb.from("reads").select("*"),
    ...chats().map(c => sb.from("messages").select("*").eq("chat", c).order("created_at", { ascending: false }).limit(PAGE))]);
  if (mem.data?.length) { S.members = mem.data; S.me = member(S.me.id) || S.me; }
  await Promise.all(pages.map(async p => { if (p.data) p.data = await dec(p.data); }));
  Pics.load(); ls.set("a-names", JSON.stringify(Object.fromEntries(S.members.map(m => [m.login, m.name]))));
  for (const r of reads.data || []) S.reads.set(r.chat + r.member, r.at);
  chats().forEach((c, i) => {
    const d = pages[i]?.data; if (!d) return;
    // 다른 폰에서 지운 메시지도 사라지도록, 받은 구간은 서버 내용으로 맞춘다
    const from = d.length === PAGE ? d[d.length - 1].created_at : "";
    const got = new Set(d.map(m => m.id));
    S.msgs.set(c, list(c).filter(m => m.state || m.created_at < from || got.has(m.id)));
    if (!S.more.has(c)) S.more.set(c, d.length === PAGE);
    merge(c, d);
  });
  renderList(); renderMsgs(); markRead(); Box.load().catch(() => { }); catchUp().catch(() => { });
}
async function catchUp() { // 안 읽은 글이 한 번에 받은 60개보다 많으면, 마지막으로 읽은 데까지 더 받아야 숫자가 맞다 (300개까지)
  const c = FAMILY;
  for (let i = 0; i < 4; i++) {
    const at = Date.parse(S.reads.get(c + S.me.id) || 0), first = list(c).find(m => !m.state); if (S.chat || !first || !S.more.get(c) || Date.parse(first.created_at) <= at) return;
    S.more.set(c, false); const { data } = await sb.from("messages").select("*").eq("chat", c).lt("created_at", first.created_at).order("created_at", { ascending: false }).limit(PAGE);
    if (!data) return S.more.set(c, true); merge(c, await dec(data)); S.more.set(c, data.length === PAGE); renderList(); renderMsgs();
  }
}
let dbChan, syncT; const syncSoon = () => { clearTimeout(syncT); syncT = setTimeout(() => S.me && sync().catch(() => { }), 300); };
function listen() {
  dbChan?.unsubscribe(); let first = true;
  dbChan = sb.channel("db-" + SID)
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages" }, async p => {
      const [m] = await dec([p.new]); merge(m.chat, [m]);
      if (S.typing.get(m.chat)?.uid === m.author) S.typing.delete(m.chat);
      if (m.author !== S.me.id && m.kind !== "call" && !(S.chat === m.chat && !document.hidden)) alertIn(m);
      renderList(); if (m.chat === S.chat || (S.chat && m.kind === "call")) { renderMsgs(); markRead(); }
    })
    .on("postgres_changes", { event: "UPDATE", schema: "public", table: "messages" }, async p => { const [m] = await dec([p.new]); if (list(m.chat).some(x => x.id === m.id)) { merge(m.chat, [m]); renderList(); if (m.chat === S.chat) renderMsgs(); } })
    .on("postgres_changes", { event: "DELETE", schema: "public", table: "messages" }, p => drop(p.old.id))
    .on("postgres_changes", { event: "*", schema: "public", table: "reads" }, p => { const r = p.new; if (!r?.chat) return; S.reads.set(r.chat + r.member, r.at); renderList(); if (r.chat === S.chat) renderMsgs(); })
    .on("postgres_changes", { event: "*", schema: "public", table: "votes" }, p => { if (p.new?.c) Box.got(p.new); })
    .on("postgres_changes", { event: "*", schema: "public", table: "members" }, async () => { await sync(); openChans(); })
    .subscribe(s => { if (s === "SUBSCRIBED") { if (!first) syncSoon(); first = false; } });
  openChans();
}
function drop(id) { if (Box.old) Box.old = Box.old.filter(m => m.id !== id); setTimeout(() => Box.redraw()); setTimeout(() => S.chat && renderMsgs()); for (const [c, l] of S.msgs) if (l.some(m => m.id === id)) { const x = l.find(m => m.id === id); if (x.path) caches.open("a-media").then(k => k.delete("https://media.local/" + x.path)).catch(() => { }); if (S.reply?.id === id) { S.reply = null; replyBar(); } if (S.edit?.id === id) endEdit(); S.msgs.set(c, l.filter(m => m.id !== id)); renderList(); if (c === S.chat) renderMsgs(); } }
function openChans() {
  for (const c of chats()) {
    if (S.chans.has(c)) continue;
    const ch = sb.channel(c, { config: { private: true, presence: { key: SID }, broadcast: { self: false } } });
    S.chans.set(c, ch);
    ch.on("presence", { event: "sync" }, () => {
      S.pres.set(c, Object.entries(ch.presenceState()).map(([sid, a]) => ({ sid, ...a[a.length - 1] })));
      renderList(); headSub(); Call.presence(c);
    }).on("broadcast", { event: "typing" }, ({ payload }) => {
      S.typing.set(c, { uid: payload.uid, t: Date.now() }); headSub(); renderList(); setTimeout(() => { headSub(); renderList(); }, 4200);
    }).on("broadcast", { event: "sig" }, ({ payload }) => Call.receive(c, payload))
      .on("broadcast", { event: "decline" }, ({ payload }) => Call.declined(c, payload))
      .subscribe(s => { if (s === "SUBSCRIBED") track(c); });
  }
}
function track(c) { // 단톡방에는 1:1 통화도 "누가 누구와 통화 중"인지만 알린다
  const k = Call.cur; S.chans.get(c)?.track({ uid: S.me.id, call: k?.chat === c ? { id: k.id, at: k.at, by: k.by, mute: k.mute, vid: k.vid ? 1 : 0, cam: !!k.cam } : null, ...(c === FAMILY && k ? { on: { id: k.id, by: k.by, to: k.chat === FAMILY ? null : k.chat.split("_").find(i => i !== k.by) } } : {}) });
  if (c !== FAMILY) track(FAMILY);
}
function talks() { // 지금 하고 있는 통화들
  const o = new Map(); for (const p of S.pres.get(FAMILY) || []) { const c = p.on; if (!c?.id || !member(p.uid)) continue; if (!o.has(c.id)) o.set(c.id, { by: c.by, to: c.to, who: new Set() }); o.get(c.id).who.add(p.uid); } return [...o.values()];
}
const talking = uid => talks().some(t => t.who.has(uid) && t.who.size > 1);
function callText() {
  const nm = i => member(i)?.name || "가족";
  return talks().map(t => t.to ? (t.who.size > 1 ? `${nm(t.by)} · ${nm(t.to)} 통화 중` : `${nm(t.by)} → ${nm(t.to)} 전화 거는 중…`)
    : t.who.size > 1 ? S.members.filter(m => t.who.has(m.id)).map(m => m.name).join(", ") + " 전체전화 중" : `${nm([...t.who][0])} 전체전화 거는 중…`).join(" / ");
}
const lastOther = chat => { const l = list(chat); for (let i = l.length - 1; i >= 0; i--) if (l[i].author !== S.me.id) return l[i]; };
function unread(chat) { const at = Date.parse(S.reads.get(chat + S.me.id) || 0); return list(chat).filter(m => m.author !== S.me.id && !m.state && !(m.kind === "call" && m.meta?.to && m.meta.to !== S.me.id) && Date.parse(m.created_at) > at).length; } // 남들끼리 한 전화는 안 읽은 수에 넣지 않는다
function markRead() {
  const c = S.chat; if (!c || document.hidden) return; const m = lastOther(c);
  if (!m || Date.parse(m.created_at) <= Date.parse(S.reads.get(c + S.me.id) || 0)) return;
  S.reads.set(c + S.me.id, m.created_at); renderList();
  sb.from("reads").upsert({ chat: c, member: S.me.id, at: m.created_at }).then(() => { });
  navigator.serviceWorker?.ready.then(r => r.getNotifications({ tag: "msg" + c })).then(n => n?.forEach(x => x.close())).catch(() => { });
}
// 아직 안 읽은 사람 수 (말풍선 옆 숫자)
const left = m => m.kind === "call" || m.state ? 0 : (m.chat === FAMILY ? S.members : S.members.filter(o => m.chat.includes(o.id))).filter(o => o.id !== m.author && Date.parse(S.reads.get(m.chat + o.id) || 0) < Date.parse(m.created_at)).length + (m.chat === FAMILY ? Math.max(0, cfg.family.length - S.members.length) : 0); // 헌이네톡방은 늘 네 명 기준: 3 → 2 → 1 → 없음

/* ---------- 화면 틀 ---------- */
function shell() {
  if ($(".main")) return;
  $("#app").replaceChildren(
    h("button", { className: "callbar", hidden: true, onclick: () => Call.show(true) }),
    h("div", { className: "main" },
      h("section", { className: "side" }, h("header", {}, h("h1", {}, "우리가족"), ib("cog", "설정", () => { location.hash = "settings"; })), h("div", { className: "tip", hidden: true }), h("div", { className: "list" }),
        h("nav", { className: "tabs" }, ...[["family", "user", "가족"], ["chats", "chat", "채팅"], ["more", "more", "더보기"]].map(([k, i, t]) => h("button", { "data-t": k, onclick: () => { if (k === "more") location.hash = "settings"; else if (k === "chats") open1(FAMILY); else if (S.chat) location.hash = ""; } }, icon(i), h("span", {}, t), k !== "more" && h("em", { hidden: true }))))),
      h("section", { className: "room" })));
  showUpdate(); tip();
}
function typingText(chat) { const t = S.typing.get(chat); return t && Date.now() - t.t < 4000 && t.uid !== S.me.id ? (chat === FAMILY ? (member(t.uid)?.name || "") + " 입력 중…" : "입력 중…") : ""; }
const open1 = c => { if (S.chat) location.replace("#" + c); else location.hash = c; };
function profile(m) { location.hash = "who-" + m.id; }
function whoPage(m) { // 가족 이름을 누르면: 프로필 사진, 배경, 한마디. 내 것만 고칠 수 있다
  const me = m.id === S.me.id, bg = Pics.val.get("pb-" + m.id), st = Pics.val.get("st-" + m.id), old = $(".pro"), pic = Pics.val.get("av-" + m.id), a = avatar(null, m);
  if (pic) { a.setAttribute("role", "button"); a.setAttribute("aria-label", "프로필 사진 크게 보기"); a.onclick = () => bigPic(m.name + " 프로필 사진", pic); }
  const o = h("div", { className: "ov pro", "data-u": m.id, style: bg ? { backgroundImage: `url("${bg}")` } : { backgroundColor: color(m) }, onclick: e => { if (bg && !e.target.closest("button,.av,b,p")) bigPic(m.name + " 배경", bg); } }, h("header", {}, ib("back", "뒤로", () => { if (history.length > 1) history.back(); else location.hash = ""; })),
    h("div", { className: "who3" }, a, h("b", {}, m.name), st && (me ? h("p", { role: "button", "aria-label": "한마디 고치기", onclick: () => Pics.menu("st") }, st) : h("p", {}, st)),
      h("div", { className: "ctl" }, h("button", { onclick: () => me ? Pics.menu() : Call.start(dm(m.id)) }, h("span", { className: "cb" }, icon(me ? "pen" : "phone")), me ? "프로필 편집" : "음성통화"), !me && h("button", { onclick: () => Call.start(dm(m.id), true) }, h("span", { className: "cb" }, icon("video")), "영상통화"))));
  old ? old.replaceWith(o) : document.body.append(o);
}
// 프로필 사진 아래의 버전. 최신이면 핑크, 아니면 회색 숫자. 버전을 알리지 않던 예전 앱은 숫자를 몰라 "업데이트 전"
const vnum = x => String(x || 0).split(".").reduce((a, b) => a * 1000 + (+b || 0), 0); // 1.99 < 2.00
const verTag = m => { const v = m.id === S.me.id ? VERSION : m.ver, ok = v && vnum(v) >= Math.max(vnum(VERSION), ...S.members.map(x => vnum(x.ver))); return h("small", { className: "ver" + (ok ? " new" : "") }, v ? "v" + v : "업데이트 전"); };
function familyList(L) {
  const row = m => { const a = avatar(null, m); a.classList.add("lamp", m.id === S.me.id || online(m.id) ? "on" : "off"); return h("div", { className: "row fam", role: "button", tabIndex: 0, onkeydown: e => { if (e.key === "Enter" && e.target === e.currentTarget) profile(m); }, onclick: () => profile(m) }, h("div", { className: "avv" }, a, verTag(m)), h("div", { className: "mid" }, h("b", {}, m.name), h("p", {}, m.id === S.me.id ? "나" : typingText(dm(m.id)) || (Call.active(dm(m.id)) || talking(m.id) ? "통화 중" : online(m.id) ? "접속 중" : "")), ...(Pics.val.get("st-" + m.id) ? [h("i", { className: "br" }), h("span", { className: "mot" }, Pics.val.get("st-" + m.id))] : [])), ...(m.id === S.me.id ? [] : [["phone", "전화"], ["video", "영상통화"]]).map(([i, t]) => h("button", { className: "fcall" + (i === "video" ? " fvid" : ""), type: "button", "aria-label": m.name + "에게 " + t + " 걸기", onclick: e => { e.stopPropagation(); Call.start(dm(m.id), i === "video"); } }, icon(i)))); }; // 나에게는 전화 버튼이 없다
  // 늘 아빠·엄마·규진·효정 순서로. 아직 안 들어온 가족도 자리를 보여 준다
  const all = cfg.family.map((name, i) => S.members.find(m => m.login === loginId(i)) || { id: "", name, login: loginId(i) });
  const wait = m => { const a = avatar(null, m); a.classList.add("lamp", "off"); return h("div", { className: "row fam wait" }, a, h("div", { className: "mid" }, h("b", {}, m.name))); };
  L.replaceChildren(...all.map(m => m.id ? row(m) : wait(m)));
}
function renderList() {
  const L = $(".list"); if (!L || !S.me) return;
  const t = unread(FAMILY); document.title = t ? `(${t}) 도헌이톡` : "도헌이톡"; navigator.setAppBadge?.(t).catch(() => { });
  const now = typingText(FAMILY) || callText(); $(".side h1").replaceChildren(`우리가족 - ${S.members.length}명`, now ? h("small", { className: "fsub" }, now) : ""); $(".tabs [data-t=family]").classList.add("on");
  const e = $(".tabs [data-t=chats] em"); e.hidden = !t; e.textContent = t > 99 ? "99+" : t; // 헌이네톡방의 안 읽은 수
  familyList(L);
}

/* ---------- 대화방 ---------- */
let stick = true, nodes = new Map(), lastTyping = 0;
function route() {
  if (!S.me) return;
  const k = location.hash.slice(1); if ($(".gate.app")) { if (k === "app") return; apkLater(); } else if (k === "app") return location.replace("#");
  if (k.startsWith("answer-")) { Call.auto = { c: k.slice(7), t: Date.now() }; return location.replace("#" + (k.slice(7) === FAMILY ? FAMILY : "")); }
  $(".view")?.remove(); $(".set")?.remove(); $(".sheetbg")?.remove(); $(".pro")?.remove();
  if (k.startsWith("who-") && member(k.slice(4))) return whoPage(member(k.slice(4)));
  if (k === "settings") return settings(); if (k === "notice") return noticePage(); if (k === "notice-show") return showPage(); if (k === "view") return viewPage(); if (k === "media") return mediaPage(); if (k === "box") return Box.open(); if (k.startsWith("box-")) return Box.page(k.slice(4));
  const c = k === FAMILY ? k : null; // 개인톡은 없다. 1:1 은 통화만
  if (c === S.chat && (c || $(".pick"))) return;
  if (S.chat && $("#msg") && !S.edit) S.drafts.set(S.chat, $("#msg").value);
  S.chat = c; S.reply = S.edit = null; stick = true; nodes = new Map();
  $(".main").classList.toggle("open", !!c); renderRoom(); renderList(); markRead();
}
window.addEventListener("hashchange", route);
function renderRoom() {
  const R = $(".room"), c = S.chat; if (!c) return R.replaceChildren(h("div", { className: "pick" }, h("span", {}, "대화를 골라 주세요")));
  const box = h("textarea", { id: "msg", placeholder: "메시지", rows: 1, value: S.drafts.get(c) || "", "aria-label": "메시지", oninput: e => { grow(e); menList(); }, onclick: menList, onkeydown: e => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing && matchMedia("(pointer:fine)").matches) { e.preventDefault(); sendText(); } }, onpaste: e => { const f = [...e.clipboardData.files]; if (f.length) { e.preventDefault(); preview(f); } } });
  const file = h("input", { type: "file", id: "file", accept: "image/*,video/*", multiple: true, hidden: true, onchange: () => { const f = [...file.files]; file.value = ""; if (f.length) preview(f); } });
  const wall = h("div", { className: "wall", onscroll: () => { stick = wall.scrollHeight - wall.scrollTop - wall.clientHeight < 80; down.hidden = stick; if (wall.scrollTop < 120) older(); } });
  const down = h("button", { className: "down", hidden: true, "aria-label": "맨 아래로", onclick: () => { stick = true; bottom(); } }, icon("down"));
  R.replaceChildren(
    h("header", {}, ib("back", "뒤로", () => { if (history.length > 1) history.back(); else location.hash = ""; }, "back"), h("button", { className: "who", onclick: () => c === FAMILY ? muteMenu(c) : profile(other(c)) }, h("div", {}, h("b", {}, title(c), c === FAMILY && h("i", { className: "cnt" }, String(S.members.length))), h("small", { id: "sub" }))), ib("bell", "알림 설정", () => muteMenu(c)), ib("phone", "음성통화", () => c === FAMILY ? callMenu() : Call.start(c)), c === FAMILY && ib("gear", "채팅방 메뉴", () => Box.go(""))),
    h("div", { className: "bpin", hidden: true }),
    h("div", { className: "join", hidden: true }, h("span", {}, "통화 중이에요"), h("button", { className: "btn g", onclick: () => Call.join(c) }, "참여")),
    h("div", { className: "wrap" }, wall, down),
    h("div", { className: "foot" }, h("div", { className: "mens", hidden: true }), h("div", { className: "rep", hidden: true }), h("div", { className: "bar" }, ib("plus", "사진·이모티콘 보내기", () => plusMenu(file)), file, h("div", { className: "fld" }, box), ib("send", "보내기", sendText, "send"))));
  R.ondragover = e => e.preventDefault(); R.ondrop = e => { e.preventDefault(); const f = [...e.dataTransfer.files]; if (f.length) preview(f); };
  if (c === FAMILY && !Box.old && S.more.get(c)) Box.all().then(() => Box.pin()).catch(() => { });
  headSub(); renderMsgs(); if (matchMedia("(pointer:fine)").matches) box.focus(); requestAnimationFrame(grow);
}
function grow(e) {
  const b = $("#msg"); if (!b) return; b.style.height = "44px"; b.style.height = Math.min(b.scrollHeight, 140) + "px"; if (stick) bottom();
  if (e?.type === "input" && b.value && Date.now() - lastTyping > 2500) { lastTyping = Date.now(); S.chans.get(S.chat)?.send({ type: "broadcast", event: "typing", payload: { uid: S.me.id } }); }
}
const bottom = () => { const w = $(".wall"); if (w) w.scrollTop = w.scrollHeight; };
new ResizeObserver(() => { if (stick) bottom(); }).observe(document.body);
function headSub() {
  const e = $("#sub"), c = S.chat; if (!e || !c) return;
  const n = S.members.filter(m => m.active).length;
  const call = callText(); e.classList.toggle("live", !!(typingText(c) || call)); e.textContent = typingText(c) || call || (c === FAMILY ? (n > 1 ? `${n}명 접속 중` : "") : online(other(c)?.id) ? "접속 중" : "오프라인");
  $(".join").hidden = !Call.active(c) || Call.cur?.chat === c;
}
async function older() {
  const c = S.chat, w = $(".wall"); if (!S.more.get(c)) return; S.more.set(c, false);
  const first = list(c).find(m => !m.state);
  const { data } = await sb.from("messages").select("*").eq("chat", c).lt("created_at", first.created_at).order("created_at", { ascending: false }).limit(PAGE);
  if (!data || S.chat !== c) return S.more.set(c, true);
  merge(c, await dec(data)); S.more.set(c, data.length === PAGE); const from = w.scrollHeight - w.scrollTop; renderMsgs(); w.scrollTop = w.scrollHeight - from;
}
/* 멘션: @이름, @모두 */
const ALL = "모두", menRe = () => new RegExp("(^|\\s)@(" + [ALL, ...S.members.map(m => m.name)].sort((a, b) => b.length - a.length).map(n => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")", "g");
const callsMe = m => m.chat === FAMILY && m.kind !== "call" && m.author !== S.me.id && [...String(m.body || "").matchAll(menRe())].some(x => x[2] === ALL || x[2] === S.me.name);
function mentions(t) { const out = []; let i = 0; for (const m of t.matchAll(menRe())) { const at = m.index + m[1].length; out.push(t.slice(i, at), h("b", { className: "men" + (m[2] === ALL || m[2] === S.me.name ? " me" : "") }, "@" + m[2])); i = at + m[2].length + 1; } out.push(t.slice(i)); return out; }
function callMenu(vid) { // 나를 뺀 가족에게 한 명씩, 또는 모두에게 전화. 위에서 음성과 영상을 고른다
  if (Call.cur) return Call.show(true); if (Call.active(FAMILY)) return Call.join(FAMILY); vid = vid === true; const kind = vid ? "video" : "phone";
  const row = (av, name, s, go, off) => h("button", { className: "it cl" + (off ? " off" : ""), onclick: () => { if (off) return toast(name === "전체전화" ? "아직 들어온 가족이 없어요." : name + "님은 아직 앱에 안 들어왔어요."); $(".sheetbg")?.remove(); go(); } }, av, h("div", { className: "t" }, name, s && h("small", {}, s)), h("span", { className: "cg" }, icon(kind)));
  const who = cfg.family.map((name, i) => S.members.find(m => m.login === loginId(i)) || { id: "", name, login: loginId(i) }).filter(m => m.id !== S.me.id);
  const tab = (t, v) => h("button", { className: v === vid ? "on" : "", "aria-pressed": v === vid, onclick: () => { if (v !== vid) { $(".sheetbg")?.remove(); callMenu(v); } } }, t);
  sheet(h("h2", {}, "전화하기"), h("div", { className: "etab" }, tab("음성통화", false), tab("영상통화", true)), ...who.map(m => { const a = avatar(null, m), on = m.id && online(m.id); a.classList.add("lamp", on ? "on" : "off"); return row(a, m.name, on ? "접속 중" : "", () => Call.start(dm(m.id), vid), !m.id); }),
    row(null, "전체전화", who.map(m => m.name).join(", "), () => Call.start(FAMILY, vid), S.members.length < 2));
}
function menList() { // 헌이네톡방에서 @ 를 치면 가족 이름을 보여 준다
  const L = $(".mens"), b = $("#msg"); if (!L || !b) return; const q = S.chat === FAMILY && /(?:^|\s)@([^\s@]*)$/.exec(b.value.slice(0, b.selectionStart));
  const who = q ? [...S.members.filter(m => m.id !== S.me.id), { name: ALL }].filter(m => m.name.startsWith(q[1])) : []; L.hidden = !who.length;
  L.replaceChildren(...who.map(m => h("button", { type: "button", onpointerdown: e => e.preventDefault(), onclick: () => mention(m.name, q[1].length + 1) }, m.id ? avatar(null, m) : avatar(FAMILY), m.name)));
}
function mention(name, cut = 0) {
  const b = $("#msg"), p = b.selectionStart, pre = b.value.slice(0, p - cut), add = (pre && !/\s$/.test(pre) ? " " : "") + "@" + name + " "; b.value = pre + add + b.value.slice(p).replace(/^ /, ""); b.focus(); b.selectionStart = b.selectionEnd = (pre + add).length; grow(); menList();
}
function linkify(t) { const out = []; let i = 0; for (const m of t.matchAll(/https?:\/\/[^\s<>"']+/g)) { out.push(...mentions(t.slice(i, m.index)), h("a", { href: m[0], target: "_blank", rel: "noopener noreferrer" }, m[0])); i = m.index + m[0].length; } out.push(...mentions(t.slice(i))); return out; }
function renderMsgs() {
  const W = $(".wall"), c = S.chat; if (!W || !c) return;
  const out = [h("div", { className: "sp" })], keep = new Map(); let day, prev;
  const base = list(c), from = S.more.get(c) && base[0]?.created_at; // 1:1 통화 기록은 통화한 두 사람의 헌이네톡방 화면에만 섞어 보여 준다
  const own = chats().filter(x => x !== c).flatMap(x => list(x).filter(m => m.kind === "call" && (!from || m.created_at > from)));
  const L = own.length ? [...base, ...own].sort((a, b) => a.created_at < b.created_at ? -1 : a.created_at > b.created_at ? 1 : 0) : base, min = m => m.created_at && hm(m.created_at) + dayKey(m.created_at);
  for (const [i, m] of L.entries()) {
    if (dayKey(m.created_at) !== day) { day = dayKey(m.created_at); out.push(h("div", { className: "day dl", role: "separator" }, h("span", {}, new Date(m.created_at).toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric", weekday: "long" })))); prev = null; }
    const first = !prev || prev.author !== m.author || min(prev) !== min(m), nx = L[i + 1], last = !nx || nx.author !== m.author || min(nx) !== min(m);
    const r = m.reply_to && list(c).find(x => x.id === m.reply_to);
    const sig = [m.state, m.created_at, first, last, left(m), member(m.author)?.name, m.edited ? m.body : "", r ? 1 : 0, r?.edited ? r.body : "", Box.sig(m)].join();
    let n = nodes.get(m.id); if (!n || n.sig !== sig) n = { sig, el: bubble(m, first, r, last) };
    keep.set(m.id, n); out.push(n.el); prev = m;
  }
  if (out.length === 1) out.push(h("div", { className: "day" }, "첫 메시지를 보내 보세요"));
  nodes = keep; if (c === FAMILY) Box.pin();
  // 바뀐 것만 갈아 끼운다
  out.forEach((el, i) => { const cur = W.childNodes[i]; if (cur !== el) W.insertBefore(el, cur || null); }); while (W.childNodes.length > out.length) W.lastChild.remove();
  if (stick) bottom();
}
const span = s => { const H = Math.floor(s / 3600), M = Math.floor(s % 3600 / 60); return s < 60 ? s + "초" : (H ? H + "시간" + (M ? " " : "") : "") + (M ? M + "분" : ""); };
function arrow() { const d = document.createElement("i"); d.className = "arw"; d.setAttribute("role", "img"); d.setAttribute("aria-label", "에서"); d.innerHTML = '<svg viewBox="0 3 52 26"><path d="M3 19c5-6 10-6 14-1s9 5 13 0 8-5 16-2"/><path d="M40.500 9.500l6.500 6.700-8.500 3.800"/></svg>'; return d; }
function callNote(m) { // 규진 → 효정 보이스톡 30분
  const to = m.meta.to ? member(m.meta.to)?.name || "나간 가족" : m.chat === FAMILY ? "모두" : member(m.chat.split("_").find(i => i !== m.author))?.name || "나간 가족";
  return h("div", { className: "bub" }, h("div", { className: "cn" }, h("b", {}, member(m.author)?.name || "나간 가족"), arrow(), h("b", {}, to)), h("div", { className: "cd" }, icon(m.meta.vid ? "video" : "phone"), (m.meta.vid ? "영상통화 " : "보이스톡 ") + (m.meta.dur ? span(m.meta.dur) : "부재중")));
}
function bubble(m, first, r, last) {
  const mine = m.author === S.me.id, a = member(m.author), pic = m.kind === "image" || m.kind === "video", n = left(m);
  const side = h("span", { className: "mt" }, n > 0 && h("em", { title: `${n}명이 아직 안 읽음` }, String(n)), m.state === "fail" ? h("span", { className: "fail" }, "보내지 못함 · 다시") : m.state === "sending" ? "…" : m.edited && h("small", {}, "수정됨"), !m.state && last && h("time", {}, hm(m.created_at)));
  const el = h("div", { className: "m" + (mine ? " me" : "") + (first ? " first" : "") + (pic ? " pic" : "") + (m.kind === "call" ? " call" + (m.meta.dur ? "" : " miss") : "") }); el.dataset.id = m.id;
  const quote = m.reply_to && h("button", { className: "q", onclick: () => jump(m.reply_to) }, h("b", {}, (r ? member(r.author)?.name || "나간 가족" : "이전 메시지") + "에게 답장"), h("span", {}, r ? summary(r) : ""));
  const body = m.kind === "call" ? callNote(m)
    : pic ? h("div", { className: "pb" }, quote && h("div", { className: "bub" }, quote), photo(m), capOf(m) && h("div", { className: "bub" }, h("span", { className: "tx" }, linkify(capOf(m)))))
      : m.kind === "file" ? h("div", { className: "pb" }, Box.file(m))
      : Box.of(m) ? h("div", { className: "pb" }, Box.card(m))
      : stk(m) ? h("div", { className: "pb" }, quote && h("div", { className: "bub" }, quote), stkBox(stk(m)))
      : h("div", { className: "bub" + (callsMe(m) ? " called" : "") + (!quote && m.body.length < 60 && onlyEmoji(m.body) ? " big" : "") }, quote, h("span", { className: "tx" }, linkify(m.body)));
  if (!mine) el.append(first ? h("button", { className: "ma", "aria-label": (a?.name || "") + " 프로필", onclick: () => a && profile(a) }, avatar(null, a)) : h("div", { className: "ma" }));
  el.append(h("div", { className: "col" }, !mine && first && h("div", { className: "nm" }, a?.name || "나간 가족"), h("div", { className: "ln" }, body, side)));
  let t, x, y; const menu = () => msgMenu(m);
  el.oncontextmenu = e => { e.preventDefault(); clearTimeout(t); menu(); };
  el.onpointerdown = e => { if (e.pointerType === "mouse") return; x = e.clientX; y = e.clientY; t = setTimeout(() => { navigator.vibrate?.(15); t = 0; menu(); }, 480); };
  el.onpointermove = e => { if (Math.hypot(e.clientX - x, e.clientY - y) > 9) clearTimeout(t); }; el.onpointerup = el.onpointercancel = () => clearTimeout(t);
  if (m.state === "fail") el.onclick = () => resend(m);
  return el;
}
function jump(id) { const e = nodes.get(id)?.el; if (!e) return toast("위로 올려 이전 대화를 불러와 주세요."); e.scrollIntoView({ block: "center" }); e.classList.remove("flash"); void e.offsetWidth; e.classList.add("flash"); }

/* ---------- 사진·동영상 보기 ---------- */
const mem = new Map();
async function mediaUrl(m, i = 0) { // 한 번 받은 파일은 암호문 그대로 폰에 두고 데이터를 아낀다
  const al = album(m), id = al ? partPath(m.path, i) : m.path; if (al && m.locals?.[i]) return m.locals[i]; if (mem.has(id)) return mem.get(id);
  const p = (async () => {
    const type = typeOf(m, i), out = []; let c; try { c = await caches.open("a-media"); } catch { }
    for (const n of al ? [i] : Array.from({ length: partsOf(m) }, (_, x) => x)) {
      const at = partPath(m.path, n), key = "https://media.local/" + at; let enc; try { enc = await (await c.match(key))?.blob(); } catch { }
      if (!enc) { const { data, error } = await sb.storage.from("media").download(at); if (error) throw error; enc = data; try { await c?.put(key, new Response(enc)); } catch { } }
      out.push(await Crypt.openFile(m.chat, enc, partAad(m, n), type));
    }
    return URL.createObjectURL(out.length > 1 ? new Blob(out, { type }) : out[0]);
  })(); mem.set(id, p); p.catch(() => mem.delete(id)); return p;
}
const typeOf = (m, i) => album(m) ? (album(m)[i]?.[2] ? "image/gif" : "image/jpeg") : /^(image\/(jpeg|gif)|video\/[\w.-]+)$/.test(m.meta.type) ? m.meta.type : "application/octet-stream";
const capOf = m => stk(m) || m.kind === "file" || Box.of(m) ? "" : album(m) && m.body === `사진 ${album(m).length}장` ? "" : m.body; // 묶음의 자동 글은 말풍선으로 보이지 않는다
function albumBox(m, al) { // 카톡처럼 한 줄에 두세 장씩
  const rows = [], box = h("div", { className: "alb" }); let n = al.length; while (n) { const k = n === 2 || n === 4 ? 2 : 3; rows.push(k); n -= k; }
  let i = 0; for (const k of rows) { const R = h("div", {}); for (let x = 0; x < k; x++, i++) { const a = i, b = h("button", { className: "ph", "aria-label": `사진 ${a + 1} 크게 보기`, onclick: () => { if (!m.state) viewer(m, a); } }), show = u => b.prepend(h("img", { src: u, alt: "사진" }));
    if (m.locals?.[a]) show(m.locals[a]); else new IntersectionObserver((e, o) => { if (e.some(y => y.isIntersecting)) { o.disconnect(); mediaUrl(m, a).then(show).catch(() => { }); } }, { rootMargin: "400px" }).observe(b); R.append(b); } box.append(R); }
  if (m.state === "sending") box.append(h("span", { className: "play", id: "p-" + m.id }, m.pct || "0%")); return box;
}
async function saveFile(m, i = 0) { // 갤러리의 도헌이톡 앨범에 저장
  const type = typeOf(m, i), ext = { "image/jpeg": "jpg", "image/gif": "gif", "video/mp4": "mp4", "video/quicktime": "mov", "video/webm": "webm" }[type] || "bin", file = `도헌이톡_${new Date(m.created_at).toLocaleDateString("sv")}_${m.id.slice(0, 4)}${album(m) ? "_" + String(i + 1).padStart(2, "0") : ""}.${ext}`, u = m.local || await mediaUrl(m, i);
  if (AN) { const b = new Uint8Array(await (await fetch(u)).arrayBuffer()), id = AN.saveOpen(file, type); for (let i = 0; i < b.length; i += 393216) { let s = ""; for (let j = i; j < Math.min(b.length, i + 393216); j += 32768) s += String.fromCharCode(...b.subarray(j, Math.min(b.length, i + 393216, j + 32768))); AN.saveWrite(id, btoa(s)); } if (!AN.saveClose(id)) throw 0; }
  else { const a = h("a", { href: u, download: file }); document.body.append(a); a.click(); a.remove(); await wait(250); }
}
async function save(m, only) { // only 가 없으면 묶음 전체
  const list = album(m) && only == null ? album(m).map((_, i) => i) : [only || 0]; let ok = 0; if (list.length > 1) toast(`사진 ${list.length}장을 저장하고 있어요.`);
  for (const i of list) try { await saveFile(m, i); ok++; } catch { }
  toast(ok === list.length ? (list.length > 1 ? `사진 ${ok}장을 모두 저장했어요.` : AN ? "갤러리에 저장했어요." : "저장했어요.") : ok ? `${list.length}장 중 ${ok}장만 저장했어요.` : "저장하지 못했어요.");
}
function photo(m) {
  const al = album(m); if (al) return albumBox(m, al);
  const w = +m.meta.w || 4, hh = +m.meta.h || 3, thumb = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(m.meta.thumb || "") ? m.meta.thumb : "";
  const box = h("button", { className: "ph", "aria-label": m.kind === "image" ? "사진 크게 보기" : "동영상 재생", style: { aspectRatio: `${w}/${hh}`, width: `min(${Math.round(Math.min(240, 300 * w / hh))}px, 56vw)`, backgroundImage: thumb ? `url(${thumb})` : "" }, onclick: () => { if (!m.state) viewer(m); } });
  if (m.kind === "image") {
    const show = u => box.prepend(h("img", { src: u, alt: "사진" }));
    if (m.local) show(m.local); else new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); mediaUrl(m).then(show).catch(() => { }); } }, { rootMargin: "400px" }).observe(box);
  }
  if (m.kind === "video" && V.play && !m.state) { // 화면에 보이면 앱 안에서 소리 없이 바로 재생. 누르면 크게, 소리와 함께
    let v, busy; new IntersectionObserver(async e => {
      const see = e.at(-1).isIntersecting; if (!see) return v?.pause(); if (v) return v.play().catch(() => { }); if (busy) return; busy = true;
      try { const u = m.local || await mediaUrl(m), x = h("video", { src: u, muted: true, loop: true, playsInline: true, onplaying: () => box.classList.add("live"), onerror: () => { x.remove(); box.classList.remove("live"); } }); x.muted = true; v = x; box.prepend(x); if (box.isConnected) await x.play(); } catch { busy = false; }
    }, { threshold: .5 }).observe(box);
  }
  if (m.state === "sending") box.append(h("span", { className: "play", id: "p-" + m.id }, m.pct || "0%"));
  else if (m.kind === "video") box.append(h("span", { className: "play" }, icon("play")), m.meta.dur ? h("span", { className: "dur" }, mmss(+m.meta.dur)) : "");
  return box;
}
function bigPic(t, u) { // 자르지 않은 원래 비율 그대로. 두 번 누르면 확대
  const c = h("div", { className: "c" }, h("img", { src: u, alt: t, ondblclick: () => c.classList.toggle("z") })), v = h("div", { className: "ov view" }, h("div", { className: "top" }, ib("back", "닫기", () => v.remove()), h("div", {}, t)), c);
  document.body.append(v);
}
function viewer(m, at = 0) {
  const al = album(m), n = al?.length || 1, no = h("small", {}), c = h("div", { className: "c" }), v = h("div", { className: "ov view" }, h("div", { className: "top" }, ib("back", "닫기", () => v.remove()), h("div", {}, member(m.author)?.name || "", h("br"), no),
    ib("save", "저장", () => al ? sheet(item("image", "이 사진만 저장", () => save(m, at)), item("save", `사진 ${n}장 모두 저장`, () => save(m))) : save(m))), c);
  document.body.append(v);
  const show = () => {
    const now = at, L = h("div", {}, "불러오는 중…"); no.textContent = (al ? `${at + 1} / ${n} · ` : "") + dayName(m.created_at) + " " + hm(m.created_at); c.classList.remove("z"); c.replaceChildren(L);
    mediaUrl(m, at).then(u => { if (now !== at) return; L.remove();
      if (m.kind === "image") c.append(h("img", { src: u, alt: "", draggable: false, ondblclick: () => c.classList.toggle("z") }));
      else c.append(h("video", { src: u, controls: true, autoplay: true, playsInline: true, onerror: () => toast("이 폰에서 재생되지 않는 동영상이에요. 저장해서 봐 주세요.") }));
    }).catch(e => { if (/not.?found/i.test(e?.message || "")) L.textContent = "저장공간을 비우느라 지워진 " + (m.kind === "video" ? "동영상" : "사진") + "이에요."; else toast("불러오지 못했어요. 인터넷 연결을 확인해 주세요."); });
  };
  if (al) { // 옆으로 밀거나 화살표로 넘긴다
    const go = d => { const x = Math.max(0, Math.min(n - 1, at + d)); if (x !== at) { at = x; show(); arrows(); } }, L = ib("back", "이전 사진", () => go(-1), "prevp"), R = ib("back", "다음 사진", () => go(1), "nextp"), arrows = () => { L.hidden = at === 0; R.hidden = at === n - 1; }; v.append(L, R); arrows();
    let x, y, id; c.onpointerdown = e => { if (id != null) { id = "two"; return; } id = e.pointerId; x = e.clientX; y = e.clientY; }; c.onpointercancel = () => { id = null; }; c.onpointerup = e => { const ok = id === e.pointerId, dx = e.clientX - x, dy = e.clientY - y; id = null; if (ok && !c.classList.contains("z") && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1); };
  }
  show();
}

/* ---------- 갤러리에서 공유받기 (새 앱에서만) ---------- */
let sharing = false;
async function takeShared() {
  if (sharing || !AN?.shareList) return; let list; try { list = JSON.parse(AN.shareList()); } catch { return; } if (!list.length) return;
  window.introEnd?.(true); if (!S.me) return toast("로그인하면 고른 사진을 보낼 수 있어요."); if ($(".gate") || !$("#app .side")) return; // 업데이트나 로그인을 마치면 이어서 한다
  sharing = true; toast(`${list.length}개를 불러오고 있어요.`); const files = []; let bad = 0;
  for (const x of list) {
    if (x.type.startsWith("video") && x.size > MAX) { files.push({ type: x.type, size: x.size, name: x.name }); continue; } // 큰 동영상은 읽지 않고 안내만 한다
    const parts = []; let size = 0, ok = AN.shareOpen(x.i); while (ok) { const s = AN.shareRead(); if (s == null) { ok = false; break; } if (!s) break; const b = Uint8Array.from(atob(s), c => c.charCodeAt(0)); parts.push(b); size += b.length; if (size > MAX) break; await wait(0); }
    if (ok && size) files.push(new File(parts, x.name || "공유", { type: x.type })); else bad++;
  }
  AN.shareDone(); sharing = false; if (bad) toast(`${bad}개는 불러오지 못했어요.`); if (!files.length) return;
  document.querySelectorAll(".sheetbg,.view").forEach(x => x.remove()); goChat(FAMILY); await wait(150); if (S.chat === FAMILY) preview(files);
}
window.onShare = () => takeShared();

/* ---------- 최근 사진 (새 앱에서만): + 를 누르면 폰의 새 사진이 바로 보이고, 고른 순서대로 보낸다 ---------- */
const Recent = {
  turn: 0,
  box() {
    if (!AN?.recentOk) return null; const B = h("div", { className: "recent" }), fill = () => {
      const ok = AN.recentOk(); if (ok === "no") return B.replaceChildren(h("button", { className: "ask", onclick: () => AN.askRecent() }, h("b", {}, "최근 사진 보기"), h("small", {}, "누르고 ‘모두 허용’을 골라 주세요. 한 번만 하면 돼요.")));
      let list = []; try { list = JSON.parse(AN.recent(60)); } catch { } const turn = ++this.turn, sel = [], send = h("button", { className: "btn", hidden: true, onclick: () => { if (AN.recentPick(sel.join(","))) { $(".sheetbg")?.remove(); takeShared(); } } }), im = [];
      const mark = () => { im.forEach((b, i) => { const n = sel.indexOf(i) + 1; b.classList.toggle("on", n > 0); b.setAttribute("aria-pressed", String(n > 0)); b.lastChild.textContent = n || ""; }); send.hidden = !sel.length; send.textContent = `${sel.length}개 보내기`; };
      const row = h("div", { className: "rrow" }, ...list.map((x, i) => im[i] = h("button", { "aria-label": x.v ? "최근 동영상" : "최근 사진", onclick: () => { const n = sel.indexOf(i); if (n >= 0) sel.splice(n, 1); else if (sel.length >= 30) return toast("한 번에 30개까지 고를 수 있어요."); else sel.push(i); mark(); } }, x.v ? h("small", {}, mmss(Math.round(x.d / 1000))) : "", h("i", {}))));
      window.onThumb = (n, t, b) => { if (t !== turn || !im[n]) return; if (b) im[n].prepend(h("img", { src: "data:image/jpeg;base64," + b, alt: "" })); };
      const see = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { see.unobserve(e.target); AN.recentThumb(im.indexOf(e.target), turn); } }), { root: row, rootMargin: "0px 400px" }); im.forEach(b => see.observe(b)); // 보이는 것부터 그린다
      B.replaceChildren(h("div", { className: "rh" }, h("b", {}, "최근 사진"), ok === "some" && h("button", { onclick: () => AN.askRecent() }, "사진 더 고르기")), list.length ? row : h("p", {}, "사진이 없어요."), send);
    };
    fill(); window.onRecent = () => B.isConnected && fill(); return B;
  },
};

/* ---------- 메뉴 ---------- */
function sheet(...kids) { $(".sheetbg")?.remove(); const o = h("div", { className: "ov sheetbg", onclick: e => { if (e.target === o) o.remove(); } }, h("div", { className: "sheet", role: "dialog" }, ...kids));
  // 꾹 눌러 연 메뉴가 손을 떼는 순간 닫히거나 눌리지 않게, 메뉴가 뜬 뒤 새로 누른 것만 받는다
  let fresh = false; o.addEventListener("pointerdown", () => { fresh = true; }, true); o.addEventListener("click", e => { if (!fresh && e.detail) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  document.body.append(o); return o; }
const item = (i, t, on, red) => h("button", { className: "it" + (red ? " red" : ""), onclick: () => { $(".sheetbg")?.remove(); on(); } }, icon(i), t);
const LATE = "하루가 지나 삭제할 수 없어요", delRow = m => m.author !== S.me.id ? null : Box.of(m) || Date.parse(m.created_at) > Date.now() - 864e5 ? item("trash", "삭제", () => askDel(m), true) : h("p", { className: "it nodel" }, icon("trash"), LATE); // 카톡처럼 24시간 안에만. 서버도 같은 기준으로 막는다 (server/14_delete_day.sql)
function askDel(m) {
  ask(m.kind === "call" ? "전화 기록을 삭제할까요?" : "모두에게서 삭제할까요?", "가족 모두의 대화에서 사라지고 되돌릴 수 없어요.", "삭제", async () => {
    const { data, error } = await sb.from("messages").delete().eq("id", m.id).select("id"); if (error || !data?.length) return toast(error || Box.of(m) ? "삭제하지 못했어요." : LATE + "."); drop(m.id); if (m.path) sb.storage.from("media").remove(Array.from({ length: partsOf(m) }, (_, i) => partPath(m.path, i)));
  });
}
function msgMenu(m) {
  if (m.state === "sending") return;
  if (m.kind === "call") return sheet(delRow(m), ...[["phone", "음성통화 걸기", false], ["video", "영상통화 걸기", true]].map(([i, t, v]) => item(i, t, () => { const o = m.chat !== FAMILY ? other(m.chat)?.id : m.author === S.me.id ? m.meta.to : m.meta.to === S.me.id ? m.author : null; o && member(o) ? Call.start(dm(o), v) : callMenu(v); })));
  if (m.state === "fail") return sheet(item("send", "다시 보내기", () => resend(m)), item("trash", "지우기", () => drop(m.id), true));
  sheet(
    m.author === S.me.id && capOf(m) && item("pen", "수정", () => startEdit(m)),
    delRow(m),
    item("reply", "답장", () => { if (S.edit) endEdit(); S.reply = m; replyBar(); $("#msg").focus(); }),
    m.chat === FAMILY && m.author !== S.me.id && member(m.author) && item("user", "멘션", () => mention(member(m.author).name)),
    (m.kind === "image" || m.kind === "video") && item("save", album(m) ? `사진 ${album(m).length}장 모두 저장` : "저장", () => save(m)),
    m.kind === "file" && item("save", "파일 받기", () => Box.save(m)),
    capOf(m) && item("copy", "복사", () => navigator.clipboard.writeText(m.body).then(() => toast("복사했어요."))));
}
function ask(t, p, ok, go) { sheet(h("h2", {}, t), h("p", {}, p), h("div", { className: "acts" }, h("button", { className: "btn flat", onclick: () => $(".sheetbg").remove() }, "취소"), h("button", { className: "btn red", onclick: () => { $(".sheetbg").remove(); go(); } }, ok))); }
function startEdit(m) { S.reply = null; S.edit = m; replyBar(); const b = $("#msg"); b.value = m.body; grow(); b.focus(); b.selectionStart = b.selectionEnd = b.value.length; }
function endEdit() { S.edit = null; replyBar(); const b = $("#msg"); if (b) { b.value = ""; grow(); } }
async function saveEdit(m, t) {
  if (t === m.body) return endEdit(); if (t.length > 4000) return toast("메시지가 너무 길어요."); endEdit();
  try { const { data, error } = await sb.from("messages").update({ body: await Crypt.sealJson(m.chat, { k: m.kind, b: t, m: m.meta, e: 1 }, aad(m)) }).eq("id", m.id).select().single(); if (error) throw error; merge(m.chat, await dec([data])); renderMsgs(); renderList(); }
  catch { toast("수정하지 못했어요. 다시 해 주세요."); if (S.chat === m.chat && !$("#msg").value) { startEdit(m); $("#msg").value = t; grow(); } }
}
function replyBar() { const b = $(".rep"), m = S.reply; if (!b) return; if (S.edit) { b.hidden = false; return b.replaceChildren(h("div", { className: "q" }, h("b", {}, "메시지 수정"), h("span", {}, S.edit.body)), ib("close", "수정 취소", endEdit)); } b.hidden = !m; b.replaceChildren(...(m ? [h("div", { className: "q" }, h("b", {}, member(m.author)?.name || ""), h("span", {}, summary(m))), ib("close", "답장 취소", () => { S.reply = null; replyBar(); })] : [])); }

/* ---------- 보내기 ---------- */
function draft(kind, chat, extra) { const last = list(chat).at(-1)?.created_at, now = new Date().toISOString(); return { id: uuid(), chat, author: S.me.id, kind, body: "", path: null, meta: {}, reply_to: null, created_at: last && last > now ? new Date(Date.parse(last) + 1).toISOString() : now, state: "sending", ...extra }; }
function put(m) { S.msgs.set(m.chat, [...list(m.chat), m]); stick = true; renderMsgs(); renderList(); }
/* ---------- 이모티콘 ---------- */
const stk = m => m.kind === "text" && typeof m.meta?.st === "string" && Object.hasOwn(STK, m.meta.st) ? STK[m.meta.st] : null;
const stkBox = (s, on) => { const t = h("template"); t.innerHTML = s.svg; return h(on ? "button" : "div", { className: "stk", "aria-label": "이모티콘 " + s.t, ...(on ? { onclick: on } : {}) }, t.content.firstElementChild); };
function plusMenu(file) { // 위는 사진·동영상, 아래는 이모티콘. 이모티콘은 누르면 바로 보낸다
  if (S.edit) endEdit(); $("#msg")?.blur();
  const box = h("div", {}), B = ["우리가족", "이모티콘", "이모지"].map((t, i) => h("button", { onclick: () => tab(i) }, t)), T = h("div", { className: "etab" }, ...B);
  const grid = fig => h("div", { className: "stks" }, ...Object.entries(STK).filter(([, s]) => !!s.fig === fig).map(([k, s]) => stkBox(s, () => { $(".sheetbg")?.remove(); sendSticker(k); })));
  let cur; const tab = i => { cur = i; B.forEach((b, x) => { b.className = x === i ? "on" : ""; b.setAttribute("aria-pressed", String(x === i)); }); box.replaceChildren(...(i === 2 ? emoBox() : [grid(i === 0)])); };
  const pic = item("image", "사진·동영상", () => file.click()); pic.className = "it pic"; const R = Recent.box(); sheet(pic, R || "", T, box);
  tab(0); if (!FIG.a1) Fig.load().then(ok => { if (ok && cur === 0 && box.isConnected) tab(0); });
}
const EMO = "😊 😄 😆 😂 🤣 😍 🥰 😘 😋 😎 🤩 🥳 😉 😇 🤗 🤔 😅 😳 🥺 😢 😭 😤 😡 😱 😴 🥱 🤒 🤧 😷 🙄 😏 😝 👍 👎 👏 🙏 🙌 💪 ✌️ 👌 🤙 👋 🫶 🤝 ❤️ 🧡 💛 💚 💙 💜 💕 💖 🎉 🎂 🎁 🎄 🌸 🌹 ⭐ ✨ 🔥 ☀️ 🌙 ☔ ❄️ 🐱 🐶 🐰 🐥 🍚 🍜 🍗 🍕 🍎 ☕ 🍺 🚗 🏠 📞 💯".split(" ");
const onlyEmoji = t => { try { return [...new Intl.Segmenter("ko", { granularity: "grapheme" }).segment(t.replace(/\s/g, ""))].every(x => /\p{Extended_Pictographic}/u.test(x.segment)) && [...new Intl.Segmenter("ko", { granularity: "grapheme" }).segment(t.replace(/\s/g, ""))].length <= 5; } catch { return false; } };
function emoBox() { // 고른 이모지를 모았다가 한 번에 보낸다
  let got = []; const see = h("span", {}), del = h("button", { className: "btn flat", onclick: () => { got.pop(); draw(); } }, "지우기"), go = h("button", { className: "btn", onclick: () => { $(".sheetbg")?.remove(); const m = draft("text", S.chat, { body: got.join(""), reply_to: S.reply?.id || null }); put(m); push(m); S.reply = null; replyBar(); } }, "보내기");
  const draw = () => { see.textContent = got.join("") || "이모지를 골라 주세요"; see.className = got.length ? "" : "none"; del.disabled = go.disabled = !got.length; }; draw();
  return [h("div", { className: "emos" }, ...EMO.map(e => h("button", { "aria-label": "이모지 " + e, onclick: () => { if (got.length < 30) got.push(e); draw(); } }, e))), h("div", { className: "emogo" }, see, del, go)];
}
function sendSticker(k) { const m = draft("text", S.chat, { body: `(이모티콘) ${STK[k].t}`, meta: { st: k }, reply_to: S.reply?.id || null }); put(m); push(m); S.reply = null; replyBar(); }
function sendText() {
  const b = $("#msg"), t = b.value.trim(); if (!t) return; if (S.edit) return saveEdit(S.edit, t);
  for (let i = 0; i < t.length; i += 4000) { const m = draft("text", S.chat, { body: t.slice(i, i + 4000), reply_to: i ? null : S.reply?.id || null }); put(m); push(m); }
  b.value = ""; S.reply = null; replyBar(); grow(); menList(); b.focus();
}
async function push(m) {
  try {
    if (m.file) await uploadMedia(m);
    const { data, error } = await sb.from("messages").insert({ id: m.id, chat: m.chat, kind: m.kind === "video" ? "video" : "text", body: await Crypt.sealJson(m.chat, { k: m.kind, b: m.body, m: m.meta }, aad(m)), path: m.path, reply_to: m.reply_to, ...(m.meta.bd ? { meta: { bd: 1 } } : {}) }).select().single();
    if (error && error.code !== "23505") throw error;
    if (data) merge(m.chat, await dec([data])); else syncSoon();
    fn("push", { id: m.id }).catch(() => { });
    if (m.file) sb.functions.invoke("clean", { body: {} }).catch(() => { }); // 저장공간이 차면 채팅의 오래된 사진·동영상부터 비운다. 프로필과 배경은 지우지 않는다
  } catch (e) { m.state = "fail"; if (e.user) toast(e.message); }
  renderMsgs(); renderList();
}
function resend(m) { m.state = "sending"; renderMsgs(); push(m); }

function preview(files) {
  files = files.filter(f => /^(image|video)\//.test(f.type)); if (!files.length) return toast("사진과 동영상만 보낼 수 있어요.");
  const big = files.filter(f => f.type.startsWith("video") && f.size > MAX); if (big.length) { files = files.filter(f => !big.includes(f)); sheet(h("h2", {}, "100MB 이하 영상만 업로드 가능해요"), h("p", {}, "고른 동영상은 " + big.map(f => Math.ceil(f.size / 1048576) + "MB").join(", ") + "예요. 휴대폰에서 짧게 자르거나 용량을 줄여서 다시 올려 주세요."), h("div", { className: "acts" }, h("button", { className: "btn", onclick: () => { $(".sheetbg").remove(); if (files.length) preview(files); } }, files.length ? "나머지만 보내기" : "확인"))); return; }
  const chat = S.chat, urls = files.map(f => URL.createObjectURL(f));
  sheet(h("h2", {}, files.length > 1 ? `${files.length}개 보내기` : files[0].type.startsWith("image") ? "사진 보내기" : "동영상 보내기"),
    h("div", { className: "prev" }, ...files.map((f, i) => f.type.startsWith("image") ? h("img", { src: urls[i], alt: "" }) : h("video", { src: urls[i] + "#t=0.1", muted: true, playsInline: true, preload: "metadata" }))),
    h("div", { className: "acts" }, h("button", { className: "btn flat", onclick: () => $(".sheetbg").remove() }, "취소"), h("button", { className: "btn", onclick: () => { $(".sheetbg").remove(); go(); } }, "보내기")));
  async function go() {
    const all = files.map((f, i) => ({ f, u: urls[i] })), pics = all.filter(x => x.f.type.startsWith("image")), jobs = [];
    // 사진 여러 장은 서른 장까지 한 묶음, 동영상은 하나씩
    if (pics.length > 1) for (let i = 0; i < pics.length; i += ALBUM) { const g = pics.slice(i, i + ALBUM); jobs.push(g.length > 1 ? { g } : g[0]); } else jobs.push(...pics); jobs.push(...all.filter(x => !pics.includes(x)));
    if (pics.length > 3) toast("사진을 준비하고 있어요.");
    for (let i = 0; i < jobs.length; i++) {
      const x = jobs[i], body = ""; let m;
      if (x.g) { m = draft("image", chat, { file: x.g[0].f, body }); await probeAlbum(m, x.g); if (!m.blobs.length) continue; if (m.blobs.length === 1) { m.blob = m.blobs[0]; m.local = m.locals[0]; delete m.meta.album; m.blobs = m.locals = null; } else m.body ||= `사진 ${m.blobs.length}장`; }
      else { m = draft(x.f.type.startsWith("image") ? "image" : "video", chat, { file: x.f, local: x.u, body }); try { await probe(m); } catch { toast("열 수 없는 파일이에요: " + x.f.name); continue; } }
      put(m); await push(m);
    }
  }
}
const fail = t => Object.assign(new Error(t), { user: true });
function shrink(src, w, hh, max, q) { const k = Math.min(1, max / Math.max(w, hh)), c = h("canvas", { width: Math.round(w * k), height: Math.round(hh * k) }), g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(src, 0, 0, c.width, c.height); return q ? new Promise(r => c.toBlob(r, "image/jpeg", q)) : c.toDataURL("image/jpeg", .55); }
async function probe(m) {
  if (m.kind === "image") {
    const img = h("img", { src: m.local }); await img.decode(); const w = img.naturalWidth, hh = img.naturalHeight;
    m.meta = { w, h: hh, thumb: shrink(img, w, hh, 40) };
    m.blob = m.file.type === "image/gif" ? m.file : await (V.hq ? shrink(img, w, hh, 2048, .86) : shrink(img, w, hh, 1280, .78));
  } else {
    const v = h("video", { src: m.local, muted: true, playsInline: true, preload: "auto" });
    await Promise.race([new Promise((r, j) => { v.onloadeddata = r; v.onerror = j; }), wait(15000).then(() => { throw 0; })]);
    v.currentTime = Math.min(.3, (v.duration || 1) / 2); await Promise.race([new Promise(r => v.onseeked = r), wait(3000)]);
    m.meta = { w: v.videoWidth, h: v.videoHeight, dur: isFinite(v.duration) ? Math.round(v.duration) : 0, thumb: shrink(v, v.videoWidth, v.videoHeight, 240) };
  }
}
async function probeAlbum(m, g) {
  m.blobs = []; m.locals = []; const album = [];
  for (const { f, u } of g) try { const t = { kind: "image", local: u, file: f }; await probe(t); if (t.blob.size > PART) { toast(BIG("image")); continue; } m.blobs.push(t.blob); m.locals.push(u); album.push([t.meta.w, t.meta.h, f.type === "image/gif" ? 1 : 0]); } catch { toast("열 수 없는 파일이에요: " + f.name); }
  m.meta = { w: album[0]?.[0], h: album[0]?.[1], album };
}
function progress(m, p) { m.pct = p; const e = document.getElementById("p-" + m.id); if (e) e.textContent = p; }
const ALBUM = 30, PART = 40 * 1048576, BIG = k => k === "file" ? "100MB 이하 파일만 보낼 수 있어요." : k === "video" ? "100MB 이하 영상만 업로드 가능해요." : "100MB 이하 사진만 업로드 가능해요.";
const partPath = (path, i) => i ? path + "." + i : path, album = m => { const a = m.meta?.album; return m.kind === "image" && Array.isArray(a) && a.length > 1 ? a.slice(0, ALBUM) : null; }, partsOf = m => album(m)?.length || Math.min(9, Math.max(1, +m.meta?.parts || 1)), partAad = (m, i) => "file|" + aad(m) + (partsOf(m) > 1 ? "|" + i : ""); // 조각마다 순서를 함께 잠근다
async function uploadMedia(m) {
  if (m.path) return; const blob = m.blob || m.file, type = "application/octet-stream", size = m.blobs ? m.blobs.reduce((a, b) => a + b.size, 0) : blob.size;
  if (!m.blobs && size > MAX) throw fail(BIG(m.kind));
  // 무료 서버는 파일 하나를 50MB 까지만 받아서, 크면 나눠 올리고 볼 때 합친다
  const n = m.blobs?.length || Math.max(1, Math.ceil(size / PART)), path = `${m.chat}/${m.id}`; let done = 0; m.meta.type = m.blobs ? "image/jpeg" : blob.type.split(";")[0]; m.meta.size = size; if (n > 1 && !m.blobs) m.meta.parts = n;
  if (size > 5 * 1048576) await sb.functions.invoke("clean", { body: { need: size } }).catch(() => { }); // 자리가 모자라면 먼저 오래된 것부터 비운다
  for (let i = 0; i < n; i++) {
    const one = m.blobs ? m.blobs[i] : n > 1 ? blob.slice(i * PART, (i + 1) * PART) : blob, enc = await Crypt.sealFile(m.chat, one, partAad(m, i)), { data: { session } } = await sb.auth.getSession();
    await new Promise((ok, no) => { // 진행률을 보이려고 직접 올린다
      const x = new XMLHttpRequest(); x.open("POST", `${cfg.url}/storage/v1/object/media/${partPath(path, i)}`);
      x.setRequestHeader("Authorization", "Bearer " + session.access_token); x.setRequestHeader("apikey", cfg.key); x.setRequestHeader("Content-Type", type); x.setRequestHeader("cache-control", "max-age=31536000"); x.setRequestHeader("x-upsert", "false");
      x.upload.onprogress = e => progress(m, Math.min(100, Math.round((done + e.loaded) / size * 100)) + "%");
      x.onload = () => x.status < 300 || /Duplicate|already exists/i.test(x.responseText) ? ok() : no(fail(/exceed|quota|large/i.test(x.responseText) ? "저장공간이나 용량 한도를 넘었어요." : "보내지 못했어요.")); x.onerror = () => no(new Error("net")); x.send(enc);
    }); done += one.size;
  }
  m.path = path;
}
/* ---------- 소리 ---------- */
let AC; const audio = () => { try { AC ||= new AudioContext(); if (AC.state === "suspended") AC.resume(); } catch { } return AC; };
addEventListener("pointerdown", audio, { passive: true });
function tone(f, at, len, vol = .14) { const a = audio(); if (!a) return; const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + at; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(a.destination); o.start(t); o.stop(t + len); }
// 전화를 거는 동안 나는 소리. 설정에서 고른 곡을 되풀이한다. 오르골은 직접 만들어 내는 소리로, 3초마다 두 가락을 번갈아 들려주고, 상대가 받으면 바로 멎는다
const TUNE = [[659.25, 783.99, 1046.5, 987.77, 783.99, 880], [587.33, 783.99, 987.77, 880, 783.99, 523.25]], RB = {
  out: null, next: 0, n: 0, box: false, all: [["harp", "별빛 하프", "call1.mp3"], ["piano", "달빛 피아노", "call2.mp3"], ["box", "오르골"]], buf: {},
  id() { const v = ls.get("a-rb"); return this.all.some(x => x[0] === v) ? v : "harp"; }, name() { return this.all.find(x => x[0] === this.id())[1]; },
  load(f) { return this.buf[f] ||= fetch(f).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => audio().decodeAudioData(b)).catch(e => { delete this.buf[f]; throw e; }); },
  play() {
    const a = audio(), f = this.all.find(x => x[0] === this.id())[2]; if (!a) return; if (this.out && !this.box) return; if (this.out || !f) return this.bell(a);
    const o = this.out = a.createGain(); this.box = false; o.gain.value = .6; o.connect(a.destination);
    this.load(f).then(b => { if (this.out !== o) return; const s = a.createBufferSource(); s.buffer = b; s.loop = true; s.connect(o); s.start(); o.src = s; }).catch(() => { if (this.out === o) { o.disconnect(); this.out = null; this.bell(a); } });
  },
  bell(a) { this.box = true; if (!this.out) { this.out = a.createGain(); this.out.connect(a.destination); this.next = Date.now() + 100; this.n = 0; } if (Date.now() < this.next - 400) return; const at = Math.max(0, this.next - Date.now()) / 1000; TUNE[this.n++ % 2].forEach((f, i) => this.note(a, f, a.currentTime + at + i * .26, i % 3 ? .09 : .1)); this.next = Math.max(this.next, Date.now()) + 3000; },
  note(a, f, t, vol) { for (const [m, v, d] of [[1, 1, 4.2], [2, .35, 7], [3.01, .18, 11], [5.4, .06, 22]]) { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = f * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * v, t + .004); g.gain.setTargetAtTime(0, t + .004, 1 / d); o.connect(g).connect(this.out); o.start(t); o.stop(t + 1.1); } },
  stop() { const o = this.out; if (!o) return; this.out = null; o.gain.setTargetAtTime(0, AC.currentTime, .03); setTimeout(() => { try { o.src?.stop(); } catch { } o.disconnect(); }, 300); },
};
const ding = () => { if (AN?.playSound) return AN.playSound("msg"); tone(880, 0, .16); tone(1180, .11, .25); };

/* ---------- 음성통화 (최대 4명, 서로 직접 연결) ---------- */
const Call = {
  cur: null, dismissed: new Set(), ringing: null, ice: null, early: [],
  // 이 방에서 통화 중인 사람들
  peers(c, id) { return (S.pres.get(c) || []).filter(p => p.call && p.sid !== SID && (!id || p.call.id === id)); },
  active(c) { return this.cur?.chat === c || this.peers(c).length > 0; },
  async start(c, vid) { if (c !== FAMILY && (!other(c) || c === S.me.id + "_" + S.me.id)) return; /* 나에게 거는 전화는 아무 반응 없이 */ if (this.cur) return this.show(true); if (this.peers(c).length) return this.join(c); if (c !== FAMILY && talking(other(c).id)) return toast(other(c).name + "님은 지금 통화 중이에요. 조금 뒤에 걸어 주세요."); await this.enter(c, { id: uuid(), at: Date.now(), by: S.me.id, vid }); if (this.cur) fn("ring", { chat: c, ...(vid ? { vid: 1 } : {}) }).catch(() => { }); },
  async join(c) { const p = this.peers(c)[0]; if (!p) return toast("이미 끝난 통화예요."); if (this.cur) await this.leave(); await this.enter(c, p.call); },
  async enter(c, info) {
    if (this.busy) return; this.busy = true; this.stopRing(); audio();
    try {
      let mic; try { mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
      catch { return toast("마이크를 켤 수 없어요. 폰 설정에서 이 앱의 마이크를 허용해 주세요."); }
      try { this.ice = (await fn("ice")).ice; } catch { this.ice = [{ urls: "stun:stun.l.google.com:19302" }]; }
      this.cur = { chat: c, id: info.id, at: info.at, by: info.by, vid: !!info.vid, mic, mute: false, pcs: new Map(), since: 0, born: Date.now(), alone: 0, talk: new Set() };
      mic.getAudioTracks()[0].onended = () => this.cur?.mic === mic && toast("마이크가 끊겼어요.");
      AN?.callStart(callTitle(c, this.cur?.by)); track(c); this.show(true); headSub(); renderList();
      this.timer = setInterval(() => this.tick(), 250); try { this.wl = await navigator.wakeLock?.request("screen"); } catch { }
      for (const s of this.early.splice(0)) if (s.p.call === info.id && Date.now() - s.t < 15000) this.signal(c, s.p);
      this.presence(c); if (info.vid) Cam.set(true); // 카메라를 기다리지 않고 소리부터 잇는다
    } finally { this.busy = false; }
  },
  pc(p) {
    const k = this.cur; let x = k.pcs.get(p.sid); if (x) return x;
    const pc = new RTCPeerConnection({ iceServers: this.ice }); x = { pc, sid: p.sid, uid: p.uid, cand: [], ok: false, born: Date.now(), tries: 0 }; k.pcs.set(p.sid, x);
    for (const t of k.mic.getTracks()) pc.addTrack(t, k.mic); if (SID < p.sid) Cam.seat(x);
    pc.onicecandidate = e => e.candidate && this.send(p.sid, { cand: e.candidate.toJSON() });
    pc.ontrack = e => { if (e.track.kind === "video") return Cam.got(x, e.track); const st = e.streams[0] || new MediaStream([e.track]); x.audio = h("audio", { autoplay: true, srcObject: st }); x.audio.play().catch(() => addEventListener("pointerdown", () => x.audio.play(), { once: true })); x.meter = this.meter(st); };
    pc.onconnectionstatechange = () => {
      const s = pc.connectionState; x.ok = s === "connected"; if (x.ok) { x.tries = 0; x.lost = 0; if (!k.since) k.since = Date.now(); this.stopRing(); } else if (s === "disconnected" || s === "failed") x.lost ||= Date.now(); this.draw();
    };
    return x;
  },
  meter(st) { try { const a = audio(), an = a.createAnalyser(); an.fftSize = 512; a.createMediaStreamSource(st).connect(an); const b = new Uint8Array(512); return () => { an.getByteTimeDomainData(b); let m = 0; for (const v of b) m = Math.max(m, Math.abs(v - 128)); return m > 7; }; } catch { return () => false; } },
  // 통화 연결 정보도 잠가서 보낸다. 중간에서 바꿔치기해 엿듣는 것을 막는다
  sendQ: Promise.resolve(),
  send(to, d) { const k = this.cur; if (!k) return; this.sendQ = this.sendQ.then(async () => { const c = await Crypt.sealJson(k.chat, d, ["sig", to, SID, k.id].join("|")); S.chans.get(k.chat).send({ type: "broadcast", event: "sig", payload: { to, from: SID, uid: S.me.id, call: k.id, c } }); }).catch(() => { }); },
  inQ: Promise.resolve(),
  receive(c, p) { if (p.to !== SID) return; this.inQ = this.inQ.then(async () => { const d = await Crypt.openJson(c, p.c, ["sig", p.to, p.from, p.call].join("|")); this.signal(c, { to: p.to, from: p.from, uid: p.uid, call: p.call, ...d }); }).catch(() => { }); },
  async offer(x, restart) { x.tries++; x.sent = Date.now(); try { await x.pc.setLocalDescription(await x.pc.createOffer({ iceRestart: !!restart })); this.send(x.sid, { sdp: x.pc.localDescription.toJSON(), fresh: x.tries === 1 }); } catch { } },
  signal(c, p) { // 신호는 순서대로 처리
    if (p.to !== SID) return; const k = this.cur;
    if (!k || k.id !== p.call || k.chat !== c) { this.early.push({ p, t: Date.now() }); if (this.early.length > 60) this.early.shift(); return; }
    let x = k.pcs.get(p.from);
    // 상대가 연결을 새로 만들었으면 이쪽도 새로 만든다
    if (x && p.sdp?.type === "offer" && p.fresh && x.pc.remoteDescription) { this.cut(x); x = null; }
    x ||= this.pc({ sid: p.from, uid: p.uid });
    x.q = (x.q || Promise.resolve()).then(async () => {
      if (p.sdp) { await x.pc.setRemoteDescription(p.sdp); if (p.sdp.type === "offer") { Cam.hook(x); await x.pc.setLocalDescription(await x.pc.createAnswer()); this.send(p.from, { sdp: x.pc.localDescription.toJSON() }); } for (const i of x.cand.splice(0)) await x.pc.addIceCandidate(i); }
      else if (p.cand) { if (x.pc.remoteDescription) await x.pc.addIceCandidate(p.cand); else x.cand.push(p.cand); }
    }).catch(() => { });
  },
  cut(x) { x.pc.onconnectionstatechange = null; x.pc.close(); if (x.audio) x.audio.srcObject = null; if (x.vid) x.vid.srcObject = null; this.cur?.pcs.delete(x.sid); },
  presence(c) {
    const k = this.cur;
    if (k?.chat === c) {
      // 둘이 동시에 서로 걸면 번호가 다른 통화 두 개가 생긴다. 번호가 앞선 쪽으로 모아 바로 이어 준다
      const r = !k.since && !k.pcs.size && this.peers(c).filter(p => p.call.id < k.id).sort((x, y) => x.call.id < y.call.id ? -1 : 1)[0];
      if (r) { k.id = r.call.id; k.at = r.call.at; k.by = r.call.by; track(c); for (const s of this.early.splice(0)) if (s.p.call === k.id) this.signal(c, s.p); }
      const now = this.peers(c, k.id);
      for (const p of now) if (!k.pcs.has(p.sid) && SID < p.sid) this.offer(this.pc(p));
      this.draw();
    }
    // 전화 울리기: 시작한 지 얼마 안 된 통화이고, 내가 참여하지도 거절하지도 않았을 때
    const p = this.peers(c).find(p => p.uid !== S.me.id), mineElse = this.peers(c).some(p => p.uid === S.me.id);
    if (p && !this.cur && !this.busy && !mineElse && !this.dismissed.has(p.call.id) && p.call.by !== S.me.id && Date.now() - p.call.at < 60000) { if (this.auto?.c === c && Date.now() - this.auto.t < 20000) { this.auto = null; this.join(c); } else if (!this.ringing) this.ring(c, p); }
    else if (this.ringing?.chat === c && (!p || mineElse || this.cur)) this.stopRing();
    headSub();
  },
  tick() {
    const k = this.cur; if (!k) return; const now = this.peers(k.chat, k.id), live = new Set(now.map(p => p.sid)), t = Date.now();
    for (const x of [...k.pcs.values()]) {
      if (!live.has(x.sid)) { x.gone ||= t; if (t - x.gone > (x.ok ? 8000 : 2500)) this.cut(x); continue; } x.gone = 0;
      if (SID < x.sid && !x.ok && t - (x.sent || 0) > 7000 && x.tries < 12) this.offer(x, x.pc.remoteDescription);
    }
    for (const p of now) if (!k.pcs.has(p.sid) && SID < p.sid) this.offer(this.pc(p));
    // 다른 사람이 모두 나가면 끝내고, 60초 동안 아무도 안 받으면 끊는다
    if (!now.length) { k.alone ||= t; if (k.since && t - k.alone > 4000) return this.leave("통화가 끝났어요."); if (!k.since && t - k.born > 60000) return this.leave("받지 않았어요."); } else k.alone = 0;
    if (!k.since && !now.length && k.by === S.me.id) RB.play(); else RB.stop();
    const talk = [...k.pcs.values()].filter(x => x.meter?.()).map(x => x.sid).join(); if (talk !== k.talkS || Math.floor(t / 1000) !== k.sec) { k.talkS = talk; k.sec = Math.floor(t / 1000); this.draw(); }
  },
  async leave(msg) {
    const k = this.cur; if (!k) return; const left = this.peers(k.chat, k.id).length;
    this.cur = null; RB.stop(); AN?.callEnd(); if (!left) fn("unring", { chat: k.chat }).catch(() => { }); clearInterval(this.timer); this.wl?.release().catch(() => { }); Cam.shut(k); for (const x of k.pcs.values()) { x.pc.onconnectionstatechange = null; x.pc.close(); if (x.audio) x.audio.srcObject = null; if (x.vid) x.vid.srcObject = null; }
    k.mic.getTracks().forEach(t => t.stop()); this.dismissed.add(k.id); track(k.chat); $(".phone")?.remove(); $(".callbar").hidden = true; headSub(); renderList(); if (msg) toast(msg); Rest.at = 0; Rest.wake();
    if (!left) await sb.from("messages").insert({ id: k.id, chat: FAMILY, kind: "call", meta: { by: k.by, ...(k.chat === FAMILY ? {} : { to: k.chat.split("_").find(i => i !== k.by) }), ...(k.vid || k.saw ? { vid: 1 } : {}), dur: k.since ? Math.max(1, Math.round(((k.alone || Date.now()) - k.since) / 1000)) : 0 } });
  },
  decline() { const r = this.ringing; if (!r) return; this.dismissed.add(r.id); S.chans.get(r.chat).send({ type: "broadcast", event: "decline", payload: { call: r.id, uid: S.me.id } }); this.stopRing(); },
  declined(c, p) { if (p.uid === S.me.id) { this.dismissed.add(p.call); if (this.ringing?.id === p.call) this.stopRing(); } else if (this.cur?.id === p.call && c !== FAMILY && !this.cur.since) this.leave("지금 받을 수 없대요."); },
  ring(c, p) { window.introEnd?.(true);
    this.ringing = { chat: c, id: p.call.id }; const m = member(p.call.by) || member(p.uid);
    if (N.sound && AN?.playSound && !document.hidden) AN.playSound("call");
    const go = () => { if (AN && document.hidden) return; if (N.sound && !AN?.playSound) tone(660, 0, .35, .2), tone(830, .4, .35, .2), tone(660, .8, .35, .2); if (N.vib) navigator.vibrate?.([500, 250, 500]); }; go(); this.ringT = setInterval(go, 2200); this.ringEnd = setTimeout(() => { this.dismissed.add(p.call.id); this.stopRing(); }, Math.max(3000, 60000 - (Date.now() - p.call.at)));
    // 화면 전체에 크게 띄운다
    $(".callin")?.remove(); $(".note")?.remove(); document.activeElement?.blur?.(); document.body.append(h("div", { className: "ov phone callin", role: "alertdialog", "aria-label": "걸려 온 통화" }, twinkle(), avatar(null, m), h("div", { className: "t" }, callTitle(c, m?.id)), h("p", { className: "s" }, p.call.vid ? "영상통화가 왔어요" : "전화가 왔어요"), h("div", { className: "sp" }),
      h("div", { className: "ctl" }, h("div", {}, h("button", { className: "cb r", "aria-label": "거절", onclick: () => this.decline() }, icon("phone")), "거절"), h("div", {}, h("button", { className: "cb g", "aria-label": "받기", onclick: () => this.join(c) }, icon(p.call.vid ? "video" : "phone")), "받기"))));
  },
  stopRing() { if (!this.ringing) return; AN?.stopRing(); AN?.stopSound?.(); clearInterval(this.ringT); clearTimeout(this.ringEnd); this.ringing = null; navigator.vibrate?.(0); $(".callin")?.remove(); },
  show(on) { this.open = on; $(".phone")?.remove(); if (on) document.body.append(h("div", { className: "ov phone", role: "dialog", "aria-label": "통화" })); this.sig = ""; this.draw(); },
  draw() {
    const k = this.cur; if (!k) return; const ppl = this.peers(k.chat, k.id), time = k.since ? mmss((Date.now() - k.since) / 1000) : ppl.length ? "연결 중…" : "거는 중…";
    const B = $(".callbar"); B.hidden = this.open; B.textContent = `${callTitle(k.chat, k.by)} · ${time} · 눌러서 돌아가기`; if (!this.open) return;
    const P = $(".phone"); if (!P) return; const talk = new Set((k.talkS || "").split(",")), L = Cam.list(k, ppl);
    const sig = JSON.stringify([ppl.map(p => [p.sid, p.call.mute, p.call.cam, k.pcs.get(p.sid)?.ok]), k.mute, k.loud, !!k.since, L?.map(t => [t.id, !!t.v, t.wait]), k.side]);
    if (sig !== this.sig) {
      this.sig = sig; const face = (m, s, sid, w) => h("div", { className: "face" + (w ? " w" : ""), "data-s": sid }, avatar(null, m), m?.name || "", h("small", {}, s));
      const invited = (k.chat === FAMILY ? S.members : [other(k.chat)]).filter(m => m && m.id !== S.me.id && !ppl.some(p => p.uid === m.id));
      const b = (i, label, name, on, go, cls = "") => h("div", {}, h("button", { className: "cb" + cls + (on ? " on" : ""), "aria-label": name, "aria-pressed": !!on, onclick: go }, icon(i)), label);
      Cam.draw(P, L); if (L) Snow.stop(); for (const x of [...k.pcs.values()]) Cam.limit(k, x);
      for (const e of [...P.children]) if (!e.classList.contains("vids")) e.remove();
      P.append(k.since || L ? "" : twinkle(), h("div", { className: "ptop" }, ib("down", "작게 보기", () => this.show(false))), h("div", { className: "t" }, callTitle(k.chat, k.by)), h("p", { className: "s", id: "ct" }), L ? h("div", { className: "sp" }) :
        h("div", { className: "faces" }, ...S.members.flatMap(m => m.id === S.me.id ? [face(m, k.mute ? "음소거" : "나", "me")] : invited.includes(m) ? [face(m, "대기", "", true)] : ppl.filter(p => p.uid === m.id).map(p => face(m, !k.pcs.get(p.sid)?.ok ? "연결 중…" : p.call.mute ? "음소거" : "", p.sid)))),
        h("div", { className: "ctl" }, b("mic", k.mute ? "소리 켜기" : "음소거", "음소거", k.mute, () => { k.mute = !k.mute; k.mic.getAudioTracks().forEach(t => t.enabled = !k.mute); track(k.chat); this.draw(); }), AN && b("loud", "스피커", "스피커", k.loud, () => { k.loud = !k.loud; AN.speaker(k.loud); this.draw(); }),
          b("video", L ? "카메라" : "영상", k.cam ? "카메라 끄기" : "카메라 켜기", !!k.cam, () => { k.back = false; Cam.set(!k.cam); }), k.cam && b("flip", "앞뒤", "앞뒤 카메라 바꾸기", false, () => Cam.flip()), b("phone", "끊기", "끊기", false, () => this.leave(), " r")));
      for (const p of ppl) if (k.cam && p.call.cam === undefined && !k.old) { k.old = true; toast((member(p.uid)?.name || "상대") + "님이 앱을 업데이트해야 영상이 보여요."); } // 영상통화가 없던 옛 버전
      for (const p of ppl) if (p.call.cam && !k.cam && !k.vid && !k.told) { k.told = true; toast((member(p.uid)?.name || "상대") + "님이 영상을 켰어요. '카메라'를 누르면 내 얼굴도 보여요."); }
    }
    $("#ct").textContent = time; P.querySelectorAll(".face").forEach(f => f.firstChild.classList.toggle("talk", talk.has(f.dataset.s || f.getAttribute("data-s"))));
  },
};
function bigCall() { // 새 앱에서 처음 한 번만. 폰을 쓰는 중에도 큰 전화 화면이 뜨려면 폰의 허용이 필요하다
  if (!AN?.askOver || AN.overOk() || ls.get("a-bigcall")) return; if ($(".gate,.phone,.sheetbg,#intro") || document.hidden) return setTimeout(bigCall, 4000); ls.set("a-bigcall", "1");
  sheet(h("h2", {}, "전화를 큰 화면으로 받을까요?"), h("p", {}, "‘켜기’를 누르고, 목록에서 도헌이톡을 찾아 켜 주세요. 처음 한 번만 하면 돼요."), h("div", { className: "acts" }, h("button", { className: "btn flat", onclick: () => $(".sheetbg")?.remove() }, "나중에"), h("button", { className: "btn", onclick: () => { $(".sheetbg")?.remove(); AN.askOver(); } }, "켜기")));
}
// 전화가 오거나 거는 동안 배경에서 별빛이 반짝인다. 자리는 늘 같아서 화면을 다시 그려도 튀지 않는다
function twinkle() {
  let q = 7; const r = () => (q = q * 16807 % 2147483647) / 2147483647, star = '<svg viewBox="0 0 24 24"><path d="M12 0Q13 11 24 12Q13 13 12 24Q11 13 0 12Q11 11 12 0Z"/></svg>';
  return h("div", { className: "twks", ariaHidden: "true" }, ...[...Array(26)].map((_, i) => { const e = h("i", { innerHTML: star }), s = 9 + r() * 17, y = (i + r()) / 26 * 94 + 1, u = r(), x = y > 47 && y < 80 ? (u < .5 ? 2 + u * 18 : 78 + u * 16) : 3 + u * 90; /* 가족 얼굴은 가리지 않는다 */ e.style.cssText = `left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;width:${s.toFixed(0)}px;height:${s.toFixed(0)}px;animation-duration:${(1.6 + r() * 2.2).toFixed(2)}s;animation-delay:-${(r() * 4).toFixed(2)}s;color:${["#fff", "#ffd7e7", "#ffeebb"][i % 3]}`; return e; }));
}
window.Call_decline = () => Call.decline(); // 폰의 전화 화면에서 거절했을 때
addEventListener("pagehide", () => { if (Call.cur) S.chans.get(Call.cur.chat)?.untrack(); });

/* ---------- 알림 ---------- */
// 알림 설정은 폰마다 따로 저장하고, 서버에도 알려서 꺼 둔 알림은 아예 보내지 않는다
/* ---------- 화면 설정 (이 폰에만) ---------- */
const V = Object.assign({ fs: 16, auto: true, color: "#c43d75", play: true, hq: true }, JSON.parse(ls.get("a-view") || "{}"));
if (V.color === "#1f7ebd" && !ls.get("a-pink")) V.color = "#c43d75"; ls.set("a-pink", "1"); // 예전 기본색(하늘)만 핑크로 옮긴다
function applyView() { document.documentElement.style.setProperty("--z", V.fs / 16); document.documentElement.style.setProperty("--note", V.color); document.body.classList.toggle("one", !V.auto); }
function setV(k, v) { V[k] = v; ls.set("a-view", JSON.stringify(V)); applyView(); if (k === "color") AN?.setNotice?.(JSON.stringify({ ...N, color: V.color })); }
applyView();
const N = Object.assign({ dm: true, group: true, call: true, preview: true, sound: true, vib: true, popup: true, show: "all", mute: {} }, JSON.parse(ls.get("a-notice") || "{}"));
N.dm = N.group = N.call = true; // 종류별 스위치는 없앴다. 방마다 끄는 것은 종 버튼에서
if (!N.preview && N.show === "all") N.show = "name"; // 예전 ‘내용 미리보기’ 설정을 이어받는다
const SHOW = { all: "이름 + 메시지", name: "이름만", none: "내용 숨기기" }, POP = { true: "항상 받기", false: "받지 않기" };
AN?.setNotice?.(JSON.stringify({ ...N, color: V.color }));
let prefT; function setN(k, v) { N[k] = v; N.preview = N.show === "all"; AN?.setNotice?.(JSON.stringify({ ...N, color: V.color })); ls.set("a-notice", JSON.stringify(N)); clearTimeout(prefT); prefT = setTimeout(() => notifySetup(false), 400); }
const muted = c => (N.mute[c] || 0) > Date.now();
function alertIn(m) { if (ls.get("a-push") === "off" || muted(m.chat) || !N[m.chat === FAMILY ? "group" : "dm"]) return; if (N.sound) ding(); if (N.vib) navigator.vibrate?.(60); if (N.popup) banner(m); }
function muteMenu(c) {
  const set = ms => { const x = { ...N.mute }; if (ms) x[c] = Date.now() + ms; else delete x[c]; setN("mute", x); renderList(); if (location.hash === "#notice") route(); toast(ms ? "이 대화의 알림을 껐어요." : "이 대화의 알림을 켰어요."); }, H = 3600000;
  sheet(h("h2", {}, title(c) + " 알림"), muted(c) && item("bell", "알림 켜기", () => set(0)), item("mute", "1시간 끄기", () => set(H)), item("mute", "8시간 끄기", () => set(8 * H)), item("mute", "2일 끄기", () => set(48 * H)), item("mute", "계속 끄기", () => set(876000 * H)));
}
let bannerT;
function banner(m) { // 앱을 보는 중에 다른 방에서 온 메시지
  if (document.hidden || $(".phone,.callin")) return; const a = member(m.author); $(".note")?.remove();
  document.body.append(h("button", { className: "note", role: "status", onclick: () => { $(".note:not(.callin)")?.remove(); goChat(m.chat); } }, N.show === "none" ? h("img", { className: "av", src: "icon-192.png", alt: "" }) : avatar(null, a),
    h("div", {}, h("b", {}, N.show === "none" ? "도헌이톡" : m.chat === FAMILY ? "헌이네톡방" : a?.name || ""), h("span", {}, N.show === "none" ? "새 메시지" : (m.chat === FAMILY ? (a?.name || "") + ": " : "") + (N.show === "all" ? summary(m) : callsMe(m) ? "나를 불렀어요" : "새 메시지")))));
  clearTimeout(bannerT); bannerT = setTimeout(() => $(".note:not(.callin)")?.remove(), 4500);
}
function goChat(c) { if (S.chat || location.hash) location.replace("#" + c); else location.hash = c; }
const b64 = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(s.length / 4) * 4, "=")), c => c.charCodeAt(0));
const canPush = () => !!AN || "Notification" in window && "PushManager" in window && "serviceWorker" in navigator;
const allowed = () => AN ? AN.notifyOn() : canPush() && Notification.permission === "granted";
window.onFcmToken = () => S.me && notifySetup(false); window.onNative = () => { tip(); if (permWait) { permWait = false; toast("허용을 켰으면 화살표를 한 번 더 눌러 주세요."); } if (S.me) notifySetup(false); if (/^#notice/.test(location.hash)) route(); };
const pushSub = () => { try { return JSON.parse(AN.token()); } catch { return null; } };
const wantPush = () => ls.get("a-push") !== "off"; // 푸시 알림 하나로 켜고 끈다
async function nativeSetup(askUser) {
  if (askUser) { ls.set("a-push", "on"); if (!AN.notifyOn()) return AN.askNotify(); }
  // 처음에는 휴대폰의 알림 설정을 그대로 따른다. 허용 여부를 아직 안 정한 폰에는 휴대폰의 허용 창을 한 번만 띄운다
  if (!wantPush()) return pushOff(); if (!AN.notifyOn()) { if (!ls.get("a-asked")) { ls.set("a-asked", "1"); AN.askNotify(); } return; } ls.set("a-asked", "1"); if (!AN.pushKey) return;
  try { AN.pushKey((await fn("vapid")).key); } catch { return; } const sub = pushSub(); if (!sub) return; // 등록이 끝나면 onFcmToken 으로 다시 온다
  try { await fn("subscribe", { sub, prefs: N }); ls.set("a-unsub", null); if (!wantPush()) return pushOff(); ls.set("a-push", "on"); } catch { if (askUser) toast("알림을 켜지 못했어요."); }
}
async function notifySetup(askUser) {
  if (AN) return nativeSetup(askUser);
  if (!canPush()) { if (askUser) toast(/iPhone|iPad/.test(navigator.userAgent) ? "아이폰은 공유 버튼에서 ‘홈 화면에 추가’한 뒤 켤 수 있어요." : "이 브라우저는 알림을 지원하지 않아요."); return; }
  if (Notification.permission !== "granted") { if (!askUser) return; if (await Notification.requestPermission() !== "granted") return toast("폰 설정에서 이 앱의 알림을 허용해 주세요."); }
  if (askUser) ls.set("a-push", "on"); if (!wantPush()) return pushOff();
  try {
    const reg = await navigator.serviceWorker.ready, key = b64((await fn("vapid")).key); let s = await reg.pushManager.getSubscription();
    if (s && String(new Uint8Array(s.options.applicationServerKey || 0)) !== String(key)) { await s.unsubscribe(); s = null; }
    s ||= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key }); await fn("subscribe", { sub: s.toJSON(), prefs: N }); ls.set("a-unsub", null); if (!wantPush()) return pushOff(); ls.set("a-push", "on"); if (askUser) toast("알림을 켰어요.");
  } catch (e) { if (askUser) toast("알림을 켜지 못했어요."); }
}
async function pushOff() { // 서버에서 이 폰의 알림 주소를 지운다. 인터넷이 없어 못 지웠으면 다음에 앱을 열 때 다시 지운다
  try {
    if (AN) { const s = pushSub(); if (!s || ls.get("a-unsub") === s.endpoint) return; await fn("unsubscribe", { endpoint: s.endpoint }); ls.set("a-unsub", s.endpoint); return; }
    const s = await (await navigator.serviceWorker.getRegistration())?.pushManager?.getSubscription(); if (s) { await fn("unsubscribe", { endpoint: s.endpoint }).catch(() => { }); await s.unsubscribe(); }
  } catch { }
}

/* ---------- 처음 한 번만 나오는 안내: 앱 추가 → 알림 켜기 ---------- */
let installEv; const installed = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone;
addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEv = e; tip(); });
addEventListener("appinstalled", () => { installEv = null; tip(); });
function tip() {
  const T = $(".tip"); if (!T) return; const show = (t, b, on) => { T.hidden = false; T.replaceChildren(h("span", {}, t), b && h("button", { className: "btn", onclick: on }, b)); };
  if (AN) { T.hidden = true; return; } // 알림은 더보기 → 알림에서 켠다
  if (installEv && !installed()) return show("홈 화면에 도헌이톡을 추가하세요.", "앱 추가", async () => { const e = installEv; installEv = null; await e.prompt(); await e.userChoice; tip(); });
  if (/iPhone|iPad/.test(navigator.userAgent) && !installed()) return show("아래 공유 버튼을 누르고 ‘홈 화면에 추가’를 골라 주세요. 그다음 홈 화면의 도헌이톡을 여세요.");
  T.hidden = true;
}

/* ---------- 설정 ---------- */
async function settings() {
  let P = h("div", { className: "body" });
  document.body.append(h("div", { className: "ov set" }, h("header", {}, ib("back", "뒤로", () => { if (history.length > 1) history.back(); else location.hash = ""; }), h("h1", {}, "설정")), P));
  const opt = (t, s, on, r) => h(on ? "button" : "div", { className: "opt", onclick: on }, h("div", { className: "t" }, t, s && h("small", {}, s)), r);
  const pic = opt("내 프로필", "프로필 사진, 배경, 한마디", () => profile(S.me)); pic.prepend(avatar(null, S.me));
  P.append(h("h2", {}, "소리"), soundRow("msg", "알림음"), soundRow("call", "전화 벨소리"), soundRow("out", "발신음"));
  P.append(h("h2", {}, "나"), pic, opt("닉네임", S.me.name, () => edit("닉네임 바꾸기", S.me.name, "text", async v => { const { error } = await sb.from("members").update({ name: v.slice(0, 20) }).eq("id", S.me.id); if (error) throw new Error("바꾸지 못했어요."); await sync(); route(); })),
    opt("비밀번호 바꾸기", null, () => edit("새 비밀번호 (4자 이상)", "", "password", async v => { const p = await newPw(S.me.login, v); await fn("setpw", { pw: p }); const { error } = await sb.auth.signInWithPassword({ email: S.me.login + "@a-messenger.invalid", password: p }); if (error) throw new Error("바꿨지만 다시 로그인이 필요해요."); keep(S.me.login, p); toast("비밀번호를 바꿨어요."); })),
    opt("알림", "푸시 알림, 소리, 진동, 미리보기", () => { location.hash = "notice"; }),
    opt("화면", "글자크기, 배경화면, 알림 색상", () => { location.hash = "view"; }),
    opt("미디어", "동영상 자동 재생, 사진 화질, 저장공간", () => { location.hash = "media"; }),
    h("h2", {}, "가족"), ...S.members.map(m => { const o = opt(m.name, null, () => profile(m)); o.prepend(avatar(null, m)); return o; }));
  P.append(h("h2", {}, "앱"), opt("버전", VERSION, async () => { await checkUpdate(); if (!reg?.waiting) toast("최신 버전이에요."); }), h("button", { className: "opt", style: { color: "var(--red)" }, onclick: () => ask("로그아웃할까요?", "이 폰에서는 새 메시지 알림이 오지 않아요.", "로그아웃", logout) }, "로그아웃"));
}
const page = (t, P) => document.body.append(h("div", { className: "ov set" }, h("header", {}, ib("back", "뒤로", () => { if (history.length > 1) history.back(); else location.hash = ""; }), h("h1", {}, t)), P));
const line = (t, s, on, off) => h("button", { className: "opt" + (off ? " dimmed" : ""), onclick: on }, h("div", { className: "t" }, t, s && h("small", {}, s)));
// 소리 고르기 세 줄. 더보기 맨 위와 알림 화면에 함께 나온다
function soundRow(k, t) {
  if (k === "out") return line(t, RB.name(), () => soundSheet(k, t));
  return line(t, AN?.soundName ? AN.soundName(k) : AN ? "휴대폰 기본" : "기본 알림음", () => AN?.setSound ? soundSheet(k, t) : !AN ? toast("휴대폰 앱에서 고를 수 있어요.") : AN.pickSound ? AN.pickSound(k) : sheet(h("h2", {}, t + " 바꾸기"), h("p", {}, "새 앱에서는 여기에서 휴대폰 소리를 바로 고를 수 있어요. 새 앱을 받은 뒤 지금 앱을 지우고 설치해 주세요."), h("div", { className: "acts" }, h("button", { className: "btn", onclick: () => AN.openApk() }, "새 앱 받기"))), !N.sound);
}
function noticePage() {
  const P = h("div", { className: "body" }), on = allowed() && (AN ? ls.get("a-push") !== "off" : ls.get("a-push") === "on"), wait = AN && !AN.pushKey;
  const row = (t, s, v, go) => { const i = h("input", { type: "checkbox", className: "sw", role: "switch", checked: v, onchange: () => go(i.checked) }); return h("label", { className: "opt" }, h("div", { className: "t" }, t, s && h("small", {}, s)), i); };
  const sw = (k, t, s) => row(t, s, N[k], v => { setN(k, v); if (k === "sound") route(); if (k === "vib" && v) navigator.vibrate?.(120); });
  page("알림", P);
  P.append(row("푸시 알림", !on ? "꺼져 있어서 메시지 알림이 하나도 안 와요" : wait ? "새 앱을 설치해야 앱을 꺼도 알림이 와요" : "", on, async v => { if (v) await notifySetup(true); else { ls.set("a-push", "off"); await pushOff(); } route(); }),
    AN?.batteryOk && !AN.batteryOk() ? line("절전에서 빼기", "켜 두지 않으면 알림이 늦거나 안 올 수 있어요. 누르면 켜요", () => AN.askBattery()) : "",
    sw("sound", "소리"), soundRow("msg", "알림음"), sw("vib", "진동"), line("알림 미리보기", SHOW[N.show] + (N.popup ? "" : " · 팝업 안 띄움"), () => { location.hash = "notice-show"; }),
    h("h2", {}, "전화"), soundRow("call", "전화 벨소리"), soundRow("out", "발신음"),
    AN?.askFullScreen && AN.needFullScreen() ? line("잠긴 폰에서 큰 화면", "꺼져 있어요. 누르면 켜요", () => AN.askFullScreen()) : "", AN?.askOver && !AN.overOk() ? line("폰 쓰는 중에도 큰 화면", "꺼져 있어요. 누르고 목록에서 도헌이톡을 켜 주세요", () => AN.askOver()) : "");
}
const SOUNDS = {
  msg: [["도헌이 목소리", ["app:1", "도헌이톡"], ["app:2", "딩동댕 도헌이톡"], ["app:3", "도헌이 왔어요"], ["app:4", "문자 왔어요"]], ["짧은 소리", ["app:5", "또롱"], ["app:6", "물방울"], ["app:7", "반짝"], ["app:8", "딩동"], ["app:9", "콩콩"]]],
  call: [...(AN?.version() >= 16 ? [["도헌이 목소리", ["app:4", "도헌이톡 오르골"], ["app:5", "도헌이톡 전화 왔어요"]]] : []), ["음악", ["app:1", "별빛 오르골"], ["app:2", "봄소풍"], ["app:3", "달빛 피아노"]]],
};
function soundSheet(k, t) { // 누르면 바로 들리고 그 소리로 바뀐다. 창은 그대로 두어 여러 개를 견주어 볼 수 있다. k: msg 알림음, call 벨소리, out 발신음
  const out = k === "out", sets = out ? [["", ...RB.all]] : [...SOUNDS[k], ["휴대폰", ["phone", "휴대폰 기본"], ["none", "소리 없음"], ["pick", "휴대폰 소리에서 고르기"]]], all = sets.flatMap(x => x.slice(1)), box = h("div", { className: "snds" }); let end;
  const hush = () => { clearTimeout(end); if (out) RB.stop(); else AN.stopSound(); }, tap = id => {
    hush(); if (id === "pick") { $(".sheetbg")?.remove(); return AN.pickSound(k); }
    if (out) { ls.set("a-rb", id); const go = () => { RB.play(); if (RB.box) end = setTimeout(go, 500); }; setTimeout(go, 40); setTimeout(() => { if (box.isConnected && RB.id() === id) hush(); }, 14000); }
    else { AN.setSound(k, id); AN.playSound(k); if (k === "call") end = setTimeout(hush, 14000); } draw();
  };
  const draw = () => { const v = out ? RB.id() : AN.soundId(k), mine = !all.some(x => x[0] === v); box.replaceChildren(...sets.flatMap(([g, ...L]) => [g && h("h3", {}, g), ...L.map(([id, n]) => { const on = id === "pick" ? mine : id === v; return h("button", { className: "it", role: "radio", ariaChecked: String(on), onclick: () => tap(id) }, h("i", { className: "rd" + (on ? " on" : "") }), h("div", { className: "t" }, n, id === "pick" && mine ? h("small", {}, AN.soundName(k)) : "")); })]).filter(Boolean)); };
  draw(); sheet(h("h2", {}, t), h("p", {}, "누르면 들리고, 바로 저장돼요."), box, h("div", { className: "acts" }, h("button", { className: "btn", onclick: () => $(".sheetbg").remove() }, "확인")));
  const w = setInterval(() => { if (!box.isConnected) { clearInterval(w); hush(); if (["#notice", "#settings"].includes(location.hash)) { const o = $(".ov.set .body"), y = o?.scrollTop; route(); const n = $(".ov.set .body"); if (n && y) n.scrollTop = y; } } }, 200); // 어떻게 닫든 소리를 멈춘다
}
function showPage() { // 알림 미리보기: 내용과 팝업, 그리고 실제로 뜨는 모양
  const P = h("div", { className: "body lined" }), choose = (t, k, o) => sheet(h("h2", {}, t), ...o.map(([v, s]) => h("button", { className: "it", role: "radio", ariaChecked: String(N[k] === v), onclick: () => { $(".sheetbg").remove(); setN(k, v); route(); } }, h("i", { className: "rd" + (N[k] === v ? " on" : "") }), s)));
  const card = (av, t, s, call) => h("div", { className: "note demo" }, av, h("div", {}, h("b", {}, t), h("span", {}, s)), call && h("i", { className: "cg no" }, icon("phone")), call && h("i", { className: "cg" }, icon("phone"))), app = () => h("img", { className: "av", src: "icon-192.png", alt: "" });
  const who = S.members.find(m => m.id !== S.me.id) || { name: "엄마", login: "family2" }, hide = N.show === "none";
  page("알림 미리보기", P);
  P.append(line("메시지 미리보기", SHOW[N.show], () => choose("메시지 미리보기", "show", Object.entries(SHOW))), line("알림 팝업", POP[N.popup], () => choose("알림 팝업", "popup", [[true, POP.true], [false, POP.false]])),
    h("div", { className: "demos" }, h("small", {}, "메시지가 오면 이렇게 떠요"), card(hide ? app() : avatar(null, who), hide ? "도헌이톡" : "헌이네톡방", hide ? "새 메시지" : who.name + ": " + (N.show === "all" ? "저녁 먹었니?" : "새 메시지")),
      h("small", {}, "전화가 오면 이렇게 떠요"), card(avatar(null, who), who.name + " - 전체전화", "누가 걸었는지 늘 보여요", true)));
}
function viewPage() {
  const P = h("div", { className: "body lined" }), sw = (t, s, v, go) => h("label", { className: "opt" }, h("div", { className: "t" }, t, s && h("small", {}, s)), h("input", { type: "checkbox", className: "sw", role: "switch", checked: v, onchange: e => go(e.target.checked) }));
  const fs = line("글자크기", V.fs + "pt", () => {
    const n = h("b", {}, V.fs + "pt"), r = h("input", { type: "range", min: "13", max: "24", step: "1", value: String(V.fs), "aria-label": "글자크기", oninput: () => { setV("fs", +r.value); n.textContent = V.fs + "pt"; fs.querySelector("small").textContent = V.fs + "pt"; } });
    sheet(h("h2", {}, "글자크기 ", n), h("div", { className: "fsz" }, h("div", { className: "bub" }, "이 크기로 보여요"), r, h("button", { className: "btn flat", onclick: () => { r.value = "16"; r.dispatchEvent(new Event("input")); } }, "기본 크기로")));
  });
  const bg = h("button", { className: "opt", onclick: () => sheet(h("h2", {}, "배경화면"), h("p", {}, "가족 모두의 화면이 함께 바뀌어요."), item("image", "사진 고르기", () => { const f = h("input", { type: "file", accept: "image/*", hidden: true, onchange: () => { f.remove(); if (f.files[0]) Bg.set(f.files[0]); } }); document.body.append(f); f.click(); }), Bg.cur?.startsWith("bg-") && item("home", "처음 그림으로 되돌리기", () => Bg.clear())) },
    h("div", { className: "t" }, "배경화면", h("div", { className: "sub" }, h("i", { className: "thumb" }), "사진")));
  const dot = h("i", { className: "dot", style: { background: V.color } }), col = h("button", { className: "opt", onclick: () => sheet(h("h2", {}, "알림 색상"), h("div", { className: "pal" }, ...["#c43d75", "#1f7ebd", "#d9434a", "#d0661a", "#2f8f55", "#17868f", "#7a5fd0", "#5d6b78"].map((c, i) => h("button", { style: { background: c }, "aria-label": ["핑크", "하늘", "빨강", "주황", "초록", "청록", "보라", "회색"][i], onclick: () => { $(".sheetbg").remove(); setV("color", c); dot.style.background = c; } }, V.color === c ? icon("one") : "")))) }, h("div", { className: "t" }, "알림 색상", h("div", { className: "sub" }, dot)));
  page("화면", P); P.append(fs, bg, sw("화면 배치 자동 맞춤", "화면이 넓으면 가족 목록과 채팅창을 나란히 보여 줘요", V.auto, v => setV("auto", v)), col, sw("눈 오는 효과", null, Snow.on(), v => Snow.set(v)));
}
async function mediaPage() {
  const P = h("div", { className: "body lined" }), sw = (k, t, s) => h("label", { className: "opt" }, h("div", { className: "t" }, t, h("small", {}, s)), h("input", { type: "checkbox", className: "sw", role: "switch", checked: V[k], onchange: e => setV(k, e.target.checked) }));
  const store = h("div", { className: "opt" }, h("div", { className: "t" }, "저장공간", h("small", {}, "확인 중…")));
  page("미디어", P); P.append(sw("play", "내부 플레이어로 자동 재생", "채팅창에서 동영상이 소리 없이 바로 재생돼요. 누르면 크게, 소리와 함께 나와요"), sw("hq", "사진 고화질로 보내기", "끄면 용량을 줄여서 보내요"), store);
  const { data } = await sb.rpc("storage_used"); store.replaceChildren(h("div", { className: "t" }, "저장공간", h("small", {}, data == null ? "확인하지 못했어요." : `1GB 중 ${(data / 1048576).toFixed(0)}MB 사용 · 95%가 차면 채팅의 가장 오래된 사진·동영상부터 지워요`), h("div", { className: "meter" }, h("i", { style: { width: Math.min(100, (data || 0) / 10737418.24) + "%" } }))));
}
function edit(t, v, type, save, clear) { // clear: 다 지우고 저장했을 때
  const i = h("input", { className: "in", type, value: v, id: "edit" }), go = async () => { const x = i.value.trim(); if (!x && !(clear && v)) return i.focus(); try { await (x ? save(x) : clear()); $(".sheetbg")?.remove(); } catch (e) { toast(e.message); } }; sheet(h("h2", {}, t), i, h("div", { className: "acts" }, h("button", { className: "btn flat", onclick: () => $(".sheetbg").remove() }, "취소"), h("button", { className: "btn", onclick: go }, "저장"))); i.onkeydown = e => { if (e.key === "Enter") go(); }; i.focus(); i.setSelectionRange(v.length, v.length);
} // onkeydown 이 false 를 돌려주면 지우기·커서 키가 모두 막히니 중괄호를 꼭 둔다
async function newPw(login, v) { if (v.length < 4) throw new Error("비밀번호는 4자 이상으로 해 주세요."); return Crypt.password(login, v); }
async function logout() { keep(null); await Call.leave(); await pushOff().catch(() => { }); try { await sb.from("members").update({ active: false }).eq("id", S.me.id); } catch { } await sb.auth.signOut({ scope: "local" }); try { await caches.delete("a-media"); } catch { } ls.set("a-prof", null); ls.set("a-bg", null); ls.set("a-bgk", null); ls.set("a-nbg", null); AN?.setBg?.(""); history.replaceState(null, "", "./"); location.reload(); }

/* ---------- 프로필: 사진(av), 배경(pb), 한마디(st). 각자 자기 것만 바꾸고, 서버에는 암호문으로만 둔다 ---------- */
const Pics = {
  sm: new Map(), // 동그라미용으로 곱게 줄인 사진. 큰 사진을 폰이 바로 줄이면 거칠게 보인다
  async fine(k, v) { try { const i = h("img", { src: v }); await i.decode(); let w = i.naturalWidth, x = i.naturalHeight, c = i; const K = 420 / Math.min(w, x); if (K < 1) { let z = 1; do { z = Math.max(K, z / 2); const n = h("canvas", { width: Math.round(w * z), height: Math.round(x * z) }), g = n.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(c, 0, 0, n.width, n.height); c = n; } while (z > K); const u = URL.createObjectURL(await new Promise(r => c.toBlob(r, "image/jpeg", .94))); if (this.val.get(k) !== v) return URL.revokeObjectURL(u); this.sm.set(k, u); for (const a of document.querySelectorAll(`.av[data-u="${k.slice(3)}"] .pf`)) a.src = u; } } catch { } },
  val: new Map(), cur: new Map(), // "av-사람" → 그림 주소나 글, 파일 이름
  box: () => sb.storage.from("media"),
  async list(pre) { const { data, error } = await this.box().list(FAMILY, { search: pre, limit: 100 }); if (error) throw error; return data.map(f => f.name).filter(n => n.startsWith(pre)); },
  async names() { // 사람마다 가장 새 것
    const o = {}; for (const n of (await Promise.all(["av-", "pb-", "st-"].map(k => this.list(k)))).flat()) { const x = /^((?:av|pb|st)-[0-9a-z-]+)-(\d+)$/.exec(n); if (x && !(o[x[1]] && +o[x[1]].split("-").pop() > +x[2])) o[x[1]] = n; } return o;
  },
  async open(k, n) {
    if (this.cur.get(k) === n) return; const key = "https://media.local/family/" + n, t = k.slice(0, 2); let c, enc; try { c = await caches.open("a-media"); enc = await (await c.match(key))?.blob(); } catch { }
    if (!enc) { const { data, error } = await this.box().download(FAMILY + "/" + n); if (error) throw error; enc = data; try { await c?.put(key, new Response(enc)); } catch { } }
    const b = await Crypt.openFile(FAMILY, enc, t + "|" + n, t === "st" ? "text/plain" : "image/jpeg"); this.put(k, n, t === "st" ? await b.text() : URL.createObjectURL(b));
  },
  put(k, n, v) { // 이미 화면에 있는 사진도 바로 바꾼다
    const old = this.val.get(k), uid = k.slice(3); if (n) { this.cur.set(k, n); this.val.set(k, v); } else { this.cur.delete(k); this.val.delete(k); } ls.set("a-prof", JSON.stringify(Object.fromEntries(this.cur)));
    if (k.startsWith("av")) { this.sm.delete(k); if (n) this.fine(k, v); } if (k.startsWith("av")) for (const a of document.querySelectorAll(`.av[data-u="${uid}"]`)) { a.querySelector(".pf")?.remove(); if (n) a.append(h("img", { className: "pf", src: v, alt: "" })); }
    if ($(".pro")?.dataset.u === uid && member(uid)) whoPage(member(uid)); if (k.startsWith("st")) renderList(); if (/^blob:/.test(old || "")) setTimeout(() => URL.revokeObjectURL(old), 5000);
  },
  async load() {
    if (this.busy) return; this.busy = true;
    try {
      if (!this.cur.size) { let o = {}; try { o = JSON.parse(ls.get("a-prof") || "{}"); } catch { } await Promise.all(Object.entries(o).map(([k, n]) => this.open(k, n).catch(() => { }))); }
      const o = await this.names(); await Promise.all(Object.entries(o).map(([k, n]) => this.open(k, n).catch(() => { }))); for (const k of [...this.cur.keys()]) if (!o[k]) this.put(k);
    } catch { } finally { this.busy = false; } // 인터넷이 없으면 폰에 있던 것을 그대로 쓴다
  },
  menu(only) {
    const me = S.me.id, has = t => this.val.has(t + "-" + me), pick = t => { const f = h("input", { type: "file", accept: "image/*", hidden: true, onchange: () => { f.remove(); if (f.files[0]) this.photo(t, f.files[0]); } }); document.body.append(f); f.click(); };
    const write = () => { edit("한마디", this.val.get("st-" + me) || "", "text", v => this.set("st", new Blob([v.slice(0, 60)]), v.slice(0, 60)), () => this.clear("st")); $("#edit").maxLength = 60; };
    if (only === "st") return write();
    const row = (t, name, i, go) => h("div", { className: "edrow" }, item(i, name + (has(t) ? (t === "st" ? " 수정" : " 바꾸기") : (t === "st" ? " 쓰기" : " 넣기")), go), has(t) && h("button", { className: "del", "aria-label": name + " 삭제", onclick: () => { $(".sheetbg")?.remove(); this.clear(t); } }, "삭제"));
    sheet(h("h2", {}, "프로필 편집"), row("av", "프로필 사진", "user", () => pick("av")), row("pb", "배경", "image", () => pick("pb")), row("st", "한마디", "pen", write));
  },
  async drop(a) { if (!a.length) return; const { error } = await this.box().remove(a.map(n => FAMILY + "/" + n)); if (error) throw error; },
  tell() { return sb.from("members").update({ active: true }).eq("id", S.me.id).then(() => { }, () => { }); }, // 다른 가족의 앱도 바로 새로 읽게 한다
  async set(t, b, v) {
    const k = t + "-" + S.me.id, n = k + "-" + Date.now(); let old; try { old = await this.list(k + "-"); const { error } = await this.box().upload(FAMILY + "/" + n, await Crypt.sealFile(FAMILY, b, t + "|" + n), { contentType: "application/octet-stream" }); if (error) throw error; } catch { throw new Error("저장하지 못했어요. 다시 시도해 주세요."); }
    this.put(k, n, v ?? URL.createObjectURL(b)); await this.drop(old).catch(() => { }); await this.tell();
  },
  async photo(t, file) {
    try {
      toast("사진을 올리고 있어요."); const u = URL.createObjectURL(file), img = h("img", { src: u }); await img.decode(); const w = img.naturalWidth, H = img.naturalHeight;
      const b = await shrink(img, w, H, t === "pb" ? 1920 : 1440, .86); // 자르지 않고 둔다. 동그라미 안에서는 가운데만 보인다
      URL.revokeObjectURL(u); await this.set(t, b); toast(t === "pb" ? "배경을 바꿨어요." : "프로필 사진을 바꿨어요.");
    } catch { toast("사진을 바꾸지 못했어요. 다시 시도해 주세요."); }
  },
  async clear(t) { const k = t + "-" + S.me.id; try { await this.drop(await this.list(k + "-")); this.put(k); await this.tell(); toast("삭제했어요."); } catch { toast("삭제하지 못했어요. 다시 시도해 주세요."); } },
};

/* ---------- 가족 배경 사진 ---------- */
const Bg = { // 암호화해서 비공개 저장소에 둔다. 공개된 앱 파일에는 넣지 않는다
  box: () => sb.storage.from("media"),
  async names() { const { data, error } = await this.box().list(FAMILY, { search: "bg-", limit: 100 }); if (error) throw error; return data.map(f => f.name).filter(n => /^bg-\d+$/.test(n)).sort().reverse(); },
  show(url) { if (this.url) URL.revokeObjectURL(this.url); this.url = url; document.body.classList.toggle("photo", !!url); url ? document.body.style.setProperty("--photo", `url("${url}")`) : document.body.style.removeProperty("--photo"); },
  async native(id, blob) { // 앱이 꺼져 있을 때 뜨는 전화 화면에도 같은 그림을 쓰도록 폰에 넘긴다
    if (!AN?.setBg || ls.get("a-nbg") === id) return; const u = new Uint8Array(await blob.arrayBuffer()); let s = ""; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); if (AN.setBg(btoa(s))) ls.set("a-nbg", id);
  },
  async open(n) {
    if (n === this.cur) return; const key = "https://media.local/family/" + n; let c, enc; try { c = await caches.open("a-media"); enc = await (await c.match(key))?.blob(); } catch { }
    if (!enc) { const { data, error } = await this.box().download(FAMILY + "/" + n); if (error) throw error; enc = data; try { await c?.put(key, new Response(enc)); } catch { } }
    const b = await Crypt.openFile(FAMILY, enc, "bg|" + n, "image/jpeg"); if (b.size < 50) { await this.base(); ls.set("a-bg", null); return; } /* 처음 그림으로 되돌렸다는 표시 */ this.show(URL.createObjectURL(b)); document.body.style.removeProperty("--py"); this.cur = n; ls.set("a-bg", n); this.native(n, b).catch(() => { });
  },
  async base() { // 기본 그림. 파일은 잠겨 있고, 여는 열쇠는 로그인한 가족만 서버에서 받는다
    if (this.cur === "base") return; const url = "https://media.local/bg-5"; let c, enc, k = ls.get("a-bgk"); try { c = await caches.open("a-media"); enc = await (await c.match(url))?.arrayBuffer(); } catch { }
    if (!k) { const { data, error } = await sb.rpc("bg_key"); if (error || !data) throw error || 0; k = data; }
    if (!enc) { const r = await fetch("bg5.bin"); if (!r.ok) throw 0; enc = await r.arrayBuffer(); try { await c?.put(url, new Response(enc)); } catch { } }
    const u = new Uint8Array(enc), key = await crypto.subtle.importKey("raw", b64(k), "AES-GCM", false, ["decrypt"]), out = await crypto.subtle.decrypt({ name: "AES-GCM", iv: u.subarray(0, 12), additionalData: new TextEncoder().encode("a-bg-1") }, key, u.subarray(12));
    const b = new Blob([out], { type: "image/jpeg" }); this.show(URL.createObjectURL(b)); document.body.style.setProperty("--py", "100%"); this.cur = "base"; ls.set("a-bgk", k); ls.set("a-bg", null); this.native("base5", b).catch(() => { });
  },
  async load() {
    if (!this.cur && ls.get("a-bg")) await this.open(ls.get("a-bg")).catch(() => { }); else if (!this.cur && ls.get("a-bgk")) await this.base().catch(() => { });
    try { const [n] = await this.names(); if (n) await this.open(n); else await this.base(); } catch { } // 인터넷이 없으면 있던 배경을 그대로 쓴다
  },
  async set(file) {
    try {
      toast("배경을 바꾸고 있어요."); const u = URL.createObjectURL(file), img = h("img", { src: u }); await img.decode(); const b = await shrink(img, img.naturalWidth, img.naturalHeight, 1920, .86); URL.revokeObjectURL(u);
      const old = await this.names(), n = "bg-" + Date.now(), { error } = await this.box().upload(FAMILY + "/" + n, await Crypt.sealFile(FAMILY, b, "bg|" + n), { contentType: "application/octet-stream" }); if (error) throw error;
      await this.open(n); if (old.length) await this.box().remove(old.map(x => FAMILY + "/" + x)); toast("배경을 바꿨어요.");
    } catch { toast("배경을 바꾸지 못했어요. 다시 시도해 주세요."); }
  },
  async clear() { // 다른 가족이 올린 사진은 지울 수 없으므로, 남아 있으면 되돌렸다는 표시를 새로 올린다
    try {
      const old = await this.names(); if (old.length) await this.box().remove(old.map(x => FAMILY + "/" + x));
      if ((await this.names()).length) { const n = "bg-" + Date.now(), { error } = await this.box().upload(FAMILY + "/" + n, await Crypt.sealFile(FAMILY, new Blob(["base"]), "bg|" + n), { contentType: "application/octet-stream" }); if (error) throw error; }
      await this.load(); if (this.cur !== "base") throw 0; toast("처음 그림으로 되돌렸어요.");
    } catch { toast("되돌리지 못했어요."); }
  },
};

/* ---------- 우리 가족 이모티콘 ---------- */
const Fig = { // 배경처럼 잠긴 파일이고, 같은 열쇠로 연다
  load() { return this.p ||= this.open().then(() => { if (S.msgs.get(S.chat)?.some(m => stk(m)?.fig)) renderMsgs(); return true; }).catch(() => { this.p = null; return false; }); },
  async open() {
    const url = "https://media.local/fam-1"; let c, enc, k = ls.get("a-bgk"); try { c = await caches.open("a-media"); enc = await (await c.match(url))?.arrayBuffer(); } catch { }
    if (!k) { const { data, error } = await sb.rpc("bg_key"); if (error || !data) throw error || 0; k = data; }
    if (!enc) { const r = await fetch("fam.bin"); if (!r.ok) throw 0; enc = await r.arrayBuffer(); try { await c?.put(url, new Response(enc)); } catch { } }
    const u = new Uint8Array(enc), key = await crypto.subtle.importKey("raw", b64(k), "AES-GCM", false, ["decrypt"]), out = await crypto.subtle.decrypt({ name: "AES-GCM", iv: u.subarray(0, 12), additionalData: new TextEncoder().encode("a-fig-2") }, key, u.subarray(12));
    for (const [n, v] of Object.entries(JSON.parse(new TextDecoder().decode(out)))) FIG[n] = URL.createObjectURL(new Blob([b64(v)], { type: "image/webp" }));
  },
};

/* ---------- 눈 오는 효과 ---------- */
// 폰이 무거워지지 않게: 1초에 20번만 그리고, 눈송이는 미리 그려 둔 그림을 찍고, 자리 재기는 0.5초에 한 번만 한다
const Snow = {
  on() { return ls.get("a-snow") !== "off"; },
  set(v) { ls.set("a-snow", v ? "on" : "off"); this.start(); },
  stop() { clearTimeout(this.t); cancelAnimationFrame(this.raf); this.t = this.raf = 0; },
  run() { if (!$(".phone.vid") && this.step && !this.t && !this.raf) { this.last = 0; this.raf = requestAnimationFrame(this.step); } },
  start() {
    this.stop(); this.step = null; $(".snow")?.remove(); if (!this.on() || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    const c = h("canvas", { className: "snow", "aria-hidden": "true" }), g = c.getContext("2d"); document.body.append(c); let W, H, D, seen = 0, dark, box; this.last = 0;
    const size = () => { D = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; c.width = W * D; c.height = H * D; g.setTransform(D, 0, 0, D, 0, 0); seen = 0; }; size(); this.size = size;
    const flake = col => { const e = h("canvas", { width: 32, height: 32 }), x = e.getContext("2d"); x.fillStyle = col; x.globalAlpha = .3; x.beginPath(); x.arc(16, 16, 15.2, 0, 6.3); x.fill(); x.globalAlpha = 1; x.beginPath(); x.arc(16, 16, 8, 0, 6.3); x.fill(); return e; }, white = flake("#fff"), pink = flake("#f3b0c8");
    const N = Math.min(70, Math.round(W * H / 9000)), F = Array.from({ length: N }, () => { const z = Math.random(); return { x: Math.random() * W, y: Math.random() * H, r: 1.2 + z * 2.6, v: 14 + z * 30, a: Math.random() * 6.3, w: 5 + Math.random() * 12, o: .35 + z * .5 }; });
    const look = () => { // 어두운 바탕이면 흰 눈. 눈은 가족 이름 뒤로 내린다
      const photo = document.body.classList.contains("photo"); dark = !!$(".phone,.view,.pro") || photo && !$(".set,.gate:not(.page),#intro");
      const q = !dark || photo ? $(".side .list .fam")?.parentElement : null, a = q?.firstElementChild?.getBoundingClientRect(), b = q?.lastElementChild?.getBoundingClientRect(); box = a?.width && !$(".set,.pro,.view,.phone,.sheetbg,.gate") ? [a.left, a.top, a.width, b.bottom - a.top, 22] : null;
    };
    this.step = t => {
      this.raf = 0; if (document.hidden) return this.stop(); this.t = setTimeout(() => { this.t = 0; this.raf = requestAnimationFrame(this.step); }, 45); // 숨으면 완전히 멈추고, 돌아오면 wake 가 다시 켠다
      const dt = this.last ? Math.min(.1, (t - this.last) / 1000) : 0; this.last = t; if (t - seen > 500 || !seen) { seen = t; look(); }
      g.clearRect(0, 0, W, H); g.save(); if (box) { g.beginPath(); g.rect(0, 0, W, H); g.roundRect ? g.roundRect(...box) : g.rect(...box.slice(0, 4)); g.clip("evenodd"); }
      for (const f of F) { f.y += f.v * dt; f.a += dt; if (f.y > H + 6) { f.y = -6; f.x = Math.random() * W; } const k = f.r * 4; g.globalAlpha = f.o; g.drawImage(dark ? white : pink, f.x + Math.sin(f.a) * f.w - k / 2, f.y - k / 2, k, k); }
      g.restore();
    }; if (!Rest.on) this.run();
  },
};
// 20초 동안 손대지 않으면 눈, 배경, 반짝임을 쉬게 해서 폰이 뜨거워지거나 느려지지 않게 한다. 만지면 바로 다시 움직인다
const Rest = {
  on: false, t: 0, at: 0,
  wake() { const n = Date.now(); if (!this.on && n - this.at < 1000) return; this.at = n; clearTimeout(this.t); this.t = setTimeout(() => this.sleep(), 20000); if (this.on) { this.on = false; document.body.classList.remove("rest"); clearTimeout(this.s); } if (!document.hidden) Snow.run(); },
  sleep() { if ($(".callin")) return this.t = setTimeout(() => this.sleep(), 5000); this.on = true; document.body.classList.add("rest"); this.s = setTimeout(() => Snow.stop(), 1300); },
};
for (const e of ["pointerdown", "touchmove", "wheel", "keydown", "hashchange"]) addEventListener(e, () => Rest.wake(), { passive: true, capture: true });
document.addEventListener("visibilitychange", () => { if (document.hidden) Snow.stop(); else { Rest.at = 0; Rest.wake(); } });
addEventListener("resize", () => { if ($(".snow")) Snow.size(); });

/* ---------- 업데이트: 새 버전이 올라오면 하단 버튼 표시 ---------- */
let reg;
function showUpdate() { // 새 버전은 업데이트해야만 쓸 수 있게 화면을 막고, 새 앱 설치는 단추로만 알린다
  if (reg?.waiting && navigator.serviceWorker.controller) return gate();
  if (S.upd && S.apk && !$(".upd")) document.body.append(updBtn());
}
async function newsOf() { // 새 버전 숫자와, 내 버전 뒤로 바뀐 내용을 새 것부터 네 줄까지
  const v = await (await fetch("version.json?t=" + Date.now(), { cache: "no-store" })).json(), g = v.log || {}; let L = Object.keys(g).filter(k => vnum(k) > vnum(VERSION)).sort((x, y) => vnum(y) - vnum(x)).flatMap(k => g[k]);
  if (!L.length) L = g[v.version] || (v.notes ? [v.notes] : []); return { v: v.version, L: L.slice(0, 4) };
}
const updBtn = (go = () => doUpdate(true)) => h("button", { className: "upd", "aria-label": "업데이트", onclick: e => { e.stopPropagation(); go(); } }, h("i", {}, icon("sync")));
const updTop = b => { // 업데이트 화면은 둘 다 맨 위에 안내 글, 그 아래 버전과 내용, 그 아래 마크
  const t = h("div", { className: "say", hidden: true }), fill = (v, L) => { t.replaceChildren(h("b", {}, "v" + v), ...L.map(x => h("p", {}, x))); t.hidden = false; };
  newsOf().then(x => fill(x.v, x.L)).catch(() => S.newv && fill(S.newv, [])); return [h("b", {}, "업데이트 버튼을 눌러주세요"), t, b];
};
const goMain = () => { document.querySelectorAll(".sheetbg,.view").forEach(x => x.remove()); if (location.hash) location.replace("#"); };
let gateT;
function gate() { // 가족 배경 위에 버전, 바뀐 내용, 도는 화살표를 보여 준다. 통화 중이거나 메시지를 보내는 중이면 끝난 뒤에 막는다. 전화는 막힌 화면 위로도 뜬다
  clearInterval(gateT); const f = () => { const wait = Call.cur || Call.busy || [...S.msgs.values()].some(a => a.some(m => m.state === "sending")), G = $(".gate"); if (wait) return G && !G.classList.contains("busy") && G.remove(); if (G) return G.classList.contains("soft") && goMain();
    document.activeElement?.blur?.(); $(".upd")?.remove(); try { if (S.chat && $("#msg") && !S.edit) S.drafts.set(S.chat, $("#msg").value); } catch { } goMain();
    document.body.append(h("div", { className: "gate soft page", role: "alertdialog", "aria-label": "업데이트", onclick: () => toast("동그란 화살표를 눌러 주세요.") }, ...updTop(updBtn()))); };
  f(); gateT = setInterval(f, 1000);
}
async function checkUpdate() { try { await reg?.update(); const w = reg?.installing; if (w) await new Promise(r => { w.addEventListener("statechange", () => /installed|redundant/.test(w.state) && r()); setTimeout(r, 15000); }); } catch { } mark(); }
function mark() { if (reg?.waiting && navigator.serviceWorker.controller) { const first = !S.upd; S.upd = true; showUpdate(); if (first) announce(); } }
function apkGuide() { // 스스로 설치하지 못하는 예전 앱에서만. 업데이트를 누르면 받는 창이 바로 열린다. 서명이 다른 예전 앱(2, 4)은 지우고 깔아야 한다
  const redo = [2, 4].includes(AN.version()), later = ago => { ls.set("a-apklater", String(Date.now() - ago)); $(".sheetbg")?.remove(); $(".upd")?.remove(); S.apk = false; S.upd = !!reg?.waiting; showUpdate(); };
  $(".sheetbg")?.remove(); sheet(h("h2", {}, "새 앱으로 업데이트해 주세요"), h("ol", { className: "how" }, ...(redo ? ["‘업데이트’를 누르면 새 앱이 받아져요.", "다 받으면 지금 쓰는 이 앱을 지우세요. 대화는 지워지지 않아요.", "‘내 파일’의 다운로드에서 A.apk를 눌러 설치하고 다시 로그인하세요."] : ["‘업데이트’를 누르면 새 앱이 받아져요.", "다 받으면 ‘열기’를 누르고 ‘업데이트’를 누르세요. 이 앱은 지우지 마세요.", "이번 한 번만 이렇게 하면, 다음부터는 앱이 스스로 업데이트해요."]).map(t => h("li", {}, t))),
    h("div", { className: "acts" }, h("button", { className: "btn flat", onclick: () => later(0) }, "나중에"), h("button", { className: "btn", onclick: () => { later(82800000); AN.openApk(); } }, "업데이트")));
}
let instT, permWait = false; // 새 앱(8 이상)은 스스로 받아서 설치한다
function apkInstall(start) { // 우리 배경 위에 새 버전 숫자와 내용, 도는 화살표. 뒤로 가기를 누르면 닫히고, 첫 화면 아래에 화살표가 남는다
  $(".upd")?.remove(); $(".gate")?.remove(); document.activeElement?.blur?.();
  const b = updBtn(() => go()), again = () => { b.classList.remove("busy", "getting"); b.disabled = false; };
  const go = () => { if (Call.cur) return toast("통화가 끝난 뒤 업데이트해 주세요."); b.disabled = true; b.classList.add("busy"); clearTimeout(instT); instT = setTimeout(again, 60000); AN.install(); };
  document.body.append(h("div", { className: "gate busy page app", role: "alertdialog", "aria-label": "업데이트" }, ...updTop(b)));
  if (location.hash !== "#app") location.hash ? location.replace("#app") : location.hash = "app";
  window.onInstall = (s, n) => { clearTimeout(instT); // 글 대신 화살표 둘레의 흰 고리로 얼마나 받았는지 보여 준다
    if (s === "down") { b.classList.add("getting"); b.style.setProperty("--p", n); instT = setTimeout(again, 60000); } else if (s === "install") { b.style.setProperty("--p", 100); instT = setTimeout(again, 60000); }
    else { again(); if (s === "perm") permWait = true; else if (s === "fail") toast("업데이트하지 못했어요. 인터넷을 확인하고 다시 눌러 주세요."); } };
  if (start) go();
}
function apkLater() { ls.set("a-apklater", String(Date.now())); clearTimeout(instT); $(".gate.app").remove(); showUpdate(); takeShared(); }
function doUpdate(start) {
  if (Call.cur) return toast("통화가 끝난 뒤 업데이트해 주세요.");
  if (S.apk && !reg?.waiting) return AN.install ? apkInstall(start) : apkGuide();
  const G = $(".gate"); if (G) { G.classList.add("busy"); const b = G.querySelector(".upd"); b.disabled = true; b.classList.add("busy"); }
  try { if (S.chat && $("#msg") && !S.edit) S.drafts.set(S.chat, $("#msg").value); sessionStorage.setItem("a-drafts", JSON.stringify([...S.drafts])); } catch { } // 쓰던 글은 업데이트한 뒤에도 남긴다
  setTimeout(() => location.reload(), 10000); navigator.serviceWorker.addEventListener("controllerchange", () => location.reload()); if (reg?.waiting) reg.waiting.postMessage("update"); else location.reload();
}
async function announce() { try { if (S.me) { const v = await (await fetch("version.json?t=" + Date.now(), { cache: "no-store" })).json(); const fresh = Date.now() - (ls.get("a-apklater") || 0) > 86400000; if (AN && v.apk > AN.version() && (fresh || AN.install)) { S.apk = true; S.upd = true; S.newv = v.version; showUpdate(); if (fresh && !reg?.waiting && !Call.cur && !Call.ringing && !$(".sheetbg,.view")) doUpdate(); } } } catch { } }
async function setupSW() {
  if (!("serviceWorker" in navigator)) return;
  try { reg = await navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }); } catch { return; }
  mark(); reg.addEventListener("updatefound", () => { const w = reg.installing; w?.addEventListener("statechange", mark); });
  navigator.serviceWorker.addEventListener("message", e => { const d = e.data; if (!d || !S.me) return;
    if (d.decline) return Call.decline(); if (d.open) goChat(d.open); if (d.answer) { if (Call.ringing?.chat === d.open || Call.active(d.open)) Call.join(d.open); else Call.auto = { c: d.open, t: Date.now() }; } }); setInterval(checkUpdate, cfg.url ? 5 * 60000 : 20000);
}
document.addEventListener("visibilitychange", () => { if (document.hidden) return; if (S.me) { syncSoon(); markRead(); Bg.load(); Fig.load(); } checkUpdate(); if (Call.cur) navigator.wakeLock?.request("screen").then(w => Call.wl = w).catch(() => { }); });
addEventListener("online", syncSoon);

/* ---------- 시작 ---------- */
try { for (const [k, v] of JSON.parse(sessionStorage.getItem("a-drafts") || "[]")) S.drafts.set(k, v); sessionStorage.removeItem("a-drafts"); } catch { }
Snow.start(); Rest.wake(); setupSW();
if (ANDROID_WEB) installScreen();
else if (!cfg.url || !cfg.key) $("#app").replaceChildren(h("div", { className: "empty" }, "서버 연결을 기다리고 있어요. 연결되면 저절로 열려요."));
else {
  sb = supabase.createClient(cfg.url, cfg.key, { auth: { persistSession: true, autoRefreshToken: true, storageKey: "a-auth" } });
  sb.auth.onAuthStateChange(e => { if (e === "SIGNED_OUT" && S.me) location.reload(); });
  enter();
}

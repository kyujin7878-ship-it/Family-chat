// 채팅방 오른쪽 서랍: 사진/동영상, 파일, 링크, 일정, 톡보드, 공지, 투표, 통화
// 공지·일정·투표·글은 따로 두지 않고 헌이네톡방의 메시지로 보낸다. 그래서 내용이 똑같이 암호문이고, 알림도 온다
"use strict";
const Box = {
  old: null, votes: new Map(),
  NAME: { notice: "공지", event: "일정", vote: "투표", post: "글" },
  of: m => { const b = m?.meta?.bd; return m?.kind === "text" && b && Box.NAME[b.t] && typeof b.title === "string" ? b : null; },

  /* 색 있는 작은 그림 */
  ico(n) {
    const w = 'stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"', P = {
      media: `<rect x="2" y="2" width="20" height="20" rx="6" fill="#34b75f"/><path d="M5.500 15.500l4-4 3.500 3 5-5" ${w}/><circle cx="16" cy="7" r="1.500" fill="#fff"/>`,
      files: `<path d="M7 2h7v5a3 3 0 0 0 3 3h5v7a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Z" fill="#8d9bb8"/><path d="M16.500 2.500l5 5H18a1.500 1.500 0 0 1-1.500-1.500Z" fill="#b9c3d8"/>`,
      links: `<g fill="none" stroke="#3f8ef5" stroke-width="3" stroke-linecap="round"><path d="M10 7l2.500-2.500a4.900 4.900 0 0 1 7 7L17 14M14 17l-2.500 2.500a4.900 4.900 0 0 1-7-7L7 10M9 15l6-6"/></g>`,
      event: `<rect x="2" y="4" width="20" height="18" rx="5" fill="#3f8ef5"/><path d="M7 2v4M17 2v4" stroke="#3f8ef5" stroke-width="3" stroke-linecap="round"/><path d="M8 13l3 3 5-5" ${w}/>`,
      post: `<path d="M7 2h10a5 5 0 0 1 5 5v4L11 22H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Z" fill="#8d9bb8"/><path d="M7 8h9M7 12h5" ${w}/><path d="M14 21l7-7" stroke="#8d9bb8" stroke-width="3.500" stroke-linecap="round"/>`,
      notice: `<path d="M9 7l10-4a1.500 1.500 0 0 1 2 1.400v12.200a1.500 1.500 0 0 1-2 1.400L9 14Z" fill="#3f8ef5"/><path d="M7 7H5a3.500 3.500 0 0 0 0 7h2Z" fill="#3f8ef5"/><path d="M9 15h4v4.500a2 2 0 0 1-4 0Z" fill="#3f8ef5"/>`,
      vote: `<path d="M4 7a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v12H4Z" fill="#9b6cf0"/><rect x="1" y="18.500" width="22" height="3.500" rx="1.750" fill="#9b6cf0"/><path d="M8 10.500l3 3 5-5" ${w}/>`,
      call: `<path d="M5.500 3.500h3.200l2 5-2.400 1.700a12 12 0 0 0 5.500 5.500l1.700-2.400 5 2v3.200a2 2 0 0 1-2 2A15.500 15.500 0 0 1 3.500 5.500a2 2 0 0 1 2-2Z" fill="#34b75f" stroke="#34b75f" stroke-width="1.500" stroke-linejoin="round"/>`,
    };
    return h("i", { className: "bi", ariaHidden: "true", innerHTML: `<svg viewBox="0 0 24 24">${P[n]}</svg>` });
  },

  /* 서랍 */
  go: k => { location.hash = "box" + (k ? "-" + k : ""); },
  open() {
    const row = (n, t, on, cls = "") => h("button", { className: "bx " + cls, onclick: on || (() => this.go(n)) }, this.ico(n), h("span", {}, t)), strip = h("div", { className: "bst" }), close = () => { if (history.length > 1) history.back(); else location.replace("#" + FAMILY); };
    const o = h("div", { className: "ov set dwbg", onclick: e => { if (e.target === o) close(); } }, h("div", { className: "dw", role: "dialog", "aria-label": "채팅방 메뉴" },
      h("div", { className: "dwh" }, h("b", {}, "헌이네톡방"), ib("close", "닫기", close)),
      h("div", { className: "dwc" }, row("media", "사진/동영상"), strip, row("files", "파일"), row("links", "링크"), row("event", "일정")),
      h("div", { className: "dwc two" }, row("post", "톡보드"), row("notice", "공지"), row("vote", "투표"), row("call", "통화", () => callMenu()))));
    document.body.append(o);
    this.all().then(L => { const p = this.shots(L).slice(0, 12); strip.replaceChildren(...(p.length ? p.map(x => this.tile(x)) : [h("p", {}, "아직 주고받은 사진이 없어요.")])); });
  },

  /* 지난 대화까지 모두 */
  async all() {
    const out = []; let at = S.more.get(FAMILY) ? list(FAMILY).find(m => !m.state)?.created_at : null;
    while (at) { const { data, error } = await sb.from("messages").select("*").eq("chat", FAMILY).lt("created_at", at).order("created_at", { ascending: false }).limit(1000); if (error) { toast("지난 대화를 다 불러오지 못했어요."); break; } out.unshift(...(await dec(data)).reverse()); at = data.length === 1000 ? data[999].created_at : null; }
    this.old = out; return [...out, ...list(FAMILY).filter(m => !m.state)];
  },
  shots: L => L.filter(m => m.kind === "image" || m.kind === "video").flatMap(m => (album(m) || [0]).map((_, i) => ({ m, i }))).reverse(),
  tile({ m, i }) {
    const t = !album(m) && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(m.meta.thumb || "") ? m.meta.thumb : "", b = h("button", { className: "bt", "aria-label": m.kind === "video" ? "동영상 보기" : "사진 보기", style: t ? { backgroundImage: `url(${t})` } : {}, onclick: () => viewer(m, i) }, m.kind === "video" && h("small", {}, mmss(+m.meta.dur || 0)));
    if (m.kind === "image") new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); mediaUrl(m, i).then(u => b.prepend(h("img", { src: u, alt: "" }))).catch(() => b.classList.add("gone")); } }, { rootMargin: "300px" }).observe(b);
    return b;
  },

  /* 목록 화면들 */
  async page(k) {
    const T = { media: "사진/동영상", files: "파일", links: "링크", event: "일정", post: "톡보드", notice: "공지", vote: "투표" }; if (!T[k]) return this.open();
    const P = h("div", { className: "body bpg" }, h("p", { className: "bno" }, "불러오는 중…")), none = t => h("p", { className: "bno" }, t), who = m => `${member(m.author)?.name || "나간 가족"} · ${new Date(m.created_at).toLocaleDateString("ko-KR", { month: "long", day: "numeric" })}`;
    page(T[k], P); const add = { files: ["파일 보내기", () => this.pick()], event: ["일정 만들기", () => this.write("event")], notice: ["공지 쓰기", () => this.write("notice")], vote: ["투표 만들기", () => this.write("vote")], post: ["글쓰기", () => this.write("post")] }[k];
    if (add) P.parentNode.append(h("div", { className: "bgo" }, h("button", { className: "btn", onclick: add[1] }, add[0])));
    const draw = async () => {
      const L = await this.all(), B = L.filter(m => this.of(m)).reverse(); if (!P.isConnected) return; let out = [];
      if (k === "media") { let mo, G; for (const x of this.shots(L)) { const d = new Date(x.m.created_at), n = d.getFullYear() + "년 " + (d.getMonth() + 1) + "월"; if (n !== mo) { mo = n; G = h("div", { className: "bgr" }); out.push(h("h2", {}, n), G); } G.append(this.tile(x)); } if (!out.length) out = [none("아직 주고받은 사진이 없어요.")]; }
      else if (k === "files") out = L.filter(m => m.kind === "file").reverse().map(m => h("div", { className: "bli" }, this.file(m), h("small", {}, who(m)))), out.length || (out = [none("아직 주고받은 파일이 없어요.")]);
      else if (k === "links") { for (const m of [...L].reverse()) if (m.kind === "text" && !this.of(m)) for (const u of m.body.match(/https?:\/\/[^\s<>"']+/g) || []) { let n = u; try { n = new URL(u).hostname.replace(/^www\./, ""); } catch { } out.push(h("a", { className: "bli lk", href: u, target: "_blank", rel: "noopener noreferrer" }, this.ico("links"), h("div", {}, h("b", {}, n), h("span", {}, u), h("small", {}, who(m))))); } out.length || (out = [none("아직 주고받은 링크가 없어요.")]); }
      else if (k === "event") {
        const E = B.filter(m => this.of(m).t === "event").sort((a, b) => this.when(a) - this.when(b)), n = new Date(); n.setHours(0, 0, 0, 0); const next = E.filter(m => this.when(m) >= n), past = E.filter(m => this.when(m) < n).reverse();
        out = [...next.map(m => this.card(m)), ...(past.length ? [h("h2", {}, "지난 일정"), ...past.map(m => { const c = this.card(m); c.classList.add("past"); return c; })] : [])]; out.length || (out = [none("아직 일정이 없어요.")]);
      } else { const X = k === "post" ? B : B.filter(m => this.of(m).t === k); out = X.map(m => h("div", { className: "bwr" }, this.card(m), h("small", {}, who(m)))); out.length || (out = [none({ post: "아직 글이 없어요. 공지, 일정, 투표도 여기에 함께 모여요.", notice: "아직 공지가 없어요.", vote: "아직 투표가 없어요." }[k])]); }
      P.replaceChildren(...out);
    };
    P.redraw = draw; await draw();
  },
  redraw() { const P = $(".bpg"); if (P?.redraw) P.redraw(); },

  /* 채팅과 목록에 나오는 카드 */
  when: m => { const b = Box.of(m); return new Date(`${b.date}T${b.time || "00:00"}`); },
  whenText(b) { const d = new Date(`${b.date}T${b.time || "00:00"}`); return d.toLocaleDateString("ko-KR", { month: "long", day: "numeric", weekday: "long" }) + (b.time ? " " + hm(d) : ""); },
  dday(b) { const n = new Date(), d = new Date(b.date + "T00:00"); n.setHours(0, 0, 0, 0); const x = Math.round((d - n) / 86400000); return x > 0 ? "D-" + x : x === 0 ? "오늘" : ""; },
  card(m) {
    const b = this.of(m), dd = b.t === "event" && this.dday(b), V = b.t === "vote" && this.tally(m);
    return h("button", { className: "bcd " + b.t, onclick: () => { if (!m.state) this.show(m); } }, h("div", { className: "bch" }, this.ico(b.t), this.NAME[b.t], dd && h("em", {}, dd)), h("b", {}, b.title), b.t === "event" && h("span", {}, this.whenText(b)), b.text && h("p", {}, b.text), V && h("span", {}, V.who.size ? `${V.who.size}명 참여` : "아직 아무도 고르지 않았어요"), h("i", { className: "bgoin" }, V ? (V.mine.length ? "결과 보기" : "투표하기") : "자세히 보기"));
  },
  sig(m) { return this.of(m)?.t === "vote" ? JSON.stringify([...(this.votes.get(m.id) || [])]) : ""; },
  show(m) {
    const b = this.of(m), del = m.author === S.me.id && h("button", { className: "btn red", onclick: () => askDel(m) }, "삭제"), body = h("div", { className: "bsh" });
    const o = sheet(h("div", { className: "bch big" }, this.ico(b.t), this.NAME[b.t], h("small", {}, (member(m.author)?.name || "나간 가족") + " · " + dayName(m.created_at) + " " + hm(m.created_at))), h("h2", {}, b.title), body, h("div", { className: "acts" }, del, h("button", { className: "btn", onclick: () => o.remove() }, "닫기")));
    o.dataset.bd = m.id; o.redraw = () => body.replaceChildren(...[b.t === "event" && h("p", { className: "bwh" }, this.whenText(b), this.dday(b) && h("em", {}, this.dday(b))), b.text && h("p", { className: "btx" }, ...linkify(b.text)), ...(b.t === "vote" ? this.ballot(m) : [])].filter(Boolean)); o.redraw();
  },

  /* 투표 */
  opts: m => (Box.of(m).opts || []).filter(x => typeof x === "string").slice(0, 10),
  tally(m) { const n = this.opts(m).map(() => []), who = new Set(); for (const [u, c] of this.votes.get(m.id) || []) if (member(u)) for (const i of c) if (n[i]) { n[i].push(u); who.add(u); } return { n, who, mine: this.votes.get(m.id)?.get(S.me.id) || [] }; },
  ballot(m) {
    const b = this.of(m), { n, who, mine } = this.tally(m);
    return [h("small", { className: "bhint" }, (b.multi ? "여러 개 고를 수 있어요" : "하나만 고를 수 있어요") + (who.size ? ` · ${who.size}명 참여` : "")), ...this.opts(m).map((t, i) => { const on = mine.includes(i); return h("button", { className: "bop" + (on ? " on" : ""), role: b.multi ? "checkbox" : "radio", "aria-checked": String(on), onclick: () => this.vote(m, i) }, h("i", { className: "bar", style: { width: (who.size ? n[i].length / who.size * 100 : 0) + "%" } }), h("span", { className: "ck" }, on ? "✓" : ""), h("div", {}, h("b", {}, t), n[i].length ? h("small", {}, n[i].map(u => member(u).name).join(", ")) : ""), h("em", {}, String(n[i].length))); })];
  },
  async vote(m, i) {
    const b = this.of(m), old = this.votes.get(m.id)?.get(S.me.id) || [], now = old.includes(i) ? old.filter(x => x !== i) : b.multi ? [...old, i].sort((x, y) => x - y) : [i];
    this.set(m.id, S.me.id, now); const c = await Crypt.sealJson(FAMILY, { v: now }, ["vote", m.id, S.me.id].join("|")), { error } = await sb.from("votes").upsert({ msg: m.id, member: S.me.id, c, at: new Date().toISOString() });
    if (error) { this.set(m.id, S.me.id, old); toast("투표하지 못했어요. 인터넷을 확인해 주세요."); }
  },
  set(id, u, v) { if (!this.votes.has(id)) this.votes.set(id, new Map()); this.votes.get(id).set(u, v); const o = $(".sheetbg"); if (o?.dataset.bd === id) o.redraw(); renderMsgs(); if ($(".bpg")) { clearTimeout(this.rt); this.rt = setTimeout(() => this.redraw(), 150); } },
  async got(r, quiet) { try { const o = await Crypt.openJson(FAMILY, r.c, ["vote", r.msg, r.member].join("|")), v = (Array.isArray(o.v) ? o.v : []).filter(Number.isInteger); if (!quiet) return this.set(r.msg, r.member, v); if (!this.votes.has(r.msg)) this.votes.set(r.msg, new Map()); this.votes.get(r.msg).set(r.member, v); } catch { } },
  async load() { const { data } = await sb.from("votes").select("*"); if (data) { await Promise.all(data.map(r => this.got(r, true))); renderMsgs(); } },

  /* 쓰기 */
  write(t) {
    const N = { event: "일정 만들기", notice: "공지 쓰기", vote: "투표 만들기", post: "글쓰기" }[t], today = new Date().toLocaleDateString("sv"), E = h("p", { className: "err", role: "alert" });
    const title = h("input", { className: "in", placeholder: { event: "무슨 일정인가요?", notice: "공지 제목", vote: "무엇을 정할까요?", post: "제목" }[t], maxLength: 80, "aria-label": "제목" }), text = t !== "vote" && h("textarea", { className: "in btxa", placeholder: t === "event" ? "메모 (안 써도 돼요)" : "내용", maxLength: 3000, rows: t === "event" ? 2 : 5, "aria-label": "내용" });
    const date = h("input", { className: "in", type: "date", value: today, "aria-label": "날짜" }), time = h("input", { className: "in", type: "time", "aria-label": "시간" }), O = h("div", { className: "bos" }), multi = h("input", { type: "checkbox", className: "sw", role: "switch" });
    const opt = f => { if (O.children.length >= 10) return toast("열 개까지 넣을 수 있어요."); const i = h("input", { className: "in", placeholder: `${O.children.length + 1}번`, maxLength: 60, "aria-label": "고를 것" }); O.append(i); if (f) i.focus(); }; if (t === "vote") { opt(); opt(); }
    const o = sheet(h("h2", {}, N), title, t === "event" && h("div", { className: "bdt" }, date, time), text, t === "vote" && O, t === "vote" && h("button", { className: "btn flat", onclick: () => opt(true) }, "+ 항목 더하기"), t === "vote" && h("label", { className: "opt" }, h("div", { className: "t" }, "여러 개 고르기"), multi), E,
      h("div", { className: "acts" }, h("button", { className: "btn flat", onclick: () => o.remove() }, "취소"), h("button", { className: "btn", onclick: () => {
        const b = { t, title: title.value.trim() }; if (!b.title) { E.textContent = "제목을 적어 주세요."; return title.focus(); }
        if (text && text.value.trim()) b.text = text.value.trim(); if (t === "event") { if (!date.value) { E.textContent = "날짜를 골라 주세요."; return; } b.date = date.value; if (time.value) b.time = time.value; }
        if (t === "vote") { b.opts = [...new Set([...O.children].map(i => i.value.trim()).filter(Boolean))]; if (b.opts.length < 2) { E.textContent = "고를 것을 두 개 이상 적어 주세요."; return; } if (multi.checked) b.multi = 1; }
        o.remove(); const m = draft("text", FAMILY, { body: `[${this.NAME[t]}] ${b.title}`, meta: { bd: b } }); put(m); push(m).then(() => { this.redraw(); if (m.state === "fail") toast("올리지 못했어요. 채팅에서 다시 보내 주세요."); });
      } }, "올리기")));
    o.addEventListener("click", e => { if (e.target === o && [...o.querySelectorAll("input:not([type]),textarea")].some(x => x.value.trim())) { e.stopImmediatePropagation(); toast("취소를 눌러야 닫혀요."); } }, true); // 쓰던 글이 실수로 사라지지 않게
    title.focus();
  },

  /* 공지는 채팅방 위에 붙는다 */
  pin() {
    const P = $(".bpin"); if (!P) return; const m = [...(this.old || []), ...list(FAMILY)].filter(x => !x.state && this.of(x)?.t === "notice").at(-1); P.hidden = !m || ls.get("a-pin") === m.id; if (P.hidden || P.dataset.id === m.id) return; P.dataset.id = m.id;
    P.replaceChildren(h("button", { className: "bpt", onclick: () => this.show(m) }, this.ico("notice"), h("span", {}, h("b", {}, "공지) "), this.of(m).title)), ib("close", "이 공지 접기", () => { ls.set("a-pin", m.id); P.hidden = true; }));
  },

  /* 파일 */
  size: n => n >= 1048576 ? (n / 1048576).toFixed(1) + "MB" : Math.max(1, Math.round(n / 1024)) + "KB",
  pick() { if (AN && AN.version() < 12) return toast("새 앱으로 업데이트하면 파일을 보낼 수 있어요."); const i = h("input", { type: "file", accept: "*/*", multiple: true, onchange: () => this.send([...i.files]) }); i.click(); },
  async send(files) {
    const big = files.filter(f => f.size > MAX || !f.size); if (big.length) toast("100MB 이하 파일만 보낼 수 있어요."); files = files.filter(f => !big.includes(f)).slice(0, 20); if (!files.length) return;
    ask(files.length > 1 ? `파일 ${files.length}개를 보낼까요?` : "이 파일을 보낼까요?", files.map(f => `${f.name} (${this.size(f.size)})`).join("\n"), "보내기", async () => { for (const f of files) { const n = f.name.slice(0, 150), m = draft("file", FAMILY, { file: f, body: "[파일] " + n, meta: { name: n } }); put(m); await push(m); } this.redraw(); });
  },
  file(m) { const n = String(m.meta.name || "파일"), x = (/\.([A-Za-z0-9]{1,5})$/.exec(n)?.[1] || "파일").toUpperCase(); return h("button", { className: "bfl", onclick: () => { if (!m.state) this.save(m); } }, h("i", {}, x), h("div", {}, h("b", {}, n), h("small", m.state === "sending" ? { id: "p-" + m.id } : {}, m.state === "sending" ? m.pct || "0%" : this.size(+m.meta.size || 0) + " · 눌러서 받기"))); },
  async save(m) {
    if (AN && AN.version() < 12) return toast("새 앱으로 업데이트하면 파일을 받을 수 있어요."); if (this.busy) return; this.busy = true; toast("파일을 받고 있어요.");
    try {
      const u = await mediaUrl(m), name = String(m.meta.name || "파일").replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_");
      if (AN) { const t = /^[\w.+-]+\/[\w.+-]+$/.test(m.meta.type || "") ? m.meta.type : "application/octet-stream", b = new Uint8Array(await (await fetch(u)).arrayBuffer()), id = AN.saveOpenDoc(name, t); if (id < 0) throw 0; for (let i = 0; i < b.length; i += 393216) { let s = ""; for (let j = i; j < Math.min(b.length, i + 393216); j += 32768) s += String.fromCharCode(...b.subarray(j, Math.min(b.length, i + 393216, j + 32768))); AN.saveWrite(id, btoa(s)); } if (!AN.saveClose(id)) throw 0;
        sheet(h("h2", {}, "파일을 받았어요"), h("p", {}, "폰의 ‘내 파일’ → 다운로드 → 도헌이톡 폴더에 있어요."), h("div", { className: "acts" }, h("button", { className: "btn flat", onclick: () => $(".sheetbg").remove() }, "닫기"), h("button", { className: "btn", onclick: () => { $(".sheetbg").remove(); AN.openSaved(id); } }, "열기"))); }
      else { const a = h("a", { href: u, download: name }); document.body.append(a); a.click(); a.remove(); }
    } catch (e) { toast(/not.?found/i.test(e?.message || "") ? "저장공간을 비우느라 지워진 파일이에요." : "파일을 받지 못했어요."); } finally { this.busy = false; }
  },
};

/* 영상통화: 내 카메라와, 통화 화면에 나오는 얼굴들. 소리와 연결은 app.js 의 Call 이 맡는다 */
const Cam = {
  busy: false,
  many: k => k.chat === FAMILY || Call.peers(k.chat, k.id).length > 1,
  async get(k, side) {
    const m = this.many(k), s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: side, width: { ideal: m ? 640 : 1280 }, height: { ideal: m ? 480 : 720 }, frameRate: { ideal: 24, max: 30 } } });
    return s.getVideoTracks()[0];
  },
  screen(t) { const v = h("video", { autoplay: true, muted: true, playsInline: true, srcObject: new MediaStream([t]) }); v.muted = true; v.setAttribute("playsinline", ""); v.play().catch(() => { }); return v; },
  shut(k) { const t = k.cam; k.cam = null; if (t) { t.onended = null; t.stop(); } if (k.mine) { k.mine.srcObject = null; k.mine.remove(); k.mine = null; } },
  // 내 카메라를 켜고 끈다. 못 켜면 까닭을 알리고 음성으로 이어 간다
  async set(on, side) {
    const k = Call.cur; if (!k || this.busy) return; this.busy = true; const was = k.side || "user"; side ||= was;
    try {
      this.shut(k); if (!on) return;
      let t; try { t = await this.get(k, side); } catch (e) { if (side !== was) try { t = await this.get(k, side = was); toast("카메라를 바꿀 수 없어요."); } catch { } if (!t) return toast(this.why(e)); }
      if (Call.cur !== k || document.hidden) { t.stop(); if (Call.cur === k) k.back = true; return; }
      k.cam = t; k.side = side; k.saw = true; t.contentHint = "motion"; k.mine = this.screen(t); k.mine.onresize = k.mine.onloadeddata = () => Call.draw(); t.onended = () => { if (k.cam === t && Call.cur === k) { this.shut(k); this.tell(k); toast("카메라가 꺼졌어요."); } };
      if (k.loud === undefined && AN) { k.loud = true; AN.speaker(true); } // 얼굴을 보며 말하도록 처음 한 번은 스피커로
    } finally { this.busy = false; if (Call.cur === k) this.tell(k); }
  },
  why(e) { return AN && AN.version() < 14 ? "영상통화는 새 앱에서 돼요. 통화를 마치고 새 앱으로 업데이트해 주세요." : e?.name === "NotFoundError" ? "이 기기에는 카메라가 없어요." : e?.name === "NotReadableError" ? "다른 앱이 카메라를 쓰고 있어요." : "카메라를 켤 수 없어요. 폰 설정에서 이 앱의 카메라를 허용해 주세요."; },
  flip() { const k = Call.cur; if (k?.cam) this.set(true, k.side === "user" ? "environment" : "user"); },
  tell(k) { for (const x of k.pcs.values()) this.feed(k, x); track(k.chat); Call.sig = ""; Call.draw(); },
  // 연결마다 영상 자리를 미리 만들어 두면, 통화 중에 카메라를 켜도 다시 연결하지 않는다
  seat(x) { x.vt = x.pc.addTransceiver("video", { direction: "sendrecv" }); this.feed(Call.cur, x); },
  hook(x) { const t = x.pc.getTransceivers().find(t => t.receiver.track?.kind === "video"); if (!t || x.vt === t) return; x.vt = t; t.direction = "sendrecv"; this.feed(Call.cur, x); },
  feed(k, x) { const s = x.vt?.sender; if (!s || !k) return; if (s.track !== k.cam) s.replaceTrack(k.cam || null).then(() => this.limit(k, x)).catch(() => { }); else this.limit(k, x); },
  limit(k, x) { // 여럿이면 한 사람에게 보내는 양을 줄여 폰과 데이터를 아낀다
    const s = x.vt?.sender; if (!s?.track) return; try { const p = s.getParameters(), e = p.encodings?.[0], m = this.many(k), w = m ? 350000 : 1200000, f = m ? 15 : 24; if (!e || e.maxBitrate === w) return; e.maxBitrate = w; e.maxFramerate = f; s.setParameters(p).catch(() => { }); } catch { }
  },
  got(x, t) { x.vid = this.screen(t); x.vid.onresize = x.vid.onloadeddata = () => Call.draw(); },
  // 화면에 나올 얼굴들. 아무도 카메라를 안 켰으면 null 이고, 그때는 음성통화 화면을 그린다
  list(k, ppl) {
    const o = ppl.map(p => { const x = k.pcs.get(p.sid); return { id: p.sid, m: member(p.uid), v: p.call.cam && x?.vid?.videoWidth > 1 ? x.vid : null, cam: !!p.call.cam, mute: p.call.mute, wait: !x?.ok }; });
    if (o.some(p => p.cam)) k.saw = true; if (!k.cam && !o.some(p => p.cam)) return null;
    const me = { id: "me", m: S.me, v: k.cam ? k.mine : null, mir: k.side !== "environment", mute: k.mute }; return o.length > 1 ? [...o, me] : k.cam ? [...o, me] : o;
  },
  // 이미 나오고 있는 영상은 건드리지 않는다. 떼었다 붙이면 깜빡인다
  draw(P, L) {
    let V = P.querySelector(".vids"); P.classList.toggle("vid", !!L); if (!L) return V?.remove();
    if (!V) { V = h("div", { className: "vids", onclick: () => P.classList.toggle("clean") }); P.prepend(V); } const n = L.length; V.className = "vids " + (n > 2 ? "g" + n : "one");
    for (const c of [...V.children]) if (!L.some(t => t.id === c.dataset.s)) c.remove();
    L.forEach((t, i) => {
      let c = [...V.children].find(c => c.dataset.s === t.id); if (!c) { c = h("div", { "data-s": t.id }); c.dataset.s = t.id; V.append(c); } c.style.order = i;
      c.className = "tile" + (t.id === "me" ? " me" + (t.mir ? " mir" : "") : "") + (n === 2 && t.id === "me" ? " pip" : "");
      const old = c.querySelector("video"); if (old !== t.v) { old?.remove(); if (t.v) { c.prepend(t.v); t.v.play().catch(() => { }); } } else t.v?.paused && t.v.play().catch(() => { });
      c.querySelector(".no")?.remove(); if (!t.v) c.append(h("div", { className: "no" }, avatar(null, t.m), h("small", {}, t.wait ? "연결 중…" : t.cam ? "영상을 받고 있어요" : "카메라 꺼짐")));
      c.querySelector(".tn")?.remove(); if (n > 2 || t.mute) c.append(h("div", { className: "tn" }, t.mute && icon("micoff"), n > 2 ? t.id === "me" ? "나" : t.m?.name || "" : ""));
    });
  },
};
// 다른 앱을 보거나 화면을 끄면 카메라를 끄고(소리는 이어진다), 돌아오면 다시 켠다
document.addEventListener("visibilitychange", () => { const k = Call.cur; if (!k) return; if (document.hidden) { if (k.cam) { k.back = true; Cam.set(false); } } else if (k.back) { k.back = false; Cam.set(true); } });

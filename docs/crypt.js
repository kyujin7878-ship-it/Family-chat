// 종단간 암호화. 가족 열쇠는 폰에만 있고, 서버에는 암호문만 간다. (앱 화면과 알림 처리에서 같이 씀)
"use strict";
const Crypt = (() => {
  const te = new TextEncoder(), td = new TextDecoder(), S = crypto.subtle, keys = new Map(); let raw = null;
  const b64 = u => { let s = ""; u = new Uint8Array(u); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
  const un = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
  const idb = (mode, f) => new Promise((ok, no) => { const o = indexedDB.open("a-key", 1); o.onupgradeneeded = () => o.result.createObjectStore("k"); o.onerror = () => no(o.error); o.onsuccess = () => { const t = o.result.transaction("k", mode), q = f(t.objectStore("k")); t.oncomplete = () => { o.result.close(); ok(q?.result); }; t.onerror = () => no(t.error); }; });
  const use = k => { raw = k; keys.clear(); };
  async function key(name) { // 대화방마다 다른 열쇠를 가족 열쇠에서 만들어 쓴다
    if (!raw) throw new Error("nokey");
    if (!keys.has(name)) keys.set(name, S.importKey("raw", raw, "HKDF", false, ["deriveKey"]).then(b => S.deriveKey({ name: "HKDF", hash: "SHA-256", salt: te.encode("a-messenger-v1"), info: te.encode(name) }, b, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"])));
    return keys.get(name);
  }
  async function seal(k, bytes, aad) { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await S.encrypt({ name: "AES-GCM", iv, additionalData: te.encode(aad) }, k, bytes)), o = new Uint8Array(12 + c.length); o.set(iv); o.set(c, 12); return o; }
  const open = (k, u, aad) => S.decrypt({ name: "AES-GCM", iv: u.subarray(0, 12), additionalData: te.encode(aad) }, k, u.subarray(12));
  return {
    b64, has: () => !!raw, newKey: () => use(crypto.getRandomValues(new Uint8Array(32))), useText: t => { const u = un(t); if (u.length !== 32) throw 0; use(u); }, text: () => b64(raw),
    save: () => idb("readwrite", s => s.put(raw, "family")), clear: () => { use(null); return idb("readwrite", s => s.delete("family")); },
    async load() { try { const k = await idb("readonly", s => s.get("family")); if (k) use(k); } catch { } return !!raw; },
    async sealJson(chat, o, aad) { return b64(await seal(await key(chat), te.encode(JSON.stringify(o)), aad)); },
    async openJson(chat, s, aad) { return JSON.parse(td.decode(await open(await key(chat), un(s), aad))); },
    async sealFile(chat, blob, aad) { return new Blob([await seal(await key(chat), await blob.arrayBuffer(), aad)], { type: "application/octet-stream" }); },
    async openFile(chat, blob, aad, type) { return new Blob([await open(await key(chat), new Uint8Array(await blob.arrayBuffer()), aad)], { type }); },
    async check() { return b64(await S.digest("SHA-256", te.encode("check|" + b64(raw)))); }, // 열쇠가 256비트 난수라 이 값으로 되돌릴 수 없다
    // 로그인용 값은 비밀번호와 가족 열쇠를 섞어 만든다. 비밀번호가 0000 이어도 열쇠가 없는 폰에서는 로그인할 수 없다
    async password(login, pw) {
      if (!raw) throw new Error("nokey");
      const b = await S.importKey("raw", te.encode(pw.normalize("NFC") + "|" + b64(raw)), "PBKDF2", false, ["deriveBits"]);
      return [...new Uint8Array(await S.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: te.encode("a-messenger|" + login), iterations: 200000 }, b, 256))].map(x => x.toString(16).padStart(2, "0")).join("");
    },
  };
})();

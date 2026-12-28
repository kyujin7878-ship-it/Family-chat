// 도헌이톡 이모티콘. 우리 가족만의 캐릭터 토깽이(분홍 토끼)와 삐약이(노란 병아리)를 직접 그렸다
"use strict";
const FIG = {};
const STK = (() => {
  const L = "#6b3a4e", s = `stroke="${L}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"`, n = `fill="none" ${s}`;
  const heart = (x, y, k = 1, c = "#ff5c8f") => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 9C-13-2-9-13-3.5-13-1-13 0-10 0-9 0-10 1-13 3.5-13 9-13 13-2 0 9Z" fill="${c}"/>`;
  const star = (x, y, k = 1) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0-12L3.5-4 12-3.5 5.5 2 7.5 10.5 0 6-7.5 10.5-5.5 2-12-3.5-3.5-4Z" fill="#ffc83d"/>`;
  const E = { // 눈
    dot: `<g fill="${L}"><circle cx="80" cy="98" r="6"/><circle cx="120" cy="98" r="6"/></g><g fill="#fff"><circle cx="82" cy="96" r="2"/><circle cx="122" cy="96" r="2"/></g>`,
    joy: `<path d="M71 100q8-12 16 0M113 100q8-12 16 0" ${n}/>`, zzz: `<path d="M71 97q8 9 16 0M113 97q8 9 16 0" ${n}/>`, love: heart(79, 99, 1.05) + heart(121, 99, 1.05),
    cry: `<path d="M71 97q8 9 16 0M113 97q8 9 16 0" ${n}/><g class="drip" fill="#7cc7ff"><path d="M74 104q-7 16 2 18 9-2 2-18z"/><path d="M126 104q-7 16 2 18 9-2 2-18z"/></g>`,
    mad: `<path d="M69 86l17 7M131 86l-17 7" ${n}/><g fill="${L}"><circle cx="81" cy="101" r="5.5"/><circle cx="119" cy="101" r="5.5"/></g>`, wow: `<g fill="#fff" ${s}><circle cx="79" cy="97" r="11"/><circle cx="121" cy="97" r="11"/></g><g fill="${L}"><circle cx="79" cy="97" r="4"/><circle cx="121" cy="97" r="4"/></g>`,
    wink: `<g fill="${L}"><circle cx="80" cy="98" r="6"/></g><path d="M112 99q8-10 17 0" ${n}/>`, star: `<g stroke="${L}" stroke-width="3" stroke-linejoin="round">${star(79, 98, 1.15).replace("#ffc83d", "#fff")}${star(121, 98, 1.15).replace("#ffc83d", "#fff")}</g>`, dizzy: `<path d="M73 91l13 13M86 91L73 104M114 91l13 13M127 91l-13 13" ${n}/>` };
  const M = { smile: `<path d="M91 111q9 9 18 0" ${n}/>`, open: `<path d="M88 109h24q0 19-12 19t-12-19z" fill="#e8557f" ${s}/>`, o: `<ellipse cx="100" cy="116" rx="6" ry="8" fill="#e8557f" ${s}/>`, sad: `<path d="M91 118q9-9 18 0" ${n}/>`, flat: `<path d="M92 114h16" ${n}/>`, kiss: `<path d="M96 108q9 3 2 6 8 3-2 7" ${n}/>` };
  const cheek = `<g fill="#ffa9c2" opacity=".85"><ellipse cx="63" cy="113" rx="9" ry="6"/><ellipse cx="137" cy="113" rx="9" ry="6"/></g>`;
  const arm = (x, y, r) => c => `<ellipse cx="${x}" cy="${y}" rx="10" ry="17" transform="rotate(${r} ${x} ${y})" fill="${c}" ${s}/>`;
  const A = { down: [arm(62, 158, 24), arm(138, 158, -24)], hi: [arm(62, 158, 24), arm(152, 124, 32)], up: [arm(47, 124, -32), arm(153, 124, 32)], hug: [arm(80, 158, -58), arm(120, 158, 58)], one: [arm(80, 158, -58), arm(138, 158, -24)] };
  const bunny = (e, m, a) => `<g fill="#fff" ${s}><g class="ear"><path d="M74 66Q56 14 76 12q18 0 18 50z"/><path d="M106 62Q108 12 126 14q18 4-2 54z"/></g></g><path d="M78 54q-9-30-1-32 9 2 9 30zM114 50q3-28 11-28 8 4-3 32z" fill="#ffc2d6"/><path d="M66 134q-8 48 10 50h48q18-2 10-50z" fill="#fff" ${s}/><ellipse cx="100" cy="100" rx="55" ry="46" fill="#fff" ${s}/>${cheek}${E[e]}${M[m]}${A[a].map(f => f("#fff")).join("")}`;
  const chick = (e, m, a) => `<g class="ear"><path d="M100 54q-14-18-4-26 3 8 6 10 6-8 12-6-2 12-12 22z" fill="#ff9f43" ${s}/></g><path d="M66 134q-10 48 12 50h44q22-2 12-50z" fill="#ffe06b" ${s}/><ellipse cx="100" cy="100" rx="55" ry="47" fill="#ffe06b" ${s}/>${cheek}${E[e]}${m === "smile" ? `<path d="M88 110q12-9 24 0-12 13-24 0z" fill="#ff9f43" ${s}/>` : m === "open" ? `<path d="M88 109q12-9 24 0-1 19-12 19t-12-19z" fill="#ff9f43" ${s}/>` : `<path d="M90 113q10-7 20 0-10 8-20 0z" fill="#ff9f43" ${s}/>`}${A[a].map(f => f("#ffe06b")).join("")}`;
  const say = (t, c = "#ff4f86", y = 28, z = 30) => `<text x="100" y="${y}" text-anchor="middle" font-family="Jua,sans-serif" font-size="${z}" fill="${c}" stroke="#fff" stroke-width="8" stroke-linejoin="round" paint-order="stroke">${t}</text>`;
  const bowl = `<path d="M62 158h76q0 30-38 30t-38-30z" fill="#ff8a7a" ${s}/><path d="M68 158q6-20 32-20t32 20z" fill="#fff" ${s}/>`, phone = `<rect x="137" y="98" width="20" height="38" rx="6" fill="#8ecbff" ${s}/>`, bang = `<path d="M34 78l-14-8M30 98H14M166 78l14-8M170 98h16" ${n}/>`;
  const zz = `<g class="zz" fill="#8a7be0" font-family="Jua,sans-serif"><text x="150" y="70" font-size="20">z</text><text x="164" y="54" font-size="26">Z</text></g>`, note = `<g class="zz" fill="#8a7be0"><path d="M160 60v24a7 6 0 1 1-5-6V56l18-5v7z"/></g>`, conf = [[30, 60, "#ff6fa5"], [48, 44, "#8ecbff"], [160, 50, "#ffc83d"], [174, 74, "#7ddc9a"], [24, 92, "#ffc83d"], [178, 100, "#ff6fa5"]].map(([x, y, c], i) => `<rect x="${x}" y="${y}" width="10" height="6" rx="2" fill="${c}" transform="rotate(${i * 37} ${x} ${y})"/>`).join("");
  const car = `<g ${s}><path d="M36 160q0-20 22-20h84q22 0 22 20v14H36z" fill="#8ecbff"/><circle cx="66" cy="176" r="11" fill="#fff"/><circle cx="134" cy="176" r="11" fill="#fff"/></g>`, sweat = `<path class="drip" d="M154 66q-9 15 0 18 9-3 0-18z" fill="#7cc7ff"/>`;
  // 이름: [글자, 움직임, 그림]
  const D = {
    hi: ["안녕!", "sway", bunny("joy", "open", "hi")], love: ["사랑해", "beat", bunny("love", "smile", "hug") + heart(100, 160, 2.3) + heart(34, 66, 1.1) + heart(168, 62, .9)], morning: ["좋은 아침", "hop", `<circle cx="164" cy="58" r="15" fill="#ffc83d"/><path d="M164 34v-5M185 44l4-4M188 60h6" stroke="#ffc83d" stroke-width="5" stroke-linecap="round"/>` + chick("joy", "open", "up")], night: ["잘 자~", "sway", bunny("zzz", "smile", "hug") + zz],
    rice: ["밥 먹었어?", "sway", bunny("dot", "smile", "down") + bowl], hungry: ["배고파", "shake", chick("cry", "sad", "hug")], yum: ["맛있어!", "hop", chick("joy", "open", "down") + bowl], thx: ["고마워", "hop", bunny("joy", "smile", "hug") + heart(36, 74, 1.2) + heart(165, 72, 1.2)],
    lol: ["ㅋㅋㅋ", "shake", chick("joy", "open", "hug") + bang], cry: ["엉엉", "shake", bunny("cry", "sad", "hug")], sorry: ["미안해", "sway", bunny("cry", "flat", "one")], mad: ["흥!", "shake", bunny("mad", "flat", "hug") + `<path d="M156 66l14 0M163 59v14M158 61l10 10M168 61l-10 10" stroke="#ff5c5c" stroke-width="4" stroke-linecap="round"/>`],
    ok: ["좋아!", "hop", bunny("wink", "smile", "hi") + star(36, 72, 1.3)], no: ["안 돼!", "shake", chick("mad", "sad", "up")], best: ["최고!", "hop", chick("star", "open", "up") + star(32, 66, 1.2) + star(168, 66, 1.2)], go: ["힘내!", "hop", bunny("mad", "open", "up") + bang],
    call: ["전화해~", "sway", bunny("joy", "smile", "hi") + phone + note], what: ["뭐 해?", "sway", chick("dot", "smile", "one") + `<text x="164" y="80" font-family="Jua,sans-serif" font-size="38" fill="#8a7be0">?</text>`], miss: ["보고 싶어", "beat", bunny("cry", "smile", "hug") + heart(100, 160, 2.1)], wow: ["헉!", "shake", chick("wow", "open", "up") + bang],
    leave: ["출발~", "drive", bunny("joy", "open", "up") + car], home: ["다 왔어!", "hop", chick("joy", "open", "hi") + `<path d="M22 150l24-22 24 22v34H22z" fill="#ff9ab8" ${s}/><path d="M40 184v-18h12v18" fill="#fff" ${s}/>`], busy: ["바빠요", "shake", chick("dizzy", "flat", "down") + sweat], cong: ["축하해!", "hop", conf + bunny("joy", "open", "up")],
  };
  for (const [k, [t, m, g]] of Object.entries(D)) D[k] = { t, svg: `<svg viewBox="0 0 200 224" role="img" aria-label="이모티콘 ${t}"><g class="${m}" transform-origin="100 200"><g transform="translate(0 32)">${g}</g></g>${say(t)}</svg>` };
  // 우리 가족 피규어. 그림은 잠긴 파일(fig.bin)에 있고, 로그인한 뒤 app.js 의 Fig 가 열어 FIG 에 넣는다
  const hs = `<g>${heart(26, 74, 1.2)}${heart(176, 62, 1.5, "#ff8fb3")}${heart(182, 104, .9)}</g>`, st = `<g>${star(24, 72, 1.1)}${star(178, 64, 1.3)}${star(184, 110, .8)}</g>`, dish = `<g transform="translate(92 88) scale(.66)">${bowl}</g><g class="zz" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"><path d="M150 172q-6-7 0-14t0-14M166 172q-6-7 0-14t0-14"/></g>`, zz2 = zz.replace("<g", '<g transform="translate(8 14)"');
  const snow = [[22, 66], [40, 48], [164, 50], [184, 78], [16, 108], [188, 116]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${4 + i % 3}" fill="#fff" stroke="#bfe0ff" stroke-width="1.5"/>`).join(""), sun = `<g transform="translate(174 66)"><circle r="12" fill="#ffc83d"/><path d="M0-22v5M0 17v5M-22 0h5M17 0h5M-15-15l4 4M11 11l4 4M15-15l-4 4M-11 11l-4 4" stroke="#ffc83d" stroke-width="4" stroke-linecap="round"/></g>`, tears = `<g class="drip" fill="#7cc7ff"><path d="M28 78q-9 18 1 20 10-3-1-20zM176 74q-9 18 1 20 10-3-1-20z"/></g>`;
  const auto = `<g transform="translate(98 110) scale(.52)"><path d="M56 142l14-30h54l18 30z" fill="#fff" ${s}/><path d="M97 112v30" ${n}/>${car}</g>`;
  const F = { // 이름: [사람, 글자, 움직임, 꾸밈, 뒤에 놓을지]
    d1: ["dad", "최고다!", "hop", st], d2: ["dad", "아빠 왔다~", "sway", hs], d3: ["dad", "밥 먹었니?", "sway", dish], d4: ["dad", "조심히 와", "sway", auto],
    m1: ["mom", "사랑해~", "beat", hs], m2: ["mom", "밥 먹자!", "hop", dish], m3: ["mom", "보고 싶어", "sway", tears], m4: ["mom", "고생했어~", "sway", st],
    k1: ["jin", "오케이!", "hop", st], k2: ["jin", "파이팅!", "shake", bang], k3: ["jin", "퇴근했어!", "hop", conf], k4: ["jin", "가는 중~", "drive", auto],
    h1: ["hyo", "사랑해♥", "beat", hs], h2: ["hyo", "고마워~", "sway", st], h3: ["hyo", "ㅋㅋㅋㅋ", "shake", bang], h4: ["hyo", "뭐 해?", "sway", note],
    b1: ["boy", "브이~!", "hop", st], b2: ["boy", "안녕!", "sway", sun], b3: ["boy", "신난다!", "hop", conf], b4: ["boy", "놀아 줘~", "shake", hs],
    a1: ["all", "우리 가족 최고!", "hop", st], a2: ["all", "메리 크리스마스", "sway", snow], a3: ["all", "새해 복 많이!", "hop", conf], a4: ["all", "잘 자요~", "sway", zz2],
  };
  for (const [k, [who, t, m, g]] of Object.entries(F)) D["f_" + k] = {
    t, fig: who, get svg() {
      const u = FIG[who], b = who === "all" ? [2, 66, 196, 142.5] : [7, 41, 186, 181.8], im = u ? `<image href="${u}" x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}"/>` : `<circle cx="100" cy="132" r="46" fill="#ffd9e6"/>`;
      return `<svg viewBox="0 0 200 224" role="img" aria-label="이모티콘 ${t}"><g class="${m}" transform-origin="100 210">${im}</g>${g}${say(t, "#ff4f86", 32, who === "all" ? 27 : 30)}</svg>`;
    }
  };
  return D;
})();

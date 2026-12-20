/* مشهد «الطريق إلى صفوة الحفاظ»: شيخ متحرك (2D) يتحرك فمه مع صوته، وكلمات تظهر بتوقيت الصوت، ومؤثرات وإيموجي تعبّر عن كل جملة.
   البيانات: data/safwa/epXX.sync.json (توقيت كل كلمة + منحنى الصوت) وقائمة CUES في آخر الملف.
   لإضافة حلقة: ولّد ملف sync بأداة tools/safwa-sync.py ثم أضف مصفوفة مؤثراتها إلى CUES. */
(function () {
  "use strict";
  var W = typeof window !== "undefined" ? window : globalThis, D = W.document;
  var RM = false; try { RM = W.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}

  function el(t, c, h) { var e = D.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }); }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function verse(s) { return s.replace(/\{/g, "﴿").replace(/\}/g, "﴾"); }
  var TASH = /[\u0640\u064B-\u065F\u0670\u06D6-\u06ED]/g, AR = /[\u0621-\u064A]/g;
  function norm(s) { return s.replace(TASH, "").replace(/[«»{}﴿﴾*،؛:.؟!"“”()\-]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").trim(); }

  /* ========== تحليل النص ========== */
  function analyze(text) {
    var toks = text.split(/\s+/).filter(Boolean), vf = [], qf = [], iv = false, iq = false;
    toks.forEach(function (t) {
      if (t.indexOf("{") > -1) iv = true; if (t.indexOf("«") > -1) iq = true;
      vf.push(iv); qf.push(iq && !iv);
      if (t.indexOf("}") > -1) iv = false; if (t.indexOf("»") > -1) iq = false;
    });
    return { toks: toks, vf: vf, qf: qf, nm: toks.map(norm) };
  }
  /* احتياطي إن لم يوجد ملف التوقيت: توزيع بالتناسب على طول الكلمات */
  function fallbackTimes(a, s, e) {
    var w = a.toks.map(function (t) { return t === "*" ? 0 : (t.match(AR) || []).length + 1; }), tot = w.reduce(function (x, y) { return x + y; }, 0), acc = 0;
    return w.map(function (x) { var t0 = s + acc / tot * (e - s); acc += x; return [t0, s + acc / tot * (e - s)]; });
  }
  function makePages(a, T) {
    var P = [], s = 0, ch = 0, n = a.toks.length;
    for (var k = 0; k < n; k++) {
      var t = a.toks[k], cnt = k - s + 1; ch += t.length + 1;
      var strong = /[.؟!]["»}]*$/.test(t), weak = /[،؛:]["»}]*$/.test(t) || t === "*";
      var flip = k + 1 < n && (a.vf[k + 1] !== a.vf[k] || a.qf[k + 1] !== a.qf[k]);
      var gap = k + 1 < n && T[k + 1][0] - T[k][1] > 0.55;
      if (k === n - 1 || flip || (strong && cnt >= 2) || (weak && (cnt >= 5 || ch > 40)) || (gap && cnt >= 3) || cnt >= 12 || ch > 85) {
        P.push({ a: s, b: k, v: a.vf[s], q: a.qf[s], t0: T[s][0] }); s = k + 1; ch = 0;
      }
    }
    return P;
  }
  /* تحديد موضع كل مؤثر داخل النص من أول كلماته */
  function resolveCues(a, cues) {
    var out = [], from = 0;
    function find(ph, s) {
      for (var i = s; i + ph.length <= a.nm.length; i++) {
        var ok = true; for (var j = 0; j < ph.length; j++) if (a.nm[i + j] !== ph[j]) { ok = false; break; }
        if (ok) return i;
      }
      return -1;
    }
    (cues || []).forEach(function (c) {
      var ph = norm(c[0]).split(/\s+/), f = find(ph, from);
      if (f < 0) f = find(ph, 0);
      if (f < 0) { if (W.console) console.warn("cue not found:", c[0]); return; }
      from = f; out.push({ i: f, e: c[1], l: c[2], g: c[3] });
    });
    return out;
  }

  /* ========== الكلمات المفتاحية → إيموجي صغير يطفو ========== */
  var KW = [["قلب", "❤️"], ["قلوب", "❤️"], ["نور", "✨"], ["القران", "📖"], ["النار", "🔥"], ["رياء", "🎭"], ["الرياء", "🎭"], ["عجب", "🦚"], ["الناس", "👥"], ["يديك", "🤲"], ["السماء", "☁️"], ["الباب", "🚪"], ["ابواب", "🚪"], ["شيطان", "😈"], ["ذنب", "🌧️"], ["الذنوب", "🌧️"], ["فرح", "😊"], ["الدنيا", "🌍"], ["الذاكره", "🧠"], ["طهر", "💧"], ["الاخلاص", "🎯"], ["اخلاص", "🎯"], ["يطير", "🕊️"], ["الحسد", "👀"], ["الغل", "🧹"], ["المعاصي", "⛓️"], ["افتقار", "🤲"], ["الصدر", "💚"], ["صدري", "💚"], ["صدرك", "💚"]];
  var AMB = { heart: ["❤️", "🤍", "✨"], eye: ["🌿", "✨", "💚"], spark: ["⭐", "✨", "🤲"], sun: ["🎉", "☀️", "✨"], door: ["🚪", "🌙", "✨"] };

  /* ========== رسم الشيخ ========== */
  var SK = "#e2ac7e", SKD = "#c99366", INK = "#3b3b40", BROWN = "#3a2a1c", WHT = "#f6f2e8";
  function hand() {
    return '<g class="p-h" transform="translate(0 54)">' +
      '<g class="h-fist"><ellipse cx="0" cy="8" rx="11" ry="11" fill="' + SK + '"/></g>' +
      '<g class="h-open"><ellipse cx="0" cy="9" rx="12" ry="12" fill="' + SK + '"/>' +
      '<rect x="-12" y="14" width="5.5" height="23" rx="2.7" fill="' + SK + '" transform="rotate(10 -9 14)"/><rect x="-6" y="16" width="5.5" height="27" rx="2.7" fill="' + SK + '" transform="rotate(3 -3 16)"/><rect x="0.5" y="16" width="5.5" height="27" rx="2.7" fill="' + SK + '" transform="rotate(-3 3 16)"/><rect x="6.5" y="14" width="5.5" height="23" rx="2.7" fill="' + SK + '" transform="rotate(-10 9 14)"/>' +
      '<rect x="-19" y="2" width="6" height="18" rx="3" fill="' + SK + '" transform="rotate(32 -16 4)"/></g>' +
      '<g class="h-cup"><ellipse cx="0" cy="10" rx="14" ry="11" fill="' + SK + '"/>' +
      '<rect x="-12" y="15" width="6" height="17" rx="3" fill="' + SK + '" transform="rotate(14 -9 15)"/><rect x="-6" y="17" width="6" height="19" rx="3" fill="' + SK + '" transform="rotate(5 -3 17)"/><rect x="0" y="17" width="6" height="19" rx="3" fill="' + SK + '" transform="rotate(-5 3 17)"/><rect x="6" y="15" width="6" height="17" rx="3" fill="' + SK + '" transform="rotate(-14 9 15)"/></g>' +
      '<g class="h-point"><ellipse cx="0" cy="8" rx="11" ry="11" fill="' + SK + '"/><circle cx="-6" cy="18" r="4.6" fill="' + SK + '"/><circle cx="6" cy="18" r="4.6" fill="' + SK + '"/>' +
      '<rect x="-3" y="12" width="6.4" height="34" rx="3.2" fill="' + SK + '"/><rect x="-17" y="4" width="6" height="15" rx="3" fill="' + SK + '" transform="rotate(35 -14 6)"/></g></g>';
  }
  function arm(tf) {
    return '<g transform="' + tf + '"><g class="p-u"><rect x="-16" y="-12" width="32" height="76" rx="15" fill="' + BROWN + '"/>' +
      '<g class="p-f" transform="translate(0 60)"><rect x="-12.5" y="-9" width="25" height="66" rx="11" fill="' + WHT + '" stroke="#d6cfbd"/><rect x="-13" y="42" width="26" height="6" rx="2" fill="#c9a227"/>' + hand() + '</g></g></g>';
  }
  function eye(x) {
    return '<g transform="translate(' + x + ' 152)"><ellipse rx="11" ry="7" fill="#fff"/><g class="p-iris"><circle r="5" fill="#4a3220"/><circle r="2.3" fill="#111"/><circle cx="1.6" cy="-1.8" r="1" fill="#fff"/></g>' +
      '<rect class="p-lid" x="-12.5" y="-8" width="25" height="16" fill="' + SK + '" transform="translate(0 -8) scale(1 0) translate(0 8)"/><path d="M-12 -1 Q0 -11 12 -1" stroke="#6b4a30" stroke-width="2" fill="none" stroke-linecap="round"/></g>';
  }
  function sheikhSVG() {
    return '<svg class="sf-sheikh" viewBox="0 0 360 430" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><defs>' +
      '<radialGradient id="sfG" cx=".5" cy=".42" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="sfWd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8d5b32"/><stop offset="1" stop-color="#58361b"/></linearGradient></defs>' +
      '<circle cx="180" cy="190" r="172" fill="url(#sfG)"/>' +
      '<g class="p-body"><path d="M32 430C32 335 66 292 128 280H232C294 292 328 335 328 430Z" fill="' + BROWN + '"/>' +
      '<path d="M136 280L180 380L224 280Z" fill="' + WHT + '"/><path d="M128 280L180 388M232 280L180 388" stroke="#c9a227" stroke-width="3" fill="none"/>' +
      '<path d="M156 226H204L208 286Q180 302 152 286Z" fill="' + SKD + '"/><path d="M149 283Q180 306 211 283L207 272Q180 290 153 272Z" fill="#fff"/></g>' +
      arm("translate(96 302)") + arm("translate(264 302) scale(-1 1)") +
      '<g class="p-head"><g transform="translate(-180 -232)">' +
      '<ellipse cx="128" cy="166" rx="9" ry="14" fill="' + SKD + '"/><ellipse cx="232" cy="166" rx="9" ry="14" fill="' + SKD + '"/>' +
      '<ellipse cx="180" cy="162" rx="52" ry="64" fill="' + SK + '"/>' +
      '<ellipse cx="146" cy="180" rx="9" ry="5" fill="#e58f7b" opacity=".35"/><ellipse cx="214" cy="180" rx="9" ry="5" fill="#e58f7b" opacity=".35"/>' +
      '<path d="M180 150C174 168 172 178 176 183C179 186 181 186 184 183C188 178 186 168 180 150Z" fill="#d1976a"/>' +
      '<path d="M127 160C122 232 148 272 180 280C212 272 238 232 233 160C226 190 210 204 180 204C150 204 134 190 127 160Z" fill="' + INK + '"/>' +
      '<path d="M150 236C160 252 170 258 180 262M210 236C200 252 190 258 180 262" stroke="#9a9aa4" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>' +
      '<g transform="translate(180 207)"><ellipse class="m-in" cx="0" cy="1.5" rx="12" ry="1.5" fill="#4a1414"/><rect class="m-teeth" x="-9" y="0" width="18" height="3" rx="1" fill="#fff"/><ellipse class="m-tg" cx="0" cy="4" rx="6" ry="0" fill="#c4565a"/></g>' +
      '<path d="M148 200C160 187 172 194 180 200C188 194 200 187 212 200C202 211 188 205 180 205C172 205 158 211 148 200Z" fill="' + INK + '"/>' +
      eye(158) + eye(202) +
      '<g class="p-brow"><path d="M143 136Q158 126 174 134" stroke="' + INK + '" stroke-width="5.5" fill="none" stroke-linecap="round"/><path d="M217 136Q202 126 186 134" stroke="' + INK + '" stroke-width="5.5" fill="none" stroke-linecap="round"/></g>' +
      '<g transform="translate(0 -9)"><path d="M121 142C118 78 150 60 180 60C210 60 242 78 239 142C220 124 140 124 121 142Z" fill="#fdfcf8"/>' +
      '<path d="M123 130C150 113 210 113 237 130M128 108C158 92 202 92 232 108M141 84C165 72 195 72 219 84" stroke="#d5cebb" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<path d="M122 142C148 128 212 128 238 142V148C212 136 148 136 122 148Z" fill="rgba(0,0,0,.14)"/></g></g></g>' +
      '<path d="M26 348H334L324 430H36Z" fill="url(#sfWd)"/><rect x="14" y="332" width="332" height="20" rx="6" fill="#6b4425"/><rect x="14" y="332" width="332" height="3" rx="1.5" fill="#c9a227"/>' +
      '<path d="M70 318L178 324V340L70 336Z" fill="#fff8e1" stroke="#c9a227" stroke-width="1.5"/><path d="M290 318L182 324V340L290 336Z" fill="#fff8e1" stroke="#c9a227" stroke-width="1.5"/>' +
      '<path d="M84 326L168 330M84 331L168 335M276 326L192 330M276 331L192 335" stroke="#7ba58f" stroke-width="1.6"/>' +
      '<path d="M180 368L206 392L180 416L154 392Z" fill="none" stroke="#c9a227" stroke-width="2.5"/><circle cx="180" cy="392" r="5" fill="#c9a227"/></svg>';
  }
  /* أوضاع اليدين: [زاوية العضد، زاوية الساعد، شكل اليد] */
  var R = [6, 10, "fist"];
  var POSES = {
    rest: { L: R, R: R }, openL: { L: [26, 175, "open"], R: R }, openR: { L: R, R: [26, 175, "open"] }, openB: { L: [30, 172, "open"], R: [30, 172, "open"] },
    pointR: { L: R, R: [16, 184, "point"] }, upR: { L: R, R: [68, 186, "point"] }, chest: { L: [-10, 220, "open"], R: R },
    dua: { L: [50, 170, "cup"], R: [50, 170, "cup"] }, verse: { L: [24, 178, "cup"], R: [24, 178, "cup"] }
  };
  var AUTO = ["openL", "rest", "openR", "pointR", "openB", "chest", "rest", "openR"];

  /* ========== الأنماط ========== */
  function css() {
    if (D.getElementById("sfStCss")) return;
    var s = el("style"); s.id = "sfStCss";
    s.textContent = [
      ".sf-stage{position:relative;z-index:2;flex:1 1 0;min-height:0;display:flex;align-items:flex-end;justify-content:center;overflow:hidden}",
      ".sf-rays{position:absolute;left:50%;top:42%;width:170vmax;height:170vmax;margin:-85vmax 0 0 -85vmax;background:repeating-conic-gradient(rgba(255,255,255,.08) 0 7deg,transparent 7deg 18deg);-webkit-mask:radial-gradient(closest-side,#000 8%,transparent 60%);mask:radial-gradient(closest-side,#000 8%,transparent 60%);animation:sfSpin 120s linear infinite}",
      "@keyframes sfSpin{to{transform:rotate(360deg)}}",
      ".sf-motif{position:absolute;left:50%;top:7%;width:min(44vw,200px);margin-left:calc(min(44vw,200px)/-2);color:#fff;opacity:.2;will-change:transform}.sf-motif svg{width:100%;display:block;stroke-width:1.1;filter:drop-shadow(0 0 22px rgba(255,255,255,.55))}",
      ".sf-sheikh{position:relative;z-index:2;height:100%;width:100%;max-width:520px;filter:drop-shadow(0 10px 18px rgba(0,0,0,.35))}",
      ".sf-amb{position:absolute;inset:0;z-index:1;pointer-events:none;overflow:hidden}.sf-amb span{position:absolute;bottom:-34px;opacity:0;animation:sfAmb linear infinite}",
      "@keyframes sfAmb{0%{transform:translateY(0) rotate(0);opacity:0}15%{opacity:.55}100%{transform:translateY(var(--h,-500px)) rotate(35deg);opacity:0}}",
      ".sf-fx{position:absolute;inset:0;z-index:4;pointer-events:none;overflow:hidden}",
      ".sf-bub2{position:absolute;top:5%;min-width:92px;max-width:42%;padding:10px 14px 9px;border-radius:24px;background:rgba(255,255,255,.17);border:1px solid rgba(255,255,255,.34);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);text-align:center;box-shadow:0 8px 26px rgba(0,0,0,.25);animation:sfPop .55s cubic-bezier(.2,1.7,.4,1) both}",
      ".sf-bub2.r{right:4%}.sf-bub2.l{left:4%}.sf-bub2 .e{font-size:44px;line-height:1.15;animation:sfBob 2s ease-in-out infinite}.sf-bub2 .l2{font-size:14px;font-weight:800;margin-top:4px;line-height:1.5}.sf-bub2.out{animation:sfOut .45s ease forwards}",
      "@keyframes sfPop{from{opacity:0;transform:scale(.3) rotate(-8deg)}to{opacity:1;transform:none}}@keyframes sfOut{to{opacity:0;transform:scale(.7) translateY(-12px)}}@keyframes sfBob{50%{transform:translateY(-5px) scale(1.06)}}",
      ".sf-fl{position:absolute;line-height:1;animation:sfFl 2.3s ease-out forwards}",
      "@keyframes sfFl{0%{opacity:0;transform:translate(0,12px) scale(.3)}14%{opacity:1}100%{opacity:0;transform:translate(var(--dx),var(--dy)) rotate(var(--r)) scale(1.15)}}",
      ".sf-intro{position:absolute;inset:0;z-index:5;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:rgba(0,0,0,.28);text-align:center;font-weight:800;font-size:clamp(24px,7vw,34px);pointer-events:none;animation:sfIntro 2.6s ease forwards}.sf-intro svg{width:84px;height:84px;filter:drop-shadow(0 0 16px rgba(255,255,255,.6))}.sf-intro small{font-size:14px;font-weight:600;opacity:.85}",
      "@keyframes sfIntro{0%{opacity:0}14%{opacity:1}72%{opacity:1}100%{opacity:0}}",
      ".sf-flash{position:absolute;inset:0;z-index:3;pointer-events:none;background:radial-gradient(circle at 50% 40%,rgba(255,226,140,.55),transparent 62%);animation:sfFlash .9s ease-out forwards}@keyframes sfFlash{from{opacity:1}to{opacity:0}}",
      ".sf-capwrap{position:relative;z-index:3;flex:0 0 auto;margin:6px 12px 2px;min-height:136px;padding:12px 14px;border-radius:24px;background:rgba(0,0,0,.3);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);display:grid;place-items:center;text-align:center;transition:background .4s,box-shadow .4s}",
      ".sf-capwrap.v{background:rgba(40,28,4,.5);box-shadow:inset 0 0 0 1.5px rgba(255,214,102,.55),0 0 28px rgba(255,200,80,.25)}.sf-capwrap.q{background:rgba(6,24,40,.42);box-shadow:inset 0 0 0 1px rgba(160,210,255,.4)}",
      ".sf-cap{font-size:clamp(21px,5.4vw,29px);line-height:2;font-weight:700;max-width:640px}.sf-cap.in{animation:sfCapIn .35s ease both}@keyframes sfCapIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}",
      ".sf-w{display:inline-block;margin:0 .13em;transition:opacity .2s,color .2s,transform .2s,text-shadow .2s}.sf-w.fu{opacity:.34}.sf-w.sp{opacity:1}.sf-w.on{opacity:1;color:#ffe7a0;transform:scale(1.1);text-shadow:0 0 16px rgba(255,208,90,.85)}",
      ".sf-cap.v .sf-w.sp{color:#f7e4a4}.sf-cap.v{line-height:2.15}.sf-cap.q .sf-w.sp{color:#d4ebff}",
      ".sf-sk{width:44px;height:44px;border-radius:50%;border:1.5px solid rgba(255,255,255,.45);background:rgba(255,255,255,.12);color:#fff;font-size:13px;font-weight:800}",
      "@media(prefers-reduced-motion:reduce){.sf-rays,.sf-amb span,.sf-bub2 .e{animation:none!important}}"
    ].join("\n");
    D.head.appendChild(s);
  }

  /* ========== المحرّك ========== */
  var syncCache = {};
  function load(ep, url) {
    if (syncCache[ep.id]) return syncCache[ep.id];
    return (syncCache[ep.id] = fetch(url).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }));
  }

  function create(node, o) {
    css();
    var sec = o.sec, a = analyze(sec.text), sy = o.sync, env = o.env, fps = o.fps || 20;
    var T = sy && sy.w && sy.w.length === a.toks.length ? sy.w : fallbackTimes(a, sec.start, sec.end);
    var P = makePages(a, T), pageOf = [];
    P.forEach(function (p, i) { for (var k = p.a; k <= p.b; k++) pageOf[k] = i; });
    var CU = resolveCues(a, sec.cues || (W.SafwaStage.CUES[o.ep.id] || [])[o.idx]);
    var stage = node.querySelector(".sf-stage"), wrap = node.querySelector(".sf-capwrap"), cap = node.querySelector(".sf-cap");
    stage.innerHTML = '<div class="sf-rays"></div><div class="sf-motif">' + o.icon + '</div><div class="sf-amb"></div>' + sheikhSVG() + '<div class="sf-fx"></div>';
    var fx = stage.querySelector(".sf-fx"), amb = stage.querySelector(".sf-amb"), motif = stage.querySelector(".sf-motif");
    var q = function (c) { return stage.querySelector(c); };
    var head = q(".p-head"), body = q(".p-body"), brow = q(".p-brow"), mIn = q(".m-in"), mTe = q(".m-teeth"), mTg = q(".m-tg");
    var lids = [].slice.call(stage.querySelectorAll(".p-lid")), iris = [].slice.call(stage.querySelectorAll(".p-iris"));
    var armEls = stage.querySelectorAll(".p-u"), arms = [armEls[0], armEls[1]].map(function (u) {
      var f = u.querySelector(".p-f"), h = u.querySelector(".p-h");
      return { u: u, f: f, hs: { fist: h.querySelector(".h-fist"), open: h.querySelector(".h-open"), cup: h.querySelector(".h-cup"), point: h.querySelector(".h-point") }, a1: 6, a2: 10, t1: 6, t2: 10, type: "" };
    });
    function showHand(a, ty) { a.type = ty; for (var k in a.hs) a.hs[k].style.display = k === ty ? "" : "none"; }
    function pose(name) { var p = POSES[name] || POSES.rest; [p.L, p.R].forEach(function (c, i) { arms[i].t1 = c[0]; arms[i].t2 = c[1]; if (arms[i].type !== c[2]) showHand(arms[i], c[2]); }); curPose = name; }
    var curPose = "";
    showHand(arms[0], "fist"); showHand(arms[1], "fist"); pose("rest");

    /* جسيمات الخلفية */
    var themes = AMB[sec.icon] || AMB.spark, nAmb = RM ? 0 : 9;
    amb.style.setProperty("--h", "-" + (stage.clientHeight + 80 || 520) + "px");
    for (var k = 0; k < nAmb; k++) {
      var sp = el("span", "", themes[k % themes.length]);
      sp.style.cssText = "left:" + Math.round(Math.random() * 94) + "%;font-size:" + (14 + Math.round(Math.random() * 18)) + "px;animation-duration:" + (9 + Math.random() * 9).toFixed(1) + "s;animation-delay:-" + (Math.random() * 12).toFixed(1) + "s";
      amb.appendChild(sp);
    }
    /* بطاقة العنوان في البداية */
    var intro = el("div", "sf-intro", o.icon + "<div>" + esc(sec.title) + "</div><small>" + esc(o.ep.title) + "</small>");
    stage.appendChild(intro); intro.addEventListener("animationend", function () { if (intro.parentNode) intro.parentNode.removeChild(intro); });

    var timers = [], side = false, bub = null, flAt = 0;
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function bubble(e, l) {
      if (bub && bub.parentNode) bub.parentNode.removeChild(bub);
      side = !side; var b = bub = el("div", "sf-bub2 " + (side ? "r" : "l"), '<div class="e">' + e + '</div><div class="l2">' + esc(l || "") + "</div>"); fx.appendChild(b);
      later(function () { b.classList.add("out"); later(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 480); }, 5600);
    }
    function floatE(e, n, big) {
      if (RM) return;
      for (var i = 0; i < n; i++) {
        var f = el("span", "sf-fl", e), dx = (Math.random() - 0.5) * 90, dy = -(90 + Math.random() * 150);
        f.style.cssText = "left:" + (Math.random() < 0.5 ? 4 + Math.random() * 20 : 72 + Math.random() * 20) + "%;top:" + (36 + Math.random() * 24) + "%;font-size:" + ((big ? 26 : 18) + Math.random() * 14) + "px;--dx:" + dx.toFixed(0) + "px;--dy:" + dy.toFixed(0) + "px;--r:" + ((Math.random() - 0.5) * 80).toFixed(0) + "deg;animation-delay:" + (i * 90) + "ms";
        fx.appendChild(f); f.addEventListener("animationend", function () { if (this.parentNode) this.parentNode.removeChild(this); });
      }
    }
    function flash() { if (RM) return; var f = el("div", "sf-flash"); stage.appendChild(f); f.addEventListener("animationend", function () { if (f.parentNode) f.parentNode.removeChild(f); }); }

    /* الحالة */
    var wi = -1, lastWi = -1, cp = 0, pi = -1, spans = [], st = [], sm = 0, mo = 0, beat = 0, lastBeat = -9, gUntil = 0, cueAt = -9, kwAt = -9, kwSeen = {};
    var blinkAt = 2 + Math.random() * 2, blink = -1, lookUp = 0, vAt = -9;
    function showPage(i) {
      pi = i; var p = P[i]; cap.innerHTML = ""; spans = []; st = [];
      cap.className = "sf-cap" + (p.v ? " v" : "") + (p.q ? " q" : ""); wrap.className = "sf-capwrap" + (p.v ? " v" : "") + (p.q ? " q" : "");
      for (var k = p.a; k <= p.b; k++) { var s = el("span", "sf-w fu"); s.textContent = a.toks[k] === "*" ? "•" : verse(a.toks[k]); spans.push(s); cap.appendChild(s); cap.appendChild(D.createTextNode(" ")); }
      void cap.offsetWidth; cap.classList.add("in");
    }
    function autoPose(t) {
      var p = P[pi]; if (!p) return;
      if (t < gUntil) return;
      pose(p.v ? "verse" : AUTO[(pi * 5 + (pi >> 2)) % AUTO.length]);
    }
    function fire(c, t) {
      bubble(c.e, c.l); floatE(c.e, 6, true); cueAt = t;
      if (c.g) { pose(c.g); gUntil = t + 3.2; }
      if (P[pi] && P[pi].v) flash();
    }
    function keyword(tok, t) {
      if (t - cueAt < 2.6 || t - kwAt < 1.6) return;
      var n = a.nm[tok]; if (!n) return;
      for (var i = 0; i < KW.length; i++) if (n.indexOf(KW[i][0]) > -1) {
        var e = KW[i][1]; if (t - (kwSeen[e] || -99) < 7) return;
        kwSeen[e] = t; kwAt = t; floatE(e, 3, false); return;
      }
    }
    function seek(t) { wi = -2; lastWi = -2; pi = -1; cp = 0; gUntil = 0; }

    function tick(t, playing, dt) {
      dt = dt || 0.016;
      /* منحنى الصوت */
      var e = 0;
      if (env && playing) { var f = t * fps, i0 = Math.floor(f), A = env[i0] || 0, B = env[i0 + 1] != null ? env[i0 + 1] : A; e = (A + (B - A) * (f - i0)) / 99; }
      sm += (e - sm) * (1 - Math.exp(-dt * 22));

      /* الكلمة الحالية */
      var n = T.length; if (wi === -2) { wi = -1; while (wi + 1 < n && T[wi + 1][0] <= t) wi++; lastWi = wi; cp = 0; while (cp < CU.length && CU[cp].i <= wi) cp++; }
      while (wi + 1 < n && T[wi + 1][0] <= t) wi++;
      while (wi >= 0 && T[wi][0] > t + 0.02) wi--;
      var np = pageOf[Math.max(wi, 0)];
      if (np + 1 < P.length && t >= P[np + 1].t0 - 0.25 && wi < P[np + 1].a) np++;
      if (np !== pi) { showPage(np); if (t >= gUntil) autoPose(t); }
      if (wi !== lastWi) {
        if (wi < lastWi || wi - lastWi > 8) { cp = 0; while (cp < CU.length && CU[cp].i <= wi) cp++; }
        else {
          while (cp < CU.length && CU[cp].i <= wi) fire(CU[cp++], t);
          if (wi >= 0) keyword(wi, t);
        }
        lastWi = wi;
      }
      var p = P[pi];
      for (var k = 0; k < spans.length; k++) {
        var tk = p.a + k, c = tk < wi ? "sp" : tk === wi ? (t <= T[tk][1] + 0.4 ? "on" : "sp") : "fu";
        if (st[k] !== c) { st[k] = c; spans[k].className = "sf-w " + c; }
      }
      if (p.v && playing && !RM && t - vAt > 1.1) { vAt = t; floatE("✨", 1, false); }

      /* ضربة تأكيد عند ذروة الصوت */
      if (e > 0.78 && t - lastBeat > 0.38) { beat = 1; lastBeat = t; }
      beat *= Math.exp(-dt * 4);

      /* الفم */
      var target = clamp((sm - 0.24) / 0.55, 0, 1) * (0.62 + 0.38 * Math.abs(Math.sin(t * 11.3)));
      mo += (target - mo) * (1 - Math.exp(-dt * 30));
      var ry = 1.5 + mo * 9.5, rx = 12 - mo * 2.5 + mo * Math.abs(Math.sin(t * 7.1)) * 3.2;
      mIn.setAttribute("ry", ry.toFixed(2)); mIn.setAttribute("rx", rx.toFixed(2)); mIn.setAttribute("cy", (ry).toFixed(2));
      mTe.setAttribute("height", Math.min(4, 2 + mo * 2).toFixed(2)); mTe.setAttribute("width", (rx * 1.5).toFixed(1)); mTe.setAttribute("x", (-rx * 0.75).toFixed(1));
      mTg.setAttribute("ry", (mo * 3.5).toFixed(2)); mTg.setAttribute("cy", (ry * 1.4).toFixed(2));

      /* الرأس والجسم والحاجبان والعينان */
      lookUp += ((p && p.v ? 1 : 0) - lookUp) * (1 - Math.exp(-dt * 2.5));
      var hr = Math.sin(t * 0.8) * 1.3 + sm * 2 * Math.sin(t * 5.2) + beat * 1.5, hy = -sm * 1.6 + beat * 2 - lookUp * 3 + Math.sin(t * 1.6) * 0.8;
      head.setAttribute("transform", "translate(180 " + (232 + hy).toFixed(2) + ") rotate(" + hr.toFixed(2) + ")");
      body.setAttribute("transform", "translate(0 " + (Math.sin(t * 1.7) * 1.2 + sm * 0.8).toFixed(2) + ")");
      brow.setAttribute("transform", "translate(0 " + (-Math.min(4, lookUp * 2 + beat * 2.5 + (sm > 0.85 ? 1 : 0))).toFixed(2) + ")");
      if (blink < 0 && t > blinkAt) { blink = 0; blinkAt = t + 2.2 + Math.random() * 3; }
      var lk = 0; if (blink >= 0) { blink += dt / 0.15; lk = blink < 0.5 ? blink * 2 : 2 - blink * 2; if (blink >= 1) { blink = -1; lk = 0; } }
      lids.forEach(function (l) { l.setAttribute("transform", "translate(0 -8) scale(1 " + clamp(lk, 0, 1).toFixed(2) + ") translate(0 8)"); });
      var ix = (Math.sin(t * 0.7) * 1.4 + lookUp * 0).toFixed(2), iy = (-lookUp * 1.5 + Math.sin(t * 0.5) * 0.6).toFixed(2);
      iris.forEach(function (g) { g.setAttribute("transform", "translate(" + ix + " " + iy + ")"); });

      /* اليدان */
      var kk = 1 - Math.exp(-dt * 8), raised = false;
      arms.forEach(function (ar, i) {
        ar.a1 += (ar.t1 - ar.a1) * kk; ar.a2 += (ar.t2 - ar.a2) * kk;
        var up = ar.t2 > 100, sw = up ? Math.sin(t * 1.9 + i * 1.7) * 3 + beat * 9 : 0;
        ar.u.setAttribute("transform", "rotate(" + ar.a1.toFixed(1) + ")");
        ar.f.setAttribute("transform", "translate(0 60) rotate(" + (ar.a2 + sw - ar.a1).toFixed(1) + ")");
      });
      /* الأيقونة الخلفية تنبض مع الصوت */
      motif.style.transform = "scale(" + (1 + sm * 0.16).toFixed(3) + ")";
      motif.style.opacity = (0.16 + sm * 0.16).toFixed(2);
    }
    return { tick: tick, seek: seek, destroy: function () { timers.forEach(clearTimeout); } };
  }

  W.SafwaStage = { create: create, load: load, CUES: {}, _resolve: function (text, cues) { return resolveCues(analyze(text), cues); }, _svg: sheikhSVG };

  /* ========== المؤثرات: [أول كلمات الجملة، إيموجي، عنوان قصير، وضع اليدين] ========== */
  W.SafwaStage.CUES.ep01 = [
    [ /* القلب وعاء القرآن */
      ["الحمد لله", "🤲", "الحمد لله", "pointR"], ["فهذه هي المحاضرة الأولى", "🎓", "المحاضرة الأولى", "openB"], ["وأول خطوة في طريق الحفظ", "👣", "أول خطوة", "openR"],
      ["تهيئة القلب", "❤️", "تهيئة القلب", "chest"], ["أي قلب سيحمل هذا القرآن", "❓", "أي قلب؟", "openB"], ["وإنه لتنزيل رب العالمين", "📜", "كلام رب العالمين", "verse"],
      ["تأملوا قول الله", "💡", "تأمّل", "pointR"], ["فالقرآن يخاطب القلب", "💬", "يخاطب القلب", "chest"], ["العناية بطهارة القلب", "💧", "طهارة القلب", "openL"],
      ["فالقلب وعاء العلم", "🏺", "القلب وعاء", "openB"], ["قال النبي صلى الله عليه وسلم", "🌟", "قال النبي ﷺ", "pointR"], ["لا ينظر إلى صوركم", "👁️", "ينظر إلى القلوب", "pointR"],
      ["وقال سهل بن عبد الله", "🗣️", "قول السلف", "openL"], ["حرام على قلب", "✨", "نور القلب", "openR"], ["عثمان بن عفان", "📚", "عثمان بن عفان", "openL"],
      ["تفقدوا قلوبكم", "🔍", "تفقّد قلبك", "pointR"], ["طهروها من الرياء", "🧹", "طهّرها", "openB"], ["ومن أعظم ما ينبغي", "⚠️", "احذر الرياء", "pointR"],
      ["فيا حامل القرآن", "📖", "يا حامل القرآن", "chest"], ["أخلص لله", "🎯", "الإخلاص", "pointR"], ["فالإخلاص أساس القبول", "⬆️", "سلّم الوصول", "openB"], ["فلا تحفظ ليقال حافظ", "🚫", "لا تحفظ ليقال", "openR"]
    ],
    [ /* الإخلاص ومحاربة الرياء */
      ["واسأل نفسك دائمًا", "🤔", "لماذا أحفظ؟", "openL"], ["لله رب العالمين", "☝️", "لله رب العالمين", "pointR"], ["أريد رضاه", "😊", "رضاه", "chest"], ["أريد القرب منه", "💚", "القرب منه", "openB"],
      ["أريد أن ألقاه وفي صدري كلامه", "📖", "كلامه في صدري", "chest"], ["وقد جاء الوعيد الشديد", "⚠️", "وعيد شديد", "pointR"], ["ففي الحديث", "📜", "حديث شريف", "openL"],
      ["ثم يسحب على وجهه", "🔥", "نسأل الله العافية", "openB"], ["فيا طالب القرآن", "🎒", "يا طالب القرآن", "openR"], ["حطام الدنيا", "💰", "حطام الدنيا", "openL"],
      ["وكلما شعرت", "👏", "مدح الناس", "openR"], ["فأعده إلى الله", "↩️", "أعده إلى الله", "pointR"], ["يا رب لك حفظت", "🤲", "لك حفظت", "dua"],
      ["وعلى قدر إخلاصك", "📈", "على قدر الإخلاص", "openB"], ["كتب سالم بن عبد الله", "✉️", "سالم بن عبد الله", "openL"], ["واستكثر من النيات الصالحة", "🌱", "النيات الصالحة", "openB"], ["التجارة التي لن تبور", "💎", "تجارة لن تبور", "pointR"]
    ],
    [ /* العُجب والافتقار إلى الله */
      ["ثم احذر في طريق القرآن", "⚠️", "احذر", "pointR"], ["مرض خفي", "🦠", "مرض خفي", "openL"], ["وهو العجب", "🦚", "العُجب", "pointR"], ["لا تنسب الفضل إلى نفسك", "☝️", "الفضل لله", "pointR"],
      ["من الذي أعطاك هذه الذاكرة", "🧠", "الذاكرة", "openB"], ["من الذي أطلق لسانك", "👄", "اللسان", "openR"], ["من الذي يسر لك الوقت والمعلم والمصحف", "🎁", "نعمة وتيسير", "openB"],
      ["لولا توفيق الله", "🔑", "توفيق الله", "pointR"], ["فلا تقل أنا الحافظ", "🚫", "لا تقل: أنا", "openR"], ["بل قل هذا من فضل ربي", "🌟", "من فضل ربي", "chest"],
      ["وقد تتقن ثم تتلعثم", "😅", "تذكّر ضعفك", "openL"], ["ارفع يديك إلى السماء", "🤲", "ارفع يديك", "dua"], ["يا رب أعني", "💫", "يا رب أعنّي", "dua"], ["يا رب افتح علي", "🔓", "افتح عليّ", "dua"],
      ["يا رب ثبت القرآن في صدري", "📌", "ثبّت القرآن", "dua"], ["يا رب لا تكلني إلى نفسي", "🤍", "لا تكلني إلى نفسي", "dua"], ["فمن أدمن طرق الباب", "🚪", "طرق الباب", "openL"],
      ["وكم رأينا", "🌅", "فتح الله عليه", "openB"], ["فلا تعتمد على ذكائك", "⛔", "لا تعتمد على نفسك", "openR"], ["خذ بالأسباب", "🛠️", "خذ بالأسباب", "openB"], ["ولكن تعلق بمسبب الأسباب", "🌙", "مسبب الأسباب", "pointR"]
    ],
    [ /* الفرح بالقرآن */
      ["الفرح بالقرآن", "🎉", "الفرح بالقرآن", "openB"], ["قل بفضل الله وبرحمته", "🌈", "فضل الله ورحمته", "verse"], ["هو خير مما يجمعون", "💰", "خير مما يجمعون", "verse"],
      ["والقرآن من أعظم فضل الله", "🌟", "أعظم فضل", "openB"], ["فقد فرح بأعظم مفروح به", "🏆", "أعظم مفروح به", "pointR"], ["وأنت تحفظ افرح", "😊", "افرح", "chest"], ["وأنت تراجع افرح", "🔁", "وأنت تراجع", "openB"]
    ],
    [ /* لا تنتظر صلاح قلبك لتبدأ */
      ["قبل أن تفتحوا المصاحف", "🚪", "افتح باب قلبك", "openB"], ["لا تجعلوا حظ اللسان", "👄", "حظ اللسان وحظ القلب", "openR"], ["اقرأ بقلبك", "📖", "اقرأ بقلبك", "chest"],
      ["قد يأتيك الشيطان", "😈", "تلبيس الشيطان", "pointR"], ["أصلح قلبك أولا ثم ابدأ", "⛔", "كلمة تلبيس", "openR"], ["لا تنتظر حتى يصبح قلبك كاملا", "⏳", "لا تنتظر", "openB"],
      ["من أعظم ما يصلح القلب", "💚", "القرآن يصلح القلب", "chest"], ["أقبل على القرآن وأنت تجاهد نفسك", "💪", "جاهد نفسك", "openB"], ["وتستغفر من ذنبك", "🌧️", "استغفر", "openL"],
      ["وقد سمع جبير بن مطعم", "👂", "جبير بن مطعم", "openL"], ["أم خلقوا من غير شيء", "✨", "سورة الطور", "verse"], ["كاد قلبي أن يطير", "🕊️", "كاد قلبي أن يطير", "chest"],
      ["فكيف بقلب مؤمن", "🤍", "فكيف بقلب مؤمن؟", "openB"], ["بل قل سأبدأ مع القرآن", "🚀", "ابدأ الآن", "pointR"], ["طهره من الذنوب", "💧", "طهّره", "openB"], ["وأخلصه لله", "🎯", "أخلصه لله", "pointR"],
      ["فالقلب أولا", "❤️", "القلب أولًا", "chest"], ["اللهم طهر قلوبنا", "🤲", "اللهم طهّر قلوبنا", "dua"], ["والحمد لله رب العالمين", "🌙", "والحمد لله", "dua"]
    ]
  ];
  if (typeof module !== "undefined") module.exports = W.SafwaStage;
})();

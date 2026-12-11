/* مقدّمة «الجديد»: عند أول دخول فقط تظهر شخصية (معين للذكر، تبيان للأنثى) وتحدّث المستخدم
   وتشرح له بالتفصيل خاصية قراءة القرآن في رجب وشعبان ورمضان، ثم لا تظهر بعدها أبدًا.
   علَم التخزين الوحيد: mintro1. ولا تظهر إلا حين تكون الخاصية فعّالة (أي في الأشهر الثلاثة). */
(function (G) {
  "use strict";
  var D = document, EN = G.LANG === "en", KEY = "mintro1", shown = false, ov = null, tmr = 0, typing = false, idx = 0, steps = [], kind = "boy";
  function H(a, e) { return EN ? e : a; }
  function $(i) { return D.getElementById(i); }
  function girl() { return !!(G.S && G.S.ch === "girl"); }
  function GN(m, f, e) { return EN ? (e || m) : (girl() ? f : m); }
  var RM = false;
  try { RM = !!(G.matchMedia && G.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) {}
  var CH = {
    boy: { img: "img/guide/moeen.webp", hand: "img/guide/moeen-hand.webp", name: H("معين", "Mu'een"), piv: "46.8% 98%" },
    girl: { img: "img/guide/tibyan.webp", hand: "img/guide/tibyan-hand.webp", name: H("تبيان", "Tibyan"), piv: "46.8% 94%" }
  };

  var CSS = [
    ".gi{position:fixed;inset:0;z-index:120;display:flex;flex-direction:column;justify-content:flex-end;overflow:hidden;opacity:0;transition:opacity .35s;padding-top:env(safe-area-inset-top,0px)}.gi.on{opacity:1}",
    ".gi #giC{display:contents}",
    ".gi-bg{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 100%,rgba(30,64,140,.88),rgba(5,12,32,.95));}",
    ".gi-skip{position:absolute;top:calc(env(safe-area-inset-top,0px) + 10px);inset-inline-start:12px;z-index:3;background:rgba(255,255,255,.16);color:#fff;border:1px solid rgba(255,255,255,.35);border-radius:999px;padding:6px 14px;font-size:14px}",
    ".gi-dots{position:absolute;top:calc(env(safe-area-inset-top,0px) + 20px);left:0;right:0;display:flex;gap:6px;justify-content:center;z-index:2;pointer-events:none}.gi-dots i{width:8px;height:8px;border-radius:50%;background:rgba(255,255,255,.3);transition:all .3s}.gi-dots i.on{background:#f0b84a;width:22px;border-radius:6px}",
    ".gi-main{position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;width:100%;max-width:560px;margin:0 auto;max-height:100%}",
    ".gi-bub{position:relative;background:var(--card,#fff);color:var(--ink,#0b1a33);border:3px solid #f0b84a;border-radius:22px;padding:14px 16px 12px;margin:56px 14px 0;width:calc(100% - 28px);max-height:calc(100vh - 36vh - 70px);overflow:auto;box-shadow:0 12px 40px rgba(0,0,0,.4);-webkit-overflow-scrolling:touch}",
    ".gi-bub::after{content:'';position:absolute;bottom:-13px;inset-inline-start:46%;width:22px;height:22px;background:var(--card,#fff);border-inline-end:3px solid #f0b84a;border-bottom:3px solid #f0b84a;transform:rotate(45deg)}",
    ".gi-name{display:inline-block;background:#1e8a3c;color:#fff;border-radius:999px;padding:1px 12px;font-weight:800;font-size:14px;margin-bottom:6px}",
    ".gi-t{margin:0;font-size:17px;line-height:1.95;min-height:3.9em}",
    ".sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}",
    ".gi-vis{margin-top:8px;animation:giIn .5s ease both}.gi-vis:empty{display:none}@keyframes giIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}",
    ".gi-nav{display:flex;gap:8px;margin-top:12px}.gi-nav button{flex:1;padding:10px 12px;font-size:16px;font-weight:700}.gi-nav .gi-prev{flex:0 0 auto;min-width:92px}.gi-nav .gi-prev[hidden]{display:none}",
    ".gi-q{border-inline-start:4px solid #f0b84a;background:var(--acc2,#eaf1ff);border-radius:12px;padding:10px 12px;font-family:Amiri,'Noto Naskh Arabic',serif;font-size:19px;line-height:1.9}.gi-q small{display:block;font-family:Cairo,Tahoma,sans-serif;font-size:12.5px;color:var(--mut,#5a6b8c);line-height:1.7}",
    ".gi-pl{display:flex;gap:8px;align-items:center;background:var(--bg,#f5f8ff);border:1px solid var(--line,#d5def0);border-radius:12px;padding:8px 10px;margin-bottom:6px;font-size:14px}.gi-pl b{flex:1;line-height:1.5}.gi-pl span.n{font-weight:800;color:var(--acc,#1d5fd1);white-space:nowrap}",
    ".gi-sc{display:flex;gap:6px}.gi-sc figure{margin:0;flex:1;text-align:center;font-size:12px;font-weight:700}.gi-sc svg{width:100%;height:auto;border-radius:10px;display:block}",
    ".gi-bt{display:flex;gap:6px;flex-wrap:wrap}.gi-bt span{flex:1;min-width:110px;text-align:center;border:1px solid var(--line,#d5def0);background:var(--bg,#f5f8ff);border-radius:10px;padding:7px 8px;font-size:13.5px;font-weight:700}.gi-bt span.p{background:var(--acc,#1d5fd1);color:#fff;border-color:var(--acc,#1d5fd1)}",
    ".gi-dy{display:flex;gap:5px;justify-content:center;direction:rtl;margin:2px 0 6px}.gi-dy i{width:26px;height:26px;border-radius:50%;font-style:normal;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center;border:2px dashed var(--line,#d5def0)}.gi-dy i.d{background:#1e8a3c;border:2px solid #1e8a3c;color:#fff}.gi-dy i.tp{border:2px solid var(--acc,#1d5fd1);box-shadow:0 0 0 2px var(--acc,#1d5fd1);animation:giTap 1.2s ease-in-out infinite}.gi-dy i.t{border:2px solid var(--acc,#1d5fd1);color:var(--acc,#1d5fd1)}",
    "@keyframes giTap{50%{transform:scale(1.18)}}",
    ".gi-askw{position:relative;z-index:2;display:flex;align-items:center;justify-content:center;height:100vh;padding:20px}.gi-ask{background:var(--card,#fff);color:var(--ink,#0b1a33);border:3px solid #f0b84a;border-radius:24px;padding:18px 16px;max-width:420px;width:100%;text-align:center;box-shadow:0 12px 40px rgba(0,0,0,.45);animation:giPop .7s cubic-bezier(.2,1.35,.4,1) both}.gi-ask h2{margin:0 0 6px;font-size:24px}.gi-ask p{margin:0 0 14px;line-height:1.9;font-size:16px}.gi-gr{display:flex;gap:12px}.gi-gr button{flex:1;padding:12px 6px 10px;border-radius:18px;border:2px solid var(--line,#d5def0);background:var(--bg,#f5f8ff);display:flex;flex-direction:column;align-items:center;gap:6px}.gi-gr button:active,.gi-gr button:focus-visible{border-color:var(--acc,#1d5fd1);box-shadow:0 0 0 3px var(--acc2,#cfe0ff)}.gi-gr b{font-size:18px}",
    ".gi-char{position:relative;z-index:1;width:min(36vh,300px);aspect-ratio:1500/1100;overflow:hidden;margin:-4px auto 0;animation:giPop .95s cubic-bezier(.2,1.35,.4,1) both}",
    "@keyframes giPop{0%{opacity:0;transform:translateY(55%) scale(.6)}60%{opacity:1}100%{opacity:1;transform:none}}",
    ".gi-body{position:absolute;left:0;top:0;width:100%;aspect-ratio:1500/1900;transform-origin:50% 100%;animation:giBr 3.4s ease-in-out infinite}",
    "@keyframes giBr{0%,100%{transform:scaleY(1) rotate(0)}50%{transform:scaleY(1.018) rotate(.8deg)}}",
    ".gi-in{position:absolute;inset:0}.gi-body.talk .gi-in{animation:giTk .32s ease-in-out infinite}@keyframes giTk{50%{transform:translateY(-1.6%) scale(1.012)}}",
    ".gi-body.hop .gi-in{animation:giHop .5s ease-out}@keyframes giHop{40%{transform:translateY(-6%) scale(1.03)}100%{transform:none}}",
    ".gi-in img{position:absolute;display:block;-webkit-user-drag:none;user-select:none}.gi-base{left:0;top:0;width:100%;height:100%}",
    ".gi-hand{left:76%;top:31.05%;width:20.67%;height:15.79%;transform-origin:var(--piv);animation:giWv 2.2s ease-in-out infinite}",
    "@keyframes giWv{0%,100%{transform:rotate(3deg)}20%{transform:rotate(-16deg)}40%{transform:rotate(8deg)}60%{transform:rotate(-14deg)}80%{transform:rotate(5deg)}}",
    ".gi-sp{position:absolute;inset:0;pointer-events:none}.gi-sp b{position:absolute;color:#f0b84a;font-size:20px;animation:giTw 2.2s ease-in-out infinite}.gi-sp b:nth-child(2){animation-delay:.6s;font-size:14px}.gi-sp b:nth-child(3){animation-delay:1.1s;font-size:16px}.gi-sp b:nth-child(4){animation-delay:1.6s;font-size:12px}",
    "@keyframes giTw{0%,100%{opacity:.15;transform:scale(.6) rotate(0)}50%{opacity:1;transform:scale(1.15) rotate(25deg)}}",
    "@media(prefers-reduced-motion:reduce){.gi-body,.gi-hand,.gi-sp b,.gi-dy i.tp,.gi-body.talk .gi-in,.gi-vis{animation:none}.gi-char{animation:none}}"
  ].join("\n");
  function css() { if ($("giCss")) return; var s = D.createElement("style"); s.id = "giCss"; s.textContent = CSS; D.head.appendChild(s); }

  function buildSteps() {
    var nm = CH[kind].name, T = G.MHarvest && G.MHarvest._t, pv = G.MHarvest && G.MHarvest.preview && G.MHarvest.preview(), q = H("«رجب شهر الزرع، وشعبان شهر السقي، ورمضان شهر الحصاد»", "“Rajab is the month of planting, Sha'ban the month of watering, and Ramadan the month of harvest.”"),
      src = H("نُسبت إلى أبي بكر الوراق البلخي، ونقلها الحافظ ابن رجب في «لطائف المعارف».", "Attributed to Abu Bakr al-Warraq al-Balkhi, and quoted by al-Hafiz Ibn Rajab in “Lata'if al-Ma'arif”.");
    return [
      { t: H("السلام عليكم ورحمة الله " + GN("يا بطل", "يا بطلة") + "! أنا " + nm + "، رفيقك في «مراجعتي». عندي لك اليوم شيء جديد ومبارك، فهل نكتشفه معًا؟", "Assalamu alaikum! I'm " + nm + ", your companion in Murajaati. I have something new and blessed for you today. Shall we discover it together?") },
      { t: H("الجديد هو «اغتنام رجب وشعبان ورمضان»: خطة لقراءة القرآن وختمه في هذه الأشهر الثلاثة المباركة. وقد قيل:", "The new feature is “Make the most of Rajab, Sha'ban and Ramadan”: a plan to read and finish the Quran in these three blessed months. It is said:"),
        v: '<div class="gi-q">' + q + "<small>" + src + "</small></div>" },
      { t: H("تختار من ثلاث خطط: ختمة في كل شهر، أو ختمة في أول شهرين وأخرى في رمضان، أو ختمة واحدة في الأشهر الثلاثة. وأنا أحسب لك كم صفحة تقرأ كل يوم.", "Choose one of three plans: a khatma every month, one in the first two months and another in Ramadan, or a single khatma across the three months. I work out how many pages to read each day."),
        v: pv ? pv.map(function (p) { return '<div class="gi-pl"><span>' + p.icon + "</span><b>" + p.title + '</b><span class="n">' + p.per + H(" ص/يوم", " p/day") + "</span></div>"; }).join("") : "" },
      { t: H("ثم يصير لك كل يوم ورد من الصفحات تجده تحت مهام اليوم. وإن فاتك يوم فلا تقلق، أوزّع ما فاتك على الأيام التالية. وبما أنه مضى من الشهر أيام، فلك خياران: أن تضغط على الأيام التي أتممتها لتُحسب لك، أو أن أقسّم الختمة كلها على الأيام المتبقية.", "Each day you get a portion of pages under today's tasks. If you miss a day, don't worry: I spread what you missed over the coming days. Since some days of the month have passed, you have two choices: tap the days you already completed so they count, or let me divide the whole khatma over the remaining days."),
        v: '<div class="gi-dy"><i class="d">✓</i><i class="tp">2</i><i class="tp">3</i><i class="t">4</i><i>5</i><i>6</i></div>' },
      { t: H("اضغط «اقرأ» لتقرأ في المصحف وحدك، أو «اقرأ مع المسمّع الآلي» ليتابعك كلمةً كلمة. وأنت حرّ: المسمّع اختياري، ويمكنك التبديل بينهما في أي وقت. وعند آخر صفحة من وردك أذكّرك بزر «أنهيت وردي».", "Tap “Read” to read in the Mushaf on your own, or “Read with Auto Reciter” to be followed word by word. It's your choice: the reciter is optional and you can switch any time. At the last page of your portion I'll remind you with the “I finished my portion” button."),
        v: '<div class="gi-bt"><span>' + H("اقرأ", "Read") + "</span><span>" + H("مع المسمّع الآلي", "With Auto Reciter") + '</span><span class="p">' + H("أنهيت وردي", "I finished my portion") + "</span></div>" },
      { t: H("وفي «خريطتي» ستجد زرّ «خريطة الحصاد»: ترى نفسك في رجب تزرع، وفي شعبان تسقي، وفي رمضان تحصد. كلما قرأت نمت نباتاتك، وعند اكتمال كل شهر تقفز فرحًا!", "In “My map” you'll find the “Harvest map”: you plant in Rajab, water in Sha'ban and harvest in Ramadan. The more you read, the more your plants grow, and when each month is complete you jump for joy!"),
        v: T ? '<div class="gi-sc">' + [[0, .55, H("رجب: زرع", "Rajab: plant")], [1, .6, H("شعبان: سقي", "Sha'ban: water")], [2, .5, H("رمضان: حصاد", "Ramadan: harvest")]].map(function (a) { return "<figure>" + T.scene(a[0], a[1], "now", kind) + "<figcaption>" + a[2] + "</figcaption></figure>"; }).join("") + "</div>" : "" },
      { t: H("وهذه الميزة تظهر في هذه الأشهر الثلاثة فقط، ثم تختفي ويعود التطبيق كما كان. تقبّل الله منك، وبارك في وقتك! هل نختار خطتك الآن؟", "This feature appears only in these three months, then disappears and the app returns to normal. May Allah accept from you and bless your time! Shall we choose your plan now?"), last: true }
    ];
  }

  function dotsHTML() { var s = ""; for (var i = 0; i < steps.length; i++) s += '<i class="' + (i === idx ? "on" : "") + '"></i>'; return s; }
  function body() { return ov.querySelector(".gi-body"); }
  function finishTyping(txt) {
    clearInterval(tmr); typing = false; ov.querySelector("#giT").textContent = txt; body().classList.remove("talk");
    ov.querySelector("#giV").innerHTML = steps[idx].v || "";
  }
  function go(i) {
    idx = Math.max(0, Math.min(steps.length - 1, i));
    var st = steps[idx], t = ov.querySelector("#giT"), n = 0, b = body(), nx = ov.querySelector(".gi-next"), pv = ov.querySelector(".gi-prev");
    clearInterval(tmr); t.textContent = ""; ov.querySelector("#giV").innerHTML = ""; ov.querySelector("#giSr").textContent = st.t;
    ov.querySelector(".gi-dots").innerHTML = dotsHTML();
    pv.hidden = idx === 0; nx.textContent = st.last ? H("اختر خطتي 🌱", "Choose my plan 🌱") : H("التالي", "Next");
    b.classList.remove("hop"); void b.offsetWidth; b.classList.add("hop");
    if (RM) { typing = false; finishTyping(st.t); return; }
    typing = true; b.classList.add("talk");
    tmr = setInterval(function () { n += 2; t.textContent = st.t.slice(0, n); if (n >= st.t.length) finishTyping(st.t); }, 24);
  }
  function close(openPlan) {
    if (!ov) return;
    clearInterval(tmr); var o = ov; ov = null; o.classList.remove("on");
    setTimeout(function () { try { o.remove(); } catch (e) {} }, 380);
    D.body.style.overflow = ""; D.removeEventListener("keydown", onKey);
    if (openPlan) { try { G.MHarvest.open(); } catch (e) {} }
  }
  function onKey(e) {
    if (!ov) return;
    if (e.key === "Escape") close(false);
    else if (asking || !steps.length) return;
    else if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); next(e.key === (EN ? "ArrowRight" : "ArrowLeft")); }
  }
  function next(fwd) {
    if (fwd === false) { go(idx - 1); return; }
    if (typing) { finishTyping(steps[idx].t); return; }
    if (steps[idx].last) { close(true); return; }
    go(idx + 1);
  }
  function needGender() {
    try { if (localStorage.getItem("mgender1")) return false; } catch (e) {}
    if (G.MPROF && G.MPROF.has && G.MPROF.has()) return false;
    return !(G.S && G.S.ch === "girl");   /* «بنت» لا تكون افتراضية أبدًا، فهي اختيار سابق */
  }
  var asking = false;
  function mountChars() {
    asking = false; kind = girl() ? "girl" : "boy"; steps = buildSteps(); idx = 0;
    var ch = CH[kind], c = ov.querySelector("#giC");
    ov.setAttribute("aria-label", H("الجديد في مراجعتي", "What's new in Murajaati"));
    c.innerHTML = '<div class="gi-dots" aria-hidden="true"></div>' +
      '<div class="gi-main"><div class="gi-bub"><span class="gi-name">' + ch.name + '</span><p class="gi-t" id="giT" aria-hidden="true"></p><p class="sr" id="giSr" role="status"></p><div class="gi-vis" id="giV"></div>' +
      '<div class="gi-nav"><button type="button" class="gi-prev" hidden>' + H("السابق", "Back") + '</button><button type="button" class="gi-next p"></button></div></div>' +
      '<div class="gi-char" aria-hidden="true"><div class="gi-sp"><b style="left:6%;top:12%">✦</b><b style="left:84%;top:6%">✦</b><b style="left:12%;top:44%">✦</b><b style="left:90%;top:50%">✦</b></div><div class="gi-body"><div class="gi-in"><img class="gi-base" src="' + ch.img + '" alt=""><img class="gi-hand" src="' + ch.hand + '" alt="" style="--piv:' + ch.piv + '"></div></div></div></div>';
    setTimeout(function () { if (ov && !asking) { go(0); try { ov.querySelector(".gi-next").focus({ preventScroll: true }); } catch (e) {} } }, 650);
  }
  function askGender() {
    asking = true; steps = [];
    ov.setAttribute("aria-label", H("هل أنت ذكر أم أنثى؟", "Are you male or female?"));
    ov.querySelector("#giC").innerHTML = '<div class="gi-askw"><div class="gi-ask"><h2>' + H("قبل أن نبدأ…", "Before we start…") + "</h2><p>" + H("هل أنت ذكر أم أنثى؟ لأخاطبك بما يناسبك، ويرافقك من يناسبك.", "Are you male or female? So I can address you properly and be joined by the right companion.") + '</p><div class="gi-gr">' +
      '<button type="button" data-g="boy">' + G.chrS("boy", "idle", 78) + "<b>" + H("ذكر", "Male") + '</b></button><button type="button" data-g="girl">' + G.chrS("girl", "idle", 78) + "<b>" + H("أنثى", "Female") + "</b></button></div></div></div>";
  }
  function setGender(k) {
    try { localStorage.setItem("mgender1", "1"); } catch (e) {}
    if (G.S) { G.S.ch = k; try { G.save(); } catch (e) {} try { G.render(); } catch (e) {} try { G.MRobot && G.MRobot.refresh(); } catch (e) {} }
    if (ov) mountChars();
  }
  function show(force) {
    if (ov || (!force && shown)) return;
    var c = G.MHarvest && G.MHarvest.active && G.MHarvest.active();
    if (!c) return;
    shown = true; css();
    if (!force) { try { localStorage.setItem(KEY, "1"); } catch (e) {} }
    ov = D.createElement("div"); ov.className = "gi nt"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
    ov.innerHTML = '<div class="gi-bg"></div><button type="button" class="gi-skip">' + H("تخطّي", "Skip") + '</button><div id="giC"></div>';
    D.body.appendChild(ov); D.body.style.overflow = "hidden";
    ov.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("button");
      if (b && b.dataset.g) setGender(b.dataset.g);
      else if (b && b.classList.contains("gi-skip")) close(false);
      else if (b && b.classList.contains("gi-next")) next(true);
      else if (b && b.classList.contains("gi-prev")) next(false);
      else if (e.target.closest && e.target.closest(".gi-bub") && typing) finishTyping(steps[idx].t);
    });
    D.addEventListener("keydown", onKey);
    requestAnimationFrame(function () { ov && ov.classList.add("on"); });
    if (!force && needGender()) askGender(); else mountChars();
  }

  function seen() { try { return !!localStorage.getItem(KEY); } catch (e) { return false; } }
  function busy() { return !!(D.querySelector(".mq.on") || $("hvM") && !$("hvM").classList.contains("hide")); }
  function tryShow() {
    if (shown || seen() || !G.S || busy()) return;
    if (!(G.MHarvest && G.MHarvest.active && G.MHarvest.active())) return;
    shown = true; setTimeout(function () { shown = false; if (!seen() && !busy() && !ov) show(false); }, 900);
  }
  D.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-hvintro]");
    if (b) { try { G.MHarvest.close(); } catch (x) {} show(true); }
  });
  G.MGuide = { show: function () { show(true); }, seen: seen };
  function init() {
    if (typeof G.render !== "function") return false;
    var _r = G.render;
    G.render = function () { var r = _r.apply(this, arguments); try { tryShow(); } catch (e) {} return r; };
    try { tryShow(); } catch (e) {}
    return true;
  }
  if (!init()) D.addEventListener("DOMContentLoaded", init);
})(typeof window !== "undefined" ? window : this);

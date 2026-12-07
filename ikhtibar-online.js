/* اختباري — وضع الأصدقاء (أونلاين).
   اثنان يختبر كل منهما الآخر: لكل واحد ٥ آيات. تُتلى الآية على الجهازين، ثم يُكمل صاحب الدور من حفظه والآخر يسمع صوته مباشرة
   ويرى الكلمات تنكشف (وأخطاءها) لحظة بلحظة، ثم ينتقل الدور. في النهاية تظهر النتيجة والفائز.

   كيف يتّصل الجهازان: WebRTC عبر مكتبة PeerJS (مضمّنة في peerjs.min.js). خادم PeerJS العام يُستعمل فقط للتعارف الأول بين الجهازين،
   ثم تنتقل الرسائل والصوت مباشرة بينهما. لا يحتاج حسابًا ولا خادمًا خاصًا.
   التقييم يتم على جهاز صاحب الدور بمحرك الاختبار نفسه (Tilawa أو المتصفح)، ويصل التقدّم إلى الآخر رسائل صغيرة. */
(function (G) {
  "use strict";
  var X = G.Ikhtibar && G.Ikhtibar._int; if (!X) return;
  var PER = 5;            /* عدد آيات كل لاعب */
  var PFX = "mrj-ik-";    /* بادئة رمز الغرفة في خادم التعارف */
  var S = null;           /* جلسة الغرفة الحالية */

  var CSS = "#t-test .ik-on-code{font-size:42px;font-weight:800;letter-spacing:8px;text-align:center;direction:ltr;margin:10px 0;color:var(--acc)}" +
    "#t-test .ik-on-who{font-weight:800;text-align:center;margin:8px 0 0;padding:6px 10px;border-radius:99px;background:var(--acc2,#e3edff)}" +
    "#t-test .ik-on-who.me{box-shadow:0 0 0 2px var(--acc)}" +
    "#t-test .ik-on-sc{display:flex;justify-content:center;gap:18px;font-weight:800;margin:6px 0}" +
    "#t-test .ik-on-sc span{text-align:center}#t-test .ik-on-sc b{display:block;font-size:26px}" +
    "#t-test input.ik-on-in{width:100%;box-sizing:border-box}";
  function css() { X.css(); if (X.$("ikOnCss")) return; var s = document.createElement("style"); s.id = "ikOnCss"; s.textContent = CSS; document.head.appendChild(s); }

  /* ===== أدوات ===== */
  var digits = function (v) { return String(v || "").replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); }).replace(/\D/g, ""); };
  function rand6() { return String(100000 + Math.floor(Math.random() * 900000)); }
  function savedName() { try { return localStorage.getItem("ikOnName") || ""; } catch (e) { return ""; } }
  function send(m) { try { if (S && S.conn && S.conn.open) S.conn.send(m); } catch (e) {} }
  function nameOf(w) { return w === S.me ? S.names[0] : S.names[1]; }
  function loadPeer() {
    return new Promise(function (res, rej) {
      if (G.Peer) return res();
      var s = document.createElement("script"); s.src = "peerjs.min.js?v=1";
      s.onload = function () { G.Peer ? res() : rej(new Error("peer")); }; s.onerror = function () { rej(new Error("peer")); };
      document.head.appendChild(s);
    });
  }

  /* ===== صندوق الرسائل: ننتظر نوعًا معيّنًا من الرسائل، وما يصل مبكرًا يُحفظ ===== */
  function recv(t, ms) {
    var s = S;
    return new Promise(function (res) {
      if (!s || s.gone) return res({ t: "gone" });
      for (var i = 0; i < s.buf.length; i++) if (s.buf[i].t === t) return res(s.buf.splice(i, 1)[0]);
      var w = { t: t, r: res, tm: 0 };
      if (ms) w.tm = setTimeout(function () { var k = s.wt.indexOf(w); if (k >= 0) s.wt.splice(k, 1); res({ t: "timeout" }); }, ms);
      s.wt.push(w);
    });
  }
  function feed(m) {
    for (var i = 0; i < S.wt.length; i++) if (S.wt[i].t === m.t) { var w = S.wt.splice(i, 1)[0]; clearTimeout(w.tm); w.r(m); return; }
    S.buf.push(m);
  }
  function flush(s) { s.wt.splice(0).forEach(function (w) { clearTimeout(w.tm); w.r({ t: "gone" }); }); }

  /* ===== الصوت: الصامت دائمًا مفتوح، وصوت الميكروفون يُمرَّر فقط في دور صاحبه ===== */
  function mkVoice() {
    var AC = G.AudioContext || G.webkitAudioContext, ctx = new AC(), dst = ctx.createMediaStreamDestination(), el = document.createElement("audio");
    try { ctx.resume(); } catch (e) {}
    el.autoplay = true; el.setAttribute("playsinline", ""); el.style.display = "none"; document.body.appendChild(el);
    S.ctx = ctx; S.silent = dst.stream; S.silentTrack = dst.stream.getAudioTracks()[0]; S.el = el; S.clone = null; S.talk = false; S.vi = 0; S.gum = null;
  }
  function wireCall(call) {
    S.call = call;
    call.on("stream", function (rs) { if (!S) return; S.el.srcObject = rs; var p = S.el.play(); if (p && p.catch) p.catch(function () {}); });
    call.on("error", function () {});
  }
  function sender() {
    var pc = S && S.call && S.call.peerConnection, ss, i; if (!pc || !pc.getSenders) return null;
    ss = pc.getSenders(); for (i = 0; i < ss.length; i++) if (ss[i].track && ss[i].track.kind === "audio") return ss[i];
    return null;
  }
  function attach() {
    var snd = sender(), m, st, tr; if (!snd || !S) return;
    if (S.clone && S.clone.readyState === "live") return;
    m = X.mic(); st = m && m.stream && m.stream(); tr = st && st.getAudioTracks && st.getAudioTracks()[0];
    if (tr && tr.readyState === "live") { if (S.clone) { try { S.clone.stop(); } catch (e) {} } S.clone = tr.clone(); snd.replaceTrack(S.clone).catch(function () {}); return; }
    if (S.gum || !navigator.mediaDevices) return;   /* لا ميكروفون من المحرك (تعرّف المتصفح): نفتح ميكروفونًا خاصًا للإرسال */
    var s0 = S;
    S.gum = navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).then(function (st2) {
      s0.gum = null; var t2 = st2.getAudioTracks()[0];
      if (S !== s0 || !s0.talk) { st2.getTracks().forEach(function (t) { t.stop(); }); return; }
      s0.clone = t2; var sn = sender(); if (sn) sn.replaceTrack(t2).catch(function () {});
    }, function () { s0.gum = null; });
  }
  function voiceOn() { if (!S) return; S.talk = true; attach(); clearInterval(S.vi); S.vi = setInterval(function () { if (S && S.talk) attach(); }, 1500); }
  function voiceOff() {
    if (!S) return; S.talk = false; clearInterval(S.vi);
    var snd = sender(); if (snd && S.silentTrack) snd.replaceTrack(S.silentTrack).catch(function () {});
    if (S.clone) { try { S.clone.stop(); } catch (e) {} S.clone = null; }
  }

  /* ===== إنهاء الغرفة ===== */
  function close() {
    var s = S; if (!s) return; S = null;
    try { X.setHook(null); } catch (e) {}
    flush(s); clearInterval(s.vi); clearTimeout(s.pt);
    try { if (s.clone) s.clone.stop(); } catch (e) {}
    try { if (s.conn) s.conn.close(); } catch (e) {}
    try { if (s.call) s.call.close(); } catch (e) {}
    try { if (s.peer) s.peer.destroy(); } catch (e) {}
    try { if (s.el) { s.el.srcObject = null; s.el.remove(); } } catch (e) {}
    try { if (s.ctx) s.ctx.close(); } catch (e) {}
    if (s.r0) X.cfg.r = s.r0;   /* نُعيد قارئ المستخدم الأصلي بعد أن فرضت الغرفة قارئ المضيف */
  }
  function exit(msg) { close(); X.endSession(); X.renderSetup(msg || ""); }
  function gone(why) {
    var s = S; if (!s || s.gone) return;
    s.why = why || "انقطع الاتصال بصديقك.";
    if (s.state === "lobby" && s.host) {   /* غادر الضيف قبل البدء: نعود لانتظار ضيف جديد */
      s.conn = null; s.hi = false; s.names[1] = ""; try { if (s.call) s.call.close(); } catch (e) {} s.call = null; lobby(s.why); return;
    }
    s.gone = true; flush(s);
    if (s.state === "summary") return summary();
    exit(s.why);
  }

  /* ===== الشاشات ===== */
  function home(msg) {
    css(); var el = X.root(); if (!el) return;
    el.innerHTML = '<div class="card"><h2>🤝 اختبار مع صديق</h2>' +
      '<p class="sub">لكل واحد منكما ' + X.AR(PER) + ' آيات: تُتلى الآية عليكما، ثم يُكمل صاحب الدور من حفظه وصديقه يسمعه ويرى التصحيح مباشرة، ثم ينتقل الدور. ستُختار الآيات من القارئ والنطاق الذي ضبطتَه في صفحة الاختبار (للمضيف).</p>' +
      (msg ? '<p class="warn" role="alert">' + X.esc(msg) + "</p>" : "") +
      '<label for="ikOnName">اسمك</label><input class="ik-on-in" id="ikOnName" maxlength="20" autocomplete="nickname" value="' + X.esc(savedName()) + '" placeholder="مثال: أحمد">' +
      '<div class="row"><button class="p" id="ikOnHost">إنشاء غرفة</button></div>' +
      '<label for="ikOnCode">أو انضم بالرمز الذي أعطاك صديقك</label><input class="ik-on-in" id="ikOnCode" inputmode="numeric" maxlength="6" dir="ltr" placeholder="000000" autocomplete="off">' +
      '<div class="row"><button id="ikOnJoin">انضمام</button></div>' +
      '<p class="sub">يحتاج الاثنان إلى الإنترنت والميكروفون. يُفضَّل استعمال سماعات الرأس لمنع الصدى، ومحرك Tilawa لأنه يعمل مع إرسال الصوت بثبات.</p>' +
      '<div class="row"><button id="ikOnBack">رجوع</button></div></div>';
  }
  function lobby(msg) {
    css(); var el = X.root(); if (!el || !S) return; S.state = "lobby";
    if (S.host) {
      el.innerHTML = '<div class="card"><h2>🤝 غرفتك جاهزة</h2><p class="sub">أعطِ صديقك هذا الرمز ليدخل الغرفة:</p>' +
        '<div class="ik-on-code" id="ikOnCodeV">' + S.code + "</div>" +
        '<div class="row"><button id="ikOnCopy">مشاركة / نسخ الرمز</button></div>' +
        (msg ? '<p class="warn" role="alert">' + X.esc(msg) + "</p>" : "") +
        (S.hi ? '<p class="ik-st">✓ انضمّ ' + X.esc(S.names[1]) + '. اضغط «ابدأ» حين تكونان جاهزين.</p><div class="row"><button class="p" id="ikOnStart">ابدأ الاختبار</button></div>'
          : '<p class="ik-st ik-ld" style="padding:10px 0">بانتظار انضمام صديقك…</p>') +
        '<div class="row"><button id="ikOnCancel">إلغاء</button></div></div>';
    } else {
      el.innerHTML = '<div class="card"><h2>🤝 ' + (S.hi ? "تم الاتصال" : "جارٍ الاتصال بالغرفة…") + "</h2>" +
        (S.hi ? '<p class="ik-st">✓ دخلتَ غرفة ' + X.esc(S.names[1]) + ".</p><p class=\"ik-st ik-ld\" style=\"padding:10px 0\">بانتظار أن يبدأ المضيف الاختبار…</p>" : '<p class="ik-st ik-ld" style="padding:16px 0">لحظة…</p>') +
        '<div class="row"><button id="ikOnCancel">خروج</button></div></div>';
    }
  }
  function renderRun() {
    css();
    X.root().innerHTML = '<div class="card"><div class="ik-top"><b id="ikNo"></b><span class="sub" id="ikSc"></span></div>' +
      '<div class="bar"><i id="ikPg" style="width:0"></i></div>' +
      '<p class="ik-on-who" id="ikOnWho"></p>' +
      '<p class="ik-st" id="ikSt" role="status" aria-live="polite"></p>' +
      '<div class="ik-ay" id="ikAy" dir="rtl"></div>' +
      '<div class="bar ik-tm"><i id="ikTm" style="width:0"></i></div>' +
      '<div class="row"><button id="ikSk">لا أعرف</button><button id="ikQt">إنهاء</button></div></div>';
  }
  function scoreText() { return X.esc(S.names[0]) + " " + X.AR(S.sc[S.me]) + " — " + X.AR(S.sc[1 - S.me]) + " " + X.esc(S.names[1]); }
  function paintScore() { var e = X.$("ikSc"); if (e) e.innerHTML = scoreText(); }

  function summary() {
    var T = X.T(), res = T ? T.res : (S.lastRes || []), me = S.sc[S.me], fr = S.sc[1 - S.me], n = res.length, title, rows;
    S.lastRes = res; S.state = "summary"; X.setHook(null); X.silence(); voiceOff(); X.setT(null);
    title = me > fr ? "🏆 " + X.gn("فزتَ", "فزتِ") + "! ما شاء الله" : (me < fr ? "فاز " + X.esc(S.names[1]) + " 👏" : "تعادل 🤝");
    rows = res.map(function (x) {
      return '<div class="ik-row' + (x.ok ? "" : " bad") + '"><span class="ik-no">' + (x.ok ? "✓" : "✗") + "</span><div><b>" + X.esc(nameOf(x.who)) + " — سورة " + X.esc(X.sName(X.D().s[x.k])) + " — الآية " + X.AR(X.D().a[x.k]) + '</b><br><span class="sub">صفحة ' + X.AR(X.pageOf(x.k)) + " · أكمل " + X.AR(x.done) + " من " + X.AR(x.len) + " آيات</span></div></div>";
    }).join("");
    X.root().innerHTML = '<div class="card"><h2>نتيجة التحدّي</h2><p class="sub" style="text-align:center;font-weight:800">' + title + "</p>" +
      '<div class="ik-on-sc"><span>' + X.esc(S.names[0]) + "<b>" + X.AR(me) + "</b></span><span>" + X.esc(S.names[1]) + "<b>" + X.AR(fr) + "</b></span></div>" +
      '<div style="margin-top:10px">' + rows + "</div>" +
      (S.gone ? '<p class="warn" role="alert">' + X.esc(S.why || "غادر صديقك الغرفة.") + "</p>" : (S.host ? "" : '<p class="sub" style="text-align:center">يمكن للمضيف بدء جولة جديدة.</p>')) +
      '<div class="row">' + (S.host && !S.gone ? '<button class="p" id="ikOnAgain">جولة جديدة</button>' : "") + '<button id="ikOnBack">خروج</button></div></div>';
  }

  /* ===== التقدّم المباشر: صاحب الدور يُرسل، والآخر يُطبّق على نسخته من الصفحة ===== */
  function sendProg(eng, mark) {
    if (!S || !S.talk) return;
    var bad = [], j; for (j = 0; j < mark.length; j++) if (mark[j] === 2) bad.push(j);
    S.pend = { t: "prog", hi: eng.hi != null ? eng.hi : eng.p, p: eng.p, bad: bad };
    if (S.pt) return;
    S.pt = setTimeout(function () { var s = S; if (!s) return; s.pt = 0; if (s.pend) { send(s.pend); s.pend = null; } }, 140);
  }
  function applyProg() {
    var sp = S && S.spec, m = S && S.prog, mark = [], box = X.$("ikAy"); if (!sp || !sp.items || !m || !box) return;
    (m.bad || []).forEach(function (j) { mark[j] = 2; });
    X.paint(sp.items, { p: m.p, hi: m.hi, err: 0 }, mark, box);
  }

  /* ===== دور واحد ===== */
  async function turn(sid, i) {
    var T = X.T(), pr = T.prompts[i], mine = pr.who === S.me, keys = [], d, heard, res, friend = S.names[1], failK, who = X.$("ikOnWho"), s = S;
    X.$("ikNo").textContent = "الاختبار " + X.AR(i + 1) + " من " + X.AR(T.prompts.length);
    paintScore(); X.setBar("ikPg", i / T.prompts.length * 100); X.setBar("ikTm", 0);
    who.textContent = mine ? "🎤 دورك الآن" : "👂 دور " + friend; who.className = "ik-on-who" + (mine ? " me" : "");
    X.$("ikSk").classList.toggle("hide", !mine);
    X.$("ikAy").className = "ik-ay"; X.$("ikAy").innerHTML = "";
    s.prog = null; s.spec = null;
    X.setSt("🎧 " + X.gn("استمع", "استمعي") + " إلى الآية…");
    for (d = 1; d <= pr.len; d++) keys.push(X.keyOf(pr.k + d));
    X.fonts(X.pagesFor(pr.k + 1, pr.len)).catch(function () {});
    if (mine && T.til) G.MTilawa.load().catch(function () {});
    heard = await X.play(pr.k); if (X.dead(sid) || S !== s) return "stop";
    if (!heard) {
      X.setSt("تعذّر تشغيل الصوت، هذه هي الآية:");
      var pi = await X.showView(X.prepMulti([X.keyOf(pr.k)]), pr.k, 1); if (X.dead(sid) || S !== s) return "stop";
      pi.forEach(function (it) { if (it.el) it.el.classList.add("on"); }); X.$("ikAy").classList.add("ok");
      await X.wait(4500); if (X.dead(sid) || S !== s) return "stop";
    }
    if (mine) {
      voiceOn(); X.setHook(sendProg);
      res = await X.chance(sid, keys, X.gn("أكمل", "أكملي") + (pr.len > 1 ? " الآيات التي بعدها (" + (pr.len === 2 ? "آيتان" : X.AR(pr.len) + " آيات") + ") دفعة واحدة" : " الآية التي بعدها"), pr.k + 1);
      X.setHook(null);
      if (S === s) { if (s.pt) { clearTimeout(s.pt); s.pt = 0; } if (s.pend) { send(s.pend); s.pend = null; } voiceOff(); }   /* آخر تقدّم (وأخطاؤه) يصل قبل النتيجة */
      if (X.dead(sid) || S !== s) return "stop";
      if (T.fatal) { send({ t: "quit", why: "تعذّر الإصغاء على جهاز " + s.names[0] + "." }); exit(T.fatal); return "stop"; }
      send({ t: "res", ok: !!res.ok, done: res.done | 0 });
    } else {
      X.setSt("👂 " + friend + " يُكمل الآن… " + X.gn("استمع", "استمعي") + " إليه");
      var P = X.prepMulti(keys), sp = { items: null, P: P };
      s.spec = sp;
      X.showView(P, pr.k + 1, keys.length).then(function (items) {
        if (X.dead(sid) || S !== s) return;
        sp.items = X.ensureShown(P, pr.k + 1, keys.length, items); sp.items.onSwap = applyProg; applyProg();
      });
      var m = await recv("res", 330000); if (X.dead(sid) || S !== s || m.t === "gone") return "stop";
      res = m.t === "res" ? { ok: !!m.ok, done: m.done | 0 } : { ok: false, done: 0 };
      for (var w = 0; w < 30 && !sp.items; w++) await X.wait(100);
      if (X.dead(sid) || S !== s) return "stop";
      var box = X.$("ikAy"); box.classList.remove("ok", "bad"); box.classList.add(res.ok ? "ok" : "bad");
      if (sp.items) X.revealRest(sp.items, box, res.ok);
    }
    T.res.push({ k: pr.k, len: pr.len, done: res.done, ok: res.ok, who: pr.who });
    if (res.ok) s.sc[pr.who]++;
    paintScore();
    if (res.ok) X.setSt("✓ " + (mine ? X.gn("أحسنتَ", "أحسنتِ") + "! " + X.gn("أتممتَ", "أتممتِ") + " الاختبار" : "أصاب " + friend + " ✓"));
    else {
      X.setSt("✗ هذه هي الآية الصحيحة، " + X.gn("استمع", "استمعي") + " إليها");
      failK = pr.k + 1 + Math.min(res.done, pr.len - 1);
      await X.play(failK); if (X.dead(sid) || S !== s) return "stop";
    }
    await X.wait(res.ok ? 1500 : 500);
    return "ok";
  }

  /* ===== جولة كاملة: ١٠ اختبارات بالتناوب ===== */
  async function playRound(cfg) {
    var s = S, sid, prompts, i, m, r, R;
    if (!s) return;
    if (!s.host) { s.r0 = s.r0 || X.cfg.r; X.cfg.r = X.recOf(cfg.r).id; }
    R = X.rec();
    if (R.kind === "sura") { try { await X.loadTimings(R); } catch (e) { send({ t: "quit", why: "تعذّر تحميل توقيت القارئ على جهاز " + s.names[0] + "." }); return exit("تعذّر تحميل توقيت آيات القارئ."); } }
    if (S !== s) return;
    prompts = cfg.p.map(function (p) { return { k: X.ayIx(p.s, p.a), len: p.len, who: p.who }; });
    sid = X.newSid(); X.setT({ prompts: prompts, res: [], score: 0, fatal: "", til: !!X.mic(), online: true });
    s.sc = [0, 0]; s.state = "run"; s.gone = false; renderRun();
    for (i = 0; i < prompts.length; i++) {
      if (s.host) send({ t: "turn", i: i });
      else { m = await recv("turn"); if (m.t !== "turn") return; }
      if (S !== s || X.dead(sid)) return;
      r = await turn(sid, i);
      if (r !== "ok" || S !== s || X.dead(sid)) return;
    }
    summary();
  }
  function hostRound() {
    var s = S, D = X.D(), R = X.scopeRange(), pr, first, list;
    if (!s || !s.hi) return;
    if (!R) return lobby(X.cfg.sc === "mine" ? "حدّد حفظك أولًا من «اليوم ← تعديل موضع حفظي»، أو اختر نطاقًا في صفحة الاختبار." : "لا توجد آيات كاملة في هذا النطاق.");
    pr = X.pick(PER * 2, X.cfg.c, R, X.cfg.m);
    if (pr.length < 4) return lobby("النطاق المختار قصير لإجراء تحدّي. وسّعه ثم أعد المحاولة.");
    if (pr.length % 2) pr.pop();
    first = Math.random() < .5 ? 0 : 1;
    list = pr.map(function (q, i) { return { s: D.s[q.k], a: D.a[q.k], len: q.len, who: (i + first) % 2 }; });
    var cfg = { t: "cfg", p: list, r: X.cfg.r };
    send(cfg); playRound(cfg);
  }
  async function guestLoop() {
    var s = S, m;
    for (;;) {
      m = await recv("cfg"); if (m.t !== "cfg" || S !== s) return;
      await playRound(m); if (S !== s) return;
    }
  }

  /* ===== الاتصال ===== */
  function onData(m) {
    if (!S || !m || typeof m !== "object") return;
    if (m.t === "hi") { S.names[1] = String(m.name || "").slice(0, 20) || (S.host ? "الضيف" : "المضيف"); S.hi = true; if (S.state === "lobby") lobby(); return; }
    if (m.t === "prog") { S.prog = m; applyProg(); return; }
    if (m.t === "quit") return gone(String(m.why || "غادر صديقك الغرفة."));
    if (m.t === "full") return exit("الغرفة ممتلئة.");
    feed(m);
  }
  function wireConn(c) {
    var s = S;
    function opened() { if (S !== s) return; send({ t: "hi", name: s.names[0] }); }
    if (c.open) opened(); else c.on("open", opened);
    c.on("data", function (m) { if (S === s) onData(m); });
    c.on("close", function () { if (S === s && s.conn === c) gone("غادر صديقك الغرفة."); });
    c.on("error", function () { if (S === s && s.conn === c) gone(); });
  }
  function fail(msg) { exit(msg); }

  function hostOpen(tries) {
    var code = rand6(), s = S, peer = new G.Peer(PFX + code);
    s.peer = peer;
    peer.on("open", function () { if (S !== s) return; s.code = code; lobby(); });
    peer.on("connection", function (c) {
      if (S !== s) return;
      if (s.conn) { c.on("open", function () { try { c.send({ t: "full" }); } catch (e) {} setTimeout(function () { try { c.close(); } catch (e) {} }, 400); }); return; }
      s.conn = c; wireConn(c);
    });
    peer.on("call", function (call) { if (S !== s) return; call.answer(s.silent); wireCall(call); });
    peer.on("error", function (e) {
      if (S !== s) return;
      if (e && e.type === "unavailable-id" && tries < 6) { try { peer.destroy(); } catch (x) {} return hostOpen(tries + 1); }
      if (e && e.type === "peer-unavailable") return;
      fail("تعذّر إنشاء الغرفة، تأكد من اتصالك ثم أعد المحاولة.");
    });
    peer.on("disconnected", function () { try { if (S === s && !peer.destroyed) peer.reconnect(); } catch (e) {} });
  }
  function joinOpen(code) {
    var s = S, peer = new G.Peer(), tm;
    s.peer = peer;
    peer.on("open", function () {
      if (S !== s) return;
      var id = PFX + code, c = peer.connect(id, { reliable: true });
      s.conn = c; wireConn(c);
      var call = peer.call(id, s.silent); if (call) wireCall(call);
      tm = setTimeout(function () { if (S === s && !s.hi) fail("لم يُجب أحد على هذا الرمز. تأكد من الرمز وأن صديقك أنشأ الغرفة."); }, 20000);
      c.on("open", function () { if (S === s) guestLoop(); });
    });
    peer.on("error", function (e) {
      if (S !== s) return; clearTimeout(tm);
      if (e && e.type === "peer-unavailable") return fail("لا توجد غرفة بهذا الرمز. تأكد منه وأن صديقك ما زال في صفحة الانتظار.");
      fail("تعذّر الاتصال، تأكد من اتصالك بالإنترنت ثم أعد المحاولة.");
    });
  }

  function entry(kind) {
    if (!navigator.onLine) return home("يحتاج هذا الوضع اتصالًا بالإنترنت.");
    var nm = (X.$("ikOnName") && X.$("ikOnName").value || "").trim().slice(0, 20) || (kind === "host" ? "المضيف" : "الضيف"),
      code = kind === "join" ? digits(X.$("ikOnCode") && X.$("ikOnCode").value) : "";
    if (kind === "join" && code.length !== 6) return home("اكتب رمز الغرفة المكوّن من ٦ أرقام.");
    try { localStorage.setItem("ikOnName", nm); } catch (e) {}
    if (X.needTil()) {   /* لم يُنزَّل المحرك: نسأل المستخدم كما في الاختبار العادي، ثم يضغط الزر من جديد */
      return G.MTilawa.ensure().then(function (r) {
        if (r === "browser" || r === "ready") entry(kind);
        else if (r === "downloaded") home("تم تنزيل المحرك ✓ اضغط الزر مرة أخرى للمتابعة.");
      });
    }
    if (!X.hasC()) return home("تعذّر تحميل محرّك الإصغاء. أعد فتح التطبيق ثم حاول مجددًا.");
    /* كل ما يشترط نقرة المستخدم يتم الآن قبل أي انتظار: الصوت والميكروفون وسياق الصوت */
    close(); X.endSession();
    X.prime(); X.openMic();
    S = { host: kind === "host", me: kind === "host" ? 0 : 1, names: [nm, ""], code: code, hi: false, state: "lobby", buf: [], wt: [], sc: [0, 0], conn: null, call: null, peer: null, r0: X.cfg.r };
    try { mkVoice(); } catch (e) { close(); return home("متصفحك لا يدعم الصوت المباشر. جرّب Chrome أو Safari حديثًا."); }
    var s = S;
    css(); X.root().innerHTML = '<div class="card"><div class="ik-ld">جارٍ تجهيز الغرفة…</div></div>';
    X.D(); X.loadText(function (ok) {
      if (S !== s) return;
      if (!ok) return fail("ملف النص غير موجود: ضع data/quran-text.json.");
      loadPeer().then(function () { if (S !== s) return; if (s.host) hostOpen(0); else { lobby(); joinOpen(code); } },
        function () { if (S === s) fail("تعذّر تحميل مكوّن الاتصال (peerjs.min.js). أعد فتح التطبيق وأنت متصل بالإنترنت."); });
    });
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("#t-test button"); if (!b) return;
    switch (b.id) {
      case "ikOnl": return home();
      case "ikOnHost": return entry("host");
      case "ikOnJoin": return entry("join");
      case "ikOnStart": return hostRound();
      case "ikOnAgain": return hostRound();
      case "ikOnCancel": { send({ t: "quit", why: "غادر صديقك الغرفة." }); close(); X.endSession(); return X.renderSetup(); }
      case "ikOnBack": { if (S) send({ t: "quit", why: "غادر صديقك الغرفة." }); close(); X.endSession(); return X.renderSetup(); }
      case "ikOnCopy": {
        if (!S) return; var txt = "انضم إلى اختباري في «مراجعاتي»: افتح اختباري ← اختبار مع صديق، ثم اكتب رمز الغرفة: " + S.code;
        if (navigator.share) { navigator.share({ text: txt }).catch(function () {}); return; }
        try { navigator.clipboard.writeText(txt).then(function () { var v = X.$("ikOnCodeV"); if (v) v.setAttribute("aria-label", "تم النسخ"); b.textContent = "تم النسخ ✓"; }); } catch (x) {}
        return;
      }
    }
  });

  G.IkOnline = { close: close, open: home, _s: function () { return S; } };
})(typeof window !== "undefined" ? window : globalThis);

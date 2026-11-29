/* محرك التلاوة (Tilawa): كشف أخطاء التلاوة على الجهاز نفسه، ويعمل دون إنترنت بعد تنزيله.
   المحرك: tilawa.dev (الكود MIT، والنموذج CC BY 4.0). يُحمَّل عند الحاجة فقط، فلا يثقل فتح التطبيق.
   - يُحفظ النموذج ونص المرجع في Cache Storage باسم "tilawa-models" (لا يُمسح عند تحديث التطبيق).
   - يُحفظ مشغّل ONNX وملفات wasm في "mtilawa-v1" ويقدّمها sw.js دون إنترنت.
   - الواجهة: قسم «محرك التسميع» في الإعدادات (index.html)، ويستعمله musammi.js عبر G.MTilawa. */
(function (G) {
  "use strict";
  var BASE = "https://tilawa.dev/v1/";
  var ORT = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.30.0/dist/ort.all.min.js";
  var ENGINE = "tilawa-engine.js?v=1";
  var REFKEY = "reference/ref-v2.json", REFBYTES = 4749281;
  var MODELS = { full: { key: "spliced-clean@1-int8/model.onnx", mb: 68 }, lite: { key: "spliced-clean-lite@1-int8/model.onnx", mb: 25 } };
  var MCACHE = "tilawa-models", RCACHE = "mtilawa-v1";
  var $ = function (i) { return document.getElementById(i); };
  function lsg(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lss(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  var AR = function (n) { return String(n).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[d]; }); };

  /* ===== الإمكانات والتفضيلات ===== */
  function supported() {
    return !!(G.WebAssembly && G.caches && G.AudioContext && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) || !!(G.WebAssembly && G.caches && G.webkitAudioContext && navigator.mediaDevices);
  }
  function autoTier() {
    var n = navigator, ua = n.userAgent || "",
      ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && (n.maxTouchPoints || 0) > 1),
      mob = n.userAgentData ? n.userAgentData.mobile : /Android|Mobile/i.test(ua);
    return (typeof n.deviceMemory === "number" && n.deviceMemory < 4) || ios || (mob && !("gpu" in n)) ? "lite" : "full";
  }
  function tier() { var t = lsg("mtilT"); return t === "full" || t === "lite" ? t : autoTier(); }
  function setTier(t) { lss("mtilT", t); }
  function pref() { return lsg("mteng") === "tilawa" ? "tilawa" : "browser"; }
  function setPref(p) { lss("mteng", p); }
  /* مفاتيح «تم التنزيل» (متزامنة): تُكتب بعد نجاح التنزيل وتُمسح عند الحذف */
  function okTiers() { return (lsg("mtilOK") || "").split(",").filter(Boolean); }
  function isReady(t) { return okTiers().indexOf(t || tier()) >= 0 && lsg("mtilRt") === "2" && !!lsg("mtilRtU"); }
  /* هل يُستعمل محرك التلاوة الآن؟ إن اختاره المستخدم، أو انقطع الإنترنت وهو منزَّل */
  function shouldUse() { return supported() && (pref() === "tilawa" || (!navigator.onLine && isReady())); }

  /* ===== تحميل المكتبة عند الحاجة ===== */
  function script(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement("script"); s.src = src; s.onload = res;
      s.onerror = function () { rej(new Error("تعذّر تحميل " + src.split("?")[0].split("/").pop())); };
      document.head.appendChild(s);
    });
  }
  /* مشغّل ONNX يُقرأ من مخزن التطبيق نفسه إن وُجد، فلا يعتمد على sw.js ولا على الإنترنت */
  function ortFromCache() {
    return caches.open(RCACHE).then(function (c) { return c.match(ORT); }).then(function (r) { return r ? r.text() : null; }).catch(function () { return null; }).then(function (t) {
      if (!t) return false;
      var s = document.createElement("script"); s.textContent = t; document.head.appendChild(s); return !!G.ort;
    });
  }
  function lib() {
    if (G.TilawaWeb && G.ort) return Promise.resolve();
    var p = G.ort ? Promise.resolve() : ortFromCache().then(function (ok) { return ok ? 0 : script(ORT); });
    return p.then(function () { return G.TilawaWeb ? 0 : script(ENGINE); });
  }
  /* ملفا التشغيل (mjs + wasm) من المخزن إلى روابط blob محلية، ويُمرَّران للمحرك بدل tilawa.dev */
  var RTB = null;
  function rtPaths() {
    if (RTB) return Promise.resolve(RTB);
    var u; try { u = JSON.parse(lsg("mtilRtU") || "null"); } catch (e) {}
    if (!u || !u.mjs || !u.wasm) return Promise.resolve(null);
    function blob(url, type) {
      return caches.open(RCACHE).then(function (c) { return c.match(url); }).then(function (r) { if (!r) throw 0; return r.arrayBuffer(); })
        .then(function (b) { return URL.createObjectURL(new Blob([b], { type: type })); });
    }
    return Promise.all([blob(u.mjs, "text/javascript"), blob(u.wasm, "application/wasm")]).then(function (a) { return (RTB = { mjs: a[0], wasm: a[1] }); }, function () { return null; });
  }

  /* ===== نص المرجع (٥ م.ب): يُحفظ في نفس مخزن النموذج، فلا يُطلب من الشبكة بعد أول مرة ===== */
  var REF = null, REFN = {};
  function getRef() {
    if (REF) return Promise.resolve(REF);
    var st = G.TilawaWeb.cacheStorage(MCACHE);
    return st.get(REFKEY).then(function (b) {
      if (b && b.length === REFBYTES) return b;
      return fetch(BASE + REFKEY).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.arrayBuffer(); }).then(function (ab) {
        var u = new Uint8Array(ab); if (u.length !== REFBYTES) throw new Error("ملف النص ناقص");
        return st.put(REFKEY, u).then(function () { return u; });
      });
    }).then(function (b) {
      REF = JSON.parse(new TextDecoder().decode(b));
      REF.ayahs.forEach(function (x) { REFN[x.s + ":" + x.a] = x.w.length; });
      return REF;
    });
  }
  function words(s, a) { return REFN[s + ":" + a] || 0; }

  /* ===== تحميل المحرك (النموذج + المشغّل) ===== */
  var inst = null, instTier = "", loading = null, loadingTier = "";
  function load(t, onP) {
    t = t || tier();
    if (inst && instTier === t) return Promise.resolve(inst);
    if (loading && loadingTier === t) return loading;
    loadingTier = t;
    loading = lib().then(function () { return Promise.all([getRef(), rtPaths()]); }).then(function (a) {
      var old = inst ? inst.dispose().catch(function () {}) : Promise.resolve(); inst = null;
      var o = { tier: t, reference: a[0], onProgress: onP || function () {} }; if (a[1]) o.wasmPaths = a[1];
      return old.then(function () { return G.TilawaWeb.createTilawa(o); });
    }).then(function (x) { inst = x; instTier = t; loading = null; return x; }, function (e) { loading = null; throw e; });
    return loading;
  }
  function release() { var x = inst; inst = null; instTier = ""; return x ? x.dispose().catch(function () {}) : Promise.resolve(); }

  /* ملفات المشغّل التي طلبها المحرك أثناء التحميل (mjs وwasm) مع سكربت ort: نحفظها في "mtilawa-v1" ونسجّل روابطها */
  function prime() {
    var seen = [], known = null;
    try { known = JSON.parse(lsg("mtilRtU") || "null"); } catch (e) {}
    performance.getEntriesByType("resource").forEach(function (e) { if (/tilawa\.dev\/v1\/runtime\//.test(e.name) && seen.indexOf(e.name) < 0) seen.push(e.name); });
    var mjs = seen.filter(function (u) { return /\.mjs(\?|$)/.test(u); }).pop() || (known && known.mjs),
        wasm = seen.filter(function (u) { return /\.wasm(\?|$)/.test(u); }).pop() || (known && known.wasm);
    if (!mjs || !wasm) return Promise.reject(new Error("لم يُحمَّل مشغّل النموذج"));
    return caches.open(RCACHE).then(function (c) {
      return Promise.all([ORT, mjs, wasm].map(function (u) {
        return c.match(u).then(function (m) { return m || fetch(u, { mode: "cors" }).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status + " " + u.split("/").pop()); return c.put(u, r); }); });
      }));
    }).then(function () { lss("mtilRtU", JSON.stringify({ mjs: mjs, wasm: wasm })); lss("mtilRt", "2"); });
  }

  /* حالة الملفات المحفوظة فعلًا (للواجهة) */
  function info() {
    if (!G.caches) return Promise.resolve({ full: false, lite: false, ref: false });
    return caches.open(MCACHE).then(function (c) { return c.keys(); }).then(function (ks) {
      var p = ks.map(function (r) { return new URL(r.url).pathname.slice(1); });
      return { full: p.indexOf(MODELS.full.key) >= 0, lite: p.indexOf(MODELS.lite.key) >= 0, ref: p.indexOf(REFKEY) >= 0 };
    }).catch(function () { return { full: false, lite: false, ref: false }; });
  }
  function download(onP) {
    var t = tier();
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
    return load(t, onP).then(prime).then(function () {
      var ok = okTiers(); if (ok.indexOf(t) < 0) ok.push(t); lss("mtilOK", ok.join(","));
      setPref("tilawa"); return release();
    });
  }
  function remove() {
    return release().then(function () { return Promise.all([caches.delete(MCACHE), caches.delete(RCACHE)]); }).then(function () {
      REF = null; REFN = {}; RTB = null; lss("mtilOK", null); lss("mtilRt", null); lss("mtilRtU", null); setPref("browser");
    });
  }

  /* ===== الميكروفون: يُجهَّز داخل نقرة المستخدم نفسها (سياسة تشغيل الصوت في المتصفحات) ===== */
  function MicError(reason, msg, cause) { var e = new Error(msg); e.reason = reason; e.cause = cause; return e; }
  function prepareMic() {
    var md = navigator.mediaDevices;
    if (!md || !md.getUserMedia) throw MicError(G.isSecureContext === false ? "insecure-context" : "unavailable", "لا يتوفر الميكروفون");
    var C = G.AudioContext || G.webkitAudioContext, ctx = new C(), done = false;
    try { ctx.resume().catch(function () {}); } catch (e) {}
    var stream = md.getUserMedia({ audio: { channelCount: 1, echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).catch(function (e) {
      var n = e && e.name;
      throw MicError(n === "NotAllowedError" || n === "PermissionDeniedError" || n === "SecurityError" ? "denied" : "unavailable", String(e && e.message || e), e);
    });
    stream.catch(function () {});
    return {
      context: ctx, stream: stream,
      release: function () { if (done) return; done = true; stream.then(function (s) { s.getTracks().forEach(function (t) { t.stop(); }); }, function () {}); try { ctx.close().catch(function () {}); } catch (e) {} }
    };
  }

  /* ===== جلسة تلاوة حرة: يحدّد المحرك موضع القارئ في أي مكان من المصحف ===== */
  function start(o) {
    return load(tier(), o.onProgress).then(function (T) {
      var ses = o.passage ? T.startMemorization(o.passage) : T.startFreeRecitation(), un = ses.subscribe(o.onEvent);   /* الاختبار يحدّد الآيات، والتسميع الحر يحدّد الموضع بنفسه */
      return T.listen(ses, { prepared: o.prepared, onError: o.onError || function () {} }).then(function (m) {
        return { stop: function () { return m.stop().catch(function () {}).then(function () { try { un(); ses.dispose(); } catch (e) {} }); } };
      }, function (e) { try { un(); ses.dispose(); } catch (x) {} throw e; });
    });
  }

  /* تجهيز المحرك مسبقًا (دون ميكروفون) ليبدأ الإصغاء فور الحاجة */
  function warm() { if (!shouldUse()) return; load(tier()).catch(function () {}); }
  G.MTilawa = { warm: warm, supported: supported, shouldUse: shouldUse, isReady: isReady, prepareMic: prepareMic, start: start, words: words, info: info, download: download, remove: remove, pref: pref, setPref: setPref, tier: tier, setTier: setTier, MODELS: MODELS };

  /* ===== قسم «محرك التسميع» في الإعدادات ===== */
  function ui() {
    var sec = $("tilSec"); if (!sec || sec._t) return; sec._t = 1;
    if (!supported()) return;       /* متصفح قديم: يبقى القسم مخفيًّا ويستمر التعرّف الصوتي القديم */
    sec.hidden = false;
    var busy = false, eng = $("tilEng"), tr = $("tilTier"), bar = $("tilBar"), btn = $("tilBtn"), del = $("tilDel"), stt = $("tilState"), msg = $("tilMsg");
    function say(t, good) { msg.textContent = t || ""; msg.classList.toggle("hide", !t); msg.classList.toggle("ok", !!good); }
    function seg(box, attr, val) { [].forEach.call(box.children, function (b) { b.setAttribute("aria-pressed", b.dataset[attr] === val); }); }
    function paint() {
      seg(eng, "e", pref()); seg(tr, "t", tier());
      info().then(function (i) {
        var t = tier(), have = i[t] && i.ref && isReady(t), any = i.full || i.lite;
        stt.textContent = have ? "✓ المحرك محفوظ على جهازك (" + (t === "full" ? "الكامل" : "الخفيف") + ")، ويعمل التسميع دون إنترنت." : "غير منزَّل بعد: يلزم تنزيله مرة واحدة ليعمل دون إنترنت.";
        if (!busy) { btn.disabled = have; btn.textContent = have ? "المحرك جاهز ✓" : "تنزيل المحرك للعمل دون إنترنت (نحو " + AR(MODELS[t].mb + 10) + " م.ب)"; }
        del.hidden = !any;
        if (!busy) bar.style.width = have ? "100%" : "0%";
      });
    }
    [].forEach.call(eng.children, function (b) { b.onclick = function () { if (busy) return; setPref(b.dataset.e); say(""); paint(); }; });
    [].forEach.call(tr.children, function (b) { b.onclick = function () { if (busy) return; setTier(b.dataset.t); say(""); paint(); }; });
    btn.onclick = function () {
      if (busy) return;
      if (!navigator.onLine) return say("يلزم اتصال بالإنترنت للتنزيل. استخدم شبكة واي فاي إن أمكن.");
      busy = true; say(""); btn.disabled = true; btn.textContent = "جارٍ التنزيل… لا تُغلق التطبيق"; bar.style.width = "2%";
      download(function (p) {
        var f = p.stage === "model" ? .05 + p.fraction * .85 : p.stage === "warmup" ? .9 + p.fraction * .1 : .05;
        bar.style.width = Math.round(f * 100) + "%";
        stt.textContent = p.stage === "model" ? "تنزيل النموذج " + AR(Math.round(p.fraction * 100)) + "٪" : p.stage === "warmup" ? "تجهيز المحرك…" : "تحميل…";
      }).then(function () { say("تم التنزيل. صار التسميع يعمل دون إنترنت.", true); }, function (e) {
        say("تعذّر التنزيل: " + String((e && e.cause && e.cause.message) || (e && e.message) || e) + ". تأكد من الاتصال وأعد المحاولة.");
      }).then(function () { busy = false; paint(); });
    };
    del.onclick = function () {
      if (busy) return;
      if (G.confirm && !G.confirm("حذف المحرك من الجهاز؟ لن يعمل التسميع دون إنترنت حتى تنزّله من جديد.")) return;
      busy = true; remove().then(function () { say("تم حذف المحرك.", true); }, function () { say("تعذّر الحذف."); }).then(function () { busy = false; paint(); });
    };
    $("setBtn") && $("setBtn").addEventListener("click", paint);
    $("setBtn2") && $("setBtn2").addEventListener("click", paint);
    paint();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ui); else ui();
})(typeof window !== "undefined" ? window : globalThis);

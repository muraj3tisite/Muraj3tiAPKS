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
  /* الافتراضي: محرك التلاوة. ولا يُستعمل تعرّف المتصفح إلا إن اختاره المستخدم (مفتاح جديد، فلا يرث اختيارًا قديمًا) */
  var VER = 5;
  function pref() { return lsg("mteng2") === "browser" ? "browser" : "tilawa"; }
  function setPref(p) { lss("mteng2", p); }
  /* مفاتيح «تم التنزيل» (متزامنة): تُكتب بعد نجاح التنزيل وتُمسح عند الحذف */
  function okTiers() { return (lsg("mtilOK") || "").split(",").filter(Boolean); }
  function isReady(t) { return okTiers().indexOf(t || tier()) >= 0 && lsg("mtilRt") === "3" && !!rtRec(); }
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
  /* ملفا التشغيل (mjs + wasm) لكل نوع تشغيل: gpu (WebGPU، الأسرع) وcpu (wasm). يُحفظان عند التنزيل ويُقرآن من المخزن بروابط blob،
     فيعمل المحرك بنفس السرعة دون إنترنت. */
  function rtRec() { var u; try { u = JSON.parse(lsg("mtilRtU") || "null"); } catch (e) {} return u && ((u.gpu && u.gpu.mjs) || (u.cpu && u.cpu.mjs)) ? u : null; }
  var RTB = {}, forceNet = false;
  function rtPair(kind) {
    if (RTB[kind]) return Promise.resolve(RTB[kind]);
    var u = rtRec(), r = u && u[kind]; if (!r || !r.mjs || !r.wasm) return Promise.resolve(null);
    function blob(url, type) {
      return caches.open(RCACHE).then(function (c) { return c.match(url); }).then(function (x) { if (!x) throw 0; return x.arrayBuffer(); })
        .then(function (b) { return URL.createObjectURL(new Blob([b], { type: type })); });
    }
    return Promise.all([blob(r.mjs, "text/javascript"), blob(r.wasm, "application/wasm")]).then(function (a) { return (RTB[kind] = { mjs: a[0], wasm: a[1] }); }, function () { return null; });
  }
  function hasGpu() { return !!(navigator && "gpu" in navigator); }

  /* ===== تحميل المحرك (النموذج + المشغّل) ===== */
  var inst = null, instTier = "", loading = null, loadingTier = "";
  function mk(t, ref, onP, kind) {
    var o = { tier: t, reference: ref, onProgress: onP || function () {} };
    if (kind) { o.providers = [kind === "gpu" ? "webgpu" : "wasm"]; }
    return o;
  }
  /* kind: gpu | cpu | null (الإعداد الافتراضي من الشبكة، عند أول تنزيل) */
  function create(t, ref, onP, kind) {
    var o = mk(t, ref, onP, kind);
    if (!kind) return G.TilawaWeb.createTilawa(o);
    return rtPair(kind).then(function (pr) { if (!pr) throw new Error("ملفات التشغيل غير محفوظة"); o.wasmPaths = pr; return G.TilawaWeb.createTilawa(o); });
  }
  function load(t, onP) {
    t = t || tier();
    if (inst && instTier === t) return Promise.resolve(inst);
    if (loading && loadingTier === t) return loading;
    loadingTier = t;
    loading = lib().then(getRef).then(function (ref) {
      var old = inst ? inst.dispose().catch(function () {}) : Promise.resolve(); inst = null;
      return old.then(function () {
        var rec = forceNet ? null : rtRec(), seq = [];
        if (!rec) return create(t, ref, onP, null);
        if (hasGpu() && rec.gpu) seq.push("gpu"); if (rec.cpu) seq.push("cpu");
        if (!seq.length) return create(t, ref, onP, null);
        var step = function (i) { return create(t, ref, onP, seq[i]).catch(function (e) { if (i + 1 < seq.length) return step(i + 1); throw e; }); };
        return step(0);       /* WebGPU أولًا، فإن تعذّر فـ wasm */
      });
    }).then(function (x) { inst = x; instTier = t; loading = null; return x; }, function (e) { loading = null; throw e; });
    return loading;
  }
  /* تحميل بنوع تشغيل محدد من الشبكة (لتنزيل ملفات النوع الثاني) */
  function loadForced(t, providers, onP) {
    return lib().then(getRef).then(function (ref) {
      var old = inst ? inst.dispose().catch(function () {}) : Promise.resolve(); inst = null;
      return old.then(function () { var o = mk(t, ref, onP, null); o.providers = providers; return G.TilawaWeb.createTilawa(o); });
    }).then(function (x) { inst = x; instTier = t; return x; });
  }
  function release() { var x = inst; inst = null; instTier = ""; return x ? x.dispose().catch(function () {}) : Promise.resolve(); }

  /* ملفات المشغّل التي طلبها المحرك أثناء تحميل نوع تشغيل (mjs وwasm) مع سكربت ort: نحفظها في "mtilawa-v1" */
  function pairFrom(n0) {
    var seen = [];
    performance.getEntriesByType("resource").slice(n0).forEach(function (e) { if (/tilawa\.dev\/v1\/runtime\//.test(e.name) && seen.indexOf(e.name) < 0) seen.push(e.name); });
    var mjs = seen.filter(function (u) { return /\.mjs(\?|$)/.test(u); }).pop(), wasm = seen.filter(function (u) { return /\.wasm(\?|$)/.test(u); }).pop();
    return mjs && wasm ? { mjs: mjs, wasm: wasm } : null;
  }
  function backendKind(x) { try { return /gpu/i.test(String(x.capabilities && x.capabilities.backend)) ? "gpu" : "cpu"; } catch (e) { return "cpu"; } }
  function prime(rec) {
    if (!rec || !(rec.gpu || rec.cpu)) return Promise.reject(new Error("لم يُحمَّل مشغّل النموذج"));
    var urls = [ORT]; ["gpu", "cpu"].forEach(function (k) { if (rec[k]) urls.push(rec[k].mjs, rec[k].wasm); });
    return caches.open(RCACHE).then(function (c) {
      return Promise.all(urls.map(function (u) {
        return c.match(u).then(function (m) { return m || fetch(u, { mode: "cors" }).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status + " " + u.split("/").pop()); return c.put(u, r); }); });
      }));
    }).then(function () { RTB = {}; lss("mtilRtU", JSON.stringify(rec)); lss("mtilRt", "3"); });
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
    var t = tier(), rec = {}, n0, prev = rtRec();
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
    forceNet = true; n0 = performance.getEntriesByType("resource").length;
    return load(t, onP).then(function (x) {
      var k = backendKind(x), pr = pairFrom(n0);
      if (pr) rec[k] = pr; else if (prev && prev[k]) rec[k] = prev[k];
      if (k === "gpu") {                              /* احتياط: ملفات wasm أيضًا، لو تعذّر WebGPU لاحقًا */
        var n1 = performance.getEntriesByType("resource").length;
        return loadForced(t, ["wasm"], onP).then(function () { var p2 = pairFrom(n1); if (p2) rec.cpu = p2; else if (prev && prev.cpu) rec.cpu = prev.cpu; }, function () { if (prev && prev.cpu) rec.cpu = prev.cpu; });
      }
    }).then(function () { return prime(rec); }).then(function () {
      var ok = okTiers(); if (ok.indexOf(t) < 0) ok.push(t); lss("mtilOK", ok.join(","));
      forceNet = false; return release();
    }, function (e) { forceNet = false; throw e; });
  }
  function remove() {
    return release().then(function () { return Promise.all([caches.delete(MCACHE), caches.delete(RCACHE)]); }).then(function () {
      REF = null; REFN = {}; RTB = {}; lss("mtilOK", null); lss("mtilRt", null); lss("mtilRtU", null); setPref("tilawa");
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
      var po = { confirm: { after: "delay", ms: 1500 } },   /* تأكيد الخطأ بعد ١٫٥ ثانية بدل ٢٫٥ لتظهر العلامة أسرع */
        ses = o.passage ? T.startMemorization(o.passage, po) : T.startFreeRecitation(po), un = ses.subscribe(o.onEvent);   /* الاختبار يحدّد الآيات، والتسميع الحر يحدّد الموضع بنفسه */
      return T.listen(ses, { prepared: o.prepared, onError: o.onError || function () {} }).then(function (m) {
        return { stop: function () { return m.stop().catch(function () {}).then(function () { try { un(); ses.dispose(); } catch (e) {} }); } };
      }, function (e) { try { un(); ses.dispose(); } catch (x) {} throw e; });
    });
  }

  /* تجهيز المحرك مسبقًا (دون ميكروفون) ليبدأ الإصغاء فور الحاجة */
  function warm() { if (!shouldUse() || !supported()) return; load(tier()).catch(function () {}); }
  /* نجهّز المحرك مبكرًا (وقت خمول الصفحة) ليبدأ التسميع فورًا */
  function idleWarm() {
    var f = function () {
      if (!supported()) return;
      info().then(function (i) {
        var t = tier();
        /* النموذج محفوظ من تنزيل سابق لكن ملفات التشغيل ناقصة: نكمل التنزيل بصمت (صغير) ثم نجهّز المحرك */
        if (navigator.onLine && i[t] && i.ref && !isReady(t)) { return download().then(warm, warm); }
        warm();
      });
    };
    if (G.requestIdleCallback) G.requestIdleCallback(f, { timeout: 4000 }); else setTimeout(f, 2500);
  }

  /* ===== فحص المحرك: يختبر كل خطوة ويكتب النتيجة، لتعرف أين يتعطل بالضبط ===== */
  function diagnose(log) {
    var t0 = Date.now();
    function L(ok, msg) { log((ok === null ? "• " : ok ? "✓ " : "✗ ") + msg); }
    function step(name, fn) {
      return Promise.resolve().then(fn).then(function (r) { L(true, name + (r ? ": " + r : "")); return true; }, function (e) { L(false, name + ": " + String((e && (e.cause && e.cause.message || e.message)) || e)); return false; });
    }
    var sw = navigator.serviceWorker;
    L(null, "الصفحة: " + location.protocol + "//" + location.host + " · آمنة=" + !!G.isSecureContext + " · متصل=" + navigator.onLine);
    L(null, "مفاتيح: محرك=" + pref() + " · حجم=" + tier() + " · منزَّل=" + (lsg("mtilOK") || "لا") + " · مشغّل=" + (lsg("mtilRt") || "لا") + " · مسارات=" + (lsg("mtilRtU") ? "نعم" : "لا"));
    L(null, "ملفات الصفحة: " + [].map.call(document.scripts, function (x) { return x.src ? x.src.split("/").pop() : ""; }).filter(function (x) { return /tilawa|musammi|mushafi|ikhtibar/.test(x); }).join(" ، "));
    L(sw && sw.controller ? true : false, "العامل الخلفي sw.js " + (sw && sw.controller ? "يتحكم بالصفحة" : "لا يتحكم بالصفحة (افتح التطبيق مرة أخرى)"));
    L(!!G.WebAssembly, "WebAssembly"); L(!!(G.AudioContext && G.AudioWorklet !== undefined || (G.AudioContext && G.AudioContext.prototype.audioWorklet !== undefined) || G.webkitAudioContext), "الصوت");
    return step("مخزن النموذج", function () {
      return info().then(function (i) { if (!(i.full || i.lite)) throw new Error("لا نموذج محفوظ"); return "كامل=" + i.full + " خفيف=" + i.lite + " نص=" + i.ref; });
    }).then(function () {
      return step("مخزن المشغّل", function () {
        return caches.open(RCACHE).then(function (c) { return c.keys(); }).then(function (k) { if (!k.length) throw new Error("فارغ"); return k.map(function (r) { return r.url.split("/").pop(); }).join(" ، "); });
      });
    }).then(function () {
      return step("ملفات التطبيق من الذاكرة", function () {
        return Promise.all(["tilawa-engine.js?v=1", "data/quran-text.json"].map(function (u) { return caches.match(u).then(function (m) { return u.split("?")[0] + "=" + (m ? "نعم" : "لا"); }); })).then(function (a) { return a.join(" ، "); });
      });
    }).then(function () {
      return step("تحميل المكتبة (ort + المحرك)", function () { return lib().then(function () { return "ort " + (G.ort && G.ort.env && G.ort.env.versions && G.ort.env.versions.web || "؟"); }); });
    }).then(function (ok) {
      if (!ok) return;
      return step("نص المرجع", function () { return getRef().then(function () { return Object.keys(REFN).length + " آية"; }); }).then(function () {
        return step("مسارات المشغّل", function () { var r = rtRec(); return r ? "محفوظ: " + ["gpu", "cpu"].filter(function (k) { return r[k]; }).join(" + ") + (hasGpu() ? " (WebGPU متاح)" : " (بلا WebGPU)") : "غير محفوظ: يُحمَّل من الإنترنت"; });
      }).then(function () {
        return step("تشغيل المحرك (" + tier() + ")", function () { var s = Date.now(); return load(tier()).then(function (x) { return ((Date.now() - s) / 1000).toFixed(1) + " ث · " + (x.model && x.model.backend && x.model.backend.name || "ok"); }); });
      });
    }).then(function () {
      return step("الميكروفون", function () {
        var p = prepareMic(); return p.stream.then(function () { p.release(); return "مسموح"; }, function (e) { p.release(); throw e; });
      });
    }).then(function () { L(null, "انتهى الفحص في " + ((Date.now() - t0) / 1000).toFixed(1) + " ث"); });
  }
  G.MTilawa = { ver: VER, diagnose: diagnose, warm: warm, supported: supported, shouldUse: shouldUse, isReady: isReady, prepareMic: prepareMic, start: start, words: words, info: info, download: download, remove: remove, pref: pref, setPref: setPref, tier: tier, setTier: setTier, MODELS: MODELS };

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
        stt.textContent = (have ? "✓ المحرك محفوظ على جهازك (" + (t === "full" ? "الكامل" : "الخفيف") + ")، ويعمل التسميع دون إنترنت." : "غير منزَّل بعد: يلزم تنزيله مرة واحدة ليعمل دون إنترنت.") + " · إصدار " + AR(VER);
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
    var dg = $("tilDiag"), lg = $("tilLog");
    if (dg) dg.onclick = function () {
      if (busy) return; busy = true; dg.disabled = true; lg.hidden = false; lg.textContent = "";
      diagnose(function (m) { lg.textContent += m + "\n"; }).catch(function (e) { lg.textContent += "✗ " + e + "\n"; }).then(function () { busy = false; dg.disabled = false; paint(); });
    };
    $("setBtn") && $("setBtn").addEventListener("click", paint);
    $("setBtn2") && $("setBtn2").addEventListener("click", paint);
    paint();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { ui(); setTimeout(idleWarm, 2500); }); else { ui(); setTimeout(idleWarm, 2500); }
})(typeof window !== "undefined" ? window : globalThis);

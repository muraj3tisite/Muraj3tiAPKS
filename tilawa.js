/* محرك Tilawa: يتابع التلاوة كلمةً كلمة ويكشف الأخطاء على الجهاز نفسه.
   المكتبة @tilawa/core (MIT) في tilawa-engine.js، والنموذج v2 (CC BY 4.0) يُنزَّل من tilawa.dev أول مرة ويُحفظ في مخزن "tilawa-models". */
(function (G) {
  "use strict";
  var ORT = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.30.0/dist/ort.all.min.js", ENGINE = "tilawa-engine.js?v=2";
  var inst = null, loading = null;
  function supported() { return !!(G.WebAssembly && G.caches && (G.AudioContext || G.webkitAudioContext) && navigator.mediaDevices && navigator.mediaDevices.getUserMedia); }
  function script(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = function () { s.remove(); rej(new Error("تعذّر تحميل " + src)); };
      document.head.appendChild(s);
    });
  }
  /* onP(نسبة من ٠ إلى ١٠٠) أثناء تنزيل النموذج */
  function make(onP, proxy) {
    try { G.ort.env.wasm.proxy = !!proxy; } catch (e) {}
    return G.TilawaWeb.createTilawa({ onProgress: function (p) { if (onP && p.stage === "model") onP(Math.round(p.fraction * 100)); } });
  }
  /* الحساب في خيط خلفي (worker) فلا تعلق الواجهة؛ وإن تعذّر ذلك رجعنا للوضع العادي تلقائيًا */
  function create(onP) {
    return new Promise(function (res, rej) {
      var settled = false, tk = null;
      function fallback() { if (settled) return; settled = true; clearTimeout(tk); make(onP, false).then(res, rej); }
      function touch() { clearTimeout(tk); tk = setTimeout(fallback, 45000); }   /* لا يبدأ الرجوع للوضع العادي ما دام التنزيل يتقدّم */
      touch();
      make(function (pc) { touch(); if (onP) onP(pc); }, true).then(function (x) { if (settled) return; settled = true; clearTimeout(tk); res(x); }, fallback);
    });
  }
  /* onP(نسبة من ٠ إلى ١٠٠) أثناء تنزيل النموذج */
  function load(onP) {
    if (inst) return Promise.resolve(inst);
    if (loading) return loading;
    loading = (G.ort ? Promise.resolve() : script(ORT))
      .then(function () { return G.TilawaWeb ? 0 : script(ENGINE); })
      .then(function () { return create(onP); })
      .then(function (x) { inst = x; loading = null; return x; }, function (e) { loading = null; throw e; });
    return loading;
  }
  /* يُستدعى داخل نقرة المستخدم (يشترطه آيفون). يبقى الميكروفون مفتوحًا طوال الاختبار، ولا يُمرَّر الصوت إلا حين يُضبط sink */
  function openMic() {
    var C = G.AudioContext || G.webkitAudioContext, ctx = new C(), sink = null, closed = false, node = null, buf = [], len = 0, stream = null;
    ctx.resume().catch(function () {});
    var ready = navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function (s) {
      stream = s;
      if (closed) { s.getTracks().forEach(function (t) { t.stop(); }); return; }
      var url = URL.createObjectURL(new Blob(['registerProcessor("m-tap",class extends AudioWorkletProcessor{process(i){var c=i[0]&&i[0][0];if(c)this.port.postMessage(c.slice(0));return true}})'], { type: "text/javascript" }));
      return ctx.audioWorklet.addModule(url).then(function () {
        URL.revokeObjectURL(url);
        node = new AudioWorkletNode(ctx, "m-tap");
        node.port.onmessage = function (e) {
          if (!sink) { buf = []; len = 0; return; }
          buf.push(e.data); len += e.data.length;
          if (len < ctx.sampleRate / 10) return;                     /* دفعات من ١٠٠ مللي ثانية */
          var all = new Float32Array(len), o = 0; buf.forEach(function (b) { all.set(b, o); o += b.length; }); buf = []; len = 0;
          sink(all, ctx.sampleRate);
        };
        var mute = ctx.createGain(); mute.gain.value = 0;
        ctx.createMediaStreamSource(s).connect(node); node.connect(mute).connect(ctx.destination);
      });
    });
    ready.catch(function () {});
    return {
      ready: ready,
      listen: function (fn) { buf = []; len = 0; sink = fn; if (fn && ctx.state !== "running") ctx.resume().catch(function () {}); },
      close: function () { closed = true; sink = null; if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); ctx.close().catch(function () {}); }
    };
  }
  /* تنزيل المحرك وتجهيزه تلقائيًا في الخلفية فور فتح التطبيق، دون أي ظهور للمستخدم. */
  function prefetch() {
    if (inst || loading || !supported() || navigator.onLine === false) return;
    load().catch(function () {});
  }
  function auto() { setTimeout(prefetch, 800); }
  if (document.readyState === "complete") auto(); else G.addEventListener("load", auto);
  G.addEventListener("online", function () { setTimeout(prefetch, 500); });
  G.MTilawa = { supported: supported, load: load, openMic: openMic, prefetch: prefetch };
})(typeof window !== "undefined" ? window : globalThis);

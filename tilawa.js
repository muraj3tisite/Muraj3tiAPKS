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
  function load(onP) {
    if (inst) return Promise.resolve(inst);
    if (loading) return loading;
    loading = (G.ort ? Promise.resolve() : script(ORT))
      .then(function () { return G.TilawaWeb ? 0 : script(ENGINE); })
      .then(function () { return G.TilawaWeb.createTilawa({ onProgress: function (p) { if (onP && p.stage === "model") onP(Math.round(p.fraction * 100)); } }); })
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
  /* تنزيل المحرك تلقائيًا فور فتح التطبيق (مرة واحدة ثم يُحفظ). شريط صغير يبيّن التقدّم ويختفي عند الاكتمال. */
  function prefetch() {
    if (inst || loading || !supported() || navigator.onLine === false) return;
    var bar = null, t0 = Date.now(), AD = "\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669";
    function show(pc) {
      if (!bar) {
        bar = document.createElement("div"); bar.setAttribute("role", "status");
        bar.style.cssText = "position:fixed;z-index:99999;left:50%;transform:translateX(-50%);bottom:calc(14px + env(safe-area-inset-bottom,0px));background:rgba(11,31,74,.94);color:#f5b83d;border:1px solid rgba(245,184,61,.5);border-radius:999px;padding:7px 16px;font:600 13px Tajawal,system-ui,sans-serif;direction:rtl;box-shadow:0 4px 16px rgba(0,0,0,.35);pointer-events:none";
        document.body.appendChild(bar);
      }
      bar.textContent = "\u062C\u0627\u0631\u064D \u062A\u062C\u0647\u064A\u0632 \u0645\u062D\u0631\u0643 \u0627\u0644\u062A\u0633\u0645\u064A\u0639\u2026 " + String(pc).replace(/\d/g, function (d) { return AD[d]; }) + "\u066A";
    }
    function hide() { if (bar) { bar.remove(); bar = null; } }
    load(show).then(hide, hide);
  }
  function auto() { setTimeout(prefetch, 1200); }
  if (document.readyState === "complete") auto(); else G.addEventListener("load", auto);
  G.addEventListener("online", function () { setTimeout(prefetch, 500); });
  G.MTilawa = { supported: supported, load: load, openMic: openMic, prefetch: prefetch };
})(typeof window !== "undefined" ? window : globalThis);

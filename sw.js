/* غيّر رقم الإصدار عند كل تحديث تنشره: أي تغيير في هذا الملف يُظهر للمستخدمين رسالة «يتوفر تحديث» */
var VERSION = "1.39.0";
var CACHE = "murajaati-" + VERSION;
/* مخازن دائمة لا تُمسح عند تغيير الإصدار:
   FONTS: خطوط صفحات المصحف (نحو ٦٧ ميجا).  RUNTIME: ملفات تشغيل محرك التسميع (ONNX) ليعمل المحرك بلا إنترنت. */
var FONTS = "mfonts-v1";
var RUNTIME = "mruntime-v1";
/* ملفات تشغيل المحرك: tilawa.dev (ملفات wasm) و jsdelivr (ort.all.min.js بنسخة مثبّتة) */
var TW_RE = /^https:\/\/tilawa\.dev\/v\d+\/runtime\//;
var ORT_RE = /^https:\/\/cdn\.jsdelivr\.net\/npm\/onnxruntime-web@/;
function store(url) { return /\/fonts\/p\d+\.woff$/.test(url) ? FONTS : (TW_RE.test(url) || ORT_RE.test(url)) ? RUNTIME : CACHE; }
/* مواقع خارجية يحتاجها التطبيق ونخزّنها ليعمل دون إنترنت بعد أول فتح */
var EXT = ["fonts.googleapis.com", "fonts.gstatic.com", "cdnjs.cloudflare.com", "www.gstatic.com", "cdn.jsdelivr.net"];

/* كل ما يلزم لفتح التطبيق وتشغيله كاملًا بلا إنترنت (تُحمَّل مرة واحدة عند التثبيت) */
var CORE = ["./", "manifest.json", "device.js?v=2", "robot.js?v=5", "musammi.js?v=37", "tilawa.js?v=21", "tilawa-lite.js?v=3", "tilawa-engine.js?v=2", "ikhtibar.js?v=37", "mushafi.js?v=28", "icons.js?v=1", "emoji.js?v=3", "zad-stage.js?v=6", "data/zad/series.js?v=7", "zad-player.js?v=7", "zad-map.js?v=4", "img/zad/fahem.webp", "img/zad/logo-quran.webp", "img/zad/series-card.webp", "img/zad/logo-fahem.webp", "img/zad/sh/f00.webp", "img/zad/sh/f01.webp", "img/zad/sh/f02.webp", "img/zad/sh/f03.webp", "img/zad/sh/f04.webp", "img/zad/sh/f05.webp", "img/zad/sh/f06.webp", "img/zad/sh/f07.webp", "img/zad/sh/f08.webp", "img/zad/sh/f09.webp", "img/zad/sh/f10.webp", "img/zad/sh/f11.webp", "img/zad/sh/f12.webp", "img/zad/sh/f13.webp", "img/zad/sh/f14.webp", "img/zad/sh/f15.webp", "img/zad/sh/f16.webp", "img/zad/sh/f17.webp", "img/zad/sh/f18.webp", "img/zad/sh/f19.webp", "img/zad/sh/f20.webp", "img/zad/sh/f21.webp", "img/zad/sh/f22.webp", "img/zad/sh/f23.webp", "img/zad/sh/f24.webp", "img/zad/sh/f25.webp", "img/zad/sh/f26.webp", "img/zad/sh/f27.webp", "img/zad/sh/f28.webp", "img/zad/sh/f29.webp", "img/zad/sh/f30.webp", "img/zad/sh/f31.webp", "img/zad/sh/f32.webp", "img/zad/sh/f33.webp", "img/zad/sh/f34.webp", "img/zad/sh/f35.webp", "img/zad/sh/f36.webp", "img/zad/sh/f37.webp", "img/zad/sh/f38.webp", "img/zad/sh/f39.webp", "img/zad/sh/f40.webp", "img/zad/sh/f41.webp", "img/zad/sh/f42.webp", "img/zad/sh/f43.webp", "img/zad/sh/f44.webp", "img/zad/sh/f45.webp", "img/zad/sh/f46.webp", "img/zad/sh/f47.webp", "img/zad/sh/f48.webp", "img/zad/sh/f49.webp", "img/zad/sh/f50.webp", "img/zad/sh/f51.webp", "img/zad/sh/f52.webp", "img/zad/sh/f53.webp", "img/zad/sh/f54.webp", "img/zad/sh/f55.webp", "img/zad/sh/f56.webp", "img/zad/sh/f57.webp", "img/zad/sh/f58.webp", "img/zad/sh/f59.webp", "img/zad/sh/f60.webp", "img/zad/sh/f61.webp", "img/zad/sh/f62.webp", "img/zad/sh/f63.webp", "img/zad/sh/f64.webp", "img/zad/sh/f65.webp", "img/zad/sh/f66.webp", "img/zad/sh/f67.webp", "img/zad/sh/f68.webp", "img/zad/sh/f69.webp", "img/zad/sh/f70.webp", "img/zad/sh/f71.webp", "img/zad/sh/f72.webp", "img/zad/sh/f73.webp", "img/zad/sh/f74.webp", "img/zad/sh/f75.webp", "img/zad/sh/f76.webp", "img/zad/sh/f77.webp", "img/zad/sh/f78.webp", "img/zad/sh/f79.webp", "img/zad/sh/f80.webp", "img/zad/sh/f81.webp", "img/zad/sh/f82.webp", "img/zad/sh/f83.webp", "img/zad/sh/f84.webp", "img/zad/sh/f85.webp", "img/zad/sh/f86.webp", "img/zad/sh/f87.webp", "img/zad/sh/f88.webp", "img/zad/sh/f89.webp", "img/zad/sh/f90.webp", "img/zad/sh/f91.webp", "img/zad/sh/f92.webp", "img/zad/sh/f93.webp", "img/zad/sh/f94.webp", "img/zad/sh/f95.webp", "img/zad/sh/mouths.webp", "img/zad/sh/meta.json", "harvest.js?v=9", "guide.js?v=17", "dawud.js?v=2", "backup.js?v=2",
  "data/quran-text.json", "data/timings/haitham.json", "data/timings/husary.json", "data/timings/luhaidan.json", "data/timings/salman.json",
  "img/icon-192.png", "img/icon-512.png", "img/icon-maskable-512.png", "img/apple-touch-icon.png", "img/favicon-32.png", "img/og.jpg",
  "img/dawud/character.svg", "img/dawud/hand.svg",
  "img/guide/moeen.webp", "img/guide/moeen-hand.webp", "img/guide/bayan.webp", "img/guide/bayan-hand.webp", "img/guide/mazen.webp", "img/guide/mazen-hand.webp", "img/guide/rabee.webp", "img/guide/rabee-hand.webp",
  "img/family/family.webp?v=2", "img/family/moeen.webp", "img/family/bayan.webp", "img/family/mazen.webp", "img/family/rabee.webp",
  "img/reciters/haitham.webp?v=3", "img/reciters/husary.webp?v=3", "img/reciters/luhaidan.webp?v=3", "img/reciters/minshawi.webp?v=3", "img/reciters/salman.webp?v=3"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    /* cache:"reload" يتجاوز ذاكرة المتصفح فلا نحفظ نسخة قديمة */
    return Promise.all(CORE.map(function (u) { return c.add(new Request(u, { cache: "reload" })).catch(function () {}); }));
  }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    /* نحفظ مكتبة التشغيل من المخازن القديمة قبل حذفها فلا تضيع عند كل تحديث */
    caches.keys().then(function (ks) {
      return Promise.all(ks.filter(function (k) { return k.indexOf("murajaati-") === 0 && k !== CACHE; }).map(function (k) {
        return caches.open(k).then(function (c) {
          return c.keys().then(function (rs) {
            return Promise.all(rs.filter(function (q) { return ORT_RE.test(q.url) || TW_RE.test(q.url); }).map(function (q) {
              return c.match(q).then(function (res) { return res && caches.open(RUNTIME).then(function (rc) { return rc.put(q.url, res); }); });
            }));
          });
        }).catch(function () {});
      }));
    }).then(function () { return caches.keys(); }).then(function (ks) {
      /* يُحذف أيضًا ما خلّفه محرك التلاوة القديم لتحرير المساحة */
      return Promise.all(ks.filter(function (k) { return (k.indexOf("murajaati-") === 0 && k !== CACHE) || k === "mquran-v1" || k === "mext-v1" || k === "msafwa-v1"; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("message", function (e) {
  if (e.data && e.data.type === "SKIP_WAITING") self.skipWaiting();
});

function put(r, res, ext) {
  if (res && (res.status === 200 || (ext && res.status === 0))) {
    var cp = res.clone();
    caches.open(store(r.url)).then(function (c) { c.put(r, cp); }).catch(function () {});
  }
}

/* ملفات المحرك من tilawa.dev: الشبكة أولًا (السلوك المعتاد)، وتُحفظ نسخة ليعمل المحرك بلا إنترنت */
function runtimeNet(r) {
  return fetch(r).then(function (res) {
    if (res && res.status === 200) { var cp = res.clone(); caches.open(RUNTIME).then(function (c) { c.put(r.url, cp); }).catch(function () {}); }
    return res;
  }).catch(function () {
    return caches.open(RUNTIME).then(function (c) { return c.match(r.url); }).then(function (m) { return m || Response.error(); });
  });
}
/* ort.all.min.js: نسخة مثبّتة لا تتغيّر، فمن المخزن الدائم فورًا */
function ortFirst(r) {
  return caches.open(RUNTIME).then(function (c) {
    return c.match(r.url).then(function (m) {
      return m || caches.match(r).then(function (m2) { return m2 || fetch(r).then(function (res) { put(r, res, true); return res; }); });
    });
  });
}
/* الصفحة: من المخزن فورًا (يفتح التطبيق بلا انتظار الشبكة، وبلا إنترنت أيضًا) وتُحدَّث نسختها في الخلفية للمرة القادمة.
   مفتاح النسخة بلا استعلام (?...) ليُخدم أي رابط للتطبيق من الصفحة نفسها */
function navRes(e, r) {
  var u = new URL(r.url), key = (u.origin + u.pathname).replace(/index\.html$/, "");
  var net = fetch(r, { cache: "no-cache" }).then(function (res) {
    if (res && res.status === 200) { var cp = res.clone(); caches.open(CACHE).then(function (c) { c.put(key, cp); }).catch(function () {}); }
    return res;
  });
  e.waitUntil(net.catch(function () {}));
  return caches.open(CACHE).then(function (c) {
    return c.match(key).then(function (m) {
      return m || net.catch(function () { return c.match("./").then(function (x) { return x || Response.error(); }); });   /* صفحة غير محفوظة وبلا إنترنت: نفتح التطبيق */
    });
  });
}

self.addEventListener("fetch", function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== "GET") return;
  if (u.search.indexOf("probe=") >= 0) return;   /* فحص الاتصال: دائمًا للشبكة */
  if (r.headers.get("range")) return;   /* الصوت (تلاوة الاختبار وعبارة «أكمل») يُترك للشبكة: طلبات الصوت الجزئية لا تُخزَّن */
  var ext = u.origin !== location.origin;
  if (TW_RE.test(r.url)) { e.respondWith(runtimeNet(r)); return; }
  if (ORT_RE.test(r.url)) { e.respondWith(ortFirst(r)); return; }
  if (ext && EXT.indexOf(u.hostname) < 0) return;
  if (!ext && r.mode === "navigate") { e.respondWith(navRes(e, r)); return; }
  /* بقية الملفات: من الذاكرة فورًا، وتُحدَّث في الخلفية */
  e.respondWith(
    caches.match(r).then(function (m) {
      /* نص القرآن ثابت: من الذاكرة دون إعادة جلبه */
      if (m && !ext && /\/data\/quran-text\.json$/.test(u.pathname)) return m;
      var f = fetch(r).then(function (res) { put(r, res, ext); return res; }).catch(function () { return m || Response.error(); });
      return m || f;
    })
  );
});

/* ===== تذكير سورة الكهف يوم الجمعة =====
   إشعار النظام يُعرض عند فتح التطبيق يوم الجمعة (من الصفحة)، وكذلك من المزامنة الدورية في المتصفحات التي تدعمها
   (Chrome على أندرويد للتطبيق المثبّت). مرة واحدة في اليوم. */
var KAHF_BODY = "قال ﷺ: «مَنْ قَرَأَ سُورَةَ الْكَهْفِ يَوْمَ الْجُمُعَةِ أَضَاءَ لَهُ مِنَ النُّورِ مَا بَيْنَ الْجُمُعَتَيْنِ»\nرواه الحاكم والبيهقي وصححه الألباني";
self.addEventListener("periodicsync", function (e) {
  if (e.tag !== "kahf-friday") return;
  e.waitUntil((function () {
    var d = new Date(), day = d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
    if (d.getDay() !== 5) return Promise.resolve();
    return caches.open("mkahf-v1").then(function (c) {
      return c.match("last").then(function (m) { return m ? m.text() : ""; }).then(function (last) {
        if (last === day) return;
        return self.registration.showNotification("جمعة مباركة", { body: KAHF_BODY, tag: "kahf-friday", icon: "img/icon-192.png", data: { url: "./#kahf" } })
          .then(function () { return c.put("last", new Response(day)); })
          /* يبقى الإشعار خمس ثوانٍ ثم يُغلق */
          .then(function () { return new Promise(function (r) { setTimeout(r, 5000); }); })
          .then(function () { return self.registration.getNotifications({ tag: "kahf-friday" }); })
          .then(function (l) { l.forEach(function (n) { n.close(); }); });
      });
    });
  })());
});
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || "./#kahf";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) { if ("focus" in cs[i]) { cs[i].postMessage({ type: "OPEN_KAHF" }); return cs[i].focus(); } }
    return self.clients.openWindow ? self.clients.openWindow(url) : null;
  }));
});

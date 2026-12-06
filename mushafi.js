/* مصحفي — قراءة المصحف كاملًا على الشاشة، مع شريط إعدادات وبحث في الآيات.
   يعتمد على بيانات الصفحات المضمّنة في الصفحة (window.QV4) وخطوط fonts/pNNN.woff ونص data/quran-text.json للبحث.
   لا يكتب في التخزين إلا مفتاحين جديدين: mshf_set (الإعدادات) وmshf_pg (آخر صفحة)، ولا يمسّ أي مفتاح قائم. */
(function (G) {
  "use strict";
  var NODE = typeof module !== "undefined" && module.exports;
  var EN = !NODE && G.LANG === "en";
  var AD = "٠١٢٣٤٥٦٧٨٩";
  function num(n) { n = String(n); return EN ? n : n.replace(/\d/g, function (d) { return AD.charAt(+d); }); }

  var TX = {
    ar: { seg1: "قرآني", seg2: "مصحفي", back: "رجوع", search: "بحث", settings: "الإعدادات", juz: "الجزء", page: "صفحة", ayah: "آية",
      title: "المصحف", sTitle: "إعدادات المصحف", colors: "ألوان التجويد", bg: "خلفية الصفحة", paper: "ورقي", white: "أبيض", night: "ليلي", black: "أسود",
      view: "عرض الصفحة", full: "كاملة على الشاشة", scroll: "ملء العرض", info: "إظهار رأس الصفحة وتذييلها", awake: "إبقاء الشاشة مضيئة", reset: "إعادة الضبط", done: "تم",
      ph: "ابحث عن كلمة في القرآن…", res: "نتيجة", more: "عرض المزيد", none: "لا توجد نتائج", min: "اكتب حرفين على الأقل", prep: "جارٍ تجهيز البحث…",
      loadFail: "تعذّر تحميل نص القرآن للبحث. تحقق من الاتصال ثم أعد المحاولة.", fontFail: "تعذّر تحميل خط هذه الصفحة. تحقق من الاتصال.", retry: "إعادة المحاولة",
      surah: "السورة", juzSel: "الجزء", prev: "الصفحة السابقة", next: "الصفحة التالية", slider: "رقم الصفحة", close: "إغلاق",
      auto: "تلقائي", frame: "لون الإطار", size: "حجم الخط", lsp: "تباعد الأسطر", big: "كبير", mid: "متوسط", sml: "صغير", tight: "متقارب", norm: "عادي", loose: "متباعد", none: "بدون",
      green: "أخضر", gold: "ذهبي", blue: "أزرق", brown: "بني", cream: "ورقي", sand: "بيج", mint: "أخضر فاتح", gray: "رمادي",
      noteQ: "قرآني: للمراجعة والحفظ والتسميع، بألوان التجويد ومهامك اليومية.", noteM: "مصحفي: للقراءة فقط، صفحة كاملة على الشاشة مع بحث وإعدادات.",
      autoTurn: "قلب الصفحة تلقائيًا عند إنهاء القراءة", turning: "ننتقل إلى الصفحة التالية…", tilReady: "المحرك جاهز. اضغط الميكروفون للبدء.", mRead: "قراءة", mStudy: "حفظ", mReview: "مراجعة", mTasmee: "تسميع", today: "مهام اليوم", guide: "دليل التجويد", goto: "الانتقال إلى", hifzPos: "موضع حفظي", rvPos: "موضع مراجعتي", lastRead: "آخر قراءة", go: "اذهب", pageNo: "رقم الصفحة", rep: "التكرار", repAdd: "+١ تكرار", repHint: "كرّر الصفحة ٩ مرات للحفظ", repDone: "اكتملت ٩ تكرارات", ayah: "آية", robotDef: "المسمّع الآلي", micHintF: "اضغطي الميكروفون وسمّعي من حفظك",  showAll: "أظهر الكل", hideAll: "أخفِ الكل", nextAya: "الآية التالية", revealPage: "اكشف", okBtn: "بلا خطأ", badBtn: "أخطأت", lastTas: "آخر تسميع", tasOk: "بلا خطأ", tasBad: "بأخطاء", mic: "ابدأ", micStop: "إيقاف", from: "ابدأ من", anyPos: "اقرأ من أي موضع في الصفحة وسأتابعك من حيث تبدأ…", micHint: "اضغط الميكروفون وسمّع من حفظك", listening: "أسمعك… ", words: "كلمة", errs: "أخطاء", stopped: "تم الإيقاف", doneOk: "أحسنت! أتممت الصفحة بلا أخطاء ✓", doneErr: "أتممت الصفحة، وعدد الأخطاء: %n", noSR: "متصفحك لا يدعم التعرّف على الصوت. جرّب Chrome، أو استخدم التسميع اليدوي.", micDenied: "لم يُسمح باستخدام الميكروفون. فعّله من إعدادات المتصفح.", srErr: "تعذّر التعرّف على الصوت. تحقق من الإنترنت.", prepText: "جارٍ تجهيز النص…", textFail: "تعذّر تحميل نص القرآن اللازم للتسميع الآلي.", finStudy: "أنهيت حفظي", finReview: "أنهيت مراجعتي", finTasmee: "أنهيت تسميعي", finUndo: "إلغاء", yourSec: "هذا قسمك الحالي", optional: "اختياري", recorded: "سُجّل", dayDone: "وأنهيت يومك كاملًا 🎉", noPlan: "لم تضبط موضع حفظك بعد، فلا توجد مهام لليوم.", taskRead: "اقرأ", taskReview: "راجع", taskTasmee: "سمّع", taskAuto: "آلي", kahfSet: "تذكير سورة الكهف كل جمعة", kahfT: "جمعة مباركة", kahfH: "قال ﷺ: «مَنْ قَرَأَ سُورَةَ الْكَهْفِ يَوْمَ الْجُمُعَةِ أَضَاءَ لَهُ مِنَ النُّورِ مَا بَيْنَ الْجُمُعَتَيْنِ»", kahfSrc: "رواه الحاكم والبيهقي وصححه الألباني", kahfGo: "اقرأها الآن", kahfLater: "لاحقًا",
      navT: "الانتقال السريع", hizb: "الحزب", slide: "اسحب للقفز إلى صفحة", pgHint: "اكتب رقمًا من ١ إلى ٦٠٤", qRev: "مراجعة اليوم", qNew: "الحفظ الجديد", qNav: "انتقال وتصفية", qFoc: "وضع القراءة", focOff: "إنهاء وضع القراءة", focSet: "وضع القراءة (إخفاء المشتتات)",
      fAll: "الكل", fMem: "المحفوظ فقط", fRev: "مراجعة اليوم", fLate: "يحتاج مراجعة", fT: "تصفية", fClr: "إلغاء التصفية", fNote: "حدّد موضع حفظك أولًا لتعمل التصفية وألوان الحالات.", noMore: "لا توجد صفحات أخرى في هذه التصفية", lgT: "مفتاح الحالات", mapT: "خريطة المصحف (اضغط صفحة للانتقال)",
      stOk: "محفوظ متقن", stRev: "مراجعة اليوم", stNew: "حفظ جديد اليوم", stLate: "يحتاج مراجعة", stLateL: "يحتاج مراجعة / متأخر", stNone: "غير محفوظ بعد", stLateD: "متأخر %d", stFr: "مراجعة مركّزة", pgSt: "حالة الصفحة",
      dOk: "صفحة محفوظة ومتقنة، ولا مراجعة مستحقة عليها اليوم.", dLast: "آخر مراجعة مسجّلة قبل %d.", dRevT: "ضمن مراجعة اليوم ولم تُنجز بعد.", dRevD: "ضمن مراجعة اليوم وقد أنجزتها ✓", dNewT: "هي صفحة الحفظ الجديد لليوم.", dNewD: "حفظتها اليوم وسُجّلت ✓", dLateG: "مضى على آخر مراجعة لها أكثر من دورة المراجعة: متأخرة %d.", dLateT: "كان آخر تسميع لها بأخطاء.", dLateF: "أضفتها إلى المراجعة المركّزة.", dNone: "لم تُحفظ بعد في خطتك.", dFr: "وهي في المراجعة المركّزة.",
      aMark: "تحديد كمحفوظ", aFinNew: "أنهيت حفظها", aEdit: "تعديل موضع الحفظ", aStart: "ابدأ الحفظ الجديد من هنا", aFrAdd: "إضافة إلى مراجعة مركّزة", aFrDel: "إزالة من المراجعة المركّزة", aCnt: "عدّاد التكرار", aLog: "راجعتُها اليوم", aUnmark: "إلغاء تحديد الحفظ", aUnmarkQ: "إلغاء تحديد هذه الصفحة كمحفوظة؟", aNoPlan: "حدّد موضع حفظك أولًا من «اليوم ← تعديل موضع حفظي».",
      tMarked: "حُدّدت صفحة %p محفوظة", tUndo: "تراجع", tStart: "سيبدأ حفظك الجديد من صفحة %p", tFrAdd: "أُضيفت إلى المراجعة المركّزة", tFrDel: "أُزيلت من المراجعة المركّزة", tFrAuto: "أُزيلت من المراجعة المركّزة لنجاح تسميعها", tLog: "سُجّلت مراجعة صفحة %p اليوم", tUnm: "أُلغي تحديد صفحة %p", tSetup: "هذه الصفحة جاءت من تقدّم الحفظ، عدّلها من «تعديل موضع الحفظ».",
      cT: "عدّاد التكرار", cOf: "من ٣٠", cLeft: "باقٍ %n للوصول إلى ٩ (الحفظ)", cMem: "اكتمل حدّ الحفظ (٩)، تابع إلى ٣٠ للإتقان", cMast: "أتقنت الصفحة (٣٠) ✓", cPlus: "+١ تكرار", cMinus: "−١", cReset: "تصفير",
      kNew: "حفظ جديد", kRev: "مراجعة", kFree: "قراءة حرّة", planBtn: "خطة اليوم", pgW: "صفحة" },
    en: { seg1: "Quran", seg2: "My Mushaf", back: "Back", search: "Search", settings: "Settings", juz: "Juz", page: "Page", ayah: "Verse",
      title: "Mushaf", sTitle: "Mushaf settings", colors: "Tajweed colours", bg: "Page background", paper: "Paper", white: "White", night: "Night", black: "Black",
      view: "Page view", full: "Whole page", scroll: "Full width", info: "Show page header and footer", awake: "Keep screen on", reset: "Reset", done: "Done",
      ph: "Search a word in the Quran…", res: "results", more: "Show more", none: "No results", min: "Type at least two letters", prep: "Preparing search…",
      loadFail: "Could not load the Quran text for search. Check your connection and try again.", fontFail: "Could not load this page's font. Check your connection.", retry: "Retry",
      surah: "Surah", juzSel: "Juz", prev: "Previous page", next: "Next page", slider: "Page number", close: "Close",
      auto: "Auto", frame: "Frame colour", size: "Text size", lsp: "Line spacing", big: "Large", mid: "Medium", sml: "Small", tight: "Tight", norm: "Normal", loose: "Loose", none: "None",
      green: "Green", gold: "Gold", blue: "Blue", brown: "Brown", cream: "Cream", sand: "Sand", mint: "Mint", gray: "Gray",
      noteQ: "Qurani: for review, memorisation and recitation, with tajweed colours and your daily tasks.", noteM: "My Mushaf: for reading only, a full page on screen with search and settings.",
      autoTurn: "Turn the page automatically when I finish reading", turning: "Moving to the next page…", tilReady: "Engine ready. Tap the mic to start.", mRead: "Read", mStudy: "Memorize", mReview: "Review", mTasmee: "Recite", today: "Today's tasks", guide: "Tajweed guide", goto: "Go to", hifzPos: "My memorization spot", rvPos: "My review spot", lastRead: "Last read", go: "Go", pageNo: "Page number", rep: "Repetitions", repAdd: "+1 rep", repHint: "Repeat the page 9 times to memorize", repDone: "9 repetitions done", ayah: "Verse", robotDef: "Auto Reciter", micHintF: "Tap the mic and recite from memory",  showAll: "Show all", hideAll: "Hide all", nextAya: "Next verse", revealPage: "Reveal", okBtn: "No mistakes", badBtn: "Mistakes", lastTas: "Last recital", tasOk: "No mistakes", tasBad: "With mistakes", mic: "Start", micStop: "Stop", from: "Start from", anyPos: "Read from anywhere on the page and I will follow you from where you start…", micHint: "Tap the mic and recite from memory", listening: "Listening… ", words: "words", errs: "Mistakes", stopped: "Stopped", doneOk: "Well done! Page completed with no mistakes ✓", doneErr: "Page completed. Mistakes: %n", noSR: "Your browser does not support speech recognition. Try Chrome, or use manual recital.", micDenied: "Microphone access was denied. Enable it in browser settings.", srErr: "Speech recognition failed. Check your connection.", prepText: "Preparing text…", textFail: "Could not load the Quran text needed for auto recital.", finStudy: "I finished memorizing", finReview: "I finished reviewing", finTasmee: "I finished reciting", finUndo: "Undo", yourSec: "your current section", optional: "optional", recorded: "Recorded", dayDone: "and you finished your whole day 🎉", noPlan: "You have not set your memorization spot yet, so there are no tasks today.", taskRead: "Read", taskReview: "Review", taskTasmee: "Recite", taskAuto: "Auto", kahfSet: "Friday reminder for Surat Al-Kahf", kahfT: "Blessed Friday", kahfH: "The Prophet ﷺ said: whoever reads Surat Al-Kahf on Friday, a light will shine for him between the two Fridays.", kahfSrc: "Narrated by Al-Hakim and Al-Bayhaqi", kahfGo: "Read it now", kahfLater: "Later",
      navT: "Quick jump", hizb: "Hizb", slide: "Drag to jump to a page", pgHint: "Enter a number from 1 to 604", qRev: "Today's review", qNew: "New memorization", qNav: "Jump & filter", qFoc: "Reading mode", focOff: "Exit reading mode", focSet: "Reading mode (hide distractions)",
      fAll: "All", fMem: "Memorized only", fRev: "Today's review", fLate: "Needs review", fT: "Filter", fClr: "Clear filter", fNote: "Set your memorization first so filters and status colours work.", noMore: "No more pages in this filter", lgT: "Status key", mapT: "Mushaf map (tap a page to jump)",
      stOk: "Memorized & solid", stRev: "Review today", stNew: "New today", stLate: "Needs review", stLateL: "Needs review / overdue", stNone: "Not memorized yet", stLateD: "Overdue %d", stFr: "Focused review", pgSt: "Page status",
      dOk: "Memorized and solid; nothing due today.", dLast: "Last recorded review %d ago.", dRevT: "In today's review, not done yet.", dRevD: "In today's review, done ✓", dNewT: "This is today's new memorization page.", dNewD: "Memorized today and recorded ✓", dLateG: "More than a full review cycle has passed: overdue %d.", dLateT: "Your last recital had mistakes.", dLateF: "You added it to focused review.", dNone: "Not yet memorized in your plan.", dFr: "It is in focused review.",
      aMark: "Mark as memorized", aFinNew: "I finished memorizing it", aEdit: "Edit memorization spot", aStart: "Start new memorization here", aFrAdd: "Add to focused review", aFrDel: "Remove from focused review", aCnt: "Repetition counter", aLog: "I reviewed it today", aUnmark: "Unmark as memorized", aUnmarkQ: "Unmark this page as memorized?", aNoPlan: "Set your memorization first from Today → Edit my spot.",
      tMarked: "Page %p marked as memorized", tUndo: "Undo", tStart: "New memorization will start at page %p", tFrAdd: "Added to focused review", tFrDel: "Removed from focused review", tFrAuto: "Removed from focused review after a clean recital", tLog: "Review of page %p recorded", tUnm: "Page %p unmarked", tSetup: "This page came from your progress; change it via Edit memorization spot.",
      cT: "Repetition counter", cOf: "of 30", cLeft: "%n left to reach 9 (memorized)", cMem: "Memorization target (9) reached, continue to 30 for mastery", cMast: "Page mastered (30) ✓", cPlus: "+1 rep", cMinus: "−1", cReset: "Reset",
      kNew: "New memorization", kRev: "Review", kFree: "Free reading", planBtn: "Today's plan", pgW: "Page" }
  };
  var T = EN ? TX.en : TX.ar;

  /* ===== 1) منطق نقيّ: تطبيع النص، الفهرس، بناء الصفحة، البحث ===== */
  /* هيكل الكلمة للبحث: بلا تشكيل ولا ألف، فيتطابق «الرحمن» مع «ٱلرَّحۡمَٰنِ» و«الصلاة» مع «ٱلصَّلَوٰةَ» */
  function norm(s) {
    return String(s || "")
      .replace(/\u0648\u0670/g, "\u0627")
      .replace(/[\u0640\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
      .replace(/[\u0671\u0622\u0623\u0625]/g, "\u0627")
      .replace(/[\u0649\u06CC]/g, "\u064A").replace(/\u06A9/g, "\u0643")
      .replace(/\u0629/g, "\u0647").replace(/\u0624/g, "\u0648").replace(/\u0626/g, "\u064A").replace(/\u0621/g, "")
      .replace(/[^\u0621-\u064A ]/g, " ")
      .replace(/\u0627/g, "")
      .replace(/\s+/g, " ").trim();
  }
  function juzOf(p) { return Math.min(30, p < 22 ? 1 : Math.floor((p - 2) / 20) + 1); }
  function juzStart(j) { return j <= 1 ? 1 : 20 * j - 18; }

  function pageOfWord(X, w) {
    var ps = X.ps, lo = 0, hi = ps.length - 1, mid;
    while (lo < hi) { mid = (lo + hi + 1) >> 1; if (ps[mid] <= w) lo = mid; else hi = mid - 1; }
    return lo + 1;
  }
  function makeIndex(QV) {
    var n = QV.W.length, s = new Uint8Array(n), a = new Uint16Array(n), m = new Uint8Array(n), ps = [], id = 0, i, k, c, S = 1, A = 0, first = [], keys = {};
    for (i = 0; i < QV.AY.length; i++) {
      A++; if (A > QV.SU[S - 1]) { S++; A = 1; }
      c = QV.AY[i]; first.push(id); keys[S + ":" + A] = i;
      for (k = 0; k < c; k++) { s[id + k] = S; a[id + k] = A; }
      m[id + c - 1] = 1; id += c;
    }
    id = 0; QV.L.forEach(function (L) { ps.push(id); L.forEach(function (v) { if (v > 0) id += v; }); });
    var X = { s: s, a: a, m: m, ps: ps, first: first, keys: keys, spage: [0] };
    for (i = 1; i <= 114; i++) X.spage[i] = pageOfWord(X, first[keys[i + ":1"]]);
    return X;
  }
  function pageOfAyah(X, s, a) { var k = X.keys[s + ":" + a]; return k === undefined ? 1 : pageOfWord(X, X.first[k]); }
  function surahOfPage(X, pg) { for (var i = 114; i >= 1; i--) if (X.spage[i] <= pg) return i; return 1; }
  function surahName(QV, s) { return QV.NM[s - 1].replace(/^\u0633\u064F\u0648\u0631\u064E\u0629\u064F\s*/, ""); }

  /* الفاتحة وأول صفحة من البقرة: تُحذف الأسطر الفارغة حول المحتوى ليقع في منتصف الشاشة تمامًا */
  function rowsOf(QV, pg) {
    var L = QV.L[pg - 1]; if (pg > 2) return L;
    var a = 0, b = L.length; while (a < b && L[a] === 0) a++; while (b > a && L[b - 1] === 0) b--;
    return L.slice(a, b);
  }
  /* صفحة المصحف: أسطرها كما في المطبوع (15 موضعًا: سطر كلمات، أو فراغ، أو لوحة سورة، أو بسملة) */
  function pageHTML(QV, X, pg) {
    var L = rowsOf(QV, pg), id = X.ps[pg - 1], mxw = 0, h = "", i;
    L.forEach(function (v) { if (v > mxw) mxw = v; });
    L.forEach(function (v) {
      if (v === 0) { h += '<div class="mq-e"></div>'; return; }
      if (v === -1) { h += '<div class="mq-ban"><b>' + QV.NM[X.s[id] - 1] + "</b></div>"; return; }
      if (v === -2) { h += '<div class="mq-bsm">\u0628\u0650\u0633\u06E1\u0645\u0650 \u0671\u0644\u0644\u0651\u064E\u0647\u0650 \u0671\u0644\u0631\u0651\u064E\u062D\u06E1\u0645\u064E\u0670\u0646\u0650 \u0671\u0644\u0631\u0651\u064E\u062D\u0650\u064A\u0645\u0650</div>'; return; }
      var end = id + v, cur = "", row = "", last = end - 1,
        center = (pg < 3) || (X.m[last] && X.a[last] === QV.SU[X.s[last] - 1] && v <= mxw * 0.6);
      for (i = id; i < end; i++) {
        var key = X.s[i] + ":" + X.a[i];
        if (X.m[i]) {
          if (cur) { row += "</span>"; cur = ""; }
          row += '<span class="qw mq-n" role="img" aria-label="' + T.ayah + " " + num(X.a[i]) + '" data-a="' + key + '">' + QV.W[i] + "</span>";
          continue;
        }
        if (cur !== key) { if (cur) row += "</span>"; row += '<span class="aya-t" data-a="' + key + '">'; cur = key; }
        row += '<span class="qw">' + QV.W[i] + "</span>";
      }
      if (cur) row += "</span>";
      h += '<div class="mq-l' + (center ? " c" : "") + '">' + row + "</div>"; id = end;
    });
    return h;
  }

  /* فهرس البحث: كل آية بكلماتها الأصلية وهيكلها المطبَّع، مع إسقاط البسملة المدمجة في أول آية */
  function buildSearch(raw) {
    var recs = [];
    Object.keys(raw).forEach(function (k) {
      var p = k.split(":"), s = +p[0], a = +p[1]; if (!s || !a) return;
      var tk = String(raw[k] || "").trim().split(/\s+/).filter(Boolean);
      if (a === 1 && s !== 1 && s !== 9 && tk.length > 4 && norm(tk.slice(0, 4).join(" ")) === "بسم لله لرحمن لرحيم") tk = tk.slice(4);
      var parts = [], map = [], offs = [], lens = [], off = 0;
      tk.forEach(function (t, ix) { var n = norm(t); if (!n) return; parts.push(n); map.push(ix); offs.push(off); lens.push(n.length); off += n.length + 1; });
      recs.push({ s: s, a: a, tk: tk, j: parts.join(" "), map: map, offs: offs, lens: lens });
    });
    recs.sort(function (x, y) { return x.s - y.s || x.a - y.a; });
    return recs;
  }
  function search(recs, q) {
    var qn = norm(q); if (qn.length < 2) return null;
    var out = [], i, ix;
    for (i = 0; i < recs.length; i++) { ix = recs[i].j.indexOf(qn); if (ix >= 0) out.push({ r: recs[i], ix: ix }); }
    return { q: qn, list: out };
  }
  function hitTokens(h, qlen) {
    var r = h.r, set = {}, e = h.ix + qlen;
    r.map.forEach(function (tix, k) { var st = r.offs[k], en = st + r.lens[k]; if (st < e && en > h.ix) set[tix] = 1; });
    return set;
  }

  /* ===== التسميع الآلي: مطابقة ما يُسمع بكلمات الصفحة (منطق نقيّ، يُختبر خارج المتصفح) ===== */
  /* تشابه كلمتين مطبَّعتين: 1 = متطابقتان، 0 = مختلفتان تمامًا (مسافة ليفنشتاين) */
  function wsim(a, b) {
    if (a === b) return 1; if (!a || !b) return 0;
    var n = a.length, m = b.length, p = [], c, i, j, t;
    for (j = 0; j <= m; j++) p[j] = j;
    for (i = 1; i <= n; i++) {
      c = [i];
      for (j = 1; j <= m; j++) { t = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1; c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + t); }
      p = c;
    }
    return 1 - p[m] / Math.max(n, m);
  }
  function tokenize(s) { var n = norm(s); return n ? n.split(" ") : []; }
  var BSMN = "بسم لله لرحمن لرحيم";
  /* السور التي تبدأ بحروف مقطّعة: يقرؤها القارئ أسماءً (ألف لام ميم) فلا تُطابَق بحرفها */
  var MQS = { 2: 1, 3: 1, 7: 1, 10: 1, 11: 1, 12: 1, 13: 1, 14: 1, 15: 1, 19: 1, 20: 1, 26: 1, 27: 1, 28: 1, 29: 1, 30: 1, 31: 1, 32: 1, 36: 1, 38: 1, 40: 1, 41: 1, 42: 1, 43: 1, 44: 1, 45: 1, 46: 1, 50: 1, 68: 1 };
  var LETTER = {};
  ["الف", "لام", "ميم", "صاد", "را", "كاف", "ها", "يا", "عين", "طا", "سين", "حا", "قاف", "نون", "الم", "طه", "يس", "حم", "عسق", "كهيعص"].forEach(function (x) { LETTER[norm(x)] = 1; });

  /* كلمات صفحة المصحف بالترتيب (بلا علامات نهاية الآيات) مع هيكل كل كلمة من نص القرآن.
     إن اختلف عدد كلمات الآية في النص عن عدد رموزها في الخط، تُوزَّع بالنسبة وتُعلَّم «غامضة» فيُتسامح معها. */
  function buildE(QV, X, pg, tokOf) {
    var w0 = X.ps[pg - 1], w1 = pg < 604 ? X.ps[pg] : QV.W.length, E = [], i, s, a, key, k, cnt, off, tk, n, fz;
    for (i = w0; i < w1; i++) {
      if (X.m[i]) continue;
      s = X.s[i]; a = X.a[i]; key = s + ":" + a; k = X.keys[key]; cnt = QV.AY[k] - 1; off = i - X.first[k]; tk = tokOf && tokOf[key]; fz = false; n = "";
      if (tk && tk.length) {
        if (tk.length === cnt) n = tk[off]; else { n = tk[Math.min(tk.length - 1, Math.floor(off * tk.length / cnt))]; fz = true; }
      } else fz = true;
      E.push({ i: i, s: s, a: a, key: key, n: n || "", af: off === 0, fz: fz, mq: off === 0 && !!MQS[s] && (a === 1 || (s === 42 && a === 2)) });
    }
    return E;
  }

  /* المحرّك: يستقبل كلمات مسموعة ويقدّم مؤشّر الكلمة المتوقَّعة.
     feed(T, from, fin) يعالج T[from..] ويعيد {used: كم رمزًا استُهلك، ev: [{i, ok}]}.
     النتائج المؤقتة (fin=false) لا تُحاسَب على خطأ: يتوقف المحرّك عند أول كلمة غير محسومة وتُعاد دراستها مع النتيجة النهائية. */
  function Engine(E, o) { o = o || {}; this.E = E; this.p = o.start || 0; this.hi = this.p; this.err = 0; this.bad = {}; this.tol = o.tol || .75; this.done = this.p >= E.length; }
  /* إعادة القراءة: إن أعاد القارئ من موضع أقدم (كلمتان متتاليتان فأكثر تطابقان موضعًا سابقًا) رجع المؤشّر إليه ليصحّح ما أخطأ فيه.
     strong: دليل أقوى (٣ كلمات أو حروف كثيرة) يُقدَّم على تفسير «تخطّى كلمة». يُرجع موضع البداية أو -1 */
  Engine.prototype.back = function (T, j, fin, strong) {
    var E = this.E, tol = this.tol, p = Math.min(this.p, E.length), best = -1, bm = 0, q, m, len, cur, x;
    function ok(e, t) { return !!e && !!e.n && wsim(e.n, t) >= (e.fz ? tol - .12 : tol); }
    for (q = p - 1; q >= 0; q--) {
      m = 0; len = 0;
      while (m < 4 && q + m < E.length && j + m < T.length && ok(E[q + m], T[j + m])) { len += T[j + m].length; m++; }
      if (m >= 2 && (strong ? (m >= 3 || len >= 8) : len >= 6) && m > bm) { best = q; bm = m; }
    }
    if (best >= 0) return best;
    if (!strong && fin && j === T.length - 1 && p > 1 && T[j].length >= 3) {   /* كلمة أخيرة واحدة هي أول كلمة في الآية الجارية: بداية إعادة */
      cur = E[Math.min(p, E.length - 1)];
      for (q = p - 2; q >= 0; q--) { x = E[q]; if (x.af && x.key === cur.key && ok(x, T[j])) return q; }
    }
    return -1;
  };
  /* كل كلمة تُحاسَب وحدها: الخطأ يخصّ الكلمة المخطوءة فقط، وتصحيحها بإعادة قراءتها يزيل خطأها وحده.
     ev: [{i, ok}] وfix = true إن كانت كلمة مخطوءة أعادها القارئ صحيحة */
  Engine.prototype.feed = function (T, from, fin) {
    var E = this.E, ev = [], j = from, tol = this.tol, e, t, nx, nn, tl, conf, q, me = this;
    function good(i) { if (me.bad[i]) { delete me.bad[i]; me.err--; ev.push({ i: i, ok: true, fix: true }); } else ev.push({ i: i, ok: true }); }
    function wrong(i) { if (!me.bad[i]) { me.bad[i] = 1; me.err++; ev.push({ i: i, ok: false }); } }
    function miss(i) { if (me.p < me.hi && !me.bad[i]) good(i); else wrong(i); }   /* أثناء إعادة القراءة لا تُعاقَب كلمة سبق أن قُرئت صحيحة */
    function mv(n) { me.p += n; if (me.p > me.hi) me.hi = me.p; }
    while (j < T.length) {
      if (this.p >= E.length) { q = this.back(T, j, fin, false); if (q < 0) break; this.p = q; continue; }   /* بلغ الآخر: يبقى مستعدًّا لإعادة القراءة */
      e = E[this.p]; t = T[j]; tl = e.fz ? tol - .12 : tol; nx = E[this.p + 1]; nn = E[this.p + 2];
      if (e.af && e.a === 1 && T.length - j >= 4 && T.slice(j, j + 4).join(" ") === BSMN) { j += 4; continue; }          /* بسملة قبل أول آية */
      if (!e.n) { good(this.p); mv(1); continue; }                                                                          /* لا نص لهذه الكلمة: تمرّ */
      if (e.mq) { good(this.p); mv(1); j++; while (j < T.length && LETTER[T[j]]) j++; continue; }                          /* الحروف المقطّعة */
      if (wsim(e.n, t) >= tl) { good(this.p); mv(1); j++; continue; }
      if (T[j + 1] && (t + T[j + 1]).length >= 6 && wsim(e.n, t + T[j + 1]) >= .85) { good(this.p); mv(1); j += 2; continue; }   /* كلمة فصلها التعرّف */
      if (nx && nx.n && (e.n + nx.n).length >= 6 && wsim(e.n + nx.n, t) >= .88) { good(this.p); good(this.p + 1); mv(2); j++; continue; }   /* كلمتان دمجهما التعرّف */
      if (T[j + 1] && (q = this.back(T, j, fin, true)) >= 0) { this.p = q; continue; }                                      /* أعاد القارئ من موضع أقدم */
      if (nx && nx.n && wsim(nx.n, t) >= tol) {                                                                             /* تخطّى كلمة */
        conf = fin || !nn || !nn.n || (T[j + 1] && wsim(nn.n, T[j + 1]) >= tol);
        if (!conf) break;
        miss(this.p); good(this.p + 1); mv(2); j++; continue;
      }
      if (T[j + 1] && wsim(e.n, T[j + 1]) >= tl) { j++; continue; }                                                         /* كلمة زائدة من التعرّف */
      if (this.p > 0 && E[this.p - 1].n && wsim(E[this.p - 1].n, t) >= tol && !(nn && nn.n && wsim(nn.n, t) >= tol)) { j++; continue; }   /* تكرار الكلمة السابقة (تردّد) ليس خطأ */
      if ((q = this.back(T, j, fin, false)) >= 0) { this.p = q; continue; }                                                /* إعادة من موضع أقدم */
      if (!fin) break;
      miss(this.p); mv(1); j++;                                                                                              /* خطأ: كلمة مغايرة */
    }
    this.done = this.p >= E.length;
    return { used: j - from, ev: ev };
  };

  /* ===== حالات الصفحات في خطة المستخدم (منطق نقيّ يُختبر خارج المتصفح) ===== */
  function hizbStart(h) { return h <= 1 ? 1 : 10 * (h - 1) + 2; }   /* نفس تقريب التطبيق: الحزب نحو ١٠ صفحات */
  function hizbOf(p) { return Math.min(60, Math.max(1, p < 2 ? 1 : Math.floor((p - 2) / 10) + 1)); }
  function dayNum(k) { var m = /^(\d+)-(\d+)-(\d+)$/.exec(String(k || "")); return m ? Math.round(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 864e5) : NaN; }
  /* e: { mem:[صفحات محفوظة], todayNew:[], rev:[], revDone:{}, fr:{}, lr:{}, tas:{}, today:"y-m-d", cyc, q0 }
     الحالة: new حفظ جديد اليوم > rev مراجعة اليوم > late يحتاج مراجعة/متأخر > ok محفوظ متقن > none غير محفوظ */
  function pageStates(e) {
    var mem = {}, nw = {}, rv = {}, out = [], p, o, t, lr, last, gap, failed, tn = dayNum(e.today), cyc = Math.max(1, +e.cyc || 1), lim = cyc + 2, q0 = dayNum(e.q0);
    (e.mem || []).forEach(function (x) { mem[x] = 1; });
    (e.todayNew || []).forEach(function (x) { if (x > 0) nw[x] = 1; });
    (e.rev || []).forEach(function (x) { rv[x] = 1; });
    for (p = 1; p <= 604; p++) {
      o = { p: p, s: "none", m: !!mem[p], done: false, why: "", days: 0, gap: -1, known: false, fr: !!(e.fr && e.fr[p]) };
      t = e.tas && e.tas[p]; lr = e.lr && e.lr[p]; last = NaN;
      [dayNum(lr), (t && t.ok === 1) ? dayNum(t.d) : NaN, q0].forEach(function (d) { if (!isNaN(d) && (isNaN(last) || d > last)) last = d; });
      o.known = !isNaN(dayNum(lr)) || !!(t && t.ok === 1);
      gap = (isNaN(last) || isNaN(tn)) ? -1 : Math.max(0, tn - last); o.gap = gap;
      if (nw[p]) { o.s = "new"; o.done = !!mem[p]; }
      else if (rv[p] && mem[p]) { o.s = "rev"; o.done = !!(e.revDone && e.revDone[p]); }
      else if (mem[p]) {
        failed = t && t.ok === 0 && !t.c && !(lr && dayNum(lr) > dayNum(t.d));
        if (failed) { o.s = "late"; o.why = "tas"; }
        else if (gap > lim) { o.s = "late"; o.why = "gap"; o.days = gap - cyc; }
        else if (o.fr) { o.s = "late"; o.why = "focus"; }
        else o.s = "ok";
      }
      out[p] = o;
    }
    return out;
  }

  if (!NODE) G.MushafiCore = { Engine: Engine, wsim: wsim, tokenize: tokenize, norm: norm };   /* المحرّك نفسه يستعمله «اختباري» فيتساوى الإصغاء في الاثنين */
  if (NODE) { module.exports = { Engine: Engine, buildE: buildE, wsim: wsim, tokenize: tokenize, norm: norm, makeIndex: makeIndex, pageOfAyah: pageOfAyah, surahOfPage: surahOfPage, surahName: surahName, pageHTML: pageHTML, rowsOf: rowsOf, buildSearch: buildSearch, search: search, hitTokens: hitTokens, juzOf: juzOf, juzStart: juzStart, pageStates: pageStates, hizbStart: hizbStart, hizbOf: hizbOf, dayNum: dayNum }; return; }

  /* ===== 2) الواجهة ===== */
  var D = document, QV = G.QV4;
  if (!QV || !QV.W) return;
  function g(id) { return D.getElementById(id); }
  function el(tag, cls, txt) { var e = D.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; }
  var X = null; function idx() { return X || (X = makeIndex(QV)); }

  /* ألوان الصفحة هي نفسها خيارات «شكل صفحات المصحف» في إعدادات التطبيق، فيتبدّل «قرآني» و«مصحفي» معًا */
  var THEMES = {
    cream: { bg: "#f6edd6", ink: "#2b2417", bar: "#eadfbf", line: "#d4c394", acc: "#2f7d4a", hl: "rgba(184,146,58,.42)", dark: 0 },
    white: { bg: "#ffffff", ink: "#111111", bar: "#eef1f6", line: "#d3d9e4", acc: "#1d5fd1", hl: "rgba(255,196,0,.38)", dark: 0 },
    sand: { bg: "#f3e6c8", ink: "#2b2417", bar: "#e6d6ac", line: "#cdb985", acc: "#2f7d4a", hl: "rgba(184,146,58,.42)", dark: 0 },
    mint: { bg: "#e6f2e3", ink: "#14301c", bar: "#d4e6d0", line: "#b4cfae", acc: "#2f7d4a", hl: "rgba(184,146,58,.40)", dark: 0 },
    gray: { bg: "#e9edf2", ink: "#111827", bar: "#dbe1e9", line: "#c0c9d6", acc: "#1d5fd1", hl: "rgba(255,196,0,.38)", dark: 0 },
    night: { bg: "#0b1b3a", ink: "#eaf1ff", bar: "#14274d", line: "#27406d", acc: "#6ea0ff", hl: "rgba(255,200,60,.30)", dark: 1 },
    black: { bg: "#000000", ink: "#e9e9e9", bar: "#161616", line: "#2b2b2b", acc: "#7db0ff", hl: "rgba(255,200,60,.30)", dark: 1 }
  };
  var FRAMES = { green: "#3f9a5f", gold: "#c9a24a", blue: "#4a7fd4", brown: "#a56a2e", none: "transparent" };
  var SWATCH = { cream: "#f6edd6", white: "#ffffff", sand: "#f3e6c8", mint: "#e6f2e3", gray: "#e9edf2", night: "#0b1b3a", black: "#000000" };
  function isDark() { var r2 = D.documentElement, t = r2.getAttribute("data-theme"); return t === "dark" || (!t && G.matchMedia && matchMedia("(prefers-color-scheme:dark)").matches); }
  /* إعدادات الشكل المشتركة مع التطبيق (data-mp / data-mf / data-ms / data-ml) */
  function pref() { var r = D.documentElement; return { p: r.getAttribute("data-mp") || "", f: r.getAttribute("data-mf") || "", s: r.getAttribute("data-ms") || "", l: r.getAttribute("data-ml") || "" }; }
  function themeKey() { var p = pref().p; return THEMES[p] ? p : (isDark() ? "night" : "cream"); }
  function setPref(k, v) { if (G.MPREF) G.MPREF.set(k, v); }
  var TJL = { lazim: "#8f0d24", wajib: "#e0282d", jawaz: "#e56a00", madd2: "#a36b00", ghunna: "#1e8a3c", gray: "#8f8f8f", tafkhim: "#1e3a8a", qalqala: "#1f7fd0" };
  var TJD = { lazim: "#ff6b81", wajib: "#ff5a5f", jawaz: "#ff9a3c", madd2: "#e0b04a", ghunna: "#4fd47a", gray: "#a3a3a3", tafkhim: "#7da2ff", qalqala: "#5db5ff" };
  var PALIDX = { lazim: [3], wajib: [9], jawaz: [4], madd2: [5], ghunna: [6], gray: [1, 2, 15], tafkhim: [7], qalqala: [8] };

  var S = { c: 1, m: "full", i: 1, w: 0, k: 1, t: 1, f: "all", r: 0 };
  function loadSet() {
    try { var r = JSON.parse(localStorage.getItem("mshf_set") || "null"); if (r) { if (r.c === 0 || r.c === 1) S.c = r.c; if (r.m === "full" || r.m === "scroll") S.m = r.m; if (r.i === 0 || r.i === 1) S.i = r.i; if (r.w === 0 || r.w === 1) S.w = r.w; if (r.k === 0 || r.k === 1) S.k = r.k; if (r.t === 0 || r.t === 1) S.t = r.t; if (r.f === "all" || r.f === "mem" || r.f === "rev" || r.f === "late") S.f = r.f; if (r.r === 0 || r.r === 1) S.r = r.r; } } catch (e) {}
  }
  function saveSet() { try { localStorage.setItem("mshf_set", JSON.stringify(S)); } catch (e) {} }
  function lastPage() { try { var p = +localStorage.getItem("mshf_pg"); if (p >= 1 && p <= 604) return p; } catch (e) {} var tp = G.tjState && G.tjState.pg; return tp >= 1 && tp <= 604 ? tp : 1; }
  function saveLast(p) { try { localStorage.setItem("mshf_pg", String(p)); } catch (e) {} }

  var CSS = [
    ".mq-seg{margin:0 0 12px}",
    "#mqSeg button[aria-pressed=true]{background:var(--acc);border-color:var(--acc);color:#fff;font-weight:600}",
    ".mq{display:none;position:fixed;inset:0;z-index:100;background:var(--mq-bg);color:var(--mq-ink);font-family:Cairo,Tahoma,sans-serif;overflow:hidden;-webkit-tap-highlight-color:transparent}",
    ".mq.on{display:block}body.mq-open{overflow:hidden}",
    ".mq *{box-sizing:border-box}",
    ".mq button{font:inherit;color:inherit;background:transparent;border:0;border-radius:12px;padding:0;margin:0;min-width:0;cursor:pointer}",
    ".mq select,.mq input[type=search]{font:inherit;font-size:15px;color:var(--mq-ink);background:var(--mq-bar);border:1px solid var(--mq-line);border-radius:12px;padding:9px 10px;min-width:0;max-width:100%}",
    ".mq-st{position:absolute;inset:0;display:flex;flex-direction:column;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px);touch-action:pan-y;user-select:none;-webkit-user-select:none}",
    ".mq-meta{flex:none;height:26px;display:flex;justify-content:space-between;align-items:center;padding:0 16px;font-size:13px;opacity:.72}",
    ".mq-meta.ft{justify-content:center}",
    ".mq-bd{flex:1;min-height:0;display:flex;justify-content:center;align-items:center;overflow:hidden;padding:0 8px}",
    ".mq-bd.sc{overflow-y:auto;align-items:flex-start;-webkit-overflow-scrolling:touch}",
    ".mq-pg{flex:none;display:grid;direction:rtl;font-family:var(--qf),'Amiri Quran',serif;font-palette:--mshf;color:var(--mq-ink);transition:opacity .15s}",
    ".mq-pg.ld{opacity:.35}",
    ".mq-l{display:flex;justify-content:space-between;align-items:center;column-gap:.22em;white-space:nowrap;direction:rtl;height:100%;line-height:1}",
    ".mq-l.c{justify-content:center;column-gap:.3em}",
    ".mq-pg .aya-t{display:contents}.mq-pg .qw{display:block}",
    ".mq-pg .mq-hlw{background:var(--mq-hl);box-shadow:0 0 0 .11em var(--mq-hl);border-radius:.15em}",
    ".mq-ban{display:flex;align-items:center;justify-content:center;align-self:center;height:80%;border:2px solid var(--mq-fr,var(--mq-acc));border-radius:.3em;background:linear-gradient(90deg,transparent,var(--mq-hl) 50%,transparent);font-family:'Amiri Quran','Amiri',serif;font-size:.62em;line-height:1}",
    ".mq-ban b{font-weight:700;font-family:inherit}",
    ".mq-bsm{display:flex;align-items:center;justify-content:center;font-family:'Amiri Quran','Amiri',serif;font-size:.62em;line-height:1}",
    ".mq-bar{position:absolute;left:0;right:0;z-index:3;background:var(--mq-bar);border:solid var(--mq-line);transition:transform .22s ease,opacity .22s ease}",
    ".mq-top{top:0;border-width:0 0 1px;padding:calc(env(safe-area-inset-top,0px) + 6px) 8px 6px;display:flex;align-items:center;gap:4px;transform:translateY(-105%);opacity:0}",
    ".mq-bot{bottom:0;border-width:1px 0 0;padding:8px 12px calc(env(safe-area-inset-bottom,0px) + 8px);direction:rtl;transform:translateY(105%);opacity:0}",
    ".mq.bars .mq-top,.mq.bars .mq-bot{transform:none;opacity:1}",
    ".mq-ic{width:44px;height:44px;display:inline-flex;align-items:center;justify-content:center;flex:none}",
    ".mq-ic:active{background:var(--mq-line)}",
    ".mq-ic svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}",
    ".mq-tt{flex:1;min-width:0;text-align:center;line-height:1.25}.mq-tt b{display:block;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mq-tt small{opacity:.75;font-size:12.5px}",
    ".mq-r1{display:flex;align-items:center;gap:6px}.mq-r1 select{flex:1}",
    ".mq-row.col{flex-direction:column;align-items:stretch;gap:8px}.mq-row.col .mq-ths{flex-wrap:wrap}",
    ".mq-sh,.mq-sea{position:absolute;z-index:5;background:var(--mq-bg);color:var(--mq-ink)}",
    ".mq-sh{left:0;right:0;bottom:0;border-top:1px solid var(--mq-line);border-radius:18px 18px 0 0;padding:14px 16px calc(env(safe-area-inset-bottom,0px) + 16px);box-shadow:0 -10px 30px rgba(0,0,0,.25);max-height:80%;overflow-y:auto;display:none}",
    ".mq-sh.on{display:block}",
    ".mq-sh h3{margin:0 0 12px;font-size:17px}",
    ".mq-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 0;border-bottom:1px solid var(--mq-line)}",
    ".mq-row:last-of-type{border-bottom:0}.mq-lb{font-size:15px}",
    ".mq-sw{width:48px;height:28px;border-radius:99px;background:var(--mq-line);position:relative;flex:none;transition:background .15s}",
    ".mq-sw::after{content:'';position:absolute;top:3px;right:3px;width:22px;height:22px;border-radius:50%;background:#fff;transition:transform .15s}",
    ".mq-sw[aria-checked=true]{background:var(--mq-acc)}.mq-sw[aria-checked=true]::after{transform:translateX(-20px)}",
    ".mq-ths{display:flex;gap:8px}.mq-th{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:12px;padding:4px}",
    ".mq-th i{width:34px;height:34px;border-radius:50%;border:2px solid var(--mq-line);display:block}",
    ".mq-th[aria-pressed=true] i{border-color:var(--mq-acc);box-shadow:0 0 0 2px var(--mq-acc)}",
    ".mq-sg{display:flex;gap:6px}.mq-sg button{padding:8px 10px;border:1px solid var(--mq-line);font-size:13.5px}",
    ".mq-sg button[aria-pressed=true]{background:var(--mq-acc);border-color:var(--mq-acc);color:#fff}",
    ".mq-ft{display:flex;gap:8px;margin-top:12px}.mq-ft button{flex:1;padding:11px;border:1px solid var(--mq-line);font-weight:600}",
    ".mq-ft button.p{background:var(--mq-acc);border-color:var(--mq-acc);color:#fff}",
    ".mq-sea{inset:0;display:none;flex-direction:column;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)}.mq-sea.on{display:flex}",
    ".mq-sh0{flex:none;display:flex;align-items:center;gap:4px;padding:8px;border-bottom:1px solid var(--mq-line)}.mq-sh0 input{flex:1;font-size:16px}",
    ".mq-cnt{flex:none;padding:8px 16px;font-size:13px;opacity:.8}",
    ".mq-lst{flex:1;min-height:0;overflow-y:auto;padding:0 10px 16px;-webkit-overflow-scrolling:touch}",
    ".mq-r{display:block;width:100%;text-align:right;padding:10px 12px;margin:0 0 8px;border:1px solid var(--mq-line)!important;border-radius:14px;background:var(--mq-bar)!important}",
    ".mq-rh{font-size:12.5px;opacity:.78;margin-bottom:4px}",
    ".mq-rt{font-family:'Amiri Quran','Amiri','Noto Naskh Arabic',serif;font-size:20px;line-height:2;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}",
    ".mq-rt mark{background:var(--mq-hl);color:inherit;border-radius:4px;padding:0 2px}",
    ".mq-msg{padding:24px 16px;text-align:center;opacity:.85;line-height:1.8}",
    ".mq-more{display:block;margin:6px auto 0;padding:10px 18px!important;border:1px solid var(--mq-line)!important}",
    ".mq-note{margin:0 0 12px;font-size:12.5px;line-height:1.7;color:var(--mut);opacity:.9}",
    ".mq-kh{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 10px);transform:translate(-50%,-150%);width:min(480px,calc(100% - 20px));box-sizing:border-box;z-index:210;background:var(--card);color:var(--ink);border:2px solid var(--acc);border-radius:18px;padding:12px 14px;box-shadow:0 10px 30px rgba(0,0,0,.3);transition:transform .5s cubic-bezier(.22,1.25,.36,1),opacity .3s;opacity:0;font-family:Cairo,Tahoma,sans-serif}",
    ".mq-kh.on{transform:translate(-50%,0);opacity:1}.mq-kh b{display:block;font-size:15px;margin-bottom:2px}",
    ".mq-kh p{margin:0;font-size:14px;line-height:1.9}.mq-kh small{display:block;margin-top:2px;font-size:12px;color:var(--mut)}",
    ".mq-kh .kb{display:flex;gap:8px;margin-top:10px}.mq-kh .kb button{flex:1;padding:9px 10px;border:1px solid var(--line);border-radius:12px;font:inherit;font-weight:600;background:var(--card);color:var(--ink);cursor:pointer}",
    ".mq-kh .kb button.p{background:var(--acc);border-color:var(--acc);color:#fff}",
    ".mq-md{flex:1;display:flex;flex-direction:column;align-items:center;gap:1px;padding:5px 2px!important;border-radius:12px;font-size:11.5px;font-weight:600;line-height:1.3;opacity:.78}",
    ".mq-md svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}",
    ".mq-md[aria-pressed=true]{background:var(--mq-acc);color:#fff;opacity:1}",
    ".mq-modes{display:flex;gap:4px;margin-bottom:6px}",
    ".mq-act{display:none;align-items:center;gap:4px;flex-wrap:wrap;margin-bottom:4px}.mq.tr .mq-act{display:flex}.mq.tr .mq-r1{display:none}",
    ".mq-mid{flex:1;min-width:0;display:flex;gap:4px;justify-content:center;align-items:center;flex-wrap:nowrap}.mq-act .mq-ic{width:34px;flex:none}",
    ".mq .mq-b{padding:6px 9px;border:1px solid var(--mq-line);font-size:13px;font-weight:600;border-radius:12px;display:inline-flex;align-items:center;gap:6px;line-height:1.3}",
    ".mq .mq-b.p{background:var(--mq-acc);border-color:var(--mq-acc);color:#fff}",
    ".mq .mq-b.ok{border-color:#1e8a3c;color:#1e8a3c}.mq .mq-b.bad{border-color:#d93025;color:#d93025}",
    ".mq .mq-b svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}",
    ".mq-rp{font-size:13.5px}.mq-rp b{font-size:16px}",
    ".mq-mic.rec{animation:mqPulse 1.3s ease-in-out infinite}@keyframes mqPulse{50%{box-shadow:0 0 0 6px rgba(217,48,37,.28)}}",
    ".mq-as{flex-basis:100%;font-size:12.5px;line-height:1.6;text-align:center;opacity:.92;min-height:1.6em}.mq-as.bad{color:#d93025}.mq-as.warn{color:#c2410c}.mq-as.ok{color:#1e8a3c}",
    ".mq-fin{display:none;align-items:center;justify-content:space-between;gap:8px;padding:4px 8px 4px 6px;margin-bottom:6px;border:1px solid var(--mq-line);border-radius:12px;font-size:13px}.mq-fin span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".mq .mq-act select{max-width:130px;padding:7px 8px;font-size:13px}",
    ".mq-top .mq-ic{width:40px}.mq-tt{cursor:pointer}.mq-tt small{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".mq.tr.bars .mq-st{padding-top:var(--mq-th,0px);padding-bottom:var(--mq-bh,0px)}",
    ".mq.hid .mq-pg .aya-t:not(.rev) .qw{visibility:hidden}",
    ".mq.hid .mq-pg .aya-t .qw.on{visibility:visible}",
    ".mq-rb{display:none;align-items:center;gap:8px;margin-bottom:6px;padding:4px 8px;border:1px solid var(--mq-line);border-radius:14px}",
    ".mq-rbi{flex:none;width:34px;height:34px}.mq-rbi .rb{width:34px;height:34px}",
    ".mq-rbt{flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.4}.mq-rbt b{font-size:13px}",
    ".mq-rbt .mq-as{flex-basis:auto;min-height:0;font-size:11.5px;text-align:start}",
    ".mq-rb select{max-width:78px;padding:6px 6px;font-size:12.5px}",
    ".mq.hid .mq-pg .mq-n{cursor:pointer}",
    ".mq-pg .qw.x{background:rgba(217,48,37,.2);box-shadow:0 0 0 .1em rgba(217,48,37,.65);border-radius:.15em}",
    ".mq-pg .qw{position:relative}",
    /* الكلمات المخفية: أشرطة هادئة تحل محلها، والكلمة المنتظرة تنبض بالذهبي */
    ".mq.hid .mq-pg .aya-t:not(.rev) .qw:not(.on)::before{content:'';position:absolute;inset:.32em -.03em .2em;border-radius:.3em;background:var(--mq-hl);opacity:.3;visibility:visible}",
    ".mq.hid .mq-pg .aya-t:not(.rev) .qw.nx:not(.on)::before{opacity:.75;animation:mqNx 1.3s ease-in-out infinite}",
    "@keyframes mqNx{0%,100%{box-shadow:0 0 0 0 rgba(212,160,23,0)}50%{box-shadow:0 0 0 .09em rgba(212,160,23,.9)}}",
    /* ظهور الكلمة: تنبثق بتوهّج ذهبي ثم تستقر */
    ".mq.hid .mq-pg .aya-t.rev .qw{animation:mqIn .5s ease both}",
    ".mq.hid .mq-pg .aya-t .qw.on:not(.x){animation:mqIn .65s cubic-bezier(.22,1.25,.36,1) both}",
    "@keyframes mqIn{0%{opacity:0;transform:translateY(.12em) scale(.82);filter:blur(.05em)}55%{opacity:1;filter:drop-shadow(0 0 .16em rgba(212,160,23,.8))}100%{opacity:1;transform:none;filter:none}}",
    /* وضع الحفظ: النص ظاهر، والمسمّع يظلّل ما قرأتَه */
    ".mq.ast .mq-pg .qw.on:not(.x){background:var(--mq-hl);border-radius:.15em;animation:mqIn .5s ease both}",
    ".mq.ast .mq-pg .qw.nx:not(.on){box-shadow:0 0 0 .08em rgba(212,160,23,.75);border-radius:.15em}",
    ".mq-ps{flex-basis:100%;display:flex;justify-content:center;margin-top:2px}.mq .mq-pos{padding:5px 12px;font-size:12.5px}.mq .mq-pos svg{width:16px;height:16px}",
    ".mq-tk{border:1px solid var(--mq-line);border-radius:14px;padding:10px 12px;margin:0 0 10px}.mq-tk.done{opacity:.7}.mq-tkh small{display:block;opacity:.75;font-size:12.5px;line-height:1.6}.mq-tkb{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.mq-tkb .mq-b{flex:1;justify-content:center}",
    "body.mq-open .tjg{z-index:130}",
    "@media(prefers-reduced-motion:reduce){.mq-mic.rec,.mq.hid .mq-pg .qw,.mq.ast .mq-pg .qw.on,.mq.hid .mq-pg .qw.nx::before{animation:none!important}}",
    "@media(prefers-reduced-motion:reduce){.mq-kh{transition:none}}",
    ".mq-meta{height:30px;opacity:1;gap:6px}",
    ".mq-meta>span{opacity:.8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;flex:0 1 auto}",
    ".mq .s-ok{--stc:var(--st-ok);--stb:var(--st-ok-b)}.mq .s-rev{--stc:var(--st-rev);--stb:var(--st-rev-b)}.mq .s-new{--stc:var(--st-new);--stb:var(--st-new-b)}.mq .s-late{--stc:var(--st-late);--stb:var(--st-late-b)}.mq .s-none{--stc:var(--st-none);--stb:var(--st-none-b)}",
    ".mq .mq-chip{flex:0 1 auto;min-width:0;max-width:52%;display:inline-flex;align-items:center;gap:5px;padding:2px 10px;border:1px solid var(--stc,var(--mq-line));border-radius:99px;background:var(--stb,transparent);color:var(--stc,var(--mq-ink));font-size:12.5px;font-weight:700;line-height:1.55;white-space:nowrap}",
    ".mq .mq-chip svg{width:14px;height:14px;flex:none;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}",
    ".mq .mq-chip span{overflow:hidden;text-overflow:ellipsis}",
    ".mq-st::before{content:'';position:absolute;top:0;bottom:0;inset-inline-start:0;width:5px;background:var(--mq-stc,transparent);z-index:2;pointer-events:none;transition:background .2s}",
    ".mq-top{display:block}.mq-tr1{display:flex;align-items:center;gap:4px}",
    ".mq-tr2{display:flex;gap:6px;overflow-x:auto;padding:4px 4px;margin-top:2px;scrollbar-width:none;-webkit-overflow-scrolling:touch}.mq-tr2::-webkit-scrollbar{display:none}",
    ".mq .mq-qc{flex:none;display:inline-flex;align-items:center;gap:6px;padding:6px 12px;min-height:36px;border:1px solid var(--mq-line);border-radius:99px;font-size:13px;font-weight:600;background:var(--mq-bg);white-space:nowrap}",
    ".mq .mq-qc svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}",
    ".mq .mq-qc:disabled{opacity:.4;cursor:not-allowed}",
    ".mq .mq-qc[aria-pressed=true]{background:var(--mq-acc);border-color:var(--mq-acc);color:var(--mq-on,#fff)}",
    ".mq .mq-qc.flt{border-color:var(--mq-acc);color:var(--mq-acc);font-weight:800}",
    "@media(max-height:700px){.mq.tr .mq-tr2{display:none}}",
    ".mq-sh.tp{top:var(--mq-th2,56px);bottom:auto;border-top:0;border-bottom:1px solid var(--mq-line);border-radius:0 0 18px 18px;box-shadow:0 14px 32px rgba(0,0,0,.28);max-height:calc(100% - var(--mq-th2,56px) - 10px);padding-top:10px}",
    ".mq-in{max-width:760px;margin:0 auto}",
    ".mq-ng{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}",
    ".mq-ng label{display:flex;flex-direction:column;gap:3px;font-size:12px;font-weight:600;opacity:.92}",
    ".mq-ng select{width:100%;font-size:14px;padding:8px 6px}",
    ".mq-pgr{display:flex;align-items:center;gap:8px;margin-top:10px;flex-wrap:wrap}.mq-pgr label{font-size:13px;font-weight:600;flex:none}",
    ".mq-pgr input[type=number]{width:84px;font-size:16px;padding:8px;text-align:center;font-family:inherit;color:var(--mq-ink);background:var(--mq-bar);border:1px solid var(--mq-line);border-radius:12px}",
    ".mq-pgr input[aria-invalid=true]{border-color:#d93025}",
    ".mq-sl{width:100%;margin:10px 0 0;accent-color:var(--mq-acc);height:28px}.mq-sll{font-size:12.5px;text-align:center;opacity:.88;min-height:1.6em}",
    ".mq-fl{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-top:12px}",
    "@media(max-width:480px){.mq-fl{grid-template-columns:repeat(2,minmax(0,1fr))}}",
    ".mq .mq-fb{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:8px 10px;min-height:40px;border:1px solid var(--mq-line);border-radius:12px;font-size:13px;font-weight:600;text-align:start}",
    ".mq .mq-fb b{font-size:12px;opacity:.85}.mq .mq-fb:disabled{opacity:.4}",
    ".mq .mq-fb[aria-pressed=true]{background:var(--mq-acc);border-color:var(--mq-acc);color:var(--mq-on,#fff)}",
    ".mq-lg{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:10px;font-size:12px}.mq-lg span{display:inline-flex;align-items:center;gap:5px}",
    ".mq-sd,.mq .mq-pc{box-sizing:border-box}.mq-sd{width:12px;height:12px;border-radius:4px;display:inline-block;flex:none}",
    ".mq-sd.s-ok,.mq .mq-pc.s-ok{background:var(--st-ok)}.mq-sd.s-rev,.mq .mq-pc.s-rev{background:var(--st-rev)}",
    ".mq-sd.s-new,.mq .mq-pc.s-new{background:var(--st-new);box-shadow:0 0 0 1.5px var(--mq-bg),0 0 0 2.5px var(--st-new)}",
    ".mq-sd.s-late,.mq .mq-pc.s-late{background:repeating-linear-gradient(135deg,var(--st-late) 0 3px,transparent 3px 5px);border:1.5px solid var(--st-late)}",
    ".mq-sd.s-none,.mq .mq-pc.s-none{background:transparent;border:1.5px solid var(--st-none);opacity:.75}",
    ".mq-map{margin-top:12px;display:grid;gap:2px}.mq-mt{font-size:12px;opacity:.8;margin-top:12px}",
    ".mq-mr{display:grid;grid-template-columns:22px repeat(23,minmax(0,1fr));gap:2px;align-items:center}.mq-mj{font-size:10.5px;opacity:.7;text-align:center}",
    ".mq .mq-pc{height:13px;border-radius:3px;padding:0;border:0}",
    "@media(min-width:600px){.mq .mq-pc{height:18px}}",
    ".mq .mq-pc.cur{outline:2px solid var(--mq-ink);outline-offset:1px;position:relative;z-index:1}.mq .mq-pc.dim{opacity:.18}",
    ".mq-ab{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:12px}",
    ".mq .mq-ab .mq-b{justify-content:center;text-align:center;padding:10px 8px;min-height:46px}",
    ".mq-sdet{font-size:13.5px;line-height:1.8;margin:8px 0 0;opacity:.95}",
    ".mq-cn{display:flex;flex-direction:column;align-items:center;gap:8px;padding:4px 0}",
    ".mq-cr{position:relative;width:150px;height:150px}.mq-cr svg{width:100%;height:100%}",
    ".mq-cr .t{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center}.mq-cr .t b{font-size:44px;line-height:1.1}.mq-cr .t small{opacity:.8}",
    ".mq-cm{font-size:13.5px;text-align:center;min-height:1.6em}",
    ".mq-cb{display:flex;gap:10px;width:100%}.mq .mq-cb button{flex:1;min-height:56px;font-size:17px;font-weight:800;border:1px solid var(--mq-line)}",
    ".mq .mq-cb button.p{flex:2;background:var(--mq-acc);border-color:var(--mq-acc);color:var(--mq-on,#fff)}",
    ".mq-to{position:absolute;left:50%;transform:translateX(-50%) translateY(16px);bottom:calc(var(--mq-tb,0px) + env(safe-area-inset-bottom,0px) + 16px);z-index:9;max-width:calc(100% - 24px);display:flex;align-items:center;gap:10px;background:var(--mq-ink);color:var(--mq-bg);padding:10px 14px;border-radius:14px;font-size:14px;line-height:1.6;opacity:0;pointer-events:none;transition:opacity .2s,transform .2s}",
    ".mq-to.on{opacity:1;transform:translateX(-50%);pointer-events:auto}.mq .mq-to button{color:inherit;text-decoration:underline;font-weight:700;padding:2px 6px}",
    ".mq-fs{display:none;flex:none;align-items:center;gap:8px;min-height:36px;padding:3px 10px;background:var(--mq-bar);border-bottom:1px solid var(--mq-line);font-size:13px}",
    ".mq.rf .mq-fs{display:flex}.mq.rf .mq-meta,.mq.rf .mq-top,.mq.rf .mq-modes,.mq.rf .mq-r1{display:none}.mq.rf:not(.tr) .mq-bot{display:none}.mq.rf .mq-st::before{display:none}",
    ".mq-fs .fk{flex:1;min-width:0;display:flex;align-items:center;gap:6px;overflow:hidden;white-space:nowrap}.mq-fs .fk i{width:9px;height:9px;border-radius:50%;background:var(--stc,var(--mq-acc));flex:none}.mq-fs .fk b{font-weight:800}.mq-fs .fk small{opacity:.85;overflow:hidden;text-overflow:ellipsis}",
    ".mq .mq-fs button{flex:none;display:inline-flex;align-items:center;gap:4px;padding:4px 10px;border:1px solid var(--mq-line);border-radius:99px;font-size:12.5px;font-weight:600}.mq .mq-fs button svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}",
    "@media(prefers-reduced-motion:reduce){.mq-to,.mq-st::before{transition:none}}",
    ".mq .mq-chip,.mq .mq-pc,.mq .mq-fs button,.mq .mq-to button{min-height:0}",
    ".mq .mq-fs button{padding:4px 10px}",
    ".mq .mq-ng label,.mq .mq-pgr label{color:var(--mq-ink);margin:0}",
    ".mq-tr2{-webkit-mask-image:linear-gradient(to right,transparent 0,#000 22px);mask-image:linear-gradient(to right,transparent 0,#000 22px)}",
    "html[dir=ltr] .mq-tr2{-webkit-mask-image:linear-gradient(to left,transparent 0,#000 22px);mask-image:linear-gradient(to left,transparent 0,#000 22px)}"
  ].join("\n");

  var ICON = {
    x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
    set: '<svg viewBox="0 0 24 24"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg>',
    prev: '<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>',
    next: '<svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg>',
    pin: '<svg viewBox="0 0 24 24"><path d="M12 21s-6-5.6-6-10.2A6 6 0 0 1 18 10.8C18 15.4 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.2"/></svg>',
    mic: '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
    read: '<svg viewBox="0 0 24 24"><path d="M12 6C9.5 4.5 6 4.5 3 5.5v13c3-1 6.5-1 9 .5 2.5-1.5 6-1.5 9-.5v-13c-3-1-6.5-1-9 .5zM12 6v13"/></svg>',
    study: '<svg viewBox="0 0 24 24"><path d="M17 2l3 3-3 3M3 11V9a4 4 0 0 1 4-4h13M7 22l-3-3 3-3M21 13v2a4 4 0 0 1-4 4H4"/></svg>',
    review: '<svg viewBox="0 0 24 24"><path d="M3 3l18 18M10.6 6.1A9.8 9.8 0 0 1 12 6c5 0 9 6 9 6a15 15 0 0 1-3 3.5M6.5 7.6A15 15 0 0 0 3 12s4 6 9 6a9 9 0 0 0 3.4-.7M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>',
    tasmee: '<svg viewBox="0 0 24 24"><path d="M3 14v-2a9 9 0 0 1 18 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/></svg>',
    list: '<svg viewBox="0 0 24 24"><path d="M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/></svg>',
    guide: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="8.5" cy="10" r="1.2"/><circle cx="12" cy="7.5" r="1.2"/><circle cx="15.5" cy="10" r="1.2"/><path d="M12 21c-1.5 0-2-1-2-2 0-2 3-1.5 3-3.5 0-1-1-1.5-1-1.5"/></svg>'
  };

  ICON.st_ok = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  ICON.st_rev = '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.5-5.8M20 4v5h-5"/></svg>';
  ICON.st_new = '<svg viewBox="0 0 24 24"><path d="M12 3.5l2.5 5.4 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.1 2.8 1-5.8-4.2-4.1 5.8-.8z"/></svg>';
  ICON.st_late = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7.5v5M12 16.3v.2"/></svg>';
  ICON.st_none = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/></svg>';
  ICON.focus = '<svg viewBox="0 0 24 24"><path d="M4 9V5h4M20 9V5h-4M4 15v4h4M20 15v4h-4"/><circle cx="12" cy="12" r="2.5"/></svg>';
  ICON.nav = '<svg viewBox="0 0 24 24"><path d="M3 6h18M6 12h12M10 18h4"/></svg>';
  ICON.counter = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v10M7 12h10"/></svg>';

  var ov, stage, bodyEl, pageEl, tTitle, tSub, mJuz, mSur, mNum, selS, selJ, shEl, seaEl, seaIn, seaCnt, seaLst, palEl;
  var on = false, cur = 1, req = 0, hlKey = null, wl = null, built = false, closing = false;

  function css() { var s = el("style"); s.id = "mqCss"; s.textContent = CSS; D.head.appendChild(s); }

  function build() {
    if (built) return; built = true; css();
    ov = el("div", "mq nt"); ov.id = "mq"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", T.title); ov.dir = EN ? "ltr" : "rtl";
    var h = '';
    h += '<div class="mq-st" id="mqSt"><div class="mq-fs" id="mqFs"></div><div class="mq-meta" id="mqMt"><span id="mqJuz"></span><button type="button" class="mq-chip" id="mqCh" aria-haspopup="dialog"></button><span id="mqSurH"></span></div>' +
      '<div class="mq-bd" id="mqBd"><div class="mq-pg" id="mqPg" dir="rtl"></div></div>' +
      '<div class="mq-meta ft" id="mqMb"><span id="mqNum"></span></div></div>';
    h += '<div class="mq-bar mq-top" id="mqTop"><div class="mq-tr1"><button type="button" class="mq-ic" id="mqX" aria-label="' + T.back + '">' + ICON.x + '</button>' +
      '<div class="mq-tt" id="mqTtl" role="button" tabindex="0" aria-label="' + T.goto + '"><b id="mqTt"></b><small id="mqTs"></small></div>' +
      '<button type="button" class="mq-ic" id="mqTk" aria-label="' + T.today + '">' + ICON.list + '</button>' +
      '<button type="button" class="mq-ic" id="mqGd" aria-label="' + T.guide + '">' + ICON.guide + '</button>' +
      '<button type="button" class="mq-ic" id="mqSb" aria-label="' + T.search + '">' + ICON.search + '</button>' +
      '<button type="button" class="mq-ic" id="mqGb" aria-label="' + T.settings + '">' + ICON.set + '</button></div>' + qnHTML() + '</div>';
    h += '<div class="mq-bar mq-bot" id="mqBot"><div class="mq-modes" id="mqMd" role="group">' +
      [["read", T.mRead, ICON.read], ["study", T.mStudy, ICON.study], ["review", T.mReview, ICON.review], ["tasmee", T.mTasmee, ICON.tasmee] ].map(function (o) {
        return '<button type="button" class="mq-md" data-m="' + o[0] + '" aria-pressed="' + (o[0] === "read") + '">' + o[2] + '<span>' + o[1] + '</span></button>'; }).join("") + '</div>' +
      '<div class="mq-rb" id="mqRb"></div><div class="mq-fin" id="mqFn"></div><div class="mq-act" id="mqAc"></div>' +
      '<div class="mq-r1"><button type="button" class="mq-ic" id="mqPv" aria-label="' + T.prev + '">' + ICON.prev + '</button>' +
      '<select id="mqSs" aria-label="' + T.surah + '"></select><select id="mqSj" aria-label="' + T.juzSel + '"></select>' +
      '<button type="button" class="mq-ic" id="mqNx" aria-label="' + T.next + '">' + ICON.next + '</button></div></div>';
    h += '<div class="mq-sh" id="mqSh" role="dialog" aria-label="' + T.sTitle + '"></div><div class="mq-sh" id="mqSh2" role="dialog" aria-label="' + T.today + '"></div><div class="mq-sh" id="mqSh3" role="dialog" aria-label="' + T.goto + '"></div><div class="mq-sh" id="mqSh4" role="dialog" aria-label="' + T.pgSt + '"></div><div class="mq-sh" id="mqSh5" role="dialog" aria-label="' + T.cT + '"></div><div class="mq-to" id="mqTo" role="status" aria-live="polite"></div>';
    h += '<div class="mq-sea" id="mqSea"><div class="mq-sh0"><button type="button" class="mq-ic" id="mqSx" aria-label="' + T.close + '">' + ICON.x + '</button>' +
      '<input type="search" id="mqSi" dir="rtl" placeholder="' + T.ph + '" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false"></div>' +
      '<div class="mq-cnt" id="mqCn"></div><div class="mq-lst" id="mqLs"></div></div>';
    ov.innerHTML = h; D.body.appendChild(ov);

    stage = g("mqSt"); bodyEl = g("mqBd"); pageEl = g("mqPg"); tTitle = g("mqTt"); tSub = g("mqTs"); mJuz = g("mqJuz"); mSur = g("mqSurH"); mNum = g("mqNum");
    selS = g("mqSs"); selJ = g("mqSj"); shEl = g("mqSh"); seaEl = g("mqSea"); seaIn = g("mqSi"); seaCnt = g("mqCn"); seaLst = g("mqLs");
    palEl = el("style"); palEl.id = "mqPal"; D.head.appendChild(palEl);
    topEl = g("mqTop"); botEl = g("mqBot"); modeEl = g("mqMd"); actEl = g("mqAc"); finEl = g("mqFn"); rbEl = g("mqRb"); try { G.MRobot && G.MRobot.css && G.MRobot.css(); } catch (e) {} sh2 = g("mqSh2"); sh3 = g("mqSh3"); sh4 = g("mqSh4"); sh5 = g("mqSh5"); toastEl = g("mqTo");

    var i, o;
    for (i = 1; i <= 114; i++) { o = el("option", "", num(i) + ". " + surahName(QV, i)); o.value = i; selS.appendChild(o); }
    for (i = 1; i <= 30; i++) { o = el("option", "", T.juz + " " + num(i)); o.value = i; selJ.appendChild(o); }

    wire(); buildSettings(); wire2(); wire3();
    try { new ResizeObserver(function () { clearTimeout(build.rt); build.rt = setTimeout(fit, 60); }).observe(bodyEl); } catch (e) {}
  }

  function segH(id, items) { return '<div class="mq-sg" id="' + id + '">' + items.map(function (o) { return '<button type="button" data-v="' + o[0] + '">' + o[1] + '</button>'; }).join("") + '</div>'; }
  function buildSettings() {
    var h = '<h3>' + T.sTitle + '</h3>' +
      '<div class="mq-row"><span class="mq-lb">' + T.colors + '</span><button type="button" class="mq-sw" id="mqC" role="switch" aria-checked="true"></button></div>' +
      '<div class="mq-row col"><span class="mq-lb">' + T.bg + '</span><div class="mq-ths" id="mqTh"></div></div>' +
      '<div class="mq-row col"><span class="mq-lb">' + T.frame + '</span><div class="mq-ths" id="mqFr"></div></div>' +
      '<div class="mq-row"><span class="mq-lb">' + T.size + '</span>' + segH("mqSz", [["", T.big], ["md", T.mid], ["sm", T.sml]]) + '</div>' +
      '<div class="mq-row"><span class="mq-lb">' + T.lsp + '</span>' + segH("mqLs2", [["tight", T.tight], ["", T.norm], ["loose", T.loose]]) + '</div>' +
      '<div class="mq-row"><span class="mq-lb">' + T.view + '</span><div class="mq-sg" id="mqVw"><button type="button" data-m="full">' + T.full + '</button><button type="button" data-m="scroll">' + T.scroll + '</button></div></div>' +
      '<div class="mq-row"><span class="mq-lb">' + T.info + '</span><button type="button" class="mq-sw" id="mqI" role="switch" aria-checked="true"></button></div>' +
      '<div class="mq-row"><span class="mq-lb">' + T.awake + '</span><button type="button" class="mq-sw" id="mqW" role="switch" aria-checked="false"></button></div>' +
      '<div class="mq-row"><span class="mq-lb">' + T.autoTurn + '</span><button type="button" class="mq-sw" id="mqT" role="switch" aria-checked="true"></button></div>' +
      '<div class="mq-row"><span class="mq-lb">' + T.kahfSet + '</span><button type="button" class="mq-sw" id="mqK" role="switch" aria-checked="true"></button></div>' +
      '<div class="mq-row"><span class="mq-lb">' + T.focSet + '</span><button type="button" class="mq-sw" id="mqR" role="switch" aria-checked="false"></button></div>' +
      '<div class="mq-ft"><button type="button" id="mqRs">' + T.reset + '</button><button type="button" class="p" id="mqDn">' + T.done + '</button></div>';
    shEl.innerHTML = h;
    var ths = g("mqTh"), frs = g("mqFr");
    [""].concat(Object.keys(THEMES)).forEach(function (k) {
      var b = el("button", "mq-th"); b.type = "button"; b.dataset.v = k; b.setAttribute("aria-pressed", "false");
      var sw = el("i"); sw.style.background = k ? SWATCH[k] : "linear-gradient(135deg,#f6edd6 50%,#0b1b3a 50%)"; b.appendChild(sw); b.appendChild(el("span", "", k ? T[k] || k : T.auto)); ths.appendChild(b);
    });
    [""].concat(Object.keys(FRAMES)).forEach(function (k) {
      var b = el("button", "mq-th"); b.type = "button"; b.dataset.v = k; b.setAttribute("aria-pressed", "false");
      var sw = el("i"); sw.style.background = "var(--mq-bg)"; sw.style.border = "4px solid " + (k ? FRAMES[k] : "var(--mq-acc)"); b.appendChild(sw); b.appendChild(el("span", "", k ? T[k] : T.auto)); frs.appendChild(b);
    });
    g("mqC").addEventListener("click", function () { S.c = S.c ? 0 : 1; applySet(); saveSet(); render(cur, true); });
    g("mqI").addEventListener("click", function () { S.i = S.i ? 0 : 1; applySet(); saveSet(); fit(); });
    g("mqW").addEventListener("click", function () { S.w = S.w ? 0 : 1; applySet(); saveSet(); wake(!!S.w); });
    g("mqT").addEventListener("click", function () { S.t = S.t ? 0 : 1; applySet(); saveSet(); });
    g("mqK").addEventListener("click", function () { S.k = S.k ? 0 : 1; applySet(); saveSet(); if (S.k) kahfAsk(); });
    ths.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) setPref("p", b.dataset.v); });
    frs.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) setPref("f", b.dataset.v); });
    g("mqSz").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) setPref("s", b.dataset.v); });
    g("mqLs2").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) setPref("l", b.dataset.v); });
    g("mqVw").addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; S.m = b.dataset.m; applySet(); saveSet(); fit(); });
    g("mqRs").addEventListener("click", function () { S.c = 1; S.m = "full"; S.i = 1; S.w = 0; S.k = 1; S.t = 1; S.f = "all"; S.r = 0; if (G.MPREF) G.MPREF.reset(); applySet(); saveSet(); wake(false); render(cur, true); });
    g("mqDn").addEventListener("click", function () { closePanels(); });
  }
  function applySet() {
    var th = THEMES[themeKey()], pf = pref();
    ov.style.setProperty("--mq-bg", th.bg); ov.style.setProperty("--mq-ink", th.ink); ov.style.setProperty("--mq-bar", th.bar);
    ov.style.setProperty("--mq-line", th.line); ov.style.setProperty("--mq-acc", th.acc); ov.style.setProperty("--mq-hl", th.hl);
    ov.style.setProperty("--mq-fr", FRAMES[pf.f] || th.acc);
    ov.style.colorScheme = th.dark ? "dark" : "light";
    var sc = th.dark ? { ok: [111, 224, 154], rev: [139, 184, 255], "new": [242, 200, 102], late: [255, 154, 133], none: [169, 178, 195] } : { ok: [31, 107, 63], rev: [31, 85, 160], "new": [122, 78, 0], late: [166, 58, 38], none: [91, 98, 112] };
    Object.keys(sc).forEach(function (k) { var c = sc[k].join(","); ov.style.setProperty("--st-" + k, "rgb(" + c + ")"); ov.style.setProperty("--st-" + k + "-b", "rgba(" + c + "," + (th.dark ? ".18" : ".14") + ")"); });
    ov.style.setProperty("--mq-on", th.dark ? th.bg : "#fff");
    ov.classList.toggle("rf", !!S.r); g("mqR").setAttribute("aria-checked", S.r ? "true" : "false");
    g("mqC").setAttribute("aria-checked", S.c ? "true" : "false");
    g("mqI").setAttribute("aria-checked", S.i ? "true" : "false");
    g("mqW").setAttribute("aria-checked", S.w ? "true" : "false");
    g("mqK").setAttribute("aria-checked", S.k ? "true" : "false");
    g("mqT").setAttribute("aria-checked", S.t ? "true" : "false");
    [].forEach.call(g("mqTh").children, function (b) { b.setAttribute("aria-pressed", b.dataset.v === pf.p ? "true" : "false"); });
    [].forEach.call(g("mqFr").children, function (b) { b.setAttribute("aria-pressed", b.dataset.v === pf.f ? "true" : "false"); });
    [].forEach.call(g("mqSz").children, function (b) { b.setAttribute("aria-pressed", b.dataset.v === pf.s ? "true" : "false"); });
    [].forEach.call(g("mqLs2").children, function (b) { b.setAttribute("aria-pressed", b.dataset.v === pf.l ? "true" : "false"); });
    [].forEach.call(g("mqVw").children, function (b) { b.setAttribute("aria-pressed", b.dataset.m === S.m ? "true" : "false"); });
    g("mqMt").style.display = S.i ? "" : "none"; g("mqMb").style.display = S.i ? "" : "none";
    bodyEl.classList.toggle("sc", S.m === "scroll");
  }

  function palette(pg) {
    var th = THEMES[themeKey()], cols = th.dark ? TJD : TJL, map = { 0: th.ink }, r, oc = [], i;
    for (r in PALIDX) PALIDX[r].forEach(function (ix) { map[ix] = S.c ? cols[r] : th.ink; });
    for (i in map) oc.push(i + " " + map[i]);
    palEl.textContent = "@font-palette-values --mshf{font-family:QPC" + pg + ";base-palette:0;override-colors:" + oc.join(",") + "}";
  }

  /* ===== الخط والعرض ===== */
  var FF = {};
  function font(pg, cb) {
    if (typeof G.tjFont === "function") { try { return G.tjFont(pg, cb); } catch (e) {} }
    var st = FF[pg]; if (st === 1) return cb(true); if (st && st.push) { st.push(cb); return; }
    FF[pg] = [cb];
    var u = new URL("fonts/p" + ("00" + pg).slice(-3) + ".woff", location.href).href;
    function done(ok) { var q = FF[pg]; FF[pg] = ok ? 1 : null; q.forEach(function (f) { f(ok); }); }
    fetch(u).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); })
      .then(function (buf) { var ff = new FontFace("QPC" + pg, buf); return ff.load().then(function () { D.fonts.add(ff); done(true); }); })
      .catch(function () { done(false); });
  }

  function go(pg, hl) {
    pg = Math.max(1, Math.min(604, Math.round(+pg) || 1));
    var tok = ++req; if (pg !== cur) revSet = {}; cur = pg; hlKey = hl || null;
    meta(pg); trMeta();
    if (pageEl.firstChild) pageEl.classList.add("ld");
    font(pg, function (ok) {
      if (tok !== req) return;
      if (!ok) { fontError(pg); return; }
      render(pg);
    });
    [pg - 1, pg + 1].forEach(function (p) { if (p >= 1 && p <= 604) font(p, function () {}); });
  }
  function fontError(pg) {
    pageEl.classList.remove("ld"); pageEl.innerHTML = ""; pageEl.style.cssText = "";
    var m = el("div", "mq-msg", T.fontFail), b = el("button", "mq-more", T.retry); b.type = "button"; b.onclick = function () { go(pg, hlKey); };
    m.appendChild(el("br")); m.appendChild(b); pageEl.style.display = "block"; pageEl.appendChild(m);
  }
  function meta(pg) {
    var s = surahOfPage(idx(), pg), nm = surahName(QV, s);
    tTitle.textContent = (EN ? T.surah + " " : "سورة ") + nm;
    tSub.textContent = T.juz + " " + num(juzOf(pg)) + " · " + T.page + " " + num(pg);
    mJuz.textContent = T.juz + " " + num(juzOf(pg)) + " · " + T.page + " " + num(pg); mSur.textContent = (EN ? T.surah + " " : "سورة ") + nm; mNum.textContent = num(pg);
    selS.value = s; selJ.value = juzOf(pg);
    paintState(); syncNav();
  }
  function render(pg, keep) {
    palette(pg);
    pageEl.style.cssText = ""; pageEl.classList.remove("ld");
    pageEl.style.setProperty("--qf", "QPC" + pg);
    pageEl.innerHTML = pageHTML(QV, idx(), pg);
    fit(); hlApply(); trRender();
    try { if (D.fonts) { D.fonts.load("40px QPC" + pg, "\uFB50").then(fit, function () {}); D.fonts.ready.then(fit); } } catch (e) {}
    setTimeout(fit, 150); setTimeout(fit, 700);
    if (!keep) saveLast(pg);
  }
  function fit() {
    if (!on || !pageEl.firstChild || !pageEl.querySelector(".mq-l")) return;
    var pf = pref(), sc = pf.s === "md" ? .86 : (pf.s === "sm" ? .72 : 1), lf = pf.l === "tight" ? .87 : (pf.l === "loose" ? 1.18 : 1);
    var W = (bodyEl.clientWidth - 16) * sc, H = bodyEl.clientHeight - 6;
    if (W <= 0 || H <= 0) return;
    var rows = rowsOf(QV, cur).length, mx = 0;
    pageEl.style.width = W + "px"; pageEl.style.fontSize = "40px"; pageEl.style.height = "auto"; pageEl.style.gridTemplateRows = "";
    [].forEach.call(pageEl.querySelectorAll(".mq-l"), function (l) {
      var w = 0, n = 0; [].forEach.call(l.querySelectorAll(".qw"), function (x) { w += x.getBoundingClientRect().width; n++; });
      if (n) { w += (n - 1) * 0.22 * 40; if (w > mx) mx = w; }
    });
    if (!mx) return;
    var fsW = 40 * W / mx, fs, rowH;
    var need = false;
    if (S.m === "full") {
      fs = Math.min(fsW, (H / rows) / 1.62, 70);
      if (lf > 1 && cur > 2) { rowH = fs * 2.15 * lf; need = rowH * rows > H + 1; }   /* التباعد الواسع يتجاوز الشاشة فتصير الصفحة قابلة للتمرير */
      else rowH = Math.min(H / rows, fs * 2.15 * Math.min(lf, 1));
    } else { fs = Math.min(fsW, 70); rowH = fs * 1.95 * lf; }
    bodyEl.classList.toggle("sc", S.m === "scroll" || need);
    pageEl.style.fontSize = fs.toFixed(2) + "px";
    pageEl.style.width = Math.min(W, mx * fs / 40).toFixed(1) + "px";
    pageEl.style.gridTemplateRows = "repeat(" + rows + "," + rowH.toFixed(1) + "px)";
    pageEl.style.height = (rows * rowH).toFixed(1) + "px";
  }
  function hlClear() { [].forEach.call(pageEl.querySelectorAll(".mq-hlw"), function (w) { w.classList.remove("mq-hlw"); }); }
  function hlApply() {
    hlClear(); if (!hlKey) return;
    [].forEach.call(pageEl.querySelectorAll('[data-a="' + hlKey + '"] .qw, .qw[data-a="' + hlKey + '"]'), function (w) { w.classList.add("mq-hlw"); });
  }

  /* ===== التنقل والأشرطة واللوحات ===== */
  var barTm = 0;
  function bars(v, auto) {
    clearTimeout(barTm); ov.classList.toggle("bars", !!v);
    if (v && auto) barTm = setTimeout(function () { if (!panelOpen()) ov.classList.remove("bars"); }, auto);
  }
  function panelOpen() { return !!ov.querySelector(".mq-sh.on") || seaEl.classList.contains("on"); }
  function closePanels() { [].forEach.call(ov.querySelectorAll(".mq-sh"), function (x) { x.classList.remove("on"); }); seaEl.classList.remove("on"); try { seaIn.blur(); } catch (e) {} }

  function wire() {
    var down = null;
    stage.addEventListener("pointerdown", function (e) { if (e.button > 0) return; down = { x: e.clientX, y: e.clientY }; });
    stage.addEventListener("pointerup", function (e) {
      if (!down) return; var dx = e.clientX - down.x, dy = e.clientY - down.y; down = null;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) { flip(dx > 0 ? 1 : -1); return; }
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) {
        var nn = e.target.closest && e.target.closest(".mq-n");
        if (nn && (M === "review" || M === "tasmee")) { toggleRev(nn.dataset.a); return; }
        if (e.target.closest && e.target.closest("button,select,input")) return;
        if (panelOpen()) closePanels(); else bars(!ov.classList.contains("bars"));
      }
    });
    stage.addEventListener("pointercancel", function () { down = null; });
    g("mqX").addEventListener("click", function () { close(); });
    g("mqPv").addEventListener("click", function () { flip(-1); });
    g("mqNx").addEventListener("click", function () { flip(1); });
    selS.addEventListener("change", function () { go(idx().spage[+selS.value]); });
    selJ.addEventListener("change", function () { go(juzStart(+selJ.value)); });
    g("mqGb").addEventListener("click", function () { showSheet(shEl); });
    g("mqSb").addEventListener("click", openSearch);
    g("mqSx").addEventListener("click", function () { seaEl.classList.remove("on"); try { seaIn.blur(); } catch (e) {} });
    D.addEventListener("keydown", function (e) {
      if (!on) return;
      var t = e.target && e.target.tagName;
      if (e.key === "Escape") { if (D.querySelector(".tjg:not(.hide)")) return; if (panelOpen()) closePanels(); else close(); return; }
      if (t === "INPUT" || t === "SELECT" || t === "TEXTAREA") return;
      if (e.key === "ArrowLeft") flip(1); else if (e.key === "ArrowRight") flip(-1);
    });
    G.addEventListener("popstate", function () { if (on) close(true); });
    D.addEventListener("visibilitychange", function () { if (on && S.w && D.visibilityState === "visible") wake(true); });
  }

  function wake(v) {
    try {
      if (v && navigator.wakeLock) navigator.wakeLock.request("screen").then(function (l) { wl = l; }).catch(function () {});
      else if (wl) { wl.release(); wl = null; }
    } catch (e) {}
  }

  /* ===== البحث ===== */
  var RECS = null, loading = false, lastRes = null, shown = 0, sTm = 0;
  function loadText(cb) {
    if (RECS) return cb(true);
    fetch("data/quran-text.json").then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (j) { RECS = buildSearch(j); cb(true); }).catch(function () { cb(false); });
  }
  function openSearch() {
    shEl.classList.remove("on"); seaEl.classList.add("on");
    setTimeout(function () { try { seaIn.focus(); } catch (e) {} }, 60);
    if (!RECS && !loading) {
      loading = true; seaCnt.textContent = T.prep;
      loadText(function (ok) { loading = false; if (!ok) { seaCnt.textContent = ""; seaLst.innerHTML = ""; var m = el("div", "mq-msg", T.loadFail), b = el("button", "mq-more", T.retry); b.type = "button"; b.onclick = openSearch; m.appendChild(el("br")); m.appendChild(b); seaLst.appendChild(m); return; } seaCnt.textContent = ""; runSearch(); });
    } else runSearch();
  }
  function runSearch() {
    if (!RECS) return;
    var q = seaIn.value; seaLst.innerHTML = ""; lastRes = null; shown = 0;
    if (!q.trim()) { seaCnt.textContent = ""; return; }
    var r = search(RECS, q);
    if (!r) { seaCnt.textContent = T.min; return; }
    lastRes = r;
    if (!r.list.length) { seaCnt.textContent = ""; seaLst.appendChild(el("div", "mq-msg", T.none)); return; }
    seaCnt.textContent = num(r.list.length) + " " + T.res;
    more();
  }
  function more() {
    var old = seaLst.querySelector(".mq-more"); if (old) old.remove();
    var r = lastRes, end = Math.min(r.list.length, shown + 30), i;
    for (i = shown; i < end; i++) seaLst.appendChild(row(r.list[i], r.q.length));
    shown = end;
    if (shown < r.list.length) { var b = el("button", "mq-more", T.more); b.type = "button"; b.onclick = more; seaLst.appendChild(b); }
  }
  function row(h, qlen) {
    var r = h.r, b = el("button", "mq-r"); b.type = "button"; b.dataset.s = r.s; b.dataset.a = r.a;
    b.appendChild(el("div", "mq-rh", surahName(QV, r.s) + " · " + T.ayah + " " + num(r.a) + " · " + T.page + " " + num(pageOfAyah(idx(), r.s, r.a))));
    var tx = el("div", "mq-rt"), set = hitTokens(h, qlen);
    r.tk.forEach(function (t, k) {
      if (k) tx.appendChild(D.createTextNode(" "));
      if (set[k]) tx.appendChild(el("mark", "", t)); else tx.appendChild(D.createTextNode(t));
    });
    b.appendChild(tx); return b;
  }
  function jump(s, a) {
    seaEl.classList.remove("on"); try { seaIn.blur(); } catch (e) {}
    go(pageOfAyah(idx(), s, a), s + ":" + a); bars(false);
  }

  /* ===== فتح الشاشة وإغلاقها ===== */
  function open(pg, opts) {
    build();
    var md = (opts && opts.mode) || "read";
    if (on) { if (pg >= 1 && pg <= 604) go(pg); setMode(md); return; }
    loadSet(); applySet();
    on = true; ov.classList.add("on"); D.body.classList.add("mq-open");
    try { history.pushState({ mshf: 1 }, ""); } catch (e) {}
    closePanels(); go(pg >= 1 && pg <= 604 ? pg : lastPage()); setMode(md); if (S.w) wake(true);
  }
  function close(fromPop) {
    if (!on) return; on = false; req++; clearTimeout(barTm);
    ov.classList.remove("on", "bars"); D.body.classList.remove("mq-open"); closePanels(); wake(false);
    autoStop(true); clearTimeout(AU.tm); AU.resume = false; AU.eng = null; AU.pg = 0; TASK = null; M = "read"; revSet = {};
    ov.classList.remove("tr", "hid", "ast"); modeEl && [].forEach.call(modeEl.children, function (b) { b.setAttribute("aria-pressed", b.dataset.m === "read" ? "true" : "false"); });
    if (!fromPop) { try { if (history.state && history.state.mshf) history.back(); } catch (e) {} }
  }

  /* ===== المصحف الموحَّد: قراءة | حفظ | مراجعة | تسميع | آلي — في شريط واحد داخل شاشة المصحف ===== */
  var M = "read", TASK = null, revSet = {}, topEl, botEl, modeEl, actEl, finEl, rbEl, sh2, sh3, sh4, sh5, toastEl, textQ = [], textBusy = false;
  function isRB() { return M !== "read"; }   /* المسمّع الآلي يظهر في الحفظ والمراجعة والتسميع */
  function isF() { try { return G.MRobot && G.MRobot.who().g === "f"; } catch (e) { return false; } }
  var AU = { rec: null, active: false, E: null, W: null, eng: null, st: 0, pg: 0, mark: [], cons: {}, ac: null, bt: 0, tokOf: null, msg: "", cls: "", resume: false, tm: 0 };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function A() { return G.S || null; }
  function todayKey() { return G.dkey ? G.dkey(new Date()) : ""; }

  /* القسم الذي تنتمي إليه الصفحة من خطة اليوم (نفس منطق زر «أنهيت…» القديم في قرآني) */
  function section(pg, mode) {
    var a = A(); if (!a || !a.log) return null;
    var dn = a.log[todayKey()] || {}, pr = dn.pr || {}, id, c;
    for (id in pr) { if (dn[id] && pg >= pr[id][0] && pg <= pr[id][1] && (mode === "study" || id !== "new")) return { id: id, t: pr[id][2], lo: pr[id][0], hi: pr[id][1] }; }
    c = (G.TK || []).filter(function (t) { return t.pgs ? t.pgs.indexOf(pg) >= 0 : (pg >= t.lo && pg <= t.hi); })[0];
    return c ? { id: c.id, t: c.t, lo: c.lo, hi: c.hi, pgs: c.pgs } : null;
  }
  /* الصفحة التالية داخل المهمة (قد لا تكون متتالية إن كان المحفوظ متفرقًا) */
  function nextInTask(t, p) { var i, q; if (!t) return 0; if (t.pgs) { q = t.pgs.slice().sort(function (a, b) { return a - b; }); for (i = 0; i < q.length; i++) if (q[i] > p) return q[i]; return 0; } return p < t.hi ? p + 1 : 0; }
  function taskOf(id) { return (G.TK || []).filter(function (t) { return t.id === id; })[0] || null; }
  /* الصفحة التي يجب أن يحفظها الآن: أول صفحة من «الحفظ الجديد» في خطة اليوم، وإلا الصفحة التي بعد آخر محفوظه */
  function hifzPage() {
    var a = A(), t, p; if (!a) return 0;
    t = taskOf("new"); if (t && t.lo >= 1 && t.lo <= 604) return t.lo;
    if (G.MPlan) { p = G.MPlan.next(); if (p >= 1 && p <= 604) return p; return G.MPlan.last() || 0; }
    return a.dir === "fwd" ? Math.min(604, Math.max(1, a.a + a.N)) : Math.min(604, Math.max(1, a.b - a.N));
  }
  /* الصفحة التي تبدأ منها مراجعة اليوم */
  function reviewPage() {
    var t = taskOf("old") || taskOf("rec"), p; if (!t) return 0;
    p = (t.pgs && t.pgs.length) ? t.pgs[0] : t.lo; return p >= 1 && p <= 604 ? p : 0;
  }

  /* ----- تبديل الأوضاع ----- */
  function setMode(m) {
    if (!ov) return;
    autoStop(true); AU.eng = null; AU.pg = 0;
    M = m; revSet = {}; clearTimeout(AU.tm); AU.resume = false;
    var tr = m !== "read";
    ov.classList.toggle("tr", tr); ov.classList.toggle("hid", m === "review" || m === "tasmee"); ov.classList.toggle("ast", m === "study");
    [].forEach.call(modeEl.children, function (b) { b.setAttribute("aria-pressed", b.dataset.m === m ? "true" : "false"); });
    [].forEach.call(pageEl.querySelectorAll(".aya-t.rev,.qw.on,.qw.x"), function (x) { x.classList.remove("rev", "on", "x"); });
    if (tr) bars(true); else bars(true, 2800);
    AU.msg = ""; AU.cls = "";
    trMeta();
    if (isRB()) autoPrepare();
  }
  function trMeta() { if (!built) return; renderAct(); renderFin(); paintStrip(); measure(); }
  function measure() {
    if (!on || !ov) return;
    var tr = ov.classList.contains("tr");
    ov.style.setProperty("--mq-th", tr ? topEl.offsetHeight + "px" : "0px"); ov.style.setProperty("--mq-bh", tr ? botEl.offsetHeight + "px" : "0px");
    clearTimeout(measure.t); measure.t = setTimeout(fit, 30);
  }
  /* بعد رسم الصفحة: أعد حالة الإخفاء/الكشف */
  function trRender() {
    if (M === "read") return;
    Object.keys(revSet).forEach(function (k) { [].forEach.call(pageEl.querySelectorAll('.aya-t[data-a="' + k + '"]'), function (n) { n.classList.add("rev"); }); });
    if (isRB()) autoOnRender();
    trMeta();
  }

  /* ----- كشف الآيات (مراجعة وتسميع يدوي) ----- */
  function toggleRev(key) {
    var has = !!revSet[key];
    [].forEach.call(pageEl.querySelectorAll('.aya-t[data-a="' + key + '"]'), function (n) { n.classList.toggle("rev", !has); });
    if (has) delete revSet[key]; else revSet[key] = 1;
    renderAct();
  }
  function ayaKeys() { var o = [], seen = {}; [].forEach.call(pageEl.querySelectorAll(".aya-t"), function (n) { var k = n.dataset.a; if (!seen[k]) { seen[k] = 1; o.push(k); } }); return o; }
  function allShown() { var ks = ayaKeys(); return ks.length > 0 && ks.every(function (k) { return revSet[k]; }); }
  function revealAll(v) { ayaKeys().forEach(function (k) { if (!!revSet[k] !== v) toggleRev(k); }); renderAct(); }
  function revealNext() { var ks = ayaKeys(), i; for (i = 0; i < ks.length; i++) if (!revSet[ks[i]]) { toggleRev(ks[i]); return; } }

  /* ----- شريط الإجراءات حسب الوضع ----- */
  function renderAct() {
    if (!actEl) return;
    renderRb();
    if (M === "read") { actEl.innerHTML = ""; return; }
    var a = A(), pv = '<button type="button" class="mq-ic" data-a="pv" aria-label="' + T.prev + '">' + ICON.prev + "</button>",
      nx = '<button type="button" class="mq-ic" data-a="nx" aria-label="' + T.next + '">' + ICON.next + "</button>", mid = "", foot = "", q;
    if (M === "study") {
      var r = (a && a.rep && a.rep[cur]) || 0;
      mid = '<span class="mq-rp" title="' + T.repHint + '">' + (r >= 9 ? "✓ " + T.repDone : T.rep + " <b>" + num(r) + "</b> / " + num(9)) + '</span><button type="button" class="mq-b p" data-a="rep">' + T.repAdd + '</button><button type="button" class="mq-ic" data-a="counter" aria-label="' + T.aCnt + '" title="' + T.aCnt + '">' + ICON.counter + "</button>";
    } else if (M === "review") {
      mid = '<button type="button" class="mq-b p" data-a="nextaya">' + T.nextAya + '</button><button type="button" class="mq-b" data-a="toggleall">' + (allShown() ? T.hideAll : T.showAll) + "</button>";
    } else if (M === "tasmee") {
      mid = '<button type="button" class="mq-b" data-a="reveal">' + T.revealPage + '</button><button type="button" class="mq-b ok" data-a="ok">✓ ' + T.okBtn + '</button><button type="button" class="mq-b bad" data-a="bad">✗ ' + T.badBtn + "</button>";
      q = a && a.tas && a.tas[cur];
      if (q) foot = T.lastTas + ": " + (q.ok ? T.tasOk : T.tasBad);
    }
    var pos = "";
    if (M === "study" && hifzPage()) pos = '<button type="button" class="mq-b mq-pos" data-a="hifz">' + ICON.pin + T.hifzPos + "</button>";
    else if (M === "review" && reviewPage()) pos = '<button type="button" class="mq-b mq-pos" data-a="rvpos">' + ICON.pin + T.rvPos + "</button>";
    actEl.innerHTML = pv + '<div class="mq-mid">' + mid + "</div>" + nx + (pos ? '<div class="mq-ps">' + pos + "</div>" : "") + (foot ? '<div class="mq-as">' + esc(foot) + "</div>" : "");
  }
  /* المسمّع الآلي: الروبوت يظهر في المراجعة والتسميع، ويستمع إليك ويكشف الكلمات الصحيحة ويصفّر للخطأ */
  function rbHint() { return isF() ? T.micHintF : T.micHint; }
  function renderRb() {
    if (!rbEl) return;
    if (!isRB()) { rbEl.style.display = "none"; rbEl.innerHTML = ""; return; }
    var R = G.MRobot, gg = "m", nm = T.robotDef, av = "🤖";
    try { if (R) { gg = R.who().g; nm = R.name(gg); av = R.svg(gg, 40, AU.active ? "rb-live" : ""); } } catch (e) {}
    rbEl.style.display = "flex";
    rbEl.innerHTML = '<div class="mq-rbi">' + av + '</div><div class="mq-rbt"><b>' + esc(nm) + '</b><span class="mq-as ' + AU.cls + '" id="mqAs" role="status">' + esc(AU.msg || rbHint()) + "</span></div>" +
      '<button type="button" class="mq-b p mq-mic' + (AU.active ? " rec" : "") + '" data-a="mic" aria-label="' + (AU.active ? T.micStop : T.mic) + '">' + ICON.mic + "<span>" + (AU.active ? T.micStop : T.mic) + "</span></button>";
  }
  function rbShake() { var sv = rbEl && rbEl.querySelector(".rb"); if (!sv) return; sv.classList.remove("rb-err"); void sv.getBoundingClientRect(); sv.classList.add("rb-err"); setTimeout(function () { sv.classList.remove("rb-err"); }, 520); }

  /* زر «أنهيت…» لقسم اليوم */
  function renderFin() {
    if (!finEl) return;
    var a = A(), ts = M === "tasmee", t = (M === "read" || !a) ? null : section(cur, ts ? "tasmee" : M);
    if (!t) { finEl.style.display = "none"; finEl.innerHTML = ""; measure(); return; }
    var dn = (a.log && a.log[todayKey()]) || {}, onv = ts ? !!(dn.ts && dn.ts[t.id]) : !!dn[t.id],
      lab = M === "study" ? T.finStudy : (M === "review" ? T.finReview : T.finTasmee);
    finEl.style.display = "flex";
    finEl.innerHTML = onv ? "<span>✓ " + T.recorded + " «" + esc(t.t) + "»" + (dn.all && !ts ? " — " + T.dayDone : "") + '</span><button type="button" class="mq-b" data-a="finundo">' + T.finUndo + "</button>"
      : "<span><b>" + esc(t.t) + "</b>" + (ts ? " <small>(" + T.optional + ")</small>" : "") + '</span><button type="button" class="mq-b p" data-a="fin">' + lab + "</button>";
    measure();
  }
  function finish(onv) {
    var a = A(), ts = M === "tasmee", t = a && section(cur, ts ? "tasmee" : M); if (!t) return;
    var k = todayKey(), dn = a.log[k] || (a.log[k] = {});
    try {
      if (ts) { dn.ts = dn.ts || {}; dn.ts[t.id] = onv ? 1 : 0; G.save(); G.render(); }
      else { G.setTask(t.id, onv); dn = a.log[k]; dn.pr = dn.pr || {}; if (onv) dn.pr[t.id] = [t.lo, t.hi, t.t]; else delete dn.pr[t.id]; G.save(); }
    } catch (e) {}
    renderFin();
  }

  function onAct(e) {
    var b = e.target.closest("button"); if (!b || !b.dataset.a) return; var a = A(), k = b.dataset.a;
    if (k === "pv") flip(-1); else if (k === "nx") flip(1);
    else if (k === "rep") { if (!a) return; a.rep = a.rep || {}; a.rep[cur] = (a.rep[cur] || 0) + 1; try { G.save(); } catch (x) {} renderAct(); }
    else if (k === "counter") openCounter();
    else if (k === "nextaya") revealNext();
    else if (k === "toggleall") revealAll(!allShown());
    else if (k === "reveal") revealAll(true);
    else if (k === "ok" || k === "bad") { if (a) { a.tas = a.tas || {}; a.tas[cur] = { d: todayKey(), ok: k === "ok" ? 1 : 0 }; try { G.save(); } catch (x) {} afterTas(cur, k === "ok"); } revealAll(true); }
    else if (k === "mic") autoToggle();
    else if (k === "hifz") { var hp = hifzPage(); if (hp) { TASK = null; go(hp); } }
    else if (k === "rvpos") { var rp = reviewPage(); if (rp) { TASK = null; go(rp); } }
    else if (k === "fin") finish(true);
    else if (k === "finundo") finish(false);
  }

  /* ----- نافذتا «مهام اليوم» و«الانتقال» ----- */
  function showSheet(s) {
    ov.style.setProperty("--mq-th2", topEl.offsetHeight + "px");
    [shEl, sh2, sh3, sh4, sh5].forEach(function (x) { if (x !== s) x.classList.remove("on"); });
    seaEl.classList.remove("on"); s.classList.toggle("on"); if (s.classList.contains("on")) bars(true);
  }
  function fillTasks() {
    var a = A(), tk = G.TK || [], dn = (a && a.log && a.log[todayKey()]) || {}, h = "<h3>" + T.today + "</h3>";
    if (!a || !tk.length) h += '<p class="mq-note">' + T.noPlan + "</p>";
    else tk.forEach(function (t) {
      h += '<div class="mq-tk' + (dn[t.id] ? " done" : "") + '"><div class="mq-tkh"><span>' + (dn[t.id] ? "✓ " : "") + "<b>" + esc(t.t) + "</b></span><small>" + esc(t.s) + '</small></div><div class="mq-tkb">' +
        [["study", T.taskRead], ["review", T.taskReview], ["tasmee", T.taskTasmee]].map(function (b) { return '<button type="button" class="mq-b" data-tk="' + t.lo + "," + t.hi + "," + b[0] + '">' + b[1] + "</button>"; }).join("") + "</div></div>";
    });
    sh2.innerHTML = h + '<div class="mq-ft"><button type="button" class="p" data-x="1">' + T.done + "</button></div>";
  }
  function fillGoto() { fillNav(); }

  function wire2() {
    actEl.addEventListener("click", onAct); finEl.addEventListener("click", onAct); rbEl.addEventListener("click", onAct);
    modeEl.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; if (b.dataset.m !== M) setMode(b.dataset.m); });
    g("mqTk").addEventListener("click", function () { fillTasks(); showSheet(sh2); });
    g("mqGd").addEventListener("click", function () { if (typeof G.tjgOpen === "function") G.tjgOpen(); });
    g("mqTtl").addEventListener("click", function () { fillGoto(); showSheet(sh3); });
    function sheetNav(e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.dataset.x) { closePanels(); return; }
      if (b.dataset.tk) { var p = b.dataset.tk.split(","); closePanels(); TASK = { lo: +p[0], hi: +p[1] }; go(+p[0]); setMode(p[2]); return; }
      if (b.dataset.g) { var d = b.dataset.g, pg = d === "h" ? hifzPage() : (d === "l" ? lastPage() : +g("mqGp").value); if (pg >= 1 && pg <= 604) { closePanels(); go(pg); } }
    }
    sh2.addEventListener("click", sheetNav); sh3.addEventListener("click", sheetNav);
    sh3.addEventListener("change", function (e) {
      if (e.target.id === "mqGs") { closePanels(); go(idx().spage[+e.target.value]); }
      else if (e.target.id === "mqGj") { closePanels(); go(juzStart(+e.target.value)); }
      else if (e.target.id === "mqGh") { closePanels(); go(hizbStart(+e.target.value)); }
    });
    try { new ResizeObserver(function () { measure(); }).observe(botEl); } catch (e) {}
  }

  /* ----- التسميع الآلي ----- */
  function setAs(msg, cls) { AU.msg = msg || ""; AU.cls = cls || ""; var e = g("mqAs"); if (e) { e.textContent = AU.msg; e.className = "mq-as " + AU.cls; } }
  function loadTextQ(cb) {
    if (RECS) return cb(true);
    textQ.push(cb); if (textBusy) return; textBusy = true;
    loadText(function (ok) { textBusy = false; textQ.splice(0).forEach(function (f) { f(ok); }); });
  }
  function tokMap() {
    if (AU.tokOf || !RECS) return AU.tokOf;
    var m = {}; RECS.forEach(function (r) { var a = []; r.tk.forEach(function (t) { var n = norm(t); if (n) a.push(n); }); m[r.s + ":" + r.a] = a; });
    return AU.tokOf = m;
  }
  function autoSupported() { return !!(G.SpeechRecognition || G.webkitSpeechRecognition); }
  function autoPrepare(cb, seq) {
    if (AU.eng && AU.pg === cur) { if (cb) cb(); return; }
    setAs(T.prepText); renderAct();
    loadTextQ(function (ok) {
      if (!on || !isRB()) return;
      if (!ok) { tilClose(); setAs(T.textFail, "bad"); renderAct(); return; }
      if (!pageEl.querySelector(".qw")) return;          /* الصفحة لم تُرسم بعد: يعيد trRender المحاولة */
      autoBuild(seq); autoStatus(true); renderAct(); if (cb) cb();
    });
  }
  /* seq = true: الصفحة تالية لصفحة أتمّها القارئ، فالبداية من أول كلمة.
     وإلا فالبداية حرّة: أول موضع يقرؤه القارئ في الصفحة هو موضع البداية، وكل ما قبله يظهر تلقائيًا. */
  function autoBuild(seq) {
    var n;
    AU.pg = cur; AU.E = buildE(QV, idx(), cur, tokMap());
    AU.W = [].slice.call(pageEl.querySelectorAll(".qw:not(.mq-n)"));
    n = Math.min(AU.W.length, AU.E.length); AU.E.length = n; AU.W.length = n;
    AU.st = 0; AU.eng = new Engine(AU.E, { start: 0 }); AU.mark = [];
    AU.lock = !!seq || n === 0; AU.fresh = false; AU.seq = !!seq;
    paintAuto();
  }
  /* البحث عن موضع القارئ في الصفحة: كلمتان متتاليتان صحيحتان على الأقل (والتماثل بين موضعين ينتظر كلامًا أكثر) */
  /* فهرس المصحف كله: كلمات كل الآيات بالتتابع، ومفتاح لكل ثلاث كلمات متتالية (أول ٣ حروف من كل كلمة) */
  function gramIdx() {
    if (AU.gi) return AU.gi;
    var tm = tokMap(), toks = [], at = [], m = {}, i, k;
    RECS.forEach(function (r) { (tm[r.s + ":" + r.a] || []).forEach(function (t) { toks.push(t); at.push(r); }); });
    for (i = 0; i + 2 < toks.length; i++) { k = toks[i].slice(0, 3) + " " + toks[i + 1].slice(0, 3) + " " + toks[i + 2].slice(0, 3); (m[k] || (m[k] = [])).push(i); }
    return (AU.gi = { toks: toks, at: at, m: m });
  }
  /* أين يقرأ القارئ في المصحف كله؟ تطابق ٤ كلمات متتالية فأكثر (يتخطى حدود الآيات ويتسامح مع أخطاء التعرّف). التماثل ينتظر كلامًا أكثر */
  function locateAny(T0, c) {
    if (!RECS) return null;
    var g = gramIdx(), best = null, tie = false, j, i, list, p, m, lim = Math.min(T0.length - 2, c + 8);
    for (j = c; j < lim; j++) {
      list = g.m[T0[j].slice(0, 3) + " " + T0[j + 1].slice(0, 3) + " " + T0[j + 2].slice(0, 3)]; if (!list) continue;
      for (i = 0; i < list.length; i++) {
        p = list[i]; m = 0;
        while (j + m < T0.length && p + m < g.toks.length && wsim(g.toks[p + m], T0[j + m]) >= .75) m++;
        if (m < 4) continue;
        if (!best || m > best.m) { best = { p: p, m: m }; tie = false; } else if (m === best.m && g.at[p] !== g.at[best.p]) tie = true;
      }
    }
    if (!best || (tie && best.m < 8)) return null;
    return g.at[best.p];
  }
  function findStart(T0, c, fin) {
    var E = AU.E, tol = AU.eng.tol, lim = Math.min(T0.length, c + 6), j, p, m, e, t, mx, tops, i, one;
    function ok(e2, t2) { return !!e2.n && wsim(e2.n, t2) >= (e2.fz ? tol - .12 : tol); }
    for (j = c; j < lim; j++) {
      mx = 0; tops = [];
      for (p = 0; p < E.length; p++) {
        m = 0;
        while (p + m < E.length && j + m < T0.length) {
          e = E[p + m]; t = T0[j + m];
          if (m === 0 && e.mq && LETTER[t]) { m = 2; break; }   /* الحروف المقطّعة في أول السورة */
          if (!ok(e, t)) break;
          m++;
        }
        if (m >= 2) { tops.push({ p: p, m: m }); if (m > mx) mx = m; }
      }
      if (tops.length) {
        tops = tops.filter(function (x) { return x.m === mx; });
        if (tops.length > 1 && mx < 4 && !fin) return null;   /* موضعان محتملان: ننتظر كلامًا أكثر */
        return { p: tops[0].p, j: j };
      }
    }
    if (fin) {   /* كلمة واحدة طويلة تطابق موضعًا واحدًا فقط */
      for (j = c; j < lim; j++) {
        if (String(T0[j]).length < 5) continue;
        one = []; for (i = 0; i < E.length; i++) if (E[i].n && wsim(E[i].n, T0[j]) >= .9) one.push(i);
        if (one.length === 1) return { p: one[0], j: j };
      }
    }
    return null;
  }
  function applyLock(L) {
    var i;
    if (!AU.lock) AU.st = L.p;
    AU.eng.p = L.p; AU.eng.hi = L.p; AU.eng.done = false;
    for (i = 0; i < AU.E.length; i++) { if (i < L.p) { if (!AU.mark[i]) AU.mark[i] = 1; } else if (AU.mark[i] === 1) AU.mark[i] = 0; }
    AU.lock = true;
    paintAuto();
  }
  function paintAuto() {
    var np = (AU.active && AU.eng && AU.lock && !AU.eng.done) ? AU.eng.p : -1;
    AU.W.forEach(function (w, i) { var m = AU.mark[i]; w.classList.toggle("on", !!m); w.classList.toggle("x", m === 2); w.classList.toggle("nx", i === np); });
  }
  /* رُسمت الصفحة (من تقليب أو تغيير إعداد): أعد ربط الكلمات بالحالة الحالية */
  function autoOnRender() {
    if (AU.eng && AU.pg === cur && AU.E) { AU.W = [].slice.call(pageEl.querySelectorAll(".qw:not(.mq-n)")); AU.W.length = Math.min(AU.W.length, AU.E.length); paintAuto(); return; }
    var was = AU.active || AU.resume, seq = !!AU.resume && !AU.jumped; AU.eng = null; AU.resume = false; AU.jumped = false;
    if (AU.tr) { tilDrop(); AU.active = false; }
    autoPrepare(function () { if (was && on && isRB()) autoStart(); }, seq);
  }
  function autoStatus(force) {
    if (!AU.eng) return;
    if (!AU.active && !force) return;
    if (AU.active && !AU.lock) { setAs(T.anyPos); return; }
    var done = Math.max(0, Math.max(AU.eng.p, AU.eng.hi || 0) - AU.st), total = Math.max(1, AU.E.length - AU.st);
    setAs((AU.active ? T.listening : rbHint()) + (AU.active ? num(done) + " / " + num(total) + " " + T.words : "") + (AU.eng.err ? " · " + T.errs + " " + num(AU.eng.err) : ""), AU.eng.err ? "warn" : "");
  }
  function beep() {
    var n = Date.now(); if (n - AU.bt < 600) return; AU.bt = n;
    try {
      var a = AU.ac; if (!a) return;
      var t = a.currentTime, o = a.createOscillator(), gn = a.createGain();
      o.type = "sawtooth"; o.frequency.setValueAtTime(230, t); o.frequency.linearRampToValueAtTime(140, t + .3);
      gn.gain.setValueAtTime(.0001, t); gn.gain.exponentialRampToValueAtTime(.28, t + .03); gn.gain.exponentialRampToValueAtTime(.0001, t + .34);
      o.connect(gn); gn.connect(a.destination); o.start(t); o.stop(t + .36);
    } catch (e) {}
  }
  /* ===== التسميع بمحرك Tilawa (الأساسي). إن تعذّر على الجهاز رجع المحرك القديم تلقائيًا ===== */
  function tilOK() { return !AU.noT && !!G.MTilawa && !!G.MTilawa.track && (G.MTilawa.usable ? G.MTilawa.usable() : G.MTilawa.supported()); }
  /* المحرك مدعوم لكنه لم يُنزَّل بعد ولم يرفضه المستخدم: نسأله أولًا بدل تنزيله خفية */
  function needTil() { return !AU.noT && !!G.MTilawa && !!G.MTilawa.track && !!G.MTilawa.needs && G.MTilawa.needs(); }
  function tilItems() {
    var X = idx();
    return AU.E.map(function (e) { var k = X.keys[e.key]; return { s: e.s, a: e.a, o: e.i - X.first[k] }; });
  }
  function tilClose() { if (AU.mic) { try { AU.mic.close(); } catch (e) {} AU.mic = null; } }
  function tilDrop() { clearTimeout(AU.te); clearTimeout(AU.gt); AU.ending = false; if (AU.tr) { var t = AU.tr; AU.tr = null; t.drop(); } }
  function tilFail(e) {
    if (e && (e.name === "NotAllowedError" || e.name === "SecurityError")) { autoStop(true); setAs(T.micDenied, "bad"); renderAct(); return; }
    AU.noT = true; autoStop(true); autoStart();   /* تعذّر Tilawa (تنزيل أو جهاز): نكمل بالمحرك القديم */
  }
  function tilStart() {
    var tr, at;
    AU.useT = true; AU.active = true; AU.ending = false;
    AU.fresh = !(AU.seq && AU.eng.p === 0 && AU.lock);   /* بعد صفحة أتمّها القارئ: البداية من أول كلمة، وإلا فالموضع حر */
    at = (AU.lock && !AU.fresh) ? Math.min(AU.eng.p, AU.E.length - 1) : -1;
    AU.rr = -1;
    tr = AU.tr = G.MTilawa.track(tilItems(), { pos: function (ix) { tilPos(tr, ix); }, err: function (ix) { tilErr(tr, ix); }, fix: function (ix) { tilFix(tr, ix); }, jump: function (s, a) { jumpTo(tr, s, a); } });
    if (!G.MTilawa.ready()) setAs(T.prepText); else autoStatus(true);
    renderAct(); paintAuto();
    AU.mic.ready.then(function () { return tr.begin(AU.mic, at); })
      .then(function () { if (AU.tr === tr && AU.active) autoStatus(true); })
      .catch(function (e) { if (AU.tr === tr) tilFail(e); });
  }
  function tilPos(tr, ix) {
    var i, p = ix + 1, first;
    if (AU.tr !== tr || !AU.active || AU.ending) return;
    if (!AU.lock || AU.fresh) { first = !AU.lock; applyLock({ p: p }); if (first) AU.st = ix; AU.fresh = false; }
    else if (p > AU.eng.p) { for (i = AU.eng.p; i < p; i++) if (!AU.mark[i]) AU.mark[i] = 1; AU.eng.p = p; paintAuto(); }
    else if (ix < AU.eng.p - 1) {   /* أعاد القارئ من موضع أقدم: ما أعاده صحيحًا يزول خطؤه، ويكمل من حيث بلغ */
      AU.rr = AU.rr < 0 ? ix : Math.min(AU.rr, ix);
    } else if (AU.rr < 0) return;
    if (AU.rr >= 0) { for (i = AU.rr; i < p; i++) if (AU.mark[i] === 2) tilFix(tr, i); if (p >= AU.eng.p) AU.rr = -1; }
    autoStatus(true);
    if (AU.eng.p >= AU.E.length) tilEnd(tr);
  }
  /* القارئ يقرأ من صفحة غير المعروضة: ننتقل إلى صفحة ما يقرؤه ونكمل الإصغاء هناك (إلا في وضع «الحفظ») */
  /* تسلسل كلمات متتالٍ مما سمعناه لا يرد في المصحف كله إلا في موضع واحد، وهذا الموضع في صفحة غير المعروضة */
  function findElsewhere(T0, from, minN) {
    var o, n, r, rec, X;
    if (!RECS) return null;
    for (o = from; o <= Math.min(from + 8, T0.length - minN); o++) {
      for (n = minN; n <= Math.min(12, T0.length - o); n++) {
        r = search(RECS, T0.slice(o, o + n).join(" "));
        if (!r || !r.list.length) break;
        if (r.list.length === 1) { rec = r.list[0].r; X = idx(); return pageOfAyah(X, rec.s, rec.a) !== cur ? rec : null; }
      }
    }
    rec = locateAny(T0, from); X = idx();
    return rec && pageOfAyah(X, rec.s, rec.a) !== cur ? rec : null;
  }
  function jumpTo(tr, s, a) {
    var pg;
    if (tr && AU.tr !== tr) return;
    if (!AU.active || !on || !isRB()) return;
    pg = pageOfAyah(idx(), s, a); if (!pg || pg === cur) return;
    autoStop(true, true); AU.resume = true; AU.jumped = true; go(pg, s + ":" + a);
  }
  function tilFix(tr, ix) {
    if (AU.tr !== tr || AU.mark[ix] !== 2) return;
    AU.mark[ix] = 1; if (AU.eng.err > 0) AU.eng.err--; paintAuto(); autoStatus(true);
  }
  function tilErr(tr, ix) {
    if (AU.tr !== tr || !AU.active || !AU.lock || ix < AU.st || AU.mark[ix] === 2) return;
    if (AU.turnAt && Date.now() - AU.turnAt < 4000 && ix < 2 && AU.eng.p < 3) return;   /* صدى كلام الصفحة السابقة بعد الانتقال */
    AU.mark[ix] = 2; AU.eng.err++; beep(); rbShake(); paintAuto(); autoStatus(true);
  }
  /* بلغ القارئ آخر الصفحة: مهلة قصيرة لتأكيد خطأ في آخر الكلمات، ثم نحسم الجلسات ونُنهي */
  function tilEnd(tr, now) {
    if (AU.ending) return;
    if (AU.eng.err > 0 && !now) {   /* بقيت أخطاء: نمهل القارئ ليعيد القراءة ويصحّح، فإن زالت أو انتهت المهلة أنهينا */
      clearTimeout(AU.gt); AU.gt = setTimeout(function () { if (AU.tr === tr && AU.active && AU.eng.p >= AU.E.length) tilEnd(tr, true); }, 2500); return;
    }
    clearTimeout(AU.gt); AU.ending = true;
    AU.te = setTimeout(function () {
      tr.finish().then(function () { if (AU.tr !== tr || !AU.active) return; AU.ending = false; AU.eng.done = true; autoDone(); });
    }, 450);
  }
  function autoToggle() { if (AU.active) { autoStop(); setAs(T.stopped); renderAct(); } else autoStart(); }
  function autoStart() {
    if (AU.active) return;
    if (needTil()) {   /* رسالة تنزيل المحرك: إن وافق المستخدم نزّله ثم يضغط الميكروفون مجددًا، وإن اختار المتصفح أكملنا بتعرّف المتصفح */
      G.MTilawa.ensure().then(function (r) {
        if (!on) return;
        if (r === "browser" || r === "ready") autoStart();
        else if (r === "downloaded") { setAs(T.tilReady, "ok"); renderAct(); }
      });
      return;
    }
    var useT = tilOK();
    if (!useT && !autoSupported()) { setAs(T.noSR, "bad"); renderAct(); return; }
    try { AU.ac = (G.MusammiAC && G.MusammiAC()) || AU.ac || new (G.AudioContext || G.webkitAudioContext)(); if (AU.ac.state === "suspended") AU.ac.resume(); } catch (e) {}
    /* الميكروفون يُفتح مع أول نقرة (يشترطه آيفون)، ويبقى مفتوحًا عبر انتقال الصفحات حتى الإيقاف */
    if (useT && !AU.mic) { try { AU.mic = G.MTilawa.openMic(); } catch (e) { AU.mic = null; useT = false; } }
    if (!AU.eng || AU.pg !== cur) { autoPrepare(function () { autoStart(); }); return; }
    if (AU.eng.done) autoBuild(false);
    if (useT && AU.mic) return tilStart();
    if (!autoSupported()) { setAs(T.noSR, "bad"); renderAct(); return; }
    AU.useT = false; AU.fresh = true;   /* بعد كل تشغيل للميكروفون يجوز للقارئ أن يبدأ من موضع آخر */
    var SR = G.SpeechRecognition || G.webkitSpeechRecognition, r;
    try { r = new SR(); } catch (e) { setAs(T.noSR, "bad"); renderAct(); return; }
    r.lang = "ar-SA"; r.continuous = true; r.interimResults = true; r.maxAlternatives = 1;
    AU.cons = {};
    r.onresult = autoResult;
    r.onerror = function (e) {
      var c = e && e.error;
      if (c === "not-allowed" || c === "service-not-allowed") { autoStop(true); setAs(T.micDenied, "bad"); renderAct(); }
      else if (c === "network") { autoStop(true); setAs(T.srErr, "bad"); renderAct(); }
    };
    r.onend = function () { if (AU.active && AU.rec === r) { AU.cons = {}; setTimeout(function () { if (AU.active && AU.rec === r) { try { r.start(); } catch (x) {} } }, 150); } };
    AU.rec = r; AU.active = true;
    try { r.start(); } catch (e) { AU.active = false; AU.rec = null; setAs(T.srErr, "bad"); renderAct(); return; }
    autoStatus(true); renderAct(); paintAuto();
  }
  function autoStop(silent, keep) {
    var r = AU.rec; AU.active = false; AU.rec = null; clearTimeout(AU.gt);
    tilDrop(); if (!keep) tilClose();
    if (r) { try { r.onend = null; r.onresult = null; r.onerror = null; r.abort ? r.abort() : r.stop(); } catch (e) {} }
    try { if (AU.W && AU.W.length) paintAuto(); } catch (e) {}
    if (!silent) renderAct();
  }
  function autoResult(e) {
    if (!AU.active || !AU.eng) return;
    var i, res, fin, T0, c, out;
    for (i = e.resultIndex; i < e.results.length; i++) {
      res = e.results[i]; fin = !!res.isFinal; T0 = tokenize((res[0] && res[0].transcript) || ""); c = AU.cons[i] || 0;
      if (!AU.lock || AU.fresh) {
        var cu = AU.E[AU.eng.p], here = AU.lock && cu && cu.n && T0[c] && wsim(cu.n, T0[c]) >= AU.eng.tol, L;
        if (!here) {
          L = (T0.length - c >= 2 || fin) ? findStart(T0, c, fin) : null;
          if (L && (!AU.lock || L.p !== AU.eng.p)) { applyLock(L); c = L.j; AU.cons[i] = c; }
          else if (!AU.lock) {   /* لم يتبيّن الموضع في هذه الصفحة: نبحث في المصحف كله */
            var er = findElsewhere(T0, c, 4); if (er) { jumpTo(null, er.s, er.a); return; }
            if (fin) AU.cons[i] = T0.length; continue;
          }
        }
      }
      out = AU.eng.feed(T0, c, fin); AU.cons[i] = fin ? T0.length : c + out.used;
      if (AU.lock && T0.length >= 7) { var er2 = findElsewhere(T0, Math.max(0, T0.length - 10), 7); if (er2) { jumpTo(null, er2.s, er2.a); return; } }   /* انتقل القارئ إلى موضع آخر من المصحف */
      if (AU.fresh && out.ev.some(function (v) { return v.ok; })) AU.fresh = false;
      out.ev.forEach(function (v) {
        var w = AU.W[v.i]; AU.mark[v.i] = v.ok ? 1 : 2;
        if (w) { w.classList.add("on"); w.classList.toggle("x", !v.ok); }   /* الكلمة المصحَّحة (v.fix) تزول علامة خطئها وحدها */
        if (!v.ok) { beep(); rbShake(); }
      });
      paintAuto();
      if (AU.eng.done) {
        if (AU.eng.err > 0 && T0.length - c - out.used < 3) { clearTimeout(AU.gt); AU.gt = setTimeout(function () { if (AU.active && AU.eng && AU.eng.done) autoDone(); }, 2500); }   /* بقيت أخطاء: مهلة ليعيد القارئ ويصحّح */
        else { clearTimeout(AU.gt); autoDone(); return; }
      }
    }
    autoStatus(true);
  }
  function autoDone() {
    var a = A(), errs = AU.eng.err, t, nx = 0, msg;
    autoStop(true, true);
    if (a && M === "tasmee") { a.tas = a.tas || {}; a.tas[cur] = { d: todayKey(), ok: errs ? 0 : 1, a: 1, e: errs }; try { G.save(); } catch (x) {} afterTas(cur, !errs); }
    msg = errs ? T.doneErr.replace("%n", num(errs)) : T.doneOk;
    /* الصفحة التالية: ضمن مهمة اليوم إن وُجدت (وقد لا تكون متتالية)، وإلا الصفحة التي تليها في المصحف. في وضع «الحفظ» لا نقلب، فالحافظ يكرّر الصفحة الواحدة */
    if (S.t) {   /* «القلب التلقائي» من الإعدادات: ينتقل عند آخر كلمة في كل الأوضاع */
      t = section(cur, M === "tasmee" ? "tasmee" : "review"); nx = nextInTask(t, cur);
      if (!nx && cur < 604) nx = cur + 1;
    }
    setAs(nx ? msg + " · " + T.turning : msg, errs ? "warn" : "ok"); renderAct(); renderFin();
    if (!nx) { if (M !== "study") tilClose(); return; }
    AU.resume = true; AU.turnAt = Date.now(); AU.tm = setTimeout(function () { if (on && isRB() && AU.resume) go(nx); else tilClose(); }, 450);
  }

  /* ===== حالات الصفحات، شريط التنقل السريع، الإجراءات السريعة، وضع القراءة ===== */
  var STV = null, qnEl = null, slTm = 0, slDrag = false, toTm = 0, toFn = null;
  function gSave() { try { G.save(); } catch (e) {} }
  function rangeList(lo, hi) { var r = [], i; for (i = lo; i <= hi; i++) r.push(i); return r; }
  function planEnv() {
    var a = A(); if (!a || !G.MPlan || !G.ORD) return null;
    var tk = G.TK || [], k = todayKey(), dn = (a.log && a.log[k]) || {}, rev = [], rd = {}, nw = [], np = a.np | 0, N = a.N | 0, ord, cyc = 1;
    try { ord = G.ORD(); } catch (e) { return null; }
    tk.forEach(function (t) {
      if (t.id !== "old" && t.id !== "rec") return;
      (t.pgs || rangeList(t.lo, t.hi)).forEach(function (p) { rev.push(p); if (dn[t.id]) rd[p] = 1; });
    });
    if (np > 0) { if (dn.added) nw = ord.slice(Math.max(0, N - np), N); else if (taskOf("new")) nw = ord.slice(N, N + np); }
    try { if (G.plan && G.dayIdx) cyc = G.plan(G.dayIdx()).cyc || 1; } catch (e) {}
    return { mem: G.MPlan.pages(), todayNew: nw, rev: rev, revDone: rd, fr: a.fr, lr: a.lr, tas: a.tas, today: k, cyc: cyc, q0: a.q0 };
  }
  function stateArr() { var e = planEnv(); STV = e ? pageStates(e) : null; return STV; }
  function stOf(p) { return STV && STV[p] ? STV[p] : null; }
  function daysTxt(n) { return EN ? n + (n === 1 ? " day" : " days") : (n === 1 ? "يوم واحد" : n === 2 ? "يومان" : n <= 10 ? num(n) + " أيام" : num(n) + " يومًا"); }
  function stLabel(o) {
    if (!o) return "";
    if (o.s === "ok") return T.stOk;
    if (o.s === "rev") return T.stRev + (o.done ? " ✓" : "");
    if (o.s === "new") return T.stNew + (o.done ? " ✓" : "");
    if (o.s === "late") return o.why === "gap" ? T.stLateD.replace("%d", daysTxt(o.days)) : (o.why === "focus" ? T.stFr : T.stLate);
    return T.stNone;
  }
  function stDetail(o) {
    var t = "";
    if (o.s === "ok") t = T.dOk + (o.known && o.gap >= 0 ? " " + T.dLast.replace("%d", daysTxt(o.gap)) : "");
    else if (o.s === "rev") t = o.done ? T.dRevD : T.dRevT;
    else if (o.s === "new") t = o.done ? T.dNewD : T.dNewT;
    else if (o.s === "late") t = o.why === "gap" ? T.dLateG.replace("%d", daysTxt(o.days)) : (o.why === "tas" ? T.dLateT : T.dLateF);
    else t = T.dNone;
    if (o.fr && o.why !== "focus" && o.m) t += " " + T.dFr;
    return t;
  }
  function filterLabel(f) { return f === "mem" ? T.fMem : f === "rev" ? T.fRev : f === "late" ? T.fLate : T.fAll; }
  function matchF(f, o) { return f === "all" || (!!o && (f === "mem" ? o.m : f === "rev" ? o.s === "rev" : o.s === "late")); }
  function qnHTML() {
    function c(k, ic, t) { return '<button type="button" class="mq-qc" data-q="' + k + '">' + ic + "<span>" + t + "</span></button>"; }
    return '<div class="mq-tr2" id="mqQn">' + c("pos", ICON.pin, T.hifzPos) + c("rev", ICON.st_rev, T.qRev) + c("new", ICON.st_new, T.qNew) + c("nav", ICON.nav, T.qNav) +
      '<button type="button" class="mq-qc flt" data-q="flt" style="display:none"></button>' + '<button type="button" class="mq-qc" data-q="focus" aria-pressed="false">' + ICON.focus + "<span>" + T.qFoc + "</span></button></div>";
  }
  function paintState() {
    if (!built) return;
    var st = stateArr(), o = st ? st[cur] : null, ch = g("mqCh");
    if (!o) { ch.style.display = "none"; ov.style.setProperty("--mq-stc", "transparent"); }
    else {
      ch.style.display = ""; ch.className = "mq-chip s-" + o.s; ch.innerHTML = ICON["st_" + o.s] + "<span>" + esc(stLabel(o)) + "</span>";
      ch.setAttribute("aria-label", T.pgSt + ": " + stLabel(o));
      ov.style.setProperty("--mq-stc", o.s === "none" ? "transparent" : "var(--st-" + o.s + ")");
      tSub.textContent += " · " + stLabel(o);
    }
    qnPaint(st); paintStrip();
  }
  function qnPaint(st) {
    if (!qnEl) return;
    var a = A(), has = !!st, en = {
      pos: has && (a.N | 0) > 0, rev: has && !!reviewPage(), "new": has && (a.N | 0) < 604 && !!hifzPage()
    }, k, b, f = qnEl.querySelector('[data-q="flt"]'), fo = qnEl.querySelector('[data-q="focus"]');
    for (k in en) { b = qnEl.querySelector('[data-q="' + k + '"]'); if (b) { b.disabled = !en[k]; b.title = en[k] ? "" : T.aNoPlan; } }
    if (has && S.f !== "all") { f.style.display = ""; f.textContent = T.fT + ": " + filterLabel(S.f) + " ✕"; f.setAttribute("aria-label", T.fClr); } else f.style.display = "none";
    fo.setAttribute("aria-pressed", S.r ? "true" : "false");
  }
  /* ----- الانتقال بالتصفية ----- */
  function flip(d) {
    var n = cur + d;
    if (S.f !== "all" && stateArr()) { while (n >= 1 && n <= 604 && !matchF(S.f, STV[n])) n += d; if (n < 1 || n > 604) { toast(T.noMore); return; } }
    if (n < 1 || n > 604) return; go(n);
  }
  function setFilter(f) {
    S.f = (S.f === f && f !== "all") ? "all" : f; saveSet(); qnPaint(STV);
    if (sh3.classList.contains("on")) { renderFl(); paintMap(); }
  }
  /* ----- رسالة قصيرة مع تراجع ----- */
  function toast(msg, lab, fn) {
    if (!toastEl) return; clearTimeout(toTm); toFn = fn || null;
    ov.style.setProperty("--mq-tb", (botEl.offsetHeight > 0 && ov.classList.contains("bars")) ? botEl.offsetHeight + "px" : "0px");
    toastEl.innerHTML = "<span>" + esc(msg) + "</span>" + (lab ? '<button type="button" data-t="1">' + esc(lab) + "</button>" : "");
    toastEl.classList.add("on"); toTm = setTimeout(function () { toastEl.classList.remove("on"); toFn = null; }, lab ? 7000 : 3200);
  }
  /* ----- الأزرار السريعة أعلى الشاشة ----- */
  function quick(k) {
    var t, p;
    if (k === "nav") { fillNav(); showSheet(sh3); return; }
    if (k === "flt") { setFilter("all"); return; }
    if (k === "focus") { setFocus(!S.r); return; }
    closePanels();
    if (k === "pos") { p = G.MPlan && G.MPlan.last ? G.MPlan.last() : 0; if (p) { TASK = null; go(p); bars(true, 2200); } }
    else if (k === "rev") { t = taskOf("old") || taskOf("rec"); p = reviewPage(); if (p) { TASK = { lo: t.lo, hi: t.hi }; go(p); if (M === "read") setMode("review"); else bars(true, 2200); } }
    else if (k === "new") { p = hifzPage(); if (p) { TASK = { lo: p, hi: p }; go(p); if (M === "read") setMode("study"); else bars(true, 2200); } }
  }
  /* ----- نافذة الانتقال: السورة والجزء والحزب ورقم الصفحة ومنزلق، مع التصفية والمفتاح وخريطة المصحف ----- */
  function navLabel(p) { var s = surahOfPage(idx(), p); return T.pgW + " " + num(p) + " · " + (EN ? "" : "سورة ") + surahName(QV, s) + " · " + T.juz + " " + num(juzOf(p)) + " · " + T.hizb + " " + num(hizbOf(p)); }
  function fillNav() {
    var st = stateArr(), has = !!st, i, ho = "", h;
    for (i = 1; i <= 60; i++) ho += '<option value="' + i + '">' + T.hizb + " " + num(i) + "</option>";
    h = '<div class="mq-in"><h3>' + T.navT + '</h3><div class="mq-ng"><label><span>' + T.surah + '</span><select id="mqGs">' + selS.innerHTML + '</select></label><label><span>' + T.juzSel + '</span><select id="mqGj">' + selJ.innerHTML + '</select></label><label><span>' + T.hizb + '</span><select id="mqGh">' + ho + "</select></label></div>" +
      '<div class="mq-pgr"><label for="mqGp">' + T.pageNo + ' (' + num(1) + "–" + num(604) + ')</label><input type="number" id="mqGp" min="1" max="604" inputmode="numeric"><button type="button" class="mq-b p" data-g="p">' + T.go + '</button><button type="button" class="mq-b" data-g="l">' + T.lastRead + "</button></div>" +
      '<input type="range" class="mq-sl" id="mqGr" min="1" max="604" step="1" aria-label="' + T.slide + '"><div class="mq-sll" id="mqGl" aria-live="polite"></div>' +
      (has ? '<div class="mq-fl" id="mqFl" role="group" aria-label="' + T.fT + '"></div><div class="mq-lg" id="mqLg" aria-label="' + T.lgT + '"></div><div class="mq-mt">' + T.mapT + '</div><div class="mq-map" id="mqMap"></div>' : '<p class="mq-note">' + T.fNote + "</p>") +
      '<div class="mq-ft"><button type="button" class="p" data-x="1">' + T.done + "</button></div></div>";
    sh3.innerHTML = h; g("mqGr").dir = EN ? "ltr" : "rtl";
    if (has) { renderFl(); renderLg(); buildMap(); paintMap(); }
    syncNav(true);
  }
  function renderFl() {
    var cnt = { all: 604, mem: 0, rev: 0, late: 0 }, p, o, el = g("mqFl"); if (!el || !STV) return;
    for (p = 1; p <= 604; p++) { o = STV[p]; if (o.m) cnt.mem++; if (o.s === "rev") cnt.rev++; if (o.s === "late") cnt.late++; }
    el.innerHTML = ["all", "mem", "rev", "late"].map(function (f) { return '<button type="button" class="mq-fb" data-f="' + f + '" aria-pressed="' + (S.f === f) + '"><span>' + filterLabel(f) + "</span><b>" + num(cnt[f]) + "</b></button>"; }).join("");
  }
  function renderLg() {
    var el = g("mqLg"); if (!el) return;
    el.innerHTML = [["ok", T.stOk], ["rev", T.stRev], ["new", T.stNew], ["late", T.stLateL], ["none", T.stNone]].map(function (x) { return '<span><i class="mq-sd s-' + x[0] + '"></i>' + x[1] + "</span>"; }).join("");
  }
  function buildMap() {
    var h = "", j, p, a, b, o; if (!STV) return;
    for (j = 1; j <= 30; j++) {
      a = juzStart(j); b = j >= 30 ? 604 : juzStart(j + 1) - 1; h += '<div class="mq-mr"><span class="mq-mj">' + num(j) + "</span>";
      for (p = a; p <= b; p++) { o = STV[p]; h += '<button type="button" class="mq-pc s-' + o.s + '" data-p="' + p + '" aria-label="' + T.pgW + " " + num(p) + " — " + esc(stLabel(o)) + '" title="' + T.pgW + " " + num(p) + " — " + esc(stLabel(o)) + '"></button>'; }
      h += "</div>";
    }
    g("mqMap").innerHTML = h;
  }
  function paintMap() {
    var m = g("mqMap"); if (!m || !STV) return;
    [].forEach.call(m.querySelectorAll(".mq-pc"), function (c) { var p = +c.dataset.p; c.classList.toggle("dim", S.f !== "all" && !matchF(S.f, STV[p])); c.classList.toggle("cur", p === cur); });
  }
  function syncNav(force) {
    if (!sh3 || (!force && !sh3.classList.contains("on"))) return;
    var gs = g("mqGs"), gp = g("mqGp"), gr = g("mqGr"); if (!gs) return;
    gs.value = selS.value; g("mqGj").value = selJ.value; g("mqGh").value = hizbOf(cur);
    if (D.activeElement !== gp) gp.value = cur; gp.removeAttribute("aria-invalid");
    if (!slDrag) { gr.value = cur; g("mqGl").textContent = navLabel(cur); }
    paintMap();
  }
  function navClick(e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.dataset.f) { setFilter(b.dataset.f); return; }
    if (b.dataset.p) { closePanels(); go(+b.dataset.p); bars(true, 2200); return; }
    if (b.dataset.g === "p") { var v = Math.round(+g("mqGp").value); if (!(v >= 1 && v <= 604)) { g("mqGp").setAttribute("aria-invalid", "true"); toast(T.pgHint); } }
  }
  /* ----- إجراءات الصفحة المرتبطة بالخطة ----- */
  function memList(a) { var f = G.memFlags(a.mem), o = [], p; for (p = 1; p <= 604; p++) if (f[p]) o.push(p); return o; }
  function refreshAll() {
    try { G.render(); } catch (e) {}
    stateArr(); paintState(); renderAct(); renderFin();
    if (sh4.classList.contains("on")) fillPage();
    if (sh3.classList.contains("on")) { renderFl(); buildMap(); paintMap(); }
  }
  function markMem(p) {
    var a = A(); if (!a || !G.memFlags || !G.runsOf) return;
    if (G.ensureMem) G.ensureMem();
    if (G.MPlan.pages().indexOf(p) >= 0) return;
    var ps = memList(a); ps.push(p); a.mem = G.runsOf(ps); a.N = (a.N | 0) + 1; a.lr = a.lr || {}; a.lr[p] = todayKey();
    gSave(); refreshAll(); toast(T.tMarked.replace("%p", num(p)), T.tUndo, function () { unmarkMem(p, true); });
  }
  function unmarkMem(p, quiet) {
    var a = A(); if (!a || !G.memFlags || !G.runsOf) return;
    if (G.ensureMem) G.ensureMem();
    if (!G.memFlags(a.mem)[p]) { toast(T.tSetup); return; }
    a.mem = G.runsOf(memList(a).filter(function (x) { return x !== p; })); a.N = Math.max(0, (a.N | 0) - 1);
    if (a.lr) delete a.lr[p]; if (a.fr) delete a.fr[p];
    gSave(); refreshAll(); toast(T.tUnm.replace("%p", num(p)));
  }
  function startHere(p) {
    var a = A(); if (!a || !G.MPlan) return;
    var ps = G.MPlan.pages().slice(); a.mem = G.runsOf(ps); a.N = ps.length; a.ns = p;   /* يُثبَّت المحفوظ الحالي ثم يتغيّر موضع بدء الحفظ الجديد فقط */
    gSave(); refreshAll(); toast(T.tStart.replace("%p", num(p)));
  }
  function finishNew() {
    var a = A(), t = taskOf("new"); if (!a || !t) return;
    try { G.setTask("new", true); var dn = a.log[todayKey()]; dn.pr = dn.pr || {}; dn.pr["new"] = [t.lo, t.hi, t.t]; G.save(); } catch (e) {}
    refreshAll();
  }
  function frToggle(p) {
    var a = A(); if (!a) return; a.fr = a.fr || {};
    if (a.fr[p]) { delete a.fr[p]; toast(T.tFrDel); } else { a.fr[p] = 1; toast(T.tFrAdd); }
    gSave(); refreshAll();
  }
  function logRev(p) {
    var a = A(); if (!a) return; a.lr = a.lr || {}; a.lr[p] = todayKey(); if (a.fr) delete a.fr[p];
    if (a.tas && a.tas[p] && a.tas[p].ok === 0) a.tas[p].c = 1;
    gSave(); refreshAll(); toast(T.tLog.replace("%p", num(p)));
  }
  function afterTas(p, ok) {
    var a = A(); if (!a) return;
    if (ok && a.fr && a.fr[p]) { delete a.fr[p]; gSave(); toast(T.tFrAuto); }
    try { G.render(); } catch (e) {} stateArr(); paintState();
  }
  function editSetup() { close(); var eb = g("editBtn"); if (eb) eb.click(); try { G.scrollTo(0, 0); } catch (e) {} }
  function fillPage() {
    var st = stateArr(), o = st && st[cur], a = A(), h, b = [], inMem = false, s = surahOfPage(idx(), cur);
    h = '<div class="mq-in"><h3>' + T.pgW + " " + num(cur) + " · " + (EN ? "" : "سورة ") + surahName(QV, s) + " · " + T.juz + " " + num(juzOf(cur)) + "</h3>";
    if (!o) h += '<p class="mq-note">' + T.aNoPlan + "</p>";
    else {
      try { if (G.ensureMem) G.ensureMem(); inMem = !!G.memFlags(a.mem)[cur]; } catch (e) {}
      h += '<span class="mq-chip s-' + o.s + '">' + ICON["st_" + o.s] + "<span>" + esc(stLabel(o)) + '</span></span><p class="mq-sdet">' + esc(stDetail(o)) + "</p>";
      if (o.s === "none") { b.push(["mark", T.aMark, 1]); b.push(["start", T.aStart]); }
      if (o.s === "new" && !o.done) b.push(["finnew", T.aFinNew, 1]);
      if (o.m) b.push(["fr", o.fr ? T.aFrDel : T.aFrAdd]);
      if (o.m && (o.s === "late" || o.fr)) b.push(["log", T.aLog]);
    }
    b.push(["cnt", T.aCnt]);
    if (o) { b.push(["edit", T.aEdit]); if (inMem) b.push(["unmark", T.aUnmark]); }
    h += '<div class="mq-ab">' + b.map(function (x) { return '<button type="button" class="mq-b' + (x[2] ? " p" : "") + '" data-pa="' + x[0] + '">' + x[1] + "</button>"; }).join("") + "</div>" +
      '<div class="mq-ft"><button type="button" class="p" data-x="1">' + T.done + "</button></div></div>";
    sh4.innerHTML = h;
  }
  function paClick(e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.dataset.x) { closePanels(); return; }
    var k = b.dataset.pa; if (!k) return;
    if (k === "mark") markMem(cur); else if (k === "start") startHere(cur); else if (k === "finnew") finishNew();
    else if (k === "fr") frToggle(cur); else if (k === "log") logRev(cur); else if (k === "edit") editSetup();
    else if (k === "cnt") { fillCounter(); showSheet(sh5); }
    else if (k === "unmark") { if (G.confirm ? G.confirm(T.aUnmarkQ) : true) unmarkMem(cur); }
  }
  /* ----- عدّاد التكرار لهذه الصفحة ----- */
  function openCounter() { fillCounter(); showSheet(sh5); }
  function fillCounter() {
    var a = A(), r = (a && a.rep && a.rep[cur]) || 0, C = 326.73, d = C * Math.min(r, 30) / 30, ang = (-90 + 360 * 9 / 30) * Math.PI / 180, h, msg;
    h = '<div class="mq-in"><h3>' + T.cT + " — " + T.pgW + " " + num(cur) + "</h3>";
    if (!a) h += '<p class="mq-note">' + T.aNoPlan + "</p>";
    else {
      msg = r >= 30 ? T.cMast : (r >= 9 ? T.cMem : T.cLeft.replace("%n", num(9 - r)));
      h += '<div class="mq-cn"><div class="mq-cr"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" fill="none" stroke="var(--mq-line)" stroke-width="10"/><circle cx="60" cy="60" r="52" fill="none" stroke="var(--st-ok)" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + d.toFixed(1) + " " + C + '" transform="rotate(-90 60 60)"/><line x1="' + (60 + 45 * Math.cos(ang)).toFixed(1) + '" y1="' + (60 + 45 * Math.sin(ang)).toFixed(1) + '" x2="' + (60 + 59 * Math.cos(ang)).toFixed(1) + '" y2="' + (60 + 59 * Math.sin(ang)).toFixed(1) + '" stroke="var(--mq-ink)" stroke-width="2.5"/></svg><div class="t"><b>' + num(r) + "</b><small>" + T.cOf + '</small></div></div><div class="mq-cm" role="status">' + msg + '</div><div class="mq-cb"><button type="button" data-c="-" aria-label="' + T.cMinus + '">' + T.cMinus + '</button><button type="button" class="p" data-c="+">' + T.cPlus + '</button><button type="button" data-c="0">' + T.cReset + "</button></div></div>";
    }
    sh5.innerHTML = h + '<div class="mq-ft"><button type="button" class="p" data-x="1">' + T.done + "</button></div></div>";
  }
  function cnClick(e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.dataset.x) { closePanels(); return; }
    var a = A(), c = b.dataset.c; if (!a || !c) return;
    a.rep = a.rep || {}; var r = a.rep[cur] || 0;
    if (c === "+") { r++; try { navigator.vibrate && navigator.vibrate(8); } catch (x) {} } else if (c === "-") r = Math.max(0, r - 1); else r = 0;
    a.rep[cur] = Math.min(999, r); gSave(); fillCounter(); renderAct();
  }
  /* ----- وضع القراءة: يخفي كل شيء عدا شريط رفيع بالمهمة الحالية وزر خطة اليوم ----- */
  function taskInfo() {
    var a = A(), t = a ? section(cur, M === "study" ? "study" : (M === "tasmee" ? "tasmee" : "review")) : null, dn, i, q, n, d = T.pgW + " " + num(cur), r = { k: "free", l: M === "study" ? T.mStudy : M === "review" ? T.mReview : M === "tasmee" ? T.mTasmee : T.kFree, d: d };
    if (!t) return r;
    dn = (a.log && a.log[todayKey()]) || {};
    r.k = t.id === "new" ? "new" : "rev"; r.l = r.k === "new" ? T.kNew : T.kRev;
    if (t.pgs && t.pgs.length > 1) { q = t.pgs.slice().sort(function (x, y) { return x - y; }); i = q.indexOf(cur) + 1; n = q.length; }
    else if (t.hi > t.lo) { i = cur - t.lo + 1; n = t.hi - t.lo + 1; }
    if (n > 1 && i > 0) r.d += " · " + num(i) + "/" + num(n);
    if (dn[t.id]) r.d += " ✓";
    return r;
  }
  function paintStrip() {
    if (!built || !S.r) return;
    var f = g("mqFs"), ti = taskInfo(), o = stOf(cur);
    f.innerHTML = '<span class="fk s-' + (ti.k === "free" ? (o ? o.s : "none") : ti.k) + '"><i></i><b>' + esc(ti.l) + "</b><small>" + esc(ti.d) + '</small></span><button type="button" data-f="plan">' + ICON.list + "<span>" + T.planBtn + '</span></button><button type="button" data-f="exit" aria-label="' + T.focOff + '" title="' + T.focOff + '">' + ICON.x + "</button>";
  }
  function setFocus(v) {
    S.r = v ? 1 : 0; saveSet(); applySet(); closePanels();
    if (v && !ov.classList.contains("tr")) bars(false);
    paintStrip(); qnPaint(STV); measure(); setTimeout(fit, 60);
  }
  function goPlan() {
    close();
    var nb = D.querySelector('nav button[data-t="today"]'); if (nb) nb.click();
    setTimeout(function () { var t = g("dayTitle") || g("tasks"); if (t && t.scrollIntoView) t.scrollIntoView({ block: "start", behavior: "smooth" }); }, 90);
  }
  function openFocus() {
    build(); loadSet();
    var a = A(), fr = a && a.fr ? Object.keys(a.fr).map(Number).filter(function (p) { return a.fr[p]; }).sort(function (x, y) { return x - y; }) : [];
    if (!fr.length) return;
    S.f = "late"; saveSet(); TASK = null; open(fr[0], { mode: "review" });
  }
  function wire3() {
    qnEl = g("mqQn");
    qnEl.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b || b.disabled) return; quick(b.dataset.q); });
    g("mqCh").addEventListener("click", function () { fillPage(); showSheet(sh4); });
    g("mqFs").addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; if (b.dataset.f === "plan") goPlan(); else if (b.dataset.f === "exit") setFocus(false); });
    g("mqR").addEventListener("click", function () { setFocus(!S.r); });
    sh3.classList.add("tp");
    sh3.addEventListener("click", navClick); sh4.addEventListener("click", paClick); sh5.addEventListener("click", cnClick);
    sh3.addEventListener("input", function (e) {
      if (e.target.id !== "mqGr") return; var v = +e.target.value; slDrag = true; g("mqGp").value = v; g("mqGl").textContent = navLabel(v);
      clearTimeout(slTm); slTm = setTimeout(function () { go(v); }, 380);
    });
    sh3.addEventListener("change", function (e) { if (e.target.id === "mqGr") { clearTimeout(slTm); slDrag = false; go(+e.target.value); } });
    sh3.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.id === "mqGp") { var b = sh3.querySelector('[data-g="p"]'); if (b) b.click(); } });
    toastEl.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b && toFn) { var f = toFn; toFn = null; toastEl.classList.remove("on"); f(); } });
  }

  /* ----- ربط المصحف الموحَّد ببقية التطبيق ----- */
  function hookNav() {
    var nav = D.querySelector("nav"); if (!nav) return;
    /* تبويب «المصحف» يفتح الشاشة الموحَّدة مباشرة (بدل تبويب قرآني القديم) */
    nav.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("button");
      if (b && b.dataset.t === "qurani") { e.stopPropagation(); e.preventDefault(); TASK = null; open(0, { mode: "read" }); }
    }, true);
    var oq = g("openQ"); if (oq) oq.onclick = function () { TASK = null; open(0, { mode: "read" }); };
    /* أزرار «اقرأ / راجع / سمّع» في خطة اليوم وخريطتي تفتح المصحف الموحَّد في الصفحة والوضع المناسبين */
    G.tjGoTask = function (lo, hi, m) { openTask(+lo || 1, +hi || +lo || 1, m); };
  }
  function openTask(lo, hi, m) {
    TASK = { lo: lo, hi: hi };
    open(lo, { mode: (m === "study" || m === "review" || m === "tasmee") ? m : (m === "auto" ? "tasmee" : "read") });
  }

  /* ===== (قديم) خيارا الخانة: قرآني | مصحفي — لم يعد مستعملًا بعد الدمج ===== */
  var seg = null, noteEl = null;
  function segSet(v) {
    if (!seg) return;
    [].forEach.call(seg.children, function (b) { b.setAttribute("aria-pressed", b.dataset.v === v ? "true" : "false"); });
    if (noteEl) noteEl.textContent = v === "m" ? T.noteM : T.noteQ;
  }
  function initSeg() {
    var sec = g("t-qurani"); if (!sec || g("mqSeg")) return;
    seg = el("div", "seg mq-seg"); seg.id = "mqSeg"; seg.setAttribute("role", "group");
    var a = el("button", "", T.seg1), b = el("button", "", T.seg2);
    a.type = "button"; b.type = "button"; a.dataset.v = "q"; b.dataset.v = "m";
    seg.appendChild(a); seg.appendChild(b);
    noteEl = el("p", "mq-note"); noteEl.id = "mqNote";
    sec.insertBefore(noteEl, sec.firstChild); sec.insertBefore(seg, sec.firstChild); segSet("q");
    seg.addEventListener("click", function (e) { var t = e.target.closest("button"); if (!t) return; if (t.dataset.v === "m") { segSet("m"); open(); } else segSet("q"); });
  }

  D.addEventListener("click", function (e) {
    var r = e.target.closest && e.target.closest("#mq .mq-r"); if (r) jump(+r.dataset.s, +r.dataset.a);
  });
  D.addEventListener("input", function (e) {
    if (e.target && e.target.id === "mqSi") { clearTimeout(sTm); sTm = setTimeout(runSearch, 220); }
  });

  /* ===== تذكير سورة الكهف كل جمعة =====
     بطاقة هادئة تظهر مرة واحدة فقط في اليوم عند فتح التطبيق يوم الجمعة، ولا تظهر أثناء الترحيب أو تسجيل الدخول.
     وإن سمح المستخدم بالإشعارات يُرسَل إشعار نظام أيضًا (وتُسجَّل مزامنة دورية في المتصفحات التي تدعمها). */
  function ymd(d) { return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function kahfSeen() { try { return localStorage.getItem("mshf_kahf") || ""; } catch (e) { return ""; } }
  function kahfMark() { try { localStorage.setItem("mshf_kahf", ymd(new Date())); } catch (e) {} }
  function kahfAsk() {
    try { if ("Notification" in G && Notification.permission === "default") Notification.requestPermission().then(kahfPeriodic, function () {}); else kahfPeriodic(); } catch (e) {}
  }
  function kahfPeriodic() {
    try {
      if (!(navigator.serviceWorker && "Notification" in G && Notification.permission === "granted")) return;
      navigator.serviceWorker.ready.then(function (reg) { if (reg.periodicSync && reg.periodicSync.register) reg.periodicSync.register("kahf-friday", { minInterval: 12 * 3600 * 1000 }).catch(function () {}); });
    } catch (e) {}
  }
  function kahfBlocked() {
    var onb = g("onb"); if (onb && !onb.classList.contains("hide")) return true;
    var mw = g("mainWrap"); if (mw && mw.classList.contains("hide")) return true;
    if (g("rbAsk") || on) return true;
    return false;
  }
  var kahfEl = null;
  function kahfHide() { if (!kahfEl) return; var n = kahfEl; kahfEl = null; n.classList.remove("on"); setTimeout(function () { n.remove(); }, 600); }
  function kahfShow() {
    if (kahfEl) return;
    var n = el("div", "mq-kh"); n.setAttribute("role", "status");
    n.innerHTML = "<b>" + T.kahfT + "</b><p>" + T.kahfH + "</p><small>" + T.kahfSrc + '</small><div class="kb"><button type="button" class="p" data-a="go">' + T.kahfGo + '</button><button type="button" data-a="no">' + T.kahfLater + "</button></div>";
    D.body.appendChild(n); kahfEl = n; kahfMark();
    requestAnimationFrame(function () { requestAnimationFrame(function () { if (kahfEl === n) n.classList.add("on"); }); });
    n.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.dataset.a === "go") { kahfHide(); try { segSet("m"); } catch (x) {} open(idx().spage[18]); } else kahfHide();
    });
    setTimeout(function () { if (kahfEl === n) kahfHide(); }, 5000);   /* يظهر خمس ثوانٍ ثم يختفي */
  }
  function kahfSys() {
    try {
      if (!("Notification" in G) || Notification.permission !== "granted" || !navigator.serviceWorker) return;
      navigator.serviceWorker.ready.then(function (reg) {
        reg.showNotification(T.kahfT, { body: T.kahfH + "\n" + T.kahfSrc, tag: "kahf-friday", icon: "img/icon-192.png", data: { url: "./#kahf" } }).then(function () {
          setTimeout(function () { try { reg.getNotifications({ tag: "kahf-friday" }).then(function (l) { l.forEach(function (n) { n.close(); }); }); } catch (e) {} }, 5000);   /* إشعار النظام أيضًا خمس ثوانٍ */
        }).catch(function () {});
      });
    } catch (e) {}
  }
  function kahfCheck() {
    loadSet();
    if (!S.k || new Date().getDay() !== 5 || kahfSeen() === ymd(new Date())) return;
    if (kahfBlocked()) return;
    kahfShow(); kahfSys();
  }
  function kahfInit() {
    setTimeout(kahfCheck, 3500);
    setInterval(kahfCheck, 30000);   /* إن كان التطبيق مشغولًا بالترحيب أو المصحف يوم الجمعة فيُعاد الفحص حتى يظهر التذكير مرة واحدة */
    D.addEventListener("pointerdown", function ask() {   /* أول لمسة: نطلب إذن الإشعارات مرة واحدة ليصل التذكير كإشعار نظام */
      D.removeEventListener("pointerdown", ask, true); loadSet();
      try { if (S.k && "Notification" in G && Notification.permission === "default" && !localStorage.getItem("mshf_kahf_ask")) { localStorage.setItem("mshf_kahf_ask", "1"); kahfAsk(); } } catch (e) {}
    }, true);
    D.addEventListener("visibilitychange", function () { if (D.visibilityState === "visible") setTimeout(kahfCheck, 1200); });
    if (/#kahf/.test(location.hash)) setTimeout(function () { try { segSet("m"); } catch (x) {} open(idx().spage[18]); try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {} }, 900);
    try { navigator.serviceWorker && navigator.serviceWorker.addEventListener("message", function (e) { if (e.data && e.data.type === "OPEN_KAHF") { try { segSet("m"); } catch (x) {} open(idx().spage[18]); } }); } catch (e) {}
    kahfPeriodic();
  }

  hookNav(); kahfInit();
  /* عند تغيير «شكل صفحات المصحف» (من الإعدادات أو من هنا) يُعاد رسم الصفحة فورًا */
  D.addEventListener("mpref", function () { if (!built) return; applySet(); if (on) render(cur, true); });
  G.Mushafi = { openFocus: openFocus, open: open, close: close, goto: function (p) { build(); go(p); }, openTask: openTask, mode: function (m) { if (on) setMode(m); } };
})(typeof window !== "undefined" ? window : this);

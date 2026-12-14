/* ===== تعلّم التجويد والمخارج =====
   دروس (فيديو + ملخص) واختبارات بلا ميكروفون (موثوقة) وتمارين نطق بالميكروفون (تجريبية) على محرك Tilawa المدمج.
   المحتوى كله في أعلى الملف ليسهل تعديله. */
(function (G) {
  "use strict";
  var D = document, $ = function (id) { return D.getElementById(id); };
  var AR = function (n) { return String(n).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[d]; }); };

  /* ---------- الإعداد: فيديوهات الشيخ أيمن رشدي سويد (تُضمَّن من يوتيوب ولا تُنزَّل ولا تُرفع) ----------
     PLAYLIST: ضع هنا معرّف قائمة التشغيل (القيمة بعد list= في الرابط) من «قوائم التشغيل» في قناة الشيخ الرسمية،
     فتظهر الدورة كاملة بترتيبها الأصلي. وفي الدروس يمكن وضع فيديو مفرد بمعرّفه (id) أو قائمة (list). */
  var CHANNEL = "https://www.youtube.com/@Dr.AymanSwaid";
  var PLAYLIST = "";
  var PLAYLIST_TITLE = "شرح كتاب التجويد المصور — الدورة كاملة";

  var UNITS = [
    { id: "intro", t: "مقدمة في علم التجويد", d: "معنى التجويد وحكمه واللحن",
      videos: [{ t: "الحلقة ١: مقدمة في علم التجويد", id: "H6WTnSZ6G-0" }, { t: "الحلقة ٢: مقدمة في علم التجويد (٢)", id: "ChtM254qsdU" }],
      notes: ["التجويد في اللغة: التحسين، وفي الاصطلاح: إعطاء كل حرف حقه ومستحقه من الصفات والأحكام.", "العلم بأحكام التجويد فرض كفاية، والعمل به بتجنّب اللحن فرض على كل قارئ.", "اللحن الجلي: خطأ ظاهر في اللفظ يغيّر حرفًا بحرف أو حركةً بحركة، ويعرفه عامة القرّاء.", "اللحن الخفي: خطأ في الصفات والأحكام الدقيقة (كترك الغنة أو تقصير المد)، ولا يعرفه إلا المتقنون."],
      quiz: [
        { q: "التجويد في اللغة معناه:", o: ["التحسين", "الإسراع", "الحفظ", "الترتيل فقط"], a: 0, w: "التجويد لغةً التحسين، ومنه: جوّد الشيء إذا أحسنه." },
        { q: "التجويد في الاصطلاح هو:", o: ["قراءة القرآن بسرعة", "إعطاء كل حرف حقه ومستحقه", "تحسين الصوت فقط", "معرفة معاني الآيات"], a: 1, w: "حق الحرف صفاته اللازمة، ومستحقه ما يعرض له من أحكام كالإدغام والإخفاء." },
        { q: "تغيير حرف بحرف أو حركة بحركة يسمى:", o: ["لحنًا خفيًا", "لحنًا جليًا", "وقفًا", "ترقيقًا"], a: 1, w: "هذا هو اللحن الجلي، وهو الذي يظهر لعامة القرّاء." },
        { q: "ترك الغنة أو تقصير المد من:", o: ["اللحن الجلي", "اللحن الخفي", "الوقف التام", "الابتداء"], a: 1, w: "هذه أخطاء في الأحكام والصفات لا يدركها إلا المتقنون، فتسمى لحنًا خفيًا." }
      ] },
    { id: "makharij", t: "مخارج الحروف", d: "الجوف والحلق واللسان والشفتان والخيشوم",
      videos: [], notes: ["المخارج العامة خمسة: الجوف، والحلق، واللسان، والشفتان، والخيشوم.", "الجوف: خلاء الفم والحلق، ومنه حروف المدّ الثلاثة: الألف الساكنة بعد فتح، والواو الساكنة بعد ضم، والياء الساكنة بعد كسر.", "الحلق ستة أحرف: الهمزة والهاء (أقصاه)، والعين والحاء (وسطه)، والغين والخاء (أدناه).", "الشفتان: الباء والميم والواو غير المدية من انطباقهما، والفاء من باطن الشفة السفلى مع أطراف الثنايا العليا.", "الخيشوم: مخرج الغنة، وهي صفة ملازمة للنون والميم."],
      quiz: [
        { q: "عدد المخارج العامة للحروف:", o: ["ثلاثة", "أربعة", "خمسة", "ستة"], a: 2, w: "الجوف والحلق واللسان والشفتان والخيشوم." },
        { q: "أي هذه الحروف من الحلق؟", o: ["ب", "ع", "ق", "ف"], a: 1, w: "العين من وسط الحلق، والقاف من اللسان، والباء من الشفتين، والفاء من الشفة والثنايا." },
        { q: "حروف المدّ الثلاثة مخرجها:", o: ["الحلق", "الشفتان", "الجوف", "الخيشوم"], a: 2, w: "مخرجها الجوف، وهو خلاء الفم والحلق." },
        { q: "حروف الحلق ستة، فأيها ليس منها؟", o: ["ح", "خ", "غ", "ج"], a: 3, w: "الجيم من وسط اللسان مع الحنك الأعلى." },
        { q: "الغنة تخرج من:", o: ["الخيشوم", "الحلق", "الشفتين", "طرف اللسان"], a: 0, w: "الخيشوم هو الفراغ الأنفي، ومنه تخرج الغنة." }
      ] },
    { id: "close", t: "الحروف المتقاربة", d: "الضاد والظاء، الثاء والسين والذال والزاي، الصاد والسين",
      videos: [], notes: ["الضاد: من أول حافة اللسان مع ما يليها من الأضراس العليا، وهي مفخمة مستعلية مطبقة.", "الظاء والذال والثاء (اللثوية): من طرف اللسان مع أطراف الثنايا العليا.", "الظاء تخالف الذال والثاء بالتفخيم والإطباق، فالظاء مفخمة والذال والثاء مرققتان.", "الصاد والسين والزاي (الأسلية): من طرف اللسان مع أطراف الثنايا السفلى، والصاد مفخمة مطبقة والسين والزاي مرققتان.", "الطاء والدال والتاء (النطعية): من طرف اللسان مع أصول الثنايا العليا، والطاء مفخمة مطبقة."],
      quiz: [
        { q: "الضاد تخرج من:", o: ["طرف اللسان مع الثنايا", "حافة اللسان مع الأضراس", "الشفتين", "الحلق"], a: 1, w: "الضاد من أول حافة اللسان مع ما يليها من الأضراس العليا، لا من طرفه." },
        { q: "أي هذه الحروف لثوية؟", o: ["ض", "ص", "ظ", "ط"], a: 2, w: "الظاء والذال والثاء لثوية، ومخرجها طرف اللسان مع أطراف الثنايا العليا." },
        { q: "الفرق بين الظاء والذال:", o: ["الظاء مفخمة والذال مرققة", "الظاء مرققة والذال مفخمة", "لا فرق", "الذال مطبقة"], a: 0, w: "كلاهما لثوي، لكن الظاء مفخمة مستعلية مطبقة." },
        { q: "أي هذه الحروف مفخم مطبق؟", o: ["س", "ز", "ص", "ث"], a: 2, w: "الصاد مفخمة مطبقة، أما السين والزاي والثاء فمرققة." },
        { q: "الطاء والدال والتاء تخرج من:", o: ["أصول الثنايا العليا مع طرف اللسان", "الحلق", "الجوف", "الشفتين"], a: 0, w: "هي الحروف النطعية، لأن مخرجها من نطع الغار الأعلى." }
      ] },
    { id: "noon", t: "أحكام النون الساكنة والتنوين", d: "إظهار، إدغام، إقلاب، إخفاء",
      videos: [], notes: ["أحكامها أربعة: الإظهار، والإدغام، والإقلاب، والإخفاء.", "الإظهار الحلقي عند ستة أحرف: ء هـ ع ح غ خ.", "الإدغام عند ستة أحرف يجمعها «يرملون»: بغنة في «ينمو»، وبلا غنة في اللام والراء.", "الإقلاب عند الباء فقط: تقلب النون الساكنة والتنوين ميمًا مخفاة بغنة.", "الإخفاء عند خمسة عشر حرفًا هي باقي الحروف."],
      quiz: [
        { q: "عدد أحكام النون الساكنة والتنوين:", o: ["ثلاثة", "أربعة", "خمسة", "ستة"], a: 1, w: "الإظهار والإدغام والإقلاب والإخفاء." },
        { q: "الإقلاب يكون عند حرف:", o: ["الميم", "الباء", "الراء", "الياء"], a: 1, w: "تقلب النون الساكنة أو التنوين ميمًا مخفاة بغنة عند الباء." },
        { q: "أي هذه من حروف الإظهار الحلقي؟", o: ["ر", "ع", "ب", "ي"], a: 1, w: "حروف الإظهار: ء هـ ع ح غ خ." },
        { q: "حروف الإدغام مجموعة في كلمة:", o: ["يرملون", "قطب جد", "بحجتك", "فحثه"], a: 0, w: "«يرملون»: الياء والراء والميم واللام والواو والنون." },
        { q: "عدد حروف الإخفاء:", o: ["ستة", "ستة عشر", "خمسة عشر", "خمسة"], a: 2, w: "هي باقي حروف الهجاء بعد الإظهار والإدغام والإقلاب: خمسة عشر حرفًا." }
      ] },
    { id: "meem", t: "أحكام الميم الساكنة", d: "إخفاء شفوي، إدغام مثلين، إظهار شفوي",
      videos: [], notes: ["الإخفاء الشفوي: عند الباء فقط، مع غنة.", "إدغام المثلين الصغير: عند الميم، مع غنة.", "الإظهار الشفوي: عند باقي الحروف، ويكون أشد عند الواو والفاء حتى لا تُخفى."],
      quiz: [
        { q: "الإخفاء الشفوي يكون عند:", o: ["الميم", "الباء", "الفاء", "الواو"], a: 1, w: "الميم الساكنة تخفى عند الباء مع غنة." },
        { q: "إذا جاء بعد الميم الساكنة ميم، فالحكم:", o: ["إخفاء شفوي", "إظهار شفوي", "إدغام مثلين صغير", "إقلاب"], a: 2, w: "هو إدغام مثلين صغير مع غنة." },
        { q: "الإظهار الشفوي عند:", o: ["الباء والميم", "الباء فقط", "باقي الحروف", "حروف الحلق فقط"], a: 2, w: "يكون عند ما سوى الباء والميم." }
      ] },
    { id: "madd", t: "المدود", d: "الطبيعي، المتصل، المنفصل، اللازم، العارض",
      videos: [], notes: ["المد الطبيعي مقداره حركتان، ولا يقوم ذات الحرف إلا به.", "المد المتصل: همزة بعد حرف المد في كلمة واحدة، وهو واجب.", "المد المنفصل: همزة بعد حرف المد في كلمتين، وهو جائز.", "المد اللازم: سكون أصلي بعد حرف المد، ومقداره ست حركات.", "المد العارض للسكون: يعرض بسبب الوقف، ويجوز فيه ٢ أو ٤ أو ٦ حركات."],
      quiz: [
        { q: "مقدار المد الطبيعي:", o: ["حركتان", "أربع حركات", "ست حركات", "حركة واحدة"], a: 0, w: "المد الطبيعي حركتان بلا زيادة ولا نقص." },
        { q: "المد المتصل يكون:", o: ["جائزًا", "واجبًا", "ممنوعًا", "لازمًا"], a: 1, w: "المتصل واجب، والمنفصل جائز." },
        { q: "المد اللازم مقداره:", o: ["حركتان", "أربع", "ست حركات", "حركة"], a: 2, w: "سببه سكون أصلي بعد حرف المد، فيمد ست حركات." },
        { q: "في المد المنفصل تكون الهمزة:", o: ["في الكلمة نفسها", "في كلمة بعد حرف المد", "ساكنة", "غير موجودة"], a: 1, w: "حرف المد في آخر كلمة، والهمزة في أول التي بعدها." }
      ] },
    { id: "qalq", t: "القلقلة", d: "قطب جد، صغرى وكبرى",
      videos: [], notes: ["القلقلة: اضطراب المخرج عند النطق بالحرف الساكن حتى يُسمع له نبرة قوية.", "حروفها خمسة يجمعها «قطب جد»: ق ط ب ج د.", "القلقلة الصغرى: إذا كان الحرف ساكنًا في وسط الكلمة. والكبرى: إذا كان في آخرها عند الوقف."],
      quiz: [
        { q: "حروف القلقلة تجمعها:", o: ["قطب جد", "يرملون", "فحثه شخص", "بحجتك"], a: 0, w: "ق ط ب ج د." },
        { q: "كم حرفًا للقلقلة؟", o: ["أربعة", "خمسة", "ستة", "سبعة"], a: 1, w: "خمسة أحرف." },
        { q: "القلقلة الكبرى تكون:", o: ["في وسط الكلمة", "في آخر الكلمة عند الوقف", "عند الابتداء", "في أول الآية"], a: 1, w: "الكبرى عند الوقف على الحرف، والصغرى في وسط الكلمة." }
      ] }
  ];

  /* تمارين النطق: آيات قصيرة فيها الحرف المقصود. المحرك يحكم على الكلمات، فنُبرز كلمات الحرف ونعلّق على ما يخصّها */
  var SN = { 1: "الفاتحة", 93: "الضحى", 94: "الشرح", 99: "الزلزلة", 100: "العاديات", 105: "الفيل", 107: "الماعون", 108: "الكوثر", 110: "النصر", 112: "الإخلاص", 113: "الفلق", 114: "الناس" };
  var DRILLS = [
    { id: "d", t: "الضاد", l: "ض", s: 93, f: 1, e: 3, tip: "الضاد تخرج من حافة اللسان مع الأضراس العليا، لا من طرفه كالظاء." },
    { id: "z", t: "الظاء", l: "ظ", s: 94, f: 1, e: 3, tip: "الظاء تخرج من طرف اللسان مع أطراف الثنايا العليا، وهي مفخمة." },
    { id: "th", t: "الثاء", l: "ث", s: 100, f: 1, e: 5, tip: "الثاء من طرف اللسان مع أطراف الثنايا العليا، مرققة وليست سينًا." },
    { id: "dh", t: "الذال", l: "ذ", s: 107, f: 1, e: 3, tip: "الذال من طرف اللسان مع أطراف الثنايا العليا، مرققة وليست زايًا." },
    { id: "zy", t: "الزاي", l: "ز", s: 99, f: 1, e: 3, tip: "الزاي من طرف اللسان مع أطراف الثنايا السفلى، مرققة مجهورة." },
    { id: "sd", t: "الصاد", l: "ص", s: 110, f: 1, e: 3, tip: "الصاد مفخمة مطبقة، وليست سينًا." },
    { id: "ta", t: "الطاء", l: "ط", s: 105, f: 3, e: 5, tip: "الطاء مفخمة مطبقة، وليست تاءً." },
    { id: "h", t: "الحاء", l: "ح", s: 1, f: 1, e: 3, tip: "الحاء من وسط الحلق، مهموسة، وليست هاءً." },
    { id: "hh", t: "الهاء", l: "ه", s: 112, f: 1, e: 4, tip: "الهاء من أقصى الحلق، خفيفة مهموسة." },
    { id: "ay", t: "العين", l: "ع", s: 108, f: 1, e: 3, tip: "العين من وسط الحلق، وليست همزة." },
    { id: "q", t: "القاف", l: "ق", s: 113, f: 1, e: 3, tip: "القاف من أقصى اللسان مع ما يحاذيه من الحنك الأعلى، وليست كافًا." },
    { id: "kh", t: "الخاء", l: "خ", s: 114, f: 4, e: 6, tip: "الخاء من أدنى الحلق، مهموسة مستعلية." },
    { id: "qq", t: "القلقلة (الدال)", l: "د", s: 112, f: 1, e: 4, tip: "اجعل للدال الساكنة نبرة قوية عند الوقف: أحد، الصمد." }
  ];

  /* ---------- حالة محفوظة ---------- */
  var KEY = "tjl1", ST = (function () { try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { return {}; } })();
  ST.q = ST.q || {}; ST.dr = ST.dr || {};
  function save() { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) {} }

  /* ---------- النصوص والتنسيق ---------- */
  var QT = null, Q = null;
  function loadQ(cb) {
    if (Q) return cb(true);
    (G.MQText ? G.MQText.get() : fetch("data/quran-text.json").then(function (r) { return r.json(); })).then(function (j) { Q = j; cb(true); }).catch(function () { cb(false); });
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function plain(s) { return s.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "").replace(/\u0671/g, "ا"); }
  function css() {
    if ($("tjCss")) return;
    var st = D.createElement("style"); st.id = "tjCss";
    st.textContent = "#tjl{position:fixed;inset:0;z-index:9000;background:var(--bg);color:var(--ink);overflow:auto;direction:rtl;padding:calc(env(safe-area-inset-top,0px) + 10px) 14px calc(env(safe-area-inset-bottom,0px) + 24px)}" +
      "#tjl .tj-in{max-width:640px;margin:0 auto}#tjl .tj-top{display:flex;align-items:center;gap:10px;margin-bottom:10px}#tjl .tj-top h2{flex:1;margin:0;font-size:19px}" +
      "#tjl .tj-bd{font-size:11px;background:var(--warn);color:#fff;border-radius:8px;padding:2px 8px;font-weight:700}" +
      "#tjl .tj-tabs{display:flex;gap:8px;margin:6px 0 12px}#tjl .tj-tabs button{flex:1}#tjl .tj-tabs button[aria-pressed=true]{background:var(--acc);border-color:var(--acc);color:#fff}" +
      "#tjl .tj-u{display:flex;align-items:center;gap:12px;width:100%;text-align:right;margin-bottom:10px;padding:14px}#tjl .tj-u b{display:block;font-size:16px}#tjl .tj-u small{color:var(--mut)}#tjl .tj-n{flex:none;width:34px;height:34px;border-radius:50%;background:var(--acc2);color:var(--acc);display:flex;align-items:center;justify-content:center;font-weight:800}" +
      "#tjl .tj-u.ok .tj-n{background:var(--ok);color:#fff}#tjl iframe{width:100%;aspect-ratio:16/9;border:0;border-radius:12px;background:#000;display:block}" +
      "#tjl .tj-v{margin-bottom:14px}#tjl .tj-v h4{margin:0 0 6px;font-size:14px}#tjl ul.tj-nt{padding:0 18px 0 0;line-height:1.9;margin:8px 0}" +
      "#tjl .tj-opt{display:block;width:100%;text-align:right;margin:8px 0;padding:12px}#tjl .tj-opt.ok{background:var(--ok);border-color:var(--ok);color:#fff}#tjl .tj-opt.no{background:#b3261e;border-color:#b3261e;color:#fff}" +
      "#tjl .tj-ay{font-family:'Amiri Quran','Amiri',serif;font-size:26px;line-height:2.1;text-align:center;margin:10px 0}#tjl .tj-ay span{padding:0 3px;border-radius:6px}#tjl .tj-ay .t{background:var(--acc2);outline:1px dashed var(--acc)}#tjl .tj-ay .g{color:var(--ok)}#tjl .tj-ay .x{color:#fff;background:#b3261e}" +
      "#tjl .tj-res{border-radius:12px;padding:12px 14px;margin:10px 0;line-height:1.8}#tjl .tj-res.g{background:#e6f5ee;color:#0a5a40}#tjl .tj-res.b{background:#fdeceb;color:#8c1d18}#tjl .tj-res.w{background:#fff4e0;color:#8a5200}" +
      "#tjl .tj-sub{color:var(--mut);font-size:13px;line-height:1.8}#tjl .tj-dr{display:flex;align-items:center;gap:10px;width:100%;text-align:right;margin-bottom:8px;padding:12px}#tjl .tj-dr small{display:block}#tjl .tj-dr .l{flex:none;width:38px;height:38px;border-radius:10px;background:var(--acc2);color:var(--acc);font-size:22px;display:flex;align-items:center;justify-content:center;font-family:'Amiri Quran',serif}" +
      ".tj-entry{display:flex;align-items:center;gap:12px;width:100%;text-align:right;margin-bottom:14px}.tj-entry b{display:block;font-size:16px}.tj-entry small{color:var(--mut)}";
    D.head.appendChild(st);
  }
  function btn(t, cls, fn) { var b = D.createElement("button"); b.type = "button"; if (cls) b.className = cls; b.innerHTML = t; if (fn) b.onclick = fn; return b; }
  function el(tag, cls, html) { var e = D.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  var root = null, cur = { tab: "les" }, drillStop = null;

  function open() {
    css();
    if (!root) { root = D.createElement("div"); root.id = "tjl"; root.setAttribute("role", "dialog"); root.setAttribute("aria-label", "تعلّم التجويد"); D.body.appendChild(root); }
    root.hidden = false; D.body.style.overflow = "hidden"; cur = { tab: "les" }; home();
  }
  function close() { stopDrill(); if (root) root.hidden = true; D.body.style.overflow = ""; }
  function shell(title, back, fn) {
    root.innerHTML = ""; root.scrollTop = 0;
    var in_ = el("div", "tj-in"), top = el("div", "tj-top");
    top.appendChild(btn(back ? "‹ رجوع" : "✕ إغلاق", "", function () { stopDrill(); if (back) back(); else close(); }));
    top.appendChild(el("h2", "", title)); top.appendChild(el("span", "tj-bd", "تجريبي"));
    in_.appendChild(top); root.appendChild(in_); fn(in_);
  }

  /* ---------- الرئيسية ---------- */
  function home() {
    shell("تعلّم التجويد والمخارج", null, function (p) {
      var tabs = el("div", "tj-tabs");
      [["les", "الدروس والاختبارات"], ["dr", "تدريب النطق"]].forEach(function (x) {
        var b = btn(x[1], "", function () { cur.tab = x[0]; home(); }); b.setAttribute("aria-pressed", String(cur.tab === x[0])); tabs.appendChild(b);
      });
      p.appendChild(tabs);
      if (cur.tab === "les") lessons(p); else drills(p);
      p.appendChild(el("p", "tj-sub", "مساعد للتعلّم والتدريب، ولا يغني عن التلقّي من مقرئ مجاز. المحتوى قيد المراجعة من مختص."));
    });
  }
  function lessons(p) {
    if (PLAYLIST) {
      var c = el("div", "card tj-v", "<h4>" + esc(PLAYLIST_TITLE) + "</h4>");
      c.appendChild(frame("https://www.youtube-nocookie.com/embed/videoseries?list=" + encodeURIComponent(PLAYLIST) + "&rel=0")); p.appendChild(c);
    }
    UNITS.forEach(function (u, i) {
      var sc = ST.q[u.id], b = btn("<span class='tj-n'>" + (sc != null && sc >= u.quiz.length ? "✓" : AR(i + 1)) + "</span><span style='flex:1'><b>" + esc(u.t) + "</b><small>" + esc(u.d) + (sc != null ? " — أفضل نتيجة " + AR(sc) + "/" + AR(u.quiz.length) : "") + "</small></span>", "tj-u card" + (sc != null && sc >= u.quiz.length ? " ok" : ""), function () { unit(u); });
      p.appendChild(b);
    });
  }
  function frame(src) {
    var f = D.createElement("iframe"); f.src = src; f.loading = "lazy"; f.allowFullscreen = true; f.title = "فيديو تعليمي";
    f.setAttribute("allow", "accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"); f.setAttribute("referrerpolicy", "strict-origin-when-cross-origin"); return f;
  }

  /* ---------- الدرس ---------- */
  function unit(u) {
    shell(u.t, home, function (p) {
      if (u.videos && u.videos.length) {
        u.videos.forEach(function (v) { var c = el("div", "card tj-v", "<h4>" + esc(v.t) + "</h4>"); c.appendChild(frame("https://www.youtube-nocookie.com/embed/" + encodeURIComponent(v.id) + "?rel=0")); p.appendChild(c); });
      } else {
        p.appendChild(el("div", "card", "<b>فيديو هذا الدرس</b><p class='tj-sub'>سيُضاف شرح الشيخ أيمن سويد لهذا الباب قريبًا. يمكنك مشاهدة دروسه الآن من قناته الرسمية.</p><a href='" + CHANNEL + "' target='_blank' rel='noopener'>فتح قناة الشيخ على يوتيوب ›</a>"));
      }
      var n = el("div", "card", "<h3 style='margin:0 0 4px'>خلاصة الدرس</h3>");
      var ul = el("ul", "tj-nt"); u.notes.forEach(function (x) { ul.appendChild(el("li", "", esc(x))); }); n.appendChild(ul); p.appendChild(n);
      p.appendChild(btn("ابدأ اختبار الدرس (" + AR(u.quiz.length) + " أسئلة)", "p", function () { quiz(u); })).style.width = "100%";
    });
  }

  /* ---------- الاختبار (بلا ميكروفون، موثوق) ---------- */
  function quiz(u) {
    var i = 0, ok = 0;
    function show() {
      shell("اختبار: " + u.t, function () { unit(u); }, function (p) {
        if (i >= u.quiz.length) {
          if (ST.q[u.id] == null || ok > ST.q[u.id]) ST.q[u.id] = ok; save();
          var full = ok === u.quiz.length;
          p.appendChild(el("div", "card", "<h2 style='text-align:center;margin:0'>" + AR(ok) + " / " + AR(u.quiz.length) + "</h2><p class='tj-sub' style='text-align:center'>" + (full ? "ما شاء الله، أتقنت هذا الدرس." : "راجع الخلاصة وأعد المحاولة.") + "</p>"));
          p.appendChild(btn("إعادة الاختبار", "", function () { i = 0; ok = 0; show(); })); p.appendChild(btn(" العودة للدرس", "", function () { unit(u); })); return;
        }
        var q = u.quiz[i], c = el("div", "card", "<div class='tj-sub'>السؤال " + AR(i + 1) + " من " + AR(u.quiz.length) + "</div><h3 style='margin:6px 0 10px'>" + esc(q.q) + "</h3>"), fb = el("div", "tj-res", ""), answered = false;
        fb.style.display = "none";
        q.o.forEach(function (t, k) {
          var b = btn(esc(t), "tj-opt", function () {
            if (answered) return; answered = true;
            var right = k === q.a; if (right) ok++;
            [].forEach.call(c.querySelectorAll(".tj-opt"), function (x, m) { if (m === q.a) x.classList.add("ok"); else if (m === k) x.classList.add("no"); });
            fb.className = "tj-res " + (right ? "g" : "b"); fb.style.display = ""; fb.innerHTML = (right ? "أحسنت. " : "الصواب: " + esc(q.o[q.a]) + ". ") + esc(q.w);
            c.appendChild(btn(i + 1 >= u.quiz.length ? "النتيجة" : "التالي", "p", function () { i++; show(); }));
          }); c.appendChild(b);
        });
        c.appendChild(fb); p.appendChild(c);
      });
    }
    show();
  }

  /* ---------- تدريب النطق بالميكروفون (محرك Tilawa) ---------- */
  function drills(p) {
    var M = G.MTilawa, why = "";
    if (!M || !M.supported()) why = "هذا الجهاز أو المتصفح لا يدعم محرك التسميع الذكي، فتمارين الميكروفون غير متاحة هنا. الدروس والاختبارات متاحة.";
    else if (M.weak && M.weak()) why = "اكتشف التطبيق أن جهازك قد يكون ضعيفًا فعُطّلت تمارين الميكروفون. إن كان جهازك قويًا فاجعل الإعدادات ← وضع الجهاز الضعيف ← «معطّل» وستعمل التمارين.";
    else if (!M.installed()) why = "تمارين النطق تحتاج محرك التسميع الذكي (يُنزَّل مرة واحدة). فعّله من الإعدادات ← محرك التسميع الذكي.";
    p.appendChild(el("div", "tj-res w", "تمرين تجريبي: اقرأ الآية بصوت واضح وهادئ. المحرك يحكم على نطق الكلمات، وقد يخطئ أحيانًا، فإن شككت في الحكم فاسأل معلّمًا مجازًا."));
    if (why) p.appendChild(el("div", "card", esc(why)));
    DRILLS.forEach(function (d) {
      var r = ST.dr[d.id], b = btn("<span class='l'>" + esc(d.l) + "</span><span style='flex:1'><b>" + esc(d.t) + "</b><small class='tj-sub'>" + esc("سورة " + SN[d.s] + " آية " + AR(d.f) + (d.e > d.f ? "–" + AR(d.e) : "")) + (r ? " — " + AR(r.ok) + " نجاح من " + AR(r.n) : "") + "</small></span>", "tj-dr card", function () { drill(d); });
      if (why) b.disabled = true; p.appendChild(b);
    });
  }
  function stopDrill() { if (drillStop) { try { drillStop(true); } catch (e) {} drillStop = null; } }

  function drill(d) {
    loadQ(function (ok) {
      if (!ok) { alert("تعذّر تحميل النص."); return; }
      shell("تدريب: " + d.t, function () { cur.tab = "dr"; home(); }, function (p) {
        var words = [], a, toks;
        for (a = d.f; a <= d.e; a++) { toks = (Q[d.s + ":" + a] || "").trim().split(/\s+/); toks.forEach(function (t, j) { words.push({ a: a, w: j + 1, raw: t, tgt: plain(t).indexOf(d.l) >= 0 }); }); }
        var box = el("div", "tj-ay"), spans = words.map(function (w) { var s = el("span", w.tgt ? "t" : "", esc(w.raw)); box.appendChild(s); box.appendChild(D.createTextNode(" ")); return s; });
        var c = el("div", "card", "<div class='tj-sub'>الحرف المقصود: <b>" + esc(d.t) + "</b> — الكلمات المظلّلة فيها هذا الحرف</div>"); c.appendChild(box);
        var res = el("div", "tj-res", ""); res.style.display = "none";
        var go = btn("🎤 ابدأ القراءة", "p", null), tip = el("p", "tj-sub", esc(d.tip));
        go.style.width = "100%"; c.appendChild(go); c.appendChild(res); c.appendChild(tip); p.appendChild(c);
        go.onclick = function () { if (drillStop) { drillStop(false); return; } run(d, words, spans, go, res); };
      });
    });
  }

  function run(d, words, spans, go, res) {
    var M = G.MTilawa, mic = null, ses = null, q = [], bad = {}, hi = -1, seen = false, done = false, ending = false, peak = 0, t0 = Date.now(), iv = null, endT = null, index = {};
    words.forEach(function (w, i) { index[w.a + ":" + w.w] = i; });
    function idxOf(r) { if (!r || r.surah !== d.s) return -1; var k = index[r.ayah + ":" + r.word]; return k == null ? -1 : k; }
    function paint() { spans.forEach(function (s, i) { s.classList.toggle("g", i <= hi && !bad[i]); s.classList.toggle("x", !!bad[i]); }); }
    function setGo(t) { go.innerHTML = t; }
    res.style.display = "none"; spans.forEach(function (s) { s.classList.remove("g", "x"); });
    setGo("⏹ إنهاء"); go.disabled = false;
    function cleanup() { clearInterval(iv); clearTimeout(endT); try { if (mic) mic.close(); } catch (e) {} try { if (ses) ses.dispose(); } catch (e) {} mic = null; ses = null; drillStop = null; setGo("🎤 أعد المحاولة"); }
    function verdict(unclear) {
      if (done) return; done = true; cleanup(); paint();
      var tb = [], ob = [], i, n = words.length;
      for (i in bad) { (words[i].tgt ? tb : ob).push(words[i].raw); }
      var reached = hi >= n - 1, kind, html;
      if (unclear || (!reached && !tb.length && !ob.length)) { kind = "w"; html = "لم أسمع قراءتك كاملة بوضوح، فلا أحكم. أعد المحاولة في مكان هادئ وقرّب الجوال."; }
      else if (tb.length) { kind = "b"; html = "تحتاج تحسين نطق: <b>" + esc(tb.join("، ")) + "</b>.<br>" + esc(d.tip); }
      else if (ob.length) { kind = "w"; html = "نطق الحرف المقصود جيد، لكن لي ملاحظة على: <b>" + esc(ob.join("، ")) + "</b>. أعد المحاولة."; }
      else { kind = "g"; html = "أحسنت، لم أرصد خطأً في نطق هذه الآيات."; }
      res.className = "tj-res " + kind; res.innerHTML = html; res.style.display = "";
      var r = ST.dr[d.id] || { ok: 0, n: 0 }; if (!unclear && reached) { r.n++; if (kind === "g") r.ok++; ST.dr[d.id] = r; save(); }
    }
    function judgeSoon() { if (done || ending) return; ending = true; try { if (mic) mic.listen(null); } catch (e) {} var fin = function () { verdict(!seen); }; setTimeout(fin, 1300); if (ses) ses.end().then(fin, fin); else fin(); }
    drillStop = function (silent) { if (silent) { done = true; cleanup(); return; } judgeSoon(); };
    function onEvent(e) {
      if (done) return; var k;
      if (e.type === "position" && e.state === "locked" && e.observed && e.observed[0]) {
        k = idxOf(e.observed[0].word); if (k < 0) return; seen = true;
        if (k > hi) hi = k;
        if (hi >= words.length - 1) { clearTimeout(endT); endT = setTimeout(judgeSoon, 700); }
      } else if (e.type === "checker" && e.state === "confirmed") { k = idxOf(e.location); if (k >= 0) bad[k] = 1; }
      else if (e.type === "checker" && e.state === "resolved") { k = idxOf(e.location); if (k >= 0) delete bad[k]; }
      else return;
      paint();
    }
    function failMsg(e) {
      var n = (e && e.name) || "";
      if (e && e.engine) return "<small style='display:block;direction:ltr;text-align:left;opacity:.8;margin-bottom:6px'>" + esc(String(e.message || "").slice(0, 160)) + "</small>" + (navigator.onLine === false ? "تعذّر تحميل محرك التسميع لأنك غير متصل بالإنترنت. اتصل ثم أعد المحاولة." : "تعذّر تحميل محرك التسميع الذكي. تأكد من الإنترنت ثم أعد المحاولة، أو أعد تنزيله من الإعدادات ← محرك التسميع الذكي.");
      if (n === "NotAllowedError" || n === "SecurityError" || n === "PermissionDeniedError") return "لم يُسمح للتطبيق باستعمال الميكروفون. افتح إعدادات الهاتف ← المتصفح (أو التطبيق) ← الميكروفون، ثم اسمح به وأعد المحاولة.";
      if (n === "NotFoundError" || n === "OverconstrainedError") return "لم يُعثر على ميكروفون في هذا الجهاز.";
      if (n === "NotReadableError" || n === "AbortError") return "الميكروفون مستعمل في تطبيق آخر. أغلق التطبيقات التي تستعمله وأعد المحاولة.";
      return "تعذّر تشغيل الميكروفون. أعد المحاولة، وإن تكرّر فأغلق التطبيق وافتحه من جديد.";
    }
    try {
      mic = M.openMic();
      mic.listen(function (pcm, rate) {
        if (done || ending) return; var i, a2; for (i = 0; i < pcm.length; i += 8) { a2 = pcm[i] < 0 ? -pcm[i] : pcm[i]; if (a2 > peak) peak = a2; }
        if (ses) ses.pushAudio(pcm, rate).catch(function () {}); else if (q.length < 300) q.push([pcm, rate]);
      });
      mic.ready.then(function () { return M.load().catch(function (e) { var x = new Error((e && e.message) || "engine"); x.engine = true; throw x; }); }).then(function (til) {
        if (done) return;
        ses = til.startMemorization({ surah: d.s, fromAyah: d.f, toAyah: d.e }, M.policy()); ses.subscribe(onEvent);
        q.splice(0).forEach(function (c) { ses.pushAudio(c[0], c[1]).catch(function () {}); });
      }).catch(function (e) { verdict(true); res.innerHTML = failMsg(e); if (e && e.engine && M.check) M.check(); });
      iv = setInterval(function () {
        var el_ = Date.now() - t0;
        if (!seen && el_ > 14000) { judgeSoon(); }            /* لم نسمع شيئًا مفهومًا */
        else if (el_ > 90000) judgeSoon();                      /* حدّ أقصى */
      }, 500);
    } catch (e) { verdict(true); res.innerHTML = failMsg(e); }
  }

  /* ---------- بطاقة الدخول في الصفحة الرئيسية وصفحة «الطريقة» ---------- */
  function entry() {
    css();
    ["t-how", "t-today"].forEach(function (id) {
      var host = $(id); if (!host || host.querySelector(".tj-entry")) return;
      var b = btn("<span style='font-size:30px'>🎓</span><span style='flex:1'><b>تعلّم التجويد والمخارج</b><small>دروس الشيخ أيمن سويد واختبارات وتدريب نطق (تجريبي)</small></span>", "tj-entry card", open);
      var g = id === "t-today" ? $("robotGreet") : null;
      host.insertBefore(b, g ? g.nextSibling : host.firstChild);
    });
  }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", entry); else entry();
  G.MTajweed = { open: open, close: close };
})(window);

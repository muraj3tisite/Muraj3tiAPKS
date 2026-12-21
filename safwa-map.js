/* خريطة «اقرأ وارتقِ»: لكل حلقة طريق صاعد إلى باب الجنة، ويتقدّم الطائر بقدر الإجابات الصحيحة */
(function () {
  "use strict";
  var D = document, W = 360;
  function css() {
    if (D.getElementById("sfMapCss")) return;
    var s = D.createElement("style"); s.id = "sfMapCss";
    s.textContent = ".sfm{border-radius:22px;overflow:hidden;margin:10px 0;background:linear-gradient(#3a2d6b,#123a63 35%,#0b2b33);color:#fff;text-align:center;box-shadow:0 8px 26px rgba(0,0,0,.3)}.sfm h3{margin:0;padding:14px 10px 0;color:#ffe9a0}.sfm p{margin:4px 14px;font-size:13px;line-height:1.9;color:#dbe7ff}.sfm>svg{display:block;width:100%;max-width:460px;margin:0 auto}.sfm text{fill:#fff;font-weight:700;font-size:12px;font-family:inherit;direction:rtl}.sfm .tw{animation:sfmTw 2.4s ease-in-out infinite}.sfm .cl{animation:sfmCl 11s ease-in-out infinite alternate}.sfm .fl{animation:sfmFl 1.6s ease-in-out infinite alternate}.sfm .ry{transform-origin:180px 96px;animation:sfmRy 30s linear infinite}.sfm .rv{stroke-dasharray:14 10;animation:sfmRv 2s linear infinite}@keyframes sfmTw{50%{opacity:.15}}@keyframes sfmCl{to{transform:translateX(40px)}}@keyframes sfmFl{to{transform:translateY(-6px)}}@keyframes sfmRy{to{transform:rotate(360deg)}}@keyframes sfmRv{to{stroke-dashoffset:-48}}";
    D.head.appendChild(s);
  }
  window.SafwaMap = function (ep, st) {
    css();
    var n = ep.sections.length, H = n * 110 + 200, P = 0, stars = 0, all = 0, pts = [], i;
    ep.sections.forEach(function (s, k) { var r = st && st[k], t = s.quiz.length; all += t; if (r && r.d) { P += (r.s || 0) / t; stars += r.s || 0; } });
    for (i = 0; i <= n; i++) pts.push([i === n ? 180 : i % 2 ? 265 : 95, H - 55 - i * 110]);
    var g = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="خريطة الرحلة">';
    for (i = 0; i < 30; i++) g += '<circle class="tw" cx="' + (i * 97 % 350 + 5) + '" cy="' + (i * 53 % (H * 0.6) + 6) + '" r="' + (1 + i % 3 * 0.5) + '" fill="#fff" style="animation-delay:' + (i % 7) * 0.3 + 's"/>';
    for (i = 0; i < 3; i++) g += '<g class="cl" style="animation-delay:-' + i * 4 + 's" opacity=".14" fill="#fff"><ellipse cx="' + (60 + i * 110) + '" cy="' + (230 + i * 150) + '" rx="42" ry="13"/><ellipse cx="' + (80 + i * 110) + '" cy="' + (221 + i * 150) + '" rx="24" ry="13"/></g>';
    /* باب الجنة والأشجار والنهر */
    g += '<g class="ry" stroke="#ffe9a0" stroke-width="3" opacity=".25">';
    for (i = 0; i < 12; i++) g += '<path d="M180 96V22" transform="rotate(' + i * 30 + ' 180 96)"/>';
    g += '</g><path d="M142 130V78q0-34 38-48q38 14 38 48v52z" fill="url(#gY)"/><path d="M156 130V82q0-22 24-34q24 12 24 34v48z" fill="#fffbe8" opacity="' + (P >= n ? 1 : 0.45) + '"/>';
    [[112, 122], [248, 122], [88, 132], [272, 132]].forEach(function (t) { g += '<path d="M' + t[0] + " " + t[1] + 'v-18" stroke="#8a5a2b" stroke-width="4"/><circle cx="' + t[0] + '" cy="' + (t[1] - 27) + '" r="14" fill="url(#gG)"/>'; });
    g += '<path class="rv" d="M20 150q60-18 120 0t120 0t90 0" fill="none" stroke="url(#gT)" stroke-width="5" opacity=".8"/>';
    for (i = 0; i < n; i++) {
      var a = pts[i], b = pts[i + 1], d = "M" + a + "C" + a[0] + " " + (a[1] - 65) + " " + b[0] + " " + (b[1] + 65) + " " + b;
      g += '<path d="' + d + '" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="9" stroke-linecap="round" stroke-dasharray="2 14"/><path class="sg" d="' + d + '" fill="none" stroke="url(#gY)" stroke-width="7" stroke-linecap="round"/>';
    }
    g += '<circle cx="' + pts[0][0] + '" cy="' + pts[0][1] + '" r="11" fill="url(#gT)"/><text x="' + pts[0][0] + '" y="' + (pts[0][1] + 32) + '" text-anchor="middle">البداية</text>';
    for (i = 1; i <= n; i++) {
      var p = pts[i], r = st && st[i - 1], sc = r && r.d ? r.s || 0 : 0, t = ep.sections[i - 1].quiz.length, on = P >= i - 0.001;
      if (i < n) g += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="19" fill="' + (on ? "url(#gY)" : "#17325c") + '" stroke="#e9c977" stroke-width="3"/><text x="' + p[0] + '" y="' + (p[1] + 4) + '" text-anchor="middle" style="fill:' + (on ? "#3a2600" : "#fff") + '">' + "٠١٢٣٤٥٦٧٨٩"[i] + "</text>";
      var lx = i === n ? 180 : p[0], ly = i === n ? p[1] + 42 : p[1] + 35;
      g += '<text x="' + lx + '" y="' + ly + '" text-anchor="middle" paint-order="stroke" stroke="#0b1f3d" stroke-width="3">' + ep.sections[i - 1].title + "</text>";
      for (var q = 0; q < t; q++) g += '<path transform="translate(' + (lx + (q - (t - 1) / 2) * 16 - 7) + " " + (ly + 5) + ') scale(.22)" d="M32 4l8 19 21 2-16 14 5 21-18-11-18 11 5-21L3 25l21-2z" fill="' + (q < sc ? "url(#gY)" : "#47608a") + '"/>';
    }
    g += '<g class="tr"><circle r="23" fill="#fff" opacity=".18"/><g class="fl">' + window.SafwaStage._glyph("bird").replace("<svg", '<svg x="-24" y="-30" width="48" height="48"') + "</g></g></svg>";
    var box = D.createElement("div"); box.className = "sfm";
    box.innerHTML = "<h3>اقرأ وارتقِ</h3><p>«يُقالُ لصاحبِ القرآنِ: اقرأْ وارتَقِ ورتِّلْ كما كنتَ ترتِّلُ في الدُّنيا، فإنَّ منزلَكَ عندَ آخرِ آيةٍ تقرؤُها»<br><small>رواه أبو داود والترمذي</small></p>" + g +
      "<p>" + (P >= n ? "ما شاء الله! أتممت الرحلة بإجابات كاملة. نسأل الله لك الجنة." : "نجومك " + stars + " من " + all + " · كل إجابة صحيحة ترفعك خطوة") + "</p>";
    var seg = box.querySelectorAll(".sg"), tr = box.querySelector(".tr"), key = "safwa_map_" + ep.id, from = 0, t0 = 0;
    try { from = Math.min(P, +localStorage.getItem(key) || 0); } catch (e) {}
    function draw(v) {
      var k = Math.min(n - 1, Math.floor(v)), pt;
      [].forEach.call(seg, function (s, j) { var L = s.getTotalLength(), f = Math.max(0, Math.min(1, v - j)); s.style.strokeDasharray = L * f + " " + (L + 20); s.style.opacity = f ? 1 : 0; if (j === k) pt = s.getPointAtLength(L * (v - k)); });
      tr.setAttribute("transform", "translate(" + pt.x + " " + pt.y + ")");
    }
    function step(ts) {
      if (!box.isConnected || D.querySelector(".sf-pl")) return;
      if (!box.offsetParent) return void requestAnimationFrame(step);
      t0 = t0 || ts; var x = Math.min(1, Math.max(0, ts - t0 - 400) / 2200); draw(from + (P - from) * x * x * (3 - 2 * x));
      if (x < 1) requestAnimationFrame(step); else try { localStorage.setItem(key, P); } catch (e) {}
    }
    setTimeout(function () { if (!box.isConnected) return; draw(from); requestAnimationFrame(step); }, 0);
    return box;
  };
})();

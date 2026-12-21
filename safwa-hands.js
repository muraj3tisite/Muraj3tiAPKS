/* يدان بمفاصل لرسم الحلقة الأولى: شبكة مثلثات تنثني مع كل إصبع (قاعدة + مفصل أوسط)، والمعصم ثابت عند الكمّ */
(function (W) {
  "use strict";
  var OX = 287, OY = 444, K = 4.953, S = 2, N = 18;
  function P(a) { return [OX + a[0] / K, OY + a[1] / K]; }
  var RIG = {
    l: { src: "img/safwa/ep01-hl.webp", box: [305, 462, 114, 153], wrist: P([130, 640]), lift: -1, out: -1,
      f: [[[340, 290], [510, 215], [630, 128]], [[360, 335], [500, 345], [632, 375]], [[330, 450], [480, 495], [628, 545]], [[300, 560], [450, 630], [620, 690]], [[260, 640], [420, 720], [600, 795]]] },
    r: { src: "img/safwa/ep01-hr.webp", box: [414, 463, 116, 152], wrist: P([1165, 645]), lift: 1, out: 1,
      f: [[[930, 290], [770, 215], [652, 128]], [[920, 345], [780, 360], [650, 375]], [[945, 455], [800, 500], [655, 545]], [[975, 565], [830, 630], [660, 692]], [[990, 650], [850, 730], [665, 795]]] }
  };
  function ss(x, a, b) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  function near(p, a, b) {
    var dx = b[0] - a[0], dy = b[1] - a[1], u = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy), c = Math.max(0, Math.min(1, u));
    return { d: Math.hypot(p[0] - a[0] - c * dx, p[1] - a[1] - c * dy), u: u };
  }
  function rot(p, c, a) { var x = p[0] - c[0], y = p[1] - c[1], s = Math.sin(a), k = Math.cos(a); return [c[0] + x * k - y * s, c[1] + x * s + y * k]; }

  /* أوزان كل رأس في الشبكة تُحسب مرة واحدة */
  function build(h, img) {
    var b = h.box, fg = h.f.map(function (f) { return f.map(P); }), V = [], T = [], i, j;
    for (j = 0; j <= N; j++) for (i = 0; i <= N; i++) {
      var p = [b[0] + b[2] * i / N, b[1] + b[3] * j / N], w = [], sum = 0;
      fg.forEach(function (f, n) {
        var A = near(p, f[0], f[1]), B = near(p, f[1], f[2]), first = A.d <= B.d, d = first ? A.d : B.d;
        var s = first ? Math.min(1, A.u) * 0.5 : 0.5 + Math.max(0, B.u) * 0.5, g = Math.exp(-d * d / 70);
        if (g > 0.01) { w.push({ n: n, g: g, j1: ss(s, -0.1, 0.22), j2: ss(s, 0.4, 0.62) }); sum += g; }
      });
      w.forEach(function (o) { o.g /= Math.max(1, sum); });
      V.push({ p: p, w: w, palm: ss(Math.hypot(p[0] - h.wrist[0], p[1] - h.wrist[1]), 12, 62), q: p });
    }
    var c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
    var x = c.getContext("2d"); x.drawImage(img, 0, 0);
    var data = x.getImageData(0, 0, img.width, img.height).data;
    function opaque(i, j) {
      var x0 = Math.floor(img.width * i / N), x1 = Math.ceil(img.width * (i + 1) / N), y0 = Math.floor(img.height * j / N), y1 = Math.ceil(img.height * (j + 1) / N);
      for (var y = y0; y < y1; y++) for (var u = x0; u < x1; u++) if (data[(y * img.width + u) * 4 + 3] > 8) return true;
      return false;
    }
    for (j = 0; j < N; j++) for (i = 0; i < N; i++) if (opaque(i, j)) {
      var a = j * (N + 1) + i; T.push([a, a + 1, a + N + 2], [a, a + N + 2, a + N + 1]);
    }
    return { h: h, img: img, fg: fg, V: V, T: T };
  }

  function deform(m, a1, a2, palm, dx, dy) {
    m.V.forEach(function (v) {
      var x = v.p[0], y = v.p[1];
      v.w.forEach(function (o) {
        var f = m.fg[o.n], q = rot(v.p, f[1], a2[o.n] * o.j2);
        q = rot(q, f[0], a1[o.n] * o.j1);
        x += (q[0] - v.p[0]) * o.g; y += (q[1] - v.p[1]) * o.g;
      });
      var r = rot([x, y], m.h.wrist, palm * v.palm);
      v.q = [r[0] + dx * v.palm, r[1] + dy * v.palm];
    });
  }

  function paint(x, m) {
    var b = m.h.box, kx = m.img.width / b[2], ky = m.img.height / b[3];
    m.T.forEach(function (t) {
      var A = m.V[t[0]], B = m.V[t[1]], C = m.V[t[2]];
      var u0 = (A.p[0] - b[0]) * kx, v0 = (A.p[1] - b[1]) * ky, u1 = (B.p[0] - b[0]) * kx - u0, v1 = (B.p[1] - b[1]) * ky - v0, u2 = (C.p[0] - b[0]) * kx - u0, v2 = (C.p[1] - b[1]) * ky - v0;
      var X1 = B.q[0] - A.q[0], Y1 = B.q[1] - A.q[1], X2 = C.q[0] - A.q[0], Y2 = C.q[1] - A.q[1], D = u1 * v2 - u2 * v1;
      var a = (X1 * v2 - X2 * v1) / D, c = (X2 * u1 - X1 * u2) / D, bb = (Y1 * v2 - Y2 * v1) / D, d = (Y2 * u1 - Y1 * u2) / D;
      var cx = (A.q[0] + B.q[0] + C.q[0]) / 3, cy = (A.q[1] + B.q[1] + C.q[1]) / 3;
      x.save(); x.beginPath();
      [A, B, C].forEach(function (v, i) {
        var ex = v.q[0] - cx, ey = v.q[1] - cy, l = Math.hypot(ex, ey) || 1;   /* توسيع طفيف يمنع ظهور خطوط بين المثلثات */
        x[i ? "lineTo" : "moveTo"]((v.q[0] + ex / l * 0.5) * S, (v.q[1] + ey / l * 0.5) * S);
      });
      x.clip();
      x.setTransform(a * S, bb * S, c * S, d * S, (A.q[0] - a * u0 - c * v0) * S, (A.q[1] - bb * u0 - d * v0) * S);
      x.drawImage(m.img, 0, 0); x.restore();
    });
  }

  var MODES = ["wave", "tap", "open", "press", "explain", "wave", "tap"], D2R = Math.PI / 180;
  W.SafwaHands = {
    make: function (cv) {
      cv.width = 818 * S; cv.height = 702 * S;
      var x = cv.getContext("2d"), mesh = {}, mode = "rest", left = 1, pick = 0, cur = {};
      ["l", "r"].forEach(function (k) {
        cur[k] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];   /* 5 قواعد، 5 مفاصل، الكف، إزاحة س، إزاحة ص */
        var im = new Image(); im.onload = function () { mesh[k] = build(RIG[k], im); draw(k); }; im.src = RIG[k].src;
      });
      function draw(k) {
        var m = mesh[k], c = cur[k], b = RIG[k].box; if (!m) return;
        deform(m, c.slice(0, 5), c.slice(5, 10), c[10], c[11], c[12]);
        paint(x, m);
      }
      return {
        tick: function (t, e, dt, calm) {
          left -= dt;
          if (left <= 0 || (e < 0.12 && mode !== "rest")) {
            mode = e < 0.12 ? "rest" : MODES[Math.floor(Math.random() * MODES.length)];
            left = 1.2 + Math.random() * 1.6; pick = Math.floor(Math.random() * 5);
          }
          var amp = calm ? 0 : 0.55 + Math.min(1, e) * 0.75, w = 3.6 + e * 2;
          x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height);
          ["l", "r"].forEach(function (k, side) {
            var h = RIG[k], c = cur[k], goal = [], i, L = h.lift * D2R;
            for (i = 0; i < 13; i++) goal[i] = 0;
            for (i = 0; i < 5; i++) {
              var up = 0.9 * Math.sin(1.3 * t + i * 1.7 + side), bend = 0.8 * Math.sin(1.7 * t + i + side * 2), q;
              if (mode === "wave") { q = w * t - i * 0.8 + side * 1.4; up += 7 * Math.sin(q); bend += 9 * Math.sin(q - 0.9); }
              else if (mode === "tap" && (i === pick || i === (pick + 2 + side) % 5)) { q = Math.max(0, Math.sin(w * 1.5 * t + side * 2)); up += 12 * q; bend += 8 * q; }
              else if (mode === "open") { up += (2 - i) * 4; bend += 3; }
              else if (mode === "press") { q = 0.5 + 0.5 * Math.sin(w * 0.8 * t); up -= 3 * q; bend += 10 * q; }
              else if (mode === "explain" && side === 1) { q = Math.sin(w * t - i * 0.5); up += 8 + 4 * q; bend += 6 * q; }
              goal[i] = up * amp * L; goal[5 + i] = bend * amp * L * 0.9;
            }
            if (mode === "open") { goal[11] = h.out * 7 * amp; goal[12] = -3 * amp; goal[10] = L * 5 * amp; }
            else if (mode === "press") { goal[11] = -h.out * 1.5 * amp; }
            else if (mode === "explain") { if (side === 1) { goal[11] = 13 * amp; goal[12] = -14 * amp; goal[10] = 9 * amp * D2R; } else { goal[11] = -3 * amp; } }
            else if (mode !== "rest") { goal[10] = L * 3 * amp * Math.sin(2.1 * t + side); goal[12] = -3 * amp * Math.abs(Math.sin(2.6 * t)); goal[11] = h.out * 3 * amp; }
            var s = 1 - Math.exp(-Math.min(dt, 0.05) * 9);
            for (i = 0; i < 13; i++) c[i] += (goal[i] - c[i]) * s;
            draw(k);
          });
        }
      };
    }
  };
})(window);

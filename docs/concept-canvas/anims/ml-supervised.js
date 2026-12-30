(function(){
  ConceptCanvas.register("ml-supervised", {
    title: "Supervised Learning (gradient descent)",
    draw(c, W, H, t, s) {
      s.pts = s.pts || (function () {
        var rnd = function (n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
        var a = [];
        for (var i = 0; i < 10; i++) {
          var x = Math.min(0.95, 0.07 + i * 0.09 + rnd(i) * 0.035);
          var y = 0.55 * x + 0.18 + (rnd(i + 40) - 0.5) * 0.2;
          a.push({ x: x, y: Math.max(0.06, Math.min(0.94, y)) });
        }
        return a;
      })();
      var P = CCH.pal(["#f6f8fb", "#1b2733", "#8b95a3", "#2f6fe4", "#e0483e"],
                      ["#0d1117", "#e6edf3", "#6e7681", "#4c8dff", "#ff6b6b"]);
      var EASE = (function () {
        var f = CCH.easing && (CCH.easing.outCubic || CCH.easing.outQuad || CCH.easing.inOutQuad);
        return f || function (x) { return 1 - Math.pow(1 - x, 3); };
      })();
      var L = CCH.lerp;
      var cl = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
      var tm = t % 12;
      var G = Math.min(cl(tm / 0.4), cl((12 - tm) / 0.7));
      c.globalAlpha = 1;
      c.fillStyle = P[0];
      c.fillRect(0, 0, W, H);
      var px0 = 18, px1 = W - 150, py0 = 26, py1 = H - 20;
      var X = function (nx) { return L(px0 + 10, px1 - 10, nx); };
      var Y = function (ny) { return L(py1 - 10, py0 + 10, ny); };
      var lx0 = W - 142, lx1 = W - 12, ly0 = 26, ly1 = 88, wy0 = 112, wy1 = 140;
      var w0 = 0.12, b0 = -0.22, wT = 0.55, bT = 0.18;
      var TR0 = 3.4, TR1 = 8.0, NE = 6, UP = 0.62;
      var ep = cl((tm - TR0) / (TR1 - TR0));
      var comp = Math.min(NE, Math.floor(ep * NE));
      var loc = cl(ep * NE - comp);
      var u = loc <= UP ? 0 : EASE((loc - UP) / (1 - UP));
      var w = L(L(w0, wT, comp / NE), L(w0, wT, (comp + 1) / NE), u);
      var b = L(L(b0, bT, comp / NE), L(b0, bT, (comp + 1) / NE), u);
      var predY = function (nx) { return w * nx + b; };
      var LOSS = [0.95, 0.6, 0.36, 0.21, 0.12, 0.07, 0.045];
      var lossNow = L(LOSS[comp], LOSS[Math.min(NE, comp + 1)], u);
      var ga = function (a) { c.globalAlpha = a * G; };

      ga(0.55);
      c.strokeStyle = P[2];
      c.lineWidth = 1;
      c.lineCap = "butt";
      c.beginPath();
      c.moveTo(px0, py0 - 6);
      c.lineTo(px0, py1);
      c.lineTo(px1, py1);
      c.stroke();

      var ptIn = 0;
      for (var i = 0; i < s.pts.length; i++) {
        var a = EASE(cl((tm - 0.15 - i * 0.17) / 0.3));
        if (a > ptIn) ptIn = a;
        if (a <= 0) continue;
        var p = s.pts[i];
        var px = X(p.x), py = Y(p.y), r = 3 + 2 * a;
        ga(a);
        c.fillStyle = P[1];
        c.beginPath(); c.arc(px, py, r, 0, 6.2832); c.fill();
        c.strokeStyle = P[0];
        c.lineWidth = 1.5;
        c.beginPath(); c.arc(px, py, r + 1.5, 0, 6.2832); c.stroke();
      }
      if (ptIn > 0) { ga(ptIn * 0.9); CCH.txt(c, "labeled data", px0 + 4, py1 + 14, 13, "left"); }

      var q = EASE(cl((tm - 2.2) / 0.9));
      if (q > 0) {
        c.save();
        c.beginPath();
        c.rect(px0, py0 - 10, (px1 - px0) * q + 2, py1 - py0 + 20);
        c.clip();
        ga(0.95);
        c.strokeStyle = P[3];
        c.lineWidth = 3;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(X(-0.02), Y(predY(-0.02)));
        c.lineTo(X(1.02), Y(predY(1.02)));
        c.stroke();
        c.restore();
      }

      if (q > 0.99) {
        c.save();
        c.beginPath();
        c.rect(px0, py0 - 10, px1 - px0, py1 - py0 + 20);
        c.clip();
        var inTr = tm > TR0 && tm < TR1;
        for (var j = 0; j < s.pts.length; j++) {
          var d = s.pts[j];
          var pa = EASE(cl((tm - 2.9 - j * 0.05) / 0.4));
          if (pa <= 0) continue;
          var ex = X(d.x), ey1 = Y(predY(d.x)), ey2 = Y(d.y);
          var pulse = inTr ? Math.max(0.35, 0.55 + 0.45 * Math.sin(loc * 12.566) * (loc < UP ? 1 : 1 - u)) : 1;
          ga(pa * (inTr ? pulse : (tm > TR1 ? 0.3 : 0.85)));
          c.strokeStyle = P[4];
          c.lineWidth = 1.5;
          c.setLineDash([4, 3]);
          c.beginPath();
          c.moveTo(ex, ey1);
          c.lineTo(ex, L(ey1, ey2, pa));
          c.stroke();
          c.setLineDash([]);
        }
        c.restore();
      }

      ga(0.55);
      c.strokeStyle = P[2];
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(lx0, ly0 - 4);
      c.lineTo(lx0, ly1);
      c.lineTo(lx1, ly1);
      c.stroke();
      var xs = function (i) { return L(lx0 + 8, lx1 - 4, i / 7); };
      var ly = function (v) { return L(ly1 - 6, ly0 + 6, v); };
      ga(0.95);
      c.strokeStyle = P[3];
      c.lineWidth = 2;
      c.lineJoin = "round";
      c.beginPath();
      c.moveTo(xs(0), ly(LOSS[0]));
      var full = tm < TR0 ? 0 : (tm >= TR1 ? NE : comp);
      for (var k = 0; k < full; k++) {
        c.lineTo(xs(k + 1), ly(LOSS[k]));
        c.lineTo(xs(k + 1), ly(LOSS[k + 1]));
      }
      if (tm >= TR1) {
        c.lineTo(xs(7), ly(LOSS[NE]));
      } else if (tm >= TR0) {
        var cxp = L(xs(comp), xs(comp + 1), loc);
        c.lineTo(cxp, ly(LOSS[comp]));
        if (u > 0) c.lineTo(cxp, ly(lossNow));
      }
      c.stroke();
      var dotX = tm >= TR1 ? xs(6) : (tm >= TR0 ? L(xs(comp), xs(comp + 1), loc) : xs(0));
      var dotY = tm >= TR1 ? ly(LOSS[NE]) : (tm >= TR0 ? ly(lossNow) : ly(LOSS[0]));
      c.fillStyle = P[3];
      c.beginPath(); c.arc(dotX, dotY, 3.5, 0, 6.2832); c.fill();
      ga(0.9);
      CCH.txt(c, "loss", lx0, ly0 - 12, 13, "left");

      var tX = function (v, mn, mx) { return L(lx0 + 22, lx1 - 8, (v - mn) / (mx - mn)); };
      ga(0.5);
      c.strokeStyle = P[2];
      c.lineWidth = 3;
      c.lineCap = "round";
      c.beginPath(); c.moveTo(lx0 + 22, wy0); c.lineTo(lx1 - 8, wy0); c.stroke();
      c.beginPath(); c.moveTo(lx0 + 22, wy1); c.lineTo(lx1 - 8, wy1); c.stroke();
      ga(0.8);
      c.strokeStyle = P[1];
      c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(tX(wT, -0.3, 0.9), wy0 - 5); c.lineTo(tX(wT, -0.3, 0.9), wy0 + 5); c.stroke();
      c.beginPath(); c.moveTo(tX(bT, -0.35, 0.5), wy1 - 5); c.lineTo(tX(bT, -0.35, 0.5), wy1 + 5); c.stroke();
      ga(0.95);
      c.fillStyle = P[3];
      c.beginPath(); c.arc(tX(w, -0.3, 0.9), wy0, 4, 0, 6.2832); c.fill();
      c.beginPath(); c.arc(tX(b, -0.35, 0.5), wy1, 4, 0, 6.2832); c.fill();
      CCH.txt(c, "w", lx0 + 4, wy0 + 4.5, 13, "left");
      CCH.txt(c, "b", lx0 + 4, wy1 + 4.5, 13, "left");
      if (tm > TR0 && tm < TR1 && u > 0) {
        var mx = tX(w, -0.3, 0.9), txp = tX(wT, -0.3, 0.9);
        var ax = L(mx, txp, 0.75);
        ga(0.9 * Math.sin(u * 3.1416));
        c.strokeStyle = P[4];
        c.lineWidth = 2;
        c.beginPath(); c.moveTo(mx + 5, wy0); c.lineTo(ax, wy0); c.stroke();
        c.fillStyle = P[4];
        c.beginPath(); c.moveTo(ax + 5, wy0); c.lineTo(ax - 2, wy0 - 4); c.lineTo(ax - 2, wy0 + 4); c.closePath(); c.fill();
        CCH.txt(c, "gradient", lx0, wy0 - 16, 13, "left");
      }

      var ni = cl((tm - 8.4) / 0.7);
      if (ni > 0) {
        var nx = 0.31;
        var my = L(py0 - 16, py0 + 8, EASE(ni));
        var pyL = Y(predY(nx));
        ga(ni);
        c.strokeStyle = P[1];
        c.lineWidth = 2;
        c.beginPath(); c.arc(X(nx), my, 5, 0, 6.2832); c.stroke();
        CCH.txt(c, "?", X(nx) + 9, my + 5, 13, "left");
        var dl = cl((tm - 9.1) / 0.7);
        if (dl > 0) {
          ga(0.8 * dl);
          c.strokeStyle = P[2];
          c.setLineDash([4, 3]);
          c.lineWidth = 1.5;
          c.beginPath(); c.moveTo(X(nx), my + 7); c.lineTo(X(nx), L(my + 7, pyL, dl)); c.stroke();
          c.setLineDash([]);
        }
        var pd = EASE(cl((tm - 9.9) / 0.5));
        if (pd > 0) {
          ga(pd);
          c.fillStyle = P[3];
          c.beginPath(); c.arc(X(nx), pyL, 4 + 2 * pd, 0, 6.2832); c.fill();
          c.strokeStyle = P[0];
          c.lineWidth = 1.5;
          c.beginPath(); c.arc(X(nx), pyL, 6 + 2 * pd, 0, 6.2832); c.stroke();
        }
        var pl = cl((tm - 10.2) / 0.4);
        if (pl > 0) {
          ga(pl);
          CCH.txt(c, "prediction ŷ", X(nx) + 10, pyL - 8, 13, "left");
        }
      }
      c.globalAlpha = 1;
    }
  });
})();
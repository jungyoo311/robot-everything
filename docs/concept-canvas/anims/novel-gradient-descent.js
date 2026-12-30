(function(){
  ConceptCanvas.register("novel-gradient-descent", {
    title: "Gradient Descent",
    draw(c, W, H, t, s) {
      s.gd = s.gd || (function(){
        var th = Math.PI/6, ct = Math.cos(th), st = Math.sin(th);
        var L1 = 6, L2 = 1.2, eta = 0.29, N = 14;
        function grad(x, y){
          var e1 = ct*x + st*y, e2 = -st*x + ct*y;
          return [L1*e1*ct - L2*e2*st, L1*e1*st + L2*e2*ct];
        }
        function loss(x, y){ var g = grad(x, y); return 0.5*(x*g[0] + y*g[1]); }
        var x = ct*0.7 - st*1.3, y = st*0.7 + ct*1.3, pts = [[x, y]];
        for (var i = 0; i < N; i++){
          var g = grad(x, y);
          x -= eta*g[0]; y -= eta*g[1];
          pts.push([x, y]);
        }
        return { pts: pts, grad: grad, loss: loss, N: N };
      })();
      var P = CCH.pal(["#f6f8fb", "#1d2433", "#98a1b3", "#e8590c", "#1971c2", "#2f9e44"],
                      ["#0d1117", "#e6edf3", "#6e7681", "#ff922b", "#4dabf7", "#51cf66"]);
      var tm = t % 12, gd = s.gd, N = gd.N, pts = gd.pts;
      var cx = W*0.5, cy = H*0.545, S = Math.min(W, H)*0.185, M = Math.min(W, H)*0.06;
      var MX = function(x){ return cx + x*S; };
      var MY = function(y){ return cy - y*S; };
      var c01 = function(v){ return Math.max(0, Math.min(1, v)); };
      var ez = CCH.easing;
      var A = ez(c01(Math.min(tm/0.6, (11.95 - tm)/0.9)));
      function arw(x1, y1, x2, y2, col, w, dash){
        var dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy);
        if (L < 3) return;
        var ux = dx/L, uy = dy/L, hs = Math.max(7, w*2.8);
        c.strokeStyle = col; c.fillStyle = col; c.lineWidth = w;
        if (dash) c.setLineDash(dash);
        c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2 - ux*hs*0.5, y2 - uy*hs*0.5); c.stroke();
        c.setLineDash([]);
        c.beginPath(); c.moveTo(x2, y2);
        c.lineTo(x2 - ux*hs - uy*hs*0.48, y2 - uy*hs + ux*hs*0.48);
        c.lineTo(x2 - ux*hs + uy*hs*0.48, y2 - uy*hs - ux*hs*0.48);
        c.closePath(); c.fill();
      }
      c.fillStyle = P[0]; c.fillRect(0, 0, W, H);
      var ct0 = Math.cos(Math.PI/6), st0 = Math.sin(Math.PI/6);
      c.save();
      c.globalAlpha = 0.12*A; c.strokeStyle = P[1]; c.lineWidth = 1; c.setLineDash([3, 6]);
      c.beginPath();
      c.moveTo(MX(-2.1), MY(0)); c.lineTo(MX(2.1), MY(0));
      c.moveTo(MX(0), MY(-2.1)); c.lineTo(MX(0), MY(2.1));
      c.stroke();
      c.globalAlpha = 0.14*A; c.strokeStyle = P[5]; c.lineWidth = 1.5; c.setLineDash([2, 6]);
      c.beginPath();
      c.moveTo(cx + 0.5*2.1*S, cy - 0.866*2.1*S);
      c.lineTo(cx - 0.5*2.1*S, cy + 0.866*2.1*S);
      c.stroke(); c.setLineDash([]);
      c.restore();
      for (var j = 5; j >= 0; j--){
        var lv = 0.1*Math.pow(2, j);
        var aU = Math.sqrt(2*lv/6), bU = Math.sqrt(2*lv/1.2);
        var al = c01((tm - 0.1*j)/0.5)*A;
        if (al < 0.004) continue;
        c.beginPath();
        for (var i = 0; i <= 72; i++){
          var ang = i/72*Math.PI*2;
          var e1 = Math.cos(ang)*aU, e2 = Math.sin(ang)*bU;
          var px = cx + (e1*ct0 - e2*st0)*S, py = cy - (e1*st0 + e2*ct0)*S;
          if (i) c.lineTo(px, py); else c.moveTo(px, py);
        }
        c.closePath();
        c.globalAlpha = al*0.014*(j+1);
        c.fillStyle = P[2]; c.fill();
        c.globalAlpha = al*(j <= 1 ? 0.6 : 0.38);
        c.strokeStyle = P[2]; c.lineWidth = Math.max(1, H*0.0022); c.stroke();
      }
      c.globalAlpha = 1;
      c.save();
      c.globalAlpha = 0.9*A; c.strokeStyle = P[5]; c.lineWidth = Math.max(1.5, H*0.003);
      c.beginPath();
      c.moveTo(cx - 9, cy); c.lineTo(cx + 9, cy);
      c.moveTo(cx, cy - 9); c.lineTo(cx, cy + 9);
      c.stroke(); c.restore();
      var B0 = 2.0, DT = 0.55, B1 = B0 + N*DT;
      var bx = pts[0][0], by = pts[0][1], idx = 0, u = 0;
      if (tm >= B0 && tm < B1){
        idx = Math.min(N-1, Math.floor((tm - B0)/DT));
        u = (tm - B0 - idx*DT)/DT;
        if (u >= 0.35){
          var e = CCH.easing.inOutCubic(c01((u - 0.35)/0.55));
          bx = CCH.lerp(pts[idx][0], pts[idx+1][0], e);
          by = CCH.lerp(pts[idx][1], pts[idx+1][1], e);
        }
      } else if (tm >= B1){ bx = pts[N][0]; by = pts[N][1]; }
      if (A > 0.01 && tm >= B0){
        var last = tm >= B1 ? N : idx;
        c.save();
        c.globalAlpha = 0.45*A; c.strokeStyle = P[4]; c.lineWidth = Math.max(1.5, H*0.0035);
        c.beginPath(); c.moveTo(MX(pts[0][0]), MY(pts[0][1]));
        for (var k = 1; k <= last; k++) c.lineTo(MX(pts[k][0]), MY(pts[k][1]));
        c.stroke();
        for (var k2 = 0; k2 <= last; k2++) CCH.dot(c, MX(pts[k2][0]), MY(pts[k2][1]), 4, P[4]);
        c.restore();
        if (tm < B1 && u >= 0.35){
          c.save(); c.globalAlpha = 0.9*A; c.strokeStyle = P[4]; c.lineWidth = Math.max(2, H*0.0045);
          c.beginPath(); c.moveTo(MX(pts[idx][0]), MY(pts[idx][1])); c.lineTo(MX(bx), MY(by)); c.stroke();
          c.restore();
        }
      }
      if (tm >= B0 && tm < B1){
        var g = gd.grad(pts[idx][0], pts[idx][1]);
        var gm = Math.hypot(g[0], g[1]);
        var grow = ez(c01(u/0.35));
        var fade = c01((0.95 - u)/0.1);
        var gLen = S*0.8*(gm/(gm + 4));
        if (gm > 0.05 && gLen > 5 && grow > 0.03){
          var gx = MX(pts[idx][0]) + g[0]/gm*gLen*grow;
          var gy = MY(pts[idx][1]) - g[1]/gm*gLen*grow;
          c.save(); c.globalAlpha = 0.95*A*fade;
          arw(MX(pts[idx][0]), MY(pts[idx][1]), gx, gy, P[3], Math.max(2, H*0.004), null);
          CCH.txt(c, "\u2207L", gx + 8, gy - 8, 13, "left");
          c.restore();
        }
        if (grow > 0.06){
          var sx = CCH.lerp(MX(pts[idx][0]), MX(pts[idx+1][0]), grow);
          var sy = CCH.lerp(MY(pts[idx][1]), MY(pts[idx+1][1]), grow);
          c.save(); c.globalAlpha = 0.85*A*fade;
          arw(MX(pts[idx][0]), MY(pts[idx][1]), sx, sy, P[4], Math.max(2, H*0.004), [6, 5]);
          if (idx === 0) CCH.txt(c, "\u2212\u03b7\u00b7\u2207L", (MX(pts[idx][0]) + sx)/2 + 12, (MY(pts[idx][1]) + sy)/2 + 20, 13, "left");
          c.restore();
        }
      }
      var pop = tm < 1 ? 0 : ez(c01((tm - 1)/0.5));
      if (pop > 0.02){
        var br = Math.max(6, H*0.016)*pop*(1 + 0.05*Math.sin(tm*2.7));
        c.save(); c.globalAlpha = 0.16*A*pop; c.fillStyle = P[1];
        c.beginPath(); c.ellipse(MX(bx) + 3, MY(by) + 5, br, br*0.55, 0, 0, Math.PI*2); c.fill();
        c.restore();
        c.save(); c.globalAlpha = A;
        CCH.dot(c, MX(bx), MY(by), br, P[4]);
        CCH.dot(c, MX(bx) - br*0.3, MY(by) - br*0.32, br*0.32, P[0]);
        c.restore();
      }
      if (tm < 2.6){
        var sa = A*(1 - c01((tm - 1.9)/0.4));
        if (sa > 0.02){
          c.save(); c.globalAlpha = sa;
          CCH.txt(c, "start", MX(pts[0][0]) + 14, MY(pts[0][1]) + 16, 13, "left");
          c.restore();
        }
      }
      if (tm >= B1){
        var ca = c01((tm - B1)/0.4);
        c.save(); c.globalAlpha = ca*A;
        CCH.txt(c, "minimum", cx + 16, cy - 14, 13, "left");
        c.restore();
        for (var r = 0; r < 2; r++){
          var pr = (tm - B1 - r*0.5)/1.5;
          if (pr > 0 && pr < 1){
            c.save(); c.globalAlpha = (1 - pr)*0.5*A;
            c.strokeStyle = P[5]; c.lineWidth = Math.max(1.5, H*0.003);
            c.beginPath(); c.arc(cx, cy, 10 + pr*S*0.9, 0, Math.PI*2); c.stroke();
            c.restore();
          }
        }
      }
      var L = gd.loss(bx, by), L0 = gd.loss(pts[0][0], pts[0][1]);
      c.save(); c.globalAlpha = A;
      CCH.txt(c, "loss  L = " + L.toFixed(2), M, H*0.072, 15, "left");
      var bw = W*0.26, bh = Math.max(5, H*0.011), byy = H*0.088;
      c.fillStyle = P[2]; c.globalAlpha = 0.3*A;
      c.fillRect(M, byy, bw, bh);
      c.fillStyle = P[4]; c.globalAlpha = 0.95*A;
      c.fillRect(M, byy, Math.max(1, bw*c01(L/L0)), bh);
      c.globalAlpha = 0.75*A;
      CCH.txt(c, "\u03b7 = 0.29", W - M, H*0.072, 13, "right");
      var stp = c01((tm - B0)/0.3)*c01((B1 + 0.3 - tm)/0.3);
      if (tm >= B0 && stp > 0.02){
        c.globalAlpha = 0.8*A*stp;
        CCH.txt(c, "step " + Math.min(N, tm < B1 ? idx + 1 : N) + " / " + N, M, byy + bh + 18, 13, "left");
      }
      c.restore();
      c.save(); c.globalAlpha = 0.85*A;
      CCH.txt(c, "p \u2190 p \u2212 \u03b7 \u00b7 \u2207L", cx, H*0.955, 15, "center");
      c.restore();
    }
  });
})();
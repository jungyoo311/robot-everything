(function(){
  ConceptCanvas.register("novel-decision-trees", {
    title: "Decision Tree: Split, Split, Predict",
    draw(c, W, H, t, s) {
      s.pts = s.pts || (function(){
        var a = 987654321;
        function rnd(){ a = (a * 16807) % 2147483647; return a / 2147483647; }
        var base = [[.12,.25,0],[.30,.35,0],[.20,.15,0],[.38,.42,0],[.70,.70,0],[.85,.75,0],[.62,.60,0],[.75,.85,0],
                    [.15,.75,1],[.35,.80,1],[.25,.65,1],[.65,.20,1],[.80,.30,1],[.90,.15,1]];
        return base.map(function(p){ return { x: p[0] + (rnd() - .5) * .03, y: p[1] + (rnd() - .5) * .03, k: p[2] }; });
      })();
      const P = CCH.pal(["#f5f7fa","#1c2836","#8792a3","#2f7de1"],
                        ["#0d1117","#e8eef6","#5f6979","#4f9cf7"]);
      const CA = "#e05548", CB = "#3f7cf0";
      const tm = t % 12, M = Math.min(W, H) * 0.06;
      const E = CCH.easing, L = CCH.lerp;
      const cl = u => Math.max(0, Math.min(1, u));
      const ph = (a, b) => E(cl((tm - a) / (b - a)));
      const fade = 1 - ph(10.7, 11.8);
      const x0 = M, x1 = W - M, y0 = M, y1 = H * 0.58;
      const X = v => x0 + v * (x1 - x0);
      const Y = v => y0 + (1 - v) * (y1 - y0);
      const col = k => k ? CB : CA;
      const hex = h => [parseInt(h.slice(1,3),16), parseInt(h.slice(3,5),16), parseInt(h.slice(5,7),16)];
      const mix = (a, b, u) => { const A = hex(a), B = hex(b);
        return "rgb(" + Math.round(L(A[0],B[0],u)) + "," + Math.round(L(A[1],B[1],u)) + "," + Math.round(L(A[2],B[2],u)) + ")"; };
      const rr = (x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y);
        c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
        c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };

      c.fillStyle = P[0]; c.fillRect(0, 0, W, H);

      c.globalAlpha = 0.5; c.strokeStyle = P[2]; c.lineWidth = 1;
      c.strokeRect(x0, y0, x1 - x0, y1 - y0);
      c.globalAlpha = 0.7; c.fillStyle = P[2];
      CCH.txt(c, "x", (x0 + x1) / 2, y1 + 16, 13, "center");
      CCH.txt(c, "y", x0 - 11, y0 + 10, 13, "center");

      const cap = tm < 1.6 ? "training data: 2 features, 2 classes"
                : tm < 7.0 ? "fit: split regions until each is pure"
                : "predict: answer the questions down the tree";
      c.globalAlpha = ph(0, .4) * fade; c.fillStyle = P[1];
      CCH.txt(c, cap, x0, M * 0.62, 14, "left");
      CCH.dot(c, x1 - 74, M * 0.56, 5.5, CA); CCH.txt(c, "A", x1 - 62, M * 0.62, 14, "left");
      CCH.dot(c, x1 - 34, M * 0.56, 5.5, CB); CCH.txt(c, "B", x1 - 22, M * 0.62, 14, "left");
      c.globalAlpha = 1;

      const TX = .5, LY = .6, RY = .45;
      const rects = [
        { x: x0,     y: Y(LY), w: X(TX) - x0,  h: y1 - Y(LY), k: 0, i: 0 },
        { x: x0,     y: y0,    w: X(TX) - x0,  h: Y(LY) - y0, k: 1, i: 1 },
        { x: X(TX),  y: Y(RY), w: x1 - X(TX),  h: y1 - Y(RY), k: 1, i: 2 },
        { x: X(TX),  y: y0,    w: x1 - X(TX),  h: Y(RY) - y0, k: 0, i: 3 }
      ];
      rects.forEach(r => {
        const e = ph(5.6 + r.i * .22, 6.2 + r.i * .22);
        if (e <= 0) return;
        const hot = (r.i === 0) ? ph(8.9, 9.5) : 0;
        c.globalAlpha = (0.10 + 0.12 * hot) * e * fade;
        c.fillStyle = col(r.k); c.fillRect(r.x, r.y, r.w, r.h);
        c.globalAlpha = 0.4 * e * fade;
        c.strokeStyle = col(r.k); c.lineWidth = 1; c.strokeRect(r.x, r.y, r.w, r.h);
      });

      const line = (ax, ay, bx, by, al) => {
        if (al <= 0) return;
        c.globalAlpha = al * fade; c.strokeStyle = P[3]; c.lineWidth = 2;
        c.setLineDash([6, 5]); c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke();
        c.setLineDash([]);
      };
      const p1 = ph(1.6, 2.4), p2 = ph(3.0, 3.8), p3 = ph(4.4, 5.2);
      const alOf = p => p > 0 ? (p < 1 ? .95 : .35) : 0;
      line(X(TX), y0, X(TX), y0 + (y1 - y0) * p1, alOf(p1));
      line(x0, Y(LY), x0 + (X(TX) - x0) * p2, Y(LY), alOf(p2));
      line(X(TX), Y(RY), X(TX) + (x1 - X(TX)) * p3, Y(RY), alOf(p3));

      const pr = Math.max(5, H * 0.013);
      s.pts.forEach((p, i) => {
        const e = ph(0.05 + i * 0.065, 0.4 + i * 0.065);
        if (e <= 0) return;
        const r = pr * (0.3 + 0.7 * e);
        c.globalAlpha = e * fade;
        CCH.dot(c, X(p.x), Y(p.y), r, col(p.k));
        c.globalAlpha = e * fade * 0.9;
        c.strokeStyle = P[0]; c.lineWidth = 1.5;
        c.beginPath(); c.arc(X(p.x), Y(p.y), r, 0, 7); c.stroke();
      });

      const qx = X(0.15), qy = Y(0.30);
      const qd = ph(7.1, 8.1);
      if (qd > 0) {
        const qyy = L(y0 - 24, qy, qd);
        const cp = ph(8.4, 9.0);
        const fill = cp > 0 ? mix(P[2], CA, cp) : P[2];
        c.globalAlpha = fade;
        CCH.dot(c, qx, qyy, pr + 1.5, fill);
        c.strokeStyle = P[1]; c.lineWidth = 1.5;
        c.beginPath(); c.arc(qx, qyy, pr + 1.5, 0, 7); c.stroke();
        if (cp < 1) { c.fillStyle = P[1]; CCH.txt(c, "?", qx, qyy + 5, 14, "center"); }
        const rp = ph(8.35, 9.5);
        if (rp > 0 && rp < 1) {
          c.globalAlpha = (1 - rp) * 0.8 * fade;
          c.strokeStyle = P[3]; c.lineWidth = 2;
          c.beginPath(); c.arc(qx, qy, pr + 4 + 26 * rp, 0, 7); c.stroke();
        }
      }

      const pc = ph(8.9, 9.5);
      if (pc > 0) {
        const cw = W * 0.28, chh = H * 0.062, sc = 0.6 + 0.4 * pc;
        const cx = W / 2, cy = y0 + chh / 2 + 6;
        c.globalAlpha = pc * fade;
        c.fillStyle = P[1]; rr(cx - cw * sc / 2, cy - chh * sc / 2, cw * sc, chh * sc, 9); c.fill();
        CCH.dot(c, cx - cw * 0.30, cy, 6, CA);
        c.fillStyle = P[0]; CCH.txt(c, "predict: A", cx + 10, cy + 5, 15, "center");
      }
      c.globalAlpha = 1;

      const yR = H * 0.665, yM = H * 0.785, yL = H * 0.905;
      const nw = W * 0.145, nh = H * 0.058;
      const N = [
        { x: W / 2,           y: yR, t: 1.6 },
        { x: W / 2 - W * .20, y: yM, t: 3.0 },
        { x: W / 2 + W * .20, y: yM, t: 4.4 },
        { x: W / 2 - W * .365, y: yL, t: 5.8, k: 0, n: 4 },
        { x: W / 2 - W * .035, y: yL, t: 6.0, k: 1, n: 3 },
        { x: W / 2 + W * .035, y: yL, t: 6.2, k: 1, n: 3 },
        { x: W / 2 + W * .365, y: yL, t: 6.4, k: 0, n: 4 }
      ];
      const edges = [[0,1,"yes"],[0,2,"no"],[1,3,"yes"],[1,4,"no"],[2,5,"yes"],[2,6,"no"]];
      edges.forEach(e => {
        const a = N[e[0]], b = N[e[1]], ep = ph(b.t, b.t + .3);
        if (ep <= 0) return;
        c.globalAlpha = 0.6 * ep * fade;
        c.strokeStyle = P[2]; c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(a.x, a.y + nh / 2);
        c.lineTo(L(a.x, b.x, ep), L(a.y + nh / 2, b.y - nh / 2, ep)); c.stroke();
        c.fillStyle = P[2];
        CCH.txt(c, e[2], (a.x + b.x) / 2, (a.y + b.y) / 2 - 7, 13, "center");
      });
      const qe = (i, pr2) => {
        if (pr2 <= 0) return;
        const a = N[i[0]], b = N[i[1]];
        c.globalAlpha = pr2 * fade;
        c.strokeStyle = P[3]; c.lineWidth = 3;
        c.beginPath(); c.moveTo(a.x, a.y + nh / 2);
        c.lineTo(L(a.x, b.x, pr2), L(a.y + nh / 2, b.y - nh / 2, pr2)); c.stroke();
      };
      qe([0, 1], ph(7.3, 7.9));
      qe([1, 3], ph(7.9, 8.5));

      N.forEach((n, i) => {
        const e = ph(n.t, n.t + .4);
        if (e <= 0) return;
        const sc = 0.6 + 0.4 * e, w = nw * sc, h = nh * sc;
        c.globalAlpha = e * fade;
        if (n.k === undefined) {
          c.fillStyle = P[1]; rr(n.x - w / 2, n.y - h / 2, w, h, 8); c.fill();
          const lab = i === 0 ? "x < 0.5" : i === 1 ? "y < 0.6" : "y < 0.45";
          c.fillStyle = P[0]; CCH.txt(c, lab, n.x, n.y + 5, 14, "center");
        } else {
          const hot = (i === 3) ? ph(8.4, 9.0) : 0;
          c.fillStyle = P[0]; rr(n.x - w / 2, n.y - h / 2, w, h, 8); c.fill();
          if (hot > 0) { c.globalAlpha = 0.25 * hot * fade; c.fillStyle = col(n.k); c.fill(); }
          c.globalAlpha = e * fade;
          c.strokeStyle = col(n.k); c.lineWidth = hot > 0 ? 3 : 2; c.stroke();
          CCH.dot(c, n.x - w * 0.28, n.y, 5.5, col(n.k));
          c.fillStyle = P[1];
          CCH.txt(c, (n.k ? "B" : "A") + "\u00d7" + n.n, n.x + w * 0.10, n.y + 5, 14, "center");
        }
      });
      c.globalAlpha = 1;
    }
  });
})();
(function(){
  ConceptCanvas.register("novel-backpropagation", {
    title: "Backpropagation: Chain Rule Through the Net",
    draw(c, W, H, t, s) {
      const P = CCH.pal(["#f4f7fb", "#1c2333", "#8b94a7", "#2f6fe4", "#e0662f", "#0f9d6e"],
                        ["#0d1120", "#e9edf6", "#5c6478", "#5b9dff", "#ff9a5c", "#2fd08a"]);
      const tm = t % 12;
      const cl = v => Math.max(0, Math.min(1, v));
      const seg = (a, b) => cl((tm - a) / (b - a));
      const ez = CCH.easing.inOutCubic;
      const FA = cl(Math.min(tm / 0.7, (12 - tm) / 0.9));
      const X = [0.7, -0.4];
      const W1 = [[0.8, -0.5], [-0.6, 0.9], [0.4, 0.7], [-0.9, 0.3]];
      const Hv = [0.68, 0.31, 0.5, 0.32];
      const W2 = [0.5, -0.7, 0.9, -0.4];
      const W2n = [0.77, -0.82, 1.1, -0.53];
      const r = Math.min(W, H) * 0.033;
      const ro = r * 1.25;
      const l0x = W * 0.17, l1x = W * 0.47, l2x = W * 0.75;
      const inY = [H * 0.185, H * 0.355];
      const hdY = [H * 0.105, H * 0.215, H * 0.325, H * 0.435];
      const outY = H * 0.27;
      c.globalAlpha = 1;
      c.fillStyle = P[0]; c.fillRect(0, 0, W, H);
      const e01 = [], e12 = [];
      for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++)
        e01.push({ x1: l0x, y1: inY[i], x2: l1x, y2: hdY[j], w: W1[j][i], f: 1.5 + j * 0.12 + i * 0.07, b: 7.4 + j * 0.1 + i * 0.07 });
      for (let j = 0; j < 4; j++)
        e12.push({ x1: l1x, y1: hdY[j], x2: l2x, y2: outY, w: W2[j], f: 2.85 + j * 0.1, b: 5.55 + j * 0.12 });
      const line = (e, ra, rb) => {
        const dx = e.x2 - e.x1, dy = e.y2 - e.y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
        c.beginPath(); c.moveTo(e.x1 + ux * ra, e.y1 + uy * ra); c.lineTo(e.x2 - ux * rb, e.y2 - uy * rb); c.stroke();
      };
      const style = e => {
        let col = P[2], al = 0.4, wd = 1 + Math.abs(e.w) * 2.2;
        const uf = seg(e.f, e.f + 0.85), ub = seg(e.b, e.b + 0.75);
        if (uf > 0 && uf < 1) { col = P[3]; al = 0.95; wd += 1.3; }
        else if (uf >= 1) { col = P[3]; al = 0.35; }
        if (ub > 0 && ub < 1) { col = P[4]; al = 1; wd += 1.5; }
        else if (ub >= 1) { col = P[4]; al = 0.55; }
        if (tm >= 9.5) { col = P[5]; al = 0.6; wd += 0.4; }
        c.globalAlpha = FA * al; c.strokeStyle = col; c.lineWidth = wd;
      };
      const part = (e, u, col, rad) => {
        if (u <= 0.02 || u >= 0.98) return;
        u = ez(u);
        for (let k = 2; k >= 0; k--) {
          const u2 = u - 0.06 * k;
          if (u2 <= 0) break;
          c.globalAlpha = FA * [0.95, 0.4, 0.18][k];
          c.fillStyle = col;
          c.beginPath(); c.arc(CCH.lerp(e.x1, e.x2, u2), CCH.lerp(e.y1, e.y2, u2), rad * (1 - 0.22 * k), 0, 7); c.fill();
        }
      };
      const node = (x, y, rad, fa, fc) => {
        c.globalAlpha = FA; c.beginPath(); c.arc(x, y, rad, 0, 7);
        c.fillStyle = P[0]; c.fill();
        if (fa > 0) { c.globalAlpha = FA * fa; c.fillStyle = fc; c.fill(); }
        c.globalAlpha = FA; c.strokeStyle = P[1]; c.lineWidth = 2; c.stroke();
      };
      for (const e of e01) { style(e); line(e, r + 2, r + 2); }
      for (const e of e12) { style(e); line(e, r + 2, ro + 2); }
      for (const e of e01) part(e, seg(e.f, e.f + 0.85), P[3], Math.max(4, r * 0.28));
      for (const e of e12) part(e, seg(e.f, e.f + 0.85), P[3], Math.max(4.5, r * 0.32));
      for (const e of e12) part(e, 1 - seg(e.b, e.b + 0.75), P[4], Math.max(4.5, r * 0.32));
      for (const e of e01) part(e, 1 - seg(e.b, e.b + 0.75), P[4], Math.max(4, r * 0.28));
      const ph0 = ez(seg(0.15, 0.6)), ph1 = ez(seg(0.25, 0.7)), po = ez(seg(0.6, 1.1));
      const hp = [ez(seg(0.3, 0.85)), ez(seg(0.38, 0.93)), ez(seg(0.46, 1.01)), ez(seg(0.54, 1.09))];
      const inA = 0.3 * ez(seg(1.5, 2.0));
      const upR = (tm >= 9.5 && tm < 10.9) ? Math.sin(seg(9.5, 10.9) * Math.PI) : 0;
      node(l0x, inY[0], r * ph0, inA, P[3]);
      node(l0x, inY[1], r * ph1, inA, P[3]);
      for (let j = 0; j < 4; j++) {
        const fa = ez(seg(2.3 + j * 0.12, 2.9 + j * 0.12)) * Hv[j] * 0.85;
        node(l1x, hdY[j], r * hp[j], fa, P[3]);
        if (tm > e12[j].b + 0.75 && tm < 9.5) {
          c.globalAlpha = FA; c.strokeStyle = P[4]; c.lineWidth = 2.5;
          c.beginPath(); c.arc(l1x, hdY[j], r * hp[j] + 3.5, 0, 7); c.stroke();
        }
        if (upR > 0) { c.globalAlpha = FA * upR; c.strokeStyle = P[5]; c.lineWidth = 2.5; c.beginPath(); c.arc(l1x, hdY[j], r + 5, 0, 7); c.stroke(); }
      }
      node(l2x, outY, ro * po, ez(seg(3.5, 3.95)) * 0.75, P[3]);
      if (upR > 0) { c.globalAlpha = FA * upR; c.strokeStyle = P[5]; c.lineWidth = 3; c.beginPath(); c.arc(l2x, outY, ro + 5, 0, 7); c.stroke(); }
      if (tm > 8.4 && tm < 9.5) { c.globalAlpha = FA; c.fillStyle = P[4]; c.beginPath(); c.arc(l0x + r * 0.7, inY[0] - r * 0.7, 3.5, 0, 7); c.fill(); }
      if (tm > 8.5 && tm < 9.5) { c.globalAlpha = FA; c.fillStyle = P[4]; c.beginPath(); c.arc(l0x + r * 0.7, inY[1] - r * 0.7, 3.5, 0, 7); c.fill(); }
      c.globalAlpha = FA;
      CCH.txt(c, "x\u2081 " + X[0].toFixed(2), l0x, inY[0] + r + 16, 13, "center");
      CCH.txt(c, "x\u2082 " + X[1].toFixed(2), l0x, inY[1] + r + 16, 13, "center");
      for (let j = 0; j < 4; j++) CCH.txt(c, "h" + "\u2081\u2082\u2083\u2084"[j], l1x, hdY[j] + 1, 13, "center");
      CCH.txt(c, "\u0177", l2x, outY + 1, 14, "center");
      const ea = FA * cl((tm - 3.9) / 0.3);
      if (ea > 0.02) {
        c.globalAlpha = ea;
        CCH.txt(c, "y = 1.00", l2x + ro + 14, outY - 10, 13, "left");
        CCH.txt(c, "\u0177 = 0.61", l2x + ro + 14, outY + 10, 13, "left");
        CCH.txt(c, "e = y \u2212 \u0177 = 0.39", l2x, outY - ro - 24, 14, "center");
      }
      const da = FA * cl((tm - 4.7) / 0.25) * (1 - cl((tm - 5.7) / 0.4));
      if (da > 0.02) {
        c.globalAlpha = da;
        CCH.txt(c, "\u03B4 = 0.39", l2x, outY + ro + 26, 14, "center");
        c.fillStyle = P[4]; c.beginPath(); c.arc(l2x - 44, outY + ro + 21, 4, 0, 7); c.fill();
      }
      for (let j = 0; j < 4; j++) {
        const e = e12[j];
        const mx = (e.x1 + e.x2) / 2 + 20, my = (e.y1 + e.y2) / 2;
        const val = (tm >= 10.4 ? W2n[j] : W2[j]).toFixed(2);
        c.globalAlpha = FA * 0.92; c.fillStyle = P[0]; c.fillRect(mx - 21, my - 10, 42, 20);
        c.globalAlpha = FA;
        CCH.txt(c, val, mx, my, 13, "center");
        if (tm > e.b + 0.75) {
          c.globalAlpha = FA; c.fillStyle = tm >= 10.4 ? P[5] : P[4];
          c.beginPath(); c.arc(mx - 28, my, 3.5, 0, 7); c.fill();
        }
      }
      const Ls = [0.21, 0.17, 0.15, 0.12, 0.1, 0.08, 0.06];
      const x0 = W * 0.16, x1 = W * 0.84, yT = H * 0.655, yB = H * 0.905;
      const lx = i => x0 + i * (x1 - x0) / 6;
      const ly = v => yB - (v / 0.25) * (yB - yT);
      c.globalAlpha = FA * 0.45; c.strokeStyle = P[2]; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(x0, yB); c.lineTo(x1, yB); c.stroke();
      c.globalAlpha = FA * 0.85; c.strokeStyle = P[1]; c.lineWidth = 2;
      c.beginPath();
      for (let i = 0; i < 6; i++) i ? c.lineTo(lx(i), ly(Ls[i])) : c.moveTo(lx(i), ly(Ls[i]));
      c.stroke();
      const du = ez(seg(9.5, 10.7));
      let ex = lx(5), ey = ly(Ls[5]);
      if (du > 0) {
        ex = CCH.lerp(lx(5), lx(6), du); ey = CCH.lerp(ly(Ls[5]), ly(Ls[6]), du);
        c.globalAlpha = FA * 0.9; c.strokeStyle = P[5]; c.lineWidth = 2.5;
        c.beginPath(); c.moveTo(lx(5), ly(Ls[5])); c.lineTo(ex, ey); c.stroke();
        const fr = 1 - cl((tm - 11) / 0.4);
        if (du >= 1 && fr > 0) { c.globalAlpha = FA * fr; c.lineWidth = 2; c.beginPath(); c.arc(ex, ey, 10 + 8 * (1 - fr), 0, 7); c.stroke(); }
      }
      c.globalAlpha = FA; c.fillStyle = du > 0 ? P[5] : P[3];
      c.beginPath(); c.arc(ex, ey, 5, 0, 7); c.fill();
      c.globalAlpha = FA;
      CCH.txt(c, "loss", x0, yT - 14, 14, "left");
      if (du >= 1) CCH.txt(c, "loss 0.08 \u2192 0.06", x1, yT - 14, 14, "right");
      const ph = [
        ["weights w\u2081, w\u2082 set", 0, 1.5],
        ["forward pass \u2014 compute \u0177", 1.5, 3.9],
        ["error at the output", 3.9, 4.7],
        ["backward pass \u2014 chain rule \u2202L/\u2202w", 4.7, 7.5],
        ["gradients reach the input", 7.5, 9.5],
        ["update w \u2190 w \u2212 \u03B7\u00B7\u2207w, loss drops", 9.5, 11.1]
      ];
      for (const q of ph) if (tm >= q[1] && tm < q[2]) {
        c.globalAlpha = FA * cl((tm - q[1]) / 0.25);
        CCH.txt(c, q[0], W / 2, H * 0.048, 15, "center");
        break;
      }
      c.globalAlpha = 1;
    }
  });
})();
(function(){
  ConceptCanvas.register("novel-residual-connections", {
    title: "Residual Connections — y = F(x) + x",
    draw(c, W, H, t, s) {
      const P = CCH.pal(["#f3f6fb", "#1c2b4a", "#94a1b8", "#2e6be6"],
                        ["#0d1322", "#e9effc", "#55637e", "#63a0ff"]);
      const tm = t % 12;
      const lerp = CCH.lerp, ease = CCH.easing.inOutCubic;
      const cl = v => Math.max(0, Math.min(1, v));
      const cx = W * 0.40, sx = W * 0.78;
      const inputY = H * 0.87, outputY = H * 0.14;
      const bh = H * 0.14, bw = W * 0.24, gap = H * 0.085;
      const bY = [H * 0.80, H * 0.80 - (bh + gap), H * 0.80 - 2 * (bh + gap)];
      const tY = bY.map(y => y - bh);
      const lw = Math.max(1.5, H * 0.0045);
      const r0 = Math.max(5, H * 0.014);
      const rPlus = Math.max(7, H * 0.024);
      const rrc = (x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
      const dot = (x, y, r, col, a) => { c.globalAlpha = a == null ? 1 : a; c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.globalAlpha = 1; };
      const ring = (x, y, r, col, a, w) => { c.globalAlpha = a == null ? 1 : a; c.strokeStyle = col; c.lineWidth = w || lw; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); c.globalAlpha = 1; };
      const skipPts = i => [[cx, bY[i]], [sx, bY[i]], [sx, tY[i]], [cx, tY[i]]];
      const skipPt = (i, f) => {
        f = cl(f);
        const a = sx - cx, v = bY[i] - tY[i];
        let d = f * (2 * a + v);
        if (d <= a) return [cx + d, bY[i]];
        d -= a;
        if (d <= v) return [sx, bY[i] - d];
        d -= v;
        return [sx - d, tY[i]];
      };
      const trace = (pts, f, col, a, w) => {
        f = cl(f);
        if (f <= 0) return;
        const L = []; let tot = 0;
        for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; }
        let rem = f * tot;
        c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = w || lw; c.lineCap = "round";
        c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length && rem > 0; i++) {
          if (rem >= L[i - 1]) { c.lineTo(pts[i][0], pts[i][1]); rem -= L[i - 1]; }
          else { const q = rem / L[i - 1]; c.lineTo(lerp(pts[i - 1][0], pts[i][0], q), lerp(pts[i - 1][1], pts[i][1], q)); rem = 0; }
        }
        c.stroke(); c.globalAlpha = 1;
      };
      const flash = (x, y, p, col) => {
        p = cl(p);
        if (p <= 0 || p >= 1) return;
        ring(x, y, lerp(rPlus, rPlus * 2.3, p), col, (1 - p) * Math.min(1, p * 5), lw);
      };
      const near = (t0, w) => Math.max(0, 1 - Math.abs(tm - t0) / w);

      c.fillStyle = P[0]; c.fillRect(0, 0, W, H);
      c.strokeStyle = P[2]; c.lineWidth = lw;
      c.beginPath(); c.moveTo(cx, inputY); c.lineTo(cx, outputY); c.stroke();
      for (let i = 0; i < 3; i++) {
        const pts = skipPts(i);
        c.strokeStyle = P[3]; c.globalAlpha = 0.35; c.lineWidth = lw;
        c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
        for (let j = 1; j < 4; j++) c.lineTo(pts[j][0], pts[j][1]);
        c.stroke(); c.globalAlpha = 1;
      }
      for (let i = 0; i < 3; i++) {
        rrc(cx - bw / 2, tY[i], bw, bh, H * 0.02);
        c.fillStyle = P[0]; c.fill();
        c.strokeStyle = P[2]; c.lineWidth = lw; c.stroke();
        CCH.txt(c, "F", cx - bw * 0.24, tY[i] + bh / 2 + H * 0.011, Math.max(14, H * 0.03), "center");
      }

      const u = (tm - 1.2) / 2;
      const fade = tm < 11 ? 1 : 1 - cl((tm - 11) / 0.9);
      if (u > 0 && fade > 0) {
        let fwdY;
        if (u < 3) {
          const i = Math.floor(u), v = u - i;
          if (v < 0.2) fwdY = lerp(i === 0 ? inputY : tY[i - 1], bY[i], ease(v / 0.2));
          else if (v < 0.85) fwdY = lerp(bY[i], tY[i], ease((v - 0.2) / 0.65));
          else fwdY = tY[i];
          for (let k = 0; k < i; k++) trace(skipPts(k), 1, P[3], 0.5 * fade, lw);
        } else {
          fwdY = tm < 8 ? lerp(tY[2], outputY, ease(cl((tm - 7.2) / 0.8))) : outputY;
          for (let k = 0; k < 3; k++) trace(skipPts(k), 1, P[3], 0.5 * fade, lw);
        }
        if (fwdY > inputY + 1) {
          c.globalAlpha = 0.45 * fade; c.strokeStyle = P[3]; c.lineWidth = lw; c.lineCap = "round";
          c.beginPath(); c.moveTo(cx, inputY); c.lineTo(cx, fwdY); c.stroke(); c.globalAlpha = 1;
        }
      }

      if (u > 0 && tm < 8.2) {
        for (let i = 0; i < 3; i++) {
          const v = u - i;
          if (v <= 0 || v >= 1) continue;
          if (v < 0.2) {
            const p = ease(v / 0.2);
            const y = lerp(i === 0 ? inputY : tY[i - 1], bY[i], p);
            trace([[cx, i === 0 ? inputY : tY[i - 1]], [cx, y]], p, P[3], 0.9, lw * 1.5);
            dot(cx, y, r0, P[3], 1);
          } else {
            const p = ease(cl((v - 0.2) / 0.65));
            trace([[cx, bY[i]], [cx, tY[i]]], p, P[3], 0.9, lw * 1.5);
            ring(cx, lerp(bY[i], tY[i], p), r0, P[3], 1, lw * 1.5);
            trace(skipPts(i), p, P[3], 0.9, lw * 1.5);
            const sp = skipPt(i, p);
            dot(sp[0], sp[1], r0, P[3], 1);
            const ha = Math.sin(p * Math.PI);
            rrc(cx - bw / 2, tY[i], bw, bh, H * 0.02);
            c.globalAlpha = ha * 0.8; c.strokeStyle = P[3]; c.lineWidth = lw * 1.6; c.stroke(); c.globalAlpha = 1;
          }
          if (v > 0.16 && v < 0.44) flash(cx, bY[i], (v - 0.16) / 0.28, P[3]);
          if (v > 0.83) { flash(cx, tY[i], (v - 0.83) / 0.17, P[3]); dot(cx, tY[i], r0, P[3], 1); }
        }
      }
      if (tm >= 7.2 && tm < 8.2) {
        const p = ease(cl((tm - 7.2) / 0.8));
        const y = lerp(tY[2], outputY, p);
        trace([[cx, tY[2]], [cx, y]], p, P[3], 0.9, lw * 1.5);
        dot(cx, y, r0, P[3], 1);
      }
      if (tm >= 8 && tm < 8.6) {
        const p = cl((tm - 8) / 0.6);
        ring(cx, outputY, lerp(r0 * 1.3, r0 * 3, p), P[3], (1 - p) * 0.9, lw);
      }

      const g3 = (tm - 8.6) / 2.1 * 3;
      if (tm >= 8.6 && tm <= 11.2) {
        for (let j = 0; j < 3; j++) {
          const v = g3 - j;
          if (v <= 0 || v >= 1) continue;
          const i = 2 - j;
          if (v < 0.2) {
            const p = ease(v / 0.2);
            const y0 = j === 0 ? outputY : bY[i + 1];
            const y = lerp(y0, tY[i], p);
            trace([[cx, y0], [cx, y]], p, P[1], 0.8, lw * 1.5);
            dot(cx, y, r0, P[1], 1);
          } else {
            const p = ease(cl((v - 0.2) / 0.65));
            const fy = lerp(tY[i], bY[i], p);
            trace([[cx, tY[i]], [cx, fy]], p, P[1], 0.5, lw);
            ring(cx, fy, lerp(r0, r0 * 0.55, p), P[1], lerp(1, 0.5, p), lw * 1.5);
            trace(skipPts(i).reverse(), p, P[1], 0.8, lw * 1.5);
            const sp = skipPt(i, 1 - p);
            dot(sp[0], sp[1], r0, P[1], 1);
          }
          if (v > 0.83) { flash(cx, bY[i], (v - 0.83) / 0.17, P[1]); dot(cx, bY[i], r0, P[1], 1); }
        }
      }
      if (tm >= 10.7 && tm < 11.2) {
        const p = ease(cl((tm - 10.7) / 0.4));
        const y = lerp(bY[0], inputY, p);
        trace([[cx, bY[0]], [cx, y]], p, P[1], 0.8, lw * 1.5);
        dot(cx, y, r0, P[1], 1);
      }
      if (tm >= 11.1) {
        const p = cl((tm - 11.1) / 0.8);
        ring(cx, inputY, lerp(r0 * 1.3, r0 * 3.2, p), P[1], (1 - p) * 0.9, lw);
      }

      for (let i = 0; i < 3; i++) {
        dot(cx, tY[i], rPlus, P[0], 1);
        ring(cx, tY[i], rPlus, P[2], 1);
        c.strokeStyle = P[1]; c.lineWidth = lw;
        c.beginPath();
        c.moveTo(cx - rPlus * 0.5, tY[i]); c.lineTo(cx + rPlus * 0.5, tY[i]);
        c.moveTo(cx, tY[i] - rPlus * 0.5); c.lineTo(cx, tY[i] + rPlus * 0.5);
        c.stroke();
      }

      const ip = tm < 1.2 ? 1 + 0.2 * Math.sin(tm * 6) : 1;
      dot(cx, inputY, r0 * ip, P[3], 1);
      dot(cx, outputY, r0, P[3], 1);
      CCH.txt(c, "x", cx - r0 - 10, inputY + H * 0.012, Math.max(14, H * 0.026), "right");
      CCH.txt(c, "y", cx + r0 + 10, outputY + H * 0.012, Math.max(14, H * 0.026), "left");
      CCH.txt(c, "skip", sx + 12, (bY[1] + tY[1]) / 2 + 4, Math.max(13, H * 0.021), "left");
      if (tm > 8.4 && tm < 11.3) {
        const a = Math.min(cl((tm - 8.4) / 0.3), cl((11.3 - tm) / 0.3));
        c.globalAlpha = a;
        CCH.txt(c, "gradient", cx - r0 - 10, outputY + H * 0.045, Math.max(13, H * 0.021), "right");
        c.globalAlpha = 1;
      }

      const intro = Math.sin(cl(tm / 1.2) * Math.PI);
      const glow = Math.max(intro, near(2.9, 0.4), near(4.9, 0.4), near(6.9, 0.4), near(8.0, 0.4), near(9.19, 0.4), near(9.89, 0.4), near(10.59, 0.4), near(11.1, 0.4));
      const chipW = W * 0.32, chipH = Math.max(26, H * 0.055), chipX = W / 2, chipY = H * 0.055;
      rrc(chipX - chipW / 2, chipY - chipH / 2, chipW, chipH, chipH / 2);
      c.globalAlpha = 0.08 + 0.3 * glow; c.fillStyle = P[3]; c.fill();
      c.globalAlpha = 0.5 + 0.5 * glow; c.strokeStyle = P[3]; c.lineWidth = lw; c.stroke();
      c.globalAlpha = 1;
      CCH.txt(c, "y = F(x) + x", chipX, chipY + chipH * 0.17, Math.max(14, H * 0.026), "center");
    }
  });
})();
(function(){
  ConceptCanvas.register("novel-transformer-architecture", {
    title: "Transformer: Attention + MLP Stack",
    draw(c, W, H, t, s) {
      const N = 4;
      const WORDS = ["the", "cat", "sat", "down"];
      const TC = ["#e5484d", "#3b82f6", "#f2a33c", "#2fbf71"];
      const cl = u => (u < 0 ? 0 : u > 1 ? 1 : u);
      const ease = u => CCH.easing.inOutCubic(cl(u));
      const seg = (tm, a, b) => cl((tm - a) / (b - a));
      const hx = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
      const mix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
      const css = (a, al) => {
        const r = Math.round(a[0]), g = Math.round(a[1]), b = Math.round(a[2]);
        return al === undefined ? "rgb(" + r + "," + g + "," + b + ")" : "rgba(" + r + "," + g + "," + b + "," + cl(al) + ")";
      };
      const mat = seed => {
        let x = seed;
        const rnd = () => { x = (x * 16807) % 2147483647; return x / 2147483647; };
        const m = [];
        for (let i = 0; i < N; i++) {
          const row = []; let sum = 0;
          for (let j = 0; j < N; j++) { const v = 0.15 + rnd(); row.push(v); sum += v; }
          row[i] += 0.5; sum += 0.5;
          m.push(row.map(v => v / sum));
        }
        return m;
      };
      s.W1 = s.W1 || mat(1234567);
      s.W2 = s.W2 || mat(7654321);
      const W1 = s.W1, W2 = s.W2;
      const P = CCH.pal(["#f7f9fc", "#1d2433", "#8b93a7", "#2f6df6"], ["#0d1117", "#e8edf5", "#5d6577", "#5b9bff"]);
      const tm = t % 12;
      const acc = hx(P[3]), ink = hx(P[1]), mut = hx(P[2]);
      const T1 = TC.map(hx);
      const wsum = (row, cols) => {
        const r = [0, 0, 0];
        for (let j = 0; j < N; j++) { r[0] += row[j] * cols[j][0]; r[1] += row[j] * cols[j][1]; r[2] += row[j] * cols[j][2]; }
        return r;
      };
      const A1 = [], M1 = [], A2 = [], M2 = [];
      for (let i = 0; i < N; i++) { A1[i] = wsum(W1[i], T1); M1[i] = mix(A1[i], acc, 0.4); }
      for (let i = 0; i < N; i++) { A2[i] = wsum(W2[i], M1); M2[i] = mix(A2[i], ink, 0.25); }
      const M0 = Math.min(W, H) * 0.06;
      const BX = W * 0.14, BR = W * 0.80, BW = BR - BX, LX = W * 0.86;
      const B1T = H * 0.48, B1B = H * 0.78, B2T = H * 0.16, B2B = H * 0.46;
      const XS = i => W * (0.26 + i * 0.16);
      const PTS = [[0, .88], [1.5, .70], [4, .70], [5, .557], [6.6, .38], [8.4, .38], [9.2, .237], [11, .10], [12, .07]];
      const yT = (() => {
        for (let k = 0; k < PTS.length - 1; k++) if (tm <= PTS[k + 1][0])
          return CCH.lerp(PTS[k][1], PTS[k + 1][1], ease((tm - PTS[k][0]) / (PTS[k + 1][0] - PTS[k][0]))) * H;
        return PTS[PTS.length - 1][1] * H;
      })();
      const tokAl = seg(tm, 0, 0.5) * (1 - ease(seg(tm, 11.1, 11.9)));
      const a1act = Math.min(seg(tm, 1.8, 2.6), 1 - seg(tm, 3.9, 4.5));
      const a2act = Math.min(seg(tm, 6.3, 7.1), 1 - seg(tm, 8.2, 8.8));
      const m1act = Math.min(seg(tm, 4, 4.3), 1 - seg(tm, 4.8, 5.1));
      const m2act = Math.min(seg(tm, 8.4, 8.7), 1 - seg(tm, 9, 9.3));
      const l1on = Math.min(seg(tm, 1.5, 2), 1 - seg(tm, 4.7, 5.2));
      const l2on = Math.min(seg(tm, 6.3, 6.8), 1 - seg(tm, 8.9, 9.4));
      const rr = (x, y, w, h, r) => {
        c.beginPath(); c.moveTo(x + r, y);
        c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
        c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
      };
      const sub = (T, B) => ({ mlp: [T + 8, T + 8 + (B - T) * 0.42], attn: [T + 8 + (B - T) * 0.46, B - 8] });
      const block = (T, B, on, tag, M, amt) => {
        const sb = sub(T, B);
        rr(BX, T, BW, B - T, 10);
        c.fillStyle = P[0]; c.fill();
        c.strokeStyle = on > 0.01 ? css(acc, 0.25 + 0.5 * on) : css(mut, 0.55);
        c.lineWidth = on > 0.01 ? 2 : 1.5; c.stroke();
        c.globalAlpha = 0.6; CCH.txt(c, tag, BX - 8, T + 14, 13, "right"); c.globalAlpha = 1;
        const boxes = [[sb.mlp, "MLP"], [sb.attn, "self-attention"]];
        for (let k = 0; k < 2; k++) {
          const box = boxes[k][0], lab = boxes[k][1];
          rr(BX + 8, box[0], BW - 16, box[1] - box[0], 7);
          c.fillStyle = css(mut, 0.07); c.fill();
          c.strokeStyle = css(mut, 0.4); c.lineWidth = 1; c.stroke();
          CCH.txt(c, lab, BX + 16, box[0] + 15, 14, "left");
          rr(BR - 46, box[0] + 6, 32, 17, 8);
          c.fillStyle = css(mut, 0.15); c.fill();
          c.strokeStyle = css(mut, 0.5); c.stroke();
          c.globalAlpha = 0.75; CCH.txt(c, "LN", BR - 30, box[0] + 15, 13, "center"); c.globalAlpha = 1;
        }
        if (amt > 0.01) {
          const y0 = sb.attn[0] + 26;
          for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
            c.fillStyle = css(acc, amt * (0.10 + 0.85 * M[i][j]));
            c.fillRect(BX + 14 + j * 13, y0 + i * 13, 11, 11);
          }
        }
      };
      const lines = (y, M, amt) => {
        if (amt <= 0.01) return;
        for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
          if (i === j) continue;
          const w = M[i][j], st = cl(amt * 1.7 - (i * 4 + j) * 0.05);
          if (st <= 0.01) continue;
          c.strokeStyle = css(acc, st * (0.15 + 0.7 * w));
          c.lineWidth = 1 + 3.5 * w;
          c.beginPath(); c.moveTo(XS(j), y);
          c.quadraticCurveTo((XS(j) + XS(i)) / 2, y - 20 - 12 * (1 - w), XS(i), y);
          c.stroke();
        }
      };
      const squig = (x, y, ph) => {
        c.strokeStyle = css(acc, 0.85); c.lineWidth = 1.5;
        c.beginPath();
        for (let k = 0; k <= 12; k++) {
          const xx = x - 9 + k * 1.5, yy = y + Math.sin(k * 0.9 + ph) * 3;
          if (k) c.lineTo(xx, yy); else c.moveTo(xx, yy);
        }
        c.stroke();
      };
      const plus = (x, y) => {
        c.beginPath(); c.arc(x, y, 8, 0, 7);
        c.fillStyle = P[0]; c.fill();
        c.strokeStyle = css(ink, 0.9); c.lineWidth = 1.5; c.stroke();
        c.beginPath(); c.moveTo(x - 4, y); c.lineTo(x + 4, y); c.moveTo(x, y - 4); c.lineTo(x, y + 4); c.stroke();
      };
      const pulse = (x, y, t0, t1) => {
        const u = seg(tm, t0, t1);
        if (u <= 0 || u >= 1) return;
        c.strokeStyle = css(acc, (1 - u) * 0.8); c.lineWidth = 2;
        c.beginPath(); c.arc(x, y, 8 + 16 * ease(u), 0, 7); c.stroke();
      };
      c.fillStyle = P[0]; c.fillRect(0, 0, W, H);
      c.setLineDash([4, 6]);
      c.strokeStyle = css(mut, 0.8); c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(LX, H * 0.88); c.lineTo(LX, H * 0.10); c.stroke();
      c.beginPath(); c.moveTo(BR, B1B); c.lineTo(LX, B1B); c.moveTo(BR, B2B); c.lineTo(LX, B2B); c.stroke();
      c.setLineDash([]);
      c.globalAlpha = 0.8; CCH.txt(c, "residual", LX, B1B + 18, 13, "center"); c.globalAlpha = 1;
      block(B1T, B1B, l1on, "layer 1", W1, a1act);
      block(B2T, B2B, l2on, "layer 2", W2, a2act);
      lines(H * 0.70, W1, a1act);
      lines(H * 0.38, W2, a2act);
      if (m1act > 0.01) for (let i = 0; i < N; i++) squig(XS(i), H * 0.557 - 18, tm * 9 + i * 2);
      if (m2act > 0.01) for (let i = 0; i < N; i++) squig(XS(i), H * 0.237 - 18, tm * 9 + i * 2);
      plus(LX, B1T); plus(LX, B2T);
      pulse(LX, B1T, 4.8, 5.6); pulse(LX, B2T, 9.3, 10.1);
      const ringAmt = (yT >= B1T && yT <= B1B) ? a1act : (yT >= B2T && yT <= B2B) ? a2act : 0;
      for (let i = 0; i < N; i++) {
        let col = T1[i];
        col = mix(col, A1[i], ease(seg(tm, 2.1, 3.7)));
        col = mix(col, M1[i], ease(seg(tm, 4.1, 4.9)));
        col = mix(col, A2[i], ease(seg(tm, 6.7, 8.3)));
        col = mix(col, M2[i], ease(seg(tm, 8.7, 9.5)));
        const x = XS(i);
        c.globalAlpha = tokAl;
        CCH.dot(c, x, yT, 9, css(col));
        if (ringAmt > 0.01) {
          c.globalAlpha = tokAl * ringAmt * 0.7;
          c.strokeStyle = css(col); c.lineWidth = 2;
          c.beginPath(); c.arc(x, yT, 13, 0, 7); c.stroke();
        }
        c.globalAlpha = tokAl * 0.9;
        CCH.txt(c, WORDS[i], x, yT + 24, 13, "center");
        c.globalAlpha = 1;
      }
      c.globalAlpha = 0.8;
      CCH.txt(c, "input tokens", M0, H * 0.94, 13, "left");
      CCH.txt(c, "output", W - M0, H * 0.10 + 4, 13, "right");
      c.globalAlpha = 1;
      const CAPS = [
        [0, 1.5, "tokens enter as embeddings"],
        [1.5, 4, "self-attention: every token reads every other"],
        [4, 5, "MLP transforms each token on its own"],
        [5, 6.6, "residual added, tokens climb to layer 2"],
        [6.6, 8.4, "layer 2 attention reshapes the mix"],
        [8.4, 9.2, "layer 2 MLP"],
        [9.2, 12, "final representations exit the stack"]
      ];
      for (let k = 0; k < CAPS.length; k++) {
        const a = CAPS[k][0], b = CAPS[k][1];
        if (tm >= a && tm < b) {
          const al = Math.min(seg(tm, a, a + 0.3), 1 - seg(tm, b - 0.3, b));
          if (al > 0.01) { c.globalAlpha = al * 0.9; CCH.txt(c, CAPS[k][2], W / 2, H * 0.975, 13, "center"); c.globalAlpha = 1; }
        }
      }
    }
  });
})();
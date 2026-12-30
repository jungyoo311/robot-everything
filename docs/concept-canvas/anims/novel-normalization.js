(function(){
  ConceptCanvas.register("batch-normalization", {
    title: "Batch Normalization",
    draw(c, W, H, t, s) {
      const tm = t % 12;
      const ez = CCH.easing.inOutCubic;
      const cl = u => Math.max(0, Math.min(1, u));
      const ph = (a, b) => cl((tm - a) / (b - a));
      s.data = s.data || Array.from({ length: 12 }, (_, i) => {
        const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
        return -1.2 + (x - Math.floor(x)) * 6.4;
      });
      s.st = s.st || (() => {
        const d = s.data, n = d.length;
        let m = 0; for (let i = 0; i < n; i++) m += d[i]; m /= n;
        let q = 0; for (let i = 0; i < n; i++) q += (d[i] - m) * (d[i] - m);
        const sd = Math.sqrt(q / n) || 1e-6;
        const pre = []; for (let i = 0; i < n; i++) pre[i] = (pre[i - 1] || 0) + d[i];
        return { m: m, sd: sd, z: d.map(v => (v - m) / sd), pre: pre };
      })();
      const P = CCH.pal(["#f4f7fb", "#1c2733", "#8b98a9", "#1a6fd4"],
                        ["#0c1118", "#e8eef6", "#5f6b7a", "#4d9fff"]);
      const n = s.data.length, d = s.data, st = s.st;
      const M = Math.min(W, H) * 0.07;
      const cw = (W - 2 * M) / n, bw = cw * 0.55;
      const X = i => M + (i + 0.5) * cw;
      const bT = H * 0.40, sT = H * 0.0205;
      const bB = H * 0.775, sB = H * 0.052;
      const yT = v => bT - v * sT;
      const yB = v => bB - v * sB;
      const lw = Math.max(1, H * 0.0028);
      const fade = 1 - ez(ph(10.5, 11.9));
      const A = a => { c.globalAlpha = Math.max(0, Math.min(1, a * fade)); };

      c.globalAlpha = 1;
      c.fillStyle = P[0];
      c.fillRect(0, 0, W, H);

      const rawDim = CCH.lerp(0.95, 0.3, ez(ph(8.0, 8.8)));

      A(0.4); c.strokeStyle = P[2]; c.lineWidth = lw;
      c.beginPath(); c.moveTo(M, bT); c.lineTo(W - M, bT); c.stroke();

      for (let i = 0; i < n; i++) {
        const g = ez(ph(0.15 + i * 0.09, 0.72 + i * 0.09));
        if (g <= 0) continue;
        const top = bT - (bT - yT(d[i])) * g;
        A(rawDim); c.fillStyle = P[1];
        c.fillRect(X(i) - bw / 2, Math.min(top, bT), bw, Math.abs(top - bT));
      }

      A(ph(0.1, 0.7)); CCH.txt(c, "raw activations", M, H * 0.115, 14, "left");

      const sp = ez(ph(2.2, 4.3));
      if (tm >= 2.2 && tm < 4.6) {
        const scanX = CCH.lerp(X(0), X(n - 1), sp);
        let j = 0; for (let i = 0; i < n; i++) if (X(i) <= scanX) j = i;
        const passed = j + 1;
        const fr = passed < n ? cl((scanX - X(j)) / cw) : 0;
        const rmA = st.pre[passed - 1] / passed;
        const rmB = passed < n ? st.pre[passed] / (passed + 1) : rmA;
        const rm = CCH.lerp(rmA, rmB, fr);
        const endX = tm < 4.3 ? scanX : W - M;
        A(0.85); c.strokeStyle = P[3]; c.lineWidth = Math.max(2, H * 0.005);
        c.setLineDash([7, 5]);
        c.beginPath(); c.moveTo(M, yT(rm)); c.lineTo(endX, yT(rm)); c.stroke();
        c.setLineDash([]);
        if (tm < 4.3) {
          A(0.35); c.strokeStyle = P[3]; c.lineWidth = lw;
          c.beginPath(); c.moveTo(scanX, H * 0.13); c.lineTo(scanX, H * 0.44); c.stroke();
          A(0.8); CCH.dot(c, scanX, yT(rm), Math.max(3, H * 0.008), P[3]);
        }
      }

      if (tm >= 4.3) {
        const ma = ez(ph(4.3, 4.7));
        A(0.85 * ma); c.strokeStyle = P[3]; c.lineWidth = Math.max(2, H * 0.005);
        c.beginPath(); c.moveTo(M, yT(st.m)); c.lineTo(W - M, yT(st.m)); c.stroke();
        A(ma); CCH.txt(c, "μ (batch mean)", W - M, yT(st.m) - 8, 14, "right");
        const ba = ez(ph(4.4, 5.1));
        A(0.13 * ba); c.fillStyle = P[3];
        c.fillRect(M, yT(st.m + st.sd), W - 2 * M, 2 * st.sd * sT);
        A(0.5 * ba); c.strokeStyle = P[3]; c.lineWidth = lw;
        c.setLineDash([4, 4]);
        c.beginPath(); c.moveTo(M, yT(st.m + st.sd)); c.lineTo(W - M, yT(st.m + st.sd)); c.stroke();
        c.beginPath(); c.moveTo(M, yT(st.m - st.sd)); c.lineTo(W - M, yT(st.m - st.sd)); c.stroke();
        c.setLineDash([]);
      }

      const fa = ph(4.8, 5.5) * CCH.lerp(1, 0.4, ez(ph(8.3, 9.0)));
      if (fa > 0) {
        const fy = H * 0.545, fw = W * 0.34, fh = H * 0.055;
        A(0.9 * fa); c.fillStyle = P[0];
        c.fillRect(W / 2 - fw / 2, fy - fh / 2, fw, fh);
        A(0.6 * fa); c.strokeStyle = P[3]; c.lineWidth = lw;
        c.strokeRect(W / 2 - fw / 2, fy - fh / 2, fw, fh);
        A(fa); CCH.txt(c, "x′ = (x − μ) / σ", W / 2, fy + 6, 17, "center");
      }

      const nzA = ez(ph(4.7, 5.3));
      A(0.4 * nzA); c.strokeStyle = P[2]; c.lineWidth = lw;
      c.beginPath(); c.moveTo(M, bB); c.lineTo(W - M, bB); c.stroke();

      for (let i = 0; i < n; i++) {
        const p0 = 4.8 + i * 0.24, p1 = p0 + 0.65;
        const p = ez(ph(p0, p1));
        if (p <= 0) continue;
        const z = st.z[i];
        const top = bB - z * sB * p;
        A(0.9); c.fillStyle = P[3];
        c.fillRect(X(i) - bw / 2, Math.min(top, bB), bw, Math.abs(top - bB));
        const sy = CCH.lerp(yT(d[i]), bB - z * sB, p);
        const sx = X(i) + Math.sin(p * Math.PI) * W * 0.012 * (i % 2 ? 1 : -1);
        A(0.3 * p * (1 - ph(p1, p1 + 0.5)));
        c.strokeStyle = P[3]; c.lineWidth = lw;
        c.beginPath(); c.moveTo(X(i), yT(d[i])); c.lineTo(sx, sy); c.stroke();
        A(0.95);
        CCH.dot(c, sx, sy, Math.max(3.5, H * 0.009), P[3]);
      }

      const ub = ez(ph(8.0, 8.8));
      if (ub > 0) {
        A(0.13 * ub); c.fillStyle = P[3];
        c.fillRect(M, yB(1), W - 2 * M, 2 * sB);
        A(0.5 * ub); c.strokeStyle = P[3]; c.lineWidth = lw;
        c.setLineDash([4, 4]);
        c.beginPath(); c.moveTo(M, yB(1)); c.lineTo(W - M, yB(1)); c.stroke();
        c.beginPath(); c.moveTo(M, yB(-1)); c.lineTo(W - M, yB(-1)); c.stroke();
        c.setLineDash([]);
        A(0.9 * ub); CCH.txt(c, "±1σ′", M + 4, yB(1) - 6, 13, "left");
      }

      A(ez(ph(8.3, 9.1)));
      CCH.txt(c, "normalized: zero mean, unit variance", W / 2, H * 0.935, 14, "center");

      c.globalAlpha = 1;
    }
  });
})();
(function(){
  ConceptCanvas.register("novel-word-embeddings", {
    title: "Word Embeddings",
    draw(c, W, H, t, s) {
      const P = CCH.pal(["#f7f9fc", "#22304d", "#94a1b5", "#2f6fdb", "#d1457b", "#2e9e6b"],
                        ["#0d1117", "#e6edf3", "#6e7681", "#4c9aff", "#f778a2", "#3fb950"]);
      const T = [["the",0],["king",1],["and",0],["the",0],["queen",1],["rode",0],["a",0],["car",2],
                 ["to",0],["visit",0],["the",0],["cat",3],["and",0],["the",0],["dog",3]];
      const N = T.length;
      s.rnd = s.rnd || (function(){ let a = 987654321;
        return function(){ a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; })();
      s.geo = s.geo || (function(){
        const ce = [[0.02,0.06],[-0.52,-0.42],[0.58,-0.08],[-0.36,0.52]];
        const sc = [], tg = [];
        for (let i = 0; i < N; i++) {
          const a1 = s.rnd()*6.283, r1 = 0.55 + 0.4*s.rnd();
          sc.push([Math.cos(a1)*r1, Math.sin(a1)*r1]);
          const cc = ce[T[i][1]], j = T[i][1]===0 ? 0.2 : 0.12;
          const a2 = s.rnd()*6.283, r2 = s.rnd()*j;
          tg.push([cc[0]+Math.cos(a2)*r2, cc[1]+Math.sin(a2)*r2]);
        }
        return { ce: ce, sc: sc, tg: tg };
      })();
      const m = Math.min(W, H), cx = W*0.5, cy = H*0.44, R = m*0.33, tm = t % 12, E = CCH.easing;
      const cl = (v, a, b) => Math.max(a, Math.min(b, v));
      const rp = (hex, a) => { const n = parseInt(hex.slice(1), 16);
        return "rgba(" + (n>>16&255) + "," + (n>>8&255) + "," + (n&255) + "," + a.toFixed(3) + ")"; };
      const X = u => cx + u*R, Y = v => cy + v*R;
      function rr(c, x, y, w, h, r) {
        c.beginPath(); c.moveTo(x+r, y);
        c.arcTo(x+w, y, x+w, y+h, r); c.arcTo(x+w, y+h, x, y+h, r);
        c.arcTo(x, y+h, x, y, r); c.arcTo(x, y, x+w, y, r); c.closePath();
      }
      const A = cl(tm/0.5, 0, 1) * cl((12-tm)/0.6, 0, 1);
      const train = cl((tm-1.5)/6.5, 0, 1);
      const winA = 1 - cl((tm-8.4)/0.5, 0, 1);
      const qa = E(cl((tm-9.0)/0.6, 0, 1));
      const form = E(cl((tm-2.0)/5.5, 0, 1));
      const ga = a => { c.globalAlpha = cl(A*a, 0, 1); };
      const cols = [P[2], P[3], P[4], P[5]];
      c.fillStyle = P[0]; c.fillRect(0, 0, W, H);
      const br = [0.34, 0.30, 0.30, 0.30];
      for (let k = 0; k < 4; k++) {
        const x = X(s.geo.ce[k][0]), y = Y(s.geo.ce[k][1]), r = R*br[k];
        const g = c.createRadialGradient(x, y, r*0.05, x, y, r);
        g.addColorStop(0, rp(cols[k], 0.15*form));
        g.addColorStop(1, rp(cols[k], 0));
        ga(1); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill();
      }
      const pr = [], pos = [];
      for (let i = 0; i < N; i++) {
        const st = 1.5 + (Math.max(0, i-1)/(N-1))*6.5;
        const p = E(cl((tm-st)/1.2, 0, 1));
        pr.push(p);
        pos.push([CCH.lerp(s.geo.sc[i][0], s.geo.tg[i][0], p),
                  CCH.lerp(s.geo.sc[i][1], s.geo.tg[i][1], p)]);
      }
      for (let i = 0; i < N; i++) {
        if (T[i][1] === 0) continue;
        ga(0.10 + 0.10*pr[i]);
        c.strokeStyle = cols[T[i][1]]; c.lineWidth = 1;
        c.beginPath(); c.moveTo(cx, cy); c.lineTo(X(pos[i][0]), Y(pos[i][1])); c.stroke();
      }
      const wIdx = cl(Math.round((N-3)*train), 0, N-3);
      const act = [wIdx, wIdx+1, wIdx+2];
      const cw = T.map(w => 8 + w[0].length*6.4), gap = 5;
      let tot = 0; for (let i = 0; i < N; i++) tot += cw[i] + (i ? gap : 0);
      const chY = H*0.875, chH = m*0.045, rise = (1 - E(cl(tm/0.8, 0, 1)))*m*0.03;
      const chipX = []; let xx = cx - tot/2;
      for (let i = 0; i < N; i++) { chipX.push(xx); xx += cw[i] + gap; }
      for (let k = 0; k < 3; k++) {
        const i = act[k];
        ga(0.30*winA);
        c.strokeStyle = P[3]; c.lineWidth = 1.2;
        c.beginPath(); c.moveTo(chipX[i]+cw[i]/2, chY+rise);
        c.lineTo(X(pos[i][0]), Y(pos[i][1])+m*0.02); c.stroke();
      }
      if (winA > 0.01) {
        const pu = 0.5 + 0.5*Math.sin(tm*5);
        for (let a = 0; a < 3; a++) for (let b = a+1; b < 3; b++) {
          const i = act[a], j = act[b];
          ga((0.15 + 0.25*pu)*winA);
          c.strokeStyle = P[3]; c.lineWidth = 1.4;
          c.beginPath(); c.moveTo(X(pos[i][0]), Y(pos[i][1]));
          c.lineTo(X(pos[j][0]), Y(pos[j][1])); c.stroke();
        }
      }
      for (let i = 0; i < N; i++) {
        const x = X(pos[i][0]), y = Y(pos[i][1]) + Math.sin(tm*1.7 + i*1.3)*1.2;
        const con = T[i][1] !== 0, r = con ? m*0.016 : m*0.009;
        ga(con ? 0.95 : 0.55);
        c.fillStyle = cols[T[i][1]];
        c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill();
      }
      for (let i = 0; i < N; i++) {
        const on = winA > 0 && i >= act[0] && i <= act[2], y = chY + rise;
        ga(on ? 0.9 : 0.55);
        c.fillStyle = on ? rp(P[3], 0.16) : rp(P[2], 0.08);
        c.strokeStyle = on ? P[3] : rp(P[2], 0.55);
        c.lineWidth = 1;
        rr(c, chipX[i], y, cw[i], chH, chH*0.3);
        c.fill(); c.stroke();
        ga(on ? 1 : 0.8);
        CCH.txt(c, T[i][0], chipX[i]+cw[i]/2, y+chH*0.64, 12, "center");
      }
      ga(0.7); CCH.txt(c, "semantic space", W*0.06, H*0.07, 13, "left");
      ga(0.8*winA); CCH.txt(c, "context window", W*0.94, chY - m*0.02, 12, "right");
      const clb = [["people",-0.52,-0.66],["vehicles",0.58,-0.30],["animals",-0.36,0.74]];
      for (let k = 0; k < 3; k++) {
        ga(0.85*form);
        c.fillStyle = cols[k+1];
        CCH.txt(c, clb[k][0], X(clb[k][1]), Y(clb[k][2]), 13, "center");
      }
      if (qa > 0.01) {
        const q = 4, k1 = 1, ct = 11;
        const qx = X(pos[q][0]), qy = Y(pos[q][1]);
        const kx = X(pos[k1][0]), ky = Y(pos[k1][1]);
        const tx = X(pos[ct][0]), ty = Y(pos[ct][1]);
        ga(0.9*qa); c.strokeStyle = P[3]; c.lineWidth = 2;
        c.beginPath(); c.moveTo(qx, qy); c.lineTo(kx, ky); c.stroke();
        ga(0.7*qa); c.strokeStyle = P[2]; c.lineWidth = 1.6;
        c.beginPath(); c.moveTo(qx, qy); c.lineTo(tx, ty); c.stroke();
        const pr2 = m*0.016 + 5 + 2.5*Math.sin(tm*6);
        ga(0.85*qa); c.strokeStyle = P[3]; c.lineWidth = 2;
        c.beginPath(); c.arc(qx, qy, pr2, 0, 6.283); c.stroke();
        ga(qa);
        CCH.txt(c, "0.93", (qx+kx)/2, (qy+ky)/2 - 10, 12, "center");
        CCH.txt(c, "0.17", (qx+tx)/2 + 14, (qy+ty)/2 - 8, 12, "center");
        CCH.txt(c, "queen", qx, qy + m*0.016 + 16, 13, "center");
        CCH.txt(c, "king", kx, ky + m*0.016 + 16, 13, "center");
        CCH.txt(c, "cat", tx, ty + m*0.016 + 16, 13, "center");
        CCH.txt(c, "close in space = similar meaning", cx, H*0.07, 15, "center");
      }
      c.globalAlpha = 1;
    }
  });
})();
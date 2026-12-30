(function(){
  const TAU = Math.PI * 2;
  const cl = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const E = u => CCH.easing.inOutCubic(cl(u));
  const R = 1, r = 0.38;
  function build(){
    const P = [];
    for (let i = 0; i < 84; i++){
      const u = Math.random() * TAU, v = Math.random() * TAU;
      const h = Math.round((u / TAU * 360 + 195) % 360);
      P.push({ u: u, v: v, d: (i % 13) / 13,
        cl: "hsla(" + h + ",62%,44%,1)", cd: "hsla(" + h + ",78%,64%,1)" });
    }
    return P;
  }
  function lum(hx){
    const n = parseInt(hx.slice(1), 16);
    return ((n >> 16 & 255) * 0.2126 + (n >> 8 & 255) * 0.7152 + (n & 255) * 0.0722) / 255;
  }
  function torus(u, v){
    const c = R + r * Math.cos(v);
    return [c * Math.cos(u), r * Math.sin(v), c * Math.sin(u)];
  }
  function rot(p, ay, ax){
    const x = p[0] * Math.cos(ay) + p[2] * Math.sin(ay);
    let z = -p[0] * Math.sin(ay) + p[2] * Math.cos(ay);
    const y = p[1] * Math.cos(ax) - z * Math.sin(ax);
    z = p[1] * Math.sin(ax) + z * Math.cos(ax);
    return [x, y, z];
  }
  function rr(c, x, y, w, h, k){
    c.beginPath();
    c.moveTo(x + k, y);
    c.arcTo(x + w, y, x + w, y + h, k);
    c.arcTo(x + w, y + h, x, y + h, k);
    c.arcTo(x, y + h, x, y, k);
    c.arcTo(x, y, x + w, y, k);
    c.closePath();
  }
  function arr(c, x1, y1, x2, y2, col, wd, al){
    c.globalAlpha = al;
    c.strokeStyle = col; c.fillStyle = col; c.lineWidth = wd;
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    const a = Math.atan2(y2 - y1, x2 - x1), L = wd * 2.8;
    c.beginPath(); c.moveTo(x2, y2);
    c.lineTo(x2 - L * Math.cos(a - 0.45), y2 - L * Math.sin(a - 0.45));
    c.lineTo(x2 - L * Math.cos(a + 0.45), y2 - L * Math.sin(a + 0.45));
    c.closePath(); c.fill();
    c.globalAlpha = 1;
  }
  ConceptCanvas.register("novel-latent-space", {
    title: "Latent Space: fold data into 2-D",
    draw(c, W, H, t, s){
      s.pts = s.pts || build();
      const P = CCH.pal(["#f4f6fb", "#1c2532", "#94a0b0", "#3b6fe0"],
                        ["#0b0f16", "#e9eef5", "#5b6572", "#5b8cff"]);
      const dark = lum(P[0]) < 0.5;
      const tm = t % 12, M = Math.min(W, H) * 0.06;
      const tcx = W * 0.5, tcy = H * 0.26, S = W * 0.115;
      const mX = W * 0.5, mY = H * 0.705, Lx = W * 0.20, Ly = W * 0.125;
      const frx = W * 0.16, fry = H * 0.47, frw = W * 0.68, frh = H * 0.47;
      const AR = R + r;
      const A2x = mX + AR * Math.cos(0.35) * Lx, A2y = mY - AR * Math.sin(0.35) * Ly;
      const B2x = mX + AR * Math.cos(1.05) * Lx, B2y = mY - AR * Math.sin(1.05) * Ly;
      const aTop = cl(tm / 0.8) * (1 - cl((tm - 11.5) / 0.5));
      const fa = cl((tm - 3.0) / 0.7) * (1 - cl((tm - 10.9) / 0.6));
      const na = cl((tm - 5.9) / 0.5) * (1 - cl((tm - 7.1) / 0.4));
      const da = cl((tm - 7.6) / 0.5) * (1 - cl((tm - 10.6) / 0.5));
      const aa = cl((tm - 3.0) / 0.6) * (1 - cl((tm - 5.6) / 0.6));
      const au = cl((tm - 10.7) / 0.5) * (1 - cl((tm - 11.6) / 0.4));
      const m = 0.5 - 0.5 * Math.cos(cl((tm - 7.6) / 3.0) * TAU);
      const prx = CCH.lerp(A2x, B2x, m), pry = CCH.lerp(A2y, B2y, m);
      const ay = 0.6 + Math.sin(tm / 12 * TAU) * 0.45;
      const ax = 0.42 + Math.cos(tm / 12 * TAU) * 0.12;
      const proj = p => {
        const q = rot(p, ay, ax), f = 3.4 / (3.4 + q[2]);
        return [tcx + q[0] * f * S, tcy - q[1] * f * S, (q[2] + 1.38) / 2.76];
      };
      const T = (str, x, y, size, align, al) => {
        if (al <= 0.01) return;
        c.globalAlpha = al; c.fillStyle = P[1];
        CCH.txt(c, str, x, y, size, align);
        c.globalAlpha = 1;
      };
      c.fillStyle = P[0]; c.fillRect(0, 0, W, H);
      c.lineWidth = 1;
      if (aTop > 0.01){
        c.strokeStyle = P[2]; c.globalAlpha = 0.16 * aTop;
        for (let i = 0; i < 3; i++){
          const q = rot(i === 0 ? [1, 0, 0] : i === 1 ? [0, 1, 0] : [0, 0, 1], ay, ax);
          c.beginPath(); c.moveTo(tcx, tcy);
          c.lineTo(tcx + q[0] * W * 0.19, tcy - q[1] * W * 0.19); c.stroke();
        }
        c.globalAlpha = 0.3 * aTop;
        const wf = (uu, vv, axis) => {
          c.beginPath();
          for (let i = 0; i <= 24; i++){
            const q = axis === "u" ? torus(uu + i / 24 * TAU, vv) : torus(uu, vv + i / 24 * TAU);
            const pr = proj(q);
            if (i) c.lineTo(pr[0], pr[1]); else c.moveTo(pr[0], pr[1]);
          }
          c.stroke();
        };
        wf(0, 0, "v"); wf(0, Math.PI, "v");
        for (let k = 0; k < 4; k++) wf(k * Math.PI / 2, 0, "u");
        c.globalAlpha = 1;
      }
      if (fa > 0.01){
        c.globalAlpha = fa;
        rr(c, frx, fry, frw, frh, 10);
        c.fillStyle = P[0]; c.fill();
        c.strokeStyle = P[2]; c.lineWidth = 1;
        c.globalAlpha = fa * 0.55; c.stroke();
        c.globalAlpha = fa * 0.15;
        for (let i = 1; i < 4; i++){
          const gx = frx + frw * i / 4, gy = fry + frh * i / 4;
          c.beginPath(); c.moveTo(gx, fry + 6); c.lineTo(gx, fry + frh - 6); c.stroke();
          c.beginPath(); c.moveTo(frx + 6, gy); c.lineTo(frx + frw - 6, gy); c.stroke();
        }
        c.globalAlpha = fa * 0.3;
        c.beginPath(); c.ellipse(mX, mY, AR * Lx, AR * Ly, 0, 0, TAU); c.stroke();
        c.beginPath(); c.ellipse(mX, mY, (R - r) * Lx, (R - r) * Ly, 0, 0, TAU); c.stroke();
        c.globalAlpha = 1;
        T("2-D latent space", frx + 10, fry + 22, 14, "left", fa);
      }
      const grow = E((tm - 5.9) / 0.9) * (1 - E((tm - 7.1) / 0.4));
      const nr = W * 0.058 * grow;
      for (const p of s.pts){
        const f = cl(E((tm - 3.0 - p.d * 0.8) / 2.0) - E((tm - 10.7 - p.d * 0.6) / 1.2));
        const pr3 = proj(torus(p.u, p.v));
        const rad = (R + r * Math.cos(p.v)) * (1 + 0.02 * Math.sin(tm / 12 * TAU * 2 + p.u * 2));
        const x2 = mX + rad * Math.cos(p.u) * Lx, y2 = mY - rad * Math.sin(p.u) * Ly;
        let x = CCH.lerp(pr3[0], x2, f), y = CCH.lerp(pr3[1], y2, f);
        if (f > 0 && f < 1) y -= Math.sin(f * Math.PI) * H * 0.05;
        let al = aTop * CCH.lerp(0.5 + 0.5 * pr3[2], 1, f);
        const sz = CCH.lerp(2.8 + 2.0 * pr3[2], 3.8, f);
        const col = dark ? p.cd : p.cl;
        if (na > 0 && f > 0.9){
          if (Math.hypot(x2 - A2x, y2 - A2y) < nr + 5){
            c.globalAlpha = al;
            c.strokeStyle = P[1]; c.lineWidth = 1.3;
            c.beginPath(); c.arc(x, y, sz + 4.5, 0, TAU); c.stroke();
            CCH.dot(c, x, y, sz + 1.5, col);
            c.globalAlpha = 1;
            continue;
          }
          al *= 1 - 0.65 * na;
        }
        c.globalAlpha = al;
        CCH.dot(c, x, y, sz, col);
        c.globalAlpha = 1;
      }
      if (nr > 0.5){
        c.globalAlpha = na * 0.85;
        c.strokeStyle = P[3]; c.lineWidth = 1.5;
        c.beginPath(); c.arc(A2x, A2y, nr, 0, TAU); c.stroke();
        c.globalAlpha = 1;
      }
      const pAl = Math.max(na, da);
      if (pAl > 0.01){
        c.globalAlpha = pAl;
        c.strokeStyle = P[3]; c.lineWidth = 2;
        c.beginPath(); c.arc(prx, pry, 7 + Math.sin(tm / 12 * TAU * 10) * 1.5, 0, TAU); c.stroke();
        CCH.dot(c, prx, pry, 3.5, P[3]);
        c.globalAlpha = 1;
      }
      if (da > 0.01){
        c.globalAlpha = da * 0.5;
        c.strokeStyle = P[3]; c.lineWidth = 1.5;
        c.setLineDash([5, 5]);
        c.beginPath(); c.moveTo(A2x, A2y); c.lineTo(B2x, B2y); c.stroke();
        c.setLineDash([]);
        c.globalAlpha = da;
        CCH.dot(c, A2x, A2y, 4.5, P[3]);
        CCH.dot(c, B2x, B2y, 4.5, P[3]);
        c.globalAlpha = 1;
        T("a", A2x + 12, A2y - 8, 13, "left", da);
        T("b", B2x - 20, B2y - 8, 13, "left", da);
      }
      T("nearby \u21D2 similar", W * 0.5, H * 0.972, 14, "center", na);
      if (aa > 0.01){
        arr(c, W * 0.5, H * 0.445, W * 0.5, H * 0.512, P[3], Math.max(2, W * 0.006), aa);
        T("encode", W * 0.525, H * 0.488, 13, "left", aa);
      }
      if (au > 0.01){
        arr(c, W * 0.5, H * 0.512, W * 0.5, H * 0.445, P[3], Math.max(2, W * 0.006), au);
        T("decode", W * 0.525, H * 0.488, 13, "left", au);
      }
      if (da > 0.01){
        const cx0 = W * 0.70, cy0 = H * 0.10, cw = W * 0.20;
        c.globalAlpha = da * 0.55;
        c.strokeStyle = P[3]; c.lineWidth = 1.5;
        c.setLineDash([4, 4]);
        c.beginPath(); c.moveTo(prx, pry); c.lineTo(cx0 + cw / 2, cy0 + cw); c.stroke();
        c.setLineDash([]);
        c.globalAlpha = da;
        rr(c, cx0, cy0, cw, cw, 10);
        c.fillStyle = P[0]; c.fill();
        c.strokeStyle = P[3]; c.lineWidth = 1.5; c.stroke();
        const ccx = cx0 + cw / 2, ccy = cy0 + cw / 2 + H * 0.008, hr = W * 0.055;
        c.strokeStyle = P[1]; c.lineWidth = Math.max(1.5, W * 0.004);
        c.beginPath(); c.arc(ccx, ccy, hr, 0, TAU); c.stroke();
        c.fillStyle = P[1];
        c.globalAlpha = da * (1 - m);
        for (let g = -1; g <= 1; g += 2){
          c.beginPath();
          c.moveTo(ccx + g * hr * 0.72, ccy - hr * 0.55);
          c.lineTo(ccx + g * hr * 1.08, ccy - hr * 1.5);
          c.lineTo(ccx + g * hr * 0.25, ccy - hr * 0.95);
          c.closePath(); c.fill();
        }
        c.globalAlpha = da * m;
        for (let g = -1; g <= 1; g += 2){
          c.beginPath();
          c.ellipse(ccx + g * hr, ccy - hr * 0.28, hr * 0.3, hr * 0.62, g * 0.45, 0, TAU);
          c.fill();
        }
        c.globalAlpha = da;
        const ew = CCH.lerp(hr * 0.34, hr * 0.52, m);
        CCH.dot(c, ccx - ew, ccy - hr * 0.12, W * 0.006, P[1]);
        CCH.dot(c, ccx + ew, ccy - hr * 0.12, W * 0.006, P[1]);
        c.beginPath();
        c.moveTo(ccx - hr * 0.42, ccy + hr * 0.38);
        c.quadraticCurveTo(ccx, ccy + hr * 0.38 + CCH.lerp(hr * 0.1, hr * 0.5, m), ccx + hr * 0.42, ccy + hr * 0.38);
        c.stroke();
        T("decode(z) \u2192 image", ccx, cy0 + cw + 18, 13, "center", da);
        c.globalAlpha = 1;
      }
      T("10-D data space (shown in 3-D)", M, H * 0.055, 14, "left", aTop);
    }
  });
})();
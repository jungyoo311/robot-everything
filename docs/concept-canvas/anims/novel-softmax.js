(function(){
  ConceptCanvas.register("novel-softmax", {
    title: "Softmax: Scores to Probabilities",
    draw(c, W, H, t, s) {
      const P = CCH.pal(["#f4f6fb","#1c2333","#8a93a8","#2f6fe0","#ef8a3c","#37a679"],
                        ["#0d1120","#e9edf6","#5c6579","#5b9bff","#ffa24d","#46c894"]);
      const E = CCH.easing.inOutCubic, L = CCH.lerp;
      const cl = u => Math.min(1, Math.max(0, u));
      const z = [3,1,0,-2];
      const ev = [Math.exp(3),Math.exp(1),1,Math.exp(-2)];
      const sumE = ev[0]+ev[1]+ev[2]+ev[3];
      const p = ev.map(v => v/sumE);
      const tm = t % 12;
      const M = Math.min(W,H)*0.07;
      const yBase = H*0.68, Hmax = H*0.36;
      const s1 = Hmax/3.6, s2 = Hmax/21.5, s3 = Hmax/1.08;
      const bw = (W-2*M)/4*0.42, sw = bw*1.55, cx = W/2;
      const yLine = yBase - s3;
      const u0 = E(cl(tm/2.2)), u1 = E(cl((tm-3.0)/3.2)), u2 = E(cl((tm-6.2)/3.2)), u3 = E(cl((tm-9.4)/1.8));
      const GA = 1 - E(cl((tm-11.2)/0.8));
      let sc;
      if (tm < 3.0) sc = s1;
      else if (tm < 6.2) sc = L(s1, s2, u1);
      else sc = L(s2, s3, u2);
      const v = [];
      for (let i = 0; i < 4; i++) {
        if (tm < 3.0) v.push(z[i]*u0);
        else if (tm < 6.2) v.push(L(z[i], ev[i], u1));
        else v.push(L(ev[i], p[i], u2));
      }
      const cum = [0];
      for (let i = 0; i < 4; i++) cum.push(cum[i]+p[i]);
      const segT = i => yBase - s3*cum[i+1];
      const segB = i => yBase - s3*cum[i];
      const gap = Math.max(13, H*0.025);
      const yOut = [0,0,0,0];
      for (let i = 3; i >= 0; i--) yOut[i] = i < 3 ? Math.max((segT(i)+segB(i))/2, yOut[i+1]+gap) : (segT(i)+segB(i))/2;
      const f1 = x => { const q = x.toFixed(1); return q === "-0.0" ? "0.0" : q; };
      const cols = [P[3], P[4], P[5], P[2]];
      const xc = i => M + (i+0.5)*(W-2*M)/4;
      const tops = [], bots = [], xs0 = [], ws = [];
      for (let i = 0; i < 4; i++) {
        let top = v[i] >= 0 ? yBase - v[i]*sc : yBase;
        let bot = v[i] >= 0 ? yBase : yBase - v[i]*sc;
        let x0 = xc(i)-bw/2, w = bw;
        if (u3 > 0) {
          top = L(top, segT(i), u3); bot = L(bot, segB(i), u3);
          x0 = L(x0, cx-sw/2, u3); w = L(bw, sw, u3);
        }
        tops.push(top); bots.push(bot); xs0.push(x0); ws.push(w);
      }
      c.fillStyle = P[0]; c.fillRect(0,0,W,H);
      c.lineWidth = 1;
      for (let k = 1; k <= 4; k++) {
        c.globalAlpha = GA*0.18; c.strokeStyle = P[2];
        c.beginPath(); c.moveTo(M, yBase-Hmax*k/4); c.lineTo(W-M, yBase-Hmax*k/4); c.stroke();
      }
      c.globalAlpha = GA*0.6; c.strokeStyle = P[2]; c.lineWidth = Math.max(1, H*0.003);
      c.beginPath(); c.moveTo(M, yBase); c.lineTo(W-M, yBase); c.stroke();
      if (u2 > 0.001) {
        c.globalAlpha = GA*u2*0.8; c.strokeStyle = P[1]; c.setLineDash([5,5]); c.lineWidth = Math.max(1, H*0.002);
        c.beginPath(); c.moveTo(M, yLine); c.lineTo(W-M, yLine); c.stroke();
        c.setLineDash([]);
        c.fillStyle = P[1];
        CCH.txt(c, "1.0", W-M, yLine-8, 13, "right");
      }
      for (let i = 0; i < 4; i++) {
        if (bots[i]-tops[i] > 0.6) { c.globalAlpha = GA; c.fillStyle = cols[i]; c.fillRect(xs0[i], tops[i], ws[i], bots[i]-tops[i]); }
      }
      if (u3 < 0.999) {
        c.globalAlpha = GA*(1-u3)*0.85; c.fillStyle = P[1];
        for (let i = 0; i < 4; i++) CCH.txt(c, "ABCD"[i], xc(i), yBase+Math.max(14, H*0.026), 13, "center");
      }
      if (tm < 9.4) {
        c.globalAlpha = GA; c.fillStyle = P[1];
        for (let i = 0; i < 4; i++) CCH.txt(c, tm < 6.2 ? f1(v[i]) : v[i].toFixed(2), xc(i), v[i] >= 0 ? tops[i]-10 : bots[i]+20, 14, "center");
      } else {
        for (let i = 0; i < 4; i++) {
          const sy0 = yBase - p[i]*s3 - 10;
          c.globalAlpha = GA*(1-u3); c.fillStyle = P[1];
          CCH.txt(c, p[i].toFixed(2), xc(i), sy0, 14, "center");
          c.globalAlpha = GA*u3;
          CCH.txt(c, (p[i]*100).toFixed(0)+"%", L(xc(i), cx+sw/2+14, u3), L(sy0, yOut[i]+4, u3), 14, "left");
        }
        c.strokeStyle = P[2]; c.lineWidth = 1;
        for (let i = 0; i < 4; i++) {
          c.globalAlpha = GA*u3*0.7;
          c.beginPath(); c.moveTo(cx+sw/2+2, (segT(i)+segB(i))/2); c.lineTo(cx+sw/2+10, yOut[i]+4); c.stroke();
        }
      }
      if (u2 > 0.001) {
        const sy = yBase + H*0.15;
        const sumVal = L(sumE, 1, u2);
        const len = Math.max(2, sumVal/sumE*(W-2*M));
        c.globalAlpha = GA*u2*0.3; c.fillStyle = P[2];
        c.fillRect(M, sy-4, W-2*M, 8);
        c.globalAlpha = GA*u2; c.fillStyle = P[3];
        c.fillRect(M, sy-4, len, 8);
        const x1 = M + (W-2*M)/sumE;
        c.globalAlpha = GA*u2*0.8; c.strokeStyle = P[1]; c.lineWidth = Math.max(1, H*0.003);
        c.beginPath(); c.moveTo(x1, sy-12); c.lineTo(x1, sy+12); c.stroke();
        c.globalAlpha = GA*u2; c.fillStyle = P[1];
        CCH.txt(c, "1.0", x1, sy+26, 13, "center");
        if (len > 90) CCH.txt(c, "Σ = "+sumVal.toFixed(2), M+len, sy-12, 14, "right");
        else CCH.txt(c, "Σ = "+sumVal.toFixed(2), M+len+10, sy-12, 14, "left");
      }
      if (u2 > 0.001) {
        c.globalAlpha = GA*u2*0.9; c.fillStyle = P[2];
        CCH.txt(c, "p_i = e^(z_i) / Σ e^(z_j)", W/2, H*0.93, 14, "center");
      }
      c.globalAlpha = GA; c.fillStyle = P[1];
      CCH.txt(c, "Softmax", W/2, H*0.075, 22, "center");
      const ph = [[0,3.0],[3.0,6.2],[6.2,9.4],[9.4,12]];
      const subs = ["1 · logits — raw scores (any real value)",
                    "2 · e^z — always positive, big scores grow most",
                    "3 · divide each by the sum — total becomes 1.0",
                    "4 · a probability distribution — sums to 1.0"];
      c.fillStyle = P[2];
      for (let i = 0; i < 4; i++) {
        const a = Math.min(cl((tm-ph[i][0])/0.35), cl((ph[i][1]-tm)/0.35));
        if (a > 0.01) { c.globalAlpha = GA*a; CCH.txt(c, subs[i], W/2, H*0.135, 14, "center"); }
      }
      c.globalAlpha = 1;
    }
  });
})();
(function(){
  function rng(seed){
    return function(){
      seed = (seed + 0x6D2B79F5) | 0;
      let z = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      z = (z + Math.imul(z ^ (z >>> 7), 61 | z)) ^ z;
      return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
    };
  }
  function build(){
    const r = rng(20240601);
    const fix = a => { if (a.every(x => !x)) a[0] = 1; if (a.every(x => x)) a[3] = 0; return a; };
    const masks = [], vals = [];
    for(let k=0;k<6;k++){
      masks.push(fix([0,0,0,0].map(()=> r()<0.5?1:0)));
      vals.push({ in:[r(),r(),r()], hid:[r(),r(),r(),r()].map(x=>0.3+x*0.7) });
    }
    const ens = [];
    for(let k=0;k<4;k++) ens.push(fix([0,0,0,0].map(()=> r()<0.5?1:0)));
    return { masks, vals, ens };
  }
  ConceptCanvas.register("novel-dropout", {
    title: "Dropout",
    draw(c, W, H, t, s) {
      s.d = s.d || build();
      const P = CCH.pal(["#f5f7fb","#222a3e","#9aa3b5","#d94f35","#2f6fd0"],
                        ["#0d111c","#e9eef8","#59627a","#ff6a4d","#5b9bff"]);
      const tm = t % 12;
      const c01 = u => Math.max(0, Math.min(1, u));
      const dropIn = c01((tm-3)/0.6);
      const bA = dropIn * (1 - c01((tm-8)/0.6));
      const ensA = c01((tm-8)/0.6) * (1 - c01((tm-11.2)/0.7));
      const step = Math.min(4, Math.floor(c01((tm-3)/5) * 5));
      const sub = c01(tm-3) - step;
      const m = s.d.masks[step], v = s.d.vals[step], v0 = s.d.vals[0];
      const xI = W*0.16, xH = W*0.5, xO = W*0.84, yC = H*0.42;
      const gI = H*0.13, gH = H*0.105, r = Math.min(W,H)*0.028;
      const iy = i => yC + (i-1)*gI;
      const hy = i => yC + (i-1.5)*gH;
      const yM = H*0.665;
      const ln = (x1,y1,x2,y2,col,al,w,dash) => {
        if(al<=0.004) return;
        c.save(); c.globalAlpha = al; c.strokeStyle = col; c.lineWidth = w;
        if(dash) c.setLineDash([5,6]);
        c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2); c.stroke(); c.restore();
      };
      const pulse = (x1,y1,x2,y2,u,rad,col,al) => {
        if(u<=0.02 || u>=0.98 || al<=0.004) return;
        c.save(); c.globalAlpha = Math.sin(u*Math.PI)*al;
        CCH.dot(c, CCH.lerp(x1,x2,u), CCH.lerp(y1,y2,u), rad, col); c.restore();
      };
      const arr = (x1,y1,x2,y2,col,al) => {
        if(al<=0.004) return;
        c.save(); c.globalAlpha = al; c.strokeStyle = col; c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2); c.stroke();
        const a = Math.atan2(y2-y1, x2-x1), q = 7;
        c.fillStyle = col; c.beginPath();
        c.moveTo(x2,y2);
        c.lineTo(x2-q*Math.cos(a-0.45), y2-q*Math.sin(a-0.45));
        c.lineTo(x2-q*Math.cos(a+0.45), y2-q*Math.sin(a+0.45));
        c.closePath(); c.fill(); c.restore();
      };
      const chip = (x,y,w,h,txt,col,al) => {
        if(al<=0.004) return;
        c.save(); c.globalAlpha = al;
        const q = h/2;
        c.beginPath();
        c.moveTo(x-w/2+q, y-h/2);
        c.lineTo(x+w/2-q, y-h/2);
        c.arcTo(x+w/2, y-h/2, x+w/2, y+q, q);
        c.lineTo(x+w/2, y+h/2-q);
        c.arcTo(x+w/2, y+h/2, x+w/2-q, y+h/2, q);
        c.lineTo(x-w/2+q, y+h/2);
        c.arcTo(x-w/2, y+h/2, x-w/2, y+h/2-q, q);
        c.lineTo(x-w/2, y-h/2+q);
        c.arcTo(x-w/2, y-h/2, x-w/2+q, y-h/2, q);
        c.closePath();
        c.fillStyle = P[0]; c.strokeStyle = col; c.lineWidth = 1.5;
        c.fill(); c.stroke();
        CCH.txt(c, txt, x, y+4.5, 13, "center");
        c.restore();
      };
      c.fillStyle = P[0]; c.fillRect(0,0,W,H);
      for(let i=0;i<3;i++) for(let h=0;h<4;h++){
        let al = 0.16, col = P[2], dash = false;
        if(bA>0.01){
          if(m[h]){ al = CCH.lerp(0.16,0.5,bA); col = P[4]; }
          else { al = CCH.lerp(0.16,0.05,bA); dash = true; }
        }
        ln(xI, iy(i), xH, hy(h), col, al, 1.2, dash);
      }
      for(let h=0;h<4;h++){
        let al = 0.16, col = P[2], dash = false;
        if(bA>0.01){
          if(m[h]){ al = CCH.lerp(0.16,0.55,bA); col = P[4]; }
          else { al = CCH.lerp(0.16,0.04,bA); dash = true; }
        }
        ln(xH, hy(h), xO, yC, col, al, 1.2, dash);
      }
      if(ensA>0.01){
        for(let k=0;k<4;k++){
          const x = xH + (k-1.5)*W*0.075;
          for(let i=0;i<3;i++) for(let h=0;h<4;h++)
            ln(xI, iy(i), x, hy(h), P[2], 0.07*ensA, 1);
          for(let h=0;h<4;h++){
            const on = s.d.ens[k][h];
            c.save(); c.globalAlpha = ensA*(on?0.8:0.35);
            if(on) CCH.dot(c, x, hy(h), r*0.55, P[4]);
            else { c.strokeStyle = P[2]; c.lineWidth = 1.5; c.beginPath(); c.arc(x, hy(h), r*0.55, 0, 7); c.stroke(); }
            c.restore();
          }
          arr(x, yC, xO - r - 6, yC, P[2], 0.3*ensA);
        }
      }
      if(bA>0.01){
        const cw = H*0.055, chh = H*0.042;
        for(let h=0;h<4;h++){
          const x = xH + (h-1.5)*gH;
          const appear = c01((sub*5 - h*0.4));
          const al = bA * c01(appear*1.4);
          ln(x, hy(h)+r+3, x, yM-chh/2-3, P[2], 0.4*al, 1);
          chip(x, yM, cw, chh, m[h]?"1":"0", m[h]?P[4]:P[3], al);
        }
        c.save(); c.globalAlpha = bA;
        c.fillStyle = P[2];
        CCH.txt(c, "p = 0.5", xH + 2*gH + cw + 20, yM+4.5, 13, "left");
        c.fillStyle = P[1];
        CCH.txt(c, "survivors × 1/p", xH, hy(0)-r-16, 13, "center");
        c.fillStyle = P[2];
        CCH.txt(c, "sample " + (step+1), W*0.06, H*0.07, 13, "left");
        c.restore();
      }
      const mainAl = 1 - 0.85*ensA;
      for(let i=0;i<3;i++){
        c.save(); c.globalAlpha = 0.9*mainAl;
        CCH.dot(c, xI, iy(i), r*0.85, P[1]);
        c.restore();
      }
      for(let h=0;h<4;h++){
        const x = xH, y = hy(h);
        if(bA>0.02 && !m[h]){
          c.save(); c.globalAlpha = (0.5+0.5*v0.hid[h]) * mainAl * (1-bA);
          CCH.dot(c, x, y, r, P[4]); c.restore();
          c.save(); c.globalAlpha = bA * mainAl;
          c.strokeStyle = P[2]; c.lineWidth = 2;
          c.beginPath(); c.arc(x,y,r,0,7); c.stroke();
          c.strokeStyle = P[3]; c.lineWidth = Math.max(2, r*0.18);
          const d = r*0.55;
          c.beginPath(); c.moveTo(x-d,y-d); c.lineTo(x+d,y+d);
          c.moveTo(x+d,y-d); c.lineTo(x-d,y+d); c.stroke();
          c.restore();
        } else {
          const val = bA>0.02 ? Math.min(1, v.hid[h]*2) : 0.3+v0.hid[h]*0.7;
          const boost = bA>0.02 ? 0.5*Math.sin(Math.PI*c01(sub)) : 0;
          c.save(); c.globalAlpha = (0.45+0.55*val) * mainAl;
          CCH.dot(c, x, y, r*(1+0.16*boost), P[4]);
          c.restore();
        }
      }
      const outP = bA>0.02 ? 0.6*Math.sin(Math.PI*c01((sub-0.5)/0.4)) : 0;
      c.save(); c.globalAlpha = 0.95;
      CCH.dot(c, xO, yC, r*(1.2+0.25*outP+0.15*ensA), P[1]);
      c.restore();
      const loopF = c01(tm*2) * c01((12-tm)*2);
      const fA = (1-bA)*loopF;
      if(fA>0.02){
        for(let i=0;i<3;i++) for(let h=0;h<4;h++){
          const u1 = (tm*0.5 + i*0.17 + h*0.09) % 1;
          const u2 = (tm*0.5 + 0.5 + i*0.17 + h*0.09) % 1;
          pulse(xI, iy(i), xH, hy(h), u1, r*0.3, P[4], 0.5*fA*mainAl);
          pulse(xH, hy(h), xO, yC, u2, r*0.28, P[1], 0.35*fA);
        }
      }
      if(bA>0.02){
        const u1 = c01((sub-0.12)/0.38), u2 = c01((sub-0.52)/0.38);
        for(let i=0;i<3;i++) for(let h=0;h<4;h++){
          if(!m[h]) continue;
          pulse(xI, iy(i), xH, hy(h), u1, r*0.35, P[4], 0.9*bA);
        }
        for(let h=0;h<4;h++){
          if(!m[h]) continue;
          pulse(xH, hy(h), xO, yC, u2, r*0.35, P[4], 0.9*bA);
        }
      }
      if(ensA>0.01){
        c.save(); c.globalAlpha = ensA;
        c.fillStyle = P[1];
        CCH.txt(c, "mean", xO, yC + r*1.2 + 22, 13, "center");
        c.restore();
      }
      const aA = tm<2.7 ? 1 : (tm<3.3 ? 1-(tm-2.7)/0.6 : c01((tm-11.1)/0.7));
      const aB = c01((tm-3)/0.6) * (1 - c01((tm-7.7)/0.6));
      const aC = c01((tm-7.7)/0.6) * (1 - c01((tm-11.1)/0.7));
      if(aA>0.01){
        c.save(); c.globalAlpha = aA;
        c.fillStyle = P[1];
        CCH.txt(c, "forward pass — every unit fires", W/2, H*0.065, 15, "center");
        c.fillStyle = P[2];
        CCH.txt(c, "units co-adapt and overfit", W/2, H*0.93, 13, "center");
        c.restore();
      }
      if(aB>0.01){
        c.save(); c.globalAlpha = aB;
        c.fillStyle = P[1];
        CCH.txt(c, "training — fresh random mask per sample", W/2, H*0.065, 15, "center");
        c.fillStyle = P[2];
        CCH.txt(c, "zeroed units emit 0 · survivors scaled ×1/p", W/2, H*0.93, 13, "center");
        c.restore();
      }
      if(aC>0.01){
        c.save(); c.globalAlpha = aC;
        c.fillStyle = P[1];
        CCH.txt(c, "test time — average many passes", W/2, H*0.065, 15, "center");
        c.fillStyle = P[2];
        CCH.txt(c, "each pass is a different sub-network", W/2, H*0.93, 13, "center");
        c.restore();
      }
    }
  });
})();
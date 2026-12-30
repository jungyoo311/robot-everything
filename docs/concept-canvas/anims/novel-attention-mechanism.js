(function(){
  ConceptCanvas.register("novel-attention-mechanism", {
    title: "Attention: Q·K → Softmax → Σw·V",
    draw(c, W, H, t, s) {
      s.d = s.d || (function(){
        const tok=["the","cat","sat","on","mat"];
        const kA=[100,-12,38,158,78].map(v=>v*Math.PI/180);
        const vA=[150,250,18,300,330].map(v=>v*Math.PI/180);
        const vL=[0.5,1.0,0.8,0.5,0.7];
        const sc=[0.3,2.4,0.9,0.2,0.5];
        const ex=sc.map(v=>Math.exp(v)), se=ex.reduce((a,b)=>a+b,0);
        const w=ex.map(v=>v/se);
        let ox=0, oy=0;
        for(let i=0;i<5;i++){ ox+=w[i]*Math.cos(vA[i])*vL[i]; oy+=w[i]*Math.sin(vA[i])*vL[i]; }
        return {tok,kA,vA,vL,sc,w,out:[ox,oy]};
      })();
      const d=s.d, N=5;
      const P=CCH.pal(["#f7f9fc","#1b2431","#8b95a5","#1a5fb4","#e07b1f"],
                      ["#0d1117","#e6edf3","#7d8590","#58a6ff","#f0883e"]);
      const tm=t%12, M=Math.min(W,H)*0.06;
      const cl=u=>Math.max(0,Math.min(1,u));
      const ez=u=>CCH.easing(cl(u));
      const io=u=>CCH.easing.inOutCubic(cl(u));
      const ga=cl(Math.min(tm/0.5,(12-tm)/0.8));
      const A=a=>{ c.globalAlpha=cl(ga*a); };
      c.globalAlpha=1; c.fillStyle=P[0]; c.fillRect(0,0,W,H);
      const yT=H*0.205, chH=H*0.078, chW=Math.min((W-2*M)/N*0.88,H*0.17);
      const xQ=W/2, yQ=H*0.735, qH=H*0.09, qW=H*0.17;
      const X=i=>M+(i+0.5)*(W-2*M)/N;
      const bBase=yT+chH/2+10;
      const rrect=(x0,y0,w0,h0,r)=>{
        c.beginPath(); c.moveTo(x0+r,y0);
        c.arcTo(x0+w0,y0,x0+w0,y0+h0,r); c.arcTo(x0+w0,y0+h0,x0,y0+h0,r);
        c.arcTo(x0,y0+h0,x0,y0,r); c.arcTo(x0,y0,x0+w0,y0,r); c.closePath();
      };
      const eC=io((tm-4.6)/2.0), pOut=io((tm-7.4)/2.4);
      A(0.85); c.fillStyle=P[2];
      CCH.txt(c,"keys + values",M,H*0.062,14,"left");
      const qTop=[xQ,yQ-qH/2];
      if(tm>1.8) for(let i=0;i<N;i++){
        const kb=[X(i),yT+chH/2];
        const bw=1.4+d.w[i]*16*eC;
        const ba=(0.18+d.w[i]*0.55)*eC+0.18*(1-eC);
        A(ba); c.strokeStyle=P[3]; c.lineWidth=Math.max(1,bw);
        c.beginPath(); c.moveTo(qTop[0],qTop[1]); c.lineTo(kb[0],kb[1]); c.stroke();
        const st=2.0+0.55*i;
        if(tm>st&&tm<st+0.55){
          const u=ez((tm-st)/0.55);
          const px=CCH.lerp(qTop[0],kb[0],u), py=CCH.lerp(qTop[1],kb[1],u);
          A(0.9); c.strokeStyle=P[3]; c.lineWidth=2.5;
          c.beginPath(); c.moveTo(qTop[0],qTop[1]); c.lineTo(px,py); c.stroke();
          CCH.dot(c,px,py,Math.max(3,H*0.008),P[3]);
        }
      }
      if(tm>4.3) for(let i=0;i<N;i++){
        const h=CCH.lerp(d.sc[i]*H*0.030,d.w[i]*H*0.105,eC);
        const aIn=ez((tm-4.3)/0.5);
        A((0.30+0.5*eC)*(tm>7?0.4:1)*aIn);
        c.fillStyle=P[3];
        c.fillRect(X(i)-Math.max(3,chW*0.11),bBase,Math.max(6,chW*0.22),h);
      }
      for(let i=0;i<N;i++){
        const p=ez((tm-(0.35+0.18*i))/0.45);
        if(p<=0) continue;
        const cx=X(i), cy=yT;
        c.fillStyle=P[1]; c.globalAlpha=cl(ga*p*0.08);
        rrect(cx-chW/2,cy-chH/2,chW,chH,chH*0.28); c.fill();
        A(p*0.55); c.strokeStyle=P[1]; c.lineWidth=1.2;
        rrect(cx-chW/2,cy-chH/2,chW,chH,chH*0.28); c.stroke();
        A(p); c.fillStyle=P[1];
        CCH.txt(c,d.tok[i],cx,cy-chH*0.10,15,"center");
        c.strokeStyle=P[1]; c.lineWidth=2;
        CCH.arrow(c,cx,cy+chH*0.16,cx+Math.cos(d.kA[i])*chH*0.30,cy+chH*0.16+Math.sin(d.kA[i])*chH*0.30);
        const st=2.0+0.55*i;
        if(tm>st){
          const val=CCH.lerp(d.sc[i]*ez((tm-st)/0.5),d.w[i],eC);
          A(p); c.fillStyle=eC>0.5?P[3]:P[1];
          CCH.txt(c,(eC>0.5?"w ":"s ")+val.toFixed(eC>0.5?2:1),cx,cy-chH/2-10,13,"center");
        }
      }
      if(tm>7) for(let i=0;i<N;i++){
        const p=ez((tm-7-0.12*i)/1.5);
        if(p<=0) continue;
        const px=CCH.lerp(X(i),xQ,p), py=CCH.lerp(yT+chH/2+4,yQ,p);
        const aI=Math.min(1,p*5,(1-p)*5);
        const len=H*0.02+d.w[i]*H*0.055;
        A(aI*0.95); c.strokeStyle=P[4]; c.lineWidth=Math.max(2,1.5+d.w[i]*4);
        CCH.arrow(c,px-Math.cos(d.vA[i])*len/2,py-Math.sin(d.vA[i])*len/2,
                     px+Math.cos(d.vA[i])*len/2,py+Math.sin(d.vA[i])*len/2);
      }
      const pq=ez((tm-1.3)/0.5);
      if(pq>0){
        c.fillStyle=P[3]; c.globalAlpha=cl(ga*pq*0.10);
        rrect(xQ-qW/2,yQ-qH/2,qW,qH,qH*0.26); c.fill();
        A(pq*0.9); c.strokeStyle=P[3]; c.lineWidth=2;
        rrect(xQ-qW/2,yQ-qH/2,qW,qH,qH*0.26); c.stroke();
        A(pq); c.fillStyle=P[1];
        CCH.txt(c,"it",xQ,yQ-qH*0.10,16,"center");
        c.strokeStyle=P[3]; c.lineWidth=2.5;
        const qa=-28*Math.PI/180;
        CCH.arrow(c,xQ,yQ+qH*0.14,xQ+Math.cos(qa)*qH*0.32,yQ+qH*0.14+Math.sin(qa)*qH*0.32);
        A(pq*0.85); c.fillStyle=P[2];
        CCH.txt(c,"query",xQ+qW/2+12,yQ,14,"left");
      }
      if(pOut>0){
        const S=H*0.125, ox=d.out[0]*S*pOut, oy=d.out[1]*S*pOut;
        A(0.95); c.strokeStyle=P[3]; c.lineWidth=4;
        CCH.arrow(c,xQ,yQ,xQ+ox,yQ+oy);
        CCH.dot(c,xQ+ox,yQ+oy,Math.max(4,H*0.009),P[3]);
        const aL=ez((tm-9.6)/0.8);
        if(aL>0){ A(aL); c.fillStyle=P[3];
          CCH.txt(c,"output = Σ w·v",xQ,H*0.945,14,"center"); }
      }
      if(tm>4.6){
        const aS=ez((tm-4.6)/0.6)*(1-ez((tm-8)/0.8));
        if(aS>0){ A(aS*0.9); c.fillStyle=P[3];
          CCH.txt(c,"softmax",M,bBase+H*0.105+16,14,"left"); }
      }
      if(tm>10){
        const aR=ez((tm-10)/0.6);
        A(aR*0.8); c.strokeStyle=P[4]; c.lineWidth=2.5;
        c.beginPath(); c.arc(X(1),yT,chW*0.72+Math.sin(t*6)*2,0,Math.PI*2); c.stroke();
        A(aR); c.fillStyle=P[4];
        CCH.txt(c,"it ≈ cat",xQ-qW/2-12,yQ,14,"right");
      }
      c.globalAlpha=1;
    }
  });
})();
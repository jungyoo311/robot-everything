(function(){
  const CHARS=["c","a","b","a","b","i","l","i","t","y"];
  const STEPS=[
    {tok:["c","a","b","a","b","i","l","i","t","y"],pairs:null,rule:"",freq:0},
    {tok:["c","ab","ab","i","l","i","t","y"],pairs:[[1,2],[3,4]],rule:"a + b → ab",freq:2},
    {tok:["c","abab","i","l","i","t","y"],pairs:[[1,2]],rule:"ab + ab → abab",freq:1},
    {tok:["c","abab","il","i","t","y"],pairs:[[2,3]],rule:"i + l → il",freq:1},
    {tok:["c","abab","ili","t","y"],pairs:[[2,3]],rule:"il + i → ili",freq:1}
  ];
  const IDS=[57,3021,238,16,17];
  function nidx(mk,i){let n=i;for(const q of STEPS[mk].pairs)if(q[0]<i)n--;return n;}
  const CRE=[STEPS[0].tok.map(function(){return 0;})];
  for(let mk=1;mk<5;mk++){
    const arr=new Array(STEPS[mk].tok.length).fill(0);
    for(let i=0;i<STEPS[mk-1].tok.length;i++){
      if(STEPS[mk].pairs.some(function(q){return q[1]===i;}))continue;
      arr[nidx(mk,i)]=CRE[mk-1][i];
    }
    for(const q of STEPS[mk].pairs)arr[nidx(mk,q[0])]=mk;
    CRE.push(arr);
  }
  ConceptCanvas.register("novel-tokenization",{
    title:"Subword Tokenization (BPE)",
    draw(c,W,H,t,s){
      const P=CCH.pal(["#f7f4ec","#2b2620","#8d8577","#c65a17"],["#141210","#ece4d6","#8a8274","#ff9a4d"]);
      const tm=t%12,M=Math.min(W,H)*0.07,cl=u=>u<0?0:u>1?1:u;
      const FA=Math.min(1,tm/0.45)*Math.max(0,Math.min(1,(11.85-tm)/0.55));
      c.fillStyle=P[0];c.fillRect(0,0,W,H);
      c.globalAlpha=FA;
      if(FA<=0.004){c.globalAlpha=1;return;}
      const h1=H*0.072,r1y=H*0.17,h2=H*0.085,r2y=H*0.45,h3=H*0.08,r3y=H*0.745;
      function rr(x,y,w,h,r){r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
      function T(str,x,y,size,align,col,a){c.globalAlpha=FA*(a==null?1:a);c.fillStyle=col;CCH.txt(c,str,x,y,size,align);}
      function lay(toks,wOf,gap){const n=toks.length;let ws=toks.map(wOf);let tot=ws.reduce((a,b)=>a+b,0)+gap*(n-1);const f=Math.min(1,(W-2*M)/tot);ws=ws.map(w=>w*f);tot=ws.reduce((a,b)=>a+b,0)+gap*f*(n-1);let x=(W-tot)/2;const pos=[];for(let i=0;i<n;i++){pos.push({cx:x+ws[i]/2,w:ws[i]});x+=ws[i]+gap*f;}return pos;}
      function chip(cx,cy,w,h,sc,al,text,mg,ts){const a=FA*al;if(a<=0.012)return;const ww=w*sc,hh=h*sc;rr(cx-ww/2,cy-hh/2,ww,hh,Math.min(10,hh*0.28));c.globalAlpha=a*(mg?0.22:0.07);c.fillStyle=mg?P[3]:P[1];c.fill();c.globalAlpha=a*(mg?0.95:0.7);c.strokeStyle=mg?P[3]:P[1];c.lineWidth=mg?1.8:1.2;c.stroke();T(text,cx,cy,ts,"center",P[1],al);}
      const P1=lay(CHARS,()=>h1*0.98,W*0.012);
      const wOf2=L=>h2*(0.5+0.52*L);
      const fresh=mk=>mk?1+0.14*(1-CCH.easing(cl((tm-(2.1+1.45*mk))/0.4))):1;
      for(let i=0;i<10;i++){const ai=cl((tm-(0.15+0.085*i))/0.2);if(ai<=0)continue;chip(P1[i].cx,r1y-(1-CCH.easing(ai))*10,P1[i].w,h1,0.75+0.25*CCH.easing(ai),ai,CHARS[i],false,16);}
      T('input: "cabability"',M,r1y-h1*0.85,14,"left",P[2],cl((tm-0.1)/0.3));
      rr(M-6,r2y-h2*0.95,W-2*M+12,h2*1.9,14);c.globalAlpha=FA*0.05;c.fillStyle=P[1];c.fill();
      const aB=cl((tm-1.9)/0.3)*cl((8.15-tm)/0.3);
      if(aB>0)T("BPE: merge the most frequent pair",M,H*0.318,14,"left",P[2],aB);
      if(tm<2.1){
        const L0=lay(STEPS[0].tok,wOf2,W*0.011);
        for(let i=0;i<10;i++){const ai=cl((tm-(1.2+0.05*i))/0.22);if(ai<=0)continue;
          if(ai<1){c.globalAlpha=FA*ai*0.14;c.strokeStyle=P[2];c.lineWidth=1;c.beginPath();c.moveTo(P1[i].cx,r1y+h1/2+3);c.lineTo(L0[i].cx,r2y-h2/2-3);c.stroke();}
          chip(L0[i].cx,r2y,L0[i].w,h2,0.7+0.3*CCH.easing(ai),ai,CHARS[i],false,17);
        }
      }else if(tm<7.9){
        const mk=1+Math.floor((tm-2.1)/1.45),p=cl(((tm-2.1)-1.45*(mk-1))/1.45);
        const sub1=CCH.easing(cl(p/0.4)),p2=CCH.easing(cl((p-0.5)/0.5));
        const hA=sub1*(1-cl((p-0.45)/0.3));
        const pr=STEPS[mk-1].tok,cr=STEPS[mk].tok,LP=lay(pr,wOf2,W*0.011),LC=lay(cr,wOf2,W*0.011);
        if(hA>0.02){
          for(const q of STEPS[mk].pairs){let cs=0;for(let j=0;j<q[0];j++)cs+=pr[j].length;const len=pr[q[0]].length+pr[q[1]].length,x0=P1[cs].cx-P1[cs].w/2-3,x1=P1[cs+len-1].cx+P1[cs+len-1].w/2+3;rr(x0,r1y+h1/2+9,x1-x0,5,2.5);c.globalAlpha=FA*hA;c.fillStyle=P[3];c.fill();}
          for(const q of STEPS[mk].pairs){const A=LP[q[0]],B=LP[q[1]],hx0=A.cx-A.w/2-5,hx1=B.cx+B.w/2+5;rr(hx0,r2y-h2/2-6,hx1-hx0,h2+12,12);c.globalAlpha=FA*hA*0.1;c.fillStyle=P[3];c.fill();c.globalAlpha=FA*hA*0.9;c.strokeStyle=P[3];c.lineWidth=2.2;c.stroke();}
          const q0=STEPS[mk].pairs[0],mid=(LP[q0[0]].cx+LP[q0[1]].cx)/2,txt=STEPS[mk].rule+(STEPS[mk].freq>1?"  ×"+STEPS[mk].freq:""),tw=txt.length*8.5+22;
          rr(mid-tw/2,r2y-h2/2-37,tw,24,12);c.globalAlpha=FA*hA;c.fillStyle=P[3];c.fill();T(txt,mid,r2y-h2/2-25,15,"center",P[0],hA);
        }
        for(let i=0;i<pr.length;i++){if(STEPS[mk].pairs.some(q=>q[0]===i||q[1]===i))continue;const nx=nidx(mk,i);chip(CCH.lerp(LP[i].cx,LC[nx].cx,p2),r2y,CCH.lerp(LP[i].w,LC[nx].w,p2),h2,fresh(CRE[mk-1][i]),1,pr[i],pr[i].length>1,17);}
        for(const q of STEPS[mk].pairs){const A=LP[q[0]],B=LP[q[1]],mid=(A.cx+B.cx)/2;
          chip(CCH.lerp(A.cx,mid,p2),r2y,A.w,h2,CCH.lerp(1,0.82,p2),1-p2,pr[q[0]],pr[q[0]].length>1,17);
          chip(CCH.lerp(B.cx,mid,p2),r2y,B.w,h2,CCH.lerp(1,0.82,p2),1-p2,pr[q[1]],pr[q[1]].length>1,17);
          const slot=nidx(mk,q[0]),N=LC[slot];
          chip(N.cx,r2y,N.w,h2,CCH.lerp(0.45,1.12,p2),p2,cr[slot],true,17);
        }
      }else{
        const L4=lay(STEPS[4].tok,wOf2,W*0.011);
        for(let i=0;i<5;i++)chip(L4[i].cx,r2y,L4[i].w,h2,fresh(CRE[4][i]),1,STEPS[4].tok[i],STEPS[4].tok[i].length>1,17);
        if(tm>=9.3){
          const aI=cl((tm-9.3)/0.3)*cl((11.9-tm)/0.4);
          for(let i=0;i<5;i++){const st=9.35+0.18*i,ap=cl((tm-st)/0.28);if(ap<=0)continue;const cx=L4[i].cx,y0=r2y+h2/2+3,y1=r3y-h3/2-5,ye=CCH.lerp(y0,y1,ap);
            c.globalAlpha=FA*0.9;c.strokeStyle=P[3];c.lineWidth=2;c.beginPath();c.moveTo(cx,y0);c.lineTo(cx,ye);c.stroke();
            if(ap>=1){c.globalAlpha=FA;c.fillStyle=P[3];c.beginPath();c.moveTo(cx,y1+3);c.lineTo(cx-5,y1-4);c.lineTo(cx+5,y1-4);c.closePath();c.fill();}
            else{rr(cx-L4[i].w/2-4,r2y-h2/2-4,L4[i].w+8,h2+8,12);c.globalAlpha=FA*0.45;c.strokeStyle=P[3];c.lineWidth=1.6;c.stroke();}
            const bp=cl((tm-st-0.22)/0.3);
            if(bp>0){const txt="#"+IDS[i],bw=Math.max(46,txt.length*9+18),sc=CCH.lerp(0.6,1,CCH.easing(bp));rr(cx-bw*sc/2,r3y-h3*sc/2,bw*sc,h3*sc,h3*sc/2);c.globalAlpha=FA*bp;c.fillStyle=P[3];c.fill();T(txt,cx,r3y,15,"center",P[0],bp);}
          }
          T("token → id",W/2,r3y+h3/2+28,14,"center",P[2],aI);
        }
      }
      c.globalAlpha=1;
    }
  });
})();
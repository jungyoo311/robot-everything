(function(){
  const EXP=["syntax","meaning","facts","code"];
  const TOKS=[
    {word:"She runs fast.",sc:[0.82,0.64,0.31,0.12],sel:[0,1],w:[0.56,0.44],out:"h′ = 0.56·E0 + 0.44·E1"},
    {word:"Paris is in France.",sc:[0.28,0.55,0.88,0.15],sel:[1,2],w:[0.38,0.62],out:"h′ = 0.38·E1 + 0.62·E2"},
    {word:"def f(x): return x*2",sc:[0.66,0.22,0.18,0.90],sel:[0,3],w:[0.42,0.58],out:"h′ = 0.42·E0 + 0.58·E3"}
  ];
  const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
  const sg=(a,b,u)=>cl((u-a)/(b-a),0,1);
  const rr=(c,x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();};
  const qp=(a,ct,d,u)=>{const x1=CCH.lerp(a.x,ct.x,u),y1=CCH.lerp(a.y,ct.y,u);return{x:CCH.lerp(x1,CCH.lerp(ct.x,d.x,u),u),y:CCH.lerp(y1,CCH.lerp(ct.y,d.y,u),u)};};
  const chip=(c,cx,cy,txt,fill,fg,sc,al)=>{c.save();c.globalAlpha=al;c.translate(cx,cy);c.scale(sc,sc);c.font="600 14px system-ui,sans-serif";const w=c.measureText(txt).width+28,h=30;c.fillStyle=fill;rr(c,-w/2,-h/2,w,h,15);c.fill();c.fillStyle=fg;c.textAlign="center";c.textBaseline="middle";c.fillText(txt,0,1);c.restore();};
  function draw(c,W,H,t,s){
    const P=CCH.pal(["#f4f6fa","#1c2530","#8b95a5","#2e6be6"],["#0d1117","#e9eef5","#5d6779","#5b9bff"]);
    const tm=t%12,tk=Math.floor(tm/4)%3,lt=tm%4,T=TOKS[tk];
    const M=Math.min(W,H)*0.06,cx=W/2,xs=i=>W*(0.2+0.2*i);
    const rTop=H*0.175,rBot=H*0.315,base=H*0.295,maxH=H*0.075;
    const eTop=H*0.425,eBot=H*0.585,eC=H*0.505,ew=W*0.15,eh=H*0.155,combY=H*0.735;
    c.fillStyle=P[0];c.fillRect(0,0,W,H);
    const cap=lt<0.8?"token arrives at router":lt<1.9?"router scores each expert":lt<2.2?"top-2 experts chosen":lt<3.05?"token sent only to chosen":lt<3.55?"chosen experts compute":"outputs weighted & summed";
    c.fillStyle=P[2];CCH.txt(c,cap,M,H*0.06,13,"left");
    CCH.txt(c,"4 experts · top-2 gate",W-M,H*0.06,13,"right");
    const fA=sg(2.15,2.35,lt)*(1-sg(3.0,3.2,lt)),rA=sg(3.05,3.25,lt)*(1-sg(3.7,3.85,lt));
    for(let j=0;j<2;j++){
      const ex=xs(T.sel[j]),w=T.w[j];
      if(fA>0.01){
        const a={x:cx,y:rBot+2},b={x:ex,y:H*0.37},d={x:ex,y:eTop-2};
        c.globalAlpha=fA*(0.25+0.4*w);c.strokeStyle=P[3];c.lineWidth=1.5+3*w;c.lineCap="round";
        c.beginPath();c.moveTo(a.x,a.y);c.quadraticCurveTo(b.x,b.y,d.x,d.y);c.stroke();
        const ft=sg(2.15,3.1,lt);
        for(let k=0;k<3;k++){const p=qp(a,b,d,(ft+k/3)%1);CCH.dot(c,p.x,p.y,2.5+2.5*w,P[3]);}
      }
      if(rA>0.01){
        const a={x:ex,y:eBot+2},b={x:ex,y:H*0.66},d={x:cx,y:combY-4};
        c.globalAlpha=rA*(0.25+0.4*w);c.strokeStyle=P[3];c.lineWidth=1.5+3*w;
        c.beginPath();c.moveTo(a.x,a.y);c.quadraticCurveTo(b.x,b.y,d.x,d.y);c.stroke();
        const ft=sg(3.05,3.75,lt);
        for(let k=0;k<3;k++){const p=qp(a,b,d,(ft+k/3)%1);CCH.dot(c,p.x,p.y,2.5+2.5*w,P[3]);}
      }
    }
    c.globalAlpha=1;
    const rAct=sg(0.7,0.9,lt)*(1-sg(3.6,3.8,lt));
    c.globalAlpha=0.05*rAct;c.fillStyle=P[3];rr(c,W*0.165,rTop,W*0.67,rBot-rTop,10);c.fill();
    c.globalAlpha=0.55+0.45*rAct;c.strokeStyle=rAct>0.5?P[3]:P[2];c.lineWidth=1.5+1.5*rAct;rr(c,W*0.165,rTop,W*0.67,rBot-rTop,10);c.stroke();
    c.globalAlpha=1;c.fillStyle=P[1];CCH.txt(c,"router (gate)",W*0.165+12,rTop+20,13,"left");
    const barFade=1-sg(3.7,3.95,lt),bw=W*0.032;
    for(let i=0;i<4;i++){
      const g=CCH.easing(sg(0.8+0.12*i,1.5+0.12*i,lt)),h=g*T.sc[i]*maxH,sel=T.sel.indexOf(i)>=0;
      c.globalAlpha=barFade*(sel?0.85+0.15*sg(1.9,2.15,lt):0.75-0.45*sg(1.9,2.15,lt));
      c.fillStyle=sel&&lt>1.9?P[3]:P[2];rr(c,xs(i)-bw/2,base-h,bw,h,3);c.fill();
    }
    c.globalAlpha=1;
    const markA=sg(1.95,2.2,lt)*barFade;
    for(let i=0;i<4;i++){
      const j=T.sel.indexOf(i);
      if(j>=0){
        const h=CCH.easing(sg(0.8+0.12*i,1.5+0.12*i,lt))*T.sc[i]*maxH;
        c.globalAlpha=markA;c.fillStyle=P[1];CCH.txt(c,Math.round(T.w[j]*100)+"%",xs(i),base-h-7,13,"center");
      }else{
        c.globalAlpha=markA*0.9;c.fillStyle=P[2];CCH.txt(c,"×",xs(i),base-maxH*0.55,14,"center");
      }
    }
    c.globalAlpha=1;
    for(let i=0;i<4;i++){
      const j=T.sel.indexOf(i),ex=xs(i),sel=j>=0,w=sel?T.w[j]:0;
      const fa=sel?sg(2.3,2.5,lt)*(1-sg(3.4,3.6,lt)):0;
      if(fa>0.02){c.globalAlpha=0.12*fa;c.fillStyle=P[3];rr(c,ex-ew/2,eTop,ew,eh,9);c.fill();}
      c.globalAlpha=sel?0.5+0.5*fa:0.5;c.strokeStyle=sel&&fa>0.02?P[3]:P[2];c.lineWidth=sel?1.5+1.5*fa:1.2;
      rr(c,ex-ew/2,eTop,ew,eh,9);c.stroke();
      c.globalAlpha=sel?1:0.55;c.fillStyle=sel?P[1]:P[2];CCH.txt(c,"E"+i+" · "+EXP[i],ex,eTop+20,13,"center");
      if(fa>0.02){
        const amp=(3+6*w)*fa;
        c.globalAlpha=0.9*fa;c.strokeStyle=P[3];c.lineWidth=1.6;c.beginPath();
        for(let x=-26;x<=26;x+=4){const y=eC+12+Math.sin(x*0.32+t*9+i)*amp;if(x===-26)c.moveTo(ex+x,y);else c.lineTo(ex+x,y);}
        c.stroke();
        CCH.dot(c,ex+26,eC+12+Math.sin(26*0.32+t*9+i)*amp,3,P[3]);
      }
    }
    c.globalAlpha=1;
    const ca=sg(3.0,3.2,lt)*(1-sg(3.75,3.9,lt)),cr=H*0.026*(1+0.15*ca*Math.sin(t*10));
    if(ca>0.02){c.globalAlpha=0.15*ca;c.fillStyle=P[3];c.beginPath();c.arc(cx,combY,cr,0,7);c.fill();}
    c.globalAlpha=1;c.strokeStyle=ca>0.3?P[3]:P[2];c.lineWidth=1.5+1.5*ca;c.beginPath();c.arc(cx,combY,cr,0,7);c.stroke();
    c.fillStyle=ca>0.3?P[1]:P[2];CCH.txt(c,"Σ",cx,combY+5,14,"center");
    c.fillStyle=P[2];CCH.txt(c,"weighted sum",cx+cr+10,combY+4,13,"left");
    const oS=CCH.easing(sg(3.5,3.8,lt)),oA=oS*(1-sg(3.85,3.98,lt));
    if(oA>0.01)chip(c,cx,H*0.85,T.out,P[3],P[0],0.7+0.3*oS,oA);
    if(lt<1.0){
      const u=CCH.easing(sg(0,0.65,lt)),ty=CCH.lerp(H*0.09,H*0.21,u);
      chip(c,cx,ty,T.word,P[1],P[0],1-0.35*sg(0.65,0.95,lt),sg(0,0.12,lt)*(1-sg(0.65,0.95,lt)));
    }
  }
  ConceptCanvas.register("novel-mixture-of-experts",{title:"Mixture of Experts (Top-2 Gating)",draw:draw});
})();
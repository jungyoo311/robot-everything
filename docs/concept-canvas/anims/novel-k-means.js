(function(){
  function rng(seed){let a=seed;return function(){a|=0;a=(a+0x6D2B79F5)|0;let q=Math.imul(a^(a>>>15),1|a);q=(q+Math.imul(q^(q>>>7),61|q))^q;return((q^(q>>>14))>>>0)/4294967296;};}
  function c01(v){return Math.max(0.02,Math.min(0.98,v));}
  function build(){
    const r=rng(987654);
    const g=function(){return(r()+r()+r()+r()-2)*0.6;};
    const defs=[[0.28,0.30,0.105,12],[0.72,0.35,0.105,10],[0.50,0.72,0.105,10]];
    const pts=[];
    defs.forEach(function(d){for(let i=0;i<d[3];i++)pts.push([c01(d[0]+g()*d[2]),c01(d[1]+g()*d[2])]);});
    pts.push([0.14,0.74],[0.86,0.80]);
    const inits=[[0.44,0.22],[0.56,0.58],[0.30,0.70]];
    const iters=[];
    let C=inits.map(function(p){return p.slice();});
    for(let it=0;it<4;it++){
      const a=pts.map(function(p){let bi=0,bd=1e9;for(let i=0;i<3;i++){const dx=p[0]-C[i][0],dy=p[1]-C[i][1],dd=dx*dx+dy*dy;if(dd<bd){bd=dd;bi=i;}}return bi;});
      const CN=C.map(function(p){return p.slice();});
      for(let i=0;i<3;i++){let sx=0,sy=0,n=0;for(let j=0;j<pts.length;j++)if(a[j]===i){sx+=pts[j][0];sy+=pts[j][1];n++;}if(n)CN[i]=[sx/n,sy/n];}
      iters.push({cOld:C.map(function(p){return p.slice();}),a:a,cNew:CN});
      C=CN;
    }
    return{pts:pts,iters:iters,N:pts.length};
  }
  function hx(h){h=h.slice(1);return[parseInt(h.substr(0,2),16),parseInt(h.substr(2,2),16),parseInt(h.substr(4,2),16)];}
  function mix(a,b,u){const A=hx(a),B=hx(b);return"rgb("+Math.round(CCH.lerp(A[0],B[0],u))+","+Math.round(CCH.lerp(A[1],B[1],u))+","+Math.round(CCH.lerp(A[2],B[2],u))+")";}
  function cross(c,x,y,r,col){c.strokeStyle=col;c.lineWidth=Math.max(1.5,r*0.45);c.beginPath();c.moveTo(x-r,y-r);c.lineTo(x+r,y+r);c.moveTo(x+r,y-r);c.lineTo(x-r,y+r);c.stroke();}
  ConceptCanvas.register("novel-k-means",{
    title:"K-Means Clustering",
    draw(c,W,H,t,s){
      s.d=s.d||build();
      const P=CCH.pal(["#f4f6fa","#16212e","#8b95a5","#0e7490","#b45309","#7c3aed"],["#0b1017","#e9eef6","#5c6675","#22d3ee","#fbbf24","#a78bfa"]);
      const tm=t%12,S=Math.min(W,H),M=S*0.07,pts=s.d.pts,it=s.d.iters,N=s.d.N;
      const cols=[P[3],P[4],P[5]];
      const X=function(v){return(W-S)/2+M+v*(S-2*M);};
      const Y=function(v){return(H-S)/2+M+v*(S-2*M-S*0.10);};
      const I0=1.3,DU=1.7,I1=I0+DU*4,H1=11.0;
      let k=-1,phase=0,ul=0;
      if(tm>=I0&&tm<I1){const tt=tm-I0;k=Math.min(3,Math.floor(tt/DU));ul=tt-k*DU;phase=ul<0.8?1:2;}
      else if(tm>=I1){k=3;phase=2;}
      const ga=tm>H1?1-CCH.easing.inOutCubic(Math.min(1,tm-H1)):1;
      const eio=CCH.easing.inOutCubic;
      c.fillStyle=P[0];c.fillRect(0,0,W,H);
      c.globalAlpha=ga;
      if(tm>=I1-0.4){
        const ru=Math.max(0,Math.min(1,(tm-(I1-0.4))/0.8)),e=eio(ru),fin=it[3].cNew;
        for(let i=0;i<3;i++){
          let md=0;
          for(let j=0;j<N;j++)if(it[3].a[j]===i){const dx=pts[j][0]-fin[i][0],dy=pts[j][1]-fin[i][1];md=Math.max(md,Math.sqrt(dx*dx+dy*dy));}
          const rr=Math.max(2,(md*1.25+0.06)*(S-2*M)*e+M*0.3);
          c.beginPath();c.arc(X(fin[i][0]),Y(fin[i][1]),rr,0,7);
          c.fillStyle=cols[i];c.globalAlpha=ga*0.09*e;c.fill();
          c.globalAlpha=ga*0.45*e;c.setLineDash([Math.max(3,S*0.008),Math.max(3,S*0.008)]);c.strokeStyle=cols[i];c.lineWidth=Math.max(1,S*0.003);c.stroke();c.setLineDash([]);
        }
      }
      function pcol(j){
        if(k<0)return P[2];
        if(phase===2)return cols[it[k].a[j]];
        const from=k===0?P[2]:cols[it[k-1].a[j]],to=cols[it[k].a[j]];
        if(from===to)return to;
        return mix(from,to,Math.max(0,Math.min(1,(ul-(j/N)*0.5)/0.2)));
      }
      if(phase===1){
        for(let j=0;j<N;j++){
          const a=Math.max(0,Math.min(1,(ul-(j/N)*0.5)/0.15))*0.5;
          if(a<=0.01)continue;
          const ci=it[k].a[j],cp=it[k].cOld[ci];
          c.globalAlpha=ga*a;c.strokeStyle=cols[ci];c.lineWidth=Math.max(1,S*0.0025);
          c.beginPath();c.moveTo(X(pts[j][0]),Y(pts[j][1]));c.lineTo(X(cp[0]),Y(cp[1]));c.stroke();
        }
      }
      if(phase===2&&tm<I1){
        const um=Math.max(0,Math.min(1,(ul-0.8)/0.9)),pa=Math.max(0,1-um)*0.22;
        if(pa>0.01){
          for(let i=0;i<3;i++){
            const cn=it[k].cNew[i];
            c.strokeStyle=cols[i];c.lineWidth=1;
            for(let j=0;j<N;j++)if(it[k].a[j]===i){
              c.globalAlpha=ga*pa;
              c.beginPath();c.moveTo(X(pts[j][0]),Y(pts[j][1]));c.lineTo(X(cn[0]),Y(cn[1]));c.stroke();
            }
          }
        }
      }
      const pr=Math.max(4,S*0.01);
      for(let j=0;j<N;j++){
        let ap=1;
        if(tm<I0)ap=Math.max(0,Math.min(1,(tm-(0.1+j*0.022))/0.35));
        if(ap<=0)continue;
        c.globalAlpha=ga;c.fillStyle=pcol(j);
        c.beginPath();c.arc(X(pts[j][0]),Y(pts[j][1]),pr*eio(ap),0,7);c.fill();
      }
      const cr=Math.max(6,S*0.018);
      for(let i=0;i<3;i++){
        let cx,cy,sc=1,ghost=null,glide=false;
        if(tm<I0){const p0=it[0].cOld[i];cx=X(p0[0]);cy=Y(p0[1]);sc=Math.max(0,Math.min(1,(tm-0.85)/0.35));}
        else if(phase===1){const p0=it[k].cOld[i];cx=X(p0[0]);cy=Y(p0[1]);}
        else if(tm<I1){glide=true;const um=eio(Math.max(0,Math.min(1,(ul-0.8)/0.9)));const a0=it[k].cOld[i],b0=it[k].cNew[i];cx=X(CCH.lerp(a0[0],b0[0],um));cy=Y(CCH.lerp(a0[1],b0[1],um));ghost=a0;}
        else{const f=it[3].cNew[i];cx=X(f[0]);cy=Y(f[1]);}
        if(sc<=0)continue;
        if(phase===1){
          const pu=ul/0.8;
          c.globalAlpha=ga*(1-pu)*0.5;c.strokeStyle=cols[i];c.lineWidth=Math.max(1,S*0.003);
          c.beginPath();c.arc(cx,cy,cr+pu*cr*1.6,0,7);c.stroke();
        }
        if(tm>=I1&&tm<H1){
          const pu=(Math.sin(t*2.2+i*2)+1)/2;
          c.globalAlpha=ga*0.25*(1-pu);c.strokeStyle=cols[i];c.lineWidth=Math.max(1,S*0.003);
          c.beginPath();c.arc(cx,cy,cr+pu*cr*0.9,0,7);c.stroke();
        }
        if(glide&&ghost){
          c.globalAlpha=ga*0.6;c.strokeStyle=cols[i];c.lineWidth=Math.max(1,S*0.0035);
          c.setLineDash([Math.max(2,S*0.006),Math.max(2,S*0.006)]);
          c.beginPath();c.moveTo(X(ghost[0]),Y(ghost[1]));c.lineTo(cx,cy);c.stroke();c.setLineDash([]);
          c.globalAlpha=ga*0.3;cross(c,X(ghost[0]),Y(ghost[1]),cr*0.7,P[2]);
        }
        c.globalAlpha=ga;
        c.fillStyle=P[0];c.beginPath();c.arc(cx,cy,cr*sc,0,7);c.fill();
        c.strokeStyle=cols[i];c.lineWidth=Math.max(2,S*0.005);c.stroke();
        cross(c,cx,cy,cr*0.55*sc,cols[i]);
      }
      const ts=Math.max(13,S*0.026);
      if(tm<I0){
        c.globalAlpha=ga*eio(Math.min(1,tm/0.6));
        CCH.txt(c,"k = 3 random centroids",W/2,H-M*0.45,ts,"center");
        const p0=it[0].cOld[0];
        CCH.txt(c,"centroid",X(p0[0])+cr+8,Y(p0[1])+5,Math.max(13,S*0.024),"left");
      }else{
        let msg;
        if(tm<H1)msg=phase===1?"step "+(k+1)+" / 4 · assign each point to nearest centroid":"step "+(k+1)+" / 4 · move each centroid to the mean of its points";
        else msg="converged · no point changes cluster anymore";
        c.globalAlpha=ga;
        CCH.txt(c,msg,W/2,H-M*0.45,ts,"center");
      }
      c.globalAlpha=1;
    }
  });
})();
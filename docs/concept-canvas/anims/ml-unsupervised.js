(function(){
  function hull(P){
    const p=P.slice().sort(function(a,b){return a[0]-b[0]||a[1]-b[1];});
    if(p.length<3)return p;
    const cr=function(o,a,b){return (a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);};
    const lo=[],up=[];
    for(let i=0;i<p.length;i++){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p[i])<=0)lo.pop();lo.push(p[i]);}
    for(let i=p.length-1;i>=0;i--){while(up.length>=2&&cr(up[up.length-2],up[up.length-1],p[i])<=0)up.pop();up.push(p[i]);}
    lo.pop();up.pop();
    return lo.concat(up);
  }
  function build(){
    let a=987654321;
    const R=function(){a|=0;a=a+0x6D2B79F5|0;let z=Math.imul(a^a>>>15,1|a);z=z+Math.imul(z^z>>>7,61|z)^z;return((z^z>>>14)>>>0)/4294967296;};
    const g=function(){let u=0,v=0;while(!u)u=R();while(!v)v=R();return Math.sqrt(-2*Math.log(u))*Math.cos(6.2831853*v);};
    const pts=[];
    const blob=function(cx,cy,sp,n,ex){for(let i=0;i<n;i++){let x0,y0;if(ex&&i<ex.length){x0=ex[i][0];y0=ex[i][1];}else{x0=cx+g()*sp;y0=cy+g()*sp;}pts.push({x:Math.max(0.04,Math.min(0.96,x0)),y:Math.max(0.06,Math.min(0.94,y0))});}};
    blob(0.30,0.37,0.05,12,[[0.36,0.29],[0.385,0.315],[0.345,0.255]]);
    blob(0.70,0.37,0.045,12);
    blob(0.50,0.71,0.055,12);
    const K0=[[0.27,0.42],[0.42,0.32],[0.48,0.66]];
    const asg=function(K){return pts.map(function(p){let bi=0,bd=1e9;for(let j=0;j<3;j++){const dx=p.x-K[j][0],dy=p.y-K[j][1],dd=dx*dx+dy*dy;if(dd<bd){bd=dd;bi=j;}}return bi;});};
    const lab1=asg(K0);
    const K1=[0,1,2].map(function(j){let sx=0,sy=0,n=0;for(let i=0;i<pts.length;i++)if(lab1[i]===j){sx+=pts[i].x;sy+=pts[i].y;n++;}return n?[sx/n,sy/n]:K0[j];});
    const lab2=asg(K1);
    const order=pts.map(function(_,i){return i;});
    for(let i=order.length-1;i>0;i--){const j=Math.floor(R()*(i+1)),sw=order[i];order[i]=order[j];order[j]=sw;}
    const rank=new Array(pts.length);
    for(let r=0;r<order.length;r++)rank[order[r]]=r;
    const hulls=[0,1,2].map(function(j){const ps=[];for(let i=0;i<pts.length;i++)if(lab2[i]===j)ps.push([pts[i].x,pts[i].y]);return hull(ps);});
    return {pts:pts,K0:K0,K1:K1,lab1:lab1,lab2:lab2,rank:rank,hulls:hulls,n:pts.length};
  }
  ConceptCanvas.register("ml-unsupervised",{
    title:"Unsupervised Learning — k-means clustering",
    draw(c,W,H,t,s){
      s.d=s.d||build();
      const P=CCH.pal(["#f6f8fb","#1b2434","#8b95a7","#2f6fdb","#d1495b","#189a6c"],
                      ["#0e1218","#e9eef6","#5d6779","#5b9dff","#ff6b7d","#3ddc97"]);
      const d=s.d,tm=t%12,M=Math.min(W,H)*0.07;
      const px=function(x){return M+x*(W-2*M);};
      const py=function(y){return M+y*(H-2*M);};
      const cl=function(u,a,b){return Math.max(a,Math.min(b,u));};
      const seg=function(a,b){return cl((tm-a)/(b-a),0,1);};
      const E=CCH.easing;
      const col=[P[3],P[4],P[5]];
      const hx=function(h){return[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];};
      const C3=[hx(P[1]),hx(P[3]),hx(P[4]),hx(P[5])];
      const mix=function(a,b,u){return"rgb("+Math.round(CCH.lerp(a[0],b[0],u))+","+Math.round(CCH.lerp(a[1],b[1],u))+","+Math.round(CCH.lerp(a[2],b[2],u))+")";};
      c.fillStyle=P[0];c.fillRect(0,0,W,H);
      const ga=1-E(seg(11.15,11.95));
      c.globalAlpha=ga;
      const baseR=Math.max(4.5,W*0.0115),lw=Math.max(1,W*0.0024);
      const hA=E(seg(10.55,11.5));
      if(hA>0.01){for(let j=0;j<3;j++){const hs=d.hulls[j];c.beginPath();for(let i=0;i<hs.length;i++){const x=px(hs[i][0]),y=py(hs[i][1]);if(i)c.lineTo(x,y);else c.moveTo(x,y);}c.closePath();c.globalAlpha=ga*0.10*hA;c.fillStyle=col[j];c.fill();c.globalAlpha=ga*0.5*hA;c.strokeStyle=col[j];c.lineWidth=lw;c.stroke();}c.globalAlpha=ga;}
      const cpos=[0,1,2].map(function(j){const u=E(seg(6.5+j*0.12,8.7+j*0.12));return[CCH.lerp(d.K0[j][0],d.K1[j][0],u),CCH.lerp(d.K0[j][1],d.K1[j][1],u)];});
      if(tm>6.1&&tm<9.5){const a=E(seg(6.1,6.7))*(1-E(seg(9.0,9.5)))*0.35;if(a>0.02){for(let j=0;j<3;j++){c.globalAlpha=ga*a;c.strokeStyle=col[j];c.lineWidth=lw;c.beginPath();c.arc(px(d.K1[j][0]),py(d.K1[j][1]),baseR*1.8,0,6.2832);c.stroke();}c.globalAlpha=ga;}}
      for(let i=0;i<d.n;i++){
        const p=d.pts[i],X=px(p.x),Y=py(p.y);
        const u1=seg(3.85+p.x*0.55,4.6+p.x*0.55);
        const u2=seg(9.0+p.x*0.4,9.5+p.x*0.4);
        const l1=d.lab1[i],l2=d.lab2[i];
        if(tm>=3.6&&tm<9.0&&u1>0){const a=0.5*(tm<6.4?1:1-E(seg(6.4,6.9)));if(a>0.02){c.globalAlpha=ga*a;c.strokeStyle=col[l1];c.lineWidth=lw;c.beginPath();c.moveTo(X,Y);c.lineTo(CCH.lerp(X,px(cpos[l1][0]),u1),CCH.lerp(Y,py(cpos[l1][1]),u1));c.stroke();}}
        if(tm>=6.4&&tm<9.0){const a3=0.16*E(seg(6.4,7.1))*(1-E(seg(8.3,8.95)));if(a3>0.01){c.globalAlpha=ga*a3;c.strokeStyle=col[l1];c.lineWidth=lw;c.beginPath();c.moveTo(X,Y);c.lineTo(px(cpos[l1][0]),py(cpos[l1][1]));c.stroke();}}
        if(tm>=9.0&&u2>0){const a=0.5*(1-E(seg(10.75,11.35)));if(a>0.02){c.globalAlpha=ga*a;c.strokeStyle=col[l2];c.lineWidth=lw;c.beginPath();c.moveTo(X,Y);c.lineTo(CCH.lerp(X,px(d.K1[l2][0]),u2),CCH.lerp(Y,py(d.K1[l2][1]),u2));c.stroke();}}
        const tApp=0.15+(d.rank[i]/d.n)*1.75,sc=E(seg(tApp,tApp+0.5));
        if(sc<=0)continue;
        let cc;
        if(tm<3.6)cc=P[1];
        else if(tm<9.0)cc=mix(C3[0],C3[l1],E(u1));
        else cc=(l1!==l2)?mix(C3[l1],C3[l2],E(u2)):col[l2];
        c.globalAlpha=ga;
        CCH.dot(c,X,Y,baseR*sc,cc);
        if(l1!==l2&&tm>=9.0&&tm<10.8){const ps=seg(9.2+p.x*0.4,9.7+p.x*0.4);if(ps>0&&ps<1){c.globalAlpha=ga*(1-ps)*0.7;c.strokeStyle=col[l2];c.lineWidth=lw;c.beginPath();c.arc(X,Y,baseR+ps*baseR*2.4,0,6.2832);c.stroke();}}
      }
      for(let j=0;j<3;j++){
        const e=seg(2.2+j*0.45,2.75+j*0.45);
        if(e<=0)continue;
        const es=E(e),X=px(cpos[j][0]),Y=py(cpos[j][1])-(1-es)*16;
        if(tm>=6.4&&tm<9.0){const u=E(seg(6.5+j*0.12,8.7+j*0.12));if(u>0.05){c.globalAlpha=ga*0.3*u;c.strokeStyle=col[j];c.lineWidth=lw;c.setLineDash([3,4]);c.beginPath();c.moveTo(px(d.K0[j][0]),py(d.K0[j][1]));c.lineTo(X,Y);c.stroke();c.setLineDash([]);}}
        c.globalAlpha=ga*es;
        c.strokeStyle=col[j];c.lineWidth=Math.max(2.5,W*0.005);c.lineCap="round";
        const L=baseR*1.75*es;
        c.beginPath();c.moveTo(X-L,Y-L);c.lineTo(X+L,Y+L);c.moveTo(X+L,Y-L);c.lineTo(X-L,Y+L);c.stroke();
      }
      const B=[0,2.2,3.6,6.4,9.0,10.8];
      let ph=5,b=10.8;
      for(let k=5;k>=0;k--)if(tm>=B[k]){ph=k;b=B[k];break;}
      const top=["unlabeled data","random centroids (k = 3)","assign to nearest centroid","move centroids to the mean","re-assign points","converged — clusters found"];
      const cap=["points have no labels — find the structure","pick k = 3 starting centroids at random","each point joins its closest centroid","each centroid slides to the average of its points","borderline points switch sides","repeat until stable — structure emerges"];
      const ta=E(seg(b,b+0.3));
      c.globalAlpha=ga*ta;c.fillStyle=P[1];
      CCH.txt(c,top[ph],M,M*0.85,Math.max(13,W*0.026),"left");
      c.globalAlpha=ga*ta*0.85;c.fillStyle=P[2];
      CCH.txt(c,cap[ph],W/2,H-M*0.65,Math.max(13,W*0.025),"center");
      c.globalAlpha=1;
    }
  });
})();
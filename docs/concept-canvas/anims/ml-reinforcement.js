(function(){
  const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
  const fmt=v=>(v<0?"−":"")+Math.abs(v).toFixed(1);
  function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
  function build(){
    const N=5,G=[4,4],HZ=[3,3],GAM=0.9,AL=0.5;
    const dirs={U:[0,-1],R:[1,0],D:[0,1],L:[-1,0]};
    const hv=(x,y,d)=>{const v=Math.sin(x*127.1+y*311.7+d*74.7)*43758.5453;return v-Math.floor(v);};
    const d2=(x,y)=>Math.abs(x-G[0])+Math.abs(y-G[1]);
    const Q={};
    for(let x=0;x<N;x++)for(let y=0;y<N;y++)for(const d in dirs){
      const nx=x+dirs[d][0],ny=y+dirs[d][1];
      Q[x+","+y+","+d]=(nx<0||ny<0||nx>=N||ny>=N)?-99:1.2*(d2(x,y)-d2(nx,ny))+((d==="R"||d==="D")?0.3:0)+(hv(x,y,d)-0.5)*0.3;
    }
    const qInit={};for(const d in dirs)qInit[d]=Q["0,0,"+d];
    const seq=["R","R","D","U","R","R","D","D","D","D"];
    let cx=0,cy=0;const steps=[];
    for(const d of seq){
      const nx=cx+dirs[d][0],ny=cy+dirs[d][1];
      const goal=(nx===G[0]&&ny===G[1]);
      const r=goal?10:-1;
      const explore=(d==="D"&&cx===2&&cy===0);
      const qs={};for(const dd in dirs)qs[dd]=Q[cx+","+cy+","+dd];
      let bestO=-1e9;for(const dd in dirs)if(dd!==d&&qs[dd]>bestO)bestO=qs[dd];
      if(explore){if(qs[d]>=bestO)qs[d]=bestO-0.4;}else{if(qs[d]<bestO)qs[d]=bestO+0.3;}
      Q[cx+","+cy+","+d]=qs[d];
      const q0=qs[d];
      let mx=0;
      if(!goal)for(const dd in dirs){const q=Q[nx+","+ny+","+dd];if(q>mx)mx=q;}
      const q1=q0+AL*(r+GAM*mx-q0);
      Q[cx+","+cy+","+d]=q1;
      steps.push({fx:cx,fy:cy,tx:nx,ty:ny,dir:d,qs:qs,q0:q0,q1:q1,mx:mx,r:r,goal:goal,explore:explore});
      cx=nx;cy=ny;
    }
    const VT=[];
    for(let x=0;x<N;x++){VT[x]=[];for(let y=0;y<N;y++){
      if(x===G[0]&&y===G[1]){VT[x][y]=10;continue;}
      let m=-1e9;
      for(const dd in dirs){
        const nx=x+dirs[dd][0],ny=y+dirs[dd][1];
        if(nx<0||ny<0||nx>=N||ny>=N)continue;
        const g2=(nx===G[0]&&ny===G[1]);
        let mx=0;if(!g2)for(const dd2 in dirs){const q=Q[nx+","+ny+","+dd2];if(q>mx)mx=q;}
        m=Math.max(m,(g2?10:-1)+GAM*mx);
      }
      VT[x][y]=m;
    }}
    const qFin={};for(const d in dirs)qFin[d]=Q["4,3,"+d];
    const path=[[0,0],[1,0],[2,0],[2,1],[2,0],[3,0],[4,0],[4,1],[4,2],[4,3],[4,4]];
    return {N:N,G:G,HZ:HZ,GAM:GAM,AL:AL,steps:steps,VT:VT,qInit:qInit,qFin:qFin,path:path,dirs:dirs};
  }
  ConceptCanvas.register("ml-reinforcement",{
    title:"Reinforcement Learning — Q-Learning Loop",
    draw(c,W,H,t,s){
      const D=s.d||(s.d=build());
      const P=CCH.pal(["#f6f3ec","#20242e","#8b93a1","#e8590c"],["#0e1217","#e9eef6","#5d6675","#ff922b"]);
      const tm=t%12,S=Math.min(W,H);
      const g=S*0.113,gap=g*0.075,gx=S*0.055,gy=H*0.13;
      const pc=i=>gx+i*(g+gap)+g/2,p0=i=>gx+i*(g+gap);
      const dirs=D.dirs,dirOrd=["U","R","D","L"],glyph={U:"↑",R:"→",D:"↓",L:"←"};
      c.fillStyle=P[0];c.fillRect(0,0,W,H);
      const ST=2.0,DU=0.75;
      let stepIdx=-1,u=0,s0=null;
      if(tm>=ST&&tm<ST+10*DU){stepIdx=Math.min(9,Math.floor((tm-ST)/DU));u=(tm-ST-stepIdx*DU)/DU;s0=D.steps[stepIdx];}
      const phase=tm<ST?0:(tm<9.5?1:2);
      const cellA=(x,y)=>phase===0?CCH.easing(cl((tm-0.1-(x+y)*0.05)/0.35,0,1)):1;
      let vmin=1e9,vmax=-1e9;
      for(let x=0;x<D.N;x++)for(let y=0;y<D.N;y++){vmin=Math.min(vmin,D.VT[x][y]);vmax=Math.max(vmax,D.VT[x][y]);}
      for(let x=0;x<D.N;x++)for(let y=0;y<D.N;y++){
        const a=cellA(x,y);if(a<=0.01)continue;
        const X=p0(x),Y=p0(y);
        const isG=(x===D.G[0]&&y===D.G[1]),isH=(x===D.HZ[0]&&y===D.HZ[1]);
        if(phase===2){
          const hu=cl((tm-9.5-(x+y)*0.04)/0.4,0,1);
          if(hu>0.02){
            const v=D.VT[x][y],uq=cl((v-vmin)/(vmax-vmin),0,1);
            c.globalAlpha=a*hu*(0.1+0.45*uq);c.fillStyle=P[3];c.fillRect(X,Y,g,g);
            if(uq>0.12){c.globalAlpha=a*hu;c.fillStyle=P[1];CCH.txt(c,fmt(v),pc(x),pc(y),Math.max(13,S*0.022),"center");}
          }
        }
        c.globalAlpha=a;c.fillStyle=isG?P[3]:P[0];c.fillRect(X,Y,g,g);
        if(isH){c.globalAlpha=a*0.2;c.fillStyle=P[2];c.fillRect(X,Y,g,g);}
        c.globalAlpha=a*0.55;c.strokeStyle=isG?P[3]:P[2];c.lineWidth=Math.max(1,S*0.0025);c.strokeRect(X+0.5,Y+0.5,g-1,g-1);
        if(isG){
          const pu=0.5+0.5*Math.sin(tm*5);
          c.globalAlpha=a*(0.4+0.6*pu);c.strokeStyle=P[0];c.lineWidth=Math.max(1.5,S*0.005);
          c.beginPath();c.arc(pc(x),pc(y),g*0.15+pu*g*0.06,0,7);c.stroke();
          c.globalAlpha=a;CCH.dot(c,pc(x),pc(y),g*0.08,P[0]);
        }
        if(isH){
          c.globalAlpha=a*0.85;c.strokeStyle=P[2];c.lineWidth=Math.max(1.5,S*0.004);
          const m=g*0.18;
          c.beginPath();c.moveTo(pc(x)-m,pc(y)-m);c.lineTo(pc(x)+m,pc(y)+m);
          c.moveTo(pc(x)+m,pc(y)-m);c.lineTo(pc(x)-m,pc(y)+m);c.stroke();
        }
        c.globalAlpha=1;
      }
      c.globalAlpha=0.7;c.fillStyle=P[2];CCH.txt(c,"S",p0(0)+10,p0(0)+12,Math.max(13,S*0.021),"left");c.globalAlpha=1;
      if(phase===2){
        const pp=cl((tm-9.7)/1.5,0,1)*10;
        for(let k=0;k<10;k++){
          if(pp<=k)break;
          const au=cl(pp-k,0,1),a1=D.path[k],a2=D.path[k+1];
          const x1=pc(a1[0]),y1=pc(a1[1]),x2=pc(a2[0]),y2=pc(a2[1]);
          const dx=x2-x1,dy=y2-y1,ln=Math.hypot(dx,dy),ux=dx/ln,uy=dy/ln;
          c.globalAlpha=au*0.5;c.strokeStyle=P[3];c.lineWidth=Math.max(2,S*0.005);
          c.beginPath();c.moveTo(x1+ux*g*0.2,y1+uy*g*0.2);c.lineTo(x2-ux*g*0.26,y2-uy*g*0.26);c.stroke();
          const hs=g*0.12,ang=Math.atan2(uy,ux);
          c.fillStyle=P[3];c.beginPath();
          c.moveTo(x2-ux*g*0.26+Math.cos(ang)*hs,y2-uy*g*0.26+Math.sin(ang)*hs);
          c.lineTo(x2-ux*g*0.26+Math.cos(ang+2.5)*hs*0.8,y2-uy*g*0.26+Math.sin(ang+2.5)*hs*0.8);
          c.lineTo(x2-ux*g*0.26+Math.cos(ang-2.5)*hs*0.8,y2-uy*g*0.26+Math.sin(ang-2.5)*hs*0.8);
          c.closePath();c.fill();
        }
        c.globalAlpha=1;
      }
      if(phase===1&&u<0.55&&s0){
        const fade=u<0.08?u/0.08:(u>0.42?cl((0.55-u)/0.13,0,1):1);
        const cx0=pc(s0.fx),cy0=pc(s0.fy);
        for(const d of dirOrd){
          const q=s0.qs[d];if(q<-50)continue;
          const dx=dirs[d][0],dy=dirs[d][1],ch=(d===s0.dir);
          const r0=g*0.34,r1=g*0.86;
          const x1=cx0+dx*r0,y1=cy0+dy*r0,x2=cx0+dx*r1,y2=cy0+dy*r1;
          c.globalAlpha=fade*(ch?0.95:0.35);c.strokeStyle=ch?P[3]:P[2];
          c.lineWidth=ch?Math.max(2.5,S*0.006):Math.max(1.5,S*0.0035);
          c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();
          const hs=ch?g*0.15:g*0.1,ang=Math.atan2(dy,dx);
          c.fillStyle=ch?P[3]:P[2];c.beginPath();
          c.moveTo(x2+Math.cos(ang)*hs,y2+Math.sin(ang)*hs);
          c.lineTo(x2+Math.cos(ang+2.5)*hs*0.8,y2+Math.sin(ang+2.5)*hs*0.8);
          c.lineTo(x2+Math.cos(ang-2.5)*hs*0.8,y2+Math.sin(ang-2.5)*hs*0.8);
          c.closePath();c.fill();
          c.globalAlpha=fade*(ch?1:0.6);c.fillStyle=ch?P[3]:P[1];
          CCH.txt(c,fmt(q),cx0+dx*(r1+g*0.24),cy0+dy*(r1+g*0.24),Math.max(13,S*0.021),"center");
        }
        c.globalAlpha=1;
        if(s0.explore){
          const by=cy0-g*0.62-3*Math.sin(tm*9);
          c.globalAlpha=fade;c.fillStyle=P[3];
          CCH.txt(c,"ε explore",cx0,by,Math.max(13,S*0.022),"center");
          c.globalAlpha=1;
        }
      }
      if(phase===1&&s0){
        if(u>=0.58&&u<1){
          const ru=(u-0.58)/0.42;
          c.globalAlpha=1-ru;c.fillStyle=s0.r>0?P[3]:P[1];
          CCH.txt(c,(s0.r>0?"+":"−")+Math.abs(s0.r),pc(s0.tx),pc(s0.ty)-g*0.55-ru*g*0.7,s0.r>0?Math.max(15,S*0.027):Math.max(13,S*0.021),"center");
          c.globalAlpha=1;
        }
        if(u>=0.6&&u<0.85){
          const aa=(1-(u-0.6)/0.25)*0.5;
          c.globalAlpha=aa;c.strokeStyle=P[3];c.lineWidth=Math.max(1.5,S*0.004);
          c.beginPath();c.arc(pc(s0.tx),pc(s0.ty),g*0.3+(u-0.6)*g,0,7);c.stroke();c.globalAlpha=1;
        }
      }
      let ax,ay,ag=1;
      if(phase===0){ax=pc(0);ay=pc(0);}
      else if(phase===1){
        if(u<0.4){ax=pc(s0.fx);ay=pc(s0.fy);}
        else if(u<0.68){const e=CCH.easing.inOutCubic(cl((u-0.4)/0.28,0,1));ax=CCH.lerp(pc(s0.fx),pc(s0.tx),e);ay=CCH.lerp(pc(s0.fy),pc(s0.ty),e);}
        else{ax=pc(s0.tx);ay=pc(s0.ty);}
      }else{
        const pp=cl((tm-9.7)/1.5,0,1)*10;
        const k=Math.min(9,Math.floor(pp)),f=CCH.easing.inOutCubic(cl(pp-k,0,1));
        const a1=D.path[k],a2=D.path[k+1];
        ax=CCH.lerp(pc(a1[0]),pc(a2[0]),f);ay=CCH.lerp(pc(a1[1]),pc(a2[1]),f);
        ag=cl((tm-9.55)/0.15,0,1)*cl((12-tm)/0.5,0,1);
      }
      if(ag>0.02){
        const bob=phase===0?Math.sin(tm*4)*2:0;
        c.globalAlpha=ag;
        c.fillStyle=P[1];c.beginPath();c.arc(ax,ay+bob,g*0.24,0,7);c.fill();
        c.fillStyle=P[0];c.beginPath();c.arc(ax,ay+bob,g*0.1,0,7);c.fill();
        if(phase===1&&u<0.4){
          c.globalAlpha=ag*(1-u/0.4)*0.5;c.strokeStyle=P[3];c.lineWidth=2;
          c.beginPath();c.arc(ax,ay,g*0.3+(u/0.4)*g*0.35,0,7);c.stroke();
        }
        if(phase===1&&u>=0.4&&u<0.68){
          c.globalAlpha=(1-(u-0.4)/0.28)*0.3;CCH.dot(c,pc(s0.fx),pc(s0.fy),g*0.16,P[2]);
        }
        c.globalAlpha=1;
      }
      if(phase===0){
        const la=cl((tm-0.9)/0.5,0,1);
        if(la>0.01){
          c.globalAlpha=la;c.fillStyle=P[1];
          CCH.txt(c,"agent",pc(0)+g*1.05,pc(0),Math.max(13,S*0.023),"center");
          CCH.txt(c,"goal +10",pc(4),pc(4)+g*0.98,Math.max(13,S*0.023),"center");
          CCH.txt(c,"hazard −50",pc(3),pc(3)+g*0.98,Math.max(13,S*0.023),"center");
          c.globalAlpha=1;
        }
      }
      const PX=gx+D.N*(g+gap)+S*0.04,PW=W-S*0.055-PX;
      c.fillStyle=P[1];CCH.txt(c,"Q(s, a)",PX,gy+6,Math.max(14,S*0.024),"left");
      let barVals={},barCh=null;
      if(phase===0)barVals=D.qInit;
      else if(phase===1&&s0){
        const e=CCH.easing(cl((u-0.62)/0.28,0,1));barVals={};
        for(const d of dirOrd)barVals[d]=d===s0.dir?CCH.lerp(s0.qs[d],s0.q1,e):s0.qs[d];
        barCh=s0.dir;
      }else barVals=D.qFin;
      for(let i=0;i<4;i++){
        const d=dirOrd[i],q=barVals[d],by=gy+S*0.05+i*S*0.062;
        c.fillStyle=P[2];CCH.txt(c,glyph[d],PX+7,by,Math.max(14,S*0.024),"center");
        const tx=PX+S*0.034,tw=PW-S*0.105;
        c.globalAlpha=0.22;c.fillStyle=P[2];c.fillRect(tx,by-4,tw,8);
        const z=tx+tw*0.26;
        c.globalAlpha=0.5;c.fillRect(z-0.5,by-6,1,12);
        if(q>-50){
          const pos=q>=0;
          const bw=pos?cl(q,0,6)*(tw*0.74/6):cl(q,-1.5,0)*(tw*0.26/1.5);
          c.globalAlpha=pos?0.85:0.55;
          c.fillStyle=(d===barCh&&phase===1)?P[3]:(pos?P[3]:P[2]);
          if(bw>=0)c.fillRect(z,by-4,Math.max(1,bw),8);else c.fillRect(z+bw,by-4,-bw,8);
          c.globalAlpha=1;
          c.fillStyle=(d===barCh&&phase===1)?P[3]:P[1];
          CCH.txt(c,fmt(q),PX+PW,by,Math.max(13,S*0.021),"right");
        }else{
          c.globalAlpha=0.5;c.fillStyle=P[2];
          CCH.txt(c,"—",PX+PW,by,Math.max(13,S*0.021),"right");c.globalAlpha=1;
        }
      }
      let cum=0;
      for(let i=0;i<D.steps.length;i++){if(phase===2||i<stepIdx||(phase===1&&i===stepIdx&&u>0.58))cum+=D.steps[i].r;}
      const ry=gy+S*0.33;
      c.fillStyle=P[2];CCH.txt(c,"episode reward",PX,ry,Math.max(13,S*0.021),"left");
      const pop=phase===1&&u>0.58?cl(1-(u-0.58)/0.3,0,1):0;
      c.fillStyle=cum>0?P[3]:P[1];
      CCH.txt(c,(cum>0?"+":"")+cum,PX,ry+S*0.048,Math.max(15,S*0.03+pop*4),"left");
      const sy=ry+S*0.115;
      c.fillStyle=P[2];CCH.txt(c,"steps",PX,sy,Math.max(13,S*0.021),"left");
      const done=phase===2?10:(phase===1?stepIdx+(u>0.68?1:0):0);
      for(let i=0;i<10;i++){
        const dxp=PX+i*S*0.0225;
        if(i<done){c.fillStyle=P[3];c.beginPath();c.arc(dxp,sy+S*0.045,S*0.008,0,7);c.fill();}
        else{c.globalAlpha=0.35;c.fillStyle=P[2];c.beginPath();c.arc(dxp,sy+S*0.045,S*0.008,0,7);c.fill();c.globalAlpha=1;}
      }
      c.fillStyle=P[2];CCH.txt(c,"α 0.5 · γ 0.9",PX,gy+S*0.52,Math.max(13,S*0.021),"left");
      const cy0=H*0.815,chh=H*0.105;
      rr(c,gx,cy0,W-2*gx,chh,chh*0.22);
      c.fillStyle=P[1];c.globalAlpha=0.06;c.fill();
      c.globalAlpha=0.5;c.strokeStyle=P[2];c.lineWidth=1;c.stroke();c.globalAlpha=1;
      c.fillStyle=P[2];
      CCH.txt(c,"Q(s,a) ← Q(s,a) + α [ r + γ·max Q(s′,·) − Q(s,a) ]",W/2,cy0+chh*0.3,Math.max(13,S*0.022),"center");
      let num="";
      if(phase===1&&u>0.55&&s0){
        num="Q("+s0.fx+","+s0.fy+","+s0.dir+")  ←  "+fmt(s0.q0)+" + 0.5["+s0.r+" + 0.9·"+fmt(s0.mx)+" − "+fmt(s0.q0)+"]  =  "+fmt(s0.q1);
      }else if(phase===2){
        const e9=D.steps[9];
        num="Q("+e9.fx+","+e9.fy+","+e9.dir+")  ←  "+fmt(e9.q0)+" + 0.5["+e9.r+" + 0.9·"+fmt(e9.mx)+" − "+fmt(e9.q0)+"]  =  "+fmt(e9.q1);
      }
      if(num){c.fillStyle=P[3];CCH.txt(c,num,W/2,cy0+chh*0.68,Math.max(13,S*0.0225),"center");}
      const cap=phase===0?"setup: agent, goal +10, hazard −50, random Q":phase===1?"act → observe reward → update Q":"reward +10 backs up through Q values";
      c.fillStyle=P[1];CCH.txt(c,cap,W-S*0.055,H*0.05,Math.max(14,S*0.024),"right");
      const cov=1-Math.min(cl((12-tm)/0.6,0,1),cl(tm/0.8,0,1));
      if(cov>0.003){c.globalAlpha=cov;c.fillStyle=P[0];c.fillRect(0,0,W,H);c.globalAlpha=1;}
    }
  });
})();
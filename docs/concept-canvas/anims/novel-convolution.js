(function(){
  const K0=[[-1,0,1],[-2,0,2],[-1,0,1]],CX0=[[0,1,0],[1,1,1],[0,1,0]];
  const cl=(x,a,b)=>Math.max(a,Math.min(b,x));
  const sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);};
  const inImg=(u,v)=>{
    const d=Math.hypot(u-0.62,v-0.5);
    return Math.max(1-sm(0.235,0.265,d),1-sm(0.055,0.085,Math.abs(u-0.2)));
  };
  function build(){
    const IN=[];for(let j=0;j<14;j++)for(let i=0;i<14;i++)IN.push(inImg(i/13,j/13));
    const L1=[];for(let j=0;j<12;j++)for(let i=0;i<12;i++){let s=0;for(let l=0;l<3;l++)for(let k=0;k<3;k++)s+=K0[l][k]*IN[(j+l)*14+i+k];L1.push(s/8);}
    const L2=[];for(let j=0;j<12;j++)for(let i=0;i<12;i++){let s=0;for(let l=0;l<3;l++)for(let k=0;k<3;k++)s+=CX0[l][k]*Math.max(0,Math.abs(L1[(j+l)*12+i+k])-0.08);L2.push(s/3);}
    return{IN,L1,L2};
  }
  ConceptCanvas.register("novel-convolution",{
    title:"Convolution: sliding filter, features emerge",
    draw(c,W,H,t,s){
      const P=CCH.pal(["#f5f7fb","#1c2532","#98a2b3","#2f6fe0","#e08a2e","#3a4657"],
                      ["#0b0f16","#e8eef7","#5c6675","#5ea3ff","#ffb35c","#93a0b4"]);
      const AM=P[4]||P[2],SO=P[5]||P[2];
      s.d=s.d||build();
      const IN=s.d.IN,L1=s.d.L1,L2=s.d.L2;
      const tm=t%12,S=Math.min(W,H),M=S*0.055;
      const fade=Math.min(1,tm/0.6)*(1-sm(11.35,11.95,tm));
      const A=x=>Math.max(0,fade*x);
      c.fillStyle=P[0];c.fillRect(0,0,W,H);
      const cs1=S*0.028,inX=M,inY=M+20,inW=14*cs1;
      const kc=S*0.032,kx=W-M-3*kc,ky=inY+(inW-3*kc)/2;
      const sy0=inY+inW+12,wc=S*0.021,wx=M,wy=sy0+8;
      const kxS=wx+3*wc+32,eqX=kxS+3*wc+16,vx=eqX+18;
      const mapY=sy0+70,mc=S*0.025,mW=12*mc,gap=S*0.045;
      const l1x=(W-2*mW-gap)/2,l2x=l1x+mW+gap;
      const inSweep=tm>=1.6&&tm<8.6;
      const p=inSweep?(tm-1.6)/7*144:(tm<1.6?0:144);
      const idx=cl(Math.floor(p),0,143),fr=p-Math.floor(cl(p,0,143));
      const i0=idx%12,j0=Math.floor(idx/12);
      const stripA=cl(Math.min((tm-1.6)/0.35,(8.6-tm)/0.35),0,1);
      const kmu=sm(8.6,9.2,tm),w2=sm(9.0,10.8,tm);
      const arr=(x1,y1,x2,y2,col,al,lw,dash)=>{
        c.save();c.globalAlpha=al;c.strokeStyle=col;c.lineWidth=lw;
        if(dash)c.setLineDash([5,5]);
        c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();c.setLineDash([]);
        const an=Math.atan2(y2-y1,x2-x1),h=S*0.013;
        c.fillStyle=col;c.beginPath();c.moveTo(x2,y2);
        c.lineTo(x2-h*Math.cos(an-0.5),y2-h*Math.sin(an-0.5));
        c.lineTo(x2-h*Math.cos(an+0.5),y2-h*Math.sin(an+0.5));
        c.closePath();c.fill();c.restore();
      };
      for(let j=0;j<14;j++)for(let i=0;i<14;i++){
        const v=IN[j*14+i],dist=Math.hypot(i-6.5,j-6.5)/9.9;
        const e=CCH.easing.inOutCubic(cl((tm-0.1-dist*0.4)/0.5,0,1));
        const ins=1+(1-e)*cs1*0.35;
        c.globalAlpha=A(0.05+0.9*v*e);c.fillStyle=P[1];
        c.fillRect(inX+i*cs1+ins,inY+j*cs1+ins,cs1-2*ins,cs1-2*ins);
      }
      if(stripA>0.02&&inSweep){
        for(let l=0;l<3;l++)for(let k=0;k<3;k++){
          const pr=K0[l][k]*IN[(j0+l)*14+i0+k];
          if(Math.abs(pr)>0.02){
            c.globalAlpha=A(stripA*Math.min(0.75,Math.abs(pr)*0.4));
            c.fillStyle=pr>0?P[3]:AM;
            c.fillRect(inX+(i0+k)*cs1+1,inY+(j0+l)*cs1+1,cs1-2,cs1-2);
          }
        }
        c.globalAlpha=A(stripA);c.strokeStyle=P[3];c.lineWidth=2;
        c.strokeRect(inX+i0*cs1-1,inY+j0*cs1-1,3*cs1+2,3*cs1+2);
      }
      arr(inX+inW+14,inY+inW*0.32,kx-14,inY+inW*0.32,SO,A(0.22),1,true);
      arr(kx-14,inY+inW*0.68,inX+inW+14,inY+inW*0.68,SO,A(0.22),1,true);
      for(let l=0;l<3;l++)for(let k=0;k<3;k++){
        const w=CCH.lerp(K0[l][k],CX0[l][k],kmu),x=kx+k*kc,y=ky+l*kc;
        if(w>0.05){c.fillStyle=P[3];c.globalAlpha=A(0.15+0.5*Math.min(1,w/2));}
        else if(w<-0.05){c.fillStyle=AM;c.globalAlpha=A(0.15+0.5*Math.min(1,-w/2));}
        else{c.fillStyle=SO;c.globalAlpha=A(0.08);}
        c.fillRect(x+1,y+1,kc-2,kc-2);
        c.globalAlpha=A(0.3);c.strokeStyle=P[2];c.lineWidth=1;c.strokeRect(x+0.5,y+0.5,kc-1,kc-1);
      }
      const kA=1-sm(0.3,0.5,kmu),cA=sm(0.5,0.7,kmu);
      c.textAlign="center";c.textBaseline="middle";c.font="600 13px ui-sans-serif,system-ui,sans-serif";
      for(let l=0;l<3;l++)for(let k=0;k<3;k++){
        if(kA>0.02&&K0[l][k]!==0){c.globalAlpha=A(kA);c.fillStyle=P[1];c.fillText((K0[l][k]>0?"+":"")+K0[l][k],kx+(k+0.5)*kc,ky+(l+0.5)*kc);}
        if(cA>0.02&&CX0[l][k]!==0){c.globalAlpha=A(cA);c.fillStyle=P[1];c.fillText((CX0[l][k]>0?"+":"")+CX0[l][k],kx+(k+0.5)*kc,ky+(l+0.5)*kc);}
      }
      if(stripA>0.02){
        let sum=0;
        for(let l=0;l<3;l++)for(let k=0;k<3;k++){
          const v=IN[(j0+l)*14+i0+k];
          c.globalAlpha=A(stripA*(0.05+0.9*v));c.fillStyle=P[1];
          c.fillRect(wx+k*wc+1,wy+l*wc+1,wc-2,wc-2);
          const n2=l*3+k;if(n2<Math.floor(fr*9))sum+=K0[l][k]*v;
        }
        const nT=cl(Math.floor(fr*9),0,8),tk=nT%3,tl=Math.floor(nT/3);
        c.globalAlpha=A(stripA*0.9);c.strokeStyle=P[3];c.lineWidth=2;
        c.strokeRect(wx+tk*wc-1,wy+tl*wc-1,wc+2,wc+2);
        c.strokeRect(kxS+tk*wc-1,wy+tl*wc-1,wc+2,wc+2);
        c.globalAlpha=A(stripA);
        CCH.txt(c,"\u00d7",wx+3*wc+16,wy+1.5*wc,14,"center");
        CCH.txt(c,"=",eqX,wy+1.5*wc,14,"center");
        for(let l=0;l<3;l++)for(let k=0;k<3;k++){
          const w=K0[l][k],x=kxS+k*wc,y=wy+l*wc;
          if(w>0.05){c.fillStyle=P[3];c.globalAlpha=A(stripA*(0.15+0.5*Math.min(1,w/2)));}
          else if(w<-0.05){c.fillStyle=AM;c.globalAlpha=A(stripA*(0.15+0.5*Math.min(1,-w/2)));}
          else{c.fillStyle=SO;c.globalAlpha=A(stripA*0.08);}
          c.fillRect(x+1,y+1,wc-2,wc-2);
        }
        c.globalAlpha=A(stripA);
        CCH.txt(c,(sum>=0?"+":"")+sum.toFixed(1),vx,wy+1.5*wc,14,"left");
        const bx0=vx+58,bw=S*0.27,byy=wy+1.5*wc;
        c.globalAlpha=A(stripA*0.25);c.fillStyle=SO;c.fillRect(bx0,byy-5,bw,10);
        c.globalAlpha=A(stripA*0.7);c.fillStyle=P[2];c.fillRect(bx0+bw/2-1,byy-8,2,16);
        const f=cl(sum/8,-1,1),wpx=f*bw/2;
        c.globalAlpha=A(stripA*0.9);c.fillStyle=f>=0?P[3]:AM;
        c.fillRect(f>=0?bx0+bw/2:bx0+bw/2+wpx,byy-5,Math.abs(wpx),10);
        const cx1=vx+44,cy1=wy+1.5*wc,cx2=l1x+(i0+0.5)*mc,cy2=mapY+(j0+0.5)*mc,mx1=(cx1+cx2)/2;
        c.globalAlpha=A(stripA*0.45);c.strokeStyle=P[3];c.lineWidth=1.5;
        c.beginPath();c.moveTo(cx1,cy1);c.quadraticCurveTo(mx1,cy1,cx2,cy2);c.stroke();
        const u=fr,qu=(1-u)*(1-u)*cx1+2*(1-u)*u*mx1+u*u*cx2,qv=(1-u)*(1-u)*cy1+2*(1-u)*u*cy1+u*u*cy2;
        CCH.dot(c,qu,qv,3,P[3]);
      }
      for(let j=0;j<12;j++)for(let i=0;i<12;i++){
        const id=i+j*12,v=L1[id],x=l1x+i*mc,y=mapY+j*mc;
        c.globalAlpha=A(0.05);c.fillStyle=SO;c.fillRect(x+1,y+1,mc-2,mc-2);
        if(v>0.02||v<-0.02){
          let al=0;
          if(id<idx||tm>=8.6)al=1;
          else if(inSweep&&id===idx)al=0.3+0.7*fr;
          if(al>0){
            c.globalAlpha=A((0.15+0.85*Math.min(1,Math.abs(v)*1.7))*al);
            c.fillStyle=v>0?P[3]:AM;
            c.fillRect(x+1,y+1,mc-2,mc-2);
          }
        }
      }
      if(inSweep&&idx>0){
        const px2=l1x+((idx-1)%12+0.5)*mc,py2=mapY+(Math.floor((idx-1)/12)+0.5)*mc;
        c.globalAlpha=A(0.7*(1-fr));c.strokeStyle=P[3];c.lineWidth=2;
        c.beginPath();c.arc(px2,py2,mc*(0.6+1.8*fr),0,7);c.stroke();
      }
      if(w2<1){
        const aa=A(sm(8.8,9.2,tm)*(1-w2));
        arr(l1x+mW+5,mapY+mW/2,l2x-5,mapY+mW/2,P[3],aa,2,false);
        const au=cl((tm-9.0)/1.8,0,1);
        c.globalAlpha=aa;
        CCH.dot(c,CCH.lerp(l1x+mW+5,l2x-5,au),mapY+mW/2,3,P[3]);
      }
      for(let j=0;j<12;j++)for(let i=0;i<12;i++){
        const x=l2x+i*mc,y=mapY+j*mc;
        c.globalAlpha=A(0.05);c.fillStyle=SO;c.fillRect(x+1,y+1,mc-2,mc-2);
        const a=cl((w2*24-(i+j))/1.5,0,1);
        const v=L2[i+j*12];
        if(a>0&&v>0.04){
          c.globalAlpha=A((0.2+0.8*v)*CCH.easing.inOutCubic(a)*(0.85+0.15*Math.sin(tm*6+i*1.9+j*2.7)));
          c.fillStyle=P[1];
          c.fillRect(x+1,y+1,mc-2,mc-2);
        }
      }
      c.globalAlpha=A(1);CCH.txt(c,"input",inX,inY-9,13,"left");
      c.globalAlpha=A(sm(0.8,1.4,tm));CCH.txt(c,"filter 3\u00d73",kx+1.5*kc,ky-9,13,"center");
      c.globalAlpha=A(sm(2.4,3.0,tm));CCH.txt(c,"L1 \u00b7 edges",l1x,mapY-9,13,"left");
      c.globalAlpha=A(sm(8.7,9.2,tm));CCH.txt(c,"L2 \u00b7 contours",l2x,mapY-9,13,"left");
      c.globalAlpha=1;
    }
  });
})();
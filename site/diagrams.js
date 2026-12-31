// Each scene uses the same coordinate system in the grid, reader and GIF.
const ink = '#20232c', gray = '#89909b', pale = '#e2e5ea';
const orange = '#e65321', blue = '#3566dd', green = '#178553';
const colors = [orange, blue, green, '#8555b4'];
const sin = Math.sin, cos = Math.cos, pi = Math.PI;
const clamp = x => Math.max(0, Math.min(1, x));
const lerp = (a, b, t) => a + (b - a) * t;
const range = n => Array.from({length:n}, (_,i) => i);
const variants = {
  gd: ['η = 0.18', 'η = 0.7', 'η = 0.94'],
  schedule: ['Cosine', 'Warmup + Cosine', 'Step', 'Exponential'],
  activation: ['ReLU', 'GELU', 'SiLU', 'Sigmoid', 'Tanh'],
  norm: ['BatchNorm', 'LayerNorm'],
  attention: ['T = 1', 'T = 0.4', 'T = 2'],
  ddpm: ['노이즈 제거', '노이즈 추가'],
  kmeans: ['k = 3', 'k = 2', 'k = 4'],
  dbscan: ['ε = 24', 'ε = 14', 'ε = 40'],
  regular: ['L1', 'L2'],
  llm: ['전체 문맥', '슬라이딩 윈도우'],
  ppo: ['ε = 0.2', 'ε = 0.1', 'ε = 0.3']
};

function drawTopic(c, id, time, option = 0) {
  const t = time % 6 / 6;
  const smooth = x => clamp(x) ** 2 * (3 - 2 * clamp(x));
  const u = smooth(t * 1.25);
  const pulse = (1 - cos(2*pi*t)) / 2;
  const step = n => Math.min(n-1, Math.floor(t*n));
  const line = (x,y,X,Y,col=ink,w=1.7,dash=[]) => path([[x,y],[X,Y]], col,w,dash);
  function path(pts, col=ink, w=1.7, dash=[]) {
    c.beginPath();
    for(const [x,y] of pts) c.lineTo(x,y);
    c.lineWidth = w;
    c.strokeStyle = col;
    c.setLineDash(dash);
    c.stroke();
    c.setLineDash([]);
  }
  function dot(x,y,r=4,col=ink,stroke) {
    c.beginPath();
    c.arc(x,y,r,0,2*pi);
    c.fillStyle=col;
    c.fill();
    if(stroke) {c.strokeStyle=stroke; c.lineWidth=1.6; c.stroke();}
  }
  function text(s,x,y,col=ink,size=12,align='center') {
    c.font='650 '+size+'px "Geist Mono", "Noto Sans CJK KR", monospace';
    c.textAlign=align;
    c.textBaseline='middle';
    c.fillStyle=col;
    c.fillText(s,x,y);
  }
  function box(x,y,w,h,fill='#fff',stroke=ink,r=5) {
    c.beginPath();
    c.roundRect(x,y,w,h,r);
    c.fillStyle=fill;
    c.fill();
    if(stroke) {c.strokeStyle=stroke;c.lineWidth=1.6;c.stroke();}
  }
  function tag(s,x,y,w,col=ink,active=false,h=30) {
    box(x-w/2,y-h/2,w,h,active?col:'#fff',col);
    text(s,x,y,active?'#fff':col,11.5);
  }
  function arrow(x,y,X,Y,col=ink,w=1.6) {
    const a=Math.atan2(Y-y,X-x);
    line(x,y,X,Y,col,w);
    c.beginPath();
    c.moveTo(X,Y);
    for (const d of [-.46,.46]) c.lineTo(X-8*cos(a+d),Y-8*sin(a+d));
    c.fillStyle=col;
    c.fill();
  }
  function flow(names, y=66, color=orange) {
    const gap=22, w=(324-gap*(names.length-1))/names.length;
    names.forEach((name,i)=>{
      const x=18+i*(w+gap);
      if (i) arrow(x-gap+2,y,x-3,y);
      tag(name,x+w/2,y,w,color,i===step(names.length),34);
    });
  }
  function axes(x=38,y=115,X=324,Y=20) {
    arrow(x,y,X,y,gray,1.2);
    arrow(x,y,x,Y,gray,1.2);
  }
  function curve(f, x0, x1, col, w=2.3, dash=[]) {
    path(range(81).map(i=>{const x=lerp(x0,x1,i/80);return [x,f(x)];}),col,w,dash);
  }
  function bars(data,x,y,w,h,col=blue) {
    const dx=w/data.length;
    data.forEach((v,i)=>box(x+i*dx+2,y-h*v,dx-4,h*v,col,null,2));
    line(x,y,x+w,y,gray,1);
  }
  function grid(x,y,n,m,size,cell) {
    for(let i=0;i<n;i++) for(let j=0;j<m;j++)
      box(x+j*size,y+i*size,size-2,size-2,cell(i,j),null,2);
  }
  function tree(x,y,scale,active) {
    for (const dir of [-1,1]) {
      const a=x+dir*26*scale, b=y+27*scale;
      line(x,y,a,b,ink,1.4);
      for(const end of [-1,1]) {
        const X=a+end*13*scale, Y=b+25*scale;
        line(a,b,X,Y,ink,1.4);
        dot(X,Y,5*scale,end*dir>0?blue:orange);
      }
      dot(a,b,6*scale,active===dir?green:ink);
    }
    dot(x,y,6*scale,ink);
  }
  function network() {
    const layers=[2,4,3,1].map((n,i)=>range(n).map(j=>[49+i*87,65+(j-(n-1)/2)*27]));
    const reverse=id==='backprop', active=reverse?3-step(4):step(4);
    const color=reverse?orange:blue;
    const dropped=(i,j)=>id==='dropout'&&i===1&&(j+step(4))%3===0;
    layers.forEach((layer,i)=>{
      if(i) layer.forEach(([x,y],j)=>layers[i-1].forEach(([X,Y],k)=>{
        const disabled=dropped(i,j)||dropped(i-1,k);
        const lit=i===(reverse?active:active+1);
        line(X,Y,x,y,disabled?pale:lit?color:'#b7bfcb',lit?2:1.1,disabled?[3,4]:[]);
        if(lit&&!disabled) {
          const p=(t*4)%1;
          dot(lerp(X,x,reverse?1-p:p),lerp(Y,y,reverse?1-p:p),3,color);
        }
      }));
    });
    layers.forEach((layer,i)=>layer.forEach(([x,y],j)=>{
      dot(x,y,8,dropped(i,j)?pale:i===active?color:'white',dropped(i,j)?gray:ink);
      if(dropped(i,j)) text('×',x,y,gray,13);
    }));
    text(reverse?'∂L / ∂w':'input',49,127,color);
    text(id==='dropout'?'mask':'hidden',178,127,gray);
    text(reverse?'loss':'output',310,127,color);
  }
  function points() {
    return range(36).map(i=>{
      const a=i%3, b=Math.floor(i/3);
      return [76+a*103+cos(b*2.4)*27, [54,87,49][a]+sin(b*2.4)*24];
    });
  }
  function cluster() {
    const pts=points();
    if(id==='dbscan') {
      const r=[24,14,40][option];
      pts.push([76,54],[83,57],[69,48]);
      const near=pts.filter(([x,y])=>Math.hypot(x-76,y-54)<r);
      dot(76,54,r,'#e5eeff',blue);
      pts.forEach(([x,y],i)=>dot(x,y,3.5,Math.hypot(x-76,y-54)<r?blue:gray));
      dot(76,54,4+pulse*2,orange);
      dot(324,105,4,gray);
      text('noise',319,123,gray);
      text('ε = '+r+'  ·  '+near.length+' pts',180,127,blue);
      return;
    }
    const k=[3,2,4][option];
    let centers=[[50,107],[139,32],[218,90],[300,90]].slice(0,k);
    if(k===3) centers=[[50,98],[126,44],[245,86]];
    if(id==='kpp') {
      centers=[[76,54],[282,49],[179,87]].slice(0,step(3)+1);
      for(const [x,y] of pts) {
        const dist=Math.min(...centers.map(([a,b])=>Math.hypot(a-x,b-y)));
        dot(x,y,2+Math.min(5,dist/40),dist>90?blue:gray);
      }
      text('P ∝ D²',180,126,blue);
    } else {
      const assign=([x,y])=>centers.map(([a,b])=>Math.hypot(x-a,y-b)).reduce((best,v,i,ds)=>v<ds[best]?i:best,0);
      const move=()=>{
        const groups=centers.map((_,i)=>pts.filter(p=>assign(p)===i));
        return groups.map((g,i)=>g.length?g[0].map((_,j)=>g.reduce((s,p)=>s+p[j],0)/g.length):centers[i]);
      };
      for(let i=0;i<step(4);i++) centers=move();
      const next=move();
      pts.forEach(p=>dot(...p,4,colors[assign(p)]));
      centers=centers.map(([x,y],i)=>[lerp(x,next[i][0],t*4%1),lerp(y,next[i][1],t*4%1)]);
      text('k = '+k+'   ·   update '+(step(4)+1),180,127,gray);
    }
    centers.forEach(([x,y],i)=>{dot(x,y,9,'white',colors[i]);text('×',x,y,colors[i],17);});
  }
  function optimizer() {
    const y=x=>108-0.0046*(x-180)**2;
    axes(33,118,332,15);
    curve(y,42,318,ink);
    text('L(θ)',87,17,gray);
    text('θ',329,131,gray);
    const eta=id==='gd'?[.18,.7,.94][option]:.18;
    let x=110,v=0,m=0,q=0;
    const pts=[x];
    for(let i=1;i<=12;i++){
      let g=2*x;
      if(id==='sgd'||id==='batch') g+=sin(i*2.8)*(id==='sgd'?105:30);
      if(id==='momentum'||id==='nag'){
        if(id==='nag') g=2*(x-.72*eta*v);
        v=.72*v+g;
        g=v;
      }
      if(['adam','adamw','rmsprop'].includes(id)){
        m=.8*m+.2*g;
        q=.9*q+.1*g*g;
        g=id==='rmsprop'?g/Math.sqrt(q):m/(1-.8**i)/Math.sqrt(q/(1-.9**i));
        g*=60;
      }
      x=x*(id==='adamw'?.94:1)-eta*g;
      pts.push(x);
    }
    const count=step(12);
    for(let i=0;i<count;i++) {
      line(180+pts[i],y(180+pts[i]),180+pts[i+1],y(180+pts[i+1]),orange,1.3,[3,3]);
      dot(180+pts[i],y(180+pts[i]),2.6,orange);
    }
    const current=180+lerp(pts[count],pts[count+1],smooth(t*12%1));
    dot(current,y(current),6,orange);
    dot(180,108,3,green);
    text(id==='gd'?'η = '+eta:'step '+(count+1),180,21,orange);
    text('min',180,131,green);
  }
  function arm(a,b,x,y,color) {
    const j=[x+61*cos(a),y-61*sin(a)], end=[j[0]+63*cos(b),j[1]-63*sin(b)];
    box(x-19,y-3,38,9,ink,null,2);
    path([[x,y],j,end],ink,6);
    dot(x,y,6,color);
    dot(...j,6,color);
    dot(...end,5,color);
    return end;
  }
  function trajectory(mode) {
    const pts=range(51).map(i=>[28+6*i,94-49*sin(pi*i/50)]);
    if(mode==='bc' || mode==='imitation') {
      path(pts,ink,2);
      const other=pts.map(([x,y],i)=>[x,y+46*(i/50)**2]);
      path(other,orange,2,[5,4]);
      dot(...other[step(51)],5,orange);
      text('demo',286,49);text('drift',291,126,orange);
      if(mode==='imitation') {
        const i=38;
        arrow(...other[i],...pts[i],blue,2.4);
        text('DAgger',210,88,blue);
      }
    } else {
      box(163,47,27,50,pale,gray,2);
      const a=pts.map(([x,y],i)=>[x,72-46*sin(pi*i/50)]);
      const b=a.map(([x,y])=>[x,144-y]);
      path(a,green,1.6,[4,4]);path(b,blue,1.6,[4,4]);
      const chosen=t<.5?a:b;
      path(chosen.slice(0,1+Math.floor((t*2%1)*50)),orange,3);
      dot(...chosen[Math.floor((t*2%1)*50)],5,orange);
      text('start',32,94,gray);text('goal',328,94,gray);
    }
  }
  c.save();
  c.clearRect(0,0,360,144);
  c.fillStyle='#fff';c.fillRect(0,0,360,144);
  c.lineCap='round';c.lineJoin='round';
  switch(id) {
    case 'ml':
      flow(['data','fθ(x)','prediction'],52);
      line(299,75,299,107,gray,1.6,[4,3]);
      path([[299,107],[180,107],[180,75]],orange,1.7,[4,3]);
      arrow(180,90,180,75,orange);
      text('loss ↓',240,121,orange);
      break;
    case 'supervised':
      for(let i=0;i<3;i++){
        tag(['x₁','x₂','x₃'][i],48,33+39*i,46,ink,step(3)===i,26);
        arrow(75,33+i*39,123,33+i*39);
        tag('y'+['₁','₂','₃'][i],150,33+i*39,43,orange,step(3)===i,26);
      }
      arrow(183,72,226,72);tag('fθ(x)',277,72,88,orange,true);
      text('label',150,14,orange,10);
      break;
    case 'unsupervised':
      points().forEach(([x,y],i)=>dot(x,y,4,t>.35?colors[i%3]:ink));
      if(t>.35) [76,179,282].forEach((x,i)=>dot(x,[54,87,49][i],34,'#ffffff00',colors[i]));
      text(t>.35?'3 clusters':'unlabeled data',180,128,gray);
      break;
    case 'rl':
      flow(['agent','action','world'],47,blue);
      path([[301,68],[301,107],[61,107],[61,82]],blue,1.7,[4,4]);
      arrow(61,96,61,71,blue);
      dot(301-240*t,107,5,blue);
      text('reward + state',180,91,blue);
      break;
    case 'workflow':
      flow(['goal','data','train','eval'],47,green);
      arrow(301,69,301,101,green);
      tag('deploy',301,116,75,green,t>.8,24);
      path([[256,116],[144,116],[144,69]],gray,1.5,[4,4]);
      text('iterate',203,102,gray);
      break;
    case 'split':
      [0,1,2].forEach(i=>{
        const width=[198,56,56][i], x=[22,224,284][i];
        box(x,46,width,43,colors[i]+(i===step(3)?'ff':'26'),colors[i]);
        text(['train','val','test'][i],x+width/2,68,i===step(3)?'white':colors[i]);
        text(['70%','15%','15%'][i],x+width/2,106,colors[i]);
      });
      text('dataset',180,21,gray);
      break;
    case 'loss':
      axes();
      line(58,96,300,32);
      for(const x of [76,136,200,258]){
        const y=96-(x-58)*64/242;
        const a=y+(x===136?31:-19)*pulse;
        line(x,y,x,a,orange,2,[4,3]);dot(x,a,5,orange);
        if(x===136) text('error',167,a+8,orange);
      }
      text('ŷ',307,26,ink);text('y',24,20,gray);
      break;
    case 'slope':
      axes();
      curve(x=>105-.003*(x-168)**2,42,334,ink);
      {const x=110+125*u,y=105-.003*(x-168)**2,d=-.006*(x-168);
        line(x-65,y-65*d,x+65,y+65*d,blue,2,[4,3]);
        dot(x,y,5,orange);text('slope '+(-d).toFixed(2),178,20,blue);}
      break;
    case 'generalize':
      axes();
      curve(x=>38+67*(1-Math.exp(-(x-38)/65)),38,322,blue);
      curve(x=>75-.0013*(x-194)**2,38,322,orange);
      line(194,38,194,115,gray,1,[3,3]);
      dot(194,75,4,orange);
      {const x=38+284*u;
        dot(x,38+67*(1-Math.exp(-(x-38)/65)),4,blue);
        dot(x,75-.0013*(x-194)**2,4,orange);}
      text('val',313,42,orange);text('train',302,90,blue);
      text('stop',194,24,green);
      break;
    case 'gd':case 'sgd':case 'batch':case 'momentum':case 'nag':case 'rmsprop':case 'adam':case 'adamw':
      optimizer();break;
    case 'schedule': {
      axes();
      const fn=[p=>(1+cos(pi*p))/2,p=>p<.2?p*5:(1+cos(pi*(p-.2)/.8))/2,p=>.55**Math.floor(4*p),p=>Math.exp(-4*p)][option];
      curve(x=>112-81*fn((x-40)/282),40,322,blue);
      dot(40+282*u,112-81*fn(u),5,orange);
      text('η',23,22,gray);text('epoch',301,131,gray);
      text(variants.schedule[option],218,21,blue);break;
    }
    case 'landscape':
      for(let i=1;i<=5;i++){
        c.beginPath();c.ellipse(180,72,27*i,10*i,-.24,0,2*pi);c.strokeStyle=gray;c.lineWidth=1;c.stroke();
      }
      for(let i=0;i<step(12);i++) line(180+110*.8**i,72+23*(-.9)**i,180+110*.8**(i+1),72+23*(-.9)**(i+1),orange,2);
      dot(180+110*.8**step(12),72+23*(-.9)**step(12),5,orange);
      dot(180,72,3,ink);
      break;
    case 'kmeans':case 'kpp':case 'dbscan':cluster();break;
    case 'pca':
      line(38,112,323,29,blue,2);
      text('PC 1',310,16,blue);
      range(21).forEach(i=>{
        const x=60+i*11.8,y=112-(x-38)*83/285,d=sin(i*2.8)*23;
        line(x,y+d,x,y,gray,1,[2,3]);dot(x,y+d*(1-u),3.8,orange);
      });
      break;
    case 'tsne':case 'umap':
      for(let i=0;i<24;i++){
        const pos=j=>[lerp(56+(j%8)*34,74+(j%3)*103+cos(j*2)*25,u),lerp(32+Math.floor(j/8)*33,66+sin(j*2)*26,u)];
        if(id==='umap'&&i>=3) line(...pos(i),...pos(i-3),gray,1);
        dot(...pos(i),4,colors[i%3]);
      }
      text(id==='umap'?'neighbor graph':'local neighbors',180,125,gray);
      break;
    case 'linear':
      axes();
      line(48,103,311,26+32*(1-u),blue,2.5);
      for(let i=0;i<8;i++){
        let x=60+i*33,y=100-i*9+sin(i*3.6)*13;
        line(x,y,x,103-(x-48)*(77-32*(1-u))/263,gray,1,[3,3]);dot(x,y,4,ink);
      }
      text('ŷ = wx + b',138,21,blue);break;
    case 'logistic':
      axes();
      curve(x=>110-78/(1+Math.exp(-(x-181)/24)),41,324,orange);
      line(38,71,181,71,gray,1,[3,3]);line(181,71,181,115,gray,1,[3,3]);
      dot(40+283*u,110-78/(1+Math.exp(-(40+283*u-181)/24)),5,orange);
      text('0.5',20,71,gray);text('1',22,32,gray);text('0',22,110,gray);
      break;
    case 'perceptron':case 'svm':
      for(let i=0;i<9;i++){
        dot(74+cos(i*3)*24+i*4,50+i*7,4,blue);
        dot(261+cos(i*3)*24+i*5,28+i*7,4,orange);
      }
      if(id==='svm'){
        for(const x of [138,222]){line(x,13,x,128,gray,1.5,[5,4]);dot(x,x===138?92:35,8,'white',x===138?blue:orange);}
        dot(180,15+111*u,4,green);
        arrow(179,65,139,65,gray);arrow(181,65,221,65,gray);
        text('margin',180,137,gray,10);
      }
      line(180,14,180+(id==='svm'?0:80*(1-u)),128,ink,2);
      break;
    case 'tree':tree(180,28,1.65,step(2)?1:-1);text('x < 5?',180,12);break;
    case 'forest':case 'extra':case 'boost':
      for(let i=0;i<3;i++){
        tree(65+115*i,19,1.05,id==='extra'?sin(i*7+step(5)*12)>0?1:-1:step(3)===i?1:-1);
        arrow(65+115*i,81,65+115*i,101,gray);
        const answer=id==='extra'?'x < '+(2+(step(5)*7+i*3)%9):id==='boost'?['+0.4','+0.2','−0.1'][i]:i===1?'B':'A';
        text(answer,65+115*i,116,colors[i===1?0:1]);
      }
      text(id==='extra'?'random splits':id==='boost'?'sum = 0.5':'vote → A',180,136,green,11);break;
    case 'mlp':case 'backprop':case 'dropout':network();break;
    case 'forward':flow(['x','Wx + b','φ(z)','ŷ'],62,blue);text('input → hidden → output',180,112,gray);break;
    case 'vanishing':
      for(let i=0;i<6;i++){
        const x=31+59*i;
        if(i<5) arrow(x+41,61,x+15,61,gray);
        dot(x,61,Math.max(2,17*.45**(5-i)),i>=5-step(6)?orange:gray);
        text(i===5?'1':(.2**(5-i)).toFixed(5).replace(/0+$/,''),x,107,ink,10);
      }
      text('← gradient × 0.2',180,20,orange);break;
    case 'activation': {
      const sigmoid=x=>1/(1+Math.exp(-x));
      const fn=[x=>Math.max(0,x),x=>x*sigmoid(1.702*x),x=>x*sigmoid(x),sigmoid,Math.tanh][option];
      axes(180,85,329,12);line(33,85,180,85,gray,1);
      const y=x=>85-20*fn((x-180)/42);
      curve(y,42,318,blue);curve(x=>85-20*(y(x-1)-y(x+1))*1.05,42,318,orange,1.7,[4,4]);
      const x=42+276*u;dot(x,y(x),5,blue);
      text(variants.activation[option],80,22,blue);text('f′(x)',280,125,orange);break;
    }
    case 'softmax': {
      const logits=[1,3,2,0],total=logits.reduce((a,b)=>a+Math.exp(b),0);
      bars(logits.map(x=>x/3),29,110,112,76,gray);
      arrow(156,72,202,72);
      bars(logits.map(x=>Math.exp(x)/total*u),219,110,112,115,blue);
      text('logits',85,127,gray);text(u===1?'Σ p = 1':'softmax',275,127,blue);break;
    }
    case 'regular':
      axes(178,76,315,10);line(49,76,178,76,gray);line(178,76,178,131,gray);
      if(option===0) path([[178,28],[226,76],[178,124],[130,76],[178,28]],orange,2);
      else dot(178,76,48,'#ffffff00',blue);
      dot(250,37,14+23*pulse,'#ffffff00',gray);
      text(option?'L2':'L1',76,35,option?blue:orange);break;
    case 'norm':
      grid(87,21,4,6,26,(i,j)=>(option?i===step(4):j===step(6))?blue:pale);
      text(option?'row':'column',291,72,blue);
      text('features',161,133,gray);text('batch',42,72,gray);break;
    case 'cnn': {
      const a=step(9)%3,b=Math.floor(step(9)/3);
      grid(40,18,5,5,22,(i,j)=>j>1?'#b2c4ef':pale);
      box(39+22*a,17+22*b,66,66,'#ffffff00',orange,2);
      arrow(169,72,209,72,orange);
      grid(225,27,3,3,32,(i,j)=>i*3+j>step(9)?pale:j===2?'#dde8ff':blue);
      text('3 × 3',190,49,orange,11);break;
    }
    case 'rnn':
      for(let i=0;i<4;i++){
        const x=51+86*i;
        tag('h'+['₁','₂','₃','₄'][i],x,59,48,blue,i===step(4));
        if(i<3) arrow(x+25,59,x+61,59);
        arrow(x,101,x,79,gray);text('x'+['₁','₂','₃','₄'][i],x,116);
      }
      text('state →',180,20,blue);break;
    case 'token':
      text('A robot learns',180,24,ink,16);
      ['A','robot','learn','s'].forEach((s,i)=>{
        const x=51+86*i;tag(s,x,66,72,blue,i===step(4));
        arrow(x,85,x,105,gray);text([32,147,615,24][i],x,121,gray);
      });break;
    case 'embedding':
      tag('robot',57,68,72,blue,true);arrow(98,68,135,68);
      grid(146,19,4,5,26,(i,j)=>i===1?blue:pale);
      text('0.2   −0.1   0.5   0.6   0.9',209,134,blue,11);
      dot(157+step(5)*26,57,5,'white');break;
    case 'attention':case 'multi':case 'flash': {
      const n=5,h=step(3),row=step(n),temp=[1,.4,2][option];
      const weights=range(n).map(i=>range(n).map(j=>Math.exp(((i===j?1:0)+cos(i*1.6-j*2+(id==='multi'?h:0)))/temp)));
      grid(46,15,n,n,23,(i,j)=>blue+Math.floor(255*weights[i][j]/weights[i].reduce((a,b)=>a+b)).toString(16).padStart(2,'0'));
      if(id==='flash'){
        box(45+step(5)*23,14+step(3)*46,23,23,'#ffffff00',orange,2);
        arrow(171,71,202,71);tag('tile',245,71,68,orange,true);
        text('SRAM',245,106,gray);
      } else {
        box(45,14+row*23,115,23,'#ffffff00',orange,2);
        arrow(168,71,194,71);bars(weights[row].map(x=>x/weights[row].reduce((a,b)=>a+b)),207,106,112,84,orange);
        text(id==='attention'?'QKᵀ / √d':'head '+(h+1),265,20,blue);
        text('weights',263,126,gray);
      }
      break;
    }
    case 'gqa':
      for(let i=0;i<8;i++){
        const x=33+42*i, k=i<4?96:264;
        line(x,52,k,94,i===step(8)?orange:gray,1.5);
        tag('Q'+(i+1),x,35,34,blue,i===step(8),26);
      }
      tag('KV 1',96,108,68,orange,step(8)<4);tag('KV 2',264,108,68,orange,step(8)>=4);break;
    case 'transformer':case 'residual':
      if(id==='transformer'){
        flow(['LN','MHA','LN','FFN'],76,blue);
        for(const x of [25,198]){
          path([[x,55],[x,24],[x+127,24],[x+127,50]],orange,1.6);
          dot(x+127,50,9,'white',orange);text('+',x+127,50,orange,16);
        }
        text('attention',95,118,gray);text('feed-forward',263,118,gray);
      }else{
        flow(['x','F(x)','x + F(x)'],74,blue);
        path([[61,54],[61,24],[299,24],[299,54]],orange,2);
        dot(lerp(61,299,t),24,5,orange);text('skip',180,12,orange);
      }
      break;
    case 'position':
      axes();
      for(let i=0;i<3;i++) curve(x=>70+32*sin((x-38)*(.018+i*.016)),38,322,colors[i],1.9);
      line(38+280*u,25,38+280*u,114,gray,1.5,[4,3]);text('position',274,130,gray);break;
    case 'rope':
      for(const x of [100,260]){
        dot(x,69,48,'#ffffff00',pale);
        line(x-53,69,x+53,69,gray,1);line(x,16,x,122,gray,1);
        const a=t*2*pi+(x===100?0:1.2);
        arrow(x,69,x+45*cos(a),69-45*sin(a),orange,2.6);
        text(x===100?'Qₘ':'Kₙ',x,134,blue);
      }
      text('Δθ',180,70,gray);break;
    case 'causal':case 'llm':
      for(let i=0;i<7;i++) tag(id==='causal'?['the','arm','can','pick','up','a','cup'][i]:String(i+1),36+i*48,74,42,blue,i<=step(7)&&(id==='causal'||!option||i>=step(7)-2),29);
      text(id==='causal'?'next token':option?'window = 3':'full context',180,24,gray);
      arrow(36+48*step(7),111,36+48*step(7),95,orange);
      break;
    case 'swiglu':
      tag('x',40,69,42,ink);arrow(65,60,120,37);arrow(65,79,120,102);
      tag('SiLU(xW₁)',176,36,100,blue,step(3)===0);
      tag('xW₂',176,102,100,blue,step(3)===1);
      arrow(230,36,281,61);arrow(230,102,281,78);
      dot(300,69,18,step(3)===2?orange:'white',orange);text('×',300,69,step(3)===2?'white':orange,18);break;
    case 'moe':
      tag('token',51,70,64,ink);arrow(86,70,110,70);
      tag('router',148,70,68,blue,true);
      for(let i=0;i<4;i++){
        const select=i===step(4)||i===(step(4)+1)%4;
        line(183,70,250,27+30*i,select?orange:pale,2);
        tag('E'+(i+1),283,27+30*i,62,select?orange:gray,select,24);
      }break;
    case 'vae':
      tag('encoder',54,66,78,blue);arrow(96,66,115,66);
      curve(x=>102-65*Math.exp(-((x-180)**2)/1200),118,242,orange);
      line(118,103,242,103,gray,1);
      dot(180+27*sin(2*pi*t),103,5,orange);
      arrow(245,66,262,66);tag('decoder',307,66,78,blue,true);
      text('z ~ N(μ, σ²)',180,123,orange);break;
    case 'gan':
      tag('noise',42,45,54,ink);arrow(71,45,101,45);
      tag('G',135,45,64,blue,step(2)===0);
      arrow(168,45,228,45);
      tag('D',263,45,64,orange,step(2)===1);
      arrow(295,45,328,45);text('?',340,45,ink,18);
      tag('real',263,112,61,ink);arrow(263,94,263,66);
      path([[228,66],[228,105],[135,105]],gray,1.5,[4,3]);arrow(135,105,135,64,gray);
      text('feedback',180,122,gray,10);break;
    case 'ddpm':case 'ddim': {
      for(let i=0;i<3;i++){
        const x=63+i*117;
        const progress = i===1 ? u : i/2;
        const clean = option ? 1-progress : progress;
        const f = id==='ddim' ? Math.floor(clean*4)/4 : clean;
        box(x-42,23,84,84,i===1?'#f8f9fc':'white',i===2?orange:ink);
        for(let j=0;j<26;j++){
          const a=2*pi*j/26;
          const endX=26*cos(a),endY=26*sin(a);
          const noiseX=32*sin(j*4.9+1)*cos(j*1.9), noiseY=34*cos(j*5.84);
          dot(x+lerp(noiseX,endX,f),65+lerp(noiseY,endY,f),2.5,i===2?orange:ink);
        }
        if(i<2) arrow(x+46,65,x+70,65,gray);
        const labels=option?['data','add noise','noise']:['noise',id==='ddim'?'skip steps':'denoise','sample'];
        text(labels[i],x,125,i===2?orange:gray,11);
      }break;
    }
    case 'stable':
      flow(['text','latent','decoder','image'],74,green);
      tag('noise',140,22,64,gray);arrow(140,39,140,54,gray);
      text('conditioned denoising',180,119,gray);break;
    case 'flow':case 'flowRobot':case 'rectified':
      dot(65,71,47,'#fff',gray);
      for(let i=0;i<7;i++){
        const x=49+22*cos(i*4),y=36+12*i,X=291+15*cos(i*.8),Y=35+12*i;
        const bend=id==='rectified'?24*(1-u)*sin(i*2):0;
        curve(z=>lerp(y,Y,(z-x)/(X-x))+bend*sin(pi*(z-x)/(X-x)),x,X,orange,1.7);
        dot(lerp(x,X,u),lerp(y,Y,u)+bend*sin(pi*u),4,orange);
        dot(X,Y,3,ink);
      }
      text('noise',65,131,gray);text(id==='flowRobot'?'actions':'data',295,131,gray);
      text('v(x,t)',181,18,orange);break;
    case 'consistency':
      for(let i=0;i<4;i++){
        const x=48+i*55,y=38+20*sin(i*1.5);
        dot(x,y,6,colors[i]);
        arrow(x,y+9,276,97,colors[i],1.5);
        if(i===step(4)) dot(lerp(x,276,t*4%1),lerp(y+9,97,t*4%1),5,colors[i]);
      }
      tag('x₀',304,98,42,green,true);text('same target',141,126,gray);break;
    case 'normalflow':
      for(let i=0;i<5;i++) for(let j=0;j<5;j++){
        const a=i-2,b=j-2;
        dot(66+a*17,68+b*17,3.5,blue);
        dot(272+a*18+12*u*sin(b),68+b*18+u*20*cos(a*1.5),3.5,orange);
      }
      arrow(138,55,201,55);arrow(201,87,138,87,gray);
      text('f',169,40);text('f⁻¹',169,103,gray);break;
    case 'compare':
      ['VAE','GAN','DDPM','Flow'].forEach((name,i)=>{
        text(name,51,30+i*28,ink,12);
        const n=[1,1,10,5][i];
        for(let j=0;j<n;j++) box(97+j*23,20+i*28,18,19,j<=step(n)?colors[i]:pale,null,3);
        if(n===1) text('1 pass',165,30+i*28,gray,11);
      });break;
    case 'imitation':case 'bc':case 'policy':trajectory(id);break;
    case 'chunking':
      for(let row=0;row<3;row++) {
        const y=26+33*row;
        text('t+'+2*row,30,y+12,ink);
        for(let i=0;i<4;i++) {
          const x=64+35*(2*row+i);
          box(x,y,31,24,i<2?orange:pale,null,3);
          if(i<2 && step(6)===2*row+i) dot(x+15,y+12,5,'white');
        }
      }
      text('execute 2 / predict 4',180,130,gray);break;
    case 'act':
      for(let row=0;row<2;row++) {
        text(row?'t+2':'t',30,38+row*36);
        for(let i=0;i<4;i++) {
          const x=65+40*(i+2*row);
          box(x,23+36*row,34,29,2*row+i===2+step(2)?orange:pale,null,3);
        }
      }
      text('weighted average',181,113,orange);break;
    case 'vla':
      tag('camera',51,42,74,ink);tag('“pick up”',51,99,82,ink);
      arrow(95,42,125,62);arrow(95,99,125,77);
      tag('VLM',167,69,75,orange,step(2)===0);
      arrow(210,69,240,69);tag('action',289,69,87,orange,step(2)===1);
      text('motor command',283,108,gray,11);break;
    case 'teleop':
      arm(1.04+.23*sin(t*2*pi),.25*pulse,36,111,orange);
      arm(1.04+.23*sin(t*2*pi),.25*pulse,213,111,orange);
      arrow(140,65,187,65,orange);text('mirror',165,48,orange,11);
      text('leader',70,132,gray);text('follower',244,132,gray);break;
    case 'ppo':
      grid(23,33,3,4,25,(i,j)=>(i*4+j+step(12))%4===0?blue:'#d5e2ff');
      arrow(125,69,153,69);tag('policy',197,69,77,blue,true);
      arrow(238,69,263,69);tag('clip',301,69,66,ink);
      text('1 ± '+[.2,.1,.3][option],301,108,blue);text('parallel sim',71,124,gray,11);break;
    case 'reward':
      ['+ speed','+ balance','− energy','− falls'].forEach((s,i)=>{
        text(s,31,26+30*i,i<2?green:orange,12,'left');
        line(122,26+30*i,177,70,step(4)===i?blue:gray,1.5);
      });
      dot(194,70,17,'white',blue);text('Σ',194,70,blue,17);
      arrow(215,70,248,70);tag('reward',289,70,74,blue,true);break;
    case 'domain':
      ['friction','mass','light','latency'].forEach((s,i)=>{
        text(s,21,26+30*i,ink,12,'left');
        line(112,26+30*i,329,26+30*i,pale,5);
        dot(222+93*cos(i*4+step(6)*2.23),26+30*i,7,blue);
      });break;
    case 'sim':
      tag('simulation',78,53,113,blue,step(2)===0,52);
      arrow(143,54,217,54);tag('real robot',281,53,110,ink,step(2)===1,52);
      line(125,103,235,103,orange,2);line(125,97,125,109,orange);line(235,97,235,109,orange);
      text('reality gap',180,123,orange);break;
    case 'world':
      tag('state',51,39,70,ink);tag('action',51,100,70,ink);
      arrow(89,39,122,57);arrow(89,100,122,79);
      tag('model',166,68,78,blue,true);
      arrow(210,68,242,68);tag('next state',292,68,94,blue,step(2)===1);
      path([[292,88],[292,120],[166,120]],blue,1.5,[4,3]);arrow(166,120,166,90,blue);break;
    case 'pid':
      text('target',38,58,ink,11);arrow(63,58,81,58);dot(95,58,12,'white',green);text('Σ',95,58,green,15);
      for(let i=0;i<3;i++) {
        tag(['P · e','I · ∫e','D · de/dt'][i],180,26+32*i,83,green,i===step(3),24);
        line(108,58,137,26+32*i,gray,1.3);line(223,26+32*i,254,58,gray,1.3);
      }
      tag('motor',293,58,73,green,true);path([[293,78],[293,119],[95,119],[95,75]],gray,1.5,[4,3]);
      dot(293-198*t,119,5,green);text('feedback',188,135,gray,10);break;
    case 'dof':
      for(let i=0;i<3;i++) {
        const a=-pi/2+i*2*pi/3;
        arrow(93,70,93+52*cos(a),70+52*sin(a),colors[i],2.5);
        text('xyz'[i],93+64*cos(a),70+64*sin(a),colors[i]);
        const points=range(32).map(j=>{
          const angle=2*pi*j/32+2*pi*t;
          return [256+44*cos(angle)*cos(a)-16*sin(angle)*sin(a),
                  70+44*cos(angle)*sin(a)+16*sin(angle)*cos(a)];
        });
        path(points,colors[i],2);
        arrow(...points[28],...points[31],colors[i],2);
      }
      text('roll · pitch · yaw',258,132,ink);break;
    case 'ik':{
      const target=[197,42];
      const elbow=step(2)?[197,112]:[87,42];
      path([[87,112],step(2)?[87,42]:[197,112],target],gray,3,[5,4]);
      path([[87,112],elbow,target],ink,5);
      dot(87,112,6,green);dot(...elbow,6,green);dot(...target,6,orange);
      text('target (x,y)',272,42,orange);text('θ₁, θ₂',267,104,green);break;
    }
    case 'jacobian':{
      const a=.32+.24*pulse,b=.32-.42*pulse;
      const [x,y]=arm(a,b,54,112,green);
      const vx=-24*sin(a)-24*sin(b),vy=-24*cos(a)-24*cos(b);
      arrow(x,y,x+vx,y+vy,orange,2.6);
      arrow(x,y,x-12*sin(b),y-12*cos(b),blue);
      arrow(x-12*sin(b),y-12*cos(b),x+vx,y+vy,blue);
      text('v = J(q) q̇',267,46,orange,16);
      text('τ = Jᵀ F',267,93,green,15);break;
    }
    case 'impedance':{
      const x=220-76*pulse;
      line(42,22,42,120,ink,3);
      line(245,22,245,120,gray,1.5,[4,4]);
      path(range(19).map(i=>[42+(x-42)*i/18,49+(i===0||i===18?0:i%2?9:-9)]),green,2);
      line(42,93,x,93,ink);
      box(65,84,40,18,'white',green);
      box(x,38,50,66,pale,ink);
      text('M',x+25,72,ink,17);text('K',73,27,green);text('D',85,115,green);
      if(pulse>.01) {
        arrow(x+52+58*pulse,70,x+52,70,orange,2.6);
        text('F ext',x+85,49,orange);
      }
      break;
    }
    case 'urdf':
      tag('base',180,21,77,green,true,24);
      line(180,34,180,53);tag('link 1',180,65,77,green,step(3)===0,24);
      for(const x of [92,268]) {
        line(180,78,x,102,gray,2);
        tag(x===92?'link 2':'link 3',x,115,80,green,step(3)===(x===92?1:2),24);
      }
      text('joint',215,43,gray);break;
    case 'ros2':
      tag('camera',49,72,80,green,step(3)===0);
      arrow(92,72,110,72);tag('/image',161,72,90,blue,step(3)===1);
      ['vision','planner','logger'].forEach((name,i)=>{
        const y=27+45*i;
        arrow(209,72,251,y,gray);
        tag(name,303,y,90,green,step(3)===2);
      });break;
    case 'kalman':{
      const density=(mu,sigma)=>x=>117-1700/sigma*Math.exp(-.5*((x-mu)/sigma)**2);
      line(22,117,340,117,gray);
      curve(density(124,46),22,338,gray,2,[5,4]);
      curve(density(235,28),22,338,blue,2);
      if(step(2)) curve(density(205,24),22,338,green,2.6);
      text('prior',88,51,gray);text('sensor',290,47,blue);
      if(step(2)) text('update',176,23,green);
      break;
    }
    case 'fusion':
      axes(31,115,334,18);
      for(const [offset,col] of [[-18,gray],[18,blue],[-10.8,green]]) {
        const estimate=x=>72-13*sin(x/36)+offset;
        curve(estimate,32,320,col,col===green?3:1.7);
        const x=32+288*u;
        dot(x,estimate(x),4,col);
      }
      text('sensor 1',83,20,gray);text('fusion',180,20,green);text('sensor 2',277,20,blue);break;
    case 'rrt':{
      const points=[[38,112],[71,100],[102,72],[133,44],[168,23],[211,26],[251,47],[287,41],[323,30]];
      const branches=[[1,65,67],[2,79,35],[2,131,86],[3,105,26],[4,155,46],[5,235,17],[6,247,87],[7,303,74]];
      box(151,52,69,70,pale,gray);
      const explored=Math.min(8,step(16));
      for(let i=1;i<=explored;i++) {
        line(...points[i-1],...points[i],gray);
        const [parent,x,y]=branches[i-1];
        line(...points[parent],x,y,gray);dot(x,y,3,gray);
        dot(...points[i],3,gray);
      }
      if(explored===8) path(points,green,3);
      dot(...points[0],5,ink);dot(...points[8],6,green);
      text('start',40,132);text('goal',320,13,green);break;
    }
    case 'mpc':
      axes(26,118,332,16);line(28,94,149,72,ink,2);
      line(149,19,149,118,gray,1,[4,4]);
      for(const i of [-1,0,1]) curve(x=>72+(i*33-9)*sin((x-149)/178*pi/2),149,318,i===0?green:gray,2,[5,4]);
      dot(149+32*u,72-9*sin(32*u/178*pi/2),5,green);
      text('now',123,23,gray);text('first step',222,33,green);text('horizon',257,132,gray);break;
    case 'slam':{
      const x=60+240*u,y=80+10*sin(x/38);
      for(let i=0;i<22;i++) if(29+i*14<x+48){
        dot(29+i*14,17,2.7,gray);dot(29+i*14,121,2.7,gray);
      }
      curve(z=>80+10*sin(z/38),60,x,green,1.7,[4,4]);
      for(let i=-2;i<=2;i++) line(x,y,x+15*i,i<0?121:17,'#8fcbb0',1.2);
      path([[x-9,y-8],[x+10,y],[x-9,y+8],[x-9,y-8]],green,3);
      text('map',180,37,gray);break;
    }
    default:throw new Error('Missing scene: '+id);
  }
  c.restore();
}

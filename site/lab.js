const byId = id => document.getElementById(id);
function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (className) node.className = className;
  return node;
}
let current = labs[0];
let values = {};
const answers = new Map();

function graph(chart) {
  const canvas = element('canvas');
  canvas.setAttribute('role','img');
  canvas.setAttribute('aria-label',chart.title);
  function draw() {
    const width = canvas.clientWidth, height = canvas.clientHeight;
    if (!width || !height) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = width*dpr;
    canvas.height = height*dpr;
    const c = canvas.getContext('2d');
    c.scale(dpr,dpr);
    const [lo,hi,bottom,top] = chart.bounds;
    const px = x => 49 + (x-lo)/(hi-lo)*(width-72);
    const py = y => height-39 - (y-bottom)/(top-bottom)*(height-66);
    c.font = '12px system-ui, sans-serif';
    c.textAlign = 'center';
    c.fillStyle = '#555b68';
    c.fillText(chart.x,width/2,height-5);
    c.fillText(chart.y,32,16);
    for(let i=0;i<=4;i++) {
      const x=lo+(hi-lo)*i/4, y=bottom+(top-bottom)*i/4;
      c.fillStyle='#e3e6eb';
      c.fillRect(px(lo),py(y),px(hi)-px(lo),1);
      c.fillStyle='#555b68';
      c.textAlign='right';
      c.fillText(fmt(y,2),px(lo)-6,py(y)+4);
      c.textAlign='center';
      c.fillText(fmt(x,2),px(x),height-21);
    }
    for(const series of chart.plot) {
      c.strokeStyle=series.color;
      c.fillStyle=series.color;
      c.lineWidth=2.4;
      c.lineJoin='round';
      if (!series.dots && series.points.length>1) {
        c.beginPath();
        for (const [x,y] of series.points) c.lineTo(px(x),py(y));
        c.stroke();
      }
      if(series.dots || series.points.length===1) {
        for(const [x,y] of series.points) {
          c.beginPath();
          c.arc(px(x),py(y),5,0,Math.PI*2);
          c.fill();
        }
      }
    }
  }
  requestAnimationFrame(draw);
  canvas.redraw = draw;
  return canvas;
}
function bars(rows) {
  const body=element('div',null,'body bars');
  const min=Math.min(0,...rows.map(r=>r.value)),max=Math.max(0,...rows.map(r=>r.value));
  const span=max-min || 1;
  for(const row of rows) {
    const track=element('div',null,'track'), fill=element('span');
    fill.style.left=(Math.min(0,row.value)-min)/span*100+'%';
    fill.style.width=Math.abs(row.value)/span*100+'%';
    fill.style.backgroundColor=row.color;
    track.append(fill);
    body.append(element('span',row.label),track,element('span',row.display));
  }
  return body;
}
function table(chart) {
  const body=element('div',null,'body'), grid=element('table');
  const rows = chart.matrix ? [['실제 ↓ / 예측 →','양성','음성'],['양성',...chart.matrix[0]],['음성',...chart.matrix[1]]] : chart.table;
  if (chart.matrix) grid.className='matrix';
  rows.forEach((row,i)=>{
    const tr=element('tr');
    row.forEach((value,j)=>{
      const heading=!i || (chart.matrix && !j);
      const cell=element(heading?'th':'td',value);
      if (chart.matrix && !heading) {
        cell.className=i===j?'ok':'err';
        cell.textContent=[['TP','FN'],['FP','TN']][i-1][j-1]+' '+value;
      }
      tr.append(cell);
    });
    grid.append(tr);
  });
  body.append(grid);
  return body;
}
function timeline(chart) {
  const body=element('div',null,'body'), grid=element('div',null,'timeline');
  grid.style.gridTemplateColumns='40px repeat('+chart.step+',minmax(20px,1fr))';
  grid.append(element('b','단계'));
  for(let i=0;i<chart.step;i++) grid.append(element('b',i+1));
  chart.timeline.forEach((row,i)=>{
    grid.append(element('b','요청 '+(i+1)));
    for(let j=0;j<chart.step;j++) grid.append(element('span',row[j]||'·',row[j]));
  });
  body.append(grid);
  return body;
}
function visualize(chart) {
  const panel=element('section',null,'visual');
  panel.append(element('h3',chart.title));
  if(chart.timeline || chart.table) panel.classList.add('wide');
  if(chart.plot) panel.append(graph(chart));
  else if(chart.bars) panel.append(bars(chart.bars));
  else if(chart.timeline) panel.append(timeline(chart));
  else panel.append(table(chart));
  return panel;
}
function update() {
  const result=current.compute(values);
  byId('metrics').replaceChildren(...result.metrics.map(([name,value])=>{
    const item=element('div');
    item.append(element('span',name),element('strong',value));
    return item;
  }));
  byId('charts').replaceChildren(...result.charts.map(visualize));
  byId('equation').textContent=result.formula;
  byId('insight').textContent=result.insight;
}
function reset() {
  values={};
  const controls=byId('controls');
  controls.replaceChildren();
  for(const config of current.controls) {
    const label=element('label',config.label);
    const input=element(config.choices?'select':'input');
    const value=element('output');
    if(config.choices) {
      for (const choice of config.choices) input.add(new Option(choice,choice));
    } else {
      input.type='range';
      input.min=config.min;
      input.max=config.max;
      input.step=config.step;
      label.append(value);
    }
    input.value=config.value;
    values[config.key]=config.value;
    value.textContent=config.value+(config.unit||'');
    input.oninput=()=>{
      values[config.key]=typeof config.value==='number'?Number(input.value):input.value;
      value.textContent=input.value+(config.unit||'');
      update();
    };
    label.append(input);
    controls.append(label);
  }
  update();
}
function practice() {
  current=labs.find(lab=>lab.id===byId('topic').value) || labs[0];
  const row=questions.find(q=>q[0]===current.id);
  byId('questions').replaceChildren();
  byId('back').href='#'+current.id;
  ['개념 질문','직접 계산','꼬리 질문'].forEach((title,i)=>{
    const panel=element('article',null,'question'), body=element('div',null,'body');
    const input=element('textarea'), answer=element('details');
    const key='robot-everything:interview:'+current.id+':'+i;
    input.rows=3;
    input.setAttribute('aria-label',title+' 답변');
    input.placeholder='내 답변';
    try {input.value=localStorage.getItem(key)||'';} catch {}
    if(answers.has(key)) input.value=answers.get(key);
    input.oninput=()=>{
      answers.set(key,input.value);
      try {localStorage.setItem(key,input.value);} catch {}
    };
    answer.append(element('summary','해설 보기'),element('p',row[2*i+2]));
    body.append(element('p',row[2*i+1]),input,answer);
    panel.append(element('h3',title),body);
    byId('questions').append(panel);
  });
}
function navigate() {
  const id=location.hash.slice(1);
  const interview=id==='interview';
  byId('experiment').hidden=interview;
  byId('interview').hidden=!interview;
  if(!interview) current=labs.find(lab=>lab.id===id)||labs[0];
  for(const link of byId('modules').children) {
    if(link.hash==='#'+(interview?'interview':current.id)) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  if(interview) {
    byId('topic').value=current.id;
    practice();
    return;
  }
  byId('moduleTitle').textContent=current.name;
  byId('desc').textContent=current.summary;
  byId('reference').href=current.source;
  reset();
}
for(const lab of labs) byId('topic').add(new Option(lab.name,lab.id));
byId('topic').onchange=practice;
byId('next').onclick=()=>{
  byId('topic').selectedIndex=(byId('topic').selectedIndex+1)%labs.length;
  practice();
  byId('interview').scrollIntoView({block:'start'});
};
byId('controls').hidden=false;
byId('reset').hidden=false;
byId('reset').onclick=reset;
window.addEventListener('hashchange',navigate);
window.addEventListener('resize',()=>{
  for(const canvas of byId('charts').querySelectorAll('canvas')) canvas.redraw();
});
navigate();

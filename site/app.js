const find = id => document.getElementById(id);
const reader = find('reader');
const grid = find('cards');
const filterBar = find('filters');
const search = find('search');
const sectionBar = find('sections');
const speed = window.matchMedia?.('(prefers-reduced-motion: reduce)');
let section = 'ml', group = -1, active = null, option = 0;
let running = !speed?.matches, playing = running, clock = 0, detailTime = 0;
let last = performance.now(), frame;
const visible = new Set();
const cards = new Map();

function read(key) {
  try { return localStorage.getItem('study-ml:' + key) || ''; }
  catch { return ''; }
}
function persist(key, value) {
  try {
    localStorage.setItem('study-ml:' + key, value);
    return true;
  } catch { return false; }
}
const saved = new Set(read('saved').split(',').filter(Boolean));
const notes = new Map();
function tint(node, topic) {
  const index = colorGroup(topic);
  const [color, background] = palette[index];
  node.style.setProperty('--accent', color);
  node.style.setProperty('--tint', background);
}

function render(canvas, topic, time, choice=0) {
  const width = Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2));
  if (!width) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  if (canvas.width !== width) {
    canvas.width = width;
    canvas.height = Math.round(width * .4);
  }
  ctx.setTransform(width/360,0,0,width/360,0,0);
  drawTopic(ctx, topic.id, time, choice);
  if (!canvas.classList.contains('painted')) canvas.classList.add('painted');
}
function tick(now) {
  const delta = Math.max(0, Math.min(.1,(now-last)/1000));
  last = now;
  if (reader.open) {
    if (playing) detailTime += delta;
    render(find('scene'), active, detailTime, option);
  } else {
    if (running) clock += delta;
    for (const topic of visible) render(cards.get(topic).querySelector('canvas'),topic,clock);
  }
  frame = (reader.open ? playing : running) ? requestAnimationFrame(tick) : null;
}
function refresh() {
  cancelAnimationFrame(frame);
  last = performance.now();
  tick(last);
}
const observer = typeof IntersectionObserver === 'function' ? new IntersectionObserver(entries => {
  for (const entry of entries) {
    const topic = topics[Number(entry.target.dataset.index)];
    if (entry.isIntersecting) visible.add(topic);
    else visible.delete(topic);
  }
  refresh();
}) : null;
topics.forEach((topic,index)=>{
  const card = grid.children[index];
  card.querySelector('summary').onclick = event => {
    if (typeof reader.showModal !== 'function') return;
    event.preventDefault();
    show(topic);
  };
  cards.set(topic,card);
  if (observer) observer.observe(card);
  else visible.add(topic);
});

function filter() {
  const q = search.value.toLowerCase().trim().split(/\s+/);
  let count = 0;
  for (const topic of topics) {
    const inSection = section === 'saved' ? saved.has(topic.id) : (topic.group === 7) === (section === 'robot');
    const haystack = [topic.title,topic.summary,topic.category,topic.label,topic.explanation,topic.id].join(' ').toLowerCase();
    const match = inSection && (group === -1 || colorGroup(topic) === group) && q.every(word=>haystack.includes(word));
    cards.get(topic).hidden = !match;
    if (match) count++;
  }
  find('empty').hidden = count > 0;
  find('empty').textContent = section === 'saved' && !saved.size ? '카드를 열고 저장을 누르면 여기에 모입니다.' : '일치하는 개념이 없습니다.';
  for (const item of filterBar.children) item.setAttribute('aria-pressed', Number(item.dataset.group) === group);
}

function chooseSection(name) {
  section = name;
  group = -1;
  search.value = '';
  for (const item of sectionBar.querySelectorAll('[data-section]')) item.setAttribute('aria-pressed', item.dataset.section === name);
  find('heading').innerHTML = {ml:'Machine <mark>Learning</mark>', robot:'Robotics <mark>Techniques</mark>', saved:'저장한 <mark>개념</mark>'}[name];
  filterBar.replaceChildren();
  const rows = name==='ml' ? [['전체',-1], ...chapters.slice(0,7).map(([title],i)=>[title,i])] :
    name==='robot' ? [['전체',-1],['모방·시연',0],['강화학습·시뮬레이션',1],['로봇 시스템·제어',2]] : [];
  for (const [title,i] of rows) {
    const button = document.createElement('button');
    button.dataset.group = i;
    if (i>=0) {
      const dot = document.createElement('span');
      dot.className = 'swatch';
      dot.style.setProperty('--accent', palette[i][0]);
      button.append(dot);
    }
    button.append(title);
    button.onclick = () => {group = i;filter();};
    filterBar.append(button);
  }
  filter();
}
for (const item of sectionBar.querySelectorAll('[data-section]')) item.onclick = () => chooseSection(item.dataset.section);
search.oninput = filter;
function updateMotion() {
  const control = find('motion');
  const text = running ? '애니메이션 일시정지' : '애니메이션 재생';
  control.title = text;
  control.setAttribute('aria-label',text);
  control.firstElementChild.className = running ? 'pause' : 'resume';
  find('motionLabel').textContent = running ? '일시정지' : '재생';
  find('play').textContent = playing ? '일시정지' : '재생';
  refresh();
}
find('motion').onclick = () => { running = !running; updateMotion(); };
find('play').onclick = () => { playing = !playing; updateMotion(); };
find('replay').onclick = () => {detailTime = 0; refresh();};
find('variant').onchange = e => {option = e.target.selectedIndex;detailTime = 0;refresh();};
find('close').onclick = () => reader.close();
reader.onclick = e => {
  if (e.target !== reader) return;
  const rect = reader.getBoundingClientRect();
  if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) reader.close();
};
reader.onclose = () => {
  active = null;
  find('extra').replaceChildren();
  find('extra').hidden = true;
  filter();
  refresh();
};
function updateSave() {
  const selected = saved.has(active.id);
  find('save').setAttribute('aria-pressed',selected);
  find('save').textContent = selected ? '저장됨' : '저장';
}
find('save').onclick = () => {
  if (saved.has(active.id)) saved.delete(active.id);
  else saved.add(active.id);
  if (!persist('saved', [...saved].join(','))) find('status').textContent = '이 탭에서만 저장됩니다.';
  updateSave();
};
find('note').oninput = e => {
  notes.set(active.id,e.target.value);
  find('status').textContent = persist(active.id, e.target.value) ? '저장됨' : '이 탭에서만 저장됩니다.';
};
function show(topic) {
  active = topic;
  detailTime = 0;
  option = 0;
  playing = running;
  tint(reader,topic);
  find('topicTitle').textContent = topic.title;
  find('summary').textContent = topic.summary;
  const content = cards.get(topic).querySelector('.reading').cloneNode(true);
  content.querySelector('a').remove();
  find('lesson').replaceChildren(...content.childNodes);
  find('scene').setAttribute('aria-label',topic.summary);
  find('reference').href = topic.source;
  find('reference').textContent = robotReferences[topic.id] ? '참고 자료 ↗' :
    topic.group === 7 ? '로봇 학습 가이드 ↗' : '참고 챕터 ↗';
  const demo = find('demo');
  demo.hidden = !topic.demo;
  if (topic.demo) {
    const robot = topic.group === 7;
    demo.href = robot ? 'embodied-ai-visuals/animations/'+topic.demo+'_explainer.html' : 'https://liu-524.github.io/concept-canvas/concepts/'+topic.demo+'.html';
    demo.textContent = robot ? 'Embodied AI Visuals ↗' : 'Concept Canvas 보기';
    demo.onclick = robot ? null : event => {
      event.preventDefault();
      const extra = find('extra');
      extra.hidden = !extra.hidden;
      demo.textContent = extra.hidden ? 'Concept Canvas 보기' : 'Concept Canvas 접기';
      if (extra.hidden) {
        extra.replaceChildren();
        return;
      }
      const viewer = document.createElement('iframe');
      viewer.title = topic.title + ' · Concept Canvas';
      const engine = new URL('concept-canvas/engine.js',document.baseURI);
      viewer.srcdoc = '<style>body{margin:0}</style><div data-concept="'+topic.demo+'" data-max-w="420"></div><script src="'+engine.href+'"><\/script>';
      extra.append(viewer);
      extra.scrollIntoView({block:'nearest'});
    };
  }
  const paperLinks = {
    policy: 'diffusion-policy.html',
    chunking: 'index.html#act',
    bc: 'index.html#day-09-15',
    act: 'index.html#act',
    teleop: 'index.html#bidex',
    ppo: 'index.html#dppo',
    sim: 'index.html#day-09-29',
    world: 'index.html#day-10-06',
    mpc: 'index.html#tdmpc2'
  };
  const paper = find('paper');
  paper.hidden = !paperLinks[topic.id];
  if (!paper.hidden) paper.href = 'notes/' + paperLinks[topic.id];
  const select = find('variant');
  select.replaceChildren();
  for (const name of variants[topic.id] || []) select.add(new Option(name));
  select.hidden = !select.length;
  find('note').value = notes.get(topic.id) ?? read(topic.id);
  find('status').textContent = '';
  updateSave();
  reader.showModal();
  reader.scrollTop = 0;
  updateMotion();
}
find('gif').onclick = async () => {
  const button = find('gif');
  const topic = active;
  button.disabled = true;
  button.textContent = '만드는 중…';
  try {
    const file = await makeGif(topic.id,option);
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = topic.id + '.gif';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  } catch (error) {
    console.error(error);
    if(active === topic) find('status').textContent = 'GIF를 저장하지 못했습니다.';
  } finally {
    button.disabled = false;
    button.textContent = 'GIF 저장';
  }
};
window.addEventListener('resize',refresh);
document.fonts?.ready.then(refresh);
chooseSection(location.hash === '#robot' ? 'robot' : location.hash === '#saved' ? 'saved' : 'ml');
sectionBar.querySelector('.concept-links').hidden = false;
search.parentElement.hidden = false;
find('motion').hidden = false;
updateMotion();

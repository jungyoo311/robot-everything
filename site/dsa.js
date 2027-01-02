const {patterns, questions, pairs} = reviewData
const byId = Object.fromEntries(patterns.map(p => [p.id, p]))
const find = id => document.getElementById(id)
const buttons = document.querySelectorAll('[data-mode]')
const storageKey = 'robot-everything:dsa:v1'
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
const drafts = new Map()
let review = {}, missed = []
let queue = [], current, solved, answered, selected, targets
let stopAnimation = () => {}

function element(tag, text, className) {
  const node = document.createElement(tag)
  if (text !== undefined) node.textContent = text
  if (className) node.className = className
  return node
}

function storageError() {
  find('storage').textContent = '브라우저에 저장할 수 없어 이 탭에서만 기록을 유지합니다.'
}
try {
  const saved = JSON.parse(localStorage.getItem(storageKey))
  if (saved?.review && Array.isArray(saved.missed)) {
    review = saved.review
    missed = saved.missed.filter(id => questions.some(q => q.id === id))
  }
} catch {
  storageError()
}
function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({review, missed}))
  } catch {
    storageError()
  }
  showDue()
}
function dateKey(days = 0) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map(n => String(n).padStart(2, '0')).join('-')
}
function showDue() {
  const due = find('due')
  due.replaceChildren()
  if (missed.length) {
    const button = element('button', '틀린 신호 ' + missed.length + '개')
    button.onclick = () => {
      changeMode('quiz')
      startQuiz(questions.filter(q => missed.includes(q.id)))
    }
    due.append(button)
  }
  for (const pattern of patterns) {
    if (!review[pattern.id] || review[pattern.id].due > dateKey()) continue
    const button = element('button', pattern.name)
    button.onclick = () => practice(pattern.id)
    due.append(button)
  }
  if (!due.childElementCount) due.textContent = '오늘 예정된 복습이 없습니다.'
}
function changeMode(mode) {
  stopAnimation()
  for (const button of buttons) {
    const active = button.dataset.mode === mode
    button.setAttribute('aria-pressed', active)
    find(button.dataset.mode).hidden = !active
  }
}
for (const button of buttons) button.onclick = () => changeMode(button.dataset.mode)

function shuffle(items) {
  const result = items.slice()
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}
function startQuiz(items = questions) {
  queue = shuffle(items)
  targets = new Set(items.map(q => q.id))
  solved = new Set()
  answered = 0
  find('progress').textContent = '0 / ' + items.length
  nextQuestion()
}
function nextQuestion() {
  current = queue.shift()
  find('feedback').hidden = true
  find('next').hidden = true
  find('restart').hidden = Boolean(current)
  find('choices').hidden = !current
  if (!current) {
    find('question').textContent = '모든 문제를 맞혔습니다.'
    return
  }
  find('question').textContent = current.text
  for (const button of find('choices').children) {
    button.disabled = false
    button.className = ''
  }
  if (answered) find('question').focus()
}
function answer(choice) {
  const correct = choice === current.answer
  const name = byId[current.answer].name
  answered++
  for (const button of find('choices').children) {
    button.disabled = true
    if (button.dataset.id === current.answer) button.className = 'correct'
    else if (button.dataset.id === choice) button.className = 'incorrect'
  }
  if (correct) {
    if (targets.has(current.id)) solved.add(current.id)
    missed = missed.filter(id => id !== current.id)
  } else {
    if (!missed.includes(current.id)) missed.push(current.id)
    // Keep three intervening questions even when a mistake occurs at the end.
    const extra = shuffle(questions.filter(q => q !== current && !queue.slice(0, 3).includes(q)))
    while (queue.length < 3) queue.push(extra.pop())
    queue.splice(3, 0, current)
  }
  save()
  find('progress').textContent = solved.size + ' / ' + targets.size
  find('answer').textContent = (correct ? '정답 · ' : '정답은 ') + name
  find('reason').textContent = current.why
  const pair = pairs[current.pair]
  const contrasts = {
    stack: '일반 스택은 괄호 짝을, 단조 스택은 다음으로 큰 값의 위치를 찾는다.',
    binary: '선형 탐색과 구분하기 · 조건이 한 번만 바뀌는 경계를 찾을 수 있나?',
    list: '순환은 빠른 포인터와 느린 포인터로 찾고, 뒤집기는 다음 노드를 저장한 뒤 연결을 바꾼다.',
    intervals: '겹치는 구간을 합칠 때는 끝을 늘리고, 구간을 최대한 많이 남길 때는 끝이 빠른 것부터 고른다.'
  }
  find('pair').textContent = pair ? pair.join(' — ') : contrasts[current.answer]
  find('retry').textContent = correct ? '' : '세 문제를 더 푼 뒤 다시 나옵니다.'
  find('feedback').hidden = false
  find('next').textContent = queue.length ? '다음 문제' : '결과 보기'
  find('next').hidden = false
  find('next').focus()
}
for (const p of patterns) {
  const button = element('button', p.name)
  button.dataset.id = p.id
  button.onclick = () => answer(p.id)
  find('choices').append(button)
  find('pattern').add(new Option(p.name, p.id))
}
find('next').onclick = nextQuestion
find('restart').onclick = () => startQuiz()

function practice(id) {
  changeMode('write')
  find('pattern').value = id
  selected = byId[id]
  find('outline').textContent = selected.outline
  find('draft').value = drafts.get(id) || ''
  hideComparison()
  find('draft').focus()
}
function hideComparison() {
  find('solution').hidden = true
  find('grade').hidden = true
  const saved = review[selected.id]
  find('assessment').textContent = saved ? (saved.grade === 'known' ? '외움' : '다시') + ' · 다음 복습 ' + saved.due : ''
}
find('pattern').onchange = () => practice(find('pattern').value)
find('draft').oninput = () => {
  drafts.set(selected.id, find('draft').value)
  hideComparison()
}
find('draft').onkeydown = event => {
  if (event.key === 'Escape') {
    find('compare').focus()
    return
  }
  if (event.key !== 'Tab' || event.shiftKey) return
  event.preventDefault()
  const area = event.target
  area.setRangeText('    ', area.selectionStart, area.selectionEnd, 'end')
  area.oninput()
}
find('clear').onclick = () => {
  drafts.delete(selected.id)
  practice(selected.id)
}
// Align unchanged lines before highlighting variations, including inserted lines.
function compareLines(code, draft) {
  const expected = code.split('\n')
  const typed = draft.trimEnd().split('\n')
  if (expected.length * typed.length > 500000) {
    return expected.map((line, i) => [line, line === typed[i] ? '' : 'changed'])
  }
  let previous = new Uint32Array(typed.length + 1)
  const rows = [previous]
  for (const line of expected) {
    const row = new Uint32Array(typed.length + 1)
    for (let j = 1; j <= typed.length; j++) {
      row[j] = line === typed[j - 1] ? previous[j - 1] + 1 : Math.max(row[j - 1], previous[j])
    }
    rows.push(row)
    previous = row
  }
  let i = expected.length, j = typed.length
  const aligned = []
  while (i || j) {
    if (i && j && expected[i - 1] === typed[j - 1]) {
      aligned.push([expected[--i], ''])
      aligned.push(['', 'added'])
      j--
    } else if (j && (!i || rows[i][j - 1] > rows[i - 1][j])) {
      j--
    } else {
      aligned.push([expected[--i], 'changed'])
    }
  }
  return aligned.reverse()
}
find('compare').onclick = () => {
  const code = find('referenceCode')
  const lines = compareLines(selected.code, find('draft').value)
  code.replaceChildren(...lines.map(([line, style]) => element('span', line, style)))
  find('solution').hidden = false
  find('grade').hidden = false
  find('assessment').textContent = '주황색은 다른 줄, 파란색 빈칸은 내 코드에만 있는 줄입니다. 변수 이름 차이는 직접 판단하세요.'
}
find('grade').onclick = event => {
  const grade = event.target.dataset.grade
  if (!grade) return
  const previous = review[selected.id]
  let interval = 1
  if (grade === 'known' && previous?.grade === 'known') {
    interval = previous.interval
    if (previous.due <= dateKey()) interval = interval === 1 ? 3 : 7
  }
  review[selected.id] = {grade, interval, due: dateKey(interval)}
  save()
  find('assessment').textContent = event.target.textContent + ' · 다음 복습 ' + review[selected.id].due + ' (' + interval + '일 뒤)'
  find('grade').hidden = true
  updateBadges()
}
function updateBadges() {
  for (const pattern of patterns) {
    const badge = find('card-' + pattern.id).querySelector('.badge')
    const saved = review[pattern.id]
    badge.textContent = saved ? (saved.grade === 'known' ? '외움' : '다시') + ' · ' + saved.due.slice(5) : ''
    badge.hidden = !saved
  }
}
function format(value) {
  if (value === Infinity) return '∞'
  if (Array.isArray(value)) return '[' + value.map(format).join(', ') + ']'
  if (typeof value === 'object' && value) return JSON.stringify(value)
  return String(value ?? '∅')
}
function draw(scene, frame) {
  const state = frame.state
  const rows = []
  for (const [key, value] of Object.entries(state)) {
    if (value === undefined) continue
    const row = element('div')
    row.append(element('b', key))
    if (key === 'grid') {
      const grid = element('div', undefined, 'grid-state')
      for (const [r, cells] of value.entries()) {
        for (const [c, cell] of cells.entries()) {
          const active = r === state.r && c === state.c
          const visited = state.seen?.includes([r, c].join(','))
          const color = active ? 'active' : visited ? 'visited' : ''
          grid.append(element('span', cell, color))
        }
      }
      grid.style.gridTemplateColumns = 'repeat(' + value[0].length + ', 1fr)'
      row.append(grid)
      rows.push(row)
      continue
    }
    const items = Array.isArray(value) && value.length ? value : [value]
    items.forEach((item, i) => {
      const active = ['nums', 'temps', 's', 'dp'].includes(key) &&
        [state.i, state.left, state.right, state.mid, state.a].includes(i)
      row.append(element('span', format(item), active ? 'active' : ''))
    })
    rows.push(row)
  }
  if (frame.result !== undefined) rows.push(element('p', '반환값 ' + format(frame.result), 'output'))
  scene.replaceChildren(...rows)
}

function animate(card, pattern) {
  const {frames} = trace(pattern.id)
  const scene = card.querySelector('.scene')
  const lines = card.querySelector('.pseudo')
  const controls = card.querySelector('.controls')
  const play = controls.querySelector('[data-command="play"]')
  let index = 0, timer
  function pause() {
    clearInterval(timer)
    timer = undefined
    play.textContent = '재생'
  }
  function render() {
    const frame = frames[index]
    draw(scene, frame)
    for (const item of lines.children) item.classList.toggle('current', Number(item.dataset.line) === frame.line)
    controls.querySelector('.counter').textContent = (index + 1) + ' / ' + frames.length
    controls.querySelector('[data-command="back"]').disabled = index === 0
    controls.querySelector('[data-command="forward"]').disabled = index === frames.length - 1
    if (index === frames.length - 1) pause()
  }
  function start() {
    stopAnimation()
    stopAnimation = pause
    if (index === frames.length - 1) index = 0
    play.textContent = '일시정지'
    render()
    timer = setInterval(() => {
      index++
      render()
    }, 680)
  }
  controls.onclick = event => {
    const action = event.target.dataset.command
    if (!action) return
    if (action === 'play' && !timer) return start()
    pause()
    if (action === 'back') index--
    if (action === 'forward') index++
    if (action === 'reset') index = 0
    render()
  }
  card.ontoggle = () => {
    pause()
    if (card.open && !reducedMotion.matches) start()
  }
  render()
}
for (const pattern of patterns) {
  const card = find('patternCard').content.firstElementChild.cloneNode(true)
  card.id = 'card-' + pattern.id
  const fill = (selector, text) => { card.querySelector(selector).textContent = text }
  fill('.cardTitle', pattern.name)
  fill('.caption', pattern.signal)
  fill('.code', pattern.code)
  fill('.cost', pattern.cost)
  fill('.mistake', '실수 · ' + pattern.mistake)
  const pseudo = card.querySelector('.pseudo')
  for (const [line, text] of Object.entries(pattern.pseudo)) {
    const li = element('li', text)
    li.dataset.line = line
    pseudo.append(li)
  }
  for (const [name, slug] of pattern.links) {
    const link = element('a', name + ' ↗')
    link.href = 'https://leetcode.com/problems/' + slug + '/'
    link.target = '_blank'
    link.rel = 'noopener'
    card.querySelector('.related').append(link)
  }
  card.querySelector('.practice').onclick = () => practice(pattern.id)
  find('patterns').append(card)
  animate(card, pattern)
}
reducedMotion.addEventListener('change', () => stopAnimation())
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopAnimation()
  else showDue()
})
selected = patterns[0]
find('outline').textContent = selected.outline
hideComparison()
updateBadges()
showDue()
startQuiz()

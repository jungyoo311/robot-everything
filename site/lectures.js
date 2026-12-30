const query = document.getElementById('query');
const day = document.getElementById('day');
const lectures = document.querySelectorAll('.lecture');
const index = document.querySelector('.dateIndex');
query.parentElement.hidden = false;
day.parentElement.hidden = false;

function filterLectures() {
  const terms = query.value.toLowerCase().trim().split(/\s+/);
  let count = 0;
  for (const lecture of lectures) {
    const allowed = !day.value || day.value === lecture.id;
    const heading = lecture.querySelector('h2').textContent.toLowerCase();
    let matches = 0;
    for (const card of lecture.querySelectorAll('.paper')) {
      const text = heading + ' ' + card.textContent.toLowerCase();
      card.hidden = !allowed || !terms.every(word => text.includes(word));
      if (!card.hidden) matches++;
    }
    const emptyLecture = !lecture.querySelector('.paper');
    lecture.hidden = !allowed || (!matches && !(emptyLecture && !query.value.trim()));
    if (!lecture.hidden) count++;
  }
  index.hidden = !!day.value || !!query.value.trim();
  document.getElementById('noResults').hidden = count > 0;
}
function openLink() {
  const target = document.getElementById(location.hash.slice(1));
  if (!target?.matches('.lecture,.paper')) return;
  query.value = '';
  day.value = '';
  filterLectures();
  if (target.matches('.paper')) target.open = true;
  target.scrollIntoView({block:'start'});
}
day.onchange = filterLectures;
query.oninput = filterLectures;
window.addEventListener('hashchange',openLink);
openLink();

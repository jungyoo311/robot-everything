"""Render the lecture notes as readable HTML even when JavaScript is disabled."""
from html import escape
import json


def paper_card(paper, date, seen):
    key, title, ref, slides, flow, summary, method, mechanism, evidence, caveat = paper
    if key in seen or not all(paper):
        raise ValueError(f"Duplicate or incomplete note: {key}")
    seen.add(key)
    url = ref if ref.startswith("https://") else f"https://arxiv.org/abs/{ref}"
    nodes = flow.split(" → ")
    if not 2 <= len(nodes) <= 4:
        raise ValueError(f"Diagram must have 2–4 stages: {key}")
    diagram = "".join(f"<span>{escape(node)}</span>" for node in nodes)
    return f"""<details class="card paper" id="{key}">
  <summary>
    <span class="cardHead"><span class="cardTitle">{escape(title)}</span><span class="badge">{date}</span></span>
    <span class="approach" role="img" aria-label="{escape(flow)}">{diagram}</span>
    <span class="caption">{escape(summary)}</span>
  </summary>
  <div class="reading">
    <h3>접근법</h3><p>{escape(method)}</p>
    <h3>핵심 설계</h3><p>{escape(mechanism)}</p>
    <h3>실험과 결과</h3><p>{escape(evidence)}</p>
    <h3>해석할 때 주의할 점</h3><p>{escape(caveat)}</p>
    <div class="sources"><span>강의 슬라이드 {escape(slides)}쪽</span><a href="{url}">논문 원문 ↗</a><a href="#{key}">이 노트 링크</a></div>
  </div>
</details>"""


def build_lectures(root, notes, style, entries, navigation):
    site = root / "site"
    data = json.loads((root / "notes/lectures.json").read_text())
    dates, links, sections, seen = [], [], [], set()
    for date, title, intro, papers in data:
        label = f"{date[0:2]}.{date[3:]}"
        slug = "day-" + date
        dates.append(f'<option value="{slug}">{label} · {escape(title)}</option>')
        links.append(f'<a href="#{slug}">{label} {escape(title)}</a>')
        cards = "\n".join(paper_card(p, label, seen) for p in papers)
        sections.append(f"""<section class="lecture" id="{slug}">
  <h2><time datetime="2026-{date}">{label}</time> {escape(title)}</h2>
  <p>{escape(intro)}</p>
  <div class="paperGrid">{cards}</div>
</section>""")
    page = (site / "papers.html").read_text()
    page = page.replace("<!-- navigation -->", navigation)
    page = page.replace("/* styles */", style + "\n" + (site / "lectures.css").read_text())
    page = page.replace("/* scripts */", (site / "lectures.js").read_text())
    page = page.replace("<!-- dates -->", "\n".join(dates))
    page = page.replace("<!-- dates-nav -->", "\n".join(links))
    page = page.replace("<!-- lectures -->", "\n".join(sections))
    page = page.replace("<!-- entries -->", "\n".join(entries))
    (notes / "index.html").write_text(page)

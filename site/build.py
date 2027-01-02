"""Build the offline page with a still frame for each interactive diagram."""
import base64
import io
import json
import math
import re
import subprocess
from functools import lru_cache
from html import escape
from pathlib import Path
from shutil import copy2
from lectures import build_lectures

site = Path(__file__).resolve().parent
root = site.parent
docs = root / "docs"
scripts = [site / (name + ".js") for name in ("catalog", "diagrams", "gif", "app")]
source = "\n".join(path.read_text() for path in scripts)

# Capture the drawing commands from the same functions used in the browser.
capture = """
const frames = topics.map(topic => {
  const ops = [];
  const canvas = new Proxy({}, {
    get: (_, key) => (...args) => ops.push([key, ...args]),
    set: (_, key, value) => { ops.push([key, value]); return true; }
  });
  drawTopic(canvas, topic.id, 3.2);
  return {topic, ops, colors: palette[colorGroup(topic)]};
});
console.log(JSON.stringify(frames));
"""
js = "\n".join(path.read_text() for path in scripts[:2])
index = docs / "index.html"
previous = index.read_text() if index.exists() else ""
# Keep the existing posters when only navigation or other pages change.
posters = {}
if js in previous:
    posters = dict(re.findall(r'id="topic-([^"]+)"[^<]*<summary>.*?data:image/png;base64,([^"]+)"', previous, re.S))
frames = json.loads(subprocess.check_output(["node", "-"], input=(js + capture).encode()))
lessons = json.loads((site / "lessons.json").read_text())
if set(lessons) != {frame["topic"]["id"] for frame in frames}:
    raise ValueError("Each card must have a matching lesson.")


@lru_cache
def font(size):
    from PIL import ImageFont

    try:
        return ImageFont.truetype("DejaVuSans-Bold.ttf", size)
    except OSError:
        from matplotlib import get_data_path
        return ImageFont.truetype(str(Path(get_data_path()) / "fonts/ttf/DejaVuSans-Bold.ttf"), size)


def poster(ops):
    from PIL import Image, ImageDraw

    image = Image.new("RGB", (720, 288), "white")
    draw = ImageDraw.Draw(image)
    state = {}
    points = []
    for name, *args in ops:
        if name in ("fillStyle", "strokeStyle", "lineWidth", "font", "textAlign"):
            state[name] = args[0]
        elif name == "beginPath":
            points = []
        elif name in ("moveTo", "lineTo"):
            points.append(tuple(v * 2 for v in args))
        elif name in ("arc", "ellipse"):
            x, y, radius = args[:3]
            height, angle = args[3:5] if name == "ellipse" else (radius, 0)
            points = []
            for i in range(65):
                a, b = radius * math.cos(i * math.pi / 32), height * math.sin(i * math.pi / 32)
                points.append((2 * (x + a * math.cos(angle) - b * math.sin(angle)),
                               2 * (y + a * math.sin(angle) + b * math.cos(angle))))
        elif name == "roundRect":
            x, y, w, h, r = args
            points = [(2*x, 2*y), (2*(x+w), 2*y), (2*(x+w), 2*(y+h)), (2*x, 2*(y+h)), (2*x, 2*y)]
        elif name == "stroke" and len(points) > 1:
            draw.line(points, state["strokeStyle"], round(2 * state["lineWidth"]))
        elif name == "fill" and len(points) > 2:
            color = state["fillStyle"]
            if len(color) == 9:
                alpha = int(color[7:], 16) / 255
                if alpha == 0:
                    continue
                color = tuple(round(255 + alpha * (int(color[i:i+2], 16) - 255)) for i in (1, 3, 5))
            draw.polygon(points, color)
        elif name == "fillText":
            label, x, y = args
            size = float(state["font"].split("px")[0].split()[-1])
            anchor = "lm" if state["textAlign"] == "left" else "mm"
            draw.text((2*x, 2*y), str(label), fill=state["fillStyle"], font=font(round(2*size)), anchor=anchor)
        elif name == "fillRect":
            x, y, w, h = args
            draw.rectangle((2*x, 2*y, 2*(x+w), 2*(y+h)), fill=state["fillStyle"])
    output = io.BytesIO()
    image.save(output, "PNG", optimize=True)
    return base64.b64encode(output.getvalue()).decode("ascii")


def reading(topic):
    formula, meaning, example, takeaway = lessons[topic["id"]]
    if not all((formula, meaning, example, takeaway)):
        raise ValueError(topic["id"])
    equation = re.sub(r"_\{([^}]+)\}", r"<sub>\1</sub>", escape(formula))
    equation = re.sub(r"\^\{([^}]+)\}", r"<sup>\1</sup>", equation)
    if re.search(r"[_^]\{", equation):
        raise ValueError(f"Invalid formula for {topic['id']}")
    return f"""<p>{escape(topic['explanation'])}</p>
    <h3>수식 읽기</h3>
    <div class="formula">{equation}</div>
    <p>{escape(meaning)}</p>
    <h3>계산 예시</h3>
    <p>{escape(example)}</p>
    <h3>그림에서 볼 점</h3>
    <p>{escape(takeaway)}</p>"""


def card(index, frame):
    topic = frame["topic"]
    accent, tint = frame["colors"]
    image = posters.get(topic["id"]) or poster(frame["ops"])
    return f"""<details class="card" id="topic-{topic['id']}" data-index="{index}" style="--accent:{accent};--tint:{tint}">
  <summary>
    <span class="cardHead"><span class="cardTitle">{escape(topic['title'])}</span><span class="badge">{escape(topic['label'])}</span></span>
    <span class="picture"><img width="720" height="288" alt="" src="data:image/png;base64,{image}"><canvas aria-hidden="true"></canvas></span>
    <span class="caption">{escape(topic['summary'])}</span>
  </summary>
  <div class="reading">{reading(topic)}<a href="{topic['source']}">참고 자료 ↗</a></div>
</details>"""


def navigation(current):
    home = current == "index"
    prefix = "" if home else "../"
    concepts = [
        ("ml", "ML 개념", "수식과 애니메이션"),
        ("robot", "로봇 기술", "제어와 로봇 학습"),
        ("saved", "저장함", "즐겨찾기와 메모"),
    ]
    pages = [
        ("lab", "ML 실습", "실험과 모의면접"),
        ("notes", "논문 노트", "강의별 논문 정리"),
        ("resume", "레쥬메", "Franka · SGLang"),
        ("dsa", "DSA", "코딩 패턴 훈련"),
    ]
    items = ['<nav id="sections" aria-label="사이트 메뉴">']
    items.append('<div class="concept-links"' + (' hidden' if home else '') + '>')
    for key, title, description in concepts:
        label = f'<strong>{title}</strong><span>{description}</span>'
        if home:
            items.append(f'<button data-section="{key}" aria-pressed="false">{label}</button>')
        else:
            items.append(f'<a href="../index.html#{key}">{label}</a>')
    items.append('</div><div class="page-links">')
    for key, title, description in pages:
        active = ' aria-current="page"' if key == current else ''
        items.append(f'<a href="{prefix}{key}/index.html"{active}><strong>{title}</strong><span>{description}</span></a>')
    items.append('</div></nav>')
    return "\n".join(items)


filters = {}
for frame in frames:
    topic = frame["topic"]
    filters.setdefault(topic["category"], f'<a href="#topic-{topic["id"]}">{topic["category"]}</a>')
page = (site / "template.html").read_text()
page = page.replace("<!-- navigation -->", navigation("index"))
page = page.replace("/* styles */", (site / "style.css").read_text())
page = page.replace("<!-- filters -->", "\n".join(filters.values()))
page = page.replace("<!-- cards -->", "\n".join(card(i, f) for i, f in enumerate(frames)))
page = page.replace("/* scripts */", source)
(docs / "index.html").write_text(page)

notes = docs / "notes"
notes.mkdir(exist_ok=True)
copy2(root / "notes/paper-note-template.md", notes)
entries = []
for paper in sorted((root / "notes").glob("*.html")):
    content = paper.read_text()
    title = re.search(r"<h1>(.*?)</h1>", content).group(1)
    question = re.search(r"<h2>(.*?)</h2>", content).group(1)
    entries.append(f'<article><h2><a href="{escape(paper.name)}">{title}</a></h2><p>{question}</p></article>')
    copy2(paper, notes)
note_styles = (site / "style.css").read_text().replace("url('Robot_Learning", "url('../Robot_Learning")
build_lectures(root, notes, note_styles, entries, navigation("notes"))

lab = docs / "lab"
lab.mkdir(exist_ok=True)
models = (site / "lab-models.js").read_text()
modules = json.loads(subprocess.check_output(
    ["node", "-"], input=(models + "\nconsole.log(JSON.stringify(labs))").encode()
))
links = [f'<a href="#{item["id"]}">{escape(item["name"])}</a>' for item in modules]
links.append('<a href="#interview">Mock Interview</a>')
lab_page = (site / "lab.html").read_text()
lab_page = lab_page.replace("<!-- navigation -->", navigation("lab"))
lab_page = lab_page.replace("/* styles */", note_styles + "\n" + (site / "lab.css").read_text())
lab_page = lab_page.replace("<!-- modules -->", "\n".join(links))
lab_page = lab_page.replace("/* scripts */", "\n".join([models, (site / "interview.js").read_text(), (site / "lab.js").read_text()]))
(lab / "index.html").write_text(lab_page)

resume = docs / "resume"
resume.mkdir(exist_ok=True)
resume_page = (site / "resume.html").read_text().replace("/* styles */", note_styles)
resume_page = resume_page.replace("<!-- navigation -->", navigation("resume"))
(resume / "index.html").write_text(resume_page)

dsa = docs / "dsa"
dsa.mkdir(exist_ok=True)
dsa_page = (site / "dsa.html").read_text()
dsa_page = dsa_page.replace("<!-- navigation -->", navigation("dsa"))
dsa_page = dsa_page.replace("/* styles */", note_styles + "\n" + (site / "dsa.css").read_text())
dsa_data = (site / "dsa.json").read_text().replace("</", "<\\/")
dsa_scripts = ["const reviewData = " + dsa_data, (site / "dsa-models.js").read_text(), (site / "dsa.js").read_text()]
dsa_page = dsa_page.replace("/* scripts */", "\n".join(dsa_scripts))
(dsa / "index.html").write_text(dsa_page)

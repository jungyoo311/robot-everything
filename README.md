# Robot Everything

ML과 로봇 학습의 개념을 애니메이션, 수식, 계산 예시로 정리하고 논문별로 실험 결과와 한계를 기록하는 한국어 공부 노트입니다.

- [개념 목록](docs/index.html) · ML 68개, 로봇 기술 25개
- [ML 실습](docs/lab/index.html) · 8개 실험과 [면접 문제 24개](docs/lab/index.html#interview)
- [강의별 논문 노트](docs/notes/index.html) · 2026년 9월 8일~12월 3일, 20개 강의 자료와 논문 94편 · [Diffusion Policy](docs/notes/diffusion-policy.html)
- [논문 정리 템플릿](notes/paper-note-template.md)
- [레쥬메 · Franka](docs/resume/index.html#franka) · 실물 로봇에서 Diffusion Policy로 행동을 예측하고 실행하는 과정
- [레쥬메 · SGLang](docs/resume/index.html#sglang) · Pi0.5 온라인 INT8 추론과 LIBERO-10 평가

## 노트 추가

실습은 `site/lab-models.js`의 계산 함수와 입력 조건, `site/lab.js`의 그래프, `site/interview.js`의 문답을 사용합니다. 각 주제는 URL의 해시로 열 수 있습니다. 실습과 면접 연습은 브라우저에서 실행되고 답변은 해당 브라우저에 저장됩니다. 예제 수치와 시뮬레이션은 실제 장비의 벤치마크와 구분합니다.

개념은 `site/catalog.js`에 등록하고 `site/lessons.json`에 수식과 해설, `site/diagrams.js`에 그림을 추가합니다. 논문은 `notes/`에 HTML 파일을 추가하면 첫 번째 `h1`과 `h2`가 논문 목록의 제목과 질문으로 쓰입니다.

강의별 논문은 `notes/lectures.json`에 날짜와 주제로 묶어 기록합니다. 한 카드에는 논문 식별자, 제목, arXiv 번호 또는 원문 URL, 강의 슬라이드 번호, 접근법 다이어그램, 요약, 접근법, 핵심 설계, 실험 결과, 한계가 들어갑니다. 다이어그램은 2~4단계를 ` → `로 연결합니다. 슬라이드 번호는 원본 PPTX의 첫 장부터 셉니다.

사이트를 다시 만들 때는 Node.js, Python 3, Pillow, DejaVu Sans 글꼴이 필요합니다.

```bash
python3 site/build.py
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
```

GitHub Pages는 `main` 브랜치의 `docs/`를 게시합니다. 수정한 원본과 생성된 `docs/`를 함께 커밋하고 푸시하면 됩니다. 개인 메모와 즐겨찾기는 브라우저에 저장됩니다.

## 출처

- 로봇 기술 노트에는 제공받은 Robotics 101 영상(@Av1dlive)의 개념과 예시를 참고했습니다.

- [ML Visualized](https://mlvisualized.com/chapters/introduction)의 목차와 [Martin의 로봇 학습 가이드](https://x.com/0x_meden/article/2134994080765518125)를 참고했습니다.
- MSE와 이진 교차 엔트로피의 배경은 [Gavin Hung의 Machine Learning Visualized](https://github.com/gavinkhung/machine-learning-visualized/blob/main/book/main.pdf) 4~5쪽과 21쪽을 참고했습니다. 실습은 독립적인 JavaScript 구현입니다.
- 추가 애니메이션은 [Concept Canvas](https://github.com/Liu-524/concept-canvas/tree/910c987902820c6ab281f25745eaa6b707ad7599)와 [Embodied AI Visuals](https://github.com/arpitg1304/embodied-ai-visuals/tree/35efeefcbfb7f04e7640cdbfa272d0ad577d0118)를 사용합니다. 각 프로젝트의 MIT 라이선스는 `docs/`의 해당 폴더에 있습니다.
- Geist 글꼴의 OFL 고지는 [여기](docs/Robot_Learning_Paper_Notebooks/assets/licenses/OFL-Geist.txt)에 있습니다.

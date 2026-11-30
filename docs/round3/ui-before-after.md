# 화면 변경 전후 (Round 3 v1 → v2)

- 캡처 방법: 같은 Playwright 스크립트, 같은 브라우저 크기(1440×900, 배율 2)로 찍었다. v1은 `round3-v1` 브랜치를 따로 빌드해 찍었고, v2는 현재 `main`이다.
- 데이터: 시험일만 입력한 새 프로필이다. 점수는 입력하지 않았다. 문제 답은 화면 시연용으로 임의 선택했고, 실제 개인 성적이 아니다. 결과 화면의 점수 영역은 캡처에서 지웠다.
- 파일 이름 끝이 `-crop`인 이미지는 발표 장표에 넣기 좋게 필요한 부분만 자른 것이다.

| 화면 | v1 (IDI에 쓴 버전) | v2 (수정 후) | 무엇이 바뀌었나 |
|---|---|---|---|
| 상단 메뉴 | `screenshots/v1/02-menu-crop.png` | `screenshots/v2/02-menu-crop.png` | 7개 → 5개(홈·공부 계획·문제 풀기·복습·수험 가이드) |
| 홈 | `v1/01-home.png` | `v2/01-home.png` | "지금 할 것" 아래에 문제 풀기·복습·공부 계획 보조 동선. 과업 버튼 "문제 풀기" → "시작" |
| 공부 계획 | `v1/03-plan.png` | `v2/03-plan.png` | 역할 문장 추가, 문제 풀기로 가는 링크 |
| 문제 풀기 | `v1/04-practice.png` | `v2/04-practice.png` | 역할 문장 추가, 홈과의 관계 안내 |
| 단어장 메인 | `v1/05-notebook.png` | `v2/05-notebook.png`, `v2/05-notebook-top-crop.png` | 탭 4개 → 한 화면. [단어 학습 시작]이 가장 크다. 보조 복습 버튼, 상태가 보이는 단어 목록 |
| 빈 단어장 | `v1/05-notebook-empty.png` | `v2/05-notebook-empty.png` | 3단계 사용법 글 → 한 문장 + [문제 풀러 가기] |
| 단어 학습 | `v1/06-flashcard-front.png`, `back` | `v2/06-flashcard-front.png`, `back` | 집중 화면(진행 막대). 확인 전에는 상태 버튼 숨김. 출처 문항 표시 |
| 유사 어휘 비교 | (v1: "헷갈리는 말" 탭, 저장한 단어 기준) | `v2/10-compare.png` | 기본 동사 4묶음 + 문항 해설 묶음 + 문항 속 바꿔 말하기 표 |
| 해설 단어 저장 | `v1/08-save-vocab-crop.png` | `v2/08-save-vocab-crop.png` | "+" 칩(접힌 영역 안) → 항상 보이는 목록 + "단어장에 저장" 버튼, 체크 후 일괄 저장, 저장됨 표시, 단어장으로 가기 |
| 채점 결과 (Lesen) | `v1/07-result.png`, `v1/07-result-grid-crop.png` | `v2/07-result.png`, `v2/07-result-grid-crop.png` | 번호판 칸 색 → 색연필 동그라미·사선 |
| 문항 번호 채점 | `v1/07-result-item-crop.png` | `v2/07-result-item16-crop.png`(정답) · `item17`(오답) · `item20`(미응답) | 번호에 직접 표시 |
| 채점 결과 (Hören) | (v1: 문항 아래 "정답/오답" 글자) | `v2/11-hoeren-result-crop.png` | 같은 채점 표시 |
| 오답노트 | `v1/09-review.png`, `v1/09-review-item-crop.png` | `v2/09-review.png`, `v2/09-review-item-crop.png` | 복습 메뉴의 하위 탭, 번호에 오답 사선, 다시 풀면 동그라미 또는 사선 |

Round 2 → Round 3 v1 화면은 `screenshots/round2/`와 `screenshots/round3/`에 있다.

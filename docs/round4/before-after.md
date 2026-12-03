# 수정 전후 화면 (Round 3 최종 → Round 4 v1)

모든 화면은 실제 프로덕트에서 Playwright로 캡처했다. PC 1440×900, 모바일 390×844, 배율 2배.
제작자의 실제 성적·학습 기록이 아닌 **테스트용 프로필**(시험 28일 뒤, Lesen+Hören, 하루 120분, 모의고사 점수 없음)을 썼다. 화면 속 진단 응답·학습 기록은 캡처를 위해 스크립트가 입력한 테스트 데이터이며, 사용자 검증 결과가 아니다.

- 수정 전: `screenshots/before/` (Round 3 최종, 태그 `round3-final`)
- 수정 후: `screenshots/v1/` (Round 4 v1)

## 요구 화면 대응표

| # | 요구 화면 | 파일 |
|---|---|---|
| 1 | Round 3 기존 홈 | `before/01-home.png` |
| 2 | Round 4 진행도가 포함된 홈 | `v1/02-home-progress.png`, `v1/02b-home-progress-after.png` |
| 3 | Round 3 기존 공부 계획 생성 화면 | `before/03-onboarding.png`, `before/04-plan.png` |
| 4 | Round 4 간편 진단 선택 | `v1/04-start-mode.png`, `v1/04b-diagnosis-intro.png` |
| 5 | 간편 진단 문항 | `v1/05-diagnosis-question.png`, `v1/05b-diagnosis-listening.png` |
| 6 | 진단 결과·추천 학습 영역 | `v1/06-diagnosis-result.png` |
| 7 | Round 3 기존 단어장 | `before/07-notebook.png` |
| 8 | B2 어휘 학습 / 나만의 단어장 구분 | `v1/08-notebook-b2-tab.png`, `v1/08b-notebook-mine-tab.png` |
| 9 | 플래시카드 학습 | `v1/09-flashcard-front.png`, `v1/09b-flashcard-back.png` |
| 10 | 유사 어휘 · Paraphrasing | `v1/10-similar-form.png`, `v1/10b-similar-meaning.png`, `v1/10c-paraphrase.png` |
| 11 | 일일 어휘 학습 완료 | `v1/11-vocab-complete.png` |
| 12 | 공부 계획 수정 | `v1/12-plan-adjust.png`, `v1/12a-plan-roadmap.png` |
| 13 | 계획 재조정 전후 | `v1/13a-replan-preview.png` → `v1/13b-roadmap-before.png` / `v1/13c-roadmap-after.png`, `v1/13d-plan-after.png`; 남은 과업 `v1/13e-leftover-choice.png` → `v1/13f-leftover-spread-preview.png` → `v1/13g-roadmap-after-spread.png` |
| 14 | 학습 완료 전후 진행률 | `v1/14a-progress-before.png` → `v1/14b-progress-after.png` |
| 15 | 모바일 주요 학습 화면 | `before/15-mobile-home.png` → `v1/15-mobile-home.png`, `v1/15a-mobile-start-mode.png`, `v1/15b-mobile-progress.png`, `v1/15c-mobile-diagnosis.png`, `v1/15d-mobile-flashcard.png`, `v1/15e-mobile-plan.png` |

## 화면별 변화

### 홈
- **전**: 오늘 할 일과 점수 카드. 시험까지 전체 중 얼마나 했는지는 보이지 않음.
- **후**: "지금 할 것"(첫 과업은 B2 어휘) 아래에 전체 계획 진행률, 완료/남은 시간, 영역별 진행률(B2 어휘·Lesen·Hören·오답·복습), 로드맵 바로가기. 지난 학습일 미완료가 있으면 선택 패널, 진단을 시작하고 끝내지 않았으면 이어 하기 안내.
- 14a → 14b: 어휘 30개 + 연습 과업 2개를 끝낸 뒤 0% → 2%(완료 51분 / 남은 52시간 40분). 어휘 줄에 학습한 단어 30/1018 · 몰라요 1 · 헷갈려요 11.

### 시작 · 진단
- **전**: 시험 정보와 함께 모의고사 경험·점수를 입력. 점수가 없으면 첫날 계획에 Teil별 실력 확인 과업 8개(`before/04-plan.png`).
- **후**: 시험일·영역·하루 시간 뒤에 "어떻게 시작할까요?" A/B/C. B는 진단 소개(시간·문항·구성·공식 점수 아님) → 문항 → 결과(우선 학습/추가 연습/안정, 추천 순서, 하루 어휘량) → 계획. 첫날 실력 확인 묶음 없음.

### 단어장
- **전**: 해설에서 저장한 단어만 있는 하나의 단어장.
- **후**: 상단 탭 "B2 어휘 학습 | 나만의 단어장". B2 탭에 오늘의 단어 카드(신규 30개 · 약 15분), 하루 목표 선택, 학습 현황(알아요/헷갈려요/몰라요/오늘 복습), 다시 보기·비교 학습 버튼. 기존 나만의 단어장은 두 번째 탭에 그대로.

### 공부 계획
- **전**: 날짜 목록과 그날 할 일. 계획을 바꾸려면 내 정보에서 다시 입력.
- **후**: "계획 수정 · 일정 조정" 버튼, 주 단위 로드맵(접기/펼치기, 상태 색), 날짜별 조정·기본 설정 변경과 미리보기, 끝내지 못한 과업 처리, 진단 반영 표시, 계획 변경 기록.
- 13a: 하루 120분 → 90분, 신규 어휘 30 → 20개 미리보기. "하루 공부 시간 120분 → 90분 · 남은 전체 공부량 약 54시간 → 39시간 · 오늘 과업 8개 109분 → 6개 89분 · 하루 신규 어휘 30개 → 20개(시험 전 학습일 28일 동안 남은 988개 중 약 560개를 처음 봐요)"와 현실적 조정 안내.
- 13e → 13g: 테스트용으로 만든 지난 이틀 미완료 과업을 "남은 학습일에 나누기"로 처리. 지난 날은 완료/다른 날로 옮김으로 바뀜.

### 모바일
- 하단 탭 6개 유지. 진단 선택지·플래시카드 버튼은 엄지로 누르기 쉬운 크기, 카드 아래 3열 버튼 고정. 로드맵은 한 줄에 하루씩. 360px 화면에서 가로 넘침 없음(`test-report.md`).

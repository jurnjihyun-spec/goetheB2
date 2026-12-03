# machbar · BIT AIP02 Round 3 발표 웹사이트

- 발표: https://jurnjihyun-spec.github.io/goetheB2/round3/
- 서비스(Round 3 v2): https://jurnjihyun-spec.github.io/goetheB2/
- 발표 스크립트: [`speaker-notes.md`](speaker-notes.md) · 장표 캡처: [`screenshots/`](screenshots/)

실제 서비스와 분리된 별도 프로젝트다(Vite + React, 1920×1080 고정 비율).

## 구성 (15장)

| 장 | Chapter | Key Message 요지 |
|---|---|---|
| 1 | | 표지 |
| 2 | 01 Problem | 전략에는 긍정, 자체 모의고사의 시험 적합성에는 우려 |
| 3 | 01 Problem | Issue Tree: 콘텐츠 · 응시 환경 · 검증 근거 중 콘텐츠에 집중 |
| 4 | 02 Hypothesis | Solution: 전문가·시험 데이터 대신 공식 기준 + 피드백 기반 AI 개선 |
| 5 | 02 Hypothesis | 핵심 가설과 문항 제작 기준 |
| 6 | 03 Development | Round 3 v1 개선 전체 (60문항 · 9 Teil · AI 검토 27건) |
| 7 | 03 Development | 문항 개선 전후 (정답 최장 63%→37%, 지문 기반 오답 35%→53%) |
| 8 | 03 Development | 실제 구현 화면 (실전 응시 · 해설 · 어휘 복습) |
| 9 | 03 Development | 듣기 환경 (진행 순서 · 화자별 음성 · 합성 음원) |
| 10 | 04 Validation | B2 기응시자 2명(김00·장00) IDI: 가설 지지 반응 + 새 문제 |
| 11–13 | 04 Validation | Round 3 v2 추가 수정: 메뉴 · 단어장 · 채점 표시 |
| 14 | 05 Next Step | Round 4: 계획과 실제 학습 행동의 연결 검증 예정 |
| 15 | | machbar 사이트 바로가기 (링크 · QR) |

## 조작

← → · Space 이동 · Home/End 처음·끝 · F 전체 화면 · N 발표자 노트 · 주소 `#번호`로 이동 · 새로고침해도 현재 장표 유지 · 상단 Chapter 클릭 이동

## 자료 원칙

- 화면은 실제 브랜치에서 캡처: v1 = `round3-v1`, v2 = `main`. 캡처에 개인 성적 없음.
- 문항 인용·수치는 저장소 데이터와 `scripts/diagnose.ts`에서 재계산.
- 사용자 이름은 김00·장00으로 표기. AI 검토는 전문가 검토가 아님.

## 개발

```bash
npm ci && npm run dev
```

# machbar · AIP02 Round 2 발표자료

BIT 39기 전지현 · AIP02 Round 2 웹 프레젠테이션 (16:9, 18장)

- 발표자료: https://jurnjihyun-spec.github.io/goetheB2/deck/
- 프로덕트: https://jurnjihyun-spec.github.io/goetheB2/
- PDF: [`docs/machbar_AIP02_Round2.pdf`](docs/machbar_AIP02_Round2.pdf)

## 구성
| 장 | 챕터 | 제목 요지 |
|---|---|---|
| 1, 2 | | 표지, 목차 |
| 3 | 01 Pivot | GPT보다 먼저 쓸 이유를 만들기 어려워 직접 겪는 문제로 피벗 |
| 4 | 01 | Goethe B2 중 Lesen·Hören에 집중 |
| 5 | 01 | 시험에 맞는 공부법과 자료를 구하는 데서 막힘, 문제 정의 |
| 6 | 02 Hypothesis | 이슈 트리: As-is, To-be, How 중 How → 판단 근거 부족 |
| 7, 8 | 02 | 가설 선택: 보류와 채택, 사전 질문 응답 |
| 9 | 02 | 솔루션 트리: 다른 수험생 경험 → 내 상황에 맞춘 전략 |
| 10 | 02 | 핵심 가설과 기대 반응 |
| 11 | 03 Product | 문제와 기능 연결 (핵심 기능 강조) |
| 12 | 03 | 사용 흐름 5단계 |
| 13, 14 | 03 | 구현 화면 (링크, QR) |
| 15 | 04 Validation | 검증 대상 2명과 방법 |
| 16 | 04 | 사용자 반응 |
| 17 | 04 | 예상과 실제 |
| 18 | 05 Iteration | 다음 라운드: 연습문제의 시험 적합성 |

장표 원칙: 한 장에 한 메시지, 큰 글씨, 요소는 최소로. 개인 모의고사 점수는 넣지 않았고 사용자 이름은 김00, 장00으로 표기(실명은 코드에 없음).

## 실행과 배포
```bash
npm install
npm run dev
npm run build
```
B2 Sprint 저장소 루트의 `.github/workflows/deploy.yml`이 프로덕트를 빌드한 뒤 이 폴더를 빌드해 `/deck/` 경로에 함께 배포한다.

## 조작
| 키 | 동작 |
|---|---|
| → · Space · Enter | 다음 |
| ← · Backspace | 이전 |
| Home / End | 처음 / 끝 |
| F | 전체 화면 |

`#번호`로 특정 장표 열기 (예: `/deck/#6`), 새로고침해도 현재 장표 유지, `?print`로 열어 인쇄하면 PDF로 저장.

## 파일
- `src/slides.tsx` 장표 내용 · `src/frame.tsx` 공통 틀과 트리 · `src/config.ts` 이름, 링크, 출처
- `public/shots/` 프로덕트 화면 (점수 미입력 예시 프로필로 캡처)

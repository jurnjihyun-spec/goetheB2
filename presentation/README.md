# machbar · AIP02 Round 2 발표자료

BIT 39기 전지현 · AIP02 Round 2 웹 프레젠테이션 (16:9, 18장)

- 발표자료: https://jurnjihyun-spec.github.io/goetheB2/deck/
- 프로덕트: https://jurnjihyun-spec.github.io/goetheB2/
- PDF: [`docs/machbar_AIP02_Round2.pdf`](docs/machbar_AIP02_Round2.pdf)

## 구성 (13장)
| 장 | 챕터 | 내용 |
|---|---|---|
| 1, 2 | | 표지, 목차 |
| 3 | 01 | Round 1 검증 결과와 Round 2 문제 선정 기준 |
| 4 | 01 | Goethe B2 시험(Lesen·Hören 구성)과 혼자 준비하며 막힌 지점, 문제 정의 |
| 5 | 02 | 전체 로직트리와 가지별 검토 결과(기각, 보조, 채택) |
| 6 | 02 | Level 1·2 가설 검토 근거와 최초 문제 발견자 답변 |
| 7 | 02 | 솔루션 트리와 대안별 판단 |
| 8 | 02 | 원인·솔루션 가설, 고른 이유, 기대 반응 |
| 9 | 03 | 문제와 기능 연결, 사용 흐름 |
| 10 | 03 | 구현 화면 2개, 링크와 QR |
| 11 | 04 | 검증 방법과 사용자 반응 |
| 12 | 04 | 예상과 실제, 가설 판단 |
| 13 | 05 | 알게 된 점과 Round 3 계획 |

장표 형식: 왼쪽 위 챕터, 오른쪽 위 로고, 가운데 정렬 핵심 메시지와 구분선, ■ 섹션 제목과 초록 헤더 바로 본문 구성. 장표 아래 출처 표기는 넣지 않음. 개인 모의고사 점수는 없고 사용자 이름은 김00, 장00으로 표기(실명은 코드에 없음).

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

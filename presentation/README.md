# B2 Sprint — AIP02 Round 2 발표자료

BIT 39기 전지현 · AIP02 Round 2 최종 발표용 웹 프레젠테이션 (16:9, 24장 = 본편 18 + 부록 6).
프로덕트 코드와 분리된 별도 프로젝트이며, 배포만 B2 Sprint 저장소와 함께 한다 (`/deck/` 경로).

- 프로덕트: https://jurnjihyun-spec.github.io/goetheB2/
- PDF: [`docs/B2Sprint_AIP02_Round2.pdf`](docs/B2Sprint_AIP02_Round2.pdf) (24쪽, 1920×1080)

## 실행
```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # dist/ 정적 파일
npm run preview
```

## 배포
- **현재 배포 주소: https://jurnjihyun-spec.github.io/goetheB2/deck/**
- B2 Sprint 저장소의 `presentation/` 폴더에 있으며, 저장소 루트의 `.github/workflows/deploy.yml`이 프로덕트를 빌드한 뒤 이 발표자료를 빌드해 `dist/deck/`에 함께 배포한다. 프로덕트 코드(`src/`)와는 분리되어 있다.
- **Vercel**: Framework = Vite, Build = `npm run build`, Output = `dist`.
- `vite.config.ts`의 `base: './'`라 하위 경로에서도 동작한다. 외부 API·서버 없음, 모든 이미지는 `public/shots/`에 포함.

## 발표 조작
| 키 | 동작 |
|---|---|
| → · Space · PageDown · Enter | 다음 장표 |
| ← · PageUp · Backspace | 이전 장표 |
| Home / End | 첫 / 마지막 장표 |
| F | 전체 화면 |
| 상단 챕터명 클릭 | 해당 챕터 첫 장표로 이동 |

- URL `#번호`로 특정 장표 직접 접근 (예: `/#6` Issue Tree). 새로고침해도 현재 장표 유지.
- 마우스를 움직이면 오른쪽 아래에 최소 조작 버튼(목차·이전·다음·전체 화면·인쇄용)이 잠시 나타난다.
- `?print`로 열면 전체 장표가 세로로 나열되며 브라우저 인쇄 → PDF 저장 시 1장=1쪽(1920×1080)으로 출력된다.

## 장표 구성
| # | 챕터 | 장표 | Key Message 요지 |
|---|---|---|---|
| 1–2 | — | Cover, Contents | |
| 3 | 01 Pivot | Pivot Rationale | GPT 대비 사용 가치 한계 → 직접 겪는 문제로 피벗 |
| 4 | 01 | Exam Background | CEFR B2, 4개 영역 중 Lesen·Hören 범위 선정, 공식 Teil 구성 |
| 5 | 01 | Problem Discovery | 한 장면(누가·무엇을·어디서) + 4단계 어려움 → Problem Statement |
| 6 | 02 Hypothesis | Issue Tree | As-is / To-be / How → H3 세분화 → 핵심 원인 H3-2 |
| 7 | 02 | Selection L1 | 가설 → 경험·근거 → 판단 (H3 채택) |
| 8 | 02 | Selection L2 | 연습 자료 → AI 계획 → 수험 경험: 질문·응답·판단 |
| 9 | 02 | Solution Tree | 근거의 출처(S1–S3) → S2 활용 방식 → S2-2 → B2 Sprint |
| 10 | 02 | Core Hypothesis | 원인·솔루션 가설(원문 유지), 채택 이유 vs 기대 반응 |
| 11 | 03 Product | Product Design | 문제 → 설계 방향 → 실제 기능 → 기대 가치 (핵심/보조 구분) |
| 12 | 03 | Architecture & Flow | 5단계 사용 흐름 + 실제 화면, GPT 대비 설계상 집중점 |
| 13–14 | 03 | Implementation 1·2 | 실제 화면 + 주석, 링크·QR, 연습문제 제작 방식 |
| 15 | 04 Validation | Validation Design | 대상 2명(학원형·독학형), 방식, 흐름, 관점 |
| 16 | 04 | Real Voice | 학습 방식 → Pain → Before/After → Key Finding |
| 17 | 04 | Expected vs Actual | 4개 관점 비교, 가설 부분 지지(정성) |
| 18 | 05 Iteration | Next Step | 인사이트 → Round 3: 학습 콘텐츠의 시험 적합성 강화 |
| 19–24 | Appendix | A1–A5 | AIP 수행 항목, 시험 구성, 후기 출처 26건, 데이터·제작 방식 |

## 콘텐츠·데이터 위치
- `src/config.ts` — 발표자·링크·출처 문구, 사용자 이름 표기 (`김00`, `장00`). 공개 저장소에 실명이 남지 않도록 실명은 코드에 넣지 않음
- `src/slides1.tsx` Cover–Core Hypothesis · `src/slides2.tsx` Product–Next Step · `src/slides3.tsx` Appendix
- `src/frame.tsx` 공통 장표 틀(챕터 내비·Key Message·출처·페이지)과 가로형 로직트리 컴포넌트(좌표 기반, 직선 엘보 연결)
- `src/data/experiences.json` — 프로덕트와 같은 수험 후기 데이터 (부록 출처 목록 자동 생성)
- `public/shots/` — 실제 화면 캡처. `p-*` B2 Sprint(로컬 빌드에서 Playwright로 캡처, **점수를 입력하지 않은 예시 프로필**, 채점 화면은 점수 영역 제외), `r1-*` Round 1 발표 저장소의 기존 캡처

## 출처
| 구분 | 표기 |
|---|---|
| 최초 문제 발견자 경험·사전 질문 | Source: 최초 문제 발견자 경험 및 사전 가설 탐색 |
| 사용자 검증 (2명, 대면) | Source: AIP02 Round 2 대면 사용자 인터뷰 — 장표에 "대면 인터뷰 내용을 바탕으로 재구성한 응답" 표기 |
| 공식 시험 정보 | Goethe-Institut [B2 연습 자료](https://www.goethe.de/ins/kr/ko/spr/prf/ueb/pb2.html), [Modellsatz Erwachsene](https://www.goethe.de/pro/relaunch/prf/materialien/B2/b2_modellsatz_erwachsene.pdf), Durchführungsbestimmungen B2 |
| 프로덕트 구현·수량 | B2 Sprint 프로젝트 데이터: 후기 26건(ko 6·en 8·ja 12 / 현행 19·이전 5·불명 2), 전략 10, 연습 9세트·60문항, 자료 16 |
| Round 1 | where-to-throw 저장소 `presentation/` (사용자 3명 검증, GPT 입력 편의 경쟁 요소) |
| 과제 요구사항 | AIP 라운드별 수행 항목 5가지 (요청서 기재 기준) |

## 작성 원칙 (검수 결과)
- 최초 문제 발견자의 실제 모의고사 점수·유형별 정답 수·합격선과의 차이는 어떤 장표·캡처에도 없음 (`grep`으로 확인).
- 실제 구현 기능만 소개. 연습문제는 "공식 모델테스트 형식을 참고한 자체 제작(AI 활용) 비공식 문항"으로 표기.
- 사용자 응답은 제공된 인터뷰 내용만 사용, 수치화하지 않음. 가설은 "부분적으로 지지하는 정성적 반응"으로 판단.
- 핵심 가설 문장은 원문 그대로 유지.
- 브라우저 검수: 24장 전부 1920×1080 캡처, 본문 영역 밖으로 나가는 요소·노드 내부 텍스트 잘림 자동 검사, 키보드·URL·새로고침·목차 이동·인쇄 출력 확인, QR 디코딩 결과 = 프로덕트 URL.

## 제작 환경 메모
- 참고 발표자료(aip02-deck.vercel.app)와 Round 1 배포 사이트는 개발 환경 네트워크 정책상 열 수 없어 직접 분석하지 못했다. 디자인은 요청서의 원칙(전략 컨설팅 장표 × 스위스 편집 디자인)에 따라 독자적으로 구성했다.
- AIP Kick-off 자료 원본은 전달받지 못해, 요청서에 적힌 다섯 가지 수행 항목을 기준으로 부록 A1에 반영했다.

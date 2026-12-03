# machbar · 혼자서도 해낼 수 있으니까

Goethe-Zertifikat B2 Lesen·Hören 독학 수험생을 위한 실제 수험 경험 기반 학습 플랫폼. (이전 이름: machbar)

**사이트: https://jurnjihyun-spec.github.io/goetheB2/**  
**AIP02 Round 2 발표자료: https://jurnjihyun-spec.github.io/goetheB2/deck/** (소스: [`presentation/`](presentation/))  
**AIP02 Round 3 발표자료: https://jurnjihyun-spec.github.io/goetheB2/round3/** (소스: [`presentation-r3/`](presentation-r3/))  
**AIP02 Round 3 개선 기록: [`docs/round3/`](docs/round3/)** (Round 2 상태는 `round2-baseline` 브랜치에 보존)
**AIP02 Round 4 v2 개선 기록 (사용자 재검증 이후): [`docs/round4/iteration-after-idi.md`](docs/round4/iteration-after-idi.md)** · v1 기록: [`docs/round4/`](docs/round4/) (v1은 `round4-v1-final` 브랜치, Round 3 최종은 `round3-final` 태그에 보존)

> 시험이 얼마 남지 않은 Goethe-Zertifikat B2 독학 수험생이 **무엇을 · 왜 · 어디서** 공부할지 바로 정하고, 그 자리에서 학습을 시작·기록하도록 돕는 웹 서비스.
> Evidence(실제 수험 경험·공식 정보) → Strategy(규칙 기반 맞춤 계획) → Action(연습·채점·오답 기록)을 하나의 흐름으로 연결한다.

---

## 1. 문제 정의 (AIP)

**Problem Statement** — 시험이 임박한 Goethe B2 독학 수험생은 제한된 시간 안에 합격하기 위해 어떤 학습 전략을 택해야 할지 판단하기 어렵다.

**최초 문제 발견자 상황**: 한국인 학습자, Lesen·Hören 응시, 시험 약 2주 전, 최근 Lesen 모의고사 12/30(합격선 18/30 미달), 보유 모의고사 대부분 소진.

| 질문 | 응답 | 드러난 문제 |
|---|---|---|
| 12/30을 받았을 때 든 생각은? | 2주 안에 합격할 수 있을지 모르겠다 | 현재 위치·남은 거리 판단 불가 |
| 좋은 모의고사 10회분을 무료로 받는다면? | 그래도 어떤 순서로 공부할지 막막할 것 | 자료 부족(B-1)만의 문제가 아님 |
| GPT가 완벽한 14일 계획을 준다면? | 실제 합격에 도움이 될지 믿기 어렵다 | **계획의 근거 부재 (A-3)** |
| 네이버 합격 후기를 찾는 이유는? | 실제 합격자의 공부 방법을 알고 싶어서 | 근거 탐색 비용 (A-2) |

> 이 원인 가설은 한 명의 응답에 기반하며 전체 수험생으로 일반화된 검증 결과가 아니다.

### Issue Tree
- **A. 학습 전략 수립의 어려움**
  - A-1 현재 실력·취약점 진단의 어려움
  - A-2 활용 가능한 학습 방법 탐색의 어려움
  - **A-3 학습 방법의 효과·개인 적합성을 판단할 근거 부족 ← 핵심 원인 가설**
- **B. 학습 전략 실행의 어려움**
  - B-1 모의고사·연습문제 부족
  - B-2 학습 시간 부족
  - B-3 진척도 관리·계획 수정의 어려움

### Solution Hypothesis
실제 Goethe B2 수험 경험과 신뢰할 수 있는 시험 정보를 구조화하고, 이를 사용자의 현재 실력·남은 기간과 연결해 구체적인 학습 전략을 제공하면, 학습 방향 설정 부담과 전략 선택의 불확실성을 줄일 수 있다. 전략에 필요한 연습 자료를 바로 제공하면 계획 수립에서 실행까지 이어진다.

### 기능별 도출 근거

| 기능 | 대응 원인 | 설계 근거 |
|---|---|---|
| 개인 학습 프로필 (Teil별 점수, 취약 유형, 보유 자료) | A-1 | 영역 점수만으로는 Teil별 우선순위를 정할 수 없음. 모르면 비워 두고 진단 과업으로 기록 |
| 수험 경험 아카이브 + 조건 비교 | A-2, A-3 | 후기 26건을 같은 항목으로 구조화·한국어 요약. "비슷한 조건/다른 조건"만 표시하고 % 일치율은 만들지 않음 |
| 반복 전략 목록 (S01–S10) | A-3 | "몇 명이 언급했는가"와 "효과가 입증되었는가"를 분리 표시, 반대 의견 병기 |
| 규칙 기반 맞춤 계획 + "합격자들은 이렇게 했어요"(후기 인용) | A-3, B-2 | 과업마다 이유·전략·사례·공식 출처를 연결 |
| Teil별 연습 (실전/학습 모드, 자동 채점, 근거 하이라이트) | B-1 | 모의고사 소진 문제. 정답 근거·오답 이유·바꿔 말하기 쌍을 함께 제공 |
| 오답노트 + 원인 자기 보고 → 계획 재조정 | B-3 | 가장 많이 고른 원인에 따라 분석 과업 종류를 바꿈 |
| A/B 검증 모드 | 가설 검증 | 근거 표시 유무만 다른 두 버전 |

### 기존 대체재 대비 (기능 독점이 아닌 경험의 통합)
- **ChatGPT**: 맞춤 계획·문제 생성이 가능하다. 다만 매번 상황을 설명하고, 근거를 확인하고, 자료를 요청하고, 결과를 따로 관리해야 할 수 있다. machbar는 조사된 후기·출처·계획·연습·기록을 한 흐름으로 묶는다.
- **블로그·해외 커뮤니티**: 정보가 흩어져 있고 언어가 다르다. machbar는 한·영·일 후기를 같은 기준으로 구조화해 한국어로 요약한다.
- **모의고사 사이트**: 문제 풀이를 학습 전략·계획과 연결한다.

---

## 2. 실행 방법

```bash
npm install
```

```bash
npm run dev        # 개발 서버 http://localhost:5173
```

```bash
npm run build      # dist/ 정적 파일 생성 (서버·API 키 불필요)
```

```bash
npm run validate   # 데이터·채점·계획 알고리즘 검수 (715개 검사)
```

```bash
npm run gen:audio  # (선택) 듣기 대체 음원 재생성 — espeak-ng, ffmpeg 필요
```

### 배포
- **Vercel / Netlify**: 빌드 명령 `npm run build`, 출력 디렉터리 `dist`.
- **GitHub Pages (자동)**: `main`에 push하면 `.github/workflows/deploy.yml`이 검수(`validate`) → 빌드 → Pages 배포를 실행한다. 저장소 Settings → Pages → Source를 **GitHub Actions**로 한 번 설정해야 한다.
- **GitHub Pages (수동)**: `vite.config.ts`의 `base`가 기본 `./`(상대 경로)이고 해시 라우팅을 써서 하위 경로에서도 새로고침이 동작한다. `dist/`를 gh-pages 브랜치에 올리면 된다.

### 유료 API·키·서버
없음. 런타임 LLM 호출 없음. 사용자 데이터는 브라우저 LocalStorage(`b2sprint:v1`)에만 저장된다.

---

## 3. 화면 구성

디자인 원칙: 한 화면에 주인공 하나(홈의 "지금 할 것" 카드), Pretendard 단일 서체, 큰 본문(16px+), 회색 단계로 위계, 초록 한 가지 강조색, 쉬운 해요체 문구. 같은 Teil의 할 일은 묶어서 보여 준다.


| 경로 | 화면 | 내용 |
|---|---|---|
| `#/` | 오늘 공부 | D-day, 오늘 과업·완료율, **전체 계획 진행률·영역별 진행률(R4)**, 끝내지 못한 과업 처리(R4), 최근 학습, 바로 학습 시작 |
| `#/plan` | 공부 계획 | **주차별 로드맵(R4)**, **계획 수정·일정 조정 + 미리보기(R4)**, 날짜별 과업, Teil별 배분과 규칙, 진단 반영, 변경 기록 |
| `#/diagnosis` | 간편 학습 진단 (R4) | 모의고사 없이 11~15문항으로 먼저 공부할 영역 찾기. 공식 점수·등급 계산 안 함 |
| `#/notebook` | 단어장 | **B2 어휘 학습(R4, 1,018개 · 오늘의 단어 · 플래시카드 · 간격 복습 · 비교 학습)** / 나만의 단어장 |
| `#/practice` | 문제 풀기 | Teil별 형식·요구 능력·오답 원인·전략, 실전/학습 모드, 전체 모의고사 |
| `#/practice/run/:set` | 집중 풀이 화면 | 타이머, 자동 채점, 근거 하이라이트, 오답 이유, 바꿔 말하기, 어휘, 오답 원인 선택 |
| `#/review` | 오답노트 | 영역·Teil별 정답률, 오답노트 재풀이·원인·메모·해결, 원인 분포, 누적 학습 시간 |
| `#/evidence` | 합격 후기 | 수험 경험 26건, 필터 7종, 조건 비교, 반복 전략 S01–S10 |
| `#/resources` | 자료 | 공식 자료, 모의고사, 듣기 콘텐츠, 교재 (무료/유료, 확인일) |
| `#/profile` | 프로필 | 조건 수정, 백업 내보내기/복원, 전체 초기화 |
| `#/about` | 방법과 한계 | |
| `#/lab` | A/B 검증 | 메뉴에 노출되지 않음 |

---

## 4. 자료 조사 결과

### 조사 환경에 대한 고지 (중요)
- 개발 환경의 네트워크 정책 때문에 **원문 페이지에 직접 접속할 수 없었다**(허용 호스트 추가 요청은 환경 서비스에서 거부됨). 대신 **웹 검색 엔진이 색인한 원문 발췌(제목·URL·본문 인용)** 로 각 후기의 내용을 확인했다.
- 따라서 링크는 "검색 색인에 존재하는 URL"이며, **실시간 HTTP 접속 여부는 확인하지 못했다.** 배포 후 아래 [링크 점검](#링크-점검)을 1회 실행하기를 권한다.
- **네이버 블로그와 Reddit은 검색 도구의 크롤링 정책상 접근이 차단**되어 수집하지 않았다. 우회하지 않았다. 이 때문에 한국어 후기는 학원·강의 사이트 후기 게시판 위주로 6건만 확보되었다.
- 확인되지 않은 항목은 모두 `null`이고, 점수·기간·공부 시간을 추측해 채우지 않았다.

### 수험 경험 데이터베이스 — `src/data/experiences.json`
26건: 영어 8 · 일본어 12 · 한국어 6. 현행 형식(2019 개정 이후) 20건, 구형식 4건(표시함), 불명 2건. 불합격·재응시가 포함된 사례 4건(JP-04 Hören 3회 불합격 후 합격, JP-05, JP-09 Lesen 57점 불합격, JP-11 구형식 Lesen 기준 미달).

필드: `id, title, author, platform, sourceType, url, extraUrls, publishedAt, checkedAt, language, examType, examVersion, formatEra, modules, result{overall,lesen,hoeren}, prepPeriod, prepDays, priorLevel, mockScoresBefore, actualScores, dailyStudyTime, studyMode, textbooks, websites, lesenMethods, hoerenMethods, hardParts, effectiveMethods, regrets, quotes(짧은 발췌), summaryKo, limitations, strategies, verification`

| ID | 출처 | 언어 | 핵심 |
|---|---|---|---|
| EN-01 | [Monoglot Anxiety](https://www.monoglotanxiety.com/blog/how-i-passed-the-goethe-b2-german-exam-with-a-nearly-perfect-score/) | en | 2주·8시간 형식 대비, 듣기 미연습 후회 |
| EN-02 | [Substack](https://travelwmarina.substack.com/p/taking-the-goethe-b2-exam) | en | 청소년용·컴퓨터 시험 진행 방식 |
| EN-03 | [kindexpat](https://kindexpat.wordpress.com/2016/07/05/goethe-zertifikat-b2-prufung-personal-experience/) | en | 구형식. 어휘 부족, 들으며 읽기의 어려움 |
| EN-04 | [Yet Another Language](http://yetanotherlanguage.blogspot.com/2013/01/passing-goethe-zertifikat-b2-exam-post.html) | en | 구형식. Lesetraining B2 + Anki |
| EN-05 | [LinkedIn](https://www.linkedin.com/pulse/how-i-scored-390-400-goethe-zertifikat-b2-practical-1-kulshreshtha) | en | 390/400. Teil 2 연결어·소거법, 스크립트 확인 |
| EN-06 | [language-learners forum](https://forum.language-learners.org/viewtopic.php?t=5807) | en | 구형식. 듣기·읽기·고르기 동시 수행의 어려움 |
| EN-07 | [AroAro's log](https://forum.language-learners.org/viewtopic.php?t=15955&start=290) | en | 2023. 라디오 음성·배경 소음 |
| EN-08 | [Prohairesis' log](https://forum.language-learners.org/viewtopic.php?t=5912&start=10) | en | 느린 음성 의존 후회 |
| JP-01 | [Vollmond](https://vollmond.online/zertifikat/goethe-b2-2months) | ja | 2개월, L77/H63. 한 회차 정밀 복습 |
| JP-02 | [Vollmond](https://vollmond.online/zertifikat/goethe-b2) | ja | 입문부터 1.5년, L63/H67 |
| JP-03 | [Vollmond](https://vollmond.online/zertifikat/goethe-b2-uni) | ja | 대학 수업만, Hören 합격선 근처 |
| JP-04 | [Vollmond](https://vollmond.online/zertifikat/goethe-b2-2022) | ja | Hören 57→57→47→70, 받아쓰기·A2 어휘 재점검 |
| JP-05 | [note](https://note.com/rubys8arks/n/nd06b5b11b7e8) | ja | 독학 1.5년, 2회차 합격 |
| JP-06 | [note](https://note.com/akirayamada/n/n2040b4d63b76) | ja | 9개월, Anki 3,000단어 |
| JP-07 | [note](https://note.com/natsubohtiger/n/n52a8e0ce5602) | ja | 모듈별 분할 합격 |
| JP-08 | [note](https://note.com/schnell_de/n/n0b3169401f5d) | ja | 모의 4회 점수 공개 |
| JP-09 | [note](https://note.com/hokuro_panda/n/na44d653bd015) | ja | Lesen 57 불합격(1문항 차), 어휘 360 |
| JP-10 | [Hatena](https://daredoitsu.hatenablog.com/entry/2020/04/18/185926) | ja | L80/H70, 문제집 단어 400~500 |
| JP-11 | [frohetraeume](https://frohetraeume.jp/goethe-b2/) | ja | 구형식. 공식 음원 반복 + 쉐도잉 |
| JP-12 | [muragon](https://facciamo-la-musica.muragon.com/entry/1764.html) | ja | Hören 읽기 시간·선읽기 공략 |
| KR-01 | [독일정원](https://derdeutschegarten.com/bbs/board.php?bo_table=review&wr_id=172) | ko | 교재 1권 + 괴테 모의 3회 + 오답 정리, 실제 읽기 -5점 |
| KR-02 | [독일정원](https://derdeutschegarten.com/bbs/board.php?bo_table=review&wr_id=223) | ko | 쉐도잉 4단계, 안내 멘트 동안 선읽기 |
| KR-03 | [독일정원](https://derdeutschegarten.com/bbs/board.php?bo_table=review&wr_id=279) | ko | 개정 직후, 2개월 유형별 접근 |
| KR-04 | [dasdeutsch](https://dasdeutsch.com/after/2659?mod=document&uid=2659) | ko | 새 유형 문제집 3종 2개월, 듣기 체감과 실제 점수 차이 |
| KR-05 | [시원스쿨](https://germany.siwonschool.com/?s=exam&p=review&m=view&sno=53) | ko | 2018 구형식, telc B1 직후 |
| KR-06 | [김범식 독일어학원](https://www.bskseoul.kr/board/board03_2.php?ptype=view&idx=16310) | ko | 주간 단어 시험 |

### 반복 전략 — `src/data/strategies.ts`
| ID | 전략 | 언급 사례 수 |
|---|---|---|
| S03 | 문제집·지문 속 모르는 단어 수집 | 10 |
| S01 | 실전 조건 모의고사 | 7 |
| S09 | 실제 방송 음성 노출 | 5 (반대 의견 3) |
| S05 | 스크립트 확인·받아쓰기 | 4 |
| S02 | 근거 문장 찾기·정밀 복습 | 3 |
| S07 | 문제 읽기 시간 활용(선읽기) | 3 (어려움 호소 2) |
| S08 | 형식·유형별 접근법 숙지 | 3 |
| S04 | 바꿔 말하기 정리 | 2 |
| S06 | 반복 청취·쉐도잉 | 2 |
| S10 | Lesen Teil 2 연결 단서 + 소거법 | 1 |

> 언급 수는 효과의 증거가 아니다. 화면에서도 같은 문구로 고지한다.

### 공식 시험 정보 — `src/data/official.ts`
출처: [Modellsatz Erwachsene PDF](https://www.goethe.de/pro/relaunch/prf/materialien/B2/b2_modellsatz_erwachsene.pdf), [온라인 Lesen](https://bfu.goethe.de/b2_mod_2MX6/lesen.php) / [Hören](https://bfu.goethe.de/b2_mod_2MX6/hoeren.php), [Durchführungsbestimmungen](https://www.goethe.de/pro/relaunch/prf/de/Durchfuehrungsbestimmungen_B2.pdf)

| 모듈 | Teil | 형식 | 문항 | 시간·재생 |
|---|---|---|---|---|
| Lesen 65분 | 1 | 포럼 글 4명 — 누가 말했나 (반복 선택 가능) | 1–9 | 18분 |
| | 2 | 기사 문장 삽입 a–h, 2개 미사용 | 10–15 | 12분 |
| | 3 | 기사 a/b/c | 16–21 | 12분 |
| | 4 | 의견 a–h ↔ 제목, a 예시, 1개 미사용 | 22–27 | 12분 |
| | 5 | 규정문 단락 제목, 4개 미사용 | 28–30 | 6분 |
| Hören 약 40분 | 1 | 짧은 텍스트 5개 × 2문항 (진위 + 3지선다) | 1–10 | 1회, 읽기 15초 |
| | 2 | 라디오 인터뷰 a/b/c | 11–16 | 2회, 읽기 90초 |
| | 3 | 토론 — 누가 말했나 | 17–22 | 1회, 읽기 60초 |
| | 4 | 강연 a/b/c | 23–30 | 2회, 읽기 90초 |

채점: 30문항 × 1점 → ×3.33 반올림 → 100점. **모듈별 60점(=18문항) 이상 합격.** 사전·휴대폰 사용 불가. 듣기 후 답안 옮기기 5분.

---

## 5. 학습 계획 알고리즘 (`src/lib/planner.ts`)

결정적(deterministic) 규칙 기반. 같은 입력이면 같은 계획.

1. **Teil 정답률 추정**: 최근 연습 기록 0.6 + 입력 점수 0.4 → 둘 중 하나만 있으면 그 값 → 영역 점수만 있으면 균등 적용 → 없으면 "정보 없음"(진단 대상).
2. **Teil 우선순위** = `(1 − 정답률) × 문항 수` (예상 감점 문항) × `단기 훈련 가능성`(설계 가정 0.7–0.9) × `취약 표시 1.25` × `정답률 ≥80%면 0.5(유지)`.
   → 가장 낮은 Teil에 몰지 않고, **문항 수(배점)** 와 **훈련 가능성**을 함께 본 비례 배분.
3. **Lesen·Hören 균형**: 목표 원점수 21/30(합격선 18 + 여유 3)까지의 부족분 비율로 0.5에서 ±0.2 조정, **30–70% 범위**. 점수를 모르는 영역은 15/30으로 가정. 여유를 두는 근거: KR-01(실제 점수가 모의 체감보다 약 5점 낮음), JP-09(1문항 차 불합격).
4. **단계 배치** (남은 일수 N, 오늘~시험 전날):
   - 첫날: 정보 없는 Teil 진단 세트 + 남은 시간에 알려진 영역 훈련
   - 모의고사: N≥21 3회, N≥10 2회, N≥5 1회. 마지막 회차는 시험 3일 전. 하루 120분 미만이면 영역별로 이틀에 나눔.
   - 마지막 날(N≥3): 컨디션 조절(형식 확인·오답 복습)
   - 나머지: 집중 훈련 — 하루 예산 × 영역 비율 안에서 가중 라운드로빈으로 Teil을 고르고, 과업 묶음 배치
5. **과업 묶음**: Lesen = 시간 제한 풀이 → 근거 문장 찾기 → 바꿔 말하기 5쌍 → 어휘 15개 / Hören = 실전 조건 풀이 → 스크립트 확인 → 선읽기 훈련 → 받아쓰기 → 쉐도잉.
6. **연습 소스 순서**: 앱 세트(실전) → 공식 모델테스트 → 보유 교재 → 앱 세트 재풀이(학습 모드).
7. **기록 반영**: 연습 결과가 정답률을 갱신해 배분이 바뀜. 오답노트 최다 원인에 따라 과업 순서·종류 교체 (예: "말하는 속도" → 쉐도잉 우선, "시간 부족" → Teil별 시간 체크포인트 리허설).
8. **스냅샷**: 과업을 시작·완료한 날의 목록은 저장되어 이후 기록이 바뀌어도 흔들리지 않음. 필요하면 "다시 계산".

점수 상승 폭·합격 확률은 계산하지 않는다. 7·14·21·30일 등 모든 기간을 지원한다(`npm run validate`에서 검사).

---

## 6. 자체 제작 연습문제 (`src/data/practice/`)

### Round 3 개선 세트 B (`src/data/practice/setB/`)
- Round 3 사용자 인터뷰("단어 수준이 조금 쉬운 것 같음. paraphrasing이나 낚시용 어휘가 필요할 듯")를 바탕으로 Lesen 1–5·Hören 1–4를 다시 만든 세트. Teil별 파일에서 따로 작성·검토했다.
- 문항마다 확장 해설(`ItemDetail`): 근거·정답의 한국어 뜻, 바꿔 쓰기 유형 A~E, 오답마다 유형과 이유, 핵심 어휘(`src/data/lexicon.ts` 262개 표제어), 헷갈리는 말.
- 별도 AI 검토 에이전트의 Teil별 검토를 반영했다(전문가 검토 아님). 근거·결과: [`docs/round3/`](docs/round3/).
- 진단 스크립트: `npx tsx scripts/diagnose.ts A|B [lesen|hoeren]` (근거↔정답 겹침, 정답 길이 단서, 지문 기반 오답 비율, 문장 길이 등).
- 화면: CBT 실전 모드(시작 화면·번호판·미응답 표시·글자 크기·제출 확인·자동 제출), 학습 모드(문항별 정답 확인·본문 단어 조회), 단어장·플래시카드(`#/notebook`), 비교 연구 모드(`#/research`, 일반 메뉴 미노출).

### Round 2 세트 A
- Lesen Teil 1–5 각 1세트(30문항), Hören Teil 1–4 각 1세트(30문항, 스크립트 포함). 전체 모의고사 = 세트 묶음(`MOCK_EXAMS`). 세트를 추가하면 자동으로 늘어나는 구조다.
- 문항마다 정답·근거 문장(원문 부분 문자열)·해설·오답 선택지 이유·바꿔 말하기 쌍이 있다. 세트마다 어휘가 있다.
- **비공식 AI 제작 문항**이며 기출이 아니다. 화면마다 고지한다. 공식 모델테스트의 Teil 구성만 참고했다.
- 검수(`npm run validate`): 근거 문장이 지문에 실제 존재하는지, 정답이 선택지에 있는지, 매칭형 중복 정답·미사용 선택지 수가 공식 형식과 같은지, 문항 번호, 3지선다 정답 분포.

### 듣기 음원
1. **기기 독일어 TTS(SpeechSynthesis)** 우선. 화자 성별에 맞는 음성을 고르고, 음성이 하나뿐이면 음높이로 화자를 구분한다. Chrome의 긴 발화 중단 문제를 피하려고 문장 단위로 재생한다.
2. 독일어 음성이 없는 기기 → **espeak-ng로 미리 만든 대체 음원**(`public/audio/*.mp3`, 54개 구간, 3.7MB). 기계음이라는 안내와 함께 공식 음원으로 보완하라고 표시한다. espeak-ng는 GPLv3 소프트웨어이고, 생성된 음성 파일에는 라이선스 제약이 없다.
3. 실전 모드: 공식 읽기 시간 카운트다운 → 자동 재생, 정해진 횟수(1/2회)만, 일시정지 없음. 학습 모드: 텍스트·문장 단위 반복 재생, 속도 0.75–1.1×, 스크립트 보기. 채점 후: 스크립트에 근거 문장 하이라이트.
- Round 3: 화자별로 다른 음성(부족하면 음높이·속도로 구분), 화자 전환 간격, 라디오 징글·안내 차임(Web Audio 합성), 실전 진행에 지시문 안내와 답 확인 시간 추가. 세트 B 대체 음원은 **SVOX Pico**(`pico2wave`, Apache-2.0)로 만들고, 남성 화자는 ffmpeg로 음높이를 낮췄다(`npm run gen:audio`).
- 검토했지만 쓰지 않은 대안: Piper TTS(Thorsten 음성)는 모델 다운로드 호스트가 차단되어 쓰지 못했다. MBROLA 독일어 음성은 비상업 라이선스라 배포용으로 쓰지 않았다.

---

## 7. A/B 사용자 검증 (AIP Round 2)

가설: *근거(수험 사례·추천 이유·출처)를 함께 보여 주는 맞춤 계획(B)은 같은 계획을 근거 없이 보여 줄 때(A)보다 신뢰도와 전략 선택 확신을 높인다.*

- `?v=A` — 계획만 (추천 이유·사례·출처·근거 메뉴 숨김)
- `?v=B` — 같은 계획 + 근거 표시
- `?v=off` — 해제. 파라미터 없이 접속하면 일반 모드(근거 표시)로 동작한다.
- 모드는 세션 동안 유지된다(sessionStorage). 화면 우하단에 작은 `TEST A/B` 배지가 표시된다.
- **동일성 보장**: 계획 생성 함수는 variant를 입력으로 받지 않는다. 브라우저 테스트에서 A/B 전체 과업 목록 일치를 확인했다(136개).
- `#/lab`: 진행 절차, 7점 척도 사후 설문 5문항(신뢰·확신·명확성·이유 이해·사용 의향), 응답 CSV/JSON 내보내기. **실제로 입력된 응답만 저장하며, 결과를 생성하거나 통계 결론을 표시하지 않는다.**
- 권장: 참가자 간(between-subjects) 비교. 같은 프로필 조건으로 진행한다.

---

## 8. 검수 결과 (이번 빌드)

| 항목 | 결과 |
|---|---|
| 후기 출처 존재 | 26건 모두 검색 색인에서 URL·제목·발췌 확인. 실시간 접속은 미확인(환경 제약) |
| 확인되지 않은 정보 추가 | 미확인 항목은 null. 발췌에 없던 점수·기간은 채우지 않음 |
| 계획이 입력에 따라 달라짐 | 시험일·하루 시간·영역·Teil 점수·취약 유형·오답 원인별 변화 자동 검사 통과 |
| 추천 근거 ↔ 자료 연결 | 전략 ↔ 사례 양방향 참조 자동 검사 통과 |
| 정답·해설 정확성 | 근거 문장 실재, 정답 유효성, 매칭 형식 자동 검사 + 수동 검토. 브라우저에서 정답 키 입력 시 9/9 |
| 음원 재생 | 헤드리스 Chromium(독일어 TTS 없음) → 대체 mp3 자동 선택, 재생 진행(currentTime) 확인. TTS 경로는 실제 기기에서 확인 필요 |
| 자동 채점 | 의도적 오답 2개 → 4/6 정확 |
| 새로고침 후 기록 유지 | 오답노트 7건·풀이 기록 유지 확인 |
| 모바일 | iPhone 13 뷰포트, 가로 넘침 없음, 하단 탭 |
| API 키 | 불필요 |
| 콘솔 오류 | 없음 |

### 링크 점검
네트워크가 열린 환경에서 실행:
```bash
node -e "const d=require('./src/data/experiences.json');for(const e of d.experiences)fetch(e.url,{method:'GET',redirect:'follow'}).then(r=>console.log(r.status,e.id)).catch(x=>console.log('ERR',e.id,x.message))"
```

---

## 9. 구현 / 미구현

**구현**: 온보딩·프로필 수정, 수험 경험 아카이브(필터 7종·조건 비교·상세·원문), 반복 전략, 규칙 기반 계획(진단·훈련·모의·조절, 7~30일+), 오늘의 과업(시작·완료·소요 시간·결과 기록), 추천 근거 드로어, Lesen 5개·Hören 4개 Teil 연습(실전/학습), 전체 모의고사, 자동 채점·해설·근거 하이라이트·어휘, 오답노트(원인·메모·재풀이·해결), Teil별 추이, 오답 기반 계획 재조정, 자료 라이브러리, 백업·복원·초기화, A/B 모드·설문.

**미구현·한계**
- Teil별 연습 세트가 1세트씩이라 전체 모의고사도 같은 문항이다(구조는 확장 가능).
- 네이버 블로그·Reddit 후기 미포함. 한국어 사례가 적다.
- 링크 실시간 접속 확인을 하지 못했다.
- 기기 간 동기화 없음(백업 파일로 이동). 실시간 웹 검색·새 문제 생성 없음.
- TTS 품질은 기기마다 다르고, 실제 시험의 라디오 음질·배경 소음은 재현하지 못한다.
- 자체 제작 문항의 난이도가 실제 시험과 같다는 보장이 없다. 원어민 검수를 거치지 않았다.
- 단기 훈련 가능성 계수는 설계 가정이며 효과를 측정한 값이 아니다.

## 10. 폴더 구조
```
src/
  data/experiences.json   수험 경험 DB
  data/strategies.ts      반복 전략
  data/official.ts        공식 시험 구조·출처
  data/resources.ts       자료 라이브러리
  data/practice/          자체 제작 Lesen·Hören 세트
  lib/planner.ts          계획 알고리즘
  lib/matching.ts         사례–프로필 조건 비교
  lib/audio.ts            TTS / 대체 음원 재생
  lib/storage.ts          LocalStorage 상태·백업
  lib/ab.ts               A/B 모드
  pages/, components/     화면
scripts/validate.ts       검수, scripts/gen-audio.ts 음원 생성
public/audio/             espeak-ng 대체 음원
```

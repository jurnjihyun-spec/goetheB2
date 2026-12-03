# Round 4 v2 — 사용자 재검증 이후 추가 개선 기록

Round 4 v1을 Goethe B2 응시 예정자 두 명에게 보여 준 뒤 받은 피드백을 바탕으로 한 개선 단계예요. 새 라운드가 아니라 Round 4 안의 반복(iteration)이에요.

- v1 보존: 브랜치 `round4-v1`, `round4-v1-final` (v1 배포 상태 그대로, 커밋 412c227)
- v2 작업: 브랜치 `round4-v2` → `main` 배포
- 상단 메뉴는 그대로예요: 홈 / 공부 계획 / 문제 풀기 / 단어장 / 오답노트 / 수험 가이드
- 사용자 이름은 익명화했어요(User A / User B). 이 문서의 v2 기능은 아직 사용자에게 다시 확인받지 않았어요. 재검증 결과는 미리 쓰지 않아요.

---

## 1. 피드백 요약 (익명)

| | 피드백 (뜻이 바뀌지 않게 정리) |
|---|---|
| User A | 전체적으로 좋지만, 매일 같은 시간만 공부해야 하는지 물었어요. 쉬는 날을 정하고 싶고, 공부하지 못한 날이 생기면 남은 계획도 거기에 맞춰 바꾸고 싶다고 했어요. |
| User B | 단어를 따로 공부하는 기능은 좋지만, 외운 뒤 제대로 외웠는지 테스트할 수 있으면 좋겠다고 했어요. |

## 2. 사용자별 Pain Point

**User A — 계획의 유연성**
- 날짜마다 공부할 수 있는 시간이 다른데, v1은 하루 시간 하나만 받았어요(날짜별 조정은 있었지만 찾기 어려웠어요).
- 쉬는 날을 계획에 넣는 방법이 눈에 띄지 않았어요.
- 하지 못한 날이 생기면 남은 계획을 어떻게 고칠지 고르는 단계가 부족했어요(v1은 과업만 다뤘고, 하지 못한 신규 어휘는 다루지 않았어요).

**User B — 어휘 성취 확인**
- 플래시카드는 "알아요/헷갈려요/몰라요" 자기 평가뿐이라 실제로 기억하는지 확인할 방법이 없었어요.
- 학습량(몇 개 봤는지)만 보이고 성취도(얼마나 맞히는지)는 보이지 않았어요.

## 3. Pain Point → 기능 대응

| Pain Point | v2 기능 | 위치 |
|---|---|---|
| 날짜마다 공부 시간이 다름 | 평일/주말 시간 따로(주말 쉬기 포함), 날짜별 "공부 시간 바꾸기" | 공부 계획 → 계획 수정 · 날짜 선택 후 바로가기 |
| 쉬는 날을 넣기 어려움 | 날짜를 고르면 바로 "쉬는 날로 지정 / 쉬는 날 해제" 버튼. 그날 미완료 과업은 다른 학습일로 옮김 | 공부 계획 → 날짜 선택 |
| 못 한 날 이후 계획 조정 | "완료하지 못한 학습이 있어요…" 안내 + 4가지 선택(다음 학습일 / 분산 / 우선순위 낮은 과업 제외 / 기존 계획 유지). 하지 못한 신규 어휘도 포함 | 홈, 공부 계획 |
| 바뀌는 내용을 알기 어려움 | 실제 계획 데이터로 만든 미리보기 → 확인 후 적용 | 모든 계획 변경 |
| (확장) 기록에 맞는 다음 학습 | 규칙 기반 추천(문제풀이 기록, 어휘 테스트 결과). 기록이 적으면 판단 보류 | 공부 계획 → "학습 기록으로 본 추천" |
| 외웠는지 확인 불가 | 어휘 테스트 3종(뜻 고르기 / 형태가 비슷한 단어 / 바꿔 말하기), 객관식 | 단어장 → 단어 테스트 |
| 성취도가 안 보임 | 결과 화면(전체·정답·오답·정답률, 문항별 해설), 자기 평가와 분리 | 테스트 결과 |
| 틀린 단어를 다시 보기 | 틀린 단어 → 다음 학습일 복습에 먼저. 다시 학습 · 다시 테스트 | 단어장 → 취약 어휘 복습, 오답노트 상단 |

## 4. 구현 내용

### 4-1. 유연한 계획과 Day Off
- **기본 시간 + 주말 시간**: `Profile.weekendMinutes` 추가(null = 평일과 같음, 0 = 주말 쉬기). 계획 수정 → "시험일 · 공부 시간 · 영역" 탭.
- **날짜별 공부 가능 시간**: `capFor(state, date)` 한 곳에서 계산(기본/주말 시간 → 날짜 조정: 평소대로·줄이기·늘리기·쉬는 날·직접 입력).
- **Day Off**: 공부 계획에서 날짜를 누르면 "쉬는 날로 지정 / 쉬는 날 해제 / 공부 시간 바꾸기" 버튼이 바로 보여요. 누르면 미리보기가 바로 열려요.
  - 새 과업을 배정하지 않아요. 로드맵에는 "쉬는 날"로 표시하고 "미완료"로 세지 않아요.
  - 그날로 옮겨 와 있던 미완료 과업, 오늘을 쉬는 날로 바꿀 때 오늘의 미완료 과업은 다음 학습일들로 나눠 옮겨요(하루 공부 시간의 40%까지). 자리가 없으면 빼고 미리보기에서 알려 줘요.
  - 모의고사가 쉬는 날에 걸리면 가까운 학습일(앞쪽 우선)로 옮겨요.
  - 이미 끝낸 과업은 쉬는 날로 바꿔도 기록과 진행률에 남아요.
  - 지난 날을 쉬는 날로 둔 경우 그날 미완료나 "못 한 어휘"로 세지 않아요.

### 4-2. 하지 못한 학습 재조정
안내 문구: **"완료하지 못한 학습이 있어요. 남은 일정에 맞춰 공부 계획을 조정할까요?"** (홈 · 공부 계획). 자동으로 다음 날에 쌓지 않아요.

| 선택 | 과업 | 하지 못한 신규 어휘 |
|---|---|---|
| 다음 학습일에 배치 | 다음 학습일에 모아요. 그날 공부 시간의 60%를 넘으면 경고 | 다음 학습일 신규 어휘 +N (하루 추가는 목표의 50%와 5개 중 큰 값까지, 넘는 양은 기존처럼 뒤로) |
| 남은 학습일에 분산 | 하루 40%까지만, 중요도 순으로 나눠요 | 다음 3학습일에 나눠 더해요 |
| 우선순위 낮은 과업 제외 | 낮은 과업(보조 과업, 유지 단계 Teil)은 빼고 나머지는 분산 | 분산과 같아요 |
| 기존 계획 유지 | 바꾸지 않고 안내만 닫아요 | 단어는 미학습으로 남아 다음 순서에 그대로 나와요 |

미리보기 예 (실제 화면, 테스트 프로필):
- "Lesen 연습 2개, Hören 연습 4개: 오늘 1개, 12/4(금) 1개, … 에 나눠 배치"
- "미완료 신규 어휘 30개: 오늘 +10개, 12/4(금) +10개, 12/5(토) +10개로 다음 3학습일에 분산"
- 시간이 모자라면: "자리가 없는 과업 11개(…)는 계획에서 빼요."

하지 못한 신규 어휘는 사라지지 않아요. 단어 자체는 미학습으로 남아 다음 날 순서에 다시 나오고, `vocabDelta`(날짜별 신규 어휘 증감)로 따라잡을 양만 정해요.

### 4-3. 학습 결과 기반 추천 (규칙 기반, AI API 없음)
| 규칙 | 조건 | 추천 |
|---|---|---|
| 반복 오답 Teil | 2회 이상 · 10문항 이상 풀었고 정답률 60% 미만 | "Lesen Teil 3 복습 비중 늘리기" → 우선 공부할 영역에 추가 |
| 기록 부족 | 2회·10문항 미만 | 취약 영역으로 단정하지 않고 "기록이 적은 영역은 아직 판단하지 않아요" 안내만 |
| 어휘 테스트 오답 많음 | 최근 7일 8문항 이상 · 틀린 단어 8개 이상 또는 정답률 60% 미만 | 다음 학습일 신규 어휘를 절반으로 줄이고 틀린 단어 복습 먼저 |

추천은 "미리 보기 → 이대로 적용"을 눌러야 계획에 반영돼요. "닫기"를 누르면 다시 보이지 않아요. 이 추천은 사용자가 직접 요청한 기능이 아니라 요구를 확장한 개선이에요.

### 4-4. 기록 보존과 진행률
- 계획을 바꿔도 완료 과업, 문제풀이 기록, 개인 단어장, 어휘 학습 기록, 어휘 테스트 결과, 오답노트, 진단 결과는 그대로예요(계획 관련 값만 `adjust`에 저장).
- 진행률 = 완료한 과업의 배정 시간 ÷ 현재 전체 계획의 배정 시간. 쉬는 날은 분모에 없고 미완료로 세지 않아요. 계획이 바뀌어 분모가 달라지면 미리보기에 "진행률 기준도 바뀌어요: a% → b%"로 알려 줘요.

### 4-5. 어휘 테스트
- **들어가는 곳 (모두 선택, 필수 아님)**
  - 오늘의 단어를 마친 화면: "오늘 학습한 단어를 제대로 기억하고 있는지 확인해 보세요. [어휘 테스트 시작]"
  - 단어장 → 단어 테스트
  - 오답노트 상단, 단어장 → 취약 어휘 복습
- **범위**: 오늘 학습한 단어 / 지금까지 학습한 단어 / 틀린 단어 다시 / 형태가 비슷한 단어 / 바꿔 말하기. 기본 10문항이고, 문항이 모자라면 있는 만큼 내요. 단어가 3개 미만이면 시작 버튼을 막고 이유를 보여 줘요.
- **모바일**: 보기 버튼 높이 48px 이상, 한 화면에 한 문제, 가로 넘침 없음(실제 브라우저 확인).
- **정답 위치**: 테스트마다 정답 자리를 a~d에 고르게 돌린 뒤 섞어요.

## 5. 어휘 테스트 문항 구성

| 유형 | 수 | 만드는 방식 |
|---|---|---|
| A. 뜻 고르기 | 학습 단어 1,018개 전체에서 자동 생성 | 독일어 → 한국어 뜻. 오답 보기는 **같은 품사**이면서 **다른 뜻 묶음**이고 뜻풀이 낱말·핵심 글자·유의어 묶음이 겹치지 않는 단어로만 골라요(정답이 둘처럼 보이지 않게). |
| B. 형태가 비슷한 단어 | 37문항 | 같은 형태 묶음(-heben, fordern/fördern, -halten, -stellen, -nahme, -setzen, -kunft, -kommen, -lassen, -treten, -stehen, -geben, -führen, -richten)에서 문맥 빈칸 |
| C. 바꿔 말하기 | 22문항 | 독일어 문장 → 가장 가까운 독일어 표현. 요구 예시(verzichten → ohne zusätzliche Hilfe auskommen) 포함 |

- 뜻은 machbar·wortkalr 어휘 데이터(`src/data/vocab/words.json`)에 있는 것만 써요. 해설의 보기 뜻도 같은 데이터에서 가져와요.
- 문항마다 관련 단어 id를 연결했고, 모두 데이터에 있는지 자동 검사해요.
- **검토 (자체 검토)**: 59문항(B 37 + C 22)을 정답이 하나인지, 오답이 문법적으로는 들어가도 문맥상 틀린지, 문장이 자연스러운지 제작 과정에서 하나씩 확인했어요. 검토하면서 고친 예: F07은 "die Frist festhalten(기한을 적어 두다)"도 말이 될 수 있어서 보기를 behalten으로 바꿨어요. P22는 "an den Termin erinnern"이 Bescheid sagen과 가까울 수 있어서 다른 보기로 바꿨어요. 원어민이나 전문가가 검수한 것은 아니에요.
- 자동 검사(`scripts/validate.ts`): 보기 4개가 서로 다른지, 빈칸이 하나인지, 강조 표현이 문장에 있는지, 단어 id가 있는지, 해설이 있는지, 뜻 고르기 오답 보기 규칙(146개 단어 표본), 정답 위치 분포(400문항)를 검사해요.

## 6. 결과 → 다음 학습

| 결과 | 반영 |
|---|---|
| 틀림 (뜻 고르기) | 그 단어: `tLast = wrong`, 틀린 횟수 +1, 다음 복습일을 늦어도 내일로 당겨요 |
| 틀림 (형태가 비슷한 단어) | 정답 단어와 내가 고른 단어를 함께 복습에 넣어요 |
| 틀림 (바꿔 말하기) | 문항에 연결된 관련 단어를 모두 복습에 넣어요 |
| 아직 학습하지 않은 단어가 틀림 | 복습 목록에만 넣고(`viaTest`), **학습한 단어 수에는 더하지 않아요** |
| 맞힘 | `tLast = ok`. 틀린 단어 목록에서 빠지지만, 자기 평가(알아요 등)나 복습 간격은 바꾸지 않아요 |
| 다음 학습일 | 테스트에서 틀린 뒤 아직 다시 학습하지 않은 단어가 복습 맨 앞에 나와요 |

- 테스트는 그날의 학습 기록(`vocab.days`)을 건드리지 않아요. 같은 단어를 여러 번 테스트해도 학습 수는 늘지 않아요.
- 결과 화면에는 "맞혔다고 완전히 외웠다는 뜻은 아니에요. 자기 평가와 따로 기록해요."라고 적었어요.
- 데이터 호환: v1 데이터에는 `vtests`가 없으면 빈 배열로 채우고, 새 필드는 모두 선택 값이라 v1 기록을 그대로 읽어요.

## 7. 기존 기능 사용성 개선
- 공부 계획: 날짜를 누르면 그 자리에서 바로 조정 버튼이 보여요(v1은 "계획 수정"을 열고 날짜를 다시 골라야 했어요). 주말에 쉬도록 둔 날을 고르면 "평소대로 (쉬는 날 해제)"로 보여요.
- 날짜별 미리보기에 그날 공부 가능 시간을 함께 보여 줘요. 예: "12/6(일): 공부 가능 시간 40분 · 계획 118분 → 20분 (어휘만. 문제풀이는 남는 시간이 25분 이상일 때 넣어요)". v1은 "→ 20분"만 보여서 40분 입력과 왜 다른지 알 수 없었어요.
- 단어장: "단어 학습 / 단어 테스트 / 취약 어휘 복습" 세 구역으로 나눴어요. 전체 학습 현황은 접어 두었어요.
- 추천 패널은 접을 수 있고, 추천이 없으면 접힌 채로 있어요.

## 8. 개발 테스트 결과

### 자동 검사
`npx tsx scripts/validate.ts` → **3,089개 검사 통과** (v1 2,647개 + v2 442개). v2 항목:
- 주말 쉬기, 주말 시간, 주말 쉬는 날 해제, 모의고사 이동
- 날짜 하나 시간 변경, Day Off 지정·이동·해제, 지난 쉬는 날 처리
- 4가지 재조정 방식(완료 기록·분모·과부하), 시간이 부족한 경우
- 추천 규칙 3가지
- 문항 구조, 오답 보기 규칙, 정답 위치
- 테스트 기록·복습 연결·중복 집계 없음, 패러프레이즈 관련 단어

### 실제 브라우저 (Playwright + Chromium, PC 1440×900 · 모바일 390×844, 테스트 프로필)
65/65 통과. 페이지 오류 0건.

| 시나리오 | 결과 | 비고 |
|---|---|---|
| A1 date minutes: preview shows real numbers | PASS | 이렇게 바뀌어요남은 전체 공부량 약 53시간 → 52시간12/6(일): 공부 가능 시간 40분 · 계획 118분 → 20분 ( |
| A1 override saved | PASS |  |
| A1 persists after refresh | PASS |  |
| A2 Day Off preview auto-shown | PASS | 이렇게 바뀌어요학습일 28일 → 27일 (시험까지 28일)남은 전체 공부량 약 52시간 → 50시간12/8(화): 쉬는 날로  |
| A2 Day Off persists, shown as 쉬는 날 (not failed) | PASS |  |
| A2 unset preview | PASS |  |
| A2 unset applied | PASS |  |
| A3 home shows leftover prompt | PASS |  |
| A3 four options | PASS | 다음 학습일에 배치 · 한 날에 모아요 / 남은 학습일에 분산 · 하루 40%까지만 / 우선순위 낮은 과업 제외 · 나머지는  |
| A3 spread preview: dynamic lines | PASS | 이렇게 바뀌어요Lesen 연습 2개, Hören 연습 4개: 오늘 1개, 12/4(금) 1개, 12/5(토) 1개, 12/7( |
| A3 applied: prompt gone | PASS |  |
| A3 completed record kept | PASS |  |
| A3 vocab catch-up spread | PASS | {"2026-12-03":10,"2026-12-04":10,"2026-12-05":10} |
| A3 persists after refresh | PASS |  |
| A3 progress recomputed | PASS | 1% → 1% |
| A4 insufficient time: realistic warning | PASS | 이렇게 바뀌어요Hören 연습 2개: 오늘 1개, 12/4(금) 1개에 나눠 배치하루에 그날 공부 시간의 40%까지만 옮겨 와 |
| A4 applied without error | PASS |  |
| A5 reco for repeated Lesen T3 misses | PASS |  |
| A5 thin record → not called weak | PASS |  |
| A5 reco applied only after confirm | PASS |  |
| B1 completion → test CTA (optional) | PASS |  |
| B2 today test size | PASS | 10 items |
| B2 basic question rendered | PASS |  |
| B2 result: total/correct/wrong/% | PASS | 10 / 5 / 5 / 50% |
| B2 result separates self-rating from test accuracy | PASS |  |
| B2 per-item explanations | PASS |  |
| B2 learned count unchanged by test | PASS | 40 → 40 |
| B2 wrong words → due by tomorrow | PASS | 6 wrong |
| B2 result buttons | PASS |  |
| B2 retest wrong items | PASS | 5 |
| B3 repeated test: no double count | PASS | vtests 2 |
| B3 daily study record untouched | PASS | 40 |
| B4 similar-form test 10 items | PASS |  |
| B4 blank filled with chosen word | PASS |  |
| B4 recorded as form test | PASS |  |
| B5 paraphrase highlights key expression | PASS |  |
| B5 paraphrase miss → related words reviewable | PASS | 8 wrong |
| B6 notebook sections 단어 학습 / 단어 테스트 / 취약 어휘 복습 | PASS | 단어 학습 / 단어 테스트 선택 · 객관식 10문항 안팎 / 취약 어휘 복습 |
| B6 wrong words listed for review | PASS | 30 |
| B6 review page shows test wrong words | PASS |  |
| B6 next study day: test-wrong words first in review | PASS | 30 wrong / review 32 |
| B7 too few words: today/learned disabled with reason, form/para available | PASS |  |
| B7 direct entry with too few words → guidance | PASS |  |
| M plan: no horizontal overflow | PASS |  |
| M Day Off preview | PASS |  |
| M plan after apply: no overflow | PASS |  |
| M notebook: no overflow | PASS |  |
| M test: no overflow | PASS |  |
| M option tap target ≥ 44px | PASS | 52px |
| M result: no overflow | PASS |  |
| M keep: prompt resolved, plan unchanged | PASS |  |
| R diagnosis 15 items → result | PASS |  |
| R plan created + progress on home | PASS |  |
| R mock exam opens | PASS |  |
| R listening set loads player | PASS |  |
| R my notebook tab | PASS |  |
| R plan page progress text | PASS |  |
| R route / | PASS |  |
| R route /plan | PASS |  |
| R route /practice | PASS |  |
| R route /notebook | PASS |  |
| R route /review | PASS |  |
| R route /evidence | PASS |  |
| R route /profile | PASS |  |
| No page errors | PASS |  |

A3 "진행률 1% → 1%": 테스트 프로필이 거의 시작 직후라 반올림 값이 같았어요. 분모 변화는 자동 검사에서 숫자로 확인했어요.

## 9. v1 → v2 비교

| | Round 4 v1 | Round 4 v2 |
|---|---|---|
| 공부 시간 | 하루 시간 하나 + 날짜별 조정(계획 수정 안) | 평일·주말 따로, 날짜를 누르면 바로 시간 변경 |
| 쉬는 날 | 날짜 조정의 한 선택지 | 날짜에서 바로 지정·해제. 미완료 과업 이동, 모의고사 이동, "미완료 아님" 표시 |
| 하지 못한 학습 | 과업만, 3가지(다음 날 / 분산 / 빼기) | 과업 + 신규 어휘, 4가지(다음 학습일 / 분산 / 우선순위 낮은 과업 제외 / 기존 계획 유지) |
| 미리보기 | 있음 | 그날 공부 가능 시간, 어휘 따라잡기 날짜, 빼는 과업까지 표시 |
| 추천 | 없음 | 규칙 기반 3가지, 확인 후 적용 |
| 어휘 확인 | 자기 평가 플래시카드 | + 객관식 테스트 3종, 결과·해설, 틀린 단어 복습 연결 |
| 단어장 구성 | 오늘의 단어 · 현황 · 다시 보기 | 단어 학습 / 단어 테스트 / 취약 어휘 복습 |

스크린샷 (같은 해상도, 테스트 프로필: 개인 점수 없음)
- v1: `screenshots/v1/` (`12-plan-adjust`, `13e-leftover-choice`, `13f-leftover-spread-preview`, `11-vocab-complete`)
- v2: `screenshots/v2/`

| 요구 화면 | 파일 |
|---|---|
| 1. 날짜별 공부 시간 변경 | `01-date-minutes.png`, `01b-date-minutes-panel.png` |
| 2. Day Off 설정 | `02-day-off.png`, `02b-day-off-selected.png`, `12-mobile-day-off.png` |
| 3. 미완료 학습 안내 | `03-leftover-prompt.png` |
| 4. 재조정 전후 | `04-replan-before-after.png`, `04b-replan-after-roadmap.png`, `15-mobile-leftover-keep.png` |
| 5. 어휘 학습 완료 → 테스트 진입 | `05-vocab-complete-test-entry.png` |
| 6. 기본 어휘 테스트 | `06-basic-test.png` |
| 7. 유사 어휘 구분 테스트 | `07-similar-form-test.png` |
| 8. Paraphrasing 테스트 | `08-paraphrase-test.png`, `13-mobile-paraphrase.png` |
| 9. 결과 및 오답 해설 | `09-result-explanations.png`, `14-mobile-result.png` |
| 10. 틀린 어휘 복습 반영 | `10-wrong-words-in-review.png`, `10b-review-page-entry.png` |
| (추가) 학습 기록 기반 추천 | `11-recommendation.png` |

## 10. 범위 밖
- Schreiben · Sprechen: 이번에도 구현하지 않아요(Next Step).
- 사용자 재검증: v2를 두 사용자에게 다시 보여 줄 예정이에요. 결과는 아직 없어요.
- 어휘 테스트 문항은 자체 검토만 거쳤어요. 공식 Goethe 문항이나 공식 단어 목록이 아니에요.

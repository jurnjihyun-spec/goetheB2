# 세트 B 문항 검토 결과

- 검토 대상: `src/data/practice/setB/` L1~L5, H1~H4 (Round 3 개선 세트 B, 60문항)
- 검토 방식: 문항을 작성한 맥락과 분리된 **별도 AI 검토 에이전트 2개**(Lesen 1개, Hören 1개)가 `question-quality-rubric.md`와 규칙 R1~R8을 기준으로 Teil마다 따로 검토했다. 검토 에이전트는 파일을 수정하지 않고 보고만 했으며, 수정은 작성자가 반영했다.
- **이 검토는 전문가 검토가 아니다.** 독일어 교육 전문가나 Goethe-Institut의 검토를 받은 문항이 아니며, 실제 시험과 난이도가 같다고 보장하지 않는다.

## 1. Teil별 판정

| Teil | 1차 판정 | 반영 후 상태 |
|---|---|---|
| L1-B | 보완 후 통과 | 반영 완료 |
| L2-B | 보완 후 통과 | 반영 완료 |
| L3-B | 보완 후 통과 | 반영 완료 |
| L4-B | 보완 후 통과 | 반영 완료 |
| L5-B | 통과 | 참고 사항 1건 반영 |
| H1-B | 보완 후 통과 | 반영 완료 |
| H2-B | 보완 후 통과 | 반영 완료 |
| H3-B | 보완 후 통과 (20번 복수 정답 위험) | 반영 완료 |
| H4-B | 보완 후 통과 | 반영 완료 |

"실패" 판정을 받은 문항은 없었다. 검토자는 모든 `evidence.quote`가 원문과 글자 그대로 일치한다고 확인했다.

## 2. 지적 사항과 반영

| 문항 | 코드 | 지적 | 반영 |
|---|---|---|---|
| H3-B-20 | A-1 | Kühn도 임시 활용에 조건부 찬성("Durchaus, solange es fair zugeht")해 정답이 둘로 읽힐 수 있음 | Kühn 발언을 "Im Prinzip schon, aber ich sehe das skeptischer."로 수정. 진술도 Aydin만 말한 내용("Mit befristet vergebenen Läden kann man testen, was in einer Straße ankommt.")으로 좁힘 |
| H3 예시 0 | 형식 | 예시 근거가 17번 근거보다 뒤에 나오고 Aydin도 비슷한 말을 함 | 예시를 진행자 첫 발언으로 교체 ("In vielen Stadtzentren stehen inzwischen zahlreiche Geschäfte leer." → a) |
| H3-B-17 | B-3 | "oft"는 원문에 없음 | "wird dramatischer beschrieben, als sie ist"로 수정 |
| H3 화자명 | TTS | "Aydın"의 ı를 독일어 TTS가 잘못 읽을 수 있음 | "Aydin"으로 통일 |
| H1-B-7/8 | E-3 | 한 번 듣는 Teil 1에서 문항 순서가 스크립트 순서와 반대 | 스크립트 문장 순서를 바꿈 ("Ihr Rat stattdessen: …") |
| H1-B-8 a | C-1 | 상식으로 지워지는 오답 | "beim Kauf vor allem auf einen niedrigen Preis zu achten."(지문의 Beim Kauf를 비튼 오답)로 교체 |
| H2-B-15 b | C-4 | "grundsätzlich"만 보고 지워짐 | "Sie sollten ihre Schwindelfreiheit am besten direkt auf einem Grat testen."(장소 조건 오답)로 교체 |
| H2-B-12, 14 | C-3 | 정답이 눈에 띄게 짧음 | 정답 문장 보강 |
| H2-B-11, 13 a | 라벨 | 패러프레이징·오답 유형 라벨 오류 | C유형, polarity로 수정 |
| H4-B-25 c | D-4 | "Gewöhnung wird empfunden"이 어색한 독일어 | "man sich zwar subjektiv daran gewöhnt, der Körper sich aber nicht anpasst."로 수정 |
| H4-B-27 | D-4, C-4 | 질문(Welche Maßnahme)에 zu-부정사 선택지가 어울리지 않음, "aller" 극단어 | 세 선택지를 명사구로 바꾸고 극단어 삭제 |
| H4-B-28 | C-3 | 정답이 가장 짧음 | "… und erneuert werden muss" 추가 |
| H4-B-30 a | 라벨 | 유형 라벨 | polarity로 수정 |
| L1-B-5, 7 | B-1 | 지문 구조나 표현 틀을 그대로 반복 | 5번: "… in der Regel erst an, wenn er sie für eine konkrete Aufgabe braucht?"로 수정. 7번: "Wer ist dem Arbeitgeber für sein Entgegenkommen dankbar?"로 수정 |
| L1-B-6 | B-3 | 젊은 동료가 교육 참가자인지 불분명하고 "unterlegen"은 의미가 강해짐 | "mit den Jüngeren nicht mithalten zu können"으로 수정 |
| L1-B-1 | C-2 | 오답 a의 유형 라벨, 근거 보강 | unmentioned로 수정, 근거 문장 1개 추가 |
| L2-B-13 | D-4, A-1 | 품질 유지 기한(MHD)이 앞 문맥 없이 갑자기 등장 | 4단락에 "…dessen Mindesthaltbarkeitsdatum bereits abgelaufen ist" 추가 |
| L2-B-10 | F-3 | 가장 강한 오답 d의 해설 누락 | 오답 d 해설 추가 |
| L2 15단락 | D-4 | "muss nicht entsorgt werden"의 부정 범위가 모호 | "landet eben nicht im Müll"로 수정 |
| L3 전체 | C-3, R3 | 정답 c가 없음, 정답이 짧은 쪽으로 쏠림 | 18·21번 b↔c 교환 (정답 위치 a b c a b c) |
| L3-B-19 | B-3 | "die Abteilung verlassen"은 범위가 넓어짐 | "zu einem anderen Arbeitgeber gegangen ist"로 수정 |
| L3-B-20 c | C-1, C-4 | 지문 근거가 없는 상식형 오답 | "vor allem, dass beide Partner ständig erreichbar sind."(1단락 통념 기반)로 교체 |
| L3-B-18 a | C-4 | 극단 표현 두 개("allein und ohne Absprache") | "ohne vorherige Absprache"로 수정 |
| L4 의견 b | D-4 | "gegen … dagegen" 중복 | "hätte ich hingegen nichts einzuwenden"으로 수정 |
| L4-B-24 | B-1 | 제목 "ungeklärt"가 지문 "geklärt"와 같은 어근 | "bleibt offen"으로 수정 |
| L4 의견 d | D-1 | 수학 교사가 실험 측정값을 기록하는 설정이 어색함 | "Physiklehrer"로 수정 |
| L5 제목 e | B-1 | "Termin"이 지문에 그대로 있음 | "Wenn eine Kursstunde nicht stattfindet"로 수정 |

## 3. 반영하지 않은 참고 사항과 이유

| 문항 | 지적 | 판단 |
|---|---|---|
| H1-B-9 | verzögert/gestrichen 대비가 쉬운 편 | Teil 1 첫 텍스트 묶음의 난이도 분산을 위해 유지. 같은 텍스트의 10번이 더 어려운 함정(gegen Vorlage)을 맡는다 |
| H3 정답 배열 | 화자 순서와 정답 순서가 겹쳐 패턴 추측이 가능 | 진행자 발언으로 문항을 추가하면 다른 화자의 맞장구("Richtig")와 귀속이 겹쳐 복수 정답 위험이 생김. 이번 라운드는 유지하고 다음 세트에서 화자 순서를 섞기로 함 |
| H2 어휘 | 산악 전문어(Klettersteig, Grat 등)가 몰림 | 정답 판단에 직접 필요하지 않고 맥락으로 풀리는 수준이라 유지. 단어장 사전에 뜻을 넣었다 |
| H4 어휘 | zurechtrücken, anrichten, porös는 C1에 가까움 | 앞뒤 맥락으로 풀 수 있고 Flüsterasphalt는 스크립트에서 풀어 설명하므로 유지 |
| L1-B-2, L3-B-21, L5-B-29 | 정답 표현이 지문과 같은 어근 | 검토자도 "허용 범위"로 판단. 유지 |
| L4-B-23 | Schikanen은 B2 상단~C1 | 지문 Mobbing과 대응하는 핵심 바꿔 쓰기라 유지 |

## 4. 수정 후 수치 (`scripts/diagnose.ts`)

| 지표 | 세트 A | 세트 B (검토 반영 후) |
|---|---|---|
| 근거↔정답 내용어 겹침 40% 이상 | 5/60 (8%) | 3/60 (5%) |
| 3지선다·진위 문항 중 정답이 유일하게 가장 긴 선택지 | 19/30 (63%) | 11/30 (37%) |
| 오답 중 지문 기반 함정 (내용어 절반 이상이 지문에 있음) | 19/55 (35%) | 29/55 (53%) |
| 평균 문장 길이 | 12.5어 | 13.5어 (Lesen 15.0어) |
| 문장당 종속절·관계절 표지 | 0.26 | 0.31 |
| 명사화 어미 비율 | 1.5% | 2.6% |

수치는 단순 문자열 지표다. "실제 시험과 같아졌다"는 근거가 아니며, 사용자 검증(`user-test-guide.md`)으로 확인해야 한다.

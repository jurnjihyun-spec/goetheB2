# 문항 수정 전후 비교 (Round 2 → Round 3)

모든 인용은 저장소의 실제 문항 데이터에서 그대로 가져왔다.
- Round 2 세트 A: `src/data/practice/lesen.ts`, `hoeren.ts`
- Round 3 세트 B: `src/data/practice/setB/`

비교는 두 종류다. 섞어서 쓰지 않는다.

- **A. 같은 문항의 수정 전후**: 세트 B를 만든 뒤 별도 AI 검토를 거쳐 실제로 고친 문항이다. 수정 내역은 `question-review-results.md`에 있다.
- **B. 대표 사례 비교 (서로 다른 문항)**: 세트 A를 고친 것이 아니라 세트 B를 새로 썼다. 그래서 같은 Teil·같은 유형의 **다른 문항**을 나란히 놓는다. 주제와 지문이 다르다.

---

## A. 같은 문항의 수정 전후 (검토 반영)

| 문항 | 수정 전 | 수정 후 | 바뀐 점 · 이유 |
|---|---|---|---|
| H3-B-20 (진술) | Leerstehende Läden für eine begrenzte Zeit günstig weiterzugeben, ist eine gute Idee. | Mit befristet vergebenen Läden **kann man testen, was in einer Straße ankommt.** | Kühn도 조건부로 찬성해 정답이 둘로 읽힐 수 있었다(복수 정답). Aydin만 말한 내용(ausprobieren, was … funktioniert)으로 좁혔다 |
| H3-B 스크립트 (Kühn 발언) | Durchaus, solange es fair zugeht. Wenn ein Pop-up-Laden … | **Im Prinzip schon, aber ich sehe das skeptischer.** Wenn ein Pop-up-Laden … | 같은 이유. Kühn을 회의적인 입장으로 분명히 했다 |
| L3-B-20 오답 c | eine Unternehmenskultur, die bereits in den meisten Firmen vorhanden ist. | vor allem, dass beide Partner **ständig erreichbar** sind. | 지문에 없는 상식형 오답이었다. 1단락 통념("ständige Erreichbarkeit")을 가져와 지문 기반 의견 혼동 오답으로 바꿨다 |
| L3-B-19 정답 a | seitdem kein Fachpersonal die Abteilung verlassen hat. | seitdem keine Fachkraft der Abteilung **zu einem anderen Arbeitgeber gegangen ist.** | "부서를 떠남"은 퇴직·사내 이동까지 포함해 원문(zur Konkurrenz gewechselt)보다 범위가 넓었다 |
| H2-B-15 오답 b | Sie sollten Klettersteige **grundsätzlich** meiden. | Sie sollten ihre Schwindelfreiheit am besten direkt **auf einem Grat** testen. | 극단어 grundsätzlich만 보고 지울 수 있었다. 지문의 장소(Tal ↔ Grat)를 바꾼 조건 오답으로 교체했다 |
| L1-B-7 (진술) | Wer **weiß** die Unterstützung des Arbeitgebers **zu würdigen**? | Wer ist dem Arbeitgeber für sein **Entgegenkommen dankbar**? | 지문 "ich weiß das zu schätzen"과 같은 틀(wissen + zu)이라 표면만 맞춰도 풀렸다 |
| H4-B-25 오답 c | sie zwar empfunden wird, körperlich aber nicht stattfindet. | man sich zwar subjektiv daran gewöhnt, der Körper sich aber nicht anpasst. | "Gewöhnung wird empfunden"이 어색한 독일어였다 |

---

## B. 대표 사례 비교 (서로 다른 문항, 같은 Teil·유형)

### B-1. Lesen Teil 3 · 3지선다 (세트 A L3-A-17 ↔ 세트 B L3-B-17)

| | Round 2 · L3-A-17 (Vier-Tage-Woche) | Round 3 · L3-B-17 (Topsharing) |
|---|---|---|
| 문항 | Vor der Einführung … | Daniel Ruoff … |
| 정답 | **a** untersuchte das Team, wofür die Arbeitszeit genutzt wurde. | **b** wollte weniger arbeiten, sprach das aber nicht offen an. |
| 오답 | b wurden die Gehälter neu verhandelt. / c wurden **alle** Besprechungen abgeschafft. | a hatte als Erster die Idee, sich die Leitung zu teilen. / c wurde von der Personalabteilung zu einer gemeinsamen Bewerbung gedrängt. |
| 근거 문장 | analysierte das Team ein halbes Jahr lang seine Arbeitsabläufe | hatte ähnliche Pläne, sich aber nie getraut, sie gegenüber der Geschäftsleitung anzusprechen |
| 바꿔 말하기 | analysierte → untersuchte (한 단어 동의어) | ähnliche Pläne → wollte weniger arbeiten (D: 지시 표현을 앞 문장까지 읽고 풀어야 함), sich nie getraut … anzusprechen → sprach nicht offen an (A·B) |
| 오답 설계 | b는 지문에 없음, c는 극단어 "alle"로 지울 수 있음. **정답이 가장 긴 선택지** | a는 지문의 다른 인물(Albers) 행동 = 주체 혼동, c는 "bekannt machen(소개)"을 "drängen(압박)"으로 바꾼 비슷한 말·다른 뜻. 정답이 가장 긴 선택지가 아님 |
| 핵심 어휘 | (세트 어휘 표만 있음) | sich trauen, ansprechen, pflegebedürftig, verzichten auf, drängen |

### B-2. Lesen Teil 3 · 의견 문항 (L3-A-20 ↔ L3-B-20)

| | Round 2 · L3-A-20 | Round 3 · L3-B-20 |
|---|---|---|
| 문항 | Leonie Hartmann meint, dass … | Nach Ansicht von Ute Brandner verlangt Topsharing … |
| 정답 | **b** sich die Erfahrungen nicht einfach auf alle Branchen übertragen lassen. | **b** von beiden Partnern Kompromissbereitschaft. |
| 오답 | a Pilotprojekte **grundsätzlich** keinen Wert haben. / c Krankenhäuser das Modell besonders leicht umsetzen können. | a vor allem Führungskräfte, die ehrgeizig eigene Ziele verfolgen. / c vor allem, dass beide Partner ständig erreichbar sind. |
| 바꿔 말하기 | nicht ohne Weiteres → nicht einfach (동의어). 정답에 "übertragen"이 원문 그대로 남아 있다 | bereit sind, auch einmal eigene Vorstellungen zurückzustellen → **Kompromissbereitschaft** (C·D: 동사구 전체를 한 단어로 명사화) |
| 오답 설계 | a는 극단어로 지울 수 있음. **정답이 가장 긴 선택지** | a는 "persönliche Erfolge" 발언을 뒤집은 긍정·부정 반전, c는 1단락 통념과의 의견 혼동. **정답이 가장 짧은 선택지** |

### B-3. Lesen Teil 1 · 누가 말했나 (L1-A-3 ↔ L1-B-1)

| | Round 2 · L1-A-3 | Round 3 · L1-B-1 |
|---|---|---|
| 진술 | Wer hat beobachtet, dass im Homeoffice nicht weniger geleistet wird? | Wer findet, dass formale Nachweise in seinem Berufsfeld wenig Gewicht haben? |
| 근거 | ich habe festgestellt, dass die Produktivität keineswegs gesunken ist | Teure Zertifikate halte ich … für überflüssig, zumal Personalverantwortliche … eher auf Arbeitsproben achten als auf Urkunden. |
| 바꿔 말하기 | festgestellt → beobachtet, Produktivität keineswegs gesunken → nicht weniger geleistet | Zertifikate → formale Nachweise (D: 상위 개념), eher A als B → wenig Gewicht haben (D·E: 비교를 평가로) |
| 오답 설명 | 1명(d)만 | 3명 모두. Aylin(c)은 자격 과정을 긍정 = 의견 혼동 |
| 어휘 | festgestellt, Produktivität | Nachweis, überflüssig, **zumal**, Arbeitsprobe, Urkunde |

### B-4. Hören Teil 3 · 누가 말했나 (H3-A-19 ↔ H3-B-20)

| | Round 2 · H3-A-19 | Round 3 · H3-B-20 (검토 반영 후) |
|---|---|---|
| 진술 | Mit mehr staatlichem Geld könnten mehr Plätze angeboten werden. | Mit befristet vergebenen Läden kann man testen, was in einer Straße ankommt. |
| 근거 | Wenn der Staat die Plätze besser bezahlen würde, könnten wir viel mehr junge Leute aufnehmen. | So kann man ausprobieren, was in einer Straße funktioniert, ohne gleich alles umzubauen. |
| 함정 | 다른 게스트의 동의 발언 | 정보를 꺼낸 사람(진행자: "Ich habe gelesen …")과 설명·평가한 사람(Aydin)을 구분해야 함 |

### B-5. Hören Teil 2 · 인터뷰 (H2-A-12 ↔ H2-B-14)

| | Round 2 · H2-A-12 | Round 3 · H2-B-14 |
|---|---|---|
| 문항 | Im Schlaf … | Über manche Gäste sagt Steiner, dass sie … |
| 정답 | **a** werden wichtige Informationen gefestigt. | **a** die Schwierigkeit einer Tour wegen Videos **unterschätzen**. |
| 근거 | Was wichtig ist, wird gefestigt | Allerdings **überschätzen** manche ihre Fähigkeiten, weil eine Tour auf dem Bildschirm leichter aussieht, als sie ist. |
| 바꿔 말하기 | 거의 같은 표현 (wichtig, gefestigt가 그대로) | 능력을 과대평가 = 난이도를 과소평가 (B·E: 대상이 바뀌며 반대어가 같은 뜻이 됨) |
| 오답 | b ist das Gehirn fast vollständig inaktiv. / c lernt man neue Vokabeln besonders schnell. | b sich durch Videos von schweren Touren abschrecken lassen. (반전) / c ohne Apps die Orientierung am Berg verlieren. |

---

## 세트 전체 수치 (`scripts/diagnose.ts`, 단순 문자열 지표)

| 지표 | 세트 A | 세트 B |
|---|---|---|
| 3지선다·진위 문항 중 정답이 유일하게 가장 긴 선택지 | 19/30 (63%) | 11/30 (37%) |
| 오답 중 지문 정보를 비튼 함정 | 19/55 (35%) | 29/55 (53%) |
| 평균 문장 길이 (Lesen) | 13.9어 | 15.0어 |
| 문장당 종속절·관계절 표지 | 0.26 | 0.31 |
| 명사화 어미 비율 | 1.5% | 2.6% |

이 수치는 "실제 시험과 같아졌다"는 근거가 아니다. 사용자 반응은 `iteration-after-idi.md`의 실제 IDI 내용을 참고한다.

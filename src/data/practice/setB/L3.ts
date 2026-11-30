import type { LesenSet } from '../types'

// machbar 자체 제작 비공식 문항 (AI 제작, Round 3 개선 세트 B). Goethe-Institut 기출이 아니다.

export const L3_B: LesenSet = {
  id: 'L3-B',
  module: 'lesen',
  teil: 3,
  quality: 'round3-reviewed',
  title: 'Zwei Köpfe, eine Stelle',
  instruction: 'Sie lesen in einer Zeitschrift einen Artikel über ein neues Führungsmodell. Wählen Sie bei jeder Aufgabe die richtige Lösung a, b oder c.',
  passages: [
    {
      id: 'text', heading: 'Zwei Köpfe, eine Stelle: Wenn sich Führungskräfte einen Posten teilen',
      paragraphs: [
        'Als Katrin Albers und Daniel Ruoff vor drei Jahren gemeinsam die Leitung der Marketingabteilung eines Stuttgarter Versicherungskonzerns übernahmen, wurden sie von vielen Kollegen belächelt. Eine Führungsposition, so die verbreitete Meinung, erfordere ständige Erreichbarkeit und lasse sich nicht aufteilen. Inzwischen gilt das sogenannte Topsharing im Unternehmen als Erfolgsmodell, das auch andere Abteilungen übernehmen wollen.',
        'Die Initiative ging von Albers aus. Nach der Geburt ihres zweiten Kindes wollte sie nur noch drei Tage pro Woche arbeiten, ohne deshalb auf ihre Führungsrolle zu verzichten. Ruoff, der sich neben dem Beruf um seinen pflegebedürftigen Vater kümmert, hatte ähnliche Pläne, sich aber nie getraut, sie gegenüber der Geschäftsleitung anzusprechen. Erst als die Personalabteilung die beiden miteinander bekannt machte, entstand die Idee einer gemeinsamen Bewerbung.',
        'Damit das Modell funktioniert, haben die beiden klare Regeln vereinbart. Mittwochs, wenn sich ihre Arbeitstage überschneiden, besprechen sie alle laufenden Projekte, und Entscheidungen, die das gesamte Team betreffen, treffen sie grundsätzlich gemeinsam. Für alltägliche Fragen ist hingegen derjenige zuständig, der gerade im Büro ist. „Unsere Mitarbeitenden sollen nicht das Gefühl haben, dass sie zwei Chefs gegeneinander ausspielen können", erklärt Ruoff.',
        'Dass ein Tandem mehr kostet als eine einzelne Führungskraft, bestreiten die beiden nicht: Da sie zusammen auf etwas mehr als eine volle Stelle kommen, zahlt das Unternehmen rund zwanzig Prozent mehr. Die Personalleiterin Sabine Okafor hält die Investition dennoch für lohnend. Seit Einführung des Modells sei keine einzige Fachkraft aus der Abteilung zur Konkurrenz gewechselt, während die Fluktuation im übrigen Unternehmen gestiegen sei. Außerdem gehe kein Wissen verloren, wenn einer der beiden Urlaub mache oder krank sei.',
        'Fachleute warnen allerdings davor, Topsharing als Allheilmittel zu betrachten. Die Arbeitspsychologin Ute Brandner weist darauf hin, dass das Modell nur gelingt, wenn beide Partner einander vertrauen und bereit sind, auch einmal eigene Vorstellungen zurückzustellen. „Wer Anerkennung vor allem für persönliche Erfolge sucht, wird in einem Tandem kaum glücklich", sagt sie. Unternehmen rät sie deshalb, Paare nicht einfach nach Verfügbarkeit zusammenzustellen, sondern ihnen vorab eine Phase des gegenseitigen Kennenlernens zu ermöglichen.',
      ],
    },
  ],
  items: [
    {
      id: 'L3-B-16', number: 16, prompt: 'Zu Beginn des Modells …', answer: 'a',
      options: [
        { key: 'a', text: 'bezweifelten viele Beschäftigte, dass sich Führung teilen lässt.' },
        { key: 'b', text: 'wollten bereits mehrere andere Abteilungen des Konzerns das Konzept übernehmen.' },
        { key: 'c', text: 'galt das Topsharing im Konzern schon als bewährtes Modell.' },
      ],
      evidence: [{ ref: 'text', quote: 'wurden sie von vielen Kollegen belächelt' }, { ref: 'text', quote: 'Eine Führungsposition, so die verbreitete Meinung, erfordere ständige Erreichbarkeit und lasse sich nicht aufteilen.' }],
      explanation: '처음에는 동료들이 비웃었고, 관리직은 나눌 수 없다는 의견이 퍼져 있었다. "belächeln / lasse sich nicht aufteilen"이 "bezweifeln, dass sich Führung teilen lässt"로 바뀌었다. b·c는 지문의 "Inzwischen"(지금은) 이후 내용이라 시점이 맞지 않는다.',
      detail: {
        evidenceKo: '그들은 많은 동료에게 비웃음을 샀다. / 널리 퍼진 의견에 따르면 관리직은 항상 연락이 닿아야 하고 나눌 수 없다는 것이었다.',
        answerKo: '모델 도입 초기에는 많은 직원이 관리 업무를 나눌 수 있는지 의심했다.',
        paraphrase: [
          { from: 'belächelt', to: 'bezweifelten', type: ['A', 'D'], note: '비웃다 → 의심하다 (태도를 평가로 요약)' },
          { from: 'lasse sich nicht aufteilen', to: 'dass sich Führung teilen lässt', type: ['B'], note: '부정 진술(나눌 수 없다)을 "나눌 수 있는지 의심"으로 구조 변환' },
        ],
        distractors: {
          b: { type: 'time', reason: '다른 부서가 도입하려는 것은 "Inzwischen"(현재)의 일이다. 시작 시점이 아니다.' },
          c: { type: 'time', reason: '"Erfolgsmodell"로 여겨지는 것은 지금이다. 처음에는 오히려 비웃음을 샀다.' },
        },
        keyVocab: ['belächeln', 'bezweifeln', 'die Erreichbarkeit', 'aufteilen', 'sich bewähren'],
      },
    },
    {
      id: 'L3-B-17', number: 17, prompt: 'Daniel Ruoff …', answer: 'b',
      options: [
        { key: 'a', text: 'hatte als Erster die Idee, sich die Leitung zu teilen.' },
        { key: 'b', text: 'wollte weniger arbeiten, sprach das aber nicht offen an.' },
        { key: 'c', text: 'wurde von der Personalabteilung zu einer gemeinsamen Bewerbung gedrängt.' },
      ],
      evidence: [{ ref: 'text', quote: 'hatte ähnliche Pläne, sich aber nie getraut, sie gegenüber der Geschäftsleitung anzusprechen' }],
      explanation: 'Ruoff는 Albers와 "비슷한 계획"(근무 시간 축소)이 있었지만 경영진에게 말할 용기가 없었다. "ähnliche Pläne"가 가리키는 앞 문장(주 3일만 일하기)까지 읽어야 b를 고를 수 있다.',
      detail: {
        evidenceKo: '(그도) 비슷한 계획이 있었지만, 경영진에게 그 얘기를 꺼낼 엄두를 낸 적이 없었다.',
        answerKo: 'Daniel Ruoff는 덜 일하고 싶었지만 그 사실을 공개적으로 말하지 않았다.',
        paraphrase: [
          { from: 'ähnliche Pläne', to: 'wollte weniger arbeiten', type: ['D'], note: '지시 표현 "비슷한 계획"을 앞 문장(주 3일 근무)으로 풀어야 함' },
          { from: 'sich aber nie getraut, sie … anzusprechen', to: 'sprach das aber nicht offen an', type: ['A', 'B'], note: '"말할 엄두를 못 냈다" → "공개적으로 말하지 않았다"' },
        ],
        distractors: {
          a: { type: 'subject', reason: '"Die Initiative ging von Albers aus" — 처음 아이디어를 낸 사람은 Albers다.' },
          c: { type: 'lookalike', reason: '인사부는 두 사람을 "miteinander bekannt machen"(서로 소개)했을 뿐 "drängen"(압박)하지 않았다. 공동 지원 아이디어는 그 뒤에 생겼다.' },
        },
        keyVocab: ['sich trauen', 'ansprechen', 'pflegebedürftig', 'verzichten auf', 'drängen'],
        confusables: [{ words: ['sich trauen', 'trauen', 'vertrauen'], note: 'sich trauen ~할 용기를 내다 / jdm. trauen 믿다 / vertrauen 신뢰하다' }],
      },
    },
    {
      id: 'L3-B-18', number: 18, prompt: 'Bei der Arbeitsteilung gilt:', answer: 'c',
      options: [
        { key: 'a', text: 'Jeder der beiden leitet eigene Projekte ohne vorherige Absprache.' },
        { key: 'b', text: 'Die Mitarbeitenden entscheiden selbst, an wen von beiden sie sich mit ihren Anliegen wenden.' },
        { key: 'c', text: 'Fragen des Tagesgeschäfts klärt, wer gerade anwesend ist.' },
      ],
      evidence: [{ ref: 'text', quote: 'Für alltägliche Fragen ist hingegen derjenige zuständig, der gerade im Büro ist.' }],
      explanation: '"alltägliche Fragen"이 "Fragen des Tagesgeschäfts", "derjenige, der gerade im Büro ist"가 "wer gerade anwesend ist"로 바뀌었다. a는 수요일 공동 회의와 모순이고, c는 "직원들이 두 상사를 이용하지 못하게 한다"는 Ruoff의 말과 반대다.',
      detail: {
        evidenceKo: '반면 일상적인 문제는 그때 사무실에 있는 사람이 맡는다.',
        answerKo: '업무 분담에서는 일상 업무 문제를 그때 출근해 있는 사람이 해결한다.',
        paraphrase: [
          { from: 'alltägliche Fragen', to: 'Fragen des Tagesgeschäfts', type: ['A'], note: '일상적 문제 = 일상 업무' },
          { from: 'derjenige … zuständig, der gerade im Büro ist', to: 'klärt, wer gerade anwesend ist', type: ['A', 'B'], note: '관계절 구조 변환, im Büro sein = anwesend sein' },
        ],
        distractors: {
          a: { type: 'polarity', reason: '두 사람은 수요일마다 "alle laufenden Projekte"(모든 진행 중인 프로젝트)를 함께 논의한다. "ohne Absprache"와 반대다.' },
          b: { type: 'polarity', reason: 'Ruoff는 직원들이 "두 상사를 서로 맞세우는" 일이 없게 하려 한다. 직원이 상대를 고르는 구조를 오히려 피한다.' },
        },
        keyVocab: ['zuständig', 'anwesend', 'sich überschneiden', 'ausspielen', 'das Anliegen'],
        confusables: [{ words: ['zuständig', 'selbstständig', 'vollständig'], note: 'zuständig 담당하는 / selbstständig 독립적인 / vollständig 완전한' }],
      },
    },
    {
      id: 'L3-B-19', number: 19, prompt: 'Die Personalleiterin hält das Modell für lohnend, weil …', answer: 'a',
      options: [
        { key: 'a', text: 'seitdem keine Fachkraft der Abteilung zu einem anderen Arbeitgeber gegangen ist.' },
        { key: 'b', text: 'das Tandem insgesamt weniger kostet als eine einzelne Führungskraft.' },
        { key: 'c', text: 'auch in den übrigen Abteilungen weniger Beschäftigte kündigen.' },
      ],
      evidence: [{ ref: 'text', quote: 'Seit Einführung des Modells sei keine einzige Fachkraft aus der Abteilung zur Konkurrenz gewechselt' }],
      explanation: '"keine einzige Fachkraft … zur Konkurrenz gewechselt"(전문 인력이 한 명도 경쟁사로 옮기지 않았다)이 "keine Fachkraft … zu einem anderen Arbeitgeber gegangen"으로 바뀌었다. c는 범위를 회사 전체로 넓혔는데, 지문에서는 다른 부서의 이직이 오히려 늘었다.',
      detail: {
        evidenceKo: '모델 도입 이후 그 부서의 전문 인력은 단 한 명도 경쟁사로 옮기지 않았다고 한다.',
        answerKo: '인사팀장은 그 이후 부서의 전문 인력이 한 명도 다른 회사로 옮기지 않았기 때문에 이 모델이 가치 있다고 본다.',
        paraphrase: [
          { from: 'keine einzige Fachkraft aus der Abteilung zur Konkurrenz gewechselt', to: 'keine Fachkraft der Abteilung zu einem anderen Arbeitgeber gegangen ist', type: ['A'], note: 'zur Konkurrenz wechseln = zu einem anderen Arbeitgeber gehen' },
          { from: 'Seit Einführung des Modells', to: 'seitdem', type: ['C'], note: '명사구(도입 이후) → 부사' },
        ],
        distractors: {
          b: { type: 'polarity', reason: '두 사람은 비용이 "rund zwanzig Prozent mehr"(약 20% 더) 든다는 걸 인정한다. "weniger"는 반대다.' },
          c: { type: 'scope', reason: '"im übrigen Unternehmen"(나머지 회사)에서는 이직률이 "gestiegen"(올랐다). 범위와 방향이 모두 틀렸다.' },
        },
        keyVocab: ['lohnend', 'die Fluktuation', 'die Konkurrenz', 'bestreiten', 'kündigen'],
        confusables: [{ words: ['bestreiten', 'bestreben', 'bestehen'], note: 'bestreiten 부인하다 / bestrebt sein 애쓰다 / bestehen 존재하다·합격하다' }],
      },
    },
    {
      id: 'L3-B-20', number: 20, prompt: 'Nach Ansicht von Ute Brandner verlangt Topsharing …', answer: 'b',
      options: [
        { key: 'a', text: 'vor allem Führungskräfte, die ehrgeizig eigene Ziele verfolgen.' },
        { key: 'b', text: 'von beiden Partnern Kompromissbereitschaft.' },
        { key: 'c', text: 'vor allem, dass beide Partner ständig erreichbar sind.' },
      ],
      evidence: [{ ref: 'text', quote: 'bereit sind, auch einmal eigene Vorstellungen zurückzustellen' }],
      explanation: '"자기 생각을 한 번쯤 뒤로 미룰 준비가 되어 있어야 한다"를 "Kompromissbereitschaft"(타협할 의지) 한 단어로 요약했다.',
      detail: {
        evidenceKo: '(두 파트너가) 때로는 자신의 생각을 뒤로 미룰 준비가 되어 있어야 (성공한다).',
        answerKo: 'Ute Brandner에 따르면 탑셰어링은 두 파트너 모두에게 타협할 의지를 요구한다.',
        paraphrase: [
          { from: 'bereit sind, auch einmal eigene Vorstellungen zurückzustellen', to: 'Kompromissbereitschaft', type: ['C', 'D'], note: '동사구 전체를 하나의 합성 명사로 요약(명사화)' },
        ],
        distractors: {
          a: { type: 'polarity', reason: '"개인 성과에 대한 인정을 원하는 사람은 탠덤에서 행복하기 어렵다"는 말과 반대다. 지문 표현(persönliche Erfolge)을 비튼 함정.' },
          c: { type: 'opinion', reason: '"ständige Erreichbarkeit"(항상 연락 가능)는 1단락에서 소개한 "관리직은 나눌 수 없다"는 통념의 근거다. Brandner가 말한 조건(신뢰, 양보)이 아니다.' },
        },
        keyVocab: ['zurückstellen', 'die Vorstellung', 'die Anerkennung', 'das Allheilmittel', 'ehrgeizig'],
        confusables: [{ words: ['die Vorstellung', 'die Vorstellung (Theater)', 'das Vorstellungsgespräch'], note: 'Vorstellung 생각·관념 / 공연 / Vorstellungsgespräch 면접' }],
      },
    },
    {
      id: 'L3-B-21', number: 21, prompt: 'Unternehmen sollten laut Brandner …', answer: 'c',
      options: [
        { key: 'a', text: 'Tandems nur aus Personen bilden, die schon lange zusammenarbeiten.' },
        { key: 'b', text: 'Paare vor allem danach auswählen, wer zeitlich verfügbar ist.' },
        { key: 'c', text: 'künftigen Partnern Zeit geben, einander vor dem Start kennenzulernen.' },
      ],
      evidence: [{ ref: 'text', quote: 'ihnen vorab eine Phase des gegenseitigen Kennenlernens zu ermöglichen' }],
      explanation: '"vorab eine Phase des gegenseitigen Kennenlernens ermöglichen"(사전에 서로 알아갈 기간을 마련하다)이 "Zeit geben, einander vor dem Start kennenzulernen"으로 바뀌었다. 명사구(Phase des Kennenlernens)가 동사구(kennenlernen)로 풀렸다.',
      detail: {
        evidenceKo: '그들에게 미리 서로 알아가는 기간을 마련해 주라고 (조언한다).',
        answerKo: 'Brandner에 따르면 기업은 앞으로 파트너가 될 사람들에게 시작 전에 서로 알아갈 시간을 줘야 한다.',
        paraphrase: [
          { from: 'vorab', to: 'vor dem Start', type: ['A'], note: '사전에 = 시작 전에' },
          { from: 'eine Phase des gegenseitigen Kennenlernens zu ermöglichen', to: 'Zeit geben, einander … kennenzulernen', type: ['C'], note: '명사화 구문 → 동사 구문' },
        ],
        distractors: {
          a: { type: 'condition', reason: '"오래 함께 일한 사람만"이라는 조건은 지문에 없다. 지문은 미리 알아갈 기간을 주라고 할 뿐이다.' },
          b: { type: 'polarity', reason: '"nicht einfach nach Verfügbarkeit"(단순히 가용성에 따라 정하지 말고)의 반대다. 지문 단어를 그대로 쓴 함정.' },
        },
        keyVocab: ['vorab', 'gegenseitig', 'ermöglichen', 'die Verfügbarkeit', 'zusammenstellen'],
      },
    },
  ],
  vocab: [
    { de: 'belächeln', ko: '비웃다, 대수롭지 않게 여기다' },
    { de: 'die Erreichbarkeit', ko: '연락 가능성' },
    { de: 'pflegebedürftig', ko: '돌봄이 필요한' },
    { de: 'sich trauen', ko: '감히 ~하다' },
    { de: 'sich überschneiden', ko: '겹치다' },
    { de: 'gegeneinander ausspielen', ko: '서로 맞붙이다, 이간질하다' },
    { de: 'bestreiten', ko: '부인하다' },
    { de: 'die Fluktuation', ko: '(인력) 이직률' },
    { de: 'das Allheilmittel', ko: '만병통치약' },
    { de: 'zurückstellen', ko: '뒤로 미루다' },
    { de: 'die Anerkennung', ko: '인정' },
    { de: 'vorab', ko: '사전에' },
  ],
}

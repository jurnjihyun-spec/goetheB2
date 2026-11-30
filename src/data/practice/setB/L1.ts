import type { LesenSet } from '../types'

// machbar 자체 제작 비공식 문항 (AI 제작, Round 3 개선 세트 B). Goethe-Institut 기출이 아니다.
// 개선 기준: docs/round3/official-benchmark.md 4장 규칙 R1~R8

export const L1_B: LesenSet = {
  id: 'L1-B',
  module: 'lesen',
  teil: 1,
  quality: 'round3-reviewed',
  title: 'Weiterbildung neben dem Beruf – lohnt sich das?',
  instruction:
    'Sie lesen in einem Forum, wie Menschen über berufliche Weiterbildung denken. Auf welche der vier Personen treffen die Aussagen zu? Die Personen können mehrmals gewählt werden.',
  example: 'Beispiel 0: Wer hat sich weitergebildet, um bei der Gestaltung der Arbeit mehr mitreden zu können? → a (Svenja)',
  passages: [
    {
      id: 'a', label: 'a', heading: 'Svenja',
      paragraphs: [
        'Ich arbeite seit acht Jahren als Pflegekraft und studiere seit letztem Herbst berufsbegleitend Pflegemanagement. Den Ausschlag gab nicht etwa ein höheres Gehalt, sondern der Wunsch, die Abläufe auf meiner Station mitzugestalten, statt sie nur auszuführen. Zugegeben, die Doppelbelastung unterschätzt man leicht: Nach einer Nachtschicht noch an einer Hausarbeit zu sitzen, gelingt mir nicht immer. Dass mein Arbeitgeber mich dafür zwei Tage im Monat freistellt, ist keine Selbstverständlichkeit, und ich weiß das zu schätzen. Was mich hingegen ärgert, ist, dass fast alle Seminare ausschließlich online stattfinden. Gerade bei schwierigen Themen fehlt mir der direkte Austausch mit den Dozentinnen und Dozenten, den eine Videokonferenz nur bedingt ersetzen kann.',
      ],
    },
    {
      id: 'b', label: 'b', heading: 'Thomas',
      paragraphs: [
        'In meiner Branche veraltet Wissen so schnell, dass ein Abschluss, den man vor zehn Jahren gemacht hat, kaum noch etwas aussagt. Ich bilde mich deshalb ständig weiter, allerdings so gut wie nie in klassischen Kursen. Neue Programmiersprachen bringe ich mir meistens mithilfe von Videos und Fachforen selbst bei, und zwar genau dann, wenn ein Projekt es gerade erfordert. Teure Zertifikate halte ich in vielen Fällen für überflüssig, zumal Personalverantwortliche in der IT eher auf Arbeitsproben achten als auf Urkunden. Wer allerdings wenig Disziplin mitbringt, kommt mit meiner Methode nicht weit. Man muss sich die Zeit selbst nehmen, denn niemand kontrolliert, ob man am Ball bleibt.',
      ],
    },
    {
      id: 'c', label: 'c', heading: 'Aylin',
      paragraphs: [
        'Meine Weiterbildung zur Fachwirtin hat die Firma komplett finanziert, was zunächst nach einem großzügigen Angebot klang. Erst beim Unterschreiben des Vertrags habe ich bemerkt, dass ich mich damit verpflichte, drei Jahre im Unternehmen zu bleiben. Andernfalls muss ich einen Teil der Kosten zurückzahlen. Inzwischen liegt mir ein attraktives Angebot von einem anderen Arbeitgeber vor, das ich nicht annehmen kann, ohne mehrere tausend Euro zu verlieren. Ich bereue die Weiterbildung keineswegs, fachlich hat sie mich deutlich weitergebracht. Ich rate aber jedem, solche Vereinbarungen gründlich zu lesen, bevor man unterschreibt, und notfalls über die Dauer zu verhandeln.',
      ],
    },
    {
      id: 'd', label: 'd', heading: 'Bernd',
      paragraphs: [
        'Mit 57 noch einmal die Schulbank zu drücken, hätte ich mir vor ein paar Jahren nicht vorstellen können. Als unsere Fertigung digitalisiert wurde, blieb mir allerdings kaum eine Wahl. Anfangs kam ich mir zwischen den jungen Kollegen ziemlich fehl am Platz vor, weil sie mit der neuen Software viel schneller zurechtkamen. Mittlerweile sehe ich das gelassener: Dafür kenne ich unsere Maschinen in- und auswendig und erkenne Fehler oft schon am Geräusch. Was mich stört, ist, dass Weiterbildungen in vielen Betrieben vor allem den Jüngeren angeboten werden. Man geht offenbar davon aus, dass sich die Investition bei Älteren nicht mehr lohnt. Das halte ich für kurzsichtig.',
      ],
    },
  ],
  sharedOptions: [
    { key: 'a', text: 'Svenja' },
    { key: 'b', text: 'Thomas' },
    { key: 'c', text: 'Aylin' },
    { key: 'd', text: 'Bernd' },
  ],
  items: [
    {
      id: 'L1-B-1', number: 1, prompt: 'Wer findet, dass formale Nachweise in seinem Berufsfeld wenig Gewicht haben?', answer: 'b',
      evidence: [{ ref: 'b', quote: 'Teure Zertifikate halte ich in vielen Fällen für überflüssig, zumal Personalverantwortliche in der IT eher auf Arbeitsproben achten als auf Urkunden.' }, { ref: 'b', quote: 'dass ein Abschluss, den man vor zehn Jahren gemacht hat, kaum noch etwas aussagt' }],
      explanation: 'Thomas는 자격증이 불필요하다고 보고, IT 채용 담당자는 증서보다 작업 결과물을 본다고 말한다. "Zertifikate, Urkunden"이 "formale Nachweise"로, "überflüssig / eher auf Arbeitsproben achten"이 "wenig Gewicht haben"으로 바뀌었다.',
      detail: {
        evidenceKo: '비싼 자격증은 많은 경우 불필요하다고 본다. 더구나 IT 분야 채용 담당자는 증서보다 작업 결과물을 더 중시한다.',
        answerKo: '자기 직업 분야에서 공식 증빙(자격증·증서)이 별로 중요하지 않다고 보는 사람은?',
        paraphrase: [
          { from: 'Zertifikate', to: 'formale Nachweise', type: ['D'], note: '자격증·증서를 묶어 "공식 증빙"이라는 상위 개념으로 일반화' },
          { from: 'eher auf Arbeitsproben achten als auf Urkunden', to: 'wenig Gewicht haben', type: ['D', 'E'], note: '"A보다 B를 본다"는 비교를 "A는 중요하지 않다"는 평가로 요약' },
        ],
        distractors: {
          a: { type: 'unmentioned', reason: 'Svenja는 학위 과정 중이지만 학위의 가치에 대해 평가하지 않는다. 학위를 따는 이유는 업무 흐름을 함께 만들고 싶어서다.' },
          c: { type: 'opinion', reason: 'Aylin은 자격 과정이 "fachlich weitergebracht"(전문적으로 도움이 됐다)고 긍정한다. 공식 증빙을 낮게 평가하지 않는다.' },
          d: { type: 'unmentioned', reason: 'Bernd는 나이 든 직원이 교육에서 소외되는 문제를 말할 뿐 증빙의 가치는 언급하지 않는다.' },
        },
        keyVocab: ['der Nachweis', 'überflüssig', 'zumal', 'die Arbeitsprobe', 'die Urkunde', 'das Gewicht'],
        confusables: [{ words: ['der Nachweis', 'der Hinweis', 'der Beweis'], note: 'Nachweis 증빙·증명서 / Hinweis 힌트·안내 / Beweis (법적·논리적) 증거' }],
      },
    },
    {
      id: 'L1-B-2', number: 2, prompt: 'Wer ist durch eine vertragliche Bedingung in seiner beruflichen Entscheidung eingeschränkt?', answer: 'c',
      evidence: [{ ref: 'c', quote: 'Inzwischen liegt mir ein attraktives Angebot von einem anderen Arbeitgeber vor, das ich nicht annehmen kann, ohne mehrere tausend Euro zu verlieren.' }],
      explanation: 'Aylin은 3년 근무 의무 조항 때문에 다른 회사의 좋은 제안을 받아들이지 못한다. "verpflichte, drei Jahre … zu bleiben"이 "vertragliche Bedingung", "nicht annehmen kann"이 "eingeschränkt"로 바뀌었다.',
      detail: {
        evidenceKo: '지금 다른 회사에서 좋은 제안을 받았지만, 수천 유로를 잃지 않고서는 받아들일 수 없다.',
        answerKo: '계약 조건 때문에 직업적 결정에 제약을 받는 사람은?',
        paraphrase: [
          { from: 'dass ich mich damit verpflichte, drei Jahre im Unternehmen zu bleiben', to: 'vertragliche Bedingung', type: ['C', 'D'], note: '"~하기로 의무를 진다"는 동사 구문을 "계약 조건"이라는 명사로 요약' },
          { from: 'das ich nicht annehmen kann', to: 'in seiner beruflichen Entscheidung eingeschränkt', type: ['D'], note: '구체적 상황(제안을 못 받음)을 일반화(결정이 제한됨)' },
        ],
        distractors: {
          a: { type: 'true-not-answer', reason: 'Svenja도 회사 지원(월 2일 휴가)을 받지만 그로 인한 제약은 없다. 오히려 고마워한다.' },
          d: { type: 'lookalike', reason: 'Bernd의 "blieb mir kaum eine Wahl"(선택의 여지가 없었다)은 교육을 받을 수밖에 없었다는 뜻이다. 계약 때문에 이직을 못 하는 것과는 다르다.' },
          b: { type: 'unmentioned', reason: 'Thomas는 계약 조건을 언급하지 않는다.' },
        },
        keyVocab: ['sich verpflichten', 'andernfalls', 'vorliegen', 'einschränken', 'die Vereinbarung'],
        confusables: [{ words: ['verpflichten', 'verpflegen', 'pflegen'], note: 'verpflichten 의무를 지우다 / verpflegen 식사를 제공하다 / pflegen 돌보다' }],
      },
    },
    {
      id: 'L1-B-3', number: 3, prompt: 'Wer kritisiert, dass bestimmte Beschäftigte bei Weiterbildungen benachteiligt werden?', answer: 'd',
      evidence: [{ ref: 'd', quote: 'Was mich stört, ist, dass Weiterbildungen in vielen Betrieben vor allem den Jüngeren angeboten werden.' }],
      explanation: 'Bernd는 교육 기회가 주로 젊은 직원에게 주어진다고 비판한다. "vor allem den Jüngeren angeboten"을 뒤집어 보면 나이 든 직원이 "benachteiligt"(불리한 대우를 받는다)는 뜻이 된다.',
      detail: {
        evidenceKo: '거슬리는 건 많은 회사에서 교육이 주로 젊은 사람들에게 제공된다는 점이다.',
        answerKo: '특정 직원들이 교육에서 불리한 대우를 받는다고 비판하는 사람은?',
        paraphrase: [
          { from: 'Was mich stört', to: 'kritisiert', type: ['A'], note: '"거슬리는 점은"을 "비판한다"로' },
          { from: 'vor allem den Jüngeren angeboten werden', to: 'bestimmte Beschäftigte … benachteiligt werden', type: ['B', 'E'], note: '"젊은 사람에게 주어진다"는 긍정문을 관점을 바꿔 "다른 집단(고령자)이 불리하다"로 표현' },
        ],
        distractors: {
          a: { type: 'opinion', reason: 'Svenja도 불만(온라인 수업만 있음)을 말하지만, 대상은 수업 형식이지 특정 직원 집단이 아니다.' },
          c: { type: 'partial', reason: 'Aylin은 계약 조건의 불리함을 말하지만 특정 집단 차별이 아니라 자기 개인의 상황이다.' },
          b: { type: 'unmentioned', reason: 'Thomas는 차별 문제를 언급하지 않는다.' },
        },
        keyVocab: ['benachteiligen', 'der Betrieb', 'die Investition', 'sich lohnen', 'kurzsichtig'],
      },
    },
    {
      id: 'L1-B-4', number: 4, prompt: 'Wer wünscht sich mehr persönlichen Kontakt zu den Lehrenden?', answer: 'a',
      evidence: [{ ref: 'a', quote: 'Gerade bei schwierigen Themen fehlt mir der direkte Austausch mit den Dozentinnen und Dozenten, den eine Videokonferenz nur bedingt ersetzen kann.' }],
      explanation: 'Svenja는 어려운 주제일수록 강사와 직접 대화하는 시간이 아쉽다고 한다. "fehlt mir"가 "wünscht sich", "direkter Austausch"가 "persönlicher Kontakt", "Dozentinnen und Dozenten"이 "Lehrende"로 바뀌었다.',
      detail: {
        evidenceKo: '특히 어려운 주제에서는 강사들과 직접 주고받는 대화가 아쉽다. 화상회의로는 제한적으로만 대신할 수 있다.',
        answerKo: '가르치는 사람과 더 많은 대면 접촉을 원하는 사람은?',
        paraphrase: [
          { from: 'fehlt mir', to: 'wünscht sich mehr', type: ['E'], note: '"~가 없어 아쉽다"(결핍)를 "~를 더 원한다"(바람)로 관점 전환' },
          { from: 'der direkte Austausch', to: 'persönlicher Kontakt', type: ['A'], note: '동의어' },
          { from: 'Dozentinnen und Dozenten', to: 'Lehrenden', type: ['A'], note: '동의어(가르치는 사람)' },
        ],
        distractors: {
          b: { type: 'lookalike', reason: 'Thomas도 영상·포럼으로 배우지만 대면 접촉을 원한다고 하지 않는다. 오히려 혼자 배우는 방식을 택했다.' },
          d: { type: 'subject', reason: 'Bernd가 말하는 사람은 "junge Kollegen"(함께 배우는 동료)이지 강사가 아니다.' },
          c: { type: 'unmentioned', reason: 'Aylin은 수업 방식에 대해 말하지 않는다.' },
        },
        keyVocab: ['der Austausch', 'bedingt', 'ersetzen', 'die Dozentin'],
        confusables: [{ words: ['bedingt', 'bedingungslos', 'unbedingt'], note: 'nur bedingt 제한적으로만 / bedingungslos 무조건적인 / unbedingt 반드시' }],
      },
    },
    {
      id: 'L1-B-5', number: 5, prompt: 'Wer eignet sich neue Kenntnisse in der Regel erst an, wenn er sie für eine konkrete Aufgabe braucht?', answer: 'b',
      evidence: [{ ref: 'b', quote: 'Neue Programmiersprachen bringe ich mir meistens mithilfe von Videos und Fachforen selbst bei, und zwar genau dann, wenn ein Projekt es gerade erfordert.' }],
      explanation: '"sich selbst beibringen"이 "sich aneignen", "meistens"가 "in der Regel", "wenn ein Projekt es gerade erfordert"가 "erst …, wenn er sie für eine konkrete Aufgabe braucht"로 바뀌었다. 문항은 평소 습관을 묻는다.',
      detail: {
        evidenceKo: '새 프로그래밍 언어는 대개 영상과 전문 포럼으로 독학한다. 그것도 프로젝트가 마침 그걸 필요로 할 때 바로.',
        answerKo: '보통 구체적인 과제에 필요할 때에야 새 지식을 익히는 사람은?',
        paraphrase: [
          { from: 'bringe ich mir … selbst bei', to: 'eignet sich … an', type: ['A'], note: '독학하다 = 익히다(습득하다)' },
          { from: 'meistens', to: 'in der Regel', type: ['A'], note: '대개 = 보통' },
          { from: 'wenn ein Projekt es gerade erfordert', to: 'erst an, wenn er sie für eine konkrete Aufgabe braucht', type: ['A', 'B'], note: '"프로젝트가 요구할 때"(사물 주어) → "그가 과제를 위해 필요할 때"(사람 주어)로 관점 전환' },
        ],
        distractors: {
          d: { type: 'time', reason: 'Bernd도 필요 때문에 배웠지만(디지털화) 한 번의 재교육이다. 문항의 "in der Regel"(평소 습관)과 맞지 않는다.' },
          a: { type: 'unmentioned', reason: 'Svenja는 학위 과정을 정해진 일정으로 듣는다.' },
          c: { type: 'unmentioned', reason: 'Aylin은 정식 자격 과정을 이수했다.' },
        },
        keyVocab: ['sich aneignen', 'beibringen', 'erfordern', 'die Kenntnis'],
        confusables: [{ words: ['erfordern', 'fordern', 'fördern'], note: 'erfordern (상황이) 필요로 하다 / fordern (사람이) 요구하다 / fördern 지원하다·장려하다' }],
      },
    },
    {
      id: 'L1-B-6', number: 6, prompt: 'Wer hatte zu Beginn das Gefühl, mit den Jüngeren nicht mithalten zu können?', answer: 'd',
      evidence: [{ ref: 'd', quote: 'Anfangs kam ich mir zwischen den jungen Kollegen ziemlich fehl am Platz vor, weil sie mit der neuen Software viel schneller zurechtkamen.' }],
      explanation: 'Bernd는 처음에 젊은 동료들이 새 소프트웨어를 훨씬 빨리 익혀서 자신이 겉돈다고 느꼈다. "weil sie viel schneller zurechtkamen"이 "nicht mithalten können"(따라가지 못한다)의 근거다.',
      detail: {
        evidenceKo: '처음에는 젊은 동료들 사이에서 꽤 겉도는 느낌이었다. 그들이 새 소프트웨어를 훨씬 빨리 다뤘기 때문이다.',
        answerKo: '처음에 젊은 사람들을 따라가지 못한다고 느낀 사람은?',
        paraphrase: [
          { from: 'Anfangs', to: 'zu Beginn', type: ['A'], note: '시점 동의어' },
          { from: 'zwischen den jungen Kollegen', to: 'mit den Jüngeren', type: ['A'], note: '젊은 동료 = 젊은 사람들' },
          { from: 'weil sie mit der neuen Software viel schneller zurechtkamen', to: 'nicht mithalten zu können', type: ['B', 'E'], note: '"그들이 훨씬 빨랐다"(상대 기준) → "내가 따라가지 못했다"(자기 기준)로 관점 전환' },
        ],
        distractors: {
          a: { type: 'partial', reason: 'Svenja도 어려움(야간 근무 후 과제)을 말하지만 다른 참가자와 비교하지 않는다.' },
          b: { type: 'unmentioned', reason: 'Thomas는 혼자 배우므로 다른 참가자가 없다.' },
          c: { type: 'unmentioned', reason: 'Aylin은 과정 중의 감정을 말하지 않는다.' },
        },
        keyVocab: ['mithalten', 'fehl am Platz', 'zurechtkommen', 'gelassen'],
        confusables: [{ words: ['mithalten', 'mitmachen', 'festhalten'], note: 'mithalten (속도·수준을) 따라가다 / mitmachen 참여하다 / festhalten 붙잡다' }],
      },
    },
    {
      id: 'L1-B-7', number: 7, prompt: 'Wer ist dem Arbeitgeber für sein Entgegenkommen dankbar?', answer: 'a',
      evidence: [{ ref: 'a', quote: 'Dass mein Arbeitgeber mich dafür zwei Tage im Monat freistellt, ist keine Selbstverständlichkeit, und ich weiß das zu schätzen.' }],
      explanation: 'Svenja는 회사가 공부를 위해 한 달에 이틀 업무를 빼 주는 것이 당연하지 않다며 고마워한다. "ich weiß das zu schätzen"이 "dankbar sein", "freistellen"이 "Entgegenkommen"(배려·양보)으로 바뀌었다.',
      detail: {
        evidenceKo: '회사가 그걸 위해 한 달에 이틀 업무를 면제해 주는 건 당연한 일이 아니고, 나는 그걸 고맙게 여긴다.',
        answerKo: '고용주의 배려에 고마워하는 사람은?',
        paraphrase: [
          { from: 'ich weiß das zu schätzen', to: 'dankbar', type: ['A'], note: '고맙게 여기다 = 감사하다' },
          { from: 'mich … zwei Tage im Monat freistellt', to: 'sein Entgegenkommen', type: ['C', 'D'], note: '구체적 행위(업무 면제)를 "배려"라는 명사로 요약' },
        ],
        distractors: {
          c: { type: 'opinion', reason: 'Aylin도 회사가 비용을 전부 냈다. 하지만 "처음엔 관대해 보였지만" 의무 조항이 있었다며 결국 불만을 말한다. 함정 선택지.' },
          d: { type: 'polarity', reason: 'Bernd는 회사들이 나이 든 직원에게 투자하지 않는다고 비판한다.' },
          b: { type: 'unmentioned', reason: 'Thomas는 고용주의 지원을 언급하지 않는다.' },
        },
        keyVocab: ['freistellen', 'die Selbstverständlichkeit', 'zu schätzen wissen', 'das Entgegenkommen'],
      },
    },
    {
      id: 'L1-B-8', number: 8, prompt: 'Wer empfiehlt, sich vor einer Zusage über die Bedingungen genau zu informieren?', answer: 'c',
      evidence: [{ ref: 'c', quote: 'Ich rate aber jedem, solche Vereinbarungen gründlich zu lesen, bevor man unterschreibt, und notfalls über die Dauer zu verhandeln.' }],
      explanation: '"Ich rate jedem"이 "empfiehlt", "Vereinbarungen gründlich lesen"이 "sich über die Bedingungen genau informieren", "bevor man unterschreibt"가 "vor einer Zusage"로 바뀌었다.',
      detail: {
        evidenceKo: '그래도 모두에게 권하고 싶다. 서명하기 전에 그런 약정을 꼼꼼히 읽고, 필요하면 기간을 협상하라고.',
        answerKo: '승낙하기 전에 조건을 정확히 알아보라고 권하는 사람은?',
        paraphrase: [
          { from: 'Ich rate aber jedem', to: 'empfiehlt', type: ['A'], note: '동의어' },
          { from: 'bevor man unterschreibt', to: 'vor einer Zusage', type: ['C'], note: '동사 문장(서명하기 전) → 명사구(승낙 전)' },
          { from: 'Vereinbarungen gründlich zu lesen', to: 'sich über die Bedingungen genau zu informieren', type: ['A'], note: '약정=조건, 꼼꼼히 읽다=정확히 알아보다' },
        ],
        distractors: {
          b: { type: 'partial', reason: 'Thomas도 조언("Disziplin이 필요하다")을 하지만 계약·조건에 관한 조언이 아니다.' },
          a: { type: 'unmentioned', reason: 'Svenja는 조언을 하지 않는다.' },
          d: { type: 'unmentioned', reason: 'Bernd는 회사의 태도를 비판할 뿐 조언하지 않는다.' },
        },
        keyVocab: ['raten', 'die Vereinbarung', 'gründlich', 'notfalls', 'verhandeln', 'die Zusage'],
        confusables: [{ words: ['die Zusage', 'die Absage', 'die Aussage'], note: 'Zusage 승낙·확약 / Absage 거절·취소 / Aussage 진술' }],
      },
    },
    {
      id: 'L1-B-9', number: 9, prompt: 'Wer weist darauf hin, dass selbstständiges Lernen eine bestimmte Eigenschaft voraussetzt?', answer: 'b',
      evidence: [{ ref: 'b', quote: 'Wer allerdings wenig Disziplin mitbringt, kommt mit meiner Methode nicht weit.' }],
      explanation: 'Thomas는 자기 방식(독학)은 규율이 부족하면 잘 안 된다고 말한다. "wer wenig Disziplin mitbringt, kommt nicht weit"(조건+부정)을 "eine Eigenschaft voraussetzen"(어떤 자질을 전제로 한다)으로 논리 관계를 바꿔 표현했다.',
      detail: {
        evidenceKo: '하지만 자기 규율이 부족한 사람은 내 방식으로는 멀리 못 간다.',
        answerKo: '혼자 공부하는 데는 특정한 자질이 필요하다고 지적하는 사람은?',
        paraphrase: [
          { from: 'Wer allerdings wenig Disziplin mitbringt, kommt mit meiner Methode nicht weit', to: 'eine bestimmte Eigenschaft voraussetzt', type: ['E', 'D'], note: '"~가 없으면 안 된다"(부정 조건)를 "~를 전제로 한다"(필요조건)로 바꿈. Disziplin을 "Eigenschaft"로 일반화' },
          { from: 'meiner Methode', to: 'selbstständiges Lernen', type: ['D'], note: '앞 문장의 독학(selbst beibringen)을 가리킴' },
        ],
        distractors: {
          a: { type: 'partial', reason: 'Svenja는 병행 공부의 부담(Doppelbelastung)을 말하지만 독학에 필요한 자질을 말하지 않는다.' },
          d: { type: 'lookalike', reason: 'Bernd는 자신의 강점(기계 소리로 오류를 앎)을 말한다. 학습에 필요한 자질이 아니다.' },
          c: { type: 'unmentioned', reason: 'Aylin은 독학에 대해 말하지 않는다.' },
        },
        keyVocab: ['voraussetzen', 'die Disziplin', 'mitbringen', 'am Ball bleiben', 'die Eigenschaft'],
        confusables: [{ words: ['voraussetzen', 'vorstellen', 'vorschlagen'], note: 'voraussetzen 전제하다 / sich vorstellen 상상하다 / vorschlagen 제안하다' }],
      },
    },
  ],
  vocab: [
    { de: 'berufsbegleitend', ko: '직장과 병행하는' },
    { de: 'den Ausschlag geben', ko: '결정적 요인이 되다' },
    { de: 'die Doppelbelastung', ko: '이중 부담' },
    { de: 'freistellen', ko: '(업무에서) 면제하다' },
    { de: 'nur bedingt', ko: '제한적으로만' },
    { de: 'veralten', ko: '낡다, 시대에 뒤처지다' },
    { de: 'zumal', ko: '더구나 ~이므로' },
    { de: 'am Ball bleiben', ko: '꾸준히 계속하다' },
    { de: 'sich verpflichten', ko: '의무를 지다' },
    { de: 'andernfalls', ko: '그렇지 않으면' },
    { de: 'die Schulbank drücken', ko: '(다시) 학교에 다니다, 공부하다' },
    { de: 'fehl am Platz', ko: '어울리지 않는, 겉도는' },
    { de: 'kurzsichtig', ko: '근시안적인' },
  ],
}

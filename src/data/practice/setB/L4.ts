import type { LesenSet } from '../types'

// machbar 자체 제작 비공식 문항 (AI 제작, Round 3 개선 세트 B). Goethe-Institut 기출이 아니다.

export const L4_B: LesenSet = {
  id: 'L4-B',
  module: 'lesen',
  teil: 4,
  quality: 'round3-reviewed',
  title: 'Handyverbot an Schulen?',
  instruction:
    'Sie lesen in einer Zeitschrift Meinungsäußerungen zu der Frage, ob Smartphones an Schulen verboten werden sollen. Welche Äußerung a bis h passt zu welcher Überschrift 22 bis 27? Eine Äußerung passt nicht. Die Äußerung a ist das Beispiel und kann nicht noch einmal verwendet werden.',
  example: 'Beispiel 0: „Die Pause gehört wieder dem Gespräch" → a',
  passages: [
    { id: 'a', label: 'a', heading: 'Jana, 16 (Beispiel)', paragraphs: ['Seit bei uns in den Pausen keine Handys mehr erlaubt sind, unterhalten wir uns wieder, statt nebeneinander auf Bildschirme zu starren. Anfangs haben sich alle beschwert, aber inzwischen spielen in der Pause sogar wieder einige Tischtennis.'] },
    { id: 'b', label: 'b', heading: 'Markus, 47, Vater', paragraphs: ['Meine Tochter fährt jeden Tag mit dem Bus über Land zur Schule. Wenn der Bus ausfällt oder sie den Anschluss verpasst, muss sie mich anrufen können. Ein Verbot, bei dem die Geräte schon am Schultor eingesammelt werden, blendet solche Situationen völlig aus. Gegen ausgeschaltete Handys im Spind während des Unterrichts hätte ich hingegen nichts einzuwenden.'] },
    { id: 'c', label: 'c', heading: 'Elif Şahin, 39, Kinderärztin', paragraphs: ['In meiner Praxis sehe ich immer mehr Jugendliche, die über Schlafstörungen und Konzentrationsprobleme klagen. Ein Verbot in der Schule ändert daran wenig, solange dieselben Kinder abends stundenlang am Handy sitzen. Entscheidend ist, was in den Familien geschieht. Eltern, die beim Abendessen selbst ständig aufs Display schauen, sollten sich nicht wundern, wenn ihre Kinder es ihnen nachmachen.'] },
    { id: 'd', label: 'd', heading: 'Frank Krüger, 58, Physiklehrer', paragraphs: ['Ich unterrichte seit dreißig Jahren und habe noch nie so viele Störungen erlebt wie zurzeit. Trotzdem halte ich ein generelles Verbot für den falschen Weg. Ich setze das Smartphone gezielt im Unterricht ein, etwa für kurze Abstimmungen oder um bei Experimenten Messwerte zu erfassen. Es kommt darauf an, klar zu vereinbaren, wann es benutzt wird und wann es in der Tasche bleibt.'] },
    { id: 'e', label: 'e', heading: 'Leonie, 17, Schülersprecherin', paragraphs: ['Was mich an der Debatte stört: Es wird viel über uns geredet, aber kaum mit uns. An unserer Schule hat die Schulkonferenz die Handyregeln gemeinsam mit der Schülervertretung ausgearbeitet. Gerade weil wir mitentscheiden durften, halten sich auch fast alle daran, ohne dass jemand ständig kontrollieren muss.'] },
    { id: 'f', label: 'f', heading: 'Thomas Weil, 44, Schulsozialarbeiter', paragraphs: ['Viele Fälle von Mobbing, mit denen ich zu tun habe, spielen sich in Klassenchats ab, oft schon während des Schultags. Ein Verbot verhindert das zwar nicht vollständig, schafft aber zumindest für einige Stunden einen geschützten Raum. Für manche Kinder ist allein das schon eine enorme Entlastung.'] },
    { id: 'g', label: 'g', heading: 'Birgit Lorenz, 52, Elternvertreterin', paragraphs: ['Ich frage mich, wie die Schulen ein solches Verbot überhaupt durchsetzen wollen. Sollen Lehrkräfte etwa Taschen durchsuchen? Dafür fehlt ihnen schlicht die Zeit, und rechtlich ist das ohnehin heikel. Bevor man neue Regeln beschließt, sollte geklärt sein, wer ihre Einhaltung wie überprüft.'] },
    { id: 'h', label: 'h', heading: 'Paul, 15', paragraphs: ['Ich benutze mein Handy in der Schule eigentlich nur, um mit einer App Vokabeln zu wiederholen. Für den Unterricht selbst braucht man es ja sowieso nicht. Aber in Freistunden ist es praktisch, und dass das jetzt auch verboten werden soll, finde ich übertrieben.'] },
  ],
  sharedOptions: [
    { key: 'a', text: 'a – Jana' },
    { key: 'b', text: 'b – Markus' },
    { key: 'c', text: 'c – Elif Şahin' },
    { key: 'd', text: 'd – Frank Krüger' },
    { key: 'e', text: 'e – Leonie' },
    { key: 'f', text: 'f – Thomas Weil' },
    { key: 'g', text: 'g – Birgit Lorenz' },
    { key: 'h', text: 'h – Paul' },
  ],
  usedByExample: ['a'],
  items: [
    {
      id: 'L4-B-22', number: 22, prompt: 'Vorbilder sind zu Hause gefragt', answer: 'c',
      evidence: [{ ref: 'c', quote: 'Entscheidend ist, was in den Familien geschieht.' }, { ref: 'c', quote: 'Eltern, die beim Abendessen selbst ständig aufs Display schauen, sollten sich nicht wundern, wenn ihre Kinder es ihnen nachmachen.' }],
      explanation: 'Şahin은 가정에서 무슨 일이 일어나는지가 결정적이고, 부모가 먼저 휴대폰을 보면 아이가 따라 한다고 말한다. "Kinder machen es nach"(따라 한다)를 뒤집으면 "부모가 본보기(Vorbild)여야 한다"가 된다.',
      detail: {
        evidenceKo: '결정적인 건 가정에서 무슨 일이 일어나느냐다. / 저녁 식사 때 스스로 계속 화면을 보는 부모는 아이가 그걸 따라 해도 놀라선 안 된다.',
        answerKo: '집에서 본보기가 필요하다.',
        paraphrase: [
          { from: 'in den Familien', to: 'zu Hause', type: ['A'], note: '가정 = 집' },
          { from: 'wenn ihre Kinder es ihnen nachmachen', to: 'Vorbilder', type: ['E', 'D'], note: '"아이가 따라 한다"(결과)에서 "부모가 본보기여야 한다"(필요)를 추론' },
        ],
        distractors: {
          f: { type: 'partial', reason: 'Weil도 아이들의 안녕을 말하지만 학교 안의 보호 공간이 주제다. 가정의 역할은 말하지 않는다.' },
          h: { type: 'unmentioned', reason: 'Paul은 자기 사용 습관만 말한다.' },
        },
        keyVocab: ['das Vorbild', 'nachmachen', 'die Schlafstörung', 'klagen über'],
      },
    },
    {
      id: 'L4-B-23', number: 23, prompt: 'Zeitweise Schutz vor Schikanen im Netz', answer: 'f',
      evidence: [{ ref: 'f', quote: 'Ein Verbot verhindert das zwar nicht vollständig, schafft aber zumindest für einige Stunden einen geschützten Raum.' }],
      explanation: '"Mobbing in Klassenchats"가 "Schikanen im Netz", "für einige Stunden einen geschützten Raum"이 "zeitweise Schutz"로 바뀌었다. "zwar … aber"(완전하진 않지만 적어도)의 양보 구조가 "zeitweise"(한동안)와 맞는다.',
      detail: {
        evidenceKo: '금지가 그것(괴롭힘)을 완전히 막지는 못하지만, 적어도 몇 시간 동안은 보호된 공간을 만들어 준다.',
        answerKo: '온라인 괴롭힘으로부터 일시적인 보호',
        paraphrase: [
          { from: 'Mobbing, … in Klassenchats', to: 'Schikanen im Netz', type: ['A', 'D'], note: '반 단톡방의 괴롭힘 → 온라인 괴롭힘(일반화)' },
          { from: 'für einige Stunden einen geschützten Raum', to: 'Zeitweise Schutz', type: ['C', 'D'], note: '몇 시간 동안의 보호 공간 → 일시적 보호' },
        ],
        distractors: {
          a: { type: 'true-not-answer', reason: 'Jana도 금지 후 좋아진 점을 말하지만 예시로 이미 쓰였고, 괴롭힘 이야기가 없다.' },
          g: { type: 'lookalike', reason: 'Lorenz의 "kontrollieren/überprüfen"은 규칙 감독 이야기다. 보호와 관계없다.' },
        },
        keyVocab: ['die Schikane', 'zeitweise', 'verhindern', 'die Entlastung', 'sich abspielen'],
        confusables: [{ words: ['die Entlastung', 'die Belastung', 'die Entlassung'], note: 'Entlastung 부담 경감 / Belastung 부담 / Entlassung 해고·퇴원' }],
      },
    },
    {
      id: 'L4-B-24', number: 24, prompt: 'Die praktische Umsetzung bleibt offen', answer: 'g',
      evidence: [{ ref: 'g', quote: 'Ich frage mich, wie die Schulen ein solches Verbot überhaupt durchsetzen wollen.' }, { ref: 'g', quote: 'Bevor man neue Regeln beschließt, sollte geklärt sein, wer ihre Einhaltung wie überprüft.' }],
      explanation: 'Lorenz는 학교가 금지를 어떻게 실행할지, 누가 감독할지 정해지지 않았다고 지적한다. "durchsetzen"(관철하다)이 "Umsetzung"(실행)으로, "sollte geklärt sein"(정리돼 있어야 한다)에서 "bleibt offen"(아직 열려 있다)을 추론한다.',
      detail: {
        evidenceKo: '학교가 그런 금지를 도대체 어떻게 시행하려는지 궁금하다. / 새 규칙을 정하기 전에 누가 어떻게 준수 여부를 확인할지 정리돼 있어야 한다.',
        answerKo: '실제로 어떻게 시행할지는 아직 정해지지 않았다',
        paraphrase: [
          { from: 'wie … durchsetzen wollen', to: 'Die praktische Umsetzung', type: ['C'], note: '동사(durchsetzen) → 명사(Umsetzung)' },
          { from: 'sollte geklärt sein', to: 'bleibt offen', type: ['A', 'E'], note: '"정리돼 있어야 한다"(당위)에서 "지금은 정리되지 않았다"(현 상태)를 추론' },
        ],
        distractors: {
          e: { type: 'lookalike', reason: 'Leonie도 "kontrollieren"을 말하지만, 그녀의 학교에서는 통제 없이도 규칙이 지켜진다는 긍정적 경험이다.' },
          b: { type: 'partial', reason: 'Markus도 금지 방식에 이의를 제기하지만, 핵심은 비상시 연락 가능성이다.' },
        },
        keyVocab: ['durchsetzen', 'die Umsetzung', 'die Einhaltung', 'überprüfen', 'heikel'],
        confusables: [{ words: ['durchsetzen', 'umsetzen', 'übersetzen'], note: 'durchsetzen 관철하다 / umsetzen 실행하다 / übersetzen 번역하다' }],
      },
    },
    {
      id: 'L4-B-25', number: 25, prompt: 'Das Smartphone als Werkzeug im Unterricht', answer: 'd',
      evidence: [{ ref: 'd', quote: 'Ich setze das Smartphone gezielt im Unterricht ein, etwa für kurze Abstimmungen oder um bei Experimenten Messwerte zu erfassen.' }],
      explanation: 'Krüger는 수업 중 투표나 실험 측정에 스마트폰을 일부러 활용한다. "gezielt einsetzen, etwa für …"가 "als Werkzeug"(도구로서)로 요약됐다. Paul(h)도 휴대폰으로 공부하지만 "수업에는 필요 없다"고 해서 제목과 맞지 않는다.',
      detail: {
        evidenceKo: '나는 수업에서 스마트폰을 의도적으로 활용한다. 예를 들어 짧은 투표나 실험에서 측정값을 기록할 때.',
        answerKo: '수업 도구로서의 스마트폰',
        paraphrase: [
          { from: 'gezielt im Unterricht ein[setzen], etwa für kurze Abstimmungen', to: 'als Werkzeug im Unterricht', type: ['D'], note: '구체적 활용 사례를 "도구"라는 개념으로 요약' },
        ],
        distractors: {
          h: { type: 'polarity', reason: 'Paul도 학습 앱을 쓰지만 "Für den Unterricht selbst braucht man es ja sowieso nicht"(수업에는 어차피 필요 없다)고 한다. 제목과 반대. 이번 세트에서 짝이 없는 의견이다.' },
          e: { type: 'unmentioned', reason: 'Leonie는 규칙을 만드는 과정을 말할 뿐 수업 활용은 말하지 않는다.' },
        },
        keyVocab: ['gezielt', 'einsetzen', 'die Abstimmung', 'erfassen', 'das Werkzeug'],
        confusables: [{ words: ['die Abstimmung', 'die Stimmung', 'die Zustimmung'], note: 'Abstimmung 투표·조율 / Stimmung 분위기 / Zustimmung 동의' }],
      },
    },
    {
      id: 'L4-B-26', number: 26, prompt: 'Mitbestimmung erhöht die Akzeptanz', answer: 'e',
      evidence: [{ ref: 'e', quote: 'Gerade weil wir mitentscheiden durften, halten sich auch fast alle daran, ohne dass jemand ständig kontrollieren muss.' }],
      explanation: '"mitentscheiden durften"이 "Mitbestimmung", "halten sich fast alle daran"(거의 모두 지킨다)이 "Akzeptanz"(수용)로 바뀌었다. "gerade weil"(바로 ~했기 때문에)의 인과 관계가 "erhöht"(높인다)로 표현됐다.',
      detail: {
        evidenceKo: '바로 우리가 함께 결정할 수 있었기 때문에, 누가 계속 감시하지 않아도 거의 모두가 그걸 지킨다.',
        answerKo: '함께 결정하면 수용도가 높아진다',
        paraphrase: [
          { from: 'mitentscheiden durften', to: 'Mitbestimmung', type: ['A', 'C'], note: '동사 mitentscheiden → 명사 Mitbestimmung' },
          { from: 'Gerade weil …, halten sich auch fast alle daran', to: 'erhöht die Akzeptanz', type: ['E', 'D'], note: '인과 문장(때문에 지킨다)을 "A가 B를 높인다"는 관계로 요약' },
        ],
        distractors: {
          g: { type: 'opinion', reason: 'Lorenz도 규칙 준수를 다루지만, 감독 방법이 불분명하다는 우려다. 참여의 효과는 말하지 않는다.' },
          d: { type: 'partial', reason: 'Krüger도 "klar vereinbaren"(명확히 합의하기)을 말하지만 학생 참여 이야기가 아니다.' },
        },
        keyVocab: ['die Mitbestimmung', 'die Akzeptanz', 'sich halten an', 'ausarbeiten'],
      },
    },
    {
      id: 'L4-B-27', number: 27, prompt: 'Im Notfall muss Kontakt möglich sein', answer: 'b',
      evidence: [{ ref: 'b', quote: 'Wenn der Bus ausfällt oder sie den Anschluss verpasst, muss sie mich anrufen können.' }],
      explanation: '"버스가 안 오거나 환승을 놓치면" 연락할 수 있어야 한다는 구체적 상황이 "Im Notfall"(비상시)로 일반화됐다. Markus는 수업 중 휴대폰을 꺼 두는 것에는 반대하지 않으므로, 금지 자체가 아니라 "연락 가능성"이 핵심이다.',
      detail: {
        evidenceKo: '버스가 운행하지 않거나 환승을 놓치면 딸이 나에게 전화할 수 있어야 한다.',
        answerKo: '비상시에는 연락이 가능해야 한다',
        paraphrase: [
          { from: 'Wenn der Bus ausfällt oder sie den Anschluss verpasst', to: 'Im Notfall', type: ['D'], note: '구체적 조건 → 일반화(비상시)' },
          { from: 'muss sie mich anrufen können', to: 'muss Kontakt möglich sein', type: ['D'], note: '전화할 수 있어야 한다 → 연락이 가능해야 한다' },
        ],
        distractors: {
          g: { type: 'partial', reason: 'Lorenz도 금지에 실무적 문제를 제기하지만 연락 가능성이 아니라 감독 방법이 주제다.' },
          c: { type: 'unmentioned', reason: 'Şahin은 가정 내 사용 습관을 말한다.' },
        },
        keyVocab: ['der Notfall', 'ausfallen', 'den Anschluss verpassen', 'ausblenden', 'der Spind'],
        confusables: [{ words: ['ausfallen', 'auffallen', 'einfallen'], note: 'ausfallen 취소되다·고장 나다 / auffallen 눈에 띄다 / einfallen 생각나다' }],
      },
    },
  ],
  vocab: [
    { de: 'den Anschluss verpassen', ko: '환승(연결편)을 놓치다' },
    { de: 'ausblenden', ko: '고려하지 않다, 외면하다' },
    { de: 'der Spind', ko: '사물함' },
    { de: 'klagen über (+Akk.)', ko: '~을 호소하다' },
    { de: 'nachmachen', ko: '따라 하다' },
    { de: 'gezielt', ko: '의도적으로, 목표에 맞게' },
    { de: 'erfassen', ko: '기록하다, 파악하다' },
    { de: 'ausarbeiten', ko: '(안을) 마련하다' },
    { de: 'sich abspielen', ko: '(일이) 벌어지다' },
    { de: 'die Entlastung', ko: '부담 경감' },
    { de: 'durchsetzen', ko: '관철하다, 시행하다' },
    { de: 'heikel', ko: '까다로운, 민감한' },
    { de: 'die Einhaltung', ko: '준수' },
  ],
}

import type { HoerenSet } from '../types'

// machbar 자체 제작 비공식 듣기 문항 (AI 제작 스크립트, Round 3 개선 세트 B). Goethe-Institut 기출이 아니다.

export const H2_B: HoerenSet = {
  id: 'H2-B',
  module: 'hoeren',
  teil: 2,
  quality: 'round3-reviewed',
  title: 'Interview mit einem Bergführer',
  instruction: 'Sie hören im Radio ein Interview mit einem Bergführer. Sie hören das Interview zweimal. Wählen Sie bei jeder Aufgabe die richtige Lösung a, b oder c.',
  plays: 2,
  readingSeconds: 90,
  speakers: [
    { id: 'mod', name: 'Moderatorin', role: 'Moderatorin', gender: 'f', pitch: 1.05, rate: 1.0 },
    { id: 'steiner', name: 'Lukas Steiner', role: 'Bergführer', gender: 'm', pitch: 0.9, rate: 0.95 },
  ],
  tracks: [
    {
      id: 'H2-B-t1', label: 'Interview', situation: 'Radiosendung „Menschen und Berufe"', cue: 'jingle',
      segments: [
        { speaker: 'mod', text: 'In unserer Sendung „Menschen und Berufe" begrüße ich heute Lukas Steiner. Herr Steiner, Sie arbeiten seit über zwanzig Jahren als Bergführer in den Tiroler Alpen. Wie sind Sie zu diesem Beruf gekommen?' },
        { speaker: 'steiner', text: 'Eigentlich eher zufällig. Ich habe ursprünglich Maschinenbau studiert und war fest davon überzeugt, später in einem Ingenieurbüro zu arbeiten. Die Berge waren für mich ein Hobby, mehr nicht. Dann hat mich ein Bekannter gefragt, ob ich ihn bei einer Tour mit einer Schulklasse unterstützen könnte, weil ein Kollege ausgefallen war. An diesem Tag habe ich gemerkt, dass es mir viel mehr Freude macht, anderen die Berge zu zeigen, als selbst Gipfel zu sammeln.' },
        { speaker: 'mod', text: 'Viele Menschen verbinden mit Ihrem Beruf vor allem Freiheit und Abenteuer. Wie sieht Ihr Alltag tatsächlich aus?' },
        { speaker: 'steiner', text: 'Ganz so romantisch ist es nicht. Ein großer Teil meiner Arbeit findet gar nicht am Berg statt, sondern am Schreibtisch: Wetterberichte auswerten, Routen planen, mit Hütten telefonieren. Und am Berg selbst bin ich weniger der Abenteurer als jemand, der ständig Risiken abwägt. Wenn ich mit einer Gruppe unterwegs bin, ist meine wichtigste Aufgabe nicht, sie auf den Gipfel zu bringen, sondern sicher wieder herunter.' },
        { speaker: 'mod', text: 'Sie sprechen von Risiken. Hat sich da in den letzten Jahren etwas verändert?' },
        { speaker: 'steiner', text: 'Sehr viel. Durch die steigenden Temperaturen tauen Böden auf, die früher das ganze Jahr über gefroren waren. Dadurch lösen sich häufiger Steine, und manche Wege, die ich jahrelang problemlos gegangen bin, muss ich heute im Hochsommer meiden. Paradoxerweise sind manche Touren also im Frühsommer sicherer als im August, obwohl man es eigentlich umgekehrt erwarten würde.' },
        { speaker: 'mod', text: 'Merken Sie auch bei Ihren Gästen Veränderungen?' },
        { speaker: 'steiner', text: 'Ja. Heute bereiten sich viele mit Apps und Videos vor, was grundsätzlich gut ist. Allerdings überschätzen manche ihre Fähigkeiten, weil eine Tour auf dem Bildschirm leichter aussieht, als sie ist. Ich hatte neulich ein Paar, das in Turnschuhen auf einen Dreitausender wollte, weil im Video alle so locker gewirkt hätten. Da muss ich dann auch mal Nein sagen, selbst wenn die Leute enttäuscht sind.' },
        { speaker: 'mod', text: 'Was würden Sie jemandem raten, der zum ersten Mal eine Hochtour machen möchte?' },
        { speaker: 'steiner', text: 'Nicht gleich mit dem höchsten Gipfel anfangen. Mir ist es lieber, jemand geht drei, vier mittelschwere Touren und lernt dabei, wie sein Körper auf die Höhe reagiert. Und man sollte ehrlich zu sich selbst sein: Wer nicht sicher ist, ob er schwindelfrei ist, sollte das lieber an einem einfachen Klettersteig im Tal ausprobieren als auf einem ausgesetzten Grat.' },
        { speaker: 'mod', text: 'Zum Schluss: Sie sind jetzt Anfang fünfzig. Wie lange wollen Sie noch führen?' },
        { speaker: 'steiner', text: 'Solange mein Körper mitmacht. Aber ich merke schon, dass ich mich nach anstrengenden Tagen länger erholen muss als früher. Deshalb bilde ich inzwischen auch junge Bergführer aus. Das ist eine schöne Möglichkeit, meine Erfahrung weiterzugeben, ohne jede Woche selbst auf einem Gipfel stehen zu müssen.' },
        { speaker: 'mod', text: 'Herr Steiner, vielen Dank für das Gespräch.' },
      ],
      itemIds: ['H2-B-11', 'H2-B-12', 'H2-B-13', 'H2-B-14', 'H2-B-15', 'H2-B-16'],
    },
  ],
  items: [
    {
      id: 'H2-B-11', number: 11, prompt: 'Lukas Steiner wurde Bergführer, weil …', answer: 'b',
      options: [
        { key: 'a', text: 'er schon während des Studiums davon geträumt hatte.' },
        { key: 'b', text: 'er bei einer Tour merkte, wie gern er andere begleitet.' },
        { key: 'c', text: 'er als Ingenieur keine passende Stelle gefunden hatte.' },
      ],
      evidence: [{ ref: 'H2-B-t1', quote: 'An diesem Tag habe ich gemerkt, dass es mir viel mehr Freude macht, anderen die Berge zu zeigen, als selbst Gipfel zu sammeln.' }],
      explanation: '학생 단체 산행을 도운 날 "다른 사람에게 산을 보여주는 게 훨씬 즐겁다"는 걸 깨달았다. "anderen die Berge zeigen"이 "andere begleiten", "Freude macht"가 "wie gern"으로 바뀌었다.',
      detail: {
        evidenceKo: '그날 나는 직접 정상을 모으는 것보다 다른 사람들에게 산을 보여주는 게 훨씬 즐겁다는 걸 깨달았다.',
        answerKo: 'Lukas Steiner는 한 산행에서 다른 사람과 동행하는 걸 얼마나 좋아하는지 깨달았기 때문에 산악 가이드가 되었다.',
        paraphrase: [
          { from: 'anderen die Berge zu zeigen', to: 'andere begleitet', type: ['A', 'D'], note: '산을 보여주다 → 동행하다' },
          { from: 'viel mehr Freude macht', to: 'wie gern', type: ['C'], note: '명사 Freude → 부사 gern' },
        ],
        distractors: {
          a: { type: 'polarity', reason: '"eher zufällig"(오히려 우연히), "fest davon überzeugt, … Ingenieurbüro"(엔지니어가 될 거라 확신)와 반대다.' },
          c: { type: 'cause', reason: '엔지니어 일자리를 못 구했다는 말은 없다. 원래 계획(엔지니어)을 원인으로 오해하게 만드는 오답.' },
        },
        keyVocab: ['zufällig', 'ursprünglich', 'überzeugt sein', 'ausfallen', 'begleiten'],
      },
    },
    {
      id: 'H2-B-12', number: 12, prompt: 'Wie beschreibt Steiner seinen Arbeitsalltag?', answer: 'a',
      options: [
        { key: 'a', text: 'Ein erheblicher Teil davon besteht aus Vorbereitung im Büro.' },
        { key: 'b', text: 'Er sucht am Berg bewusst das Abenteuer und neue Herausforderungen.' },
        { key: 'c', text: 'Am wichtigsten ist ihm, dass jede Gruppe den Gipfel erreicht.' },
      ],
      evidence: [{ ref: 'H2-B-t1', quote: 'Ein großer Teil meiner Arbeit findet gar nicht am Berg statt, sondern am Schreibtisch: Wetterberichte auswerten, Routen planen, mit Hütten telefonieren.' }],
      explanation: '"ein großer Teil … am Schreibtisch: Wetterberichte auswerten, Routen planen"이 "ein erheblicher Teil besteht aus Vorbereitung"으로 요약됐다. 구체적 업무 나열을 상위 개념(준비)으로 묶은 D유형이다.',
      detail: {
        evidenceKo: '내 일의 큰 부분은 산이 아니라 책상에서 이뤄진다. 일기예보 분석, 경로 계획, 산장과 통화.',
        answerKo: '(일상의) 상당 부분이 사무실에서 하는 준비 작업으로 이루어진다.',
        paraphrase: [
          { from: 'Ein großer Teil', to: 'Ein erheblicher Teil', type: ['A'], note: '큰 부분 = 상당 부분' },
          { from: 'Wetterberichte auswerten, Routen planen, mit Hütten telefonieren', to: 'Vorbereitung', type: ['D'], note: '구체적 업무를 "준비"로 요약' },
        ],
        distractors: {
          b: { type: 'opinion', reason: '"Freiheit und Abenteuer"는 진행자가 소개한 일반인의 이미지다. Steiner는 "weniger der Abenteurer"라고 부정한다.' },
          c: { type: 'polarity', reason: '가장 중요한 건 정상이 아니라 "sicher wieder herunter"(안전하게 내려오기)라고 한다.' },
        },
        keyVocab: ['auswerten', 'abwägen', 'erheblich', 'das Risiko'],
        confusables: [{ words: ['abwägen', 'wiegen', 'bewegen'], note: 'abwägen 저울질하다·따져 보다 / wiegen 무게를 재다 / bewegen 움직이다' }],
      },
    },
    {
      id: 'H2-B-13', number: 13, prompt: 'Welche Folge des Klimawandels nennt Steiner?', answer: 'c',
      options: [
        { key: 'a', text: 'Touren im Frühsommer werden kaum noch angeboten.' },
        { key: 'b', text: 'Im August gibt es heute weniger Steinschlag als früher.' },
        { key: 'c', text: 'Bestimmte Wege sind im Hochsommer riskanter geworden.' },
      ],
      evidence: [{ ref: 'H2-B-t1', quote: 'manche Wege, die ich jahrelang problemlos gegangen bin, muss ich heute im Hochsommer meiden' }],
      explanation: '해빙 때문에 낙석이 늘어 예전에 문제없던 길을 한여름에는 피해야 한다. "meiden müssen"(피해야 한다)에서 "riskanter geworden"(더 위험해졌다)을 추론해야 한다. 원인–결과(E) 관계 바꾸기다.',
      detail: {
        evidenceKo: '수년간 문제없이 다닌 몇몇 길을 요즘은 한여름에 피해야 한다.',
        answerKo: '특정 길들이 한여름에 더 위험해졌다.',
        paraphrase: [
          { from: 'manche Wege', to: 'Bestimmte Wege', type: ['A'], note: '몇몇 = 특정한' },
          { from: 'muss ich heute im Hochsommer meiden', to: 'sind im Hochsommer riskanter geworden', type: ['E'], note: '행동(피한다)에서 이유(더 위험하다)를 추론' },
        ],
        distractors: {
          a: { type: 'polarity', reason: '초여름이 오히려 "sicherer"(더 안전)하다고 한다. 초여름 투어가 줄었다는 말은 없다.' },
          b: { type: 'polarity', reason: '"lösen sich häufiger Steine"(낙석이 더 잦다)의 반대. 8월이 더 위험하다.' },
        },
        keyVocab: ['auftauen', 'meiden', 'paradoxerweise', 'umgekehrt', 'sich lösen'],
        confusables: [{ words: ['meiden', 'vermeiden', 'melden'], note: 'meiden (장소·사람을) 피하다 / vermeiden (행동·결과를) 피하다 / melden 알리다' }],
      },
    },
    {
      id: 'H2-B-14', number: 14, prompt: 'Über manche Gäste sagt Steiner, dass sie …', answer: 'a',
      options: [
        { key: 'a', text: 'die Schwierigkeit einer Tour wegen Videos unterschätzen.' },
        { key: 'b', text: 'sich durch Videos von schweren Touren abschrecken lassen.' },
        { key: 'c', text: 'ohne Apps die Orientierung am Berg verlieren.' },
      ],
      evidence: [{ ref: 'H2-B-t1', quote: 'Allerdings überschätzen manche ihre Fähigkeiten, weil eine Tour auf dem Bildschirm leichter aussieht, als sie ist.' }],
      explanation: '"자기 능력을 과대평가한다"(überschätzen ihre Fähigkeiten)는 곧 "투어의 난이도를 과소평가한다"(unterschätzen die Schwierigkeit)는 뜻이다. 주어와 반대어를 동시에 바꾼 B·E유형이다.',
      detail: {
        evidenceKo: '하지만 몇몇은 자기 능력을 과대평가한다. 화면 속 투어가 실제보다 쉬워 보이기 때문이다.',
        answerKo: '몇몇 손님은 영상 때문에 투어의 난이도를 과소평가한다.',
        paraphrase: [
          { from: 'überschätzen manche ihre Fähigkeiten', to: 'die Schwierigkeit einer Tour unterschätzen', type: ['B', 'E'], note: '"능력 과대평가" = "난이도 과소평가". 대상이 바뀌면 반대어가 같은 뜻이 된다' },
          { from: 'leichter aussieht, als sie ist', to: 'unterschätzen', type: ['D'], note: '비교 구문 요약' },
        ],
        distractors: {
          b: { type: 'polarity', reason: '영상 속 사람들이 "locker"(가볍게) 보여서 오히려 겁 없이 도전하려 했다.' },
          c: { type: 'unmentioned', reason: '앱 없이 길을 잃는다는 말은 없다. 앱으로 준비하는 건 "grundsätzlich gut"이라고 했다.' },
        },
        keyVocab: ['überschätzen', 'unterschätzen', 'die Fähigkeit', 'wirken', 'abschrecken'],
        confusables: [{ words: ['überschätzen', 'unterschätzen', 'schätzen'], note: '과대평가하다 / 과소평가하다 / 추정하다·높이 평가하다' }],
      },
    },
    {
      id: 'H2-B-15', number: 15, prompt: 'Was rät Steiner Anfängern?', answer: 'c',
      options: [
        { key: 'a', text: 'Sie sollten möglichst früh einen hohen Gipfel besteigen, um Selbstvertrauen zu gewinnen.' },
        { key: 'b', text: 'Sie sollten ihre Schwindelfreiheit am besten direkt auf einem Grat testen.' },
        { key: 'c', text: 'Sie sollten zunächst Erfahrung auf weniger anspruchsvollen Touren sammeln.' },
      ],
      evidence: [{ ref: 'H2-B-t1', quote: 'Mir ist es lieber, jemand geht drei, vier mittelschwere Touren und lernt dabei, wie sein Körper auf die Höhe reagiert.' }],
      explanation: '"mittelschwere Touren"(중간 난이도 투어)이 "weniger anspruchsvolle Touren", "lernt dabei"가 "Erfahrung sammeln"으로 바뀌었다. b는 "einfachen Klettersteig … ausprobieren"(쉬운 코스에서 시험해 보라)는 조언과 반대다.',
      detail: {
        evidenceKo: '나는 누군가가 중간 난이도 투어를 서너 번 가면서 자기 몸이 고도에 어떻게 반응하는지 배우는 편이 낫다고 본다.',
        answerKo: '초보자는 우선 덜 어려운 투어에서 경험을 쌓아야 한다.',
        paraphrase: [
          { from: 'mittelschwere Touren', to: 'weniger anspruchsvollen Touren', type: ['A'], note: '중간 난이도 = 덜 까다로운' },
          { from: 'lernt dabei, wie sein Körper … reagiert', to: 'Erfahrung … sammeln', type: ['D'], note: '구체적 학습 내용 → 경험 쌓기' },
        ],
        distractors: {
          a: { type: 'polarity', reason: '"Nicht gleich mit dem höchsten Gipfel anfangen"의 반대.' },
          b: { type: 'condition', reason: '고소공포는 "einfachen Klettersteig im Tal"(계곡의 쉬운 코스)에서 시험하라고 했다. "ausgesetzten Grat"(아찔한 능선)에서가 아니다. 장소 조건을 바꾼 오답.' },
        },
        keyVocab: ['anspruchsvoll', 'schwindelfrei', 'ausgesetzt', 'ausprobieren'],
      },
    },
    {
      id: 'H2-B-16', number: 16, prompt: 'Steiner bildet junge Bergführer aus, weil …', answer: 'b',
      options: [
        { key: 'a', text: 'er seinen Beruf in Kürze ganz aufgeben will.' },
        { key: 'b', text: 'er so Wissen weitergeben kann, ohne ständig selbst zu klettern.' },
        { key: 'c', text: 'es in Tirol seit einigen Jahren immer weniger ausgebildete Bergführer gibt.' },
      ],
      evidence: [{ ref: 'H2-B-t1', quote: 'Das ist eine schöne Möglichkeit, meine Erfahrung weiterzugeben, ohne jede Woche selbst auf einem Gipfel stehen zu müssen.' }],
      explanation: '"meine Erfahrung weitergeben, ohne jede Woche selbst auf einem Gipfel stehen zu müssen"이 "Wissen weitergeben, ohne ständig selbst zu klettern"으로 바뀌었다. 앞 문장의 회복 시간 이야기(länger erholen)가 이유를 뒷받침한다.',
      detail: {
        evidenceKo: '매주 직접 정상에 서지 않고도 내 경험을 전할 수 있는 좋은 방법이다.',
        answerKo: 'Steiner는 계속 직접 오르지 않고도 지식을 전할 수 있어서 젊은 가이드를 양성한다.',
        paraphrase: [
          { from: 'meine Erfahrung weiterzugeben', to: 'Wissen weitergeben', type: ['A'], note: '경험 ≈ 지식' },
          { from: 'ohne jede Woche selbst auf einem Gipfel stehen zu müssen', to: 'ohne ständig selbst zu klettern', type: ['A', 'D'], note: '매주 정상에 서다 → 늘 직접 오르다' },
        ],
        distractors: {
          a: { type: 'condition', reason: '"Solange mein Körper mitmacht"(몸이 허락하는 한) 계속한다고 했다. 곧 그만둔다는 말은 없다.' },
          c: { type: 'unmentioned', reason: '가이드 부족에 관한 말은 없다.' },
        },
        keyVocab: ['ausbilden', 'sich erholen', 'weitergeben', 'mitmachen'],
      },
    },
  ],
  vocab: [
    { de: 'ursprünglich', ko: '원래' },
    { de: 'ausfallen', ko: '(사람이) 빠지다' },
    { de: 'auswerten', ko: '분석하다' },
    { de: 'abwägen', ko: '따져 보다' },
    { de: 'auftauen', ko: '녹다' },
    { de: 'meiden', ko: '피하다' },
    { de: 'paradoxerweise', ko: '역설적으로' },
    { de: 'überschätzen', ko: '과대평가하다' },
    { de: 'wirken', ko: '~하게 보이다' },
    { de: 'schwindelfrei', ko: '고소공포가 없는' },
    { de: 'ausgesetzt', ko: '(지형이) 노출된, 아찔한' },
    { de: 'anspruchsvoll', ko: '까다로운, 수준 높은' },
    { de: 'sich erholen', ko: '회복하다' },
  ],
}

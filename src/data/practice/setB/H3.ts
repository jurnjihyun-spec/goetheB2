import type { HoerenSet } from '../types'

// machbar 자체 제작 비공식 듣기 문항 (AI 제작 스크립트, Round 3 개선 세트 B). Goethe-Institut 기출이 아니다.

export const H3_B: HoerenSet = {
  id: 'H3-B',
  module: 'hoeren',
  teil: 3,
  quality: 'round3-reviewed',
  title: 'Diskussion: Leere Innenstädte',
  instruction: 'Sie hören eine Diskussion im Radio. Sie hören die Diskussion einmal. Wer sagt was? Wählen Sie bei jeder Aufgabe die richtige Lösung a, b oder c.',
  example: 'Beispiel 0: In vielen Stadtzentren stehen inzwischen zahlreiche Geschäfte leer. → a (Moderator)',
  plays: 1,
  readingSeconds: 60,
  speakers: [
    { id: 'mod', name: 'Moderator', role: 'Moderator', gender: 'm', pitch: 1.05, rate: 1.05 },
    { id: 'kuehn', name: 'Petra Kühn', role: 'Handelsverband', gender: 'f', pitch: 1.0, rate: 1.0 },
    { id: 'aydin', name: 'Murat Aydin', role: 'Stadtsoziologe', gender: 'm', pitch: 0.85, rate: 0.95 },
  ],
  tracks: [
    {
      id: 'H3-B-t1', label: 'Diskussion', situation: 'Radiosendung „Stadtgespräch"', cue: 'jingle',
      segments: [
        { speaker: 'mod', text: 'Leere Schaufenster, geschlossene Kaufhäuser: In vielen Innenstädten steht inzwischen jedes zehnte Ladenlokal leer. Darüber spreche ich heute mit Petra Kühn vom Handelsverband und mit dem Stadtsoziologen Murat Aydin. Frau Kühn, ist das Sterben der Innenstädte noch aufzuhalten?' },
        { speaker: 'kuehn', text: 'Ich halte den Begriff „Sterben" für übertrieben. Es stimmt, dass der Onlinehandel uns stark zusetzt. Aber überall dort, wo Händler, Gastronomie und Stadtverwaltung an einem Strang ziehen, sind die Innenstädte nach wie vor lebendig. Das Problem sind vor allem die hohen Mieten. Viele Eigentümer lassen ein Geschäft lieber monatelang leer stehen, als mit dem Preis herunterzugehen.' },
        { speaker: 'mod', text: 'Herr Aydin, sehen Sie das ähnlich?' },
        { speaker: 'aydin', text: 'Teilweise. Die Mieten sind sicher ein Faktor. Ich glaube aber, dass wir grundsätzlich umdenken müssen. Die Innenstadt wurde jahrzehntelang fast ausschließlich als Ort zum Einkaufen geplant. Wenn die Leute heute online bestellen, fehlt ihnen schlicht der Grund, in die Stadt zu fahren. Wir brauchen deshalb eine Mischung: Wohnungen, Werkstätten, Kitas, vielleicht auch Bildungseinrichtungen in ehemaligen Kaufhäusern.' },
        { speaker: 'kuehn', text: 'Da widerspreche ich gar nicht. Aber wer in der Innenstadt wohnt, will abends auch seine Ruhe haben. Dann kommen die ersten Beschwerden über den Lieferverkehr am frühen Morgen und über Restaurants, die bis Mitternacht geöffnet haben. Diese Konflikte darf man nicht unterschätzen.' },
        { speaker: 'mod', text: 'Wie könnte man solche Probleme denn lösen? Ich habe gelesen, dass einige Städte leerstehende Läden inzwischen selbst anmieten.' },
        { speaker: 'aydin', text: 'Richtig, und das halte ich für einen klugen Ansatz. Die Stadt mietet für ein paar Jahre an und vergibt die Flächen günstig an Gründerinnen und Gründer oder an Kulturprojekte. So kann man ausprobieren, was in einer Straße funktioniert, ohne gleich alles umzubauen. Allerdings muss man ehrlich sagen: Das kostet die Kommunen Geld, das an anderer Stelle fehlt.' },
        { speaker: 'mod', text: 'Frau Kühn, hätten die Händler nicht auch ein Interesse an solchen Zwischennutzungen?' },
        { speaker: 'kuehn', text: 'Im Prinzip schon, aber ich sehe das skeptischer. Wenn ein Pop-up-Laden subventioniert wird und direkt nebenan ein Geschäft die volle Miete zahlt, ist das den Betroffenen nur schwer zu vermitteln.' },
        { speaker: 'mod', text: 'Wir sehen also: Eine einfache Lösung gibt es nicht. Klar ist aber, dass sich unsere Innenstädte verändern werden, ob wir das wollen oder nicht. Darüber sprechen wir gleich weiter, nach einer kurzen Musikpause.' },
      ],
      itemIds: ['H3-B-17', 'H3-B-18', 'H3-B-19', 'H3-B-20', 'H3-B-21', 'H3-B-22'],
    },
  ],
  sharedOptions: [
    { key: 'a', text: 'Moderator' },
    { key: 'b', text: 'Petra Kühn' },
    { key: 'c', text: 'Murat Aydin' },
  ],
  items: [
    {
      id: 'H3-B-17', number: 17, prompt: 'Die Lage der Innenstädte wird dramatischer beschrieben, als sie ist.', answer: 'b',
      evidence: [{ ref: 'H3-B-t1', quote: 'Ich halte den Begriff „Sterben" für übertrieben.' }],
      explanation: 'Kühn은 진행자가 쓴 "Sterben"(죽음)이라는 표현이 과장이라고 한다. 단어 "Sterben"을 처음 말한 사람은 진행자지만, 그것이 과장이라고 평가한 사람은 Kühn이다.',
      detail: {
        evidenceKo: '"죽음"이라는 표현은 과장이라고 생각합니다.',
        answerKo: '(진술) 도심의 상황은 실제보다 더 극적으로 묘사되고 있다.',
        paraphrase: [
          { from: 'für übertrieben', to: 'dramatischer beschrieben, als sie ist', type: ['B', 'D'], note: '형용사 하나(과장된)를 비교 구문으로 풀어 씀' },
        ],
        distractors: {
          a: { type: 'opinion', reason: '진행자는 "Sterben"이라는 극적인 표현을 직접 쓴 사람이다. 과장을 비판하지 않는다.' },
          c: { type: 'opinion', reason: 'Aydin은 "grundsätzlich umdenken"(근본적 전환)이 필요하다고 해서 오히려 문제를 크게 본다.' },
        },
        keyVocab: ['übertrieben', 'darstellen', 'zusetzen', 'an einem Strang ziehen'],
      },
    },
    {
      id: 'H3-B-18', number: 18, prompt: 'Die Stadtzentren wurden in der Vergangenheit zu einseitig geplant.', answer: 'c',
      evidence: [{ ref: 'H3-B-t1', quote: 'Die Innenstadt wurde jahrzehntelang fast ausschließlich als Ort zum Einkaufen geplant.' }],
      explanation: '"jahrzehntelang fast ausschließlich als Ort zum Einkaufen"(수십 년 동안 거의 쇼핑 장소로만)이 "in der Vergangenheit zu einseitig"(과거에 너무 한쪽으로 치우쳐)로 요약됐다.',
      detail: {
        evidenceKo: '도심은 수십 년 동안 거의 오로지 쇼핑 장소로만 계획되었다.',
        answerKo: '(진술) 도심은 과거에 너무 일방적으로 계획되었다.',
        paraphrase: [
          { from: 'jahrzehntelang', to: 'in der Vergangenheit', type: ['D'], note: '시점 바꾸기' },
          { from: 'fast ausschließlich als Ort zum Einkaufen', to: 'zu einseitig', type: ['D'], note: '"쇼핑만을 위해"를 "일방적으로"로 요약하고 평가를 덧붙임' },
        ],
        distractors: {
          b: { type: 'partial', reason: 'Kühn은 원인을 "hohe Mieten"(높은 임대료)으로 본다. 도시 계획 자체를 비판하지 않는다.' },
          a: { type: 'unmentioned', reason: '진행자는 도시 계획에 대한 의견을 말하지 않는다.' },
        },
        keyVocab: ['einseitig', 'ausschließlich', 'umdenken', 'die Mischung'],
      },
    },
    {
      id: 'H3-B-19', number: 19, prompt: 'Mehr Wohnungen im Zentrum können neue Streitigkeiten auslösen.', answer: 'b',
      evidence: [{ ref: 'H3-B-t1', quote: 'Diese Konflikte darf man nicht unterschätzen.' }],
      explanation: 'Kühn은 도심 주거를 늘리면 소음 민원(배달 차량, 늦게까지 여는 식당) 같은 갈등이 생긴다고 경고한다. "Wohnungen"이라는 단어를 처음 꺼낸 사람은 Aydin이지만, 갈등을 지적한 사람은 Kühn이다.',
      detail: {
        evidenceKo: '이런 갈등을 과소평가하면 안 된다.',
        answerKo: '(진술) 도심에 주택이 늘어나면 새로운 분쟁이 생길 수 있다.',
        paraphrase: [
          { from: 'Konflikte', to: 'Streitigkeiten', type: ['A'], note: '갈등 = 분쟁' },
          { from: 'wer in der Innenstadt wohnt, will abends auch seine Ruhe haben', to: 'Mehr Wohnungen im Zentrum', type: ['D'], note: '도심 거주자의 요구 → 주택 증가의 결과로 일반화' },
        ],
        distractors: {
          c: { type: 'opinion', reason: 'Aydin은 주택을 늘리자고 "제안"한 사람이다. 그로 인한 갈등은 말하지 않는다.' },
          a: { type: 'unmentioned', reason: '진행자는 "solche Probleme"를 받아 질문할 뿐 갈등을 주장하지 않는다.' },
        },
        keyVocab: ['der Konflikt', 'auslösen', 'die Beschwerde', 'unterschätzen'],
        confusables: [{ words: ['auslösen', 'lösen', 'erlösen'], note: 'auslösen 일으키다 / lösen 풀다·해결하다 / erlösen 구원하다' }],
      },
    },
    {
      id: 'H3-B-20', number: 20, prompt: 'Mit befristet vergebenen Läden kann man testen, was in einer Straße ankommt.', answer: 'c',
      evidence: [{ ref: 'H3-B-t1', quote: 'So kann man ausprobieren, was in einer Straße funktioniert, ohne gleich alles umzubauen.' }],
      explanation: '빈 점포를 시가 임차하는 방식을 처음 소개한 사람은 진행자지만("Ich habe gelesen"), 몇 년간 내주면서 "무엇이 통하는지 시험해 볼 수 있다"고 설명한 사람은 Aydin이다. "ausprobieren, was … funktioniert"가 "testen, was … ankommt"로 바뀌었다. 정보를 꺼낸 사람과 설명·평가한 사람을 구분해야 한다.',
      detail: {
        evidenceKo: '그렇게 하면 한꺼번에 다 개조하지 않고도 어떤 거리에서 무엇이 통하는지 시험해 볼 수 있다.',
        answerKo: '(진술) 기간을 정해 내준 점포로 그 거리에서 무엇이 호응을 얻는지 시험해 볼 수 있다.',
        paraphrase: [
          { from: 'mietet für ein paar Jahre an und vergibt die Flächen', to: 'befristet vergebenen Läden', type: ['C', 'D'], note: '몇 년간 임차해 내준다(동사구) → 기한을 정해 내준 점포(분사 수식 명사구)' },
          { from: 'ausprobieren, was in einer Straße funktioniert', to: 'testen, was in einer Straße ankommt', type: ['A'], note: 'ausprobieren = testen, funktionieren ≈ ankommen(호응을 얻다)' },
        ],
        distractors: {
          a: { type: 'opinion', reason: '진행자는 "Ich habe gelesen"으로 정보만 전한다. 좋다고 평가하지 않는다.' },
          b: { type: 'opinion', reason: 'Kühn은 "Im Prinzip schon, aber ich sehe das skeptischer"라며 보조금의 불공정 문제를 제기한다. 시험해 볼 수 있다는 장점을 말하지 않는다.' },
        },
        keyVocab: ['der Ansatz', 'vergeben', 'anmieten', 'begrenzt', 'die Zwischennutzung'],
      },
    },
    {
      id: 'H3-B-21', number: 21, prompt: 'Die Förderung einzelner Läden kann bei anderen Händlern auf Unverständnis stoßen.', answer: 'b',
      evidence: [{ ref: 'H3-B-t1', quote: 'Wenn ein Pop-up-Laden subventioniert wird und direkt nebenan ein Geschäft die volle Miete zahlt, ist das den Betroffenen nur schwer zu vermitteln.' }],
      explanation: '"subventioniert"(보조금을 받는)이 "Förderung", "den Betroffenen nur schwer zu vermitteln"(당사자들에게 납득시키기 어렵다)이 "auf Unverständnis stoßen"(이해받지 못하다)으로 바뀌었다.',
      detail: {
        evidenceKo: '팝업 가게는 보조금을 받는데 바로 옆 가게는 임대료를 다 낸다면, 당사자들을 납득시키기 어렵다.',
        answerKo: '(진술) 일부 가게에 대한 지원은 다른 상인들의 반발을 살 수 있다.',
        paraphrase: [
          { from: 'subventioniert wird', to: 'Die Förderung', type: ['A', 'C'], note: '동사 수동태 → 명사' },
          { from: 'den Betroffenen nur schwer zu vermitteln', to: 'bei anderen Händlern auf Unverständnis stoßen', type: ['B', 'E'], note: '"납득시키기 어렵다"(말하는 쪽 관점) → "이해받지 못한다"(듣는 쪽 관점)' },
        ],
        distractors: {
          c: { type: 'lookalike', reason: 'Aydin도 비용 문제("kostet die Kommunen Geld")를 말하지만, 시 예산 부담이지 다른 상인의 불만이 아니다.' },
          a: { type: 'unmentioned', reason: '진행자는 질문만 한다.' },
        },
        keyVocab: ['subventionieren', 'die Förderung', 'vermitteln', 'auf Unverständnis stoßen', 'die Betroffenen'],
        confusables: [{ words: ['vermitteln', 'vermieten', 'vermuten'], note: 'vermitteln 전달하다·납득시키다·중개하다 / vermieten 임대하다 / vermuten 추측하다' }],
      },
    },
    {
      id: 'H3-B-22', number: 22, prompt: 'Die Innenstädte werden sich wandeln, egal wie man dazu steht.', answer: 'a',
      evidence: [{ ref: 'H3-B-t1', quote: 'Klar ist aber, dass sich unsere Innenstädte verändern werden, ob wir das wollen oder nicht.' }],
      explanation: '진행자의 마무리 발언이다. "verändern"이 "wandeln", "ob wir das wollen oder nicht"(원하든 원하지 않든)가 "egal wie man dazu steht"(어떻게 생각하든)로 바뀌었다. 진행자는 질문만 한다고 생각해 배제하기 쉽다는 점이 함정이다.',
      detail: {
        evidenceKo: '하지만 분명한 건, 우리가 원하든 원하지 않든 도심이 변할 거라는 점이다.',
        answerKo: '(진술) 도심은 어떤 입장이든 상관없이 변할 것이다.',
        paraphrase: [
          { from: 'sich … verändern werden', to: 'werden sich wandeln', type: ['A'], note: '변하다' },
          { from: 'ob wir das wollen oder nicht', to: 'egal wie man dazu steht', type: ['A', 'B'], note: '양자택일 양보절 → egal + 간접의문문' },
        ],
        distractors: {
          c: { type: 'opinion', reason: 'Aydin은 "umdenken müssen"(생각을 바꿔야 한다)이라고 변화를 "요구"한다. 피할 수 없다는 예측과는 다르다.' },
          b: { type: 'polarity', reason: 'Kühn은 도심이 "nach wie vor lebendig"(여전히 활기차다)라고 해 변화를 강조하지 않는다.' },
        },
        keyVocab: ['sich wandeln', 'egal', 'zu etw. stehen'],
      },
    },
  ],
  vocab: [
    { de: 'das Ladenlokal', ko: '상가 점포' },
    { de: 'zusetzen (+Dat.)', ko: '괴롭히다, 타격을 주다' },
    { de: 'an einem Strang ziehen', ko: '힘을 합치다' },
    { de: 'nach wie vor', ko: '여전히' },
    { de: 'umdenken', ko: '생각을 바꾸다' },
    { de: 'ausschließlich', ko: '오로지' },
    { de: 'der Ansatz', ko: '접근 방식' },
    { de: 'vergeben', ko: '배정하다, 내주다' },
    { de: 'die Zwischennutzung', ko: '임시 활용' },
    { de: 'subventionieren', ko: '보조금을 주다' },
    { de: 'vermitteln', ko: '납득시키다, 전달하다' },
    { de: 'sich wandeln', ko: '변하다' },
  ],
}

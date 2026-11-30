import type { HoerenSet } from '../types'

// machbar 자체 제작 비공식 듣기 문항 (AI 제작 스크립트, Round 3 개선 세트 B). Goethe-Institut 기출이 아니다.

export const H4_B: HoerenSet = {
  id: 'H4-B',
  module: 'hoeren',
  teil: 4,
  quality: 'round3-reviewed',
  title: 'Vortrag: Lärm – ein unterschätztes Risiko',
  instruction: 'Sie hören einen Vortrag. Sie hören den Vortrag zweimal. Wählen Sie bei jeder Aufgabe die richtige Lösung a, b oder c.',
  plays: 2,
  readingSeconds: 90,
  speakers: [{ id: 'ref', name: 'Referent', role: 'Umweltmediziner', gender: 'm', pitch: 0.95, rate: 0.95 }],
  tracks: [
    {
      id: 'H4-B-t1', label: 'Vortrag', situation: 'Vortrag in der Reihe „Gesund in der Stadt"',
      segments: [
        { speaker: 'ref', text: 'Guten Abend, meine Damen und Herren. Wenn wir über Umweltbelastungen sprechen, denken die meisten an Luftverschmutzung oder an Plastik im Meer. Lärm dagegen gilt oft als bloße Belästigung, als etwas, das zwar nervt, aber nicht krank macht. Genau dieses Bild möchte ich heute Abend zurechtrücken.' },
        { speaker: 'ref', text: 'Der Körper reagiert auf Lärm auch dann, wenn wir ihn gar nicht bewusst wahrnehmen, zum Beispiel im Schlaf. Das Herz schlägt schneller, und es werden Stresshormone ausgeschüttet. Wer über Jahre an einer stark befahrenen Straße wohnt, hat nach mehreren großen Studien ein erhöhtes Risiko für Bluthochdruck und Herz-Kreislauf-Erkrankungen.' },
        { speaker: 'ref', text: 'Oft höre ich den Einwand: „Ich habe mich doch längst daran gewöhnt." Subjektiv mag das stimmen. Man nimmt das Rauschen der Straße irgendwann nicht mehr als störend wahr. Messungen zeigen aber, dass die körperlichen Stressreaktionen bestehen bleiben. Die Gewöhnung ist hier also eher eine Täuschung.' },
        { speaker: 'ref', text: 'Besonders betroffen sind übrigens nicht unbedingt die Menschen, an die man zuerst denkt. Lärm ist auch eine soziale Frage. Wohnungen an Hauptverkehrsstraßen oder in der Nähe von Flughäfen sind meist günstiger, sodass dort überdurchschnittlich viele Menschen mit geringem Einkommen leben. Sie tragen also einen großen Teil der Belastung, obwohl sie selbst wenig zum Verkehr beitragen, denn sie besitzen seltener ein Auto.' },
        { speaker: 'ref', text: 'Was kann man tun? Lärmschutzwände und Schallschutzfenster helfen, sind aber teuer und schützen nur, solange die Fenster geschlossen bleiben. Wirksamer ist es, den Lärm an der Quelle zu verringern. Tempo dreißig in Wohngebieten zum Beispiel senkt den Lärmpegel spürbar, und das fast ohne Kosten.' },
        { speaker: 'ref', text: 'Auch sogenannter Flüsterasphalt, also ein besonders poröser Straßenbelag, kann den Lärm erheblich reduzieren. Allerdings lässt seine Wirkung nach einigen Jahren nach, wenn sich die Poren mit Schmutz zusetzen. Dann muss er erneuert werden.' },
        { speaker: 'ref', text: 'Und was kann jeder Einzelne tun? Ich will Ihnen nicht vorschreiben, wie Sie leben sollen. Aber vielleicht achten Sie bei der nächsten Wohnungssuche nicht nur auf Größe und Preis, sondern auch darauf, wohin das Schlafzimmer zeigt. Ein Schlafzimmer zum Hof kann mehr für Ihre Gesundheit tun als manches Fitnessprogramm.' },
        { speaker: 'ref', text: 'Zum Schluss noch ein Gedanke: Lärm wird in der Politik oft hinter andere Umweltthemen zurückgestellt, weil er keine spektakulären Bilder liefert. Ich bin aber überzeugt, dass sich das ändern wird, sobald mehr Menschen verstehen, was Lärm in ihrem Körper anrichtet. Vielen Dank für Ihre Aufmerksamkeit.' },
      ],
      itemIds: ['H4-B-23', 'H4-B-24', 'H4-B-25', 'H4-B-26', 'H4-B-27', 'H4-B-28', 'H4-B-29', 'H4-B-30'],
    },
  ],
  items: [
    {
      id: 'H4-B-23', number: 23, prompt: 'Der Referent möchte zeigen, dass Lärm …', answer: 'a',
      options: [
        { key: 'a', text: 'ernster genommen werden sollte, als es meist geschieht.' },
        { key: 'b', text: 'ein kleineres Problem ist als die Luftverschmutzung.' },
        { key: 'c', text: 'vor allem eine Frage des persönlichen Empfindens ist.' },
      ],
      evidence: [{ ref: 'H4-B-t1', quote: 'Lärm dagegen gilt oft als bloße Belästigung, als etwas, das zwar nervt, aber nicht krank macht. Genau dieses Bild möchte ich heute Abend zurechtrücken.' }],
      explanation: '"소음은 귀찮을 뿐 병을 일으키지 않는다"는 통념을 "zurechtrücken"(바로잡겠다)고 한다. 통념을 바로잡는다 = 소음을 더 심각하게 봐야 한다. c는 강연자가 반박하려는 통념 그 자체다.',
      detail: {
        evidenceKo: '반면 소음은 흔히 단순한 성가심, 즉 짜증은 나지만 병을 일으키지는 않는 것으로 여겨진다. 바로 이 인식을 오늘 바로잡고 싶다.',
        answerKo: '강연자는 소음이 보통 생각하는 것보다 더 심각하게 다뤄져야 한다는 걸 보여주고 싶어 한다.',
        paraphrase: [
          { from: 'Genau dieses Bild möchte ich … zurechtrücken', to: 'ernster genommen werden sollte, als es meist geschieht', type: ['E', 'D'], note: '"통념을 바로잡겠다"에서 강연자의 주장(더 심각하다)을 추론' },
          { from: 'gilt oft als', to: 'als es meist geschieht', type: ['B'], note: '"흔히 ~로 여겨진다"를 비교 기준으로 바꿈' },
        ],
        distractors: {
          b: { type: 'opinion', reason: '대기오염을 먼저 떠올리는 건 "die meisten"(대부분 사람)의 생각이다. 강연자의 주장이 아니다.' },
          c: { type: 'opinion', reason: '"bloße Belästigung"(단순한 성가심)은 강연자가 바로잡으려는 통념이다. 반박 대상을 주장으로 착각하게 만드는 오답.' },
        },
        keyVocab: ['die Belästigung', 'zurechtrücken', 'gelten als', 'bloß'],
        confusables: [{ words: ['bloß (Adj.)', 'bloß (Adv.)'], note: 'eine bloße Belästigung 단순한 성가심 / Das ist bloß ein Test. 그냥 테스트일 뿐' }],
      },
    },
    {
      id: 'H4-B-24', number: 24, prompt: 'Was sagt der Referent über Lärm im Schlaf?', answer: 'b',
      options: [
        { key: 'a', text: 'Er schadet nur, wenn man davon aufwacht.' },
        { key: 'b', text: 'Er belastet den Körper, auch wenn man ihn nicht bemerkt.' },
        { key: 'c', text: 'Er wird nach einiger Zeit vom Körper nicht mehr registriert.' },
      ],
      evidence: [{ ref: 'H4-B-t1', quote: 'Der Körper reagiert auf Lärm auch dann, wenn wir ihn gar nicht bewusst wahrnehmen, zum Beispiel im Schlaf.' }],
      explanation: '"auch dann, wenn wir ihn gar nicht bewusst wahrnehmen"(의식하지 못해도)이 "auch wenn man ihn nicht bemerkt", "reagiert … Stresshormone"가 "belastet den Körper"로 바뀌었다.',
      detail: {
        evidenceKo: '몸은 우리가 소음을 의식하지 못할 때도 반응한다. 예를 들면 잠잘 때.',
        answerKo: '소음은 알아채지 못해도 몸에 부담을 준다.',
        paraphrase: [
          { from: 'wenn wir ihn gar nicht bewusst wahrnehmen', to: 'auch wenn man ihn nicht bemerkt', type: ['A'], note: '의식적으로 지각하지 못하다 = 알아채지 못하다' },
          { from: 'Der Körper reagiert … Stresshormone', to: 'belastet den Körper', type: ['D'], note: '구체적 반응(심박, 스트레스 호르몬)을 "부담"으로 요약' },
        ],
        distractors: {
          a: { type: 'condition', reason: '깨지 않아도(의식하지 못해도) 반응한다고 했다. "깰 때만"이라는 조건은 반대다.' },
          c: { type: 'polarity', reason: '익숙해져도 "die körperlichen Stressreaktionen bestehen bleiben"(신체 반응은 계속된다). 다음 단락을 거꾸로 쓴 오답.' },
        },
        keyVocab: ['wahrnehmen', 'bemerken', 'ausschütten', 'das Risiko', 'belasten'],
        confusables: [{ words: ['wahrnehmen', 'annehmen', 'teilnehmen'], note: 'wahrnehmen 지각하다 / annehmen 받아들이다·가정하다 / teilnehmen 참가하다' }],
      },
    },
    {
      id: 'H4-B-25', number: 25, prompt: 'Zur Gewöhnung an Lärm sagt der Referent, dass …', answer: 'c',
      options: [
        { key: 'a', text: 'Messungen eine rasche Anpassung des Körpers belegen.' },
        { key: 'b', text: 'die meisten Menschen Straßenlärm heute stärker wahrnehmen als früher.' },
        { key: 'c', text: 'man sich zwar subjektiv daran gewöhnt, der Körper sich aber nicht anpasst.' },
      ],
      evidence: [{ ref: 'H4-B-t1', quote: 'Subjektiv mag das stimmen.' }, { ref: 'H4-B-t1', quote: 'Messungen zeigen aber, dass die körperlichen Stressreaktionen bestehen bleiben.' }],
      explanation: '"Subjektiv mag das stimmen … Messungen zeigen aber"(주관적으로는 맞을지 몰라도 측정 결과는 …)의 양보 구조를 "zwar empfunden …, körperlich aber nicht"로 옮겼다. "eine Täuschung"(착각)이 요약 단어다.',
      detail: {
        evidenceKo: '주관적으로는 맞을 수도 있다. / 하지만 측정해 보면 신체의 스트레스 반응은 그대로 남아 있다.',
        answerKo: '익숙해졌다고 느끼기는 하지만 몸은 실제로 적응하지 않는다.',
        paraphrase: [
          { from: 'Subjektiv mag das stimmen', to: 'man sich zwar subjektiv daran gewöhnt', type: ['B'], note: '"주관적으로는 맞을 수 있다"(양보) → "주관적으로는 익숙해진다"' },
          { from: 'die körperlichen Stressreaktionen bestehen bleiben', to: 'der Körper sich aber nicht anpasst', type: ['E'], note: '"스트레스 반응이 남는다" → "몸은 적응하지 않는다"' },
        ],
        distractors: {
          a: { type: 'polarity', reason: '측정은 적응이 "없다"는 걸 보여준다. 반대 방향.' },
          b: { type: 'lookalike', reason: '"wahrnehmen"이 들리지만 지문은 "더 이상 거슬리게 느끼지 않는다"는 뜻이다. 예전보다 더 크게 느낀다는 말은 없다.' },
        },
        keyVocab: ['die Gewöhnung', 'subjektiv', 'bestehen bleiben', 'die Täuschung', 'empfinden'],
      },
    },
    {
      id: 'H4-B-26', number: 26, prompt: 'Menschen mit geringem Einkommen …', answer: 'b',
      options: [
        { key: 'a', text: 'verursachen einen großen Teil des Verkehrslärms selbst.' },
        { key: 'b', text: 'leiden stärker unter Lärm, obwohl sie ihn weniger verursachen.' },
        { key: 'c', text: 'ziehen an Hauptstraßen, weil es dort mehr Arbeitsplätze gibt.' },
      ],
      evidence: [{ ref: 'H4-B-t1', quote: 'Sie tragen also einen großen Teil der Belastung, obwohl sie selbst wenig zum Verkehr beitragen, denn sie besitzen seltener ein Auto.' }],
      explanation: '"einen großen Teil der Belastung tragen"(부담의 큰 몫을 진다)이 "leiden stärker", "wenig zum Verkehr beitragen"이 "weniger verursachen"으로 바뀌었다. 지문의 "obwohl"을 문항도 그대로 유지한 양보 관계다.',
      detail: {
        evidenceKo: '그들은 직접 교통에 기여하는 바가 적은데도 부담의 큰 몫을 진다. 차를 가진 경우가 드물기 때문이다.',
        answerKo: '저소득층은 소음을 덜 일으키는데도 더 많이 고통받는다.',
        paraphrase: [
          { from: 'tragen … einen großen Teil der Belastung', to: 'leiden stärker unter Lärm', type: ['A', 'B'], note: '부담을 지다 → 고통받다' },
          { from: 'wenig zum Verkehr beitragen', to: 'ihn weniger verursachen', type: ['A'], note: '기여하다 → 일으키다' },
        ],
        distractors: {
          a: { type: 'polarity', reason: '"wenig zum Verkehr beitragen"(교통에 기여가 적다)의 반대.' },
          c: { type: 'cause', reason: '그곳에 사는 이유는 "günstiger"(집값이 싸서)다. 일자리 때문이라는 원인은 지문에 없다.' },
        },
        keyVocab: ['beitragen zu', 'verursachen', 'überdurchschnittlich', 'das Einkommen', 'die Belastung'],
        confusables: [{ words: ['beitragen', 'betragen', 'vortragen'], note: 'beitragen 기여하다 / betragen (금액이) ~이다 / vortragen 발표하다' }],
      },
    },
    {
      id: 'H4-B-27', number: 27, prompt: 'Welche Maßnahme hält der Referent für besonders wirksam?', answer: 'c',
      options: [
        { key: 'a', text: 'Der Einbau von Schallschutzfenstern in möglichst vielen Wohnungen.' },
        { key: 'b', text: 'Der Bau von Lärmschutzwänden an großen Straßen.' },
        { key: 'c', text: 'Die Verringerung von Lärm dort, wo er entsteht.' },
      ],
      evidence: [{ ref: 'H4-B-t1', quote: 'Wirksamer ist es, den Lärm an der Quelle zu verringern.' }],
      explanation: '"den Lärm an der Quelle verringern"(발생원에서 소음을 줄이기)이 "die Verringerung von Lärm dort, wo er entsteht"(소음이 생기는 곳에서 줄이기)로 바뀌었다. a·b는 지문에서 "helfen"(도움은 된다)이지만 비싸고 한계가 있다고 한 수단이다.',
      detail: {
        evidenceKo: '더 효과적인 것은 발생원에서 소음을 줄이는 것이다.',
        answerKo: '소음이 생기는 곳에서 소음을 줄이는 것',
        paraphrase: [
          { from: 'an der Quelle', to: 'dort, wo er entsteht', type: ['B'], note: '명사구(발생원에서) → 관계 부사절(그것이 생기는 곳에서)' },
          { from: 'den Lärm an der Quelle zu verringern', to: 'Die Verringerung von Lärm', type: ['C'], note: '동사 verringern → 명사 Verringerung' },
        ],
        distractors: {
          a: { type: 'true-not-answer', reason: '방음창은 "helfen"(도움이 된다)이지만, 창문을 닫았을 때만 효과가 있고 비싸다고 했다. 사실이지만 "가장 효과적"인 답은 아니다.' },
          b: { type: 'true-not-answer', reason: '방음벽도 같은 이유로 "wirksamer"(더 효과적) 비교에서 밀린다.' },
        },
        keyVocab: ['die Quelle', 'verringern', 'wirksam', 'der Lärmpegel', 'spürbar'],
      },
    },
    {
      id: 'H4-B-28', number: 28, prompt: 'Über Flüsterasphalt erfährt man, dass er …', answer: 'a',
      options: [
        { key: 'a', text: 'mit der Zeit an Wirkung verliert und erneuert werden muss.' },
        { key: 'b', text: 'nur in Wohngebieten eingesetzt werden darf.' },
        { key: 'c', text: 'günstiger ist als eine Begrenzung auf Tempo dreißig.' },
      ],
      evidence: [{ ref: 'H4-B-t1', quote: 'Allerdings lässt seine Wirkung nach einigen Jahren nach, wenn sich die Poren mit Schmutz zusetzen.' }],
      explanation: '"seine Wirkung lässt nach einigen Jahren nach"(몇 년 뒤 효과가 떨어진다)이 "mit der Zeit an Wirkung verliert"로 바뀌었다. c는 "fast ohne Kosten"(거의 비용 없음)이 Tempo 30에 대한 말이라는 점을 뒤섞은 오답이다.',
      detail: {
        evidenceKo: '하지만 몇 년 뒤 구멍이 먼지로 막히면 효과가 떨어진다.',
        answerKo: '저소음 아스팔트는 시간이 지나면 효과를 잃는다.',
        paraphrase: [
          { from: 'lässt seine Wirkung nach einigen Jahren nach', to: 'mit der Zeit an Wirkung verliert', type: ['A', 'B'], note: 'nachlassen = verlieren, nach einigen Jahren → mit der Zeit' },
        ],
        distractors: {
          b: { type: 'lookalike', reason: '"Wohngebiet"은 Tempo 30 설명에 나온 단어다. 아스팔트 사용 제한은 언급이 없다.' },
          c: { type: 'subject', reason: '"fast ohne Kosten"은 Tempo 30에 대한 설명이다. 아스팔트는 오히려 다시 깔아야 한다.' },
        },
        keyVocab: ['nachlassen', 'sich zusetzen', 'erneuern', 'erheblich', 'porös'],
        confusables: [{ words: ['nachlassen', 'zulassen', 'verlassen'], note: 'nachlassen 약해지다 / zulassen 허용하다 / verlassen 떠나다' }],
      },
    },
    {
      id: 'H4-B-29', number: 29, prompt: 'Was empfiehlt der Referent bei der Wohnungssuche?', answer: 'a',
      options: [
        { key: 'a', text: 'Auf die Lage des Schlafzimmers zu achten.' },
        { key: 'b', text: 'Lieber eine größere Wohnung zu nehmen.' },
        { key: 'c', text: 'Das gesparte Geld in ein Fitnessprogramm zu stecken.' },
      ],
      evidence: [{ ref: 'H4-B-t1', quote: 'sondern auch darauf, wohin das Schlafzimmer zeigt' }],
      explanation: '"wohin das Schlafzimmer zeigt"(침실이 어느 쪽을 향하는지)가 "die Lage des Schlafzimmers"(침실의 위치)로 바뀌었다. b·c는 지문의 단어(Größe, Fitnessprogramm)를 가져온 함정이다.',
      detail: {
        evidenceKo: '…침실이 어느 쪽을 향하는지도 (보라).',
        answerKo: '침실의 위치에 주의할 것',
        paraphrase: [
          { from: 'wohin das Schlafzimmer zeigt', to: 'die Lage des Schlafzimmers', type: ['C', 'D'], note: '간접의문문 → 명사(Lage)' },
        ],
        distractors: {
          b: { type: 'lookalike', reason: '"nicht nur auf Größe und Preis"(크기와 가격만이 아니라)라고 해서 크기는 오히려 덜 강조된다.' },
          c: { type: 'lookalike', reason: '"mehr … als manches Fitnessprogramm"은 비교일 뿐 운동을 하라는 권고가 아니다.' },
        },
        keyVocab: ['vorschreiben', 'die Lage', 'achten auf'],
        confusables: [{ words: ['vorschreiben', 'beschreiben', 'verschreiben'], note: 'vorschreiben 규정하다·지시하다 / beschreiben 묘사하다 / verschreiben (약을) 처방하다' }],
      },
    },
    {
      id: 'H4-B-30', number: 30, prompt: 'Der Referent erwartet, dass Lärm …', answer: 'b',
      options: [
        { key: 'a', text: 'politisch dauerhaft hinter anderen Umweltthemen zurückstehen wird.' },
        { key: 'b', text: 'mehr Beachtung findet, wenn man seine Folgen besser kennt.' },
        { key: 'c', text: 'mithilfe eindrucksvoller Bilder bekannter gemacht werden sollte.' },
      ],
      evidence: [{ ref: 'H4-B-t1', quote: 'Ich bin aber überzeugt, dass sich das ändern wird, sobald mehr Menschen verstehen, was Lärm in ihrem Körper anrichtet.' }],
      explanation: '"sich das ändern wird"(그것이 바뀔 것이다)의 "das"는 앞 문장(정치에서 뒤로 밀림)을 가리킨다. 즉 "더 주목받게 된다". "sobald mehr Menschen verstehen …"(더 많은 사람이 알게 되면)이 "wenn man seine Folgen besser kennt"로 바뀌었다.',
      detail: {
        evidenceKo: '하지만 나는 더 많은 사람이 소음이 몸에 무엇을 일으키는지 이해하게 되면 이것이 바뀔 거라고 확신한다.',
        answerKo: '강연자는 소음의 결과가 더 잘 알려지면 소음이 더 주목받을 것이라고 기대한다.',
        paraphrase: [
          { from: 'dass sich das ändern wird', to: 'mehr Beachtung findet', type: ['E'], note: '지시어 das(뒤로 밀리는 현상)가 바뀐다 → 더 주목받는다' },
          { from: 'sobald mehr Menschen verstehen, was Lärm … anrichtet', to: 'wenn man seine Folgen besser kennt', type: ['A', 'D'], note: '소음이 몸에 일으키는 일 → 소음의 결과' },
        ],
        distractors: {
          a: { type: 'polarity', reason: '"zurückgestellt"는 현재 상태다. 강연자는 앞으로 "바뀔 것"이라고 예측하므로 "계속 뒤로 밀린다"는 반대다.' },
          c: { type: 'lookalike', reason: '"keine spektakulären Bilder"는 주목받지 못하는 이유로 든 말이다. 이미지를 쓰자는 제안이 아니다.' },
        },
        keyVocab: ['anrichten', 'die Beachtung', 'zurückstellen', 'sobald'],
        confusables: [{ words: ['anrichten', 'einrichten', 'ausrichten'], note: 'anrichten (나쁜 일을) 일으키다·(음식을) 차리다 / einrichten 꾸미다·설치하다 / ausrichten 전하다·개최하다' }],
      },
    },
  ],
  vocab: [
    { de: 'die Belästigung', ko: '성가심, 괴롭힘' },
    { de: 'zurechtrücken', ko: '바로잡다' },
    { de: 'wahrnehmen', ko: '지각하다' },
    { de: 'ausschütten', ko: '분비하다' },
    { de: 'der Einwand', ko: '반론' },
    { de: 'die Täuschung', ko: '착각' },
    { de: 'überdurchschnittlich', ko: '평균 이상으로' },
    { de: 'beitragen zu', ko: '~에 기여하다' },
    { de: 'an der Quelle', ko: '발생원에서' },
    { de: 'der Lärmpegel', ko: '소음 수준' },
    { de: 'nachlassen', ko: '약해지다' },
    { de: 'vorschreiben', ko: '지시하다, 규정하다' },
    { de: 'anrichten', ko: '(해를) 끼치다' },
  ],
}

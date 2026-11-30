import type { LesenSet } from '../types'

// machbar 자체 제작 비공식 문항 (AI 제작, Round 3 개선 세트 B). Goethe-Institut 기출이 아니다.

export const L2_B: LesenSet = {
  id: 'L2-B',
  module: 'lesen',
  teil: 2,
  quality: 'round3-reviewed',
  title: 'Zu schade für die Tonne',
  instruction:
    'Sie lesen in einer Zeitung einen Artikel über Initiativen gegen Lebensmittelverschwendung. Welche Sätze passen in die Lücken? Zwei Sätze passen nicht.',
  example: 'Beispiel (0): „Der Filialleiter hat bereits alles in Kisten gepackt." ist bereits eingesetzt.',
  passages: [
    {
      id: 'text', heading: 'Zu schade für die Tonne: Wie Lebensmittelretter gegen Verschwendung kämpfen',
      paragraphs: [
        'Es ist kurz nach 21 Uhr, als Miriam Hoffmann mit zwei großen Taschen die Hintertür einer Bäckerei in Leipzig erreicht. (0) Der Filialleiter hat bereits alles in Kisten gepackt. Was sie heute abholt, wäre sonst im Müll gelandet: Brötchen, Brezeln und ein halber Blechkuchen, die zwar nicht mehr ganz frisch, aber noch einwandfrei sind.',
        'Hoffmann ist eine von bundesweit zehntausenden Ehrenamtlichen, die sich in Initiativen gegen Lebensmittelverschwendung engagieren. [10] Schätzungen zufolge landen in Deutschland jedes Jahr Millionen Tonnen genießbarer Lebensmittel im Abfall, ein erheblicher Teil davon in privaten Haushalten.',
        'Die geretteten Waren verteilen die Helferinnen und Helfer an Nachbarn, Bekannte oder über sogenannte Fair-Teiler. [11] Jeder darf sich dort bedienen, ohne etwas bezahlen oder nachweisen zu müssen, dass er bedürftig ist.',
        'Nicht alle Betriebe machen allerdings mit. [12] Viele Händler befürchten, haftbar gemacht zu werden, falls jemand nach dem Verzehr eines Produkts krank wird, dessen Mindesthaltbarkeitsdatum bereits abgelaufen ist.',
        'Diese Sorge ist nach Ansicht von Juristen in den meisten Fällen unbegründet. [13] Entscheidend sei vielmehr, dass die Ware ordnungsgemäß gelagert worden sei und keine sichtbaren Mängel aufweise.',
        'Kritiker wenden ein, die Initiativen bekämpften lediglich die Symptome. [14] Solange Supermärkte bis kurz vor Ladenschluss volle Regale präsentieren wollten, werde zwangsläufig mehr hergestellt, als verkauft werden könne.',
        'Hoffmann kennt diesen Einwand. [15] „Aber jedes Brötchen, das wir abholen, landet eben nicht im Müll. Und viele, die einmal mitgemacht haben, denken danach auch beim eigenen Einkauf genauer nach", sagt sie.',
      ],
    },
  ],
  sharedOptions: [
    { key: 'a', text: 'Als Grund nennen sie häufig rechtliche Bedenken.' },
    { key: 'b', text: 'Das sind öffentlich zugängliche Regale und Kühlschränke, etwa in Hausfluren oder Gemeindezentren.' },
    { key: 'c', text: 'Anlass für ihr Engagement ist eine Zahl, die viele erschreckt.' },
    { key: 'd', text: 'Sie gibt zu, dass Ehrenamtliche das Problem nicht allein lösen können.' },
    { key: 'e', text: 'Das eigentliche Problem liege in der Planung der Unternehmen selbst.' },
    { key: 'f', text: 'Das Mindesthaltbarkeitsdatum ist nämlich kein Verfallsdatum.' },
    { key: 'g', text: 'Dort werden die Waren gegen eine kleine Spende abgegeben.' },
    { key: 'h', text: 'Deshalb arbeiten inzwischen fast alle Supermärkte fest mit solchen Initiativen zusammen.' },
  ],
  items: [
    {
      id: 'L2-B-10', number: 10, prompt: 'Lücke 10', answer: 'c',
      evidence: [{ ref: 'text', quote: 'Schätzungen zufolge landen in Deutschland jedes Jahr Millionen Tonnen genießbarer Lebensmittel im Abfall' }],
      explanation: 'c의 "eine Zahl"(어떤 숫자)이 뒤 문장의 "Millionen Tonnen"으로 구체화된다. "ihr Engagement"의 ihr는 앞 문장의 Ehrenamtliche를 받는다. 앞뒤 문장을 모두 연결해야 풀리는 문항이다.',
      detail: {
        evidenceKo: '추정에 따르면 독일에서는 매년 먹을 수 있는 식품 수백만 톤이 쓰레기로 버려진다.',
        answerKo: '(빈칸) 그들이 활동하는 계기는 많은 사람을 놀라게 하는 하나의 숫자다.',
        paraphrase: [
          { from: 'Millionen Tonnen genießbarer Lebensmittel', to: 'eine Zahl, die viele erschreckt', type: ['D'], note: '구체적 수치를 "놀라운 숫자"로 먼저 예고하는 앞→뒤 연결(예고–구체화)' },
          { from: 'die sich in Initiativen … engagieren', to: 'ihr Engagement', type: ['C'], note: '동사 sich engagieren → 명사 Engagement' },
        ],
        distractors: {
          h: { type: 'unmentioned', reason: 'h의 "Deshalb"는 앞 내용의 결과를 말해야 하는데, 뒤에 이어질 숫자 문장과 연결되지 않는다. 또 4단락 "Nicht alle Betriebe machen mit"과 모순이다.' },
          d: { type: 'time', reason: 'd("인정한다")도 Hoffmann을 가리키는 Sie로 읽히지만, zugeben은 인정할 반론이 앞에 있어야 한다. 10번 앞에는 반론이 없고, 15번 "kennt diesen Einwand … Aber"에서만 성립한다. 가장 강한 함정.' },
          a: { type: 'subject', reason: 'a의 "sie"가 Ehrenamtliche를 가리키면 "법적 우려"가 봉사자들의 이유가 되어 글 흐름과 맞지 않는다.' },
        },
        keyVocab: ['der Anlass', 'das Engagement', 'erschrecken', 'genießbar', 'die Verschwendung'],
        confusables: [{ words: ['der Anlass', 'der Anschluss', 'der Ablauf'], note: 'Anlass 계기 / Anschluss 연결·환승 / Ablauf 진행·절차' }],
      },
    },
    {
      id: 'L2-B-11', number: 11, prompt: 'Lücke 11', answer: 'b',
      evidence: [{ ref: 'text', quote: 'über sogenannte Fair-Teiler.' }, { ref: 'text', quote: 'Jeder darf sich dort bedienen, ohne etwas bezahlen oder nachweisen zu müssen, dass er bedürftig ist.' }],
      explanation: '"sogenannte Fair-Teiler"라는 낯선 용어 뒤에는 그것이 무엇인지 설명하는 b("Das sind …")가 자연스럽다. 뒤 문장의 "dort"(거기서)가 b의 "Regale und Kühlschränke"를 가리킨다.',
      detail: {
        evidenceKo: '…이른바 "페어타일러"를 통해. / 누구나 돈을 내거나 자신이 어렵다는 걸 증명하지 않고도 거기서 가져갈 수 있다.',
        answerKo: '(빈칸) 그것은 예컨대 건물 복도나 주민센터에 있는, 누구나 이용할 수 있는 선반과 냉장고다.',
        paraphrase: [
          { from: 'sogenannte Fair-Teiler', to: 'Das sind öffentlich zugängliche Regale und Kühlschränke', type: ['B'], note: '용어 → 정의 (지시어 Das가 앞의 명사를 받음)' },
          { from: 'dort', to: 'Regale und Kühlschränke, etwa in Hausfluren', type: ['B'], note: '뒤 문장의 장소 부사 dort가 b의 장소를 받음' },
        ],
        distractors: {
          g: { type: 'polarity', reason: 'g도 "Dort"로 장소를 받지만 "작은 기부금을 받고" 준다는 내용이 뒤 문장 "ohne etwas bezahlen … zu müssen"(돈을 내지 않고)과 모순이다. 가장 강한 함정.' },
        },
        keyVocab: ['zugänglich', 'sich bedienen', 'nachweisen', 'bedürftig'],
        confusables: [{ words: ['bedürftig', 'bedürfen', 'das Bedürfnis'], note: 'bedürftig 생활이 어려운 / bedürfen (+Gen.) ~이 필요하다 / Bedürfnis 욕구' }],
      },
    },
    {
      id: 'L2-B-12', number: 12, prompt: 'Lücke 12', answer: 'a',
      evidence: [{ ref: 'text', quote: 'Nicht alle Betriebe machen allerdings mit.' }, { ref: 'text', quote: 'Viele Händler befürchten, haftbar gemacht zu werden' }],
      explanation: '앞 문장: 모든 업체가 참여하지는 않는다. a: 그 이유로 흔히 "법적 우려"를 든다. 뒤 문장: 책임(haftbar)을 질까 걱정한다 → a의 "rechtliche Bedenken"을 구체화한다. a의 sie = Betriebe.',
      detail: {
        evidenceKo: '하지만 모든 업체가 참여하는 것은 아니다. / 많은 상인은 책임을 지게 될까 봐 걱정한다.',
        answerKo: '(빈칸) 그 이유로 그들은 흔히 법적인 우려를 든다.',
        paraphrase: [
          { from: 'befürchten, haftbar gemacht zu werden', to: 'rechtliche Bedenken', type: ['C', 'D'], note: '"법적 책임을 질까 걱정한다"(동사구) → "법적 우려"(명사구) 요약' },
        ],
        distractors: {
          h: { type: 'polarity', reason: '"Nicht alle Betriebe machen mit"(모두 참여하진 않는다) 뒤에 "거의 모든 슈퍼마켓이 협력한다"가 오면 모순이다.' },
          e: { type: 'opinion', reason: 'e는 간접화법(liege)으로 누군가의 주장을 전하는 문장이다. 이 단락에는 주장하는 사람이 없다. 비판자 단락(14)에 어울린다.' },
        },
        keyVocab: ['die Bedenken (Pl.)', 'haftbar', 'befürchten', 'der Verzehr'],
        confusables: [{ words: ['die Bedenken', 'bedenken', 'bedenklich'], note: 'Bedenken (복수) 우려 / bedenken 고려하다 / bedenklich 우려스러운' }],
      },
    },
    {
      id: 'L2-B-13', number: 13, prompt: 'Lücke 13', answer: 'f',
      evidence: [{ ref: 'text', quote: 'Diese Sorge ist nach Ansicht von Juristen in den meisten Fällen unbegründet.' }, { ref: 'text', quote: 'Entscheidend sei vielmehr, dass die Ware ordnungsgemäß gelagert worden sei' }],
      explanation: '앞 단락에서 상인들은 "품질 유지 기한이 지난 제품"을 먹고 누가 아플까 걱정한다. f의 "nämlich"(왜냐하면 ~이기 때문)는 그 걱정이 근거 없는 이유를 댄다. 뒤 문장의 "vielmehr"(오히려)는 f(유통기한이 결정적이지 않다)와 대조해 "보관 상태가 결정적"이라고 이어 간다.',
      detail: {
        evidenceKo: '법률가들에 따르면 이 걱정은 대부분 근거가 없다. / 오히려 결정적인 것은 상품이 규정대로 보관되었는지라고 한다.',
        answerKo: '(빈칸) 품질 유지 기한은 곧 폐기 기한이 아니기 때문이다.',
        paraphrase: [
          { from: 'unbegründet', to: '… nämlich kein Verfallsdatum', type: ['E'], note: '평가(근거 없다) → 그 이유(nämlich). 접속 부사로 논리 관계를 잇는 유형' },
          { from: 'Entscheidend sei vielmehr', to: 'kein Verfallsdatum', type: ['E'], note: '"A가 아니다 – 오히려 B다" 대조 구조' },
        ],
        distractors: {
          a: { type: 'partial', reason: 'a(법적 우려가 이유)는 걱정을 처음 소개하는 단계(12)에 맞다. 13은 이미 그 걱정을 반박하는 단계다.' },
          e: { type: 'subject', reason: 'e(진짜 문제는 기업의 계획)는 비판자의 주장이다. 이 단락은 법률가의 반박이다.' },
        },
        keyVocab: ['das Mindesthaltbarkeitsdatum', 'das Verfallsdatum', 'unbegründet', 'ordnungsgemäß', 'der Mangel'],
        confusables: [{ words: ['das Mindesthaltbarkeitsdatum', 'das Verfallsdatum'], note: 'MHD 이 날까지 품질 보장(지나도 먹을 수 있음) / Verfallsdatum 이 날 이후 사용 불가' }],
      },
    },
    {
      id: 'L2-B-14', number: 14, prompt: 'Lücke 14', answer: 'e',
      evidence: [{ ref: 'text', quote: 'Kritiker wenden ein, die Initiativen bekämpften lediglich die Symptome.' }, { ref: 'text', quote: 'werde zwangsläufig mehr hergestellt, als verkauft werden könne.' }],
      explanation: '앞 문장 "증상만 다룬다"와 e "진짜 문제(원인)는 기업의 계획에 있다"가 "증상–원인" 대조를 이룬다. e의 간접화법(liege)이 앞뒤 문장(bekämpften, werde)의 비판자 화법과 이어진다.',
      detail: {
        evidenceKo: '비판자들은 그 단체들이 증상만 다룬다고 반박한다. / …(그런 한) 필연적으로 팔 수 있는 것보다 더 많이 생산된다는 것이다.',
        answerKo: '(빈칸) 진짜 문제는 기업 자체의 계획에 있다는 것이다.',
        paraphrase: [
          { from: 'lediglich die Symptome', to: 'Das eigentliche Problem', type: ['E'], note: '"겉으로 드러난 증상"과 "진짜 원인"의 대조' },
          { from: 'mehr hergestellt, als verkauft werden könne', to: 'in der Planung der Unternehmen', type: ['D'], note: '과잉 생산 현상을 "기업의 계획 문제"로 일반화' },
        ],
        distractors: {
          d: { type: 'subject', reason: 'd의 "Sie gibt zu"는 단수 여성 주어가 필요하다. 복수인 Kritiker와 맞지 않고, 15번 단락의 Hoffmann에 맞는다.' },
        },
        keyVocab: ['einwenden', 'lediglich', 'das Symptom', 'zwangsläufig', 'eigentlich'],
        confusables: [{ words: ['einwenden', 'anwenden', 'verwenden'], note: 'einwenden 반론하다 / anwenden 적용하다 / verwenden 사용하다' }],
      },
    },
    {
      id: 'L2-B-15', number: 15, prompt: 'Lücke 15', answer: 'd',
      evidence: [{ ref: 'text', quote: 'Hoffmann kennt diesen Einwand.' }, { ref: 'text', quote: '„Aber jedes Brötchen, das wir abholen, landet eben nicht im Müll.' }],
      explanation: '"Hoffmann은 이 반론을 안다" → d "봉사자만으로 문제를 해결할 수 없다는 걸 인정한다"(양보) → "Aber …"(하지만 …)로 반박. "zugeben – aber"(인정 – 하지만)의 양보 구조가 핵심이다.',
      detail: {
        evidenceKo: 'Hoffmann은 이 반론을 알고 있다. / "하지만 우리가 가져가는 빵 하나하나는 적어도 쓰레기통에 가지 않아요."',
        answerKo: '(빈칸) 그녀는 봉사자들만으로 문제를 해결할 수 없다는 것을 인정한다.',
        paraphrase: [
          { from: 'kennt diesen Einwand', to: 'gibt zu, dass Ehrenamtliche das Problem nicht allein lösen können', type: ['E'], note: '반론을 안다 → 일부 인정(양보) → Aber로 반박하는 논리 흐름' },
        ],
        distractors: {
          e: { type: 'opinion', reason: 'e도 비판 내용을 담지만, 그 뒤에 "Aber"로 반박하려면 먼저 Hoffmann이 인정하는 문장이 있어야 자연스럽다. e는 비판자 단락(14)에 들어가야 한다.' },
          g: { type: 'unmentioned', reason: '기부금 이야기는 이 단락과 관련이 없고, 3단락과도 모순이다.' },
        },
        keyVocab: ['zugeben', 'der Einwand', 'die Verschwendung'],
        confusables: [{ words: ['zugeben', 'angeben', 'aufgeben'], note: 'zugeben 인정하다 / angeben 진술하다·자랑하다 / aufgeben 포기하다' }],
      },
    },
  ],
  vocab: [
    { de: 'einwandfrei', ko: '흠잡을 데 없는' },
    { de: 'genießbar', ko: '먹을 수 있는' },
    { de: 'sich bedienen', ko: '(스스로) 가져가다' },
    { de: 'bedürftig', ko: '(경제적으로) 어려운' },
    { de: 'haftbar machen', ko: '책임을 지우다' },
    { de: 'der Verzehr', ko: '섭취' },
    { de: 'unbegründet', ko: '근거 없는' },
    { de: 'ordnungsgemäß', ko: '규정대로' },
    { de: 'einwenden', ko: '반론하다' },
    { de: 'lediglich', ko: '단지' },
    { de: 'zwangsläufig', ko: '필연적으로' },
    { de: 'zugeben', ko: '인정하다' },
  ],
}

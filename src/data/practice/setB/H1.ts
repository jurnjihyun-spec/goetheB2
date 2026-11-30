import type { HoerenSet, Option } from '../types'

// machbar 자체 제작 비공식 듣기 문항 (AI 제작 스크립트, Round 3 개선 세트 B). Goethe-Institut 기출이 아니다.

const RF: Option[] = [
  { key: 'r', text: 'Richtig' },
  { key: 'f', text: 'Falsch' },
]

export const H1_B: HoerenSet = {
  id: 'H1-B',
  module: 'hoeren',
  teil: 1,
  quality: 'round3-reviewed',
  title: 'Fünf kurze Texte',
  instruction: 'Sie hören fünf kurze Texte. Sie hören jeden Text einmal. Zu jedem Text lösen Sie zwei Aufgaben. Wählen Sie bei jeder Aufgabe die richtige Lösung.',
  plays: 1,
  readingSeconds: 15,
  speakers: [
    { id: 'werkstatt', name: 'Werkstatt', role: 'Anrufbeantworter', gender: 'f', pitch: 1.05, rate: 1.0 },
    { id: 'radio', name: 'Radio', role: 'Moderator', gender: 'm', pitch: 1.0, rate: 1.05 },
    { id: 'brandt', name: 'Herr Brandt', role: 'Nachbar', gender: 'm', pitch: 0.85, rate: 0.95 },
    { id: 'sommer', name: 'Frau Sommer', role: 'Nachbarin', gender: 'f', pitch: 1.15, rate: 1.0 },
    { id: 'ratgeber', name: 'Radio', role: 'Moderatorin', gender: 'f', pitch: 0.95, rate: 1.0 },
    { id: 'flughafen', name: 'Durchsage', role: 'Flughafen', gender: 'f', pitch: 1.0, rate: 0.92 },
  ],
  tracks: [
    {
      id: 'H1-B-t1', label: 'Text 1', situation: 'Sie hören eine Nachricht auf dem Anrufbeantworter.',
      segments: [
        { speaker: 'werkstatt', text: 'Guten Tag, Frau Neumann, hier ist die Autowerkstatt Kessler. Es geht um Ihren Wagen, den Sie gestern zur Inspektion gebracht haben.' },
        { speaker: 'werkstatt', text: 'Bei der Durchsicht haben wir festgestellt, dass die vorderen Bremsbeläge stark abgenutzt sind. Damit dürfen Sie zwar noch fahren, aber nicht mehr lange.' },
        { speaker: 'werkstatt', text: 'Wenn Sie einverstanden sind, tauschen wir sie gleich mit aus. Das würde die Rechnung um etwa hundertachtzig Euro erhöhen, und Sie könnten das Auto trotzdem wie geplant morgen ab sechzehn Uhr abholen.' },
        { speaker: 'werkstatt', text: 'Ohne Ihre Zustimmung machen wir natürlich nichts. Rufen Sie uns bitte bis heute Abend kurz zurück. Vielen Dank!' },
      ],
      itemIds: ['H1-B-1', 'H1-B-2'],
    },
    {
      id: 'H1-B-t2', label: 'Text 2', situation: 'Sie hören einen Veranstaltungstipp im Radio.', cue: 'jingle',
      segments: [
        { speaker: 'radio', text: 'Und jetzt noch ein Tipp fürs Wochenende: Am Samstag findet wieder die Lange Nacht der Museen statt.' },
        { speaker: 'radio', text: 'Von achtzehn Uhr bis zwei Uhr morgens öffnen über vierzig Häuser ihre Türen, darunter einige, die für Besucher sonst gar nicht zugänglich sind, wie das Archiv des Stadttheaters.' },
        { speaker: 'radio', text: 'Mit dem Kombiticket für fünfzehn Euro kommen Sie in alle beteiligten Häuser und können außerdem die Sonderbusse nutzen, die zwischen den Standorten pendeln. Die regulären Linienbusse sind darin allerdings nicht enthalten.' },
        { speaker: 'radio', text: 'Im Vorverkauf sind die Tickets übrigens etwas günstiger. An der Abendkasse zahlen Sie zwei Euro mehr.' },
      ],
      itemIds: ['H1-B-3', 'H1-B-4'],
    },
    {
      id: 'H1-B-t3', label: 'Text 3', situation: 'Sie hören ein Gespräch zwischen zwei Nachbarn im Treppenhaus.',
      segments: [
        { speaker: 'brandt', text: 'Frau Sommer, haben Sie schon den Aushang gesehen? Die Hausverwaltung will im Frühjahr alle Fenster erneuern lassen.' },
        { speaker: 'sommer', text: 'Ja, und ehrlich gesagt bin ich froh darüber. Im Winter zieht es bei mir so stark, dass ich die Heizung kaum herunterdrehen kann.' },
        { speaker: 'brandt', text: 'Schon, aber haben Sie auch gelesen, dass ein Teil der Kosten auf die Miete umgelegt werden soll? Bei mir wären das rund vierzig Euro im Monat. Da sollten wir sofort Einspruch erheben.' },
        { speaker: 'sommer', text: 'Das habe ich gesehen. Dafür sinken aber auch die Heizkosten. Ich würde vorschlagen, dass wir bei der Mieterversammlung nächste Woche erst einmal fragen, wie viel man voraussichtlich einspart, bevor wir uns aufregen.' },
      ],
      itemIds: ['H1-B-5', 'H1-B-6'],
    },
    {
      id: 'H1-B-t4', label: 'Text 4', situation: 'Sie hören einen Ratgeberbeitrag im Radio.',
      segments: [
        { speaker: 'ratgeber', text: 'In unserer Reihe „Gut beraten" geht es heute ums Stromsparen im Haushalt.' },
        { speaker: 'ratgeber', text: 'Die Energieberaterin Anja Roth weist darauf hin, dass viele Geräte auch dann Strom verbrauchen, wenn sie scheinbar ausgeschaltet sind. Fernseher, Spielkonsolen oder Kaffeemaschinen im Stand-by-Modus könnten im Jahr leicht mehrere Dutzend Euro kosten.' },
        { speaker: 'ratgeber', text: 'Beim Kauf neuer Geräte lohne es sich zwar, auf die Energieeffizienzklasse zu achten. Ein funktionierendes altes Gerät nur deswegen zu ersetzen, sei aber meist weder ökologisch noch finanziell sinnvoll.' },
        { speaker: 'ratgeber', text: 'Ihr Rat stattdessen: Steckdosenleisten mit Schalter verwenden, damit man mehrere Geräte auf einmal vom Netz trennen kann.' },
      ],
      itemIds: ['H1-B-7', 'H1-B-8'],
    },
    {
      id: 'H1-B-t5', label: 'Text 5', situation: 'Sie hören eine Durchsage am Flughafen.', cue: 'chime',
      segments: [
        { speaker: 'flughafen', text: 'Achtung, eine Information für die Passagiere des Fluges 2471 nach Lissabon.' },
        { speaker: 'flughafen', text: 'Aufgrund eines technischen Problems verzögert sich der Abflug voraussichtlich um zwei Stunden. Die neue Abflugzeit ist zwanzig Uhr fünfzehn.' },
        { speaker: 'flughafen', text: 'Bitte beachten Sie, dass sich auch das Gate geändert hat. Ihr Flug wird nun von Gate B 34 abgefertigt statt von Gate A 12.' },
        { speaker: 'flughafen', text: 'Als Entschädigung für die Wartezeit erhalten Sie am Informationsschalter gegen Vorlage Ihrer Bordkarte einen Gutschein für Speisen und Getränke im Wert von fünfzehn Euro.' },
      ],
      itemIds: ['H1-B-9', 'H1-B-10'],
    },
  ],
  items: [
    {
      id: 'H1-B-1', number: 1, prompt: 'Das Auto von Frau Neumann ist nicht mehr fahrbereit.', options: RF, answer: 'f',
      evidence: [{ ref: 'H1-B-t1', quote: 'Damit dürfen Sie zwar noch fahren, aber nicht mehr lange.' }],
      explanation: '"zwar noch fahren, aber nicht mehr lange"(아직 탈 수는 있지만 오래는 안 된다). 지금은 운행 가능하므로 "nicht mehr fahrbereit"(더 이상 운행 불가)는 Falsch다. "nicht mehr"라는 같은 단어가 들려서 Richtig로 착각하기 쉽다.',
      detail: {
        evidenceKo: '그 상태로도 아직 운전은 해도 되지만 오래는 안 됩니다.',
        answerKo: '(진술) Neumann 씨의 차는 더 이상 운행할 수 없다. → 틀림',
        paraphrase: [
          { from: 'dürfen Sie zwar noch fahren', to: 'nicht mehr fahrbereit', type: ['E'], note: '"아직 탈 수 있다"와 "더 이상 못 탄다"는 반대. zwar … aber 양보 구조의 앞부분을 놓치면 틀림' },
        ],
        distractors: {
          r: { type: 'time', reason: '"nicht mehr lange"(머지않아)는 미래의 일이다. 지금 운행 불가라는 뜻이 아니다.' },
        },
        keyVocab: ['abgenutzt', 'die Durchsicht', 'fahrbereit', 'zwar … aber'],
      },
    },
    {
      id: 'H1-B-2', number: 2, prompt: 'Die Werkstatt möchte, dass Frau Neumann …', answer: 'b',
      options: [
        { key: 'a', text: 'ihr Auto noch heute Abend abholt.' },
        { key: 'b', text: 'einer zusätzlichen Reparatur zustimmt.' },
        { key: 'c', text: 'einen neuen Termin für die Inspektion vereinbart.' },
      ],
      evidence: [{ ref: 'H1-B-t1', quote: 'Wenn Sie einverstanden sind, tauschen wir sie gleich mit aus.' }, { ref: 'H1-B-t1', quote: 'Ohne Ihre Zustimmung machen wir natürlich nichts.' }],
      explanation: '정비소는 마모된 브레이크 패드를 "같이 교체해도 될지" 동의를 구한다. "einverstanden sein / Zustimmung"이 "zustimmen", "tauschen … gleich mit aus"가 "zusätzliche Reparatur"로 바뀌었다.',
      detail: {
        evidenceKo: '동의하시면 바로 같이 교체해 드리겠습니다. / 동의 없이는 물론 아무것도 하지 않습니다.',
        answerKo: '정비소는 Neumann 씨가 추가 수리에 동의하기를 원한다.',
        paraphrase: [
          { from: 'Wenn Sie einverstanden sind', to: 'zustimmt', type: ['A'], note: '동의하다' },
          { from: 'tauschen wir sie gleich mit aus', to: 'einer zusätzlichen Reparatur', type: ['C', 'D'], note: '"함께 교체한다"(동사)를 "추가 수리"(명사)로 요약' },
        ],
        distractors: {
          a: { type: 'time', reason: '"bis heute Abend"는 전화 회신 기한이다. 차는 "morgen ab sechzehn Uhr"(내일 16시부터) 찾을 수 있다.' },
          c: { type: 'unmentioned', reason: '점검(Inspektion)은 이미 맡긴 상태다. 새 예약 이야기는 없다.' },
        },
        keyVocab: ['einverstanden sein', 'die Zustimmung', 'austauschen', 'zustimmen'],
        confusables: [{ words: ['zustimmen', 'abstimmen', 'stimmen'], note: 'zustimmen 동의하다 / abstimmen 투표하다·조율하다 / stimmen 맞다' }],
      },
    },
    {
      id: 'H1-B-3', number: 3, prompt: 'Bei der Museumsnacht kann man auch Orte besichtigen, die normalerweise geschlossen sind.', options: RF, answer: 'r',
      evidence: [{ ref: 'H1-B-t2', quote: 'darunter einige, die für Besucher sonst gar nicht zugänglich sind' }],
      explanation: '"sonst gar nicht zugänglich"(평소에는 전혀 들어갈 수 없는)이 "normalerweise geschlossen"으로 바뀌었다. Richtig.',
      detail: {
        evidenceKo: '그중에는 평소 방문객이 아예 들어갈 수 없는 곳들도 있다.',
        answerKo: '(진술) 박물관의 밤에는 평소에 닫혀 있는 장소도 둘러볼 수 있다. → 맞음',
        paraphrase: [
          { from: 'sonst gar nicht zugänglich', to: 'normalerweise geschlossen', type: ['A'], note: 'sonst = normalerweise, nicht zugänglich ≈ geschlossen' },
        ],
        distractors: {
          f: { type: 'lookalike', reason: '"geschlossen"이라는 단어가 들리지 않아 Falsch로 고르기 쉽다. 의미가 같은지로 판단해야 한다.' },
        },
        keyVocab: ['zugänglich', 'besichtigen', 'darunter'],
      },
    },
    {
      id: 'H1-B-4', number: 4, prompt: 'Mit dem Kombiticket …', answer: 'c',
      options: [
        { key: 'a', text: 'kann man alle öffentlichen Busse der Stadt benutzen.' },
        { key: 'b', text: 'zahlt man an der Abendkasse weniger als im Vorverkauf.' },
        { key: 'c', text: 'kommt man mit speziellen Bussen von Museum zu Museum.' },
      ],
      evidence: [{ ref: 'H1-B-t2', quote: 'können außerdem die Sonderbusse nutzen, die zwischen den Standorten pendeln' }],
      explanation: '"Sonderbusse, die zwischen den Standorten pendeln"(장소 사이를 오가는 특별 버스)이 "mit speziellen Bussen von Museum zu Museum"으로 바뀌었다. 일반 노선버스는 포함되지 않는다(a 오답).',
      detail: {
        evidenceKo: '장소 사이를 오가는 특별 버스도 이용할 수 있다.',
        answerKo: '통합권으로 특별 버스를 타고 박물관과 박물관 사이를 이동할 수 있다.',
        paraphrase: [
          { from: 'Sonderbusse', to: 'speziellen Bussen', type: ['A'], note: 'Sonder- = speziell' },
          { from: 'zwischen den Standorten pendeln', to: 'von Museum zu Museum', type: ['A', 'B'], note: '장소 사이를 오가다 → 박물관에서 박물관으로' },
        ],
        distractors: {
          a: { type: 'scope', reason: '"Die regulären Linienbusse sind darin nicht enthalten" — 시내 모든 버스로 범위를 넓힌 오답.' },
          b: { type: 'polarity', reason: '현장 구매(Abendkasse)는 2유로 "mehr"(더 비싸다). 방향을 뒤집은 오답.' },
        },
        keyVocab: ['pendeln', 'der Standort', 'enthalten', 'der Vorverkauf', 'die Abendkasse'],
      },
    },
    {
      id: 'H1-B-5', number: 5, prompt: 'Frau Sommer begrüßt die geplante Renovierung.', options: RF, answer: 'r',
      evidence: [{ ref: 'H1-B-t3', quote: 'Ja, und ehrlich gesagt bin ich froh darüber.' }],
      explanation: '"bin ich froh darüber"(그게 반갑다)가 "begrüßt"(환영한다)로 바뀌었다. 이어서 겨울 외풍 이야기로 이유를 댄다. Richtig.',
      detail: {
        evidenceKo: '네, 솔직히 저는 그게 반가워요.',
        answerKo: '(진술) Sommer 씨는 계획된 보수 공사를 환영한다. → 맞음',
        paraphrase: [
          { from: 'bin ich froh darüber', to: 'begrüßt', type: ['A'], note: '기쁘다 → 환영하다' },
          { from: 'alle Fenster erneuern lassen', to: 'die geplante Renovierung', type: ['D'], note: '창문 교체 → 보수 공사(일반화)' },
        ],
        distractors: {
          f: { type: 'subject', reason: '비용 때문에 반대하는 사람은 Brandt 씨다. Sommer 씨는 비용 이야기에도 "Dafür sinken die Heizkosten"이라고 반박한다.' },
        },
        keyVocab: ['begrüßen', 'erneuern', 'der Aushang', 'ziehen (es zieht)'],
      },
    },
    {
      id: 'H1-B-6', number: 6, prompt: 'Frau Sommer schlägt vor, …', answer: 'b',
      options: [
        { key: 'a', text: 'gegen die Pläne der Hausverwaltung sofort Einspruch zu erheben.' },
        { key: 'b', text: 'sich zuerst nach der möglichen Ersparnis zu erkundigen.' },
        { key: 'c', text: 'die Fenster in ihrer Wohnung selbst austauschen zu lassen.' },
      ],
      evidence: [{ ref: 'H1-B-t3', quote: 'erst einmal fragen, wie viel man voraussichtlich einspart, bevor wir uns aufregen' }],
      explanation: '"erst einmal fragen, wie viel man einspart"(먼저 얼마나 절약되는지 물어보자)가 "sich zuerst nach der Ersparnis erkundigen"으로 바뀌었다. a는 Brandt 씨의 제안이다(주체 혼동).',
      detail: {
        evidenceKo: '흥분하기 전에 우선 얼마나 절약될지 물어보자는 거예요.',
        answerKo: 'Sommer 씨는 먼저 절약 가능 금액을 알아보자고 제안한다.',
        paraphrase: [
          { from: 'erst einmal fragen', to: 'sich zuerst … zu erkundigen', type: ['A'], note: '우선 묻다 = 먼저 알아보다' },
          { from: 'wie viel man voraussichtlich einspart', to: 'nach der möglichen Ersparnis', type: ['C'], note: '동사 einsparen → 명사 Ersparnis' },
        ],
        distractors: {
          a: { type: 'subject', reason: '"sofort Einspruch erheben"은 Brandt 씨의 말이다. 지문 표현을 그대로 가져온 주체 혼동 함정.' },
          c: { type: 'unmentioned', reason: '창문을 직접 바꾸겠다는 말은 없다.' },
        },
        keyVocab: ['sich erkundigen', 'die Ersparnis', 'einsparen', 'Einspruch erheben', 'umlegen', 'voraussichtlich'],
        confusables: [{ words: ['einsparen', 'ersparen', 'sparen'], note: 'einsparen (비용을) 절감하다 / jdm. etw. ersparen ~을 겪지 않게 하다 / sparen 저축하다·아끼다' }],
      },
    },
    {
      id: 'H1-B-7', number: 7, prompt: 'Laut der Energieberaterin sollte man alte Geräte möglichst schnell durch sparsame ersetzen.', options: RF, answer: 'f',
      evidence: [{ ref: 'H1-B-t4', quote: 'Ein funktionierendes altes Gerät nur deswegen zu ersetzen, sei aber meist weder ökologisch noch finanziell sinnvoll.' }],
      explanation: '멀쩡한 기기를 그 이유만으로 바꾸는 것은 "weder ökologisch noch finanziell sinnvoll"(환경적으로도 경제적으로도 의미 없다). 앞의 "lohne es sich zwar"(효율 등급을 보는 건 가치 있다)만 듣고 Richtig로 고르면 틀린다.',
      detail: {
        evidenceKo: '하지만 작동하는 오래된 기기를 그 이유만으로 바꾸는 건 대개 환경적으로도 경제적으로도 합리적이지 않다고 한다.',
        answerKo: '(진술) 에너지 상담가에 따르면 오래된 기기를 되도록 빨리 절전형으로 바꿔야 한다. → 틀림',
        paraphrase: [
          { from: 'weder ökologisch noch finanziell sinnvoll', to: 'sollte man … möglichst schnell … ersetzen', type: ['E'], note: '"의미 없다"와 "바꿔야 한다"는 반대. zwar(인정) … aber(핵심 주장) 구조' },
        ],
        distractors: {
          r: { type: 'condition', reason: '효율 등급을 따지는 건 "새 기기를 살 때"(beim Kauf)라는 조건이 붙은 조언이다. 멀쩡한 기기를 바꾸라는 뜻이 아니다.' },
        },
        keyVocab: ['ersetzen', 'weder … noch', 'sparsam', 'sich lohnen'],
      },
    },
    {
      id: 'H1-B-8', number: 8, prompt: 'Anja Roth empfiehlt, …', answer: 'b',
      options: [
        { key: 'a', text: 'beim Kauf vor allem auf einen niedrigen Preis zu achten.' },
        { key: 'b', text: 'Mehrfachsteckdosen zu nutzen, die man ganz abschalten kann.' },
        { key: 'c', text: 'nur noch Geräte der höchsten Effizienzklasse zu kaufen.' },
      ],
      evidence: [{ ref: 'H1-B-t4', quote: 'Steckdosenleisten mit Schalter verwenden, damit man mehrere Geräte auf einmal vom Netz trennen kann' }],
      explanation: '"Steckdosenleisten mit Schalter"(스위치 달린 멀티탭)가 "Mehrfachsteckdosen, die man ganz abschalten kann"으로 바뀌었다. c는 "lohnt sich zwar, darauf zu achten"(살 때 볼 가치가 있다)을 "nur noch"(오직)로 과장했다.',
      detail: {
        evidenceKo: '스위치가 달린 멀티탭을 써서 여러 기기를 한 번에 전원에서 분리하라.',
        answerKo: 'Anja Roth는 완전히 끌 수 있는 멀티탭을 쓰라고 권한다.',
        paraphrase: [
          { from: 'Steckdosenleisten mit Schalter', to: 'Mehrfachsteckdosen, die man ganz abschalten kann', type: ['A', 'B'], note: '명사+전치사구 → 명사+관계절, Steckdosenleiste = Mehrfachsteckdose' },
          { from: 'vom Netz trennen', to: 'ganz abschalten', type: ['A'], note: '전원에서 분리하다 = 완전히 끄다' },
        ],
        distractors: {
          a: { type: 'lookalike', reason: '"Beim Kauf"는 들리지만 조언 내용은 가격이 아니라 에너지 효율 등급이다. 그마저 "새로 살 때"에 한한 이야기다.' },
          c: { type: 'scope', reason: '효율 등급을 "보는 게 좋다"는 말을 "그것만 사라"로 범위를 넓혔다.' },
        },
        keyVocab: ['die Steckdosenleiste', 'vom Netz trennen', 'abschalten', 'scheinbar'],
        confusables: [{ words: ['scheinbar', 'anscheinend'], note: 'scheinbar 겉보기엔(실제론 아님) / anscheinend 보아하니(실제로 그런 듯)' }],
      },
    },
    {
      id: 'H1-B-9', number: 9, prompt: 'Der Flug nach Lissabon wurde gestrichen.', options: RF, answer: 'f',
      evidence: [{ ref: 'H1-B-t5', quote: 'verzögert sich der Abflug voraussichtlich um zwei Stunden' }],
      explanation: '비행은 "verzögert"(지연)될 뿐 "gestrichen"(취소)되지 않았다. 새 출발 시간까지 안내된다. Falsch.',
      detail: {
        evidenceKo: '출발이 약 두 시간 지연될 예정입니다.',
        answerKo: '(진술) 리스본행 비행이 취소되었다. → 틀림',
        paraphrase: [
          { from: 'verzögert sich', to: 'gestrichen', type: ['E'], note: '지연 ≠ 취소' },
        ],
        distractors: {
          r: { type: 'lookalike', reason: '"technisches Problem"과 "Entschädigung"(보상)이 들려 취소로 착각하기 쉽다.' },
        },
        keyVocab: ['sich verzögern', 'streichen', 'voraussichtlich'],
        confusables: [{ words: ['sich verzögern', 'sich verspäten', 'ausfallen'], note: 'sich verzögern/verspäten 늦어지다 / ausfallen 취소되다' }],
      },
    },
    {
      id: 'H1-B-10', number: 10, prompt: 'Die Passagiere können …', answer: 'c',
      options: [
        { key: 'a', text: 'am Gate A 12 ihre neue Bordkarte abholen.' },
        { key: 'b', text: 'ihre Bordkarte am Schalter gegen ein anderes Ticket tauschen.' },
        { key: 'c', text: 'sich für die Verspätung einen Verpflegungsgutschein geben lassen.' },
      ],
      evidence: [{ ref: 'H1-B-t5', quote: 'erhalten Sie am Informationsschalter gegen Vorlage Ihrer Bordkarte einen Gutschein für Speisen und Getränke' }],
      explanation: '"Gutschein für Speisen und Getränke"(음식과 음료 쿠폰)가 "Verpflegungsgutschein"(식음료 쿠폰), "als Entschädigung für die Wartezeit"가 "für die Verspätung"으로 바뀌었다. 탑승권은 "제시"(Vorlage)하는 것이지 바꾸는 것이 아니다(b 오답).',
      detail: {
        evidenceKo: '안내 데스크에서 탑승권을 제시하면 음식과 음료 쿠폰을 받습니다.',
        answerKo: '승객들은 지연에 대해 식음료 쿠폰을 받을 수 있다.',
        paraphrase: [
          { from: 'Gutschein für Speisen und Getränke', to: 'Verpflegungsgutschein', type: ['A', 'D'], note: '음식·음료 → Verpflegung(식음료 제공)으로 묶은 합성어' },
          { from: 'erhalten Sie', to: 'sich … geben lassen', type: ['B'], note: '받다 → 받게 하다(구조 변환)' },
        ],
        distractors: {
          a: { type: 'partial', reason: 'Gate A 12는 "예전" 게이트다. 쿠폰은 안내 데스크에서 받는다.' },
          b: { type: 'lookalike', reason: '"gegen Vorlage Ihrer Bordkarte"의 "gegen"은 "제시하면"이라는 뜻이다. 교환(tauschen)이 아니다.' },
        },
        keyVocab: ['die Entschädigung', 'gegen Vorlage', 'der Gutschein', 'die Verpflegung', 'abfertigen'],
        confusables: [{ words: ['gegen Vorlage', 'gegen (+Akk.) tauschen'], note: 'gegen Vorlage ~을 제시하면 / A gegen B tauschen A를 B와 바꾸다' }],
      },
    },
  ],
  vocab: [
    { de: 'die Durchsicht', ko: '점검' },
    { de: 'abgenutzt', ko: '마모된' },
    { de: 'die Zustimmung', ko: '동의' },
    { de: 'pendeln', ko: '오가다' },
    { de: 'enthalten sein', ko: '포함되다' },
    { de: 'der Aushang', ko: '게시물' },
    { de: 'auf die Miete umlegen', ko: '임대료에 전가하다' },
    { de: 'Einspruch erheben', ko: '이의를 제기하다' },
    { de: 'sich erkundigen', ko: '알아보다, 문의하다' },
    { de: 'scheinbar', ko: '겉보기에' },
    { de: 'vom Netz trennen', ko: '전원에서 분리하다' },
    { de: 'sich verzögern', ko: '지연되다' },
    { de: 'abfertigen', ko: '(탑승) 수속하다' },
    { de: 'die Entschädigung', ko: '보상' },
  ],
}

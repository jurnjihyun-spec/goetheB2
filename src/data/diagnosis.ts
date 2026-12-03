// Round 4 간편 학습 진단 문항 (자체 제작, Round 3 모의고사 문항과 겹치지 않음)
// 목적: 공식 점수·CEFR 등급 산출이 아니라 "먼저 공부할 영역"을 정하기 위한 짧은 확인.
// 검토 기록: docs/round4/diagnostic-design.md

export type DiagArea = 'vocab' | 'context' | 'paraphrase' | 'reading' | 'hoeren-detail' | 'hoeren-opinion'
export type DiagModule = 'common' | 'lesen' | 'hoeren'

export interface DiagItem {
  id: string
  area: DiagArea
  module: DiagModule
  /** 지문(독해) 또는 문장. 듣기는 script(정답 확인 후에만 공개) */
  text?: string
  script?: string
  audio?: string
  question: string
  options: [string, string, string]
  answer: 0 | 1 | 2
  /** 한국어 해설: 정답 근거 + 오답 이유 */
  explain: string
}

export const AREA_INFO: Record<DiagArea, { label: string; short: string; module: 'common' | 'lesen' | 'hoeren'; teile: string[]; what: string }> = {
  vocab: { label: '어휘·표현', short: '어휘', module: 'common', teile: [], what: 'B2 지문에 자주 나오는 단어와 표현의 뜻' },
  context: { label: '문장·문맥 연결', short: '문맥', module: 'lesen', teile: ['lesen-2', 'lesen-3'], what: '연결어와 지시어(das, dafür 등)로 문장 사이 관계 파악' },
  paraphrase: { label: '바꿔 말하기', short: 'Paraphrasing', module: 'lesen', teile: ['lesen-1', 'lesen-3'], what: '지문과 다른 단어로 같은 뜻을 말한 선택지 찾기' },
  reading: { label: '짧은 독해', short: '독해', module: 'lesen', teile: ['lesen-3', 'lesen-4'], what: '짧은 글에서 세부 내용과 비판·주장 구분' },
  'hoeren-detail': { label: '듣기 · 세부 정보', short: '듣기 세부', module: 'hoeren', teile: ['hoeren-1', 'hoeren-2'], what: '안내 방송·음성 메시지의 변경 사항과 할 일' },
  'hoeren-opinion': { label: '듣기 · 의견 파악', short: '듣기 의견', module: 'hoeren', teile: ['hoeren-3', 'hoeren-4'], what: '말하는 사람의 입장과 남의 의견 구분' },
}

export const DIAG_ITEMS: DiagItem[] = [
  // ── 공통: 어휘·표현 ──
  {
    id: 'D-V1', area: 'vocab', module: 'common',
    text: 'Die Teilnahme an der Infoveranstaltung ist unverbindlich.',
    question: 'Was bedeutet der Satz?',
    options: ['Man muss sich vorher schriftlich anmelden.', 'Man verpflichtet sich durch die Teilnahme zu nichts.', 'Die Veranstaltung kostet nichts.'],
    answer: 1,
    explain: 'unverbindlich = 구속력이 없는, 의무가 생기지 않는. b가 "참여해도 아무 의무가 생기지 않는다"로 바꿔 말했다. a는 사전 등록 의무로 반대 방향이다. c의 "무료(kostenlos)"는 unverbindlich와 자주 헷갈리지만 다른 뜻이다.',
  },
  {
    id: 'D-V2', area: 'vocab', module: 'common',
    text: 'Der Vermieter hat die Reparatur der Heizung sofort veranlasst.',
    question: 'Was hat der Vermieter gemacht?',
    options: ['Er hat dafür gesorgt, dass die Heizung repariert wird.', 'Er hat die Heizung selbst repariert.', 'Er hat die Reparatur auf später verschoben.'],
    answer: 0,
    explain: 'veranlassen = (일이 이루어지도록) 조치하다, 지시하다. a의 "dafür sorgen, dass …"가 같은 뜻이다. 직접 고쳤다는 말은 없으므로 b는 틀리고, sofort(즉시)와 반대인 c도 틀리다.',
  },
  {
    id: 'D-V3', area: 'vocab', module: 'common',
    text: 'Für diese Stelle sind Erfahrungen im Kundenservice erforderlich.',
    question: 'Was gilt für Bewerberinnen und Bewerber?',
    options: ['Erfahrungen sind ein Vorteil, aber nicht nötig.', 'Erfahrungen sammelt man erst während der Arbeit.', 'Ohne diese Erfahrungen hat man keine Chance auf die Stelle.'],
    answer: 2,
    explain: 'erforderlich = 필수적인. c가 "그 경험 없이는 기회가 없다"로 바꿔 말했다. a는 wünschenswert(있으면 좋은)에 해당해 정도가 다르다. b는 지문에 없는 내용이다.',
  },
  {
    id: 'D-V4', area: 'vocab', module: 'common',
    text: 'Viele Fachleute bezweifeln, dass das neue Gesetz die Mieten senken wird.',
    question: 'Was denken viele Fachleute?',
    options: ['Sie halten es für wahrscheinlich, dass die Mieten sinken.', 'Sie glauben eher nicht, dass die Mieten sinken.', 'Sie haben das neue Gesetz selbst vorgeschlagen.'],
    answer: 1,
    explain: 'bezweifeln = 의심하다, 그렇지 않을 것이라고 보다. b가 같은 뜻이다. a는 정반대 입장이다. c는 Fachleute와 Gesetz를 엮어 만든, 지문에 없는 내용이다.',
  },

  // ── Lesen: 문장·문맥 연결 ──
  {
    id: 'D-L1', area: 'context', module: 'lesen',
    text: 'Nicht die Höhe des Gehalts, sondern flexible Arbeitszeiten waren für die meisten Befragten bei der Jobwahl ausschlaggebend.',
    question: 'Was war den meisten Befragten bei der Jobwahl am wichtigsten?',
    options: ['flexible Arbeitszeiten', 'ein möglichst hohes Gehalt', 'ein Gehalt, das zu den Arbeitszeiten passt'],
    answer: 0,
    explain: '"nicht A, sondern B" 구조에서 강조되는 것은 B(flexible Arbeitszeiten)다. ausschlaggebend = 결정적인. b는 부정된 A를 고른 것이고, c는 두 단어를 섞어 만든 선택지다.',
  },
  {
    id: 'D-L2', area: 'context', module: 'lesen',
    text: 'Die Bahn hat ihre Preise im Frühjahr deutlich erhöht. ___ fahren in diesem Jahr mehr Menschen mit dem Zug als im Vorjahr.',
    question: 'Welches Wort passt in die Lücke?',
    options: ['Deshalb', 'Trotzdem', 'Außerdem'],
    answer: 1,
    explain: '가격이 올랐는데 이용객이 늘었다는 기대와 반대되는 결과이므로 양보의 trotzdem(그럼에도)이 맞다. deshalb는 원인과 결과(가격 인상 때문에 늘었다)가 되어 논리가 맞지 않고, außerdem은 정보를 덧붙일 때 쓴다.',
  },
  {
    id: 'D-L3', area: 'context', module: 'lesen',
    text: 'Die Stadt will im Zentrum mehr Radwege bauen. Dafür sollen rund 300 Parkplätze wegfallen. Gerade das stößt bei vielen Geschäftsleuten auf Kritik.',
    question: 'Was kritisieren viele Geschäftsleute?',
    options: ['dass im Zentrum zu viele Radwege entstehen', 'dass im Zentrum neue Parkplätze gebaut werden', 'dass im Zentrum Parkplätze verschwinden'],
    answer: 2,
    explain: 'Gerade das(바로 그것)는 바로 앞 문장, 즉 주차 공간 300개가 없어지는 것(wegfallen = verschwinden)을 가리킨다. a는 앞앞 문장의 Radwege로 지시 대상을 잘못 잡은 것이고, b는 지문 내용을 뒤집은 것이다.',
  },

  // ── Lesen: 바꿔 말하기 ──
  {
    id: 'D-L4', area: 'paraphrase', module: 'lesen',
    text: 'Seit ich im Homeoffice arbeite, fällt der lange Weg ins Büro weg. Die gewonnene Zeit nutze ich meistens für Sport.',
    question: 'Welche Aussage passt zum Text?',
    options: ['Die Person treibt mehr Sport, weil sie nicht mehr pendeln muss.', 'Die Person fährt inzwischen mit dem Fahrrad ins Büro.', 'Die Person arbeitet zu Hause länger als früher im Büro.'],
    answer: 0,
    explain: '"der lange Weg ins Büro fällt weg"를 "nicht mehr pendeln müssen"으로, "gewonnene Zeit für Sport"를 "mehr Sport treiben"으로 바꿔 말했다. b는 Weg·Büro·Sport를 엮어 만든 상상, c는 지문에 없는 근무 시간 비교다.',
  },
  {
    id: 'D-L5', area: 'paraphrase', module: 'lesen',
    text: 'Mit dem neuen Lerncafé hat die Stadtbibliothek offenbar einen Nerv getroffen: Die Plätze sind von morgens bis abends fast immer belegt.',
    question: 'Welche Aussage passt zum Text?',
    options: ['Viele Besucher ärgern sich über das neue Lerncafé.', 'Das Lerncafé kommt bei den Besuchern sehr gut an.', 'Im Lerncafé gibt es zu wenige Mitarbeitende.'],
    answer: 1,
    explain: '"einen Nerv treffen"은 사람들의 필요에 꼭 맞아 호응을 얻었다는 관용 표현이고, 자리가 늘 차 있다는 문장이 그 근거다. b의 "gut ankommen"이 같은 뜻이다. a는 Nerv(신경)에서 "짜증"을 떠올리게 하는 함정이고, c는 지문에 없다.',
  },

  // ── Lesen: 짧은 독해 ──
  {
    id: 'D-L6', area: 'reading', module: 'lesen',
    text: 'Immer mehr Unternehmen bieten ihren Beschäftigten ein Jobticket an. Die Firma übernimmt dabei einen Teil der Kosten für Bus und Bahn. Für die Mitarbeitenden lohnt sich das vor allem, wenn sie täglich pendeln. Wer dagegen nur selten ins Büro kommt, spart kaum etwas. Kritiker weisen außerdem darauf hin, dass das Angebot auf dem Land wenig bringt, solange dort nur zweimal am Tag ein Bus fährt.',
    question: 'Für wen lohnt sich das Jobticket laut Text besonders?',
    options: ['für Mitarbeitende, die selten ins Büro kommen', 'für Mitarbeitende, die auf dem Land wohnen', 'für Mitarbeitende, die jeden Tag zur Arbeit fahren'],
    answer: 2,
    explain: '"lohnt sich vor allem, wenn sie täglich pendeln" → "jeden Tag zur Arbeit fahren". a는 "kaum etwas sparen"이라고 한 집단이고, b는 비판자들이 효과가 적다고 한 지역이다.',
  },
  {
    id: 'D-L7', area: 'reading', module: 'lesen',
    text: 'Immer mehr Unternehmen bieten ihren Beschäftigten ein Jobticket an. Die Firma übernimmt dabei einen Teil der Kosten für Bus und Bahn. Für die Mitarbeitenden lohnt sich das vor allem, wenn sie täglich pendeln. Wer dagegen nur selten ins Büro kommt, spart kaum etwas. Kritiker weisen außerdem darauf hin, dass das Angebot auf dem Land wenig bringt, solange dort nur zweimal am Tag ein Bus fährt.',
    question: 'Worauf weisen Kritiker hin?',
    options: ['Die Firmen übernehmen einen zu kleinen Teil der Kosten.', 'Für Pendler ist das Jobticket zu teuer.', 'Auf dem Land nützt das Jobticket wenig, weil kaum Busse fahren.'],
    answer: 2,
    explain: '"auf dem Land wenig bringt, solange dort nur zweimal am Tag ein Bus fährt" → "nützt wenig, weil kaum Busse fahren". a·b는 지문의 Kosten·Pendler를 가져왔지만 비판 내용이 아니다. 지문은 오히려 매일 출퇴근하는 사람에게 이득이라고 했다.',
  },

  // ── Hören: 세부 정보 ──
  {
    id: 'D-H1', area: 'hoeren-detail', module: 'hoeren', audio: 'diag-H1.mp3',
    script: 'Eine Durchsage für die Fahrgäste des Regionalexpress nach Freiburg: Wegen einer Signalstörung fährt der Zug heute nicht von Gleis drei, sondern von Gleis sieben ab. Die Abfahrt verzögert sich um etwa zehn Minuten.',
    question: 'Was ist richtig?',
    options: ['Der Zug fährt heute von einem anderen Gleis ab.', 'Der Zug fällt heute aus.', 'Der Zug fährt zehn Minuten früher ab.'],
    answer: 0,
    explain: '"nicht von Gleis drei, sondern von Gleis sieben" → 다른 승강장에서 출발한다. 운행 취소(ausfallen, b)라는 말은 없고, sich verzögern은 늦어진다(지연되다)는 뜻이라 c(früher)는 반대다.',
  },
  {
    id: 'D-H2', area: 'hoeren-detail', module: 'hoeren', audio: 'diag-H2.mp3',
    script: 'Hallo Frau Berger, hier ist die Praxis Doktor Lenz. Ihr Termin am Donnerstag muss leider ausfallen, weil der Doktor auf einer Fortbildung ist. Wir könnten Ihnen stattdessen Freitagvormittag anbieten. Bitte rufen Sie uns kurz zurück, damit wir den Termin eintragen können.',
    question: 'Was soll Frau Berger tun?',
    options: ['am Donnerstag in die Praxis kommen', 'am Freitagvormittag in die Praxis kommen', 'die Praxis anrufen'],
    answer: 2,
    explain: '"Bitte rufen Sie uns kurz zurück" → 병원에 전화하기. 목요일 예약은 취소되었고(a), 금요일 오전은 병원이 제안한 시간일 뿐 아직 확정되지 않았다(b).',
  },

  // ── Hören: 의견 파악 ──
  {
    id: 'D-H3', area: 'hoeren-opinion', module: 'hoeren', audio: 'diag-H3.mp3',
    script: 'Viele sagen ja, dass man im Homeoffice mehr schafft. Das mag für einige stimmen. Ich persönlich vermisse aber den Austausch mit den Kollegen, und gerade bei schwierigen Projekten finde ich die Arbeit im Büro einfach effektiver.',
    question: 'Was meint die Sprecherin?',
    options: ['Für komplizierte Aufgaben arbeitet sie lieber im Büro.', 'Im Homeoffice schafft man grundsätzlich mehr.', 'Ihre Kollegen arbeiten lieber im Homeoffice.'],
    answer: 0,
    explain: '"gerade bei schwierigen Projekten … im Büro effektiver" → 복잡한 일은 사무실이 낫다. b는 말하는 사람이 아니라 "viele"의 의견이고, 화자는 "das mag für einige stimmen"으로 거리를 두었다. c는 언급되지 않았다.',
  },
  {
    id: 'D-H4', area: 'hoeren-opinion', module: 'hoeren', audio: 'diag-H4.mp3',
    script: 'Das Verbot von Einwegplastik ist ein erster Schritt, keine Frage. Aber solange die Verpackungen im Supermarkt nicht deutlich reduziert werden, ändert sich am Müllproblem nur wenig.',
    question: 'Wie bewertet der Sprecher das Verbot?',
    options: ['Es löst das Müllproblem vollständig.', 'Es ist sinnvoll, reicht aber allein nicht aus.', 'Es ist überflüssig und sollte zurückgenommen werden.'],
    answer: 1,
    explain: '"ein erster Schritt, keine Frage. Aber …" = 인정하면서 한계를 지적하는 구조다. 그래서 "sinnvoll, reicht aber nicht aus"가 맞다. a는 "ändert sich nur wenig"과 맞지 않고, c는 첫 문장의 인정과 맞지 않는다.',
  },
]

export function itemsFor(modules: 'lesen' | 'hoeren' | 'both'): DiagItem[] {
  return DIAG_ITEMS.filter((i) => i.module === 'common' || modules === 'both' || i.module === modules)
}

/** 예상 소요 시간(분): 어휘·문장 30초, 지문 문항 60초, 듣기 50초 기준 */
export function estimateMinutes(items: DiagItem[]): number {
  const sec = items.reduce((s, i) => s + (i.audio ? 50 : i.text && i.text.length > 200 ? 60 : 35), 0)
  return Math.max(3, Math.round(sec / 60))
}

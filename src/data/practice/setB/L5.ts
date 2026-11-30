import type { LesenSet } from '../types'

// machbar 자체 제작 비공식 문항 (AI 제작, Round 3 개선 세트 B). Goethe-Institut 기출이 아니다.

export const L5_B: LesenSet = {
  id: 'L5-B',
  module: 'lesen',
  teil: 5,
  quality: 'round3-reviewed',
  title: 'Teilnahmebedingungen der Volkshochschule',
  instruction:
    'Sie lesen die Teilnahmebedingungen der Volkshochschule Rheinfeld. Welche Überschrift passt zu welchem Paragrafen? Vier Überschriften werden nicht gebraucht. Die Überschrift a ist das Beispiel.',
  example: 'Beispiel § 0 → a „Wie Sie sich anmelden"',
  passages: [
    { id: 'p0', label: '§ 0', heading: '§ 0 (Beispiel)', paragraphs: ['Anmeldungen sind online, schriftlich oder persönlich in der Geschäftsstelle möglich. Sie werden in der Reihenfolge ihres Eingangs berücksichtigt. Mit der Anmeldung erkennen Sie diese Teilnahmebedingungen an.'] },
    { id: 'p28', label: '§ 28', heading: '§ 28', paragraphs: ['Muss eine Veranstaltung wegen Erkrankung der Kursleitung entfallen, wird der Termin nach Möglichkeit nachgeholt. Ist dies nicht möglich, erstatten wir Ihnen das Entgelt anteilig. Darüber hinausgehende Ansprüche, etwa auf Ersatz von Fahrtkosten, bestehen nicht.'] },
    { id: 'p29', label: '§ 29', heading: '§ 29', paragraphs: ['Ein Rücktritt ist bis zehn Tage vor Kursbeginn kostenfrei möglich. Danach wird eine Bearbeitungsgebühr von 15 Euro fällig, sofern Sie keine Ersatzperson benennen, die an Ihrer Stelle teilnimmt. Nach Kursbeginn ist eine Erstattung ausgeschlossen.'] },
    { id: 'p30', label: '§ 30', heading: '§ 30', paragraphs: ['Eine Teilnahmebescheinigung erhalten Sie, wenn Sie an mindestens 80 Prozent der Kurstermine anwesend waren. Sie wird auf Wunsch am Kursende ausgestellt. Eine nachträgliche Ausstellung ist innerhalb eines Jahres gegen eine Gebühr möglich.'] },
  ],
  sharedOptions: [
    { key: 'a', text: 'Wie Sie sich anmelden' },
    { key: 'b', text: 'Ermäßigte Gebühren für bestimmte Gruppen' },
    { key: 'c', text: 'Wenn Sie doch nicht teilnehmen können' },
    { key: 'd', text: 'Prüfungen und offizielle Zeugnisse' },
    { key: 'e', text: 'Wenn eine Kursstunde nicht stattfindet' },
    { key: 'f', text: 'Haftung für mitgebrachte Gegenstände' },
    { key: 'g', text: 'Nachweis über den Kursbesuch' },
    { key: 'h', text: 'Wechsel in einen anderen Kurs' },
  ],
  usedByExample: ['a'],
  items: [
    {
      id: 'L5-B-28', number: 28, prompt: '§ 28', answer: 'e',
      evidence: [{ ref: 'p28', quote: 'Muss eine Veranstaltung wegen Erkrankung der Kursleitung entfallen, wird der Termin nach Möglichkeit nachgeholt.' }],
      explanation: '"eine Veranstaltung muss entfallen"(수업이 취소되어야 하는 경우)이 "eine Kursstunde findet nicht statt"로 바뀌었다. 단락 전체가 "강사 사정으로 수업이 취소될 때"의 처리(보강, 환불)를 다룬다.',
      detail: {
        evidenceKo: '강사가 아파서 수업이 취소되어야 하는 경우, 가능하면 그 수업을 보강한다.',
        answerKo: '수업이 취소될 때 (§ 28의 제목)',
        paraphrase: [
          { from: 'Muss eine Veranstaltung', to: 'Wenn eine Kursstunde nicht stattfindet', type: ['A', 'B'], note: 'entfallen(취소되다) = nicht stattfinden, Veranstaltung ≈ Kursstunde' },
        ],
        distractors: {
          c: { type: 'subject', reason: '"참가하지 못할 때"는 수강생 쪽 사정이다. § 28은 학교(강사) 쪽 사정으로 수업이 빠지는 경우다.' },
          f: { type: 'lookalike', reason: '"Ansprüche … bestehen nicht"(청구권 없음)가 "Haftung"(배상 책임)처럼 보이지만, 여기서는 수업 취소에 따른 교통비 이야기다. 가져온 물건과 무관하다.' },
        },
        keyVocab: ['entfallen', 'nachholen', 'erstatten', 'anteilig', 'der Anspruch'],
        confusables: [{ words: ['entfallen', 'ausfallen', 'gefallen'], note: 'entfallen/ausfallen 취소되다 / gefallen 마음에 들다 / jdm. entfallen 잊히다' }],
      },
    },
    {
      id: 'L5-B-29', number: 29, prompt: '§ 29', answer: 'c',
      evidence: [{ ref: 'p29', quote: 'Ein Rücktritt ist bis zehn Tage vor Kursbeginn kostenfrei möglich.' }],
      explanation: '"Rücktritt"(수강 취소)를 "doch nicht teilnehmen können"(결국 참가할 수 없게 된 경우)으로 풀었다. Ersatzperson(대신 참가할 사람)이 나오지만 단락의 주제는 수강생의 취소다.',
      detail: {
        evidenceKo: '수강 취소는 개강 10일 전까지 무료로 가능하다.',
        answerKo: '결국 참가할 수 없게 된 경우',
        paraphrase: [
          { from: 'Ein Rücktritt', to: 'Wenn Sie doch nicht teilnehmen können', type: ['C', 'B'], note: '명사 Rücktritt → 상황을 풀어 쓴 조건문' },
        ],
        distractors: {
          b: { type: 'lookalike', reason: '"Bearbeitungsgebühr"(처리 수수료)가 나오지만 할인 요금(ermäßigt) 이야기가 아니다.' },
          h: { type: 'lookalike', reason: '"Ersatzperson … an Ihrer Stelle"는 다른 사람이 대신 듣는 것이다. 본인이 다른 강좌로 옮기는 것(Wechsel)이 아니다.' },
        },
        keyVocab: ['der Rücktritt', 'fällig', 'sofern', 'die Ersatzperson', 'ausgeschlossen'],
        confusables: [{ words: ['der Rücktritt', 'der Eintritt', 'der Auftritt'], note: 'Rücktritt 취소·사임 / Eintritt 입장 / Auftritt 등장·공연' }],
      },
    },
    {
      id: 'L5-B-30', number: 30, prompt: '§ 30', answer: 'g',
      evidence: [{ ref: 'p30', quote: 'Eine Teilnahmebescheinigung erhalten Sie, wenn Sie an mindestens 80 Prozent der Kurstermine anwesend waren.' }],
      explanation: '"Teilnahmebescheinigung"(참가 증명서)가 "Nachweis über den Kursbesuch"(수강 증빙)로 바뀌었다. d "시험과 공식 성적 증명서"는 출석 증명과 다르다.',
      detail: {
        evidenceKo: '수업의 80% 이상 출석하면 참가 증명서를 받는다.',
        answerKo: '수강했다는 증빙 (§ 30의 제목)',
        paraphrase: [
          { from: 'Teilnahmebescheinigung', to: 'Nachweis über den Kursbesuch', type: ['A'], note: 'Bescheinigung = Nachweis, Teilnahme = Kursbesuch' },
        ],
        distractors: {
          d: { type: 'lookalike', reason: 'Zeugnis(성적 증명서)와 Bescheinigung(증명서)은 비슷해 보이지만, 여기서는 시험 없이 출석만 증명한다.' },
          b: { type: 'lookalike', reason: '"gegen eine Gebühr"(수수료를 내면)가 나오지만 할인 요금 이야기는 없다.' },
        },
        keyVocab: ['die Bescheinigung', 'ausstellen', 'nachträglich', 'anwesend', 'der Nachweis'],
        confusables: [{ words: ['die Bescheinigung', 'das Zeugnis', 'die Urkunde'], note: 'Bescheinigung (출석 등) 증명서 / Zeugnis 성적표·경력증명서 / Urkunde 공식 증서' }],
      },
    },
  ],
  vocab: [
    { de: 'der Eingang (in der Reihenfolge des Eingangs)', ko: '접수 (접수 순서대로)' },
    { de: 'entfallen', ko: '취소되다' },
    { de: 'nachholen', ko: '보충하다, 보강하다' },
    { de: 'erstatten', ko: '환불하다' },
    { de: 'anteilig', ko: '비율에 따라' },
    { de: 'der Anspruch', ko: '청구권' },
    { de: 'der Rücktritt', ko: '취소, 철회' },
    { de: 'fällig', ko: '(지불) 기한이 된' },
    { de: 'sofern', ko: '~하는 한, ~라면' },
    { de: 'ausgeschlossen', ko: '불가능한, 배제된' },
    { de: 'die Teilnahmebescheinigung', ko: '참가 증명서' },
    { de: 'nachträglich', ko: '추후에' },
  ],
}

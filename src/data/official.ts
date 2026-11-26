// 공식 시험 정보 — Goethe-Institut 공식 문서 기준 (검색 색인 발췌로 확인, 2026-11-26)
// 개인 수험 경험과 섞지 않는다.

export type ModuleKey = 'lesen' | 'hoeren'

export interface OfficialSource {
  id: string
  title: string
  publisher: string
  url: string
  note?: string
}

export const OFFICIAL_SOURCES: OfficialSource[] = [
  {
    id: 'O-MODELLSATZ',
    title: 'Goethe-Zertifikat B2 Modellsatz Erwachsene (PDF)',
    publisher: 'Goethe-Institut',
    url: 'https://www.goethe.de/pro/relaunch/prf/materialien/B2/b2_modellsatz_erwachsene.pdf',
    note: '검색 색인 기준 2025년 8월 2판. Teil별 지시문·권장 시간·문항 번호의 근거.',
  },
  {
    id: 'O-ONLINE-LESEN',
    title: 'Goethe-Zertifikat B2 Modellsatz – Lesen (온라인)',
    publisher: 'Goethe-Institut',
    url: 'https://bfu.goethe.de/b2_mod_2MX6/lesen.php',
  },
  {
    id: 'O-ONLINE-HOEREN',
    title: 'Goethe-Zertifikat B2 Modellsatz – Hören (온라인)',
    publisher: 'Goethe-Institut',
    url: 'https://bfu.goethe.de/b2_mod_2MX6/hoeren.php',
  },
  {
    id: 'O-DFB',
    title: 'Goethe-Zertifikat B2 Durchführungsbestimmungen (시행 규정)',
    publisher: 'Goethe-Institut',
    url: 'https://www.goethe.de/pro/relaunch/prf/de/Durchfuehrungsbestimmungen_B2.pdf',
    note: '30문항 × 1점, 3.33배 환산해 100점 만점. 60점 이상 합격. 사전·휴대폰 사용 불가.',
  },
  {
    id: 'O-TESTBESCHREIBUNG',
    title: 'Goethe-Zertifikat B2 Prüfungsziele / Testbeschreibung',
    publisher: 'Goethe-Institut',
    url: 'https://www.goethe.de/pro/relaunch/prf/de/Pruefungsziele_Testbeschreibung_B2.pdf',
  },
  {
    id: 'O-UEBUNG',
    title: 'Prüfungstraining B2 – Übungsmaterialien',
    publisher: 'Goethe-Institut',
    url: 'https://www.goethe.de/de/spr/prf/ueb/pb2.html',
  },
  {
    id: 'O-KR-INFO',
    title: '괴테 B2 시험 안내 (주한 독일문화원, 한국어)',
    publisher: 'Goethe-Institut Korea',
    url: 'https://www.goethe.de/ins/kr/ko/spr/prf/gzb2/wi9.html',
  },
]

export interface TeilInfo {
  module: ModuleKey
  teil: number
  titleDe: string
  titleKo: string
  textType: string
  taskFormat: string
  items: number
  itemRange: string
  /** Lesen: 모델테스트 권장 풀이 시간(분). Hören: null */
  suggestedMinutes: number | null
  /** Hören: 재생 횟수 */
  plays: number | null
  /** Hören: 문제 읽기 시간(초) */
  readingSeconds: number | null
  skills: string[]
  strategyIds: string[]
  commonErrors: string[]
  sourceIds: string[]
  confidenceNote?: string
}

export const MODULE_META = {
  lesen: {
    name: 'Lesen',
    nameKo: '읽기',
    minutes: 65,
    items: 30,
    note: '65분 · 5개 Teil · 30문항. 풀이 후 답안지 옮겨 적기 시간 포함(약 5분). 사전·휴대폰 사용 불가.',
  },
  hoeren: {
    name: 'Hören',
    nameKo: '듣기',
    minutes: 40,
    items: 30,
    note: '약 40분 · 4개 Teil · 30문항. 듣기가 끝난 뒤 답안지에 옮겨 적을 시간 5분.',
  },
} as const

export const PASS_POINTS = 60
export const RAW_PASS = 18 // 18 × 3.33 = 59.94 → 반올림 60

/** 원점수(0~30) → 100점 환산. 시행 규정: ×3.33 후 반올림 */
export function toPoints(raw: number): number {
  return Math.min(100, Math.round(raw * 3.33))
}

export const TEILE: TeilInfo[] = [
  {
    module: 'lesen', teil: 1,
    titleDe: 'Lesen Teil 1', titleKo: '포럼 의견 — 누가 말했나',
    textType: '한 주제에 대한 4명의 포럼 글',
    taskFormat: '진술 9개가 4명(a–d) 중 누구에게 해당하는지 고르기. 같은 사람을 여러 번 고를 수 있음.',
    items: 9, itemRange: '1–9', suggestedMinutes: 18, plays: null, readingSeconds: null,
    skills: ['인물별 입장·경험 구분', '진술과 지문 사이의 바꿔 말하기 인식', '비슷한 의견 사이의 미세한 차이 파악'],
    strategyIds: ['S04', 'S02'],
    commonErrors: ['단어가 겹치는 사람을 성급히 고름 (같은 단어 ≠ 같은 의미)', '부정·조건·양보 표현(zwar…aber, trotzdem)을 놓침', '한 사람에게 이미 답을 줬다고 다시 고르지 않음'],
    sourceIds: ['O-MODELLSATZ', 'O-ONLINE-LESEN'],
  },
  {
    module: 'lesen', teil: 2,
    titleDe: 'Lesen Teil 2', titleKo: '기사 문장 삽입',
    textType: '신문·잡지 기사',
    taskFormat: '빈칸 6개에 들어갈 문장을 a–h에서 고르기. 두 문장은 쓰이지 않음.',
    items: 6, itemRange: '10–15', suggestedMinutes: 12, plays: null, readingSeconds: null,
    skills: ['문장 사이 응집 장치(대명사·접속어·지시어) 추적', '글의 논리 흐름 파악', '소거법'],
    strategyIds: ['S10'],
    commonErrors: ['빈칸 앞 문장만 보고 뒤 문장과의 연결을 확인하지 않음', '대명사(sie, dies, dabei)가 가리키는 대상을 확인하지 않음', '한 문장을 두 빈칸에 동시에 맞다고 보고 시간 낭비'],
    sourceIds: ['O-MODELLSATZ', 'O-ONLINE-LESEN'],
  },
  {
    module: 'lesen', teil: 3,
    titleDe: 'Lesen Teil 3', titleKo: '기사 세부 이해 (a/b/c)',
    textType: '신문·잡지 기사',
    taskFormat: '문항 6개, 각 3지선다(a/b/c).',
    items: 6, itemRange: '16–21', suggestedMinutes: 12, plays: null, readingSeconds: null,
    skills: ['세부 정보와 화자의 견해 구분', '선택지의 과장·일반화 감지', '근거 문장 찾기'],
    strategyIds: ['S02', 'S04'],
    commonErrors: ['지문에 나온 단어가 그대로 있는 선택지를 고름 (함정)', '"부분적"을 "전부"로 일반화한 선택지 선택', '상식으로 답함'],
    sourceIds: ['O-MODELLSATZ', 'O-ONLINE-LESEN'],
  },
  {
    module: 'lesen', teil: 4,
    titleDe: 'Lesen Teil 4', titleKo: '의견 글 — 제목 연결',
    textType: '잡지에 실린 여러 사람의 짧은 의견(Meinungsäußerungen)',
    taskFormat: '제목 6개(22–27)에 맞는 의견 a–h를 고르기. a는 예시라 다시 쓸 수 없고, 의견 하나는 맞는 제목이 없음.',
    items: 6, itemRange: '22–27', suggestedMinutes: 12, plays: null, readingSeconds: null,
    skills: ['글의 중심 주장(핵심 논지) 요약', '제목과 의견의 추상화 수준 연결'],
    strategyIds: ['S04', 'S02'],
    commonErrors: ['세부 단어 하나만 겹치는 의견을 고름', '남는 의견 1개를 고려하지 않고 억지로 짝지음', '쉬워 보여 검토 없이 넘어감'],
    sourceIds: ['O-ONLINE-LESEN', 'O-MODELLSATZ'],
  },
  {
    module: 'lesen', teil: 5,
    titleDe: 'Lesen Teil 5', titleKo: '규정·안내문 — 단락 제목',
    textType: '규정·이용 안내(Vorschriften, Hausordnung 등)',
    taskFormat: '단락에 맞는 제목 고르기. 예시 1개 + 문항 3개, 제목 4개는 쓰이지 않음.',
    items: 3, itemRange: '28–30', suggestedMinutes: 6, plays: null, readingSeconds: null,
    skills: ['행정·규정 어휘', '단락의 핵심 기능(누가/언제/무엇을 해야 하는지) 파악'],
    strategyIds: ['S03'],
    commonErrors: ['처음 보는 행정 어휘에 막혀 시간 초과', '제목의 범위가 단락보다 좁거나 넓은데 선택'],
    sourceIds: ['O-MODELLSATZ'],
  },
  {
    module: 'hoeren', teil: 1,
    titleDe: 'Hören Teil 1', titleKo: '짧은 대화·안내 5개',
    textType: '일상 대화, 안내 방송, 라디오 등 짧은 텍스트 5개',
    taskFormat: '텍스트마다 2문항(진위 판단 1 + 3지선다 1), 총 10문항.',
    items: 10, itemRange: '1–10', suggestedMinutes: null, plays: 1, readingSeconds: 15,
    skills: ['한 번 듣고 핵심 정보 잡기', '숫자·시간·변경 사항 포착'],
    strategyIds: ['S07', 'S05'],
    commonErrors: ['한 번만 재생된다는 사실을 잊고 첫 문장을 놓침', '처음 언급된 정보가 나중에 바뀌는 것(변경·취소)을 놓침'],
    sourceIds: ['O-MODELLSATZ', 'O-ONLINE-HOEREN'],
  },
  {
    module: 'hoeren', teil: 2,
    titleDe: 'Hören Teil 2', titleKo: '라디오 인터뷰',
    textType: '라디오 인터뷰 (모델테스트: 학계 인물 인터뷰)',
    taskFormat: '3지선다 6문항.',
    items: 6, itemRange: '11–16', suggestedMinutes: null, plays: 2, readingSeconds: 90,
    skills: ['질문–답변 구조 따라가기', '화자의 의견과 일반론 구분'],
    strategyIds: ['S07', 'S04', 'S05'],
    commonErrors: ['진행자 질문에 나온 표현을 정답으로 착각', '1회차에 다 맞히려다 다음 문항 위치를 놓침'],
    sourceIds: ['O-MODELLSATZ', 'O-ONLINE-HOEREN'],
  },
  {
    module: 'hoeren', teil: 3,
    titleDe: 'Hören Teil 3', titleKo: '토론 — 누가 말했나',
    textType: '여러 사람이 참여한 라디오 토론',
    taskFormat: '진술 6개가 누구의 말인지 고르기(진행자·게스트 등).',
    items: 6, itemRange: '17–22', suggestedMinutes: null, plays: 1, readingSeconds: 60,
    skills: ['화자 식별(목소리·이름·역할)', '찬반 입장 추적'],
    strategyIds: ['S07', 'S04'],
    commonErrors: ['진행자의 발언을 놓침 (진행자도 정답이 될 수 있음)', '다른 사람의 말을 인용·반박하는 부분을 혼동'],
    sourceIds: ['O-MODELLSATZ', 'O-ONLINE-HOEREN'],
  },
  {
    module: 'hoeren', teil: 4,
    titleDe: 'Hören Teil 4', titleKo: '강연',
    textType: '짧은 강연·발표',
    taskFormat: '3지선다 8문항.',
    items: 8, itemRange: '23–30', suggestedMinutes: null, plays: 2, readingSeconds: 90,
    skills: ['강연 구조(도입–논점–결론) 따라가기', '열거·대조 표지어 포착'],
    strategyIds: ['S07', 'S05'],
    commonErrors: ['90초 안에 8문항을 다 못 읽음', '강연자가 반박하려고 소개한 견해를 강연자 주장으로 착각'],
    sourceIds: ['O-MODELLSATZ', 'O-ONLINE-HOEREN'],
    confidenceNote: '문제 읽기 시간은 모델테스트와 수험자 기록(JP-12) 기준이며, 실제 시험에서 다를 수 있다.',
  },
]

export function teilInfo(module: ModuleKey, teil: number): TeilInfo {
  const t = TEILE.find((x) => x.module === module && x.teil === teil)
  if (!t) throw new Error(`unknown teil ${module} ${teil}`)
  return t
}

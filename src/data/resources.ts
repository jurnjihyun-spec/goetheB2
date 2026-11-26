// 학습 자료 라이브러리. checkedAt = 검색 색인으로 존재를 확인한 날짜.
// price: 'free' | 'paid' | 'mixed' | 'unknown' — 확인되지 않은 경우 unknown

export type ResourceCategory =
  | 'official'
  | 'mock'
  | 'lesen'
  | 'hoeren'
  | 'listening-content'
  | 'book'
  | 'experience'

export interface Resource {
  id: string
  title: string
  provider: string
  category: ResourceCategory
  modules: ('lesen' | 'hoeren')[]
  price: 'free' | 'paid' | 'mixed' | 'unknown'
  priceNote?: string
  language: string
  howToUse: string
  url: string
  checkedAt: string
  verification: 'search-index'
  mentionedBy?: string[]
}

const C = '2026-11-26'

export const RESOURCES: Resource[] = [
  {
    id: 'R-MODELLSATZ', title: 'Goethe-Zertifikat B2 Modellsatz Erwachsene (PDF)', provider: 'Goethe-Institut',
    category: 'official', modules: ['lesen', 'hoeren'], price: 'free', language: '독일어',
    howToUse: '실전 모의고사 1회분. 처음에는 시간을 재고 풀고, 두 번째에는 정답 근거 문장 찾기(S02)에 사용한다. 듣기 음원은 Übungsmaterialien 페이지에서 받는다.',
    url: 'https://www.goethe.de/pro/relaunch/prf/materialien/B2/b2_modellsatz_erwachsene.pdf', checkedAt: C, verification: 'search-index',
  },
  {
    id: 'R-ONLINE-LESEN', title: 'B2 Modellsatz Lesen — 온라인 버전', provider: 'Goethe-Institut',
    category: 'mock', modules: ['lesen'], price: 'free', language: '독일어',
    howToUse: '브라우저에서 바로 풀고 정답을 확인할 수 있다. Teil 4(의견–제목 연결) 형식 확인에 좋다.',
    url: 'https://bfu.goethe.de/b2_mod_2MX6/lesen.php', checkedAt: C, verification: 'search-index',
  },
  {
    id: 'R-ONLINE-HOEREN', title: 'B2 Modellsatz Hören — 온라인 버전', provider: 'Goethe-Institut',
    category: 'mock', modules: ['hoeren'], price: 'free', language: '독일어',
    howToUse: '공식 음원으로 재생 횟수·읽기 시간을 체험한다. 풀이 후 해답 페이지에서 확인한다.',
    url: 'https://bfu.goethe.de/b2_mod_2MX6/hoeren.php', checkedAt: C, verification: 'search-index',
  },
  {
    id: 'R-UEBUNG', title: 'Prüfungstraining B2 — Übungsmaterialien', provider: 'Goethe-Institut',
    category: 'official', modules: ['lesen', 'hoeren'], price: 'free', language: '독일어',
    howToUse: '공식 연습 자료 모음 페이지. 모의고사 PDF, 듣기 음원, 답안지를 이곳에서 찾는다.',
    url: 'https://www.goethe.de/de/spr/prf/ueb/pb2.html', checkedAt: C, verification: 'search-index',
  },
  {
    id: 'R-DFB', title: 'B2 시행 규정 (Durchführungsbestimmungen)', provider: 'Goethe-Institut',
    category: 'official', modules: ['lesen', 'hoeren'], price: 'free', language: '독일어·영어',
    howToUse: '채점 방식(30문항 → 100점 환산, 60점 합격)과 시험 규칙(사전·휴대폰 금지, 답안지 기재)을 확인한다.',
    url: 'https://www.goethe.de/pro/relaunch/prf/de/Durchfuehrungsbestimmungen_B2.pdf', checkedAt: C, verification: 'search-index',
  },
  {
    id: 'R-KR-INFO', title: '괴테 B2 시험 안내 (주한 독일문화원)', provider: 'Goethe-Institut Korea',
    category: 'official', modules: ['lesen', 'hoeren'], price: 'free', language: '한국어',
    howToUse: '국내 응시 일정·접수·모듈 응시 규정을 한국어로 확인한다.',
    url: 'https://www.goethe.de/ins/kr/ko/spr/prf/gzb2/wi9.html', checkedAt: C, verification: 'search-index',
  },
  {
    id: 'R-SWISS', title: 'Goethe B2 Erwachsene 무료 연습 자료 (스위스 시험센터)', provider: 'Goethe-Prüfungszentrum Swiss Exams',
    category: 'mock', modules: ['lesen', 'hoeren'], price: 'free', language: '독일어',
    howToUse: '공식 모델테스트 PDF와 듣기 음원(mp4)을 다른 경로로 받을 수 있다. 내용은 공식 Modellsatz와 같은 자료다.',
    url: 'https://goethe-pruefungen.swiss-exams.ch/de/exams-and-certifications/goethe/preparation/b2-adults', checkedAt: C, verification: 'search-index',
  },
  {
    id: 'R-VERLAGE', title: '출판사 시험 대비 교재 목록 (Goethe-Institut 정리)', provider: 'Goethe-Institut',
    category: 'book', modules: ['lesen', 'hoeren'], price: 'free', priceNote: '목록은 무료, 교재는 유료', language: '독일어',
    howToUse: 'Goethe-Institut가 정리한 출판사별 B2 대비 교재 목록. 2019년 개정 형식에 맞는 교재인지 확인할 때 쓴다.',
    url: 'https://goethe.de/resources/files/pdf333/materialien-von-verlagen-zur-pruefungsvorbereitung_november-2023.pdf', checkedAt: C, verification: 'search-index',
  },
  {
    id: 'R-MITERFOLG-UB', title: 'Mit Erfolg zum Goethe-Zertifikat B2 — Übungsbuch', provider: 'Klett Sprachen',
    category: 'book', modules: ['lesen', 'hoeren'], price: 'paid', priceNote: '출판사 페이지 기준 22,00 EUR (검색 시점)', language: '독일어',
    howToUse: '시험 소개와 Teil별 단계 훈련. 후기 JP-01·JP-05에서 사용했다고 언급.',
    url: 'https://www.klett-sprachen.de/mit-erfolg-zum-goethe-zertifikat-b2-uebungsbuch/t-1/9783126751544', checkedAt: C, verification: 'search-index', mentionedBy: ['JP-01', 'JP-05'],
  },
  {
    id: 'R-MITERFOLG-TB', title: 'Mit Erfolg zum Goethe-Zertifikat B2 — Testbuch', provider: 'Klett Sprachen',
    category: 'book', modules: ['lesen', 'hoeren'], price: 'paid', language: '독일어',
    howToUse: '모의고사 모음. 남은 기간이 2주라면 Teil별로 쪼개 쓰고, 마지막 주에 전체 1회를 실전처럼 푼다.',
    url: 'https://www.klett-sprachen.de/mit-erfolg-zum-goethe-zertifikat-b2-testbuch/t-2003/9783126751551', checkedAt: C, verification: 'search-index', mentionedBy: ['JP-01', 'JP-05'],
  },
  {
    id: 'R-KLETT-MP2', title: 'Modellprüfung 2: Goethe-Zertifikat B2 (PDF + 음원)', provider: 'Klett Sprachen',
    category: 'mock', modules: ['lesen', 'hoeren'], price: 'paid', priceNote: '출판사 페이지 기준 7,50 EUR (검색 시점)', language: '독일어',
    howToUse: '모의고사를 다 써 버렸을 때 저렴하게 추가할 수 있는 모의고사 1회분.',
    url: 'https://www.klett-sprachen.de/modellpruefung-2-goethe-zertifikat-b2/t-260/NP00810000181', checkedAt: C, verification: 'search-index',
  },
  {
    id: 'R-DONGYANG', title: '일단 합격하고 오겠습니다 독일어능력시험 실전모의고사 B2', provider: '동양북스',
    category: 'book', modules: ['lesen', 'hoeren'], price: 'paid', language: '한국어 해설 + 독일어',
    howToUse: '실전 모의고사 3회분과 한국어 해설, 회차별 단어장(출판사 소개 기준). 한국어 해설로 오답 원인을 빨리 확인할 때 쓴다.',
    url: 'https://www.dongyangbooks.com/book/book_view.asp?menu_1=etc&menu_2=etc_german&goods_code=2675', checkedAt: C, verification: 'search-index',
  },
  {
    id: 'R-TAGESSCHAU-ES', title: 'tagesschau in Einfacher Sprache (괴테 수업자료 소개)', provider: 'Goethe-Institut / ARD tagesschau',
    category: 'listening-content', modules: ['hoeren'], price: 'free', language: '독일어 (쉬운 독일어)',
    howToUse: '쉬운 독일어로 전하는 뉴스. 매일 자투리 시간에 듣는 보조 자료. JP-01은 "너무 쉬웠지만 귀를 익히는 데 좋았다"고 평가.',
    url: 'https://www.goethe.de/prj/dlp/de/unterrichtsmaterial/tagesschau_in_einfacher_sprache', checkedAt: C, verification: 'search-index', mentionedBy: ['JP-01'],
  },
  {
    id: 'R-DW-LGN', title: 'DW Langsam gesprochene Nachrichten (팟캐스트)', provider: 'Deutsche Welle',
    category: 'listening-content', modules: ['hoeren'], price: 'free', language: '독일어 (천천히)',
    howToUse: '천천히 읽는 뉴스와 텍스트. 받아쓰기(S05)용으로 좋다. 다만 EN-08은 느린 음성에만 의존한 것을 아쉬워했으니 실제 속도 음성과 섞어 듣는다.',
    url: 'https://pocketcasts.com/podcast/langsam-gesprochene-nachrichten-audios-dw-deutsch-lernen/1abbf4d0-25b5-012e-057d-00163e1b201c', checkedAt: C, verification: 'search-index',
  },
  {
    id: 'R-DW-TOPTHEMA', title: 'DW Top-Thema mit Vokabeln (팟캐스트)', provider: 'Deutsche Welle',
    category: 'listening-content', modules: ['hoeren', 'lesen'], price: 'free', language: '독일어',
    howToUse: '시사 기사 음성 + 어휘 목록. 쉐도잉(S06) 1편 분량으로 적당하다.',
    url: 'https://podnews.net/podcast/i1ehr', checkedAt: C, verification: 'search-index',
  },
  {
    id: 'R-EXP-ARCHIVE', title: 'B2 Sprint 수험 경험 아카이브', provider: 'B2 Sprint',
    category: 'experience', modules: ['lesen', 'hoeren'], price: 'free', language: '한국어 요약',
    howToUse: '국내외 수험 후기 26건을 같은 기준으로 정리한 아카이브. 원문 링크 포함.',
    url: '#/evidence', checkedAt: C, verification: 'search-index',
  },
]

export const CATEGORY_LABEL: Record<ResourceCategory, string> = {
  official: 'Goethe 공식 시험 자료',
  mock: '무료·유료 모의고사',
  lesen: 'Lesen 유형별 연습',
  hoeren: 'Hören 유형별 연습',
  'listening-content': '독일어 듣기 콘텐츠',
  book: '교재',
  experience: '실제 수험 후기',
}

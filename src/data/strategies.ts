// 여러 수험 후기에서 반복되는 학습 전략.
// mentionedBy = 이 전략을 언급한 사례 ID. "언급 수"는 효과의 증거가 아니다.

export interface Strategy {
  id: string
  name: string
  nameDe?: string
  module: 'lesen' | 'hoeren' | 'both'
  howTo: string[]
  mentionedBy: string[]
  counterpoints: { caseId: string; text: string }[]
  officialBasis?: string
  caution: string
}

export const STRATEGIES: Strategy[] = [
  {
    id: 'S01',
    name: '실전 조건 모의고사 풀이',
    module: 'both',
    howTo: [
      '공식 권장 시간(Lesen 65분, Hören 약 40분)에 맞춰 타이머를 켜고 한 번에 푼다.',
      '답안지에 옮겨 적는 시간까지 포함해 연습한다.',
      '점수는 Teil별로 기록해 다음 계획에 반영한다.',
    ],
    mentionedBy: ['EN-01', 'EN-05', 'JP-01', 'JP-06', 'JP-08', 'KR-01', 'KR-04'],
    counterpoints: [
      { caseId: 'JP-01', text: '여러 회차를 풀고 끝내기보다 한 회차를 깊이 복습하는 편이 효과적이었다고 평가.' },
      { caseId: 'KR-01', text: '모의고사로 체감한 것보다 실제 읽기 점수가 약 5점 낮았다.' },
      { caseId: 'JP-08', text: '모의고사 점수가 회차마다 63~93으로 흔들려, 한 번의 점수로 실력을 판단하기 어렵다.' },
    ],
    officialBasis: 'Goethe-Institut는 연습 시험을 실제 시험처럼 시간을 재고 풀라고 안내한다(Übungsmaterialien).',
    caution: '모의고사 횟수 자체가 합격을 보장하지 않는다. 남은 모의고사가 적다면 S02(정밀 복습)와 함께 써야 효율적이다.',
  },
  {
    id: 'S02',
    name: '정답 근거 문장 찾기 · 한 세트 정밀 복습',
    module: 'both',
    howTo: [
      '채점 후 틀린 문항마다 지문(또는 스크립트)에서 정답 근거 문장에 표시한다.',
      '내가 고른 오답 선택지가 왜 틀렸는지 한 줄로 적는다.',
      '같은 세트를 며칠 뒤 다시 풀어 근거를 말로 설명할 수 있는지 확인한다.',
    ],
    mentionedBy: ['JP-01', 'KR-01', 'EN-05'],
    counterpoints: [],
    caution: '근거 찾기는 시간이 많이 든다. 시험 직전 며칠에는 틀린 문항 위주로만 한다.',
  },
  {
    id: 'S03',
    name: '문제집·지문에서 만난 모르는 단어 수집',
    module: 'both',
    howTo: [
      '단어집을 통째로 외우기보다 풀었던 지문·선택지에서 모르는 단어를 문맥 문장과 함께 모은다.',
      '정답 판단에 영향을 준 단어부터 우선 외운다.',
      '규정·안내문(Lesen Teil 5) 어휘는 따로 묶어 둔다.',
    ],
    mentionedBy: ['EN-03', 'EN-04', 'JP-01', 'JP-04', 'JP-06', 'JP-09', 'JP-10', 'KR-01', 'KR-04', 'KR-06'],
    counterpoints: [],
    caution: '2주 안에 익힐 수 있는 단어 수는 한정적이다. 반복해서 나오는 표현과 정답을 가른 단어를 우선한다.',
  },
  {
    id: 'S04',
    name: '지문↔선택지 바꿔 말하기(패러프레이징) 정리',
    module: 'both',
    howTo: [
      '정답 선택지의 표현과 지문(스크립트)의 원래 표현을 짝지어 기록한다. 예: "nicht mehr zurück wollen" ↔ "möchte weiter zu Hause arbeiten".',
      '키워드가 그대로 겹치는 선택지는 오히려 함정인지 의심해 본다.',
    ],
    mentionedBy: ['JP-12', 'EN-05'],
    counterpoints: [
      { caseId: 'EN-05', text: '키워드만 잡아서는 안 되고 화자의 말 전체를 따라가야 한다고 강조.' },
    ],
    caution: '이 전략을 명시적으로 언급한 후기는 2건뿐이다. 다만 오답 원인을 기록하는 방식(B2 Sprint 오답노트)과 바로 연결되어 계획에 포함했다.',
  },
  {
    id: 'S05',
    name: '스크립트 확인 · 받아쓰기',
    module: 'hoeren',
    howTo: [
      '먼저 스크립트 없이 실전처럼 푼다.',
      '채점 후 스크립트를 보며 다시 듣고 놓친 구간에 표시한다.',
      '놓친 2~3문장을 받아 적어, 모르는 단어 때문인지 아는 단어가 안 들린 것인지 구분한다.',
    ],
    mentionedBy: ['EN-05', 'JP-04', 'JP-11', 'KR-02'],
    counterpoints: [],
    caution: '받아쓰기는 시간이 많이 든다. 하루 10~15분, 틀린 문항 주변 구간만 한다.',
  },
  {
    id: 'S06',
    name: '같은 음원 반복 청취 · 쉐도잉',
    module: 'hoeren',
    howTo: [
      '한 음원을 정해 스크립트로 모르는 단어를 해결한다.',
      '스크립트를 소리 내어 읽은 뒤, 음원을 들으며 약간 늦게 따라 말한다.',
      '마지막에는 스크립트 없이 따라 해 본다.',
    ],
    mentionedBy: ['JP-11', 'KR-02'],
    counterpoints: [],
    caution: '2주라는 짧은 기간에 청취력이 얼마나 오를지는 후기만으로 판단할 수 없다. 형식 적응(S07)과 병행한다.',
  },
  {
    id: 'S07',
    name: '문제 읽기 시간 활용 (Hören 선읽기)',
    module: 'hoeren',
    howTo: [
      '문제 읽기 시간(Teil 1: 15초, Teil 2·4: 90초, Teil 3: 60초)에 맞춰 핵심어에만 표시하며 읽는다.',
      '안내 방송·예시·게스트 소개가 나오는 동안 다음 문항을 미리 읽는다.',
      '본론이 시작되면 읽기를 멈추고 듣기에 집중한다.',
    ],
    mentionedBy: ['JP-12', 'KR-02', 'KR-04'],
    counterpoints: [
      { caseId: 'EN-03', text: '음성을 들으며 동시에 문제를 읽고 답하는 것이 가장 어려웠다.' },
      { caseId: 'EN-06', text: '듣기·읽기·고르기를 동시에 해야 하는 파트가 가장 힘들었다.' },
    ],
    officialBasis: '공식 모델테스트의 Teil별 읽기 시간과 재생 횟수(Teil 1·3 1회, Teil 2·4 2회).',
    caution: '읽기 시간은 모델테스트 기준이다. 실제 시험 안내 방송을 따른다.',
  },
  {
    id: 'S08',
    name: '시험 형식·유형별 접근법 먼저 익히기',
    module: 'both',
    howTo: [
      '각 Teil의 문항 수, 권장 시간, 재생 횟수를 먼저 외운다.',
      '2019년 개정 이후 판 교재·모의고사인지 확인한다.',
    ],
    mentionedBy: ['EN-01', 'JP-05', 'KR-03'],
    counterpoints: [],
    caution: '형식 숙지는 기본 조건일 뿐이다. 그것만으로 점수가 오른다는 근거는 없다.',
  },
  {
    id: 'S09',
    name: '실제 방송 음성 노출 (라디오·뉴스·팟캐스트)',
    module: 'hoeren',
    howTo: [
      '자투리 시간에 공영방송 뉴스·라디오 인터뷰를 듣는다.',
      '천천히 말하는 학습용 음성만 듣지 말고 실제 속도·배경 소음이 있는 음성도 섞는다.',
    ],
    mentionedBy: ['EN-03', 'EN-05', 'EN-07', 'JP-01', 'JP-03'],
    counterpoints: [
      { caseId: 'EN-04', text: '다른 일을 하며 흘려듣는 청취는 효과가 적었다고 평가.' },
      { caseId: 'JP-01', text: '팟캐스트로 귀를 익히는 정도의 대비로는 부족했다고 스스로 평가.' },
      { caseId: 'EN-08', text: '천천히 말하는 녹음에 의존한 것을 아쉬워함.' },
    ],
    caution: '단기간에는 보조 수단이다. 시험 형식 문제 풀이(S01·S05)를 대신하지 않는다.',
  },
  {
    id: 'S10',
    name: 'Lesen Teil 2: 빈칸 앞뒤 연결 단서 + 소거법',
    module: 'lesen',
    howTo: [
      '전체 글을 빠르게 훑는다.',
      '빈칸 앞뒤 문장에서 연결어(aber, deshalb, denn), 대명사, 시제, 주어의 성·수를 확인한다.',
      '확실한 빈칸부터 채우고 남은 선택지를 소거한다.',
    ],
    mentionedBy: ['EN-05'],
    counterpoints: [],
    caution: '이 방법을 구체적으로 설명한 후기는 1건뿐이다. 다만 Teil 2의 공식 형식(문장 삽입, 2개 미사용)과 직접 맞물려 계획에 넣었다.',
  },
]

export function strategy(id: string): Strategy | undefined {
  return STRATEGIES.find((s) => s.id === id)
}

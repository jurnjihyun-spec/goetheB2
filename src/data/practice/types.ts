import type { ModuleKey } from '../official'

export interface Option {
  key: string
  text: string
}

export interface Evidence {
  /** passage/track id */
  ref: string
  /** 원문에 그대로 존재하는 문장(부분 문자열). 결과 화면에서 하이라이트된다. */
  quote: string
}

export interface Item {
  id: string
  number: number
  prompt: string
  /** 문항 고유 선택지 (Teil 3, Hören MC). 없으면 세트 공통 선택지 사용 */
  options?: Option[]
  answer: string
  evidence: Evidence[]
  explanation: string
  /** 오답 선택지가 틀린 이유 */
  distractors?: Record<string, string>
  /** [지문 표현, 문항 표현] */
  paraphrases?: [string, string][]
  /** Round 3 확장 해설 (세트 B 이후) */
  detail?: ItemDetail
}

/** 패러프레이징 유형: A 동의어 / B 구조 변환 / C 명사↔동사 / D 요약·일반화 / E 논리 관계 */
export type ParaType = 'A' | 'B' | 'C' | 'D' | 'E'

/** 오답 유형 */
export type DistractorType =
  | 'partial' // 부분 정보
  | 'cause' // 원인·결과 뒤바꿈
  | 'polarity' // 긍정·부정 반전
  | 'condition' // 조건 무시
  | 'time' // 시점 혼동
  | 'subject' // 주체 혼동
  | 'scope' // 범위 확대·축소
  | 'opinion' // 의견 혼동 (다른 사람·반대 견해)
  | 'lookalike' // 비슷한 단어, 다른 뜻
  | 'true-not-answer' // 사실이지만 질문의 답이 아님
  | 'unmentioned' // 지문에 없는 내용

export interface ParaphraseLink {
  /** 지문 표현 (지문에 그대로 있는 부분 문자열) */
  from: string
  /** 문항·선택지 표현 */
  to: string
  type: ParaType[]
  /** 두 표현이 공유하는 의미 / 차이 */
  note: string
}

export interface ItemDetail {
  /** 근거 문장의 한국어 뜻 */
  evidenceKo: string
  /** 정답 문장(문항+정답 선택지)의 한국어 뜻 */
  answerKo: string
  paraphrase: ParaphraseLink[]
  /** 오답 선택지별 유형과 틀린 이유 (선택지 key 기준) */
  distractors: Record<string, { type: DistractorType; reason: string }>
  /** 핵심 어휘 (lexicon의 lemma) */
  keyVocab: string[]
  /** 혼동 어휘 */
  confusables?: { words: string[]; note: string }[]
}

/** 문항 품질 상태 (내부 구분용) */
export type SetQuality = 'round2' | 'round3-reviewed'

export interface Passage {
  id: string
  label?: string
  heading?: string
  paragraphs: string[]
}

export interface VocabEntry {
  de: string
  ko: string
}

export interface LesenSet {
  id: string
  module: 'lesen'
  teil: number
  title: string
  instruction: string
  /** 예시 문항 설명 */
  example?: string
  passages: Passage[]
  sharedOptions?: Option[]
  /** 이미 사용된(예시) 선택지 */
  usedByExample?: string[]
  items: Item[]
  vocab: VocabEntry[]
  quality?: SetQuality
}

export interface Speaker {
  id: string
  name: string
  role: string
  gender: 'f' | 'm'
  /** TTS 음색 힌트: 같은 성별 화자 구분용 (0.8~1.2) */
  pitch?: number
  /** 화자별 말하기 속도 배율 */
  rate?: number
}

export interface Segment {
  speaker: string
  text: string
}

export interface Track {
  id: string
  label: string
  /** 텍스트 상황 설명 (시험지의 상황 안내) */
  situation: string
  segments: Segment[]
  itemIds: string[]
  /** 시작 효과음: 라디오 징글·안내 방송 차임 (필요한 경우만) */
  cue?: 'jingle' | 'chime'
}

export interface HoerenSet {
  id: string
  module: 'hoeren'
  teil: number
  title: string
  instruction: string
  example?: string
  plays: number
  readingSeconds: number
  speakers: Speaker[]
  tracks: Track[]
  sharedOptions?: Option[]
  items: Item[]
  vocab: VocabEntry[]
  quality?: SetQuality
}

export type PracticeSet = LesenSet | HoerenSet

export interface SetMeta {
  id: string
  module: ModuleKey
  teil: number
}

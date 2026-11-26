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
}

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
}

export interface Speaker {
  id: string
  name: string
  role: string
  gender: 'f' | 'm'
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
}

export type PracticeSet = LesenSet | HoerenSet

export interface SetMeta {
  id: string
  module: ModuleKey
  teil: number
}

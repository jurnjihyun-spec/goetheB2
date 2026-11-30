import { LESEN_SETS } from './lesen'
import { HOEREN_SETS } from './hoeren'
import { LESEN_B, HOEREN_B } from './setB'
import type { PracticeSet, Item, LesenSet, HoerenSet } from './types'

// 세트 A(Round 2)는 품질 상태를 'round2'로 구분한다. 기존 세트는 줄이지 않는다.
const tagA = <T extends PracticeSet>(s: T): T => ({ ...s, quality: s.quality ?? 'round2' })

// 계획·목록에서는 개선 세트 B를 먼저 쓴다 (세트 A도 그대로 남김)
export const ALL_SETS: PracticeSet[] = [...LESEN_B, ...LESEN_SETS.map(tagA), ...HOEREN_B, ...HOEREN_SETS.map(tagA)]

export function getSet(id: string): PracticeSet | undefined {
  return ALL_SETS.find((s) => s.id === id)
}

/**
 * 화면·학습 계획에 보이는 세트. Round 2 세트 A는 화면에서 뺐다(Round 3 v2).
 * 데이터는 남겨 둔다: 비교 연구 모드(버전 A)와 기존 오답노트 기록이 세트 A 문항을 참조한다.
 */
export function setsFor(module: 'lesen' | 'hoeren', teil?: number): PracticeSet[] {
  return ALL_SETS.filter((s) => s.quality !== 'round2' && s.module === module && (teil == null || s.teil === teil))
}

export function findItem(itemId: string): { set: PracticeSet; item: Item } | undefined {
  for (const set of ALL_SETS) {
    const item = set.items.find((i) => i.id === itemId)
    if (item) return { set, item }
  }
  return undefined
}

export function optionsFor(set: PracticeSet, item: Item) {
  return item.options ?? set.sharedOptions ?? []
}

/** 전체 모의고사: 모듈별 Teil 세트 묶음 (확장 가능 구조) */
export interface MockExam {
  id: string
  module: 'lesen' | 'hoeren'
  title: string
  setIds: string[]
  minutes: number
}

export const MOCK_EXAMS: MockExam[] = [
  { id: 'MOCK-L-B', module: 'lesen', title: 'Lesen 전체 모의고사', setIds: ['L1-B', 'L2-B', 'L3-B', 'L4-B', 'L5-B'], minutes: 65 },
  { id: 'MOCK-H-B', module: 'hoeren', title: 'Hören 전체 모의고사', setIds: ['H1-B', 'H2-B', 'H3-B', 'H4-B'], minutes: 40 },
  { id: 'MOCK-L-A', module: 'lesen', title: 'Lesen 전체 모의 (세트 A)', setIds: ['L1-A', 'L2-A', 'L3-A', 'L4-A', 'L5-A'], minutes: 65 },
  { id: 'MOCK-H-A', module: 'hoeren', title: 'Hören 전체 모의 (세트 A)', setIds: ['H1-A', 'H2-A', 'H3-A', 'H4-A'], minutes: 40 },
]

/** 화면·계획에 보이는 모의고사 (세트 A 모의고사는 연구 모드에서만 직접 주소로 연다) */
export const PRACTICE_MOCKS = MOCK_EXAMS.filter((m) => m.setIds.every((id) => getSet(id)?.quality !== 'round2'))

export type { PracticeSet, Item, LesenSet, HoerenSet }

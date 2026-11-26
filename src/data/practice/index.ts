import { LESEN_SETS } from './lesen'
import { HOEREN_SETS } from './hoeren'
import type { PracticeSet, Item, LesenSet, HoerenSet } from './types'

export const ALL_SETS: PracticeSet[] = [...LESEN_SETS, ...HOEREN_SETS]

export function getSet(id: string): PracticeSet | undefined {
  return ALL_SETS.find((s) => s.id === id)
}

export function setsFor(module: 'lesen' | 'hoeren', teil?: number): PracticeSet[] {
  return ALL_SETS.filter((s) => s.module === module && (teil == null || s.teil === teil))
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
  { id: 'MOCK-L-A', module: 'lesen', title: 'Lesen 전체 모의 (세트 A)', setIds: ['L1-A', 'L2-A', 'L3-A', 'L4-A', 'L5-A'], minutes: 65 },
  { id: 'MOCK-H-A', module: 'hoeren', title: 'Hören 전체 모의 (세트 A)', setIds: ['H1-A', 'H2-A', 'H3-A', 'H4-A'], minutes: 40 },
]

export type { PracticeSet, Item, LesenSet, HoerenSet }

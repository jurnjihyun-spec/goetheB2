import raw from './experiences.json'
import type { Experience } from '../lib/matching'

export const EXP_META = raw.meta
// 로컬 전용 실명 표기 (src/data/_local/authors.json, git 제외). 공개 빌드에서는 마스킹된 이름을 쓴다.
const localAuthors = Object.values(import.meta.glob<{ default: Record<string, string> }>('./_local/authors.json', { eager: true }))[0]?.default ?? {}
export const EXPERIENCES = (raw.experiences as unknown as Experience[]).map((e) => (localAuthors[e.id] ? { ...e, author: localAuthors[e.id] } : e))

export function experience(id: string): Experience | undefined {
  return EXPERIENCES.find((e) => e.id === id)
}

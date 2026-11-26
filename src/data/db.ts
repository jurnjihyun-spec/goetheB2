import raw from './experiences.json'
import type { Experience } from '../lib/matching'

export const EXP_META = raw.meta
export const EXPERIENCES = raw.experiences as unknown as Experience[]

export function experience(id: string): Experience | undefined {
  return EXPERIENCES.find((e) => e.id === id)
}

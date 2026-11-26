// 사용자 프로필과 수험 사례의 조건 비교. 정밀한 "일치율(%)"은 만들지 않고,
// 확인 가능한 조건별로 "비슷함 / 다름 / 확인 불가"만 표시한다.
import type { Profile } from './storage'
import { daysBetween, todayISO } from './storage'

export interface Experience {
  id: string
  title: string
  author: string
  platform: string
  sourceType: 'blog' | 'forum' | 'school-blog' | 'academy-board'
  url: string
  extraUrls: string[]
  publishedAt: string | null
  checkedAt: string
  language: 'ko' | 'en' | 'ja' | 'de'
  examType: string
  examVersion: string | null
  formatEra: 'post2019' | 'pre2019' | 'unknown'
  modules: string[] | null
  result: { overall: string | null; lesen: string | null; hoeren: string | null }
  prepPeriod: string | null
  prepDays: number | null
  priorLevel: string | null
  mockScoresBefore: string | null
  actualScores: Record<string, number | string> | null
  dailyStudyTime: string | null
  studyMode: string | null
  textbooks: string[]
  websites: string[]
  lesenMethods: string[]
  hoerenMethods: string[]
  hardParts: string[]
  effectiveMethods: string[]
  regrets: string[]
  quotes: string[]
  summaryKo: string
  limitations: string
  strategies: string[]
  verification: string
}

export interface MatchResult {
  similar: string[]
  different: string[]
  unknown: string[]
  relevance: number
  tier: 'high' | 'mid' | 'low'
}

export function isFailureCase(e: Experience): boolean {
  const s = `${e.result.overall ?? ''} ${e.result.lesen ?? ''} ${e.result.hoeren ?? ''}`
  return /불합격|미달|재응시|2회차|4회/.test(s)
}

export function matchExperience(e: Experience, p: Profile | null): MatchResult {
  const similar: string[] = []
  const different: string[] = []
  const unknown: string[] = []
  let relevance = 0
  if (!p) return { similar, different, unknown: ['프로필을 입력하면 조건을 비교합니다'], relevance: 0, tier: 'low' }

  const daysLeft = daysBetween(todayISO(), p.examDate)
  const wantsL = p.modules !== 'hoeren'
  const wantsH = p.modules !== 'lesen'

  // 준비 기간
  if (e.prepDays != null) {
    const longBackground = /년/.test(e.prepPeriod ?? '')
    if (daysLeft <= 30 && e.prepDays <= 30 && longBackground) { similar.push('시험 직전 대비 기간이 2주 내외'); different.push(`그 이전 장기 학습이 있음 (${e.prepPeriod})`); relevance += 1 }
    else if (daysLeft <= 30 && e.prepDays <= 30) { similar.push(`단기 준비 (${e.prepPeriod})`); relevance += 2 }
    else if (daysLeft <= 30 && e.prepDays <= 62) { different.push(`준비 기간이 더 김 (${e.prepPeriod})`); relevance += 1 }
    else if (daysLeft <= 30) different.push(`준비 기간이 훨씬 김 (${e.prepPeriod})`)
    else similar.push(`준비 기간 정보 있음 (${e.prepPeriod})`)
  } else if (e.prepPeriod) {
    different.push(`준비 기간: ${e.prepPeriod}`)
  } else unknown.push('준비 기간')

  // 영역별 학습법 포함 여부
  if (wantsL && e.lesenMethods.length > 0) { similar.push('Lesen 학습법이 구체적으로 나옴'); relevance += 2 }
  if (wantsH && e.hoerenMethods.length > 0) { similar.push('Hören 학습법이 구체적으로 나옴'); relevance += 2 }
  if ((wantsL && e.lesenMethods.length === 0) && (wantsH && e.hoerenMethods.length === 0)) unknown.push('읽기·듣기 학습법')

  // 취약 Teil 언급
  for (const h of p.hardest) {
    const [m, t] = h.split('-')
    const label = `${m === 'lesen' ? 'Lesen' : 'Hören'}`
    if (e.hardParts.some((x) => x.includes(label) && x.includes(`Teil ${t}`))) { similar.push(`내가 어려워하는 ${label} Teil ${t}을 어려웠다고 언급`); relevance += 2 }
  }
  if (wantsH && e.hardParts.some((x) => x.includes('Hören'))) { similar.push('Hören의 어려움을 구체적으로 서술'); relevance += 1 }

  // 시험 형식
  if (e.formatEra === 'post2019') similar.push('현행(2019년 개정 이후) 형식')
  else if (e.formatEra === 'pre2019') { different.push('2019년 개정 이전 구형식'); relevance -= 2 }
  else unknown.push('시험 형식 시기')

  // 초기 수준
  if (e.priorLevel) {
    if (p.level.startsWith('B1') && /B1/.test(e.priorLevel)) { similar.push(`초기 수준: ${e.priorLevel}`); relevance += 1 }
    else different.push(`초기 수준: ${e.priorLevel}`)
  } else unknown.push('초기 수준')

  // 학습 방식
  if (e.studyMode) {
    const selfStudy = /독학/.test(e.studyMode)
    if (p.studyMode === '독학' && selfStudy) { similar.push(`학습 방식: ${e.studyMode}`); relevance += 1 }
    else if (p.studyMode === '독학' && /학원|수업|레슨|강의/.test(e.studyMode)) different.push(`학습 방식: ${e.studyMode}`)
    else similar.push(`학습 방식: ${e.studyMode}`)
  } else unknown.push('독학 여부')

  if (isFailureCase(e)) { similar.push('불합격·재응시 경험이 포함됨 (합격선 근처 상황 참고)'); relevance += 1 }
  if (e.language === 'ko') relevance += 0.5

  const tier: MatchResult['tier'] = relevance >= 5 ? 'high' : relevance >= 2.5 ? 'mid' : 'low'
  return { similar, different, unknown, relevance, tier }
}

export const TIER_LABEL: Record<MatchResult['tier'], string> = {
  high: '비슷한 조건이 여러 개',
  mid: '일부 조건이 비슷함',
  low: '비슷한 조건이 적음',
}

export const LANG_LABEL: Record<string, string> = { ko: '한국어', en: '영어', ja: '일본어', de: '독일어' }
export const SOURCE_LABEL: Record<string, string> = {
  blog: '개인 블로그',
  forum: '포럼',
  'school-blog': '어학교 블로그 기고',
  'academy-board': '학원 후기 게시판',
}

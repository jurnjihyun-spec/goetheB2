// Round 4: B2 어휘 학습 (오늘의 단어 + 규칙 기반 반복 학습)
// 저장: b2sprint:v1 의 vocab 필드 (이 브라우저에만 저장)
// 반복 규칙 (docs/round4/vocabulary-dataset.md):
//  - 몰라요: 세션 안에서 4장 뒤에 다시 + 다음 날 복습
//  - 헷갈려요: 세션 안에서 8장 뒤에 다시 + 2일 뒤 복습
//  - 알아요: 처음 4일 뒤, 이후 알아요를 누를 때마다 간격 2배 (최대 30일)
//  - 같은 날 먼저 몰라요/헷갈려요를 눌렀다면, 나중에 알아요를 눌러도 다음 날/2일 뒤 복습을 유지
import data from '../data/vocab/words.json'
import { getState, setState, addDays, todayISO, type AppState, type VDay, type VStatus, type VWord } from './storage'

export interface B2Word {
  id: string
  de: string
  ko: string
  pos: string
  g?: string
  sep?: boolean
  gov?: string
  note?: string
  src: 'wortkalr' | 'machbar'
  tier: 1 | 2
  n: number
}
export interface WordGroup { title: string; words: string[] }

export const B2_WORDS = data.words as B2Word[]
export const FORM_GROUPS = data.formGroups as WordGroup[]
export const MEANING_GROUPS = data.meaningGroups as WordGroup[]
export const VOCAB_META = data.meta
const byId = new Map(B2_WORDS.map((w) => [w.id, w]))
export const wordById = (id: string) => byId.get(id)

export const DEFAULT_GOAL = 30
export const REVIEW_CAP = 60
export const vocabTaskId = (date: string) => `${date}:vocab`

export function goalOf(s: AppState): number {
  return Math.max(5, Math.min(100, s.profile?.vocabGoal ?? DEFAULT_GOAL))
}

/** 아직 한 번도 학습하지 않은 단어 (학습 순서대로) */
export function unseen(s: AppState): B2Word[] {
  return B2_WORDS.filter((w) => !s.vocab.words[w.id])
}

/** 그날의 학습 목록. 저장된 것이 있으면 그대로, 없으면 지금 기록으로 계산 */
/** 날짜별 신규 어휘 수: 기본 목표 + 그날 조정(밀린 어휘 나누기 +, 복습 우선 −) */
export function goalFor(s: AppState, date: string): number {
  return Math.max(0, goalOf(s) + (s.adjust.vocabDelta?.[date] ?? 0))
}

export function dayOf(s: AppState, date: string): VDay {
  const saved = s.vocab.days[date]
  if (saved) return saved
  const goal = goalFor(s, date)
  // 이전 날에 배정만 되고 학습하지 않은 단어도 아직 미학습이므로 다시 앞에서부터 배정된다 (중복 학습 아님)
  const newIds = unseen(s).slice(0, goal).map((w) => w.id)
  const order: Record<VStatus, number> = { unknown: 0, confusing: 1, known: 2 }
  const reviewIds = Object.entries(s.vocab.words)
    .filter(([, w]) => w.due <= date && w.last < date)
    .sort((a, b) => (testFirst(a[1]) ? 0 : 1) - (testFirst(b[1]) ? 0 : 1) || order[a[1].s] - order[b[1].s] || a[1].due.localeCompare(b[1].due))
    .slice(0, REVIEW_CAP)
    .map(([id]) => id)
  return { goal, newIds, reviewIds, rated: {} }
}

/** 테스트에서 틀린 뒤 아직 다시 학습하지 않은 단어: 다음 복습에서 먼저 */
export const testFirst = (w: VWord) => w.tLast === 'wrong' && (w.tWrongAt ?? '') >= w.last

export function dayDone(d: VDay): boolean {
  const all = [...d.newIds, ...d.reviewIds]
  return all.length > 0 && all.every((id) => d.rated[id])
}

/** 계획에 쓰는 예상 시간: 신규 1개 30초, 복습 1개 15초, 5분 단위 */
export function estimateMinutes(newCount: number, reviewCount: number): number {
  const m = newCount * 0.5 + reviewCount * 0.25
  return m <= 0 ? 0 : Math.max(10, Math.round(m / 5) * 5)
}

/** 오늘의 단어를 저장해 고정한다 (학습을 시작한 순간 이후에는 목록이 바뀌지 않음) */
export function pinDay(date = todayISO()) {
  const s = getState()
  if (s.vocab.days[date]) return
  const d = dayOf(s, date)
  setState((x) => ({ ...x, vocab: { ...x.vocab, days: { ...x.vocab.days, [date]: d } } }))
}

/** 목표를 바꾸면 아직 학습하지 않은 신규 단어 목록만 다시 정한다 */
export function regoalToday(date = todayISO()) {
  setState((x) => {
    const d = x.vocab.days[date]
    if (!d) return x
    const goal = goalFor(x, date)
    const ratedNew = d.newIds.filter((id) => d.rated[id])
    const fresh = B2_WORDS.filter((w) => !x.vocab.words[w.id] && !ratedNew.includes(w.id)).slice(0, Math.max(0, goal - ratedNew.length)).map((w) => w.id)
    return { ...x, vocab: { ...x.vocab, days: { ...x.vocab.days, [date]: { ...d, goal, newIds: [...ratedNew, ...fresh] } } } }
  })
}

export function rateWord(id: string, status: VStatus, date = todayISO()) {
  setState((x) => {
    const day = x.vocab.days[date] ?? dayOf(x, date)
    const prev = x.vocab.words[id]
    const earlier = day.rated[id] // 오늘 처음 고른 상태
    let ivl: number
    if (status === 'unknown') ivl = 1
    else if (status === 'confusing') ivl = 2
    else ivl = prev && prev.s === 'known' && prev.last < date ? Math.min(30, Math.max(4, prev.ivl * 2)) : 4
    if (earlier === 'unknown') ivl = Math.min(ivl, 1)
    else if (earlier === 'confusing') ivl = Math.min(ivl, 2)
    // 같은 날 다시 고르면(세션 안 재등장·다시 학습) 그날 가장 어려웠던 상태를 남긴다
    const RANK: Record<VStatus, number> = { unknown: 0, confusing: 1, known: 2 }
    const w: VWord = {
      // 어휘 테스트 기록(tOk·tWrong·tLast)은 그대로 둔다
      tOk: prev?.tOk, tWrong: prev?.tWrong, tWrongAt: prev?.tWrongAt, tLast: prev?.tLast, viaTest: prev?.viaTest,
      s: earlier && RANK[earlier] < RANK[status] ? earlier : status,
      first: prev?.first ?? date,
      last: date,
      due: addDays(date, ivl),
      ivl,
      reps: (prev?.reps ?? 0) + 1,
      lapses: (prev?.lapses ?? 0) + (status === 'unknown' && prev ? 1 : 0),
    }
    const rated = earlier ? day.rated : { ...day.rated, [id]: status }
    const nextDay: VDay = { ...day, rated, lastAt: new Date().toISOString() }
    let next: AppState = { ...x, vocab: { words: { ...x.vocab.words, [id]: w }, days: { ...x.vocab.days, [date]: nextDay } } }
    // 오늘 목표를 모두 학습하면 계획의 어휘 과업도 완료로 맞춘다 (단어장 ↔ 계획 완료 상태 일치)
    const tid = vocabTaskId(date)
    if (dayDone(nextDay) && !x.tasks[tid]?.done) {
      next = { ...next, tasks: { ...next.tasks, [tid]: { ...(next.tasks[tid] ?? {}), done: true, title: 'B2 어휘 학습', doneAt: new Date().toISOString() } } }
    }
    return next
  })
}

export interface VocabStats {
  total: number
  seen: number
  known: number
  confusing: number
  unknown: number
  dueToday: number
}

export function vocabStats(s: AppState, date = todayISO()): VocabStats {
  // 테스트에서 틀려 복습 목록에만 들어온 단어(reps 0)는 학습한 단어로 세지 않는다
  const ws = Object.values(s.vocab.words).filter((w) => w.reps > 0)
  return {
    total: B2_WORDS.length,
    seen: ws.length,
    known: ws.filter((w) => w.s === 'known').length,
    confusing: ws.filter((w) => w.s === 'confusing').length,
    unknown: ws.filter((w) => w.s === 'unknown').length,
    dueToday: Object.values(s.vocab.words).filter((w) => w.due <= date).length,
  }
}

/** 오늘 이후 학습일 수에 맞춘 권장 하루 신규 어휘 수 (남은 단어를 시험 전까지 한 번씩 보려면) */
export function suggestedGoal(s: AppState, studyDays: number): number | null {
  if (studyDays <= 0) return null
  return Math.ceil(unseen(s).length / studyDays)
}

/** 학습 세션 복원 (새로고침해도 이어서) */
const SKEY = 'machbar:vocab-session:v1'
export interface VSession { date: string; title: string; queue: string[]; pos: number; first: Record<string, VStatus>; kind: 'today' | 'retry' | 'group' }
export function loadSession(): VSession | null {
  try {
    const s = JSON.parse(localStorage.getItem(SKEY) ?? 'null') as VSession | null
    return s && s.date === todayISO() ? s : null
  } catch { return null }
}
export function saveSession(s: VSession | null) {
  try { if (s) localStorage.setItem(SKEY, JSON.stringify(s)); else localStorage.removeItem(SKEY) } catch { /* ignore */ }
}


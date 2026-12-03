// Round 4: 화면에 보이는 계획(과거 기록 + 오늘 + 앞으로)과 전체 진행률 계산.
// 순수 함수만 둔다 (scripts/validate.ts 에서 같은 함수로 검증).
//
// 진행률 = 완료한 과업의 배정 시간 합 / 현재 전체 계획의 배정 시간 합 × 100
//  - 배정 시간 = 계획상 예상 시간(분). 실제로 걸린 시간이 아님
//  - 전체 계획 = 집계 시작일 이후 지난 날 과업(그날 열어 본 계획) + 오늘부터 시험 전날까지 계획
//  - 계획에서 뺀 과업은 분모에서 빠지고, 옮긴 과업은 옮긴 날에 한 번만 센다 (과업 id 기준 중복 없음)
//  - 지난 날의 끝내지 못한 어휘 과업은 오늘의 단어로 이어지므로 분모에 다시 넣지 않는다
import { generatePlan, capFor, type DayPlan, type Plan, type PlanTask } from './planner'
import { addDays, type AppState } from './storage'
import { vocabStats } from './vocab'

export interface PlanView extends Plan {
  today: string
  days: DayPlan[]
  past: DayPlan[]
}

function applyAdjust(state: AppState, date: string, base: PlanTask[], movedOut: Set<string>): PlanTask[] {
  const adj = state.adjust
  const mine = new Set(adj.carry[date] ?? [])
  let tasks = base.filter((t) => !(movedOut.has(t.id) && !mine.has(t.id)))
  // 계획을 다시 만들 때 남겨 둔 완료 과업
  for (const t of adj.pinned[date] ?? []) if (!tasks.some((x) => x.id === t.id)) tasks.unshift({ ...t, date })
  // 다른 날에서 옮겨 온 과업: 어휘 과업 바로 뒤
  const carried = [...mine].map((id) => adj.pool[id]).filter((t): t is PlanTask => !!t).map((t) => ({ ...t, date }))
  // 옮겨 온 과업과 같은 내용의 새 과업은 겹치지 않게 뺀다(완료한 과업은 유지)
  const carriedTitles = new Set(carried.map((t) => t.title))
  tasks = tasks.filter((t) => mine.has(t.id) || !carriedTitles.has(t.title) || !!state.tasks[t.id]?.done)
  const at = tasks.findIndex((t) => t.kind !== 'vocab')
  for (const t of carried.reverse()) if (!tasks.some((x) => x.id === t.id)) tasks.splice(at < 0 ? tasks.length : at, 0, t)
  const dropped = new Set(adj.dropped)
  tasks = tasks.filter((t) => !dropped.has(t.id))
  return tasks
}

export function startOf(state: AppState, today: string): string {
  return state.adjust.start && state.adjust.start <= today ? state.adjust.start : today
}

export function planView(state: AppState, today: string): PlanView | null {
  const plan = generatePlan(state, today)
  if (!plan) return null
  const adj = state.adjust
  const movedOut = new Set(Object.values(adj.carry).flat())
  const days = plan.days.map((d) => {
    const snap = state.snapshots[d.date] as PlanTask[] | undefined
    // 쉬는 날로 바꾼 날: 이미 끝낸 과업만 남기고 나머지는 계획에서 빠진다 (미완료로 치지 않음)
    const base = d.phase === 'off' ? (snap ?? []).filter((t) => state.tasks[t.id]?.done) : snap && snap.length ? snap : d.tasks
    const tasks = applyAdjust(state, d.date, base, movedOut)
    return { ...d, tasks, minutes: tasks.reduce((s, t) => s + t.minutes, 0) }
  })
  // 지난 날: 집계 시작일 ~ 어제. 그날 열어 본 계획(스냅샷)과 옮겨 온·남겨 둔 과업
  const start = startOf(state, today)
  const dates = new Set([...Object.keys(state.snapshots), ...Object.keys(adj.carry), ...Object.keys(adj.pinned)].filter((d) => d >= start && d < today))
  const past: DayPlan[] = [...dates].sort().map((date, i) => {
    // 끝내지 못한 지난 어휘 과업은 다음 날 어휘로 이어지므로 지난 날 미완료로 치지 않는다
    // 쉬는 날로 바꾼 지난 날은 끝낸 과업만 남긴다 (미완료로 치지 않음)
    const off = capFor(state, date) <= 0
    const tasks = applyAdjust(state, date, (state.snapshots[date] as PlanTask[] | undefined) ?? [], movedOut).filter((t) => !(t.kind === 'vocab' && !state.tasks[t.id]?.done) && (!off || !!state.tasks[t.id]?.done))
    return { date, index: i - dates.size, phase: off ? 'off' : 'build', label: off ? '쉬는 날' : '지난 학습', tasks, minutes: tasks.reduce((s, t) => s + t.minutes, 0) }
  })
  return { ...plan, days, past, today }
}

export const isDone = (state: AppState, t: PlanTask) => !!state.tasks[t.id]?.done

/** 지난 학습일에 끝내지 못한 과업 (어휘 과업은 오늘의 단어로 이어지므로 제외) */
export function leftovers(state: AppState, view: PlanView): PlanTask[] {
  const kept = new Set(state.adjust.kept ?? [])
  return view.past.flatMap((d) => d.tasks).filter((t) => !isDone(state, t) && t.kind !== 'vocab' && !kept.has(t.id))
}

/** Round 4 v2: 지난 학습일에 하지 못한 신규 어휘 (날짜별 남은 개수). 단어 자체는 미학습으로 남아 뒤로 밀린다 */
export function missedVocab(state: AppState, today: string): { date: string; count: number }[] {
  const start = startOf(state, today)
  const handled = new Set(state.adjust.vocabHandled ?? [])
  const out: { date: string; count: number }[] = []
  for (const [date, snap] of Object.entries(state.snapshots)) {
    if (date < start || date >= today || handled.has(date)) continue
    if (capFor(state, date) <= 0) continue // 쉬는 날은 못 한 학습이 아니다
    const t = (snap as PlanTask[]).find((x) => x.kind === 'vocab')
    if (!t || state.tasks[t.id]?.done) continue
    const vd = state.vocab.days[date]
    const count = vd ? vd.newIds.filter((id) => !vd.rated[id] && !state.vocab.words[id]).length : Number(t.title.match(/(\d+)개 학습/)?.[1] ?? 0)
    if (count > 0) out.push({ date, count })
  }
  return out.sort((a, b) => a.date.localeCompare(b.date))
}

export type Area = 'vocab' | 'lesen' | 'hoeren' | 'review'
export function areaOf(t: PlanTask): Area {
  if (t.action.type === 'vocab') return 'vocab'
  if (t.kind === 'review' || t.module === 'both') return 'review'
  return t.module === 'hoeren' ? 'hoeren' : 'lesen'
}

export interface Progress {
  doneMin: number
  totalMin: number
  pct: number
  doneCount: number
  totalCount: number
  byArea: Record<Area, { done: number; total: number }>
  studyDaysLeft: number
}

export function ledger(state: AppState, view: PlanView): PlanTask[] {
  const seen = new Set<string>()
  const out: PlanTask[] = []
  const pastTasks = view.past.flatMap((d) => d.tasks).filter((t) => !(t.kind === 'vocab' && !isDone(state, t)))
  for (const t of [...pastTasks, ...view.days.flatMap((d) => d.tasks)]) {
    if (seen.has(t.id)) continue
    seen.add(t.id)
    out.push(t)
  }
  return out
}

export function progress(state: AppState, view: PlanView): Progress {
  const all = ledger(state, view)
  const byArea: Progress['byArea'] = { vocab: { done: 0, total: 0 }, lesen: { done: 0, total: 0 }, hoeren: { done: 0, total: 0 }, review: { done: 0, total: 0 } }
  let doneMin = 0, totalMin = 0, doneCount = 0
  for (const t of all) {
    const a = byArea[areaOf(t)]
    a.total += t.minutes
    totalMin += t.minutes
    if (isDone(state, t)) {
      a.done += t.minutes
      doneMin += t.minutes
      doneCount++
    }
  }
  const pct = totalMin ? Math.min(100, Math.round((doneMin / totalMin) * 100)) : 0
  return { doneMin, totalMin, pct, doneCount, totalCount: all.length, byArea, studyDaysLeft: view.days.filter((d) => d.phase !== 'off').length }
}

/** 가장 최근에 한 학습 */
export function recentActivity(state: AppState): { label: string; at: string } | null {
  const c: { label: string; at: string }[] = []
  const a = state.attempts[state.attempts.length - 1]
  if (a) c.push({ label: `${a.module === 'lesen' ? 'Lesen' : 'Hören'} Teil ${a.teil} 문제 풀기 (${a.correct}/${a.total})`, at: a.date })
  const vd = Object.values(state.vocab.days).filter((d) => d.lastAt).sort((x, y) => (x.lastAt! < y.lastAt! ? 1 : -1))[0]
  if (vd) c.push({ label: `B2 어휘 ${Object.keys(vd.rated).length}개 학습`, at: vd.lastAt! })
  const t = Object.entries(state.tasks).filter(([id, x]) => x.done && x.doneAt && x.title && !id.endsWith(':vocab')).map(([, x]) => x).sort((x, y) => (x.doneAt! < y.doneAt! ? 1 : -1))[0]
  if (t) c.push({ label: t.title!, at: t.doneAt! })
  const vt = state.vtests[state.vtests.length - 1]
  if (vt) c.push({ label: `어휘 테스트 ${vt.items.filter((x) => x.ok).length}/${vt.items.length}`, at: vt.at })
  return c.sort((x, y) => (x.at < y.at ? 1 : -1))[0] ?? null
}

export function vocabArea(state: AppState, today: string) {
  return vocabStats(state, today)
}

export const nextDate = (d: string) => addDays(d, 1)

// Round 4: 계획 조정 (미리보기 → 적용). 완료 기록·오답·단어장·진단 결과는 건드리지 않는다.
import type { PlanTask } from './planner'
import { planView, progress } from './progress'
import { setState, getState, refreshDayIn, todayISO, type AppState, type DayMode, type Profile } from './storage'
import { goalOf, unseen } from './vocab'

const WEEKDAY = ['일', '월', '화', '수', '목', '금', '토']
export function fmtDate(iso: string): string {
  const d = new Date(iso + 'T00:00:00')
  return `${d.getMonth() + 1}/${d.getDate()}(${WEEKDAY[d.getDay()]})`
}

export type MoveMode = 'next' | 'spread' | 'drop'
export interface Preview {
  lines: string[]
  warn?: string
  next: AppState
  pctBefore: number
  pctAfter: number
}

/** 미루기 우선순위: 실제 문제풀이·모의고사 > 오답 복습 > 분석·듣기 > 기타 */
const RANK: Record<string, number> = { mock: 0, drill: 1, review: 2, analysis: 3, listening: 4, vocab: 5, rest: 6 }

function capOf(state: AppState, date: string): number {
  const budget = Math.max(30, state.profile?.dailyMinutes ?? 60)
  const ov = state.adjust.overrides[date]
  if (!ov) return budget
  if (ov.minutes != null) return ov.minutes
  return ov.mode === 'off' ? 0 : ov.mode === 'less' ? Math.round(budget * 0.5) : ov.mode === 'more' ? Math.round(budget * 1.5) : budget
}

function withMoves(s: AppState, moves: { id: string; to: string }[], drop: string[], today: string): AppState {
  const view = planView(s, today)
  const all = [...(view?.past ?? []), ...(view?.days ?? [])].flatMap((d) => d.tasks)
  const pool = { ...s.adjust.pool }
  // 다른 날 목록에서 먼저 빼고 새 날에 넣는다 (같은 과업이 두 날에 생기지 않게)
  const carry: Record<string, string[]> = {}
  const movedIds = new Set(moves.map((m) => m.id))
  for (const [d, ids] of Object.entries(s.adjust.carry)) {
    const keep = ids.filter((id) => !movedIds.has(id) && !drop.includes(id))
    if (keep.length) carry[d] = keep
  }
  for (const m of moves) {
    const t = all.find((x) => x.id === m.id)
    if (t) pool[m.id] = { ...t }
    carry[m.to] = [...(carry[m.to] ?? []), m.id]
  }
  let next: AppState = { ...s, adjust: { ...s.adjust, carry, pool, dropped: [...new Set([...s.adjust.dropped, ...drop])] } }
  // 오늘로 옮겼다면 오늘 계획을 다시 만들어 새로 만드는 과업을 그만큼 줄인다 (완료한 과업은 유지)
  if (moves.some((m) => m.to === today)) next = refreshDayIn(next, today)
  return next
}

export function previewLeftovers(state: AppState, tasks: PlanTask[], mode: MoveMode, today = todayISO()): Preview {
  const view = planView(state, today)!
  const pctBefore = progress(state, view).pct
  const study = view.days.filter((d) => d.phase !== 'off' && d.phase !== 'taper')
  const totalMin = tasks.reduce((s, t) => s + t.minutes, 0)
  const lines: string[] = []
  let warn: string | undefined
  let next: AppState
  if (mode === 'drop' || !study.length) {
    next = withMoves(state, [], tasks.map((t) => t.id), today)
    lines.push(`과업 ${tasks.length}개(약 ${totalMin}분)를 계획에서 빼요. 완료 기록·오답노트·단어장은 그대로예요.`)
    if (mode !== 'drop') warn = '시험 전까지 옮길 수 있는 학습일이 없어요.'
  } else if (mode === 'next') {
    const to = study[0].date
    next = withMoves(state, tasks.map((t) => ({ id: t.id, to })), [], today)
    const cap = capOf(state, to)
    lines.push(`과업 ${tasks.length}개(약 ${totalMin}분)를 ${to === today ? '오늘' : fmtDate(to)}로 옮겨요.`)
    lines.push(`그날 새로 배정할 과업은 옮긴 시간만큼 줄여서 하루 공부 시간(${cap}분)을 넘지 않게 해요.`)
    if (totalMin > cap * 0.6) warn = `옮긴 과업만으로 그날 공부 시간의 ${Math.round((totalMin / cap) * 100)}%예요. '남은 학습일에 나누기'가 더 현실적일 수 있어요.`
  } else {
    // 남은 학습일에 나누기: 하루에 그날 공부 시간의 40%까지만 옮겨 온다
    const room = new Map(study.map((d) => [d.date, Math.round(capOf(state, d.date) * 0.4) - (state.adjust.carry[d.date] ?? []).reduce((s, id) => s + (state.adjust.pool[id]?.minutes ?? 0), 0)]))
    const moves: { id: string; to: string }[] = []
    const unplaced: PlanTask[] = []
    for (const t of [...tasks].sort((a, b) => (RANK[a.kind] ?? 9) - (RANK[b.kind] ?? 9))) {
      const best = [...room.entries()].filter(([, r]) => r >= t.minutes).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]
      if (!best) { unplaced.push(t); continue }
      moves.push({ id: t.id, to: best[0] })
      room.set(best[0], best[1] - t.minutes)
    }
    next = withMoves(state, moves, unplaced.map((t) => t.id), today)
    const byDay = new Map<string, number>()
    for (const m of moves) byDay.set(m.to, (byDay.get(m.to) ?? 0) + 1)
    lines.push(`과업 ${moves.length}개를 ${byDay.size}일에 나눠 넣어요: ${[...byDay.entries()].sort().map(([d, n]) => `${d === today ? '오늘' : fmtDate(d)} ${n}개`).join(', ')}`)
    lines.push('하루에 그날 공부 시간의 40%까지만 옮겨 와서 하루 공부량이 갑자기 늘지 않게 해요.')
    if (unplaced.length) {
      lines.push(`자리가 없는 과업 ${unplaced.length}개(${unplaced.map((t) => t.title).slice(0, 3).join(', ')}${unplaced.length > 3 ? ' 등' : ''})는 계획에서 빼요.`)
      warn = '남은 기간과 공부 가능 시간을 고려하여 우선 학습이 필요한 과업(문제풀이·오답 복습)을 중심으로 계획을 조정했습니다.'
    }
  }
  const pctAfter = progress(next, planView(next, today)!).pct
  return { lines, warn, next, pctBefore, pctAfter }
}

export interface AdjustPatch {
  profile?: Partial<Pick<Profile, 'examDate' | 'dailyMinutes' | 'modules' | 'vocabGoal' | 'hardest'>>
  overrides?: Record<string, { mode: DayMode; minutes?: number } | null>
}

export function previewAdjust(state: AppState, patch: AdjustPatch, today = todayISO()): Preview {
  const before = planView(state, today)!
  let next: AppState = { ...state }
  if (patch.profile && state.profile) next = { ...next, profile: { ...state.profile, ...patch.profile } }
  if (patch.overrides) {
    const overrides = { ...state.adjust.overrides }
    for (const [d, v] of Object.entries(patch.overrides)) {
      if (!v || (v.mode === 'normal' && v.minutes == null)) delete overrides[d]
      else overrides[d] = v
    }
    next = { ...next, adjust: { ...next.adjust, overrides } }
  }
  next = refreshDayIn(next, today)
  if (next.vocab.days[today] && goalOf(next) !== goalOf(state)) {
    // 오늘 아직 학습하지 않은 신규 단어 목록만 목표에 맞게 다시 정한다
    const d = next.vocab.days[today]
    const ratedNew = d.newIds.filter((id) => d.rated[id])
    const fresh = unseen(next).filter((w) => !ratedNew.includes(w.id)).slice(0, Math.max(0, goalOf(next) - ratedNew.length)).map((w) => w.id)
    next = { ...next, vocab: { ...next.vocab, days: { ...next.vocab.days, [today]: { ...d, goal: goalOf(next), newIds: [...ratedNew, ...fresh] } } } }
  }
  const after = planView(next, today)!
  const lines: string[] = []
  const studyB = before.days.filter((d) => d.phase !== 'off').length
  const studyA = after.days.filter((d) => d.phase !== 'off').length
  if (before.days.length !== after.days.length || studyB !== studyA) lines.push(`학습일 ${studyB}일 → ${studyA}일 (시험까지 ${after.days.length}일)`)
  const minB = before.days.reduce((s, d) => s + d.minutes, 0)
  const minA = after.days.reduce((s, d) => s + d.minutes, 0)
  if (minB !== minA) lines.push(`남은 전체 공부량 약 ${Math.round(minB / 60)}시간 → ${Math.round(minA / 60)}시간`)
  const t0 = before.days[0], t1 = after.days[0]
  if (t0 && t1 && (t0.minutes !== t1.minutes || t0.tasks.length !== t1.tasks.length)) lines.push(`오늘: 과업 ${t0.tasks.length}개 ${t0.minutes}분 → ${t1.phase === 'off' ? '쉬는 날' : `${t1.tasks.length}개 ${t1.minutes}분`}`)
  const changed = after.days.slice(1).filter((d) => {
    const b = before.days.find((x) => x.date === d.date)
    return !b || b.minutes !== d.minutes || b.phase !== d.phase
  })
  if (patch.overrides) {
    for (const d of changed.filter((x) => patch.overrides![x.date] !== undefined).slice(0, 4)) {
      const b = before.days.find((x) => x.date === d.date)
      lines.push(`${fmtDate(d.date)}: ${b ? (b.phase === 'off' ? '쉬는 날' : `${b.minutes}분`) : '-'} → ${d.phase === 'off' ? '쉬는 날' : `${d.minutes}분`}`)
    }
  }
  if (goalOf(next) !== goalOf(state)) {
    const left = unseen(next).length
    const days = Math.ceil(left / goalOf(next))
    const studyLeft = after.days.filter((d) => d.phase !== 'off').length
    const fits = Math.min(left, goalOf(next) * studyLeft)
    lines.push(days <= studyLeft
      ? `하루 신규 어휘 ${goalOf(state)}개 → ${goalOf(next)}개 (남은 ${left}개를 약 ${days}학습일 만에 한 번씩 봐요)`
      : `하루 신규 어휘 ${goalOf(state)}개 → ${goalOf(next)}개 (시험 전 학습일 ${studyLeft}일 동안 남은 ${left}개 중 약 ${fits}개를 처음 봐요)`)
  }
  const pr = patch.profile, cur = state.profile
  if (pr && cur) {
    if (pr.examDate && pr.examDate !== cur.examDate) lines.unshift(`시험일 ${fmtDate(cur.examDate)} → ${fmtDate(pr.examDate)}`)
    if (pr.dailyMinutes && pr.dailyMinutes !== cur.dailyMinutes) lines.unshift(`하루 공부 시간 ${cur.dailyMinutes}분 → ${pr.dailyMinutes}분`)
    if (pr.modules && pr.modules !== cur.modules) { const n = (m: string) => (m === 'both' ? 'Lesen·Hören' : m === 'lesen' ? 'Lesen' : 'Hören'); lines.unshift(`응시 영역 ${n(cur.modules)} → ${n(pr.modules)}`) }
    if (pr.hardest && [...pr.hardest].sort().join() !== [...cur.hardest].sort().join()) lines.push('우선 공부할 영역에 맞춰 Teil별 시간 비중을 다시 나눠요.')
  }
  if (!lines.length) lines.push('바뀌는 내용이 없어요.')
  let warn: string | undefined
  if (minA < minB * 0.85 && studyA > 0) warn = '남은 기간과 공부 가능 시간을 고려하여 우선 학습이 필요한 과업을 중심으로 계획을 조정했습니다.'
  const pctBefore = progress(state, before).pct
  const pctAfter = progress(next, after).pct
  return { lines, warn, next, pctBefore, pctAfter }
}

/** 미리보기 결과를 그대로 적용 (적용 시점에 다시 계산해 다른 탭 변경과 충돌하지 않게) */
export function apply(make: (s: AppState) => Preview) {
  const p = make(getState())
  const at = new Date().toISOString()
  setState(() => ({
    ...p.next,
    adjust: {
      ...p.next.adjust,
      log: [...p.next.adjust.log, { at, lines: p.lines }].slice(-30),
      lastChange: p.pctBefore !== p.pctAfter ? { at, before: p.pctBefore, after: p.pctAfter } : p.next.adjust.lastChange ?? null,
    },
  }))
}

export function dismissChangeNote() {
  setState((s) => ({ ...s, adjust: { ...s.adjust, lastChange: null } }))
}

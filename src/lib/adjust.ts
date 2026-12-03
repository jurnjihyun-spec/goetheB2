// Round 4: 계획 조정 (미리보기 → 적용). 완료 기록·오답·단어장·진단 결과는 건드리지 않는다.
import { capFor, type PlanTask } from './planner'
import { planView, progress, missedVocab, leftovers } from './progress'
import { setState, getState, refreshDayIn, todayISO, type AppState, type DayMode, type Profile } from './storage'
import { goalOf, goalFor, unseen } from './vocab'

const WEEKDAY = ['일', '월', '화', '수', '목', '금', '토']
export function fmtDate(iso: string): string {
  const d = new Date(iso + 'T00:00:00')
  return `${d.getMonth() + 1}/${d.getDate()}(${WEEKDAY[d.getDay()]})`
}

export type MoveMode = 'next' | 'spread' | 'droplow' | 'keep' | 'drop'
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
  return capFor(state, date)
}

function withMoves(s: AppState, moves: { id: string; to: string }[], drop: string[], today: string, extra: PlanTask[] = []): AppState {
  const view = planView(s, today)
  const all = [...extra, ...[...(view?.past ?? []), ...(view?.days ?? [])].flatMap((d) => d.tasks)]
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

/** 과업을 남은 학습일에 나눠 넣을 자리 계산: 하루에 그날 공부 시간의 40%까지만 옮겨 온다 */
function spreadPlan(state: AppState, tasks: PlanTask[], days: { date: string }[]) {
  const room = new Map(days.map((d) => [d.date, Math.round(capOf(state, d.date) * 0.4) - (state.adjust.carry[d.date] ?? []).reduce((s, id) => s + (state.adjust.pool[id]?.minutes ?? 0), 0)]))
  const moves: { id: string; to: string }[] = []
  const unplaced: PlanTask[] = []
  for (const t of [...tasks].sort((a, b) => (RANK[a.kind] ?? 9) - (RANK[b.kind] ?? 9))) {
    const best = [...room.entries()].filter(([, r]) => r >= t.minutes).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]
    if (!best) { unplaced.push(t); continue }
    moves.push({ id: t.id, to: best[0] })
    room.set(best[0], best[1] - t.minutes)
  }
  return { moves, unplaced }
}

const kindLabel = (t: PlanTask) => (t.kind === 'mock' ? '모의고사' : t.kind === 'review' ? '오답 복습' : t.module === 'hoeren' ? 'Hören 연습' : t.module === 'lesen' ? 'Lesen 연습' : '학습')
function summarize(tasks: PlanTask[]): string {
  const c = new Map<string, number>()
  for (const t of tasks) c.set(kindLabel(t), (c.get(kindLabel(t)) ?? 0) + 1)
  return [...c.entries()].map(([k, n]) => `${k} ${n}개`).join(', ')
}
function byDayLine(moves: { to: string }[], today: string): string {
  const byDay = new Map<string, number>()
  for (const m of moves) byDay.set(m.to, (byDay.get(m.to) ?? 0) + 1)
  return [...byDay.entries()].sort().map(([d, n]) => `${d === today ? '오늘' : fmtDate(d)} ${n}개`).join(', ')
}

/** 낮은 우선순위: 분석·듣기 보조·마무리 과업, 또는 이미 정답률 80% 이상인 Teil의 연습 */
export function isLowPriority(t: PlanTask, maintenanceTeile: Set<string>): boolean {
  if ((RANK[t.kind] ?? 9) >= 3) return true
  return t.teil != null && t.module !== 'both' && maintenanceTeile.has(`${t.module}-${t.teil}`)
}

/** 밀린 신규 어휘를 다음 학습일(들)에 더 배정. 하루 추가는 기본 목표의 절반까지 */
function vocabCatchUp(state: AppState, missed: number, days: { date: string }[], spread: boolean) {
  const goal = goalOf(state)
  const perDayCap = Math.max(5, Math.round(goal * 0.5))
  const target = spread ? days.slice(0, 3) : days.slice(0, 1)
  const delta = { ...(state.adjust.vocabDelta ?? {}) }
  let left = missed
  const per = Math.ceil(missed / Math.max(1, target.length))
  const used: { date: string; n: number }[] = []
  for (const d of target) {
    const n = Math.min(left, spread ? per : missed, perDayCap)
    if (n <= 0) break
    delta[d.date] = (delta[d.date] ?? 0) + n
    used.push({ date: d.date, n })
    left -= n
  }
  return { delta, used, left }
}

export function previewLeftovers(state: AppState, tasks: PlanTask[], mode: MoveMode, today = todayISO()): Preview {
  const view = planView(state, today)!
  const pctBefore = progress(state, view).pct
  const study = view.days.filter((d) => d.phase !== 'off' && d.phase !== 'taper')
  const missed = missedVocab(state, today)
  const missedN = missed.reduce((s, m) => s + m.count, 0)
  const lines: string[] = []
  let warn: string | undefined
  let next: AppState = state
  const totalMin = tasks.reduce((s, t) => s + t.minutes, 0)
  const handled = { vocabHandled: [...new Set([...(state.adjust.vocabHandled ?? []), ...missed.map((m) => m.date)])] }

  if (mode === 'keep') {
    next = { ...state, adjust: { ...state.adjust, kept: [...new Set([...(state.adjust.kept ?? []), ...tasks.map((t) => t.id)])], ...handled } }
    if (tasks.length) lines.push(`과업 ${tasks.length}개는 지난 날짜에 그대로 두고 계획을 바꾸지 않아요. 진행률에서는 계속 남은 과업으로 셉니다.`)
    if (missedN) lines.push(`하지 못한 신규 어휘 ${missedN}개는 따로 늘리지 않고 다음 학습부터 차례로 나와요(전체 단어를 한 번씩 보는 날이 그만큼 늦어져요).`)
    return { lines, warn, next, pctBefore, pctAfter: pctBefore }
  }
  if (mode === 'drop' || !study.length) {
    next = withMoves(state, [], tasks.map((t) => t.id), today)
    if (tasks.length) lines.push(`과업 ${tasks.length}개(약 ${totalMin}분)를 계획에서 빼요. 완료 기록·오답노트·단어장은 그대로예요.`)
    if (!study.length) warn = '시험 전까지 옮길 수 있는 학습일이 없어요.'
  } else if (mode === 'next') {
    const to = study[0].date
    next = withMoves(state, tasks.map((t) => ({ id: t.id, to })), [], today)
    const cap = capOf(state, to)
    if (tasks.length) {
      lines.push(`${summarize(tasks)}(약 ${totalMin}분): ${to === today ? '오늘' : fmtDate(to)}로 이동`)
      lines.push(`그날 새로 배정할 과업은 옮긴 시간만큼 줄여서 그날 공부 가능 시간(${cap}분)을 넘지 않게 해요.`)
      if (totalMin > cap * 0.6) warn = `옮긴 과업만으로 그날 공부 시간의 ${Math.round((totalMin / cap) * 100)}%예요. '남은 학습일에 분산'이 더 현실적일 수 있어요.`
    }
  } else {
    // spread / droplow: 남은 학습일에 하루 40%까지만 나눠 넣는다. droplow는 우선순위가 낮은 과업을 먼저 뺀다
    const maint = new Set(view.teile.filter((t) => t.maintenance).map((t) => `${t.module}-${t.teil}`))
    const low = mode === 'droplow' ? tasks.filter((t) => isLowPriority(t, maint)) : []
    const keep = tasks.filter((t) => !low.includes(t))
    const { moves, unplaced } = spreadPlan(state, keep, study)
    next = withMoves(state, moves, [...low, ...unplaced].map((t) => t.id), today)
    if (low.length) lines.push(`우선순위가 낮은 과업 ${low.length}개(${low.map((t) => t.title).slice(0, 2).join(', ')}${low.length > 2 ? ' 등' : ''})는 계획에서 빼요.`)
    else if (mode === 'droplow' && tasks.length) lines.push('우선순위가 낮은 과업이 없어 모두 남은 학습일에 나눠요.')
    if (moves.length) lines.push(`${summarize(keep.filter((t) => moves.some((m) => m.id === t.id)))}: ${byDayLine(moves, today)}에 나눠 배치`)
    if (moves.length) lines.push('하루에 그날 공부 시간의 40%까지만 옮겨 와서 하루 공부량이 갑자기 늘지 않게 해요.')
    if (unplaced.length) {
      lines.push(`자리가 없는 과업 ${unplaced.length}개(${unplaced.map((t) => t.title).slice(0, 3).join(', ')}${unplaced.length > 3 ? ' 등' : ''})는 계획에서 빼요.`)
      warn = '남은 기간과 공부 가능 시간을 고려하여 우선 학습이 필요한 과업을 중심으로 계획을 조정했습니다.'
    }
  }
  // 밀린 신규 어휘: 다음 학습일 / 다음 3학습일에 나눠 더 배정 (빼기 계열은 다음 학습부터 차례로)
  if (missedN) {
    if (mode === 'drop' || !study.length) {
      lines.push(`하지 못한 신규 어휘 ${missedN}개는 따로 늘리지 않고 다음 학습부터 차례로 나와요.`)
    } else {
      const vdays = study.filter((d) => d.date > today || !state.vocab.days[today])
      const { delta, used, left } = vocabCatchUp(next, missedN, vdays, mode !== 'next')
      next = { ...next, adjust: { ...next.adjust, vocabDelta: delta } }
      if (used.length) lines.push(`미완료 신규 어휘 ${missedN}개: ${used.map((u) => `${u.date === today ? '오늘' : fmtDate(u.date)} +${u.n}개`).join(', ')}${used.length > 1 ? `로 다음 ${used.length}학습일에 분산` : '로 다음 학습일에 배치'}`)
      if (left > 0) lines.push(`나머지 ${left}개는 하루 어휘량이 너무 늘지 않도록 다음 학습부터 차례로 나와요.`)
      if (used.some((u) => u.date === today)) next = refreshDayIn(next, today)
    }
  }
  next = { ...next, adjust: { ...next.adjust, ...handled } }
  if (!lines.length) lines.push('바뀌는 내용이 없어요.')
  const pctAfter = progress(next, planView(next, today)!).pct
  return { lines, warn, next, pctBefore, pctAfter }
}

/** 지금 상태에서 다시 계산한 미완료 과업으로 미리보기 (적용 시점 재계산용) */
export function previewLeftoversNow(state: AppState, mode: MoveMode, today = todayISO()): Preview {
  return previewLeftovers(state, leftovers(state, planView(state, today)!), mode, today)
}

export interface AdjustPatch {
  profile?: Partial<Pick<Profile, 'examDate' | 'dailyMinutes' | 'weekendMinutes' | 'modules' | 'vocabGoal' | 'hardest'>>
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
  if (next.vocab.days[today] && goalFor(next, today) !== goalFor(state, today)) {
    // 오늘 아직 학습하지 않은 신규 단어 목록만 목표에 맞게 다시 정한다
    const d = next.vocab.days[today]
    const ratedNew = d.newIds.filter((id) => d.rated[id])
    const fresh = unseen(next).filter((w) => !ratedNew.includes(w.id)).slice(0, Math.max(0, goalFor(next, today) - ratedNew.length)).map((w) => w.id)
    next = { ...next, vocab: { ...next.vocab, days: { ...next.vocab.days, [today]: { ...d, goal: goalFor(next, today), newIds: [...ratedNew, ...fresh] } } } }
  }
  // 새로 쉬는 날이 된 날짜에 이미 배정돼 있던 미완료 과업(다른 날에서 옮겨 온 과업, 오늘이면 오늘 과업)은 남은 학습일에 나눠 옮긴다
  const relocLines: string[] = []
  const newlyOff = before.days.filter((d) => d.phase !== 'off' && capFor(next, d.date) <= 0)
  const toMove = newlyOff.flatMap((d) => d.tasks.filter((t) => !state.tasks[t.id]?.done && t.kind !== 'vocab' && (d.date === today || (state.adjust.carry[d.date] ?? []).includes(t.id))))
  if (toMove.length) {
    const offSet = new Set(newlyOff.map((d) => d.date))
    const target = planView(next, today)!.days.filter((d) => d.phase !== 'off' && d.phase !== 'taper' && !offSet.has(d.date) && d.date > (newlyOff[0]?.date ?? today))
    const { moves, unplaced } = spreadPlan(next, toMove, target)
    next = withMoves(next, moves, unplaced.map((t) => t.id), today, toMove)
    if (moves.length) relocLines.push(`쉬는 날에 있던 ${summarize(toMove.filter((t) => moves.some((m) => m.id === t.id)))}: ${byDayLine(moves, today)}로 이동`)
    if (unplaced.length) relocLines.push(`자리가 없는 과업 ${unplaced.length}개는 계획에서 빼요.`)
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
  if (t0 && t1 && (t0.minutes !== t1.minutes || t0.tasks.length !== t1.tasks.length)) lines.push(t1.phase === 'off' && t0.phase !== 'off' ? '오늘: 쉬는 날로 변경 (새 과업 없음, 미완료로 세지 않음)' : t0.phase === 'off' && t1.phase !== 'off' ? `오늘: 쉬는 날 해제 → 과업 ${t1.tasks.length}개 약 ${t1.minutes}분` : `오늘: 과업 ${t0.tasks.length}개 ${t0.minutes}분 → ${t1.tasks.length}개 ${t1.minutes}분`)
  const changed = after.days.slice(1).filter((d) => {
    const b = before.days.find((x) => x.date === d.date)
    return !b || b.minutes !== d.minutes || b.phase !== d.phase
  })
  if (patch.overrides) {
    for (const d of changed.filter((x) => patch.overrides![x.date] !== undefined).slice(0, 4)) {
      const b = before.days.find((x) => x.date === d.date)
      lines.push(d.phase === 'off' && b?.phase !== 'off' ? `${fmtDate(d.date)}: 쉬는 날로 변경 (새 과업 없음, 미완료로 세지 않음)` : b?.phase === 'off' && d.phase !== 'off' ? `${fmtDate(d.date)}: 쉬는 날 해제 → 약 ${d.minutes}분` : `${fmtDate(d.date)}: 공부 가능 시간 ${capFor(next, d.date)}분 · 계획 ${b ? `${b.minutes}분` : '-'} → ${d.minutes}분${d.tasks.length && d.tasks.every((t) => t.kind === 'vocab') ? ' (어휘만. 문제풀이는 남는 시간이 25분 이상일 때 넣어요)' : ''}`)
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
    if (pr.dailyMinutes && pr.dailyMinutes !== cur.dailyMinutes) lines.unshift(`${pr.weekendMinutes != null || cur.weekendMinutes != null ? '평일' : '하루'} 공부 시간 ${cur.dailyMinutes}분 → ${pr.dailyMinutes}분`)
    if ('weekendMinutes' in pr && (pr.weekendMinutes ?? null) !== (cur.weekendMinutes ?? null)) {
      const w = (m: number | null | undefined) => (m == null ? '평일과 같음' : m === 0 ? '쉬는 날' : `${m}분`)
      lines.unshift(`주말(토·일) 공부 시간: ${w(cur.weekendMinutes)} → ${w(pr.weekendMinutes)}`)
    }
    if (pr.modules && pr.modules !== cur.modules) { const n = (m: string) => (m === 'both' ? 'Lesen·Hören' : m === 'lesen' ? 'Lesen' : 'Hören'); lines.unshift(`응시 영역 ${n(cur.modules)} → ${n(pr.modules)}`) }
    if (pr.hardest && [...pr.hardest].sort().join() !== [...cur.hardest].sort().join()) lines.push('우선 공부할 영역에 맞춰 Teil별 시간 비중을 다시 나눠요.')
  }
  lines.push(...relocLines)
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

import { useMemo } from 'react'
import { generatePlan, type DayPlan, type PlanTask } from './planner'
import { useAppState, todayISO } from './storage'

/** 계획 + 스냅샷 적용: 이미 시작한 날의 과업은 기록이 바뀌어도 그대로 유지 */
export function usePlan() {
  const state = useAppState()
  const today = todayISO()
  return useMemo(() => {
    const plan = generatePlan(state, today)
    if (!plan) return null
    const days: DayPlan[] = plan.days.map((d) => {
      const snap = state.snapshots[d.date] as PlanTask[] | undefined
      if (snap && snap.length) return { ...d, tasks: snap, minutes: snap.reduce((s, t) => s + t.minutes, 0) }
      return d
    })
    return { ...plan, days, today }
  }, [state, today])
}

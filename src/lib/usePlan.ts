import { useEffect, useMemo } from 'react'
import { planView } from './progress'
import { useAppState, todayISO, saveSnapshot, setState } from './storage'

/** 화면에 보이는 계획. 오늘 계획은 처음 본 순간 저장해 두어(스냅샷) 하루 동안 흔들리지 않고,
 *  다음 날 "끝내지 못한 과업"과 진행률 계산의 기준이 된다. */
export function usePlan() {
  const state = useAppState()
  const today = todayISO()
  const view = useMemo(() => planView(state, today), [state, today])
  const todayTasks = view?.days[0]?.date === today ? view.days[0].tasks : null
  useEffect(() => {
    if (!state.profile) return
    if (!state.adjust.start) setState((s) => (s.adjust.start ? s : { ...s, adjust: { ...s.adjust, start: today } }))
    if (todayTasks && todayTasks.length && !state.snapshots[today]) saveSnapshot(today, todayTasks.filter((t) => !(state.adjust.carry[today] ?? []).includes(t.id) && !(state.adjust.pinned[today] ?? []).some((p) => p.id === t.id)))
  }, [state.profile, state.adjust.start, state.adjust.carry, state.adjust.pinned, state.snapshots, today, todayTasks])
  return view
}

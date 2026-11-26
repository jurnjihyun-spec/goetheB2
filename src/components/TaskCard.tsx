import { useState } from 'react'
import type { PlanTask } from '../lib/planner'
import { evidenceForTask } from '../lib/planner'
import { setTask, useAppState, saveSnapshot } from '../lib/storage'
import { navigate } from '../lib/router'
import { useShowEvidence } from '../lib/ab'
import { RefButton } from './Evidence'
import { OFFICIAL_SOURCES } from '../data/official'

const KIND: Record<PlanTask['kind'], string> = {
  drill: '문제 풀이',
  analysis: '분석·복습',
  vocab: '어휘',
  listening: '청취 훈련',
  mock: '모의고사',
  review: '오답 복습',
  rest: '점검',
}

export function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M3 8.5l3.2 3L13 4.5" /></svg>
  )
}

export function TaskCard({ task, dayTasks, compact = false }: { task: PlanTask; dayTasks: PlanTask[]; compact?: boolean }) {
  const state = useAppState()
  const log = state.tasks[task.id]
  const done = !!log?.done
  const showEvidence = useShowEvidence()
  const [openLog, setOpenLog] = useState(false)

  const toggle = () => {
    saveSnapshot(task.date, dayTasks)
    setTask(task.id, { title: task.title, done: !done, doneAt: !done ? new Date().toISOString() : undefined, minutes: log?.minutes ?? task.minutes })
    if (!done) setOpenLog(true)
  }

  const start = () => {
    saveSnapshot(task.date, dayTasks)
    const a = task.action
    if (a.type === 'practice') navigate(`/practice/run/${a.setId}?mode=${a.mode}&task=${encodeURIComponent(task.id)}`)
    else if (a.type === 'mock') navigate(`/practice/mock/${a.mockId}?task=${encodeURIComponent(task.id)}`)
    else if (a.type === 'review') navigate('/review')
    else if (a.type === 'external') window.open(a.url, '_blank', 'noopener')
  }

  const startLabel =
    task.action.type === 'practice' ? '학습 시작' : task.action.type === 'mock' ? '모의고사 시작' : task.action.type === 'review' ? '기록 열기' : task.action.type === 'external' ? `${task.action.label} ↗` : null

  const ev = evidenceForTask(task)
  const moduleLabel = task.module === 'both' ? 'Lesen·Hören' : task.module === 'lesen' ? 'Lesen' : 'Hören'

  return (
    <div className={`task${done ? ' done' : ''}`} data-task-id={task.id}>
      <button className={`check${done ? ' on' : ''}`} onClick={toggle} aria-label={done ? '완료 취소' : '완료로 표시'} aria-pressed={done}>
        {done && <CheckIcon />}
      </button>
      <div>
        <div className="task-title">{task.title}</div>
        <div className="task-meta">
          <span className="tag">{moduleLabel}{task.teil ? ` · Teil ${task.teil}` : ''}</span>
          <span className="tag sage">{KIND[task.kind]}</span>
          {task.action.type === 'self' && <span className="xs muted">{task.action.label}</span>}
        </div>
        {!compact && (
          <ol className="task-steps">
            {task.steps.map((s) => <li key={s}>{s}</li>)}
          </ol>
        )}
        {showEvidence && (
          <details className="why">
            <summary>왜 이 과업인가</summary>
            <div style={{ marginTop: 6 }}>{task.reason}</div>
            <div className="refs">
              {ev.map((x) => (
                <RefButton key={x.strategyId} type="strategy" id={x.strategyId} label={`${x.strategyId} ${x.name} · 사례 ${x.caseIds.length}건`} />
              ))}
              {task.officialIds.map((o) => (
                <RefButton key={o} type="official" id={o} label={`공식: ${OFFICIAL_SOURCES.find((s) => s.id === o)?.title.split(' (')[0] ?? o}`} />
              ))}
            </div>
            <div className="xs muted" style={{ marginTop: 6 }}>수험 후기는 참고 근거이며, 어떤 학습법도 합격을 보장하지 않습니다.</div>
          </details>
        )}
        {(openLog || log?.result) && (
          <div className="task-log">
            <label className="muted" htmlFor={`m-${task.id}`}>실제 소요(분)</label>
            <input id={`m-${task.id}`} type="number" min={0} value={log?.minutes ?? task.minutes} onChange={(e) => setTask(task.id, { minutes: Number(e.target.value) })} />
            <label className="muted" htmlFor={`r-${task.id}`}>학습 결과</label>
            <input id={`r-${task.id}`} type="text" placeholder="예: 4/6 정답, Teil 2 연결어 놓침" value={log?.result ?? ''} onChange={(e) => setTask(task.id, { result: e.target.value })} />
          </div>
        )}
      </div>
      <div className="task-side">
        <span className="task-min">{task.minutes}분</span>
        {startLabel && (
          <button className={`btn sm ${done ? '' : 'primary'}`} onClick={start}>
            {startLabel}
          </button>
        )}
        {!openLog && !log?.result && done && (
          <button className="btn ghost sm" onClick={() => setOpenLog(true)}>결과 기록</button>
        )}
      </div>
    </div>
  )
}

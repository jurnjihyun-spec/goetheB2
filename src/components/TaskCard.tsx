import { useState } from 'react'
import type { PlanTask } from '../lib/planner'
import { setTask, useAppState, saveSnapshot } from '../lib/storage'
import { navigate } from '../lib/router'
import { useShowEvidence } from '../lib/ab'
import { RefButton } from './Evidence'
import { STRATEGY_EXAMPLES, STRATEGY_PLAIN } from '../data/howto'

export function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.6"><path d="M3 8.5l3.2 3L13 4.5" /></svg>
  )
}

export function startTask(task: PlanTask, dayTasks: PlanTask[]) {
  saveSnapshot(task.date, dayTasks)
  const a = task.action
  if (a.type === 'practice') navigate(`/practice/run/${a.setId}?mode=${a.mode}&task=${encodeURIComponent(task.id)}`)
  else if (a.type === 'mock') navigate(`/practice/mock/${a.mockId}?task=${encodeURIComponent(task.id)}`)
  else if (a.type === 'review') navigate('/review')
  else if (a.type === 'external') window.open(a.url, '_blank', 'noopener')
  else if (a.type === 'vocab') navigate('/notebook?start=1')
}

export function startLabel(task: PlanTask): string | null {
  const a = task.action
  if (a.type === 'practice') return a.mode === 'exam' ? '시작' : '다시 풀기'
  if (a.type === 'mock') return '모의고사 시작'
  if (a.type === 'review') return '오답노트 열기'
  if (a.type === 'external') return '자료 열기 ↗'
  if (a.type === 'vocab') return '단어 학습'
  return null
}

export function moduleLabel(t: PlanTask): string {
  const m = t.kind === 'vocab' ? 'B2 어휘' : t.module === 'both' ? 'Lesen·Hören' : t.module === 'lesen' ? 'Lesen' : 'Hören'
  return t.teil ? `${m} Teil ${t.teil}` : m
}

/** 합격자 사례 (전략 → 후기 인용) */
export function HowTo({ task }: { task: PlanTask }) {
  const examples = task.strategyIds.flatMap((id) => (STRATEGY_EXAMPLES[id] ?? []).map((e) => ({ ...e, sid: id })))
  const seen = new Set<string>()
  const picked = examples.filter((e) => (seen.has(e.text) ? false : (seen.add(e.text), true))).slice(0, 3)
  if (!picked.length) return null
  return (
    <div className="howto">
      <div className="howto-title">합격자들은 이렇게 했어요</div>
      <ul>
        {picked.map((e) => (
          <li key={e.caseId + e.text}>
            “{e.text}”
            <div className="who">
              {STRATEGY_PLAIN[e.sid]} · <RefButton type="case" id={e.caseId} label="후기 원문 보기" />
            </div>
          </li>
        ))}
      </ul>
      <div className="why-text"><b>지금 이걸 하는 이유</b> · {task.reason}</div>
    </div>
  )
}

export function TaskCard({ task, dayTasks, isNext = false }: { task: PlanTask; dayTasks: PlanTask[]; isNext?: boolean; compact?: boolean }) {
  const state = useAppState()
  const log = state.tasks[task.id]
  const done = !!log?.done
  const showEvidence = useShowEvidence()
  const [open, setOpen] = useState(false)
  const [openLog, setOpenLog] = useState(false)

  const auto = task.action.type === 'vocab'
  const toggle = () => {
    if (auto) return
    saveSnapshot(task.date, dayTasks)
    setTask(task.id, { title: task.title, done: !done, doneAt: !done ? new Date().toISOString() : undefined, minutes: log?.minutes ?? task.minutes })
    if (!done) setOpenLog(true)
  }
  const label = startLabel(task)

  return (
    <div className={`task${done ? ' done' : ''}${isNext && !done ? ' next' : ''}`} data-task-id={task.id}>
      <button className={`check${done ? ' on' : ''}${auto ? ' auto' : ''}`} onClick={toggle} aria-label={auto ? '오늘의 단어를 모두 학습하면 자동으로 완료돼요' : done ? '완료 취소' : '완료로 표시'} title={auto ? '오늘의 단어를 모두 학습하면 자동으로 완료돼요' : undefined} aria-pressed={done}>
        {done && <CheckIcon />}
      </button>
      <div>
        <div className="task-title">{task.title}</div>
        <div className="task-meta">
          <span>{moduleLabel(task)}</span>
          <span>·</span>
          <button className="task-toggle" onClick={() => setOpen((x) => !x)} aria-expanded={open}>
            {open ? '접기 ▴' : showEvidence ? '방법 · 합격자 사례 ▾' : '하는 방법 ▾'}
          </button>
        </div>
        {open && (
          <div className="task-body">
            <ol className="task-steps">
              {task.steps.map((s) => <li key={s}>{s}</li>)}
            </ol>
            {showEvidence && <HowTo task={task} />}
          </div>
        )}
        {(openLog || log?.result) && (
          <div className="task-log">
            <label className="muted" htmlFor={`m-${task.id}`}>걸린 시간(분)</label>
            <input id={`m-${task.id}`} type="number" min={0} value={log?.minutes ?? task.minutes} onChange={(e) => setTask(task.id, { minutes: Number(e.target.value) })} />
            <label className="muted" htmlFor={`r-${task.id}`}>메모</label>
            <input id={`r-${task.id}`} type="text" placeholder="예: 4/6, 연결어 놓침" value={log?.result ?? ''} onChange={(e) => setTask(task.id, { result: e.target.value })} />
          </div>
        )}
      </div>
      <div className="task-side">
        <span className="task-min">{task.minutes}분</span>
        {label && !done && (
          <button className={`btn sm ${isNext ? 'primary' : ''}`} onClick={() => startTask(task, dayTasks)}>{label}</button>
        )}
      </div>
    </div>
  )
}

function groupKey(t: PlanTask): string {
  if (t.action.type === 'vocab') return 'B2 어휘'
  if (t.id.includes(':diag:')) return '실력 확인'
  if (t.kind === 'mock' || t.id.endsWith(':mockreview')) return '모의고사'
  if (t.kind === 'review') return '오답 복습'
  if (t.kind === 'rest') return '시험 전 마지막 확인'
  return moduleLabel(t)
}

/** 같은 Teil 과업을 묶어서 보여 주는 목록 */
export function TaskList({ tasks, nextId }: { tasks: PlanTask[]; nextId?: string }) {
  const state = useAppState()
  const groups: { key: string; items: PlanTask[] }[] = []
  for (const t of tasks) {
    const k = groupKey(t)
    const g = groups.find((x) => x.key === k)
    if (g) g.items.push(t)
    else groups.push({ key: k, items: [t] })
  }
  return (
    <div className="tasks">
      {groups.map((g) => {
        const done = g.items.filter((t) => state.tasks[t.id]?.done).length
        return (
          <div key={g.key}>
            <div className="task-group">
              <span>{g.key}</span>
              <span className="muted num">{done}/{g.items.length} · {g.items.reduce((s, t) => s + t.minutes, 0)}분</span>
            </div>
            {g.items.map((t) => <TaskCard key={t.id} task={t} dayTasks={tasks} isNext={t.id === nextId} />)}
          </div>
        )
      })}
    </div>
  )
}

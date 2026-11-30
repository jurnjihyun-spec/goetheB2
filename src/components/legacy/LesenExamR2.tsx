// Round 2 화면 보존본 (비교 연구 모드 버전 A·B 전용). 일반 화면은 ../LesenExam.tsx
import { useEffect, useMemo, useRef, useState } from 'react'
import type { LesenSet, Item } from '../../data/practice/types'
import { optionsFor } from '../../data/practice'
import { addAttempt, uid, setTask } from '../../lib/storage'
import { navigate } from '../../lib/router'
import { logEvent } from '../../lib/research'
import { highlight, CausePicker, ScoreHeader, VocabList } from '../ResultView'
import { LegacyExplanation as ItemExplanation } from './LegacyExplanation'
import { teilInfo } from '../../data/official'

function fmt(sec: number) {
  const s = Math.max(0, sec)
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

function Passages({ set, submitted, current }: { set: LesenSet; submitted: boolean; current: Record<string, string | null> }) {
  const quotes = submitted ? set.items.flatMap((i) => i.evidence.map((e) => e.quote)) : []
  return (
    <div>
      <div className="instruction">{set.instruction}</div>
      {set.example && <p className="small muted" style={{ marginTop: -8 }}>{set.example}</p>}
      {set.passages.map((p) => (
        <div className="passage" key={p.id}>
          {(p.label || p.heading) && (
            <h4>
              {p.label && <span className="lab">{p.label}</span>}
              <span>{p.heading}</span>
            </h4>
          )}
          {p.paragraphs.map((para, i) => {
            // Teil 2 빈칸 [10] 표시
            if (set.teil === 2) {
              const parts = para.split(/\[(\d+)\]/)
              return (
                <p key={i}>
                  {parts.map((part, k) => {
                    if (k % 2 === 1) {
                      const item = set.items.find((it) => it.number === Number(part))
                      const v = item ? current[item.id] : null
                      return <span key={k} className={`gap${v ? ' filled' : ''}`}>{part}{v ? ` · ${v}` : ''}</span>
                    }
                    return <span key={k}>{highlight(part, quotes)}</span>
                  })}
                </p>
              )
            }
            return <p key={i}>{highlight(para, quotes)}</p>
          })}
        </div>
      ))}
    </div>
  )
}

function Question({ set, item, value, onChange, submitted }: { set: LesenSet; item: Item; value: string | null; onChange: (v: string) => void; submitted: boolean }) {
  const opts = optionsFor(set, item)
  const col = !!item.options
  const used = set.usedByExample ?? []
  return (
    <div className="q" id={`q-${item.id}`}>
      <div className="q-head">
        <span className="q-num">{item.number}</span>
        <span className="q-prompt">{item.prompt}</span>
      </div>
      <div className={`opts${col ? ' col' : ''}`} role="radiogroup" aria-label={`문항 ${item.number}`}>
        {opts.map((o) => {
          const isUsed = used.includes(o.key)
          let cls = 'opt'
          if (submitted) {
            if (o.key === item.answer) cls += ' right'
            else if (o.key === value) cls += ' wrong'
          } else if (o.key === value) cls += ' sel'
          if (isUsed) cls += ' used'
          return (
            <button key={o.key} role="radio" aria-checked={o.key === value} className={cls} disabled={submitted || isUsed} onClick={() => onChange(o.key)} title={isUsed ? '예시에서 사용됨' : undefined}>
              <span className="k">{o.key}</span>
              {col && <span className="de" style={{ fontSize: 14.5 }}>{o.text.replace(/^[a-h] – /, '')}</span>}
              {!col && set.teil === 1 && <span className="xs">{o.text}</span>}
            </button>
          )
        })}
      </div>
      {submitted && (
        <>
          <div className="verdict">
            {value === item.answer ? <span className="tag ok">정답</span> : value ? <span className="tag err">오답</span> : <span className="tag err">미응답</span>}
          </div>
          <ItemExplanation set={set} item={item} chosen={value} />
          {value !== item.answer && <CausePicker itemId={item.id} module="lesen" />}
        </>
      )}
    </div>
  )
}

export default function LesenExam({ sets, mode, taskId, title, totalMinutes }: { sets: LesenSet[]; mode: 'exam' | 'study'; taskId?: string; title: string; totalMinutes?: number }) {
  const limit = (totalMinutes ?? sets.reduce((s, x) => s + (teilInfo('lesen', x.teil).suggestedMinutes ?? 12), 0)) * 60
  const [answers, setAnswers] = useState<Record<string, string | null>>({})
  const [tab, setTab] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [submitted, setSubmitted] = useState(false)
  const [timeUp, setTimeUp] = useState(false)
  const started = useRef(Date.now())
  const allItems = useMemo(() => sets.flatMap((s) => s.items), [sets])
  const set = sets[tab]
  useEffect(() => { logEvent('set_start', { setId: sets.map((x) => x.id).join('+'), value: mode, detail: 'legacy' }) }, [sets, mode])

  useEffect(() => {
    if (submitted) return
    const t = setInterval(() => {
      const e = Math.floor((Date.now() - started.current) / 1000)
      setElapsed(e)
      if (mode === 'exam' && e >= limit) setTimeUp(true)
    }, 500)
    return () => clearInterval(t)
  }, [submitted, mode, limit])

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (!submitted && Object.keys(answers).length > 0) e.preventDefault()
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [submitted, answers])

  const answeredCount = allItems.filter((i) => answers[i.id]).length

  const submit = () => {
    const dur = Math.floor((Date.now() - started.current) / 1000)
    for (const s of sets) {
      const ans: Record<string, string | null> = {}
      for (const i of s.items) ans[i.id] = answers[i.id] ?? null
      const wrong = s.items.filter((i) => ans[i.id] !== i.answer).map((i) => i.id)
      addAttempt({
        id: uid(), setId: s.id, module: 'lesen', teil: s.teil, mode, date: new Date().toISOString(),
        durationSec: Math.round(dur * (s.items.length / allItems.length)), answers: ans, correct: s.items.length - wrong.length, total: s.items.length, wrongItemIds: wrong,
      })
    }
    if (taskId) {
      const correct = allItems.filter((i) => answers[i.id] === i.answer).length
      setTask(taskId, { title, done: true, doneAt: new Date().toISOString(), minutes: Math.max(1, Math.round(dur / 60)), result: `${title}: ${correct}/${allItems.length}` })
    }
    logEvent('submit', { setId: sets.map((x) => x.id).join('+'), value: `${allItems.filter((i) => answers[i.id] === i.answer).length}/${allItems.length}`, detail: `${dur}s · legacy` })
    setSubmitted(true)
    setElapsed(dur)
    window.scrollTo(0, 0)
  }

  const correct = allItems.filter((i) => answers[i.id] === i.answer).length
  const remaining = limit - elapsed

  return (
    <div className="focus">
      <div className="focus-bar">
        <div className="title">
          {title} <span className="tag" style={{ marginLeft: 6 }}>{mode === 'exam' ? '실전처럼' : '연습 모드'}</span>
        </div>
        <div className={`timer${mode === 'exam' && remaining < 120 && !submitted ? ' warn' : ''}`} aria-live="off">
          {submitted ? fmt(elapsed) : mode === 'exam' ? fmt(remaining) : fmt(elapsed)}
        </div>
        <div className="row right" style={{ justifyContent: 'flex-end' }}>
          {!submitted && <span className="small muted num">{answeredCount}/{allItems.length}</span>}
          {!submitted ? (
            <button className="btn primary sm" onClick={submit}>채점하기</button>
          ) : (
            <button className="btn sm" onClick={() => navigate('/practice')}>연습 목록</button>
          )}
          {!submitted && <button className="btn sm" onClick={() => { if (answeredCount === 0 || confirm('풀이를 중단할까요? 기록되지 않습니다.')) navigate('/practice') }}>나가기</button>}
        </div>
      </div>
      {sets.length > 1 && (
        <div className="row" style={{ padding: '10px 24px', borderBottom: '1px solid var(--rule)', gap: 6 }}>
          {sets.map((s, i) => {
            const n = s.items.filter((it) => answers[it.id]).length
            return (
              <button key={s.id} className={`chip ${i === tab ? 'on' : ''}`} onClick={() => { setTab(i); window.scrollTo(0, 0) }}>
                Teil {s.teil} <span className="num xs">({submitted ? `${s.items.filter((it) => answers[it.id] === it.answer).length}` : n}/{s.items.length})</span>
              </button>
            )
          })}
        </div>
      )}
      {timeUp && !submitted && (
        <div className="notice err" style={{ margin: '12px 24px 0' }}>
          시험 시간이 끝났습니다. 실제 시험에서는 여기서 멈춥니다. 지금 채점하면 현재까지의 답으로 기록됩니다.
        </div>
      )}
      {submitted && (
        <div style={{ padding: '24px 36px 0' }}>
          <ScoreHeader correct={correct} total={allItems.length} durationSec={elapsed} label={title} mode={mode} />
          <p className="small muted" style={{ marginTop: -8 }}>지문의 형광 표시는 정답 근거 문장입니다. 틀린 문항에는 오답 원인을 선택해 두세요. 다음 계획에 반영됩니다.</p>
        </div>
      )}
      <div className="focus-body">
        <div className="pane">
          <Passages set={set} submitted={submitted} current={answers} />
          {submitted && <VocabList set={set} />}
          <p className="disclaimer">machbar가 공식 모델테스트 형식을 참고해 자체 제작한 비공식 연습문제(AI 제작)입니다. Goethe-Institut 기출이 아니며 실제 시험과 난이도가 같다고 보장하지 않습니다.</p>
        </div>
        <div className="pane sticky-scroll">
          <div className="eyebrow" style={{ marginBottom: 6 }}>Lesen Teil {set.teil} · 문항 {set.items[0].number}–{set.items[set.items.length - 1].number}</div>
          {(set.teil === 2 || set.teil === 5) && set.sharedOptions && (
            <div className="explain" style={{ margin: '0 0 8px', background: 'transparent' }}>
              <div className="xs muted" style={{ marginBottom: 4 }}>{set.teil === 2 ? '문장 a–h (두 문장은 쓰이지 않음)' : '제목 a–h (a는 예시, 네 개는 쓰이지 않음)'}</div>
              {set.sharedOptions.map((o) => {
                const usedBy = set.items.find((it) => answers[it.id] === o.key)
                return (
                  <div key={o.key} className="de" style={{ display: 'grid', gridTemplateColumns: '22px 1fr auto', gap: 6, padding: '3px 0', opacity: set.usedByExample?.includes(o.key) ? 0.45 : 1 }}>
                    <b style={{ fontFamily: 'var(--sans)' }}>{o.key}</b><span>{o.text}</span>
                    <span className="xs muted num">{usedBy ? `→ ${usedBy.number}` : ''}</span>
                  </div>
                )
              })}
            </div>
          )}
          {set.items.map((it) => (
            <Question key={it.id} set={set} item={it} value={answers[it.id] ?? null} submitted={submitted}
              onChange={(v) => { if (timeUp) return; const prev = answers[it.id]; if (prev === v) return; setAnswers((a) => ({ ...a, [it.id]: v })); logEvent(prev ? 'answer_change' : 'option_select', { setId: set.id, itemId: it.id, value: v, detail: prev ?? undefined }) }} />
          ))}
          {!submitted && sets.length > 1 && tab < sets.length - 1 && (
            <button className="btn" style={{ marginTop: 16 }} onClick={() => { setTab(tab + 1); window.scrollTo(0, 0) }}>다음 Teil →</button>
          )}
          {!submitted && (sets.length === 1 || tab === sets.length - 1) && (
            <button className="btn primary" style={{ marginTop: 16 }} onClick={submit}>채점하기</button>
          )}
        </div>
      </div>
    </div>
  )
}

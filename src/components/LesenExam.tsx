// Lesen 풀이 화면 (Round 3)
// - 실전 모드: 시작 화면 → 시간 제한 → Teil 탭 · 문항 번호판(미응답 표시) · 글자 크기 → 제출 확인 → 시간 종료 시 자동 제출
//   시험 중에는 정답·해설·단어 조회를 보여 주지 않는다.
// - 학습 모드: 시간 제한 없음, 문항별 "정답 확인", 본문 단어 조회·단어장 저장
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { LesenSet, Item } from '../data/practice/types'
import { optionsFor } from '../data/practice'
import { addAttempt, uid, setTask } from '../lib/storage'
import { navigate } from '../lib/router'
import { ItemExplanation, CausePicker, ScoreHeader, VocabList, BulkSaveWrong } from './ResultView'
import { RichText, WordPopover, buildMatcher, lookupLemmas, LookupBar, countMatches, useLookupToggle } from './Words'
import { teilInfo } from '../data/official'
import { logEvent } from '../lib/research'
import GradeMark, { gradeOf } from './GradeMark'

function fmt(sec: number) {
  const s = Math.max(0, sec)
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

type Phase = 'intro' | 'running' | 'done'

function Passages({ set, reveal, current, lookupOn }: { set: LesenSet; reveal: string[]; current: Record<string, string | null>; lookupOn: boolean }) {
  const [on, setOn] = useLookupToggle()
  const full = useMemo(() => (lookupOn ? buildMatcher(lookupLemmas(set.items)) : null), [lookupOn, set])
  const matcher = on ? full : null
  const count = useMemo(() => countMatches(set.passages.flatMap((p) => p.paragraphs), full), [full, set])
  const ctx = { setId: set.id, teil: set.teil, module: 'lesen' as const }
  return (
    <div>
      {lookupOn ? <LookupBar state="ready" count={count} on={on} onToggle={setOn} /> : <LookupBar state="exam" />}
      <div className="instruction de">{set.instruction}</div>
      {set.example && <p className="small muted" style={{ marginTop: -8 }}>{set.example}</p>}
      {set.passages.map((p) => (
        <div className="passage" key={p.id}>
          {set.teil === 5 ? (
            <h4 className="para-head">
              <span>{p.label}</span>
              {(() => {
                // 단락 제목 칸: 예시는 채워져 있고, 문항은 고른 제목이 들어간다
                const item = set.items.find((it) => it.prompt === p.label)
                const key = item ? current[item.id] : set.usedByExample?.[0]
                const text = set.sharedOptions?.find((o) => o.key === key)?.text
                return <span className={`head-slot${key ? ' filled' : ''}${item ? '' : ' example'}`}>{key ? `${key}  ${text}` : `${item?.number} 제목을 고르세요`}</span>
              })()}
            </h4>
          ) : (p.label || p.heading) && (
            <h4>
              {p.label && <span className="lab">{p.label}</span>}
              <span>{p.heading}</span>
            </h4>
          )}
          {p.paragraphs.map((para, i) => {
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
                    return <RichText key={k} text={part} quotes={reveal} matcher={matcher} ctx={ctx} />
                  })}
                </p>
              )
            }
            return <p key={i}><RichText text={para} quotes={reveal} matcher={matcher} ctx={ctx} /></p>
          })}
        </div>
      ))}
    </div>
  )
}

function Question({ set, item, value, onChange, showAnswer, onCheck, mode }: {
  set: LesenSet; item: Item; value: string | null; onChange: (v: string) => void; showAnswer: boolean; onCheck?: () => void; mode: 'exam' | 'study'
}) {
  const used = set.usedByExample ?? []
  // Teil 5: 예시로 쓰인 제목은 빼고, 제목 전체를 선택지로 보여 준다
  const opts = set.teil === 5 ? optionsFor(set, item).filter((o) => !used.includes(o.key)) : optionsFor(set, item)
  const col = !!item.options || set.teil === 5
  return (
    <div className="q" id={`q-${item.id}`}>
      <div className="q-head">
        <span className="q-num"><GradeMark n={item.number} grade={showAnswer ? gradeOf(value, item.answer) : null} /></span>
        <span className="q-prompt de">{set.teil === 5 ? `${item.prompt}에 맞는 제목` : item.prompt}</span>
      </div>
      <div className={`opts${col ? ' col' : ''}`} role="radiogroup" aria-label={`문항 ${item.number}`}>
        {opts.map((o) => {
          const isUsed = used.includes(o.key)
          let cls = 'opt'
          if (showAnswer) {
            if (o.key === item.answer) cls += ' right'
            else if (o.key === value) cls += ' wrong'
          } else if (o.key === value) cls += ' sel'
          if (isUsed) cls += ' used'
          return (
            <button key={o.key} role="radio" aria-checked={o.key === value} className={cls} disabled={showAnswer || isUsed} onClick={() => onChange(o.key)} title={isUsed ? '예시에서 사용됨' : undefined}>
              <span className="k">{o.key}</span>
              {col && <span className="de">{o.text.replace(/^[a-h] – /, '')}</span>}
              {!col && set.teil === 1 && <span className="xs">{o.text}</span>}
            </button>
          )
        })}
      </div>
      {mode === 'study' && !showAnswer && onCheck && (
        <button className="btn xs ghost" style={{ marginTop: 8, marginLeft: 42 }} disabled={!value} onClick={onCheck}>정답 확인</button>
      )}
      {showAnswer && (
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
  const [phase, setPhase] = useState<Phase>(mode === 'exam' ? 'intro' : 'running')
  const [answers, setAnswers] = useState<Record<string, string | null>>({})
  const [checked, setChecked] = useState<Record<string, boolean>>({})
  const [tab, setTab] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [autoSubmitted, setAutoSubmitted] = useState(false)
  const [fs, setFs] = useState(1)
  const started = useRef(Date.now())
  const allItems = useMemo(() => sets.flatMap((s) => s.items), [sets])
  const set = sets[tab]
  const submitted = phase === 'done'

  useEffect(() => { if (phase === 'running') logEvent('set_start', { setId: sets.map((s) => s.id).join('+'), value: mode }) }, [phase, sets, mode])

  const answeredCount = allItems.filter((i) => answers[i.id]).length

  const submit = useCallback((auto = false) => {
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
    logEvent('submit', { setId: sets.map((s) => s.id).join('+'), value: `${allItems.filter((i) => answers[i.id] === i.answer).length}/${allItems.length}`, detail: auto ? 'time-up' : `${dur}s` })
    setAutoSubmitted(auto)
    setConfirmOpen(false)
    setPhase('done')
    setElapsed(dur)
    window.scrollTo(0, 0)
  }, [answers, sets, allItems, mode, taskId, title])

  useEffect(() => {
    if (phase !== 'running') return
    const t = setInterval(() => {
      const e = Math.floor((Date.now() - started.current) / 1000)
      setElapsed(e)
      if (mode === 'exam' && e >= limit) submit(true)
    }, 500)
    return () => clearInterval(t)
  }, [phase, mode, limit, submit])

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (phase === 'running' && Object.keys(answers).length > 0) e.preventDefault() }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [phase, answers])

  const choose = (it: Item, v: string) => {
    const prev = answers[it.id]
    if (prev === v) return
    setAnswers((a) => ({ ...a, [it.id]: v }))
    logEvent(prev ? 'answer_change' : 'option_select', { setId: set.id, itemId: it.id, value: v, detail: prev ?? undefined })
  }

  const goItem = (it: Item) => {
    const si = sets.findIndex((s) => s.items.includes(it))
    if (si !== tab) { setTab(si); logEvent('teil_switch', { setId: sets[si].id }) }
    setTimeout(() => document.getElementById(`q-${it.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 30)
  }

  const correct = allItems.filter((i) => answers[i.id] === i.answer).length
  const remaining = limit - elapsed
  const open = allItems.length - answeredCount

  if (phase === 'intro') {
    return (
      <div className="focus cbt">
        <div className="focus-bar"><div className="title">{title}</div><div /><div className="row right"><button className="btn sm" onClick={() => navigate('/practice')}>나가기</button></div></div>
        <div className="cbt-intro">
          <div className="eyebrow">실전 모드 · Lesen</div>
          <h2>{title}</h2>
          <table className="table" style={{ maxWidth: 520 }}>
            <tbody>
              <tr><td className="muted">시험 시간</td><td><b className="num">{Math.round(limit / 60)}분</b> (시작을 누르면 바로 시작)</td></tr>
              <tr><td className="muted">구성</td><td>{sets.map((s) => `Teil ${s.teil} (${s.items.length})`).join(' · ')} · 총 {allItems.length}문항</td></tr>
            </tbody>
          </table>
          <ul className="small" style={{ lineHeight: 1.8 }}>
            <li>위쪽 탭과 번호판으로 Teil·문항을 자유롭게 오갈 수 있습니다. 빈 칸은 아직 답하지 않은 문항입니다.</li>
            <li>시험 중에는 정답·해설·단어 뜻을 볼 수 없습니다. 제출 후 한꺼번에 확인합니다.</li>
            <li>남은 시간이 5분이 되면 타이머 색이 바뀌고, 시간이 끝나면 그때까지의 답으로 자동 제출됩니다.</li>
            <li>글자 크기는 화면 오른쪽 위 <b>가 / 가+</b>로 바꿀 수 있습니다.</li>
          </ul>
          <p className="xs muted">화면 구성은 공식 디지털 시험 안내에서 확인한 기능(남은 시간, 진행 상황, 미응답 표시, 글자 크기)을 참고해 machbar가 만든 연습 화면입니다. 실제 시험 화면과 같지 않습니다.</p>
          <button className="btn primary" onClick={() => { started.current = Date.now(); setPhase('running') }}>시작</button>
        </div>
      </div>
    )
  }

  return (
    <div className={`focus cbt fs-${fs}`}>
      <div className="focus-bar">
        <div className="title">
          {title} <span className="tag" style={{ marginLeft: 6 }}>{mode === 'exam' ? '실전 모드' : '학습 모드'}</span>
        </div>
        <div className={`timer${mode === 'exam' && remaining < 300 && !submitted ? ' warn' : ''}`} aria-live="off" title={mode === 'exam' ? '남은 시간' : '걸린 시간'}>
          {submitted ? fmt(elapsed) : mode === 'exam' ? fmt(remaining) : fmt(elapsed)}
        </div>
        <div className="row right" style={{ justifyContent: 'flex-end' }}>
          <div className="fs-ctrl" role="group" aria-label="글자 크기">
            <button className={fs === 0 ? 'on' : ''} onClick={() => setFs(0)}>가</button>
            <button className={fs === 1 ? 'on' : ''} onClick={() => setFs(1)}>가</button>
            <button className={fs === 2 ? 'on' : ''} onClick={() => setFs(2)}>가+</button>
          </div>
          {!submitted && <span className="small muted num">응답 {answeredCount}/{allItems.length}</span>}
          {!submitted ? (
            <button className="btn primary sm" onClick={() => setConfirmOpen(true)}>{mode === 'exam' ? '제출' : '채점하기'}</button>
          ) : (
            <button className="btn sm" onClick={() => navigate('/practice')}>연습 목록</button>
          )}
          {!submitted && <button className="btn sm" onClick={() => { if (answeredCount === 0 || confirm('풀이를 중단할까요? 기록되지 않습니다.')) navigate('/practice') }}>나가기</button>}
        </div>
      </div>

      <div className="cbt-nav">
        {sets.length > 1 && (
          <div className="row" style={{ gap: 6 }}>
            {sets.map((s, i) => {
              const n = s.items.filter((it) => answers[it.id]).length
              return (
                <button key={s.id} className={`chip ${i === tab ? 'on' : ''}`} onClick={() => { setTab(i); window.scrollTo(0, 0); logEvent('teil_switch', { setId: s.id }) }}>
                  Teil {s.teil} <span className="num xs">({submitted ? s.items.filter((it) => answers[it.id] === it.answer).length : n}/{s.items.length})</span>
                </button>
              )
            })}
          </div>
        )}
        <div className="qgrid" aria-label="문항 번호판">
          {allItems.map((it) => {
            const inTab = set.items.includes(it)
            let cls = 'qcell'
            if (submitted) cls += answers[it.id] === it.answer ? ' ok' : ' bad'
            else if (answers[it.id]) cls += ' done'
            if (inTab) cls += ' cur'
            return <button key={it.id} className={cls} onClick={() => goItem(it)} title={answers[it.id] ? '응답함' : '미응답'}>{submitted ? <GradeMark size="sm" n={it.number} grade={answers[it.id] === it.answer ? 'right' : 'wrong'} /> : it.number}</button>
          })}
          {!submitted && <span className="xs muted" style={{ marginLeft: 8 }}>미응답 {open}</span>}
        </div>
      </div>

      {submitted && (
        <div style={{ padding: '24px 36px 0' }}>
          {autoSubmitted && <div className="notice err" style={{ marginBottom: 12 }}>시험 시간이 끝나 그때까지의 답으로 자동 제출되었습니다.</div>}
          <ScoreHeader correct={correct} total={allItems.length} durationSec={elapsed} label={title} mode={mode} />
          <p className="small muted" style={{ marginTop: -8 }}>지문의 노란 형광은 정답 근거 문장, 초록 밑줄 단어는 눌러서 뜻을 보고 단어장에 저장할 수 있는 단어입니다. 해설의 ①② 번호는 지문 표현과 문항 표현의 대응입니다.</p>
          <BulkSaveWrong sets={sets} answers={answers} />
        </div>
      )}
      <div className="focus-body">
        <div className="pane">
          <Passages set={set} current={answers} lookupOn={mode === 'study' || submitted}
            reveal={set.items.filter((i) => submitted || checked[i.id]).flatMap((i) => i.evidence.map((e) => e.quote))} />
          {submitted && <VocabList set={set} />}
          <p className="disclaimer">machbar가 공식 모델테스트 형식을 참고해 자체 제작한 비공식 연습문제(AI 제작)입니다. Goethe-Institut 기출이 아니며 실제 시험과 난이도가 같다고 보장하지 않습니다.{set.quality === 'round3-reviewed' && ' 세트 B는 CEFR B2 기준과 공식 모델테스트 형식을 바탕으로 다시 만들고 별도 AI 검토를 거친 문항입니다(전문가 검토 아님).'}</p>
        </div>
        <div className="pane sticky-scroll">
          <div className="eyebrow" style={{ marginBottom: 6 }}>Lesen Teil {set.teil} · 문항 {set.items[0].number}–{set.items[set.items.length - 1].number}</div>
          {set.teil === 5 && <div className="xs muted" style={{ marginBottom: 8 }}>제목 a는 예시(§ 0)에 쓰였고, 나머지 7개 중 4개는 쓰이지 않습니다.</div>}
          {set.teil === 2 && set.sharedOptions && (
            <div className="explain" style={{ margin: '0 0 8px', background: 'transparent' }}>
              <div className="xs muted" style={{ marginBottom: 4 }}>{set.teil === 2 ? '문장 a–h (두 문장은 쓰이지 않음)' : '제목 a–h (a는 예시, 네 개는 쓰이지 않음)'}</div>
              {set.sharedOptions.map((o) => {
                const usedBy = set.items.find((it) => answers[it.id] === o.key)
                return (
                  <div key={o.key} className="de shared-opt" style={{ opacity: set.usedByExample?.includes(o.key) ? 0.45 : 1 }}>
                    <b style={{ fontFamily: 'var(--sans)' }}>{o.key}</b><span>{o.text}</span>
                    <span className="xs muted num">{usedBy ? `→ ${usedBy.number}` : ''}</span>
                  </div>
                )
              })}
            </div>
          )}
          {set.items.map((it) => (
            <Question key={it.id} set={set} item={it} value={answers[it.id] ?? null} mode={mode}
              showAnswer={submitted || !!checked[it.id]}
              onCheck={() => { setChecked((c) => ({ ...c, [it.id]: true })); logEvent('explanation_open', { setId: set.id, itemId: it.id, detail: 'study-check' }) }}
              onChange={(v) => choose(it, v)} />
          ))}
          {!submitted && sets.length > 1 && tab < sets.length - 1 && (
            <button className="btn" style={{ marginTop: 16 }} onClick={() => { setTab(tab + 1); window.scrollTo(0, 0) }}>다음 Teil →</button>
          )}
          {!submitted && (sets.length === 1 || tab === sets.length - 1) && (
            <button className="btn primary" style={{ marginTop: 16 }} onClick={() => setConfirmOpen(true)}>{mode === 'exam' ? '제출' : '채점하기'}</button>
          )}
        </div>
      </div>

      {confirmOpen && (
        <div className="modal-back" role="dialog" aria-modal="true" aria-label="제출 확인">
          <div className="modal">
            <h3 style={{ marginTop: 0 }}>{mode === 'exam' ? '제출할까요?' : '채점할까요?'}</h3>
            <p>응답 <b className="num">{answeredCount}</b> / {allItems.length}{open > 0 && <> · <b style={{ color: 'var(--err)' }}>미응답 {open}문항</b></>}</p>
            {open > 0 && (
              <div className="qgrid" style={{ marginBottom: 12 }}>
                {allItems.filter((i) => !answers[i.id]).map((it) => <button key={it.id} className="qcell" onClick={() => { setConfirmOpen(false); goItem(it) }}>{it.number}</button>)}
              </div>
            )}
            <p className="small muted">제출하면 답을 바꿀 수 없고, 정답과 해설이 열립니다.</p>
            <div className="row" style={{ gap: 8, justifyContent: 'flex-end' }}>
              <button className="btn" onClick={() => setConfirmOpen(false)}>계속 풀기</button>
              <button className="btn primary" onClick={() => submit(false)}>{mode === 'exam' ? '제출' : '채점하기'}</button>
            </div>
          </div>
        </div>
      )}
      <WordPopover />
    </div>
  )
}

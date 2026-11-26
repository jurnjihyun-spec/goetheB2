import { Fragment, type ReactNode } from 'react'
import type { PracticeSet, Item, HoerenSet } from '../data/practice/types'
import { optionsFor } from '../data/practice'
import { useAppState, updateWrongNote } from '../lib/storage'
import { CAUSES } from '../lib/planner'
import { toPoints } from '../data/official'
import { navigate } from '../lib/router'

export function highlight(text: string, quotes: string[]): ReactNode {
  const qs = quotes.filter((q) => q && text.includes(q))
  if (!qs.length) return text
  const ranges: [number, number][] = []
  for (const q of qs) {
    const i = text.indexOf(q)
    ranges.push([i, i + q.length])
  }
  ranges.sort((a, b) => a[0] - b[0])
  const out: ReactNode[] = []
  let pos = 0
  ranges.forEach(([s, e], k) => {
    if (s < pos) return
    out.push(text.slice(pos, s))
    out.push(<mark key={k}>{text.slice(s, e)}</mark>)
    pos = e
  })
  out.push(text.slice(pos))
  return out
}

export function ItemExplanation({ set, item, chosen }: { set: PracticeSet; item: Item; chosen: string | null | undefined }) {
  const opts = optionsFor(set, item)
  const optText = (k: string) => opts.find((o) => o.key === k)?.text ?? k
  const wrongReason = chosen && chosen !== item.answer ? item.distractors?.[chosen] : undefined
  return (
    <div className="explain">
      <div><b>정답 {item.answer.toUpperCase()}</b> — <span className="de">{optText(item.answer)}</span></div>
      <div style={{ marginTop: 6 }}>{item.explanation}</div>
      <div className="xs muted" style={{ marginTop: 8 }}>근거 문장</div>
      {item.evidence.map((ev) => (
        <div key={ev.quote} className="de" style={{ borderLeft: '2px solid var(--mustard)', paddingLeft: 8, margin: '4px 0' }}>„{ev.quote}"</div>
      ))}
      {chosen && chosen !== item.answer && (
        <div style={{ marginTop: 8 }}>
          <b style={{ color: 'var(--err)' }}>내 답 {chosen.toUpperCase()}</b>{' '}
          {wrongReason ? `— ${wrongReason}` : '— 지문에 이 선택지를 뒷받침하는 문장이 없습니다. 위 근거 문장과 비교해 보세요.'}
        </div>
      )}
      {item.distractors && Object.keys(item.distractors).filter((k) => k !== chosen).length > 0 && (
        <details style={{ marginTop: 8 }}>
          <summary className="small" style={{ cursor: 'pointer' }}>다른 오답 선택지가 틀린 이유</summary>
          <ul className="small" style={{ paddingLeft: 18, margin: '4px 0' }}>
            {Object.entries(item.distractors).filter(([k]) => k !== chosen).map(([k, v]) => <li key={k}><b>{k.toUpperCase()}</b> {v}</li>)}
          </ul>
        </details>
      )}
      {item.paraphrases && item.paraphrases.length > 0 && (
        <div style={{ marginTop: 8 }}>
          <div className="xs muted">바꿔 말하기 (지문 → 문항)</div>
          {item.paraphrases.map(([a, b]) => (
            <div key={a} className="para"><span className="de">{a}</span><span className="muted">→</span><span className="de">{b}</span></div>
          ))}
        </div>
      )}
    </div>
  )
}

export function CausePicker({ itemId, module }: { itemId: string; module: 'lesen' | 'hoeren' }) {
  const { wrongNotes } = useAppState()
  const note = wrongNotes[itemId]
  if (!note) return null
  return (
    <div style={{ margin: '10px 0 0 42px' }} className="cause-picker">
      <div className="xs muted">오답 원인 (스스로 판단해 선택 · 계획 조정에 사용)</div>
      <div className="chips" style={{ marginTop: 4 }}>
        {CAUSES[module].map((c) => (
          <button key={c} className={`chip ${note.causes.includes(c) ? 'on' : ''}`} style={{ fontSize: 12.5, padding: '2px 8px' }}
            onClick={() => updateWrongNote(itemId, { causes: note.causes.includes(c) ? note.causes.filter((x) => x !== c) : [...note.causes, c] })}>
            {c}
          </button>
        ))}
      </div>
    </div>
  )
}

export function ScoreHeader({ correct, total, durationSec, label, mode }: { correct: number; total: number; durationSec: number; label: string; mode: 'exam' | 'study' }) {
  const pct = total ? correct / total : 0
  return (
    <div className="result-head">
      <div className="big-score num">{correct}<small>/{total}</small></div>
      <div>
        <div className="eyebrow">{label} · {mode === 'exam' ? '실전 모드' : '학습 모드'} · 풀이 시간 {Math.floor(durationSec / 60)}분 {durationSec % 60}초</div>
        <div style={{ marginTop: 6 }}>
          정답률 <b className="num">{Math.round(pct * 100)}%</b>
          {total === 30 && <> · 환산 <b className="num">{toPoints(correct)}</b>점 (합격 60점)</>}
        </div>
        <div className="row" style={{ marginTop: 10 }}>
          <button className="btn sm" onClick={() => navigate('/review')}>오답노트로</button>
          <button className="btn sm" onClick={() => navigate('/')}>오늘의 학습으로</button>
        </div>
      </div>
    </div>
  )
}

export function VocabList({ set }: { set: PracticeSet }) {
  return (
    <details className="why" style={{ marginTop: 20 }}>
      <summary>주요 어휘 {set.vocab.length}개</summary>
      <table className="table" style={{ marginTop: 6 }}>
        <tbody>
          {set.vocab.map((v) => (
            <tr key={v.de}><td className="de" style={{ width: '45%' }}>{v.de}</td><td className="small">{v.ko}</td></tr>
          ))}
        </tbody>
      </table>
    </details>
  )
}

export function ScriptView({ set, highlightQuotes, onPlaySegment, current }: { set: HoerenSet; highlightQuotes: string[]; onPlaySegment?: (trackId: string, i: number) => void; current?: { trackId: string; index: number } | null }) {
  return (
    <div>
      {set.tracks.map((t) => (
        <div key={t.id} style={{ marginBottom: 18 }}>
          <div className="eyebrow">{t.label} — {t.situation}</div>
          {t.segments.map((s, i) => {
            const sp = set.speakers.find((x) => x.id === s.speaker)
            const now = current?.trackId === t.id && current.index === i
            return (
              <Fragment key={i}>
                <div className={`script-line${now ? ' now' : ''}`}>
                  <span className="who">{sp?.name}</span>
                  <span>{highlight(s.text, highlightQuotes)}</span>
                  {onPlaySegment && <button className="btn sm" onClick={() => onPlaySegment(t.id, i)} aria-label={`${i + 1}번 구간 재생`}>▶</button>}
                </div>
              </Fragment>
            )
          })}
        </div>
      ))}
    </div>
  )
}

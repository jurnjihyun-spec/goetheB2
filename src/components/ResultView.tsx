import { Fragment, useState, type ReactNode } from 'react'
import { useNotebook, saveWords, savePara } from '../lib/notebook'
import { lookup } from '../data/lexicon'
import { logEvent } from '../lib/research'
import { RichText, type Matcher } from './Words'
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

export const PARA_TYPE: Record<string, string> = { A: '동의어', B: '구조 변환', C: '명사↔동사', D: '요약·일반화', E: '논리 관계' }
export const DISTRACTOR_TYPE: Record<string, string> = {
  partial: '부분 정보', cause: '원인·결과 뒤바꿈', polarity: '긍정·부정 반전', condition: '조건 바꿈', time: '시점 혼동', subject: '주체 혼동',
  scope: '범위 확대·축소', opinion: '의견 혼동', lookalike: '비슷한 말·다른 뜻', 'true-not-answer': '사실이지만 답 아님', unmentioned: '지문에 없음',
}
const CIRCLED = ['①', '②', '③', '④', '⑤', '⑥']

/** 문장 안에서 phrases[i]가 나오는 곳에 번호 표시 (생략 부호 … 로 나뉜 조각도 찾음) */
function markPairs(text: string, phrases: string[], cls: string): ReactNode {
  const ranges: [number, number, number][] = []
  phrases.forEach((ph, n) => {
    for (const part of ph.split(/…|\[|\]/).map((x) => x.trim()).filter((x) => x.length > 2)) {
      const i = text.indexOf(part)
      if (i >= 0 && !ranges.some(([s, e]) => i < e && i + part.length > s)) ranges.push([i, i + part.length, n])
    }
  })
  ranges.sort((a, b) => a[0] - b[0])
  const out: ReactNode[] = []
  let pos = 0
  ranges.forEach(([s, e, n], k) => {
    out.push(text.slice(pos, s))
    out.push(<span key={k} className={cls}><sup>{CIRCLED[n]}</sup>{text.slice(s, e)}</span>)
    pos = e
  })
  out.push(text.slice(pos))
  return out
}

export function ItemExplanation({ set, item, chosen }: { set: PracticeSet; item: Item; chosen: string | null | undefined }) {
  const opts = optionsFor(set, item)
  const optText = (k: string) => opts.find((o) => o.key === k)?.text ?? k
  const nb = useNotebook()
  const d = item.detail
  if (!d) return <LegacyLikeExplanation set={set} item={item} chosen={chosen} />
  const isRF = opts.length === 2 && opts[0].key === 'r'
  const isWhoSays = (set.module === 'lesen' && set.teil === 1) || (set.module === 'hoeren' && set.teil === 3)
  const answerText = isRF || isWhoSays || (set.module === 'lesen' && set.teil === 4) ? item.prompt : set.module === 'lesen' && [2, 5].includes(set.teil) ? optText(item.answer) : `${item.prompt.replace(/…\s*$|:\s*$/, '').trim()} ${optText(item.answer)}`
  const fromList = d.paraphrase.map((p) => p.from)
  const toList = d.paraphrase.map((p) => p.to)
  const ctxBase = { setId: set.id, teil: set.teil, module: set.module, itemId: item.id }
  const ctxSentence = item.evidence.map((e) => e.quote).join(' … ')
  const wrongKeys = Object.keys(d.distractors)
  return (
    <div className="explain x2">
      <div className="x2-row">
        <div className="x2-lab">정답</div>
        <div>
          <b>{isRF ? (item.answer === 'r' ? 'Richtig' : 'Falsch') : `${item.answer.toUpperCase()} · `}</b>{!isRF && <span className="de">{optText(item.answer)}</span>}
          <div className="small sub" style={{ marginTop: 2 }}>{d.answerKo}</div>
        </div>
      </div>
      <div className="x2-row">
        <div className="x2-lab">근거</div>
        <div>
          {item.evidence.map((ev) => <div key={ev.quote} className="de ev-quote">„{markPairs(ev.quote, fromList, 'pp-from')}"</div>)}
          <div className="small sub" style={{ marginTop: 4 }}>{d.evidenceKo}</div>
        </div>
      </div>
      <div className="x2-row">
        <div className="x2-lab">문항</div>
        <div className="de">{markPairs(answerText, toList, 'pp-to')}</div>
      </div>
      <div className="x2-row">
        <div className="x2-lab">바꿔 말하기</div>
        <div>
          {d.paraphrase.map((p, i) => (
            <div key={i} className="pp-line">
              <span className="pp-n">{CIRCLED[i]}</span>
              <div>
                <span className="de pp-a">{p.from}</span> <span className="muted">→</span> <span className="de pp-b">{p.to}</span>
                <span className="pp-types">{p.type.map((t) => <span key={t} className="ptype" title={PARA_TYPE[t]}>{t} {PARA_TYPE[t]}</span>)}</span>
                <div className="xs sub">{p.note}</div>
              </div>
              <button className="btn xs ghost pp-save" disabled={!!nb.paras[`${p.from}→${p.to}`]}
                onClick={() => { savePara({ from: p.from, to: p.to, types: p.type, note: p.note, setId: set.id, itemId: item.id }); logEvent('para_save', { setId: set.id, itemId: item.id, value: p.from }) }}>
                {nb.paras[`${p.from}→${p.to}`] ? '저장됨' : '+ 노트'}
              </button>
            </div>
          ))}
        </div>
      </div>
      <div className="small" style={{ marginTop: 6 }}>{item.explanation}</div>
      <VocabSaver keyVocab={d.keyVocab} ctx={{ ...ctxBase, sentence: ctxSentence, ko: d.evidenceKo }} fromWrong={!!chosen && chosen !== item.answer} />
      <details className="x2-more" onToggle={(e) => (e.currentTarget as HTMLDetailsElement).open && logEvent('explanation_open', { setId: set.id, itemId: item.id })} open={!!chosen && chosen !== item.answer}>
        <summary>오답 {wrongKeys.length}개가 틀린 이유{d.confusables?.length ? ' · 헷갈리는 말' : ''}</summary>
        <div className="x2-row" style={{ marginTop: 8 }}>
          <div className="x2-lab">오답</div>
          <div>
            {wrongKeys.map((k) => (
              <div key={k} className={`dis-line${k === chosen ? ' mine' : ''}`}>
                <b>{isRF ? (k === 'r' ? 'Richtig' : 'Falsch') : k.toUpperCase()}</b>
                {!isRF && !isWhoSays && set.teil !== 4 && set.teil !== 5 && <span className="de xs muted"> {optText(k)}</span>}
                {isWhoSays && <span className="xs muted"> {optText(k)}</span>}
                <span className="dtype">{DISTRACTOR_TYPE[d.distractors[k].type]}</span>
                {k === chosen && <span className="tag err" style={{ marginLeft: 4 }}>내 답</span>}
                <div className="small">{d.distractors[k].reason}</div>
              </div>
            ))}
          </div>
        </div>
        {d.confusables && d.confusables.length > 0 && (
          <div className="x2-row">
            <div className="x2-lab">헷갈리는 말</div>
            <div>{d.confusables.map((c) => <div key={c.words.join()} className="small"><span className="de b">{c.words.join(' / ')}</span> <span className="sub">{c.note}</span></div>)}</div>
          </div>
        )}
      </details>
    </div>
  )
}

/** 핵심 어휘: 단어마다 "단어장에 저장" 버튼, 여러 개 골라 한 번에 저장, 저장 후 단어장 바로가기 */
function VocabSaver({ keyVocab, ctx, fromWrong }: { keyVocab: string[]; ctx: { setId: string; teil: number; module: 'lesen' | 'hoeren'; itemId: string; sentence: string; ko: string }; fromWrong: boolean }) {
  const nb = useNotebook()
  const [sel, setSel] = useState<string[]>([])
  const [justSaved, setJustSaved] = useState(0)
  const save = (list: string[]) => {
    const fresh = list.filter((v) => !nb.words[v])
    if (!fresh.length) return
    saveWords(fresh.map((v) => ({ lemma: v, ctx, fromWrong })))
    logEvent(fresh.length > 1 ? 'word_bulk_save' : 'word_save', { setId: ctx.setId, itemId: ctx.itemId, value: fresh.join(',') })
    setSel([])
    setJustSaved(fresh.length)
  }
  const unsaved = keyVocab.filter((v) => !nb.words[v])
  return (
    <div className="x2-row">
      <div className="x2-lab">핵심 어휘</div>
      <div>
        <div className="vlist">
          {keyVocab.map((v) => {
            const e = lookup(v)
            const saved = !!nb.words[v]
            return (
              <div key={v} className={`vrow${saved ? ' saved' : ''}`}>
                <label className="vcheck">
                  <input type="checkbox" disabled={saved} checked={saved || sel.includes(v)} onChange={(ev) => setSel((s) => (ev.target.checked ? [...s, v] : s.filter((x) => x !== v)))} aria-label={`${v} 선택`} />
                  <span className="de b">{v}</span>
                  <span className="small sub">{e?.ko}</span>
                </label>
                {saved
                  ? <span className="vsaved">✓ 저장됨</span>
                  : <button className="btn xs" onClick={() => save([v])}>단어장에 저장</button>}
              </div>
            )
          })}
        </div>
        <div className="row" style={{ gap: 8, marginTop: 8 }}>
          {unsaved.length > 0 && (
            <button className="btn xs primary" disabled={!sel.length} onClick={() => save(sel)}>
              {sel.length ? `선택한 ${sel.length}개 단어장에 저장` : '단어를 골라 한 번에 저장'}
            </button>
          )}
          {unsaved.length > 1 && <button className="btn xs ghost" onClick={() => save(unsaved)}>모두 저장 ({unsaved.length})</button>}
          {(justSaved > 0 || unsaved.length < keyVocab.length) && <a className="btn xs ghost" href="#/notebook?tab=mine">단어장으로 가기 →</a>}
        </div>
        {justSaved > 0 && <div className="xs" style={{ color: 'var(--green-text)', marginTop: 4 }}>{justSaved}개를 단어장에 저장했어요. 이미 있는 단어는 다시 저장되지 않아요.</div>}
      </div>
    </div>
  )
}

/** 틀린 문항의 핵심 어휘를 한 번에 저장 (사용자 확인 후) */
export function BulkSaveWrong({ sets, answers }: { sets: PracticeSet[]; answers: Record<string, string | null> }) {
  const nb = useNotebook()
  const [done, setDone] = useState<number | null>(null)
  const wrong = sets.flatMap((s) => s.items.filter((i) => i.detail && answers[i.id] !== i.answer).map((i) => ({ s, i })))
  const list = wrong.flatMap(({ s, i }) => i.detail!.keyVocab.map((v) => ({ lemma: v, ctx: { setId: s.id, teil: s.teil, module: s.module, itemId: i.id, sentence: i.evidence.map((e) => e.quote).join(' … '), ko: i.detail!.evidenceKo }, fromWrong: true })))
  const fresh = [...new Set(list.map((x) => x.lemma))].filter((l) => !nb.words[l])
  if (!wrong.length) return null
  if (done != null) return <div className="notice bulk" style={{ marginTop: 10 }}>틀린 문항 {wrong.length}개의 단어 {done}개를 단어장에 저장했어요. <a className="btn xs primary" style={{ marginLeft: 8 }} href="#/notebook?tab=mine">단어장으로 가기 →</a></div>
  if (!fresh.length) return <div className="small muted" style={{ marginTop: 10 }}>틀린 문항의 핵심 어휘는 이미 모두 단어장에 있습니다. <a className="link" href="#/notebook?tab=mine">단어장 보기</a></div>
  return (
    <div className="notice bulk" style={{ marginTop: 10 }}>
      <div>틀린 문항 <b>{wrong.length}개</b>의 핵심 어휘 <b>{fresh.length}개</b>를 단어장에 저장할까요? 근거 문장도 함께 저장됩니다.</div>
      <div className="row" style={{ marginTop: 8, gap: 6 }}>
        <button className="btn sm primary" onClick={() => { saveWords(list.filter((x) => fresh.includes(x.lemma))); setDone(fresh.length); logEvent('word_bulk_save', { value: String(fresh.length), detail: 'wrong-items' }) }}>틀린 문항 단어 모두 단어장에 저장</button>
        <details className="small"><summary style={{ cursor: 'pointer' }}>단어 미리 보기</summary><div className="de xs" style={{ marginTop: 4 }}>{fresh.join(', ')}</div></details>
      </div>
    </div>
  )
}

function LegacyLikeExplanation({ set, item, chosen }: { set: PracticeSet; item: Item; chosen: string | null | undefined }) {
  const opts = optionsFor(set, item)
  const optText = (k: string) => opts.find((o) => o.key === k)?.text ?? k
  const wrongReason = chosen && chosen !== item.answer ? item.distractors?.[chosen] : undefined
  return (
    <div className="explain">
      <div><b>정답 {item.answer.toUpperCase()}</b> · <span className="de">{optText(item.answer)}</span></div>
      <div style={{ marginTop: 6 }}>{item.explanation}</div>
      <div className="xs muted" style={{ marginTop: 8 }}>근거 문장</div>
      {item.evidence.map((ev) => (
        <div key={ev.quote} className="de" style={{ borderLeft: '2px solid var(--mustard)', paddingLeft: 8, margin: '4px 0' }}>„{ev.quote}"</div>
      ))}
      {chosen && chosen !== item.answer && (
        <div style={{ marginTop: 8 }}>
          <b style={{ color: 'var(--err)' }}>내 답 {chosen.toUpperCase()}</b>{' '}
          {wrongReason ? `· ${wrongReason}` : '· 지문에 이 선택지를 뒷받침하는 문장이 없습니다. 위 근거 문장과 비교해 보세요.'}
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
        <div className="eyebrow">{label} · {mode === 'exam' ? '실전처럼' : '연습 모드'} · 풀이 시간 {Math.floor(durationSec / 60)}분 {durationSec % 60}초</div>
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

export function ScriptView({ set, highlightQuotes, onPlaySegment, current, matcher }: { set: HoerenSet; highlightQuotes: string[]; onPlaySegment?: (trackId: string, i: number) => void; current?: { trackId: string; index: number } | null; matcher?: Matcher | null }) {
  return (
    <div>
      {set.tracks.map((t) => (
        <div key={t.id} style={{ marginBottom: 18 }}>
          <div className="eyebrow">{t.label} · {t.situation}</div>
          {t.segments.map((s, i) => {
            const sp = set.speakers.find((x) => x.id === s.speaker)
            const now = current?.trackId === t.id && current.index === i
            return (
              <Fragment key={i}>
                <div className={`script-line${now ? ' now' : ''}`}>
                  <span className="who">{sp?.name}</span>
                  <span>{matcher ? <RichText text={s.text} quotes={highlightQuotes} matcher={matcher} ctx={{ setId: set.id, teil: set.teil, module: 'hoeren' }} /> : highlight(s.text, highlightQuotes)}</span>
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

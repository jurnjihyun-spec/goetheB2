// 단어장 (Round 3 v2)
// 첫 화면: 단어 학습 시작(핵심) → 모름·헷갈림만 복습, 유사 어휘 비교(보조) → 내 단어 목록
// 학습: 독일어 → (클릭/Space) 뜻 확인 → 모름·헷갈림·알고 있음 → 다음 단어 → 끝나면 모름·헷갈림 다시
// 이 브라우저(LocalStorage)에만 저장된다. 다른 기기와 자동 동기화되지 않는다.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useRoute } from '../lib/router'
import VocabB2 from './VocabB2'
import { useNotebook, setWordStatus, removeWord, saveWord, savePara, setParaStatus, wordInfo, exportNotebookJSON, exportNotebookCSV, importNotebookJSON, getNotebook, type WordStatus, type NoteWord } from '../lib/notebook'
import { lookup, CONFUSABLE_SETS } from '../data/lexicon'
import { ALL_SETS } from '../data/practice'
import { posKo } from '../components/Words'
import { PARA_TYPE } from '../components/ResultView'
import { download, logEvent } from '../lib/research'

export const STATUS_LABEL: Record<WordStatus, string> = { new: '아직 학습 안 함', unknown: '모름', confusing: '헷갈림', known: '알고 있음' }
const MARKS: { k: WordStatus; label: string; key: string }[] = [
  { k: 'unknown', label: '모름', key: '1' },
  { k: 'confusing', label: '헷갈림', key: '2' },
  { k: 'known', label: '알고 있음', key: '3' },
]

type Card =
  | { kind: 'word'; lemma: string }
  | { kind: 'para'; from: string; to: string; types: string[]; note: string; setId?: string; itemId?: string }
  | { kind: 'confuse'; title: string; words: { de: string; ko: string }[] }

type View = { v: 'home' } | { v: 'compare' } | { v: 'study'; title: string; deck: Card[] }

/** 실제 세트 B 문항의 바꿔 말하기 짝 */
function itemParaphrases() {
  return ALL_SETS.flatMap((s) => s.items.flatMap((it) => (it.detail?.paraphrase ?? []).map((p) => ({ ...p, setId: s.id, itemId: it.id, module: s.module, teil: s.teil }))))
}

/** 비교 묶음: 기본 동사 묶음 + 실제 문항 해설의 헷갈리는 말 */
function compareGroups() {
  const seen = new Set<string>()
  const fromItems: { title: string; words: { de: string; ko: string }[]; note?: string; source?: string }[] = []
  for (const s of ALL_SETS) for (const it of s.items) for (const c of it.detail?.confusables ?? []) {
    const key = c.words.join('|')
    if (seen.has(key)) continue
    seen.add(key)
    fromItems.push({ title: it.id, words: c.words.map((w) => ({ de: w, ko: lookup(w)?.ko ?? '' })), note: c.note, source: it.id })
  }
  return { core: CONFUSABLE_SETS, fromItems }
}

const shuffle = <T,>(a: T[]) => { const d = [...a]; for (let k = d.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [d[k], d[j]] = [d[j], d[k]] } return d }

/** 단어장 (Round 4): B2 어휘 학습 | 나만의 단어장 */
export default function Notebook() {
  useRoute()
  const nb = useNotebook()
  const q = new URLSearchParams(window.location.hash.split('?')[1] ?? '')
  const tab = q.get('tab') === 'mine' ? 'mine' : 'b2'
  const [focused, setFocused] = useState(false)
  const onFocus = useCallback((f: boolean) => setFocused(f), [])
  return (
    <div className="nb">
      {!focused && (
        <header className="nb-head">
          <h1>단어장</h1>
          <div className="nb-tabs" role="tablist" aria-label="단어장 종류">
            <a role="tab" aria-selected={tab === 'b2'} className={tab === 'b2' ? 'on' : ''} href="#/notebook">B2 어휘 학습<span>문제 풀기 전에도 매일</span></a>
            <a role="tab" aria-selected={tab === 'mine'} className={tab === 'mine' ? 'on' : ''} href="#/notebook?tab=mine">나만의 단어장 <b className="num">{Object.keys(nb.words).length}</b><span>해설에서 저장한 단어</span></a>
          </div>
        </header>
      )}
      {tab === 'b2' ? <VocabB2 onFocus={onFocus} /> : <MyNotebook onFocus={onFocus} />}
    </div>
  )
}

function MyNotebook({ onFocus }: { onFocus: (f: boolean) => void }) {
  const nb = useNotebook()
  const [view, setView] = useState<View>({ v: 'home' })
  const words = Object.values(nb.words).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  const count = (s: WordStatus) => words.filter((w) => w.status === s).length

  const study = (title: string, list: NoteWord[], mode: string) => {
    const deck = shuffle(list).map((w) => ({ kind: 'word' as const, lemma: w.lemma }))
    if (!deck.length) return
    setView({ v: 'study', title, deck })
    logEvent('flashcard_start', { value: mode, detail: String(deck.length) })
    window.scrollTo(0, 0)
  }
  // 기본 학습: 아직 알고 있지 않은 단어 (모두 알면 전체)
  const toLearn = words.filter((w) => w.status !== 'known')
  const startMain = () => study('단어 학습', toLearn.length ? toLearn : words, 'main')

  useEffect(() => { onFocus(view.v === 'study') }, [view.v, onFocus])
  if (view.v === 'study') return <Study key={view.title + view.deck.length} title={view.title} deck={view.deck} onExit={() => setView({ v: 'home' })} onRestart={(t, d) => setView({ v: 'study', title: t, deck: d })} />
  if (view.v === 'compare') return <Compare onBack={() => setView({ v: 'home' })} onStudy={(t, d) => { setView({ v: 'study', title: t, deck: d }); logEvent('flashcard_start', { value: t, detail: String(d.length) }) }} />

  return (
    <div>
      <header className="nb-head">
        <div className="nb-stats">
          <span>저장한 단어 <b className="num">{words.length}</b></span>
          <span>아직 모름 <b className="num">{count('unknown')}</b></span>
          <span>헷갈림 <b className="num">{count('confusing')}</b></span>
          <span>아직 학습 안 함 <b className="num">{count('new')}</b></span>
        </div>
      </header>

      {words.length === 0 ? (
        <section className="nb-empty">
          <h2>아직 저장한 단어가 없어요.</h2>
          <p>문제를 풀고 해설에서 모르는 단어를 <b>단어장에 저장</b>해 보세요. 학습 모드에서는 지문의 초록 밑줄 단어를 눌러도 저장할 수 있어요.</p>
          <a className="btn primary" href="#/practice">문제 풀러 가기</a>
        </section>
      ) : (
        <section className="nb-main">
          <div>
            <h2>단어 외우기</h2>
            <p>독일어를 보고 뜻을 떠올린 뒤 확인하고, 모름·헷갈림·알고 있음으로 표시해요.</p>
          </div>
          <button className="btn primary big" onClick={startMain}>단어 학습 시작 <span className="nb-n">{toLearn.length || words.length}개</span></button>
        </section>
      )}

      <div className="nb-sub">
        <button disabled={!count('unknown')} onClick={() => study('모르는 단어 복습', words.filter((w) => w.status === 'unknown'), 'unknown')}>모르는 단어만 복습 <span className="num">{count('unknown')}</span></button>
        <button disabled={!count('confusing')} onClick={() => study('헷갈리는 단어 복습', words.filter((w) => w.status === 'confusing'), 'confusing')}>헷갈리는 단어만 복습 <span className="num">{count('confusing')}</span></button>
        <button onClick={() => setView({ v: 'compare' })}>유사 어휘·바꿔 말하기 비교 →</button>
      </div>

      {words.length > 0 && <WordList words={words} />}

      <Tools />
    </div>
  )
}

function WordList({ words }: { words: NoteWord[] }) {
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState<'all' | WordStatus | 'wrong'>('all')
  const [open, setOpen] = useState<string | null>(null)
  const shown = words.filter((w) => {
    if (filter === 'wrong' ? !w.fromWrong : filter !== 'all' && w.status !== filter) return false
    if (!q) return true
    return (w.lemma + ' ' + wordInfo(w).ko).toLowerCase().includes(q.toLowerCase())
  })
  return (
    <section style={{ marginTop: 34 }}>
      <div className="section-head"><h2 className="section">내 단어 목록</h2><span className="meta">{words.length}개</span></div>
      <div className="row" style={{ gap: 8, marginBottom: 10 }}>
        <input className="nb-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="단어·뜻 검색" />
        <div className="chips">
          {(['all', 'new', 'unknown', 'confusing', 'known', 'wrong'] as const).map((f) => (
            <button key={f} className={`chip ${filter === f ? 'on' : ''}`} onClick={() => setFilter(f)}>{f === 'all' ? '전체' : f === 'wrong' ? '틀린 문항에서' : STATUS_LABEL[f]}</button>
          ))}
        </div>
      </div>
      <div className="wtable" role="table">
        {shown.map((w) => {
          const { entry, ko } = wordInfo(w)
          const c = w.contexts[w.contexts.length - 1]
          const isOpen = open === w.lemma
          return (
            <div key={w.lemma} className={`wt-row${isOpen ? ' open' : ''}`} role="row">
              <button className="wt-main" onClick={() => setOpen(isOpen ? null : w.lemma)} aria-expanded={isOpen}>
                <span className="de b">{w.lemma}</span>
                <span className="wt-ko">{ko}</span>
                <span className={`st st-${w.status}`}>{STATUS_LABEL[w.status]}</span>
                <span className="xs muted wt-src">{c?.itemId ?? (w.manual ? '직접 추가' : '')}</span>
              </button>
              {isOpen && (
                <div className="wt-detail">
                  {entry && <div className="xs muted de">{[posKo(entry.pos), entry.plural && entry.plural !== '-' && entry.plural !== 'Pl.' ? `복수 ${entry.plural}` : '', entry.forms, entry.separable ? '분리동사' : '', entry.governs].filter(Boolean).join(' · ')}</div>}
                  {entry?.confusables?.length ? <div className="xs">헷갈리는 말: <span className="de">{entry.confusables.join(', ')}</span></div> : null}
                  {w.contexts.slice(-2).map((x) => (
                    <div key={x.sentence} className="small" style={{ marginTop: 6 }}><span className="de">„{x.sentence}"</span>{x.ko && <div className="xs sub">{x.ko}</div>}</div>
                  ))}
                  <div className="row" style={{ gap: 6, marginTop: 8 }}>
                    <span className="xs muted">상태 바꾸기</span>
                    {MARKS.map((m) => <button key={m.k} className={`btn xs${w.status === m.k ? ' primary' : ''}`} onClick={() => setWordStatus(w.lemma, m.k)}>{m.label}</button>)}
                    <span style={{ flex: 1 }} />
                    <button className="btn xs ghost" onClick={() => confirm(`"${w.lemma}"을(를) 단어장에서 뺄까요?`) && removeWord(w.lemma)}>삭제</button>
                  </div>
                </div>
              )}
            </div>
          )
        })}
        {shown.length === 0 && <p className="small muted" style={{ padding: 12 }}>조건에 맞는 단어가 없습니다.</p>}
      </div>
    </section>
  )
}

function Tools() {
  const [msg, setMsg] = useState<string | null>(null)
  const [add, setAdd] = useState(false)
  const [de, setDe] = useState('')
  const [ko, setKo] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  return (
    <section className="nb-tools">
      {msg && <div className="notice" style={{ marginBottom: 10 }}>{msg}</div>}
      {add ? (
        <div className="row" style={{ gap: 6, marginBottom: 10 }}>
          <input value={de} onChange={(e) => setDe(e.target.value)} placeholder="독일어 (명사는 관사 포함)" style={{ maxWidth: 240 }} />
          <input value={ko} onChange={(e) => setKo(e.target.value)} placeholder="뜻" style={{ maxWidth: 200 }} />
          <button className="btn sm primary" disabled={!de.trim() || (!ko.trim() && !lookup(de.trim()))} onClick={() => { saveWord(de.trim(), undefined, { manual: { ko: ko.trim() } }); setDe(''); setKo(''); setAdd(false) }}>추가</button>
          <button className="btn sm" onClick={() => setAdd(false)}>취소</button>
        </div>
      ) : null}
      <div className="row xs" style={{ gap: 14 }}>
        <button className="linkbtn" onClick={() => setAdd(true)}>+ 단어 직접 추가</button>
        <button className="linkbtn" onClick={() => download('machbar-notebook.json', exportNotebookJSON())}>JSON 내보내기</button>
        <button className="linkbtn" onClick={() => download('machbar-notebook.csv', exportNotebookCSV(), 'text/csv')}>CSV 내보내기</button>
        <button className="linkbtn" onClick={() => fileRef.current?.click()}>가져오기</button>
        <span className="muted">이 브라우저에만 저장돼요. 다른 기기로 옮길 때는 내보내기 → 가져오기.</span>
      </div>
      <input ref={fileRef} type="file" accept="application/json" hidden onChange={async (e) => {
        const f = e.target.files?.[0]
        if (!f) return
        const r = importNotebookJSON(await f.text())
        setMsg(r.ok ? `단어 ${r.words}개, 바꿔 말하기 ${r.paras}개를 합쳤어요. 기존 단어장은 지우지 않았어요.` : r.error)
        e.target.value = ''
      }} />
    </section>
  )
}

/** 플래시카드 학습 화면 */
function Study({ title, deck, onExit, onRestart }: { title: string; deck: Card[]; onExit: () => void; onRestart: (title: string, deck: Card[]) => void }) {
  const [i, setI] = useState(0)
  const [flip, setFlip] = useState(false)
  const [result, setResult] = useState<Record<number, WordStatus>>({})
  const card = deck[i]

  const mark = (s: WordStatus) => {
    if (!card || !flip) return
    if (card.kind === 'word') setWordStatus(card.lemma, s)
    if (card.kind === 'para') {
      savePara({ from: card.from, to: card.to, types: card.types, note: card.note, setId: card.setId, itemId: card.itemId })
      setParaStatus(`${card.from}→${card.to}`, s)
    }
    setResult((r) => ({ ...r, [i]: s }))
    setFlip(false)
    setI((x) => x + 1)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'INPUT') return
      if (!card) return
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setFlip((f) => !f) }
      else if (flip) { const m = MARKS.find((x) => x.key === e.key); if (m) mark(m.k) }
      else if (e.key === 'Escape') onExit()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!card) {
    const again = (s: WordStatus) => deck.filter((_, k) => result[k] === s)
    const n = (s: WordStatus) => again(s).length
    return (
      <div className="study">
        <div className="study-bar"><b>{title}</b><button className="btn sm" onClick={onExit}>단어장으로</button></div>
        <div className="study-end">
          <h2>{deck.length}개를 모두 봤어요</h2>
          <div className="end-stats">
            <span className="st st-unknown">모름 {n('unknown')}</span>
            <span className="st st-confusing">헷갈림 {n('confusing')}</span>
            <span className="st st-known">알고 있음 {n('known')}</span>
          </div>
          <div className="row" style={{ gap: 8, justifyContent: 'center', marginTop: 18 }}>
            {n('unknown') > 0 && <button className="btn primary" onClick={() => onRestart('모르는 단어 다시', shuffle(again('unknown')))}>모르는 단어 다시 학습 ({n('unknown')})</button>}
            {n('confusing') > 0 && <button className={`btn${n('unknown') ? '' : ' primary'}`} onClick={() => onRestart('헷갈리는 단어 다시', shuffle(again('confusing')))}>헷갈리는 단어 다시 학습 ({n('confusing')})</button>}
            <button className="btn" onClick={onExit}>단어장으로</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="study">
      <div className="study-bar">
        <b>{title}</b>
        <span className="num muted">{i + 1} / {deck.length}</span>
        <button className="btn sm" onClick={onExit}>그만하기</button>
      </div>
      <div className="study-progress"><span style={{ width: `${(i / deck.length) * 100}%` }} /></div>
      <button className={`fc${flip ? ' back' : ''}`} onClick={() => setFlip((f) => !f)} aria-label={flip ? '카드 앞면 보기' : '뜻 확인'}>
        <CardFace card={card} flip={flip} />
        {!flip && <div className="fc-hint">뜻을 떠올린 뒤 눌러서 확인 <kbd>Space</kbd></div>}
      </button>
      <div className="fc-actions" aria-hidden={!flip} style={{ visibility: flip ? 'visible' : 'hidden' }}>
        {card.kind === 'confuse' ? (
          <button className="btn primary" onClick={() => { setFlip(false); setI((x) => x + 1) }}>다음 →</button>
        ) : MARKS.map((m) => <button key={m.k} className={`btn ${m.k}`} onClick={() => mark(m.k)}>{m.label} <kbd>{m.key}</kbd></button>)}
      </div>
    </div>
  )
}

function CardFace({ card, flip }: { card: Card; flip: boolean }) {
  if (card.kind === 'word') {
    const w = getNotebook().words[card.lemma]
    const { entry, ko } = w ? wordInfo(w) : { entry: lookup(card.lemma), ko: lookup(card.lemma)?.ko ?? '' }
    const c = w?.contexts[w.contexts.length - 1]
    return (
      <div>
        <div className="fc-front de">{card.lemma}</div>
        {flip && (
          <div className="fc-back">
            <div className="fc-ko">{ko}</div>
            {entry && <div className="xs muted de" style={{ marginTop: 4 }}>{[posKo(entry.pos), entry.plural && entry.plural !== '-' && entry.plural !== 'Pl.' ? `Pl. ${entry.plural}` : '', entry.forms, entry.governs].filter(Boolean).join(' · ')}</div>}
            {c && <div className="small" style={{ marginTop: 12 }}>{c.itemId && <div className="xs muted">{c.itemId} 근거 문장</div>}<span className="de">„{c.sentence}"</span>{c.ko && <div className="xs sub">{c.ko}</div>}</div>}
          </div>
        )}
      </div>
    )
  }
  if (card.kind === 'para') {
    return (
      <div>
        <div className="xs muted">지문 표현</div>
        <div className="fc-front de">{card.from}</div>
        {flip && <div className="fc-back"><div className="xs muted">문항에서는</div><div className="fc-ko de">{card.to}</div><div className="small" style={{ marginTop: 8 }}>{card.types.map((t) => <span key={t} className="ptype">{t} {PARA_TYPE[t]}</span>)} {card.note}</div><div className="xs muted">{card.itemId}</div></div>}
      </div>
    )
  }
  return (
    <div>
      <div className="fc-front de" style={{ fontSize: 22 }}>{card.words.map((w) => w.de).join(' · ')}</div>
      {flip && <div className="fc-back"><table className="cmp-table"><tbody>{card.words.map((w) => <tr key={w.de}><td className="de b">{w.de}</td><td>{w.ko}</td></tr>)}</tbody></table></div>}
    </div>
  )
}

/** 유사 어휘·바꿔 말하기 비교 */
function Compare({ onBack, onStudy }: { onBack: () => void; onStudy: (title: string, deck: Card[]) => void }) {
  const nb = useNotebook()
  const { core, fromItems } = useMemo(compareGroups, [])
  const paras = useMemo(itemParaphrases, [])
  const [module, setModule] = useState<'all' | 'lesen' | 'hoeren'>('all')
  const [more, setMore] = useState(false)
  const shownParas = paras.filter((p) => module === 'all' || p.module === module)
  const saved = new Set(Object.keys(nb.words))
  const confuseDeck: Card[] = [...core.map((g) => ({ kind: 'confuse' as const, title: g.title, words: g.words })), ...fromItems.map((g) => ({ kind: 'confuse' as const, title: g.title, words: g.words.map((w, k) => ({ de: w.de, ko: w.ko || (g.note?.split(' / ')[k]?.replace(/^[^가-힣(]*/, '').trim() ?? '') })) }))]
  return (
    <div className="nb">
      <button className="linkbtn" onClick={onBack} style={{ marginBottom: 8 }}>← 단어장</button>
      <header className="nb-head">
        <h1>헷갈리는 표현 비교</h1>
        <p className="sub">모양이 비슷한 단어, 그리고 실제 문항에서 지문 표현이 어떻게 바뀌었는지 함께 봐요.</p>
      </header>

      <section style={{ marginTop: 10 }}>
        <div className="section-head"><h2 className="section">모양이 비슷한 단어</h2><button className="btn sm" onClick={() => onStudy('유사 어휘 카드', confuseDeck)}>카드로 연습</button></div>
        <div className="cmp-grid">
          {core.map((g) => (
            <div key={g.title} className="cmp-card">
              <table className="cmp-table"><tbody>{g.words.map((w) => <tr key={w.de}><td className="de b">{w.de}</td><td>{w.ko}</td></tr>)}</tbody></table>
            </div>
          ))}
        </div>
        <h3 className="cmp-h3">문항 해설에 나온 헷갈리는 말 <span className="xs muted">{fromItems.length}묶음</span></h3>
        <div className="cmp-list">
          {fromItems.map((g) => (
            <div key={g.words.map((w) => w.de).join()} className="cmp-line">
              <span className="de b">{g.words.map((w) => <span key={w.de} className={saved.has(w.de) ? 'is-saved' : ''}>{w.de}</span>)}</span>
              <span className="small sub">{g.note}</span>
              <span className="xs muted">{g.source}</span>
            </div>
          ))}
        </div>
      </section>

      <section style={{ marginTop: 34 }}>
        <div className="section-head">
          <h2 className="section">문항 속 바꿔 말하기 <span className="xs muted">{shownParas.length}개</span></h2>
          <div className="row" style={{ gap: 6 }}>
            <div className="seg sm">{(['all', 'lesen', 'hoeren'] as const).map((m) => <button key={m} className={module === m ? 'on' : ''} onClick={() => setModule(m)}>{m === 'all' ? '전체' : m === 'lesen' ? 'Lesen' : 'Hören'}</button>)}</div>
            <button className="btn sm" onClick={() => onStudy('바꿔 말하기 카드', shuffle(shownParas).map((p) => ({ kind: 'para' as const, from: p.from, to: p.to, types: p.type, note: p.note, setId: p.setId, itemId: p.itemId })))}>카드로 연습</button>
          </div>
        </div>
        <table className="table para-table">
          <thead><tr><th>지문 표현</th><th /><th>문항 표현</th><th>어떻게 바뀌었나</th></tr></thead>
          <tbody>
            {(more ? shownParas : shownParas.slice(0, 15)).map((p) => (
              <tr key={p.itemId + p.from + p.to}>
                <td className="de"><span className="pp-a">{p.from}</span></td>
                <td className="muted">→</td>
                <td className="de"><span className="pp-b">{p.to}</span></td>
                <td className="small">{p.type.map((t) => <span key={t} className="ptype">{t} {PARA_TYPE[t]}</span>)} {p.note} <span className="xs muted">{p.itemId}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!more && shownParas.length > 15 && <button className="btn sm" style={{ marginTop: 8 }} onClick={() => setMore(true)}>{shownParas.length - 15}개 더 보기</button>}
      </section>
    </div>
  )
}

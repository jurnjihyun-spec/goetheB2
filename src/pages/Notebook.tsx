// 단어장 (Round 3): 단어 · 바꿔 말하기 노트 · 헷갈리는 말 · 플래시카드
// 이 브라우저(LocalStorage)에만 저장된다. 다른 기기와 자동 동기화되지 않는다.
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNotebook, setWordStatus, removeWord, saveWord, removePara, setParaStatus, wordInfo, exportNotebookJSON, exportNotebookCSV, importNotebookJSON, type WordStatus, type NoteWord, type NotePara } from '../lib/notebook'
import { lookup } from '../data/lexicon'
import { ALL_SETS } from '../data/practice'
import { LexCard, posKo } from '../components/Words'
import { PARA_TYPE } from '../components/ResultView'
import { download, logEvent } from '../lib/research'

const STATUS: { k: WordStatus; label: string }[] = [
  { k: 'unknown', label: '모름' },
  { k: 'confusing', label: '헷갈림' },
  { k: 'known', label: '알고 있음' },
]
const statusLabel = (s: WordStatus) => (s === 'new' ? '새 단어' : STATUS.find((x) => x.k === s)!.label)

type Tab = 'words' | 'paras' | 'confuse' | 'cards'

/** 세트 B 해설의 혼동 어휘 묶음 + 사전의 혼동 어휘 */
function confusableGroups(saved: Set<string>) {
  const groups: { words: string[]; note: string; source?: string }[] = []
  const seen = new Set<string>()
  for (const s of ALL_SETS) for (const it of s.items) for (const c of it.detail?.confusables ?? []) {
    const key = c.words.join('|')
    if (seen.has(key)) continue
    const lemmas = it.detail!.keyVocab
    if (!c.words.some((w) => saved.has(w)) && !lemmas.some((l) => saved.has(l) && c.words.some((w) => w.includes(l.replace(/^(der|die|das) /, '')) || l.includes(w)))) continue
    seen.add(key)
    groups.push({ words: c.words, note: c.note, source: it.id })
  }
  for (const l of saved) {
    const e = lookup(l)
    if (!e?.confusables?.length) continue
    const words = [l, ...e.confusables]
    if (groups.some((g) => g.words.some((w) => w === l || w.endsWith(l)))) continue
    groups.push({ words, note: words.map((w) => `${w} ${lookup(w)?.ko ?? ''}`.trim()).join(' / ') })
  }
  return groups
}

export default function Notebook() {
  const nb = useNotebook()
  const [tab, setTab] = useState<Tab>('words')
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState<'all' | WordStatus | 'wrong'>('all')
  const [msg, setMsg] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const words = Object.values(nb.words).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  const paras = Object.values(nb.paras).sort((a, b) => b.addedAt.localeCompare(a.addedAt))
  const groups = useMemo(() => confusableGroups(new Set(Object.keys(nb.words))), [nb.words])

  const shown = words.filter((w) => {
    if (filter === 'wrong' ? !w.fromWrong : filter !== 'all' && w.status !== filter) return false
    if (!q) return true
    const { ko } = wordInfo(w)
    return (w.lemma + ' ' + ko).toLowerCase().includes(q.toLowerCase())
  })

  return (
    <div>
      <header className="page-head">
        <div>
          <h1>단어장</h1>
          <p>문제 해설에서 저장한 단어와 바꿔 말하기 표현이 모입니다. 같은 단어는 하나로 합쳐지고, 나온 문장이 함께 쌓여요. 이 브라우저에만 저장되며 다른 기기와 자동으로 동기화되지 않습니다.</p>
        </div>
        <div className="row" style={{ gap: 6 }}>
          <button className="btn sm" onClick={() => download('machbar-notebook.json', exportNotebookJSON())}>JSON 내보내기</button>
          <button className="btn sm" onClick={() => download('machbar-notebook.csv', exportNotebookCSV(), 'text/csv')}>CSV 내보내기</button>
          <button className="btn sm ghost" onClick={() => fileRef.current?.click()}>가져오기</button>
          <input ref={fileRef} type="file" accept="application/json" hidden onChange={async (e) => {
            const f = e.target.files?.[0]
            if (!f) return
            const r = importNotebookJSON(await f.text())
            setMsg(r.ok ? `단어 ${r.words}개, 바꿔 말하기 ${r.paras}개를 합쳤습니다. 기존 단어장은 지우지 않았습니다.` : r.error)
            e.target.value = ''
          }} />
        </div>
      </header>
      {msg && <div className="notice" style={{ marginBottom: 12 }}>{msg}</div>}
      <HowTo open={words.length === 0} />

      <div className="seg" style={{ marginBottom: 16 }}>
        <button className={tab === 'words' ? 'on' : ''} onClick={() => setTab('words')}>단어 {words.length}</button>
        <button className={tab === 'paras' ? 'on' : ''} onClick={() => setTab('paras')}>바꿔 말하기 {paras.length}</button>
        <button className={tab === 'confuse' ? 'on' : ''} onClick={() => setTab('confuse')}>헷갈리는 말 {groups.length}</button>
        <button className={tab === 'cards' ? 'on' : ''} onClick={() => setTab('cards')}>플래시카드</button>
      </div>

      {tab === 'words' && (
        <>
          <div className="row" style={{ gap: 8, marginBottom: 10 }}>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="단어·뜻 검색" style={{ maxWidth: 220 }} />
            <div className="chips">
              {(['all', 'new', 'unknown', 'confusing', 'known', 'wrong'] as const).map((f) => (
                <button key={f} className={`chip ${filter === f ? 'on' : ''}`} onClick={() => setFilter(f)}>
                  {f === 'all' ? '전체' : f === 'wrong' ? '틀린 문항에서' : statusLabel(f)}
                </button>
              ))}
            </div>
          </div>
          <ManualAdd />
          {words.length === 0 ? (
            <div className="empty">아직 저장한 단어가 없습니다. 위 <b>사용법</b>의 1단계부터 시작해 보세요.</div>
          ) : (
            <div className="wlist">
              {shown.map((w) => <WordRow key={w.lemma} w={w} />)}
              {shown.length === 0 && <p className="small muted">조건에 맞는 단어가 없습니다.</p>}
            </div>
          )}
        </>
      )}

      {tab === 'paras' && (
        paras.length === 0 ? <div className="empty">해설의 <b>바꿔 말하기</b> 줄에서 <b>+ 노트</b>를 누르면 지문 표현과 문항 표현이 짝으로 저장됩니다.</div> : (
          <table className="table">
            <thead><tr><th>지문 표현</th><th>문항 표현</th><th>공통 의미 · 차이</th><th>상태</th><th /></tr></thead>
            <tbody>
              {paras.map((p) => (
                <tr key={p.id}>
                  <td className="de">{p.from}</td>
                  <td className="de">{p.to}</td>
                  <td className="small">{p.types.map((t) => <span key={t} className="ptype">{t} {PARA_TYPE[t]}</span>)} {p.note}<div className="xs muted">{p.itemId}</div></td>
                  <td><StatusPick value={p.status} onPick={(s) => setParaStatus(p.id, s)} /></td>
                  <td><button className="btn xs ghost" onClick={() => removePara(p.id)}>삭제</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )
      )}

      {tab === 'confuse' && (
        groups.length === 0 ? <div className="empty">저장한 단어 중 헷갈리기 쉬운 짝이 있는 단어가 생기면 여기에 묶어서 보여 줍니다.</div> : (
          <div className="wlist">
            {groups.map((g) => (
              <div key={g.words.join()} className="wrow">
                <div className="de b">{g.words.join(' · ')}</div>
                <div className="small sub">{g.note}</div>
                {g.source && <div className="xs muted">{g.source}</div>}
              </div>
            ))}
          </div>
        )
      )}

      {tab === 'cards' && <Flashcards words={words} paras={paras} groups={groups} />}
    </div>
  )
}

function HowTo({ open }: { open: boolean }) {
  return (
    <details className="nb-howto" open={open}>
      <summary>단어장 사용법</summary>
      <ol className="nb-steps">
        <li>
          <b>모으기</b>
          <p>문제를 <b>학습 모드</b>로 풀면 지문 속 <span className="wlink" style={{ cursor: 'default' }}>초록 밑줄 단어</span>를 눌러 뜻을 보고 저장할 수 있어요. 실전 모드에서는 <b>제출한 뒤</b>에 같은 기능이 열리고, 틀린 문항 단어를 한 번에 저장하는 버튼도 나와요. 해설의 <b>핵심 어휘</b> 칩에서 <b>+</b>를 눌러도 저장돼요.</p>
          <a className="btn sm primary" href="#/practice/run/L1-B?mode=study">학습 모드로 Lesen Teil 1 풀어 보기</a>
        </li>
        <li>
          <b>정리하기</b>
          <p>여기 <b>단어</b> 탭에 단어마다 뜻·문법·나온 문장이 쌓여요. 모르는 단어는 <b>모름</b>, 애매한 단어는 <b>헷갈림</b>으로 표시해 두세요. 비슷해서 헷갈리는 단어 묶음은 <b>헷갈리는 말</b> 탭에 자동으로 모여요.</p>
        </li>
        <li>
          <b>복습하기</b>
          <p><b>플래시카드</b> 탭에서 범위(모름·헷갈림·틀린 문항에서 등)를 고르고, 독일어를 보고 뜻을 떠올린 뒤 카드를 눌러 확인해요. <kbd>1</kbd> 모름 · <kbd>2</kbd> 헷갈림 · <kbd>3</kbd> 알고 있음으로 표시하면 다음 복습 범위가 정해져요.</p>
        </li>
      </ol>
      <p className="xs muted">이 브라우저에만 저장됩니다. 다른 기기로 옮길 때는 JSON 내보내기 → 가져오기를 쓰세요.</p>
    </details>
  )
}

function StatusPick({ value, onPick }: { value: WordStatus; onPick: (s: WordStatus) => void }) {
  return (
    <div className="stpick">
      {STATUS.map((s) => <button key={s.k} className={value === s.k ? `on ${s.k}` : ''} onClick={() => onPick(s.k)}>{s.label}</button>)}
    </div>
  )
}

function WordRow({ w }: { w: NoteWord }) {
  const { entry, ko, pos } = wordInfo(w)
  return (
    <div className="wrow">
      <div className="wrow-main">
        {entry ? <LexCard entry={entry} compact /> : <div><b className="de">{w.lemma}</b> <span className="xs muted">{posKo(pos)}</span><div>{ko}</div></div>}
        <div className="wrow-side">
          <StatusPick value={w.status} onPick={(s) => setWordStatus(w.lemma, s)} />
          <div className="xs muted num">복습 {w.reviews}회 · {w.addedAt.slice(5, 10)} 저장{w.fromWrong ? ' · 틀린 문항' : ''}</div>
          <button className="btn xs ghost" onClick={() => confirm(`"${w.lemma}"을(를) 단어장에서 뺄까요?`) && removeWord(w.lemma)}>삭제</button>
        </div>
      </div>
      {w.contexts.length > 0 && (
        <div className="wctx">
          {w.contexts.slice(-3).map((c) => (
            <div key={c.sentence} className="small">
              <span className="de">„{c.sentence}"</span>
              {c.ko && <div className="xs sub">{c.ko}</div>}
              <div className="xs muted">{[c.module === 'lesen' ? 'Lesen' : c.module === 'hoeren' ? 'Hören' : '', c.teil ? `Teil ${c.teil}` : '', c.itemId].filter(Boolean).join(' · ')}</div>
            </div>
          ))}
          {w.contexts.length > 3 && <div className="xs muted">외 {w.contexts.length - 3}개 문장</div>}
        </div>
      )}
    </div>
  )
}

function ManualAdd() {
  const [open, setOpen] = useState(false)
  const [de, setDe] = useState('')
  const [ko, setKo] = useState('')
  if (!open) return <button className="btn xs ghost" style={{ marginBottom: 10 }} onClick={() => setOpen(true)}>+ 직접 추가</button>
  return (
    <div className="row" style={{ gap: 6, marginBottom: 12 }}>
      <input value={de} onChange={(e) => setDe(e.target.value)} placeholder="독일어 (명사는 관사 포함)" style={{ maxWidth: 240 }} />
      <input value={ko} onChange={(e) => setKo(e.target.value)} placeholder="뜻" style={{ maxWidth: 200 }} />
      <button className="btn sm primary" disabled={!de.trim() || (!ko.trim() && !lookup(de.trim()))} onClick={() => { saveWord(de.trim(), undefined, { manual: { ko: ko.trim() } }); setDe(''); setKo(''); setOpen(false) }}>추가</button>
      <button className="btn sm" onClick={() => setOpen(false)}>취소</button>
    </div>
  )
}

type Mode = 'all' | 'unknown' | 'confusing' | 'recent' | 'wrong' | 'para' | 'confuse'
const MODES: { k: Mode; label: string }[] = [
  { k: 'all', label: '전체 단어' }, { k: 'unknown', label: '모름' }, { k: 'confusing', label: '헷갈림' }, { k: 'recent', label: '최근 7일' },
  { k: 'wrong', label: '틀린 문항에서' }, { k: 'para', label: '바꿔 말하기' }, { k: 'confuse', label: '헷갈리는 말' },
]
type Card = { kind: 'word'; w: NoteWord } | { kind: 'para'; p: NotePara } | { kind: 'confuse'; g: { words: string[]; note: string } }

function Flashcards({ words, paras, groups }: { words: NoteWord[]; paras: NotePara[]; groups: { words: string[]; note: string }[] }) {
  const [mode, setMode] = useState<Mode | null>(null)
  const [deck, setDeck] = useState<Card[]>([])
  const [i, setI] = useState(0)
  const [flip, setFlip] = useState(false)

  const build = (m: Mode): Card[] => {
    const week = Date.now() - 7 * 86400000
    if (m === 'para') return paras.map((p) => ({ kind: 'para', p }))
    if (m === 'confuse') return groups.map((g) => ({ kind: 'confuse', g }))
    const ws = words.filter((w) => m === 'all' || (m === 'recent' ? new Date(w.addedAt).getTime() > week : m === 'wrong' ? w.fromWrong : w.status === m))
    return ws.map((w) => ({ kind: 'word', w }))
  }
  const counts = Object.fromEntries(MODES.map((m) => [m.k, build(m.k).length])) as Record<Mode, number>

  const start = (m: Mode) => {
    const d = build(m)
    // 섞기 (매번 다른 순서)
    for (let k = d.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [d[k], d[j]] = [d[j], d[k]] }
    setDeck(d); setMode(m); setI(0); setFlip(false)
    logEvent('flashcard_start', { value: m, detail: String(d.length) })
  }
  const card = deck[i]
  const next = () => { setFlip(false); setI((x) => x + 1) }
  const mark = (s: WordStatus) => {
    if (!card) return
    if (card.kind === 'word') setWordStatus(card.w.lemma, s)
    if (card.kind === 'para') setParaStatus(card.p.id, s)
    next()
  }

  useEffect(() => {
    if (!mode) return
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'INPUT') return
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setFlip((f) => !f) }
      else if (flip && card) {
        if (e.key === '1') mark('unknown')
        else if (e.key === '2') mark('confusing')
        else if (e.key === '3') mark('known')
        else if (e.key === 'ArrowRight' && card.kind === 'confuse') next()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!mode) {
    return (
      <div>
        <p className="small muted">독일어를 보고 뜻을 떠올린 뒤, 카드를 눌러(또는 <kbd>Space</kbd>) 확인하세요. 그다음 <b>모름 · 헷갈림 · 알고 있음</b>(<kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd>)으로 표시하면 다음 복습 범위를 고를 때 쓰입니다.</p>
        <div className="mode-grid">
          {MODES.map((m) => (
            <button key={m.k} className="mode-card" disabled={counts[m.k] === 0} onClick={() => start(m.k)}>
              <b>{m.label}</b><span className="num">{counts[m.k]}장</span>
            </button>
          ))}
        </div>
      </div>
    )
  }

  if (!card) {
    return (
      <div className="fc-end">
        <p>{MODES.find((m) => m.k === mode)!.label} {deck.length}장을 모두 봤습니다.</p>
        <div className="row" style={{ gap: 6, justifyContent: 'center' }}>
          <button className="btn primary" onClick={() => start(mode)}>다시 섞어서 보기</button>
          <button className="btn" onClick={() => setMode(null)}>다른 범위 고르기</button>
        </div>
      </div>
    )
  }

  return (
    <div className="fc-wrap">
      <div className="spread small muted"><span>{MODES.find((m) => m.k === mode)!.label}</span><span className="num">{i + 1} / {deck.length}</span><button className="btn xs ghost" onClick={() => setMode(null)}>범위 바꾸기</button></div>
      <button className={`fc${flip ? ' back' : ''}`} onClick={() => setFlip((f) => !f)} aria-label="카드 뒤집기">
        {card.kind === 'word' && <WordFace w={card.w} flip={flip} />}
        {card.kind === 'para' && (
          <div>
            <div className="xs muted">지문 표현</div>
            <div className="fc-front de">{card.p.from}</div>
            {flip && <div className="fc-back"><div className="xs muted">문항 표현</div><div className="de b" style={{ fontSize: 20 }}>{card.p.to}</div><div className="small" style={{ marginTop: 8 }}>{card.p.types.map((t) => <span key={t} className="ptype">{t} {PARA_TYPE[t]}</span>)} {card.p.note}</div></div>}
          </div>
        )}
        {card.kind === 'confuse' && (
          <div>
            <div className="fc-front de">{card.g.words.join(' · ')}</div>
            {flip && <div className="fc-back small">{card.g.note}</div>}
          </div>
        )}
        {!flip && <div className="xs muted fc-hint">눌러서 확인 (Space)</div>}
      </button>
      {flip && (card.kind === 'confuse' ? (
        <div className="row" style={{ justifyContent: 'center' }}><button className="btn primary" onClick={next}>다음 →</button></div>
      ) : (
        <div className="row fc-actions">
          <button className="btn unknown" onClick={() => mark('unknown')}>모름 <kbd>1</kbd></button>
          <button className="btn confusing" onClick={() => mark('confusing')}>헷갈림 <kbd>2</kbd></button>
          <button className="btn known" onClick={() => mark('known')}>알고 있음 <kbd>3</kbd></button>
        </div>
      ))}
    </div>
  )
}

function WordFace({ w, flip }: { w: NoteWord; flip: boolean }) {
  const { entry, ko } = wordInfo(w)
  const c = w.contexts[w.contexts.length - 1]
  return (
    <div>
      <div className="fc-front de">{w.lemma}</div>
      {flip && (
        <div className="fc-back">
          <div style={{ fontSize: 19, fontWeight: 600 }}>{ko}</div>
          {entry && <div className="xs muted de" style={{ marginTop: 4 }}>{[posKo(entry.pos), entry.plural && entry.plural !== '-' && entry.plural !== 'Pl.' ? `Pl. ${entry.plural}` : '', entry.forms, entry.governs].filter(Boolean).join(' · ')}</div>}
          {c && <div className="small" style={{ marginTop: 10 }}><span className="de">„{c.sentence}"</span>{c.ko && <div className="xs sub">{c.ko}</div>}</div>}
        </div>
      )}
    </div>
  )
}

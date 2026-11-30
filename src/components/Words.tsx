// 본문 단어 조회(학습 모드·풀이 후)와 단어장 저장 버튼
import { useEffect, useState, type ReactNode } from 'react'
import { LEXICON, lookup, type LexEntry } from '../data/lexicon'
import { useNotebook, saveWord, removeWord, type WordContext } from '../lib/notebook'
import { logEvent } from '../lib/research'

const POS_KO: Record<string, string> = { n: '명사', v: '동사', adj: '형용사', adv: '부사', konj: '접속사', präp: '전치사', phr: '표현' }
export const posKo = (p?: string) => (p ? POS_KO[p] ?? p : '')

/** 표제어에서 본문 속 활용형을 찾기 위한 어간 목록 (근사치) */
function stemsOf(e: LexEntry): string[] {
  const base = e.lemma.replace(/\(.*?\)/g, '').replace(/^(der|die|das) /, '').replace(/^sich /, '').trim()
  const words = base.split(/\s+|…/).map((w) => w.trim()).filter((w) => w.length > 2 && !['auf', 'über', 'mit', 'zu', 'für', 'aber', 'noch', 'etw.', 'sein', 'von'].includes(w))
  const out = new Set<string>()
  if (e.pos === 'v' && words.length) {
    const inf = words[0]
    out.add(inf.length > 6 ? inf.replace(/e?n$/, '') : inf)
    for (const f of (e.forms ?? '').split(/,\s*/)) {
      const w = f.replace(/^(hat|ist) /, '').split(' ')[0]
      if (w.length > 3) out.add(w.replace(/e?n$/, '').length > 4 ? w.replace(/e?n$/, '') : w)
    }
    // 분리동사 zu-부정사 (auszutauschen)
    if (e.separable) {
      const m = (e.forms ?? '').match(/hat \w+|ist \w+/)
      const part = m?.[0].split(' ')[1] ?? ''
      const pre = part.split('ge')[0]
      if (pre && inf.startsWith(pre)) out.add(pre + 'zu' + inf.slice(pre.length).replace(/e?n$/, ''))
    }
  } else {
    const longest = [...words].sort((a, b) => b.length - a.length)[0]
    if (longest) out.add(e.pos === 'n' && longest.length > 5 ? longest.replace(/e$/, '') : longest)
  }
  return [...out].filter((s) => s.length >= 4)
}

export interface Matcher { re: RegExp | null; byStem: Map<string, string> }

export function buildMatcher(lemmas: string[]): Matcher {
  const byStem = new Map<string, string>()
  for (const l of lemmas) {
    const e = lookup(l)
    if (!e) continue
    for (const s of stemsOf(e)) if (!byStem.has(s.toLowerCase())) byStem.set(s.toLowerCase(), l)
  }
  const stems = [...byStem.keys()].sort((a, b) => b.length - a.length).map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  return { re: stems.length ? new RegExp(`(?<![\\p{L}])(${stems.join('|')})[\\p{L}]*`, 'giu') : null, byStem }
}

// ── 팝오버 (전역 하나) ──
interface PopState { lemma: string; x: number; y: number; ctx: Omit<WordContext, 'addedAt'> }
let setPopGlobal: ((s: PopState | null) => void) | null = null
export function openWord(lemma: string, el: HTMLElement, ctx: Omit<WordContext, 'addedAt'>) {
  const r = el.getBoundingClientRect()
  setPopGlobal?.({ lemma, x: Math.min(window.innerWidth - 340, Math.max(8, r.left)), y: r.bottom + 6, ctx })
}

export function WordPopover() {
  const [pop, setPop] = useState<PopState | null>(null)
  const nb = useNotebook()
  useEffect(() => {
    setPopGlobal = setPop
    const close = (e: KeyboardEvent) => e.key === 'Escape' && setPop(null)
    const scroll = () => setPop(null)
    window.addEventListener('keydown', close)
    window.addEventListener('scroll', scroll, true)
    return () => { setPopGlobal = null; window.removeEventListener('keydown', close); window.removeEventListener('scroll', scroll, true) }
  }, [])
  if (!pop) return null
  const e = lookup(pop.lemma)
  const saved = !!nb.words[pop.lemma]
  return (
    <>
      <div className="pop-backdrop" onClick={() => setPop(null)} />
      <div className="word-pop" style={{ left: pop.x, top: Math.min(pop.y, window.innerHeight - 260) }} role="dialog" aria-label={pop.lemma}>
        {e ? <LexCard entry={e} /> : <b>{pop.lemma}</b>}
        <div className="row" style={{ marginTop: 10, gap: 6 }}>
          {saved
            ? <><span className="tag ok">단어장에 있음</span><button className="btn sm ghost" onClick={() => removeWord(pop.lemma)}>빼기</button></>
            : <button className="btn sm primary" onClick={() => { saveWord(pop.lemma, pop.ctx); logEvent('word_save', { setId: pop.ctx.setId, itemId: pop.ctx.itemId, value: pop.lemma, detail: 'lookup' }) }}>단어장에 저장</button>}
          <button className="btn sm" onClick={() => setPop(null)}>닫기</button>
        </div>
      </div>
    </>
  )
}

export function LexCard({ entry: e, compact }: { entry: LexEntry; compact?: boolean }) {
  const gram = [
    e.plural && e.plural !== 'Pl.' && e.plural !== '-' ? `복수 ${e.plural}` : e.gender === 'pl' ? '복수형으로 씀' : '',
    e.forms ? e.forms : '',
    e.separable ? '분리동사' : '',
    e.governs ?? '',
  ].filter(Boolean)
  return (
    <div className="lexcard">
      <div><b className="de" style={{ fontSize: compact ? 15 : 17 }}>{e.lemma}</b> <span className="xs muted">{posKo(e.pos)}</span></div>
      <div style={{ marginTop: 2 }}>{e.ko}</div>
      {gram.length > 0 && <div className="xs muted de" style={{ marginTop: 4 }}>{gram.join(' · ')}</div>}
      {!compact && e.synonyms?.length ? <div className="xs" style={{ marginTop: 4 }}><span className="muted">비슷한 말</span> <span className="de">{e.synonyms.join(', ')}</span></div> : null}
      {!compact && e.confusables?.length ? <div className="xs" style={{ marginTop: 2 }}><span className="muted">헷갈리는 말</span> <span className="de">{e.confusables.join(', ')}</span></div> : null}
      {!compact && e.related?.length ? <div className="xs" style={{ marginTop: 2 }}><span className="muted">관련 표현</span> <span className="de">{e.related.join(', ')}</span></div> : null}
    </div>
  )
}

/** 본문: 근거 문장 형광 + 사전 단어 밑줄(클릭하면 조회) */
export function RichText({ text, quotes = [], matcher, ctx }: { text: string; quotes?: string[]; matcher?: Matcher | null; ctx?: Omit<WordContext, 'addedAt' | 'sentence'> }): ReactNode {
  const ranges: [number, number][] = []
  for (const q of quotes) {
    if (!q) continue
    const i = text.indexOf(q)
    if (i >= 0) ranges.push([i, i + q.length])
  }
  ranges.sort((a, b) => a[0] - b[0])
  const pieces: { t: string; mark: boolean }[] = []
  let pos = 0
  for (const [s, e] of ranges) {
    if (s < pos) continue
    if (s > pos) pieces.push({ t: text.slice(pos, s), mark: false })
    pieces.push({ t: text.slice(s, e), mark: true })
    pos = e
  }
  if (pos < text.length) pieces.push({ t: text.slice(pos), mark: false })

  const sentenceAround = (idx: number) => {
    const start = Math.max(text.lastIndexOf('. ', idx), text.lastIndexOf('? ', idx), text.lastIndexOf('! ', idx))
    const ends = ['. ', '? ', '! '].map((p) => text.indexOf(p, idx)).filter((x) => x >= 0)
    const end = ends.length ? Math.min(...ends) + 1 : text.length
    return text.slice(start < 0 ? 0 : start + 2, end).trim()
  }

  let offset = 0
  return pieces.map((p, k) => {
    const base = offset
    offset += p.t.length
    let content: ReactNode = p.t
    if (matcher?.re) {
      const nodes: ReactNode[] = []
      let last = 0
      for (const m of p.t.matchAll(matcher.re)) {
        const lemma = matcher.byStem.get(m[1].toLowerCase())
        if (!lemma || m.index === undefined) continue
        nodes.push(p.t.slice(last, m.index))
        const at = base + m.index
        nodes.push(
          <button key={`${k}-${m.index}`} className="wlink" onClick={(ev) => openWord(lemma, ev.currentTarget, { ...ctx, sentence: sentenceAround(at) })}>{m[0]}</button>,
        )
        last = m.index + m[0].length
      }
      nodes.push(p.t.slice(last))
      content = nodes
    }
    return p.mark ? <mark key={k}>{content}</mark> : <span key={k}>{content}</span>
  })
}

/** 본문 조회 대상: 세트 B 핵심 어휘 + 사전 전체 (세트 A 지문에서도 사전에 있는 단어는 찾을 수 있음) */
export function lookupLemmas(items: { detail?: { keyVocab: string[] } }[]): string[] {
  return [...new Set([...setLemmas(items), ...LEXICON.map((e) => e.lemma)])]
}

/** 지문 안에서 조회 가능한 단어 수 */
export function countMatches(texts: string[], m: Matcher | null): number {
  if (!m?.re) return 0
  const found = new Set<string>()
  for (const t of texts) for (const x of t.matchAll(m.re)) { const l = m.byStem.get(x[1].toLowerCase()); if (l) found.add(l) }
  return found.size
}

const LK = 'machbar:lookup'
export function useLookupToggle(): [boolean, (v: boolean) => void] {
  const [on, setOn] = useState(() => localStorage.getItem(LK) !== 'off')
  return [on, (v) => { localStorage.setItem(LK, v ? 'on' : 'off'); setOn(v) }]
}

/** 단어 찾기 안내 줄: 지금 쓸 수 있는지, 몇 개인지, 켜기/끄기 */
export function LookupBar({ state, count, on, onToggle }: { state: 'ready' | 'exam' | 'script'; count?: number; on?: boolean; onToggle?: (v: boolean) => void }) {
  if (state === 'exam') return <div className="lookup-bar off">단어 찾기는 시험 중에는 꺼져 있어요. <b>제출한 뒤</b> 또는 <b>학습 모드</b>에서 지문 단어를 눌러 뜻을 보고 단어장에 저장할 수 있어요.</div>
  if (state === 'script') return <div className="lookup-bar off"><b>스크립트 보기</b>를 누르면 스크립트 속 단어를 눌러 뜻을 보고 단어장에 저장할 수 있어요.</div>
  return (
    <div className="lookup-bar">
      <span><b>단어 찾기</b> {on ? <>· 초록 밑줄 단어 <b className="num">{count}</b>개를 누르면 뜻·문법을 보고 단어장에 저장할 수 있어요.</> : '꺼짐'}</span>
      <button className="btn xs" onClick={() => onToggle?.(!on)}>{on ? '밑줄 끄기' : '켜기'}</button>
    </div>
  )
}

/** 세트 전체 핵심 어휘 (본문 조회용) */
export function setLemmas(items: { detail?: { keyVocab: string[] } }[]): string[] {
  return [...new Set(items.flatMap((i) => i.detail?.keyVocab ?? []))].filter((l) => LEXICON.some((e) => e.lemma === l))
}

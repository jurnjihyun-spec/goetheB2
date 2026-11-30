import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type FC } from 'react'
import type { Ctx } from './frame'
import { MAIN, APPENDIX } from './slides'
import { NOTES } from './notes'
import { SERVICE_URL } from './frame'

export type SlideDef = { C: FC<{ ctx: Ctx }>; chapter: number | 'A'; title: string }
const SLIDES: SlideDef[] = [...MAIN, ...APPENDIX]
const KEY = 'machbar-r3-deck:page'
const chapterStart: Record<number, number> = {}
SLIDES.forEach((s, i) => { if (typeof s.chapter === 'number' && chapterStart[s.chapter] == null) chapterStart[s.chapter] = i })
const appendixStart = MAIN.length

function readIndex(): number {
  const h = parseInt(window.location.hash.replace('#', ''), 10)
  if (!Number.isNaN(h)) return Math.min(SLIDES.length - 1, Math.max(0, h - 1))
  const s = parseInt(localStorage.getItem(KEY) ?? '', 10)
  return Number.isNaN(s) ? 0 : Math.min(SLIDES.length - 1, Math.max(0, s))
}
const toggleFs = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())

export default function App() {
  const printMode = new URLSearchParams(window.location.search).has('print')
  const [idx, setIdx] = useState(readIndex)
  const [scale, setScale] = useState(1)
  const [showCtrl, setShowCtrl] = useState(false)
  const [notes, setNotes] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  const go = useCallback((i: number) => setIdx(Math.min(SLIDES.length - 1, Math.max(0, i))), [])

  useEffect(() => {
    if (printMode) return
    localStorage.setItem(KEY, String(idx))
    const want = `#${idx + 1}`
    if (window.location.hash !== want) history.replaceState(null, '', want)
    document.title = `${idx + 1}. ${SLIDES[idx].title} · machbar AIP02 Round 3`
  }, [idx, printMode])

  useEffect(() => {
    const onHash = () => setIdx(readIndex())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    if (printMode) return
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); setIdx((i) => Math.min(SLIDES.length - 1, i + 1)) }
      else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); setIdx((i) => Math.max(0, i - 1)) }
      else if (e.key === 'Home') { e.preventDefault(); setIdx(0) }
      else if (e.key === 'End') { e.preventDefault(); setIdx(SLIDES.length - 1) }
      else if (e.key === 'f' || e.key === 'F') toggleFs()
      else if (e.key === 'n' || e.key === 'N') setNotes((x) => !x)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [printMode])

  useLayoutEffect(() => {
    const fit = () => setScale(Math.min(window.innerWidth / 1920, window.innerHeight / 1080))
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])

  const ctxFor = useMemo(() => (i: number): Ctx => ({ page: i + 1, total: SLIDES.length, mainTotal: MAIN.length, go, chapterStart, appendixStart }), [go])

  if (printMode) {
    document.documentElement.classList.add('print-mode')
    return <div className="print-root">{SLIDES.map((s, i) => <s.C key={i} ctx={ctxFor(i)} />)}</div>
  }

  const Cur = SLIDES[idx].C
  const note = NOTES[SLIDES[idx].title]
  return (
    <div className="stage" onMouseMove={() => { setShowCtrl(true); window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setShowCtrl(false), 1800) }}>
      <div className="slide-wrap" style={{ transform: `translate(-50%, -50%) scale(${scale})` }}><Cur ctx={ctxFor(idx)} /></div>
      {notes && <div className="notes"><b>{idx + 1}. {SLIDES[idx].title}</b>{note ? ` · ${note.time}` : ''}<div>{note?.text ?? '노트 없음'}</div></div>}
      <div className={`ctrl${showCtrl ? ' show' : ''}`}>
        <button onClick={() => go(0)}>처음</button>
        <button onClick={() => go(idx - 1)} aria-label="이전">←</button>
        <span className="pn">{idx + 1} / {SLIDES.length}</span>
        <button onClick={() => go(idx + 1)} aria-label="다음">→</button>
        <button onClick={() => go(appendixStart)}>Appendix</button>
        <button onClick={() => setNotes((x) => !x)}>노트 (N)</button>
        <button onClick={toggleFs}>전체 화면 (F)</button>
        <a href={SERVICE_URL} target="_blank" rel="noreferrer">서비스 ↗</a>
      </div>
    </div>
  )
}

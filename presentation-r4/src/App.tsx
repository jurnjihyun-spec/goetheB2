import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState, type FC } from 'react'
import type { Ctx } from './frame'
import { SERVICE_URL } from './frame'
import { MAIN, APPENDIX } from './slides'
import { NOTES } from './notes'

export type SlideDef = { C: FC<{ ctx: Ctx }>; title: string }
const SLIDES: SlideDef[] = [...MAIN, ...APPENDIX]
const KEY = 'machbar-r4-deck:page'
const label = (i: number) => (i < MAIN.length ? String(i + 1).padStart(2, '0') : `A${i - MAIN.length + 1}`)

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
  const [toc, setToc] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  const go = useCallback((i: number) => { setIdx(Math.min(SLIDES.length - 1, Math.max(0, i))); setToc(false) }, [])

  useEffect(() => {
    if (printMode) return
    localStorage.setItem(KEY, String(idx))
    const want = `#${idx + 1}`
    if (window.location.hash !== want) history.replaceState(null, '', want)
    document.title = `${label(idx)}. ${SLIDES[idx].title} · machbar AIP02 Round 4`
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
      else if (e.key === 'End') { e.preventDefault(); setIdx(MAIN.length - 1) }
      else if (e.key === 'f' || e.key === 'F') toggleFs()
      else if (e.key === 'n' || e.key === 'N') setNotes((x) => !x)
      else if (e.key === 't' || e.key === 'T' || e.key === 'g' || e.key === 'G') setToc((x) => !x)
      else if (e.key === 'a' || e.key === 'A') setIdx(MAIN.length)
      else if (e.key === 'Escape') setToc(false)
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

  const ctxFor = (i: number): Ctx => ({ page: i + 1, total: SLIDES.length, mainTotal: MAIN.length, go })

  if (printMode) {
    document.documentElement.classList.add('print-mode')
    return <div className="print-root">{SLIDES.map((s, i) => <s.C key={i} ctx={ctxFor(i)} />)}</div>
  }

  const Cur = SLIDES[idx].C
  const note = NOTES[idx]
  const poke = () => { setShowCtrl(true); window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setShowCtrl(false), 1800) }
  return (
    <div className="stage" onMouseMove={poke}>
      <div className="slide-wrap" style={{ transform: `translate(-50%, -50%) scale(${scale})` }}><Cur ctx={ctxFor(idx)} /></div>
      {notes && (
        <div className="notes">
          <b>{label(idx)}. {SLIDES[idx].title}</b>{note && <span className="tm">{note.time}</span>}
          <div>{note?.text ?? '부록 슬라이드 · 질의응답용'}</div>
        </div>
      )}
      {toc && (
        <div className="toc" onClick={() => setToc(false)}>
          <div className="toc-in" onClick={(e) => e.stopPropagation()}>
            <h2>목차 · 슬라이드 선택</h2>
            <div className="sec">본 발표</div>
            {SLIDES.map((s, i) => (
              <Fragment key={i}>
                {i === MAIN.length && <div className="sec">부록</div>}
                <button className={i === idx ? 'on' : ''} onClick={() => go(i)}><span>{label(i)}</span><span>{s.title}</span></button>
              </Fragment>
            ))}
          </div>
        </div>
      )}
      <div className={`ctrl${showCtrl || toc ? ' show' : ''}`}>
        <button onClick={() => go(idx - 1)} aria-label="이전">←</button>
        <span className="pn">{label(idx)} · {idx < MAIN.length ? `${idx + 1}/${MAIN.length}` : `부록`}</span>
        <button onClick={() => go(idx + 1)} aria-label="다음">→</button>
        <button onClick={() => setToc((x) => !x)}>목차 (T)</button>
        <button onClick={() => go(MAIN.length)}>부록 (A)</button>
        <button onClick={() => setNotes((x) => !x)}>노트 (N)</button>
        <button onClick={toggleFs}>전체 화면 (F)</button>
        <a href={SERVICE_URL} target="_blank" rel="noreferrer">서비스 ↗</a>
      </div>
    </div>
  )
}

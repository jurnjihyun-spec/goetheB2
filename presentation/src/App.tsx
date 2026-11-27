import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type FC } from 'react'
import type { FrameCtx } from './frame'
import { Cover, Contents, Pivot, ExamBackground, ProblemDiscovery, IssueTree, SelectL1, SelectL2, SolutionTree, CoreHypothesis } from './slides1'
import { ProductDesign, Flow, Impl1, Impl2, ValidationDesign, RealVoice, ExpectedActual, NextStep } from './slides2'
import { AppendixCover, A1Guide, A2Exam, A3Sources, A4Sources, A5Data } from './slides3'

type S = { C: FC<{ ctx: FrameCtx }>; chapter: number | null; title: string }
const SLIDES: S[] = [
  { C: Cover, chapter: null, title: 'Cover' },
  { C: Contents, chapter: null, title: 'Contents' },
  { C: Pivot, chapter: 1, title: 'Pivot Rationale' },
  { C: ExamBackground, chapter: 1, title: 'Exam Background' },
  { C: ProblemDiscovery, chapter: 1, title: 'Problem Discovery' },
  { C: IssueTree, chapter: 2, title: 'Issue Tree' },
  { C: SelectL1, chapter: 2, title: 'Hypothesis Selection L1' },
  { C: SelectL2, chapter: 2, title: 'Hypothesis Selection L2' },
  { C: SolutionTree, chapter: 2, title: 'Solution Tree' },
  { C: CoreHypothesis, chapter: 2, title: 'Core Hypothesis' },
  { C: ProductDesign, chapter: 3, title: 'Product Design' },
  { C: Flow, chapter: 3, title: 'Architecture & Flow' },
  { C: Impl1, chapter: 3, title: 'Implementation 1' },
  { C: Impl2, chapter: 3, title: 'Implementation 2' },
  { C: ValidationDesign, chapter: 4, title: 'Validation Design' },
  { C: RealVoice, chapter: 4, title: 'Real Voice' },
  { C: ExpectedActual, chapter: 4, title: 'Expected vs Actual' },
  { C: NextStep, chapter: 5, title: 'Next Step' },
  { C: AppendixCover, chapter: null, title: 'Appendix' },
  { C: A1Guide, chapter: null, title: 'A1' },
  { C: A2Exam, chapter: null, title: 'A2' },
  { C: A3Sources, chapter: null, title: 'A3' },
  { C: A4Sources, chapter: null, title: 'A4' },
  { C: A5Data, chapter: null, title: 'A5' },
]
const KEY = 'aip02-r2-deck:page'
const chapterStart: Record<number, number> = {}
SLIDES.forEach((s, i) => { if (s.chapter && chapterStart[s.chapter] == null) chapterStart[s.chapter] = i })

function readIndex(): number {
  const h = parseInt(window.location.hash.replace('#', ''), 10)
  if (!Number.isNaN(h)) return Math.min(SLIDES.length - 1, Math.max(0, h - 1))
  const s = parseInt(localStorage.getItem(KEY) ?? '', 10)
  return Number.isNaN(s) ? 0 : Math.min(SLIDES.length - 1, Math.max(0, s))
}

function toggleFs() {
  if (document.fullscreenElement) document.exitFullscreen()
  else document.documentElement.requestFullscreen?.()
}

export default function App() {
  const printMode = new URLSearchParams(window.location.search).has('print')
  const [idx, setIdx] = useState(readIndex)
  const [scale, setScale] = useState(1)
  const [showCtrl, setShowCtrl] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  const go = useCallback((i: number) => setIdx(Math.min(SLIDES.length - 1, Math.max(0, i))), [])

  useEffect(() => {
    if (printMode) return
    localStorage.setItem(KEY, String(idx))
    const want = `#${idx + 1}`
    if (window.location.hash !== want) history.replaceState(null, '', want)
    document.title = `${String(idx + 1).padStart(2, '0')} ${SLIDES[idx].title} — B2 Sprint · AIP02 Round 2`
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
      if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); setIdx((i) => Math.min(SLIDES.length - 1, i + 1)) }
      else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); setIdx((i) => Math.max(0, i - 1)) }
      else if (e.key === 'Home') { e.preventDefault(); setIdx(0) }
      else if (e.key === 'End') { e.preventDefault(); setIdx(SLIDES.length - 1) }
      else if (e.key === 'f' || e.key === 'F') toggleFs()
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

  const onMove = () => {
    setShowCtrl(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setShowCtrl(false), 1800)
  }

  const ctxFor = useMemo(() => (i: number): FrameCtx => ({ page: i + 1, total: SLIDES.length, chapterStart, go }), [go])

  if (printMode) {
    document.documentElement.classList.add('print-mode')
    return <div className="print-root">{SLIDES.map((s, i) => <s.C key={i} ctx={ctxFor(i)} />)}</div>
  }

  const Cur = SLIDES[idx].C
  return (
    <div className="stage" onMouseMove={onMove}>
      <div className="slide-wrap" style={{ transform: `scale(${scale})` }}>
        <Cur ctx={ctxFor(idx)} />
      </div>
      <div className={`ctrl${showCtrl ? ' show' : ''}`} aria-label="발표 조작">
        <button onClick={() => go(1)} title="목차">목차</button>
        <button onClick={() => go(idx - 1)} aria-label="이전 장표">←</button>
        <span className="pn">{idx + 1} / {SLIDES.length}</span>
        <button onClick={() => go(idx + 1)} aria-label="다음 장표">→</button>
        <button onClick={toggleFs} title="전체 화면 (F)">전체 화면</button>
        <a href="?print" target="_blank" rel="noreferrer" title="PDF 저장용 전체 보기">인쇄용</a>
      </div>
    </div>
  )
}

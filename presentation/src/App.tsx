import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type FC } from 'react'
import type { FrameCtx } from './frame'
import { Cover, Contents, Pivot, Exam, Problem, IssueTree, Select1, Select2, SolutionTree, Hypothesis, Design, Flow, Impl1, Impl2, Validation, Voice, Compare, Next } from './slides'

type S = { C: FC<{ ctx: FrameCtx }>; chapter: number | null; title: string }
const SLIDES: S[] = [
  { C: Cover, chapter: null, title: '표지' },
  { C: Contents, chapter: null, title: '목차' },
  { C: Pivot, chapter: 1, title: '피벗' },
  { C: Exam, chapter: 1, title: '시험 배경' },
  { C: Problem, chapter: 1, title: '문제 발견' },
  { C: IssueTree, chapter: 2, title: '이슈 트리' },
  { C: Select1, chapter: 2, title: '가설 선택 1' },
  { C: Select2, chapter: 2, title: '가설 선택 2' },
  { C: SolutionTree, chapter: 2, title: '솔루션 트리' },
  { C: Hypothesis, chapter: 2, title: '핵심 가설' },
  { C: Design, chapter: 3, title: '기능 설계' },
  { C: Flow, chapter: 3, title: '사용 흐름' },
  { C: Impl1, chapter: 3, title: '구현 1' },
  { C: Impl2, chapter: 3, title: '구현 2' },
  { C: Validation, chapter: 4, title: '검증 설계' },
  { C: Voice, chapter: 4, title: '사용자 반응' },
  { C: Compare, chapter: 4, title: '예상과 실제' },
  { C: Next, chapter: 5, title: '다음 라운드' },
]
const KEY = 'machbar-deck:page'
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
    document.title = `${idx + 1}. ${SLIDES[idx].title} · machbar AIP02 Round 2`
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

  const ctxFor = useMemo(() => (i: number): FrameCtx => ({ page: i + 1, total: SLIDES.length, chapterStart, go }), [go])

  if (printMode) {
    document.documentElement.classList.add('print-mode')
    return <div className="print-root">{SLIDES.map((s, i) => <s.C key={i} ctx={ctxFor(i)} />)}</div>
  }

  const Cur = SLIDES[idx].C
  return (
    <div className="stage" onMouseMove={() => { setShowCtrl(true); window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setShowCtrl(false), 1800) }}>
      <div className="slide-wrap" style={{ transform: `scale(${scale})` }}><Cur ctx={ctxFor(idx)} /></div>
      <div className={`ctrl${showCtrl ? ' show' : ''}`}>
        <button onClick={() => go(1)}>목차</button>
        <button onClick={() => go(idx - 1)} aria-label="이전">←</button>
        <span className="pn">{idx + 1} / {SLIDES.length}</span>
        <button onClick={() => go(idx + 1)} aria-label="다음">→</button>
        <button onClick={toggleFs}>전체 화면</button>
        <a href="?print" target="_blank" rel="noreferrer">인쇄용</a>
      </div>
    </div>
  )
}

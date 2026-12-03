import { useEffect } from 'react'
import { useRoute, match } from './lib/router'
import { useAppState, daysBetween, todayISO } from './lib/storage'
import { useVariant } from './lib/ab'
import Today from './pages/Today'
import PlanPage from './pages/PlanPage'
import ProfilePage from './pages/Profile'
import Evidence from './pages/Evidence'
import Practice, { RunSet, RunMock } from './pages/Practice'
import Review from './pages/Review'
import Resources from './pages/Resources'
import About from './pages/About'
import Lab from './pages/Lab'
import Notebook from './pages/Notebook'
import Diagnosis from './pages/Diagnosis'
import Research, { ResearchBadge } from './pages/Research'
import { EvidenceDrawer } from './components/Evidence'

function hashQuery(): URLSearchParams {
  const h = window.location.hash
  return new URLSearchParams(h.includes('?') ? h.split('?')[1] : '')
}

/** 사용자가 하려는 일 기준 메뉴 (Round 3 v2) */
const NAV: { path: string; label: string; short: string; also?: string[]; evidence?: boolean }[] = [
  { path: '/', label: '홈', short: '홈' },
  { path: '/plan', label: '공부 계획', short: '계획', also: ['/diagnosis', '/profile'] },
  { path: '/practice', label: '문제 풀기', short: '문제' },
  { path: '/notebook', label: '단어장', short: '단어장' },
  { path: '/review', label: '오답노트', short: '오답' },
  { path: '/evidence', label: '수험 가이드', short: '가이드', also: ['/resources'] },
]

export default function App() {
  const path = useRoute()
  const state = useAppState()
  const variant = useVariant()
  const showEvidence = variant !== 'A'

  useEffect(() => {
    document.title = 'machbar · 혼자서도 해낼 수 있으니까'
  }, [])

  // 집중 화면 (문제 풀이): 내비게이션 없이 전체 화면
  const run = match('/practice/run/:id', path)
  if (run) {
    const q = hashQuery()
    return <>
      <RunSet setId={run.id} mode={q.get('mode') === 'study' ? 'study' : 'exam'} taskId={q.get('task') ?? undefined} ui={q.get('ui') === 'legacy' ? 'legacy' : 'cbt'} />
      <ResearchBadge />
      <EvidenceDrawer />
    </>
  }
  const mock = match('/practice/mock/:id', path)
  if (mock) return <><RunMock mockId={mock.id} taskId={hashQuery().get('task') ?? undefined} ui={hashQuery().get('ui') === 'legacy' ? 'legacy' : 'cbt'} /><ResearchBadge /></>

  const needsProfile = !state.profile && (path === '/' || path === '/plan')
  let page
  if (needsProfile) page = <ProfilePage onboarding />
  else if (path === '/') page = <Today />
  else if (path === '/plan') page = <PlanPage />
  else if (path === '/profile') page = <ProfilePage />
  else if (path === '/evidence') page = showEvidence ? <Evidence /> : <div className="empty">이 테스트 모드에서는 제공되지 않는 화면입니다.</div>
  else if (path === '/practice') page = <Practice />
  else if (path === '/review') page = <Review />
  else if (path === '/resources') page = <Resources />
  else if (path === '/about') page = <About />
  else if (path === '/lab') page = <Lab />
  else if (path === '/notebook') page = <Notebook />
  else if (path === '/diagnosis') page = <Diagnosis />
  else if (path === '/research') page = <Research />
  else page = <div className="empty">페이지를 찾을 수 없습니다. <a className="link" href="#/">오늘의 학습으로</a></div>

  const p = state.profile
  const dleft = p ? daysBetween(todayISO(), p.examDate) : null
  // 근거 숨김 테스트 모드(A)에서는 수험 가이드가 공부 자료로 바로 열린다
  const nav = NAV.map((n) => (n.path === '/evidence' && !showEvidence ? { ...n, path: '/resources', also: [] } : n))
  const isOn = (n: (typeof NAV)[number]) => path === n.path || (n.also ?? []).includes(path)

  return (
    <div className="shell">
      <header className="topnav">
        <div className="topnav-inner">
          <a className="brand" href="#/"><span className="logo">m</span>machbar<span className="brand-tag">혼자서도 해낼 수 있으니까</span></a>
          <nav aria-label="주 메뉴">
            {nav.map((n) => (
              <a key={n.path} href={`#${n.path}`} className={isOn(n) ? 'active' : ''}>{n.label}</a>
            ))}
          </nav>
          <div className="right">
            <a className="icon-link hide-m" href="#/about">이용 안내</a>
            <a className="icon-link" href="#/profile">내 정보</a>
            {dleft != null && <span className="dday-pill">D-{dleft}</span>}
          </div>
        </div>
      </header>

      <main className="main">{page}</main>

      <nav className="tabbar" aria-label="하단 메뉴">
        {nav.map((n) => (
          <a key={n.path} href={`#${n.path}`} className={isOn(n) ? 'active' : ''}>{n.short}</a>
        ))}
      </nav>
      <EvidenceDrawer />
      <ResearchBadge />
      {variant !== 'default' && <span className="variant-badge">TEST {variant}</span>}
    </div>
  )
}

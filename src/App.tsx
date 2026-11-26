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
import { EvidenceDrawer } from './components/Evidence'

function hashQuery(): URLSearchParams {
  const h = window.location.hash
  return new URLSearchParams(h.includes('?') ? h.split('?')[1] : '')
}

const NAV = [
  { path: '/', label: '오늘', de: 'Heute' },
  { path: '/plan', label: '계획', de: 'Lernplan' },
  { path: '/practice', label: '연습', de: 'Übungen' },
  { path: '/review', label: '기록', de: 'Fehlerheft' },
  { path: '/evidence', label: '근거', de: 'Erfahrungen', evidence: true },
  { path: '/resources', label: '자료', de: 'Materialien' },
]

export default function App() {
  const path = useRoute()
  const state = useAppState()
  const variant = useVariant()
  const showEvidence = variant !== 'A'

  useEffect(() => {
    document.title = 'B2 Sprint — Goethe B2 Lesen·Hören 단기 학습'
  }, [])

  // 집중 화면 (문제 풀이): 내비게이션 없이 전체 화면
  const run = match('/practice/run/:id', path)
  if (run) {
    const q = hashQuery()
    return <>
      <RunSet setId={run.id} mode={q.get('mode') === 'study' ? 'study' : 'exam'} taskId={q.get('task') ?? undefined} />
      <EvidenceDrawer />
    </>
  }
  const mock = match('/practice/mock/:id', path)
  if (mock) return <RunMock mockId={mock.id} taskId={hashQuery().get('task') ?? undefined} />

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
  else page = <div className="empty">페이지를 찾을 수 없습니다. <a className="link" href="#/">오늘의 학습으로</a></div>

  const p = state.profile
  const dleft = p ? daysBetween(todayISO(), p.examDate) : null
  const nav = NAV.filter((n) => !n.evidence || showEvidence)

  return (
    <div className="shell">
      <aside className="sidebar">
        <a className="brand" href="#/">
          <div className="brand-mark">B2 <em>Sprint</em></div>
          <div className="brand-sub">Goethe-Zertifikat B2 · Lesen / Hören</div>
        </a>
        {dleft != null && (
          <div className="dday">
            <span className="small">시험까지</span>
            <b className="num">D-{dleft}</b>
          </div>
        )}
        <nav className="nav" aria-label="주 메뉴">
          {nav.map((n, i) => (
            <a key={n.path} href={`#${n.path}`} className={path === n.path ? 'active' : ''}>
              <span className="idx">{String(i + 1).padStart(2, '0')}</span>
              <span className="lbl">{n.label}<small>{n.de}</small></span>
            </a>
          ))}
        </nav>
        <div className="sidebar-foot">
          <a href="#/profile">프로필 · 데이터 관리</a>
          <a href="#/about">방법과 한계</a>
          <span>기록은 이 브라우저에만 저장됩니다.</span>
        </div>
      </aside>

      <header className="topbar">
        <a className="brand" href="#/"><div className="brand-mark">B2 <em>Sprint</em></div></a>
        <div className="row" style={{ gap: 12 }}>
          <a className="small" href="#/resources" style={{ textDecoration: 'none' }}>자료</a>
          <a className="small" href="#/profile" style={{ textDecoration: 'none' }}>프로필</a>
          {dleft != null && <span className="dd">D-<b className="num">{dleft}</b></span>}
        </div>
      </header>

      <main className="main">{page}</main>

      <nav className="tabbar" aria-label="하단 메뉴">
        {nav.filter((n) => n.path !== '/resources').slice(0, 5).map((n) => (
          <a key={n.path} href={`#${n.path}`} className={path === n.path ? 'active' : ''}>{n.label}</a>
        ))}
      </nav>
      <EvidenceDrawer />
      {variant !== 'default' && <span className="variant-badge">TEST {variant}</span>}
    </div>
  )
}

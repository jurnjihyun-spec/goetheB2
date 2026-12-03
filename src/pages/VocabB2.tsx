// Round 4: B2 어휘 학습 (문제를 풀기 전에도 학습할 수 있는 사전 구성 어휘)
// 첫 화면: 오늘의 단어(핵심) → 하루 목표 · 전체 현황 → 다시 보기 · 비슷한 말 비교 → 전체 어휘
// 학습: 독일어 → (탭/Space) 뜻 확인 → 몰라요·헷갈려요·알아요 → 다음. 새로고침해도 이어서.
import { useEffect, useMemo, useState } from 'react'
import { useAppState, todayISO, type VStatus, type AppState } from '../lib/storage'
import { B2_WORDS, FORM_GROUPS, MEANING_GROUPS, dayOf, dayDone, pinDay, rateWord, vocabStats, wordById, goalOf, unseen, loadSession, saveSession, estimateMinutes, type VSession, type B2Word } from '../lib/vocab'
import { EXPR_PAIRS, type ExprPair } from '../data/vocab/pairs'
import { apply, previewAdjust } from '../lib/adjust'
import { usePlan } from '../lib/usePlan'
import { navigate } from '../lib/router'
import { posKo } from '../components/Words'
import { VocabTest, TestPicker } from '../components/VocabTest'
import { wrongIds, type VScope } from '../lib/vtest'

const MARKS: { k: VStatus; label: string; key: string }[] = [
  { k: 'unknown', label: '몰라요', key: '1' },
  { k: 'confusing', label: '헷갈려요', key: '2' },
  { k: 'known', label: '알아요', key: '3' },
]
export const VSTATUS_LABEL: Record<VStatus, string> = { unknown: '몰라요', confusing: '헷갈려요', known: '알아요' }

const shuffle = <T,>(a: T[]) => { const d = [...a]; for (let k = d.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [d[k], d[j]] = [d[j], d[k]] } return d }
export const display = (w: B2Word) => (w.pos === 'n' && w.g ? `${w.g === 'der/die' ? 'der/die' : w.g} ${w.de}` : w.de)

type View = { v: 'home' } | { v: 'study' } | { v: 'test'; scope: VScope; n: number } | { v: 'compare'; tab: 'form' | 'meaning' | 'expr' } | { v: 'pairs'; deck: ExprPair[] } | { v: 'list' }

export default function VocabB2({ onFocus }: { onFocus: (focused: boolean) => void }) {
  const state = useAppState()
  const today = todayISO()
  const [view, setView] = useState<View>(() => { const s = loadSession(); return s && s.pos < s.queue.length ? { v: 'study' } : { v: 'home' } })
  useEffect(() => { onFocus(view.v === 'study' || view.v === 'pairs' || view.v === 'test') }, [view.v, onFocus])
  // 계획의 "B2 어휘" 과업에서 들어오면 바로 학습 시작
  useEffect(() => {
    if (window.location.hash.includes('start=1')) {
      startToday(state)
      setView({ v: 'study' })
      history.replaceState(null, '', '#/notebook')
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  // 복습 화면 등에서 어휘 테스트로 바로 들어오기 (#/notebook?test=wrong)
  useEffect(() => {
    const check = () => {
      const m = window.location.hash.match(/test=(today|learned|wrong|form|para)/)
      if (!m) return
      setView({ v: 'test', scope: m[1] as VScope, n: Date.now() })
      history.replaceState(null, '', '#/notebook')
    }
    check()
    window.addEventListener('hashchange', check)
    return () => window.removeEventListener('hashchange', check)
  }, [])

  const go = (v: View) => { setView(v); window.scrollTo(0, 0) }
  const test = (scope: VScope) => go({ v: 'test', scope, n: Date.now() })
  if (view.v === 'study') return <Study onExit={() => { saveSession(null); go({ v: 'home' }) }} onTest={() => test('today')} />
  if (view.v === 'test') return <VocabTest key={view.n} scope={view.scope} onExit={() => go({ v: 'home' })} onStudy={(title, ids) => { startDeck(title, ids, 'retry'); go({ v: 'study' }) }} />
  if (view.v === 'pairs') return <PairCards deck={view.deck} onExit={() => go({ v: 'compare', tab: 'expr' })} />
  if (view.v === 'compare') return <Compare tab={view.tab} onTab={(t) => setView({ v: 'compare', tab: t })} onBack={() => go({ v: 'home' })} onStudyGroup={(title, ids) => { startDeck(title, ids, 'group'); go({ v: 'study' }) }} onPairs={(deck) => go({ v: 'pairs', deck })} />
  if (view.v === 'list') return <AllWords onBack={() => go({ v: 'home' })} />
  return <Home state={state} today={today} onStudy={() => go({ v: 'study' })} onView={go} onTest={test} />
}

/** 오늘의 단어 세션: 복습 먼저(짧게), 그다음 신규. 이미 고른 단어는 빼고 시작 */
function startToday(s: AppState) {
  const today = todayISO()
  pinDay(today)
  const d = dayOf(s, today)
  const left = [...d.reviewIds, ...d.newIds].filter((id) => !d.rated[id])
  saveSession({ date: today, title: '오늘의 단어', queue: left.length ? left : [...d.reviewIds, ...d.newIds], pos: 0, first: {}, kind: 'today' })
}
function startDeck(title: string, ids: string[], kind: VSession['kind']) {
  saveSession({ date: todayISO(), title, queue: shuffle(ids), pos: 0, first: {}, kind })
}

function Home({ state, today, onStudy, onView, onTest }: { state: AppState; today: string; onStudy: () => void; onView: (v: View) => void; onTest: (s: VScope) => void }) {
  const plan = usePlan()
  const d = dayOf(state, today)
  const all = [...d.reviewIds, ...d.newIds]
  const rated = all.filter((id) => d.rated[id]).length
  const done = dayDone(d)
  const st = vocabStats(state, today)
  const goal = goalOf(state)
  const studyDays = plan ? plan.days.filter((x) => x.phase !== 'off').length : 0
  const left = unseen(state).length
  const need = studyDays ? Math.ceil(left / studyDays) : null
  const [custom, setCustom] = useState<string>('')
  const setGoal = (n: number) => apply((s) => previewAdjust(s, { profile: { vocabGoal: Math.max(5, Math.min(100, Math.round(n))) } }))
  const weak = (s: VStatus) => Object.entries(state.vocab.words).filter(([, w]) => w.s === s).map(([id]) => id)
  const wrong = wrongIds(state)
  const nextTask = plan?.days[0]?.tasks.find((t) => !state.tasks[t.id]?.done && t.action.type !== 'vocab')

  return (
    <div>
      <h2 className="vb-sec">단어 학습</h2>
      <section className={`nb-main vb-today${done ? ' done' : ''}`}>
        <div>
          <div className="vb-label">오늘의 단어</div>
          {all.length === 0 ? (
            <h2>오늘 학습할 단어가 없어요</h2>
          ) : done ? (
            <h2>오늘 단어 학습을 마쳤어요</h2>
          ) : (
            <h2>신규 {d.newIds.length}개{d.reviewIds.length ? ` · 복습 ${d.reviewIds.length}개` : ''}</h2>
          )}
          {all.length > 0 && (
            <>
              <p className="num">{rated} / {all.length} 학습 · 약 {estimateMinutes(d.newIds.length, d.reviewIds.length)}분</p>
              <div className="meter thin" style={{ marginTop: 10, maxWidth: 360 }}><span style={{ width: `${(rated / all.length) * 100}%` }} /></div>
            </>
          )}
          {all.length === 0 && <p>{left === 0 ? `준비된 B2 어휘 ${B2_WORDS.length}개를 모두 한 번씩 학습했어요. 복습할 단어가 생기면 여기에 나와요.` : '내일 다시 확인해 주세요.'}</p>}
        </div>
        {all.length > 0 && !done && <button className="btn primary big" onClick={() => { startToday(state); onStudy() }}>{rated ? '이어서 학습하기' : '오늘의 단어 시작'} →</button>}
        {done && (
          <div className="vb-done-actions">
            {nextTask ? <button className="btn primary" onClick={() => navigate('/')}>다음 공부: {nextTask.title} →</button> : <button className="btn primary" onClick={() => navigate('/')}>오늘의 학습으로</button>}
            {weak('unknown').length > 0 && <button className="btn" onClick={() => { startDeck('몰라요 단어 다시', weak('unknown'), 'retry'); onStudy() }}>몰라요 단어 한 번 더</button>}
          </div>
        )}
      </section>
      {done && <TestCta onTest={() => onTest('today')} />}

      <div className="vb-row">
        <div className="vb-goal">
          <span className="field-label" style={{ margin: 0 }}>하루 신규 단어</span>
          <div className="seg" role="group" aria-label="하루 신규 단어 수">
            {[20, 30, 50].map((n) => <button key={n} className={goal === n ? 'on' : ''} onClick={() => setGoal(n)}>{n}개</button>)}
            <button className={![20, 30, 50].includes(goal) ? 'on' : ''} onClick={() => setCustom(String(goal))}>직접{![20, 30, 50].includes(goal) ? ` ${goal}개` : ''}</button>
          </div>
          {custom !== '' && (
            <span className="row" style={{ gap: 6 }}>
              <input type="number" min={5} max={100} value={custom} onChange={(e) => setCustom(e.target.value)} style={{ width: 80, padding: '6px 8px' }} aria-label="하루 신규 단어 직접 입력" />
              <button className="btn sm" onClick={() => { setGoal(Number(custom) || goal); setCustom('') }}>적용</button>
            </span>
          )}
        </div>
        <p className="xs muted" style={{ margin: 0 }}>
          {left === 0 ? '신규 단어를 모두 학습했어요. 이제 복습만 나와요.' : need != null ? <>남은 신규 {left}개 · 시험 전 학습일 {studyDays}일 → 모두 한 번씩 보려면 하루 약 <b>{need}개</b>{need > goal ? ' (지금 목표로는 시험 전까지 다 보지 못해요)' : ''}</> : `남은 신규 ${left}개`}
          {' '}목표를 바꾸면 공부 계획의 어휘 과업도 같이 바뀌어요.
        </p>
      </div>

      <details className="panel vb-stats" aria-label="전체 어휘 학습 현황">
        <summary className="spread small"><b>B2 어휘 학습 현황</b><span className="num muted">{st.seen} / {st.total}개 학습</span></summary>
        <div className="meter" style={{ margin: '10px 0 14px' }}><span style={{ width: `${(st.seen / st.total) * 100}%` }} /></div>
        <div className="vb-counts">
          <div><span className="st st-known">알아요</span><b className="num">{st.known}</b></div>
          <div><span className="st st-confusing">헷갈려요</span><b className="num">{st.confusing}</b></div>
          <div><span className="st st-unknown">몰라요</span><b className="num">{st.unknown}</b></div>
          <div><span className="st st-new">오늘 복습할 단어</span><b className="num">{st.dueToday}</b></div>
        </div>
        <p className="xs muted" style={{ margin: '10px 0 0' }}>마지막으로 고른 상태 기준이에요. 한 번 알아요를 눌렀다고 외운 것으로 치지 않고, 4일 뒤부터 간격을 늘려 가며 다시 보여 줘요. 어휘 테스트 결과는 이 수에 더하지 않아요.</p>
      </details>

      <div className="nb-sub">
        <button onClick={() => onView({ v: 'compare', tab: 'form' })}>형태가 비슷한 단어 →</button>
        <button onClick={() => onView({ v: 'compare', tab: 'expr' })}>뜻이 비슷한 표현 →</button>
        <button onClick={() => onView({ v: 'list' })}>전체 {B2_WORDS.length}개 보기</button>
      </div>

      <h2 className="vb-sec">단어 테스트 <span className="xs muted">선택 · 객관식 10문항 안팎</span></h2>
      <p className="xs muted" style={{ margin: '0 0 10px' }}>학습한 단어를 제대로 기억하는지 확인하는 테스트예요. 보지 않아도 다음 학습은 그대로 이어져요.</p>
      <TestPicker onPick={onTest} />

      <h2 className="vb-sec">취약 어휘 복습</h2>
      <div className="nb-sub">
        <button disabled={!wrong.length} onClick={() => { startDeck('테스트에서 틀린 단어', wrong, 'retry'); onStudy() }}>테스트에서 틀린 단어 학습 <span className="num">{wrong.length}</span></button>
        <button disabled={wrong.length < 3} onClick={() => onTest('wrong')}>틀린 단어 다시 테스트 <span className="num">{wrong.length}</span></button>
        <button disabled={!weak('unknown').length} onClick={() => { startDeck('몰라요 단어 다시', weak('unknown'), 'retry'); onStudy() }}>몰라요 단어만 <span className="num">{weak('unknown').length}</span></button>
        <button disabled={!weak('confusing').length} onClick={() => { startDeck('헷갈려요 단어 다시', weak('confusing'), 'retry'); onStudy() }}>헷갈려요 단어만 <span className="num">{weak('confusing').length}</span></button>
      </div>
      <p className="xs muted" style={{ margin: '8px 0 0' }}>테스트에서 틀린 단어는 다음 학습일 복습에 먼저 나와요. 다시 테스트에서 맞히면 이 목록에서 빠져요.</p>
      <p className="xs muted" style={{ marginTop: 14 }}>
        B2 시험 대비를 위해 직접 고른 학습 어휘예요(개인 학습 서비스 wortkalr 어휘 + machbar 문항 핵심 어휘). 공식 Goethe 필수 단어 목록이나 출제 빈도로 검증된 목록은 아니에요.
      </p>
    </div>
  )
}

function Study({ onExit, onTest }: { onExit: () => void; onTest: () => void }) {
  const [s, setS] = useState<VSession | null>(() => loadSession())
  const [flip, setFlip] = useState(false)
  const state = useAppState()
  const id = s ? s.queue[s.pos] : undefined
  const w = id ? wordById(id) : undefined
  const today = todayISO()
  const day = state.vocab.days[today]

  const update = (next: VSession) => { setS(next); saveSession(next) }
  const mark = (k: VStatus) => {
    if (!s || !id || !flip) return
    rateWord(id, k, today)
    const queue = [...s.queue]
    // 세션 안 반복: 몰라요 4장 뒤, 헷갈려요 8장 뒤에 다시
    if (k !== 'known') queue.splice(Math.min(queue.length, s.pos + 1 + (k === 'unknown' ? 4 : 8)), 0, id)
    update({ ...s, queue, pos: s.pos + 1, first: s.first[id] ? s.first : { ...s.first, [id]: k } })
    setFlip(false)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'INPUT') return
      if (!w) return
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setFlip((f) => !f) }
      else if (flip) { const m = MARKS.find((x) => x.key === e.key); if (m) mark(m.k) }
      else if (e.key === 'Escape') onExit()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!s) return null
  const uniq = Object.keys(s.first)
  const total = new Set(s.queue).size
  if (!w) {
    const of = (k: VStatus) => uniq.filter((x) => s.first[x] === k)
    const plan = s.kind === 'today'
    return (
      <div className="study">
        <div className="study-bar"><b>{s.title}</b><button className="btn sm" onClick={onExit}>단어장으로</button></div>
        <div className="study-end">
          <h2>{uniq.length}개를 학습했어요</h2>
          <div className="end-stats">
            <span className="st st-known">알아요 {of('known').length}</span>
            <span className="st st-confusing">헷갈려요 {of('confusing').length}</span>
            <span className="st st-unknown">몰라요 {of('unknown').length}</span>
          </div>
          {plan && day && dayDone(day) && <p className="small" style={{ marginTop: 14 }}>오늘의 어휘 과업을 완료했어요. 공부 계획과 홈에도 완료로 표시돼요.</p>}
          {plan && Object.keys(day?.rated ?? {}).length >= 3 && <TestCta onTest={() => { saveSession(null); onTest() }} />}
          <div className="vb-end-actions">
            {of('unknown').length > 0 && <button className="btn primary" onClick={() => { startDeck('몰라요 단어 다시', of('unknown'), 'retry'); setS(loadSession()) }}>몰라요 단어만 다시 ({of('unknown').length})</button>}
            {of('confusing').length > 0 && <button className={`btn${of('unknown').length ? '' : ' primary'}`} onClick={() => { startDeck('헷갈려요 단어 다시', of('confusing'), 'retry'); setS(loadSession()) }}>헷갈려요 단어만 다시 ({of('confusing').length})</button>}
            <button className="btn" onClick={() => { saveSession(null); navigate('/') }}>오늘의 학습으로 돌아가기</button>
          </div>
        </div>
      </div>
    )
  }
  const kindLabel = s.kind !== 'today' ? '' : day?.reviewIds.includes(w.id) ? '복습' : day?.newIds.includes(w.id) ? '신규' : ''
  const meta = [posKo(w.pos), w.sep ? '분리동사' : '', w.gov].filter(Boolean).join(' · ')
  return (
    <div className="study vb-study">
      <div className="study-bar">
        <b>{s.title}</b>
        <span className="num muted">{Math.min(uniq.length + (s.first[w.id] ? 0 : 1), total)} / {total}</span>
        <button className="btn sm" onClick={onExit}>그만하기</button>
      </div>
      <div className="study-progress"><span style={{ width: `${(uniq.length / Math.max(1, total)) * 100}%` }} /></div>
      <button className={`fc${flip ? ' back' : ''}`} onClick={() => setFlip((f) => !f)} aria-label={flip ? '카드 앞면 보기' : '뜻 확인'}>
        <div>
          <div className="xs muted vb-kind">{kindLabel || (s.first[w.id] ? '다시' : '')}</div>
          <div className="fc-front de">{display(w)}</div>
          {flip && (
            <div className="fc-back">
              <div className="fc-ko">{w.ko}</div>
              {meta && <div className="xs muted" style={{ marginTop: 6 }}>{meta}</div>}
              {w.note && <div className="xs muted" style={{ marginTop: 4 }}>{w.note}</div>}
            </div>
          )}
        </div>
        {!flip && <div className="fc-hint xs muted">뜻을 떠올린 뒤 눌러서 확인 <kbd>Space</kbd></div>}
      </button>
      <div className="fc-actions vb-actions" style={{ visibility: flip ? 'visible' : 'hidden' }} aria-hidden={!flip}>
        {MARKS.map((m) => <button key={m.k} className={`btn ${m.k}`} onClick={() => mark(m.k)}>{m.label} <kbd className="hide-m">{m.key}</kbd></button>)}
      </div>
    </div>
  )
}

function Compare({ tab, onTab, onBack, onStudyGroup, onPairs }: { tab: 'form' | 'meaning' | 'expr'; onTab: (t: 'form' | 'meaning' | 'expr') => void; onBack: () => void; onStudyGroup: (title: string, ids: string[]) => void; onPairs: (d: ExprPair[]) => void }) {
  const state = useAppState()
  const groups = tab === 'form' ? FORM_GROUPS : MEANING_GROUPS
  const REL: Record<ExprPair['rel'], { label: string; cls: string }> = { same: { label: '바꿔 쓸 수 있음', cls: 'st-known' }, close: { label: '비슷하지만 다름', cls: 'st-confusing' }, differs: { label: '뜻이 다름 · 함정', cls: 'st-unknown' } }
  return (
    <div>
      <div className="spread" style={{ marginBottom: 12 }}>
        <div className="seg" role="tablist">
          <button className={tab === 'form' ? 'on' : ''} onClick={() => onTab('form')}>형태가 비슷한 단어 {FORM_GROUPS.length}</button>
          <button className={tab === 'meaning' ? 'on' : ''} onClick={() => onTab('meaning')}>뜻이 비슷한 단어 {MEANING_GROUPS.length}</button>
          <button className={tab === 'expr' ? 'on' : ''} onClick={() => onTab('expr')}>바꿔 말하기 표현 {EXPR_PAIRS.length}</button>
        </div>
        <button className="btn sm" onClick={onBack}>← 단어장</button>
      </div>
      {tab === 'expr' ? (
        <>
          <div className="row" style={{ justifyContent: 'space-between', marginBottom: 10 }}>
            <p className="small muted" style={{ margin: 0 }}>지문과 선택지에서 서로 바꿔 쓰이는 표현이에요. 항상 같은 뜻은 아니어서 차이를 함께 적었어요.</p>
            <button className="btn sm primary" onClick={() => onPairs(shuffle(EXPR_PAIRS))}>카드로 연습</button>
          </div>
          <div className="vb-pairs">
            {EXPR_PAIRS.map((p) => (
              <div key={p.a} className="vb-pair">
                <div className="de b">{p.a} <span className="muted">↔</span> {p.b}</div>
                <span className={`st ${REL[p.rel].cls}`}>{REL[p.rel].label}</span>
                <div className="small">{p.note}</div>
                {p.ex && <div className="xs muted de">{p.ex}</div>}
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          <p className="small muted">{tab === 'form' ? '같은 어근이나 비슷한 전철을 가진 단어 묶음이에요. 묶음째 카드로 학습하면 차이가 잘 보여요.' : '뜻이 가까운 단어 묶음이에요. 독해 선택지에서 서로 바꿔 쓰이는 경우가 많아요.'}</p>
          <div className="vb-groups">
            {groups.map((g) => (
              <div key={g.title} className="vb-group">
                <div className="spread"><b>{g.title}</b><button className="btn ghost sm" onClick={() => onStudyGroup(g.title, g.words)}>카드로 학습</button></div>
                <table className="cmp-table"><tbody>
                  {g.words.map((id) => {
                    const w = wordById(id)!
                    const vs = state.vocab.words[id]?.s
                    return <tr key={id}><td className="de b">{display(w)}</td><td>{w.ko}</td><td>{vs && <span className={`st st-${vs}`}>{VSTATUS_LABEL[vs]}</span>}</td></tr>
                  })}
                </tbody></table>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

function PairCards({ deck, onExit }: { deck: ExprPair[]; onExit: () => void }) {
  const [i, setI] = useState(0)
  const [flip, setFlip] = useState(false)
  const p = deck[i]
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (flip) { setFlip(false); setI((x) => x + 1) } else setFlip(true) }
      else if (e.key === 'Escape') onExit()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
  if (!p) return (
    <div className="study"><div className="study-end"><h2>{deck.length}개 표현을 모두 봤어요</h2><div className="vb-end-actions"><button className="btn primary" onClick={onExit}>목록으로</button></div></div></div>
  )
  return (
    <div className="study vb-study">
      <div className="study-bar"><b>바꿔 말하기 표현</b><span className="num muted">{i + 1} / {deck.length}</span><button className="btn sm" onClick={onExit}>그만하기</button></div>
      <button className={`fc${flip ? ' back' : ''}`} onClick={() => setFlip((f) => !f)}>
        <div>
          <div className="xs muted">이 표현과 바꿔 쓸 수 있을까?</div>
          <div className="fc-front de" style={{ fontSize: 24 }}>{p.a}</div>
          {flip && <div className="fc-back"><div className="fc-ko de">{p.b}</div><div className="small" style={{ marginTop: 8 }}>{p.note}</div>{p.ex && <div className="xs muted de" style={{ marginTop: 6 }}>{p.ex}</div>}</div>}
        </div>
      </button>
      <div className="fc-actions vb-actions" style={{ visibility: flip ? 'visible' : 'hidden' }}><button className="btn primary" onClick={() => { setFlip(false); setI((x) => x + 1) }}>다음 →</button></div>
    </div>
  )
}

function AllWords({ onBack }: { onBack: () => void }) {
  const state = useAppState()
  const [q, setQ] = useState('')
  const [f, setF] = useState<'all' | 'unseen' | VStatus>('all')
  const [n, setN] = useState(60)
  const list = useMemo(() => B2_WORDS.filter((w) => {
    const s = state.vocab.words[w.id]?.s
    if (f === 'unseen' ? !!s : f !== 'all' && s !== f) return false
    const t = q.trim().toLowerCase()
    return !t || w.de.toLowerCase().includes(t) || w.ko.includes(t)
  }), [state.vocab.words, q, f])
  return (
    <div>
      <div className="spread" style={{ marginBottom: 12 }}>
        <h2 style={{ margin: 0 }}>B2 어휘 전체 <span className="muted num" style={{ fontSize: 16 }}>{B2_WORDS.length}</span></h2>
        <button className="btn sm" onClick={onBack}>← 단어장</button>
      </div>
      <div className="row" style={{ gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
        <input className="nb-search" placeholder="독일어·뜻 검색" value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="seg">
          {([['all', '전체'], ['unseen', '아직 안 봄'], ['unknown', '몰라요'], ['confusing', '헷갈려요'], ['known', '알아요']] as const).map(([k, l]) => <button key={k} className={f === k ? 'on' : ''} onClick={() => setF(k)}>{l}</button>)}
        </div>
      </div>
      <div className="panel tight">
        <table className="table vb-table"><tbody>
          {list.slice(0, n).map((w) => {
            const vs = state.vocab.words[w.id]?.s
            return <tr key={w.id}><td className="de b">{display(w)}</td><td>{w.ko}{w.gov && <div className="xs muted de">{w.gov}</div>}</td><td className="xs muted">{posKo(w.pos)}{w.sep ? ' · 분리' : ''}</td><td>{vs && <span className={`st st-${vs}`}>{VSTATUS_LABEL[vs]}</span>}</td></tr>
          })}
        </tbody></table>
        {list.length > n && <button className="btn sm" style={{ marginTop: 10 }} onClick={() => setN((x) => x + 120)}>더 보기 ({list.length - n})</button>}
        {!list.length && <div className="empty">해당하는 단어가 없어요.</div>}
      </div>
    </div>
  )
}

/** 단어 학습을 마친 뒤 테스트 안내 (선택) */
function TestCta({ onTest }: { onTest: () => void }) {
  return (
    <div className="vt-cta">
      <span>오늘 학습한 단어를 제대로 기억하고 있는지 확인해 보세요.</span>
      <button className="btn primary sm" onClick={onTest}>어휘 테스트 시작</button>
    </div>
  )
}

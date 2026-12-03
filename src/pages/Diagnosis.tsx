// Round 4: 간편 학습 진단 (전체 모의고사 없이 5~10분)
// 결과는 공식 점수·등급이 아니라 "먼저 공부할 영역"이며, 공부 계획의 Teil 비중과 어휘 목표에 반영된다.
import { useEffect, useRef, useState } from 'react'
import { useAppState, setState, getState, saveProfile, todayISO, type DiagnosisResult, type ModulesChoice, type Profile } from '../lib/storage'
import { AREA_INFO, itemsFor, estimateMinutes, type DiagArea, type DiagItem } from '../data/diagnosis'
import { navigate } from '../lib/router'
import { teilInfo } from '../data/official'

const LETTERS = ['a', 'b', 'c']

export function scoreDiagnosis(items: DiagItem[], answers: Record<string, number | null>): DiagnosisResult['areas'] {
  const areas: DiagnosisResult['areas'] = {}
  for (const it of items) {
    const a = areas[it.area] ?? { correct: 0, total: 0 }
    a.total++
    if (answers[it.id] === it.answer) a.correct++
    areas[it.area] = a
  }
  return areas
}

type Verdict = 'priority' | 'more' | 'stable'
export function verdictOf(r: { correct: number; total: number }): Verdict {
  const x = r.correct / r.total
  return x < 0.5 ? 'priority' : x < 1 ? 'more' : 'stable'
}
const VERDICT: Record<Verdict, { label: string; cls: string }> = {
  priority: { label: '우선 학습', cls: 'st-unknown' },
  more: { label: '추가 연습', cls: 'st-confusing' },
  stable: { label: '이번 진단에서 안정적', cls: 'st-known' },
}
/** 어휘 정답률로 정하는 권장 하루 신규 어휘 수 */
export function recommendedGoal(areas: DiagnosisResult['areas']): number {
  const v = areas.vocab
  if (!v) return 30
  const x = v.correct / v.total
  return x < 0.5 ? 40 : x < 1 ? 30 : 20
}

const teilName = (key: string) => {
  const [m, t] = key.split('-')
  const info = teilInfo(m as 'lesen' | 'hoeren', Number(t))
  return `${m === 'lesen' ? 'Lesen' : 'Hören'} Teil ${t}${info ? ` (${info.titleKo})` : ''}`
}
const josa = (w: string, a: string, b: string) => {
  const c = w.charCodeAt(w.length - 1)
  return c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b
}

export default function Diagnosis() {
  const state = useAppState()
  const p = state.profile
  const modules: ModulesChoice = state.diagDraft?.modules ?? p?.modules ?? 'both'
  const items = itemsFor(modules)
  const draft = state.diagDraft
  useEffect(() => { window.scrollTo(0, 0) }, [draft?.index])

  if (!p) return <div className="empty">먼저 시험 정보를 입력해 주세요. <a className="link" href="#/">시작하기</a></div>
  if (draft && draft.index < items.length) return <Question items={items} />
  if (p.diagnosis && !draft) return <Result items={itemsFor(p.diagnosis.modules)} result={p.diagnosis} profile={p} onRetry={() => startDraft(modules)} />
  return <Intro items={items} modules={modules} onStart={() => startDraft(modules)} />
}

function startDraft(modules: ModulesChoice) {
  setState((s) => ({ ...s, diagDraft: { modules, index: 0, answers: {}, startedAt: new Date().toISOString() } }))
}

function Intro({ items, modules, onStart }: { items: DiagItem[]; modules: ModulesChoice; onStart: () => void }) {
  const counts = new Map<DiagArea, number>()
  for (const i of items) counts.set(i.area, (counts.get(i.area) ?? 0) + 1)
  const skip = () => {
    const p = useAppStateSnapshot()
    if (p) saveProfile({ ...p, startMode: p.startMode === 'diagnosis' && !p.diagnosis ? 'skip' : p.startMode })
    navigate('/')
  }
  return (
    <div className="diag">
      <header className="page-head" style={{ gridTemplateColumns: '1fr' }}>
        <div>
          <div className="eyebrow">공부 계획 · 간편 학습 진단</div>
          <h1>모의고사 없이, 먼저 공부할 영역 찾기</h1>
          <p>약 <b>{estimateMinutes(items)}분</b>, <b>{items.length}문항</b>이에요. 결과는 공부 계획의 Teil별 시간 비중과 하루 어휘량에 바로 반영돼요.</p>
        </div>
      </header>
      <div className="panel diag-intro">
        <h3>문항 구성 ({modules === 'both' ? 'Lesen·Hören' : modules === 'lesen' ? 'Lesen만' : 'Hören만'})</h3>
        <ul className="diag-areas">
          {[...counts.entries()].map(([a, n]) => (
            <li key={a}><b>{AREA_INFO[a].label}</b> <span className="num muted">{n}문항</span><div className="xs muted">{AREA_INFO[a].what}</div></li>
          ))}
        </ul>
        <p className="small" style={{ marginBottom: 0 }}>
          공식 시험 점수나 CEFR 등급을 계산하지 않아요. 문항 수가 적어서 <b>학습 우선순위를 정하기 위한 참고</b>로만 써요. 모르는 문제는 "잘 모르겠어요"를 눌러 주세요. 그래야 결과가 정확해져요.
          {modules !== 'lesen' && ' 듣기 문항은 소리가 나와요(문항마다 2번까지 재생).'}
        </p>
      </div>
      <div className="row" style={{ marginTop: 18, gap: 10 }}>
        <button className="btn primary big" onClick={onStart}>진단 시작 →</button>
        <button className="btn ghost" onClick={skip}>건너뛰고 기본 계획으로 시작</button>
      </div>
    </div>
  )
}

/** 렌더 바깥에서 최신 프로필을 읽기 위한 도우미 */
function useAppStateSnapshot(): Profile | null { return getState().profile }

function Question({ items }: { items: DiagItem[] }) {
  const state = useAppState()
  const d = state.diagDraft!
  const it = items[d.index]
  const chosen = d.answers[it.id]
  const set = (patch: Partial<typeof d>) => setState((s) => ({ ...s, diagDraft: s.diagDraft ? { ...s.diagDraft, ...patch } : null }))
  const choose = (v: number | null) => set({ answers: { ...d.answers, [it.id]: v } })
  const next = () => {
    if (d.index + 1 < items.length) { set({ index: d.index + 1 }); return }
    // 마지막 문항: 결과를 프로필에 저장하고 진단 기록은 지운다
    const result: DiagnosisResult = { date: todayISO(), modules: d.modules, answers: d.answers, areas: scoreDiagnosis(items, d.answers) }
    setState((s) => {
      if (!s.profile) return s
      const hasScores = s.profile.lesenScore != null || s.profile.hoerenScore != null || Object.values(s.profile.teilScores).some((v) => v != null)
      const startMode = s.profile.startMode === 'mock' && hasScores ? 'mock' : 'diagnosis'
      return { ...s, diagDraft: null, profile: { ...s.profile, diagnosis: result, startMode, updatedAt: new Date().toISOString() } }
    })
  }
  return (
    <div className="diag diag-q">
      <div className="study-bar">
        <span className="tag sage">{AREA_INFO[it.area].label}</span>
        <span className="num muted">{d.index + 1} / {items.length}</span>
        <button className="btn sm" onClick={() => navigate('/')}>나중에 이어서</button>
      </div>
      <div className="study-progress"><span style={{ width: `${(d.index / items.length) * 100}%` }} /></div>
      <div className="panel diag-card">
        {it.audio && <AudioOnce key={it.id} src={it.audio} />}
        {it.text && <p className="de diag-text">{it.text}</p>}
        <h2 className="de diag-question">{it.question}</h2>
        <div className="diag-options" role="radiogroup">
          {it.options.map((o, k) => (
            <button key={k} role="radio" aria-checked={chosen === k} className={`diag-opt${chosen === k ? ' on' : ''}`} onClick={() => choose(k)}>
              <span className="l">{LETTERS[k]}</span><span className="de">{o}</span>
            </button>
          ))}
          <button role="radio" aria-checked={chosen === null && it.id in d.answers} className={`diag-opt dunno${chosen === null && it.id in d.answers ? ' on' : ''}`} onClick={() => choose(null)}>잘 모르겠어요</button>
        </div>
      </div>
      <div className="row" style={{ justifyContent: 'space-between', marginTop: 14 }}>
        <button className="btn" disabled={d.index === 0} onClick={() => set({ index: d.index - 1 })}>← 이전</button>
        <button className="btn primary big" disabled={!(it.id in d.answers)} onClick={next}>{d.index + 1 === items.length ? '결과 보기' : '다음'} →</button>
      </div>
    </div>
  )
}

function AudioOnce({ src }: { src: string }) {
  const [plays, setPlays] = useState(0)
  const [playing, setPlaying] = useState(false)
  const ref = useRef<HTMLAudioElement | null>(null)
  useEffect(() => () => { ref.current?.pause() }, [])
  const play = () => {
    if (plays >= 2 || playing) return
    const a = ref.current ?? new Audio(`${import.meta.env.BASE_URL}audio/${src}`)
    ref.current = a
    a.currentTime = 0
    a.onended = () => setPlaying(false)
    a.play().then(() => { setPlaying(true); setPlays((x) => x + 1) }).catch(() => setPlaying(false))
  }
  return (
    <div className="diag-audio">
      <button className="btn primary" onClick={play} disabled={plays >= 2 || playing}>{playing ? '재생 중…' : plays === 0 ? '▶ 듣기' : '▶ 한 번 더 듣기'}</button>
      <span className="xs muted">남은 재생 {2 - plays}회 · 음성은 합성 음성(SVOX Pico)이에요</span>
    </div>
  )
}

function Result({ items, result, profile, onRetry }: { items: DiagItem[]; result: DiagnosisResult; profile: Profile; onRetry: () => void }) {
  const rec = recommendedGoal(result.areas)
  const [goal, setGoal] = useState(profile.vocabGoal ?? rec)
  const rows = (Object.entries(result.areas) as [DiagArea, { correct: number; total: number }][]).map(([a, r]) => ({ a, r, v: verdictOf(r), x: r.correct / r.total }))
  rows.sort((x, y) => x.x - y.x || x.a.localeCompare(y.a))
  const pri = rows.filter((r) => r.v === 'priority').map((r) => AREA_INFO[r.a].label)
  const more = rows.filter((r) => r.v === 'more').map((r) => AREA_INFO[r.a].label)
  const stable = rows.filter((r) => r.v === 'stable').map((r) => AREA_INFO[r.a].label)
  const j = (l: string[]) => l.join(' · ')
  let head: string
  if (pri.length) head = `${j(pri)} 학습을 우선 진행하는 것을 추천합니다.`
  else if (more.length) head = `${j(more)}${josa(more[more.length - 1], '을', '를')} 조금 더 연습하는 것을 추천합니다.`
  else head = '이번 진단에서는 모든 영역을 맞혔어요. 실전 문제풀이 비중을 높여 시간 배분을 연습해요.'
  let sub = ''
  if (stable.length && (pri.length || more.length)) sub = `${j(stable)}에서는 안정적인 결과를 보였으나, ${j(more.length ? more : pri)}${josa((more.length ? more : pri).slice(-1)[0], '을', '를')} 추가로 연습하는 것이 좋겠습니다.`
  else if (pri.length && more.length) sub = `${j(more)}도 추가로 연습하는 것이 좋겠습니다.`
  const order = rows.filter((r) => r.v !== 'stable')
  const teile = [...new Set(order.flatMap((r) => AREA_INFO[r.a].teile))]
  const apply = () => { saveProfile({ ...profile, vocabGoal: goal }); navigate('/') }

  return (
    <div className="diag">
      <header className="page-head" style={{ gridTemplateColumns: '1fr' }}>
        <div>
          <div className="eyebrow">간편 학습 진단 결과 · {result.date}</div>
          <h1 className="diag-head">{head}</h1>
          {sub && <p>{sub}</p>}
        </div>
      </header>
      <div className="cols cols-2-1">
        <section>
          <div className="panel tight">
            <table className="table diag-table"><tbody>
              {rows.map(({ a, r, v }) => (
                <tr key={a}>
                  <td><b>{AREA_INFO[a].label}</b><div className="xs muted">{AREA_INFO[a].teile.length ? AREA_INFO[a].teile.map((t) => t.replace('lesen-', 'Lesen T').replace('hoeren-', 'Hören T')).join(' · ') : '모든 Teil의 기초'}</div></td>
                  <td className="num">{r.correct} / {r.total}</td>
                  <td><span className={`st ${VERDICT[v].cls}`}>{VERDICT[v].label}</span></td>
                </tr>
              ))}
            </tbody></table>
            <p className="xs muted" style={{ margin: '8px 0 0' }}>영역마다 2~4문항으로 본 결과라 능력을 확정하는 평가가 아니에요. 공식 점수·CEFR 등급·합격 가능성을 계산하지 않아요.</p>
          </div>

          <h3 style={{ marginTop: 22 }}>추천 학습 순서</h3>
          <ol className="diag-order">
            {order.map((r) => <li key={r.a}><b>{AREA_INFO[r.a].label}</b>{r.a === 'vocab' ? ` · 매일 B2 어휘 ${goal}개` : ` · ${AREA_INFO[r.a].teile.map(teilName).join(', ')} 연습 비중을 높여요`}</li>)}
            {!order.some((r) => r.a === 'vocab') && <li><b>B2 어휘</b> · 매일 {goal}개 (문제풀이와 별개로)</li>}
            <li>유형별 문제풀이 → 해설·오답 복습 (공부 계획에서 날짜별로 안내)</li>
          </ol>
          {teile.length > 0 && <p className="small">추천 문제풀이 영역: <b>{teile.map(teilName).join(', ')}</b></p>}

          <details className="panel why" style={{ marginTop: 14 }}>
            <summary>문항별 정답과 해설 보기</summary>
            {items.map((it, i) => {
              const a = result.answers[it.id]
              const ok = a === it.answer
              return (
                <div key={it.id} className="diag-review">
                  <div className="small"><b>{i + 1}. {AREA_INFO[it.area].label}</b> · <span className={ok ? 'ok-text' : 'err-text'}>{ok ? '맞음' : a == null ? '잘 모르겠어요' : `고른 답 ${LETTERS[a]}`}</span> · 정답 {LETTERS[it.answer]}</div>
                  {(it.text || it.script) && <div className="de xs muted" style={{ marginTop: 4 }}>{it.text ?? `[듣기] ${it.script}`}</div>}
                  <div className="de small" style={{ marginTop: 4 }}>{it.question} → {it.options[it.answer]}</div>
                  <div className="small" style={{ marginTop: 4 }}>{it.explain}</div>
                </div>
              )
            })}
          </details>
        </section>
        <aside className="stack">
          <div className="panel">
            <h3 style={{ marginTop: 0 }}>하루 신규 어휘</h3>
            <p className="small muted" style={{ marginTop: 0 }}>어휘 문항 결과로 권장: <b>{rec}개</b></p>
            <div className="seg">{[20, 30, 40, 50].map((n) => <button key={n} className={goal === n ? 'on' : ''} onClick={() => setGoal(n)}>{n}개</button>)}</div>
            <p className="xs muted">나중에 단어장이나 공부 계획에서 바꿀 수 있어요.</p>
            <button className="btn primary big" style={{ width: '100%', marginTop: 8 }} onClick={apply}>이 결과로 공부 계획 만들기 →</button>
          </div>
          <button className="btn ghost sm" onClick={onRetry}>진단 다시 하기</button>
        </aside>
      </div>
    </div>
  )
}

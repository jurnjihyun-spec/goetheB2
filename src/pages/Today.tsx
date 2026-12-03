import { usePlan } from '../lib/usePlan'
import { useAppState, setTask, saveSnapshot } from '../lib/storage'
import { TaskList, startTask, startLabel, moduleLabel, HowTo } from '../components/TaskCard'
import { openEvidence } from '../components/Evidence'
import { useShowEvidence } from '../lib/ab'
import { getSet } from '../data/practice'
import { EXPERIENCES } from '../data/db'
import { HEADLINES } from '../data/howto'
import { matchExperience } from '../lib/matching'
import { RAW_PASS } from '../data/official'
import { navigate } from '../lib/router'
import { useState } from 'react'
import { useNotebook } from '../lib/notebook'
import { progress, leftovers, recentActivity } from '../lib/progress'
import { LeftoverPanel, ProgressPanel } from '../components/PlanTools'

const WEEKDAY = ['일', '월', '화', '수', '목', '금', '토']

export function ModuleMeter({ raw, label }: { raw: number | null; label: string }) {
  return (
    <div>
      <div className="spread small"><span>{label}</span><span className="num">{raw == null ? '·' : `${Math.round(raw)} / 30`}</span></div>
      <div className="meter" style={{ marginTop: 6 }}>
        <span style={{ width: `${raw == null ? 0 : (raw / 30) * 100}%` }} />
        <i className="pass" style={{ left: `${(RAW_PASS / 30) * 100}%` }} />
      </div>
    </div>
  )
}

function ScoreCard({ module, raw }: { module: 'lesen' | 'hoeren'; raw: number | null }) {
  const name = module === 'lesen' ? 'Lesen' : 'Hören'
  const need = raw == null ? null : Math.max(0, RAW_PASS - Math.round(raw))
  return (
    <div className="score-card">
      <div className="k">{name} 지금 점수</div>
      <div className="v">{raw == null ? '?' : Math.round(raw)}<small> / 30문제</small></div>
      <div className="meter">
        <span style={{ width: `${raw == null ? 0 : (raw / 30) * 100}%` }} />
        <i className="pass" style={{ left: `${(RAW_PASS / 30) * 100}%` }} title="합격선 18문제" />
      </div>
      <div className="s">
        {raw == null ? '아직 몰라요. 이 영역 문제를 풀면 채워져요.' : need === 0 ? <>합격선(18문제)을 넘었어요. <b>여유를 3문제 더</b> 만들어 봐요.</> : <>합격선 18문제까지 <b>{need}문제</b> 더</>}
      </div>
    </div>
  )
}

export default function Today() {
  const plan = usePlan()
  const state = useAppState()
  const showEvidence = useShowEvidence()
  const [showHow, setShowHow] = useState(false)
  const nb = useNotebook()
  if (!plan || !state.profile) return null
  const openWrong = Object.values(state.wrongNotes).filter((n) => !n.resolved).length
  const words = Object.values(nb.words)
  const toLearn = words.filter((w) => w.status !== 'known').length
  const p = state.profile
  const todayPlan = plan.days[0]
  const tasks = todayPlan?.tasks ?? []
  const doneCount = tasks.filter((t) => state.tasks[t.id]?.done).length
  const next = tasks.find((t) => !state.tasks[t.id]?.done)
  const exam = new Date(p.examDate + 'T00:00:00')
  const recent = [...state.attempts].reverse().slice(0, 4)
  const prog = progress(state, plan)
  const late = leftovers(state, plan)
  const last = recentActivity(state)
  const diagPending = p.startMode === 'diagnosis' && !p.diagnosis
  const matches = EXPERIENCES.map((e) => ({ e, m: matchExperience(e, p) })).sort((a, b) => b.m.relevance - a.m.relevance).slice(0, 3)

  return (
    <div>
      <header className="page-head">
        <div>
          <div className="eyebrow">시험까지 {plan.daysLeft}일 · {exam.getMonth() + 1}월 {exam.getDate()}일 ({WEEKDAY[exam.getDay()]})</div>
          <h1>오늘 할 공부</h1>
          <p>{todayPlan?.phase === 'off' ? '오늘은 쉬는 날로 정했어요. 내일 계획은 공부 계획에서 볼 수 있어요.' : tasks.length ? `${tasks.length}개, 약 ${todayPlan.minutes}분이에요. 위에서부터 하나씩 하면 돼요. 어휘와 문제풀이 중 무엇을 먼저 해도 괜찮아요.` : plan.notes[0] ?? '오늘은 할 일이 없어요.'}</p>
          {last && <p className="small muted" style={{ marginTop: 4 }}>최근 학습: {last.label} · {last.at.slice(5, 10).replace('-', '/')}</p>}
        </div>
      </header>

      {tasks.length > 0 && (
        <div className="progress-line">
          <span className="num"><b>{doneCount}</b> / {tasks.length} 완료</span>
          <div className="meter thin"><span style={{ width: `${(doneCount / tasks.length) * 100}%` }} /></div>
        </div>
      )}

      {diagPending && (
        <div className="notice spread" style={{ marginBottom: 14 }}>
          <span>간편 학습 진단을 마치면 결과가 계획의 Teil 비중과 어휘량에 반영돼요. 지금은 기본 계획이에요.</span>
          <button className="btn sm primary" onClick={() => navigate('/diagnosis')}>{state.diagDraft ? `진단 이어서 하기 (${state.diagDraft.index + 1}번부터)` : '진단 시작'}</button>
        </div>
      )}

      {next ? (
        <section className="hero" aria-label="지금 할 것">
          <div>
            <span className="label">지금 할 것 · {moduleLabel(next)} · {next.minutes}분</span>
            <h2>{next.title}</h2>
            <p>{next.steps[0]}</p>
            <button className="btn ghost sm" style={{ marginTop: 6 }} onClick={() => setShowHow((x) => !x)}>
              {showHow ? '접기' : showEvidence ? '하는 방법 · 합격자들은 어떻게 했나' : '하는 방법 보기'}
            </button>
            {showHow && (
              <div style={{ marginTop: 4 }}>
                <ol className="task-steps">{next.steps.map((s) => <li key={s}>{s}</li>)}</ol>
                {showEvidence && <HowTo task={next} />}
              </div>
            )}
          </div>
          <div>
            {startLabel(next) ? (
              <button className="btn primary big" onClick={() => startTask(next, tasks)}>{startLabel(next)} →</button>
            ) : (
              <button className="btn primary big" onClick={() => { saveSnapshot(next.date, tasks); setTask(next.id, { title: next.title, done: true, doneAt: new Date().toISOString(), minutes: next.minutes }) }}>다 했어요 ✓</button>
            )}
          </div>
        </section>
      ) : tasks.length > 0 ? (
        <section className="hero done">
          <div>
            <h2>오늘 공부 끝!</h2>
            <p>수고했어요. 전체 계획의 {prog.pct || (prog.doneMin ? "1% 미만" : 0)}{prog.pct ? "%" : ""}를 마쳤어요. 시간이 남으면 틀린 문제나 헷갈리는 단어를 한 번 더 보세요.</p>
            <div className="row" style={{ marginTop: 14, gap: 8, justifyContent: 'center' }}>
              {openWrong > 0 && <button className="btn" onClick={() => navigate('/review')}>오답 {openWrong}개 다시 보기</button>}
              <button className="btn" onClick={() => navigate('/notebook')}>단어 복습</button>
              <button className="btn" onClick={() => navigate('/plan')}>내일 계획 보기</button>
            </div>
          </div>
        </section>
      ) : null}

      {late.length > 0 && <LeftoverPanel tasks={late} compact />}

      <ProgressPanel state={state} view={plan} prog={prog} />

      <nav className="quick" aria-label="다른 공부">
        <a href="#/practice">
          <b>문제 풀기</b>
          <span>계획과 상관없이 유형별 연습·실전 모의고사 풀기</span>
        </a>
        <a href="#/notebook">
          <b>단어장</b>
          <span>B2 어휘 학습{words.length ? ` · 나만의 단어 ${words.length}개${toLearn ? `(외울 단어 ${toLearn})` : ''}` : ' · 해설에서 저장한 단어'}</span>
        </a>
        <a href="#/review">
          <b>오답노트</b>
          <span>{openWrong ? `다시 볼 틀린 문제 ${openWrong}개` : '틀린 문제가 자동으로 모여요'}</span>
        </a>
      </nav>

      <div className="cols cols-2-1" style={{ marginTop: 28 }}>
        <section>
          <div className="section-head">
            <h2 className="section">오늘 할 일 전체</h2>
            <span className="meta">체크하면 완료</span>
          </div>
          {tasks.length ? (
            <TaskList tasks={tasks} nextId={next?.id} />
          ) : (
            <div className="empty">{plan.notes.join(' ')}</div>
          )}
          {plan.days[1] && (
            <div className="panel tight" style={{ marginTop: 14 }}>
              <div className="spread">
                <b>내일 ({plan.days[1].label})</b>
                <button className="btn ghost sm" onClick={() => navigate('/plan')}>전체 계획 →</button>
              </div>
              <ul className="small" style={{ paddingLeft: 18, margin: '6px 0 0', color: 'var(--text-2)' }}>
                {plan.days[1].tasks.slice(0, 4).map((t) => <li key={t.id}>{t.title}</li>)}
                {plan.days[1].tasks.length > 4 && <li>외 {plan.days[1].tasks.length - 4}개</li>}
              </ul>
            </div>
          )}
        </section>

        <aside className="stack">
          <section>
            <div className="section-head"><h2 className="section">내 점수</h2></div>
            <div className="stack-sm">
              {plan.modules.map((m) => <ScoreCard key={m.module} module={m.module} raw={m.projectedRaw} />)}
            </div>
            <p className="xs muted" style={{ marginTop: 8 }}>입력한 점수와 푼 문제로 계산한 현재 상태예요. 합격 확률을 예측하지는 않아요.</p>
          </section>

          {showEvidence && (
            <section>
              <div className="section-head"><h2 className="section">나랑 비슷한 후기</h2><button className="btn ghost sm" onClick={() => navigate('/evidence')}>더 보기</button></div>
              <div className="tasks">
                {matches.map(({ e }) => (
                  <button key={e.id} className="task" style={{ gridTemplateColumns: '1fr auto', width: '100%', textAlign: 'left', background: 'none', border: 0, borderTop: '1px solid var(--line)', cursor: 'pointer', font: 'inherit' }} onClick={() => openEvidence({ type: 'case', id: e.id })}>
                    <div>
                      <div style={{ fontWeight: 700 }}>{HEADLINES[e.id] ?? e.title}</div>
                      <div className="xs muted">{e.platform} · {e.language === 'ko' ? '한국어' : e.language === 'ja' ? '일본어 → 한국어 요약' : '영어 → 한국어 요약'}</div>
                    </div>
                    <span className="muted">›</span>
                  </button>
                ))}
              </div>
            </section>
          )}

          <section>
            <div className="section-head"><h2 className="section">최근에 푼 문제</h2><button className="btn ghost sm" onClick={() => navigate('/review')}>오답노트</button></div>
            {recent.length === 0 ? (
              <div className="empty" style={{ padding: 18 }}>아직 없어요. 문제를 풀면 여기에 쌓여요.</div>
            ) : (
              <div className="panel tight">
                <table className="table"><tbody>
                  {recent.map((a) => (
                    <tr key={a.id}>
                      <td>{a.module === 'lesen' ? 'Lesen' : 'Hören'} Teil {a.teil}<div className="xs muted">{getSet(a.setId)?.title}</div></td>
                      <td className="num" style={{ fontWeight: 800 }}>{a.correct}/{a.total}</td>
                    </tr>
                  ))}
                </tbody></table>
              </div>
            )}
          </section>
        </aside>
      </div>
    </div>
  )
}

import { usePlan } from '../lib/usePlan'
import { useAppState } from '../lib/storage'
import { TaskCard } from '../components/TaskCard'
import { RefButton } from '../components/Evidence'
import { useShowEvidence } from '../lib/ab'
import { getSet } from '../data/practice'
import { EXPERIENCES } from '../data/db'
import { matchExperience, TIER_LABEL } from '../lib/matching'
import { STRATEGIES } from '../data/strategies'
import { toPoints, RAW_PASS } from '../data/official'
import { navigate } from '../lib/router'

const WEEKDAY = ['일', '월', '화', '수', '목', '금', '토']

export function ModuleMeter({ raw, label }: { raw: number | null; label: string }) {
  return (
    <div>
      <div className="spread small">
        <span>{label}</span>
        <span className="num">{raw == null ? '—' : `${raw.toFixed(1)} / 30`}</span>
      </div>
      <div className="meter" style={{ marginTop: 4 }}>
        <span style={{ width: `${raw == null ? 0 : (raw / 30) * 100}%` }} />
        <i className="pass" style={{ left: `${(RAW_PASS / 30) * 100}%` }} title="합격선 18/30" />
      </div>
    </div>
  )
}

export default function Today() {
  const plan = usePlan()
  const state = useAppState()
  const showEvidence = useShowEvidence()
  if (!plan || !state.profile) return null
  const p = state.profile
  const todayPlan = plan.days[0]
  const doneCount = todayPlan ? todayPlan.tasks.filter((t) => state.tasks[t.id]?.done).length : 0
  const total = todayPlan?.tasks.length ?? 0
  const d = new Date()
  const recent = [...state.attempts].reverse().slice(0, 5)
  const priorities = [...plan.teile].sort((a, b) => b.priority - a.priority).slice(0, 3)
  const strategyIds = Array.from(new Set(todayPlan?.tasks.flatMap((t) => t.strategyIds) ?? []))
  const matches = EXPERIENCES.map((e) => ({ e, m: matchExperience(e, p) }))
    .sort((a, b) => b.m.relevance - a.m.relevance)
    .slice(0, 3)
  const studied = Object.values(state.tasks).filter((t) => t.done).reduce((s, t) => s + (t.minutes ?? 0), 0)

  return (
    <div>
      <header className="page-head">
        <div>
          <div className="eyebrow num">
            {d.getFullYear()}.{d.getMonth() + 1}.{d.getDate()} ({WEEKDAY[d.getDay()]}) · Heute
          </div>
          <h1>
            오늘의 학습 <em>{todayPlan ? `— ${todayPlan.label}` : ''}</em>
          </h1>
          <p>
            {total > 0
              ? `오늘 과업 ${total}개, 약 ${todayPlan.minutes}분. 위에서부터 순서대로 하면 됩니다.`
              : plan.notes[0] ?? '오늘은 예정된 과업이 없습니다.'}
          </p>
        </div>
        {todayPlan && todayPlan.tasks[0] && (
          <button
            className="btn primary"
            onClick={() => {
              const first = todayPlan.tasks.find((t) => !state.tasks[t.id]?.done && (t.action.type === 'practice' || t.action.type === 'mock'))
              if (!first) return navigate('/plan')
              const a = first.action
              if (a.type === 'practice') navigate(`/practice/run/${a.setId}?mode=${a.mode}&task=${encodeURIComponent(first.id)}`)
              else if (a.type === 'mock') navigate(`/practice/mock/${a.mockId}?task=${encodeURIComponent(first.id)}`)
            }}
          >
            바로 학습 시작 <span className="arrow">→</span>
          </button>
        )}
      </header>

      <section className="stats" aria-label="요약">
        <div className="stat">
          <div className="k">시험까지</div>
          <div className="v num">D-{plan.daysLeft}</div>
          <div className="s num">{p.examDate} · {p.modules === 'both' ? 'Lesen·Hören' : p.modules === 'lesen' ? 'Lesen' : 'Hören'}</div>
        </div>
        {plan.modules.map((m) => (
          <div className="stat" key={m.module}>
            <div className="k">{m.module === 'lesen' ? 'Lesen' : 'Hören'} 현재 추정</div>
            <div className="v num">
              {m.projectedRaw == null ? '—' : Math.round(m.projectedRaw)}
              <small> /30</small>
            </div>
            <div className="s">
              {m.projectedRaw == null ? '점수 정보 없음 → 진단 과업' : `환산 약 ${toPoints(Math.round(m.projectedRaw))}점 · 합격선 18문항(60점)`}
            </div>
          </div>
        ))}
        {plan.modules.length === 1 && (
          <div className="stat">
            <div className="k">누적 학습</div>
            <div className="v num">{studied}<small> 분</small></div>
            <div className="s">완료한 과업 기준</div>
          </div>
        )}
        <div className="stat">
          <div className="k">오늘 완료</div>
          <div className="v num">
            {doneCount}
            <small> /{total}</small>
          </div>
          <div className="meter thin" style={{ marginTop: 8 }}>
            <span style={{ width: `${total ? (doneCount / total) * 100 : 0}%` }} />
          </div>
        </div>
      </section>
      <p className="xs muted" style={{ marginTop: 6 }}>
        추정치는 입력한 점수와 연습 기록으로 계산한 현재 상태이며, 합격 확률이나 점수 상승을 예측하지 않습니다.
      </p>

      <div className="cols cols-2-1" style={{ marginTop: 28 }}>
        <section>
          <div className="section-head">
            <h2 className="section">오늘 할 일</h2>
            <span className="meta">{todayPlan ? `${todayPlan.minutes}분 / 목표 ${p.dailyMinutes}분` : ''}</span>
          </div>
          {todayPlan && todayPlan.tasks.length > 0 ? (
            <div className="tasks">
              {todayPlan.tasks.map((t) => (
                <TaskCard key={t.id} task={t} dayTasks={todayPlan.tasks} />
              ))}
            </div>
          ) : (
            <div className="empty">{plan.notes.join(' ')}</div>
          )}
          {plan.days[1] && (
            <div style={{ marginTop: 22 }}>
              <div className="eyebrow">내일 미리보기 · {plan.days[1].label}</div>
              <ul className="small" style={{ paddingLeft: 18, color: 'var(--ink-2)' }}>
                {plan.days[1].tasks.slice(0, 4).map((t) => <li key={t.id}>{t.title}</li>)}
              </ul>
              <button className="btn ghost sm" onClick={() => navigate('/plan')}>전체 계획 보기 →</button>
            </div>
          )}
        </section>

        <aside className="stack">
          <section>
            <div className="section-head"><h3>우선 학습할 영역</h3><span className="meta">우선순위 상위 3</span></div>
            {priorities.map((t) => (
              <div key={`${t.module}${t.teil}`} className="alloc">
                <span><b>{t.module === 'lesen' ? 'Lesen' : 'Hören'}</b> Teil {t.teil}</span>
                <div className="meter thin"><span style={{ width: `${Math.min(100, t.share * 100)}%`, background: 'var(--mustard)' }} /></div>
                <span className="num small muted" style={{ textAlign: 'right' }}>
                  {t.accuracy == null ? '진단 필요' : `${Math.round(t.accuracy * 100)}%`}
                </span>
              </div>
            ))}
            {plan.modules.map((m) => (
              <div key={m.module} style={{ marginTop: 10 }}>
                <ModuleMeter raw={m.projectedRaw} label={`${m.module === 'lesen' ? 'Lesen' : 'Hören'} · 시간 배분 ${Math.round(m.share * 100)}%`} />
              </div>
            ))}
            <p className="xs muted" style={{ marginTop: 8 }}>노란 눈금 = 합격선 18/30. 배분은 예상 감점 문항 수 × 단기 훈련 가능성으로 정합니다.</p>
          </section>

          {showEvidence && (
            <section>
              <div className="section-head"><h3>오늘 계획의 근거</h3><span className="meta">수험 후기·공식 자료</span></div>
              <div className="stack-sm">
                {strategyIds.map((id) => {
                  const s = STRATEGIES.find((x) => x.id === id)!
                  return (
                    <div key={id} className="spread small">
                      <span><b className="serif" style={{ color: 'var(--mustard)' }}>{id}</b> {s.name}</span>
                      <RefButton type="strategy" id={id} label={`사례 ${s.mentionedBy.length}건`} />
                    </div>
                  )
                })}
              </div>
              <p className="xs muted" style={{ marginTop: 8 }}>사례 수는 언급 횟수일 뿐 효과의 증거가 아닙니다.</p>
            </section>
          )}

          {showEvidence && (
            <section>
              <div className="section-head"><h3>나와 조건이 가까운 후기</h3><button className="btn ghost sm" onClick={() => navigate('/evidence')}>전체</button></div>
              {matches.map(({ e, m }) => (
                <div key={e.id} style={{ padding: '8px 0', borderBottom: '1px solid var(--rule)' }}>
                  <div className="spread">
                    <span className="exp-id">{e.id}</span>
                    <span className={`tag ${m.tier === 'high' ? 'sage' : ''}`}>{TIER_LABEL[m.tier]}</span>
                  </div>
                  <div className="small" style={{ fontWeight: 600, margin: '2px 0' }}>{e.title}</div>
                  <div className="xs muted">{m.similar.slice(0, 2).join(' · ')}</div>
                  <RefButton type="case" id={e.id} label="요약·원문" />
                </div>
              ))}
            </section>
          )}

          <section>
            <div className="section-head"><h3>최근 학습 결과</h3><button className="btn ghost sm" onClick={() => navigate('/review')}>기록</button></div>
            {recent.length === 0 ? (
              <p className="small muted">아직 기록이 없습니다. 연습 문제를 풀면 자동으로 기록됩니다.</p>
            ) : (
              <table className="table">
                <tbody>
                  {recent.map((a) => (
                    <tr key={a.id}>
                      <td className="small">{a.module === 'lesen' ? 'Lesen' : 'Hören'} T{a.teil} <span className="muted xs">{getSet(a.setId)?.title}</span></td>
                      <td className="num small">{a.correct}/{a.total}</td>
                      <td className="xs muted num">{a.date.slice(5, 10)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        </aside>
      </div>
    </div>
  )
}

import { useState } from 'react'
import { usePlan } from '../lib/usePlan'
import { useAppState, clearSnapshot } from '../lib/storage'
import { TaskCard } from '../components/TaskCard'
import { useShowEvidence } from '../lib/ab'
import { TRAINABILITY, TARGET_RAW } from '../lib/planner'
import { navigate } from '../lib/router'
import { RefButton } from '../components/Evidence'

const PHASE: Record<string, string> = { diagnose: '진단', build: '집중 훈련', simulate: '실전 모의', taper: '컨디션 조절' }

export default function PlanPage() {
  const plan = usePlan()
  const state = useAppState()
  const showEvidence = useShowEvidence()
  const [sel, setSel] = useState(0)
  if (!plan || !state.profile) return null
  const day = plan.days[Math.min(sel, plan.days.length - 1)]
  const doneTasks = Object.entries(state.tasks).filter(([, l]) => l.done)
  const totalMin = plan.days.reduce((s, d) => s + d.minutes, 0)

  return (
    <div>
      <header className="page-head">
        <div>
          <div className="eyebrow">Lernplan · 시험일 {state.profile.examDate}</div>
          <h1>나의 학습 전략</h1>
          <p>
            시험 전날까지 {plan.days.length}일, 총 약 {Math.round(totalMin / 60)}시간. 연습 결과와 오답 원인을 기록할 때마다 아직 시작하지 않은 날의 과업이 다시 계산됩니다.
          </p>
        </div>
        <div className="row">
          <button className="btn" onClick={() => navigate('/profile')}>프로필·조건 수정</button>
        </div>
      </header>

      {plan.notes.length > 0 && (
        <div className="notice" style={{ marginBottom: 20 }}>
          {plan.notes.map((n) => <div key={n}>{n}</div>)}
        </div>
      )}

      <section>
        <div className="section-head">
          <h2 className="section">날짜별 계획</h2>
          <div className="legend">
            <span><i style={{ background: 'var(--mustard-light)' }} />진단</span>
            <span><i />집중 훈련</span>
            <span><i style={{ background: 'var(--forest)' }} />실전 모의</span>
            <span><i style={{ background: 'var(--sage-light)' }} />컨디션 조절</span>
          </div>
        </div>
        <div className="timeline" role="tablist" aria-label="날짜 선택">
          {plan.days.map((d, i) => {
            const done = d.tasks.filter((t) => state.tasks[t.id]?.done).length
            return (
              <button
                key={d.date}
                role="tab"
                aria-selected={i === sel}
                className={`tl-day ${d.phase}${i === sel ? ' sel' : ''}`}
                onClick={() => setSel(i)}
                title={`${d.date} · ${PHASE[d.phase]}`}
              >
                <span>{d.date.slice(8)}</span>
                <span className="bar" style={{ width: `${d.tasks.length ? (done / d.tasks.length) * 100 : 0}%` }} />
              </button>
            )
          })}
        </div>
      </section>

      <div className="cols cols-2-1">
        <section>
          {day && (
            <>
              <div className="section-head">
                <h2 className="section">
                  {sel === 0 ? '오늘' : `${sel}일 후`} · {day.date} <span className="muted" style={{ fontWeight: 400 }}>{PHASE[day.phase]}</span>
                </h2>
                <span className="meta num">{day.minutes}분</span>
              </div>
              <div className="tasks">
                {day.tasks.map((t) => <TaskCard key={t.id} task={t} dayTasks={day.tasks} />)}
              </div>
              {state.snapshots[day.date] && (
                <button className="btn ghost sm" style={{ marginTop: 10 }} onClick={() => clearSnapshot(day.date)}>
                  이 날짜 과업을 최신 기록 기준으로 다시 계산
                </button>
              )}
            </>
          )}
        </section>

        <aside className="stack">
          <section>
            <div className="section-head"><h3>Teil별 시간 배분</h3><span className="meta">우선순위 비율</span></div>
            {plan.modules.map((m) => (
              <div key={m.module} style={{ marginBottom: 14 }}>
                <div className="spread small" style={{ fontWeight: 650 }}>
                  <span>{m.module === 'lesen' ? 'Lesen' : 'Hören'}</span>
                  <span className="num muted">전체 시간의 {Math.round(m.share * 100)}%</span>
                </div>
                {plan.teile.filter((t) => t.module === m.module).map((t) => (
                  <div key={t.teil} className="alloc">
                    <span className="small">Teil {t.teil} <span className="xs muted">({t.items}문항)</span></span>
                    <div className="meter thin"><span style={{ width: `${t.share * 100}%`, background: t.hard ? 'var(--mustard)' : 'var(--forest)' }} /></div>
                    <span className="num xs muted" style={{ textAlign: 'right' }}>{Math.round(t.share * 100)}%</span>
                  </div>
                ))}
              </div>
            ))}
            <table className="table" style={{ marginTop: 6 }}>
              <thead>
                <tr><th>Teil</th><th className="num">정답률</th><th className="num">예상 감점</th><th>출처</th></tr>
              </thead>
              <tbody>
                {plan.teile.map((t) => (
                  <tr key={`${t.module}${t.teil}`}>
                    <td className="small">{t.module === 'lesen' ? 'L' : 'H'}{t.teil}{t.hard && <span className="tag mustard" style={{ marginLeft: 4 }}>취약</span>}{t.maintenance && <span className="tag" style={{ marginLeft: 4 }}>유지</span>}</td>
                    <td className="num small">{t.accuracy == null ? '—' : `${Math.round(t.accuracy * 100)}%`}</td>
                    <td className="num small">{t.expectedLost.toFixed(1)}</td>
                    <td className="xs muted">{t.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          {showEvidence && (
            <section>
              <div className="section-head"><h3>배분 규칙과 근거</h3></div>
              <ol className="small" style={{ paddingLeft: 18, color: 'var(--ink-2)' }}>
                <li>우선순위 = 예상 감점 문항 수 × 단기 훈련 가능성 × (취약 표시 1.25) × (정답률 80% 이상이면 유지 단계 0.5).</li>
                <li>정답률이 가장 낮다고 모든 시간을 주지 않습니다. 문항 수가 많고 단기 훈련이 가능한 Teil에 비례 배분합니다.</li>
                <li>
                  Lesen·Hören 균형: 목표 원점수 {TARGET_RAW}/30(합격선 18 + 여유 3)까지의 부족분에 비례해 30~70% 범위로 나눕니다. 여유를 두는 이유는 실제 시험 점수가 모의고사 체감보다 낮았다는 후기(<RefButton type="case" id="KR-01" />)와 1문항 차이로 불합격한 사례(<RefButton type="case" id="JP-09" />) 때문입니다.
                </li>
                <li>모의고사: 남은 기간 21일+ 3회, 10일+ 2회, 5일+ 1회. 마지막 회차는 시험 3일 전에 둡니다.</li>
                <li>오답노트에서 가장 많이 선택한 원인에 맞춰 분석 과업의 순서와 종류를 바꿉니다{plan.causeTop.length ? ` (현재 1위: ${plan.causeTop[0].cause})` : ''}.</li>
              </ol>
              <details className="why">
                <summary>Teil별 단기 훈련 가능성 (설계 가정)</summary>
                <ul style={{ paddingLeft: 16 }}>
                  {Object.entries(TRAINABILITY).map(([k, v]) => (
                    <li key={k}><b>{k}</b> {v.value} — {v.why}</li>
                  ))}
                </ul>
                <div className="xs muted">이 값은 형식 분석과 후기에 근거한 설계 가정이며, 점수 상승 효과를 측정한 수치가 아닙니다.</div>
              </details>
            </section>
          )}

          <section>
            <div className="section-head"><h3>완료한 과업</h3><span className="meta num">{doneTasks.length}개</span></div>
            {doneTasks.length === 0 ? (
              <p className="small muted">완료 표시한 과업이 여기에 쌓입니다.</p>
            ) : (
              <table className="table">
                <tbody>
                  {doneTasks.slice(-8).reverse().map(([id, l]) => (
                    <tr key={id}>
                      <td className="xs muted num">{id.slice(5, 10)}</td>
                      <td className="small">{l.title ?? id.split(':').slice(1).join(' · ')}{l.result && <div className="xs muted">{l.result}</div>}</td>
                      <td className="num small">{l.minutes ?? '—'}분</td>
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

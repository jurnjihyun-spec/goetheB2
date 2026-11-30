import { useState } from 'react'
import { usePlan } from '../lib/usePlan'
import { useAppState, clearSnapshot } from '../lib/storage'
import { TaskList } from '../components/TaskCard'
import { useShowEvidence } from '../lib/ab'
import { TRAINABILITY, TARGET_RAW } from '../lib/planner'
import { navigate } from '../lib/router'
import { RefButton } from '../components/Evidence'

const WEEKDAY = ['일', '월', '화', '수', '목', '금', '토']

export default function PlanPage() {
  const plan = usePlan()
  const state = useAppState()
  const showEvidence = useShowEvidence()
  const [sel, setSel] = useState(0)
  if (!plan || !state.profile) return null
  const day = plan.days[Math.min(sel, plan.days.length - 1)]
  const totalMin = plan.days.reduce((s, d) => s + d.minutes, 0)
  const mocks = plan.days.filter((d) => d.phase === 'simulate').length

  return (
    <div>
      <header className="page-head">
        <div>
          <h1>공부 계획</h1>
          <p className="role-line">시험까지 무엇을 어떤 순서로 공부할지 날짜별로 정리한 곳이에요. 과업의 <b>시작</b> 버튼을 누르면 그 문제가 바로 열려요.</p>
          <p className="small muted">남은 {plan.days.length}일 동안 약 {Math.round(totalMin / 60)}시간, 모의고사 {mocks}번. 문제를 풀고 오답을 기록하면 아직 시작하지 않은 날 계획이 자동으로 바뀌어요. 계획과 상관없이 풀고 싶으면 <a className="link" href="#/practice">문제 풀기</a>로 가세요.</p>
        </div>
        <button className="btn" onClick={() => navigate('/profile')}>시험일·점수 수정</button>
      </header>

      {plan.notes.length > 0 && <div className="notice" style={{ marginBottom: 16 }}>{plan.notes.map((n) => <div key={n}>{n}</div>)}</div>}

      <div className="day-strip" role="tablist" aria-label="날짜 선택">
        {plan.days.map((d, i) => {
          const done = d.tasks.filter((t) => state.tasks[t.id]?.done).length
          const dt = new Date(d.date + 'T00:00:00')
          return (
            <button key={d.date} role="tab" aria-selected={i === sel} className={`day-chip ${d.phase}${i === sel ? ' sel' : ''}`} onClick={() => setSel(i)}>
              <div className="p">{i === 0 ? '오늘' : `${dt.getMonth() + 1}/${dt.getDate()} ${WEEKDAY[dt.getDay()]}`}</div>
              <div className="d">{d.label}</div>
              <div className="bar"><i style={{ width: `${d.tasks.length ? (done / d.tasks.length) * 100 : 0}%` }} /></div>
            </button>
          )
        })}
      </div>

      <div className="cols cols-2-1">
        <section>
          {day && (
            <>
              <div className="section-head">
                <h2 className="section">{sel === 0 ? '오늘' : `${day.date.slice(5).replace('-', '월 ')}일`} · {day.label}</h2>
                <span className="meta num">약 {day.minutes}분</span>
              </div>
              <TaskList tasks={day.tasks} />
              {state.snapshots[day.date] && (
                <button className="btn ghost sm" style={{ marginTop: 8 }} onClick={() => clearSnapshot(day.date)}>최신 기록으로 이 날 계획 다시 만들기</button>
              )}
            </>
          )}
        </section>

        <aside className="stack">
          <div className="panel">
            <h3 style={{ marginBottom: 10 }}>어디에 시간을 쓰나요</h3>
            {plan.modules.map((m) => (
              <div key={m.module} style={{ marginBottom: 14 }}>
                <div className="spread small" style={{ fontWeight: 800 }}>
                  <span>{m.module === 'lesen' ? 'Lesen' : 'Hören'}</span>
                  <span className="num">{Math.round(m.share * 100)}%</span>
                </div>
                {plan.teile.filter((t) => t.module === m.module).map((t) => (
                  <div key={t.teil} className="alloc">
                    <span>Teil {t.teil}{t.hard && <span className="tag mustard" style={{ marginLeft: 4 }}>약점</span>}</span>
                    <div className="meter thin"><span style={{ width: `${t.share * 100}%` }} /></div>
                    <span className="num xs muted" style={{ textAlign: 'right' }}>{t.accuracy == null ? '확인 전' : `${Math.round(t.accuracy * 100)}%`}</span>
                  </div>
                ))}
              </div>
            ))}
            <p className="xs muted" style={{ margin: 0 }}>오른쪽 숫자 = 지금 정답률. 많이 틀리고, 문제 수가 많고, 짧게 연습해도 늘기 쉬운 Teil에 시간을 더 줘요.</p>
          </div>

          {showEvidence && (
            <details className="panel why" style={{ marginTop: 0 }}>
              <summary>계획은 이렇게 짰어요</summary>
              <ol className="small" style={{ paddingLeft: 18 }}>
                <li>정답률이 제일 낮은 Teil에만 몰지 않아요. 틀리는 문제 수 × 짧게 연습해도 늘기 쉬운 정도로 나눠요.</li>
                <li>목표는 합격선 18문제보다 3문제 많은 {TARGET_RAW}문제예요. 실제 시험 점수가 모의고사보다 약 5점 낮았다는 후기(<RefButton type="case" id="KR-01" />)와 1문제 차이로 떨어진 후기(<RefButton type="case" id="JP-09" />)가 있어서예요.</li>
                <li>Lesen·Hören 중 부족한 쪽에 시간을 더 주되, 한쪽이 30% 아래로 내려가지 않게 해요.</li>
                <li>모의고사는 남은 기간이 21일 이상이면 3번, 10일 이상이면 2번, 5일 이상이면 1번이에요. 마지막은 시험 3일 전이에요.</li>
                <li>오답노트에 가장 많이 고른 원인에 맞춰 할 일이 바뀌어요{plan.causeTop.length ? ` (지금 1위: ${plan.causeTop[0].cause})` : ''}.</li>
              </ol>
              <div className="xs muted">Teil별 "짧게 연습해도 늘기 쉬운 정도"는 시험 형식과 후기를 보고 정한 값이에요. 실제 점수 상승을 잰 수치는 아니에요.</div>
              <ul className="xs" style={{ paddingLeft: 16, color: 'var(--text-2)' }}>
                {Object.entries(TRAINABILITY).map(([k, v]) => <li key={k}>{k.replace('lesen-', 'Lesen T').replace('hoeren-', 'Hören T')}: {v.why}</li>)}
              </ul>
            </details>
          )}
        </aside>
      </div>
    </div>
  )
}

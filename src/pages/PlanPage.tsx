import { useMemo, useState } from 'react'
import { usePlan } from '../lib/usePlan'
import { useAppState, clearSnapshot, todayISO, addDays, type DayMode, type ModulesChoice } from '../lib/storage'
import { TaskList } from '../components/TaskCard'
import { useShowEvidence } from '../lib/ab'
import { TRAINABILITY, TARGET_RAW, baseMinutes, capFor, type DayPlan } from '../lib/planner'
import { navigate } from '../lib/router'
import { RefButton } from '../components/Evidence'
import { leftovers, progress } from '../lib/progress'
import { apply, previewAdjust, fmtDate, type AdjustPatch } from '../lib/adjust'
import { LeftoverPanel, RecoPanel, PreviewBox, hm } from '../components/PlanTools'
import { TEILE } from '../data/official'
import { goalOf } from '../lib/vocab'
import { AREA_INFO } from '../data/diagnosis'

const WEEKDAY = ['일', '월', '화', '수', '목', '금', '토']
const mondayOf = (iso: string) => { const d = new Date(iso + 'T00:00:00'); const k = (d.getDay() + 6) % 7; return addDays(iso, -k) }

export default function PlanPage() {
  const plan = usePlan()
  const state = useAppState()
  const showEvidence = useShowEvidence()
  const today = todayISO()
  const [selDate, setSelDate] = useState(today)
  const [editing, setEditing] = useState<null | { tab: 'day' | 'base'; date?: string; preset?: DayMode | 'minutes'; n?: number }>(null)
  const [openWeeks, setOpenWeeks] = useState<Record<string, boolean>>({})
  const allDays = useMemo(() => (plan ? [...plan.past, ...plan.days] : []), [plan])
  if (!plan || !state.profile) return null
  const p = state.profile
  const prog = progress(state, plan)
  const late = leftovers(state, plan)
  const day = allDays.find((d) => d.date === selDate) ?? plan.days[0]
  const mocks = plan.days.filter((d) => d.phase === 'simulate').length
  const weeks = new Map<string, DayPlan[]>()
  for (const d of allDays) { const k = mondayOf(d.date); weeks.set(k, [...(weeks.get(k) ?? []), d]) }
  const thisWeek = mondayOf(today)
  const doneOf = (d: DayPlan) => d.tasks.filter((t) => state.tasks[t.id]?.done).length
  const diag = p.diagnosis
  const boosted = plan.teile.filter((t) => t.diagBoost > 1)

  return (
    <div>
      <header className="page-head">
        <div>
          <h1>공부 계획</h1>
          <p className="role-line">시험까지 무엇을 어떤 순서로 공부할지 날짜별로 정리한 곳이에요. 과업의 <b>시작</b> 버튼을 누르면 그 문제가 바로 열려요.</p>
          <p className="small muted">
            시험까지 {plan.days.length}일 · 학습일 {prog.studyDaysLeft}일 · 남은 계획 약 {hm(prog.totalMin - prog.doneMin)} · 모의고사 {mocks}번 · {p.weekendMinutes == null ? `하루 ${p.dailyMinutes}분` : `평일 ${p.dailyMinutes}분 · 주말 ${p.weekendMinutes ? `${p.weekendMinutes}분` : '쉼'}`} · 신규 어휘 하루 {goalOf(state)}개.
            지금까지 전체 계획의 <b>{prog.pct}%</b>를 마쳤어요.
          </p>
        </div>
        <div className="row" style={{ gap: 8 }}>
          <button className="btn primary" onClick={() => setEditing(editing ? null : { tab: 'day', date: selDate >= today ? selDate : today })}>{editing ? '계획 수정 닫기' : '계획 수정 · 일정 조정'}</button>
          <button className="btn" onClick={() => navigate('/diagnosis')}>{diag ? '진단 결과' : '간편 진단'}</button>
        </div>
      </header>

      {editing && <AdjustPanel key={editing.n ?? 0} preset={editing.preset} tab={editing.tab} date={editing.date ?? today} days={plan.days} onTab={(t) => setEditing({ ...editing, tab: t })} onDate={(d) => setEditing({ ...editing, date: d })} onClose={() => setEditing(null)} />}

      {plan.notes.length > 0 && <div className="notice" style={{ marginBottom: 16 }}>{plan.notes.map((n) => <div key={n}>{n}</div>)}</div>}
      <LeftoverPanel tasks={late} />
      <RecoPanel />

      <section className="roadmap" aria-label="시험일까지 로드맵">
        <div className="section-head"><h2 className="section">시험일까지 로드맵</h2><span className="meta">주 단위 · 날짜를 누르면 그날 할 일</span></div>
        {[...weeks.entries()].map(([wk, ds]) => {
          const open = openWeeks[wk] ?? (wk === thisWeek || ds.some((d) => d.date === selDate))
          const total = ds.reduce((s, d) => s + d.tasks.length, 0)
          const done = ds.reduce((s, d) => s + doneOf(d), 0)
          const past = ds.every((d) => d.date < today)
          return (
            <div key={wk} className={`rm-week${open ? ' open' : ''}`}>
              <button className="rm-week-head" onClick={() => setOpenWeeks((o) => ({ ...o, [wk]: !open }))} aria-expanded={open}>
                <span><b>{fmtDate(ds[0].date)} – {fmtDate(ds[ds.length - 1].date)}</b>{wk === thisWeek && <span className="tag sage" style={{ marginLeft: 8 }}>이번 주</span>}</span>
                <span className="num muted small">{past ? '지난 주 · ' : ''}완료 {done}/{total}</span>
                <div className="meter thin"><span style={{ width: `${total ? (done / total) * 100 : 0}%` }} /></div>
              </button>
              {open && (
                <div className="rm-days">
                  {ds.map((d) => {
                    const dn = doneOf(d)
                    const st = d.phase === 'off' ? 'off' : d.date < today ? (!d.tasks.length ? 'future' : dn === d.tasks.length ? 'done' : 'late') : d.date === today ? 'today' : dn === d.tasks.length && d.tasks.length ? 'done' : 'future'
                    const dt = new Date(d.date + 'T00:00:00')
                    return (
                      <button key={d.date} className={`rm-day ${st}${d.date === selDate ? ' sel' : ''}`} onClick={() => setSelDate(d.date)} aria-pressed={d.date === selDate}>
                        <span className="w">{d.date === today ? '오늘' : `${dt.getMonth() + 1}/${dt.getDate()} ${WEEKDAY[dt.getDay()]}`}</span>
                        <span className="l">{d.phase === 'off' ? '쉬는 날' : d.label}</span>
                        <span className="c num">{d.phase === 'off' ? '' : d.date < today && !d.tasks.length ? '다른 날로 옮김' : st === 'late' ? `미완료 ${d.tasks.length - dn}` : `${dn}/${d.tasks.length}`}</span>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
        <div className="rm-legend xs muted"><span className="lg done" />완료 <span className="lg today" />오늘 <span className="lg late" />지난 날 미완료 <span className="lg off" />쉬는 날</div>
      </section>

      <div className="cols cols-2-1" style={{ marginTop: 22 }}>
        <section>
          {day && (
            <>
              <div className="section-head">
                <h2 className="section">{day.date === today ? '오늘' : fmtDate(day.date)} · {day.phase === 'off' ? '쉬는 날' : day.label}</h2>
                <span className="meta num">{day.phase === 'off' ? '과업 없음 · 미완료로 세지 않아요' : `약 ${day.minutes}분`}</span>
              </div>
              {day.date >= today && (
                <div className="day-quick" role="group" aria-label="이 날 조정">
                  <span className="xs muted">이 날 공부 가능 시간 {capFor(state, day.date)}분</span>
                  {day.phase === 'off'
                    ? <button className="btn sm primary" onClick={() => setEditing({ tab: 'day', date: day.date, preset: 'normal', n: Date.now() })}>쉬는 날 해제</button>
                    : <button className="btn sm" onClick={() => setEditing({ tab: 'day', date: day.date, preset: 'off', n: Date.now() })}>쉬는 날로 지정</button>}
                  <button className="btn sm" onClick={() => setEditing({ tab: 'day', date: day.date, preset: 'minutes', n: Date.now() })}>공부 시간 바꾸기</button>
                </div>
              )}
              {day.tasks.length ? <TaskList tasks={day.tasks} /> : <div className="empty">{day.phase === 'off' ? '쉬는 날이에요. 계획 수정에서 다시 공부하는 날로 바꿀 수 있어요.' : '할 일이 없어요.'}</div>}
              {day.date === today && state.snapshots[day.date] && (
                <button className="btn ghost sm" style={{ marginTop: 8 }} onClick={() => clearSnapshot(day.date)}>최신 기록으로 오늘 계획 다시 만들기 (완료한 과업은 유지)</button>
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
                    <span>Teil {t.teil}{t.hard && <span className="tag mustard" style={{ marginLeft: 4 }}>우선</span>}{t.diagBoost > 1 && <span className="tag sage" style={{ marginLeft: 4 }}>진단</span>}</span>
                    <div className="meter thin"><span style={{ width: `${t.share * 100}%` }} /></div>
                    <span className="num xs muted" style={{ textAlign: 'right' }}>{t.accuracy == null ? '확인 전' : `${Math.round(t.accuracy * 100)}%`}</span>
                  </div>
                ))}
              </div>
            ))}
            <p className="xs muted" style={{ margin: 0 }}>오른쪽 숫자 = 지금 정답률. 많이 틀리고, 문제 수가 많고, 짧게 연습해도 늘기 쉬운 Teil에 시간을 더 줘요.{boosted.length > 0 && ' "진단" 표시는 간편 진단 결과로 비중을 높인 Teil이에요.'}</p>
          </div>

          {diag && (
            <div className="panel tight">
              <b className="small">간편 진단 반영 ({diag.date})</b>
              <ul className="xs" style={{ paddingLeft: 16, margin: '6px 0 0', color: 'var(--text-2)' }}>
                {Object.entries(diag.areas).map(([a, r]) => <li key={a}>{AREA_INFO[a as keyof typeof AREA_INFO].label} {r!.correct}/{r!.total}{AREA_INFO[a as keyof typeof AREA_INFO].teile.length ? ` → ${AREA_INFO[a as keyof typeof AREA_INFO].teile.map((t) => t.replace('lesen-', 'L').replace('hoeren-', 'H')).join('·')}` : ' → 하루 어휘량'}</li>)}
              </ul>
            </div>
          )}

          {state.adjust.log.length > 0 && (
            <details className="panel why" style={{ marginTop: 0 }}>
              <summary>계획 변경 기록 {state.adjust.log.length}</summary>
              <ul className="xs" style={{ paddingLeft: 16 }}>
                {[...state.adjust.log].reverse().slice(0, 8).map((l) => <li key={l.at}><span className="muted">{l.at.slice(5, 16).replace('T', ' ')}</span> {l.lines[0]}</li>)}
              </ul>
            </details>
          )}

          {showEvidence && (
            <details className="panel why" style={{ marginTop: 0 }}>
              <summary>계획은 이렇게 짰어요</summary>
              <ol className="small" style={{ paddingLeft: 18 }}>
                <li>매 학습일 첫 과업은 B2 어휘예요. 문제풀이와 별개로 하루 신규 {goalOf(state)}개 + 복습을 해요.</li>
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

const MODES: { k: DayMode; label: string; d: string }[] = [
  { k: 'normal', label: '평소대로', d: '기본 공부 시간' },
  { k: 'less', label: '공부량 줄이기', d: '절반' },
  { k: 'more', label: '공부량 늘리기', d: '1.5배' },
  { k: 'off', label: '쉬는 날', d: '과업 없음' },
]

function AdjustPanel({ preset, tab, date, days, onTab, onDate, onClose }: { preset?: DayMode | 'minutes'; tab: 'day' | 'base'; date: string; days: DayPlan[]; onTab: (t: 'day' | 'base') => void; onDate: (d: string) => void; onClose: () => void }) {
  const state = useAppState()
  const p = state.profile!
  const cur = state.adjust.overrides[date]
  const isOff = (d: string) => capFor(state, d) <= 0
  const [mode, setMode] = useState<DayMode>(preset && preset !== 'minutes' ? preset : isOff(date) ? 'off' : cur?.mode ?? 'normal')
  const [mins, setMins] = useState<string>(preset === 'minutes' ? String(capFor(state, date)) : cur?.minutes != null ? String(cur.minutes) : '')
  const [base, setBase] = useState({ examDate: p.examDate, dailyMinutes: p.dailyMinutes, weekendMinutes: p.weekendMinutes ?? null, modules: p.modules as ModulesChoice, vocabGoal: goalOf(state), hardest: p.hardest })
  const [patch, setPatch] = useState<AdjustPatch | null>(preset === 'off' || preset === 'normal' ? { overrides: { [date]: { mode: preset } } } : null)
  const bm = baseMinutes(p, date) || p.dailyMinutes
  const today = todayISO()
  const upcoming = days.filter((d) => d.date >= today).slice(0, 14)
  const preview = patch ? previewAdjust(state, patch) : null
  const pickDate = (d: string) => { onDate(d); const o = state.adjust.overrides[d]; setMode(isOff(d) ? 'off' : o?.mode ?? 'normal'); setMins(o?.minutes != null ? String(o.minutes) : ''); setPatch(null) }

  return (
    <section className="panel adjust" aria-label="계획 수정">
      <div className="spread" style={{ marginBottom: 12 }}>
        <div className="seg" role="tablist">
          <button className={tab === 'day' ? 'on' : ''} onClick={() => { onTab('day'); setPatch(null) }}>특정 날짜 조정</button>
          <button className={tab === 'base' ? 'on' : ''} onClick={() => { onTab('base'); setPatch(null) }}>시험일 · 공부 시간 · 영역</button>
        </div>
        <button className="btn ghost sm" onClick={onClose}>닫기</button>
      </div>
      <p className="xs muted" style={{ marginTop: 0 }}>바꿔도 완료한 과업, 푼 문제, 오답노트, 단어장, 진단 결과는 그대로예요. 아직 하지 않은 과업과 앞으로의 계획만 다시 짜요.</p>

      {tab === 'day' ? (
        <div className="stack-sm">
          <div>
            <span className="field-label">날짜</span>
            <div className="chips">
              {upcoming.map((d) => (
                <button key={d.date} className={`chip${d.date === date ? ' on' : ''}`} onClick={() => pickDate(d.date)}>
                  {d.date === today ? '오늘' : fmtDate(d.date)}{d.phase === 'off' ? ' · 쉼' : state.adjust.overrides[d.date] ? ' •' : ''}
                </button>
              ))}
              <input type="date" min={today} max={addDays(p.examDate, -1)} value={date} onChange={(e) => e.target.value && pickDate(e.target.value)} style={{ width: 160, padding: '5px 8px' }} aria-label="다른 날짜" />
            </div>
          </div>
          <div>
            <span className="field-label">{date === today ? '오늘' : fmtDate(date)}은</span>
            <div className="start-modes compact" role="radiogroup">
              {MODES.map((m) => (
                <button key={m.k} role="radio" aria-checked={mode === m.k} className={`start-mode${mode === m.k ? ' on' : ''}`} onClick={() => { setMode(m.k); setMins(''); setPatch(null) }}>
                  <span><b>{m.k === 'normal' && isOff(date) ? '평소대로 (쉬는 날 해제)' : m.label}</b><span className="d">{m.k === 'normal' ? `${bm}분` : m.k === 'less' ? `${Math.round(bm * 0.5)}분` : m.k === 'more' ? `${Math.round(bm * 1.5)}분` : m.d}</span></span>
                </button>
              ))}
            </div>
            {mode !== 'off' && (
              <label className="field" style={{ maxWidth: 260, marginTop: 8 }}>
                <span className="xs muted">또는 이 날 공부 가능 시간 직접 입력 (분)</span>
                <input type="number" autoFocus={preset === 'minutes'} min={0} max={600} step={10} value={mins} placeholder="예: 40" onChange={(e) => { setMins(e.target.value); setPatch(null) }} />
              </label>
            )}
          </div>
          {!preview && <button className="btn primary" onClick={() => setPatch({ overrides: { [date]: mins.trim() !== '' ? { mode: Number(mins) <= 0 ? 'off' : 'less', minutes: Math.max(0, Number(mins)) } : { mode } } })}>바뀌는 내용 미리 보기</button>}
        </div>
      ) : (
        <div className="stack-sm">
          <div className="form-grid">
            <label className="field"><span>시험일</span><input type="date" min={addDays(today, 1)} value={base.examDate} onChange={(e) => { setBase({ ...base, examDate: e.target.value }); setPatch(null) }} /></label>
            <label className="field"><span>{base.weekendMinutes == null ? '하루' : '평일'} 공부 가능 시간 (분)</span><input type="number" min={30} max={600} step={10} value={base.dailyMinutes} onChange={(e) => { setBase({ ...base, dailyMinutes: Math.max(30, Number(e.target.value) || 30) }); setPatch(null) }} /></label>
            <div>
              <span className="field-label">주말(토·일) 공부 시간</span>
              <div className="seg">
                <button className={base.weekendMinutes == null ? 'on' : ''} onClick={() => { setBase({ ...base, weekendMinutes: null }); setPatch(null) }}>평일과 같음</button>
                <button className={base.weekendMinutes ? 'on' : ''} onClick={() => { setBase({ ...base, weekendMinutes: base.weekendMinutes || base.dailyMinutes }); setPatch(null) }}>주말 시간 따로</button>
                <button className={base.weekendMinutes === 0 ? 'on' : ''} onClick={() => { setBase({ ...base, weekendMinutes: 0 }); setPatch(null) }}>주말 쉬기</button>
              </div>
              {!!base.weekendMinutes && <input type="number" min={30} max={600} step={10} value={base.weekendMinutes} onChange={(e) => { setBase({ ...base, weekendMinutes: Math.max(30, Number(e.target.value) || 30) }); setPatch(null) }} style={{ width: 90, marginLeft: 8, padding: '5px 8px' }} aria-label="주말 공부 시간 (분)" />}
            </div>
            <div>
              <span className="field-label">응시 영역</span>
              <div className="seg">{(['both', 'lesen', 'hoeren'] as const).map((m) => <button key={m} className={base.modules === m ? 'on' : ''} onClick={() => { setBase({ ...base, modules: m }); setPatch(null) }}>{m === 'both' ? '둘 다' : m === 'lesen' ? 'Lesen' : 'Hören'}</button>)}</div>
            </div>
            <div>
              <span className="field-label">하루 신규 어휘</span>
              <div className="seg">{[20, 30, 50].map((n) => <button key={n} className={base.vocabGoal === n ? 'on' : ''} onClick={() => { setBase({ ...base, vocabGoal: n }); setPatch(null) }}>{n}개</button>)}</div>
              <input type="number" min={5} max={100} value={base.vocabGoal} onChange={(e) => { setBase({ ...base, vocabGoal: Math.max(5, Math.min(100, Number(e.target.value) || 30)) }); setPatch(null) }} style={{ width: 90, marginLeft: 8, padding: '5px 8px' }} aria-label="하루 신규 어휘 직접 입력" />
            </div>
          </div>
          <div>
            <span className="field-label">우선 공부할 영역 (시간을 더 줘요)</span>
            <div className="chips">
              {TEILE.filter((t) => base.modules === 'both' || t.module === base.modules).map((t) => {
                const k = `${t.module}-${t.teil}`
                const on = base.hardest.includes(k)
                return <button key={k} className={`chip${on ? ' on' : ''}`} onClick={() => { setBase({ ...base, hardest: on ? base.hardest.filter((x) => x !== k) : [...base.hardest, k] }); setPatch(null) }}>{t.module === 'lesen' ? 'Lesen' : 'Hören'} T{t.teil} · {t.titleKo}</button>
              })}
            </div>
          </div>
          {base.examDate <= today && <div className="small" style={{ color: 'var(--err)' }}>시험일은 내일 이후로 입력해 주세요.</div>}
          {!preview && <button className="btn primary" disabled={base.examDate <= today} onClick={() => setPatch({ profile: { ...base } })}>바뀌는 내용 미리 보기</button>}
        </div>
      )}

      {preview && patch && <PreviewBox p={preview} onCancel={() => setPatch(null)} onApply={() => { apply((s) => previewAdjust(s, patch)); setPatch(null); if (tab === 'base') onClose() }} />}
    </section>
  )
}

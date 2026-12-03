// Round 4: 홈·공부 계획에서 함께 쓰는 진행률 · 남은 과업 · 미리보기
import { useState } from 'react'
import type { PlanTask } from '../lib/planner'
import { planView, leftovers, type PlanView, type Progress } from '../lib/progress'
import { apply, dismissChangeNote, previewLeftovers, type MoveMode, type Preview } from '../lib/adjust'
import { useAppState, todayISO, type AppState } from '../lib/storage'
import { vocabStats } from '../lib/vocab'
import { navigate } from '../lib/router'

export const hm = (min: number) => {
  const h = Math.floor(min / 60), m = min % 60
  return h ? `${h}시간${m ? ` ${m}분` : ''}` : `${m}분`
}

export function PreviewBox({ p, onApply, onCancel, applyLabel = '이대로 적용' }: { p: Preview; onApply: () => void; onCancel: () => void; applyLabel?: string }) {
  return (
    <div className="preview" role="region" aria-label="변경 미리보기">
      <div className="preview-title">이렇게 바뀌어요</div>
      <ul>{p.lines.map((l) => <li key={l}>{l}</li>)}</ul>
      {p.warn && <div className="notice small" style={{ margin: '8px 0' }}>{p.warn}</div>}
      {p.pctBefore !== p.pctAfter && <div className="xs muted">전체 계획이 달라져 진행률 기준도 바뀌어요: {p.pctBefore}% → {p.pctAfter}%. 완료한 기록은 그대로예요.</div>}
      <div className="row" style={{ gap: 8, marginTop: 10 }}>
        <button className="btn primary" onClick={onApply}>{applyLabel}</button>
        <button className="btn" onClick={onCancel}>취소</button>
      </div>
    </div>
  )
}

export function LeftoverPanel({ tasks, compact = false }: { tasks: PlanTask[]; compact?: boolean }) {
  const state = useAppState()
  const [mode, setMode] = useState<MoveMode | null>(null)
  const [open, setOpen] = useState(!compact)
  if (!tasks.length) return null
  const min = tasks.reduce((s, t) => s + t.minutes, 0)
  const preview = mode ? previewLeftovers(state, tasks, mode) : null
  return (
    <section className="leftover" aria-label="끝내지 못한 과업">
      <div className="spread">
        <div>
          <b>지난 학습일에 끝내지 못한 과업 {tasks.length}개</b> <span className="muted small">약 {min}분</span>
          <div className="small muted">한꺼번에 다음 날로 쌓지 않아요. 어떻게 할지 골라 주세요.</div>
        </div>
        <button className="btn ghost sm" onClick={() => setOpen((x) => !x)}>{open ? '목록 접기' : '목록 보기'}</button>
      </div>
      {open && <ul className="leftover-list">{tasks.map((t) => <li key={t.id}><span className="num muted">{t.date.slice(5).replace('-', '/')}</span> {t.title} <span className="muted num">{t.minutes}분</span></li>)}</ul>}
      {!preview ? (
        <div className="row" style={{ gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
          <button className="btn sm" onClick={() => setMode('next')}>다음 학습일로 이동</button>
          <button className="btn sm" onClick={() => setMode('spread')}>남은 학습일에 나누기</button>
          <button className="btn sm" onClick={() => setMode('drop')}>계획에서 빼기</button>
        </div>
      ) : (
        <PreviewBox p={preview} onCancel={() => setMode(null)} onApply={() => { apply((s) => previewLeftovers(s, leftovers(s, planView(s, todayISO())!), mode!)); setMode(null) }} />
      )}
    </section>
  )
}

export function ProgressPanel({ state, view, prog }: { state: AppState; view: PlanView; prog: Progress }) {
  const mods = state.profile?.modules ?? 'both'
  const vs = vocabStats(state, view.today)
  const rows: { k: string; label: string; done: number; total: number; sub?: string }[] = [
    { k: 'vocab', label: 'B2 어휘', ...prog.byArea.vocab, sub: `학습한 단어 ${vs.seen}/${vs.total} · 몰라요 ${vs.unknown} · 헷갈려요 ${vs.confusing} · 복습 대기 ${vs.dueToday}` },
    ...(mods !== 'hoeren' ? [{ k: 'lesen', label: 'Lesen', ...prog.byArea.lesen }] : []),
    ...(mods !== 'lesen' ? [{ k: 'hoeren', label: 'Hören', ...prog.byArea.hoeren }] : []),
    { k: 'review', label: '오답·복습', ...prog.byArea.review },
  ]
  const lc = state.adjust.lastChange
  return (
    <section className="panel prog" aria-label="전체 학습 진행도">
      <div className="prog-main">
        <div className="prog-k">시험일까지 전체 계획 진행률</div>
        <div className="prog-v num">{prog.pct === 0 && prog.doneMin > 0 ? <>1<small>% 미만</small></> : <>{prog.pct}<small>%</small></>}</div>
        <div className="meter"><span style={{ width: `${Math.max(prog.pct, prog.doneMin > 0 ? 1 : 0)}%` }} /></div>
        <div className="small" style={{ marginTop: 8 }}>
          완료 <b className="num">{hm(prog.doneMin)}</b> · 남은 <b className="num">{hm(prog.totalMin - prog.doneMin)}</b> <span className="muted">· 과업 {prog.doneCount}/{prog.totalCount}</span>
        </div>
        <div className="xs muted" style={{ marginTop: 6 }}>남은 학습일 {prog.studyDaysLeft}일. 계획상 예상 시간 기준이며 합격 가능성이나 실력을 뜻하지 않아요.</div>
        {lc && (
          <div className="xs prog-note">
            계획을 바꿔서 전체 계획량이 달라졌어요({lc.before}% → {lc.after}%). 완료 기록은 그대로예요. <button className="btn ghost sm" onClick={dismissChangeNote}>확인</button>
          </div>
        )}
      </div>
      <div className="prog-areas">
        {rows.map((r) => {
          const pct = r.total ? Math.round((r.done / r.total) * 100) : 0
          return (
            <div key={r.k} className="prog-row">
              <div className="spread small"><b>{r.label}</b><span className="num muted">{r.total ? `${pct}% · ${hm(r.done)} / ${hm(r.total)}` : '계획 없음'}</span></div>
              <div className="meter thin"><span style={{ width: `${pct}%` }} /></div>
              {r.sub && <div className="xs muted" style={{ marginTop: 4 }}>{r.sub}</div>}
            </div>
          )
        })}
        <button className="btn ghost sm" style={{ justifySelf: 'start' }} onClick={() => navigate('/plan')}>시험일까지 전체 로드맵 →</button>
      </div>
    </section>
  )
}

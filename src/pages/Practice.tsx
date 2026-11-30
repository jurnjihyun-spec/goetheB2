import { useState } from 'react'
import { TEILE, MODULE_META, type ModuleKey } from '../data/official'
import { setsFor, MOCK_EXAMS, getSet } from '../data/practice'
import { useAppState } from '../lib/storage'
import { navigate } from '../lib/router'
import { RefButton } from '../components/Evidence'
import { useShowEvidence } from '../lib/ab'
import { STRATEGY_PLAIN } from '../data/howto'
import LesenExam from '../components/LesenExam'
import HoerenExam from '../components/HoerenExam'
import LesenExamR2 from '../components/legacy/LesenExamR2'
import HoerenExamR2 from '../components/legacy/HoerenExamR2'
import type { LesenSet, HoerenSet } from '../data/practice/types'

export default function Practice() {
  const { profile, attempts } = useAppState()
  const showEvidence = useShowEvidence()
  const [mod, setMod] = useState<ModuleKey>(profile?.modules === 'hoeren' ? 'hoeren' : 'lesen')
  const meta = MODULE_META[mod]
  return (
    <div>
      <header className="page-head">
        <div>
          <h1>문제 풀기</h1>
          <p className="role-line">원하는 유형을 골라 직접 풀어 보는 곳이에요. 오늘 계획에 있는 문제는 <a className="link" href="#/">홈</a>에서 바로 시작할 수 있어요.</p>
          <p className="small muted">{meta.note} <b>실전 모드</b>는 시험처럼 시간을 재고 해설은 제출 뒤에, <b>학습 모드</b>는 문항마다 정답과 단어를 바로 확인해요.</p>
        </div>
        <div className="seg">
          <button className={mod === 'lesen' ? 'on' : ''} onClick={() => setMod('lesen')}>Lesen</button>
          <button className={mod === 'hoeren' ? 'on' : ''} onClick={() => setMod('hoeren')}>Hören</button>
        </div>
      </header>

      <div className="teil-table">
        {TEILE.filter((t) => t.module === mod).map((t) => {
          const sets = setsFor(mod, t.teil)
          const last = [...attempts].reverse().find((a) => a.module === mod && a.teil === t.teil)
          return (
            <div key={t.teil} className="teil-row">
              <div className="tn">Teil {t.teil}<small>{t.items}문항 · {t.itemRange}</small></div>
              <div>
                <h3>{t.titleKo}</h3>
                <div className="small muted">{t.textType}</div>
                <p className="small" style={{ margin: '6px 0' }}>{t.taskFormat}</p>
                <div className="xs muted">
                  {t.suggestedMinutes ? `권장 시간 ${t.suggestedMinutes}분 (모델테스트)` : `재생 ${t.plays}회 · 문제 읽기 ${t.readingSeconds}초`}
                  {showEvidence && <> · {t.sourceIds.map((s) => <RefButton key={s} type="official" id={s} label="공식" />)}</>}
                </div>
              </div>
              <details className="why" style={{ marginTop: 0 }}>
                <summary>이 유형 팁 · 자주 틀리는 이유</summary>
                <div className="xs" style={{ fontWeight: 700, marginTop: 8 }}>필요한 능력</div>
                <ul>{t.skills.map((s) => <li key={s}>{s}</li>)}</ul>
                <div className="xs" style={{ fontWeight: 700, marginTop: 6 }}>자주 틀리는 이유</div>
                <ul>{t.commonErrors.map((s) => <li key={s}>{s}</li>)}</ul>
                <div className="xs" style={{ fontWeight: 700, marginTop: 6 }}>도움 되는 공부법</div>
                <div className="row" style={{ gap: 4, marginTop: 4 }}>
                  {t.strategyIds.map((id) => <RefButton key={id} type="strategy" id={id} label={STRATEGY_PLAIN[id]} />)}
                </div>
                {t.confidenceNote && <div className="xs muted" style={{ marginTop: 4 }}>{t.confidenceNote}</div>}
              </details>
              <div className="teil-actions">
                {[...sets].sort((a, b) => (a.quality === 'round3-reviewed' ? -1 : 0) - (b.quality === 'round3-reviewed' ? -1 : 0)).map((s) => (
                  <div key={s.id} className="stack-sm" style={{ marginTop: 0 }}>
                    <div className="xs muted">{s.id.endsWith('-B') ? <b className="setb">세트 B · 개선판</b> : '세트 A'} · <span className="de">{s.title}</span></div>
                    <div className="row" style={{ gap: 6 }}>
                      <button className="btn primary sm" onClick={() => navigate(`/practice/run/${s.id}?mode=exam`)}>실전 모드</button>
                      <button className="btn sm" onClick={() => navigate(`/practice/run/${s.id}?mode=study`)}>학습 모드</button>
                    </div>
                  </div>
                ))}
                {last && <div className="xs muted num">최근 {last.correct}/{last.total} · {last.date.slice(5, 10)}</div>}
              </div>
            </div>
          )
        })}
      </div>

      <section style={{ marginTop: 36 }}>
        <div className="section-head"><h2 className="section">모의고사 한 회 풀기</h2><span className="meta">모든 Teil을 실전처럼 이어서</span></div>
        <div className="tasks">
          {MOCK_EXAMS.filter((m) => m.module === mod).map((m) => (
            <div key={m.id} className="task" style={{ gridTemplateColumns: '1fr auto' }}>
              <div>
                <div className="task-title">{m.title}</div>
                <div className="small muted">{m.minutes}분 · {m.setIds.length}개 Teil · {m.setIds.reduce((s, id) => s + (getSet(id)?.items.length ?? 0), 0)}문항</div>
              </div>
              <button className="btn primary sm" onClick={() => navigate(`/practice/mock/${m.id}`)}>시작</button>
            </div>
          ))}
        </div>
        <p className="small muted" style={{ marginTop: 10 }}>
          <b>세트 B(개선판)</b>는 Round 3에서 CEFR B2 기준과 공식 모델테스트 출제 형식을 바탕으로 어휘·문장 수준, 바꿔 말하기, 오답 설계를 다시 만든 문항입니다. 별도 AI 검토를 거쳤지만 전문가 검토는 받지 않았습니다. 공식 모델테스트는 <a className="link" href="#/resources">자료 페이지</a>에서 열 수 있습니다.
        </p>
      </section>
      <p className="footer-note">모든 연습문제는 machbar가 공식 모델테스트 형식을 참고해 자체 제작한 비공식 문항(AI 제작)입니다. Goethe-Institut 기출이 아니며 실제 시험과 같은 난이도를 보장하지 않습니다.</p>
    </div>
  )
}

/** ui = 'legacy'이면 Round 2 화면(비교 연구 모드 버전 A·B 전용) */
export function RunSet({ setId, mode, taskId, ui }: { setId: string; mode: 'exam' | 'study'; taskId?: string; ui?: 'legacy' | 'cbt' }) {
  const set = getSet(setId)
  if (!set) return <div className="main"><p>세트를 찾을 수 없습니다.</p></div>
  const title = `${set.module === 'lesen' ? 'Lesen' : 'Hören'} Teil ${set.teil} · ${set.id}`
  const key = `${setId}-${mode}-${ui}`
  if (set.module === 'lesen') {
    const L = ui === 'legacy' ? LesenExamR2 : LesenExam
    return <L key={key} sets={[set as LesenSet]} mode={mode} taskId={taskId} title={title} />
  }
  const H = ui === 'legacy' ? HoerenExamR2 : HoerenExam
  return <H key={key} sets={[set as HoerenSet]} mode={mode} taskId={taskId} title={title} />
}

export function RunMock({ mockId, taskId, ui }: { mockId: string; taskId?: string; ui?: 'legacy' | 'cbt' }) {
  const m = MOCK_EXAMS.find((x) => x.id === mockId)
  if (!m) return <div className="main"><p>모의고사를 찾을 수 없습니다.</p></div>
  const sets = m.setIds.map((id) => getSet(id)!)
  if (m.module === 'lesen') {
    const L = ui === 'legacy' ? LesenExamR2 : LesenExam
    return <L sets={sets as LesenSet[]} mode="exam" taskId={taskId} title={m.title} totalMinutes={m.minutes} />
  }
  const H = ui === 'legacy' ? HoerenExamR2 : HoerenExam
  return <H sets={sets as HoerenSet[]} mode="exam" taskId={taskId} title={m.title} />
}

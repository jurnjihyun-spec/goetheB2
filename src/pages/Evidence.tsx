import { useMemo, useState } from 'react'
import { EXPERIENCES, EXP_META } from '../data/db'
import { STRATEGIES } from '../data/strategies'
import { HEADLINES, STRATEGY_PLAIN, STRATEGY_EXAMPLES } from '../data/howto'
import { useAppState } from '../lib/storage'
import { matchExperience, LANG_LABEL, SOURCE_LABEL, isFailureCase, type Experience } from '../lib/matching'
import { RefButton, openEvidence } from '../components/Evidence'

type Filters = {
  period: 'all' | 'short' | 'mid' | 'unknown'
  module: 'all' | 'lesen' | 'hoeren'
  mode: 'all' | 'self' | 'course'
  result: 'all' | 'pass' | 'fail'
  lang: 'all' | 'ko' | 'en' | 'ja'
  strategy: string
  era: 'all' | 'post2019'
  level: 'all' | 'known'
}
const INIT: Filters = { period: 'all', module: 'all', mode: 'all', result: 'all', lang: 'all', strategy: 'all', era: 'all', level: 'all' }

function apply(list: Experience[], f: Filters) {
  return list.filter((e) => {
    if (f.period === 'short' && !(e.prepDays != null && e.prepDays <= 30)) return false
    if (f.period === 'mid' && !(e.prepDays != null && e.prepDays > 30)) return false
    if (f.period === 'unknown' && e.prepDays != null) return false
    if (f.module === 'lesen' && e.lesenMethods.length === 0) return false
    if (f.module === 'hoeren' && e.hoerenMethods.length === 0) return false
    if (f.mode === 'self' && !/독학/.test(e.studyMode ?? '')) return false
    if (f.mode === 'course' && !/학원|수업|레슨|강의/.test(e.studyMode ?? '')) return false
    if (f.result === 'fail' && !isFailureCase(e)) return false
    if (f.result === 'pass' && !/합격/.test(e.result.overall ?? '')) return false
    if (f.lang !== 'all' && e.language !== f.lang) return false
    if (f.strategy !== 'all' && !e.strategies.includes(f.strategy)) return false
    if (f.era === 'post2019' && e.formatEra !== 'post2019') return false
    if (f.level === 'known' && !e.priorLevel) return false
    return true
  })
}

function result(e: Experience): string {
  const s = e.actualScores
  if (s && (s.lesen != null || s.hoeren != null)) return [s.lesen != null ? `Lesen ${s.lesen}` : null, s.hoeren != null ? `Hören ${s.hoeren}` : null].filter(Boolean).join(' · ')
  return e.result.overall ?? '정보 없음'
}

function Card({ e }: { e: Experience }) {
  const { profile } = useAppState()
  const m = matchExperience(e, profile)
  const methods = [...e.lesenMethods.map((x) => ['Lesen', x]), ...e.hoerenMethods.map((x) => ['Hören', x])].slice(0, 4)
  const extra = methods.length === 0 ? e.effectiveMethods.slice(0, 2) : []
  return (
    <article className="exp">
      <div className="exp-top">
        <div className="row" style={{ gap: 6 }}>
          <span className="tag">{LANG_LABEL[e.language]}</span>
          <span className="tag">{SOURCE_LABEL[e.sourceType]}</span>
          {isFailureCase(e) && <span className="tag mustard">불합격·재응시</span>}
          {e.formatEra === 'pre2019' && <span className="tag err">옛날 시험 형식</span>}
        </div>
        <span className="exp-id">{e.id}</span>
      </div>
      <div>
        <div className="headline">{HEADLINES[e.id] ?? e.title}</div>
        <div className="orig">{e.title}</div>
      </div>
      <dl className="facts" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <div><dt>준비 기간</dt><dd>{e.prepPeriod ?? <span className="null">안 밝힘</span>}</dd></div>
        <div><dt>결과</dt><dd className="num">{result(e)}</dd></div>
      </dl>
      {(methods.length > 0 || extra.length > 0) && (
        <div className="how">
          <div className="t">이렇게 공부했어요</div>
          <ul>
            {methods.map(([mod, x]) => <li key={x}><b>{mod}</b> {x}</li>)}
            {extra.map((x) => <li key={x}>{x}</li>)}
          </ul>
        </div>
      )}
      {e.regrets.length > 0 && <div className="small"><b>아쉬웠던 점</b> · {e.regrets[0]}</div>}
      {profile && m.similar.length > 0 && (
        <div className="xs muted">나와 비슷한 점: {m.similar.slice(0, 2).join(' · ')}{m.different[0] ? ` / 다른 점: ${m.different[0]}` : ''}</div>
      )}
      <div className="row" style={{ marginTop: 'auto' }}>
        <button className="btn sm" onClick={() => openEvidence({ type: 'case', id: e.id })}>자세히 보기</button>
        <a className="btn ghost sm" href={e.url} target="_blank" rel="noopener noreferrer">원문 ↗</a>
      </div>
    </article>
  )
}

const QUICK: { label: string; patch: Partial<Filters> }[] = [
  { label: '1개월 이내로 준비', patch: { period: 'short' } },
  { label: '불합격·재응시 경험', patch: { result: 'fail' } },
  { label: 'Lesen 공부법 있음', patch: { module: 'lesen' } },
  { label: 'Hören 공부법 있음', patch: { module: 'hoeren' } },
  { label: '한국어 후기', patch: { lang: 'ko' } },
  { label: '지금 시험 형식만', patch: { era: 'post2019' } },
]

export default function Evidence() {
  const { profile } = useAppState()
  const [f, setF] = useState<Filters>(INIT)
  const [tab, setTab] = useState<'cases' | 'strategies'>('cases')
  const sorted = useMemo(() => [...EXPERIENCES].sort((a, b) => matchExperience(b, profile).relevance - matchExperience(a, profile).relevance), [profile])
  const list = apply(sorted, f)
  const isOn = (p: Partial<Filters>) => Object.entries(p).every(([k, v]) => f[k as keyof Filters] === v)
  const toggle = (p: Partial<Filters>) => {
    const off = Object.fromEntries(Object.keys(p).map((k) => [k, INIT[k as keyof Filters]]))
    setF({ ...f, ...(isOn(p) ? off : p) })
  }
  const sel = (k: keyof Filters, opts: [string, string][], label: string) => (
    <label className="f">
      <span>{label}</span>
      <select value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })}>
        {opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </label>
  )

  return (
    <div>
      <header className="page-head">
        <div>
          <h1>실제 합격자들의 공부법</h1>
          <p>국내외 Goethe B2 후기 {EXPERIENCES.length}개를 한국어로 정리했어요. {profile ? '내 상황과 비슷한 후기가 위에 나와요.' : ''}</p>
        </div>
        <div className="seg">
          <button className={tab === 'cases' ? 'on' : ''} onClick={() => setTab('cases')}>후기 모아보기</button>
          <button className={tab === 'strategies' ? 'on' : ''} onClick={() => setTab('strategies')}>많이 쓴 공부법</button>
        </div>
      </header>

      {tab === 'cases' ? (
        <>
          <div className="filters">
            <button className={`chip ${JSON.stringify(f) === JSON.stringify(INIT) ? 'on' : ''}`} onClick={() => setF(INIT)}>전체</button>
            {QUICK.map((q) => <button key={q.label} className={`chip ${isOn(q.patch) ? 'on' : ''}`} onClick={() => toggle(q.patch)}>{q.label}</button>)}
          </div>
          <details className="why" style={{ marginBottom: 14 }}>
            <summary>조건 더 고르기</summary>
            <div className="filters" style={{ marginTop: 10 }}>
              {sel('period', [['all', '전체'], ['short', '1개월 이내'], ['mid', '1개월 넘게'], ['unknown', '안 밝힘']], '준비 기간')}
              {sel('level', [['all', '전체'], ['known', '시작 수준을 밝힌 후기']], '시작 수준')}
              {sel('mode', [['all', '전체'], ['self', '독학'], ['course', '학원·수업 포함']], '독학 여부')}
              {sel('result', [['all', '전체'], ['pass', '합격'], ['fail', '불합격·재응시 포함']], '결과')}
              {sel('lang', [['all', '전체'], ['ko', '한국어'], ['en', '영어'], ['ja', '일본어']], '원문 언어')}
              {sel('strategy', [['all', '전체'], ...STRATEGIES.map((s) => [s.id, STRATEGY_PLAIN[s.id]] as [string, string])], '쓴 공부법')}
            </div>
          </details>
          <div className="small muted" style={{ margin: '0 0 10px' }}>{list.length}개</div>
          {list.length === 0 ? (
            <div className="empty">이 조건에 맞는 후기는 아직 없어요. 조건을 줄여 보세요.</div>
          ) : (
            <div className="exp-list">{list.map((e) => <Card key={e.id} e={e} />)}</div>
          )}
        </>
      ) : (
        <section>
          <p className="small muted" style={{ marginTop: 0 }}>여러 후기에 반복해서 나온 공부법이에요. 많이 나왔다고 효과가 증명된 건 아니에요.</p>
          {[...STRATEGIES].sort((a, b) => b.mentionedBy.length - a.mentionedBy.length).map((s) => (
            <div key={s.id} className="strat">
              <div>
                <h3>{STRATEGY_PLAIN[s.id]}</h3>
                <ul className="small" style={{ margin: '8px 0', paddingLeft: 18, color: 'var(--text-2)' }}>
                  {(STRATEGY_EXAMPLES[s.id] ?? []).slice(0, 2).map((x) => <li key={x.text}>“{x.text}” <span className="xs muted">— {x.caseId}</span></li>)}
                </ul>
                <div className="xs muted">주의: {s.caution}</div>
              </div>
              <div>
                <div className="small" style={{ fontWeight: 700 }}>후기 {s.mentionedBy.length}개에서 언급</div>
                <div className="bar-count">{s.mentionedBy.map((c) => <i key={c} title={c} />)}</div>
                <div style={{ marginTop: 10 }}><RefButton type="strategy" id={s.id} label="하는 방법·후기 보기" /></div>
              </div>
            </div>
          ))}
        </section>
      )}

      <details className="why" style={{ marginTop: 32 }}>
        <summary>이 후기들은 어떻게 모았나요?</summary>
        <p>{EXP_META.verificationMethod}</p>
        <p>{EXP_META.excluded}</p>
        <p>시험 2주 전, 12/30에서 시작해 합격한 경우처럼 똑같은 조건의 후기는 아직 찾지 못했어요. 학원 게시판 후기는 홍보 성격이 있을 수 있어요.</p>
      </details>
    </div>
  )
}

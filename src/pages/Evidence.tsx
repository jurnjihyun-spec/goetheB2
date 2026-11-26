import { useMemo, useState } from 'react'
import { EXPERIENCES, EXP_META } from '../data/db'
import { STRATEGIES } from '../data/strategies'
import { useAppState } from '../lib/storage'
import { matchExperience, TIER_LABEL, LANG_LABEL, SOURCE_LABEL, isFailureCase, type Experience } from '../lib/matching'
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

function headline(e: Experience): string {
  const s = e.actualScores
  if (s && (s.lesen != null || s.hoeren != null)) return [s.lesen != null ? `L ${s.lesen}` : null, s.hoeren != null ? `H ${s.hoeren}` : null].filter(Boolean).join(' · ')
  return e.result.overall ?? '결과 정보 없음'
}

function Card({ e }: { e: Experience }) {
  const { profile } = useAppState()
  const m = matchExperience(e, profile)
  const methods = [...e.lesenMethods.map((x) => `Lesen — ${x}`), ...e.hoerenMethods.map((x) => `Hören — ${x}`)].slice(0, 3)
  return (
    <article className="exp">
      <div className="exp-top">
        <span className="exp-id">{e.id} · {SOURCE_LABEL[e.sourceType]} · {LANG_LABEL[e.language]}</span>
        {profile && <span className={`tag ${m.tier === 'high' ? 'sage' : ''}`}>{TIER_LABEL[m.tier]}</span>}
      </div>
      <h3>{e.title}</h3>
      <div className="row" style={{ gap: 6 }}>
        {e.formatEra === 'pre2019' && <span className="tag err">구형식(2019 이전)</span>}
        {isFailureCase(e) && <span className="tag mustard">불합격·재응시 포함</span>}
        {e.examVersion && <span className="tag">{e.examVersion}</span>}
      </div>
      <dl className="facts">
        <div><dt>준비 기간</dt><dd>{e.prepPeriod ?? <span className="null">정보 없음</span>}</dd></div>
        <div><dt>초기 수준</dt><dd>{e.priorLevel ?? <span className="null">정보 없음</span>}</dd></div>
        <div><dt>결과</dt><dd className="num">{headline(e)}</dd></div>
      </dl>
      <p style={{ margin: 0 }}>{e.summaryKo}</p>
      {methods.length > 0 && (
        <ul className="small" style={{ margin: 0, paddingLeft: 18, color: 'var(--ink-2)' }}>
          {methods.map((x) => <li key={x}>{x}</li>)}
        </ul>
      )}
      {profile && (m.similar.length > 0 || m.different.length > 0) && (
        <div className="cmp">
          <div className="sim"><div className="h">나와 비슷한 조건</div><ul>{m.similar.slice(0, 3).map((x) => <li key={x}>{x}</li>)}</ul>{m.similar.length === 0 && <div className="xs muted">없음</div>}</div>
          <div className="dif"><div className="h">나와 다른 조건</div><ul>{m.different.slice(0, 3).map((x) => <li key={x}>{x}</li>)}</ul>{m.different.length === 0 && <div className="xs muted">확인된 차이 없음</div>}</div>
        </div>
      )}
      <div className="row">
        <button className="btn sm" onClick={() => openEvidence({ type: 'case', id: e.id })}>전체 정리 보기</button>
        <a className="btn ghost sm" href={e.url} target="_blank" rel="noopener noreferrer">원문 보기 ↗</a>
      </div>
    </article>
  )
}

export default function Evidence() {
  const { profile } = useAppState()
  const [f, setF] = useState<Filters>(INIT)
  const [tab, setTab] = useState<'cases' | 'strategies'>('cases')
  const sorted = useMemo(
    () => [...EXPERIENCES].sort((a, b) => matchExperience(b, profile).relevance - matchExperience(a, profile).relevance),
    [profile],
  )
  const list = apply(sorted, f)
  const shortCount = EXPERIENCES.filter((e) => e.prepDays != null && e.prepDays <= 30).length
  const sel = (k: keyof Filters, opts: [string, string][], label: string) => (
    <label className="f">
      <span>{label}</span>
      <select value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })}>
        {opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </label>
  )
  const byLang = (l: string) => EXPERIENCES.filter((e) => e.language === l).length

  return (
    <div>
      <header className="page-head">
        <div>
          <div className="eyebrow">Erfahrungsarchiv · 수험 경험 아카이브</div>
          <h1>다른 수험생은 <em>어떻게 준비했나</em></h1>
          <p>
            국내외 Goethe B2 후기 {EXPERIENCES.length}건(한국어 {byLang('ko')} · 영어 {byLang('en')} · 일본어 {byLang('ja')})을 같은 항목으로 정리했습니다. 확인되지 않은 항목은 "정보 없음"으로 둡니다.
            {profile ? ' 내 조건과 가까운 순서로 정렬되어 있습니다.' : ''}
          </p>
        </div>
        <div className="seg">
          <button className={tab === 'cases' ? 'on' : ''} onClick={() => setTab('cases')}>사례</button>
          <button className={tab === 'strategies' ? 'on' : ''} onClick={() => setTab('strategies')}>반복되는 전략</button>
        </div>
      </header>

      <div className="notice" style={{ marginBottom: 20 }}>
        <b>솔직한 현황</b> — 시험 2주 전, 12/30 수준에서 출발해 합격한 사례처럼 <b>정확히 같은 조건의 후기는 찾지 못했습니다.</b> 준비 기간이 1개월 이내로 확인된 사례는 {shortCount}건이며, 그마저 초기 실력이 높거나 공개되지 않았습니다.
        네이버 블로그·Reddit은 수집 도구의 접근 정책상 제외했습니다. 모든 사례는 웹 검색 색인의 원문 발췌로 확인했습니다(실시간 접속 확인은 아님).
      </div>

      {tab === 'cases' ? (
        <>
          <div className="filters">
            {sel('period', [['all', '전체'], ['short', '1개월 이내'], ['mid', '1개월 초과'], ['unknown', '정보 없음']], '준비 기간')}
            {sel('level', [['all', '전체'], ['known', '초기 수준 확인됨']], '초기 수준')}
            {sel('module', [['all', '전체'], ['lesen', 'Lesen 학습법 있음'], ['hoeren', 'Hören 학습법 있음']], '응시 영역·학습법')}
            {sel('mode', [['all', '전체'], ['self', '독학'], ['course', '학원·수업 포함']], '독학 여부')}
            {sel('result', [['all', '전체'], ['pass', '합격'], ['fail', '불합격·재응시 포함']], '결과')}
            {sel('lang', [['all', '전체'], ['ko', '한국어'], ['en', '영어'], ['ja', '일본어']], '원문 언어')}
            {sel('strategy', [['all', '전체'], ...STRATEGIES.map((s) => [s.id, `${s.id} ${s.name}`] as [string, string])], '활용한 학습법')}
            {sel('era', [['all', '전체'], ['post2019', '현행 형식만']], '시험 형식')}
            <div className="f" style={{ justifyContent: 'flex-end' }}>
              <button className="btn ghost sm" onClick={() => setF(INIT)}>필터 초기화</button>
            </div>
          </div>
          <div className="small muted" style={{ margin: '8px 0' }}>{list.length}건 표시</div>
          {list.length === 0 ? (
            <div className="empty">조건에 맞는 사례가 없습니다. 실제로 확인한 자료가 없는 조합입니다. 필터를 완화해 보세요.</div>
          ) : (
            <div className="exp-list">{list.map((e) => <Card key={e.id} e={e} />)}</div>
          )}
        </>
      ) : (
        <section>
          <p className="small muted">
            여러 후기에 반복해서 나오는 학습법입니다. 막대 하나가 사례 1건입니다. <b>언급이 많다고 효과가 입증된 것은 아닙니다.</b> 반대·보완 의견도 함께 확인하세요.
          </p>
          <div style={{ borderTop: '1px solid var(--ink)' }}>
            {[...STRATEGIES].sort((a, b) => b.mentionedBy.length - a.mentionedBy.length).map((s) => (
              <div key={s.id} className="strat">
                <div className="sid">{s.id}</div>
                <div>
                  <h3>{s.name}</h3>
                  <ul className="small" style={{ margin: '6px 0', paddingLeft: 18, color: 'var(--ink-2)' }}>
                    {s.howTo.slice(0, 2).map((h) => <li key={h}>{h}</li>)}
                  </ul>
                  <div className="xs muted">주의: {s.caution}</div>
                </div>
                <div>
                  <div className="xs muted">언급 사례 {s.mentionedBy.length}건{s.counterpoints.length ? ` · 반대/보완 ${s.counterpoints.length}` : ''}</div>
                  <div className="bar-count">{s.mentionedBy.map((c) => <i key={c} title={c} />)}</div>
                  <div style={{ marginTop: 8 }}><RefButton type="strategy" id={s.id} label="사례·근거 보기" /></div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
      <p className="footer-note">{EXP_META.verificationMethod} {EXP_META.excluded}</p>
    </div>
  )
}

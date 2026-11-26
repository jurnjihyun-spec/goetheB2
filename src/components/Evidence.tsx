import { useSyncExternalStore, useEffect } from 'react'
import { experience, EXP_META } from '../data/db'
import { strategy, STRATEGIES } from '../data/strategies'
import { OFFICIAL_SOURCES } from '../data/official'
import { LANG_LABEL, SOURCE_LABEL, matchExperience, type Experience } from '../lib/matching'
import { useAppState } from '../lib/storage'
import { HEADLINES, STRATEGY_PLAIN, STRATEGY_EXAMPLES } from '../data/howto'

type Target = { type: 'case' | 'strategy' | 'official'; id: string } | null
let target: Target = null
const ls = new Set<() => void>()
export function openEvidence(t: Target) {
  target = t
  ls.forEach((l) => l())
}
function useTarget() {
  return useSyncExternalStore((l) => (ls.add(l), () => ls.delete(l)), () => target)
}

export function RefButton({ type, id, label }: { type: 'case' | 'strategy' | 'official'; id: string; label?: string }) {
  return (
    <button className="refbtn" onClick={() => openEvidence({ type, id })} title="근거 자료 열기">
      {label ?? id}
    </button>
  )
}

function Val({ v }: { v: string | number | null | undefined }) {
  if (v == null || v === '') return <span className="null">정보 없음</span>
  return <>{v}</>
}

function List({ items }: { items: string[] }) {
  if (!items.length) return <span className="null">정보 없음</span>
  return (
    <ul>
      {items.map((x, i) => (
        <li key={i}>{x}</li>
      ))}
    </ul>
  )
}

function scoreText(s: Experience['actualScores']): string | null {
  if (!s) return null
  const label: Record<string, string> = { lesen: 'Lesen', hoeren: 'Hören', schreiben: 'Schreiben', sprechen: 'Sprechen', total: '총점', note: '' }
  return Object.entries(s)
    .map(([k, v]) => (label[k] ? `${label[k]} ${v}` : String(v)))
    .join(' · ')
}

export function ExperienceDetail({ e }: { e: Experience }) {
  const { profile } = useAppState()
  const m = matchExperience(e, profile)
  return (
    <div>
      <div className="eyebrow">
        {e.id} · {SOURCE_LABEL[e.sourceType]} · 원문 {LANG_LABEL[e.language]}
      </div>
      <h2>{HEADLINES[e.id] ?? e.title}</h2>
      <div className="small muted">원제: {e.title}</div>
      <div className="small muted">
        {e.author} · {e.platform} · 작성 <Val v={e.publishedAt} /> · 확인 {e.checkedAt}
      </div>
      <p style={{ marginTop: 16 }}>{e.summaryKo}</p>
      <div className="row" style={{ margin: '12px 0 22px' }}>
        <a className="btn primary sm" href={e.url} target="_blank" rel="noopener noreferrer">
          원문 보기 <span className="arrow">↗</span>
        </a>
        {e.extraUrls.map((u, i) => (
          <a key={u} className="btn sm" href={u} target="_blank" rel="noopener noreferrer">
            관련 글 {i + 1} ↗
          </a>
        ))}
      </div>
      {profile && (
        <div className="cmp" style={{ marginBottom: 20 }}>
          <div className="sim">
            <div className="h">나와 비슷한 조건</div>
            {m.similar.length ? <ul>{m.similar.map((x) => <li key={x}>{x}</li>)}</ul> : <div className="muted">확인된 공통 조건 없음</div>}
          </div>
          <div className="dif">
            <div className="h">나와 다른 조건</div>
            {m.different.length ? <ul>{m.different.map((x) => <li key={x}>{x}</li>)}</ul> : <div className="muted">확인된 차이 없음</div>}
            {m.unknown.length > 0 && <div className="xs muted" style={{ marginTop: 6 }}>확인 불가: {m.unknown.join(', ')}</div>}
          </div>
        </div>
      )}
      <dl className="dl">
        <dt>시험 종류</dt><dd>{e.examType}{e.examVersion ? ` · ${e.examVersion}` : ''}</dd>
        <dt>형식 시기</dt><dd>{e.formatEra === 'post2019' ? '2019년 개정 이후 (현행)' : e.formatEra === 'pre2019' ? '2019년 개정 이전 (구형식)' : <span className="null">확인 불가</span>}</dd>
        <dt>응시 영역</dt><dd><Val v={e.modules?.join(', ')} /></dd>
        <dt>결과</dt><dd><Val v={e.result.overall} />{e.result.lesen && <div className="small">Lesen: {e.result.lesen}</div>}{e.result.hoeren && <div className="small">Hören: {e.result.hoeren}</div>}</dd>
        <dt>준비 기간</dt><dd><Val v={e.prepPeriod} /></dd>
        <dt>준비 전 수준</dt><dd><Val v={e.priorLevel} /></dd>
        <dt>준비 전 모의 점수</dt><dd><Val v={e.mockScoresBefore} /></dd>
        <dt>실제 시험 점수</dt><dd><Val v={scoreText(e.actualScores)} /></dd>
        <dt>하루 공부 시간</dt><dd><Val v={e.dailyStudyTime} /></dd>
        <dt>독학 / 수강</dt><dd><Val v={e.studyMode} /></dd>
        <dt>교재</dt><dd><List items={e.textbooks} /></dd>
        <dt>웹사이트·앱</dt><dd><List items={e.websites} /></dd>
        <dt>Lesen 학습법</dt><dd><List items={e.lesenMethods} /></dd>
        <dt>Hören 학습법</dt><dd><List items={e.hoerenMethods} /></dd>
        <dt>어려웠던 유형</dt><dd><List items={e.hardParts} /></dd>
        <dt>효과적이었다고 평가</dt><dd><List items={e.effectiveMethods} /></dd>
        <dt>후회·비효율</dt><dd><List items={e.regrets} /></dd>
        <dt>원문 발췌</dt><dd>{e.quotes.length ? e.quotes.map((q) => <div key={q} className="pull" style={{ margin: '4px 0' }}>“{q}”</div>) : <span className="null">없음</span>}</dd>
        <dt>관련 전략</dt><dd className="row">{e.strategies.length ? e.strategies.map((s) => <RefButton key={s} type="strategy" id={s} label={`${s} ${strategy(s)?.name ?? ''}`} />) : <span className="null">없음</span>}</dd>
      </dl>
      <div className="notice" style={{ marginTop: 18 }}>
        <b>한계 및 유의사항</b> — {e.limitations}
      </div>
      <p className="disclaimer">
        확인 방법: {EXP_META.verificationMethod} 한국어 요약은 B2 Sprint가 학습법 중심으로 다시 쓴 것이며 원문을 그대로 옮기지 않았습니다.
      </p>
    </div>
  )
}

function StrategyDetail({ id }: { id: string }) {
  const s = strategy(id)
  if (!s) return <p>전략을 찾을 수 없습니다.</p>
  return (
    <div>
      <div className="eyebrow">공부법 · {s.module === 'both' ? 'Lesen·Hören' : s.module === 'lesen' ? 'Lesen' : 'Hören'}</div>
      <h2>{STRATEGY_PLAIN[s.id] ?? s.name}</h2>
      {(STRATEGY_EXAMPLES[s.id] ?? []).length > 0 && (
        <div className="howto">
          <div className="howto-title">합격자들은 이렇게 했어요</div>
          <ul>{STRATEGY_EXAMPLES[s.id].map((x) => <li key={x.text}>“{x.text}” <span className="xs muted">— {x.caseId}</span></li>)}</ul>
        </div>
      )}
      <h3 style={{ marginTop: 18 }}>하는 방법</h3>
      <ol>{s.howTo.map((h) => <li key={h}>{h}</li>)}</ol>
      {s.officialBasis && <p className="small"><b>공식 근거</b> — {s.officialBasis}</p>}
      <h3 style={{ marginTop: 18 }}>이 방법이 나온 후기 ({s.mentionedBy.length}개)</h3>
      <p className="small muted">언급 수는 "몇 명이 말했는가"일 뿐, 효과가 입증되었다는 뜻이 아닙니다.</p>
      <div className="stack-sm">
        {s.mentionedBy.map((cid) => {
          const e = experience(cid)
          return e ? (
            <div key={cid} className="spread" style={{ borderBottom: '1px solid var(--rule)', paddingBottom: 8 }}>
              <div>
                <span className="small" style={{ fontWeight: 600 }}>{HEADLINES[cid] ?? e.title}</span>
              </div>
              <RefButton type="case" id={cid} label="보기" />
            </div>
          ) : null
        })}
      </div>
      {s.counterpoints.length > 0 && (
        <>
          <h3 style={{ marginTop: 18 }}>반대·보완 의견</h3>
          <ul className="small">{s.counterpoints.map((c) => <li key={c.text}><RefButton type="case" id={c.caseId} /> {c.text}</li>)}</ul>
        </>
      )}
      <div className="notice" style={{ marginTop: 18 }}><b>주의</b> — {s.caution}</div>
    </div>
  )
}

function OfficialDetail({ id }: { id: string }) {
  const o = OFFICIAL_SOURCES.find((x) => x.id === id)
  if (!o) return <p>자료를 찾을 수 없습니다.</p>
  return (
    <div>
      <div className="eyebrow">공식 자료 · {o.publisher}</div>
      <h2>{o.title}</h2>
      {o.note && <p>{o.note}</p>}
      <a className="btn primary sm" href={o.url} target="_blank" rel="noopener noreferrer">원문 열기 ↗</a>
      <p className="disclaimer">공식 시험 정보는 개인 수험 경험과 분리해서 관리합니다. 확인일 2026-11-26 (검색 색인 기준). 응시 전 최신 공지를 확인하세요.</p>
    </div>
  )
}

export function EvidenceDrawer() {
  const t = useTarget()
  useEffect(() => {
    if (!t) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && openEvidence(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [t])
  if (!t) return null
  const e = t.type === 'case' ? experience(t.id) : undefined
  return (
    <>
      <div className="scrim" onClick={() => openEvidence(null)} />
      <aside className="drawer" role="dialog" aria-modal="true" aria-label="근거 자료">
        <div className="spread" style={{ marginBottom: 8 }}>
          <span className="eyebrow">자세히 보기</span>
          <button className="btn sm" onClick={() => openEvidence(null)}>닫기</button>
        </div>
        {t.type === 'case' && (e ? <ExperienceDetail e={e} /> : <p>사례를 찾을 수 없습니다.</p>)}
        {t.type === 'strategy' && <StrategyDetail id={t.id} />}
        {t.type === 'official' && <OfficialDetail id={t.id} />}
      </aside>
    </>
  )
}

export { STRATEGIES }

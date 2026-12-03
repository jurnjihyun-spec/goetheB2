import { useState } from 'react'
import { useAppState, updateWrongNote } from '../lib/storage'
import { findItem, optionsFor } from '../data/practice'
import { TEILE } from '../data/official'
import { CAUSES, causeCounts } from '../lib/planner'
import { navigate } from '../lib/router'
import { ItemExplanation } from '../components/ResultView'
import GradeMark from '../components/GradeMark'
import { wrongIds } from '../lib/vtest'
import { wordById } from '../lib/vocab'

export default function Review() {
  const state = useAppState()
  const [filter, setFilter] = useState<'open' | 'all'>('open')
  const [retry, setRetry] = useState<Record<string, string>>({})
  const attempts = state.attempts
  const notes = Object.values(state.wrongNotes).filter((n) => (filter === 'open' ? !n.resolved : true)).sort((a, b) => b.addedAt.localeCompare(a.addedAt))
  const causes = causeCounts(state.wrongNotes)
  const studyMin = Object.values(state.tasks).filter((t) => t.done).reduce((s, t) => s + (t.minutes ?? 0), 0)
  const practiceMin = Math.round(attempts.reduce((s, a) => s + a.durationSec, 0) / 60)

  const modStat = (m: 'lesen' | 'hoeren') => {
    const list = attempts.filter((a) => a.module === m)
    const c = list.reduce((s, a) => s + a.correct, 0)
    const t = list.reduce((s, a) => s + a.total, 0)
    return { c, t, n: list.length }
  }

  return (
    <div>
      <header className="page-head">
        <div>
          <h1>오답노트</h1>
          <p>틀린 문제가 자동으로 모여요. 다시 풀고, 틀린 이유를 골라 두면 다음 계획에 반영돼요.</p>
        </div>
      </header>

      {(() => {
        const ws = wrongIds(state)
        const last = state.vtests[state.vtests.length - 1]
        return (
          <section className="vt-review-entry" aria-label="어휘 테스트 오답">
            <div>
              <b className="small">어휘 테스트에서 틀린 단어 {ws.length}개</b>
              <div className="xs muted">{ws.length ? ws.slice(0, 6).map((id) => wordById(id)?.de).filter(Boolean).join(' · ') + (ws.length > 6 ? ' …' : '') + ' · 다음 학습일 복습에 먼저 나와요' : last ? '최근 테스트에서 틀린 단어가 없어요.' : '단어장에서 어휘 테스트를 보면 틀린 단어가 여기에 모여요.'}</div>
            </div>
            <div className="row" style={{ gap: 6 }}>
              {ws.length >= 3 && <a className="btn sm primary" href="#/notebook?test=wrong">틀린 단어 다시 테스트</a>}
              <a className="btn sm" href="#/notebook?test=para">바꿔 말하기 테스트</a>
            </div>
          </section>
        )
      })()}

      <section className="stats">
        {(['lesen', 'hoeren'] as const).map((m) => {
          const s = modStat(m)
          return (
            <div className="stat" key={m}>
              <div className="k">{m === 'lesen' ? 'Lesen' : 'Hören'} 누적 정답률</div>
              <div className="v num">{s.t ? Math.round((s.c / s.t) * 100) : '·'}<small>{s.t ? '%' : ''}</small></div>
              <div className="s num">{s.c}/{s.t}문항 · {s.n}회</div>
            </div>
          )
        })}
        <div className="stat">
          <div className="k">해결 안 된 오답</div>
          <div className="v num">{Object.values(state.wrongNotes).filter((n) => !n.resolved).length}</div>
          <div className="s">전체 {Object.keys(state.wrongNotes).length}문항</div>
        </div>
        <div className="stat">
          <div className="k">누적 학습 시간</div>
          <div className="v num">{studyMin}<small> 분</small></div>
          <div className="s num">완료 과업 기준 · 문제 풀이 {practiceMin}분</div>
        </div>
      </section>

      <div className="cols cols-2-1" style={{ marginTop: 28 }}>
        <section>
          <div className="section-head">
            <h2 className="section">틀린 문제</h2>
            <div className="seg">
              <button className={filter === 'open' ? 'on' : ''} onClick={() => setFilter('open')}>미해결</button>
              <button className={filter === 'all' ? 'on' : ''} onClick={() => setFilter('all')}>전체</button>
            </div>
          </div>
          {notes.length === 0 && <div className="empty">{attempts.length ? '해결하지 않은 오답이 없습니다.' : '아직 기록이 없습니다. 연습 탭에서 문제를 풀어 보세요.'} <button className="btn ghost sm" onClick={() => navigate('/practice')}>연습하러 가기</button></div>}
          {notes.map((n) => {
            const found = findItem(n.itemId)
            if (!found) return null
            const { set, item } = found
            const mod = set.module
            const r = retry[n.itemId]
            const opts = optionsFor(set, item)
            return (
              <div key={n.itemId} className="wn">
                <div>
                  <div className="row" style={{ gap: 8 }}>
                    <span className="q-num wn-num"><GradeMark n={item.number} grade={r ? (r === item.answer ? 'right' : 'wrong') : 'wrong'} /></span>
                    <span className="tag">{mod === 'lesen' ? 'Lesen' : 'Hören'} T{set.teil} · {item.number}번</span>
                    <span className="xs muted num">{n.addedAt.slice(0, 10)}</span>
                    {n.retryCorrect && <span className="tag ok">다시 풀어 맞힘</span>}
                    {n.resolved && <span className="tag sage">해결</span>}
                  </div>
                  <div className="q-prompt" style={{ marginTop: 6 }}>{item.prompt}</div>
                  {!r ? (
                    <div className="opts" style={{ marginLeft: 0 }}>
                      {opts.filter((o) => !(set.module === 'lesen' && 'usedByExample' in set && set.usedByExample?.includes(o.key))).map((o) => (
                        <button key={o.key} className="opt" onClick={() => {
                          setRetry((x) => ({ ...x, [n.itemId]: o.key }))
                          updateWrongNote(n.itemId, { retryCorrect: o.key === item.answer })
                        }} title={o.text}>
                          <span>{o.key}{item.options ? ` · ${o.text}` : ''}</span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <>
                      <div className="verdict" style={{ marginLeft: 0 }}>{r === item.answer ? <span className="tag ok">정답</span> : <span className="tag err">다시 오답</span>}</div>
                      <div style={{ marginLeft: -42 }}><ItemExplanation set={set} item={item} chosen={r} /></div>
                    </>
                  )}
                  <div className="row" style={{ marginTop: 8 }}>
                    <button className="btn ghost sm" onClick={() => navigate(`/practice/run/${set.id}?mode=study`)}>지문·음원과 함께 세트 다시 보기</button>
                  </div>
                </div>
                <div>
                  <div className="xs muted">왜 틀렸나요?</div>
                  <div className="chips" style={{ marginTop: 4 }}>
                    {CAUSES[mod].map((c) => (
                      <button key={c} className={`chip ${n.causes.includes(c) ? 'on' : ''}`} style={{ fontSize: 12.5, padding: '2px 8px' }}
                        onClick={() => updateWrongNote(n.itemId, { causes: n.causes.includes(c) ? n.causes.filter((x) => x !== c) : [...n.causes, c] })}>
                        {c}
                      </button>
                    ))}
                  </div>
                  <textarea style={{ marginTop: 8 }} placeholder="메모 (예: koppeln = verbinden 몰랐음)" value={n.memo} onChange={(e) => updateWrongNote(n.itemId, { memo: e.target.value })} />
                  <label className="row small" style={{ marginTop: 6 }}>
                    <input type="checkbox" checked={n.resolved} onChange={(e) => updateWrongNote(n.itemId, { resolved: e.target.checked })} /> 이제 설명할 수 있어요 (해결)
                  </label>
                </div>
              </div>
            )
          })}
        </section>

        <aside className="stack">
          <section>
            <div className="section-head"><h3>Teil별 정답률</h3><span className="meta">누적</span></div>
            <table className="table">
              <thead><tr><th>Teil</th><th className="num">정답</th><th className="num">정답률</th><th>추이</th></tr></thead>
              <tbody>
                {TEILE.map((t) => {
                  const list = attempts.filter((a) => a.module === t.module && a.teil === t.teil)
                  const c = list.reduce((s, a) => s + a.correct, 0)
                  const n = list.reduce((s, a) => s + a.total, 0)
                  return (
                    <tr key={`${t.module}${t.teil}`}>
                      <td className="small">{t.module === 'lesen' ? 'L' : 'H'}{t.teil}</td>
                      <td className="num small">{n ? `${c}/${n}` : '·'}</td>
                      <td className="num small">{n ? `${Math.round((c / n) * 100)}%` : '·'}</td>
                      <td>
                        <div className="spark" style={{ height: 22 }}>
                          {list.slice(-8).map((a) => (
                            <i key={a.id} className={a.correct / a.total < 0.6 ? 'below' : ''} style={{ height: `${Math.max(8, (a.correct / a.total) * 100)}%`, width: 6 }} title={`${a.correct}/${a.total}`} />
                          ))}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            <p className="xs muted">빨간 막대 = 정답률 60% 미만.</p>
          </section>

          <section>
            <div className="section-head"><h3>오답 원인 분포</h3><span className="meta">미해결 기준</span></div>
            {causes.length === 0 ? <p className="small muted">아직 선택한 원인이 없습니다.</p> : causes.map((c) => (
              <div key={c.cause} className="alloc" style={{ gridTemplateColumns: '1fr 80px 30px' }}>
                <span className="small">{c.cause}</span>
                <div className="meter thin"><span style={{ width: `${(c.count / causes[0].count) * 100}%`, background: 'var(--mustard)' }} /></div>
                <span className="num small" style={{ textAlign: 'right' }}>{c.count}</span>
              </div>
            ))}
          </section>

          <section>
            <div className="section-head"><h3>풀이 기록</h3><span className="meta num">{attempts.length}회</span></div>
            <table className="table">
              <tbody>
                {[...attempts].reverse().slice(0, 12).map((a) => (
                  <tr key={a.id}>
                    <td className="xs muted num">{a.date.slice(5, 16).replace('T', ' ')}</td>
                    <td className="small">{a.module === 'lesen' ? 'L' : 'H'}{a.teil} <span className="xs muted">{a.mode === 'exam' ? '실전' : '학습'}</span></td>
                    <td className="num small">{a.correct}/{a.total}</td>
                    <td className="num xs muted">{Math.round(a.durationSec / 60)}분</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </aside>
      </div>
    </div>
  )
}

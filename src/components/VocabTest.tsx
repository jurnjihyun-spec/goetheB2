// Round 4 v2: 어휘 성취 테스트 화면 (선택 → 문제 → 결과·해설)
// 필수 아님: 언제든 그만둘 수 있고, 보지 않아도 다음 학습이 막히지 않는다.
import { useEffect, useMemo, useState } from 'react'
import { useAppState, todayISO } from '../lib/storage'
import { buildTest, balance, recordTest, scopeIds, wrongTargets, SCOPE_LABEL, MIN_WORDS, TEST_SIZE, type VQ, type VScope } from '../lib/vtest'
import { FORM_ITEMS, PARA_ITEMS } from '../data/vocab/tests'
import { wordById } from '../lib/vocab'

const KIND_LABEL: Record<VQ['kind'], string> = { basic: '뜻 고르기', form: '형태가 비슷한 단어', para: '바꿔 말하기' }
const LETTERS = ['a', 'b', 'c', 'd']

export function TestPicker({ onPick }: { onPick: (s: VScope) => void }) {
  const state = useAppState()
  const n = (s: VScope) => (s === 'form' ? FORM_ITEMS.length : s === 'para' ? PARA_ITEMS.length : scopeIds(state, s).length)
  const opts: { s: VScope; d: string }[] = [
    { s: 'today', d: '오늘 학습한 단어의 뜻 · 쓰임' },
    { s: 'learned', d: '지금까지 학습한 단어에서 골라요' },
    { s: 'wrong', d: '테스트에서 틀리고 아직 다시 맞히지 못한 단어' },
    { s: 'form', d: '예: fordern / fördern / erfordern — 문장 빈칸에 맞는 단어' },
    { s: 'para', d: '독일어 문장과 가장 가까운 독일어 표현 고르기' },
  ]
  return (
    <div className="vt-pick">
      {opts.map((o) => {
        const c = n(o.s)
        const few = (o.s === 'today' || o.s === 'learned' || o.s === 'wrong') && c < MIN_WORDS
        return (
          <button key={o.s} className="vt-mode" disabled={few} onClick={() => onPick(o.s)}>
            <b>{SCOPE_LABEL[o.s]}</b>
            <span className="xs muted">{o.d}</span>
            <span className="xs num vt-count">{o.s === 'form' || o.s === 'para' ? `문항 ${c}개 중 ${Math.min(TEST_SIZE, c)}개` : few ? (c ? `단어 ${c}개 · ${MIN_WORDS}개 이상이면 시작할 수 있어요` : o.s === 'wrong' ? '틀린 단어 없음' : '아직 학습한 단어 없음') : `단어 ${c}개 · ${Math.min(TEST_SIZE, c)}문항 안팎`}</span>
          </button>
        )
      })}
    </div>
  )
}

export function VocabTest({ scope, onExit, onStudy }: { scope: VScope; onExit: () => void; onStudy: (title: string, ids: string[]) => void }) {
  const state = useAppState()
  const today = todayISO()
  const [cur, setCur] = useState<{ scope: VScope; qs: VQ[] }>(() => ({ scope, qs: buildTest(state, scope, TEST_SIZE, today) }))
  const [i, setI] = useState(0)
  const [ans, setAns] = useState<(number | null)[]>(() => cur.qs.map(() => null))
  const [done, setDone] = useState(false)
  const q = cur.qs[i]
  useEffect(() => { window.scrollTo(0, 0) }, [i, done])

  const restart = (sc: VScope, qs: VQ[]) => { setCur({ scope: sc, qs }); setAns(qs.map(() => null)); setI(0); setDone(false) }
  const finish = () => { recordTest(cur.scope, cur.qs, ans); setDone(true) }

  if (!cur.qs.length) {
    const c = scopeIds(state, scope).length
    return (
      <div className="study"><div className="study-end">
        <h2>{scope === 'wrong' ? '다시 볼 틀린 단어가 없어요' : '테스트할 단어가 아직 적어요'}</h2>
        <p className="small muted">{scope === 'wrong' ? '테스트에서 틀린 단어가 생기면 여기서 다시 확인할 수 있어요.' : `${SCOPE_LABEL[scope]} ${c}개 · ${MIN_WORDS}개 이상 학습하면 테스트를 만들 수 있어요. 형태가 비슷한 단어·바꿔 말하기 테스트는 지금도 볼 수 있어요.`}</p>
        <div className="vb-end-actions">
          <button className="btn primary" onClick={() => restart('form', buildTest(state, 'form'))}>형태가 비슷한 단어 테스트</button>
          <button className="btn" onClick={() => restart('para', buildTest(state, 'para'))}>바꿔 말하기 테스트</button>
          <button className="btn ghost" onClick={onExit}>단어장으로</button>
        </div>
      </div></div>
    )
  }

  if (done) return <Result scope={cur.scope} qs={cur.qs} ans={ans} onExit={onExit} onStudy={onStudy} onRetest={(qs) => restart('wrong', balance(qs))} />

  const chosen = ans[i]
  return (
    <div className="study vt">
      <div className="study-bar">
        <b>어휘 테스트 · {SCOPE_LABEL[cur.scope]}</b>
        <span className="num muted">{i + 1} / {cur.qs.length}</span>
        <button className="btn sm" onClick={onExit}>그만하기</button>
      </div>
      <div className="study-progress"><span style={{ width: `${(i / cur.qs.length) * 100}%` }} /></div>
      <div className="vt-q">
        <div className="xs muted vt-kind">{KIND_LABEL[q.kind]}</div>
        {q.kind === 'basic' && <><div className="vt-de de">{q.prompt}</div><div className="small muted">알맞은 뜻을 고르세요.</div></>}
        {q.kind === 'form' && <><div className="vt-sent de">{q.prompt.split('___').map((p, k, a) => <span key={k}>{p}{k < a.length - 1 && <span className="vt-blank">{chosen != null ? q.opts[chosen] : '____'}</span>}</span>)}</div><div className="small muted">빈칸에 알맞은 단어를 고르세요.</div></>}
        {q.kind === 'para' && <><div className="vt-sent de"><Hl s={q.prompt} k={q.key!} /></div><div className="small muted">이 문장과 뜻이 가장 가까운 것을 고르세요.</div></>}
      </div>
      <div className="vt-opts" role="radiogroup" aria-label="보기">
        {q.opts.map((o, k) => (
          <button key={k} role="radio" aria-checked={chosen === k} className={`vt-opt${chosen === k ? ' on' : ''}${q.kind !== 'basic' ? ' de' : ''}`} onClick={() => setAns((a) => a.map((x, j) => (j === i ? k : x)))}>
            <span className="vt-l">{LETTERS[k]}</span><span>{o}</span>
          </button>
        ))}
      </div>
      <div className="vt-nav">
        <button className="btn ghost" disabled={i === 0} onClick={() => setI(i - 1)}>← 이전</button>
        {i < cur.qs.length - 1
          ? <button className="btn primary" disabled={chosen == null} onClick={() => setI(i + 1)}>다음 →</button>
          : <button className="btn primary" disabled={ans.some((x) => x == null)} onClick={finish}>채점하기</button>}
      </div>
    </div>
  )
}

function Hl({ s, k }: { s: string; k: string }) {
  const parts = k.split(' … ')
  if (parts.length === 1) {
    const at = s.indexOf(k)
    if (at < 0) return <>{s}</>
    return <>{s.slice(0, at)}<mark>{k}</mark>{s.slice(at + k.length)}</>
  }
  // 분리동사 등 떨어진 표현: 각 부분 강조
  let rest = s
  const out: React.ReactNode[] = []
  parts.forEach((p, n) => {
    const at = rest.indexOf(p)
    if (at < 0) return
    out.push(<span key={`t${n}`}>{rest.slice(0, at)}</span>, <mark key={`m${n}`}>{p}</mark>)
    rest = rest.slice(at + p.length)
  })
  out.push(<span key="end">{rest}</span>)
  return <>{out}</>
}

function Result({ scope, qs, ans, onExit, onStudy, onRetest }: { scope: VScope; qs: VQ[]; ans: (number | null)[]; onExit: () => void; onStudy: (title: string, ids: string[]) => void; onRetest: (qs: VQ[]) => void }) {
  const ok = qs.filter((q, i) => ans[i] === q.answer).length
  const wrongQs = qs.filter((q, i) => ans[i] !== q.answer)
  const wrongWords = useMemo(() => [...new Set(qs.flatMap((q, i) => (ans[i] === q.answer ? [] : wrongTargets(q, ans[i]))))], [qs, ans])
  const pct = Math.round((ok / qs.length) * 100)
  return (
    <div className="study vt">
      <div className="study-bar"><b>어휘 테스트 결과 · {SCOPE_LABEL[scope]}</b><button className="btn sm" onClick={onExit}>단어장으로</button></div>
      <div className="vt-score">
        <div><span className="xs muted">전체</span><b className="num">{qs.length}</b></div>
        <div><span className="xs muted">정답</span><b className="num ok">{ok}</b></div>
        <div><span className="xs muted">오답</span><b className="num bad">{qs.length - ok}</b></div>
        <div><span className="xs muted">정답률</span><b className="num">{pct}%</b></div>
      </div>
      <p className="xs muted vt-note">이번 테스트에서 맞힌 비율이에요. 맞혔다고 완전히 외웠다는 뜻은 아니에요. 카드 학습의 자기 평가(알아요·헷갈려요·몰라요)와 따로 기록하고, 학습한 단어 수에도 더하지 않아요.</p>
      {wrongWords.length > 0 ? (
        <section className="vt-wrong">
          <b className="small">다시 볼 단어 {wrongWords.length}개</b>
          <div className="chips" style={{ marginTop: 6 }}>{wrongWords.map((id) => { const w = wordById(id); return w ? <span key={id} className="chip de">{w.de}<span className="xs muted"> {w.ko}</span></span> : null })}</div>
          <p className="xs muted" style={{ margin: '8px 0 0' }}>이 단어들은 다음 학습일 복습에 먼저 나와요{qs.some((q, i) => q.kind === 'para' && ans[i] !== q.answer) ? ' (바꿔 말하기 문항은 관련 단어를 함께 넣었어요)' : ''}.</p>
          <div className="vb-end-actions">
            <button className="btn primary" onClick={() => onStudy('테스트에서 틀린 단어', wrongWords)}>틀린 단어 다시 학습</button>
            <button className="btn" onClick={() => onRetest(wrongQs)}>틀린 문제 다시 테스트 ({wrongQs.length})</button>
          </div>
        </section>
      ) : <p className="small">모두 맞혔어요. 시간이 지나 다시 확인하면 오래 기억하는 데 도움이 돼요.</p>}
      <h3 className="vt-h">문항별 해설</h3>
      <ol className="vt-review">
        {qs.map((q, i) => {
          const right = ans[i] === q.answer
          return (
            <li key={q.qid + i} className={right ? 'ok' : 'bad'}>
              <details open={!right}>
                <summary><span className={`vt-mark ${right ? 'ok' : 'bad'}`}>{right ? '정답' : '오답'}</span> <span className="xs muted">{KIND_LABEL[q.kind]}</span> <span className="de">{q.kind === 'basic' ? q.prompt : q.prompt.replace('___', '____')}</span></summary>
                <div className="vt-exp">
                  {q.kind === 'para' && q.key && <div className="de small" style={{ marginBottom: 4 }}><Hl s={q.prompt} k={q.key} /></div>}
                  {q.ko && <div className="xs muted" style={{ marginBottom: 4 }}>{q.ko}</div>}
                  <ul>
                    {q.opts.map((o, k) => {
                      const w = q.optIds?.[k] ? wordById(q.optIds[k]) : undefined
                      return <li key={k} className={k === q.answer ? 'ans' : k === ans[i] ? 'pick' : ''}><span className="vt-l">{LETTERS[k]}</span> <span className={q.kind === 'basic' ? '' : 'de'}>{o}</span>{q.kind === 'form' && w && <span className="xs muted"> · {w.de} {w.ko}</span>}{q.kind === 'basic' && w && k !== q.answer && <span className="xs muted de"> · {w.de}</span>}{k === q.answer && <b className="xs"> 정답</b>}{k === ans[i] && k !== q.answer && <b className="xs"> 내 답</b>}</li>
                    })}
                  </ul>
                  <div className="small">{q.expl}</div>
                </div>
              </details>
            </li>
          )
        })}
      </ol>
      <div className="vb-end-actions"><button className="btn" onClick={onExit}>단어장으로</button></div>
    </div>
  )
}

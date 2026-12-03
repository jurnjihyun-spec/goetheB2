// 비교 연구 모드 (Round 3 사용자 테스트 전용, 일반 메뉴에 노출하지 않음)
// 버전 A = Round 2 문항 + Round 2 화면 / B = 개선 문항 + Round 2 화면 / C = 개선 문항 + CBT 화면 + 개선 음원
import { useState } from 'react'
import { useResearch, startSession, endSession, deleteSession, logEvent, exportResearchJSON, exportResearchCSV, download, VERSION_INFO, type Version } from '../lib/research'
import { TEILE } from '../data/official'
import { getSet } from '../data/practice'

export function ResearchBadge() {
  const r = useResearch()
  const s = r.active ? r.sessions[r.active] : null
  if (!s) return null
  return <a className="research-badge" href="#/research" title="연구 세션 기록 중">● {s.participant} · {VERSION_INFO[s.version].label} · 기록 중</a>
}

const CONSENT = [
  '이 화면에서 문제를 푸는 동안 선택한 답, 답을 바꾼 기록, 걸린 시간, 해설을 연 기록, 단어 저장, 음원 재생 기록이 이 브라우저에만 저장됩니다.',
  '이름·연락처 등 개인 정보는 기록하지 않습니다. 참가자 코드(예: P01)만 씁니다.',
  '기록은 외부 서버로 전송되지 않습니다. 진행자가 파일로 내보낸 뒤 분석하며, 원하면 언제든 삭제할 수 있습니다.',
  '기록은 "무엇을 눌렀는지"만 담습니다. 이 기록으로 생각이나 이해 정도를 판단하지 않고, 인터뷰 답변과 함께 해석합니다.',
]

export default function Research() {
  const r = useResearch()
  const active = r.active ? r.sessions[r.active] : null
  const [code, setCode] = useState('')
  const [ver, setVer] = useState<Version>('C')
  const [agree, setAgree] = useState(false)
  const [note, setNote] = useState('')

  const link = (v: Version, module: 'lesen' | 'hoeren', teil: number, mode: 'exam' | 'study' = 'exam') => {
    const info = VERSION_INFO[v]
    const id = `${module === 'lesen' ? 'L' : 'H'}${teil}-${info.items}`
    return `#/practice/run/${id}?mode=${mode}${info.ui === 'legacy' ? '&ui=legacy' : ''}`
  }

  return (
    <div style={{ maxWidth: 900 }}>
      <header className="page-head" style={{ gridTemplateColumns: '1fr' }}>
        <div>
          <div className="eyebrow">Round 3 사용자 테스트 · 진행자용</div>
          <h1>비교 연구 모드</h1>
          <p>가설: CEFR B2 기준과 공식 모델테스트 출제 특성을 바탕으로 어휘·문항 설계를 개선하면, 수험생이 자체 제작 모의고사를 실전 대비용으로 쓸 의향이 높아진다. 진행 방법은 <code>docs/round3/user-test-guide.md</code>를 따릅니다. 이 페이지는 일반 메뉴에 나오지 않습니다.</p>
        </div>
      </header>

      <table className="table">
        <thead><tr><th>버전</th><th>문항</th><th>화면·음원</th><th>비교로 확인할 것</th></tr></thead>
        <tbody>
          <tr><td><b>A</b></td><td>Round 2 세트 A</td><td>Round 2 화면</td><td>기준선</td></tr>
          <tr><td><b>B</b></td><td>개선 세트 B</td><td>Round 2 화면</td><td>A↔B: 문항 개선만의 효과 (핵심 가설)</td></tr>
          <tr><td><b>C</b></td><td>개선 세트 B</td><td>CBT 화면 + 개선 음원</td><td>B↔C: 응시 환경 개선의 추가 효과</td></tr>
        </tbody>
      </table>

      {!active ? (
        <section className="card" style={{ marginTop: 20 }}>
          <h2 className="section" style={{ marginTop: 0 }}>새 세션 시작</h2>
          <div className="row" style={{ gap: 12, alignItems: 'flex-end' }}>
            <label className="stack-sm" style={{ marginTop: 0 }}>
              <span className="xs muted">참가자 코드 (이름 쓰지 않기)</span>
              <input value={code} onChange={(e) => setCode(e.target.value.replace(/[^A-Za-z0-9-]/g, '').slice(0, 12))} placeholder="P01" style={{ width: 140 }} />
            </label>
            <div className="seg">
              {(['A', 'B', 'C'] as Version[]).map((v) => <button key={v} className={ver === v ? 'on' : ''} onClick={() => setVer(v)}>버전 {v}</button>)}
            </div>
          </div>
          <div className="notice" style={{ marginTop: 14 }}>
            <b>참가자 동의 (진행자가 읽어 주세요)</b>
            <ul className="small" style={{ margin: '6px 0 0', paddingLeft: 18 }}>{CONSENT.map((c) => <li key={c}>{c}</li>)}</ul>
            <label className="row small" style={{ marginTop: 8, gap: 6 }}><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} style={{ width: 'auto' }} /> 참가자가 위 내용에 동의했습니다.</label>
          </div>
          <button className="btn primary" style={{ marginTop: 12 }} disabled={!agree || !code} onClick={() => { startSession(code, ver); setAgree(false) }}>세션 시작 (기록 시작)</button>
        </section>
      ) : (
        <section className="card" style={{ marginTop: 20, borderColor: 'var(--green)' }}>
          <div className="spread">
            <h2 className="section" style={{ margin: 0 }}>진행 중: {active.participant} · {VERSION_INFO[active.version].label} <span className="xs muted">({VERSION_INFO[active.version].desc})</span></h2>
            <button className="btn sm" onClick={() => endSession()}>세션 종료 (기록 중지)</button>
          </div>
          <p className="small muted">아래 링크로 과업을 진행합니다. 같은 참가자에게 두 버전을 보여 줄 때는 기억 효과를 막기 위해 <b>서로 다른 Teil</b>을 쓰고 버전 순서를 바꿔 가며 진행합니다.</p>
          <div className="grid2">
            {(['lesen', 'hoeren'] as const).map((m) => (
              <div key={m}>
                <div className="xs muted" style={{ fontWeight: 700 }}>{m === 'lesen' ? 'Lesen' : 'Hören'}</div>
                {TEILE.filter((t) => t.module === m).map((t) => {
                  const id = `${m === 'lesen' ? 'L' : 'H'}${t.teil}-${VERSION_INFO[active.version].items}`
                  return (
                    <div key={t.teil} className="row small" style={{ gap: 6, padding: '4px 0', borderBottom: '1px dotted var(--rule)' }}>
                      <span style={{ width: 52 }}>Teil {t.teil}</span>
                      <span className="de muted" style={{ flex: 1 }}>{getSet(id)?.title}</span>
                      <a className="btn xs" href={link(active.version, m, t.teil)}>실전</a>
                      <a className="btn xs ghost" href={link(active.version, m, t.teil, 'study')}>학습</a>
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
          <div className="row" style={{ marginTop: 12, gap: 6 }}>
            <a className="btn sm" href="#/notebook?tab=mine" onClick={() => logEvent('note', { detail: 'open-notebook' })}>단어장·플래시카드 열기</a>
          </div>
          <div className="row" style={{ marginTop: 12, gap: 6 }}>
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="진행자 메모 (관찰 사항, 시간 기록용)" style={{ flex: 1 }} />
            <button className="btn sm" disabled={!note} onClick={() => { logEvent('note', { detail: note }); setNote('') }}>메모 기록</button>
          </div>
          <div className="xs muted" style={{ marginTop: 8 }}>기록된 이벤트 {active.events.length}개</div>
        </section>
      )}

      <section style={{ marginTop: 24 }}>
        <div className="section-head"><h2 className="section">저장된 세션</h2><span className="meta">이 브라우저에만 저장됨</span></div>
        {Object.values(r.sessions).length === 0 ? <p className="small muted">아직 없습니다.</p> : (
          <table className="table">
            <thead><tr><th>참가자</th><th>버전</th><th>시작</th><th>이벤트</th><th /></tr></thead>
            <tbody>
              {Object.values(r.sessions).map((s) => (
                <tr key={s.id}>
                  <td>{s.participant}</td><td>{s.version}</td><td className="num small">{s.startedAt.slice(0, 16).replace('T', ' ')}</td><td className="num">{s.events.length}</td>
                  <td><button className="btn xs ghost" onClick={() => confirm(`${s.participant} 세션 기록을 삭제할까요?`) && deleteSession(s.id)}>삭제</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <div className="row" style={{ gap: 6, marginTop: 10 }}>
          <button className="btn sm" onClick={() => download('machbar-research.json', exportResearchJSON())}>JSON 내보내기</button>
          <button className="btn sm" onClick={() => download('machbar-research.csv', exportResearchCSV(), 'text/csv')}>CSV 내보내기</button>
        </div>
        <p className="xs muted" style={{ marginTop: 10 }}>{TEILE.length > 0 && '연구 모드에서 푼 문제도 일반 학습 기록(오답노트 등)에 함께 남습니다. 테스트 전용 기기·브라우저를 쓰거나, 끝난 뒤 내 정보 페이지에서 학습 기록을 초기화하세요.'}</p>
      </section>
    </div>
  )
}

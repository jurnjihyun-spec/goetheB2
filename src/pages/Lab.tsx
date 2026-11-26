import { useState } from 'react'
import { useVariant, setVariant } from '../lib/ab'
import { useAppState, addSurvey } from '../lib/storage'

const QUESTIONS = [
  { id: 'trust', text: '제시된 학습 계획을 신뢰한다.' },
  { id: 'confidence', text: '이 계획대로 공부하기로 결정하는 데 확신이 있다.' },
  { id: 'clarity', text: '오늘 무엇을 공부해야 하는지 명확하다.' },
  { id: 'why', text: '각 과업을 왜 해야 하는지 이해된다.' },
  { id: 'use', text: '남은 기간 동안 이 계획을 실제로 따를 의향이 있다.' },
]

export default function Lab() {
  const variant = useVariant()
  const { survey } = useAppState()
  const [ans, setAns] = useState<Record<string, number | string>>({})
  const [sent, setSent] = useState(false)
  const base = `${window.location.origin}${window.location.pathname}`
  const complete = QUESTIONS.every((q) => typeof ans[q.id] === 'number')

  const download = (fmt: 'json' | 'csv') => {
    let body = ''
    if (fmt === 'json') body = JSON.stringify(survey, null, 2)
    else {
      const cols = ['variant', 'submittedAt', ...QUESTIONS.map((q) => q.id), 'comment']
      body = [cols.join(','), ...survey.map((r) => cols.map((c) => JSON.stringify(c === 'variant' ? r.variant : c === 'submittedAt' ? r.submittedAt : r.answers[c] ?? '')).join(','))].join('\n')
    }
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([body], { type: fmt === 'json' ? 'application/json' : 'text/csv' }))
    a.download = `b2-sprint-survey.${fmt}`
    a.click()
  }

  return (
    <div style={{ maxWidth: 860 }}>
      <header className="page-head" style={{ gridTemplateColumns: '1fr' }}>
        <div>
          <div className="eyebrow">Testlabor · AIP 사용자 검증</div>
          <h1>A/B 검증 모드</h1>
          <p>
            가설: 실제 수험 사례와 출처를 근거로 한 맞춤 계획(B)은 근거 없이 같은 계획만 보여 줄 때(A)보다 신뢰도와 전략 선택 확신을 높인다.
            두 버전의 계획 내용은 같고, 근거 표시만 다릅니다. 이 페이지는 일반 메뉴에 노출되지 않습니다.
          </p>
        </div>
      </header>

      <section className="stack-sm">
        <div className="section-head"><h2 className="section">현재 모드</h2><span className="meta">{variant === 'default' ? '일반 (테스트 아님)' : `버전 ${variant}`}</span></div>
        <div className="seg">
          <button className={variant === 'default' ? 'on' : ''} onClick={() => setVariant('default')}>일반</button>
          <button className={variant === 'A' ? 'on' : ''} onClick={() => setVariant('A')}>A · 근거 숨김</button>
          <button className={variant === 'B' ? 'on' : ''} onClick={() => setVariant('B')}>B · 근거 표시</button>
        </div>
        <table className="table" style={{ marginTop: 12 }}>
          <thead><tr><th>요소</th><th>A</th><th>B</th></tr></thead>
          <tbody>
            <tr><td>날짜별 과업·순서·시간 (계획 내용)</td><td>동일</td><td>동일</td></tr>
            <tr><td>Teil 우선순위·시간 배분 표시</td><td>표시</td><td>표시</td></tr>
            <tr><td>"합격자들은 이렇게 했어요"·추천 이유</td><td>숨김</td><td>표시</td></tr>
            <tr><td>전략 근거 사례·공식 출처 링크</td><td>숨김</td><td>표시</td></tr>
            <tr><td>나와 비슷한 후기 · 근거 아카이브 메뉴</td><td>숨김</td><td>표시</td></tr>
          </tbody>
        </table>
        <div className="small">
          <b>참가자용 링크</b> (세션 동안 유지, 새 탭에서는 다시 지정 필요):
          <ul>
            <li><code>{base}?v=A</code></li>
            <li><code>{base}?v=B</code></li>
            <li>해제: <code>{base}?v=off</code></li>
          </ul>
          <p className="muted">권장 절차: 참가자에게 같은 프로필 조건(예: 시험 14일 전, Lesen 12/30)을 입력하게 하거나 미리 입력한 기기를 쓰고, 오늘의 학습·계획 화면을 3~5분 살펴보게 한 뒤 아래 설문을 받습니다. 참가자마다 A 또는 B 중 하나만 보여 주세요(집단 간 비교).</p>
        </div>
      </section>

      <section style={{ marginTop: 32 }}>
        <div className="section-head"><h2 className="section">사후 설문 (7점 척도)</h2><span className="meta">응답은 이 기기에만 저장</span></div>
        {variant === 'default' && <div className="notice" style={{ marginBottom: 12 }}>A 또는 B 모드를 지정한 뒤 응답을 받으세요. 응답에는 모드가 함께 저장됩니다.</div>}
        {QUESTIONS.map((q) => (
          <div key={q.id} style={{ padding: '10px 0', borderBottom: '1px solid var(--rule)' }}>
            <div className="small" style={{ fontWeight: 600 }}>{q.text}</div>
            <div className="row" style={{ gap: 4, marginTop: 6 }}>
              <span className="xs muted">전혀 아니다</span>
              {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                <button key={n} className={`chip num ${ans[q.id] === n ? 'on' : ''}`} onClick={() => setAns({ ...ans, [q.id]: n })}>{n}</button>
              ))}
              <span className="xs muted">매우 그렇다</span>
            </div>
          </div>
        ))}
        <label className="field" style={{ marginTop: 10 }}>
          <span>의견 (선택)</span>
          <textarea value={(ans.comment as string) ?? ''} onChange={(e) => setAns({ ...ans, comment: e.target.value })} />
        </label>
        <div className="row" style={{ marginTop: 10 }}>
          <button className="btn primary" disabled={!complete || variant === 'default'} onClick={() => {
            addSurvey({ variant: variant as 'A' | 'B', submittedAt: new Date().toISOString(), answers: ans })
            setAns({})
            setSent(true)
          }}>응답 저장</button>
          {sent && <span className="small">저장했습니다.</span>}
        </div>
      </section>

      <section style={{ marginTop: 32 }}>
        <div className="section-head"><h2 className="section">수집된 응답</h2><span className="meta num">{survey.length}건</span></div>
        <p className="small muted">실제로 입력된 응답만 표시합니다. 이 화면은 통계적 결론을 내리지 않습니다. 내보낸 파일로 별도 분석하세요.</p>
        <div className="row">
          <span className="small num">A {survey.filter((s) => s.variant === 'A').length}건 · B {survey.filter((s) => s.variant === 'B').length}건</span>
          <button className="btn sm" disabled={!survey.length} onClick={() => download('csv')}>CSV 내보내기</button>
          <button className="btn sm" disabled={!survey.length} onClick={() => download('json')}>JSON 내보내기</button>
        </div>
      </section>
    </div>
  )
}

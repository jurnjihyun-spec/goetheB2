// Round 2 해설 화면 보존본. 세트 B 문항(확장 해설)도 Round 2 형식으로 보여 준다:
// 비교 연구 버전 B(개선 문항 + 기존 UI)에서 "문항 품질"만 달라지도록 하기 위함.
import type { PracticeSet, Item } from '../../data/practice/types'
import { optionsFor } from '../../data/practice'

export function LegacyExplanation({ set, item, chosen }: { set: PracticeSet; item: Item; chosen: string | null | undefined }) {
  const opts = optionsFor(set, item)
  const optText = (k: string) => opts.find((o) => o.key === k)?.text ?? k
  const distractors: Record<string, string> = item.distractors ?? Object.fromEntries(Object.entries(item.detail?.distractors ?? {}).map(([k, v]) => [k, v.reason]))
  const paraphrases: [string, string][] = item.paraphrases ?? (item.detail?.paraphrase.map((p) => [p.from, p.to] as [string, string]) ?? [])
  const wrongReason = chosen && chosen !== item.answer ? distractors[chosen] : undefined
  return (
    <div className="explain">
      <div><b>정답 {item.answer.toUpperCase()}</b> · <span className="de">{optText(item.answer)}</span></div>
      <div style={{ marginTop: 6 }}>{item.explanation}</div>
      <div className="xs muted" style={{ marginTop: 8 }}>근거 문장</div>
      {item.evidence.map((ev) => (
        <div key={ev.quote} className="de" style={{ borderLeft: '2px solid var(--mustard)', paddingLeft: 8, margin: '4px 0' }}>„{ev.quote}"</div>
      ))}
      {chosen && chosen !== item.answer && (
        <div style={{ marginTop: 8 }}>
          <b style={{ color: 'var(--err)' }}>내 답 {chosen.toUpperCase()}</b>{' '}
          {wrongReason ? `· ${wrongReason}` : '· 지문에 이 선택지를 뒷받침하는 문장이 없습니다. 위 근거 문장과 비교해 보세요.'}
        </div>
      )}
      {Object.keys(distractors).filter((k) => k !== chosen).length > 0 && (
        <details style={{ marginTop: 8 }}>
          <summary className="small" style={{ cursor: 'pointer' }}>다른 오답 선택지가 틀린 이유</summary>
          <ul className="small" style={{ paddingLeft: 18, margin: '4px 0' }}>
            {Object.entries(distractors).filter(([k]) => k !== chosen).map(([k, v]) => <li key={k}><b>{k.toUpperCase()}</b> {v}</li>)}
          </ul>
        </details>
      )}
      {paraphrases.length > 0 && (
        <div style={{ marginTop: 8 }}>
          <div className="xs muted">바꿔 말하기 (지문 → 문항)</div>
          {paraphrases.map(([a, b]) => (
            <div key={a} className="para"><span className="de">{a}</span><span className="muted">→</span><span className="de">{b}</span></div>
          ))}
        </div>
      )}
    </div>
  )
}

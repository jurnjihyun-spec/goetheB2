import type { ReactNode } from 'react'
import { Frame, type Ctx } from './frame'
import type { SlideDef } from './App'

const Q = ({ children }: { children: ReactNode }) => <span className="q">{children}</span>

/* A. IDI 원문 */
function ApxIdi({ ctx }: { ctx: Ctx }) {
  const rows: [string, string, ReactNode][] = [
    ['Round 2 IDI', 'User A', <><Q>실제 합격 수기를 바탕으로 구성되어 있다는 점에서 믿을 만하다고 생각했어요.</Q> <Q>다만 제공되는 모의고사가 실제 괴테 시험과 비슷하게 구성되어 있을지는 조금 우려돼요.</Q></>],
    ['Round 3 사전 IDI', 'User A', <>질문 <Q>단어 수준 어떤 것 같냐</Q> → 응답 <Q>단어 수준이 조금 쉬운 것 같음. paraphrasing이나 낚시용 어휘가 필요할 듯??</Q></>],
    ['Round 3 v1 IDI', 'User A', <><Q>단어 수준이 이전보다 훨씬 B2 시험이랑 가까워진 것 같아요</Q> <Q>그러나 사이트가 복잡해져서 뭐부터 봐야할지 헷갈려요</Q></>],
    ['Round 3 v1 IDI', 'User B', <><Q>선지가 조금 더 헷갈리게 잘 고쳐진 것 같아요</Q> <Q>그런데 문제 풀기는 공부 계획이랑 별개로 그냥 모의고사 인가요?</Q></>],
    ['추가 사용성 의견', 'User B · 제작자', '단어장 기능 자체는 이해되지만, 실제로 어떻게 사용하고 학습해야 하는지가 직관적으로 전달되지 않음 (의견 요약)'],
    ['추가 사용성 의견', '제작자', '정오답이 문항 아래에 작게 표시되는 것보다 시험지처럼 문항 번호에 표시하는 편이 직관적 (의견 요약)'],
  ]
  return (
    <Frame ctx={ctx} chapter="A" km="A. 사용자 IDI 원문" foot="User A·B는 모두 Goethe B2 응시 경험자. 공개 자료에서는 이름을 익명 처리. Round 2 IDI는 대면 인터뷰 응답을 정리한 문장.">
      <table className="t">
        <thead><tr><th style={{ width: 260 }}>시점</th><th style={{ width: 220 }}>사용자</th><th>내용</th></tr></thead>
        <tbody>{rows.map(([a, b, c], i) => <tr key={i}><td className="b">{a}</td><td>{b}</td><td style={{ fontSize: 22 }}>{c}</td></tr>)}</tbody>
      </table>
    </Frame>
  )
}

/* B. 공식 참고 자료 */
function ApxSources({ ctx }: { ctx: Ctx }) {
  const rows: [string, string, string, string][] = [
    ['CEFR Companion Volume (2020)', 'rm.coe.int/common-european-framework-of-reference-for-languages-learning-teaching/16809ea0d4', 'B1·B2 독해·청해·어휘 범위·추론 척도', 'B2 지향 어휘, 입장·논증이 있는 지문, 바꿔 쓴 표현 인식'],
    ['Goethe-Zertifikat B2 시험 안내', 'goethe.de/ins/de/de/m/prf/gzb2.cfm', 'Lesen 65분·5 Teile·30문항, Hören 약 40분·4 Teile·30문항', 'Teil별 문항 수·선택지 수·재생 횟수·읽기 시간'],
    ['Goethe B2 연습 자료', 'goethe.de/ins/kr/ko/spr/prf/ueb/pb2.html', '공식 모델테스트(문항 형식), 온라인 연습', '문항 형식 참고. 공식 문항은 복제하지 않음'],
    ['Goethe 디지털 시험 안내', 'goethe.de/ins/us/en/m/spr/prf/ddp.html', '남은 시간·진행 상황·미응답 표시·글자 크기', 'CBT 화면 요소'],
  ]
  return (
    <Frame ctx={ctx} chapter="A" km="B. 공식 참고 자료와 적용 내용"
      foot="공식 문서는 언어 능력과 평가 목표의 근거로 사용. 구체적인 오답 설계·정답 길이 기준은 공식 출제 기준이 아니라 IDI와 기존 문항 분석으로 설정함. 일부 원문은 개발 환경의 네트워크 제한으로 검색 색인을 통해 확인함. 상세: docs/round3/official-benchmark.md">
      <table className="t">
        <thead><tr><th style={{ width: 330 }}>자료</th><th style={{ width: 430 }}>링크</th><th>참고한 내용</th><th style={{ width: 420 }}>적용</th></tr></thead>
        <tbody>{rows.map((r) => <tr key={r[0]}><td className="b">{r[0]}</td><td className="xs muted" style={{ wordBreak: 'break-all' }}>{r[1]}</td><td>{r[2]}</td><td>{r[3]}</td></tr>)}</tbody>
      </table>
    </Frame>
  )
}

/* C. 실제 문항 사례 */
function Case({ id, title, lines }: { id: string; title: string; lines: [string, ReactNode, string][] }) {
  return (
    <div>
      <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 6 }}>{id} <span className="xs muted" style={{ fontWeight: 500 }}>{title}</span></div>
      {lines.map(([l, de, ko], i) => (
        <div key={i} style={{ display: 'grid', gridTemplateColumns: '84px 1fr', gap: 10, padding: '8px 0', borderTop: '1px solid var(--b)' }}>
          <span className="xs b muted">{l}</span>
          <div><div className="de" style={{ fontSize: 21 }}>{de}</div><div style={{ fontSize: 18, color: 'var(--t2)' }}>{ko}</div></div>
        </div>
      ))}
    </div>
  )
}
function ApxCases({ ctx }: { ctx: Ctx }) {
  return (
    <Frame ctx={ctx} chapter="A" km="C. 실제 문항 사례 · 기존 문항 vs 신규 문항 (서로 다른 문항)" foot="저장소 문항 데이터에서 그대로 인용. 세트 A: src/data/practice/lesen.ts·hoeren.ts, 세트 B: src/data/practice/setB/. 전체 비교: docs/round3/question-before-after.md">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: 60, rowGap: 24 }}>
        <Case id="L1-A-3 · Round 2" title="Lesen Teil 1 · 재택근무 포럼" lines={[
          ['근거', <>„die Produktivität keineswegs gesunken ist"</>, '생산성이 전혀 떨어지지 않았다'],
          ['진술', <>Wer hat beobachtet, dass … <span className="hl">nicht weniger geleistet</span> wird?</>, '성과가 줄지 않았다고 관찰한 사람은?'],
          ['해설', '오답 이유 1명분', ''],
        ]} />
        <Case id="L1-B-1 · Round 3" title="Lesen Teil 1 · 직장인 재교육 포럼" lines={[
          ['근거', <>„Teure <span className="hl">Zertifikate</span> halte ich … für überflüssig, <span className="hl">zumal</span> …"</>, '비싼 자격증은 불필요하다, 더구나 …'],
          ['진술', <>Wer findet, dass <span className="ul-p">formale Nachweise</span> … <span className="ul-p">wenig Gewicht</span> haben?</>, '공식 증빙이 별로 중요하지 않다고 보는 사람은? (상위 개념으로 요약)'],
          ['해설', '오답 3명 모두 이유 · 핵심 어휘 6개', ''],
        ]} />
        <Case id="H2-A-12 · Round 2" title="Hören Teil 2 · 수면 인터뷰" lines={[
          ['근거', <>„Was wichtig ist, wird <span className="hl">gefestigt</span>"</>, '중요한 것은 굳어진다'],
          ['정답', <>werden wichtige Informationen <span className="ul-r">gefestigt</span>.</>, '같은 단어 반복'],
        ]} />
        <Case id="H2-B-14 · Round 3" title="Hören Teil 2 · 산악 가이드 인터뷰" lines={[
          ['근거', <>„manche <span className="hl">überschätzen</span> ihre Fähigkeiten"</>, '몇몇은 자기 능력을 과대평가한다'],
          ['정답', <>die Schwierigkeit einer Tour … <span className="ul-p">unterschätzen</span>.</>, '난이도를 과소평가한다 (대상이 바뀌며 반대어가 같은 뜻)'],
        ]} />
      </div>
    </Frame>
  )
}

/* D. 문항 검토 과정 */
function ApxReview({ ctx }: { ctx: Ctx }) {
  const steps = ['세트 B 9개 Teil 작성', 'Teil별 분리 검토 (AI 에이전트 2개)', '지적 27건 · 실패 0건', '수정 반영 후 재검증 스크립트']
  const rows: [string, string, string, string][] = [
    ['H3-B-20', '복수 정답 위험', 'Leerstehende Läden … günstig weiterzugeben, ist eine gute Idee.', 'Mit befristet vergebenen Läden kann man testen, was in einer Straße ankommt.'],
    ['L3-B-19', '범위 확대', 'kein Fachpersonal die Abteilung verlassen hat', 'keine Fachkraft … zu einem anderen Arbeitgeber gegangen ist'],
    ['L3-B-20 c', '상식으로 소거되는 오답', 'eine Unternehmenskultur, die bereits in den meisten Firmen vorhanden ist', 'vor allem, dass beide Partner ständig erreichbar sind'],
    ['H2-B-15 b', '극단어 단서', 'Klettersteige grundsätzlich meiden', 'Schwindelfreiheit am besten direkt auf einem Grat testen'],
  ]
  return (
    <Frame ctx={ctx} chapter="A" km="D. 문항 검토 과정 · 제작 맥락과 분리된 AI 검토 (전문가 검토 아님)" foot="전체 27건과 반영 여부: docs/round3/question-review-results.md">
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 26 }}>
        {steps.map((s, i) => <div key={s} style={{ display: 'contents' }}><div style={{ flex: 1, border: '1.5px solid var(--b)', padding: '12px 14px', fontSize: 21, fontWeight: 600, textAlign: 'center' }}>{s}</div>{i < steps.length - 1 && <span style={{ color: 'var(--t3)', fontSize: 26 }}>→</span>}</div>)}
      </div>
      <table className="t">
        <thead><tr><th style={{ width: 170 }}>문항</th><th style={{ width: 260 }}>지적</th><th>수정 전</th><th>수정 후</th></tr></thead>
        <tbody>{rows.map((r) => <tr key={r[0]}><td className="b">{r[0]}</td><td>{r[1]}</td><td className="de muted" style={{ fontSize: 20 }}>{r[2]}</td><td className="de" style={{ fontSize: 20 }}>{r[3]}</td></tr>)}</tbody>
      </table>
    </Frame>
  )
}

/* E. 버전 기록 */
function ApxVersions({ ctx }: { ctx: Ctx }) {
  const rows: [string, string, string][] = [
    ['Round 2', 'round2-baseline 브랜치', '합격 후기 기반 맞춤 계획, 세트 A 문항, 오답노트, 근거 표시 A/B 검증'],
    ['Round 3 v1', 'round3-v1 브랜치', '세트 B 60문항, AI 검토 27건, 확장 해설, CBT 실전 모드, 듣기 진행·화자별 음성, 단어장·플래시카드, 비교 연구 모드'],
    ['Round 3 v2', 'main (배포 중)', '메뉴 6개 재구성, 홈 바로가기, 역할 문장, 단어장 재구성, 문항 번호 채점 표시, 세트 A 화면 제외'],
  ]
  return (
    <Frame ctx={ctx} chapter="A" km="E. 전체 변경 사항과 버전 기록" foot="저장소: github.com/jurnjihyun-spec/goetheB2 · 상세: docs/round3/improvement-summary.md, iteration-after-idi.md">
      <table className="t">
        <thead><tr><th style={{ width: 220 }}>버전</th><th style={{ width: 330 }}>Git</th><th>주요 변경</th></tr></thead>
        <tbody>{rows.map((r) => <tr key={r[0]}><td className="b">{r[0]}</td><td className="muted">{r[1]}</td><td>{r[2]}</td></tr>)}</tbody>
      </table>
    </Frame>
  )
}

/* F. 평가 항목 대응 */
function ApxCriteria({ ctx }: { ctx: Ctx }) {
  const rows: [string, string][] = [
    ['1. 문제를 분석하고 먼저 확인할 가설과 선택 근거 제시', '2 문제 발견 · 3 Issue Tree · 4 Solution Tree · 5 가설과 개선 기준'],
    ['2. 프로덕트 제작·수정, 2명 이상 사용자 테스트로 반응 확인', '6–8 Round 3 v1 개선 · 9 B2 응시 경험자 2명 IDI'],
    ['3. 관찰 결과를 개선·추가 검증·새 문제로 연결', '10–12 Round 3 v2 추가 수정 · 13 Round 4 검증 방향'],
  ]
  const steps: [string, string][] = [
    ['문제를 한 장면으로 좁히기', '자체 모의고사의 시험 적합성 우려 (2)'],
    ['가설 하나와 선택 근거·기대 행동', '어휘·선지 설계 개선 → 실전 적합 인식 (5)'],
    ['과업 설정과 프로덕트 준비', '세트 B와 v1 화면 (6–8)'],
    ['실제 사용자 2명 이상, 사용자별 반응', 'User A·B 반응 (9)'],
    ['수정 또는 다음 검증 방향', 'v2 수정 (10–12), Round 4 (13)'],
  ]
  return (
    <Frame ctx={ctx} chapter="A" km="F. AIP 평가 항목과 본문 장표 대응">
      <table className="t sm" style={{ marginBottom: 26 }}>
        <thead><tr><th>평가 기준</th><th style={{ width: 760 }}>해당 장표</th></tr></thead>
        <tbody>{rows.map((r) => <tr key={r[0]}><td>{r[0]}</td><td className="b">{r[1]}</td></tr>)}</tbody>
      </table>
      <table className="t sm">
        <thead><tr><th>라운드 5단계 흐름</th><th style={{ width: 760 }}>이번 라운드</th></tr></thead>
        <tbody>{steps.map((r) => <tr key={r[0]}><td>{r[0]}</td><td>{r[1]}</td></tr>)}</tbody>
      </table>
    </Frame>
  )
}

export const APPENDIX_SLIDES: SlideDef[] = [
  { C: ApxIdi, chapter: 'A', title: 'A. IDI 원문' },
  { C: ApxSources, chapter: 'A', title: 'B. 공식 참고 자료' },
  { C: ApxCases, chapter: 'A', title: 'C. 실제 문항 사례' },
  { C: ApxReview, chapter: 'A', title: 'D. 문항 검토 과정' },
  { C: ApxVersions, chapter: 'A', title: 'E. 버전 기록' },
  { C: ApxCriteria, chapter: 'A', title: 'F. 평가 항목 대응' },
]

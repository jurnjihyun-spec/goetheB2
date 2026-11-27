import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { Frame, Sec, Tree, CHAPTERS, type FrameCtx, type TNode } from './frame'
import { META, USERS } from './config'

const base = import.meta.env.BASE_URL
type P = { ctx: FrameCtx }

function QR({ size }: { size: number }) {
  const [svg, setSvg] = useState('')
  useEffect(() => { QRCode.toString(META.productUrl, { type: 'svg', margin: 0, color: { dark: '#1f2421', light: '#ffffff' } }).then(setSvg) }, [])
  return <div style={{ width: size, height: size }} dangerouslySetInnerHTML={{ __html: svg }} />
}

function Row({ k, v, on }: { k: string; v: string; on?: boolean }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', gap: 16, padding: '17px 0', borderBottom: '1px solid var(--d)', alignItems: 'baseline' }}>
      <span className="b" style={{ color: on ? 'var(--g)' : 'var(--t)' }}>{k}</span>
      <span style={{ color: on ? 'var(--g)' : 'var(--t)', fontWeight: on ? 700 : 400 }}>{v}</span>
    </div>
  )
}

/* 1 표지 */
export function Cover({ ctx }: P) {
  return (
    <div className="slide">
      <div style={{ position: 'absolute', left: 0, right: 0, top: 360, textAlign: 'center' }}>
        <div style={{ fontSize: 26, color: 'var(--g)', fontWeight: 600 }}>Goethe-Zertifikat B2 독학 플랫폼</div>
        <div style={{ fontSize: 112, fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 1.1, marginTop: 10, color: 'var(--g)' }}>machbar</div>
        <div style={{ fontSize: 36, fontWeight: 600, color: 'var(--t2)', marginTop: 14 }}>혼자서도 해낼 수 있으니까</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 120, textAlign: 'center', fontSize: 22, color: 'var(--t2)' }}>
        {META.presenter}&nbsp;&nbsp;|&nbsp;&nbsp;{META.round}
      </div>
      <div className="pg">{ctx.page}</div>
    </div>
  )
}

/* 2 목차 */
export function Contents({ ctx }: P) {
  return (
    <div className="slide">
      <div className="logo">machbar</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', fontSize: 38, fontWeight: 700 }}>목차</div>
      <div style={{ position: 'absolute', left: 520, right: 520, top: 270 }}>
        {CHAPTERS.map((c) => (
          <a key={c.id} href={`#${ctx.chapterStart[c.id] + 1}`} onClick={(e) => { e.preventDefault(); ctx.go(ctx.chapterStart[c.id]) }}
            style={{ display: 'grid', gridTemplateColumns: '80px 220px 1fr', alignItems: 'baseline', padding: '24px 0', borderBottom: '1px solid var(--d)', textDecoration: 'none' }}>
            <span style={{ fontSize: 28, fontWeight: 800, color: 'var(--g)' }}>0{c.id}</span>
            <span style={{ fontSize: 28, fontWeight: 700 }}>{c.en}</span>
            <span style={{ fontSize: 24, color: 'var(--t2)' }}>{c.ko}</span>
          </a>
        ))}
      </div>
      <div className="pg">{ctx.page}</div>
    </div>
  )
}

/* 3 피벗 */
export function Pivot({ ctx }: P) {
  return (
    <Frame ctx={ctx} chapter={1} title="Round 1은 GPT 대신 써야 할 이유가 약했기에, 직접 겪고 있는 시험 준비 문제로 방향을 바꿈">
      <div className="cols" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <Sec title="Round 1 검증 결과">
          <div className="bar">어디에 버리지? 분리배출 방법 + 공식 출처 안내</div>
          <div style={{ marginTop: 18 }}>
            <Row k="좋았던 점" v="물품별 배출 방법을 바로 확인할 수 있음" />
            <Row k="좋았던 점" v="공식 출처가 붙어 있어 믿을 만함" />
            <Row k="한계" v="사진 찍어 GPT에 물어보는 쪽이 더 편하다는 반응" on />
          </div>
          <div className="arrow-down" />
          <div className="box" style={{ textAlign: 'center' }}>
            <div className="b">기능을 더하거나 화면을 다듬어도 해결되지 않는 문제라고 판단</div>
            <div className="sub small" style={{ marginTop: 4 }}>정보를 편하게 보여 주는 것만으로는 GPT 대신 이 사이트를 쓸 이유가 생기지 않음</div>
          </div>
        </Sec>
        <Sec title="Round 2 문제 선정">
          <div className="bar">새 문제를 고른 기준</div>
          <div style={{ marginTop: 18 }}>
            <Row k="직접 경험" v="내가 지금 실제로 겪고 있는 문제인가" />
            <Row k="AI 답변 이상" v="한 번 묻고 답 듣는 걸로 끝나지 않는가" />
            <Row k="행동 연결" v="정보를 찾는 데서 실제 행동까지 이어지는가" />
            <Row k="계속 사용" v="매일 다시 들어올 이유가 있는가" />
          </div>
          <div className="arrow-down" />
          <div className="box" style={{ textAlign: 'center', background: 'var(--gl)' }}>
            <div className="b g">시험이 2주 남은 상황에서 혼자 준비 중인 Goethe B2</div>
            <div className="small" style={{ marginTop: 4 }}>정보 탐색 → 학습 전략 수립 → 실제 공부까지 한 번에 필요한 문제</div>
          </div>
        </Sec>
      </div>
    </Frame>
  )
}

/* 4 문제 발견 */
export function Problem({ ctx }: P) {
  const lv = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
  const pains = [
    ['국내 정보 부족', '한국어로 된 B2 후기와 구체적인 공부법을 찾기 어려움'],
    ['해외 정보 분산', '영어·독일어 후기가 여러 사이트에 흩어져 있어 하나씩 찾아 비교해야 함'],
    ['연습 자료 부족', '구할 수 있는 모의고사를 다 풀고 나니 시험 유형에 맞는 자료가 없음'],
    ['방향 설정', '자료를 찾아도 남은 기간에 무엇을 어떤 순서로 할지 정하지 못함'],
  ]
  return (
    <Frame ctx={ctx} chapter={1} title="Goethe B2를 혼자 준비하면서, 시험에 맞는 공부법과 자료를 구하기 어렵다는 문제를 발견함">
      <div className="cols" style={{ gridTemplateColumns: '760px 1fr' }}>
        <Sec title="Goethe B2 시험">
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {lv.map((l) => <span key={l} style={{ flex: 1, textAlign: 'center', padding: '8px 0', borderRadius: 6, fontWeight: 700, background: l === 'B2' ? 'var(--g)' : 'var(--bg2)', color: l === 'B2' ? '#fff' : 'var(--t3)' }}>{l}</span>)}
          </div>
          <div className="small sub" style={{ marginTop: 8 }}>유럽 공통 언어 기준(CEFR) 6단계 중 네 번째 단계. 읽기·듣기·쓰기·말하기 네 영역을 따로 채점함</div>
          <div className="bar" style={{ marginTop: 24 }}>이번에 다루는 범위: Lesen · Hören</div>
          <table className="t" style={{ marginTop: 10 }}>
            <thead><tr><th>영역</th><th>시간</th><th>구성</th><th>합격 기준</th></tr></thead>
            <tbody>
              <tr><td className="b">Lesen 읽기</td><td>65분</td><td>5개 유형 · 30문항</td><td rowSpan={2} style={{ verticalAlign: 'middle' }}>영역별<br />100점 중 60점 이상</td></tr>
              <tr><td className="b">Hören 듣기</td><td>약 40분</td><td>4개 유형 · 30문항</td></tr>
            </tbody>
          </table>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28, marginTop: 22 }}>
            <div>
              <div className="lab" style={{ marginBottom: 6 }}>Lesen 유형</div>
              {['포럼 글 · 누가 한 말인지 고르기', '기사 · 빈칸에 맞는 문장 넣기', '기사 · 내용 3지선다', '의견 글 · 제목과 연결', '안내문 · 단락 제목 고르기'].map((t, i) => <div key={t} className="small" style={{ padding: '3px 0' }}><b className="muted">T{i + 1}</b>&nbsp; {t}</div>)}
            </div>
            <div>
              <div className="lab" style={{ marginBottom: 6 }}>Hören 유형 (재생 횟수)</div>
              {['짧은 대화·안내 5개 (1번)', '라디오 인터뷰 (2번)', '토론 · 누가 한 말인지 (1번)', '강연 (2번)'].map((t, i) => <div key={t} className="small" style={{ padding: '3px 0' }}><b className="muted">T{i + 1}</b>&nbsp; {t}</div>)}
            </div>
          </div>
          <div className="small muted" style={{ marginTop: 16 }}>Schreiben(쓰기), Sprechen(말하기)은 제외. 실제로 준비 중인 두 영역에 집중함</div>
        </Sec>
        <Sec title="혼자 준비하며 막힌 지점">
          {pains.map(([k, v], i) => (
            <div key={k} style={{ display: 'grid', gridTemplateColumns: '44px 170px 1fr', alignItems: 'baseline', padding: '22px 0', borderBottom: '1px solid var(--d)' }}>
              <span className="b num" style={{ color: i === 3 ? 'var(--g)' : 'var(--t3)' }}>0{i + 1}</span>
              <span className="b" style={{ color: i === 3 ? 'var(--g)' : 'var(--t)' }}>{k}</span>
              <span style={{ color: i === 3 ? 'var(--g)' : 'var(--t)', fontWeight: i === 3 ? 700 : 400 }}>{v}</span>
            </div>
          ))}
          <div className="arrow-down" />
          <div className="bar" style={{ fontSize: 22, padding: '14px 20px' }}>시험이 임박한 Goethe B2 독학 수험생은<br />무엇을 어떻게 공부해야 할지 판단하기 어려움</div>
        </Sec>
      </div>
    </Frame>
  )
}

/* 5 이슈 트리 (전체) */
export function IssueTree({ ctx }: P) {
  const RX = 0, RW = 250, LX = 310, LW = 280, MX = 650, MW = 430, VX = 1130, VW = 650
  const leafY = [40, 110, 180, 270, 340, 410, 500, 570, 640]
  const H = 60
  const leaves = ['현재 독일어 수준을 모름', '시험 대비 수준을 모름', '영역별·유형별 약점을 모름', '시험 구성과 출제 유형을 모름', '시험이 요구하는 능력을 모름', '합격 기준과 채점 방식을 모름', 'H3-1 공부법을 찾기 어려움', 'H3-2 단기간에 효과적인 공부법을 골라내기 어려움', 'H3-3 연습 자료를 구하기 어려움']
  const nodes: TNode[] = [
    { id: 'R', x: RX, y: 270, w: RW, h: 200, kind: 'root', title: '시험이 임박한 독학 수험생은 왜 무엇을 어떻게 공부할지 정하기 어려운가?' },
    { id: 'H1', x: LX, y: 90, w: LW, h: 100, kind: 'muted', title: 'H1 As-is', small: '현재 상태에 대한 정보 부족' },
    { id: 'H2', x: LX, y: 320, w: LW, h: 100, kind: 'muted', title: 'H2 To-be', small: '목표 시험에 대한 정보 부족' },
    { id: 'H3', x: LX, y: 550, w: LW, h: 100, kind: 'path', title: 'H3 How', small: '도달 방법에 대한 정보 부족' },
    ...leaves.map((t, i) => ({ id: 'l' + i, x: MX, y: leafY[i], w: MW, h: H, kind: (i === 7 ? 'core' : i > 5 ? 'sub2' : 'muted') as TNode['kind'], title: t })),
  ]
  const edges: [string, string, boolean][] = [
    ['R', 'H1', false], ['R', 'H2', false], ['R', 'H3', true],
    ['H1', 'l0', false], ['H1', 'l1', false], ['H1', 'l2', false],
    ['H2', 'l3', false], ['H2', 'l4', false], ['H2', 'l5', false],
    ['H3', 'l6', false], ['H3', 'l8', false], ['H3', 'l7', true],
  ]
  const V = (pill: React.ReactNode, text: string) => <div><div style={{ marginBottom: 4 }}>{pill}</div>{text}</div>
  return (
    <Frame ctx={ctx} chapter={2} title={<>공부 방향을 정하는 데 필요한 정보를 현재·목표·방법으로 나눈 결과,<br />여러 공부법 중 단기간에 효과적인 것을 골라낼 수 없다는 점을 핵심 원인으로 봄</>}>
      <Tree nodes={nodes} edges={edges}
        heads={[{ x: RX, text: 'Root Question' }, { x: LX, text: 'Level 1 · 필요한 정보의 대상' }, { x: MX, text: 'Level 2 · 세부 원인' }, { x: VX, text: '검토 결과' }]}
        verdicts={[
          { x: VX, y: 40, w: VW, h: 200, content: V(<span className="pill no">기각</span>, '모의고사를 이미 풀어 봐서 수준과 약점은 어느 정도 알고 있었음. 그런데도 무엇을 할지는 정하지 못함') },
          { x: VX, y: 270, w: VW, h: 200, content: V(<span className="pill no">기각</span>, '시험 구성과 합격 기준은 Goethe 공식 자료로 바로 확인됨. 구조를 알아도 공부 전략은 나오지 않음') },
          { x: VX, y: 500, w: VW, h: H, content: <div><span className="pill sub2">보조</span>&nbsp; 계획을 받아도 효과를 믿기 어려움</div> },
          { x: VX, y: 570, w: VW, h: H, content: <div><span className="pill ok">채택</span>&nbsp; <b className="g">공부법은 많은데 단기간에 무엇을 취사선택해야 할지 모름</b></div> },
          { x: VX, y: 640, w: VW, h: H, content: <div><span className="pill sub2">보조</span>&nbsp; 자료가 늘어도 순서와 방법은 막막함</div> },
        ]} />
      <div className="small muted" style={{ position: 'absolute', left: 0, bottom: 0 }}>분류 기준 · Level 1: 공부할 행동을 정하는 데 필요한 정보가 무엇에 관한 것인가 · Level 2(How): 방법을 찾는 단계, 고르는 단계, 실행할 자료를 마련하는 단계</div>
    </Frame>
  )
}

/* 6 가설 검토 */
export function Review({ ctx }: P) {
  const step = (label: string, body: React.ReactNode, on = false) => (
    <div className="box" style={{ borderColor: on ? 'var(--g)' : 'var(--d)', borderWidth: on ? 2 : 1.5 }}>
      <div className="lab" style={{ color: on ? 'var(--g)' : 'var(--t3)', marginBottom: 4 }}>{label}</div>
      {body}
    </div>
  )
  const down = <div style={{ textAlign: 'center', color: 'var(--t3)', lineHeight: '34px' }}>↓</div>
  return (
    <Frame ctx={ctx} chapter={2} title="합격 수기를 찾아보던 이유를 파고들어 보니, 단기간에 통하는 공부법을 골라낼 근거가 부족한 것이 핵심이었음">
      <div className="cols" style={{ gridTemplateColumns: '1fr 1.12fr' }}>
        <Sec title="Level 2 검토: 다른 해결책으로는 부족함">
          <div className="bar">해결책이 주어졌다고 가정하고 물어봄</div>
          <table className="t" style={{ marginTop: 10 }}>
            <thead><tr><th style={{ width: 210 }}>가정</th><th>반응</th><th style={{ width: 70 }}>판단</th></tr></thead>
            <tbody>
              <tr><td className="b">H3-3<div style={{ fontWeight: 400 }}>좋은 모의고사 10회분을 무료로 받는다면</div></td><td><span className="q">그래도 어떤 순서로 어떻게 공부할지 막막할 것 같다</span><div className="small sub">→ 자료가 늘어도 무엇을 골라 할지는 그대로임</div></td><td><span className="pill sub2">보조</span></td></tr>
              <tr><td className="b">H3-1<div style={{ fontWeight: 400 }}>GPT가 14일 계획을 짜 준다면</div></td><td><span className="q">그 계획이 실제 합격에 도움이 될지 믿기 어렵다</span><div className="small sub">→ 계획이 있어도 통하는 방법인지 확신이 없음</div></td><td><span className="pill sub2">보조</span></td></tr>
            </tbody>
          </table>
          <div className="arrow-down" /><div className="box" style={{ textAlign: 'center' }}>자료나 계획이 없어서가 아니라, <b>어떤 방법이 단기간에 통하는지 가려낼 수 없어서</b> 막힘</div>
        </Sec>
        <Sec title="H3-2 딥다이브: 지금 하는 방법에서 출발">
          {step('지금 하는 방법', <div>네이버 블로그 등을 뒤져 <b>단기 합격 수기</b>를 찾아봄</div>)}
          {down}
          {step('왜 그렇게 하나', <div><span className="q b">실제 합격자들의 공부 방법을 알고 싶어서</span><div className="small sub" style={{ marginTop: 4 }}>→ 다른 사람의 실제 후기에서 단기간에 통한 공부법, 즉 best practice를 찾고 싶은 것</div></div>)}
          {down}
          {step('그런데 막히는 점', <div><b>참고할 후기 자체가 적음</b><div className="small sub" style={{ marginTop: 4 }}>한국어 응시자가 적어 국내 후기가 드묾 · 해외 후기는 언어와 플랫폼이 흩어져 있어 찾고 읽기 어려움</div></div>)}
          {down}
          <div className="bar" style={{ padding: '14px 18px' }}>핵심 원인 · 단기간에 효과적인 공부법을 골라낼 근거(검증된 수험 사례)가 부족함</div>
        </Sec>
      </div>
    </Frame>
  )
}

/* 7 솔루션 트리 */
export function SolutionTree({ ctx }: P) {
  const nodes: TNode[] = [
    { id: 'R', x: 0, y: 260, w: 250, h: 190, kind: 'root', title: '단기간에 효과적인 공부법을 골라낼 근거를 어디서 얻을 것인가?' },
    { id: 'S1', x: 310, y: 40, w: 340, h: 110, kind: 'muted', title: 'S1 전문가 지식', small: '강사 지도, 학원 상담, 공식 가이드' },
    { id: 'S2', x: 310, y: 300, w: 340, h: 110, kind: 'path', title: 'S2 다른 수험생의 실제 경험', small: '국내외 후기, 준비 기간, 공부법, 결과' },
    { id: 'S3', x: 310, y: 560, w: 340, h: 110, kind: 'muted', title: 'S3 나의 학습 경험', small: '직접 해 보고 성적 비교' },
    { id: 'A', x: 720, y: 230, w: 420, h: 100, kind: 'muted', title: 'S2-1 후기를 모아서 보여 주기', small: '비교하고 결정하는 건 여전히 수험생 몫' },
    { id: 'B', x: 720, y: 380, w: 420, h: 100, kind: 'core', title: 'S2-2 내 상황에 맞춘 전략 제안', small: '후기를 구조화해 내 조건과 연결' },
    { id: 'M', x: 1210, y: 380, w: 220, h: 100, kind: 'core', title: 'machbar' },
  ]
  return (
    <Frame ctx={ctx} chapter={2} title="시간과 비용이 제한된 상황에서, 다른 수험생의 실제 경험을 내 상황에 맞는 전략으로 바꿔 주는 방식을 택함">
      <Tree nodes={nodes} edges={[['R', 'S1', false], ['R', 'S3', false], ['R', 'S2', true], ['S2', 'A', false], ['S2', 'B', true], ['B', 'M', true]]}
        heads={[{ x: 0, text: 'Root Question' }, { x: 310, text: 'Level 1 · 근거를 어디서 얻나' }, { x: 720, text: 'Level 2 · 경험을 어떻게 쓰나' }, { x: 1210, text: '최종 해결 방식' }]}
        verdicts={[
          { x: 720, y: 40, w: 1060, h: 110, content: <div><span className="pill no">보조</span>&nbsp; 전문 지식은 확실하지만 개인 지도를 계속 받기엔 비용과 시간이 큼. <span className="sub">공식 시험 정보만 보조 근거로 사용</span></div> },
          { x: 720, y: 560, w: 1060, h: 110, content: <div><span className="pill no">보조</span>&nbsp; 내 결과가 반영되지만 시험이 코앞이라 결과가 쌓일 시간이 없음. <span className="sub">연습 기록으로 계획을 조정하는 데만 사용</span></div> },
          { x: 1460, y: 300, w: 320, h: 260, content: <div className="small">시행착오를 겪기 전에 다른 수험생의 과정을 참고할 수 있고, 공개 후기라 바로 모을 수 있음. 여기에 <b>내 상황과의 연결</b>을 더해 바로 공부할 수 있게 함</div> },
        ]} />
    </Frame>
  )
}

/* 8 가설 */
export function Hypothesis({ ctx }: P) {
  return (
    <Frame ctx={ctx} chapter={2} title="실제 수험 사례와 추천 근거가 붙은 계획이 공부 방향에 대한 확신을 높일 것이라는 가설을 세움">
      <div className="cols" style={{ gridTemplateColumns: '1.1fr 1fr' }}>
        <Sec title="가설">
          <div className="bar">원인 가설</div>
          <p style={{ margin: '14px 4px 26px' }}>시험이 임박한 Goethe B2 독학 수험생은 학습 계획이 없어서라기보다, <b>그 계획이 내 상황에서 효과가 있을지 판단할 근거가 없어서</b> 전략을 고르지 못함</p>
          <div className="bar">솔루션 가설</div>
          <p style={{ margin: '14px 4px 0' }} className="b g">실제 수험 사례와 추천 근거가 제공된 맞춤형 학습 계획은 일반적인 맞춤형 학습 계획보다 수험생의 학습 방향에 대한 확신을 높일 것이다.</p>
        </Sec>
        <Sec title="이 가설을 고른 이유와 기대 반응">
          <div className="bar light">고른 이유</div>
          <div style={{ margin: '8px 0 22px' }}>
            <Row k="자료만 제공" v="연습 자료를 줘도 방향을 못 정함 (H3-3)" />
            <Row k="AI 계획만 제공" v="계획의 효과를 믿지 못함 (H3-1)" />
            <Row k="합격 수기" v="단기간에 통한 공부법을 찾고 싶어 함 (H3-2)" on />
          </div>
          <div className="bar light">사용자에게 기대하는 반응</div>
          <ul style={{ margin: '12px 0 0', paddingLeft: 24 }}>
            <li>내 상황에 맞는 공부법을 알 수 있다</li>
            <li>합격자 경험이 근거라서 추천을 믿을 수 있다</li>
            <li>남은 기간에 무엇을 할지 분명해진다</li>
          </ul>
        </Sec>
      </div>
    </Frame>
  )
}

/* 9 기능 설계 */
export function Design({ ctx }: P) {
  const rows = [
    ['단기간에 효과적인 공부법을 골라내기 어려움', '시험일·영역·공부 시간을 넣으면 날짜별 계획을 만들고, 할 일마다 합격자 공부법과 추천 이유를 함께 보여 줌', '무엇을 왜 하는지 알고 시작', true],
    ['한국어 후기가 적음', '국내외 Goethe B2 후기 26건 모음 (한국어 6, 영어 8, 일본어 12)', '국내 자료 밖의 경험까지 확인', false],
    ['해외 후기가 흩어져 있음', '준비 기간·결과·공부법을 같은 기준으로 정리한 한국어 요약과 원문 링크', '따로 찾고 번역하는 수고 감소', false],
    ['연습 자료가 부족함', 'Lesen·Hören 유형별 자체 제작 문제 60문항, 자동 채점과 정답 근거 표시', '바로 공부 시작', false],
    ['푼 결과를 다음에 못 씀', '오답 자동 저장, 틀린 이유 기록, 기록에 맞춰 다음 계획 조정', '내 상태에 맞게 계획 수정', false],
  ] as const
  const flow = ['내 상황 입력', '합격 후기 확인', '오늘의 전략 확인', 'Lesen·Hören 문제 풀기', '오답과 결과 기록']
  return (
    <Frame ctx={ctx} chapter={3} title="핵심 원인에는 맞춤 전략 기능을, 독학 중 겪은 나머지 어려움에는 보조 기능을 연결함">
      <div className="cols" style={{ gridTemplateColumns: '1fr 380px' }}>
        <Sec title="문제와 기능 연결">
          <table className="t">
            <thead><tr><th style={{ width: 250 }}>문제</th><th>machbar 기능</th><th style={{ width: 250 }}>기대 효과</th></tr></thead>
            <tbody>
              {rows.map(([p, f, v, on]) => (
                <tr key={p} className={on ? 'on' : ''}>
                  <td className="b">{p}{on && <div><span className="pill ok" style={{ marginTop: 6 }}>핵심 기능</span></div>}</td>
                  <td style={{ fontWeight: on ? 700 : 400, color: on ? 'var(--g)' : 'var(--t)' }}>{f}</td>
                  <td className="sub">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Sec>
        <Sec title="사용 흐름">
          {flow.map((f, i) => (
            <div key={f}>
              <div className={i === 2 ? 'bar' : 'bar light'} style={{ textAlign: 'left', paddingLeft: 20 }}><span style={{ opacity: 0.7, marginRight: 10 }}>{i + 1}</span>{f}</div>
              {i < 4 && <div style={{ textAlign: 'center', color: 'var(--t3)', lineHeight: '30px' }}>↓</div>}
            </div>
          ))}
          <div className="small sub" style={{ marginTop: 18 }}>입력한 상황과 기록이 남아 있어서, 매번 상황을 다시 설명하지 않고 같은 사이트에서 이어서 공부할 수 있게 함</div>
        </Sec>
      </div>
    </Frame>
  )
}

/* 10 구현 화면 */
export function Impl({ ctx }: P) {
  return (
    <Frame ctx={ctx} chapter={3} title="오늘 할 공부와 합격자들의 공부법을 함께 보여 주고, 문제 풀이 결과를 다음 계획에 반영하도록 구현함">
      <div className="cols" style={{ gridTemplateColumns: '1fr 1fr', gap: 48 }}>
        <Sec title="오늘의 학습 전략">
          <div className="bar">할 일 + 합격자들은 이렇게 했어요</div>
          <img className="shot" style={{ marginTop: 14 }} src={`${base}shots/p-today-howto.png`} alt="오늘의 학습 전략 화면" />
          <ul className="small" style={{ margin: '14px 0 0', paddingLeft: 22 }}>
            <li>시험일과 공부 시간으로 정한 <b>지금 할 일 하나</b>를 먼저 보여 줌</li>
            <li>할 일과 연결된 공부법을 <b>실제 후기 문장과 원문 링크</b>로 제시</li>
          </ul>
        </Sec>
        <Sec title="문제 풀기와 오답 관리">
          <div className="bar">Lesen·Hören 유형별 연습</div>
          <div style={{ height: 455, overflow: 'hidden', marginTop: 14, border: '1px solid var(--d)', borderRadius: 6 }}>
            <img src={`${base}shots/p-lesen-result.png`} alt="채점 화면" style={{ width: '100%', display: 'block' }} />
          </div>
          <ul className="small" style={{ margin: '14px 0 0', paddingLeft: 22 }}>
            <li>채점하면 지문 속 <b>정답 근거 문장</b>과 오답이 틀린 이유를 표시</li>
            <li>틀린 이유를 고르면 <b>다음 계획의 할 일</b>이 바뀜 · 공식 형식을 참고한 자체 제작 문제</li>
          </ul>
        </Sec>
      </div>
      <div style={{ position: 'absolute', right: 0, top: -12, display: 'flex', alignItems: 'center', gap: 12 }}>
        <a href={META.productUrl} target="_blank" rel="noreferrer" className="small g b">{META.productUrlShort}</a>
        <QR size={64} />
      </div>
    </Frame>
  )
}

/* 11 검증 */
export function Validation({ ctx }: P) {
  const flow = ['기존 준비 방식 질문', '준비하며 겪은 어려움 질문', 'machbar 직접 사용', '도움이 됐는지, 아쉬운 점은 무엇인지 질문']
  const v = [
    { k: 'A' as const, way: '독일어는 할 줄 알았지만 시험 공부법을 몰라 학원 수강', before: '공부 방법이나 자료를 혼자 찾는 게 복잡하고 귀찮아서 학원을 다녔는데, 비용도 많이 들고 오가는 것도 힘들었어요.', after: '이런 서비스가 있었다면 유용했을 것 같아요. 실제 합격 수기를 바탕으로 구성되어 있다는 점에서 믿을 만하다고 생각했어요.', extra: '다만 제공되는 모의고사가 실제 괴테 시험과 비슷하게 구성되어 있을지는 조금 우려돼요.' },
    { k: 'B' as const, way: '시간이 없어 교재 한 권으로 독학, 재응시 후 한 과목 남음', before: '괴테 시험은 공부할 수 있는 경로가 많지 않다는 점이 아쉬웠어요.', after: '공부 방향성을 잡기에 좋은 것 같아요. 이런 서비스가 있었다면 좀 더 계획적으로 공부할 수 있었을 것 같고, 혼자 준비하는 부담감도 줄었을 것 같아요.', extra: '' },
  ]
  return (
    <Frame ctx={ctx} chapter={4} title="학원형과 독학형 응시 경험자 모두, 합격 경험을 바탕으로 한 전략이 믿을 만하고 방향 잡기에 좋다고 답함">
      <div className="cols" style={{ gridTemplateColumns: '440px 1fr' }}>
        <Sec title="검증 방법">
          <div className="bar">응시 경험자 2명 · 실제 사용</div>
          <table className="t" style={{ marginTop: 10 }}>
            <tbody>
              <tr><td className="b g">User A</td><td>{USERS.A.name} · 여성<br />Goethe B2 응시 · 학원 수강형</td></tr>
              <tr><td className="b g">User B</td><td>{USERS.B.name} · 여성<br />Goethe B2 응시 · 독학형</td></tr>
            </tbody>
          </table>
          <div className="lab" style={{ margin: '20px 0 6px' }}>진행 순서</div>
          {flow.map((f, i) => <div key={f} style={{ padding: '6px 0' }}><b className="g">{i + 1}</b>&nbsp;&nbsp;{f}</div>)}
          <div className="note small" style={{ marginTop: 'auto' }}>확인할 가설: 실제 사례와 추천 근거가 붙은 맞춤 계획이 공부 방향에 대한 확신을 높이는가</div>
        </Sec>
        <Sec title="사용자 반응">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 36, flex: 1 }}>
            {v.map((u) => (
              <div key={u.k} style={{ display: 'flex', flexDirection: 'column' }}>
                <div className="bar">{USERS[u.k].name} · {USERS[u.k].type}</div>
                <div className="small sub" style={{ marginTop: 12 }}>{u.way}</div>
                <div className="lab" style={{ marginTop: 18 }}>사용 전</div>
                <div className="q small" style={{ marginTop: 4 }}>{u.before}</div>
                <div className="lab g" style={{ marginTop: 18 }}>사용 후</div>
                <div className="q b g" style={{ marginTop: 4, fontSize: 22 }}>{u.after}</div>
                {u.extra && <><div className="lab" style={{ marginTop: 18 }}>아쉬운 점</div><div className="q small" style={{ marginTop: 4 }}>{u.extra}</div></>}
              </div>
            ))}
          </div>
          <div className="small muted" style={{ marginTop: 10 }}>답변 내용을 바탕으로 재구성함</div>
        </Sec>
      </div>
    </Frame>
  )
}

/* 12 예상과 실제 */
export function Compare({ ctx }: P) {
  const rows = [
    ['문제가 실제로 있는가', '시험용 공부법과 자료를 찾기 어려울 것', '학원형은 혼자 찾기 번거로워 학원을 택했고, 독학형은 공부할 경로가 적다고 느낌', '공부 방식이 달라도 같은 어려움', 'ok'],
    ['전략을 믿을 수 있는가', '합격 경험 기반이면 추천을 믿을 것', `${USERS.A.name}: 합격 수기 기반이라 믿을 만하다`, '수험 경험을 근거로 쓰는 방식이 신뢰에 도움', 'ok'],
    ['방향이 잡히는가', '무엇을 할지 분명해질 것', `${USERS.B.name}: 방향성 잡기에 좋고, 더 계획적으로 공부했을 것`, '방향 설정과 독학 부담 완화에 긍정적', 'ok'],
    ['바로 공부할 수 있는가', '연습 문제로 바로 이어질 것', `${USERS.A.name}: 모의고사가 실제 시험과 비슷할지 우려`, '전략뿐 아니라 문제의 시험 적합성도 중요', 'new'],
  ] as const
  return (
    <Frame ctx={ctx} chapter={4} title="전략에 대한 신뢰와 방향 설정은 긍정적으로 확인했고, 연습문제가 실제 시험과 맞는지가 새 과제로 나옴">
      <table className="t" style={{ fontSize: 20 }}>
        <thead><tr><th style={{ width: 250 }}>확인한 것</th><th style={{ width: 330 }}>예상</th><th>실제 반응</th><th style={{ width: 400 }}>판단</th></tr></thead>
        <tbody>
          {rows.map(([a, e, r, j, k]) => (
            <tr key={a} className={k === 'new' ? 'on' : ''}>
              <td className="b">{a}</td><td className="sub">{e}</td><td>{r}</td>
              <td><span className={`pill ${k === 'new' ? 'ok' : 'sub2'}`}>{k === 'new' ? '새로 발견' : '확인'}</span>&nbsp; {j}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="box" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, display: 'grid', gridTemplateColumns: '180px 1fr', alignItems: 'center' }}>
        <span className="b g">가설 판단</span>
        <span>사용자 2명의 반응에서 <b>실제 수험 경험을 근거로 한 전략</b>과 <b>방향 설정</b>에 대한 긍정적인 반응을 확인함. 핵심 가설을 부분적으로 지지하는 정성적 결과로 판단함</span>
      </div>
    </Frame>
  )
}

/* 13 다음 라운드 */
export function Next({ ctx }: P) {
  const todo = ['Goethe 공식 시험 유형과 자체 제작 문제의 구성 비교', '유형별 문항 구조와 지문 형식 검토', '실제 시험과 같은 풀이 환경 보강 (시간, 재생 횟수, 답안 작성)', '정답과 해설을 더 명확하게 정리', 'Goethe B2 응시 경험자에게 문제 평가 받기']
  return (
    <Frame ctx={ctx} chapter={5} title="무엇을 공부할지 못지않게 무엇으로 공부하는지도 중요하다고 보고, 다음 라운드는 문제의 시험 적합성에 집중함">
      <div className="cols" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <Sec title="Round 2에서 알게 된 것">
          <Row k="출발점" v="단기간에 효과적인 공부법을 골라낼 근거가 부족함" />
          <Row k="해결 방향" v="실제 수험 경험을 내 상황에 맞춘 전략으로 제공" />
          <Row k="검증 결과" v="전략에 대한 신뢰와 방향 설정에 긍정적 반응" />
          <Row k="새로 발견" v="연습문제가 실제 시험과 비슷한지에 대한 우려" on />
          <div className="arrow-down" />
          <div className="bar" style={{ padding: '16px 20px', fontSize: 23 }}>전략에 대한 신뢰와 학습 콘텐츠에 대한 신뢰는 별개임</div>
          <div className="small sub" style={{ marginTop: 10, textAlign: 'center' }}>계속 쓰려면 무엇을 공부할지뿐 아니라 무엇으로 공부하는지도 믿을 수 있어야 함</div>
        </Sec>
        <Sec title="Round 3 계획">
          <div className="bar">학습 콘텐츠의 시험 적합성 강화</div>
          <ol style={{ margin: '14px 0 0', paddingLeft: 26 }}>
            {todo.map((t) => <li key={t} style={{ padding: '9px 0', borderBottom: '1px solid var(--d)' }}>{t}</li>)}
          </ol>
          <div className="box" style={{ marginTop: 'auto' }}>
            <span className="b g">다시 확인할 것</span>&nbsp;&nbsp;응시 경험자가 개선한 문제를 풀어 보고 실제 시험과 비슷하다고 느끼는가
          </div>
        </Sec>
      </div>
    </Frame>
  )
}

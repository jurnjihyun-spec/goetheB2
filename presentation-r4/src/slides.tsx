import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import QRCode from 'qrcode'
import { Frame, Tree, Crop, SERVICE_URL, type Ctx, type TNode } from './frame'
import type { SlideDef } from './App'

/* 공통 소품 */
const Arrow = ({ style }: { style?: CSSProperties }) => <div className="arrow" style={{ fontSize: 34, textAlign: 'center', alignSelf: 'center', ...style }}>→</div>
/** 본문 하단 결론 한 줄 */
function Concl({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, borderTop: '2px solid var(--t)', paddingTop: 16, fontSize: 28, fontWeight: 700, letterSpacing: '-0.03em', ...style }}>
      <span className="p" style={{ marginRight: 14 }}>→</span>{children}
    </div>
  )
}
function useQR() {
  const [svg, setSvg] = useState('')
  useEffect(() => { QRCode.toString(SERVICE_URL, { type: 'svg', margin: 0, color: { dark: '#202320', light: '#fafaf7' } }).then(setSvg) }, [])
  return svg
}

/* ───────── 01 표지 ───────── */
function Cover({ ctx }: { ctx: Ctx }) {
  return (
    <div className="slide">
      <div style={{ position: 'absolute', left: 120, top: 300 }}>
        <div style={{ fontSize: 120, fontWeight: 800, letterSpacing: '-0.055em', lineHeight: 1, color: 'var(--t)' }}>machbar<span className="p">.</span></div>
        <div style={{ fontSize: 46, fontWeight: 600, letterSpacing: '-0.04em', marginTop: 52, lineHeight: 1.35 }}>
          무엇을 공부할지에서,<br /><span className="p">어떻게 끝까지 공부할지로.</span>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 120, right: 120, bottom: 96, borderTop: '1px solid var(--l)', paddingTop: 22, display: 'flex', fontSize: 22, color: 'var(--g)', fontWeight: 600 }}>
        <span>BIT 39기 전지현 &nbsp;|&nbsp; AIP02 Round 4</span>
        <button onClick={() => ctx.go(1)} style={{ all: 'unset', cursor: 'pointer', marginLeft: 'auto' }}>Goethe-Zertifikat B2 독학 수험생을 위한 학습 계획 서비스</button>
      </div>
    </div>
  )
}

/* ───────── 02 한 장 요약 ───────── */
function Summary({ ctx }: { ctx: Ctx }) {
  const rows: [string, ReactNode][] = [
    ['문제', <>B2 독학 수험생은 자신의 상황에 맞는 학습 전략을 <span className="mark">수립하고 관리하기 어려움</span></>],
    ['해결', <>현재 수준 진단, 일일 학습, 진행도 관리 및 계획 재조정을 <span className="mark">하나의 흐름으로 연결</span>함</>],
    ['개선', <>실제 B2 응시 예정자 2명의 피드백을 반영하여 <span className="mark">쉬는 날 재조정·어휘 성취도 테스트</span> 등을 개선함</>],
  ]
  return (
    <Frame ctx={ctx} chapter="00" hd={<>학습 계획을 제공하는 서비스에서,<br />실제 학습을 실행하고 조정하는 서비스로 발전시킴</>}
      foot="화면: 실제 machbar 홈의 전체 학습 진행도 · 테스트용 프로필(개인 성적 없음)">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 56 }}>
        {rows.map(([k, v]) => (
          <div key={k} style={{ borderTop: '2px solid var(--t)', paddingTop: 16 }}>
            <div className="lab p" style={{ fontSize: 22 }}>{k}</div>
            <div className="t28 m">{v}</div>
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 236 }}>
        <Crop src="home-prog.png" h={424} alt="홈의 시험일까지 전체 계획 진행률과 영역별 진행도" />
      </div>
    </Frame>
  )
}

/* ───────── 03 최초 문제와 발전 ───────── */
function Origin({ ctx }: { ctx: Ctx }) {
  const cols = [
    { r: 'Round 2', q: '무엇을 공부할 것인가?', a: '수험 경험 기반 학습 전략 수립', d: '맞춤형 공부 계획과 그 근거 제시' },
    { r: 'Round 3', q: '어떤 자료로 공부할 것인가?', a: '학습 계획 실행에 필요한 콘텐츠 개선', d: '모의고사 문항·패러프레이징·해설·CBT·단어장' },
    { r: 'Round 4', q: '어떻게 실제로 공부하고 계획을 조정할 것인가?', a: '학습 실행 및 관리 체계 구축', d: '간편 진단·B2 어휘·진행도·계획 재조정', on: true },
  ]
  return (
    <Frame ctx={ctx} chapter="01" hd={<>최초 문제는 모의고사 부족이 아니라,<br />무엇을 어떻게 공부해야 할지 판단하기 어렵다는 것이었음</>}
      foot="Round 1의 재활용 정보 서비스는 범용 AI 대비 차별점이 부족하다고 판단해 Round 2에서 문제 자체를 전환함.">
      <div className="ink" style={{ position: 'absolute', left: 0, right: 0, top: 0, padding: '26px 40px' }}>
        <div className="lab" style={{ marginBottom: 6 }}>최초 문제 정의 · Round 2</div>
        <div className="t34" style={{ fontSize: 33 }}>시험이 임박한 독일어 B2 독학 수험생은 제한된 시간 내 합격하기 위해<br />어떤 학습 전략을 선택해야 할지 판단하기 어렵다.</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 220, display: 'grid', gridTemplateColumns: '1fr 70px 1fr 70px 1fr' }}>
        {cols.flatMap((c, i) => {
          const el = (
            <div key={c.r} style={{ borderTop: c.on ? '5px solid var(--p)' : '2px solid var(--t)', paddingTop: 20 }}>
              <div className={`lab${c.on ? ' p' : ''}`} style={{ fontSize: 22 }}>{c.r}</div>
              <div className="t30 b" style={{ marginTop: 8, minHeight: 90, color: c.on ? 'var(--p)' : 'var(--t)' }}>{c.q}</div>
              <div className="t25 m" style={{ marginTop: 14 }}>{c.a}</div>
              <div className="t23 g" style={{ marginTop: 6 }}>{c.d}</div>
            </div>
          )
          return i < cols.length - 1 ? [el, <Arrow key={'a' + i} />] : [el]
        })}
      </div>
      <Concl>학습 전략 수립이라는 최초 문제를 실제 학습 과정 전반으로 확장하여 해결하고자 함</Concl>
    </Frame>
  )
}

/* ───────── 04 사용자 발견 ───────── */
function Voice({ q, pain }: { q: ReactNode; pain: string }) {
  return (
    <div style={{ padding: '18px 0', borderTop: '1px solid var(--l)' }}>
      <div className="q" style={{ fontSize: 26, fontWeight: 500 }}>{q}</div>
      <div className="t23 b p" style={{ marginTop: 6 }}>→ {pain}</div>
    </div>
  )
}
function Discovery({ ctx }: { ctx: Ctx }) {
  return (
    <Frame ctx={ctx} chapter="01" hd={<>실제 B2 응시 예정자에게서는<br />학습 진입·수행·관리 단계의 추가 어려움이 발견됨</>}
      foot="Round 4 초기 1:1 인터뷰 · 실제 인터뷰 내용 재구성 · 이름 익명화">
      <div className="t25" style={{ display: 'flex', alignItems: 'baseline', gap: 18 }}>
        <span className="lab" style={{ margin: 0 }}>검증 대상 변경</span>
        <span className="g">B2 응시 경험자 중심</span><span className="arrow">→</span>
        <span className="b">실제로 시험을 준비하는 B2 응시 예정자 2명</span>
        <span className="g" style={{ fontSize: 22 }}>(05년생)</span>
      </div>
      <div style={{ position: 'absolute', top: 64, left: 0, right: 0, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 72 }}>
        <div>
          <div className="t25 b" style={{ paddingBottom: 8 }}>User A · 김00</div>
          <Voice q={<>아직 모의고사를 본 적이 없어서 <span className="mark">제 수준에 맞는 공부 계획을 세우기가 어려워요.</span> 그렇다고 모의고사 한 회를 통째로 풀기에는 부담스러워요.</>} pain="현재 수준 파악의 어려움 · 전체 모의고사 응시 부담" />
          <Voice q={<>문제를 보니까 모르는 단어가 생각보다 많아요. <span className="mark">따로 단어 공부를 할 필요가 있을 것 같아요.</span></>} pain="별도의 어휘 학습 필요" />
        </div>
        <div>
          <div className="t25 b" style={{ paddingBottom: 8 }}>User B · 박00</div>
          <Voice q={<>그때그때 <span className="mark">제 상황에 맞게 공부량이나 일정을 조정하기는</span> 어려울 것 같아요.</>} pain="계획 조정의 어려움" />
          <Voice q={<>시험일까지 해야 할 전체 공부 중에서 <span className="mark">제가 어느 정도까지 해낸 건지</span>는 잘 모르겠어요.</>} pain="전체 학습 진행도 파악의 어려움" />
          <Voice q={<>모의고사 지문에 나오는 단어 위주로 공부하다 보면, <span className="mark">시험에 필요한 어휘를 충분히 공부할 수 있을지</span> 걱정돼요.</>} pain="지문 중심 어휘 학습 범위에 대한 불안" />
        </div>
      </div>
      <div className="dark" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '20px 36px', display: 'flex', alignItems: 'baseline', gap: 28 }}>
        <span className="lab" style={{ margin: 0 }}>두 사용자 공통 니즈</span>
        <span className="t30 b">문제풀이에 종속되지 않는 체계적인 어휘 학습 필요</span>
      </div>
    </Frame>
  )
}

/* ───────── 05 Issue Tree ───────── */
function IssueTree({ ctx }: { ctx: Ctx }) {
  const G = [0, 146, 292], PH = 56
  const st = ['학습 진입', '학습 수행', '학습 관리']
  const pains = [
    ['현재 수준을 파악하기 어려움', '전체 모의고사 응시 부담이 큼'],
    ['필요한 어휘를 독립적으로 학습하기 어려움', '공부 가능 시간에 맞춰 일일 학습량 조정이 어려움'],
    ['시험일까지 완료한 학습량을 파악하기 어려움', '앞으로 남은 학습량을 파악하기 어려움'],
  ]
  const ev = ['User A', 'User A · User B', 'User B']
  const nodes: TNode[] = [{ id: 'r', x: 0, y: 132, w: 380, h: 136, kind: 'root', children: <>왜 학습 계획을 제공받아도 실제 독학 과정에서 어려움을 겪는가?</> }]
  const edges: [string, string, boolean?][] = []
  G.forEach((g, i) => {
    nodes.push({ id: 's' + i, x: 450, y: g + 34, w: 210, h: 62, kind: 'stage', children: st[i] })
    edges.push(['r', 's' + i])
    pains[i].forEach((t, j) => { nodes.push({ id: `p${i}${j}`, x: 730, y: g + j * (PH + 12), w: 640, h: PH, children: t }); edges.push(['s' + i, `p${i}${j}`]) })
  })
  return (
    <Frame ctx={ctx} chapter="02" hd={<>학습 계획의 활용을 어렵게 하는 요인을<br />학습 진입·수행·관리 단계로 구분함</>}
      foot="기능이 아니라 학습이 진행되는 순서로 분류함 · 2명의 인터뷰에서 관찰된 어려움으로, 전체 수험생으로 일반화하지 않음">
      <Tree w={1712} h={360} nodes={nodes} edges={edges}
        extra={<>
          <div className="lab" style={{ position: 'absolute', left: 1420, top: -34 }}>근거 (초기 IDI)</div>
          {G.map((g, i) => <div key={i} className="ev" style={{ left: 1420, top: g + 34, height: 62, borderLeft: '1px solid var(--l)', paddingLeft: 20, fontSize: 23 }}>{ev[i]}</div>)}
        </>} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 438, display: 'grid', gridTemplateColumns: '1040px 1fr', gap: 48 }}>
        <div className="ink" style={{ padding: '24px 34px' }}>
          <div className="lab" style={{ marginBottom: 8 }}>핵심 원인 가설</div>
          <div className="t28 m">기존 서비스는 학습 계획 및 콘텐츠 제공에 집중하고 있어 실제 학습 상황에 맞춰 계획을 <span style={{ borderBottom: '2px solid #fff' }}>실행하고 관리하는 데 필요한 지원이 부족</span>할 것이다.</div>
        </div>
        <div>
          <div className="lab">가설 선택 근거</div>
          <ul className="ls t23" style={{ lineHeight: 1.55 }}>
            <li>응시 예정자에게서 진입·수행·관리 단계 어려움 발견</li>
            <li>두 사용자 모두 문제풀이와 별개의 어휘 학습 언급</li>
            <li>모의고사 추가 제작만으로는 해결하기 어려움</li>
            <li>계획과 학습 기능의 연결이 최초 문제에 직접 기여</li>
          </ul>
        </div>
      </div>
    </Frame>
  )
}

/* ───────── 06 Solution Tree ───────── */
function SolutionTree({ ctx }: { ctx: Ctx }) {
  const G = [0, 178, 356], AH = 46, AG = 8
  const areas = ['학습 진입', '학습 수행', '학습 관리']
  const alts = [
    ['전체 모의고사 응시', '사용자 자기 평가', '간편 학습 진단'],
    ['외부 어휘 자료 추천', '독립적인 내부 어휘 학습', '계획 연동형 어휘 학습'],
    ['날짜별 학습 계획만 제공', '완료한 학습 과업 기록', '전체 진행도 + 남은 계획 조정'],
  ]
  const why: [string, string][] = [
    ['간편 진단 추가 · 점수 입력/건너뛰기와 병행', '전체 모의고사 부담은 줄이고, 자기 평가로는 어려운 학습 우선순위를 설정'],
    ['오늘의 공부 안에 어휘 과업 포함', '별도 자료 탐색과 오늘 공부할 어휘를 다시 정하는 부담을 줄임 · wortkalr 데이터 활용'],
    ['진행도와 계획 조정을 연결', '수행한 학습과 남은 학습량을 보고 이후 계획을 판단'],
  ]
  const nodes: TNode[] = [{ id: 'r', x: 0, y: 197, w: 330, h: 136, kind: 'root', children: <>어떻게 하면 자신의 상황에 맞춰 계획을 실제로 실행하고 관리할 수 있는가?</> }]
  const edges: [string, string, boolean?][] = []
  G.forEach((g, i) => {
    nodes.push({ id: 'a' + i, x: 390, y: g + 47, w: 190, h: 60, kind: 'stage', children: areas[i] })
    edges.push(['r', 'a' + i, true])
    alts[i].forEach((t, j) => {
      const on = j === 2
      nodes.push({ id: `o${i}${j}`, x: 640, y: g + j * (AH + AG), w: 400, h: AH, kind: on ? 'on' : 'off', children: t })
      edges.push(['a' + i, `o${i}${j}`, on])
    })
  })
  return (
    <Frame ctx={ctx} chapter="02" hd={<>별도의 학습 자료나 기능을 늘리기보다,<br />공부 계획을 중심으로 학습 과정을 연결하는 방식을 선택함</>}
      foot="대안 비교는 사용자 검증으로 우열을 확인한 결과가 아니라, 문제와 제약 조건에 따른 기획상의 선택 근거임">
      <Tree w={1712} h={510} nodes={nodes} edges={edges}
        extra={<>
          <div className="lab" style={{ position: 'absolute', left: 1100, top: -34 }}>선택 방향과 근거</div>
          {G.map((g, i) => (
            <div key={i} style={{ position: 'absolute', left: 1100, top: g, width: 612, height: 154, borderLeft: '3px solid var(--p)', paddingLeft: 24, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <div className="t25 b p">{why[i][0]}</div>
              <div className="t23" style={{ marginTop: 4 }}>{why[i][1]}</div>
            </div>
          ))}
        </>} />
      <div className="dark" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '20px 36px' }}>
        <div className="lab" style={{ marginBottom: 4 }}>핵심 해결 가설</div>
        <div className="t25 m">초기 수준 진단, 일일 학습 과업 및 전체 학습 진행도 관리를 하나의 학습 흐름으로 연결하면, B2 독학 수험생이 자신의 상황에 맞춰 학습을 시작하고 지속하기 용이해질 것이다.</div>
      </div>
    </Frame>
  )
}

/* ───────── 07 프로덕트 구조 ───────── */
function Architecture({ ctx }: { ctx: Ctx }) {
  const steps = [
    ['간편 진단', '15문항으로 영역별 우선순위 확인'],
    ['맞춤형 공부 계획', '시험일까지 날짜별 과업 생성'],
    ['어휘 및 문제풀이', '오늘의 단어·Teil 연습 수행'],
    ['전체 학습 진행도', '완료·남은 학습량 확인'],
    ['계획 조정', '날짜별 시간·남은 과업 조정'],
  ]
  const shots = [
    { n: '1 → 2', t: '진단 결과가 계획의 우선순위가 됨', img: <Crop src="diag-tbl.png" h={390} alt="간편 진단 결과: 영역별 우선 학습·추가 연습·안정" /> },
    { n: '3 → 4', t: '완료한 학습이 전체 진행도에 쌓임', img: <Crop src="home-prog-left.png" h={390} alt="홈: 시험일까지 전체 계획 진행률" /> },
    { n: '4 → 5', t: '남은 계획을 날짜별로 직접 조정', img: <Crop src="adjust-opts.png" h={390} imgW="150%" alt="특정 날짜의 공부량 조정" /> },
  ]
  return (
    <Frame ctx={ctx} chapter="03" hd="진단부터 학습 관리까지의 과정을 하나의 공부 계획으로 연결함" foot="Round 4 v1 실제 화면 · 테스트용 프로필">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', borderTop: '2px solid var(--t)' }}>
        {steps.map(([a, b], i) => (
          <div key={a} style={{ padding: '16px 20px 0 0', position: 'relative' }}>
            <div className="lab p" style={{ marginBottom: 2 }}>{i + 1}</div>
            <div className="t28 b">{a}{i < 4 && <span className="arrow" style={{ position: 'absolute', right: 18, top: 44 }}>→</span>}</div>
            <div className="t23 g" style={{ marginTop: 4 }}>{b}</div>
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 210, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 44 }}>
        {shots.map((s) => (
          <div key={s.n}>
            <div style={{ display: 'flex', gap: 14, alignItems: 'baseline', marginBottom: 12 }}>
              <span className="lab p" style={{ margin: 0 }}>{s.n}</span><span className="t23 m">{s.t}</span>
            </div>
            {s.img}
          </div>
        ))}
      </div>
    </Frame>
  )
}

/* ───────── 08 개발: 진입·수행 ───────── */
function Feature({ lab, pain, dev, fact, img }: { lab: string; pain: ReactNode; dev: ReactNode; fact: ReactNode; img: ReactNode }) {
  return (
    <div>
      <div className="t30 b p" style={{ paddingBottom: 12, borderBottom: '2px solid var(--t)' }}>{lab}</div>
      <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', rowGap: 10, padding: '16px 0' }}>
        <div className="lab" style={{ paddingTop: 3 }}>어려움</div><div className="t25">{pain}</div>
        <div className="lab" style={{ paddingTop: 3 }}>개발</div><div className="t25 b">{dev}</div>
        <div className="lab" style={{ paddingTop: 3 }}>구성</div><div className="t23 g">{fact}</div>
      </div>
      {img}
    </div>
  )
}
function DevEntry({ ctx }: { ctx: Ctx }) {
  return (
    <Frame ctx={ctx} chapter="03" hd={<>전체 모의고사 없이 학습을 시작하고,<br />별도의 어휘 자료 탐색 없이 오늘의 공부를 수행하도록 개선함</>}
      foot="간편 진단은 공식 CEFR 수준 판정이나 시험 점수 예측이 아님 · 어휘는 Goethe 공식 필수 어휘 목록이 아님">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 72 }}>
        <Feature lab="학습 진입 · 간편 학습 진단"
          pain="모의고사 성적이 없으면 수준에 맞는 계획을 세우기 어려움"
          dev="약 11분, 15문항 진단 결과를 학습 순서·Teil 우선순위·하루 어휘량에 반영"
          fact="시작 방식 3가지: 점수 입력 / 간편 진단 / 바로 시작"
          img={<Crop src="diag-question.png" h={330} alt="간편 진단 문항 화면" />} />
        <Feature lab="학습 수행 · B2 어휘 학습"
          pain="문제풀이에서 만난 어휘만으로는 학습 범위가 충분한지 불안"
          dev="wortkalr의 어휘 데이터·학습 방식을 활용해 일일 어휘 과업을 계획에 포함"
          fact="1,018개 · 하루 20/30/50개 · 알아요·헷갈려요·몰라요 간격 복습"
          img={<div className="crop" style={{ height: 330, display: 'flex', justifyContent: 'center', background: '#f4f4f2' }}><img src={import.meta.env.BASE_URL + 'img/fc-card.png'} alt="오늘의 단어 플래시카드" style={{ height: 330 }} /></div>} />
      </div>
    </Frame>
  )
}

/* ───────── 09 개발: 관리 ───────── */
function DevManage({ ctx }: { ctx: Ctx }) {
  return (
    <Frame ctx={ctx} chapter="03" hd={<>시험일까지 남은 학습량을 파악하고<br />개인 상황에 맞춰 계획을 관리할 수 있도록 개선함</>}
      foot="진행률 = 완료한 과업의 계획 시간 ÷ 전체 계획 시간. 계획상 예상 시간 기준이며 실력이나 합격 가능성이 아님">
      <div style={{ display: 'grid', gridTemplateColumns: '780px 1fr', gap: 72 }}>
        <div>
          <div className="t30 b p" style={{ paddingBottom: 12, borderBottom: '2px solid var(--t)', marginBottom: 18 }}>전체 학습 진행도</div>
          <Crop src="home-prog-left.png" h={300} alt="전체 학습 진행도" />
          <table className="t sm" style={{ marginTop: 6 }}>
            <tbody>
              <tr><td className="k">완료한 학습량</td><td>완료한 과업의 계획 시간과 비율</td></tr>
              <tr><td className="k">남은 학습량</td><td>시험일까지 남은 과업 시간</td></tr>
              <tr><td className="k">오늘의 학습</td><td>오늘 할 과업과 완료 개수 · 영역별 현황</td></tr>
            </tbody>
          </table>
        </div>
        <div>
          <div className="t30 b p" style={{ paddingBottom: 12, borderBottom: '2px solid var(--t)', marginBottom: 18 }}>유연한 공부 계획</div>
          <Crop src="adjust-opts.png" h={190} top={0} alt="날짜별 공부 시간 조정" />
          <div className="t23" style={{ margin: '8px 0 16px' }}><b>공부 가능 시간 변경</b> <span className="g">평소대로 · 줄이기 · 늘리기 · 쉬는 날 · 직접 입력</span></div>
          <Crop src="leftover-v1-left.png" h={250} alt="끝내지 못한 과업 처리" />
          <div className="t23" style={{ marginTop: 8 }}><b>남은 학습 계획 조정</b> <span className="g">다음 학습일로 이동 · 나누기 · 빼기</span></div>
        </div>
      </div>
      <Concl>사용자가 이후 공부 계획을 판단하기 위한 정보를 제공함</Concl>
    </Frame>
  )
}

/* ───────── 10 사용자 검증 ───────── */
function Validation({ ctx }: { ctx: Ctx }) {
  const col = (who: string, q: ReactNode, k: string, d: string) => (
    <div>
      <div className="lab">{who}</div>
      <div className="q" style={{ fontSize: 38, lineHeight: 1.45, minHeight: 230 }}>{q}</div>
      <div style={{ borderTop: '2px solid var(--t)', marginTop: 20, paddingTop: 16, display: 'grid', gridTemplateColumns: '90px 1fr', columnGap: 10 }}>
        <div className="lab p" style={{ paddingTop: 4 }}>해석</div>
        <div><div className="t28 b">{k}</div><div className="t23 g" style={{ marginTop: 4 }}>{d}</div></div>
      </div>
    </div>
  )
  return (
    <Frame ctx={ctx} chapter="04" hd={<>어휘 학습에 대한 긍정적 반응과 함께<br />실제 학습 상황을 반영하는 추가 개선 니즈를 발견함</>}
      foot="재검증 과업 설계: 성적 없이 계획 생성 · 오늘의 어휘 학습 · 공부 시간 변경 시 계획 조정 · 전체 진행 확인. 과업별 성공률·소요 시간은 기록하지 않아 제시하지 않음">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80 }}>
        {col('User A · v1 사용 후', <><span className="mark">공부를 쉬는 날도 설정할 수 있으면</span> 좋겠어요. 공부하지 못한 날이 생겼을 때 <span className="mark">남은 공부 계획도 변경할 수 있으면</span> 더 좋을 것 같아요.</>,
          '실제 생활 일정 및 학습 수행 여부를 반영할 필요', '“매일 같은 시간만큼 공부해야 하나요?”라는 질문 — v1의 조정 기능이 잘 드러나지 않음')}
        {col('User B · v1 사용 후', <>단어를 따로 공부할 수 있는 기능이 생긴 건 <span className="mark">확실히 좋아요.</span> <span className="mark">제대로 외웠는지 테스트할 수 있으면</span> 더 좋을 것 같아요.</>,
          '어휘 학습 이후 성취도를 확인할 필요', '알아요·몰라요 선택은 자기 평가일 뿐, 실제 기억 여부를 확인할 수단이 없음')}
      </div>
      <div className="dark" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '20px 36px', display: 'flex', alignItems: 'baseline', gap: 28 }}>
        <span className="lab" style={{ margin: 0 }}>다음 개선 방향</span>
        <span className="t30 b">학습 결과를 확인하고 이후 학습에 반영하는 구조 필요</span>
      </div>
    </Frame>
  )
}

/* ───────── 11 v2 반복 개선 ───────── */
function IterRow({ who, q, need, kind, feats, img }: { who: string; q: string; need: string; kind: string; feats: ReactNode[]; img: ReactNode }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '360px 40px 1fr 700px', columnGap: 24, alignItems: 'start', borderTop: '2px solid var(--t)', paddingTop: 16, height: 336 }}>
      <div>
        <div className="lab">{who} 피드백</div><div className="q" style={{ fontSize: 24, fontWeight: 500 }}>{q}</div>
        <div className="lab" style={{ marginTop: 18 }}>필요</div><div className="t28 b">{need}</div>
      </div>
      <Arrow style={{ alignSelf: 'start', marginTop: 50 }} />
      <div><div className="lab p">{kind}</div><ul className="ls t23" style={{ lineHeight: 1.45 }}>{feats.map((f, i) => <li key={i} style={{ marginBottom: 8 }}>{f}</li>)}</ul></div>
      <div>{img}</div>
    </div>
  )
}
function Iteration({ ctx }: { ctx: Ctx }) {
  return (
    <Frame ctx={ctx} chapter="04" hd="사용자 피드백을 반영하여 계획 재조정과 어휘 성취도 확인 기능을 개선함"
      foot="쉬는 날·남은 과업 처리는 v1에 있던 기능의 사용성·로직 개선이며, 어휘 테스트는 v2 신규 기능">
      <IterRow who="User A" q="쉬는 날도 설정하고, 공부하지 못한 날이 생기면 남은 계획도 변경하고 싶어요" need="실제 일정과 학습 수행 여부 반영" kind="v1 기능 개선"
        feats={['평일·주말 공부 시간을 따로 설정', '날짜에서 바로 쉬는 날 지정 → 변경 미리 보기', '쉬는 날 과업은 남은 날에 하루 최대 40%까지 재배치', '못한 공부 처리 4가지, 놓친 신규 어휘 포함']}
        img={<><Crop src="dayoff-preview.png" h={268} alt="v2 쉬는 날 지정 후 변경 미리 보기" /><div className="cap" style={{ marginTop: 6 }}>12/8(화)를 쉬는 날로 지정했을 때의 미리 보기</div></>} />
      <div style={{ height: 12 }} />
      <IterRow who="User B" q="제대로 외웠는지 테스트할 수 있으면 좋겠어요" need="어휘 학습 성취도 확인" kind="v2 신규 기능"
        feats={['뜻 고르기 · 형태가 비슷한 단어 · 바꿔 말하기 테스트', '문항별 해설, 틀린 단어는 다음 날 복습에 먼저', <>바꿔 말하기: 사용자 요청을 <b>Round 3의 패러프레이징 방향</b>과 연결해 구체화</>]}
        img={<Crop src="v2-para.png" h={316} top={44} alt="v2 바꿔 말하기 테스트" />} />
    </Frame>
  )
}

/* ───────── 12 결론 ───────── */
function Conclusion({ ctx }: { ctx: Ctx }) {
  const qr = useQR()
  const cyc = [
    ['진단', '무엇부터 공부할지'],
    ['계획', '어떤 순서로 공부할지'],
    ['학습', '어떤 자료로 공부할지'],
    ['결과 확인', '무엇을 더 공부해야 할지'],
    ['계획 및 복습 조정', '남은 시간에 어떻게 공부할지'],
    ['다음 학습', ''],
  ]
  return (
    <Frame ctx={ctx} chapter="05" hd={<>machbar는 학습 전략을 제시하는 것을 넘어,<br />실제 학습에 맞춰 전략을 조정하도록 지원하는 서비스로 발전함</>}
      foot="결과 확인: 어휘 테스트 · Teil별 정답률 / 조정: 추천은 사용자가 확인한 뒤에만 적용되며 계획을 임의로 바꾸지 않음">
      <div style={{ display: 'flex', gap: 24, alignItems: 'baseline', paddingBottom: 18, borderBottom: '1px solid var(--l)' }}>
        <span className="lab" style={{ margin: 0, whiteSpace: 'nowrap' }}>최초 문제</span>
        <span className="t28 m">시험이 임박한 B2 독학 수험생은 제한된 시간 내 합격하기 위해 어떤 학습 전략을 선택해야 할지 판단하기 어렵다.</span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 120, display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)' }}>
        {cyc.map(([a, b], i) => (
          <div key={a} style={{ borderTop: i === 5 ? '2px dashed var(--g)' : '5px solid var(--p)', paddingTop: 18, paddingRight: 22, position: 'relative', marginRight: i < 5 ? 10 : 0 }}>
            <div className="lab p" style={{ marginBottom: 2 }}>{i < 5 ? i + 1 : '↺'}</div>
            <div className="t30 b" style={{ color: i === 5 ? 'var(--g)' : 'var(--t)' }}>{a}</div>
            {b && <div className="t23 g" style={{ marginTop: 6 }}>{b}</div>}
          </div>
        ))}
        <svg width="1712" height="60" style={{ position: 'absolute', left: 0, top: 196, overflow: 'visible' }}>
          <path d="M1500 0 V36 H40 V6" fill="none" stroke="#68716b" strokeWidth="1.5" />
          <path d="M33 14 L40 2 L47 14" fill="none" stroke="#68716b" strokeWidth="1.5" />
        </svg>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, display: 'grid', gridTemplateColumns: '1fr 520px', gap: 64, alignItems: 'end' }}>
        <div style={{ display: 'flex', gap: 32, alignItems: 'flex-end' }}>
          <div style={{ width: 150, height: 150 }} dangerouslySetInnerHTML={{ __html: qr }} />
          <div>
            <div className="lab">서비스 바로가기</div>
            <a className="t28 b p" href={SERVICE_URL} target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>jurnjihyun-spec.github.io/goetheB2</a>
          </div>
        </div>
        <Crop src="home-prog-left.png" h={220} imgW="100%" alt="최종 프로덕트 홈 진행도" />
      </div>
    </Frame>
  )
}

/* ───────── 13 Next Step ───────── */
function NextStep({ ctx }: { ctx: Ctx }) {
  const mods = [
    { n: 'Lesen', cur: true, l: ['맞춤형 계획·모의고사·CBT', '패러프레이징·오답 해설', '간편 진단·어휘·진행도'] },
    { n: 'Hören', cur: true, l: ['Teil별 듣기 연습·모의고사', '재생 횟수 제한·스크립트 해설', '간편 진단·계획 연동'] },
    { n: 'Schreiben', cur: false, l: ['유형별 글쓰기 연습', '공식 평가 기준을 참고한 피드백', '취약 표현 및 문법 복습', '공부 계획 연동'] },
    { n: 'Sprechen', cur: false, l: ['유형별 발표 및 토론 연습', '발화 내용 및 표현 피드백', '취약 영역 복습', '공부 계획 연동'] },
  ]
  return (
    <Frame ctx={ctx} chapter="05" hd="Lesen·Hören 중심의 독학 지원을 Goethe B2 전 영역으로 확장하고자 함"
      foot="현재 두 영역을 지원하는 이유: 제작자가 실제로 준비하는 두 영역을 중심으로 문제를 발견하고 해결책을 구체화했기 때문">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 40 }}>
        {mods.map((m) => (
          <div key={m.n} style={{ borderTop: m.cur ? '5px solid var(--p)' : '2px dashed var(--g)', paddingTop: 16 }}>
            <div className={`lab${m.cur ? ' p' : ''}`}>{m.cur ? '현재 지원' : '다음 단계'}</div>
            <div style={{ fontSize: 44, fontWeight: 800, letterSpacing: '-0.04em', color: m.cur ? 'var(--t)' : 'var(--g)', marginBottom: 14 }}>{m.n}</div>
            <ul className="ls t23" style={{ lineHeight: 1.6 }}>{m.l.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
        ))}
      </div>
      <div className="t25" style={{ position: 'absolute', left: 0, right: 0, top: 380 }}>
        쓰기·말하기 추가는 문항 수를 늘리는 일이 아니라, <b>새로운 학습·평가 방식을 기존 공부 계획에 연결</b>하는 과정임
      </div>
      <div className="ink" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '28px 40px' }}>
        <div className="t34">B2 독학 수험생이 자신의 상황에 맞는 학습 전략을 수립하고 실행할 수 있도록,<br />전 영역을 지원하는 서비스로 확장하고자 함.</div>
      </div>
    </Frame>
  )
}

/* ───────── 14 감사합니다 · 서비스 바로가기 ───────── */
function Closing({ ctx }: { ctx: Ctx }) {
  void ctx
  const qr = useQR()
  return (
    <div className="slide">
      <div style={{ position: 'absolute', left: 120, top: 250 }}>
        <div style={{ fontSize: 104, fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 1 }}>감사합니다<span className="p">.</span></div>
        <div style={{ fontSize: 34, fontWeight: 600, marginTop: 40, color: 'var(--g)' }}>machbar — 혼자서도 해낼 수 있으니까</div>
        <a href={SERVICE_URL} target="_blank" rel="noreferrer" style={{ display: 'inline-block', marginTop: 64, background: 'var(--p)', color: '#fff', textDecoration: 'none', fontSize: 32, fontWeight: 700, padding: '24px 44px' }}>machbar 사이트 바로가기 →</a>
        <div style={{ fontSize: 26, color: 'var(--g)', marginTop: 22 }}>{SERVICE_URL.replace('https://', '')}</div>
      </div>
      <div style={{ position: 'absolute', right: 160, top: 250, width: 360, textAlign: 'center' }}>
        <div style={{ width: 360, height: 360 }} dangerouslySetInnerHTML={{ __html: qr }} />
        <div className="cap" style={{ marginTop: 16 }}>휴대폰으로 열기 · 현재 배포 버전 Round 4 v2</div>
      </div>
      <div style={{ position: 'absolute', left: 120, right: 120, bottom: 96, borderTop: '1px solid var(--l)', paddingTop: 22, fontSize: 22, color: 'var(--g)', fontWeight: 600 }}>BIT 39기 전지현 &nbsp;|&nbsp; AIP02 Round 4</div>
    </div>
  )
}

export const MAIN: SlideDef[] = [
  { C: Cover, title: '표지' },
  { C: Summary, title: '한 장 요약' },
  { C: Origin, title: '최초 문제와 발전 과정' },
  { C: Discovery, title: '사용자 발견 (초기 IDI)' },
  { C: IssueTree, title: 'Issue Tree와 원인 가설' },
  { C: SolutionTree, title: 'Solution Tree와 선택 근거' },
  { C: Architecture, title: '프로덕트 구조' },
  { C: DevEntry, title: '개발: 학습 진입·수행' },
  { C: DevManage, title: '개발: 학습 관리' },
  { C: Validation, title: '사용자 검증 (v1)' },
  { C: Iteration, title: '반복 개선 (v2)' },
  { C: Conclusion, title: '최종 프로덕트와 결론' },
  { C: NextStep, title: '다음 단계' },
  { C: Closing, title: '감사합니다 · 서비스 바로가기' },
]

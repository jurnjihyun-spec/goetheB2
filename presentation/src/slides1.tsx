import { Frame, Tree, CHAPTERS, type FrameCtx, type TNode } from './frame'
import { META, SRC } from './config'

const base = import.meta.env.BASE_URL

/* 01 Cover */
export function Cover({ ctx }: { ctx: FrameCtx }) {
  const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
  return (
    <div className="slide">
      <div style={{ position: 'absolute', left: 120, top: 110, right: 120, display: 'flex', justifyContent: 'space-between', fontSize: 18, color: 'var(--t2)', fontWeight: 600, borderBottom: '1px solid var(--d)', paddingBottom: 18 }}>
        <span>BIT 39기 · AIP02</span>
        <span>Round 2 Final Presentation</span>
      </div>
      <div style={{ position: 'absolute', left: 120, top: 330 }}>
        <div style={{ fontSize: 22, color: 'var(--g)', fontWeight: 600, marginBottom: 18 }}>Goethe-Zertifikat B2 · Lesen / Hören</div>
        <div style={{ fontSize: 72, fontWeight: 600, letterSpacing: '-0.035em', lineHeight: 1.1 }}>B2 Sprint</div>
        <div style={{ fontSize: 32, color: 'var(--t2)', marginTop: 22, letterSpacing: '-0.02em' }}>실제 수험 경험 기반 독일어 시험 대비 플랫폼</div>
      </div>
      <div style={{ position: 'absolute', right: 120, top: 340, display: 'flex', alignItems: 'flex-end', gap: 10 }} aria-hidden>
        {levels.map((l, i) => (
          <div key={l} style={{ width: 64, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 64, height: 40 + i * 34, background: l === 'B2' ? 'var(--g)' : 'var(--n)', borderTop: l === 'B2' ? 'none' : '1px solid var(--d)' }} />
            <span style={{ fontSize: 18, fontWeight: 600, color: l === 'B2' ? 'var(--g)' : 'var(--t3)' }}>{l}</span>
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 120, right: 120, bottom: 96, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderTop: '2px solid var(--t)', paddingTop: 22 }}>
        <div style={{ fontSize: 24, fontWeight: 600 }}>{META.presenter}</div>
        <div style={{ fontSize: 20, color: 'var(--t2)' }}>{META.round} · 프로덕트 <a href={META.productUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--g)' }}>jurnjihyun-spec.github.io/goetheB2</a></div>
      </div>
      <span style={{ position: 'absolute', right: 24, bottom: 18, fontSize: 13, color: 'var(--t3)' }}>{String(ctx.page).padStart(2, '0')} / {ctx.total}</span>
    </div>
  )
}

/* 02 Contents */
export function Contents({ ctx }: { ctx: FrameCtx }) {
  const desc: Record<number, string> = {
    1: 'Round 1 결과와 피벗 · Goethe B2 시험 · 문제 발견',
    2: 'Issue Tree · 가설 채택 및 소거 · Solution Tree · 핵심 가설',
    3: '기능별 도출 근거 · 서비스 흐름 · 구현 화면',
    4: '검증 설계 · Real Voice · 예상과 실제 비교',
    5: '핵심 인사이트 · Round 3 개선 방향',
  }
  return (
    <div className="slide">
      <div style={{ position: 'absolute', left: 120, top: 110, fontSize: 18, color: 'var(--t2)', fontWeight: 600 }}>Contents</div>
      <div style={{ position: 'absolute', left: 120, top: 160, fontSize: 44, fontWeight: 600, letterSpacing: '-0.03em' }}>목차</div>
      <div style={{ position: 'absolute', left: 120, right: 120, top: 290, borderTop: '2px solid var(--t)' }}>
        {CHAPTERS.map((c) => (
          <a key={c.id} href={`#${ctx.chapterStart[c.id] + 1}`} onClick={(e) => { e.preventDefault(); ctx.go(ctx.chapterStart[c.id]) }}
            style={{ display: 'grid', gridTemplateColumns: '120px 360px 1fr 120px', alignItems: 'baseline', padding: '30px 0', borderBottom: '1px solid var(--d)', textDecoration: 'none', color: 'inherit' }}>
            <span style={{ fontSize: 40, fontWeight: 600, color: c.id === 2 ? 'var(--g)' : 'var(--t)', fontVariantNumeric: 'tabular-nums' }}>{String(c.id).padStart(2, '0')}</span>
            <span style={{ fontSize: 34, fontWeight: 600, letterSpacing: '-0.02em' }}>{c.en}</span>
            <span style={{ fontSize: 24, color: 'var(--t2)' }}>{c.ko}<span style={{ display: 'block', fontSize: 18, color: 'var(--t3)', marginTop: 4 }}>{desc[c.id]}</span></span>
            <span style={{ fontSize: 18, color: 'var(--t3)', textAlign: 'right' }} className="num">p.{String(ctx.chapterStart[c.id] + 1).padStart(2, '0')}</span>
          </a>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 120, bottom: 40, fontSize: 15, color: 'var(--t3)' }}>각 챕터를 누르면 해당 장표로 이동 · 가장 중요한 논리는 02 Hypothesis에 있음</div>
    </div>
  )
}

/* 03 Pivot Rationale */
export function Pivot({ ctx }: { ctx: FrameCtx }) {
  return (
    <Frame ctx={ctx} chapter={1} topic="Pivot Rationale" label="01 Pivot"
      km="기존 프로덕트의 GPT 대비 차별적 사용 가치 확보에 한계가 있다고 판단하여, 직접 경험하고 있는 새로운 문제 영역으로 피벗함"
      source={<>{SRC.round1} · <a href={META.round1Url} target="_blank" rel="noreferrer">어디에 버리지?</a> · {SRC.product}</>}>
      <div style={{ display: 'grid', gridTemplateColumns: '560px 1fr 560px', gap: 0, height: '100%' }}>
        {/* Round 1 */}
        <div style={{ paddingRight: 40, borderRight: '1px solid var(--d)' }}>
          <div className="lab">Round 1 · 어디에 버리지?</div>
          <div className="h-sub" style={{ margin: '6px 0 14px' }}>물품별 분리배출 방법과 공식 근거 제공</div>
          <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
            <img className="shot" src={`${base}shots/r1-result.png`} alt="어디에 버리지 결과 화면" style={{ width: 170 }} />
            <div className="sm">
              <div className="lab" style={{ marginBottom: 6 }}>사용자 검증 반응 (3명)</div>
              <ul className="list">
                <li>물품별 배출 방법을 직관적으로 확인 가능</li>
                <li>공식 출처 제공으로 신뢰 확보</li>
                <li><b>GPT의 자유 질문·사진 질문 방식이 더 편리</b>하다는 반응</li>
              </ul>
            </div>
          </div>
          <div className="lab" style={{ marginTop: 22 }}>사용 구조</div>
          <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 10, fontSize: 20 }}>
            <span style={{ border: '1.5px solid var(--t3)', padding: '8px 16px' }}>정보 확인</span>
            <span className="mute">에서 사용이 끝남</span>
          </div>
        </div>
        {/* 판단 */}
        <div style={{ padding: '0 40px', display: 'flex', flexDirection: 'column' }}>
          <div className="lab g">피벗 판단</div>
          <ul className="list g" style={{ fontSize: 20, marginTop: 6 }}>
            <li>검증 결과, GPT 대비 이 웹사이트를 <b>먼저 써야 할 이유</b>를 확보하기 어렵다고 판단함</li>
            <li>기능 추가나 UI 개선으로는 이 한계를 넘기 어렵다고 판단함</li>
            <li>AI로 정보를 제공하는 것에 그치지 않고, <b>웹사이트를 써야 할 고유한 이유가 있는 문제</b>로 전환함</li>
          </ul>
          <div className="lab" style={{ marginTop: 26 }}>Round 2 문제 선정 기준</div>
          <table style={{ borderCollapse: 'collapse', fontSize: 19, marginTop: 8, width: '100%' }}>
            <tbody>
              {[
                ['직접 경험', '최초 문제 발견자가 지금 겪고 있는 문제인가?'],
                ['AI 답변 이상', '단순 답변 제공 이상의 기능이 필요한가?'],
                ['행동 연결', '정보 탐색부터 실제 행동까지 이어져야 하는가?'],
                ['지속 사용', '사용 과정에서 계속 활용할 이유가 있는가?'],
              ].map(([k, v]) => (
                <tr key={k} style={{ borderTop: '1px solid var(--d)' }}>
                  <td style={{ padding: '9px 12px 9px 0', fontWeight: 600, width: 130, color: 'var(--g)' }}>{k}</td>
                  <td style={{ padding: '9px 0' }}>{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="conclusion" style={{ marginTop: 'auto', fontSize: 22 }}>
            → 현재 직접 겪고 있는 Goethe B2 시험 대비 문제를 새 문제 영역으로 선정함
          </div>
        </div>
        {/* Round 2 */}
        <div style={{ paddingLeft: 40, borderLeft: '1px solid var(--d)' }}>
          <div className="lab g">Round 2 · B2 Sprint</div>
          <div className="h-sub" style={{ margin: '6px 0 14px' }}>시험 대비 정보에서 학습 실행까지 연결</div>
          <img className="shot" src={`${base}shots/p-today.png`} alt="B2 Sprint 오늘 공부 화면" style={{ width: '100%' }} />
          <div className="lab" style={{ marginTop: 18 }}>사용 구조</div>
          <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 8, fontSize: 18, flexWrap: 'nowrap' }}>
            <span style={{ border: '1.5px solid var(--g)', padding: '7px 12px' }}>정보 탐색</span><span className="g">→</span>
            <span style={{ border: '1.5px solid var(--g)', padding: '7px 12px' }}>학습 전략 수립</span><span className="g">→</span>
            <span style={{ background: 'var(--g)', color: '#fff', padding: '8px 12px' }}>실제 학습 실행</span>
          </div>
        </div>
      </div>
    </Frame>
  )
}

/* 04 Exam Background */
export function ExamBackground({ ctx }: { ctx: FrameCtx }) {
  const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
  const lesen = [
    ['Teil 1', '포럼 글 4명 — 진술과 인물 연결', '9'],
    ['Teil 2', '기사 — 빈칸에 알맞은 문장 넣기', '6'],
    ['Teil 3', '기사 — 세부 내용 3지선다', '6'],
    ['Teil 4', '의견 글 — 제목과 의견 연결', '6'],
    ['Teil 5', '규정·안내문 — 단락 제목 고르기', '3'],
  ]
  const hoeren = [
    ['Teil 1', '짧은 대화·안내 5개', '10', '1회'],
    ['Teil 2', '라디오 인터뷰', '6', '2회'],
    ['Teil 3', '토론 — 발언자 고르기', '6', '1회'],
    ['Teil 4', '강연', '8', '2회'],
  ]
  const th = { textAlign: 'left' as const, fontSize: 15, color: 'var(--t3)', fontWeight: 600, padding: '0 10px 8px 0', borderBottom: '1.5px solid var(--t)' }
  const td = { padding: '9px 10px 9px 0', borderBottom: '1px solid var(--d)', fontSize: 19 }
  return (
    <Frame ctx={ctx} chapter={1} topic="Exam Background" label="01 Pivot"
      km="Goethe B2는 유럽 언어 기준 중급 상위 단계를 인증하는 시험이며, 최초 문제 발견자가 준비 중인 Lesen·Hören을 프로덕트의 핵심 범위로 선정함"
      source={<>{SRC.official} · <a href={META.officialUrl} target="_blank" rel="noreferrer">goethe.de B2 연습 자료</a> · <a href={META.modellsatzUrl} target="_blank" rel="noreferrer">Modellsatz Erwachsene</a></>}>
      <div style={{ display: 'grid', gridTemplateColumns: '520px 1fr', gap: 56, height: '100%' }}>
        <div>
          <div className="lab">CEFR 유럽공통언어참조기준</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 14 }}>
            {levels.map((l, i) => (
              <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 62, textAlign: 'center', padding: '10px 0', fontSize: 21, fontWeight: 600, background: l === 'B2' ? 'var(--g)' : 'transparent', color: l === 'B2' ? '#fff' : 'var(--t3)', border: l === 'B2' ? '1.5px solid var(--g)' : '1.5px solid var(--d)' }}>{l}</span>
                {i < levels.length - 1 && <span style={{ color: 'var(--d)' }}>→</span>}
              </div>
            ))}
          </div>
          <p className="p2" style={{ marginTop: 12, fontSize: 18 }}>B2: 전문 분야를 포함한 복잡한 글의 요지를 이해하고 자연스럽게 의사소통할 수 있는 단계</p>

          <div className="lab" style={{ marginTop: 34 }}>시험 영역 · 영역별 100점 환산, 60점 이상 합격, 영역별 응시 가능</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', marginTop: 10, borderTop: '1.5px solid var(--t)' }}>
            {[
              ['Lesen', '읽기', true], ['Hören', '듣기', true], ['Schreiben', '쓰기', false], ['Sprechen', '말하기', false],
            ].map(([de, ko, on]) => (
              <div key={de as string} style={{ padding: '16px 0', borderBottom: '1px solid var(--d)', color: on ? 'var(--t)' : 'var(--t3)' }}>
                <div style={{ fontSize: 24, fontWeight: 600, color: on ? 'var(--g)' : 'var(--t3)' }}>{de}</div>
                <div style={{ fontSize: 18 }}>{ko}{on ? ' · 프로덕트 범위' : ''}</div>
              </div>
            ))}
          </div>
          <div className="conclusion" style={{ marginTop: 26, fontSize: 21 }}>
            <span className="lab">범위 선정</span>
            최초 문제 발견자가 실제로 준비 중인 Lesen·Hören에 집중함
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40 }}>
          <div>
            <div className="h-sub">Lesen <span className="mute" style={{ fontSize: 20, fontWeight: 500 }}>65분 · 5개 Teil · 30문항</span></div>
            <table style={{ borderCollapse: 'collapse', width: '100%', marginTop: 16 }}>
              <thead><tr><th style={th}>구분</th><th style={th}>과제 형식</th><th style={{ ...th, textAlign: 'right' }}>문항</th></tr></thead>
              <tbody>{lesen.map(([a, b, c]) => <tr key={a}><td style={{ ...td, fontWeight: 600, width: 76 }}>{a}</td><td style={td}>{b}</td><td style={{ ...td, textAlign: 'right' }} className="num">{c}</td></tr>)}</tbody>
            </table>
          </div>
          <div>
            <div className="h-sub">Hören <span className="mute" style={{ fontSize: 20, fontWeight: 500 }}>약 40분 · 4개 Teil · 30문항</span></div>
            <table style={{ borderCollapse: 'collapse', width: '100%', marginTop: 16 }}>
              <thead><tr><th style={th}>구분</th><th style={th}>텍스트</th><th style={{ ...th, textAlign: 'right' }}>문항</th><th style={{ ...th, textAlign: 'right' }}>재생</th></tr></thead>
              <tbody>{hoeren.map(([a, b, c, d]) => <tr key={a}><td style={{ ...td, fontWeight: 600, width: 76 }}>{a}</td><td style={td}>{b}</td><td style={{ ...td, textAlign: 'right' }} className="num">{c}</td><td style={{ ...td, textAlign: 'right' }}>{d}</td></tr>)}</tbody>
            </table>
            <p className="xs" style={{ marginTop: 14 }}>Hören은 들은 뒤 답안지 옮겨 적기 5분 포함. 각 Teil 앞에 문제 읽기 시간이 주어짐.</p>
          </div>
        </div>
      </div>
    </Frame>
  )
}

/* 05 Problem Discovery — 문제를 한 장면으로 */
export function ProblemDiscovery({ ctx }: { ctx: FrameCtx }) {
  const steps = [
    ['01', '국내 수험 정보 탐색', '한국어로 된 Goethe B2 수험 경험과 구체적인 학습 방법을 찾기 어려움'],
    ['02', '해외 수험 정보 접근', '영어·독일어 수험 경험이 여러 플랫폼에 흩어져 있어 하나씩 검색·비교해야 함'],
    ['03', '시험 특화 연습 자료', '구할 수 있는 모의고사를 푼 뒤, 시험 유형에 맞는 추가 연습 자료를 확보하기 어려움'],
    ['04', '학습 방향 설정', '자료를 찾아도 남은 기간에 어떤 영역을 어떤 순서·방법으로 공부할지 판단하기 어려움'],
  ]
  return (
    <Frame ctx={ctx} chapter={1} topic="Problem Discovery" label="01 Pivot"
      km="Goethe B2 시험을 독학으로 준비하는 과정에서 시험에 특화된 학습법과 연습 자료를 확보하는 데 어려움을 경험함"
      source={SRC.founder}>
      <div className="lab">문제를 한 장면으로 좁히기</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', marginTop: 10, borderTop: '1.5px solid var(--t)' }}>
        {[
          ['누가', '시험이 임박한 Goethe B2 독학 수험생 (최초 문제 발견자 본인)'],
          ['무엇을 하려다', '남은 기간 안에 Lesen·Hören 합격선을 넘기 위해 공부 계획을 세우려다'],
          ['어디서 막혔나', '모의고사를 활용한 뒤, 다음에 무엇을 어떻게 공부할지 정하는 단계에서'],
        ].map(([k, v], i) => (
          <div key={k} style={{ padding: '16px 28px 18px', paddingLeft: i === 0 ? 0 : 28, borderLeft: i ? '1px solid var(--d)' : 'none' }}>
            <div className="lab g">{k}</div>
            <div style={{ fontSize: 22, marginTop: 4, fontWeight: i === 2 ? 600 : 400 }}>{v}</div>
          </div>
        ))}
      </div>

      <div className="lab" style={{ marginTop: 34 }}>독학 과정에서 순서대로 마주친 어려움</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', marginTop: 12, position: 'relative' }}>
        {steps.map(([n, t, d], i) => (
          <div key={n} style={{ paddingRight: 30, position: 'relative' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ width: 40, height: 40, display: 'grid', placeItems: 'center', fontWeight: 600, fontSize: 18, border: `1.5px solid ${i === 3 ? 'var(--g)' : 'var(--t)'}`, background: i === 3 ? 'var(--g)' : '#fff', color: i === 3 ? '#fff' : 'var(--t)' }}>{n}</span>
              <span style={{ flex: 1, height: 1.5, background: i < 3 ? 'var(--d)' : 'transparent' }} />
            </div>
            <div style={{ fontSize: 23, fontWeight: 600, marginTop: 14, color: i === 3 ? 'var(--g)' : 'var(--t)' }}>{t}</div>
            <div className="p2" style={{ marginTop: 6 }}>{d}</div>
          </div>
        ))}
      </div>

      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, background: 'var(--n)', padding: '22px 32px', borderLeft: '5px solid var(--g)' }}>
        <div className="lab g">Problem Statement</div>
        <div style={{ fontSize: 30, fontWeight: 600, letterSpacing: '-0.025em', marginTop: 4 }}>시험이 임박한 Goethe B2 독학 수험생은 제한된 기간 내 합격을 위해 무엇을 어떻게 공부해야 할지 판단하기 어려움</div>
      </div>
    </Frame>
  )
}

/* 06 Issue Tree */
export function IssueTree({ ctx }: { ctx: FrameCtx }) {
  const LX = 380, LW = 380, MX = 860, MW = 470, CX = 1400, CW = 328
  const g1 = 56, g2 = 266, g3 = 476, step = 66, LH = 56
  const leaf = (gy: number, i: number) => gy + i * step
  const center = (gy: number) => gy + (2 * step + LH) / 2
  const nodes: TNode[] = [
    { id: 'R', x: 0, y: center(g2) - 130, w: 310, h: 260, kind: 'root', title: '왜 시험이 임박한 Goethe B2 독학 수험생은 무엇을 어떻게 공부해야 할지 결정하기 어려운가?', desc: '제약 조건: 시험까지 남은 기간' },
    { id: 'H1', x: LX, y: center(g1) - 56, w: LW, h: 112, kind: 'muted', title: 'H1. As-is', desc: '현재 상태에 대한 정보 부족', tag: '우선순위 낮춤' },
    { id: 'H2', x: LX, y: center(g2) - 56, w: LW, h: 112, kind: 'muted', title: 'H2. To-be', desc: '목표 상태에 대한 정보 부족', tag: '우선순위 낮춤' },
    { id: 'H3', x: LX, y: center(g3) - 56, w: LW, h: 112, kind: 'path', title: 'H3. How', desc: '목표 도달 방법에 대한 정보 부족', tag: '우선 탐색' },
    { id: 'a1', x: MX, y: leaf(g1, 0), w: MW, h: LH, kind: 'muted', title: '현재 독일어 수준 파악의 어려움' },
    { id: 'a2', x: MX, y: leaf(g1, 1), w: MW, h: LH, kind: 'muted', title: '현재 시험 대비 수준 파악의 어려움' },
    { id: 'a3', x: MX, y: leaf(g1, 2), w: MW, h: LH, kind: 'muted', title: '영역별·유형별 취약점 파악의 어려움' },
    { id: 'b1', x: MX, y: leaf(g2, 0), w: MW, h: LH, kind: 'muted', title: '시험 구성 및 출제 유형 파악의 어려움' },
    { id: 'b2', x: MX, y: leaf(g2, 1), w: MW, h: LH, kind: 'muted', title: '시험에서 요구하는 능력 파악의 어려움' },
    { id: 'b3', x: MX, y: leaf(g2, 2), w: MW, h: LH, kind: 'muted', title: '합격 기준 및 평가 방식 파악의 어려움' },
    { id: 'c1', x: MX, y: leaf(g3, 0), w: MW, h: LH, kind: 'support', title: 'H3-1. 학습법 탐색의 어려움', tag: '보조' },
    { id: 'c2', x: MX, y: leaf(g3, 1), w: MW, h: LH, kind: 'core', title: 'H3-2. 학습법 선택의 어려움', tag: '핵심' },
    { id: 'c3', x: MX, y: leaf(g3, 2), w: MW, h: LH, kind: 'support', title: 'H3-3. 학습 자료 확보의 어려움', tag: '보조' },
    { id: 'C', x: CX, y: leaf(g3, 1) + LH / 2 - 78, w: CW, h: 156, kind: 'core', title: '핵심 원인', desc: '자신의 상황에 적합한 학습 방법을 판단할 근거 부족' },
  ]
  const edges: [string, string, 'g' | 'gl' | 'm'][] = [
    ['R', 'H1', 'm'], ['R', 'H2', 'm'], ['R', 'H3', 'g'],
    ['H1', 'a1', 'm'], ['H1', 'a2', 'm'], ['H1', 'a3', 'm'],
    ['H2', 'b1', 'm'], ['H2', 'b2', 'm'], ['H2', 'b3', 'm'],
    ['H3', 'c1', 'gl'], ['H3', 'c3', 'gl'], ['H3', 'c2', 'g'],
    ['c2', 'C', 'g'],
  ]
  return (
    <Frame ctx={ctx} chapter={2} topic="Issue Tree" label="02 Hypothesis"
      km="학습 방향 결정에 필요한 정보를 현재 상태, 목표 상태, 목표 도달 방법으로 구분하고 목표 도달 방법에 관한 정보 부족을 우선적으로 탐색함"
      source={<>{SRC.founder} · 분석 범위: 불합격의 모든 원인이 아닌, 학습 행동을 결정하는 데 필요한 정보</>}>
      <Tree nodes={nodes} edges={edges}
        heads={[
          { x: 0, w: 310, text: 'Root Question' },
          { x: LX, w: LW, text: 'Level 1 · 필요한 정보의 대상' },
          { x: MX, w: MW, text: 'Level 2 · 세부 원인 (H3: 탐색 → 선택 → 확보)' },
          { x: CX, w: CW, text: '핵심 원인', g: true },
        ]}
        notes={[
          { x: 0, y: center(g2) + 150, w: 330, content: <><b>As-is</b> 수험생의 현재 상태 · <b>To-be</b> 시험이 요구하는 목표 상태 · <b>How</b> 현재에서 목표로 가는 방법·수단</> },
          { x: CX, y: leaf(g3, 0) - 150, w: CW, content: <><b>탐색</b> 가능한 방법을 발견<br /><b>선택</b> 방법의 효과·적합성 판단<br /><b>확보</b> 실행에 필요한 자원 마련</> },
        ]} />
    </Frame>
  )
}

/* 07 Hypothesis Selection — Level 1 */
export function SelectL1({ ctx }: { ctx: FrameCtx }) {
  const rows = [
    { h: 'H1. 현재 상태에 대한 정보 부족', sub: 'As-is', ev: ['이미 모의고사를 응시해 현재 시험 대비 수준과 유형별 취약점을 일부 파악하고 있었음', '그럼에도 무엇을 어떻게 공부할지 판단하기 어려웠음'], j: '우선순위를 낮춤', on: false },
    { h: 'H2. 목표 상태에 대한 정보 부족', sub: 'To-be', ev: ['Goethe-Institut 공식 자료로 시험 구성·출제 유형·합격 기준을 확인할 수 있음', '시험 구조를 이해하는 것만으로는 구체적인 학습 전략을 정하기 어려움'], j: '우선순위를 낮춤', on: false },
    { h: 'H3. 목표 도달 방법에 대한 정보 부족', sub: 'How', ev: ['현재 수준과 시험 구조를 일부 파악한 상황에서도', '남은 기간에 어떤 영역을 어떤 순서와 방법으로 공부할지 결정하기 어려움'], j: '핵심 탐색 영역으로 채택', on: true },
  ]
  return (
    <Frame ctx={ctx} chapter={2} topic="Hypothesis Selection · Level 1" label="02 Hypothesis"
      km="현재 학습 상태와 목표 시험에 대한 정보를 일부 확보하더라도 학습 방향 결정의 어려움이 지속되어, 목표 도달 방법에 관한 정보 부족을 우선적으로 탐색함"
      source={<>{SRC.founder} · {SRC.official}</>}>
      <div style={{ display: 'grid', gridTemplateColumns: '440px 60px 1fr 60px 330px', fontSize: 15, color: 'var(--t3)', fontWeight: 600, borderBottom: '1.5px solid var(--t)', paddingBottom: 8 }}>
        <span>가설</span><span /><span>실제 경험 및 판단 근거</span><span /><span>이번 라운드 판단</span>
      </div>
      {rows.map((r) => (
        <div key={r.h} style={{ display: 'grid', gridTemplateColumns: '440px 60px 1fr 60px 330px', alignItems: 'center', borderBottom: '1px solid var(--d)', padding: '24px 0', background: r.on ? 'var(--gl)' : 'none' }}>
          <div style={{ paddingLeft: r.on ? 20 : 0, borderLeft: r.on ? '5px solid var(--g)' : 'none' }}>
            <div className="lab" style={{ color: r.on ? 'var(--g)' : 'var(--t3)' }}>{r.sub}</div>
            <div style={{ fontSize: 24, fontWeight: 600, color: r.on ? 'var(--t)' : 'var(--t2)' }}>{r.h}</div>
          </div>
          <Arrow on={r.on} />
          <ul className={`list${r.on ? ' g' : ''}`} style={{ fontSize: 21, color: r.on ? 'var(--t)' : 'var(--t2)' }}>{r.ev.map((e) => <li key={e}>{e}</li>)}</ul>
          <Arrow on={r.on} />
          <div style={{ fontSize: 23, fontWeight: 600, color: r.on ? 'var(--g)' : 'var(--t3)', paddingRight: 16 }}>{r.j}</div>
        </div>
      ))}
      <div style={{ marginTop: 26, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40 }}>
        <div className="conclusion" style={{ fontSize: 22 }}>
          <span className="lab">공통 판단 근거</span>
          현재 상태와 목표를 알아도 "어떻게"를 모르면 학습 행동을 결정할 수 없음
        </div>
        <p className="p2" style={{ fontSize: 18, alignSelf: 'center' }}>H1·H2가 존재하지 않는다는 의미가 아니라, 최초 문제 발견자의 경험을 기준으로 이번 라운드에서 우선 해결할 문제를 선정한 것임</p>
      </div>
    </Frame>
  )
}

export function Arrow({ on }: { on: boolean }) {
  const c = on ? 'var(--g)' : 'var(--mute)'
  return (
    <svg width="60" height="20" viewBox="0 0 60 20" aria-hidden>
      <line x1="10" y1="10" x2="46" y2="10" stroke={c} strokeWidth="2" />
      <path d="M42 4 L50 10 L42 16" fill="none" stroke={c} strokeWidth="2" />
    </svg>
  )
}

/* 08 Hypothesis Selection — Level 2 */
export function SelectL2({ ctx }: { ctx: FrameCtx }) {
  const cols = [
    { id: 'H3-3', name: '학습 자료 확보의 어려움', offer: '연습 자료만 제공', q: '퀄리티 좋은 B2 모의고사 10회분을 무료로 받는다면 해결되는가?', a: '그래도 어떤 순서로 어떻게 공부할지 막막할 것 같다.', judge: '자료의 양을 늘려도 방향 결정의 어려움은 지속됨', out: '학습 방향 결정의 어려움 지속', verdict: '보조 문제로 유지', kind: 'support' },
    { id: 'H3-1', name: '학습법 탐색의 어려움', offer: 'AI 학습 계획 제공', q: 'GPT가 완벽한 14일 공부 계획을 만들어 준다면 해결되는가?', a: '그 계획이 실제 합격에 도움이 될지 믿기 어렵다.', judge: '계획을 확보해도 그 효과에 대한 불확실성이 지속됨', out: '학습 계획 효과에 대한 불확실성 지속', verdict: '보조 문제로 유지', kind: 'support' },
    { id: 'H3-2', name: '학습법 선택의 어려움', offer: '실제 수험 경험 기반 전략', q: '네이버 블로그의 합격 후기를 찾아보는 이유는 무엇인가?', a: '실제 합격자들의 공부 방법을 알고 싶어서.', judge: '단순 추천을 넘어, 실제 수험 경험으로 방법의 효과·적합성을 판단하고자 하는 니즈 존재', out: '핵심 해결 방향으로 선정', verdict: '핵심 원인 가설로 채택', kind: 'core' },
  ]
  return (
    <Frame ctx={ctx} chapter={2} topic="Hypothesis Selection · Level 2" label="02 Hypothesis"
      km="충분한 연습 자료와 AI 학습 계획만으로는 학습 방향에 대한 불확실성이 해소되지 않아, 학습 방법의 효과 및 적합성을 판단할 근거 부족을 핵심 원인으로 채택함"
      source={<>{SRC.founder} · 응답은 최초 문제 발견자 대상 사전 탐색 질문</>}>
      <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr 1fr 1fr', height: '100%' }}>
        <div style={{ display: 'grid', gridTemplateRows: '86px 110px 120px 1fr 78px', fontSize: 15, color: 'var(--t3)', fontWeight: 600 }}>
          <span>가정한 해결책</span><span style={{ borderTop: '1px solid var(--d)', paddingTop: 12 }}>질문</span><span style={{ borderTop: '1px solid var(--d)', paddingTop: 12 }}>최초 문제 발견자 응답</span><span style={{ borderTop: '1px solid var(--d)', paddingTop: 12 }}>결과와 판단</span><span style={{ borderTop: '1.5px solid var(--t)', paddingTop: 12 }}>결론</span>
        </div>
        {cols.map((c, i) => {
          const core = c.kind === 'core'
          return (
            <div key={c.id} style={{ display: 'grid', gridTemplateRows: '86px 110px 120px 1fr 78px', padding: '0 26px', borderLeft: core ? '2px solid var(--g)' : '1px solid var(--d)', borderRight: core ? '2px solid var(--g)' : 'none', background: core ? '#f6f9f7' : 'transparent', position: 'relative' }}>
              <div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span className={`tag ${core ? 'g' : 'gl'}`}>{c.id}</span>
                  <span style={{ fontSize: 19, fontWeight: 600, color: core ? 'var(--g)' : 'var(--t2)' }}>{c.name}</span>
                </div>
                <div style={{ fontSize: 24, fontWeight: 600, marginTop: 8 }}>{i + 1}. {c.offer}</div>
              </div>
              <div style={{ borderTop: '1px solid var(--d)', paddingTop: 12, fontSize: 20, color: 'var(--t2)' }}>{c.q}</div>
              <div style={{ borderTop: '1px solid var(--d)', paddingTop: 12 }}><span className="quote" style={{ fontSize: 23, fontWeight: 600 }}>{c.a}</span></div>
              <div style={{ borderTop: '1px solid var(--d)', paddingTop: 14 }}>
                <div style={{ fontSize: 26, fontWeight: 600, color: core ? 'var(--g)' : 'var(--t)', letterSpacing: '-0.02em' }}>→ {c.out}</div>
                <div style={{ fontSize: 19, color: 'var(--t2)', marginTop: 10 }}>{c.judge}</div>
              </div>
              <div style={{ borderTop: core ? '1.5px solid var(--g)' : '1.5px solid var(--t)', paddingTop: 12, fontSize: 23, fontWeight: 600, color: core ? 'var(--g)' : 'var(--t2)' }}>
                {c.verdict}
              </div>
              {i < 2 && <span style={{ position: 'absolute', right: -20, top: 40, zIndex: 2, background: '#fff', color: 'var(--t3)', fontSize: 22, padding: '0 6px' }}>→</span>}
            </div>
          )
        })}
      </div>
    </Frame>
  )
}

/* 09 Solution Tree */
export function SolutionTree({ ctx }: { ctx: FrameCtx }) {
  const L1X = 360, L1W = 400, L2X = 850, L2W = 470, FX = 1400, FW = 328
  const nodes: TNode[] = [
    { id: 'R', x: 0, y: 250, w: 300, h: 200, kind: 'root', title: '수험생에게 적합한 학습 방법을 판단할 근거를 어떻게 제공할 것인가?' },
    { id: 'S1', x: L1X, y: 50, w: L1W, h: 120, kind: 'muted', title: 'S1. 전문가 지식 활용', desc: '강사 지도 · 학원·전문가 상담 · 공식 학습 가이드', tag: '보조 근거' },
    { id: 'S2', x: L1X, y: 280, w: L1W, h: 140, kind: 'path', title: 'S2. 타인의 실제 수험 경험 활용', desc: '국내외 수험 후기 · 준비 기간과 학습 방법 · 겪은 어려움 · 시험 결과', tag: '채택' },
    { id: 'S3', x: L1X, y: 530, w: L1W, h: 120, kind: 'muted', title: 'S3. 본인의 학습 경험 활용', desc: '직접 실행 · 모의고사 성적 비교 · 학습 결과 분석', tag: '보완 수단' },
    { id: 'S21', x: L2X, y: 232, w: L2W, h: 108, kind: 'muted', title: 'S2-1. 수험 정보 제공형', desc: '후기 수집 · 한국어 요약 · 원문 링크 — 비교와 계획 결정은 수험생 몫' },
    { id: 'S22', x: L2X, y: 362, w: L2W, h: 108, kind: 'core', title: 'S2-2. 개인 맞춤형 전략 제안형', desc: '경험 구조화 → 사용자 상황과 연결 → 전략·추천 근거 제공', tag: '최종 채택' },
    { id: 'F', x: FX, y: 336, w: FW, h: 160, kind: 'core', title: 'B2 Sprint', desc: '실제 수험 경험 기반으로 개인 학습 전략을 제안하고 학습 행동으로 연결' },
  ]
  const edges: [string, string, 'g' | 'gl' | 'm'][] = [
    ['R', 'S1', 'm'], ['R', 'S3', 'm'], ['R', 'S2', 'g'], ['S2', 'S21', 'm'], ['S2', 'S22', 'g'], ['S22', 'F', 'g'],
  ]
  return (
    <Frame ctx={ctx} chapter={2} topic="Solution Tree" label="02 Hypothesis"
      km="제한된 시간과 비용 내 학습 전략의 판단 근거를 확보하기 위해 실제 수험 경험을 활용한 개인 맞춤형 전략 제공 방식을 채택함"
      source={SRC.founder}>
      <Tree nodes={nodes} edges={edges}
        heads={[
          { x: 0, w: 300, text: 'Root Question' },
          { x: L1X, w: L1W, text: 'Level 1 · 근거의 출처' },
          { x: L2X, w: L2W, text: 'Level 2 · 수험 경험 활용 방식' },
          { x: FX, w: FW, text: 'Solution', g: true },
        ]}
        notes={[
          { x: L2X, y: 56, w: L2W + 30, content: <><b>장점</b> 전문적인 시험 대비 지식<br /><b>제약</b> 개인 맞춤 지도를 지속하려면 비용·시간 필요<br /><b>판단</b> 공식 시험 정보 등을 보조 근거로 활용</> },
          { x: L2X, y: 536, w: L2W + 30, content: <><b>장점</b> 개인의 실제 학습 결과 반영<br /><b>제약</b> 결과가 쌓이기까지 시간이 필요 (시험 임박)<br /><b>판단</b> 맞춤 전략을 보완하는 수단 (연습 기록 반영)</> },
          { x: FX, y: 520, w: FW, content: <><b>S2 장점</b> 시행착오 전에 다른 수험생의 실제 학습 과정을 참고 · 공개 자료로 접근성 확보<br /><b>S2-2 장점</b> 정보 탐색에서 전략 결정까지 연결</> },
        ]} />
    </Frame>
  )
}

/* 10 Core Hypothesis */
export function CoreHypothesis({ ctx }: { ctx: FrameCtx }) {
  return (
    <Frame ctx={ctx} chapter={2} topic="Core Hypothesis" label="02 Hypothesis"
      km="실제 수험 경험에 기반한 개인 맞춤형 학습 전략을 제공하면 수험생의 학습 방향에 대한 확신을 높일 수 있을 것으로 가정함"
      source={SRC.founder}>
      <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', rowGap: 0, borderTop: '1.5px solid var(--t)' }}>
        <div className="lab" style={{ padding: '22px 0' }}>핵심 원인 가설</div>
        <div style={{ fontSize: 26, fontWeight: 500, padding: '20px 0', lineHeight: 1.5 }}>
          시험이 임박한 Goethe B2 독학 수험생은 학습 계획 자체의 부재보다 <b className="g">해당 학습 계획이 자신의 상황에서 효과적일지 판단할 근거가 부족</b>하여 학습 전략 선택에 어려움을 겪음
        </div>
        <div className="lab g" style={{ padding: '22px 0', borderTop: '1px solid var(--d)' }}>핵심 솔루션 가설</div>
        <div style={{ fontSize: 26, fontWeight: 600, padding: '20px 24px', lineHeight: 1.5, background: 'var(--gl)', borderTop: '1px solid var(--d)' }}>
          실제 수험 사례와 추천 근거가 제공된 맞춤형 학습 계획은 일반적인 맞춤형 학습 계획보다 수험생의 학습 방향에 대한 확신을 높일 것이다.
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 80px 1fr', marginTop: 36, alignItems: 'start' }}>
        <div>
          <div className="lab">가설 채택 이유 · 앞선 탐색에서 확인한 것</div>
          <ul className="list" style={{ fontSize: 21, marginTop: 10 }}>
            <li>학습 자료만 제공해서는 학습 방향 결정의 어려움이 해소되지 않음 <span className="xs">H3-3</span></li>
            <li>AI가 만든 학습 계획에도 실제 효과에 대한 불확실성이 존재함 <span className="xs">H3-1</span></li>
            <li>실제 수험 경험으로 자신에게 맞는 방법을 판단하려는 니즈가 존재함 <span className="xs">H3-2</span></li>
          </ul>
        </div>
        <div style={{ display: 'grid', placeItems: 'center', height: '100%' }}><Arrow on /></div>
        <div style={{ borderLeft: '1px solid var(--d)', paddingLeft: 36 }}>
          <div className="lab g">기대 사용자 반응 · 검증에서 확인할 것</div>
          <ul className="list g" style={{ fontSize: 21, marginTop: 10 }}>
            <li>자신의 상황에 적용할 수 있는 학습 방법을 파악할 수 있음</li>
            <li>실제 수험 경험에 기반한 추천 전략을 신뢰할 수 있음</li>
            <li>남은 기간 동안 무엇을 공부할지 더 명확하게 판단할 수 있음</li>
          </ul>
        </div>
      </div>
    </Frame>
  )
}

import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { Frame, Tree, CHAPTERS, type FrameCtx, type TNode } from './frame'
import { META, SRC, USERS } from './config'

const base = import.meta.env.BASE_URL
type P = { ctx: FrameCtx }

function QR({ size }: { size: number }) {
  const [svg, setSvg] = useState('')
  useEffect(() => { QRCode.toString(META.productUrl, { type: 'svg', margin: 0, color: { dark: '#1d2220', light: '#ffffff' } }).then(setSvg) }, [])
  return <div style={{ width: size, height: size }} dangerouslySetInnerHTML={{ __html: svg }} />
}

/* 01 표지 */
export function Cover({ ctx }: P) {
  return (
    <div className="slide">
      <div style={{ position: 'absolute', left: 160, top: 300 }}>
        <div style={{ fontSize: 30, color: 'var(--g)', fontWeight: 600 }}>Goethe-Zertifikat B2 독학 플랫폼</div>
        <div style={{ fontSize: 150, fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 1.05, marginTop: 16 }}>machbar</div>
        <div style={{ fontSize: 48, fontWeight: 600, color: 'var(--t2)', marginTop: 22, letterSpacing: '-0.03em' }}>혼자서도 해낼 수 있으니까</div>
      </div>
      <div style={{ position: 'absolute', left: 160, bottom: 110, fontSize: 26, color: 'var(--t2)' }}>
        <b style={{ color: 'var(--t)' }}>{META.presenter}</b>&nbsp;&nbsp;·&nbsp;&nbsp;{META.round}
      </div>
      <div className="pg">{String(ctx.page).padStart(2, '0')} / {ctx.total}</div>
    </div>
  )
}

/* 02 목차 */
export function Contents({ ctx }: P) {
  return (
    <div className="slide">
      <h1 className="title" style={{ top: 120 }}>목차</h1>
      <div style={{ position: 'absolute', left: 140, right: 140, top: 290 }}>
        {CHAPTERS.map((c) => (
          <a key={c.id} href={`#${ctx.chapterStart[c.id] + 1}`} onClick={(e) => { e.preventDefault(); ctx.go(ctx.chapterStart[c.id]) }}
            style={{ display: 'grid', gridTemplateColumns: '110px 340px 1fr', alignItems: 'baseline', padding: '28px 0', borderTop: '1px solid var(--d)', textDecoration: 'none' }}>
            <span style={{ fontSize: 40, fontWeight: 700, color: 'var(--g)' }}>{String(c.id).padStart(2, '0')}</span>
            <span style={{ fontSize: 40, fontWeight: 700 }}>{c.en}</span>
            <span style={{ fontSize: 32, color: 'var(--t2)' }}>{c.ko}</span>
          </a>
        ))}
      </div>
      <div className="pg">{String(ctx.page).padStart(2, '0')} / {ctx.total}</div>
    </div>
  )
}

/* 03 피벗 */
export function Pivot({ ctx }: P) {
  return (
    <Frame ctx={ctx} chapter={1} title={<>GPT보다 먼저 쓸 이유를 만들기 어려워,<br />직접 겪고 있는 문제로 피벗함</>} source={SRC.round1}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px 1fr', alignItems: 'start' }}>
        <div>
          <div className="lab">Round 1 · 어디에 버리지?</div>
          <div className="mid" style={{ marginTop: 14 }}>분리배출 방법과 공식 출처 제공</div>
          <div style={{ marginTop: 34, fontSize: 30, lineHeight: 1.7 }}>
            <div>공식 출처가 있어 믿을 만하다는 반응</div>
            <div className="g" style={{ fontWeight: 700 }}>하지만 사진 찍어 GPT에 묻는 게 더 편하다는 반응</div>
          </div>
        </div>
        <div style={{ fontSize: 56, color: 'var(--t3)', textAlign: 'center', marginTop: 60 }}>→</div>
        <div>
          <div className="lab g">Round 2 · machbar</div>
          <div className="mid" style={{ marginTop: 14 }}>내가 지금 겪고 있는 문제</div>
          <div style={{ marginTop: 34, fontSize: 30, lineHeight: 1.7 }}>
            <div>정보를 찾는 데서 끝나지 않고</div>
            <div className="g" style={{ fontWeight: 700 }}>전략을 세우고 실제로 공부하는 데까지 이어지는 문제</div>
          </div>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, fontSize: 26, color: 'var(--t2)' }}>
        <span className="lab" style={{ marginRight: 24 }}>새 문제 선정 기준</span>직접 경험&nbsp;&nbsp;·&nbsp;&nbsp;AI 답변 이상의 기능&nbsp;&nbsp;·&nbsp;&nbsp;실제 행동까지 연결&nbsp;&nbsp;·&nbsp;&nbsp;계속 쓸 이유
      </div>
    </Frame>
  )
}

/* 04 시험 배경 */
export function Exam({ ctx }: P) {
  const lv = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
  return (
    <Frame ctx={ctx} chapter={1} title={<>Goethe B2 네 영역 중, 내가 준비하는<br />Lesen과 Hören에 집중함</>} source={SRC.official}>
      <div style={{ display: 'flex', gap: 14 }}>
        {lv.map((l) => (
          <div key={l} style={{ width: 110, padding: '14px 0', textAlign: 'center', fontSize: 30, fontWeight: 700, background: l === 'B2' ? 'var(--g)' : '#fff', color: l === 'B2' ? '#fff' : 'var(--t3)', border: l === 'B2' ? '2px solid var(--g)' : '2px solid var(--d)' }}>{l}</div>
        ))}
        <div style={{ alignSelf: 'center', marginLeft: 24, fontSize: 26, color: 'var(--t2)' }}>유럽 공통 언어 기준의 중급 상위 단계</div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', marginTop: 70 }}>
        {[['Lesen', '읽기', '65분 · 30문항', true], ['Hören', '듣기', '약 40분 · 30문항', true], ['Schreiben', '쓰기', '', false], ['Sprechen', '말하기', '', false]].map(([de, ko, info, on]) => (
          <div key={de as string} style={{ borderTop: `4px solid ${on ? 'var(--g)' : 'var(--d)'}`, paddingTop: 20, color: on ? 'var(--t)' : 'var(--t3)' }}>
            <div style={{ fontSize: 44, fontWeight: 700, color: on ? 'var(--g)' : 'var(--t3)' }}>{de}</div>
            <div style={{ fontSize: 28 }}>{ko}</div>
            {on && <div style={{ fontSize: 30, fontWeight: 600, marginTop: 14 }}>{info}</div>}
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 0, bottom: 0, fontSize: 28, color: 'var(--t2)' }}>영역마다 100점 중 60점 이상이면 합격</div>
    </Frame>
  )
}

/* 05 문제 발견 */
export function Problem({ ctx }: P) {
  const items = ['한국어로 된 B2 후기와 공부법이 거의 없음', '해외 후기는 여러 곳에 흩어져 있음', '모의고사를 다 풀고 나니 연습할 자료가 없음', '그래서 남은 기간에 무엇을 어떻게 할지 정하지 못함']
  return (
    <Frame ctx={ctx} chapter={1} title={<>혼자 준비하다 보니, 시험에 맞는 공부법과<br />자료를 구하는 데서 막힘</>} source={SRC.founder}>
      <div>
        {items.map((t, i) => (
          <div key={t} style={{ display: 'flex', gap: 30, alignItems: 'baseline', padding: '14px 0', fontSize: 32, fontWeight: i === 3 ? 700 : 500, color: i === 3 ? 'var(--g)' : 'var(--t)' }}>
            <span style={{ fontSize: 26, color: i === 3 ? 'var(--g)' : 'var(--t3)', fontWeight: 700 }} className="num">0{i + 1}</span>{t}
          </div>
        ))}
      </div>
      <div className="band" style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
        <span className="lab g">문제 정의</span>
        시험이 임박한 Goethe B2 독학 수험생은 무엇을 어떻게 공부해야 할지 판단하기 어려움
      </div>
    </Frame>
  )
}

/* 06 이슈 트리 */
export function IssueTree({ ctx }: P) {
  const nodes: TNode[] = [
    { id: 'R', x: 0, y: 190, w: 360, h: 180, kind: 'root', title: '왜 무엇을 어떻게 공부할지 정하기 어려운가?' },
    { id: 'H1', x: 470, y: 0, w: 400, h: 120, kind: 'muted', title: 'As-is', small: '현재 상태를 모름' },
    { id: 'H2', x: 470, y: 220, w: 400, h: 120, kind: 'muted', title: 'To-be', small: '목표 시험을 모름' },
    { id: 'H3', x: 470, y: 440, w: 400, h: 120, kind: 'path', title: 'How', small: '도달 방법을 모름' },
    { id: 'C1', x: 980, y: 300, w: 660, h: 76, kind: 'muted', title: '공부법을 찾기 어려움' },
    { id: 'C2', x: 980, y: 392, w: 660, h: 136, kind: 'core', title: '어떤 공부법이 나에게 맞는지 판단하기 어려움', small: '핵심 원인' },
    { id: 'C3', x: 980, y: 544, w: 660, h: 76, kind: 'muted', title: '연습 자료를 구하기 어려움' },
  ]
  return (
    <Frame ctx={ctx} chapter={2} title={<>필요한 정보를 셋으로 나누고,<br />‘어떻게’에 대한 정보 부족을 먼저 파고듦</>} source={SRC.founder}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: -40, height: 620 }}>
        <Tree nodes={nodes} edges={[['R', 'H1', false], ['R', 'H2', false], ['R', 'H3', true], ['H3', 'C1', false], ['H3', 'C3', false], ['H3', 'C2', true]]} />
      </div>
    </Frame>
  )
}

/* 07 가설 선택 1 */
export function Select1({ ctx }: P) {
  const rows = [
    ['As-is · 현재 상태', '모의고사를 봐서 약점은 이미 어느 정도 앎', '보류', false],
    ['To-be · 목표 시험', '시험 구성과 합격 기준은 공식 자료로 확인 가능', '보류', false],
    ['How · 도달 방법', '그래도 무엇을 어떤 순서로 할지 정하지 못함', '채택', true],
  ] as const
  return (
    <Frame ctx={ctx} chapter={2} title={<>현재 상태와 시험 구조를 알아도 방향이 안 잡혀,<br />‘어떻게’를 핵심으로 택함</>} source={SRC.founder}>
      <div className="rows">
        {rows.map(([h, e, v, on]) => (
          <div key={h} style={{ gridTemplateColumns: '400px 1fr 140px', padding: '40px 0' }}>
            <span className="mid" style={{ color: on ? 'var(--g)' : 'var(--t3)' }}>{h}</span>
            <span style={{ fontSize: 30, color: on ? 'var(--t)' : 'var(--t2)' }}>{e}</span>
            <span style={{ fontSize: 34, fontWeight: 700, textAlign: 'right', color: on ? 'var(--g)' : 'var(--t3)' }}>{v}</span>
          </div>
        ))}
      </div>
    </Frame>
  )
}

/* 08 가설 선택 2 */
export function Select2({ ctx }: P) {
  const cols = [
    ['모의고사 10회분을 무료로 준다면?', '그래도 어떤 순서로 공부할지 막막할 것 같다', '보조 원인', false],
    ['GPT가 14일 계획을 짜 준다면?', '그 계획이 합격에 도움이 될지 믿기 어렵다', '보조 원인', false],
    ['합격 후기를 찾아보는 이유는?', '실제 합격자들의 공부 방법을 알고 싶어서', '핵심 원인', true],
  ] as const
  return (
    <Frame ctx={ctx} chapter={2} title={<>자료나 AI 계획보다 실제 합격자의 방법을 원해,<br />‘판단 근거 부족’을 핵심 원인으로 정함</>} source={SRC.founder}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 60, height: '100%' }}>
        {cols.map(([q, a, v, on]) => (
          <div key={q} style={{ display: 'flex', flexDirection: 'column', borderTop: `4px solid ${on ? 'var(--g)' : 'var(--d)'}`, paddingTop: 26 }}>
            <div style={{ fontSize: 26, color: 'var(--t2)' }}>{q}</div>
            <div className="q" style={{ fontSize: 36, fontWeight: 700, lineHeight: 1.45, marginTop: 28, color: on ? 'var(--g)' : 'var(--t)' }}>{a}</div>
            <div style={{ marginTop: 'auto', fontSize: 30, fontWeight: 700, color: on ? 'var(--g)' : 'var(--t3)' }}>{v}</div>
          </div>
        ))}
      </div>
    </Frame>
  )
}

/* 09 솔루션 트리 */
export function SolutionTree({ ctx }: P) {
  const nodes: TNode[] = [
    { id: 'R', x: 0, y: 200, w: 340, h: 170, kind: 'root', title: '맞는 공부법인지 판단할 근거를 어디서 얻나?' },
    { id: 'S1', x: 450, y: 0, w: 420, h: 120, kind: 'muted', title: '전문가 지식', small: '꾸준히 받기엔 비용과 시간' },
    { id: 'S2', x: 450, y: 225, w: 420, h: 120, kind: 'path', title: '다른 수험생의 실제 경험' },
    { id: 'S3', x: 450, y: 450, w: 420, h: 120, kind: 'muted', title: '나의 학습 경험', small: '쌓이기엔 남은 시간이 부족' },
    { id: 'A', x: 980, y: 130, w: 400, h: 110, kind: 'muted', title: '후기만 모아 보여 주기', small: '비교와 결정은 여전히 내 몫' },
    { id: 'B', x: 980, y: 330, w: 400, h: 110, kind: 'core', title: '내 상황에 맞춘 전략 제안' },
    { id: 'M', x: 1460, y: 330, w: 180, h: 110, kind: 'core', title: 'machbar' },
  ]
  return (
    <Frame ctx={ctx} chapter={2} title={<>다른 수험생의 실제 경험을 내 상황에 맞는<br />전략으로 바꿔 주는 방식을 택함</>} source={SRC.founder}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: -40, height: 620 }}>
        <Tree nodes={nodes} edges={[['R', 'S1', false], ['R', 'S3', false], ['R', 'S2', true], ['S2', 'A', false], ['S2', 'B', true], ['B', 'M', true]]} />
      </div>
    </Frame>
  )
}

/* 10 핵심 가설 */
export function Hypothesis({ ctx }: P) {
  return (
    <Frame ctx={ctx} chapter={2} title={<>실제 사례와 추천 근거가 붙은 계획이<br />학습 방향에 대한 확신을 높일 것이라 가정함</>} source={SRC.founder}>
      <div className="lab g">핵심 가설</div>
      <div style={{ fontSize: 38, fontWeight: 700, lineHeight: 1.5, marginTop: 14, letterSpacing: '-0.03em' }}>
        실제 수험 사례와 추천 근거가 제공된 맞춤형 학습 계획은 일반적인 맞춤형 학습 계획보다 수험생의 학습 방향에 대한 확신을 높일 것이다.
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
        <div className="lab">기대하는 사용자 반응</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 40, marginTop: 14, fontSize: 30, fontWeight: 600 }}>
          <span>내게 맞는 방법을 알 수 있다</span><span>추천을 믿을 수 있다</span><span>오늘 할 공부가 분명해진다</span>
        </div>
      </div>
    </Frame>
  )
}

/* 11 기능 설계 */
export function Design({ ctx }: P) {
  const rows = [
    ['내게 맞는 공부법을 모름', '맞춤 학습 계획과 합격자 사례 근거', true],
    ['한국어 후기가 적음', '국내외 후기 26건 모음', false],
    ['해외 후기가 흩어져 있음', '같은 기준으로 정리한 한국어 요약', false],
    ['연습 자료가 부족함', 'Lesen·Hören 유형별 연습 60문항', false],
    ['푼 결과를 다음 공부에 못 씀', '오답노트와 기록에 맞춘 계획 조정', false],
  ] as const
  return (
    <Frame ctx={ctx} chapter={3} title={<>핵심 원인에는 맞춤 전략을,<br />나머지 어려움에는 보조 기능을 연결함</>} source={SRC.product}>
      <div className="rows">
        {rows.map(([p, f, on]) => (
          <div key={p} style={{ gridTemplateColumns: '560px 80px 1fr', padding: on ? '26px 24px' : '22px 24px', background: on ? 'var(--gl)' : 'transparent' }}>
            <span style={{ fontSize: 30, color: on ? 'var(--t)' : 'var(--t2)', fontWeight: on ? 700 : 500 }}>{p}</span>
            <span style={{ fontSize: 30, color: 'var(--t3)' }}>→</span>
            <span style={{ fontSize: on ? 34 : 30, fontWeight: 700, color: on ? 'var(--g)' : 'var(--t)' }}>{f}{on && <span style={{ fontSize: 22, marginLeft: 18, color: 'var(--g)' }}>핵심 기능</span>}</span>
          </div>
        ))}
      </div>
    </Frame>
  )
}

/* 12 사용 흐름 */
export function Flow({ ctx }: P) {
  const steps = [['상황 입력', 'p-onboarding', '0% 0%'], ['합격 후기 확인', 'p-evidence', '0% 0%'], ['오늘의 전략', 'p-today-howto', '0% 70%'], ['문제 풀기', 'p-lesen', '0% 0%'], ['오답 기록', 'p-review', '0% 0%']]
  return (
    <Frame ctx={ctx} chapter={3} title={<>상황 입력부터 공부와 기록까지<br />한 곳에서 이어지도록 설계함</>} source={SRC.product}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 28 }}>
        {steps.map(([t, img, pos], i) => (
          <div key={t}>
            <div style={{ fontSize: 28, fontWeight: 700, color: i === 2 ? 'var(--g)' : 'var(--t)' }}><span className="num" style={{ color: 'var(--t3)', marginRight: 10 }}>{i + 1}</span>{t}</div>
            <div style={{ height: 300, overflow: 'hidden', border: `2px solid ${i === 2 ? 'var(--g)' : 'var(--d)'}`, marginTop: 16 }}>
              <img src={`${base}shots/${img}.png`} alt={t} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos }} />
            </div>
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 0, bottom: 0, fontSize: 28, color: 'var(--t2)' }}>
        매번 상황을 설명하고 자료를 따로 찾지 않아도, <b className="g">같은 사이트에서 매일 이어서 공부</b>할 수 있게 함
      </div>
    </Frame>
  )
}

/* 13 구현 1 */
export function Impl1({ ctx }: P) {
  return (
    <Frame ctx={ctx} chapter={3} title={<>할 일마다 합격자들의 실제 공부법을<br />근거로 함께 보여 줌</>} source={SRC.product}>
      <div style={{ display: 'grid', gridTemplateColumns: '1120px 1fr', gap: 70 }}>
        <img className="shot" src={`${base}shots/p-today-howto.png`} alt="오늘의 할 일과 합격자 사례" style={{ width: 1040 }} />
        <div>
          <div style={{ fontSize: 30, lineHeight: 1.6 }}>
            <div style={{ fontWeight: 700 }}>지금 할 것 하나</div>
            <div className="sub" style={{ fontSize: 26 }}>내 시험일과 공부 시간으로 정함</div>
            <div style={{ fontWeight: 700, marginTop: 30 }} className="g">합격자들은 이렇게 했어요</div>
            <div className="sub" style={{ fontSize: 26 }}>실제 후기 문장과 원문 링크</div>
          </div>
          <div style={{ marginTop: 50 }}><QR size={170} /></div>
          <a href={META.productUrl} target="_blank" rel="noreferrer" style={{ display: 'block', marginTop: 14, fontSize: 22, color: 'var(--g)', fontWeight: 600 }}>{META.productUrlShort}</a>
        </div>
      </div>
    </Frame>
  )
}

/* 14 구현 2 */
export function Impl2({ ctx }: P) {
  return (
    <Frame ctx={ctx} chapter={3} title={<>문제를 풀면 정답 근거와 틀린 이유가 바로 보이고,<br />다음 계획에 반영됨</>} source={<>{SRC.product} · 연습문제는 공식 시험 형식을 참고한 자체 제작 문항</>}>
      <div style={{ display: 'grid', gridTemplateColumns: '1120px 1fr', gap: 70 }}>
        <div style={{ height: 560, overflow: 'hidden', border: '1px solid var(--d)' }}>
          <img src={`${base}shots/p-lesen-result.png`} alt="채점 화면" style={{ width: '100%', display: 'block' }} />
        </div>
        <div style={{ fontSize: 30, lineHeight: 1.6 }}>
          <div style={{ fontWeight: 700 }}>정답 근거 문장 표시</div>
          <div className="sub" style={{ fontSize: 26 }}>지문 속 근거에 형광 표시</div>
          <div style={{ fontWeight: 700, marginTop: 30 }}>틀린 이유 기록</div>
          <div className="sub" style={{ fontSize: 26 }}>어휘 부족, 바꿔 말한 표현 놓침 등</div>
          <div style={{ fontWeight: 700, marginTop: 30 }} className="g">다음 계획에 반영</div>
          <div className="sub" style={{ fontSize: 26 }}>가장 많이 틀린 이유에 맞춰 할 일 조정</div>
        </div>
      </div>
    </Frame>
  )
}

/* 15 검증 설계 */
export function Validation({ ctx }: P) {
  return (
    <Frame ctx={ctx} chapter={4} title={<>서로 다르게 준비한 응시 경험자 두 명에게<br />직접 써 보게 함</>} source={SRC.interview}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80 }}>
        {(['A', 'B'] as const).map((k) => (
          <div key={k} style={{ borderTop: '4px solid var(--g)', paddingTop: 24 }}>
            <div className="lab g">User {k}</div>
            <div style={{ fontSize: 56, fontWeight: 800, marginTop: 6 }}>{USERS[k].name}</div>
            <div style={{ fontSize: 32, fontWeight: 600, marginTop: 6 }}>Goethe B2 응시 경험 · {USERS[k].type}</div>
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, fontSize: 30 }}>
        <span className="lab" style={{ marginRight: 24 }}>방법</span>대면 인터뷰 후 machbar를 직접 사용하고, 학습 방향에 도움이 되는지 물음
      </div>
    </Frame>
  )
}

/* 16 실제 목소리 */
export function Voice({ ctx }: P) {
  const v = [
    { k: 'A' as const, before: '공부법과 자료를 혼자 찾기 번거로워 학원을 다녔지만, 비용과 이동이 부담됐어요.', after: '실제 합격 수기를 바탕으로 구성되어 있다는 점에서 믿을 만하다고 생각했어요.', extra: '다만 모의고사가 실제 괴테 시험과 비슷할지는 조금 우려돼요.' },
    { k: 'B' as const, before: '시간이 없어 교재 한 권으로 독학했고, 괴테 시험은 공부할 경로가 많지 않았어요.', after: '공부 방향성을 잡기에 좋은 것 같아요. 이런 서비스가 있었다면 좀 더 계획적으로 공부할 수 있었을 것 같아요.', extra: '' },
  ]
  return (
    <Frame ctx={ctx} chapter={4} title={<>두 사람 모두 실제 합격 경험을 바탕으로 한<br />전략에 긍정적으로 반응함</>} source={SRC.interview}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 90 }}>
        {v.map((u) => (
          <div key={u.k}>
            <div style={{ fontSize: 26, fontWeight: 700 }}>{USERS[u.k].name}<span className="muted" style={{ fontWeight: 500, marginLeft: 14 }}>{USERS[u.k].type}</span></div>
            <div className="sub" style={{ fontSize: 26, marginTop: 18, lineHeight: 1.6 }}>{u.before}</div>
            <div className="q g" style={{ fontSize: 36, fontWeight: 700, lineHeight: 1.45, marginTop: 34 }}>{u.after}</div>
            {u.extra && <div className="q" style={{ fontSize: 26, color: 'var(--t2)', marginTop: 26 }}>{u.extra}</div>}
          </div>
        ))}
      </div>
    </Frame>
  )
}

/* 17 예상과 실제 */
export function Compare({ ctx }: P) {
  const rows = [
    ['시험용 공부 정보 찾기가 어렵다', '학원형, 독학형 모두 같은 어려움', '확인', false],
    ['실제 경험 기반 전략은 믿을 만하다', '합격 수기 기반이라 믿을 만하다', '확인', false],
    ['무엇을 공부할지 분명해진다', '방향성을 잡기 좋고 더 계획적으로 공부했을 것', '확인', false],
    ['연습 자료로 바로 공부할 수 있다', '모의고사가 실제 시험과 비슷할지 우려', '새 발견', true],
  ] as const
  return (
    <Frame ctx={ctx} chapter={4} title={<>전략에 대한 신뢰는 확인했고,<br />연습문제의 시험 적합성이라는 새 과제를 발견함</>} source={SRC.interview}>
      <div style={{ display: 'grid', gridTemplateColumns: '640px 1fr 160px', fontSize: 22, color: 'var(--t3)', fontWeight: 600, paddingBottom: 12 }}>
        <span>예상</span><span>실제 반응</span><span style={{ textAlign: 'right' }}>판단</span>
      </div>
      <div className="rows">
        {rows.map(([e, a, j, on]) => (
          <div key={e} style={{ gridTemplateColumns: '640px 1fr 160px' }}>
            <span style={{ fontSize: 28, color: 'var(--t2)' }}>{e}</span>
            <span style={{ fontSize: 29, fontWeight: 600 }}>{a}</span>
            <span style={{ fontSize: 30, fontWeight: 700, textAlign: 'right', color: on ? 'var(--g)' : 'var(--t)' }}>{j}</span>
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 0, bottom: 0, fontSize: 26, color: 'var(--t2)' }}>핵심 가설을 부분적으로 지지하는 정성적 반응을 확인함</div>
    </Frame>
  )
}

/* 18 다음 라운드 */
export function Next({ ctx }: P) {
  return (
    <Frame ctx={ctx} chapter={5} title={<>다음 라운드는 연습문제가 실제 시험과<br />얼마나 같은지에 집중함</>} source={SRC.interview}>
      <div style={{ fontSize: 44, fontWeight: 700, lineHeight: 1.45, letterSpacing: '-0.035em' }}>
        무엇을 공부할지에 대한 믿음과<br /><span className="g">무엇으로 공부할지에 대한 믿음은 다름</span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
        <div className="lab g">Round 3 · 학습 콘텐츠의 시험 적합성 강화</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 40, marginTop: 16, fontSize: 30, fontWeight: 600 }}>
          <span>공식 유형과 문항 구조 비교</span><span>실제 시험과 같은 풀이 환경</span><span>응시 경험자의 문제 평가</span>
        </div>
      </div>
    </Frame>
  )
}

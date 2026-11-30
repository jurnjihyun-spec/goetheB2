import { useEffect, useState, type ReactNode } from 'react'
import QRCode from 'qrcode'
import { Frame, Tree, Img, CHAPTERS, SERVICE_URL, type Ctx } from './frame'
import type { SlideDef } from './App'

const META = { presenter: 'BIT 39기 전지현', round: 'BIT AIP02 · Round 3' }

/* ───────── 01 Cover ───────── */
function Cover({ ctx }: { ctx: Ctx }) {
  return (
    <div className="slide">
      <div style={{ position: 'absolute', left: 120, top: 120, fontSize: 20, fontWeight: 700, color: 'var(--p)' }}>{META.round}</div>
      <div style={{ position: 'absolute', left: 120, top: 300 }}>
        <div style={{ fontSize: 84, fontWeight: 800, letterSpacing: '-0.05em', color: 'var(--p)', lineHeight: 1 }}>machbar.</div>
        <div style={{ fontSize: 34, fontWeight: 600, marginTop: 34, lineHeight: 1.45, maxWidth: 820 }}>실제 시험에 가까운 독일어 B2 독학 환경을 만들기 위한<br />학습 콘텐츠 고도화</div>
        <div style={{ fontSize: 22, color: 'var(--t2)', marginTop: 40 }}>{META.presenter}</div>
      </div>
      <div style={{ position: 'absolute', left: 1180, top: 300, width: 620 }}>
        <div className="lab" style={{ marginBottom: 14 }}>Contents</div>
        {CHAPTERS.map((c) => (
          <button key={c.id} onClick={() => ctx.go(ctx.chapterStart[c.id])} style={{ all: 'unset', cursor: 'pointer', display: 'grid', gridTemplateColumns: '64px 1fr', alignItems: 'baseline', width: '100%', padding: '15px 0', borderTop: '1px solid var(--b)' }}>
            <span style={{ fontSize: 22, fontWeight: 700, color: 'var(--p)' }}>0{c.id}</span>
            <span><span style={{ fontSize: 26, fontWeight: 700 }}>{c.en}</span><span style={{ fontSize: 21, color: 'var(--t2)', marginLeft: 14 }}>{c.ko}</span></span>
          </button>
        ))}
        <div style={{ borderTop: '1px solid var(--b)' }} />
      </div>
      <a href={SERVICE_URL} target="_blank" rel="noreferrer" style={{ position: 'absolute', left: 120, bottom: 70, fontSize: 18, color: 'var(--t2)', textDecoration: 'none' }}>서비스 {SERVICE_URL.replace('https://', '')}</a>
    </div>
  )
}

/* ───────── 02 Problem Discovery ───────── */
function Col({ label, children, style }: { label: ReactNode; children: ReactNode; style?: React.CSSProperties }) {
  return (
    <div style={style}>
      <div className="lab" style={{ marginBottom: 14 }}>{label}</div>
      {children}
    </div>
  )
}
function Problem({ ctx }: { ctx: Ctx }) {
  const arrow = <div style={{ alignSelf: 'center', fontSize: 34, color: 'var(--t3)', textAlign: 'center' }}>→</div>
  return (
    <Frame ctx={ctx} chapter={1} km={<>개인 맞춤형 학습 전략에는 긍정적이었지만,<br />자체 제작 모의고사의 실제 시험 적합성에 대한 우려가 남음</>}
      foot="Round 2 IDI는 대면 인터뷰 응답을 정리한 문장. 기응시자: Goethe B2 시험을 이미 응시한 사용자.">
      <div style={{ display: 'grid', gridTemplateColumns: '500px 60px 540px 60px 1fr', height: 360, fontSize: 26 }}>
        <Col label="Round 2 · 문제와 해결">
          <div className="small muted">문제</div>
          <div style={{ fontSize: 24, fontWeight: 600, marginBottom: 18 }}>시험을 앞두고 무엇을 어떻게 공부할지 판단하기 어려움</div>
          <div className="small muted">해결</div>
          <div style={{ fontSize: 23 }}>실제 수험 경험 기반 개인 맞춤형 학습 전략<br />학습 자료 및 자체 제작 모의고사 제공</div>
        </Col>
        {arrow}
        <Col label="Round 2 사용자 IDI · User A · 김00 / B2 기응시자">
          <div className="small muted q" style={{ marginBottom: 16 }}>실제 합격 수기를 바탕으로 구성되어 있다는 점에서 믿을 만하다고 생각했어요.</div>
          <div style={{ fontSize: 25, fontWeight: 600, lineHeight: 1.45 }}><span className="q"><span className="hl">다만 제공되는 모의고사가 실제 괴테 시험과 비슷하게 구성되어 있을지는 조금 우려돼요.</span></span></div>
        </Col>
        {arrow}
        <Col label="Round 3 추가 IDI · User A · 김00">
          <div className="small muted">질문</div>
          <div className="q" style={{ fontSize: 23, marginBottom: 16 }}>단어 수준 어떤 것 같냐</div>
          <div className="small muted">응답 (원문)</div>
          <div style={{ fontSize: 25, fontWeight: 600, lineHeight: 1.45 }}><span className="q"><span className="hl">단어 수준이 조금 쉬운 것 같음. paraphrasing이나 낚시용 어휘가 필요할 듯??</span></span></div>
        </Col>
      </div>

      <div style={{ position: 'absolute', left: 0, right: 0, top: 380, display: 'grid', gridTemplateColumns: '220px 1fr 1fr', gap: 40, alignItems: 'center', background: 'var(--n)', padding: '22px 28px' }}>
        <div className="b" style={{ fontSize: 22 }}>Goethe-Zertifikat B2</div>
        <div>
          <div className="xs muted" style={{ marginBottom: 8 }}>유럽 공통 언어 기준 CEFR 6단계</div>
          <div style={{ display: 'flex', gap: 6 }}>
            {['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map((l) => <div key={l} style={{ flex: 1, textAlign: 'center', padding: '8px 0', fontWeight: 700, fontSize: 20, background: l === 'B2' ? 'var(--p)' : '#fff', color: l === 'B2' ? '#fff' : 'var(--t2)', border: '1px solid var(--b)' }}>{l}</div>)}
          </div>
        </div>
        <div>
          <div className="xs muted" style={{ marginBottom: 8 }}>시험 영역 · machbar 개선 대상은 읽기·듣기</div>
          <div style={{ display: 'flex', gap: 6 }}>
            {[['Lesen', '읽기', 1], ['Hören', '듣기', 1], ['Schreiben', '쓰기', 0], ['Sprechen', '말하기', 0]].map(([d, k, on]) => <div key={d as string} style={{ flex: 1, textAlign: 'center', padding: '6px 0', fontSize: 19, fontWeight: 700, background: on ? 'var(--pl)' : '#fff', color: on ? 'var(--p)' : 'var(--t3)', border: `1px solid ${on ? 'var(--p)' : 'var(--b)'}` }}>{d}<div style={{ fontSize: 15, fontWeight: 500 }}>{k}</div></div>)}
          </div>
        </div>
      </div>
      <div className="conclusion"><span className="arrow">→</span>학습 전략에 대한 신뢰와 실제 학습 콘텐츠에 대한 신뢰는 별개의 문제임</div>
    </Frame>
  )
}

/* ───────── 03 Issue Tree ───────── */
function IssueTree({ ctx }: { ctx: Ctx }) {
  const B = (id: string, y: number, title: string, small: string, on = false) => ({ id, x: 420, y, w: 380, h: 112, kind: on ? 'on' as const : 'dim' as const, title, small })
  const L = (id: string, y: number, title: string, on = false) => ({ id, x: 900, y, w: 520, h: 54, kind: on ? 'fill' as const : '' as const, title })
  const nodes = [
    { id: 'r', x: 0, y: 226, w: 330, h: 130, kind: 'root' as const, title: <>왜 machbar 모의고사를 실제 시험 대비 자료로 신뢰하기 어려운가?</> },
    B('A', 33, 'A. 평가 콘텐츠의 적합성', '시험이 평가하는 콘텐츠 자체', true),
    B('B', 235, 'B. 응시 환경의 유사성', '콘텐츠를 응시하는 환경'),
    B('C', 437, 'C. 문항 품질 검증 근거', '적절성을 판단하는 근거'),
    L('a1', 0, 'A-1 어휘 및 문장 난이도', true), L('a2', 62, 'A-2 지문↔정답 선지의 의미 대응 · Paraphrasing', true), L('a3', 124, 'A-3 오답 선지 설계', true),
    L('b1', 202, 'B-1 CBT 인터페이스'), L('b2', 264, 'B-2 시험 시간 및 응답 방식'), L('b3', 326, 'B-3 듣기 재생 환경'),
    L('c1', 404, 'C-1 공식 언어 능력·시험 기준 참고'), L('c2', 466, 'C-2 제작 과정과 분리된 검토'), L('c3', 528, 'C-3 전문가 또는 시험 경험자 평가'),
  ]
  const edges: [string, string, boolean?][] = [['r', 'A', true], ['r', 'B'], ['r', 'C'], ['A', 'a1', true], ['A', 'a2', true], ['A', 'a3', true], ['B', 'b1'], ['B', 'b2'], ['B', 'b3'], ['C', 'c1'], ['C', 'c2'], ['C', 'c3']]
  const V = (y: number, h: number, el: ReactNode) => <div style={{ position: 'absolute', left: 1460, top: y, height: h, width: 268, display: 'flex', alignItems: 'center' }}>{el}</div>
  return (
    <Frame ctx={ctx} chapter={1} km={<>시험 적합성 우려를 콘텐츠 · 응시 환경 · 검증 근거로 나누고,<br />사용자 IDI를 근거로 평가 콘텐츠(A)에 집중함</>}
      foot="Issue Tree는 사용자 피드백과 기존 문항 분석을 바탕으로 구성한 원인 가설. 모든 세부 원인을 사용자에게서 직접 확인한 것은 아님.">
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 650 }}>
        <Tree nodes={nodes} edges={edges} />
        {V(0, 178, <div><span className="tag p">핵심 개선 대상</span><div className="xs muted" style={{ marginTop: 8 }}>IDI가 직접 지적한 영역</div></div>)}
        {V(202, 178, <div><span className="tag pl">보조 개선</span></div>)}
        {V(404, 178, <div><span className="tag pl">보조 개선</span><div className="xs muted" style={{ marginTop: 8 }}>C-1·C-2는 v1에서 수행</div></div>)}
      </div>
      <div className="conclusion" style={{ fontSize: 24 }}><span className="arrow">→</span>B2 응시자가 어휘 수준 · Paraphrasing · 낚시용 어휘를 직접 언급해, 체감 난이도와 가장 가까운 문항 콘텐츠를 먼저 개선함</div>
    </Frame>
  )
}

/* ───────── 04 Solution Tree ───────── */
function Solution({ ctx }: { ctx: Ctx }) {
  const rows = [
    { k: 'A', name: '전문가 중심 제작·검토', how: '독일어 강사·시험 전문가가 문항을 제작하고 검토', pro: '전문적인 출제 경험과 판단 활용', con: '섭외·검토 시간, 비용, 제한된 프로젝트 기간', v: '우선순위 낮춤' },
    { k: 'B', name: '시험 데이터 기반 패턴 학습', how: '실제 시험 자료를 분석해 문항 생성에 활용', pro: '실제 문항 특성을 직접 참고', con: '공개된 공식 자료가 모델테스트 몇 세트로 제한, 학습용 자료 확보 어려움', v: '우선순위 낮춤' },
    { k: 'C', name: '공식 기준 + 사용자 피드백 기반 개선', how: 'CEFR·Goethe 공식 안내·예시 문항과 응시자 IDI로 제작 기준을 세우고, AI로 재작성한 뒤 분리된 AI 검토', pro: '현재 환경에서 실행 가능, 기준이 구체적, 반복 수정 가능', con: '전문가 검증을 대신하지는 못함', v: '선정', on: true },
  ]
  return (
    <Frame ctx={ctx} chapter={2} km={<>전문가 활용과 시험 데이터 학습의 현실적 제약을 고려해,<br />공식 기준과 사용자 피드백에 기반한 AI 문항 개선을 우선 추진함</>}>
      <div style={{ fontSize: 28, marginBottom: 34 }}><span className="lab">Root question</span>&nbsp;&nbsp;<b>제한된 시간과 비용 안에서 어떻게 문항의 시험 적합성을 높일 수 있는가?</b></div>
      <table className="t lg">
        <thead><tr><th style={{ width: 300 }}>대안</th><th>방법</th><th style={{ width: 300 }}>장점</th><th style={{ width: 360 }}>제약</th><th style={{ width: 170 }}>판단</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.k} className={r.on ? 'on' : ''}>
              <td className="b">{r.k}. {r.name}</td>
              <td>{r.how}</td>
              <td>{r.pro}</td>
              <td className={r.on ? '' : 'muted'}>{r.con}</td>
              <td>{r.on ? <span className="tag p">{r.v}</span> : <span className="tag">{r.v}</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="conclusion" style={{ fontSize: 24 }}><span className="arrow">→</span>전문가·시험 데이터의 가치를 부정한 것이 아니라, 지금 조건에서 실행 가능한 방안을 먼저 선택함</div>
    </Frame>
  )
}

/* ───────── 05 Hypothesis & Criteria ───────── */
function Hypothesis({ ctx }: { ctx: Ctx }) {
  const src = [
    { t: 'CEFR Companion Volume (2020)', s: '유럽평의회 공식 언어 능력 기준', items: ['일반 주제 전반의 폭넓은 어휘', '구체적·추상적 주제의 복잡한 글 이해', '입장·논증이 있는 텍스트 이해'] },
    { t: 'Goethe-Institut B2 공식 안내', s: '시험 구성 · 공식 모델테스트', items: ['Lesen: 주요 정보·세부·의견 파악', 'Hören: 인터뷰·강연·토론 이해', '영역별 Teil 구성과 응시 방식'] },
    { t: '사용자 IDI + 기존 문항 분석', s: 'User A 응답 · 세트 A 진단', items: ['“단어 수준이 조금 쉬운 것 같음”', '“paraphrasing이나 낚시용 어휘”', '정답이 가장 긴 선택지인 문항 다수'] },
  ]
  const crit = ['B2 지향 어휘와 복합적인 문장 구조', '지문 표현을 바꿔 쓰는 정답 선지', '지문 내용을 쓰되 일부 의미를 바꾼 오답 선지', '정답 선지 길이로 추측하기 어렵게']
  return (
    <Frame ctx={ctx} chapter={2} km="공식 언어 능력 기준과 실제 응시자 피드백을 결합해 문항 개선 기준을 설정함"
      foot="출처: CEFR Companion Volume (Council of Europe, 2020), Goethe-Institut Goethe-Zertifikat B2 시험 안내·연습 자료. 공식 문서는 언어 능력과 평가 목표의 근거이며, 정답 길이·오답 설계 같은 구체 기준은 IDI와 기존 문항 분석으로 설정함.">
      <div style={{ borderLeft: '6px solid var(--p)', background: 'var(--pl)', padding: '18px 26px', marginBottom: 30 }}>
        <div className="lab p" style={{ marginBottom: 4 }}>Round 3 핵심 가설</div>
        <div style={{ fontSize: 26, fontWeight: 600, lineHeight: 1.45 }}>Goethe B2의 언어 능력·평가 기준과 실제 응시 경험자의 피드백을 바탕으로 <b className="p">어휘 수준과 선지 설계를 개선</b>하면, 수험생이 자체 제작 모의고사를 <b className="p">실제 시험에 더 적합한 학습 자료로 인식</b>할 것이다.</div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 50px 560px', gap: 24 }}>
        {src.map((c) => (
          <div key={c.t} style={{ borderTop: '2px solid var(--t)', paddingTop: 12 }}>
            <div style={{ fontSize: 23, fontWeight: 700 }}>{c.t}</div>
            <div className="xs muted" style={{ marginBottom: 10 }}>{c.s}</div>
            {c.items.map((i) => <div key={i} style={{ fontSize: 23, padding: '8px 0' }}>{i}</div>)}
          </div>
        ))}
        <div style={{ alignSelf: 'center', fontSize: 36, color: 'var(--p)', textAlign: 'center' }}>→</div>
        <div style={{ borderTop: '2px solid var(--p)', paddingTop: 12 }}>
          <div style={{ fontSize: 23, fontWeight: 700, color: 'var(--p)', marginBottom: 10 }}>문항 제작 기준</div>
          {crit.map((c, i) => <div key={c} style={{ fontSize: 24, padding: '11px 0', borderBottom: '1px solid var(--b)' }}><b className="p num">{i + 1}</b>&nbsp;&nbsp;{c}</div>)}
        </div>
      </div>
      <div className="conclusion" style={{ fontSize: 23, fontWeight: 600 }}><span className="arrow">→</span>검증 방향: B2 응시 경험자가 개선된 어휘와 정답·오답 선지를 실제 시험에 가깝다고 인식하는지 확인</div>
    </Frame>
  )
}

/* ───────── 06 v1 Overview ───────── */
function Overview({ ctx }: { ctx: Ctx }) {
  const rows = [
    ['문항 콘텐츠', 'Lesen·Hören 60문항 새로 작성', '어휘 수준과 문항 특성', true],
    ['문항 검토', '제작 맥락과 분리된 AI 검토, 지적 27건 반영', '제작 문항의 품질 점검', true],
    ['해설', '근거 문장, 한국어 뜻, 표현 대응, 함정 유형, 핵심 어휘', '정오답 이유와 표현 학습', false],
    ['CBT 환경', '남은 시간, 문항 번호판, 미응답 표시, 제출 확인, 자동 제출', '실전 응시 환경', false],
    ['듣기 환경', '화자별 음성, 안내 → 읽기 → 재생 → 답 확인 흐름', '실전형 듣기 연습', false],
    ['단어장', '문항 속 어휘 저장, 플래시카드', '부족한 어휘 반복 학습', false],
  ] as const
  return (
    <Frame ctx={ctx} chapter={3} km="문항의 시험 적합성을 중심으로, 해설과 응시 환경을 함께 고도화함 (Round 3 v1)"
      foot="* 문항 제작 맥락과 분리된 AI 검토 에이전트 2개(Lesen·Hören)의 Teil별 검토. 전문가 검토가 아님.">
      <div style={{ display: 'grid', gridTemplateColumns: '360px 1fr', gap: 70 }}>
        <div>
          {[['60', '문항', '신규 제작'], ['9', '개 Teil', 'Lesen 1–5 · Hören 1–4'], ['27', '건*', '별도 AI 검토 지적 반영']].map(([n, u, d]) => (
            <div key={d} style={{ borderTop: '1.5px solid var(--t)', padding: '26px 0 40px' }}>
              <div><span className="big p">{n}</span><span style={{ fontSize: 26, fontWeight: 700, marginLeft: 6 }}>{u}</span></div>
              <div className="small muted" style={{ marginTop: 8 }}>{d}</div>
            </div>
          ))}
        </div>
        <table className="t lg">
          <thead><tr><th style={{ width: 200 }}>개선 영역</th><th>수정 내용</th><th style={{ width: 330 }}>해결하려는 문제</th><th style={{ width: 110 }} /></tr></thead>
          <tbody>
            {rows.map(([a, b, c, core]) => (
              <tr key={a} className={core ? 'on' : ''}>
                <td className="b">{a}</td><td>{b}</td><td className="muted">{c}</td>
                <td>{core ? <span className="tag p">핵심</span> : <span className="tag">지원</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Frame>
  )
}

/* ───────── 07 Question Quality ───────── */
function Metric({ title, before, after, delta, dir }: { title: string; before: number; after: number; delta: string; dir: 'down' | 'up' }) {
  const bar = (v: number, on: boolean) => <div style={{ height: 22, width: `${v}%`, background: on ? 'var(--p)' : '#c9d1cc' }} />
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 160px', gap: 20, alignItems: 'end' }}>
      <div>
        <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 10 }}>{title}</div>
        {[['Round 2', before, false], ['Round 3', after, true]].map(([l, v, on]) => (
          <div key={l as string} style={{ display: 'grid', gridTemplateColumns: '104px 1fr 70px', alignItems: 'center', gap: 10, marginTop: 6 }}>
            <span className="xs muted">{l}</span>{bar(v as number, on as boolean)}<span className="num b" style={{ fontSize: 22, color: on ? 'var(--p)' : 'var(--t2)' }}>{v as number}%</span>
          </div>
        ))}
      </div>
      <div style={{ textAlign: 'right' }}><div className="big p" style={{ fontSize: 56 }}>{delta}</div><div className="xs muted">{dir === 'down' ? '감소' : '증가'}</div></div>
    </div>
  )
}
function QA({ lab, de, ko, note, tag, tone }: { lab: string; de: ReactNode; ko: string; note?: ReactNode; tag?: ReactNode; tone?: 'ok' | 'bad' }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr', gap: 10, padding: '9px 0', borderTop: '1px solid var(--b)' }}>
      <div className="xs b" style={{ color: tone === 'ok' ? 'var(--p)' : tone === 'bad' ? 'var(--red)' : 'var(--t2)', paddingTop: 2 }}>{lab}</div>
      <div>
        <div className="de" style={{ fontSize: 22, lineHeight: 1.4 }}>{de} {tag}</div>
        <div style={{ fontSize: 19, color: 'var(--t2)' }}>{ko}</div>
        {note && <div style={{ fontSize: 19, marginTop: 2 }}>{note}</div>}
      </div>
    </div>
  )
}
function Quality({ ctx }: { ctx: Ctx }) {
  return (
    <Frame ctx={ctx} chapter={3} km={<>정답은 지문 표현을 바꿔 쓰고 오답은 지문을 비틀어,<br />단어 매칭이나 선지 길이만으로 답을 추측하기 어렵게 함</>}
      foot={<>지표: 선택지형 30문항(Lesen T3 · Hören T1·T2·T4, 진위형 5 포함), 오답 55개 기준. 3지선다 25문항만 보면 72% → 36%. 지문 기반 오답 = 오답 내용어의 절반 이상이 지문·스크립트에 실제로 나옴. 자체 문항의 구조 지표이며 실제 시험과의 유사도를 측정한 값이 아님.</>}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 90, marginBottom: 22 }}>
        <Metric title="정답이 가장 긴 선택지인 문항 비율" before={63} after={37} delta="−26%p" dir="down" />
        <Metric title="지문 내용을 비튼 오답 비율" before={35} after={53} delta="+18%p" dir="up" />
      </div>
      <div className="lab" style={{ marginBottom: 6 }}>기존 문항 vs 신규 문항 설계 비교 <span className="mute3" style={{ fontWeight: 500 }}>· 서로 다른 문항, 같은 Lesen Teil 3 · 3지선다</span></div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60 }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Before · Round 2 <span className="xs muted" style={{ fontWeight: 500 }}>L3-A-17 · 주 4일 근무 기사</span></div>
          <QA lab="근거" de={<>„<span className="hl">analysierte</span> das Team … seine Arbeitsabläufe"</>} ko="팀이 반년간 업무 흐름을 분석함" />
          <QA lab="정답 a" tone="ok" de={<><span className="ul-p">untersuchte</span> das Team, wofür die Arbeitszeit genutzt wurde.</>} ko="근무 시간이 어디에 쓰이는지 조사함" tag={<span className="tag r">가장 긴 선택지</span>} />
          <QA lab="오답 c" tone="bad" de={<>wurden <span className="ul-r">alle</span> Besprechungen abgeschafft.</>} ko="모든 회의를 폐지함" note={<span className="muted">→ 극단어 ‘alle’만 보고 지울 수 있음</span>} />
          <div style={{ fontSize: 20, marginTop: 10, color: 'var(--red)' }}>analysierte → untersuchte, 동사 하나만 바꾼 대응</div>
        </div>
        <div>
          <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 4, color: 'var(--p)' }}>After · Round 3 <span className="xs muted" style={{ fontWeight: 500 }}>L3-B-17 · 공동 관리직 기사</span></div>
          <QA lab="근거" de={<>„hatte <span className="hl">ähnliche Pläne</span>, sich aber <span className="hl">nie getraut</span>, sie … anzusprechen"</>} ko="비슷한 계획이 있었지만 경영진에게 꺼낼 엄두를 못 냄" />
          <QA lab="정답 b" tone="ok" de={<><span className="ul-p">wollte weniger arbeiten</span>, <span className="ul-p">sprach das aber nicht offen an.</span></>} ko="덜 일하고 싶었지만 공개적으로 말하지 않음" note={<span className="muted">→ ‘비슷한 계획’이 가리키는 앞 문장(주 3일 근무)까지 읽어야 연결</span>} />
          <QA lab="오답 a" tone="bad" de={<>hatte <span className="ul-r">als Erster</span> die Idee …</>} ko="처음 아이디어를 냄" note={<span className="muted">→ 지문 속 다른 인물의 행동(주체 혼동)</span>} />
          <QA lab="오답 c" tone="bad" de={<>… zu einer gemeinsamen Bewerbung <span className="ul-r">gedrängt</span>.</>} ko="공동 지원을 강요받음" note={<span className="muted">→ 지문은 ‘소개받음’(비슷한 말, 다른 뜻)</span>} />
        </div>
      </div>
    </Frame>
  )
}

/* ───────── 08 Learning Experience ───────── */
function Experience({ ctx }: { ctx: Ctx }) {
  return (
    <Frame ctx={ctx} chapter={3} km="문항 풀이에 그치지 않고, 실전 응시 → 정오답 이해 → 부족한 어휘 복습까지 이어지도록 학습 환경을 개선함"
      foot={<>Round 3 v1 실제 화면(round3-v1 브랜치). 현재 배포 서비스는 Round 3 v2 · {SERVICE_URL}</>}>
      <div style={{ display: 'grid', gridTemplateColumns: '1100px 1fr', gap: 52 }}>
        <div>
          <Img src="v1-cbt-tight.png" alt="실전 모드 응시 화면" />
          <div className="cap"><b>A 실전 응시</b> · 남은 시간, Teil 탭, 문항 번호판(응답·미응답), 글자 크기. 시험 중에는 해설과 단어 뜻을 숨김</div>
        </div>
        <div>
          <Img src="v1-explain-top.png" alt="해설 화면" style={{ width: 576 }} />
          <div className="cap" style={{ marginBottom: 18 }}><b>B 문제 이해</b> · 근거 문장과 한국어 뜻, 지문 ①② ↔ 문항 ①② 표현 대응</div>
          <Img src="v1-lookup-tight.png" alt="본문 단어 조회" style={{ width: 576 }} />
          <div className="cap"><b>C 어휘 복습</b> · 지문 단어를 눌러 뜻을 보고 단어장에 저장, 플래시카드로 복습</div>
        </div>
      </div>
    </Frame>
  )
}

/* ───────── 08-2 Listening ───────── */
function Listening({ ctx }: { ctx: Ctx }) {
  const steps = ['지시문 안내', '문제 읽기', '재생', '답 확인', '다음 Teil']
  const teil: [string, string, string, string][] = [['Teil 1', '짧은 대화·안내 5개', '텍스트마다 15초', '1회'], ['Teil 2', '라디오 인터뷰', '90초', '2회'], ['Teil 3', '라디오 토론 (화자 3명)', '60초', '1회'], ['Teil 4', '강연', '90초', '2회']]
  const ch: [string, string][] = [['같은 성별 화자는 같은 목소리', '화자마다 다른 음성 · 음높이 · 말 속도'], ['읽기 시간과 재생만', '지시문 안내 → 읽기 → 재생 → 답 확인'], ['효과음 없음', '라디오 징글 · 안내 방송 차임'], ['대체 음원 espeak 기계음', '대체 음원 SVOX Pico 합성 음성']]
  return (
    <Frame ctx={ctx} chapter={3} km={<>듣기도 실제 시험의 진행 순서와 화자 구성에 맞춰,<br />읽기 시간부터 재생 횟수까지 실전처럼 흘러가도록 바꿈</>}
      foot="읽기 시간·재생 횟수는 공식 모델테스트 기준. 답 확인 시간(10초)과 효과음은 machbar 설정. 인공 배경 소음은 넣지 않음. 화면: Round 3 v1.">
      <div style={{ display: 'grid', gridTemplateColumns: '960px 1fr', gap: 60 }}>
        <div>
          <div className="lab" style={{ marginBottom: 10 }}>실전 모드 · Teil마다 자동 진행, 일시정지·다시 듣기 없음</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
            {steps.map((f, i) => <div key={f} style={{ display: 'contents' }}><div style={{ flex: 1, border: '1.5px solid var(--p)', padding: '12px 6px', textAlign: 'center', fontSize: 22, fontWeight: 600 }}>{f}</div>{i < steps.length - 1 && <span style={{ color: 'var(--p)', fontSize: 24 }}>→</span>}</div>)}
          </div>
          <table className="t sm" style={{ marginBottom: 18 }}>
            <thead><tr><th style={{ width: 120 }}>Teil</th><th>텍스트</th><th style={{ width: 210 }}>문제 읽기</th><th style={{ width: 110 }}>재생</th></tr></thead>
            <tbody>{teil.map((r) => <tr key={r[0]}><td className="b">{r[0]}</td><td>{r[1]}</td><td>{r[2]}</td><td className="b p">{r[3]}</td></tr>)}</tbody>
          </table>
          <Img src="v1-hoeren-flow.png" alt="듣기 실전 모드 시작 안내" />
        </div>
        <div>
          <Img src="v1-hoeren-script2.png" alt="화자별 스크립트" style={{ width: 640 }} />
          <div className="cap" style={{ marginBottom: 16 }}>학습 모드 · 화자별 스크립트와 문장 단위 다시 듣기</div>
          <div className="lab" style={{ marginBottom: 6 }}>Round 2 → Round 3</div>
          {ch.map(([b, a]) => <div key={a} style={{ display: 'grid', gridTemplateColumns: '1fr 24px 1.2fr', gap: 8, fontSize: 20, padding: '6px 0', borderTop: '1px solid var(--b)' }}><span className="muted">{b}</span><span className="p">→</span><span className="b">{a}</span></div>)}
        </div>
      </div>
    </Frame>
  )
}

/* ───────── 09 User Validation ───────── */
function Validation({ ctx }: { ctx: Ctx }) {
  const U = ({ who, pos, neg }: { who: string; pos: string; neg: string }) => (
    <div style={{ borderTop: '2px solid var(--t)', paddingTop: 12 }}>
      <div style={{ fontSize: 23, fontWeight: 700, marginBottom: 12 }}>{who} <span className="xs muted" style={{ fontWeight: 500 }}>B2 기응시자</span></div>
      <div style={{ display: 'grid', gridTemplateColumns: '92px 1fr', rowGap: 12 }}>
        <span className="tag pl" style={{ alignSelf: 'start', width: 'fit-content', marginTop: 6 }}>긍정</span><span className="q" style={{ fontSize: 27, fontWeight: 600 }}>{pos}</span>
        <span className="tag r" style={{ alignSelf: 'start', width: 'fit-content', marginTop: 6 }}>개선 필요</span><span className="q" style={{ fontSize: 27 }}>{neg}</span>
      </div>
    </div>
  )
  return (
    <Frame ctx={ctx} chapter={4} km={<>B2 기응시자는 개선된 어휘와 선지에 긍정적이었지만,<br />기능 간 이용 순서와 관계를 파악하기 어렵다는 새 문제를 제기함</>}
      foot="방법: Goethe B2 기응시자 2명에게 개선된 Round 3 v1을 보여 주고 IDI 진행. 응답은 원문. 정성 반응 2건으로 문항 품질을 객관 검증하거나 일반화한 것은 아님.">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60, marginBottom: 30 }}>
        <U who="User A · 김00" pos="단어 수준이 이전보다 훨씬 B2 시험이랑 가까워진 것 같아요" neg="그러나 사이트가 복잡해져서 뭐부터 봐야할지 헷갈려요" />
        <U who="User B · 장00" pos="선지가 조금 더 헷갈리게 잘 고쳐진 것 같아요" neg="그런데 문제 풀기는 공부 계획이랑 별개로 그냥 모의고사 인가요?" />
      </div>
      <table className="t">
        <thead><tr><th style={{ width: 600 }}>기대 반응 (가설)</th><th>실제 반응</th><th style={{ width: 200 }}>판단</th></tr></thead>
        <tbody>
          <tr><td>어휘 수준이 B2 시험에 가까워졌다고 인식</td><td>User A 긍정 반응</td><td><span className="tag p">가설 지지</span></td></tr>
          <tr><td>정답과 오답 사이 판단이 더 어려워졌다고 인식</td><td>User B 긍정 반응</td><td><span className="tag p">가설 지지</span></td></tr>
          <tr><td>개선된 콘텐츠를 직관적으로 활용</td><td>메뉴 순서·기능 관계의 어려움 (User A·B), 단어장 사용 방법이 직관적이지 않음 (User B·제작자)</td><td><span className="tag r">새 문제</span></td></tr>
        </tbody>
      </table>
      <div className="conclusion" style={{ fontSize: 23, fontWeight: 600, lineHeight: 1.55 }}>
        <div><span className="arrow">→</span>어휘·선지의 시험 적합성에 대한 핵심 가설을 지지하는 정성적 반응을 확보함</div>
        <div><span className="arrow">→</span>동시에 기능이 늘면서 학습 동선과 정보 구조라는 새로운 문제가 드러남</div>
      </div>
    </Frame>
  )
}

/* ───────── 10 v2 Iteration (메뉴·역할) ───────── */
function IterMenu({ ctx }: { ctx: Ctx }) {
  return (
    <Frame ctx={ctx} chapter={4} km="IDI에서 나온 사용성 문제를 같은 Round 3 안에서 바로 수정함 (Round 3 v2)">
      <table className="t" style={{ marginBottom: 26 }}>
        <thead><tr><th style={{ width: 230 }}>출처</th><th style={{ width: 640 }}>발견한 문제</th><th>Round 3 v2 수정</th></tr></thead>
        <tbody>
          <tr><td>User A · 김00</td><td>사이트가 복잡해 무엇부터 봐야 할지 모름</td><td className="b">메뉴를 하려는 일 기준으로 재분류, 홈에 지금 할 것과 바로가기</td></tr>
          <tr><td>User B · 장00</td><td>공부 계획과 문제 풀기의 관계가 불명확</td><td className="b">메뉴별 역할 문장, 계획 버튼 “문제 풀기” → “시작”</td></tr>
          <tr><td>User B · 장00, 제작자</td><td>단어장을 어떻게 써야 할지 모름</td><td className="b">[단어 학습 시작] 중심으로 재구성</td></tr>
          <tr><td>제작자 사용 경험</td><td>정오답을 한눈에 확인하기 어려움</td><td className="b">문항 번호에 직접 채점 표시</td></tr>
        </tbody>
      </table>
      <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', rowGap: 14, alignItems: 'center' }}>
        <div className="lab">v1 메뉴 7개</div><Img src="v1-menu.png" alt="v1 메뉴" style={{ width: 1500 }} />
        <div className="lab p">v2 메뉴 6개</div><Img src="v2-menu.png" alt="v2 메뉴" style={{ width: 1500, borderColor: 'var(--p)' }} />
      </div>
      <div className="conclusion" style={{ display: 'grid', gridTemplateColumns: '150px 1fr 1fr', gap: 0, fontSize: 24, fontWeight: 600 }}>
        <span className="lab" style={{ alignSelf: 'center' }}>역할 문장</span>
        <div><span className="lab p">공부 계획</span>&nbsp;&nbsp;무엇을 어떤 순서로 공부할지 정리한 곳</div>
        <div><span className="lab p">문제 풀기</span>&nbsp;&nbsp;원하는 유형을 골라 직접 풀어 보는 곳</div>
      </div>
    </Frame>
  )
}

/* ───────── 11 v2 Iteration (단어장) ───────── */
function IterNotebook({ ctx }: { ctx: Ctx }) {
  const Row = ({ label, src, items, on }: { label: string; src: string; items: string[]; on?: boolean }) => (
    <div style={{ display: 'grid', gridTemplateColumns: '1100px 1fr', gap: 44, alignItems: 'start' }}>
      <Img src={src} alt={label} style={on ? { borderColor: 'var(--p)' } : undefined} />
      <div>
        <div className={`lab${on ? ' p' : ''}`} style={{ marginBottom: 10 }}>{label}</div>
        {items.map((t) => <div key={t} style={{ fontSize: 23, padding: '9px 0', borderTop: '1px solid var(--b)', color: on ? 'var(--t)' : 'var(--t2)', fontWeight: on ? 600 : 400 }}>{t}</div>)}
      </div>
    </div>
  )
  return (
    <Frame ctx={ctx} chapter={4} km="단어장은 기능을 나열한 탭 구조에서, 들어오자마자 단어 학습을 시작하는 구조로 바꿈">
      <div style={{ display: 'grid', rowGap: 26 }}>
        <Row label="Before · Round 3 v1" src="v1-notebook-band.png" items={['기능별 탭 4개', '외우기는 마지막 탭에서 범위를 다시 골라야 시작', '사용법을 접힌 안내 글로 설명']} />
        <Row on label="After · Round 3 v2" src="v2-notebook-band.png" items={['가장 큰 버튼 [단어 학습 시작]과 실제 학습 상태 수치', '모르는 · 헷갈리는 단어만 복습, 유사 어휘 비교', '종료 후 모르는 단어 재학습 · 해설에서 “단어장에 저장”']} />
      </div>
    </Frame>
  )
}

/* ───────── 12 v2 Iteration (채점) ───────── */
function IterGrading({ ctx }: { ctx: Ctx }) {
  return (
    <Frame ctx={ctx} chapter={4} km="정오답은 문항 아래 작은 글자 대신, 시험지를 채점하듯 문항 번호에 직접 표시함"
      foot="채점 표시는 제출 후에만 보임. Lesen·Hören 결과, 상단 번호판, 오답노트에 적용. 정오답 표시 개선은 제작자의 사용 경험을 반영한 수정.">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60 }}>
        <div>
          <div className="lab" style={{ marginBottom: 8 }}>Before · Round 3 v1</div>
          <Img src="v1-q17-block.png" alt="v1 채점" style={{ width: 640 }} />
          <div className="cap">번호는 그대로, 결과는 선택지 아래 작은 “오답” 글자</div>
        </div>
        <div>
          <div className="lab p" style={{ marginBottom: 8 }}>After · Round 3 v2</div>
          <Img src="v2-q17-block.png" alt="v2 채점" style={{ width: 640, borderColor: 'var(--p)' }} />
          <div className="cap">번호에 빨간 색연필 사선. 색이 아닌 모양으로도 구분</div>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 24, marginTop: 22 }}>
        {[['v2-q16.png', '정답 · 동그라미'], ['v2-q17.png', '오답 · 사선'], ['v2-q20.png', '미응답 · 사선 + 미응답']].map(([s, l]) => (
          <div key={s}><Img src={s} alt={l} /><div className="xs b" style={{ marginTop: 6 }}>{l}</div></div>
        ))}
      </div>
      <div className="conclusion" style={{ fontSize: 23, fontWeight: 600 }}><span className="arrow">→</span>사용자 피드백을 반영한 Round 3 v2를 구현해 배포함 · 기존 세트 A는 화면에서 숨기고 개선 문항만 노출(데이터는 보존)</div>
    </Frame>
  )
}

/* ───────── 13 Next Step ───────── */
function Next({ ctx }: { ctx: Ctx }) {
  const T = [
    { r: 'Round 2', p: '무엇을 어떻게 공부할지 판단하기 어려움', s: '실제 수험 경험 기반 맞춤형 공부 전략' },
    { r: 'Round 3 v1', p: '학습 콘텐츠의 실제 시험 적합성 우려', s: '어휘 · 선지 · 해설 · 실전 환경 고도화' },
    { r: 'Round 3 v2', p: '기능 증가에 따른 사용성 문제', s: '메뉴 · 단어장 · 채점 UI 개선' },
    { r: 'Round 4', p: '맞춤 계획이 실제 학습 활동으로 이어지는가', s: '계획 중심의 문제풀이·복습 연결 (검증 예정)', next: true },
  ]
  const flow = ['오늘의 공부 계획 확인', '학습 과제 시작', '문제풀이', '오답 · 단어 복습', '다음 학습으로 이동']
  return (
    <Frame ctx={ctx} chapter={5} km={<>Round 4에서는 개별 기능의 사용성을 넘어,<br />맞춤형 공부 계획과 실제 학습 행동의 연결성을 검증할 예정</>}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 0, marginBottom: 44 }}>
        {T.map((t, i) => (
          <div key={t.r} style={{ borderTop: t.next ? '3px dashed var(--p)' : `3px solid ${i === 3 ? 'var(--p)' : 'var(--t)'}`, padding: '14px 26px 0 0' }}>
            <div style={{ fontSize: 28, fontWeight: 700, color: t.next ? 'var(--p)' : 'var(--t)' }}>{t.r} {t.next && <span className="tag pl">예정</span>}</div>
            <div className="xs muted" style={{ marginTop: 14 }}>{t.next ? '검증할 문제' : '문제'}</div>
            <div style={{ fontSize: 24, fontWeight: 600 }}>{t.p}</div>
            <div className="xs muted" style={{ marginTop: 12 }}>{t.next ? '방향' : '해결'}</div>
            <div style={{ fontSize: 24 }}>{t.s}</div>
          </div>
        ))}
      </div>
      <div style={{ background: 'var(--n)', padding: '24px 28px', fontSize: 25, marginBottom: 44 }}>
        <span className="lab p">Round 4 가설 방향</span>&nbsp;&nbsp;개인 맞춤형 공부 계획을 중심으로 문제풀이와 복습을 연결하면, 사용자가 무엇을 공부해야 하는지 더 명확히 이해하고 학습을 이어갈 것이다.
      </div>
      <div className="lab" style={{ marginBottom: 12 }}>검증 과업 · 기능 설명 없이 아래 흐름을 진행하게 하고, 어디서 멈추거나 도움을 요청하는지 관찰</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        {flow.map((f, i) => (
          <div key={f} style={{ display: 'contents' }}>
            <div style={{ flex: 1, border: '1.5px solid var(--p)', padding: '26px 10px', textAlign: 'center', fontSize: 24, fontWeight: 600 }}><span className="xs p num" style={{ marginRight: 8 }}>{i + 1}</span>{f}</div>
            {i < flow.length - 1 && <span style={{ fontSize: 28, color: 'var(--p)' }}>→</span>}
          </div>
        ))}
      </div>
    </Frame>
  )
}

/* ───────── 15 Closing ───────── */
function Closing({ ctx }: { ctx: Ctx }) {
  void ctx
  return (
    <div className="slide">
      <div style={{ position: 'absolute', left: 120, top: 300 }}>
        <div style={{ fontSize: 84, fontWeight: 800, letterSpacing: '-0.05em', color: 'var(--p)', lineHeight: 1 }}>machbar.</div>
        <div style={{ fontSize: 32, fontWeight: 600, marginTop: 30 }}>혼자서도 해낼 수 있으니까</div>
        <a href={SERVICE_URL} target="_blank" rel="noreferrer" style={{ display: 'inline-block', marginTop: 56, background: 'var(--p)', color: '#fff', textDecoration: 'none', fontSize: 30, fontWeight: 700, padding: '22px 40px' }}>machbar 사이트 바로가기 →</a>
        <div style={{ fontSize: 24, color: 'var(--t2)', marginTop: 22 }}>{SERVICE_URL.replace('https://', '')}</div>
      </div>
      <div style={{ position: 'absolute', right: 160, top: 300, width: 360, textAlign: 'center' }}>
        <QR />
        <div className="xs muted" style={{ marginTop: 12 }}>휴대폰으로 열기 · 현재 배포 버전 Round 3 v2</div>
      </div>
      <div style={{ position: 'absolute', left: 120, bottom: 70, fontSize: 20, color: 'var(--t2)' }}>{META.presenter} · {META.round}</div>
    </div>
  )
}
function QR() {
  const [svg, setSvg] = useState('')
  useEffect(() => { QRCode.toString(SERVICE_URL, { type: 'svg', margin: 0, color: { dark: '#202523', light: '#ffffff' } }).then(setSvg) }, [])
  return <div style={{ width: 360, height: 360 }} dangerouslySetInnerHTML={{ __html: svg }} />
}

export const MAIN: SlideDef[] = [
  { C: Cover, chapter: 0, title: '표지' },
  { C: Problem, chapter: 1, title: '문제 발견' },
  { C: IssueTree, chapter: 1, title: 'Issue Tree' },
  { C: Solution, chapter: 2, title: 'Solution Tree' },
  { C: Hypothesis, chapter: 2, title: '가설과 개선 기준' },
  { C: Overview, chapter: 3, title: 'v1 개선 전체' },
  { C: Quality, chapter: 3, title: '문항 개선 전후' },
  { C: Experience, chapter: 3, title: '실제 구현 화면' },
  { C: Listening, chapter: 3, title: '듣기 환경' },
  { C: Validation, chapter: 4, title: '사용자 검증' },
  { C: IterMenu, chapter: 4, title: 'v2 추가 수정: 메뉴' },
  { C: IterNotebook, chapter: 4, title: 'v2 추가 수정: 단어장' },
  { C: IterGrading, chapter: 4, title: 'v2 추가 수정: 채점' },
  { C: Next, chapter: 5, title: 'Round 4 방향' },
  { C: Closing, chapter: 5, title: '서비스 바로가기' },
]
export const APPENDIX: SlideDef[] = []

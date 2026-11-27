import { Fragment, useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { Frame, type FrameCtx } from './frame'
import { Arrow } from './slides1'
import { META, SRC, userName } from './config'

const base = import.meta.env.BASE_URL

function QR({ url, size = 150 }: { url: string; size?: number }) {
  const [svg, setSvg] = useState('')
  useEffect(() => { QRCode.toString(url, { type: 'svg', margin: 0, color: { dark: '#202522', light: '#ffffff' } }).then(setSvg) }, [url])
  return <div style={{ width: size, height: size }} dangerouslySetInnerHTML={{ __html: svg }} />
}

/* 11 Product Design */
export function ProductDesign({ ctx }: { ctx: FrameCtx }) {
  const rows = [
    { core: false, p: '국내 수험 정보 접근의 어려움', d: '탐색 범위를 해외 자료까지 확대', f: '국내외 Goethe B2 수험 후기 아카이브 — 26건 (한국어 6 · 영어 8 · 일본어 12)', v: '국내 자료에 한정되지 않고 다양한 수험 경험에 접근' },
    { core: false, p: '해외 수험 정보의 언어·플랫폼 분산', d: '같은 기준으로 정리하고 한국어로 제공', f: '후기별 한국어 요약, 준비 기간·결과·학습법·아쉬운 점 구조화, 원문 링크', v: '여러 플랫폼을 따로 검색·번역하는 부담 감소' },
    { core: true, p: '자신에게 적합한 학습법 판단의 어려움', d: '실제 수험 경험을 사용자의 현재 상황과 연결', f: '시험일·영역·공부 시간 입력 → 날짜별 맞춤 학습 계획, 과업마다 "합격자들은 이렇게 했어요" 후기 인용과 추천 이유', v: '무엇을 왜 공부해야 하는지 판단' },
    { core: false, p: '시험 특화 연습 자료 확보의 어려움', d: '전략 결정 이후 실제 학습까지 연결', f: 'Lesen 5·Hören 4개 유형 자체 제작 연습 세트 (60문항), 모의고사 구성, 자동 채점과 정답 근거 표시', v: '추가 자료 탐색 없이 바로 학습 시작' },
    { core: false, p: '학습 결과를 이후 공부에 반영하기 어려움', d: '학습 결과를 쌓고 다음 계획에 활용', f: '오답 자동 저장·틀린 이유 기록, 유형별 정답률, 기록에 따라 계획 자동 조정', v: '자신의 학습 상태에 맞춰 다음 공부 방향 설정' },
  ]
  const cols = '330px 300px 1fr 330px'
  return (
    <Frame ctx={ctx} chapter={3} topic="Product Design" label="03 Product"
      km="핵심 원인인 학습법 판단 근거 부족을 해결하고, 실제 독학 과정에서 경험한 정보 탐색 및 연습 자료 확보의 어려움까지 연결하여 기능을 설계함"
      source={<>{SRC.product} · 수량은 프로젝트 데이터 파일 기준 집계</>}>
      <div style={{ display: 'grid', gridTemplateColumns: `110px ${cols}`, columnGap: 24, fontSize: 15, color: 'var(--t3)', fontWeight: 600, borderBottom: '1.5px solid var(--t)', paddingBottom: 8 }}>
        <span>구분</span><span>문제 (앞 장표에서 도출)</span><span>설계 방향</span><span>실제 구현 기능</span><span>기대 가치</span>
      </div>
      {rows.map((r, i) => (
        <div key={r.p} style={{ display: 'grid', gridTemplateColumns: `110px ${cols}`, columnGap: 24, padding: r.core ? '30px 0' : '24px 0', borderBottom: '1px solid var(--d)', background: r.core ? 'var(--gl)' : 'transparent', alignItems: 'center', fontSize: r.core ? 22 : 20, color: r.core ? 'var(--t)' : 'var(--t2)' }}>
          <span style={{ paddingLeft: r.core ? 14 : 0 }}>{r.core ? <span className="tag g">핵심</span> : <span className="tag m">보조</span>}<span className="xs" style={{ display: 'block', marginTop: 4 }}>{r.core ? 'H3-2' : i < 2 ? 'H3-1' : i === 3 ? 'H3-3' : '실행·관리'}</span></span>
          <span style={{ fontWeight: 600, color: 'var(--t)' }}>{r.p}</span>
          <span>{r.d}</span>
          <span style={{ fontWeight: r.core ? 600 : 400, color: r.core ? 'var(--g)' : 'var(--t)' }}>{r.f}</span>
          <span>{r.v}</span>
        </div>
      ))}
      <div style={{ marginTop: 18, display: 'flex', gap: 24, fontSize: 17, color: 'var(--t2)' }}>
        <span><span className="tag g">핵심</span> 핵심 가설과 직접 연결되는 기능</span>
        <span><span className="tag m">보조</span> 정보 접근성 개선 · 연습 자료 제공 · 학습 실행 및 관리</span>
      </div>
    </Frame>
  )
}

/* 12 Architecture & Flow */
export function Flow({ ctx }: { ctx: FrameCtx }) {
  const steps = [
    { n: 1, t: '학습 상황 설정', a: '시험일·응시 영역·하루 공부 시간 입력 (점수는 선택)', img: 'p-onboarding', crop: '0% 0%' },
    { n: 2, t: '실제 수험 경험 확인', a: '국내외 후기와 구체적인 학습 방법 확인', img: 'p-evidence', crop: '0% 0%' },
    { n: 3, t: '맞춤 학습 전략 확인', a: '오늘 할 공부와 "합격자들은 이렇게 했어요" 근거 확인', img: 'p-today-howto', crop: '0% 60%', core: true },
    { n: 4, t: '실제 학습 실행', a: 'Lesen·Hören 유형별 문제를 실전처럼 풀기', img: 'p-lesen', crop: '0% 0%' },
    { n: 5, t: '학습 결과 확인', a: '오답과 틀린 이유 기록 → 다음 계획에 반영', img: 'p-review', crop: '0% 0%' },
  ]
  return (
    <Frame ctx={ctx} chapter={3} topic="Architecture & User Flow" label="03 Product"
      km="분산된 수험 정보의 탐색부터 개인 맞춤형 학습 전략 수립 및 실제 학습 실행까지 하나의 웹사이트에서 연결함"
      source={SRC.product}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', columnGap: 22 }}>
        {steps.map((s, i) => (
          <div key={s.n} style={{ position: 'relative' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, borderTop: `3px solid ${s.core ? 'var(--g)' : 'var(--t)'}`, paddingTop: 12 }}>
              <span style={{ fontSize: 26, fontWeight: 600, color: s.core ? 'var(--g)' : 'var(--t)' }}>{String(s.n).padStart(2, '0')}</span>
              <span style={{ fontSize: 22, fontWeight: 600, color: s.core ? 'var(--g)' : 'var(--t)' }}>{s.t}</span>
            </div>
            <div className="p2" style={{ fontSize: 18, minHeight: 56, marginTop: 6 }}>{s.a}</div>
            <div style={{ height: 210, overflow: 'hidden', border: `1px solid ${s.core ? 'var(--g)' : 'var(--d)'}`, marginTop: 10 }}>
              <img src={`${base}shots/${s.img}.png`} alt={s.t} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: s.crop }} />
            </div>
            {i < 4 && <span style={{ position: 'absolute', right: -20, top: 6, fontSize: 22, color: 'var(--t3)' }}>→</span>}
          </div>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr 1fr', marginTop: 34, borderTop: '1.5px solid var(--t)' }}>
        <div style={{ padding: '16px 0' }}>
          <div className="lab">설계상 차별점</div>
          <div style={{ fontSize: 19, marginTop: 6, color: 'var(--t2)' }}>Round 1에서 발견한 "GPT 대비 사용 이유" 문제를 고려함</div>
        </div>
        <div style={{ padding: '16px 28px', borderLeft: '1px solid var(--d)' }}>
          <div className="lab">GPT</div>
          <div style={{ fontSize: 21, marginTop: 6 }}>자유로운 질문과 맞춤형 답변 생성에 강점</div>
          <div className="p2" style={{ fontSize: 18, marginTop: 4 }}>상황 설명과 자료 탐색은 대화마다 사용자가 직접 진행</div>
        </div>
        <div style={{ padding: '16px 28px', borderLeft: '2px solid var(--g)', background: 'var(--gl)' }}>
          <div className="lab g">B2 Sprint가 집중한 사용 가치</div>
          <div style={{ fontSize: 21, marginTop: 6, fontWeight: 600 }}>시험 특화 수험 정보 · 학습 전략 · 연습 자료 · 학습 기록을 하나의 사용 흐름으로 연결</div>
          <div className="p2" style={{ fontSize: 18, marginTop: 4 }}>입력한 상황과 기록이 저장되어 같은 웹사이트에서 반복 학습</div>
        </div>
      </div>
    </Frame>
  )
}

function Callout({ n, t, d }: { n: number; t: string; d: string }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '38px 1fr', gap: 10, padding: '12px 0', borderBottom: '1px solid var(--d)' }}>
      <span style={{ width: 30, height: 30, background: 'var(--g)', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 600, fontSize: 16 }}>{n}</span>
      <div><div style={{ fontSize: 20, fontWeight: 600 }}>{t}</div><div className="p2" style={{ fontSize: 17 }}>{d}</div></div>
    </div>
  )
}

/* 13 Implementation 1 */
export function Impl1({ ctx }: { ctx: FrameCtx }) {
  return (
    <Frame ctx={ctx} chapter={3} topic="Implementation 1 · 수험 정보 및 학습 전략" label="03 Product"
      km="최초 문제 발견자가 실제 Goethe B2 시험을 준비하는 과정에서 필요했던 기능을 하나의 웹사이트로 구현함 — ① 수험 정보 및 학습 전략"
      source={<>{SRC.product} · 화면은 점수를 입력하지 않은 예시 프로필로 캡처</>}>
      <div style={{ display: 'grid', gridTemplateColumns: '760px 1fr 300px', gap: 36, height: '100%' }}>
        <div>
          <div className="lab" style={{ marginBottom: 8 }}>오늘 공부 · 과업별 추천 근거</div>
          <img className="shot" src={`${base}shots/p-today-howto.png`} alt="과업과 합격자 사례" />
          <div className="lab" style={{ margin: '16px 0 8px' }}>합격 후기 아카이브</div>
          <div style={{ height: 172, overflow: 'hidden', border: '1px solid var(--d)' }}>
            <img src={`${base}shots/p-evidence.png`} alt="합격 후기 목록" style={{ width: '128%', display: 'block', marginLeft: '-14%', marginTop: -58 }} />
          </div>
        </div>
        <div>
          <Callout n={1} t="지금 할 것 한 가지" d="시험일·영역·공부 시간으로 만든 계획 중 오늘 먼저 할 과업을 제시" />
          <Callout n={2} t="합격자들은 이렇게 했어요" d="과업과 연결된 공부법을 실제 후기 문장으로 보여 주고 원문으로 연결 — 핵심 가설과 직접 연결" />
          <Callout n={3} t="지금 이걸 하는 이유" d="정답률·문항 수·유형 특성으로 정한 추천 이유를 함께 제시" />
          <Callout n={4} t="후기 26건 구조화" d="한 줄 요약 · 준비 기간 · 결과 · 이렇게 공부했어요 · 아쉬웠던 점 · 원문 링크" />
          <Callout n={5} t="상황별 필터" d="1개월 이내 준비 · 불합격·재응시 경험 · Lesen/Hören 공부법 · 한국어 후기" />
        </div>
        <div style={{ borderLeft: '1px solid var(--d)', paddingLeft: 28 }}>
          <div className="lab g">실제 프로덕트</div>
          <a href={META.productUrl} target="_blank" rel="noreferrer" style={{ display: 'block', fontSize: 19, fontWeight: 600, color: 'var(--g)', marginTop: 8, lineHeight: 1.4 }}>jurnjihyun-spec.github.io<br />/goetheB2 ↗</a>
          <div style={{ marginTop: 20 }}><QR url={META.productUrl} size={180} /></div>
          <div className="xs" style={{ marginTop: 10 }}>QR 또는 링크 · 새 탭에서 열림</div>
          <div style={{ marginTop: 28, fontSize: 16, color: 'var(--t2)', lineHeight: 1.5 }}>
            <div className="lab" style={{ marginBottom: 4 }}>수록 후기</div>
            공개 후기 26건 — 국내 학원·강의 후기 게시판, 영어 블로그·포럼, 일본어 블로그 (원문 링크 포함)
          </div>
        </div>
      </div>
    </Frame>
  )
}

/* 14 Implementation 2 */
export function Impl2({ ctx }: { ctx: FrameCtx }) {
  return (
    <Frame ctx={ctx} chapter={3} topic="Implementation 2 · 실전 학습 및 결과 관리" label="03 Product"
      km="전략을 확인한 뒤 같은 웹사이트에서 유형별 문제를 풀고, 틀린 문제와 그 이유를 다음 계획에 반영하도록 구현함 — ② 실전 학습 및 결과 관리"
      source={<>{SRC.product} · {SRC.official} (연습문제 형식 참고)</>}>
      <div style={{ display: 'grid', gridTemplateColumns: '900px 1fr', gap: 36, height: '100%' }}>
        <div>
          <div className="lab" style={{ marginBottom: 8 }}>Lesen 채점 후 — 정답 근거 문장 표시와 오답 이유</div>
          <div style={{ height: 390, overflow: 'hidden', border: '1px solid var(--d)' }}>
            <img src={`${base}shots/p-lesen-result.png`} alt="Lesen 채점 화면" style={{ width: '100%', display: 'block' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 14 }}>
            <div>
              <div className="lab" style={{ marginBottom: 6 }}>Hören 실전처럼 — 문제 읽기 시간 카운트다운</div>
              <div style={{ height: 200, overflow: 'hidden', border: '1px solid var(--d)' }}><img src={`${base}shots/p-hoeren-exam-crop.png`} alt="Hören 실전 화면" style={{ width: '100%', display: 'block', marginTop: -28 }} /></div>
            </div>
            <div>
              <div className="lab" style={{ marginBottom: 6 }}>오답노트 — 틀린 이유 기록</div>
              <div style={{ height: 200, overflow: 'hidden', border: '1px solid var(--d)' }}><img src={`${base}shots/p-review.png`} alt="오답노트" style={{ width: '100%', display: 'block' }} /></div>
            </div>
          </div>
        </div>
        <div>
          <Callout n={1} t="유형별 연습 세트" d="Lesen Teil 1–5, Hören Teil 1–4 각 1세트 · 총 60문항 · 세트를 이어 모의고사 1회분 구성" />
          <Callout n={2} t="실전처럼 / 연습 모드" d="실전: 공식 권장 시간, Hören 재생 횟수·문제 읽기 시간 적용 · 연습: 반복 재생, 문장 단위 복습, 스크립트" />
          <Callout n={3} t="자동 채점과 근거" d="지문의 정답 근거 문장 하이라이트, 오답 선택지가 틀린 이유, 바꿔 말한 표현, 주요 어휘" />
          <Callout n={4} t="오답노트 → 계획 조정" d="틀린 문제 자동 저장 · 틀린 이유 선택 · 유형별 정답률 · 가장 많은 원인에 맞춰 다음 과업 변경" />
          <div style={{ marginTop: 22, padding: '16px 18px', background: 'var(--n)' }}>
            <div className="lab">연습문제 제작 방식</div>
            <div style={{ fontSize: 18, marginTop: 4 }}>Goethe-Institut 공식 모델테스트의 Teil 구성(문항 수·과제 형식·시간·재생 횟수)을 참고해 <b>자체 제작(AI 활용)한 비공식 문항</b>. 공식 기출이 아니며 화면에도 표시함. 듣기는 기기 음성 합성 또는 미리 만든 합성 음원으로 재생.</div>
          </div>
        </div>
      </div>
    </Frame>
  )
}

/* 15 Validation Design */
export function ValidationDesign({ ctx }: { ctx: FrameCtx }) {
  const flow = ['기존 시험 준비 과정·학습 방식 확인', '준비 과정에서 겪은 어려움 확인', '실제 프로덕트 이용', '유용성·학습 방향 설정에 대한 의견 확인', '개선이 필요한 부분 확인']
  const view = ['시험 특화 학습법 탐색의 어려움이 실제로 존재하는가?', '실제 수험 경험 기반 학습 전략이 신뢰할 만하다고 느끼는가?', '프로덕트가 학습 방향 설정에 도움이 되는가?', '독학 과정에서 활용할 가치가 있다고 느끼는가?', '실제 학습에서 추가로 필요한 것은 무엇인가?']
  return (
    <Frame ctx={ctx} chapter={4} topic="Validation Design" label="04 Validation"
      km="서로 다른 학습 방식을 경험한 Goethe B2 응시자 두 명을 대상으로 실제 프로덕트의 유용성과 학습 방향 설정에 대한 반응을 확인함"
      source={SRC.interview}>
      <div style={{ padding: '14px 22px', background: 'var(--gl)', borderLeft: '5px solid var(--g)' }}>
        <span className="lab g">핵심 검증 가설 </span>
        <span style={{ fontSize: 22, fontWeight: 600, marginLeft: 10 }}>실제 수험 사례와 추천 근거가 제공된 맞춤형 학습 계획은 일반적인 맞춤형 학습 계획보다 수험생의 학습 방향에 대한 확신을 높일 것이다.</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '600px 1fr', gap: 56, marginTop: 30 }}>
        <div>
          <div className="lab">검증 대상 · 모두 Goethe B2 실제 준비·응시 경험</div>
          <table style={{ borderCollapse: 'collapse', width: '100%', marginTop: 8, fontSize: 20 }}>
            <thead><tr style={{ borderBottom: '1.5px solid var(--t)' }}>{['', '이름', '성별', '학습 방식'].map((h) => <th key={h} style={{ textAlign: 'left', fontSize: 15, color: 'var(--t3)', padding: '6px 0' }}>{h}</th>)}</tr></thead>
            <tbody>
              {[['User A', userName('A'), '여성', '학원 수강형'], ['User B', userName('B'), '여성', '독학형']].map((r) => (
                <tr key={r[0]} style={{ borderBottom: '1px solid var(--d)' }}>
                  <td style={{ padding: '14px 0', fontWeight: 600, color: 'var(--g)' }}>{r[0]}</td><td style={{ fontWeight: 600 }}>{r[1]}</td><td>{r[2]}</td><td style={{ fontWeight: 600 }}>{r[3]}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="p2" style={{ marginTop: 14, fontSize: 19 }}>학원 수강과 독학이라는 서로 다른 준비 방식을 경험한 사용자를 선정해, 문제와 반응이 학습 방식에 따라 어떻게 다른지 비교하고자 함</p>
          <div className="lab" style={{ marginTop: 24 }}>방식</div>
          <div style={{ fontSize: 21, marginTop: 4 }}>대면 사용자 인터뷰 + 실제 프로덕트 사용 후 의견 확인</div>
          <div className="lab" style={{ marginTop: 18 }}>사용자 과업</div>
          <div style={{ fontSize: 21, marginTop: 4 }}>B2 Sprint(<a href={META.productUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--g)' }}>실제 배포 사이트</a>)를 직접 이용한 뒤, 자신의 시험 준비 경험에 비추어 유용성과 학습 방향 설정에 대한 의견 제시</div>
        </div>
        <div>
          <div className="lab">검증 흐름</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', marginTop: 10, gap: 8 }}>
            {flow.map((f, i) => (
              <div key={f} style={{ borderTop: `3px solid ${i === 2 ? 'var(--g)' : 'var(--t)'}`, paddingTop: 8 }}>
                <div style={{ fontSize: 20, fontWeight: 600, color: i === 2 ? 'var(--g)' : 'var(--t)' }}>{i + 1}</div>
                <div style={{ fontSize: 17, marginTop: 2 }}>{f}</div>
              </div>
            ))}
          </div>
          <div className="lab" style={{ marginTop: 30 }}>검증 관점</div>
          <ol style={{ margin: '8px 0 0', paddingLeft: 26, fontSize: 20 }}>
            {view.map((v, i) => <li key={v} style={{ padding: '5px 0', borderBottom: '1px solid var(--d)', color: i < 3 ? 'var(--t)' : 'var(--t2)' }}>{v}</li>)}
          </ol>
        </div>
      </div>
    </Frame>
  )
}

/* 16 Real Voice */
export function RealVoice({ ctx }: { ctx: FrameCtx }) {
  const users = [
    {
      id: 'A' as const, type: '학원 수강형',
      way: '원래 독일어는 가능했으나 시험 공부법을 몰라 학원 수강',
      pain: '혼자 공부법·자료를 찾기 복잡하고 번거로움 → 학원 선택 → 비용과 이동 시간 부담',
      before: '원래 독일어를 할 수는 있었는데, 시험을 위한 독일어 공부는 어떻게 해야 할지 모르겠더라고요. 혼자 공부 방법이나 자료를 찾는 게 복잡하고 귀찮아서 학원을 다녔어요. 그런데 비용도 많이 들고 왔다 갔다 하는 것도 힘들었어요.',
      after: '시험을 준비할 때 이런 서비스가 있었다면 유용했을 것 같아요. 실제 합격 수기를 바탕으로 구성되어 있다는 점에서 믿을 만하다고 생각했어요.',
      extra: '다만 제공되는 모의고사가 실제 괴테 시험과 비슷하게 구성되어 있을지는 조금 우려돼요.',
      find: '실제 수험 경험 기반 전략에 대한 신뢰, 학원을 대체할 수 있는 독학 지원에 대한 잠재 니즈 확인 · 연습문제의 시험 적합성이 중요하다는 의견 확인',
    },
    {
      id: 'B' as const, type: '독학형',
      way: '시간 제약으로 학원 대신 교재 한 권으로 독학, 재응시 후 한 과목 추가 응시 필요',
      pain: 'Goethe B2를 준비할 수 있는 학습 경로가 제한적임',
      before: '개인적으로 시간이 부족해서 학원을 다닐 수 없었어요. 시원스쿨 교재 한 권을 사서 공부했는데 한 번에 합격하지 못해서 다시 시험을 봤고, 아직 한 과목은 더 봐야 해요. 괴테 시험은 공부할 수 있는 경로가 많지 않다는 점이 아쉬웠어요.',
      after: '공부 방향성을 잡기에 좋은 것 같아요. 시험을 준비할 때 이런 서비스가 있었다면 좀 더 계획적으로 공부할 수 있었을 것 같고, 혼자 준비하는 부담감도 줄어들었을 것 같아요.',
      extra: '',
      find: '독학 과정에서 학습 방향을 설정하고 계획을 세우는 데 도움을 주는 서비스에 대한 니즈 확인',
    },
  ]
  const rowLab = { fontSize: 15, color: 'var(--t3)', fontWeight: 600, paddingTop: 12 }
  return (
    <Frame ctx={ctx} chapter={4} topic="Real Voice" label="04 Validation"
      km="학원 수강형과 독학형 사용자 모두 시험 특화 학습법 및 자료에 대한 접근의 어려움을 경험했으며, 실제 수험 경험 기반 학습 전략에 긍정적인 반응을 보임"
      source={<>{SRC.interview} · 대면 인터뷰 내용을 바탕으로 재구성한 응답</>}>
      <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr 1fr', columnGap: 40, gridTemplateRows: 'auto auto auto auto auto' }}>
        <span />
        {users.map((u) => (
          <div key={u.id} style={{ borderBottom: '2px solid var(--t)', paddingBottom: 10, display: 'flex', alignItems: 'baseline', gap: 14 }}>
            <span style={{ fontSize: 17, fontWeight: 600, color: 'var(--g)' }}>User {u.id}</span>
            <span style={{ fontSize: 26, fontWeight: 600 }}>{userName(u.id)}</span>
            <span className="p2" style={{ fontSize: 18 }}>여성 · Goethe B2 응시 경험 · <b style={{ color: 'var(--t)' }}>{u.type}</b></span>
          </div>
        ))}
        <span style={rowLab}>기존 학습 방식<br />Pain Point</span>
        {users.map((u) => (
          <div key={u.id} style={{ padding: '10px 0', borderBottom: '1px solid var(--d)', fontSize: 19 }}>
            <div>{u.way}</div>
            <div style={{ color: 'var(--t2)', marginTop: 2 }}>Pain · {u.pain}</div>
          </div>
        ))}
        <span style={rowLab}>Real Voice<br />Before</span>
        {users.map((u) => (
          <div key={u.id} style={{ padding: '16px 0 18px', borderBottom: '1px solid var(--d)' }}>
            <span className="quote" style={{ fontSize: 20, color: 'var(--t2)', fontWeight: 400 }}>{u.before}</span>
          </div>
        ))}
        <span style={{ ...rowLab, color: 'var(--g)' }}>Real Voice<br />After</span>
        {users.map((u) => (
          <div key={u.id} style={{ padding: '18px 0 20px', borderBottom: '1px solid var(--d)' }}>
            <span className="quote" style={{ fontSize: 23, fontWeight: 600 }}>{u.after}</span>
            {u.extra && <div style={{ marginTop: 8, fontSize: 18, color: 'var(--t2)' }}><span className="lab">추가 의견 </span><span className="quote" style={{ fontSize: 18, fontWeight: 400 }}>{u.extra}</span></div>}
          </div>
        ))}
        <span style={{ ...rowLab, color: 'var(--g)' }}>Key Finding</span>
        {users.map((u) => (
          <div key={u.id} style={{ padding: '18px 0 0', fontSize: 21, fontWeight: 600, color: 'var(--g)' }}>{u.find}</div>
        ))}
      </div>
    </Frame>
  )
}

/* 17 Expected vs Actual */
export function ExpectedActual({ ctx }: { ctx: FrameCtx }) {
  const rows = [
    ['문제 존재 여부', '시험 특화 학습 방법과 자료에 접근하기 어려울 것', '학원형: 혼자 탐색이 번거로워 학원 선택 · 독학형: 활용할 수 있는 학습 경로가 제한적', '학습 방식이 달라도 시험 특화 학습 정보 접근에 공통된 어려움 존재'],
    ['학습 전략의 신뢰성', '실제 수험 경험 기반 전략은 추천에 대한 신뢰를 높일 것', `${userName('A')}: 실제 합격 수기를 바탕으로 해 믿을 만하다고 평가`, '수험 경험 활용 방식이 전략 신뢰 형성에 긍정적으로 작용할 가능성'],
    ['학습 방향 설정', '남은 기간에 무엇을 공부할지 더 명확하게 판단할 수 있을 것', `${userName('B')}: 방향성을 잡기 좋고, 있었다면 더 계획적으로 독학했을 것`, '방향 설정과 독학 부담 완화에 대한 긍정적 반응'],
    ['실제 학습 실행', '연습 자료를 함께 제공하면 전략을 실제 공부로 연결할 것', `${userName('A')}: 모의고사가 실제 시험과 비슷하게 구성되었는지 우려`, '전략의 신뢰성뿐 아니라 학습 콘텐츠의 시험 적합성도 중요'],
  ]
  const cols = '250px 1fr 1fr 1fr'
  return (
    <Frame ctx={ctx} chapter={4} topic="Expected vs. Actual" label="04 Validation"
      km="실제 수험 경험 기반 학습 전략의 신뢰성과 학습 방향 설정에 대한 긍정적인 반응을 확인했으며, 실제 시험에 적합한 학습 콘텐츠의 중요성을 추가로 발견함"
      source={SRC.interview}>
      <div style={{ display: 'grid', gridTemplateColumns: cols, columnGap: 30, fontSize: 15, color: 'var(--t3)', fontWeight: 600, borderBottom: '1.5px solid var(--t)', paddingBottom: 8 }}>
        <span>검증 관점</span><span>Expected · 예상</span><span>Actual · 실제 반응</span><span style={{ color: 'var(--g)' }}>Implication</span>
      </div>
      {rows.map((r, i) => (
        <div key={r[0]} style={{ display: 'grid', gridTemplateColumns: cols, columnGap: 30, padding: '18px 0', borderBottom: '1px solid var(--d)', alignItems: 'start', fontSize: 20 }}>
          <span style={{ fontWeight: 600 }}><span className="mute num" style={{ marginRight: 8 }}>{i + 1}</span>{r[0]}</span>
          <span style={{ color: 'var(--t2)' }}>{r[1]}</span>
          <span>{r[2]}</span>
          <span style={{ fontWeight: 600, color: i === 3 ? 'var(--t)' : 'var(--g)' }}>{i === 3 && <span className="tag gl" style={{ marginRight: 8 }}>새 발견</span>}{r[3]}</span>
        </div>
      ))}
      <div className="conclusion" style={{ marginTop: 26 }}>
        <span className="lab">가설 판단</span>
        실제 수험 경험을 활용한 전략 제공 방식과 학습 방향 설정의 유용성을 중심으로, 핵심 가설을 부분적으로 지지하는 정성적 반응을 확인함
      </div>
    </Frame>
  )
}

/* 18 Key Finding & Next Step */
export function NextStep({ ctx }: { ctx: FrameCtx }) {
  const flow = [
    ['Round 2 문제 발견', '수험생은 자신의 상황에서 어떤 학습 방법이 효과적일지 판단할 근거가 부족함'],
    ['핵심 가설', '실제 수험 경험 기반 맞춤 학습 전략이 학습 방향에 대한 확신을 높일 것'],
    ['사용자 검증 인사이트', '전략에 대한 신뢰·방향 설정에 긍정적 반응 + 연습문제가 실제 시험에 맞는지가 중요한 고려 요소'],
    ['Round 3 개선 방향', '학습 콘텐츠의 시험 적합성 강화'],
  ]
  const todo = ['Goethe 공식 시험 유형과 자체 제작 문제의 구성 비교', '유형별 문항 구조 및 지문 형식 검토', '실제 시험과 유사한 풀이 환경 강화', '정답 및 해설의 명확성 강화', '실제 Goethe B2 응시 경험자를 통한 연습문제 평가']
  return (
    <Frame ctx={ctx} chapter={5} topic="Key Finding & Next Step" label="05 Iteration"
      km="학습 전략에 대한 신뢰뿐 아니라 실제 학습 콘텐츠의 시험 적합성도 중요하다는 인사이트를 바탕으로 다음 라운드의 개선 방향을 선정함"
      source={<>{SRC.interview} · {SRC.product}</>}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 50px 1fr 50px 1fr 50px 1fr', alignItems: 'stretch' }}>
        {flow.map(([t, d], i) => (
          <Fragment key={t}>
            <div style={{ borderTop: `3px solid ${i === 3 ? 'var(--g)' : 'var(--t)'}`, padding: '12px 4px 0', background: i === 3 ? 'var(--gl)' : 'transparent', paddingLeft: i === 3 ? 18 : 4 }}>
              <div className="lab" style={{ color: i === 3 ? 'var(--g)' : 'var(--t3)' }}>{String(i + 1).padStart(2, '0')}</div>
              <div style={{ fontSize: 23, fontWeight: 600, color: i === 3 ? 'var(--g)' : 'var(--t)' }}>{t}</div>
              <div style={{ fontSize: 19, color: 'var(--t2)', marginTop: 6, paddingBottom: 16 }}>{d}</div>
            </div>
            {i < 3 && <div style={{ display: 'grid', placeItems: 'center' }}><Arrow on={i === 2} /></div>}
          </Fragment>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 760px', gap: 56, marginTop: 40 }}>
        <div>
          <div className="lab">핵심 인사이트</div>
          <div style={{ fontSize: 32, fontWeight: 600, letterSpacing: '-0.025em', lineHeight: 1.4, marginTop: 8 }}>학습 전략에 대한 신뢰와<br />실제 학습 콘텐츠에 대한 신뢰는 별개의 문제임</div>
          <p className="p2" style={{ marginTop: 14, fontSize: 21 }}>수험생이 서비스를 계속 활용하려면 <b style={{ color: 'var(--t)' }}>무엇을 공부할지</b>뿐 아니라 <b style={{ color: 'var(--t)' }}>무엇을 가지고 공부할지</b>에 대한 신뢰도 필요함</p>
        </div>
        <div style={{ borderLeft: '2px solid var(--g)', paddingLeft: 32 }}>
          <div className="lab g">Round 3 · 학습 콘텐츠의 시험 적합성 강화</div>
          <ol style={{ margin: '10px 0 0', paddingLeft: 26, fontSize: 22 }}>
            {todo.map((t) => <li key={t} style={{ padding: '9px 0', borderBottom: '1px solid var(--d)' }}>{t}</li>)}
          </ol>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, display: 'grid', gridTemplateColumns: '300px 1fr', background: 'var(--n)', padding: '20px 28px' }}>
        <div className="lab g" style={{ alignSelf: 'center' }}>다음 라운드에서 다시 확인할 것</div>
        <div style={{ fontSize: 22, fontWeight: 600 }}>개선한 연습문제를 Goethe B2 응시 경험자가 풀어 보고, 실제 시험과 비슷하다고 느끼는지 확인함</div>
      </div>
    </Frame>
  )
}

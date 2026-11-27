import { Frame, type FrameCtx } from './frame'
import { META, SRC } from './config'
import raw from './data/experiences.json'
import { HEADLINES } from './data/headlines'

interface Exp { id: string; language: string; sourceType: string; url: string; formatEra: string }
const EXPS = (raw as { experiences: Exp[] }).experiences
const LANG: Record<string, string> = { ko: '한국어', en: '영어', ja: '일본어' }
const TYPE: Record<string, string> = { blog: '개인 블로그', forum: '포럼', 'school-blog': '어학교 블로그', 'academy-board': '학원 후기 게시판' }

export function AppendixCover({ ctx }: { ctx: FrameCtx }) {
  const items = ['A1 · AIP 라운드 수행 항목 반영', 'A2 · Lesen·Hören 시험 구성 상세', 'A3 · 수험 후기 출처 목록 (1/2)', 'A4 · 수험 후기 출처 목록 (2/2)', 'A5 · 연습문제 제작 방식 및 데이터 집계']
  return (
    <div className="slide">
      <div style={{ position: 'absolute', left: 120, top: 110, fontSize: 18, color: 'var(--t2)', fontWeight: 600 }}>Appendix</div>
      <div style={{ position: 'absolute', left: 120, top: 160, fontSize: 44, fontWeight: 600, letterSpacing: '-0.03em' }}>부록</div>
      <div style={{ position: 'absolute', left: 120, right: 120, top: 290, borderTop: '2px solid var(--t)' }}>
        {items.map((t, i) => (
          <a key={t} href={`#${ctx.page + i + 1}`} onClick={(e) => { e.preventDefault(); ctx.go(ctx.page + i) }} style={{ display: 'block', padding: '24px 0', borderBottom: '1px solid var(--d)', fontSize: 28, textDecoration: 'none', color: 'inherit' }}>{t}</a>
        ))}
      </div>
      <span style={{ position: 'absolute', right: 24, bottom: 18, fontSize: 13, color: 'var(--t3)' }}>{String(ctx.page).padStart(2, '0')} / {ctx.total}</span>
    </div>
  )
}

export function A1Guide({ ctx }: { ctx: FrameCtx }) {
  const rows = [
    ['1. 문제를 한 장면으로 좁히기', '누가·무엇을·어디서 막혔는지 정의, 새 문제의 Issue Tree와 이번 라운드에서 다룰 가지 표시', 'p.05 Problem Discovery · p.06 Issue Tree'],
    ['2. 확인할 생각 하나 고르기', '핵심 원인 가설·솔루션 가설 설정, 선택 이유와 예상 사용자 반응 제시', 'p.07–08 가설 선정 · p.09 Solution Tree · p.10 Core Hypothesis'],
    ['3. 과업을 정하고 프로덕트 준비', '실제 사용자가 이용한 프로덕트와 링크 제시, 실제 수행한 과업 기준으로 표현', 'p.11–14 Product · p.15 Validation Design'],
    ['4. 사용자 2명 이상에게 시험', '학원 수강형·독학형 응시 경험자 2명 대면 인터뷰 및 프로덕트 사용 후 응답', 'p.15 Validation Design · p.16 Real Voice'],
    ['5. 한 가지 바꾸고 다시 시험', '예상과 실제 반응 비교, 연습문제의 시험 적합성을 다음 라운드 핵심 개선 방향으로 연결', 'p.17 Expected vs. Actual · p.18 Next Step'],
  ]
  return (
    <Frame ctx={ctx} chapter={null} appendix topic="A1 · AIP 라운드 수행 항목" label="Appendix"
      km="AIP 라운드별 필수 수행 항목 다섯 가지를 발표 장표에 대응시켜 반영함" source={SRC.kickoff}>
      <div style={{ display: 'grid', gridTemplateColumns: '420px 1fr 520px', columnGap: 30, fontSize: 15, color: 'var(--t3)', fontWeight: 600, borderBottom: '1.5px solid var(--t)', paddingBottom: 8 }}>
        <span>수행 항목</span><span>이번 라운드 수행 내용</span><span>반영 장표</span>
      </div>
      {rows.map((r) => (
        <div key={r[0]} style={{ display: 'grid', gridTemplateColumns: '420px 1fr 520px', columnGap: 30, padding: '20px 0', borderBottom: '1px solid var(--d)', fontSize: 21 }}>
          <span style={{ fontWeight: 600 }}>{r[0]}</span><span>{r[1]}</span><span className="g">{r[2]}</span>
        </div>
      ))}
    </Frame>
  )
}

export function A2Exam({ ctx }: { ctx: FrameCtx }) {
  const rows = [
    ['Lesen 1', '포럼 글 (4명)', '진술 9개가 누구에게 해당하는지 고르기, 같은 인물 반복 선택 가능', '1–9', '18분 권장'],
    ['Lesen 2', '신문·잡지 기사', '빈칸 6개에 알맞은 문장 고르기, 2문장 미사용', '10–15', '12분 권장'],
    ['Lesen 3', '신문·잡지 기사', '3지선다 6문항', '16–21', '12분 권장'],
    ['Lesen 4', '잡지 의견 글 a–h', '제목 6개에 맞는 의견 고르기, a는 예시, 1개 미사용', '22–27', '12분 권장'],
    ['Lesen 5', '규정·안내문', '단락에 맞는 제목 고르기, 4개 미사용', '28–30', '6분 권장'],
    ['Hören 1', '짧은 대화·안내 5개', '텍스트당 2문항 (진위 + 3지선다)', '1–10', '1회 · 읽기 15초'],
    ['Hören 2', '라디오 인터뷰', '3지선다 6문항', '11–16', '2회 · 읽기 90초'],
    ['Hören 3', '라디오 토론', '진술의 발언자 고르기', '17–22', '1회 · 읽기 60초'],
    ['Hören 4', '강연', '3지선다 8문항', '23–30', '2회 · 읽기 90초'],
  ]
  const c = '150px 260px 1fr 130px 230px'
  return (
    <Frame ctx={ctx} chapter={null} appendix topic="A2 · 시험 구성 상세" label="Appendix"
      km="Lesen은 65분 5개 유형 30문항, Hören은 약 40분 4개 유형 30문항이며 영역별 100점 환산 60점 이상이 합격 기준임"
      source={<>{SRC.official} · <a href={META.modellsatzUrl} target="_blank" rel="noreferrer">Modellsatz Erwachsene</a> · 시행 규정(Durchführungsbestimmungen) · 문제 읽기 시간은 모델테스트 기준</>}>
      <div style={{ display: 'grid', gridTemplateColumns: c, columnGap: 24, fontSize: 15, color: 'var(--t3)', fontWeight: 600, borderBottom: '1.5px solid var(--t)', paddingBottom: 8 }}>
        <span>유형</span><span>텍스트</span><span>과제 형식</span><span>문항 번호</span><span>시간 · 재생</span>
      </div>
      {rows.map((r) => (
        <div key={r[0]} style={{ display: 'grid', gridTemplateColumns: c, columnGap: 24, padding: '11px 0', borderBottom: r[0] === 'Lesen 5' ? '1.5px solid var(--t)' : '1px solid var(--d)', fontSize: 19 }}>
          <span style={{ fontWeight: 600 }}>{r[0]}</span><span>{r[1]}</span><span>{r[2]}</span><span className="num">{r[3]}</span><span>{r[4]}</span>
        </div>
      ))}
    </Frame>
  )
}

function SourceList({ ctx, part }: { ctx: FrameCtx; part: 0 | 1 }) {
  const list = EXPS.slice(part * 13, part * 13 + 13)
  return (
    <Frame ctx={ctx} chapter={null} appendix topic={`A${3 + part} · 수험 후기 출처 목록 (${part + 1}/2)`} label="Appendix"
      km={part === 0 ? '프로덕트에 수록한 국내외 수험 후기 26건은 모두 공개된 원문 링크와 함께 관리함' : '후기는 언어·출처 유형·시험 형식 시기를 함께 표시해 사용자가 신뢰도를 판단하도록 함'}
      source={SRC.product}>
      <div style={{ display: 'grid', gridTemplateColumns: '90px 90px 200px 1fr 120px', columnGap: 20, fontSize: 14, color: 'var(--t3)', fontWeight: 600, borderBottom: '1.5px solid var(--t)', paddingBottom: 6 }}>
        <span>ID</span><span>언어</span><span>출처 유형</span><span>한 줄 요약 (원문 링크)</span><span>시험 형식</span>
      </div>
      {list.map((e) => (
        <div key={e.id} style={{ display: 'grid', gridTemplateColumns: '90px 90px 200px 1fr 120px', columnGap: 20, padding: '8.5px 0', borderBottom: '1px solid var(--d)', fontSize: 17.5 }}>
          <span className="num" style={{ fontWeight: 600 }}>{e.id}</span>
          <span>{LANG[e.language]}</span>
          <span className="mute">{TYPE[e.sourceType]}</span>
          <a href={e.url} target="_blank" rel="noreferrer" style={{ color: 'var(--t)', textDecorationColor: 'var(--d)' }}>{HEADLINES[e.id]}</a>
          <span className={e.formatEra === 'post2019' ? '' : 'mute'}>{e.formatEra === 'post2019' ? '현행' : e.formatEra === 'pre2019' ? '2019년 이전' : '불명'}</span>
        </div>
      ))}
    </Frame>
  )
}
export const A3Sources = ({ ctx }: { ctx: FrameCtx }) => <SourceList ctx={ctx} part={0} />
export const A4Sources = ({ ctx }: { ctx: FrameCtx }) => <SourceList ctx={ctx} part={1} />

export function A5Data({ ctx }: { ctx: FrameCtx }) {
  const counts = [
    ['수험 후기', '26건', '한국어 6 · 영어 8 · 일본어 12 / 현행 형식 19 · 2019년 이전 5 · 불명 2'],
    ['반복 학습 전략', '10개', '후기에 나온 공부법을 10개로 묶고 언급한 후기를 연결, 언급 수와 효과 입증을 구분해 표시'],
    ['연습 세트', '9세트', 'Lesen Teil 1–5, Hören Teil 1–4 각 1세트'],
    ['연습 문항', '60문항', 'Lesen 30 · Hören 30, 모든 문항에 정답 근거 문장·해설'],
    ['학습 자료', '16개', '공식 자료, 무료·유료 모의고사, 듣기 콘텐츠, 교재'],
  ]
  const steps = ['공식 모델테스트의 Teil 구성 확인 (문항 수·형식·시간·재생 횟수)', '새 지문·스크립트·문항을 자체 제작 (AI 활용)', '정답 근거 문장이 지문에 실제로 있는지, 매칭형 미사용 선택지 수가 공식 형식과 같은지 자동 검수', '화면에 "비공식 연습문제 · 기출 아님" 표시']
  return (
    <Frame ctx={ctx} chapter={null} appendix topic="A5 · 연습문제 제작 방식 및 데이터" label="Appendix"
      km="연습문제는 공식 모델테스트의 형식을 참고해 자체 제작했으며, 수록 데이터는 프로젝트 파일 기준으로 집계함"
      source={SRC.product}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 56 }}>
        <div>
          <div className="lab">데이터 집계</div>
          {counts.map((c) => (
            <div key={c[0]} style={{ display: 'grid', gridTemplateColumns: '170px 120px 1fr', padding: '16px 0', borderBottom: '1px solid var(--d)', alignItems: 'baseline' }}>
              <span style={{ fontSize: 20, fontWeight: 600 }}>{c[0]}</span>
              <span style={{ fontSize: 28, fontWeight: 600, color: 'var(--g)' }} className="num">{c[1]}</span>
              <span className="p2" style={{ fontSize: 17 }}>{c[2]}</span>
            </div>
          ))}
        </div>
        <div>
          <div className="lab">연습문제 제작 과정</div>
          <ol style={{ paddingLeft: 26, fontSize: 21, margin: '10px 0 0' }}>{steps.map((s) => <li key={s} style={{ padding: '10px 0', borderBottom: '1px solid var(--d)' }}>{s}</li>)}</ol>
          <div className="lab" style={{ marginTop: 24 }}>듣기 음원</div>
          <p className="p" style={{ fontSize: 20, marginTop: 6 }}>기기의 독일어 음성 합성을 우선 사용하고, 독일어 음성이 없는 기기에서는 오픈소스 합성기로 미리 만든 음원을 재생함</p>
        </div>
      </div>
    </Frame>
  )
}

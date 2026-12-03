import type { ReactNode } from 'react'
import { Frame, Img, Crop, type Ctx } from './frame'
import type { SlideDef } from './App'

const A = (sub: string, hd: ReactNode, body: ReactNode, foot?: ReactNode) =>
  function Apx({ ctx }: { ctx: Ctx }) { return <Frame ctx={ctx} chapter="A" sub={sub} hd={hd} foot={foot}>{body}</Frame> }

const Q = ({ who, children }: { who: string; children: ReactNode }) => (
  <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', padding: '16px 0', borderTop: '1px solid var(--l)' }}>
    <div className="lab" style={{ paddingTop: 4 }}>{who}</div>
    <div className="q" style={{ fontSize: 25, fontWeight: 500 }}>{children}</div>
  </div>
)

/* A1 초기 IDI 전체 */
const A1 = A('A1', 'Round 4 초기 IDI 전체 발언', (
  <div>
    <div className="t23 g" style={{ marginBottom: 10 }}>대상: Goethe B2 응시 예정자 2명(05년생) · 1:1 인터뷰 · Round 3 버전 사용 후</div>
    <Q who="User A · 김00">아직 모의고사를 본 적이 없어서 제 수준에 맞는 공부 계획을 세우기가 어려워요. 그렇다고 공부를 시작하기 전에 모의고사 한 회를 통째로 풀기에는 부담스러워요.</Q>
    <Q who="User A · 김00">문제를 보니까 모르는 단어가 생각보다 많아요. 문제를 풀면서 단어를 익히는 것 외에도 따로 단어 공부를 할 필요가 있을 것 같아요.</Q>
    <Q who="User B · 박00">하루하루 공부할 내용은 나와 있는데, 그때그때 제 상황에 맞게 공부량이나 일정을 조정하기는 어려울 것 같아요.</Q>
    <Q who="User B · 박00">오늘 할 공부는 알겠는데, 시험일까지 해야 할 전체 공부 중에서 제가 어느 정도까지 해낸 건지는 잘 모르겠어요. 전체적인 흐름이 보이면 공부하는 데 동기부여가 될 것 같아요.</Q>
    <Q who="User B · 박00">모의고사 지문에 나오는 단어 위주로 공부하다 보면, 그 단어들만으로 시험에 필요한 어휘를 충분히 공부할 수 있을지 걱정돼요.</Q>
  </div>
), '실제 인터뷰 내용 재구성 · 이름 익명화')

/* A2 Issue Tree 상세 */
const A2 = A('A2', 'Issue Tree 상세와 가설 선택 근거', (
  <div>
    <table className="t sm">
      <thead><tr><th style={{ width: 170 }}>단계</th><th>어려움</th><th style={{ width: 170 }}>근거</th><th>기존 서비스(Round 3)의 상태</th></tr></thead>
      <tbody>
        <tr><td className="k" rowSpan={2}>학습 진입</td><td>현재 수준 파악이 어려움</td><td>User A</td><td>모의고사 점수 입력, 점수가 없으면 첫날 Teil별 실력 확인 과업 8개</td></tr>
        <tr><td>전체 모의고사 응시 부담</td><td>User A</td><td>수준 파악 수단이 전체 모의고사뿐</td></tr>
        <tr><td className="k" rowSpan={2}>학습 수행</td><td>독립적인 어휘 학습이 어려움</td><td>User A · B</td><td>단어장은 해설에서 저장한 단어만 있음</td></tr>
        <tr><td>공부 가능 시간에 맞춘 학습량 조정</td><td>User B</td><td>계획을 바꾸려면 내 정보에서 다시 입력</td></tr>
        <tr><td className="k" rowSpan={2}>학습 관리</td><td>완료한 학습량 파악</td><td>User B</td><td>오늘 할 일과 점수만 표시</td></tr>
        <tr><td>남은 학습량 파악</td><td>User B</td><td>시험일까지의 전체 진행 표시 없음</td></tr>
      </tbody>
    </table>
    <div style={{ marginTop: 24 }} className="lab">가설 선택 근거</div>
    <ul className="ls t23">
      <li>현재 B2 응시 예정자에게서 실제 학습 진입, 수행 및 관리 단계의 어려움이 발견됨</li>
      <li>두 사용자 모두 문제풀이와 별개로 어휘를 학습할 필요성을 언급함</li>
      <li>기존 모의고사의 추가 제작만으로는 해당 문제들을 해결하기 어려움</li>
      <li>기존 공부 계획과 학습 기능을 연결하는 방식이 최초 문제의 해결에 직접 기여한다고 판단함</li>
    </ul>
  </div>
), '2명 인터뷰 기반 · 전체 B2 수험생으로 일반화하지 않음')

/* A3 Solution Tree 상세 */
const A3 = A('A3', 'Solution Tree 상세: 대안 비교', (
  <table className="t sm">
    <thead><tr><th style={{ width: 150 }}>영역</th><th style={{ width: 330 }}>대안</th><th>기대 효과</th><th>한계(기획상 판단)</th></tr></thead>
    <tbody>
      <tr><td className="k" rowSpan={3}>학습 진입</td><td>전체 모의고사 응시</td><td>가장 정확한 실전 정보</td><td>시작 전 부담이 큼(User A 발언)</td></tr>
      <tr><td>사용자 자기 평가</td><td>즉시 시작</td><td>학습 우선순위를 정하기 어려움</td></tr>
      <tr className="on"><td>간편 학습 진단 ✓</td><td>약 11분, 영역별 우선순위</td><td>공식 수준 판정이 아님 → 점수 입력·건너뛰기 병행</td></tr>
      <tr><td className="k" rowSpan={3}>학습 수행</td><td>외부 어휘 자료 추천</td><td>개발 부담 적음</td><td>자료 탐색·선택 부담이 그대로</td></tr>
      <tr><td>독립적인 내부 어휘 학습</td><td>어휘 범위 확보</td><td>오늘 무엇을 할지 다시 정해야 함</td></tr>
      <tr className="on"><td>계획 연동형 어휘 학습 ✓</td><td>오늘의 과업으로 바로 수행</td><td>어휘 목록은 공식 목록이 아님</td></tr>
      <tr><td className="k" rowSpan={3}>학습 관리</td><td>날짜별 계획만 제공</td><td>단순함</td><td>남은 양과 변화를 알 수 없음</td></tr>
      <tr><td>완료 과업 기록</td><td>지난 학습 확인</td><td>이후 계획 판단으로 이어지지 않음</td></tr>
      <tr className="on"><td>진행도 + 계획 조정 ✓</td><td>남은 양을 보고 계획 변경</td><td>진행률은 계획 시간 기준</td></tr>
    </tbody>
  </table>
), '선택하지 않은 대안이 사용자 검증으로 기각된 것은 아님')

/* A4 진단 */
const A4 = A('A4', '간편 진단 문항 구성과 결과 반영 로직', (
  <div style={{ display: 'grid', gridTemplateColumns: '1fr 700px', gap: 64 }}>
    <div>
      <table className="t sm">
        <thead><tr><th>영역</th><th>모듈</th><th>문항</th><th>연결 Teil</th></tr></thead>
        <tbody>
          <tr><td>어휘·표현</td><td>공통</td><td>4</td><td>하루 신규 어휘 수</td></tr>
          <tr><td>문장·문맥 연결</td><td>Lesen</td><td>3</td><td>L2 · L3</td></tr>
          <tr><td>바꿔 말하기</td><td>Lesen</td><td>2</td><td>L1 · L3</td></tr>
          <tr><td>짧은 독해</td><td>Lesen</td><td>2</td><td>L3 · L4</td></tr>
          <tr><td>듣기 세부</td><td>Hören</td><td>2</td><td>H1 · H2</td></tr>
          <tr><td>듣기 의견</td><td>Hören</td><td>2</td><td>H3 · H4</td></tr>
        </tbody>
      </table>
      <div className="t23 g" style={{ marginTop: 12 }}>두 영역 15문항 약 11분 · Lesen만 11문항 약 7분 · Hören만 8문항 약 6분</div>
    </div>
    <div>
      <div className="lab">결과 반영</div>
      <ul className="ls t23" style={{ lineHeight: 1.6 }}>
        <li>3지선다 + “잘 모르겠어요”(오답 처리)</li>
        <li>듣기는 합성 음성, 최대 2회 재생</li>
        <li>영역별 우선 학습 / 추가 연습 / 안정</li>
        <li>Teil 우선순위 × (1 + 0.6 × (1 − 영역 정답률))</li>
        <li>어휘 정답률 50% 미만 → 하루 40개, 100% 미만 → 30개, 100% → 20개 추천</li>
        <li>점수·CEFR 등급·합격 가능성은 표시하지 않음</li>
      </ul>
    </div>
  </div>
), '15문항 모두 새로 작성 · 문항 검토는 AI 검토이며 전문가 검수가 아님')

/* A5 어휘 */
const A5 = A('A5', '어휘 데이터 출처와 실제 어휘 수', (
  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 72 }}>
    <table className="t">
      <thead><tr><th>구분</th><th style={{ textAlign: 'right' }}>수</th></tr></thead>
      <tbody>
        <tr><td>wortkalr 원본 표제어</td><td style={{ textAlign: 'right' }}>804</td></tr>
        <tr><td>제외(의학·전문 용어 등)</td><td style={{ textAlign: 'right' }}>4</td></tr>
        <tr><td>wortkalr에서 가져온 단어</td><td style={{ textAlign: 'right' }}>800</td></tr>
        <tr><td>machbar 문항 핵심 어휘(중복 제외)</td><td style={{ textAlign: 'right' }}>218</td></tr>
        <tr className="on"><td>합계</td><td style={{ textAlign: 'right' }}>1,018</td></tr>
      </tbody>
    </table>
    <div>
      <table className="t sm">
        <thead><tr><th>비교 학습 데이터</th><th style={{ textAlign: 'right' }}>수</th></tr></thead>
        <tbody>
          <tr><td>형태가 비슷한 단어 묶음</td><td style={{ textAlign: 'right' }}>52</td></tr>
          <tr><td>뜻이 비슷한 단어 묶음</td><td style={{ textAlign: 'right' }}>54</td></tr>
          <tr><td>바꿔 말하기 표현 쌍</td><td style={{ textAlign: 'right' }}>25</td></tr>
        </tbody>
      </table>
      <ul className="ls t23" style={{ marginTop: 20 }}>
        <li>학습 순서: 1단계 892개 → 2단계 126개</li>
        <li>복습 간격: 몰라요 1일 · 헷갈려요 2일 · 알아요 4일 → 2배(최대 30일)</li>
        <li>개인 단어장(문제에서 저장한 단어)과 구분</li>
      </ul>
    </div>
  </div>
), 'wortkalr는 제작자의 기존 개인 어휘 학습 프로젝트(읽기만 함) · Goethe 공식 필수 어휘 목록이 아님')

/* A6 계획 생성·재조정 */
const A6 = A('A6', '공부 계획 생성 및 재조정 로직', (
  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 72 }}>
    <div>
      <div className="t28 b" style={{ paddingBottom: 10, borderBottom: '2px solid var(--t)' }}>하루 계획 생성</div>
      <ul className="ls t23" style={{ lineHeight: 1.6, marginTop: 12 }}>
        <li>첫 과업은 B2 어휘(신규 × 0.5분 + 복습 × 0.25분)</li>
        <li>남은 시간을 Lesen·Hören 비중대로 Teil별 연습에 배분</li>
        <li>Teil 우선순위: Round 2부터 기록된 Teil별 정답률 + 진단 가중치</li>
        <li>짧은 날은 하루 한 영역씩 번갈아 배정</li>
        <li>모든 계산은 브라우저 안의 정해진 규칙 · 유료 API·AI 모델 사용 안 함</li>
      </ul>
    </div>
    <div>
      <div className="t28 b" style={{ paddingBottom: 10, borderBottom: '2px solid var(--t)' }}>재조정 (v1 → v2)</div>
      <table className="t sm" style={{ marginTop: 4 }}>
        <tbody>
          <tr><td className="k">v1</td><td>날짜별 평소대로·×0.5·×1.5·쉬는 날·분 입력, 미리 보기 후 적용, 끝내지 못한 과업 3가지 처리</td></tr>
          <tr><td className="k">v2</td><td>평일·주말 시간, 날짜에서 바로 쉬는 날 지정, 쉬는 날 과업 재배치(하루 최대 40%), 못한 공부 4가지 선택 + 놓친 신규 어휘 포함</td></tr>
          <tr><td className="k">v2</td><td>규칙 기반 추천(2회·10문항 이상, 정답률 60% 미만 Teil) — 사용자가 확인해야 적용</td></tr>
        </tbody>
      </table>
    </div>
  </div>
), '계획을 바꿔도 완료 기록·푼 문제·오답노트·단어장·진단 결과는 지우지 않음')

/* A7 진행률 */
const A7 = A('A7', '전체 학습 진행률 계산 방식', (
  <div>
    <div className="ink t30 b" style={{ padding: '24px 36px' }}>전체 진행률 = 완료한 과업의 계획 시간 합 ÷ 전체 계획 시간 합</div>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 760px', gap: 64, marginTop: 30 }}>
      <ul className="ls t25" style={{ lineHeight: 1.6 }}>
        <li>시간 가중치는 실제 걸린 시간이 아닌 계획상 예상 시간</li>
        <li>같은 과업은 한 번만 집계, 100%를 넘지 않음</li>
        <li>다음 날로 이어진 지난 어휘 과업은 분모에서 제외</li>
        <li>계획을 바꾸면 분모가 바뀌며, 그 사실을 화면에 안내</li>
        <li>영역별: 어휘 · Lesen · Hören · 오답·복습</li>
      </ul>
      <div><Img src="home-prog-left.png" alt="진행도 화면" /><div className="cap" style={{ marginTop: 8 }}>“계획상 예상 시간 기준이며 합격 가능성이나 실력을 뜻하지 않아요” 문구를 함께 표시</div></div>
    </div>
  </div>
))

/* A8 v1 피드백 전체 */
const A8 = A('A8', 'Round 4 v1 사용 후 피드백 전체', (
  <div>
    <Q who="User A · 김00">전체적으로 좋아요. 그런데 매일 같은 시간만큼 공부해야 하는 건가요? 공부를 쉬는 날도 설정할 수 있으면 좋겠어요. 공부하지 못한 날이 생겼을 때 그에 맞춰 남은 공부 계획도 변경할 수 있으면 더 좋을 것 같아요.</Q>
    <Q who="User B · 박00">단어를 따로 공부할 수 있는 기능이 생긴 건 확실히 좋아요. 그런데 단어를 외우고 나서 제가 제대로 외웠는지 테스트할 수 있으면 더 좋을 것 같아요.</Q>
    <div style={{ marginTop: 28 }} className="lab">가설과 반응 비교</div>
    <table className="t sm">
      <tbody>
        <tr><td className="k">확인된 반응</td><td>독립적인 어휘 학습 기능에 대한 긍정적 반응</td></tr>
        <tr><td className="k">추가 발견</td><td>실제 일정·학습 수행 여부를 반영한 계획 관리 필요 · 어휘 학습 성취도 확인 필요</td></tr>
        <tr><td className="k">해석</td><td>계획과 콘텐츠를 연결하는 방향은 유지하되, 수행 여부와 학습 결과가 다음 계획에 반영되는 구조로 발전</td></tr>
      </tbody>
    </table>
  </div>
), '실제 인터뷰 내용 재구성 · 긍정적 반응을 가설 입증으로 해석하지 않음 · 과업별 정량 기록 없음')

/* A9 v1 vs v2 화면 */
const A9 = A('A9', 'Round 4 v1과 v2 실제 화면 비교', (
  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 56 }}>
    <div>
      <div className="lab">끝내지 못한 과업 · v1 (3가지 선택)</div>
      <Img src="v1-13e-leftover-choice.png" alt="v1 남은 과업 처리" />
      <div className="lab" style={{ marginTop: 24 }}>어휘 학습 완료 · v1</div>
      <Crop src="v1-vocab-complete.png" h={300} alt="v1 어휘 완료" />
    </div>
    <div>
      <div className="lab p">못한 공부 조정 · v2 (4가지 선택 + 놓친 어휘 포함)</div>
      <Img src="v2-03-leftover-prompt.png" alt="v2 못한 공부 조정" />
      <div className="lab p" style={{ marginTop: 24 }}>어휘 학습 완료 · v2 (테스트 진입 추가)</div>
      <Crop src="v2-vocab-complete.png" h={300} alt="v2 어휘 완료" />
    </div>
  </div>
), '같은 테스트용 프로필 · 같은 화면 영역')

/* A10 어휘 테스트 예시 */
const A10 = A('A10', '어휘 테스트와 바꿔 말하기 문항 예시', (
  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 40 }}>
    <div><div className="lab">형태가 비슷한 단어 (37문항)</div><Crop src="v2-form.png" h={420} alt="형태 비교 테스트" /></div>
    <div><div className="lab">바꿔 말하기 (22문항)</div><Crop src="v2-para.png" h={420} alt="바꿔 말하기 테스트" /></div>
    <div><div className="lab">결과와 다시 볼 단어</div><Crop src="v2-result.png" h={420} alt="테스트 결과" /></div>
  </div>
), '뜻 고르기 문항은 같은 품사·비동의어 오답으로 자동 생성 · 테스트 결과는 학습한 단어 수를 바꾸지 않음 · 문항은 자체 검토')

/* A11 개발 테스트·Git */
const A11 = A('A11', '실제 개발 테스트 결과와 Git 버전 기록', (
  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 72 }}>
    <div>
      <div className="lab">개발 테스트 (제작자 실행 · 사용자 검증 아님)</div>
      <table className="t sm">
        <tbody>
          <tr><td className="k">자동 검증</td><td>3,089 checks 통과 (v1 2,647 + v2 442)</td></tr>
          <tr><td className="k">브라우저</td><td>v2 시나리오 65/65 통과 · PC 1440×900, 모바일 390×844</td></tr>
          <tr><td className="k">오류</td><td>콘솔·페이지 오류 0건</td></tr>
          <tr><td className="k">배포</td><td>GitHub Pages 실서비스에서 동일 시나리오 확인</td></tr>
        </tbody>
      </table>
    </div>
    <div>
      <div className="lab">Git 버전 (태그·브랜치)</div>
      <table className="t sm">
        <tbody>
          <tr><td className="k">round2-baseline</td><td>Round 2 기준</td></tr>
          <tr><td className="k">round3-final</td><td>Round 3 콘텐츠 개선</td></tr>
          <tr><td className="k">round4-v1-final</td><td>간편 진단·B2 어휘·진행도·계획 조정</td></tr>
          <tr><td className="k">round4-v2</td><td>쉬는 날·재조정 개선, 어휘 테스트</td></tr>
        </tbody>
      </table>
    </div>
  </div>
), '테스트 데이터는 테스트용 프로필 · 제작자의 실제 성적·학습 기록은 사용하지 않음')

/* A12 평가 기준 대응 */
const A12 = A('A12', 'AIP 평가 기준과 발표 슬라이드 대응표', (
  <table className="t">
    <thead><tr><th style={{ width: 640 }}>평가 기준</th><th>대응 슬라이드</th></tr></thead>
    <tbody>
      <tr><td className="k">문제 분석 · 가설 수립과 선택 근거</td><td>03 최초 문제 · 04 사용자 발견 · 05 Issue Tree · 06 Solution Tree</td></tr>
      <tr><td className="k">프로덕트 제작·수정 · 2명 이상 사용자 관찰</td><td>07 구조 · 08–09 개발 · 10 사용자 검증 (부록 A1·A8)</td></tr>
      <tr><td className="k">관찰 해석 → 개선·추가 검증·방향 전환</td><td>10 해석 · 11 v2 개선 · 12 결론 · 13 다음 단계</td></tr>
    </tbody>
  </table>
))

export const APPENDIX: SlideDef[] = [
  { C: A1, title: '초기 IDI 전체' },
  { C: A2, title: 'Issue Tree 상세' },
  { C: A3, title: 'Solution Tree 대안 비교' },
  { C: A4, title: '간편 진단 구성·로직' },
  { C: A5, title: '어휘 데이터' },
  { C: A6, title: '계획 생성·재조정 로직' },
  { C: A7, title: '진행률 계산' },
  { C: A8, title: 'v1 피드백 전체' },
  { C: A9, title: 'v1·v2 화면 비교' },
  { C: A10, title: '어휘 테스트 예시' },
  { C: A11, title: '개발 테스트·Git' },
  { C: A12, title: '평가 기준 대응표' },
]

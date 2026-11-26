import { TARGET_RAW } from '../lib/planner'
import { EXPERIENCES, EXP_META } from '../data/db'

export default function About() {
  return (
    <div style={{ maxWidth: 820 }}>
      <header className="page-head" style={{ gridTemplateColumns: '1fr' }}>
        <div>
          <div className="eyebrow">Methode · 이 서비스가 일하는 방식</div>
          <h1>근거, 계획, 한계</h1>
        </div>
      </header>
      <div className="stack">
        <section>
          <h2 className="section">무엇을 하는 서비스인가</h2>
          <p>
            B2 Sprint는 시험이 얼마 남지 않은 Goethe-Zertifikat B2 Lesen·Hören 수험생이 <b>무엇을, 왜, 어디서</b> 공부할지 바로 정할 수 있게 돕습니다.
            실제 수험 후기와 공식 시험 정보(Evidence), 내 점수·남은 기간에 맞춘 규칙 기반 계획(Strategy), 바로 풀 수 있는 연습과 기록(Action)을 한 흐름으로 묶었습니다.
          </p>
        </section>
        <section>
          <h2 className="section">계획은 어떻게 만들어지나</h2>
          <ol>
            <li>Teil별 정답률은 최근 연습 기록과 입력한 점수를 섞어 추정합니다. 둘 다 없으면 첫날 진단 과업을 배치합니다.</li>
            <li>우선순위 = 예상 감점 문항 수 × 단기 훈련 가능성(설계 가정) × 취약 표시 가중 × 유지 단계 감쇠.</li>
            <li>Lesen·Hören 시간은 목표 원점수 {TARGET_RAW}/30(합격선 18 + 여유 3)까지의 부족분에 비례해 30~70% 범위로 나눕니다.</li>
            <li>남은 기간에 따라 진단 → 집중 훈련 → 실전 모의 → 컨디션 조절 단계를 배치합니다(7·14·21·30일 등 어떤 기간에도 대응).</li>
            <li>오답노트에서 가장 많이 고른 원인에 따라 분석 과업의 종류(어휘·바꿔 말하기·받아쓰기·쉐도잉·선읽기)를 바꿉니다.</li>
          </ol>
          <p className="small muted">런타임 AI는 쓰지 않습니다. 같은 입력이면 항상 같은 계획이 나옵니다. 점수 상승 폭이나 합격 확률은 계산하지 않습니다.</p>
        </section>
        <section>
          <h2 className="section">데이터의 한계</h2>
          <ul>
            <li>수험 경험 {EXPERIENCES.length}건은 모두 공개 웹 문서입니다. {EXP_META.verificationMethod}</li>
            <li>{EXP_META.excluded}</li>
            <li>2주 전 12/30에서 출발한 사례처럼 정확히 같은 조건의 후기는 확인하지 못했습니다. 유사도는 "비슷한 조건/다른 조건" 목록으로만 보여 주고 % 수치를 만들지 않습니다.</li>
            <li>학원·어학교 사이트의 후기는 홍보 성격이 있을 수 있어 카드에 출처 유형을 표시했습니다.</li>
            <li>2019년 개정 이전 후기는 "구형식"으로 표시했습니다. 당시에는 영역 합산 방식이었기 때문에 지금의 모듈별 60점 기준과 다릅니다.</li>
            <li>"여러 후기에서 언급됨"은 효과가 입증되었다는 뜻이 아닙니다.</li>
          </ul>
        </section>
        <section>
          <h2 className="section">연습문제와 음원</h2>
          <ul>
            <li>모든 지문·스크립트·문항·해설은 공식 모델테스트의 Teil 구성(문항 수, 과제 형식, 권장 시간, 재생 횟수, 문제 읽기 시간)을 참고해 새로 만든 <b>비공식 AI 제작 문항</b>입니다. 기출이 아니며 같은 난이도를 보장하지 않습니다.</li>
            <li>듣기 음원은 기기의 독일어 음성 합성(SpeechSynthesis)을 우선 사용합니다. 기기마다 품질이 다르고, 독일어 음성이 없는 기기에서는 espeak-ng로 미리 만든 기계음 대체 음원을 재생합니다.</li>
            <li>실제 시험 음성(라디오 음질, 배경 소음, 다양한 억양)과는 차이가 크므로 공식 모델테스트 음원도 함께 쓰는 것을 권합니다.</li>
          </ul>
        </section>
        <section>
          <h2 className="section">개인정보</h2>
          <p>프로필·기록은 이 브라우저의 LocalStorage에만 저장되며 어떤 서버로도 보내지 않습니다. 기기 간 동기화는 지원하지 않고, 백업 파일 내보내기·복원으로 옮길 수 있습니다.</p>
        </section>
      </div>
    </div>
  )
}

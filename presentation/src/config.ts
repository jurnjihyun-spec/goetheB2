// 발표 설정. 공개 저장소에 실명이 남지 않도록 실명은 코드에 두지 않는다.
// 로컬 전용 실명 표기 (presentation/src/_local/config.local.ts, git 제외). 없으면 마스킹된 이름을 쓴다.
const local = Object.values(import.meta.glob<{ LOCAL_META?: { presenter?: string } }>('./_local/config.local.ts', { eager: true }))[0]?.LOCAL_META

export const META = {
  presenter: local?.presenter ?? 'BIT 39기 전00',
  round: 'AIP02 Round 2',
  product: 'machbar',
  tagline: '혼자서도 해낼 수 있으니까',
  productUrl: 'https://jurnjihyun-spec.github.io/goetheB2/',
  productUrlShort: 'jurnjihyun-spec.github.io/goetheB2',
}

export const USERS = {
  A: { name: '김00', type: '학원 수강형' },
  B: { name: '장00', type: '독학형' },
}

/** 장표 하단 출처 */
export const SRC = {
  founder: '출처: 최초 문제 발견자 경험 및 사전 가설 탐색',
  interview: '출처: AIP02 Round 2 사용자 검증',
  official: '출처: Goethe-Institut 공식 시험 안내 및 연습 자료',
  product: '출처: machbar 실제 프로덕트 및 프로젝트 데이터',
  round1: '출처: AIP02 Round 1 사용자 검증 (어디에 버리지?)',
}

// 발표 설정 — 사용자 이름 표기. 공개 저장소에 실명이 남지 않도록 실명은 코드에 두지 않는다.
// 실명으로 발표하려면 아래 name 값을 직접 바꾸고 SHOW_REAL_NAMES를 true로 설정한다.
export const SHOW_REAL_NAMES = false

export const META = {
  presenter: 'BIT 39기 전지현',
  round: 'AIP02 Round 2',
  product: 'B2 Sprint',
  productUrl: 'https://jurnjihyun-spec.github.io/goetheB2/',
  round1Url: 'https://jurnjihyun-spec.github.io/where-to-throw/',
  officialUrl: 'https://www.goethe.de/ins/kr/ko/spr/prf/ueb/pb2.html',
  modellsatzUrl: 'https://www.goethe.de/pro/relaunch/prf/materialien/B2/b2_modellsatz_erwachsene.pdf',
}

const USERS_RAW = {
  A: { name: '김00', masked: '김00' },
  B: { name: '장00', masked: '장00' },
}

export function userName(id: 'A' | 'B'): string {
  return SHOW_REAL_NAMES ? USERS_RAW[id].name : USERS_RAW[id].masked
}

/** 장표 하단 출처 표기 (요청서의 출처 구분 그대로) */
export const SRC = {
  founder: 'Source: 최초 문제 발견자 경험 및 사전 가설 탐색',
  interview: 'Source: AIP02 Round 2 대면 사용자 인터뷰',
  official: 'Source: Goethe-Institut 공식 시험 안내 및 연습 자료',
  product: 'Source: B2 Sprint 실제 프로덕트 및 프로젝트 데이터',
  kickoff: 'Source: BIT AIP Kick-off 자료',
  round1: 'Source: AIP02 Round 1 발표자료 및 사용자 검증',
}

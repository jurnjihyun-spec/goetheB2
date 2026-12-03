// 규칙 기반 학습 계획 생성기 (런타임 AI 없음).
// 입력: 프로필(시험일·영역·하루 시간·Teil별 정답 수·취약 유형·보유 자료), 연습 기록, 오답 원인.
// 출력: 시험 전날까지 날짜별 과업 목록. 같은 입력이면 항상 같은 계획을 만들어요.

import { TEILE, teilInfo, toPoints, RAW_PASS, type ModuleKey } from '../data/official'
import { STRATEGIES } from '../data/strategies'
import { setsFor, PRACTICE_MOCKS as MOCK_EXAMS } from '../data/practice'
import type { AppState, Profile, Attempt, WrongNote } from './storage'
import { addDays, daysBetween } from './storage'
import { dayOf, goalOf, goalFor, unseen, estimateMinutes as vocabMinutes, vocabTaskId, B2_WORDS } from './vocab'
import { AREA_INFO, type DiagArea } from '../data/diagnosis'

export type Phase = 'diagnose' | 'build' | 'simulate' | 'taper' | 'off'

export type TaskAction =
  | { type: 'practice'; setId: string; mode: 'exam' | 'study' }
  | { type: 'mock'; mockId: string }
  | { type: 'review' }
  | { type: 'external'; url: string; label: string }
  | { type: 'self'; label: string }
  | { type: 'vocab' }

export interface PlanTask {
  id: string
  date: string
  module: ModuleKey | 'both'
  teil: number | null
  title: string
  steps: string[]
  minutes: number
  reason: string
  strategyIds: string[]
  officialIds: string[]
  action: TaskAction
  kind: 'drill' | 'analysis' | 'vocab' | 'listening' | 'mock' | 'review' | 'rest'
}

export interface DayPlan {
  date: string
  index: number
  phase: Phase
  label: string
  tasks: PlanTask[]
  minutes: number
}

export interface TeilEstimate {
  module: ModuleKey
  teil: number
  items: number
  accuracy: number | null
  source: '연습 기록' | '입력한 점수' | '입력+연습' | '영역 점수에서 추정' | '정보 없음'
  expectedLost: number
  trainability: number
  priority: number
  share: number
  hard: boolean
  maintenance: boolean
  /** 간편 진단 결과로 높인 비중 (1 = 변화 없음) */
  diagBoost: number
}

export interface ModuleEstimate {
  module: ModuleKey
  projectedRaw: number | null
  projectedPoints: number | null
  known: boolean
  share: number
  status: 'unknown' | 'below' | 'borderline' | 'safe'
}

export interface Plan {
  daysLeft: number
  days: DayPlan[]
  teile: TeilEstimate[]
  modules: ModuleEstimate[]
  causeTop: { cause: string; count: number }[]
  notes: string[]
}

// ── 규칙 상수 (README 「학습 계획 알고리즘」 참고) ──

/** 단기(수일~수주) 훈련으로 개선을 노리기 쉬운 정도. 설계 가정이며 검증된 효과 수치가 아니에요. */
export const TRAINABILITY: Record<string, { value: number; why: string }> = {
  'lesen-1': { value: 0.8, why: '진술↔지문의 바꿔 말하기를 찾는 연습을 반복할 수 있다 (S04).' },
  'lesen-2': { value: 0.9, why: '빈칸 앞뒤의 연결어·대명사 단서와 소거법이라는 구체적 절차가 있다 (S10).' },
  'lesen-3': { value: 0.7, why: '세부 이해는 어휘·독해력 영향이 커서 단기 효과가 상대적으로 제한돼요.' },
  'lesen-4': { value: 0.85, why: '핵심 논지 요약 + 남는 의견 1개 소거라는 절차를 연습할 수 있어요.' },
  'lesen-5': { value: 0.9, why: '규정문 어휘가 반복되는 편이라 어휘 정리로 대비할 수 있다 (S03). 3문항뿐이에요.' },
  'hoeren-1': { value: 0.85, why: '15초 선읽기와 숫자·변경 정보 포착은 형식 훈련 효과를 기대할 수 있다 (S07).' },
  'hoeren-2': { value: 0.75, why: '두 번 재생되며, 질문–답변 구조를 따라가는 연습이 가능해요.' },
  'hoeren-3': { value: 0.8, why: '화자별 입장 분류를 미리 해 두는 선읽기 전략이 있다 (S07, JP-12).' },
  'hoeren-4': { value: 0.75, why: '두 번 재생되지만 8문항을 90초에 읽어야 해 선읽기 훈련이 중요해요.' },
}

/** 목표 원점수: 합격선 18 + 안전 여유 3.
 *  근거: 모의고사 체감보다 실제 점수가 약 5점 낮았다는 후기(KR-01), 1문항 차이로 불합격한 사례(JP-09). */
export const TARGET_RAW = 21

const LESEN_CAUSES = ['어휘 부족', '문장 구조 이해 부족', '패러프레이징 연결 실패', '근거 문장 탐색 실패', '시간 부족', '부주의']
const HOEREN_CAUSES = ['말하는 속도를 따라가지 못함', '아는 단어를 소리로 인식하지 못함', '어휘 부족', '선택지의 의미를 이해하지 못함', '핵심·세부 정보 구분 실패', '집중력 저하']
export const CAUSES = { lesen: LESEN_CAUSES, hoeren: HOEREN_CAUSES }

function modulesOf(p: Profile): ModuleKey[] {
  return p.modules === 'both' ? ['lesen', 'hoeren'] : [p.modules]
}

function latestAttempt(attempts: Attempt[], module: ModuleKey, teil: number): Attempt | undefined {
  const list = attempts.filter((a) => a.module === module && a.teil === teil)
  return list[list.length - 1]
}

export function estimateTeile(p: Profile, attempts: Attempt[]): TeilEstimate[] {
  const result: TeilEstimate[] = []
  for (const m of modulesOf(p)) {
    const modScore = m === 'lesen' ? p.lesenScore : p.hoerenScore
    for (const t of TEILE.filter((x) => x.module === m)) {
      const key = `${m}-${t.teil}`
      const reported = p.teilScores[key]
      const att = latestAttempt(attempts, m, t.teil)
      let accuracy: number | null = null
      let source: TeilEstimate['source'] = '정보 없음'
      const repAcc = reported != null ? Math.min(1, reported / t.items) : null
      const attAcc = att ? att.correct / att.total : null
      if (repAcc != null && attAcc != null) {
        accuracy = 0.6 * attAcc + 0.4 * repAcc
        source = '입력+연습'
      } else if (attAcc != null) {
        accuracy = attAcc
        source = '연습 기록'
      } else if (repAcc != null) {
        accuracy = repAcc
        source = '입력한 점수'
      } else if (modScore != null) {
        accuracy = Math.min(1, modScore / 30)
        source = '영역 점수에서 추정'
      }
      const tr = TRAINABILITY[key].value
      const diagBoost = diagnosisBoost(p, key)
      const hard = p.hardest.includes(key)
      const maintenance = accuracy != null && accuracy >= 0.8
      const effAcc = accuracy ?? 0.5
      const expectedLost = (1 - effAcc) * t.items
      // 우선순위 = 예상 감점 문항 수 × 단기 훈련 가능성 × 자기 보고 취약 가중 × 유지 단계 감쇠
      let priority = expectedLost * tr * (hard ? 1.25 : 1) * (maintenance ? 0.5 : 1)
      if (accuracy == null) priority = Math.max(priority, 1) // 정보 없음 → 진단 대상
      priority *= diagBoost
      result.push({ module: m, teil: t.teil, items: t.items, accuracy, source, expectedLost, trainability: tr, priority, share: 0, hard, maintenance, diagBoost })
    }
  }
  for (const m of modulesOf(p)) {
    const list = result.filter((r) => r.module === m)
    const sum = list.reduce((s, r) => s + r.priority, 0) || 1
    for (const r of list) r.share = r.priority / sum
  }
  return result
}

/** 간편 진단 영역 정답률이 낮을수록 관련 Teil 비중을 높인다: 1 + 0.6 × (1 − 정답률), 여러 영역이면 큰 값 */
export function diagnosisBoost(p: Profile, teilKey: string): number {
  const areas = p.diagnosis?.areas
  if (!areas) return 1
  let b = 1
  for (const [area, r] of Object.entries(areas) as [DiagArea, { correct: number; total: number }][]) {
    if (!r || !r.total || !AREA_INFO[area].teile.includes(teilKey)) continue
    b = Math.max(b, 1 + 0.6 * (1 - r.correct / r.total))
  }
  return Math.round(b * 100) / 100
}

export function estimateModules(p: Profile, teile: TeilEstimate[]): ModuleEstimate[] {
  const mods = modulesOf(p)
  const est: ModuleEstimate[] = mods.map((m) => {
    const list = teile.filter((t) => t.module === m)
    const known = list.every((t) => t.accuracy != null)
    const anyKnown = list.some((t) => t.accuracy != null)
    const raw = anyKnown ? list.reduce((s, t) => s + (t.accuracy ?? avgKnown(list)) * t.items, 0) : null
    const projectedRaw = raw == null ? null : Math.round(raw * 10) / 10
    const status: ModuleEstimate['status'] =
      projectedRaw == null ? 'unknown' : projectedRaw < RAW_PASS ? 'below' : projectedRaw < TARGET_RAW ? 'borderline' : 'safe'
    return { module: m, projectedRaw, projectedPoints: projectedRaw == null ? null : toPoints(Math.round(projectedRaw)), known, share: 1, status }
  })
  if (est.length === 2) {
    // Lesen–Hören 균형: 목표(21)까지의 부족분 비율로 0.5에서 최대 ±0.2 조정, 30~70% 범위
    // 점수를 모르는 영역은 Teil 정답률 기본값(50%)과 같게 15/30으로 가정
    const def = est.map((e) => Math.max(0, TARGET_RAW - (e.projectedRaw ?? 15)))
    const total = def[0] + def[1]
    let s0 = total === 0 ? 0.5 : 0.5 + 0.4 * ((def[0] - def[1]) / total) * 0.5
    s0 = Math.min(0.7, Math.max(0.3, s0))
    est[0].share = s0
    est[1].share = 1 - s0
  }
  return est
}

function avgKnown(list: TeilEstimate[]): number {
  const k = list.filter((t) => t.accuracy != null)
  return k.length ? k.reduce((s, t) => s + (t.accuracy as number), 0) / k.length : 0.5
}

export function causeCounts(notes: Record<string, WrongNote>): { cause: string; count: number }[] {
  const c: Record<string, number> = {}
  for (const n of Object.values(notes)) {
    if (n.resolved) continue
    for (const cause of n.causes) c[cause] = (c[cause] ?? 0) + 1
  }
  return Object.entries(c)
    .map(([cause, count]) => ({ cause, count }))
    .sort((a, b) => b.count - a.count)
}

// ── 과업 템플릿 ──

interface Ctx {
  p: Profile
  attempts: Attempt[]
  usedSets: Set<string>
  causes: { cause: string; count: number }[]
  ownBooks: boolean
}

function practiceSource(ctx: Ctx, module: ModuleKey, teil: number, date: string): { action: TaskAction; label: string } {
  const sets = setsFor(module, teil)
  const fresh = sets.find((s) => !ctx.attempts.some((a) => a.setId === s.id) && !ctx.usedSets.has(`${s.id}:exam`))
  if (fresh) {
    ctx.usedSets.add(`${fresh.id}:exam`)
    return { action: { type: 'practice', setId: fresh.id, mode: 'exam' }, label: `이 사이트 연습 문제 「${fresh.title}」` }
  }
  // 앱 내 세트를 이미 풀었다면 → 공식 모델테스트 Teil 또는 보유 교재
  const officialKey = `official:${module}:${teil}`
  if (!ctx.usedSets.has(officialKey)) {
    ctx.usedSets.add(officialKey)
    const url = module === 'lesen' ? 'https://bfu.goethe.de/b2_mod_2MX6/lesen.php' : 'https://bfu.goethe.de/b2_mod_2MX6/hoeren.php'
    return { action: { type: 'external', url, label: '공식 모델테스트 열기' }, label: `Goethe 공식 모델테스트 ${module === 'lesen' ? 'Lesen' : 'Hören'} Teil ${teil}` }
  }
  if (ctx.ownBooks) {
    return { action: { type: 'self', label: '보유 교재로 풀기' }, label: `보유 교재의 ${module === 'lesen' ? 'Lesen' : 'Hören'} Teil ${teil} 1세트` }
  }
  // 재풀이(학습 모드)
  const again = sets[(daysBetween('2000-01-01', date) + teil) % sets.length]
  return { action: { type: 'practice', setId: again.id, mode: 'study' }, label: `연습 세트 ${again.id} 다시 풀기(연습 모드)` }
}

function lesenBundle(ctx: Ctx, teil: number, date: string, minutes: number, est: TeilEstimate): PlanTask[] {
  const info = teilInfo('lesen', teil)
  const src = practiceSource(ctx, 'lesen', teil, date)
  const tasks: PlanTask[] = []
  const accText = est.accuracy == null ? '정답률 정보 없음(진단 필요)' : `추정 정답률 ${Math.round(est.accuracy * 100)}%`
  const baseReason = `Lesen Teil ${teil}(${info.items}문항): ${accText}, 예상 감점 약 ${est.expectedLost.toFixed(1)}문항. ${TRAINABILITY[`lesen-${teil}`].why}`
  const drillMin = info.suggestedMinutes ?? 12
  tasks.push({
    id: `${date}:L${teil}:drill`, date, module: 'lesen', teil, kind: 'drill',
    title: `Lesen Teil ${teil} 문제 풀기 (${drillMin}분 타이머)`,
    steps: [`${src.label}`, `타이머 ${drillMin}분, 시간이 끝나면 멈추기`, '채점하면 틀린 문제가 오답노트에 자동 저장돼요'],
    minutes: drillMin + 3, reason: baseReason, strategyIds: ['S01', ...(teil === 2 ? ['S10'] : [])], officialIds: ['O-MODELLSATZ'], action: src.action,
  })
  let left = minutes - (drillMin + 3)
  const topLesenCause = ctx.causes.find((c) => LESEN_CAUSES.includes(c.cause))?.cause
  const analysis: PlanTask = {
    id: `${date}:L${teil}:evidence`, date, module: 'lesen', teil, kind: 'analysis',
    title: '틀린 문제의 근거 문장 찾기',
    steps: ['지문에서 정답의 근거 문장에 밑줄', '내가 고른 선택지가 틀린 이유를 한 줄로 기록', '오답노트에서 틀린 이유 고르기'],
    minutes: 15, reason: '모의고사를 많이 푸는 것보다 한 세트를 근거와 함께 정밀 복습하는 편이 효과적이었다는 후기가 있다(JP-01, KR-01). 남은 모의고사가 적은 상황에도 맞는 방법이에요.',
    strategyIds: ['S02'], officialIds: [], action: { type: 'review' },
  }
  const para: PlanTask = {
    id: `${date}:L${teil}:para`, date, module: 'lesen', teil, kind: 'analysis',
    title: '바꿔 말한 표현 5쌍 정리하기',
    steps: ['정답 선택지의 표현과 지문 원문 표현을 짝지어 적기', '예: "Was mir fehlt" ↔ "vermisst"', '같은 단어가 겹치는데 오답인 선택지도 하나 찾아 적기'],
    minutes: 10, reason: topLesenCause === '패러프레이징 연결 실패' ? '오답노트에서 "패러프레이징 연결 실패"가 가장 많이 선택됐어요.' : `Teil ${teil}은 진술과 지문 사이의 바꿔 말하기를 알아보는 능력을 요구한다(공식 형식).`,
    strategyIds: ['S04'], officialIds: ['O-TESTBESCHREIBUNG'], action: { type: 'self', label: '노트에 정리' },
  }
  const vocab: PlanTask = {
    id: `${date}:L${teil}:vocab`, date, module: 'lesen', teil, kind: 'vocab',
    title: teil === 5 ? '규정문 단어 15개 정리하기' : '오늘 지문의 모르는 단어 15개 정리하기',
    steps: ['단어만 적지 말고 지문 속 문장째로 기록', '정답 판단에 영향을 준 단어에 ★ 표시', '다음 날 첫 10분에 복습'],
    minutes: 10, reason: '문제집·지문에서 만난 단어를 수집했다는 후기가 가장 많다(10건). 다만 언급 수는 효과의 증거가 아니에요.',
    strategyIds: ['S03'], officialIds: [], action: { type: 'self', label: '단어 노트' },
  }
  const order: PlanTask[] = []
  if (topLesenCause === '어휘 부족') order.push(vocab, analysis, para)
  else if (topLesenCause === '패러프레이징 연결 실패') order.push(para, analysis, vocab)
  else if (topLesenCause === '시간 부족') {
    order.push({
      id: `${date}:L${teil}:timing`, date, module: 'lesen', teil, kind: 'drill',
      title: 'Teil별 시간 배분 연습하기',
      steps: ['공식 권장 시간대로 Teil별 종료 시각을 미리 적어 두기', '막히는 문항은 표시 후 넘어가기', '마지막 5분은 답안지 옮기기'],
      minutes: 10, reason: '오답노트에서 "시간 부족"이 가장 많이 선택됐어요. Teil별 권장 시간은 공식 모델테스트 기준이에요.',
      strategyIds: ['S08'], officialIds: ['O-MODELLSATZ'], action: { type: 'self', label: '체크포인트 메모' },
    }, analysis, vocab)
  } else order.push(analysis, para, vocab)
  for (const t of order) {
    if (left >= t.minutes) {
      tasks.push(t)
      left -= t.minutes
    }
  }
  return tasks
}

function hoerenBundle(ctx: Ctx, teil: number, date: string, minutes: number, est: TeilEstimate): PlanTask[] {
  const info = teilInfo('hoeren', teil)
  const src = practiceSource(ctx, 'hoeren', teil, date)
  const accText = est.accuracy == null ? '정답률 정보 없음(진단 필요)' : `추정 정답률 ${Math.round(est.accuracy * 100)}%`
  const baseReason = `Hören Teil ${teil}(${info.items}문항, ${info.plays}회 재생, 문제 읽기 ${info.readingSeconds}초): ${accText}, 예상 감점 약 ${est.expectedLost.toFixed(1)}문항. ${TRAINABILITY[`hoeren-${teil}`].why}`
  const tasks: PlanTask[] = []
  tasks.push({
    id: `${date}:H${teil}:drill`, date, module: 'hoeren', teil, kind: 'drill',
    title: `Hören Teil ${teil} 문제 풀기 (실전처럼 ${info.plays}번 듣기)`,
    steps: [src.label, '정해진 횟수만 듣고 스크립트는 보지 않기', '채점하면 틀린 문제가 자동 저장돼요'],
    minutes: teil === 1 ? 12 : 15, reason: baseReason, strategyIds: ['S07', 'S01'], officialIds: ['O-MODELLSATZ'], action: src.action,
  })
  let left = minutes - (teil === 1 ? 12 : 15)
  const top = ctx.causes.find((c) => HOEREN_CAUSES.includes(c.cause))?.cause
  const script: PlanTask = {
    id: `${date}:H${teil}:script`, date, module: 'hoeren', teil, kind: 'analysis',
    title: '스크립트 보면서 다시 듣기',
    steps: ['연습 모드에서 한 문장씩 재생', '정답 근거 문장 확인', '놓친 이유를 오답노트에 기록'],
    minutes: 15, reason: '먼저 스크립트 없이 풀고 나중에 스크립트로 확인하는 방법이 후기에 나온다(EN-05, JP-04).',
    strategyIds: ['S05', 'S02'], officialIds: [], action: { type: 'review' },
  }
  const dictation: PlanTask = {
    id: `${date}:H${teil}:dict`, date, module: 'hoeren', teil, kind: 'listening',
    title: '놓친 문장 2~3개 받아쓰기',
    steps: ['연습 모드에서 그 문장만 반복 재생', '받아쓴 뒤 스크립트와 비교', '안 들린 단어를 소리 내어 3번 읽기'],
    minutes: 10, reason: top === '아는 단어를 소리로 인식하지 못함' ? '오답노트에서 "아는 단어를 소리로 인식하지 못함"이 가장 많이 선택됐어요.' : '받아쓰기로 놓친 부분을 찾은 뒤 Hören에 합격한 사례가 있다(JP-04, 3회 불합격 후 합격).',
    strategyIds: ['S05'], officialIds: [], action: { type: 'review' },
  }
  const shadow: PlanTask = {
    id: `${date}:H${teil}:shadow`, date, module: 'hoeren', teil, kind: 'listening',
    title: '1분 쉐도잉 하기',
    steps: ['모르는 단어 해결 → 소리 내어 읽기', '음원보다 약간 늦게 따라 말하기', '마지막엔 스크립트 없이'],
    minutes: 10, reason: top === '말하는 속도를 따라가지 못함' ? '오답노트에서 "말하는 속도를 따라가지 못함"이 가장 많이 선택됐어요.' : '스크립트 기반 단계별 쉐도잉을 소개한 후기가 있다(KR-02, JP-11).',
    strategyIds: ['S06'], officialIds: [], action: { type: 'review' },
  }
  const preview: PlanTask = {
    id: `${date}:H${teil}:preview`, date, module: 'hoeren', teil, kind: 'drill',
    title: `문제 미리 읽기 연습 (${info.readingSeconds}초)`,
    steps: ['타이머를 켜고 문항·선택지의 핵심어에만 동그라미', 'Teil 3은 진술을 찬성/반대로 미리 분류', '음성이 시작되면 읽기를 멈춰요'],
    minutes: 8, reason: top === '선택지의 의미를 이해하지 못함' ? '오답노트에서 "선택지의 의미를 이해하지 못함"이 가장 많이 선택됐어요.' : '문제 읽기 시간이 짧아 들으면서 동시에 읽기가 어렵다는 후기가 반복된다(EN-03, EN-06, KR-02).',
    strategyIds: ['S07'], officialIds: ['O-MODELLSATZ'], action: { type: 'self', label: '타이머로 연습' },
  }
  const order: PlanTask[] = []
  if (top === '말하는 속도를 따라가지 못함') order.push(shadow, script, dictation)
  else if (top === '아는 단어를 소리로 인식하지 못함') order.push(dictation, script, shadow)
  else if (top === '선택지의 의미를 이해하지 못함') order.push(preview, script, dictation)
  else order.push(script, preview, dictation, shadow)
  for (const t of order) {
    if (left >= t.minutes) {
      tasks.push(t)
      left -= t.minutes
    }
  }
  return tasks
}

function wrongReviewTask(date: string, count: number): PlanTask {
  const n = Math.min(count, 6)
  return {
    id: `${date}:review`, date, module: 'both', teil: null, kind: 'review',
    title: `오답노트 ${n}문제 다시 풀기`,
    steps: ['기록 화면의 오답노트에서 "다시 풀기"', '정답 근거를 소리 내어 설명할 수 있으면 "해결" 표시'],
    minutes: 10 + n, reason: `해결하지 않은 오답이 ${count}개 있어요. 같은 세트를 다시 풀며 근거를 설명하는 복습은 S02 전략에 해당해요.`,
    strategyIds: ['S02'], officialIds: [], action: { type: 'review' },
  }
}

function mockTask(date: string, module: ModuleKey, ctx: Ctx, final: boolean): PlanTask {
  const appMock = MOCK_EXAMS.find((m) => m.module === module)!
  const usedApp = ctx.attempts.some((a) => a.module === module && a.mode === 'exam' && appMock.setIds.includes(a.setId)) || ctx.usedSets.has(`mock:${appMock.id}`)
  const minutes = module === 'lesen' ? 65 : 40
  let action: TaskAction
  let src: string
  if (!usedApp && !final) {
    ctx.usedSets.add(`mock:${appMock.id}`)
    action = { type: 'mock', mockId: appMock.id }
    src = 'machbar 전체 모의고사'
  } else if (!ctx.usedSets.has(`official-mock:${module}`)) {
    ctx.usedSets.add(`official-mock:${module}`)
    action = { type: 'external', url: 'https://www.goethe.de/pro/relaunch/prf/materialien/B2/b2_modellsatz_erwachsene.pdf', label: '공식 Modellsatz PDF' }
    src = 'Goethe 공식 Modellsatz (아직 풀지 않았다면)'
  } else if (ctx.ownBooks) {
    action = { type: 'self', label: '보유 교재 모의고사' }
    src = '보유 교재의 모의고사 1회분'
  } else {
    action = { type: 'external', url: 'https://www.klett-sprachen.de/modellpruefung-2-goethe-zertifikat-b2/t-260/NP00810000181', label: '추가 모의고사(유료) 보기' }
    src = '추가 모의고사가 필요합니다 · 자료 페이지 참고'
  }
  return {
    id: `${date}:mock:${module}`, date, module, teil: null, kind: 'mock',
    title: `${module === 'lesen' ? 'Lesen' : 'Hören'} 모의고사 한 회 (${minutes}분)`,
    steps: [src, module === 'lesen' ? 'Teil별 체크포인트 18·12·12·12·6분, 마지막 5분 답안 옮기기' : 'Teil 1·3은 1회, Teil 2·4는 2회 재생. 듣기 후 5분 동안 답안 옮기기', '점수를 Teil별로 기록 → 계획이 자동 조정돼요'],
    minutes: minutes + 5,
    reason: final
      ? '시험 2~3일 전 실전 리허설. 실제 시험이 모의고사보다 어렵게 느껴졌다는 후기(KR-01, EN-04)가 있으므로 결과에 일희일비하지 말고 시간 배분만 점검해요.'
      : '시간 제한 모의고사로 Teil별 시간 배분과 집중력 유지를 점검해요. 듣기를 오래 본 뒤 집중력이 떨어졌다는 후기도 있다(EN-06).',
    strategyIds: ['S01', 'S08'], officialIds: ['O-MODELLSATZ', 'O-DFB'], action,
  }
}

// ── 메인 ──
const B2_TOTAL = B2_WORDS.length

/** Round 4 v2: 그날의 기본 공부 시간 (평일 / 주말 구분) */
export function baseMinutes(p: Profile, date: string): number {
  const wd = new Date(date + 'T00:00:00').getDay()
  if ((wd === 0 || wd === 6) && p.weekendMinutes != null) return Math.max(0, p.weekendMinutes)
  return Math.max(30, p.dailyMinutes)
}

/** 날짜별 실제 공부 가능 시간: 기본 시간 + 날짜별 조정(줄이기·늘리기·쉬는 날·직접 입력). 0이면 쉬는 날 */
export function capFor(state: AppState, date: string): number {
  const p = state.profile
  if (!p) return 0
  const base = baseMinutes(p, date)
  const ov = state.adjust.overrides[date]
  if (!ov) return base
  if (ov.minutes != null) return ov.minutes
  const ref = base || Math.max(30, p.dailyMinutes) // 주말 쉬는 날을 "평소대로"로 되돌리면 평일 시간
  return ov.mode === 'off' ? 0 : ov.mode === 'less' ? Math.round(ref * 0.5) : ov.mode === 'more' ? Math.round(ref * 1.5) : ref
}

export function generatePlan(state: AppState, today: string): Plan | null {
  const p = state.profile
  if (!p) return null
  const daysLeft = daysBetween(today, p.examDate)
  const teile = estimateTeile(p, state.attempts)
  const modules = estimateModules(p, teile)
  const causes = causeCounts(state.wrongNotes)
  const notes: string[] = []
  const days: DayPlan[] = []
  if (daysLeft <= 0) {
    return { daysLeft, days, teile, modules, causeTop: causes.slice(0, 3), notes: ['시험일이 오늘이거나 이미 지났어요. 프로필에서 시험일을 수정하세요.'] }
  }
  const ctx: Ctx = {
    p, attempts: state.attempts, usedSets: new Set(), causes,
    ownBooks: p.materials.some((m) => m.startsWith('book')),
  }
  const mods = modulesOf(p)
  const budget = Math.max(30, p.dailyMinutes)
  const N = daysLeft // 오늘 ~ 시험 전날
  const unknownTeile = teile.filter((t) => t.accuracy == null)
  const openWrong = Object.values(state.wrongNotes).filter((n) => !n.resolved).length

  // 모의고사 일정: 21일+ → 3회, 10일+ → 2회, 5일+ → 1회 (모듈별). 마지막은 시험 3일 전.
  const mockCount = N >= 21 ? 3 : N >= 10 ? 2 : N >= 5 ? 1 : 0
  const mockDays = new Map<number, ModuleKey[]>()
  // 쉬는 날에 모의고사가 걸리면 가까운 앞쪽 학습일로, 없으면 뒤쪽 학습일로 옮긴다
  const isOff = (i: number) => capFor(state, addDays(today, i)) <= 0
  const shiftOff = (idx: number) => {
    for (let k = idx; k >= 1; k--) if (!isOff(k) && !mockDays.has(k)) return k
    for (let k = idx + 1; k < N - 1; k++) if (!isOff(k) && !mockDays.has(k)) return k
    return -1
  }
  for (let k = 0; k < mockCount; k++) {
    const idx = shiftOff(N - 3 - k * Math.max(3, Math.floor((N - 3) / (mockCount + 1))))
    if (idx < 1) continue
    // 두 영역 모두면 하루 예산이 충분할 때 같은 날, 아니면 이틀에 나눔
    if (mods.length === 2 && capFor(state, addDays(today, idx)) < 120) {
      mockDays.set(idx, ['lesen'])
      if (idx - 1 >= 1 && !mockDays.has(idx - 1) && !isOff(idx - 1)) mockDays.set(idx - 1, ['hoeren'])
      else mockDays.set(idx, ['lesen', 'hoeren'])
    } else mockDays.set(idx, mods)
  }

  // Teil 순환: 가중치 기반 smooth round-robin (모듈별)
  const rr: Record<string, Record<number, number>> = {}
  for (const m of mods) {
    rr[m] = {}
    for (const t of teile.filter((x) => x.module === m)) rr[m][t.teil] = 0
  }
  function nextTeil(m: ModuleKey): TeilEstimate {
    const list = teile.filter((x) => x.module === m)
    for (const t of list) rr[m][t.teil] += t.share
    let best = list[0]
    for (const t of list) if (rr[m][t.teil] > rr[m][best.teil]) best = t
    rr[m][best.teil] -= 1
    return best
  }

  let dayCap = budget
  function fillBuild(date: string, i: number, tasks: PlanTask[], remaining: number, useMods: ModuleKey[]): number {
    if (openWrong > 0 && i % 2 === 1 && !tasks.some((t) => t.kind === 'review')) {
      const t = wrongReviewTask(date, openWrong)
      tasks.push(t)
      remaining -= t.minutes
    }
    // 두 영역 몫이 각각 25분이 안 되면(짧은 날·어휘 뒤 남은 시간) 하루 한 영역씩 번갈아 배정
    if (useMods.length === 2 && remaining * Math.min(...modules.map((x) => x.share)) < 25 && remaining >= 25) {
      const [a, b] = [...modules].sort((x, y) => y.share - x.share)
      // 비중이 큰 영역을 더 자주: 비중 0.6 이상이면 3일 중 2일
      const pick = a.share >= 0.6 ? (i % 3 === 2 ? b.module : a.module) : (i % 2 === 0 ? a.module : b.module)
      useMods = [pick]
    }
    const shares = useMods.length === mods.length ? modules : useMods.map((m) => ({ ...modules.find((x) => x.module === m)!, share: 1 / useMods.length }))
    for (const m of useMods) {
      const share = shares.find((x) => x.module === m)!.share
      let left = Math.round(remaining * share)
      let guard = 0
      while (left >= 25 && guard < 3) {
        const t = nextTeil(m)
        const bundleMin = Math.min(left, 55)
        const bundle = m === 'lesen' ? lesenBundle(ctx, t.teil, date, bundleMin, t) : hoerenBundle(ctx, t.teil, date, bundleMin, t)
        for (const b of bundle) {
          if (!tasks.some((x) => x.id === b.id)) {
            tasks.push(b)
            left -= b.minutes
          }
        }
        guard++
      }
    }
    return dayCap - tasks.reduce((s, t) => s + t.minutes, 0)
  }

  // 어휘: 남은 미학습 단어를 학습일마다 목표 수만큼 배정
  const goal = goalOf(state)
  let unseenLeft = unseen(state).length
  let hasLearned = Object.keys(state.vocab.words).length > 0
  const startMode = p.startMode ?? 'mock'
  const adj = state.adjust

  for (let i = 0; i < N; i++) {
    const date = addDays(today, i)
    const isLast = i === N - 1 && N >= 3
    const tasks: PlanTask[] = []
    let phase: Phase = 'build'
    let label = '집중 연습'
    // 날짜별 조정: 줄이기 50%, 늘리기 150%, 쉬는 날 0, 직접 입력
    const ov = adj.overrides[date]
    const cap = capFor(state, date)
    if (cap <= 0) {
      days.push({ date, index: i, phase: 'off', label: '쉬는 날', tasks: [], minutes: 0 })
      continue
    }
    // 다른 날에서 옮겨 온 과업만큼 그날 새로 만드는 과업을 줄인다
    const carriedMin = (adj.carry[date] ?? []).reduce((s, id) => s + (adj.pool[id]?.minutes ?? 0), 0)
    dayCap = Math.max(0, cap - carriedMin)
    let remaining = dayCap

    // 오늘의 B2 어휘 (문제풀이와 별개, 매 학습일)
    {
      let nNew: number, nRev: number | null
      if (i === 0) {
        const d = dayOf(state, date)
        nNew = d.newIds.length
        nRev = d.reviewIds.length
      } else {
        nNew = Math.min(goalFor(state, date), Math.max(0, unseenLeft))
        nRev = hasLearned ? null : 0 // 미래 복습 수는 그날 학습 결과에 따라 정해진다
      }
      unseenLeft -= nNew
      if (nNew > 0) hasLearned = true
      const min = nRev == null ? vocabMinutes(nNew, 0) + 5 : vocabMinutes(nNew, nRev)
      if (min > 0 && (nNew > 0 || nRev !== 0)) {
        const title = nNew > 0 ? `B2 어휘 ${nNew}개 학습${nRev ? ` + 복습 ${nRev}개` : nRev == null ? ' + 복습' : ''}` : `B2 어휘 복습${nRev ? ` ${nRev}개` : ''}`
        tasks.push({
          id: vocabTaskId(date), date, module: 'both', teil: null, kind: 'vocab', title,
          steps: ['단어장 › B2 어휘 학습에서 오늘의 단어 시작', '독일어를 보고 뜻을 떠올린 뒤 카드를 뒤집어 확인', '알아요 · 헷갈려요 · 몰라요 고르기. 모르는 단어는 다음 날 다시 나와요', '오늘 단어를 모두 고르면 자동으로 완료돼요'],
          minutes: min,
          reason: `문제풀이와 별개로 매일 B2 대비 어휘(${B2_TOTAL}개)를 학습해요. 하루 신규 ${goal}개 기준이며 목표는 단어장이나 계획 수정에서 바꿀 수 있어요.`,
          strategyIds: ['S03'], officialIds: [], action: { type: 'vocab' },
        })
        remaining -= min
      }
    }

    if (i === 0 && unknownTeile.length > 0 && startMode === 'mock') {
      phase = 'diagnose'
      label = '실력 확인'
      // 정보가 없는 Teil을 앱 세트로 진단 (예산 안에서)
      for (const t of unknownTeile) {
        const info = teilInfo(t.module, t.teil)
        const set = setsFor(t.module, t.teil)[0]
        const min = (info.suggestedMinutes ?? (t.teil === 1 ? 10 : 12)) + 3
        if (remaining < min) break
        ctx.usedSets.add(`${set.id}:exam`)
        tasks.push({
          id: `${date}:diag:${t.module}${t.teil}`, date, module: t.module, teil: t.teil, kind: 'drill',
          title: `${t.module === 'lesen' ? 'Lesen' : 'Hören'} Teil ${t.teil} 실력 확인하기`,
          steps: ['실제 시험처럼 시간을 재고 한 번 풀어 보세요', '점수가 자동으로 기록되고 계획에 반영돼요'],
          minutes: min, reason: '아직 이 Teil 점수를 몰라요. 짐작으로 시간을 나누지 않도록 먼저 한 번 풀어서 지금 실력을 확인해요.',
          strategyIds: ['S08'], officialIds: ['O-MODELLSATZ'], action: { type: 'practice', setId: set.id, mode: 'exam' },
        })
        remaining -= min
      }
      const knownMods = mods.filter((m) => !unknownTeile.some((t) => t.module === m))
      if (remaining >= 25 && knownMods.length) remaining = fillBuild(date, i, tasks, remaining, knownMods)
    } else if (isLast) {
      phase = 'taper'
      label = '마무리'
      if (openWrong > 0) tasks.push(wrongReviewTask(date, openWrong))
      for (const m of mods) {
        const info = teilInfo(m, m === 'lesen' ? 1 : 1)
        tasks.push({
          id: `${date}:taper:${m}`, date, module: m, teil: null, kind: 'rest',
          title: `${m === 'lesen' ? 'Lesen' : 'Hören'} 시험 순서·시간 마지막 확인`,
          steps: m === 'lesen'
            ? ['Teil별 권장 시간 18·12·12·12·6분 + 답안 옮기기 5분', '사전·휴대폰 사용 불가(시행 규정). 필기구 등 세부 규정은 시험장 안내 확인', '새 문제는 풀지 않아요']
            : ['재생: Teil 1·3은 1회, Teil 2·4는 2회', '문제 읽기 시간: 15초 / 90초 / 60초 / 90초', '안내 방송 시간에 다음 문항을 미리 읽기'],
          minutes: 10, reason: '시험 전날에는 새 내용보다 형식 확인과 휴식을 먼저 챙겨요. (일반적인 학습 관리 원칙이며 특정 후기의 효과 근거는 아니에요.)',
          strategyIds: ['S08', 'S07'], officialIds: ['O-DFB', 'O-MODELLSATZ'], action: { type: 'self', label: info ? '체크리스트' : '' },
        })
      }
    } else if (mockDays.has(i)) {
      phase = 'simulate'
      label = '모의고사'
      for (const m of mockDays.get(i)!) {
        const final = i === N - 3
        const t = mockTask(date, m, ctx, final)
        tasks.push(t)
        remaining -= t.minutes
      }
      if (remaining >= 25) {
        tasks.push({
          id: `${date}:mockreview`, date, module: 'both', teil: null, kind: 'analysis',
          title: '모의고사 틀린 문제 근거 찾기',
          steps: ['Lesen: 지문 근거 문장 표시', 'Hören: 스크립트 해당 구간 다시 듣기', '오답 원인 기록'],
          minutes: Math.min(30, remaining), reason: '모의고사는 푼 뒤 근거를 확인해야 다음 계획의 Teil 우선순위가 정확해져요.',
          strategyIds: ['S02'], officialIds: [], action: { type: 'review' },
        })
      }
    } else {
      remaining = fillBuild(date, i, tasks, remaining, mods)
    }
    if (ov && ov.mode !== 'normal') label = ov.mode === 'less' ? `${label} · 줄임` : ov.mode === 'more' ? `${label} · 늘림` : label
    days.push({ date, index: i, phase, label, tasks, minutes: tasks.reduce((s, t) => s + t.minutes, 0) })
  }

  if (N >= 2 && vocabMinutes(goal, 0) + 5 > budget * 0.5) notes.push(`하루 공부 시간(${budget}분)에 비해 신규 어휘 목표(${goal}개)가 커서 문제풀이 시간이 적어요. 계획 수정에서 하루 신규 어휘를 줄일 수 있어요.`)
  if (N < 5) notes.push('남은 기간이 5일 미만이라 새 유형 학습보다 형식 확인·오답 복습·컨디션 관리 위주로 구성했어요.')
  if (budget < 90 && mods.length === 2) notes.push('하루 공부 시간이 짧아 어휘 학습 뒤 남은 시간에는 Lesen과 Hören을 하루씩 번갈아 연습해요.')
  else if (budget < 60) notes.push('하루 학습 시간이 60분 미만이라 하루에 한 Teil씩 순환하도록 구성돼요.')
  if (unknownTeile.length > 0 && startMode === 'mock') notes.push(`정답률 정보가 없는 Teil ${unknownTeile.length}개는 첫날 진단 과업으로 기록해요.`)
  if (unknownTeile.length > 0 && startMode !== 'mock') notes.push('모의고사 한 회를 먼저 풀지 않아도 돼요. 아직 점수를 모르는 Teil은 매일 연습 과업 안에서 차례로 확인해요.')
  return { daysLeft, days, teile, modules, causeTop: causes.slice(0, 3), notes }
}

/** 과업 근거: 전략 → 언급한 사례 ID */
export function evidenceForTask(t: PlanTask): { strategyId: string; name: string; caseIds: string[] }[] {
  return t.strategyIds
    .map((id) => STRATEGIES.find((s) => s.id === id))
    .filter((s): s is NonNullable<typeof s> => !!s)
    .map((s) => ({ strategyId: s.id, name: s.name, caseIds: s.mentionedBy }))
}

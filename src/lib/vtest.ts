// Round 4 v2: 어휘 성취 테스트 (객관식, 규칙 기반)
// A. 기본: 독일어 → 한국어 뜻. 오답 보기는 같은 품사 · 다른 뜻 묶음 · 뜻 낱말이 겹치지 않는 단어에서 고른다.
// B. 유사 형태: 문맥 빈칸 (data/vocab/tests.ts FORM_ITEMS)
// C. 패러프레이즈: 가장 가까운 독일어 표현 (PARA_ITEMS)
// 기록 원칙
// - 테스트는 "학습한 단어 수"를 늘리지 않는다(vocab.days 를 건드리지 않음). 같은 단어를 여러 번 테스트해도 학습 수는 그대로.
// - 틀린 단어는 다음 복습에 들어가고(due ≤ 내일) 복습 순서에서 먼저 나온다. 학습한 적 없는 단어는 viaTest 로 복습 목록에만 넣는다.
// - 자기 평가(몰라요·헷갈려요·알아요, s)는 바꾸지 않는다. 테스트 정답 ≠ 암기 완료.
import { B2_WORDS, MEANING_GROUPS, wordById, type B2Word } from './vocab'
import { FORM_ITEMS, PARA_ITEMS } from '../data/vocab/tests'
import { addDays, setState, todayISO, uid, type AppState, type VTestItemResult, type VTestKind, type VTestResult, type VWord } from './storage'

export type VScope = VTestResult['scope']
export const TEST_SIZE = 10
export const MIN_WORDS = 3

export interface VQ {
  qid: string
  kind: VTestKind
  /** 문제 문장 (기본: 독일어 단어) */
  prompt: string
  /** 패러프레이즈에서 강조할 표현 */
  key?: string
  /** 정답 해설에 함께 보여 줄 한국어 */
  ko?: string
  opts: string[]
  answer: number
  /** 관련 단어 id (words[0] = 핵심) */
  words: string[]
  /** opts[i] 에 해당하는 단어 id (기본·유사 형태) */
  optIds?: string[]
  expl: string
}

const rnd = <T,>(a: T[]) => { const d = [...a]; for (let k = d.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [d[k], d[j]] = [d[j], d[k]] } return d }

const overlap = (a: Set<string>, b: Set<string>) => [...a].some((x) => b.has(x))
const groupOf = new Map<string, Set<number>>()
MEANING_GROUPS.forEach((g, i) => g.words.forEach((w) => groupOf.set(w, new Set([...(groupOf.get(w) ?? []), i]))))
/** 뜻 낱말: "지원하다, 촉진하다" → {지원하다, 촉진하다}. 괄호 설명·조사는 뺀다 */
export function koTokens(ko: string): Set<string> {
  return new Set(ko.replace(/\([^)]*\)/g, ' ').split(/[,;/·]| 또는 /).map((x) => x.trim().replace(/^(~을|~를|~에|~)\s*/, '')).filter((x) => x.length > 0))
}
/** 표현이 달라도 뜻이 가까운 한국어 뜻풀이 묶음 (오답 보기가 정답처럼 보이지 않게) */
const SYN: string[][] = [
  ['야기', '유발', '일으키', '초래'], ['실행', '실시', '수행', '시행'], ['지원', '돕', '후원', '도와'], ['금지', '막'], ['허가', '승인', '허락', '허용'],
  ['요구', '요청', '청구', '신청'], ['포기', '단념', '그만두'], ['증가', '늘', '높이', '오르'], ['감소', '줄', '낮추', '내리'], ['취소', '해지'], ['연기', '미루'],
  ['중단', '멈추', '그만'], ['발생', '생기', '일어나'], ['필요', '필수'], ['충분', '넉넉'], ['보관', '유지', '간직'], ['만들', '제조', '생산', '제작'],
  ['알리', '통지', '통보', '안내', '전달'], ['피하', '회피'], ['방지', '예방', '방해'], ['고려', '배려', '감안'], ['돌보', '보살피', '챙기'], ['설치', '마련', '준비'],
  ['동의', '찬성', '합의'], ['거절', '거부', '반대'], ['받', '수령', '얻'], ['주', '제공', '공급'], ['남기', '남다'], ['떠나', '출발'], ['도착', '오다'], ['즉시', '곧', '바로'],
  ['확인', '검사', '점검'], ['비판', '비난'], ['칭찬', '인정'], ['차지', '점유'], ['대체', '대신', '대리'], ['참여', '참가'], ['해결', '처리'], ['기록', '적', '쓰'],
]
const synKeys = (ko: string) => SYN.map((g, i) => (g.some((x) => ko.includes(x)) ? i : -1)).filter((i) => i >= 0)
/** 뜻풀이 핵심 글자(하다·되다·적인 등 제외)가 두 글자 이상 겹치는지 */
const STOP = /(하다|되다|있다|없다|적인|적으로|스럽다|시키다|[~()·,;])/g
const bigrams = (ko: string) => { const t = ko.replace(STOP, ' ').replace(/[^가-힣 ]/g, ' '); const out = new Set<string>(); for (const w of t.split(/\s+/)) for (let i = 0; i + 1 < w.length; i++) out.add(w.slice(i, i + 2)); return out }
export function tooClose(a: string, b: string): boolean {
  if (overlap(koTokens(a), koTokens(b))) return true
  const sa = synKeys(a), sb = new Set(synKeys(b))
  if (sa.some((k) => sb.has(k))) return true
  return overlap(bigrams(a), bigrams(b))
}
const sameGroup = (a: string, b: string) => [...(groupOf.get(a) ?? [])].some((g) => groupOf.get(b)?.has(g))

/** 기본 문항 오답 보기 3개: 같은 품사, 같은 뜻 묶음이 아님, 뜻 낱말이 정답·다른 보기와 겹치지 않음 */
export function distractors(w: B2Word, n = 3): B2Word[] {
  const pool = rnd(B2_WORDS.filter((x) => x.id !== w.id && x.pos === w.pos && !sameGroup(x.id, w.id)))
  const out: B2Word[] = []
  for (const x of pool) {
    if (tooClose(x.ko, w.ko) || out.some((o) => tooClose(o.ko, x.ko))) continue
    out.push(x)
    if (out.length === n) break
  }
  return out
}

export const displayDe = (w: B2Word) => (w.pos === 'n' && w.g ? `${w.g} ${w.de}` : w.de)

function basicQ(id: string): VQ | null {
  const w = wordById(id)
  if (!w) return null
  const ds = distractors(w)
  if (ds.length < 3) return null
  const all = [w, ...ds]
  return {
    qid: `B:${id}`, kind: 'basic', prompt: displayDe(w), opts: all.map((x) => x.ko), optIds: all.map((x) => x.id), answer: 0, words: [id],
    expl: `${displayDe(w)} = ${w.ko}${w.gov ? ` (${w.gov})` : ''}`,
  }
}

function formQ(i: (typeof FORM_ITEMS)[number]): VQ {
  return { qid: `F:${i.id}`, kind: 'form', prompt: i.s, ko: i.ko, opts: i.opts, optIds: i.ids, answer: 0, words: [i.ids[0]], expl: i.note }
}
function paraQ(i: (typeof PARA_ITEMS)[number]): VQ {
  return { qid: `P:${i.id}`, kind: 'para', prompt: i.s, key: i.key, opts: i.opts, answer: 0, words: i.ids, expl: i.expl }
}

/** 정답 위치가 한쪽으로 몰리지 않게: 0~3을 고르게 돌린 뒤 섞어서 배정 */
export function balance(qs: VQ[]): VQ[] {
  const slots = rnd(qs.map((_, i) => i % 4))
  return qs.map((q, i) => {
    const pos = slots[i] % q.opts.length
    const others = rnd(q.opts.map((_, k) => k).filter((k) => k !== q.answer))
    const order = [...others.slice(0, pos), q.answer, ...others.slice(pos)]
    return { ...q, opts: order.map((k) => q.opts[k]), optIds: q.optIds ? order.map((k) => q.optIds![k]) : undefined, answer: pos }
  })
}

/** 학습한 단어(자기 평가를 한 번 이상 한 단어). 테스트로만 들어온 단어는 빼다 */
export const learnedIds = (s: AppState) => Object.entries(s.vocab.words).filter(([, w]) => w.reps > 0).map(([id]) => id)
export const todayIds = (s: AppState, today = todayISO()) => Object.keys(s.vocab.days[today]?.rated ?? {})
export const wrongIds = (s: AppState) => Object.entries(s.vocab.words).filter(([, w]) => w.tLast === 'wrong').map(([id]) => id)

export function scopeIds(s: AppState, scope: VScope, today = todayISO()): string[] {
  if (scope === 'today') return todayIds(s, today)
  if (scope === 'learned') return learnedIds(s)
  if (scope === 'wrong') return wrongIds(s)
  return []
}

/** 테스트 만들기. 문항이 부족하면 가능한 만큼(빈 배열이면 화면에서 안내) */
export function buildTest(s: AppState, scope: VScope, size = TEST_SIZE, today = todayISO()): VQ[] {
  const tested = (id: string) => (s.vocab.words[id]?.tOk ?? 0) + (s.vocab.words[id]?.tWrong ?? 0)
  const learned = new Set(learnedIds(s))
  const byLearned = <T extends { ids: string[] }>(xs: T[]) => [...rnd(xs.filter((x) => learned.has(x.ids[0]))), ...rnd(xs.filter((x) => !learned.has(x.ids[0])))]
  let qs: VQ[] = []
  if (scope === 'form') qs = byLearned(FORM_ITEMS).slice(0, size).map(formQ)
  else if (scope === 'para') qs = byLearned(PARA_ITEMS).slice(0, size).map(paraQ)
  else {
    const ids = scopeIds(s, scope, today)
    if (ids.length < MIN_WORDS) return []
    const set = new Set(ids)
    // 오늘·학습 단어 테스트: 그 단어가 핵심인 유사 형태·패러프레이즈 문항이 있으면 최대 2개씩 섞는다
    const extra: VQ[] = scope === 'wrong' ? [] : [
      ...rnd(FORM_ITEMS.filter((i) => set.has(i.ids[0]))).slice(0, 2).map(formQ),
      ...rnd(PARA_ITEMS.filter((i) => set.has(i.ids[0]))).slice(0, 2).map(paraQ),
    ]
    const covered = new Set(extra.flatMap((q) => q.words.slice(0, 1)))
    // 덜 테스트한 단어부터
    const order = rnd(ids.filter((id) => !covered.has(id))).sort((a, b) => tested(a) - tested(b))
    const basics: VQ[] = []
    for (const id of order) {
      if (basics.length + extra.length >= size) break
      const q = basicQ(id)
      if (q) basics.push(q)
    }
    qs = rnd([...basics, ...extra]).slice(0, size)
  }
  return balance(qs)
}

/** 틀렸을 때 복습에 넣을 단어 */
export function wrongTargets(q: VQ, chosen: number | null): string[] {
  if (q.kind === 'basic') return q.words
  if (q.kind === 'form') {
    const picked = chosen != null ? q.optIds?.[chosen] : undefined
    return [...new Set([q.words[0], ...(picked ? [picked] : [])])]
  }
  return q.words // 패러프레이즈: 관련 단어 모두
}

export function applyTest(s: AppState, scope: VScope, qs: VQ[], answers: (number | null)[], today = todayISO(), at = new Date().toISOString()): AppState {
  const words = { ...s.vocab.words }
  const tomorrow = addDays(today, 1)
  const items: VTestItemResult[] = qs.map((q, i) => {
    const ok = answers[i] === q.answer
    if (ok) {
      const id = q.words[0]
      const w = words[id]
      if (w) words[id] = { ...w, tOk: (w.tOk ?? 0) + 1, tLast: 'ok' }
    } else {
      for (const id of wrongTargets(q, answers[i])) {
        const w = words[id]
        const base: VWord = w ?? { s: 'unknown', first: today, last: today, due: tomorrow, ivl: 1, reps: 0, lapses: 0, viaTest: true }
        words[id] = { ...base, tWrong: (base.tWrong ?? 0) + 1, tWrongAt: today, tLast: 'wrong', due: base.due < tomorrow ? base.due : tomorrow }
      }
    }
    return { qid: q.qid, kind: q.kind, words: q.words, chosen: answers[i], ok }
  })
  const res: VTestResult = { id: uid(), at, date: today, scope, items }
  return { ...s, vocab: { ...s.vocab, words }, vtests: [...s.vtests, res] }
}

export function recordTest(scope: VScope, qs: VQ[], answers: (number | null)[]) {
  setState((s) => applyTest(s, scope, qs, answers))
}

export const SCOPE_LABEL: Record<VScope, string> = { today: '오늘 학습한 단어', learned: '지금까지 학습한 단어', wrong: '틀린 단어 다시', form: '형태가 비슷한 단어', para: '바꿔 말하기(패러프레이즈)' }

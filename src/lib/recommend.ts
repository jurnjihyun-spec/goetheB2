// Round 4 v2: 학습 기록 기반 추천 (규칙 기반, AI API 없음)
// - 문제풀이: Teil별 기록이 충분할 때(2회 이상 · 10문항 이상)만 판단한다. 부족하면 "기록 부족"으로 두고 취약 영역으로 단정하지 않는다.
// - 어휘 테스트: 최근 7일 테스트에서 틀린 단어가 많으면 다음 학습일 신규 어휘를 줄이고 복습을 먼저 하도록 추천한다.
// 추천은 미리보기 후 사용자가 적용해야 계획에 반영된다.
import { TEILE } from '../data/official'
import { addDays, type AppState } from './storage'
import { planView } from './progress'
import { previewAdjust, fmtDate, type Preview } from './adjust'
import { goalOf } from './vocab'

export const MIN_ATTEMPTS = 2
export const MIN_ITEMS = 10
export const WEAK_ACC = 0.6

export interface Reco {
  id: string
  title: string
  why: string
  make?: (s: AppState, today: string) => Preview
  /** 판단 보류 안내 (적용할 동작 없음) */
  info?: boolean
}

export function teilStats(state: AppState) {
  const m = new Map<string, { attempts: number; correct: number; total: number; label: string; module: 'lesen' | 'hoeren'; teil: number }>()
  for (const t of TEILE) m.set(`${t.module}-${t.teil}`, { attempts: 0, correct: 0, total: 0, label: `${t.module === 'lesen' ? 'Lesen' : 'Hören'} Teil ${t.teil}`, module: t.module, teil: t.teil })
  for (const a of state.attempts) {
    const x = m.get(`${a.module}-${a.teil}`)
    if (!x) continue
    x.attempts++
    x.correct += a.correct
    x.total += a.total
  }
  return m
}

/** 최근 7일 어휘 테스트 요약 */
export function recentTestSummary(state: AppState, today: string) {
  const since = addDays(today, -6)
  const tests = state.vtests.filter((t) => t.date >= since)
  const items = tests.flatMap((t) => t.items)
  const wrongWords = new Set(Object.entries(state.vocab.words).filter(([, w]) => w.tLast === 'wrong' && (w.tWrongAt ?? '') >= since).map(([id]) => id))
  return { tests: tests.length, items: items.length, correct: items.filter((i) => i.ok).length, wrongWords: wrongWords.size }
}

export function recommendations(state: AppState, today: string): Reco[] {
  const p = state.profile
  if (!p) return []
  const done = new Set(state.adjust.recoDone ?? [])
  const out: Reco[] = []
  const mods = p.modules === 'both' ? ['lesen', 'hoeren'] : [p.modules]
  const stats = teilStats(state)
  const thin: string[] = []
  for (const [key, x] of stats) {
    if (!mods.includes(x.module)) continue
    if (x.attempts < MIN_ATTEMPTS || x.total < MIN_ITEMS) {
      if (x.attempts > 0) thin.push(x.label)
      continue
    }
    const acc = x.correct / x.total
    const teilSets = new Set(state.attempts.filter((a) => a.module === x.module && a.teil === x.teil).map((a) => a.setId))
    const openWrong = Object.values(state.wrongNotes).filter((n) => !n.resolved && teilSets.has(n.setId)).length
    const id = `teil:${key}`
    if (acc < WEAK_ACC && !p.hardest.includes(key) && !done.has(id)) {
      out.push({
        id,
        title: `${x.label} 복습 비중 늘리기`,
        why: `${x.attempts}회 풀이 ${x.correct}/${x.total}문제(${Math.round(acc * 100)}%)로 ${Math.round(WEAK_ACC * 100)}% 아래예요${openWrong ? ` · 해결하지 않은 오답 ${openWrong}개` : ''}. 우선 공부할 영역에 넣으면 이 Teil 연습 시간이 늘어요.`,
        make: (s, t) => previewAdjust(s, { profile: { hardest: [...(s.profile?.hardest ?? []), key] } }, t),
      })
    }
  }
  const vt = recentTestSummary(state, today)
  const goal = goalOf(state)
  if (vt.items >= 8 && (vt.wrongWords >= 8 || vt.correct / vt.items < WEAK_ACC)) {
    const view = planView(state, today)
    const nextDay = view?.days.find((d) => d.date > today && d.phase !== 'off')
    const id = `vocab:${nextDay?.date ?? today}`
    const cut = Math.round(goal / 2)
    if (nextDay && !done.has(id) && (state.adjust.vocabDelta?.[nextDay.date] ?? 0) > -cut) {
      out.push({
        id,
        title: `${fmtDate(nextDay.date)} 신규 어휘 ${goal}개 → ${goal - cut}개, 틀린 단어 복습 먼저`,
        why: `최근 7일 어휘 테스트 ${vt.items}문항 중 ${vt.correct}개 정답(${Math.round((vt.correct / vt.items) * 100)}%), 다시 볼 단어 ${vt.wrongWords}개예요. 틀린 단어는 이미 다음 복습에 들어가 있어요. 새 단어를 줄여 복습 시간을 확보해요.`,
        make: (s, t) => {
          const pv = previewAdjust(s, {}, t)
          const delta = { ...(s.adjust.vocabDelta ?? {}), [nextDay.date]: (s.adjust.vocabDelta?.[nextDay.date] ?? 0) - cut }
          const next = { ...pv.next, adjust: { ...pv.next.adjust, vocabDelta: delta } }
          return { ...pv, next, lines: [`${fmtDate(nextDay.date)}: 신규 어휘 ${goal}개 → ${goal - cut}개 (틀린 단어 ${vt.wrongWords}개 복습 먼저)`, '줄인 신규 단어는 사라지지 않고 이후 학습일에 차례로 나와요.'] }
        },
      })
    }
  }
  if (thin.length) out.push({ id: 'info:thin', info: true, title: '기록이 적은 영역은 아직 판단하지 않아요', why: `${thin.join(', ')}: 2회·10문항 이상 풀면 정답률로 추천해요.` })
  if (!state.vtests.length) out.push({ id: 'info:vtest', info: true, title: '어휘 테스트 기록이 없어요', why: '단어장에서 어휘 테스트를 보면 틀린 단어가 많을 때 복습을 먼저 하도록 추천해요.' })
  return out
}

export function dismissReco(id: string) {
  return (s: AppState): AppState => ({ ...s, adjust: { ...s.adjust, recoDone: [...new Set([...(s.adjust.recoDone ?? []), id])] } })
}

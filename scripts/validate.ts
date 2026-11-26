// 데이터·알고리즘 검수 스크립트: npm run validate
import assert from 'node:assert/strict'
import { LESEN_SETS } from '../src/data/practice/lesen'
import { HOEREN_SETS } from '../src/data/practice/hoeren'
import { TEILE } from '../src/data/official'
import { STRATEGIES } from '../src/data/strategies'
import { RESOURCES } from '../src/data/resources'
import raw from '../src/data/experiences.json' with { type: 'json' }
import { generatePlan } from '../src/lib/planner'
import type { AppState, Profile } from '../src/lib/storage'

let checks = 0
const ok = (c: boolean, msg: string) => { assert.ok(c, msg); checks++ }

// 1. 연습문제 구조
for (const t of TEILE) {
  const sets = [...LESEN_SETS, ...HOEREN_SETS].filter((s) => s.module === t.module && s.teil === t.teil)
  ok(sets.length > 0, `set missing ${t.module} ${t.teil}`)
  for (const s of sets) {
    ok(s.items.length === t.items, `${s.id}: ${s.items.length} items, expected ${t.items}`)
    const [a, b] = t.itemRange.split('–').map(Number)
    ok(s.items[0].number === a && s.items[s.items.length - 1].number === b, `${s.id} numbering`)
  }
}
const allText = (s: any): Record<string, string> => {
  const m: Record<string, string> = {}
  if (s.passages) for (const p of s.passages) m[p.id] = p.paragraphs.join('\n')
  if (s.tracks) for (const t of s.tracks) m[t.id] = t.segments.map((x: any) => x.text).join('\n')
  return m
}
for (const s of [...LESEN_SETS, ...HOEREN_SETS] as any[]) {
  const texts = allText(s)
  const used: string[] = []
  for (const it of s.items) {
    const opts = it.options ?? s.sharedOptions
    ok(!!opts && opts.some((o: any) => o.key === it.answer), `${it.id}: answer not in options`)
    ok(!(s.usedByExample ?? []).includes(it.answer), `${it.id}: answer is example option`)
    for (const ev of it.evidence) {
      ok(texts[ev.ref] !== undefined, `${it.id}: evidence ref ${ev.ref}`)
      ok(texts[ev.ref].includes(ev.quote), `${it.id}: quote not found: ${ev.quote}`)
    }
    for (const k of Object.keys(it.distractors ?? {})) ok(k !== it.answer, `${it.id}: distractor note on answer`)
    ok(it.explanation.length > 20, `${it.id}: explanation`)
    used.push(it.answer)
  }
  // 매칭형(Teil 2·4·5 Lesen): 한 선택지는 한 번만 정답
  if (s.module === 'lesen' && [2, 4, 5].includes(s.teil)) ok(new Set(used).size === used.length, `${s.id}: duplicate answers`)
  if (s.module === 'lesen' && s.teil === 2) ok(s.sharedOptions.length - used.length === 2, `${s.id}: two unused sentences`)
  if (s.module === 'lesen' && s.teil === 4) ok(s.sharedOptions.length - used.length - 1 === 1, `${s.id}: exactly one unused opinion`)
  if (s.module === 'lesen' && s.teil === 5) ok(s.sharedOptions.length - used.length - 1 === 4, `${s.id}: four unused headings`)
  if (s.module === 'lesen' && s.teil === 2) for (const it of s.items) ok(texts.text.includes(`[${it.number}]`), `${it.id} gap marker`)
  if (s.tracks) for (const t of s.tracks) for (const id of t.itemIds) ok(s.items.some((i: any) => i.id === id), `${t.id} item ${id}`)
  // 정답 분포가 한쪽으로 쏠리지 않았는지 (MC)
  if (s.items[0].options && s.items[0].options.length === 3) {
    const dist: Record<string, number> = {}
    for (const it of s.items) dist[it.answer] = (dist[it.answer] ?? 0) + 1
    ok(Math.max(...Object.values(dist)) <= Math.ceil(s.items.length * 0.6), `${s.id}: answer distribution skewed ${JSON.stringify(dist)}`)
  }
}

// 2. 수험 경험 DB
const exps = (raw as any).experiences as any[]
const ids = new Set(exps.map((e) => e.id))
ok(ids.size === exps.length, 'duplicate experience ids')
const sids = new Set(STRATEGIES.map((s) => s.id))
for (const e of exps) {
  ok(/^https?:\/\//.test(e.url), `${e.id}: url`)
  ok(e.summaryKo.length > 30 && e.limitations.length > 10, `${e.id}: summary/limitations`)
  for (const s of e.strategies) ok(sids.has(s), `${e.id}: strategy ${s}`)
  for (const q of e.quotes) ok(q.length <= 120, `${e.id}: quote too long (copyright)`)
  for (const s of e.strategies) {
    const st = STRATEGIES.find((x) => x.id === s)!
    ok(st.mentionedBy.includes(e.id) || st.counterpoints.some((c) => c.caseId === e.id), `${e.id} ↔ ${s} not linked back`)
  }
}
for (const s of STRATEGIES) {
  for (const c of s.mentionedBy) ok(ids.has(c), `${s.id}: unknown case ${c}`)
  for (const c of s.counterpoints) ok(ids.has(c.caseId), `${s.id}: unknown counter ${c.caseId}`)
  for (const c of s.mentionedBy) ok(exps.find((e) => e.id === c).strategies.includes(s.id), `${s.id} → ${c} not linked forward`)
}
for (const r of RESOURCES) ok(r.url.startsWith('http') || r.url.startsWith('#'), `${r.id} url`)

// 3. 계획 알고리즘: 입력에 따라 달라지는가
const base: Profile = {
  examDate: '2026-12-10', modules: 'both', level: 'B1+', dailyMinutes: 150, lesenScore: 12, hoerenScore: null,
  teilScores: {}, hardest: [], materials: [], materialsNote: '', mockExperience: 'some', studyMode: '독학',
  createdAt: '', updatedAt: '',
}
const st = (p: Profile, extra: Partial<AppState> = {}): AppState => ({ version: 1, profile: p, attempts: [], wrongNotes: {}, tasks: {}, settings: { voiceURI: null, rate: 1, audioSource: 'auto' }, survey: [], snapshots: {}, ...extra })
const today = '2026-11-26'
const sig = (s: AppState) => JSON.stringify(generatePlan(s, today)!.days.map((d) => d.tasks.map((t) => t.id + t.minutes)))
const p14 = generatePlan(st(base), today)!
ok(p14.days.length === 14, '14-day plan length')
ok(p14.days[0].phase === 'diagnose', 'unknown Hören → diagnose day')
ok(p14.days[13].phase === 'taper', 'last day taper')
ok(p14.days.some((d) => d.phase === 'simulate'), 'mock days')
ok(p14.days.every((d) => d.minutes <= base.dailyMinutes + 10 || d.phase === 'simulate'), 'budget respected')
for (const n of [7, 21, 30]) {
  const p = generatePlan(st({ ...base, examDate: addDays(today, n) }), today)!
  ok(p.days.length === n, `${n}-day plan length`)
}
ok(sig(st(base)) !== sig(st({ ...base, dailyMinutes: 60 })), 'daily minutes changes plan')
ok(sig(st(base)) !== sig(st({ ...base, modules: 'lesen' })), 'modules changes plan')
ok(sig(st(base)) !== sig(st({ ...base, teilScores: { 'lesen-2': 0, 'lesen-1': 9 } })), 'teil scores change plan')
ok(sig(st(base)) !== sig(st({ ...base, hardest: ['lesen-3'] })), 'hardest changes plan')
const onlyH = generatePlan(st({ ...base, modules: 'hoeren', hoerenScore: 15 }), today)!
ok(onlyH.days.every((d) => d.tasks.every((t) => t.module !== 'lesen')), 'hören-only has no lesen tasks')
// 오답 원인 반영
const withCause = st({ ...base, hoerenScore: 14 }, { wrongNotes: { 'H1-A-1': { itemId: 'H1-A-1', setId: 'H1-A', addedAt: today, causes: ['말하는 속도를 따라가지 못함'], memo: '', resolved: false } } })
const shadowFirst = generatePlan(withCause, today)!.days.flatMap((d) => d.tasks).some((t) => t.id.endsWith(':shadow'))
ok(shadowFirst, 'speed cause → shadowing task appears')
// 균형: Lesen 12/30, Hören 24/30이면 Lesen 비중이 더 커야 함
const bal = generatePlan(st({ ...base, hoerenScore: 24 }), today)!
ok(bal.modules[0].share > bal.modules[1].share, 'weaker module gets more time')
ok(bal.modules[0].share <= 0.7, 'balance cap 70%')
// 결정성
ok(sig(st(base)) === sig(st(base)), 'deterministic')

function addDays(iso: string, n: number) { const d = new Date(iso + 'T00:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10) }
console.log(`✓ ${checks} checks passed · ${exps.length} experiences · ${STRATEGIES.length} strategies · ${LESEN_SETS.length + HOEREN_SETS.length} practice sets`)

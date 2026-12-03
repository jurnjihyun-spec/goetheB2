// 데이터·알고리즘 검수 스크립트: npm run validate
import assert from 'node:assert/strict'
import { ALL_SETS, MOCK_EXAMS } from '../src/data/practice'
import { LEXICON } from '../src/data/lexicon'
import { TEILE } from '../src/data/official'
import { STRATEGIES } from '../src/data/strategies'
import { RESOURCES } from '../src/data/resources'
import raw from '../src/data/experiences.json' with { type: 'json' }
import { generatePlan } from '../src/lib/planner'
import { setState, getState, type AppState, type Profile } from '../src/lib/storage'
import { B2_WORDS, VOCAB_META, FORM_GROUPS, MEANING_GROUPS, dayOf, rateWord } from '../src/lib/vocab'
import { DIAG_ITEMS, itemsFor } from '../src/data/diagnosis'
import { planView, progress, leftovers, ledger } from '../src/lib/progress'
import { previewLeftovers, previewAdjust, isLowPriority } from '../src/lib/adjust'
import { capFor } from '../src/lib/planner'
import { missedVocab } from '../src/lib/progress'
import { recommendations } from '../src/lib/recommend'
import { FORM_ITEMS, PARA_ITEMS } from '../src/data/vocab/tests'
import { buildTest, applyTest, distractors, tooClose, balance, wrongIds } from '../src/lib/vtest'
import { vocabStats, wordById } from '../src/lib/vocab'
import { existsSync } from 'node:fs'
import { join } from 'node:path'

let checks = 0
const ok = (c: boolean, msg: string) => { assert.ok(c, msg); checks++ }

// 1. 연습문제 구조
for (const t of TEILE) {
  const sets = ALL_SETS.filter((s) => s.module === t.module && s.teil === t.teil)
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
for (const s of ALL_SETS as any[]) {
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

// 1-b. Round 3 확장 해설 (세트 B)
const lex = new Set(LEXICON.map((l) => l.lemma))
for (const s of ALL_SETS as any[]) {
  if (s.quality !== 'round3-reviewed') continue
  const texts = allText(s)
  const all = Object.values(texts).join('\n')
  for (const it of s.items) {
    const d = it.detail
    ok(!!d, `${it.id}: detail missing`)
    ok(d.evidenceKo.length > 5 && d.answerKo.length > 5, `${it.id}: ko meanings`)
    ok(d.paraphrase.length > 0, `${it.id}: paraphrase`)
    for (const pp of d.paraphrase) {
      ok(pp.type.length > 0, `${it.id}: paraphrase type`)
      // 지문 표현은 원문에 있어야 함 (생략 부호·대괄호 보충은 앞부분만 검사)
      const head = pp.from.split(/…|\[/)[0].trim()
      ok(head.length === 0 || all.includes(head), `${it.id}: paraphrase source not in text: ${pp.from}`)
    }
    const opts = (it.options ?? s.sharedOptions).map((o: any) => o.key).filter((k: string) => k !== it.answer && !(s.usedByExample ?? []).includes(k))
    // 개별 선택지 문항(3지선다·R/F)은 모든 오답에 이유가 있어야 함
    if (it.options) for (const k of opts) ok(!!d.distractors[k], `${it.id}: distractor reason missing for ${k}`)
    ok(Object.keys(d.distractors).length > 0, `${it.id}: no distractor reasons`)
    for (const k of Object.keys(d.distractors)) ok(k !== it.answer, `${it.id}: distractor on answer`)
    ok(d.keyVocab.length >= 2, `${it.id}: key vocab`)
    for (const v of d.keyVocab) ok(lex.has(v), `${it.id}: keyVocab not in lexicon: ${v}`)
  }
}
for (const m of MOCK_EXAMS) for (const id of m.setIds) ok(ALL_SETS.some((s) => s.id === id), `${m.id}: ${id}`)
// 사전 항목 필수 필드 · 중복
ok(new Set(LEXICON.map((l) => l.lemma)).size === LEXICON.length, 'lexicon duplicate lemma')
for (const l of LEXICON) {
  ok(l.ko.length > 0 && !!l.pos, `lexicon ${l.lemma}: ko/pos`)
  if (l.pos === 'n') ok(!!l.gender, `lexicon ${l.lemma}: gender`)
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
const st = (p: Profile, extra: Partial<AppState> = {}): AppState => ({ version: 1, profile: p, attempts: [], wrongNotes: {}, tasks: {}, settings: { voiceURI: null, rate: 1, audioSource: 'auto' }, survey: [], snapshots: {}, vtests: [], vocab: { words: {}, days: {} }, adjust: { overrides: {}, carry: {}, pool: {}, dropped: [], pinned: {}, log: [] }, diagDraft: null, ...extra })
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

// ── 4. Round 4 ──
{
  // 4-1. 어휘 데이터
  const ids = new Set(B2_WORDS.map((w) => w.id))
  ok(ids.size === B2_WORDS.length, 'vocab ids unique')
  ok(B2_WORDS.length === VOCAB_META.total, 'vocab meta total')
  ok(B2_WORDS.filter((w) => w.pos === 'n').every((w) => !!w.g), 'every noun has gender')
  ok(B2_WORDS.every((w) => w.ko.trim().length > 0), 'every word has meaning')
  for (const g of [...FORM_GROUPS, ...MEANING_GROUPS]) ok(g.words.length >= 2 && g.words.every((w) => ids.has(w)), `group ${g.title}`)
  // 4-2. 진단 문항
  ok(DIAG_ITEMS.length === 15, '15 diagnosis items')
  ok(itemsFor('both').length === 15 && itemsFor('lesen').length === 11 && itemsFor('hoeren').length === 8, 'diagnosis by module')
  ok(itemsFor('lesen').every((i) => i.module !== 'hoeren') && itemsFor('hoeren').every((i) => i.module !== 'lesen'), 'no forced other module')
  const pos = [0, 1, 2].map((k) => DIAG_ITEMS.filter((i) => i.answer === k).length)
  ok(Math.max(...pos) - Math.min(...pos) <= 2, `answer positions balanced ${pos}`)
  const mockText = ALL_SETS.map((x) => JSON.stringify(x)).join(' ')
  for (const it of DIAG_ITEMS) {
    const body = it.text ?? it.script ?? ''
    ok(!mockText.includes(body.slice(0, 60)), `${it.id} not copied from mock sets`)
    ok(it.explain.length > 40, `${it.id} has explanation`)
  }
  ok(DIAG_ITEMS.filter((i) => i.audio).every((i) => existsSync(join('public/audio', i.audio!))), 'diagnosis audio files exist')

  const T = '2026-11-26'
  const prof: Profile = { ...base, lesenScore: null, examDate: addDays(T, 30), dailyMinutes: 120, mockExperience: 'none' }
  // 4-3. 시작 방식: 진단/건너뛰기면 첫날 전체 실력 확인을 하지 않는다
  const pm = generatePlan(st({ ...prof, startMode: 'mock' }), T)!
  const pd = generatePlan(st({ ...prof, startMode: 'diagnosis' }), T)!
  const ps = generatePlan(st({ ...prof, startMode: 'skip' }), T)!
  ok(pm.days[0].phase === 'diagnose', 'mock mode keeps first-day check')
  ok(pd.days[0].phase !== 'diagnose' && ps.days[0].phase !== 'diagnose', 'diagnosis/skip: no full first-day check')
  ok(pd.days[0].tasks[0].id === `${T}:vocab` && pd.days[0].tasks[0].title.includes('30'), 'daily vocab task first, 30 words')
  // 진단 결과가 Teil 비중을 바꾼다
  const weakPara = st({ ...prof, startMode: 'diagnosis', diagnosis: { date: T, modules: 'both', answers: {}, areas: { paraphrase: { correct: 0, total: 2 }, context: { correct: 3, total: 3 }, reading: { correct: 2, total: 2 } } } })
  const pw = generatePlan(weakPara, T)!
  const t1 = pw.teile.find((t) => t.module === 'lesen' && t.teil === 1)!, t2 = pw.teile.find((t) => t.module === 'lesen' && t.teil === 2)!
  ok(t1.diagBoost > 1 && t2.diagBoost === 1, 'diagnosis boost mapped to teile')
  ok(t1.share > generatePlan(st({ ...prof, startMode: 'diagnosis' }), T)!.teile.find((t) => t.module === 'lesen' && t.teil === 1)!.share, 'weak paraphrase → more Lesen T1 share')
  // 4-4. 날짜별 조정
  const D3 = addDays(T, 3), D4 = addDays(T, 4)
  const adjS = st({ ...prof, startMode: 'skip' }, { adjust: { overrides: { [D3]: { mode: 'off' }, [D4]: { mode: 'less' } }, carry: {}, pool: {}, dropped: [], pinned: {}, log: [] } })
  const pa = generatePlan(adjS, T)!
  ok(pa.days[3].phase === 'off' && pa.days[3].tasks.length === 0, 'off day has no tasks')
  ok(pa.days[4].minutes <= 60 + 5, `less day ≤ half budget (${pa.days[4].minutes})`)
  ok(pa.days[5].minutes > 60, 'normal day unaffected')
  // 남은 기간이 매우 짧은 경우
  for (const n of [1, 2, 3]) ok(!!generatePlan(st({ ...prof, examDate: addDays(T, n), startMode: 'skip' }), T), `exam in ${n} day(s)`)
  ok(generatePlan(st({ ...prof, examDate: addDays(T, 1), startMode: 'skip' }), T)!.days.length === 1, 'exam tomorrow → 1 day')

  // 4-5. 어휘 학습 규칙 + 계획 완료 연동
  setState(() => st({ ...prof, startMode: 'skip' }))
  const day = dayOf(getState(), T)
  ok(day.newIds.length === 30 && day.reviewIds.length === 0, 'first day: 30 new, 0 review')
  const [w1, w2, w3] = day.newIds
  rateWord(w1, 'unknown', T); rateWord(w2, 'confusing', T); rateWord(w3, 'known', T)
  let vw = getState().vocab.words
  ok(vw[w1].due === addDays(T, 1) && vw[w2].due === addDays(T, 2) && vw[w3].due === addDays(T, 4), 'review intervals 1/2/4 days')
  rateWord(w1, 'known', T)
  ok(getState().vocab.words[w1].due === addDays(T, 1), 'unknown earlier today → still tomorrow')
  ok(getState().vocab.days[T].rated[w1] === 'unknown', 'first rating of the day kept')
  ok(getState().vocab.words[w1].s === 'unknown', 'status keeps hardest rating of the day (stats match session summary)')
  ok(!getState().tasks[`${T}:vocab`]?.done, 'vocab task not done before all rated')
  for (const id of day.newIds.slice(3)) rateWord(id, 'known', T)
  ok(!!getState().tasks[`${T}:vocab`]?.done, 'vocab task auto-done when all rated')
  const T1 = addDays(T, 1)
  const d1 = dayOf(getState(), T1)
  ok(d1.newIds.every((id) => !getState().vocab.words[id]), 'next day: no studied word re-assigned as new')
  ok(d1.reviewIds.includes(w1) && !d1.reviewIds.includes(w3), 'next day review: unknown yes, known(+4) no')
  rateWord(w3, 'known', addDays(T, 4))
  ok(getState().vocab.words[w3].ivl === 8, 'known again → interval doubles')
  rateWord(w1, 'known', T1)
  ok(getState().vocab.words[w1].s === 'known', 'known on a later day → status known')
  // 학습할 신규 어휘가 부족한 경우: 모두 본 상태 → 복습만
  const allSeen = Object.fromEntries(B2_WORDS.map((w) => [w.id, { s: 'known' as const, first: T, last: T, due: addDays(T, 2), ivl: 2, reps: 1, lapses: 0 }]))
  const exhausted = st({ ...prof, startMode: 'skip' }, { vocab: { words: allSeen, days: {} } })
  ok(dayOf(exhausted, T).newIds.length === 0, 'no unseen words → no new')
  const ex = generatePlan(exhausted, addDays(T, 2))!
  ok(ex.days[0].tasks[0].title.startsWith('B2 어휘 복습'), 'exhausted → review-only vocab task')

  // 4-6. 진행률
  const base6 = st({ ...prof, startMode: 'skip' })
  const v0 = planView(base6, T)!
  const g0 = progress(base6, v0)
  ok(g0.pct === 0 && g0.totalMin === v0.days.reduce((s, d) => s + d.minutes, 0), 'progress 0 at start')
  const firstTask = v0.days[0].tasks[1]
  const done1 = { ...base6, tasks: { [firstTask.id]: { done: true } } }
  const g1 = progress(done1, planView(done1, T)!)
  ok(g1.doneMin === firstTask.minutes && g1.pct > 0, 'done task counted by planned minutes')
  // 같은 과업을 다시 해도 중복 집계 없음 (id 기준)
  const allDone = { ...base6, tasks: Object.fromEntries(v0.days.flatMap((d) => d.tasks).map((t) => [t.id, { done: true }])) }
  ok(progress(allDone, planView(allDone, T)!).pct === 100, 'all done → 100%, never above')
  // 지난 날 미완료 → 남은 과업, 옮기기 / 나누기 / 빼기
  const past = addDays(T, -1)
  const pastTasks = generatePlan(base6, past)!.days[0].tasks
  const withPast = { ...base6, snapshots: { [past]: pastTasks }, adjust: { ...base6.adjust, start: past }, tasks: { [pastTasks[1].id]: { done: true } } }
  const vp = planView(withPast, T)!
  const lo = leftovers(withPast, vp)
  ok(lo.length === pastTasks.filter((t) => t.kind !== 'vocab').length - 1, 'leftovers = undone non-vocab past tasks')
  const before = progress(withPast, vp)
  ok(before.doneMin === pastTasks[1].minutes, 'past done counted')
  const mv = previewLeftovers(withPast, lo, 'next', T)
  const vm = planView(mv.next, T)!
  ok(leftovers(mv.next, vm).length === 0, 'after move no leftovers')
  ok(lo.every((t) => vm.days[0].tasks.filter((x) => x.id === t.id).length === 1), 'moved tasks appear once today')
  ok(vm.days[0].tasks.filter((t) => !lo.some((l) => l.id === t.id)).reduce((s, t) => s + t.minutes, 0) <= Math.max(0, 120 - lo.reduce((s, t) => s + t.minutes, 0)) + 30, 'today generated tasks shrink by moved minutes')
  ok(ledger(mv.next, vm).length === new Set(ledger(mv.next, vm).map((t) => t.id)).size, 'ledger has no duplicate ids')
  const sp = previewLeftovers(withPast, lo, 'spread', T)
  const vs = planView(sp.next, T)!
  ok(leftovers(sp.next, vs).length === 0, 'spread resolves leftovers')
  for (const d of vs.days) {
    const carried = (sp.next.adjust.carry[d.date] ?? []).reduce((s, id) => s + sp.next.adjust.pool[id].minutes, 0)
    ok(carried <= 48, `spread ≤ 40% of 120 on ${d.date}`)
  }
  const dr = previewLeftovers(withPast, lo, 'drop', T)
  const pdr = progress(dr.next, planView(dr.next, T)!)
  ok(pdr.totalMin === before.totalMin - lo.reduce((s, t) => s + t.minutes, 0), 'drop removes from denominator')
  ok(pdr.doneMin === before.doneMin, 'drop keeps done record')
  // 계획 수정해도 완료 기록 유지 + 오늘 완료 과업은 남아 있음
  const todayDoneId = vp.days[0].tasks[2].id
  const withToday = { ...withPast, snapshots: { ...withPast.snapshots, [T]: vp.days[0].tasks }, tasks: { ...withPast.tasks, [todayDoneId]: { done: true } } }
  const ad = previewAdjust(withToday, { profile: { dailyMinutes: 60 }, overrides: { [T]: { mode: 'less' } } }, T)
  const va = planView(ad.next, T)!
  ok(va.days[0].tasks.some((t) => t.id === todayDoneId), 'done task kept after re-plan')
  ok(!!ad.next.tasks[todayDoneId]?.done && !!ad.next.tasks[pastTasks[1].id]?.done, 'records preserved after re-plan')
  ok(ad.lines.length > 0, 'adjust preview lines')
  // 여러 번 수정
  let multi: AppState = withToday
  for (const m of [90, 30, 200]) multi = previewAdjust(multi, { profile: { dailyMinutes: m } }, T).next
  const vmu = planView(multi, T)!
  ok(vmu.days[0].tasks.filter((t) => t.id === todayDoneId).length === 1, 'repeated edits: no duplicate task')
  ok(progress(multi, vmu).pct <= 100, 'repeated edits: pct ≤ 100')
  // 오늘 쉬는 날 (공부 가능 시간 0)
  const off = previewAdjust(withToday, { overrides: { [T]: { mode: 'off' } } }, T).next
  const vo = planView(off, T)!
  ok(vo.days[0].phase === 'off' && vo.days[0].tasks.every((t) => off.tasks[t.id]?.done), 'today off: only done tasks remain')
  // 이전 버전 데이터(vocab·adjust 없음)에서도 동작
  const legacy = { ...st(prof) } as Partial<AppState>
  delete legacy.vocab; delete legacy.adjust
  setState(() => ({ ...st(prof), ...legacy } as AppState))
}

// ── 5. Round 4 v2 ──
{
  const T = '2026-11-26' // 목요일
  const prof: Profile = { ...base, lesenScore: null, examDate: addDays(T, 30), dailyMinutes: 120, mockExperience: 'none', startMode: 'skip' }
  const S = (p: Partial<Profile> = {}, extra: Partial<AppState> = {}) => st({ ...prof, ...p }, extra)
  const isWe = (d: string) => [0, 6].includes(new Date(d + 'T00:00:00').getDay())
  // 5-1. 주말 시간 따로 / 주말 쉬기
  const we0 = generatePlan(S({ weekendMinutes: 0 }), T)!
  ok(we0.days.filter((d) => isWe(d.date)).every((d) => d.phase === 'off' && !d.tasks.length), 'weekend off → no tasks on Sat/Sun')
  ok(we0.days.filter((d) => !isWe(d.date)).every((d) => d.phase !== 'off'), 'weekend off → weekdays still study')
  const we60 = generatePlan(S({ weekendMinutes: 60 }), T)!
  ok(we60.days.filter((d) => isWe(d.date) && d.phase !== 'simulate').every((d) => d.minutes <= 65), 'weekend 60 min respected')
  const sat = we0.days.find((d) => isWe(d.date))!.date
  ok(capFor(S({ weekendMinutes: 0 }, { adjust: { overrides: { [sat]: { mode: 'normal' } }, carry: {}, pool: {}, dropped: [], pinned: {}, log: [] } }), sat) === 120, 'unset Day Off on weekend-off → weekday minutes')
  ok(we0.days.filter((d) => d.phase === 'simulate').length === generatePlan(S(), T)!.days.filter((d) => d.phase === 'simulate').length, 'mocks kept when weekends off (moved to study days)')
  // 5-2. 날짜 하나 공부 시간 변경
  const D5 = addDays(T, 5)
  const m40 = previewAdjust(S(), { overrides: { [D5]: { mode: 'less', minutes: 40 } } }, T)
  ok(planView(m40.next, T)!.days[5].minutes <= 45 && m40.lines.some((l) => l.includes('공부 가능 시간 40분')), 'one-date minutes change + preview line')
  // 5-3. Day Off 지정: 오늘 미완료 과업은 다른 학습일로 옮기고, 완료한 과업·기록은 유지
  const base0 = S()
  const v0 = planView(base0, T)!
  const todayTasks = v0.days[0].tasks
  const doneId = todayTasks[1].id
  const withSnap = { ...base0, snapshots: { [T]: todayTasks }, tasks: { [doneId]: { done: true } } }
  const offP = previewAdjust(withSnap, { overrides: { [T]: { mode: 'off' } } }, T)
  const vOff = planView(offP.next, T)!
  ok(vOff.days[0].phase === 'off' && vOff.days[0].tasks.every((t) => !!offP.next.tasks[t.id]?.done), 'Day Off today: only done tasks remain')
  const moved = todayTasks.filter((t) => t.kind !== 'vocab' && t.id !== doneId)
  const later = new Set(vOff.days.slice(1).flatMap((d) => d.tasks.map((t) => t.id)))
  ok(moved.every((t) => later.has(t.id) || offP.next.adjust.dropped.includes(t.id)), 'Day Off: undone tasks relocated (or dropped with notice)')
  ok(offP.lines.some((l) => l.includes('쉬는 날')), 'Day Off preview line')
  ok(!!offP.next.tasks[doneId]?.done, 'Day Off keeps done record')
  ok(leftovers(offP.next, vOff).length === 0, 'Day Off not shown as leftover')
  // 해제
  const unOff = previewAdjust(offP.next, { overrides: { [T]: { mode: 'normal' } } }, T)
  ok(planView(unOff.next, T)!.days[0].phase !== 'off' && unOff.lines.some((l) => l.includes('해제')), 'unset Day Off')
  // 지난 날을 쉬는 날로 둔 경우: 미완료·못 한 어휘로 세지 않음
  const Y = addDays(T, -1)
  const ySnap = generatePlan(S(), Y)!.days[0].tasks
  const pastOff = S({}, { snapshots: { [Y]: ySnap }, adjust: { overrides: { [Y]: { mode: 'off' } }, carry: {}, pool: {}, dropped: [], pinned: {}, log: [], start: Y } })
  const vpo = planView(pastOff, T)!
  ok(leftovers(pastOff, vpo).length === 0 && missedVocab(pastOff, T).length === 0, 'past Day Off: no leftovers, no missed vocab')
  // 5-4. 못 한 학습 4가지 선택
  const missed = S({}, { snapshots: { [Y]: ySnap }, adjust: { overrides: {}, carry: {}, pool: {}, dropped: [], pinned: {}, log: [], start: Y } })
  const vm = planView(missed, T)!
  const lo = leftovers(missed, vm)
  ok(lo.length > 0, 'leftovers exist')
  ok(missedVocab(missed, T)[0]?.count === 30, 'missed vocab counted (30)')
  const pBefore = progress(missed, vm)
  for (const mode of ['next', 'spread', 'droplow', 'keep'] as const) {
    const pv = previewLeftovers(missed, lo, mode, T)
    const vv = planView(pv.next, T)!
    ok(leftovers(pv.next, vv).length === 0, `${mode}: leftover prompt resolved`)
    ok(missedVocab(pv.next, T).length === 0, `${mode}: missed vocab handled`)
    ok(pv.lines.length > 0, `${mode}: preview lines`)
    const pp = progress(pv.next, vv)
    ok(pp.doneMin === pBefore.doneMin, `${mode}: done minutes unchanged`)
    if (mode === 'keep') ok(pp.totalMin === pBefore.totalMin, 'keep: denominator unchanged')
    if (mode === 'next') { const first = vv.days.find((d) => d.phase !== 'off')!; ok(lo.every((t) => first.tasks.some((x) => x.id === t.id) || pv.next.adjust.dropped.includes(t.id)), 'next: placed on next study day') }
    if (mode === 'spread') {
      ok(Object.values(pv.next.adjust.vocabDelta ?? {}).reduce((a, b) => a + b, 0) > 0, 'spread: missed vocab spread to next days')
      const maxDay = Math.max(...vv.days.slice(0, 7).map((d) => d.minutes))
      ok(maxDay <= 120 * 1.45 + 30, `spread: no day overloaded (${maxDay})`)
    }
    if (mode === 'droplow') ok(lo.filter((t) => isLowPriority(t, new Set())).every((t) => pv.next.adjust.dropped.includes(t.id)) || lo.every((t) => !isLowPriority(t, new Set())), 'droplow: low-priority removed')
  }
  // 시험까지 시간이 부족한 경우: 다 넣지 못하면 빼고 알려 준다
  const tight = S({ examDate: addDays(T, 2), dailyMinutes: 30 }, { snapshots: { [Y]: generatePlan(S({ dailyMinutes: 240 }), Y)!.days[0].tasks }, adjust: { overrides: {}, carry: {}, pool: {}, dropped: [], pinned: {}, log: [], start: Y } })
  const tl = leftovers(tight, planView(tight, T)!)
  const tp = previewLeftovers(tight, tl, 'spread', T)
  ok(tl.length > 0 && (tp.next.adjust.dropped.length > 0 ? tp.lines.some((l) => /뺐|빼|제외/.test(l)) : true), 'tight: unplaced tasks dropped with notice')
  ok(planView(tp.next, T)!.days.every((d) => d.minutes <= 30 * 1.4 + 30), 'tight: days stay realistic')

  // 5-5. 추천 (규칙 기반)
  const att = (teil: number, c: number, n = 10) => ({ id: `a${teil}${c}${Math.random()}`, setId: `L${teil}-A`, module: 'lesen' as const, teil, mode: 'practice' as const, date: T, durationSec: 600, answers: {}, correct: c, total: n, wrongItemIds: [] })
  const r1 = recommendations(S({}, { attempts: [att(3, 3), att(3, 4)] as any }), T)
  ok(r1.some((r) => r.id === 'teil:lesen-3' && !!r.make), 'repeated Lesen T3 misses → review reco')
  const r2 = recommendations(S({}, { attempts: [att(3, 1)] as any }), T)
  ok(!r2.some((r) => r.id === 'teil:lesen-3') && r2.some((r) => r.id === 'info:thin'), 'too few records → not called weak')
  const recoApplied = r1.find((r) => r.id === 'teil:lesen-3')!.make!(S({}, { attempts: [att(3, 3), att(3, 4)] as any }), T)
  ok(recoApplied.next.profile!.hardest.includes('lesen-3') && recoApplied.lines.length > 0, 'reco preview → hardest added on apply')

  // 5-6. 어휘 테스트 문항
  for (const it of FORM_ITEMS) {
    ok(it.opts.length === 4 && new Set(it.opts).size === 4 && it.ids.length === 4 && new Set(it.ids).size === 4, `${it.id} 4 unique options`)
    ok(it.s.split('___').length === 2, `${it.id} one blank`)
    ok(it.ids.every((id) => !!wordById(id)), `${it.id} word ids exist`)
    ok(it.note.length > 10, `${it.id} explanation`)
  }
  for (const it of PARA_ITEMS) {
    ok(it.opts.length === 4 && new Set(it.opts).size === 4, `${it.id} 4 unique options`)
    ok(it.ids.length > 0 && it.ids.every((id) => !!wordById(id)), `${it.id} word ids exist`)
    ok(it.key.split(' … ').every((k) => it.s.includes(k)), `${it.id} key in sentence`)
    ok(it.expl.length > 15, `${it.id} explanation`)
  }
  ok(new Set([...FORM_ITEMS, ...PARA_ITEMS].map((i) => i.id)).size === FORM_ITEMS.length + PARA_ITEMS.length, 'test item ids unique')
  // 기본 문항 오답 보기: 같은 품사 · 뜻이 겹치지 않음
  for (const w of B2_WORDS.filter((_, i) => i % 7 === 0)) {
    const ds = distractors(w)
    ok(ds.length === 3 && ds.every((d) => d.pos === w.pos && !tooClose(d.ko, w.ko)), `distractors for ${w.id}`)
  }
  // 정답 위치 분포
  const cnt = [0, 0, 0, 0]
  for (let k = 0; k < 40; k++) for (const q of buildTest(S(), 'form')) cnt[q.answer]++
  ok(Math.max(...cnt) - Math.min(...cnt) <= 40 * 10 * 0.1, `answer positions balanced ${cnt}`)
  ok(balance(buildTest(S(), 'para')).every((q) => q.opts.length === 4), 'balanced para keeps 4 options')

  // 5-7. 결과 → 복습 연결, 중복 집계 없음
  setState(() => S())
  const d0 = dayOf(getState(), T)
  for (const id of d0.newIds.slice(0, 12)) rateWord(id, 'known', T)
  const learned0 = vocabStats(getState(), T).seen
  ok(learned0 === 12, 'learned 12')
  ok(buildTest(S(), 'today').length === 0, 'too few words → no today test')
  const qs = buildTest(getState(), 'today', 10, T)
  ok(qs.length >= 3 && qs.length <= 10, `today test built (${qs.length})`)
  ok(qs.every((q) => q.words.length > 0 && q.answer >= 0 && q.answer < q.opts.length), 'questions well formed')
  const wrongAns = qs.map((q) => (q.answer + 1) % q.opts.length)
  const after = applyTest(getState(), 'today', qs, wrongAns, T)
  const T1 = addDays(T, 1)
  const wset = wrongIds(after)
  ok(wset.length >= qs.length, 'wrong words collected')
  ok(wset.every((id) => after.vocab.words[id].due <= T1), 'wrong words due by next day')
  ok(vocabStats(after, T).seen === learned0, 'test does not change learned count')
  ok(JSON.stringify(after.vocab.days) === JSON.stringify(getState().vocab.days), 'test does not touch daily study record')
  const again = applyTest(after, 'wrong', qs, wrongAns, T)
  ok(vocabStats(again, T).seen === learned0 && again.vtests.length === 2, 'repeated test: no double count')
  ok(Object.values(after.vocab.words).filter((w) => w.viaTest).every((w) => w.reps === 0 && w.s === 'unknown'), 'untested-unseen words enter review only')
  const rev = dayOf({ ...after, vocab: { ...after.vocab, days: {} } }, T1).reviewIds
  const firstNonWrong = rev.findIndex((id) => after.vocab.words[id].tLast !== 'wrong')
  ok(rev.slice(0, firstNonWrong < 0 ? rev.length : firstNonWrong).length >= Math.min(wset.length, 60) || firstNonWrong < 0, 'next-day review: test-wrong words first')
  ok(wset.every((id) => rev.includes(id)) || rev.length === 60, 'all wrong words in next review')
  const okAns = qs.map((q) => q.answer)
  const fixed = applyTest(after, 'wrong', qs, okAns, T)
  ok(qs.every((q) => fixed.vocab.words[q.words[0]].tLast === 'ok'), 'correct retest → removed from wrong list')
  ok(fixed.vocab.words[qs[0].words[0]].s === after.vocab.words[qs[0].words[0]].s, 'self-rating unchanged by test')
  setState(() => after)
  const wid = wset.find((id) => after.vocab.words[id].reps > 0)!
  rateWord(wid, 'confusing', T1)
  ok(getState().vocab.words[wid].tWrong === 1, 'rating keeps test record')
  // 패러프레이즈 오답 → 관련 단어 모두 복습
  const pq = buildTest(S(), 'para').find((q) => q.words.length > 1)!
  const pa = applyTest(S(), 'para', [pq], [(pq.answer + 1) % 4], T)
  ok(pq.words.every((id) => pa.vocab.words[id]?.tLast === 'wrong'), 'paraphrase miss → related words reviewable')
}

function addDays(iso: string, n: number) { const d = new Date(iso + 'T00:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10) }
console.log(`✓ ${checks} checks passed · ${exps.length} experiences · ${STRATEGIES.length} strategies · ${ALL_SETS.length} practice sets · ${LEXICON.length} lexicon entries`)

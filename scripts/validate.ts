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
import { previewLeftovers, previewAdjust } from '../src/lib/adjust'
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
const st = (p: Profile, extra: Partial<AppState> = {}): AppState => ({ version: 1, profile: p, attempts: [], wrongNotes: {}, tasks: {}, settings: { voiceURI: null, rate: 1, audioSource: 'auto' }, survey: [], snapshots: {}, vocab: { words: {}, days: {} }, adjust: { overrides: {}, carry: {}, pool: {}, dropped: [], pinned: {}, log: [] }, diagDraft: null, ...extra })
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

function addDays(iso: string, n: number) { const d = new Date(iso + 'T00:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10) }
console.log(`✓ ${checks} checks passed · ${exps.length} experiences · ${STRATEGIES.length} strategies · ${ALL_SETS.length} practice sets · ${LEXICON.length} lexicon entries`)

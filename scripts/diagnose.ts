// 문항 진단: 근거 문장과 정답 문항(지문↔문항) 사이 내용어 겹침, 오답 선택지 겹침, 길이 단서, 문장 길이.
// 사용: npx tsx scripts/diagnose.ts [세트 접미사, 예: A | B]
import { ALL_SETS, optionsFor } from '../src/data/practice'
import type { PracticeSet } from '../src/data/practice/types'

const STOP = new Set('der die das den dem des ein eine einen einem einer eines und oder aber auch nicht kein keine keinen ist sind war waren wird werden wurde hat haben hatte sich sie er es ich wir ihr man zu zum zur in im an am auf aus bei mit nach von vor für über unter um wie als dass ob wenn weil so sehr noch schon nur mehr was wer wo dann denn doch da hier mich mir dich dir uns euch ihn ihm ihnen sein seine seiner seinen ihre ihren ihrem dieser diese dieses diesen kann können muss müssen soll sollte will möchte gibt gab viele vielen alle allem etwa immer heute jetzt'.split(' '))
const norm = (s: string) => s.toLowerCase().replace(/[^a-zäöüß ]/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w))
const stem = (w: string) => w.slice(0, Math.max(4, w.length - 3))
const overlap = (a: string, b: string) => {
  const A = new Set(norm(a).map(stem)); const B = norm(b).map(stem)
  if (!B.length) return 0
  return B.filter((w) => A.has(w)).length / B.length
}

const suffix = process.argv[2] ?? 'A'
const mod = process.argv[3]
const sets = ALL_SETS.filter((s) => s.id.endsWith('-' + suffix) && (!mod || s.module === mod))
const rows: string[] = []
let tot = 0, hi = 0, lenCue = 0, mcCount = 0, distrHigher = 0, anchored = 0, dCount = 0
const textOf = (s: PracticeSet) => s.module === 'lesen' ? s.passages.flatMap((p) => p.paragraphs).join(' ') : s.tracks.flatMap((t) => t.segments.map((g) => g.text)).join(' ')
for (const s of sets) {
  const opts = (it: any) => optionsFor(s, it)
  for (const it of s.items) {
    const o = opts(it)
    const correct = o.find((x) => x.key === it.answer)?.text ?? ''
    const stmt = (s.module === 'lesen' && (s.teil === 1)) || (s.module === 'hoeren' && s.teil === 3) ? it.prompt : `${it.prompt} ${correct}`
    const ev = it.evidence.map((e) => e.quote).join(' ')
    const ov = overlap(ev, stmt)
    tot++; if (ov >= 0.4) hi++
    // 오답 선택지 중 근거와 더 많이 겹치는 것이 있는지 (함정 강도)
    let maxD = 0
    if (it.options && it.options.length) {
      mcCount++
      for (const x of it.options) if (x.key !== it.answer) maxD = Math.max(maxD, overlap(ev, x.text))
      if (maxD > 0 && maxD >= overlap(ev, correct)) distrHigher++
      const full = textOf(s)
      for (const x of it.options) if (x.key !== it.answer) { dCount++; if (overlap(full, x.text) >= 0.5) anchored++ }
      const lens = it.options.map((x) => x.text.length)
      if (correct.length === Math.max(...lens) && lens.filter((l) => l === correct.length).length === 1) lenCue++
    }
    rows.push(`${it.id}\t겹침 ${(ov * 100).toFixed(0)}%\t오답최대 ${(maxD * 100).toFixed(0)}%`)
  }
}
const all = sets.map(textOf).join(' ')
const sentences = all.split(/(?<=[.!?])\s+/).filter((x) => x.length > 3)
const words = all.split(/\s+/)
const avgSent = words.length / sentences.length
const longWords = words.filter((w) => w.replace(/[^A-Za-zÄÖÜäöüß]/g, '').length >= 13).length / words.length
const nominal = words.filter((w) => /(ung|heit|keit|tion|schaft)(en)?[.,;:!?]?$/i.test(w)).length / words.length
const subClauses = (all.match(/,\s*(dass|weil|obwohl|während|wobei|sodass|zumal|indem|nachdem|bevor|sofern|falls|der|die|das|dem|den|deren|dessen|wodurch|womit|was)\b/g) ?? []).length / sentences.length
console.log(rows.join('\n'))
console.log(`\n[세트 ${suffix}] 문항 ${tot}`)
console.log(`근거↔문항 내용어 겹침 40% 이상: ${hi}/${tot} (${(hi / tot * 100).toFixed(0)}%)`)
console.log(`MC 문항 중 정답이 유일하게 가장 긴 선택지: ${lenCue}/${mcCount}`)
console.log(`MC 문항 중 오답이 근거 문장과 정답 이상으로 겹치는 문항: ${distrHigher}/${mcCount}`)
console.log(`MC 오답 선택지 중 내용어 절반 이상이 지문/스크립트에 실제로 나오는 비율(지문 기반 함정): ${anchored}/${dCount} (${(anchored / dCount * 100).toFixed(0)}%)`)
console.log(`평균 문장 길이: ${avgSent.toFixed(1)}어 · 13자 이상 긴 단어 비율: ${(longWords * 100).toFixed(1)}% · 문장당 종속절/관계절 표지: ${subClauses.toFixed(2)} · 명사화 어미(-ung/-heit/-keit/-tion/-schaft) 비율: ${(nominal * 100).toFixed(1)}%`)

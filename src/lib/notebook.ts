// 단어장·패러프레이징 노트 (브라우저 LocalStorage). 서버로 전송하지 않는다.
// 기존 학습 데이터(b2sprint:v1)와 키를 분리해 기존 기록에 영향을 주지 않는다.
import { useSyncExternalStore } from 'react'
import { lookup, type LexEntry } from '../data/lexicon'

export type WordStatus = 'new' | 'unknown' | 'confusing' | 'known'

export interface WordContext {
  sentence: string
  ko?: string
  setId?: string
  teil?: number
  module?: 'lesen' | 'hoeren'
  itemId?: string
  addedAt: string
}

export interface NoteWord {
  lemma: string
  /** 사전에 없는 단어를 직접 추가한 경우의 정보 */
  manual?: { ko: string; pos?: string }
  status: WordStatus
  reviews: number
  lastReviewed?: string
  fromWrong: boolean
  addedAt: string
  updatedAt: string
  contexts: WordContext[]
}

export interface NotePara {
  id: string
  from: string
  to: string
  types: string[]
  note: string
  setId?: string
  itemId?: string
  status: WordStatus
  reviews: number
  addedAt: string
}

export interface Notebook {
  version: 1
  words: Record<string, NoteWord>
  paras: Record<string, NotePara>
}

const KEY = 'machbar:notebook:v1'
const EMPTY: Notebook = { version: 1, words: {}, paras: {} }

function load(): Notebook {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return structuredClone(EMPTY)
    const p = JSON.parse(raw)
    return { ...structuredClone(EMPTY), ...p }
  } catch {
    return structuredClone(EMPTY)
  }
}

let nb: Notebook = typeof localStorage !== 'undefined' ? load() : structuredClone(EMPTY)
const listeners = new Set<() => void>()
function commit(next: Notebook) {
  nb = next
  try { localStorage.setItem(KEY, JSON.stringify(nb)) } catch { /* 용량 초과 등 */ }
  for (const l of listeners) l()
}
const subscribe = (l: () => void) => { listeners.add(l); return () => listeners.delete(l) }
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => { if (e.key === KEY) { nb = load(); for (const l of listeners) l() } })
}
export const getNotebook = () => nb
export const useNotebook = () => useSyncExternalStore(subscribe, getNotebook, getNotebook)

const now = () => new Date().toISOString()

/** 같은 표제어는 하나로 합치고 문맥만 추가한다 (같은 문장은 중복 저장하지 않음) */
export function saveWord(lemma: string, ctx?: Omit<WordContext, 'addedAt'>, opts: { fromWrong?: boolean; manual?: NoteWord['manual'] } = {}) {
  saveWords([{ lemma, ctx, ...opts }])
}

export function saveWords(list: { lemma: string; ctx?: Omit<WordContext, 'addedAt'>; fromWrong?: boolean; manual?: NoteWord['manual'] }[]) {
  const words = { ...nb.words }
  const t = now()
  for (const { lemma, ctx, fromWrong, manual } of list) {
    const key = lemma.trim()
    if (!key) continue
    const prev = words[key]
    const contexts = prev ? [...prev.contexts] : []
    if (ctx && !contexts.some((c) => c.sentence === ctx.sentence)) contexts.push({ ...ctx, addedAt: t })
    words[key] = prev
      ? { ...prev, contexts, fromWrong: prev.fromWrong || !!fromWrong, updatedAt: t, manual: prev.manual ?? manual }
      : { lemma: key, status: 'new', reviews: 0, fromWrong: !!fromWrong, addedAt: t, updatedAt: t, contexts, manual }
  }
  commit({ ...nb, words })
}

export function removeWord(lemma: string) {
  const words = { ...nb.words }
  delete words[lemma]
  commit({ ...nb, words })
}

export function setWordStatus(lemma: string, status: WordStatus) {
  const w = nb.words[lemma]
  if (!w) return
  commit({ ...nb, words: { ...nb.words, [lemma]: { ...w, status, reviews: w.reviews + 1, lastReviewed: now(), updatedAt: now() } } })
}

const paraId = (from: string, to: string) => `${from}→${to}`

export function savePara(p: Omit<NotePara, 'id' | 'status' | 'reviews' | 'addedAt'>) {
  const id = paraId(p.from, p.to)
  if (nb.paras[id]) return
  commit({ ...nb, paras: { ...nb.paras, [id]: { ...p, id, status: 'new', reviews: 0, addedAt: now() } } })
}

export function removePara(id: string) {
  const paras = { ...nb.paras }
  delete paras[id]
  commit({ ...nb, paras })
}

export function setParaStatus(id: string, status: WordStatus) {
  const p = nb.paras[id]
  if (!p) return
  commit({ ...nb, paras: { ...nb.paras, [id]: { ...p, status, reviews: p.reviews + 1 } } })
}

export const hasWord = (lemma: string) => !!nb.words[lemma]
export const hasPara = (from: string, to: string) => !!nb.paras[paraId(from, to)]

/** 사전 정보와 사용자 저장 정보를 합친 표시용 데이터 */
export function wordInfo(w: NoteWord): { entry?: LexEntry; ko: string; pos?: string } {
  const entry = lookup(w.lemma)
  return { entry, ko: entry?.ko ?? w.manual?.ko ?? '', pos: entry?.pos ?? w.manual?.pos }
}

// ── 내보내기·가져오기 ──
export function exportNotebookJSON(): string {
  return JSON.stringify({ app: 'machbar-notebook', exportedAt: now(), notebook: nb }, null, 2)
}

const csvCell = (s: string | number | undefined) => `"${String(s ?? '').replace(/"/g, '""')}"`

export function exportNotebookCSV(): string {
  const head = ['lemma', 'ko', 'pos', 'gender', 'plural', 'forms', 'governs', 'status', 'reviews', 'fromWrong', 'addedAt', 'sentence', 'source']
  const rows = Object.values(nb.words).map((w) => {
    const { entry, ko, pos } = wordInfo(w)
    const c = w.contexts[0]
    return [w.lemma, ko, pos, entry?.gender, entry?.plural, entry?.forms, entry?.governs, w.status, w.reviews, w.fromWrong ? 'y' : '', w.addedAt.slice(0, 10), c?.sentence, c ? [c.setId, c.itemId].filter(Boolean).join(' ') : '']
  })
  return '﻿' + [head, ...rows].map((r) => r.map(csvCell).join(',')).join('\n')
}

export function importNotebookJSON(json: string): { ok: true; words: number; paras: number } | { ok: false; error: string } {
  try {
    const p = JSON.parse(json)
    const incoming: Notebook | undefined = p?.notebook ?? (p?.version === 1 && p?.words ? p : undefined)
    if (!incoming || typeof incoming.words !== 'object') return { ok: false, error: 'machbar 단어장 파일 형식이 아닙니다.' }
    // 기존 데이터는 지우지 않고 합친다
    const words = { ...nb.words }
    for (const [k, w] of Object.entries(incoming.words)) {
      const prev = words[k]
      words[k] = prev ? { ...prev, contexts: [...prev.contexts, ...w.contexts.filter((c) => !prev.contexts.some((x) => x.sentence === c.sentence))] } : w
    }
    const paras = { ...nb.paras, ...(incoming.paras ?? {}) }
    commit({ version: 1, words, paras })
    return { ok: true, words: Object.keys(incoming.words).length, paras: Object.keys(incoming.paras ?? {}).length }
  } catch {
    return { ok: false, error: 'JSON을 읽을 수 없습니다.' }
  }
}

export function resetNotebook() {
  localStorage.removeItem(KEY)
  commit(structuredClone(EMPTY))
}

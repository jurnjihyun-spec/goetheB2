// 브라우저 LocalStorage 기반 사용자 데이터. 서버로 전송하지 않는다.
import { useSyncExternalStore } from 'react'
import { getNotebook, importNotebookJSON } from './notebook'

export type ModulesChoice = 'lesen' | 'hoeren' | 'both'
export type Level = 'A2' | 'B1' | 'B1+' | 'B2' | 'unknown'

export interface Profile {
  examDate: string // YYYY-MM-DD
  modules: ModulesChoice
  level: Level
  dailyMinutes: number
  lesenScore: number | null // 0-30 정답 수
  hoerenScore: number | null
  /** Teil별 정답 수. key 예: "lesen-1" */
  teilScores: Record<string, number | null>
  hardest: string[] // 예: 'lesen-2'
  materials: string[] // 보유 자료 id
  materialsNote: string
  mockExperience: 'none' | 'some' | 'many'
  studyMode: '독학' | '학원·강의' | '혼합'
  createdAt: string
  updatedAt: string
}

export interface Attempt {
  id: string
  setId: string
  module: 'lesen' | 'hoeren'
  teil: number
  mode: 'exam' | 'study'
  date: string // ISO
  durationSec: number
  answers: Record<string, string | null>
  correct: number
  total: number
  wrongItemIds: string[]
}

export interface WrongNote {
  itemId: string
  setId: string
  addedAt: string
  causes: string[]
  memo: string
  resolved: boolean
  retryCorrect?: boolean
}

export interface TaskLog {
  done: boolean
  title?: string
  doneAt?: string
  minutes?: number
  result?: string
}

export interface SurveyResponse {
  variant: 'A' | 'B'
  submittedAt: string
  answers: Record<string, number | string>
}

export interface AppState {
  version: 1
  profile: Profile | null
  attempts: Attempt[]
  wrongNotes: Record<string, WrongNote>
  tasks: Record<string, TaskLog>
  settings: { voiceURI: string | null; rate: number; audioSource: 'auto' | 'tts' | 'file' }
  survey: SurveyResponse[]
  /** 과업을 시작·완료한 날의 계획 스냅샷 (기록이 바뀌어도 그날 과업이 흔들리지 않도록) */
  snapshots: Record<string, unknown[]>
}

const KEY = 'b2sprint:v1'

const EMPTY: AppState = {
  version: 1,
  profile: null,
  attempts: [],
  wrongNotes: {},
  tasks: {},
  settings: { voiceURI: null, rate: 1, audioSource: 'auto' },
  survey: [],
  snapshots: {},
}

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return structuredClone(EMPTY)
    const parsed = JSON.parse(raw)
    return { ...structuredClone(EMPTY), ...parsed, settings: { ...EMPTY.settings, ...(parsed.settings ?? {}) } }
  } catch {
    return structuredClone(EMPTY)
  }
}

let state: AppState = typeof localStorage !== 'undefined' ? load() : structuredClone(EMPTY)
const listeners = new Set<() => void>()

function emit() {
  for (const l of listeners) l()
}

export function getState(): AppState {
  return state
}

export function setState(updater: (s: AppState) => AppState) {
  state = updater(state)
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* 저장 실패 (용량 초과 등) */
  }
  emit()
}

export function subscribe(l: () => void) {
  listeners.add(l)
  return () => listeners.delete(l)
}

// 다른 탭에서 변경된 경우 동기화
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) {
      state = load()
      emit()
    }
  })
}

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, getState, getState)
}

// ── actions ──
export function saveProfile(p: Profile) {
  setState((s) => ({ ...s, profile: { ...p, updatedAt: new Date().toISOString() } }))
}

export function addAttempt(a: Attempt) {
  setState((s) => {
    const wrongNotes = { ...s.wrongNotes }
    for (const id of a.wrongItemIds) {
      const prev = wrongNotes[id]
      wrongNotes[id] = prev
        ? { ...prev, resolved: false, retryCorrect: false }
        : { itemId: id, setId: a.setId, addedAt: a.date, causes: [], memo: '', resolved: false }
    }
    // 오답노트에 있던 문항을 이번에 맞혔다면 재풀이 성공 표시
    for (const id of Object.keys(a.answers)) {
      if (!a.wrongItemIds.includes(id) && wrongNotes[id]) {
        wrongNotes[id] = { ...wrongNotes[id], retryCorrect: true }
      }
    }
    return { ...s, attempts: [...s.attempts, a], wrongNotes }
  })
}

export function updateWrongNote(itemId: string, patch: Partial<WrongNote>) {
  setState((s) => ({ ...s, wrongNotes: { ...s.wrongNotes, [itemId]: { ...s.wrongNotes[itemId], ...patch } } }))
}

export function setTask(taskId: string, patch: Partial<TaskLog>) {
  setState((s) => ({ ...s, tasks: { ...s.tasks, [taskId]: { ...(s.tasks[taskId] ?? { done: false }), ...patch } } }))
}

export function updateSettings(patch: Partial<AppState['settings']>) {
  setState((s) => ({ ...s, settings: { ...s.settings, ...patch } }))
}

export function addSurvey(r: SurveyResponse) {
  setState((s) => ({ ...s, survey: [...s.survey, r] }))
}

export function resetAll() {
  localStorage.removeItem(KEY)
  state = structuredClone(EMPTY)
  emit()
}

export function exportBackup(): string {
  return JSON.stringify({ app: 'b2-sprint', exportedAt: new Date().toISOString(), state, notebook: getNotebook() }, null, 2)
}

export function importBackup(json: string): { ok: true } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(json)
    const s = parsed?.state
    if (!s || s.version !== 1 || !Array.isArray(s.attempts)) return { ok: false, error: 'machbar 백업 파일 형식이 아닙니다.' }
    setState(() => ({ ...structuredClone(EMPTY), ...s }))
    if (parsed.notebook) importNotebookJSON(JSON.stringify({ notebook: parsed.notebook }))
    return { ok: true }
  } catch {
    return { ok: false, error: 'JSON을 읽을 수 없습니다.' }
  }
}

// ── helpers ──
export function todayISO(d = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function daysBetween(fromISO: string, toISO: string): number {
  const a = new Date(fromISO + 'T00:00:00')
  const b = new Date(toISO + 'T00:00:00')
  return Math.round((b.getTime() - a.getTime()) / 86400000)
}

export function addDays(iso: string, n: number): string {
  const d = new Date(iso + 'T00:00:00')
  d.setDate(d.getDate() + n)
  return todayISO(d)
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
}

export function saveSnapshot(date: string, tasks: unknown[]) {
  setState((s) => (s.snapshots[date] ? s : { ...s, snapshots: { ...s.snapshots, [date]: tasks } }))
}

export function clearSnapshot(date: string) {
  setState((s) => {
    const snapshots = { ...s.snapshots }
    delete snapshots[date]
    return { ...s, snapshots }
  })
}

// 브라우저 LocalStorage 기반 사용자 데이터. 서버로 전송하지 않는다.
import { useSyncExternalStore } from 'react'
import { getNotebook, importNotebookJSON } from './notebook'
import type { PlanTask } from './planner'
import type { DiagArea } from '../data/diagnosis'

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
  /** Round 4: 시작 방식 (없으면 Round 3 이전 사용자 = 'mock'과 같게 처리) */
  startMode?: StartMode
  /** Round 4: 하루 신규 어휘 목표 (기본 30) */
  vocabGoal?: number
  /** Round 4: 간편 진단 결과 */
  diagnosis?: DiagnosisResult | null
  /** Round 4 v2: 주말(토·일) 공부 시간. 없으면 평일과 같음, 0이면 주말은 쉬는 날 */
  weekendMinutes?: number | null
  createdAt: string
  updatedAt: string
}

export type StartMode = 'mock' | 'diagnosis' | 'skip'

export interface DiagnosisResult {
  date: string
  modules: ModulesChoice
  answers: Record<string, number | null>
  areas: Partial<Record<DiagArea, { correct: number; total: number }>>
}

/** 진단 도중 저장 (새로고침 복원용) */
export interface DiagDraft {
  modules: ModulesChoice
  index: number
  answers: Record<string, number | null>
  startedAt: string
}

// ── Round 4: B2 어휘 학습 ──
export type VStatus = 'unknown' | 'confusing' | 'known'
export interface VWord {
  s: VStatus
  first: string // 처음 학습한 날
  last: string // 마지막 학습한 날
  due: string // 다음 복습 날짜
  ivl: number // 복습 간격(일)
  reps: number
  lapses: number
  /** Round 4 v2: 어휘 테스트 기록 (자기 평가 s와 별개) */
  tOk?: number
  tWrong?: number
  /** 마지막으로 테스트에서 틀린 날 */
  tWrongAt?: string
  /** 마지막 테스트 결과 */
  tLast?: 'ok' | 'wrong'
  /** 플래시카드로 학습하지 않았지만 테스트에서 틀려 복습 대상이 된 단어 */
  viaTest?: boolean
}
export interface VDay {
  goal: number
  newIds: string[]
  reviewIds: string[]
  /** 오늘 처음 고른 상태 (같은 날 다시 골라도 바뀌지 않음, 완료 판단·통계용) */
  rated: Record<string, VStatus>
  lastAt?: string
}
export interface VocabState {
  words: Record<string, VWord>
  days: Record<string, VDay>
}

// ── Round 4: 계획 조정 ──
export type DayMode = 'normal' | 'less' | 'more' | 'off'
export interface PlanAdjust {
  /** 진행률 집계 시작일 (Round 4 이후 처음 계획을 본 날) */
  start?: string
  overrides: Record<string, { mode: DayMode; minutes?: number }>
  /** 다른 날로 옮긴 과업: 대상 날짜 → 과업 id */
  carry: Record<string, string[]>
  /** 옮긴 과업의 원본 (id → 과업) */
  pool: Record<string, PlanTask>
  /** 계획에서 뺀 과업 id */
  dropped: string[]
  /** 계획을 다시 만들 때 남겨 둔 완료 과업 (날짜 → 과업) */
  pinned: Record<string, PlanTask[]>
  log: { at: string; lines: string[] }[]
  /** 계획 변경으로 진행률 기준이 바뀐 경우 안내 */
  lastChange?: { at: string; before: number; after: number } | null
  /** Round 4 v2: 날짜별 신규 어휘 수 조정 (+ 밀린 어휘 나누기, − 복습 우선) */
  vocabDelta?: Record<string, number>
  /** Round 4 v2: 밀린 어휘를 처리한(옮김·유지) 지난 날짜 */
  vocabHandled?: string[]
  /** Round 4 v2: "기존 계획 유지"를 고른 미완료 과업 id (안내만 숨김, 미완료 기록은 그대로) */
  kept?: string[]
  /** Round 4 v2: 적용하거나 닫은 추천 id */
  recoDone?: string[]
}

// ── Round 4 v2: 어휘 테스트 ──
export type VTestKind = 'basic' | 'form' | 'para'
export interface VTestItemResult {
  qid: string
  kind: VTestKind
  /** 이 문항과 연결된 단어 id */
  words: string[]
  chosen: number | null
  ok: boolean
}
export interface VTestResult {
  id: string
  at: string
  date: string
  scope: 'today' | 'learned' | 'wrong' | 'form' | 'para'
  items: VTestItemResult[]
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
  vocab: VocabState
  adjust: PlanAdjust
  diagDraft: DiagDraft | null
  vtests: VTestResult[]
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
  vocab: { words: {}, days: {} },
  adjust: { overrides: {}, carry: {}, pool: {}, dropped: [], pinned: {}, log: [] },
  diagDraft: null,
  vtests: [],
}

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return structuredClone(EMPTY)
    const parsed = JSON.parse(raw)
    return migrate(parsed)
  } catch {
    return structuredClone(EMPTY)
  }
}

/** 이전 버전 저장 데이터에 Round 4 필드를 채운다 (기존 기록은 그대로 둠) */
function migrate(parsed: Partial<AppState>): AppState {
  const base = structuredClone(EMPTY)
  return {
    ...base,
    ...parsed,
    settings: { ...base.settings, ...(parsed.settings ?? {}) },
    vocab: { ...base.vocab, ...(parsed.vocab ?? {}) },
    adjust: { ...base.adjust, ...(parsed.adjust ?? {}) },
    diagDraft: parsed.diagDraft ?? null,
    vtests: parsed.vtests ?? [],
  } as AppState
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
  setState((s) => refreshDayIn({ ...s, profile: { ...p, updatedAt: new Date().toISOString() } }, todayISO()))
}

/** 그날 계획을 최신 설정으로 다시 만들되, 이미 완료한 과업은 남겨 둔다 */
export function refreshDayIn(s: AppState, date: string): AppState {
  const snap = s.snapshots[date] as PlanTask[] | undefined
  if (!snap) return s
  const done = snap.filter((t) => s.tasks[t.id]?.done)
  const snapshots = { ...s.snapshots }
  delete snapshots[date]
  const prev = s.adjust.pinned[date] ?? []
  const pinned = [...prev, ...done.filter((t) => !prev.some((x) => x.id === t.id))]
  return { ...s, snapshots, adjust: { ...s.adjust, pinned: { ...s.adjust.pinned, [date]: pinned } } }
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
    setState(() => migrate(s))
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
  setState((s) => refreshDayIn(s, date))
}

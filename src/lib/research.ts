// 비교 연구 모드 로그. 참가자가 동의한 세션에서만 이 브라우저(LocalStorage)에 기록한다.
// 외부 서버로 보내지 않으며, 진행자가 내보내기(JSON/CSV)로만 꺼낼 수 있다.
// 로그는 "무엇을 눌렀는지"만 기록한다. 생각·이해 정도를 추정하지 않는다.
import { useSyncExternalStore } from 'react'

export type Version = 'A' | 'B' | 'C'

export const VERSION_INFO: Record<Version, { label: string; items: 'A' | 'B'; ui: 'legacy' | 'cbt'; desc: string }> = {
  A: { label: '버전 A', items: 'A', ui: 'legacy', desc: 'Round 2 문항 + Round 2 화면' },
  B: { label: '버전 B', items: 'B', ui: 'legacy', desc: '개선 문항 + Round 2 화면' },
  C: { label: '버전 C', items: 'B', ui: 'cbt', desc: '개선 문항 + CBT 화면 + 개선 음원' },
}

export type EventType =
  | 'session_start' | 'set_start' | 'option_select' | 'answer_change' | 'submit'
  | 'explanation_open' | 'word_save' | 'word_bulk_save' | 'para_save' | 'flashcard_start'
  | 'audio_play' | 'teil_switch' | 'note'

export interface ResearchEvent {
  t: string
  /** 세션 시작 후 경과 ms */
  ms: number
  type: EventType
  setId?: string
  itemId?: string
  value?: string
  detail?: string
}

export interface ResearchSession {
  id: string
  participant: string
  version: Version
  consentAt: string
  startedAt: string
  endedAt?: string
  events: ResearchEvent[]
}

interface ResearchStore {
  active: string | null
  sessions: Record<string, ResearchSession>
}

const KEY = 'machbar:research:v1'
const load = (): ResearchStore => {
  try { return { active: null, sessions: {}, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') } } catch { return { active: null, sessions: {} } }
}
let store: ResearchStore = typeof localStorage !== 'undefined' ? load() : { active: null, sessions: {} }
const listeners = new Set<() => void>()
const commit = (s: ResearchStore) => {
  store = s
  try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* noop */ }
  for (const l of listeners) l()
}
const subscribe = (l: () => void) => { listeners.add(l); return () => listeners.delete(l) }
export const useResearch = () => useSyncExternalStore(subscribe, () => store, () => store)

export function activeSession(): ResearchSession | null {
  return store.active ? store.sessions[store.active] ?? null : null
}

export function startSession(participant: string, version: Version): ResearchSession {
  const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
  const t = new Date().toISOString()
  const s: ResearchSession = { id, participant: participant.trim() || 'P?', version, consentAt: t, startedAt: t, events: [{ t, ms: 0, type: 'session_start', value: version }] }
  commit({ active: id, sessions: { ...store.sessions, [id]: s } })
  return s
}

export function endSession() {
  const s = activeSession()
  if (!s) return
  commit({ active: null, sessions: { ...store.sessions, [s.id]: { ...s, endedAt: new Date().toISOString() } } })
}

export function deleteSession(id: string) {
  const sessions = { ...store.sessions }
  delete sessions[id]
  commit({ active: store.active === id ? null : store.active, sessions })
}

/** 활성 세션이 없으면 아무것도 기록하지 않는다 */
export function logEvent(type: EventType, data: Omit<ResearchEvent, 't' | 'ms' | 'type'> = {}) {
  const s = activeSession()
  if (!s) return
  const t = new Date()
  const ev: ResearchEvent = { t: t.toISOString(), ms: t.getTime() - new Date(s.startedAt).getTime(), type, ...data }
  commit({ ...store, sessions: { ...store.sessions, [s.id]: { ...s, events: [...s.events, ev] } } })
}

export function exportResearchJSON(): string {
  return JSON.stringify({ app: 'machbar-research', exportedAt: new Date().toISOString(), sessions: Object.values(store.sessions) }, null, 2)
}

export function exportResearchCSV(): string {
  const cell = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const head = ['session', 'participant', 'version', 't', 'ms', 'type', 'setId', 'itemId', 'value', 'detail']
  const rows = Object.values(store.sessions).flatMap((s) => s.events.map((e) => [s.id, s.participant, s.version, e.t, e.ms, e.type, e.setId, e.itemId, e.value, e.detail]))
  return '﻿' + [head, ...rows].map((r) => r.map(cell).join(',')).join('\n')
}

export function download(name: string, text: string, type = 'application/json') {
  const blob = new Blob([text], { type })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

// AIP 사용자 검증용 A/B 모드.
// ?v=A  → 맞춤 계획만 (수험 경험·추천 이유·출처 숨김)
// ?v=B  → 같은 계획 + 수험 경험·추천 이유·원문 출처 표시
// ?v=off → 테스트 모드 해제 (일반 사용)
// 파라미터 없이 접속하면 일반 모드(근거 표시 = B와 동일한 화면)로 동작한다.
import { useSyncExternalStore } from 'react'

export type Variant = 'default' | 'A' | 'B'
const KEY = 'b2sprint:variant'

function readFromUrl(): Variant | 'off' | null {
  const search = new URLSearchParams(window.location.search)
  const hashQuery = window.location.hash.includes('?') ? new URLSearchParams(window.location.hash.split('?')[1]) : null
  const v = (search.get('v') ?? hashQuery?.get('v') ?? '').toUpperCase()
  if (v === 'A' || v === 'B') return v
  if (v === 'OFF') return 'off'
  return null
}

let current: Variant = 'default'
const listeners = new Set<() => void>()

export function initVariant() {
  const fromUrl = readFromUrl()
  if (fromUrl === 'off') {
    sessionStorage.removeItem(KEY)
    current = 'default'
  } else if (fromUrl) {
    sessionStorage.setItem(KEY, fromUrl)
    current = fromUrl
  } else {
    const stored = sessionStorage.getItem(KEY)
    current = stored === 'A' || stored === 'B' ? stored : 'default'
  }
}

export function setVariant(v: Variant) {
  if (v === 'default') sessionStorage.removeItem(KEY)
  else sessionStorage.setItem(KEY, v)
  current = v
  listeners.forEach((l) => l())
}

export function useVariant(): Variant {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => current,
  )
}

/** 근거(수험 경험·추천 이유·출처) 표시 여부 */
export function useShowEvidence(): boolean {
  return useVariant() !== 'A'
}

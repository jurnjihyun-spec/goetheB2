import { useSyncExternalStore } from 'react'

// 해시 라우터 (GitHub Pages 등 정적 호스팅에서 새로고침해도 동작)
function getPath(): string {
  const h = window.location.hash.replace(/^#/, '')
  const path = h.split('?')[0]
  return path || '/'
}

export function useRoute(): string {
  // 쿼리(?mode=…)만 바뀌어도 다시 그리도록 해시 전체를 구독한다
  useSyncExternalStore(
    (l) => {
      window.addEventListener('hashchange', l)
      return () => window.removeEventListener('hashchange', l)
    },
    () => window.location.hash,
  )
  return getPath()
}

export function navigate(path: string) {
  window.location.hash = path
  window.scrollTo(0, 0)
}

export function match(pattern: string, path: string): Record<string, string> | null {
  const p = pattern.split('/').filter(Boolean)
  const a = path.split('/').filter(Boolean)
  if (p.length !== a.length) return null
  const params: Record<string, string> = {}
  for (let i = 0; i < p.length; i++) {
    if (p[i].startsWith(':')) params[p[i].slice(1)] = decodeURIComponent(a[i])
    else if (p[i] !== a[i]) return null
  }
  return params
}

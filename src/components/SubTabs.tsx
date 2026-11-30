// 메뉴 묶음 안의 하위 화면 전환 (수험 가이드: 합격 후기·공부 자료)
import { useRoute } from '../lib/router'
import { useShowEvidence } from '../lib/ab'

export const GROUPS = {
  guide: [
    { path: '/evidence', label: '합격 후기', evidence: true },
    { path: '/resources', label: '공부 자료' },
  ],
} as const

export default function SubTabs({ group }: { group: keyof typeof GROUPS }) {
  const path = useRoute()
  const showEvidence = useShowEvidence()
  const items = GROUPS[group].filter((i) => !('evidence' in i) || showEvidence)
  if (items.length < 2) return null
  return (
    <nav className="subtabs" aria-label="수험 가이드">
      {items.map((i) => <a key={i.path} href={`#${i.path}`} className={path === i.path ? 'on' : ''}>{i.label}</a>)}
    </nav>
  )
}

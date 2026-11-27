import type { ReactNode } from 'react'
import { META } from './config'

export const CHAPTERS = [
  { id: 1, en: 'Pivot', ko: '피벗 배경 및 문제 발견' },
  { id: 2, en: 'Hypothesis', ko: '문제 구조화 및 가설 설정' },
  { id: 3, en: 'Product', ko: '프로덕트 설계 및 구현' },
  { id: 4, en: 'Validation', ko: '사용자 검증' },
  { id: 5, en: 'Iteration', ko: '검증 결과 및 개선 방향' },
]

export interface FrameCtx {
  page: number
  total: number
  chapterStart: Record<number, number>
  go: (i: number) => void
}

export function Frame({
  ctx, chapter, topic, label, km, source, children, appendix = false,
}: {
  ctx: FrameCtx
  chapter: number | null
  topic: string
  label?: string
  km: ReactNode
  source?: ReactNode
  children: ReactNode
  appendix?: boolean
}) {
  return (
    <div className="slide">
      <div className="top">
        <nav className="chapters">
          {CHAPTERS.map((c) => (
            <a key={c.id} href={`#${ctx.chapterStart[c.id] + 1}`} className={chapter === c.id ? 'on' : ''}
              onClick={(e) => { e.preventDefault(); ctx.go(ctx.chapterStart[c.id]) }}>
              <b>{String(c.id).padStart(2, '0')}</b>{c.en}
            </a>
          ))}
          {appendix && <a className="on" href="#" onClick={(e) => e.preventDefault()}><b>A</b>Appendix</a>}
        </nav>
        <div className="topic">{topic}</div>
      </div>
      <div className="km-area">
        {label && <div className="km-label">{label}</div>}
        <h1 className="km">{km}</h1>
      </div>
      <div className="body">{children}</div>
      <div className="foot">
        <div className="src">{source}</div>
        <div className="right">
          <span>{META.presenter} · {META.round}</span>
          <span className="pg">{String(ctx.page).padStart(2, '0')} / {String(ctx.total).padStart(2, '0')}</span>
        </div>
      </div>
    </div>
  )
}

/* ── 가로형 로직트리 ── */
export type NodeKind = 'root' | 'muted' | 'path' | 'support' | 'core' | 'plain'
export interface TNode {
  id: string
  x: number
  y: number
  w: number
  h: number
  kind: NodeKind
  title: ReactNode
  desc?: ReactNode
  tag?: string
}
export type EdgeKind = 'g' | 'gl' | 'm'

export function Tree({ nodes, edges, heads = [], notes = [] }: {
  nodes: TNode[]
  edges: [string, string, EdgeKind][]
  heads?: { x: number; w: number; text: string; g?: boolean }[]
  notes?: { x: number; y: number; w: number; content: ReactNode }[]
}) {
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]))
  const color = { g: '#25483b', gl: '#9db8a8', m: '#c9cfcb' }
  const width = { g: 2.5, gl: 2, m: 1.5 }
  // 같은 부모에서 나가는 선은 같은 세로 줄기를 공유
  return (
    <div className="tree">
      <svg width="100%" height="100%">
        {edges.map(([a, b, k]) => {
          const p = byId[a], c = byId[b]
          const x1 = p.x + p.w, y1 = p.y + p.h / 2
          const x2 = c.x, y2 = c.y + c.h / 2
          const mx = Math.round(x1 + (x2 - x1) / 2)
          return <path key={a + b} d={`M${x1} ${y1} H${mx} V${y2} H${x2}`} fill="none" stroke={color[k]} strokeWidth={width[k]} strokeLinejoin="miter" />
        })}
      </svg>
      {heads.map((h) => <div key={h.text} className={`colhead${h.g ? ' g' : ''}`} style={{ left: h.x, width: h.w }}>{h.text}</div>)}
      {nodes.map((n) => (
        <div key={n.id} className={`node ${n.kind}`} style={{ left: n.x, top: n.y, width: n.w, height: n.h }}>
          {n.tag && <span className="ntag">{n.tag}</span>}
          <div className="nt">{n.title}</div>
          {n.desc && <div className="nd">{n.desc}</div>}
        </div>
      ))}
      {notes.map((n, i) => <div key={i} className="side-note" style={{ left: n.x, top: n.y, width: n.w }}>{n.content}</div>)}
    </div>
  )
}

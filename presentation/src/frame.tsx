import type { ReactNode } from 'react'

export const CHAPTERS = [
  { id: 1, en: 'Pivot', ko: '피벗 배경과 문제 발견' },
  { id: 2, en: 'Hypothesis', ko: '문제 구조화와 가설' },
  { id: 3, en: 'Product', ko: '프로덕트 설계와 구현' },
  { id: 4, en: 'Validation', ko: '사용자 검증' },
  { id: 5, en: 'Iteration', ko: '다음 개선 방향' },
]

export interface FrameCtx {
  page: number
  total: number
  chapterStart: Record<number, number>
  go: (i: number) => void
}

export function Frame({ ctx, chapter, title, source, children }: {
  ctx: FrameCtx
  chapter: number
  title: ReactNode
  source?: ReactNode
  children: ReactNode
}) {
  const c = CHAPTERS.find((x) => x.id === chapter)!
  return (
    <div className="slide">
      <div className="chap">{String(c.id).padStart(2, '0')} {c.en}<span>{c.ko}</span></div>
      <div className="brandmark">machbar</div>
      <h1 className="title">{title}</h1>
      <div className="body">{children}</div>
      {source && <div className="src">{source}</div>}
      <div className="pg">{String(ctx.page).padStart(2, '0')} / {ctx.total}</div>
    </div>
  )
}

/* 가로형 로직트리: 좌표 기반, 직선 엘보 연결 */
export interface TNode { id: string; x: number; y: number; w: number; h: number; kind: 'root' | 'muted' | 'path' | 'core'; title: ReactNode; small?: ReactNode }

export function Tree({ nodes, edges }: { nodes: TNode[]; edges: [string, string, boolean][] }) {
  const by = Object.fromEntries(nodes.map((n) => [n.id, n]))
  return (
    <div className="tree">
      <svg width="100%" height="100%">
        {edges.map(([a, b, on]) => {
          const p = by[a], c = by[b]
          const x1 = p.x + p.w, y1 = p.y + p.h / 2, x2 = c.x, y2 = c.y + c.h / 2
          const mx = Math.round(x1 + (x2 - x1) / 2)
          return <path key={a + b} d={`M${x1} ${y1} H${mx} V${y2} H${x2}`} fill="none" stroke={on ? '#25483b' : '#d3d8d4'} strokeWidth={on ? 3 : 2} />
        })}
      </svg>
      {nodes.map((n) => (
        <div key={n.id} className={`node ${n.kind}`} style={{ left: n.x, top: n.y, width: n.w, height: n.h }}>
          <div>{n.title}</div>
          {n.small && <small>{n.small}</small>}
        </div>
      ))}
    </div>
  )
}

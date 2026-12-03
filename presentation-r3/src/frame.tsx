import type { ReactNode, CSSProperties } from 'react'

export const CHAPTERS = [
  { id: 1, en: 'Problem', ko: '문제 발견 및 정의' },
  { id: 2, en: 'Hypothesis', ko: '가설 및 해결 방향 선정' },
  { id: 3, en: 'Development', ko: '프로덕트 개선' },
  { id: 4, en: 'Validation', ko: '사용자 검증 및 추가 수정' },
  { id: 5, en: 'Next Step', ko: '다음 라운드 방향' },
]

export const SERVICE_URL = 'https://jurnjihyun-spec.github.io/goetheB2/'

export interface Ctx {
  page: number
  total: number
  mainTotal: number
  go: (i: number) => void
  chapterStart: Record<number, number>
  appendixStart: number
}

/** 공통 장표 틀: 챕터 내비게이션 · Key Message · 본문 · 각주 · 페이지 */
export function Frame({ ctx, chapter, km, children, foot }: { ctx: Ctx; chapter: number | 'A'; km: ReactNode; children: ReactNode; foot?: ReactNode }) {
  const isApx = chapter === 'A'
  return (
    <div className="slide">
      <nav className="chap" aria-label="챕터">
        {CHAPTERS.map((c) => (
          <button key={c.id} className={c.id === chapter ? 'on' : ''} onClick={() => ctx.go(ctx.chapterStart[c.id])}>
            <span className="n">0{c.id}</span><span className="l">{c.en}</span>
          </button>
        ))}
        {isApx && <button className="apx on" onClick={() => ctx.go(ctx.appendixStart)}>Appendix</button>}
        <span className="brand">machbar.</span>
      </nav>
      <h1 className="km">{km}</h1>
      <div className="km-rule" />
      <div className="body">{children}</div>
      {foot && <div className="foot">{foot}</div>}
      <div className="pg">{isApx ? `A · ${ctx.page - ctx.mainTotal}` : `${ctx.page} / ${ctx.mainTotal}`}</div>
    </div>
  )
}

/** 가로형 트리 */
export interface TNode { id: string; x: number; y: number; w: number; h: number; kind?: 'root' | 'on' | 'fill' | 'dim' | ''; title: ReactNode; small?: ReactNode }
export function Tree({ nodes, edges, heads = [], extra }: { nodes: TNode[]; edges: [string, string, boolean?][]; heads?: { x: number; y?: number; text: string }[]; extra?: ReactNode }) {
  const by = Object.fromEntries(nodes.map((n) => [n.id, n]))
  return (
    <div className="tree">
      <svg width="100%" height="100%">
        {edges.map(([a, b, on]) => {
          const p = by[a], c = by[b]
          const x1 = p.x + p.w, y1 = p.y + p.h / 2, x2 = c.x, y2 = c.y + c.h / 2
          const mx = Math.round(x1 + (x2 - x1) / 2)
          return <path key={a + b} d={`M${x1} ${y1} H${mx} V${y2} H${x2}`} fill="none" stroke={on ? '#25483b' : '#c9d1cc'} strokeWidth={on ? 2.5 : 1.5} />
        })}
      </svg>
      {heads.map((h) => <div key={h.text} className="colh" style={{ left: h.x, top: h.y ?? -34 }}>{h.text}</div>)}
      {nodes.map((n) => (
        <div key={n.id} className={`nd ${n.kind ?? ''}`} style={{ left: n.x, top: n.y, width: n.w, height: n.h }}>
          <div>{n.title}</div>
          {n.small && <small>{n.small}</small>}
        </div>
      ))}
      {extra}
    </div>
  )
}

export function Img({ src, style, alt }: { src: string; style?: CSSProperties; alt: string }) {
  return <img className="shot" src={`${import.meta.env.BASE_URL}img/${src}`} alt={alt} style={style} />
}

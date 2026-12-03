import type { ReactNode, CSSProperties } from 'react'

export const SERVICE_URL = 'https://jurnjihyun-spec.github.io/goetheB2/'

export const CHAPTERS: Record<string, string> = {
  '00': '한 장 요약',
  '01': '문제 정의',
  '02': '가설 수립',
  '03': '프로덕트 개발',
  '04': '사용자 검증 및 개선',
  '05': '결론 및 다음 단계',
  A: '부록',
}

export interface Ctx { page: number; total: number; mainTotal: number; go: (i: number) => void }

/** 공통 장표 틀: 챕터 · 헤드라인 · 본문 · 각주 · 페이지 · 진행 막대 */
export function Frame({ ctx, chapter, hd, children, foot, sub }: { ctx: Ctx; chapter: string; hd: ReactNode; children: ReactNode; foot?: ReactNode; sub?: string }) {
  const apx = chapter === 'A'
  return (
    <div className="slide">
      <div className="top">
        <span className="no">{apx ? sub : chapter}</span>
        <span>{apx ? '부록' : CHAPTERS[chapter]}</span>
        <span className="brand">machbar<i>.</i></span>
      </div>
      <h1 className="hd">{hd}</h1>
      <div className="body">{children}</div>
      {foot && <div className="foot">{foot}</div>}
      <div className="pg">{apx ? <>부록 <b>{sub}</b></> : <><b>{String(ctx.page).padStart(2, '0')}</b> / {ctx.mainTotal}</>}</div>
      {!apx && <div className="bar" style={{ width: `${(ctx.page / ctx.mainTotal) * 100}%` }} />}
    </div>
  )
}

/** 가로형 트리: 노드는 절대 좌표, 연결선은 직각 꺾은선 */
export interface TNode { id: string; x: number; y: number; w: number; h: number; kind?: 'root' | 'stage' | 'on' | 'off' | ''; children: ReactNode }
export function Tree({ nodes, edges, w, h, extra }: { nodes: TNode[]; edges: [string, string, boolean?][]; w: number; h: number; extra?: ReactNode }) {
  const by = Object.fromEntries(nodes.map((n) => [n.id, n]))
  return (
    <div className="tree" style={{ width: w, height: h }}>
      <svg width={w} height={h}>
        {edges.map(([a, b, on]) => {
          const p = by[a], c = by[b]
          const x1 = p.x + p.w, y1 = p.y + p.h / 2, x2 = c.x, y2 = c.y + c.h / 2
          const mx = Math.round(x1 + (x2 - x1) / 2)
          return <path key={a + b} d={`M${x1} ${y1} H${mx} V${y2} H${x2}`} fill="none" stroke={on ? '#25483b' : '#aab3ac'} strokeWidth={on ? 3 : 1.5} />
        })}
      </svg>
      {nodes.map((n) => (
        <div key={n.id} className={`nd ${n.kind ?? ''}`} style={{ left: n.x, top: n.y, width: n.w, height: n.h }}>{n.children}</div>
      ))}
      {extra}
    </div>
  )
}

const BASE = import.meta.env.BASE_URL + 'img/'
export function Img({ src, style, alt }: { src: string; style?: CSSProperties; alt: string }) {
  return <img className="shot" src={BASE + src} alt={alt} style={style} />
}
/** 고정 높이 영역에 이미지 상단(또는 지정 위치)부터 크롭 */
export function Crop({ src, h, top = 0, alt, style, imgW = '100%' }: { src: string; h: number; top?: number; alt: string; style?: CSSProperties; imgW?: string }) {
  return (
    <div className="crop" style={{ height: h, ...style }}>
      <img src={BASE + src} alt={alt} style={{ width: imgW, marginTop: -top }} />
    </div>
  )
}

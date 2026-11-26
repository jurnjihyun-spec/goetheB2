import { useState } from 'react'
import { RESOURCES, CATEGORY_LABEL, type ResourceCategory } from '../data/resources'

const PRICE: Record<string, string> = { free: '무료', paid: '유료', mixed: '일부 무료', unknown: '확인 필요' }
const ORDER: ResourceCategory[] = ['official', 'mock', 'listening-content', 'book', 'experience']

export default function Resources() {
  const [mod, setMod] = useState<'all' | 'lesen' | 'hoeren'>('all')
  const list = RESOURCES.filter((r) => mod === 'all' || r.modules.includes(mod))
  return (
    <div>
      <header className="page-head">
        <div>
          <div className="eyebrow">Materialien · 학습 자료</div>
          <h1>학습 자료</h1>
          <p>조사 중에 확인한 공식·공개 자료입니다. 무료로 확인되지 않은 자료는 무료로 표시하지 않았습니다. 가격은 확인 시점 기준이라 바뀔 수 있습니다.</p>
        </div>
        <div className="seg">
          {(['all', 'lesen', 'hoeren'] as const).map((m) => (
            <button key={m} className={mod === m ? 'on' : ''} onClick={() => setMod(m)}>{m === 'all' ? '전체' : m === 'lesen' ? 'Lesen' : 'Hören'}</button>
          ))}
        </div>
      </header>
      {ORDER.map((cat) => {
        const items = list.filter((r) => r.category === cat)
        if (!items.length) return null
        return (
          <section key={cat} style={{ marginBottom: 36 }}>
            <div className="section-head"><h2 className="section">{CATEGORY_LABEL[cat]}</h2><span className="meta num">{items.length}</span></div>
            <div className="res res-head"><span>자료명 · 제공</span><span>영역</span><span>비용</span><span>활용 방법</span><span>확인일</span></div>
            {items.map((r) => (
              <div key={r.id} className="res">
                <div>
                  <a className="link" style={{ fontWeight: 650 }} href={r.url} target={r.url.startsWith('#') ? undefined : '_blank'} rel="noopener noreferrer">{r.title}{r.url.startsWith('#') ? '' : ' ↗'}</a>
                  <div className="xs muted">{r.provider} · {r.language}</div>
                </div>
                <div className="small">{r.modules.map((m) => (m === 'lesen' ? 'Lesen' : 'Hören')).join(' · ')}</div>
                <div><span className={`tag ${r.price === 'free' ? 'ok' : r.price === 'paid' ? 'mustard' : ''}`}>{PRICE[r.price]}</span>{r.priceNote && <div className="xs muted">{r.priceNote}</div>}</div>
                <div className="small">{r.howToUse}{r.mentionedBy && <div className="xs muted">후기 언급: {r.mentionedBy.join(', ')}</div>}</div>
                <div className="xs muted num">{r.checkedAt}<div>검색 색인 확인</div></div>
              </div>
            ))}
          </section>
        )
      })}
      <p className="footer-note">
        링크 확인 방법: 개발 환경의 네트워크 정책 때문에 각 사이트에 직접 접속하지 못했습니다. 대신 웹 검색 엔진 색인에서 해당 URL과 제목·본문 발췌가 존재하는지 확인했습니다. 사이트 구조가 바뀌면 링크가 열리지 않을 수 있으니 문제가 있으면 README의 링크 점검 절차를 따라 주세요.
      </p>
    </div>
  )
}

import { useRef, useState } from 'react'
import { useAppState, saveProfile, todayISO, addDays, resetAll, exportBackup, importBackup, type Profile, type Level } from '../lib/storage'
import { TEILE } from '../data/official'
import { navigate } from '../lib/router'

const MATERIALS = [
  { id: 'official-modellsatz', label: 'Goethe 공식 Modellsatz' },
  { id: 'book-miterfolg', label: 'Mit Erfolg zum Goethe-Zertifikat B2' },
  { id: 'book-fit', label: 'Fit fürs Goethe-Zertifikat B2' },
  { id: 'book-dongyang', label: '일단 합격하고 오겠습니다 B2' },
  { id: 'book-other', label: '기타 대비 교재' },
]

const HARD_OPTIONS = TEILE.map((t) => ({ key: `${t.module}-${t.teil}`, label: `${t.module === 'lesen' ? 'Lesen' : 'Hören'} T${t.teil} · ${t.titleKo}` }))

function defaultProfile(): Profile {
  return {
    examDate: addDays(todayISO(), 14),
    modules: 'both',
    level: 'B1+',
    dailyMinutes: 150,
    lesenScore: null,
    hoerenScore: null,
    teilScores: {},
    hardest: [],
    materials: [],
    materialsNote: '',
    mockExperience: 'some',
    studyMode: '독학',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
}

function numOrNull(v: string, max: number): number | null {
  if (v.trim() === '') return null
  const n = Math.round(Number(v))
  if (Number.isNaN(n)) return null
  return Math.max(0, Math.min(max, n))
}

export default function ProfilePage({ onboarding = false }: { onboarding?: boolean }) {
  const state = useAppState()
  const [p, setP] = useState<Profile>(() => state.profile ?? defaultProfile())
  const [msg, setMsg] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const up = (patch: Partial<Profile>) => setP((x) => ({ ...x, ...patch }))
  const showL = p.modules !== 'hoeren'
  const showH = p.modules !== 'lesen'
  const teilSum = (m: 'lesen' | 'hoeren') => {
    const vals = TEILE.filter((t) => t.module === m).map((t) => p.teilScores[`${m}-${t.teil}`])
    return vals.every((v) => v != null) ? vals.reduce((s, v) => s + (v as number), 0) : null
  }
  const invalid = !p.examDate || p.examDate <= todayISO()

  const submit = () => {
    if (invalid) return
    // Teil별 정답을 모두 입력했다면 영역 점수를 합계로 채움
    const ls = p.lesenScore ?? teilSum('lesen')
    const hs = p.hoerenScore ?? teilSum('hoeren')
    saveProfile({ ...p, lesenScore: ls, hoerenScore: hs })
    navigate('/')
  }

  return (
    <div className="onb">
      <header className="page-head" style={{ gridTemplateColumns: '1fr' }}>
        <div>
          <div className="eyebrow">{onboarding ? 'Willkommen · 처음 설정' : 'Profil'}</div>
          <h1>{onboarding ? <>시험까지 남은 시간을<br /><em>가장 쓸모 있게.</em></> : '학습 프로필'}</h1>
          <p>
            시험일·응시 영역·현재 점수를 알려 주면 시험 전날까지 날짜별 학습 과업을 만듭니다. 모르는 항목은 비워 두세요. 첫날 진단 과업으로 기록합니다.
            입력값은 이 브라우저에만 저장됩니다.
          </p>
        </div>
      </header>

      <div className="onb-step">
        <div className="n">01</div>
        <div className="form-grid">
          <label className="field">
            <span>시험 예정일</span>
            <input type="date" value={p.examDate} min={addDays(todayISO(), 1)} onChange={(e) => up({ examDate: e.target.value })} />
            {invalid && <div className="field-hint" style={{ color: 'var(--err)' }}>오늘 이후 날짜를 입력하세요.</div>}
          </label>
          <div>
            <span className="field-label">응시 영역</span>
            <div className="seg" role="group" aria-label="응시 영역">
              {(['both', 'lesen', 'hoeren'] as const).map((m) => (
                <button key={m} className={p.modules === m ? 'on' : ''} onClick={() => up({ modules: m })}>
                  {m === 'both' ? '둘 다' : m === 'lesen' ? 'Lesen' : 'Hören'}
                </button>
              ))}
            </div>
          </div>
          <label className="field">
            <span>현재 독일어 수준 (체감)</span>
            <select value={p.level} onChange={(e) => up({ level: e.target.value as Level })}>
              <option value="A2">A2</option>
              <option value="B1">B1</option>
              <option value="B1+">B1~B2 사이</option>
              <option value="B2">B2</option>
              <option value="unknown">잘 모르겠음</option>
            </select>
          </label>
          <label className="field">
            <span>하루 공부 가능 시간 (분)</span>
            <input type="number" min={30} max={600} step={10} value={p.dailyMinutes} onChange={(e) => up({ dailyMinutes: Math.max(30, Number(e.target.value) || 30) })} />
            <div className="field-hint">예: 2시간 30분 → 150</div>
          </label>
          <div>
            <span className="field-label">학습 방식</span>
            <div className="seg">
              {(['독학', '학원·강의', '혼합'] as const).map((m) => (
                <button key={m} className={p.studyMode === m ? 'on' : ''} onClick={() => up({ studyMode: m })}>{m}</button>
              ))}
            </div>
          </div>
          <div>
            <span className="field-label">모의고사 응시 경험</span>
            <div className="seg">
              {([['none', '없음'], ['some', '1~3회'], ['many', '4회 이상']] as const).map(([k, l]) => (
                <button key={k} className={p.mockExperience === k ? 'on' : ''} onClick={() => up({ mockExperience: k })}>{l}</button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="onb-step">
        <div className="n">02</div>
        <div className="stack-sm">
          <div>
            <h3>최근 모의고사 성적</h3>
            <p className="small muted" style={{ margin: '2px 0 0' }}>정답 개수(0~30)로 입력하세요. 모르면 비워 두고 앱의 진단 세트로 기록할 수 있습니다.</p>
          </div>
          <div className="form-grid">
            {showL && (
              <label className="field">
                <span>Lesen 정답 수 (/30)</span>
                <input type="number" min={0} max={30} value={p.lesenScore ?? ''} placeholder="예: 12" onChange={(e) => up({ lesenScore: numOrNull(e.target.value, 30) })} />
              </label>
            )}
            {showH && (
              <label className="field">
                <span>Hören 정답 수 (/30)</span>
                <input type="number" min={0} max={30} value={p.hoerenScore ?? ''} placeholder="모르면 비워 두기" onChange={(e) => up({ hoerenScore: numOrNull(e.target.value, 30) })} />
              </label>
            )}
          </div>
          {(['lesen', 'hoeren'] as const).filter((m) => (m === 'lesen' ? showL : showH)).map((m) => (
            <div key={m}>
              <span className="field-label">{m === 'lesen' ? 'Lesen' : 'Hören'} Teil별 정답 수 (선택)</span>
              <div className={`teil-grid ${m === 'hoeren' ? 'h' : ''}`}>
                {TEILE.filter((t) => t.module === m).map((t) => {
                  const k = `${m}-${t.teil}`
                  return (
                    <label key={k} className="teil-input">
                      <div className="t">Teil {t.teil} <span className="num">/{t.items}</span></div>
                      <input type="number" min={0} max={t.items} value={p.teilScores[k] ?? ''} onChange={(e) => up({ teilScores: { ...p.teilScores, [k]: numOrNull(e.target.value, t.items) } })} />
                    </label>
                  )
                })}
              </div>
              {teilSum(m) != null && (m === 'lesen' ? p.lesenScore : p.hoerenScore) != null && teilSum(m) !== (m === 'lesen' ? p.lesenScore : p.hoerenScore) && (
                <div className="field-hint" style={{ color: 'var(--err)' }}>Teil별 합계({teilSum(m)})와 영역 점수가 다릅니다. 계획에는 Teil별 값이 우선 쓰입니다.</div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="onb-step">
        <div className="n">03</div>
        <div className="stack-sm">
          <h3>가장 어렵다고 느끼는 부분</h3>
          <div className="chips">
            {HARD_OPTIONS.filter((o) => (o.key.startsWith('lesen') ? showL : showH)).map((o) => (
              <button key={o.key} className={`chip ${p.hardest.includes(o.key) ? 'on' : ''}`} onClick={() => up({ hardest: p.hardest.includes(o.key) ? p.hardest.filter((x) => x !== o.key) : [...p.hardest, o.key] })}>
                {o.label}
              </button>
            ))}
          </div>
          <h3 style={{ marginTop: 16 }}>이미 가지고 있는 자료</h3>
          <div className="chips">
            {MATERIALS.map((o) => (
              <button key={o.id} className={`chip ${p.materials.includes(o.id) ? 'on' : ''}`} onClick={() => up({ materials: p.materials.includes(o.id) ? p.materials.filter((x) => x !== o.id) : [...p.materials, o.id] })}>
                {o.label}
              </button>
            ))}
          </div>
          <label className="field">
            <span className="visually-hidden">자료 메모</span>
            <input type="text" placeholder="메모 (예: Testbuch 4회 중 3회 사용함)" value={p.materialsNote} onChange={(e) => up({ materialsNote: e.target.value })} />
          </label>
        </div>
      </div>

      <div className="onb-step">
        <div className="n">04</div>
        <div className="row">
          <button className="btn primary" disabled={invalid} onClick={submit}>{onboarding ? '학습 계획 만들기 →' : '저장하고 계획 다시 계산'}</button>
          {!onboarding && <button className="btn ghost" onClick={() => navigate('/')}>취소</button>}
        </div>
      </div>

      {!onboarding && (
        <section style={{ marginTop: 48 }}>
          <div className="section-head"><h2 className="section">데이터 관리</h2><span className="meta">이 브라우저 LocalStorage</span></div>
          <p className="small muted">기기 간 자동 동기화는 지원하지 않습니다. 다른 기기로 옮기려면 백업 파일을 내보내 그 기기에서 복원하세요.</p>
          <div className="row">
            <button className="btn" onClick={() => {
              const blob = new Blob([exportBackup()], { type: 'application/json' })
              const a = document.createElement('a')
              a.href = URL.createObjectURL(blob)
              a.download = `b2-sprint-backup-${todayISO()}.json`
              a.click()
              URL.revokeObjectURL(a.href)
            }}>백업 파일 내보내기</button>
            <button className="btn" onClick={() => fileRef.current?.click()}>백업에서 복원</button>
            <input ref={fileRef} type="file" accept="application/json" hidden onChange={async (e) => {
              const f = e.target.files?.[0]
              if (!f) return
              const r = importBackup(await f.text())
              setMsg(r.ok ? '복원했습니다.' : r.error)
              if (r.ok) navigate('/')
            }} />
            <button className="btn" style={{ borderColor: 'var(--err)', color: 'var(--err)' }} onClick={() => {
              if (confirm('프로필, 풀이 기록, 오답노트, 과업 기록을 모두 지웁니다. 되돌릴 수 없습니다. 계속할까요?')) {
                resetAll()
                navigate('/')
              }
            }}>모든 데이터 초기화</button>
          </div>
          {msg && <p className="small">{msg}</p>}
        </section>
      )}
    </div>
  )
}

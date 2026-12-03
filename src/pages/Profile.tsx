import { useRef, useState } from 'react'
import { useAppState, saveProfile, todayISO, addDays, resetAll, exportBackup, importBackup, type Profile, type Level, type StartMode } from '../lib/storage'
import { itemsFor, estimateMinutes, AREA_INFO } from '../data/diagnosis'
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
  // Round 4: 처음 시작하는 방식 (A 모의고사 점수 / B 간편 진단 / C 바로 시작)
  const [mode, setMode] = useState<StartMode | null>(onboarding ? null : p.startMode ?? 'mock')
  const showScores = !onboarding || mode === 'mock'
  const diagItems = itemsFor(p.modules)

  const submit = (m: StartMode | null = mode) => {
    if (invalid) return
    // Teil별 정답을 모두 입력했다면 영역 점수를 합계로 채움
    const ls = p.lesenScore ?? teilSum('lesen')
    const hs = p.hoerenScore ?? teilSum('hoeren')
    const startMode = m ?? p.startMode ?? 'mock'
    saveProfile({ ...p, lesenScore: ls, hoerenScore: hs, startMode, mockExperience: onboarding ? (startMode === 'mock' ? 'some' : 'none') : p.mockExperience })
    navigate(onboarding && startMode === 'diagnosis' ? '/diagnosis' : '/')
  }

  return (
    <div className="onb">
      <header className="page-head" style={{ gridTemplateColumns: '1fr' }}>
        <div>
          <h1>{onboarding ? '시험 정보를 알려 주세요' : '내 정보'}</h1>
          <p>
            {onboarding
              ? '시험일·응시 영역·하루 공부 시간을 알려 주고 시작 방식을 고르면, 시험 전날까지 날짜별 학습 과업을 만들어요. 입력값은 이 브라우저에만 저장돼요.'
              : '시험일·응시 영역·현재 점수를 바꾸면 계획이 다시 계산돼요. 이미 완료한 과업, 오답노트, 단어장 기록은 그대로 남아요. 입력값은 이 브라우저에만 저장됩니다.'}
          </p>
        </div>
      </header>

      <div className="onb-step">
        <div className="n">1. 시험과 공부 시간</div>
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
          {!onboarding && <label className="field">
            <span>현재 독일어 수준 (체감)</span>
            <select value={p.level} onChange={(e) => up({ level: e.target.value as Level })}>
              <option value="A2">A2</option>
              <option value="B1">B1</option>
              <option value="B1+">B1~B2 사이</option>
              <option value="B2">B2</option>
              <option value="unknown">잘 모르겠음</option>
            </select>
          </label>}
          <label className="field">
            <span>하루 공부 가능 시간 (분)</span>
            <input type="number" min={30} max={600} step={10} value={p.dailyMinutes} onChange={(e) => up({ dailyMinutes: Math.max(30, Number(e.target.value) || 30) })} />
            <div className="field-hint">예: 2시간 30분 → 150</div>
          </label>
          {!onboarding && <><div>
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
          </div></>}
        </div>
      </div>

      {onboarding && (
        <div className="onb-step">
          <div className="n">2. 어떻게 시작할까요?</div>
          <div className="start-modes" role="radiogroup" aria-label="시작 방식">
            {([
              ['mock', '모의고사를 본 적이 있어요', '최근 모의고사 점수와 어려운 Teil을 입력하면 그대로 계획에 반영해요.'],
              ['diagnosis', '아직 모의고사를 본 적이 없어요', `간편 학습 진단 ${diagItems.length}문항(약 ${estimateMinutes(diagItems)}분)으로 먼저 공부할 영역을 찾아요. 모의고사 한 회를 통째로 풀 필요가 없어요.`],
              ['skip', '일단 공부를 시작하고 싶어요', '진단 없이 시험일·영역·공부 시간으로 기본 계획을 만들어요. 진단은 나중에 공부 계획에서 할 수 있어요.'],
            ] as const).map(([k, t, d], i) => (
              <button key={k} role="radio" aria-checked={mode === k} className={`start-mode${mode === k ? ' on' : ''}`} onClick={() => setMode(k)}>
                <span className="k">{'ABC'[i]}</span>
                <span><b>{t}</b><span className="d">{d}</span></span>
              </button>
            ))}
          </div>
          {mode === 'diagnosis' && (
            <p className="small muted" style={{ marginTop: 10 }}>진단 구성: {[...new Set(diagItems.map((x) => AREA_INFO[x.area].label))].join(' · ')}. 응시 영역에 없는 문항은 나오지 않아요.</p>
          )}
        </div>
      )}

      {showScores && <>
      <div className="onb-step">
        <div className="n">{onboarding ? '3' : '2'}. 최근 모의고사 점수</div>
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
        <div className="n">{onboarding ? '4' : '3'}. 어려운 부분과 가진 자료</div>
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

      </>}

      {!onboarding && (
        <div className="onb-step">
          <div className="n">간편 학습 진단</div>
          <p className="small" style={{ margin: 0 }}>
            {p.diagnosis ? <>마지막 진단: {p.diagnosis.date}. 결과가 Teil별 시간 비중에 반영되고 있어요. <a className="link" href="#/diagnosis">결과 보기 · 다시 하기</a></> : <>아직 하지 않았어요. 모의고사 없이 {diagItems.length}문항으로 먼저 공부할 영역을 찾을 수 있어요. <a className="link" href="#/diagnosis">간편 진단 하기</a></>}
          </p>
        </div>
      )}

      <div className="onb-step">
        {!onboarding && <div className="n">완료</div>}
        <div className="row">
          <button className="btn primary big" disabled={invalid || (onboarding && !mode)} onClick={() => submit()}>{!onboarding ? '저장하고 계획 다시 계산' : mode === 'diagnosis' ? '간편 진단 시작 →' : mode === 'mock' ? '학습 계획 만들기 →' : mode === 'skip' ? '기본 계획으로 시작 →' : '시작 방식을 골라 주세요'}</button>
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

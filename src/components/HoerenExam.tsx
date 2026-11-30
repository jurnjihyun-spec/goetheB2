import { useEffect, useMemo, useRef, useState } from 'react'
import type { HoerenSet, Item, Track } from '../data/practice/types'
import { optionsFor } from '../data/practice'
import { addAttempt, uid, setTask, useAppState, updateSettings } from '../lib/storage'
import { navigate } from '../lib/router'
import { ItemExplanation, CausePicker, ScoreHeader, VocabList, ScriptView, BulkSaveWrong } from './ResultView'
import { loadVoices, germanVoices, playSegments, decideSource, ttsSupported, speakAnnouncement, type Playback, type AudioSource } from '../lib/audio'
import { WordPopover, buildMatcher, lookupLemmas, LookupBar, countMatches, useLookupToggle } from './Words'
import { logEvent } from '../lib/research'
import GradeMark, { gradeOf } from './GradeMark'

type Step =
  | { type: 'instr'; setIdx: number; label: string }
  | { type: 'read'; seconds: number; setIdx: number; trackId?: string; label: string }
  | { type: 'play'; setIdx: number; trackId: string; n: number; of: number; label: string }
  | { type: 'pause'; seconds: number; setIdx: number; label: string }

/**
 * 실전 진행 순서 (Round 3)
 * 지시문 안내 → 문제 읽기(공식 모델테스트 기준 초) → 재생(공식 횟수) → [2회 재생이면 간격 후 재생] → 답 확인 시간 → 다음 Teil
 * Teil 1은 텍스트마다 "문제 읽기 → 1회 재생 → 짧은 간격"을 반복한다.
 * 간격·답 확인 시간 길이는 공식 수치를 확인하지 못해 machbar가 정한 값이다.
 */
export const ANSWER_SECONDS = 10
function buildQueue(sets: HoerenSet[]): Step[] {
  const q: Step[] = []
  sets.forEach((s, si) => {
    q.push({ type: 'instr', setIdx: si, label: `Teil ${s.teil} 안내` })
    if (s.teil === 1) {
      s.tracks.forEach((t, ti) => {
        q.push({ type: 'read', seconds: s.readingSeconds, setIdx: si, trackId: t.id, label: `Teil 1 · ${t.label}: 문제 읽기 ${s.readingSeconds}초` })
        q.push({ type: 'play', setIdx: si, trackId: t.id, n: 1, of: 1, label: `Teil 1 · ${t.label} 재생 (1회)` })
        q.push({ type: 'pause', seconds: ti === s.tracks.length - 1 ? ANSWER_SECONDS : 5, setIdx: si, label: ti === s.tracks.length - 1 ? '답 확인 시간' : '다음 텍스트로 넘어갑니다' })
      })
    } else {
      const t = s.tracks[0]
      q.push({ type: 'read', seconds: s.readingSeconds, setIdx: si, label: `Teil ${s.teil}: 문제 읽기 ${s.readingSeconds}초` })
      for (let n = 1; n <= s.plays; n++) {
        if (n > 1) q.push({ type: 'pause', seconds: 5, setIdx: si, label: '잠시 후 한 번 더 듣습니다' })
        q.push({ type: 'play', setIdx: si, trackId: t.id, n, of: s.plays, label: `Teil ${s.teil} 재생 ${n}/${s.plays}` })
      }
      q.push({ type: 'pause', seconds: ANSWER_SECONDS, setIdx: si, label: '답 확인 시간' })
    }
  })
  return q
}

function AudioSettingsBar({ source, onSource, pico }: { source: AudioSource; onSource: (s: AudioSource) => void; pico: boolean }) {
  const { settings } = useAppState()
  const voices = germanVoices()
  return (
    <div className="row small" style={{ gap: 14 }}>
      <label className="row" style={{ gap: 6 }}>
        <span className="muted">음원</span>
        <select value={source} onChange={(e) => { const v = e.target.value as AudioSource; onSource(v); updateSettings({ audioSource: v }) }} style={{ width: 'auto', padding: '3px 6px' }}>
          <option value="tts" disabled={!ttsSupported() || voices.length === 0}>기기 독일어 음성 (TTS){voices.length === 0 ? ' · 없음' : ''}</option>
          <option value="file">{pico ? '대체 음원 (SVOX Pico 합성 음성)' : '대체 음원 (espeak-ng 기계음)'}</option>
        </select>
      </label>
      {source === 'tts' && voices.length > 0 && (
        <label className="row" style={{ gap: 6 }}>
          <span className="muted">기본 음성</span>
          <select value={settings.voiceURI ?? ''} onChange={(e) => updateSettings({ voiceURI: e.target.value || null })} style={{ width: 'auto', padding: '3px 6px', maxWidth: 220 }}>
            <option value="">자동 선택</option>
            {voices.map((v) => <option key={v.voiceURI} value={v.voiceURI}>{v.name} ({v.lang})</option>)}
          </select>
        </label>
      )}
    </div>
  )
}

function Question({ set, item, value, onChange, submitted, active }: { set: HoerenSet; item: Item; value: string | null; onChange: (v: string) => void; submitted: boolean; active: boolean }) {
  const opts = optionsFor(set, item)
  const col = !!item.options && item.options.length > 2
  return (
    <div className="q" style={active ? { background: 'var(--sage-light)', margin: '0 -12px', padding: '14px 12px' } : undefined}>
      <div className="q-head">
        <span className="q-num"><GradeMark n={item.number} grade={submitted ? gradeOf(value, item.answer) : null} /></span>
        <span className="q-prompt">{item.prompt}</span>
      </div>
      <div className={`opts${col ? ' col' : ''}`} role="radiogroup" aria-label={`문항 ${item.number}`}>
        {opts.map((o) => {
          let cls = 'opt'
          if (submitted) {
            if (o.key === item.answer) cls += ' right'
            else if (o.key === value) cls += ' wrong'
          } else if (o.key === value) cls += ' sel'
          return (
            <button key={o.key} role="radio" aria-checked={o.key === value} className={cls} disabled={submitted} onClick={() => onChange(o.key)}>
              {col ? (<><span className="k">{o.key}</span><span className="de" style={{ fontSize: 14.5 }}>{o.text}</span></>) : <span>{set.teil === 3 ? `${o.key} · ${o.text}` : o.text}</span>}
            </button>
          )
        })}
      </div>
      {submitted && (
        <>
          <div className="verdict">{value === item.answer ? <span className="tag ok">정답</span> : value ? <span className="tag err">오답</span> : <span className="tag err">미응답</span>}</div>
          <ItemExplanation set={set} item={item} chosen={value} />
          {value !== item.answer && <CausePicker itemId={item.id} module="hoeren" />}
        </>
      )}
    </div>
  )
}

export default function HoerenExam({ sets, mode, taskId, title }: { sets: HoerenSet[]; mode: 'exam' | 'study'; taskId?: string; title: string }) {
  const { settings } = useAppState()
  const [ready, setReady] = useState(false)
  const [source, setSource] = useState<AudioSource>('file')
  const [answers, setAnswers] = useState<Record<string, string | null>>({})
  const [submitted, setSubmitted] = useState(false)
  const [stepIdx, setStepIdx] = useState(-1)
  const [countdown, setCountdown] = useState(0)
  const [nowPlaying, setNowPlaying] = useState<{ trackId: string; index: number } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [showScript, setShowScript] = useState(false)
  const [rate, setRate] = useState(settings.rate)
  const [viewSet, setViewSet] = useState(0)
  const playback = useRef<Playback | null>(null)
  const started = useRef<number>(Date.now())
  const [duration, setDuration] = useState(0)
  const queue = useMemo(() => buildQueue(sets), [sets])
  const allItems = useMemo(() => sets.flatMap((s) => s.items), [sets])

  useEffect(() => {
    loadVoices().then(() => {
      setSource(decideSource(settings.audioSource))
      setReady(true)
    })
    return () => playback.current?.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const trackById = (id: string): { set: HoerenSet; track: Track } => {
    for (const s of sets) {
      const t = s.tracks.find((x) => x.id === id)
      if (t) return { set: s, track: t }
    }
    throw new Error('track')
  }

  const play = (trackId: string, from = 0, to?: number, onEnd?: () => void) => {
    playback.current?.stop()
    setError(null)
    const { set, track } = trackById(trackId)
    logEvent('audio_play', { setId: set.id, value: trackId, detail: `${from}-${to ?? 'end'}` })
    playback.current = playSegments(track.segments, {
      source, rate: mode === 'exam' ? 1 : rate, voiceURI: settings.voiceURI, speakers: set.speakers, trackId,
      distinctVoices: true, turnPauseMs: 450, cue: from === 0 ? track.cue : undefined,
      onSegment: (i) => setNowPlaying({ trackId, index: i }),
      onEnd: () => { setNowPlaying(null); onEnd?.() },
      onError: (m) => setError(m),
    }, from, to ?? track.segments.length - 1)
  }

  // ── 실전 모드 진행 ──
  useEffect(() => {
    if (mode !== 'exam' || stepIdx < 0 || submitted) return
    if (stepIdx >= queue.length) return
    const step = queue[stepIdx]
    setViewSet(step.setIdx)
    if (step.type === 'instr') {
      const s = sets[step.setIdx]
      const hasFile = s.quality === 'round3-reviewed'
      if (source === 'file' && !hasFile) {
        const t = setTimeout(() => setStepIdx((i) => i + 1), 4000)
        return () => clearTimeout(t)
      }
      playback.current?.stop()
      playback.current = speakAnnouncement(`Teil ${s.teil}. ${s.instruction}`, {
        source, fileUrl: `${import.meta.env.BASE_URL}audio/${s.id}-instr.mp3`,
        onEnd: () => setTimeout(() => setStepIdx((i) => i + 1), 800),
      })
      // 안내 음성을 재생하지 못해도 진행이 멈추지 않도록 (지시문은 화면에 표시됨)
      const guard = setTimeout(() => setStepIdx((i) => (i === stepIdx ? i + 1 : i)), 40000)
      return () => { clearTimeout(guard); playback.current?.stop() }
    }
    if (step.type === 'read' || step.type === 'pause') {
      setCountdown(step.seconds)
      const started = Date.now()
      const t = setInterval(() => {
        const left = step.seconds - Math.floor((Date.now() - started) / 1000)
        setCountdown(left)
        if (left <= 0) {
          clearInterval(t)
          setStepIdx((i) => i + 1)
        }
      }, 250)
      return () => clearInterval(t)
    }
    if (step.type === 'play') {
      play(step.trackId, 0, undefined, () => setTimeout(() => setStepIdx((i) => i + 1), 1200))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepIdx, mode, submitted])

  const submit = () => {
    playback.current?.stop()
    const dur = Math.floor((Date.now() - started.current) / 1000)
    for (const s of sets) {
      const ans: Record<string, string | null> = {}
      for (const i of s.items) ans[i.id] = answers[i.id] ?? null
      const wrong = s.items.filter((i) => ans[i.id] !== i.answer).map((i) => i.id)
      addAttempt({ id: uid(), setId: s.id, module: 'hoeren', teil: s.teil, mode, date: new Date().toISOString(), durationSec: Math.round(dur * (s.items.length / allItems.length)), answers: ans, correct: s.items.length - wrong.length, total: s.items.length, wrongItemIds: wrong })
    }
    if (taskId) {
      const c = allItems.filter((i) => answers[i.id] === i.answer).length
      setTask(taskId, { title, done: true, doneAt: new Date().toISOString(), minutes: Math.max(1, Math.round(dur / 60)), result: `${title}: ${c}/${allItems.length}` })
    }
    logEvent('submit', { setId: sets.map((s) => s.id).join('+'), value: `${allItems.filter((i) => answers[i.id] === i.answer).length}/${allItems.length}`, detail: `${dur}s` })
    setDuration(dur)
    setSubmitted(true)
    setNowPlaying(null)
    window.scrollTo(0, 0)
  }

  const set = sets[viewSet]
  const step = stepIdx >= 0 && stepIdx < queue.length ? queue[stepIdx] : null
  const examDone = mode === 'exam' && stepIdx >= queue.length
  const activeTrack = step && 'trackId' in step ? step.trackId : nowPlaying?.trackId
  const activeItems = activeTrack ? sets.flatMap((s) => s.tracks).find((t) => t.id === activeTrack)?.itemIds ?? [] : []
  const correct = allItems.filter((i) => answers[i.id] === i.answer).length
  const quotes = submitted ? set.items.flatMap((i) => i.evidence.map((e) => e.quote)) : []
  const [lkOn, setLkOn] = useLookupToggle()
  const fullMatcher = useMemo(() => (submitted || mode === 'study' ? buildMatcher(lookupLemmas(set.items)) : null), [submitted, mode, set])
  const matcher = lkOn ? fullMatcher : null
  const lkCount = useMemo(() => countMatches(set.tracks.flatMap((t) => t.segments.map((g) => g.text)), fullMatcher), [fullMatcher, set])

  return (
    <div className="focus">
      <div className="focus-bar">
        <div className="title">{title} <span className="tag" style={{ marginLeft: 6 }}>{mode === 'exam' ? '실전처럼' : '연습 모드'}</span></div>
        <div className="timer">{step && (step.type === 'read' || step.type === 'pause') ? `${countdown}s` : step?.type === 'play' ? `▶ ${step.n}/${step.of}` : step?.type === 'instr' ? '안내' : ''}</div>
        <div className="row right" style={{ justifyContent: 'flex-end' }}>
          {!submitted ? <button className="btn primary sm" onClick={submit} disabled={mode === 'exam' && stepIdx >= 0 && !examDone && false}>채점하기</button> : <button className="btn sm" onClick={() => navigate('/practice')}>연습 목록</button>}
          {!submitted && <button className="btn sm" onClick={() => { playback.current?.stop(); navigate('/practice') }}>나가기</button>}
        </div>
      </div>

      {sets.length > 1 && (
        <div className="row" style={{ padding: '10px 24px', borderBottom: '1px solid var(--rule)', gap: 6 }}>
          {sets.map((s, i) => (
            <button key={s.id} className={`chip ${i === viewSet ? 'on' : ''}`} onClick={() => setViewSet(i)} disabled={mode === 'exam' && !submitted && stepIdx >= 0 && !examDone}>
              Teil {s.teil}{submitted && <span className="num xs"> ({s.items.filter((it) => answers[it.id] === it.answer).length}/{s.items.length})</span>}
            </button>
          ))}
        </div>
      )}

      {submitted && (
        <div style={{ padding: '24px 36px 0' }}>
          <ScoreHeader correct={correct} total={allItems.length} durationSec={duration} label={title} mode={mode} />
          <BulkSaveWrong sets={sets} answers={answers} />
        </div>
      )}

      <div className="focus-body">
        <div className="pane">
          <div className="instruction">{set.instruction}</div>
          {set.example && <p className="small muted" style={{ marginTop: -8 }}>{set.example}</p>}

          <div className="player" aria-live="polite">
            {!ready ? (
              <div className="player-state">음성을 확인하는 중…</div>
            ) : (
              <>
                <AudioSettingsBar source={source} onSource={setSource} pico={sets.every((x) => x.quality === 'round3-reviewed')} />
                {source === 'file' && (
                  <div className="notice" style={{ marginTop: 10 }}>
                    {germanVoices().length === 0
                      ? '이 기기·브라우저에서 독일어 음성(TTS)을 찾지 못해 미리 만들어 둔 대체 음원을 재생합니다. '
                      : '대체 음원을 선택했습니다. '}
                    {sets.every((x) => x.quality === 'round3-reviewed') ? '대체 음원은 오픈소스 합성기(SVOX Pico)로 미리 만든 합성 음성이라 억양·속도가 실제 시험과 다릅니다. 화자마다 음높이를 달리해 구분했습니다.' : '대체 음원은 오픈소스 합성기(espeak-ng)로 만든 기계음이라 억양·속도가 실제 시험과 다릅니다.'} 실제 음성에 익숙해지려면 공식 모델테스트 음원(자료 페이지)과 함께 쓰세요. 더 자연스러운 음성을 원하면 Chrome(데스크톱)·Safari·Edge에서 여세요.
                  </div>
                )}
                {error && (
                  <div className="notice err" style={{ marginTop: 10 }}>
                    {error}
                    {mode === 'exam' && step && step.type !== 'read' && step.type !== 'pause' && (
                      <button className="btn xs" style={{ marginLeft: 8 }} onClick={() => { playback.current?.stop(); setError(null); setStepIdx((i) => i + 1) }}>다음 단계로</button>
                    )}
                  </div>
                )}

                {mode === 'exam' && !submitted && (
                  <div style={{ marginTop: 12 }}>
                    {stepIdx < 0 && (
                      <div className="spread">
                        <div className="small">
                          시작하면 Teil마다 <b>지시문 안내 → 문제 읽기({sets.map((s) => `T${s.teil} ${s.readingSeconds}초`).join(' · ')}) → 재생({sets.map((s) => `T${s.teil} ${s.plays}회`).join(' · ')}) → 답 확인 {ANSWER_SECONDS}초</b> 순서로 자동 진행됩니다. 일시정지·되감기·다시 듣기는 없습니다.
                        </div>
                        <button className="btn primary" onClick={() => { started.current = Date.now(); setStepIdx(0) }}>시작</button>
                      </div>
                    )}
                    {step && (
                      <div className="spread">
                        <div>
                          <div className="small muted">{step.label}</div>
                          {(step.type === 'read' || step.type === 'pause') && <div className="countdown num">{countdown}</div>}
                          {step.type === 'play' && <div className="countdown">재생 중</div>}
                          {step.type === 'instr' && <div className="countdown" style={{ fontSize: 18 }}>지시문 안내 중</div>}
                        </div>
                        <div className="xs muted num">{stepIdx + 1}/{queue.length}</div>
                      </div>
                    )}
                    {examDone && <div className="small">듣기가 끝났습니다. 실제 시험에서는 이제 5분 동안 답안지에 옮겨 적습니다. 답을 확인하고 <b>채점하기</b>를 누르세요.</div>}
                  </div>
                )}

                {(mode === 'study' || submitted) && (
                  <div className="row" style={{ marginTop: 12 }}>
                    {set.tracks.map((t) => (
                      <button key={t.id} className="btn sm primary" onClick={() => play(t.id)}>▶ {t.label}</button>
                    ))}
                    <button className="btn sm" onClick={() => { playback.current?.stop(); setNowPlaying(null) }}>■ 정지</button>
                    <label className="row small" style={{ gap: 4 }}>
                      <span className="muted">속도</span>
                      <select value={rate} onChange={(e) => { setRate(Number(e.target.value)); updateSettings({ rate: Number(e.target.value) }) }} style={{ width: 'auto', padding: '3px 6px' }}>
                        {[0.75, 0.85, 1, 1.1].map((r) => <option key={r} value={r}>{r}×</option>)}
                      </select>
                    </label>
                    {!submitted && (
                      <button className="btn sm ghost" onClick={() => setShowScript((x) => !x)}>{showScript ? '스크립트 숨기기' : '스크립트 보기'}</button>
                    )}
                  </div>
                )}
              </>
            )}
          </div>

          {(submitted || (mode === 'study' && showScript)) ? (
            <>
              <LookupBar state="ready" count={lkCount} on={lkOn} onToggle={setLkOn} />
              <div className="eyebrow" style={{ marginBottom: 8 }}>스크립트 {submitted && '· 형광 표시 = 정답 근거 문장 · ▶ 로 구간 복습'}</div>
              <ScriptView set={set} highlightQuotes={quotes} current={nowPlaying} onPlaySegment={(tid, i) => play(tid, i, i)} matcher={matcher} />
              {submitted && <VocabList set={set} />}
            </>
          ) : (
            <div className="small muted">
              {set.tracks.map((t) => (
                <div key={t.id} style={{ padding: '6px 0', borderBottom: '1px dotted var(--rule)', background: activeTrack === t.id ? 'var(--sage-light)' : undefined }}>
                  <b>{t.label}</b> · <span className="de">{t.situation}</span>
                </div>
              ))}
              <p>스크립트는 풀이를 마친 뒤 공개됩니다{mode === 'study' ? ' (학습 모드에서는 위 버튼으로 미리 볼 수 있습니다)' : ''}.</p>
              <LookupBar state={mode === 'study' ? 'script' : 'exam'} />
            </div>
          )}
          <p className="disclaimer">machbar가 공식 모델테스트 형식(재생 횟수·문제 읽기 시간)을 참고해 자체 제작한 비공식 듣기 연습(AI 제작 스크립트)입니다. Goethe-Institut 기출이 아니며 실제 시험 음성·난이도와 다릅니다.</p>
        </div>

        <div className="pane sticky-scroll">
          <div className="eyebrow" style={{ marginBottom: 6 }}>Hören Teil {set.teil} · 문항 {set.items[0].number}–{set.items[set.items.length - 1].number}</div>
          {set.teil === 3 && set.sharedOptions && (
            <div className="small muted" style={{ marginBottom: 6 }}>선택지: {set.sharedOptions.map((o) => `${o.key} ${o.text}`).join(' · ')}</div>
          )}
          {set.items.map((it) => (
            <Question key={it.id} set={set} item={it} value={answers[it.id] ?? null} submitted={submitted} active={!submitted && activeItems.includes(it.id)}
              onChange={(v) => { const prev = answers[it.id]; if (prev === v) return; setAnswers((a) => ({ ...a, [it.id]: v })); logEvent(prev ? 'answer_change' : 'option_select', { setId: set.id, itemId: it.id, value: v, detail: prev ?? undefined }) }} />
          ))}
          {!submitted && <button className="btn primary" style={{ marginTop: 16 }} onClick={submit}>채점하기</button>}
        </div>
      </div>
      <WordPopover />
    </div>
  )
}

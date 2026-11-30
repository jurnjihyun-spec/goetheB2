// 듣기 음원 재생.
// 1순위: 브라우저 SpeechSynthesis 독일어 음성 (기기마다 품질이 다름)
// 2순위: 빌드 시 espeak-ng로 미리 만든 대체 음원 파일 (/audio/*.mp3, 기계음)
import type { Segment, Speaker } from '../data/practice/types'

export type AudioSource = 'tts' | 'file'

let voicesCache: SpeechSynthesisVoice[] = []

export function ttsSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window
}

export function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  if (!ttsSupported()) return Promise.resolve([])
  const now = speechSynthesis.getVoices()
  if (now.length) {
    voicesCache = now
    return Promise.resolve(now)
  }
  return new Promise((resolve) => {
    const done = () => {
      voicesCache = speechSynthesis.getVoices()
      resolve(voicesCache)
    }
    speechSynthesis.addEventListener('voiceschanged', done, { once: true })
    setTimeout(done, 1500)
  })
}

export function germanVoices(): SpeechSynthesisVoice[] {
  return voicesCache.filter((v) => v.lang.toLowerCase().startsWith('de'))
}

const FEMALE = /anna|petra|helena|katja|hedda|marlene|vicki|sabine|female|frau|google deutsch|amala|seraphina|katja|louisa|elke|klara/i
const MALE = /markus|yannick|conrad|hans|stefan|male|mann|daniel|killian|florian|jonas|ralf/i

function pickVoice(gender: 'f' | 'm', preferredURI: string | null): { voice: SpeechSynthesisVoice | null; pitch: number } {
  const de = germanVoices()
  if (!de.length) return { voice: null, pitch: 1 }
  const preferred = de.find((v) => v.voiceURI === preferredURI)
  const byGender = de.find((v) => (gender === 'f' ? FEMALE : MALE).test(v.name))
  const voice = byGender ?? preferred ?? de[0]
  // 같은 목소리밖에 없으면 음높이로 화자를 구분
  const pitch = byGender ? 1 : gender === 'f' ? 1.15 : 0.85
  return { voice, pitch }
}

/** 문장 단위 분할 (Chrome의 긴 발화 중단 문제 회피 + 문장 하이라이트) */
export function splitSentences(text: string): string[] {
  return text.match(/[^.!?„"]+(?:„[^"]*"[^.!?]*)?[.!?]+["]?|[^.!?]+$/g)?.map((s) => s.trim()).filter(Boolean) ?? [text]
}

/**
 * 화자별 음성 배정 (Round 3): 기기에 독일어 음성이 여러 개 있으면 화자마다 다른 음성을,
 * 부족하면 같은 음성에 음높이·속도를 달리해 구분한다.
 */
export interface VoiceProfile { voice: SpeechSynthesisVoice | null; pitch: number; rate: number }

export function assignVoices(speakers: Speaker[], preferredURI: string | null): Record<string, VoiceProfile> {
  const de = germanVoices()
  const out: Record<string, VoiceProfile> = {}
  const pools = {
    f: de.filter((v) => FEMALE.test(v.name)),
    m: de.filter((v) => MALE.test(v.name)),
  }
  const neutral = de.filter((v) => !FEMALE.test(v.name) && !MALE.test(v.name))
  const used: Record<'f' | 'm', number> = { f: 0, m: 0 }
  for (const sp of speakers) {
    const pool = pools[sp.gender].length ? pools[sp.gender] : neutral.length ? neutral : de
    const idx = used[sp.gender]++
    let voice = pool.length ? pool[idx % pool.length] : null
    if (idx === 0 && preferredURI) {
      const pref = de.find((v) => v.voiceURI === preferredURI)
      if (pref && (pools[sp.gender].includes(pref) || !pools[sp.gender].length)) voice = pref
    }
    // 같은 음성을 다시 쓰게 되거나 성별 음성이 없으면 음높이로 구분
    const reused = pool.length > 0 && idx >= pool.length
    const genderless = !pools[sp.gender].length
    let pitch = sp.pitch ?? 1
    if (genderless) pitch *= sp.gender === 'f' ? 1.15 : 0.85
    if (reused) pitch *= idx % 2 ? 0.9 : 1.1
    out[sp.id] = { voice, pitch: Math.min(2, Math.max(0.5, pitch)), rate: sp.rate ?? 1 }
  }
  return out
}

/** 라디오 징글·안내 차임 (Web Audio로 합성: 외부 음원·라이선스 없음) */
export function playCue(kind: 'jingle' | 'chime'): Promise<void> {
  return new Promise((resolve) => {
    try {
      const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      const ctx = new Ctx()
      const notes = kind === 'chime' ? [[659.25, 0], [523.25, 0.45]] : [[523.25, 0], [659.25, 0.16], [783.99, 0.32], [1046.5, 0.48]]
      const len = kind === 'chime' ? 0.9 : 0.35
      for (const [f, t] of notes) {
        const o = ctx.createOscillator()
        const g = ctx.createGain()
        o.type = kind === 'chime' ? 'sine' : 'triangle'
        o.frequency.value = f
        g.gain.setValueAtTime(0.0001, ctx.currentTime + t)
        g.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + t + 0.02)
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t + len)
        o.connect(g).connect(ctx.destination)
        o.start(ctx.currentTime + t)
        o.stop(ctx.currentTime + t + len + 0.05)
      }
      const total = (notes[notes.length - 1][1] + len) * 1000 + 250
      setTimeout(() => { ctx.close(); resolve() }, total)
    } catch {
      resolve()
    }
  })
}

/** 지시문 등 한 문장 묶음을 안내 음성으로 읽기 */
export function speakAnnouncement(text: string, opts: { source: AudioSource; fileUrl?: string; onEnd: () => void }): Playback {
  let done = false
  const end = () => { if (!done) { done = true; opts.onEnd() } }
  return playSegments([{ speaker: '__ann', text }], {
    onError: end,
    source: opts.source, rate: 1, voiceURI: null, trackId: '', fileUrl: () => opts.fileUrl ?? '',
    speakers: [{ id: '__ann', name: 'Ansage', role: 'Ansage', gender: 'f', pitch: 1, rate: 0.95 }],
    distinctVoices: true, onEnd: end,
  })
}

export interface PlayOptions {
  source: AudioSource
  rate: number
  voiceURI: string | null
  speakers: Speaker[]
  trackId: string
  onSegment?: (index: number) => void
  onEnd?: () => void
  onError?: (msg: string) => void
  /** Round 3: 화자마다 다른 음성·음높이·속도 (없으면 Round 2 방식) */
  distinctVoices?: boolean
  /** 화자가 바뀔 때 쉬는 시간 (ms) */
  turnPauseMs?: number
  /** 시작 효과음 */
  cue?: 'jingle' | 'chime'
  /** 파일 경로 결정 (기본: audio/{trackId}-{i}.mp3) */
  fileUrl?: (i: number) => string
}

export interface Playback {
  stop: () => void
}

/** segments를 순서대로 재생. fromIndex~toIndex 구간만 재생 가능 */
export function playSegments(segments: Segment[], opts: PlayOptions, fromIndex = 0, toIndex = segments.length - 1): Playback {
  let stopped = false
  let currentAudio: HTMLAudioElement | null = null

  const stop = () => {
    stopped = true
    if (ttsSupported()) speechSynthesis.cancel()
    if (currentAudio) {
      currentAudio.pause()
      currentAudio = null
    }
  }

  const profiles = opts.distinctVoices ? assignVoices(opts.speakers, opts.voiceURI) : null

  const playIndex = (i: number) => {
    if (stopped) return
    if (i > toIndex) {
      opts.onEnd?.()
      return
    }
    opts.onSegment?.(i)
    const seg = segments[i]
    const speaker = opts.speakers.find((s) => s.id === seg.speaker)
    if (opts.source === 'file') {
      const audio = new Audio(opts.fileUrl ? opts.fileUrl(i) : `${import.meta.env.BASE_URL}audio/${opts.trackId}-${i}.mp3`)
      currentAudio = audio
      audio.playbackRate = opts.rate
      const next = segments[i + 1]
      const gap = next && next.speaker !== seg.speaker ? opts.turnPauseMs ?? 0 : 0
      audio.onended = () => setTimeout(() => playIndex(i + 1), gap)
      audio.onerror = () => opts.onError?.('대체 음원 파일을 불러오지 못했습니다.')
      audio.play().catch(() => opts.onError?.('브라우저가 자동 재생을 막았습니다. 재생 버튼을 다시 눌러 주세요.'))
      return
    }
    const sentences = splitSentences(seg.text)
    const prof = profiles?.[seg.speaker]
    const { voice, pitch } = prof ?? pickVoice(speaker?.gender ?? 'f', opts.voiceURI)
    const spRate = prof?.rate ?? 1
    const next = segments[i + 1]
    const turnGap = profiles ? (next && next.speaker !== seg.speaker ? opts.turnPauseMs ?? 450 : 250) : 350
    let k = 0
    const speakNext = () => {
      if (stopped) return
      if (k >= sentences.length) {
        // 화자 사이 짧은 간격
        setTimeout(() => playIndex(i + 1), turnGap)
        return
      }
      const u = new SpeechSynthesisUtterance(sentences[k++])
      u.lang = 'de-DE'
      if (voice) u.voice = voice
      u.rate = opts.rate * 0.95 * spRate
      u.pitch = pitch
      u.onend = speakNext
      u.onerror = (e) => {
        if (e.error === 'interrupted' || e.error === 'canceled') return
        opts.onError?.(`음성 합성 오류: ${e.error}`)
      }
      speechSynthesis.speak(u)
    }
    speakNext()
  }

  if (opts.source === 'tts' && ttsSupported()) speechSynthesis.cancel()
  if (opts.cue && fromIndex === 0) playCue(opts.cue).then(() => { if (!stopped) playIndex(fromIndex) })
  else playIndex(fromIndex)
  return { stop }
}

export function decideSource(setting: 'auto' | 'tts' | 'file'): AudioSource {
  if (setting === 'tts') return 'tts'
  if (setting === 'file') return 'file'
  return ttsSupported() && germanVoices().length > 0 ? 'tts' : 'file'
}

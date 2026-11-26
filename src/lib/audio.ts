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

export interface PlayOptions {
  source: AudioSource
  rate: number
  voiceURI: string | null
  speakers: Speaker[]
  trackId: string
  onSegment?: (index: number) => void
  onEnd?: () => void
  onError?: (msg: string) => void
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
      const audio = new Audio(`${import.meta.env.BASE_URL}audio/${opts.trackId}-${i}.mp3`)
      currentAudio = audio
      audio.playbackRate = opts.rate
      audio.onended = () => playIndex(i + 1)
      audio.onerror = () => opts.onError?.('대체 음원 파일을 불러오지 못했습니다.')
      audio.play().catch(() => opts.onError?.('브라우저가 자동 재생을 막았습니다. 재생 버튼을 다시 눌러 주세요.'))
      return
    }
    const sentences = splitSentences(seg.text)
    const { voice, pitch } = pickVoice(speaker?.gender ?? 'f', opts.voiceURI)
    let k = 0
    const speakNext = () => {
      if (stopped) return
      if (k >= sentences.length) {
        // 화자 사이 짧은 간격
        setTimeout(() => playIndex(i + 1), 350)
        return
      }
      const u = new SpeechSynthesisUtterance(sentences[k++])
      u.lang = 'de-DE'
      if (voice) u.voice = voice
      u.rate = opts.rate * 0.95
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
  playIndex(fromIndex)
  return { stop }
}

export function decideSource(setting: 'auto' | 'tts' | 'file'): AudioSource {
  if (setting === 'tts') return 'tts'
  if (setting === 'file') return 'file'
  return ttsSupported() && germanVoices().length > 0 ? 'tts' : 'file'
}

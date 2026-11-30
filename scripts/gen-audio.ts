// 듣기 대체 음원(미리 생성한 MP3) 만들기. 실행: npm run gen:audio
// - 세트 A (Round 2): espeak-ng (GPLv3 소프트웨어, 생성된 음성 파일에는 라이선스 제약 없음). 기존 파일은 그대로 둔다.
// - 세트 B (Round 3): SVOX Pico (pico2wave, Apache-2.0). espeak보다 자연스러운 독일어 음성.
//   Pico 독일어 음성은 여성 한 종류뿐이라, 남성 화자·같은 성별 화자는 ffmpeg로 음높이·속도를 바꿔 구분한다.
// - 각 세트의 독일어 지시문 안내 음성도 만든다: audio/{setId}-instr.mp3
// 유료 API·외부 서버를 쓰지 않는다. 필요한 도구: espeak-ng, pico2wave(libttspico-utils), ffmpeg
import { execFileSync } from 'node:child_process'
import { mkdirSync, rmSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { ALL_SETS } from '../src/data/practice'
import type { HoerenSet } from '../src/data/practice/types'

const out = join(process.cwd(), 'public', 'audio')
mkdirSync(out, { recursive: true })
const tmp = join(tmpdir(), 'machbar-audio')
mkdirSync(tmp, { recursive: true })
const force = !!process.env.FORCE

const toMp3 = (wav: string, mp3: string, filter?: string) =>
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', wav, ...(filter ? ['-af', filter] : []), '-ac', '1', '-ar', '22050', '-b:a', '48k', mp3])

/** Pico(16 kHz) 음성의 음높이 p, 속도 r 조정 */
function picoClip(text: string, mp3: string, pitch = 1, rate = 1) {
  const wav = join(tmp, 'p.wav')
  execFileSync('pico2wave', ['-l', 'de-DE', '-w', wav, text])
  const tempo = Math.min(2, Math.max(0.5, rate / pitch))
  const filter = pitch === 1 && rate === 1 ? undefined : `asetrate=${Math.round(16000 * pitch)},aresample=22050,atempo=${tempo.toFixed(3)}`
  toMp3(wav, mp3, filter)
}

let n = 0
for (const set of ALL_SETS.filter((s): s is HoerenSet => s.module === 'hoeren')) {
  const isB = set.quality === 'round3-reviewed'
  // 화자별 음색
  const voiceOf: Record<string, { espeak: string; pitch: number; rate: number }> = {}
  let fi = 0, mi = 0
  for (const sp of set.speakers) {
    const base = sp.gender === 'm' ? 0.8 : 1.0
    voiceOf[sp.id] = {
      espeak: sp.gender === 'f' ? ['de+f3', 'de+f2', 'de+f4'][fi++ % 3] : ['de+m3', 'de+m1', 'de+m4'][mi++ % 3],
      pitch: base * (sp.pitch ?? 1),
      rate: sp.rate ?? 1,
    }
  }
  for (const track of set.tracks) {
    track.segments.forEach((seg, i) => {
      const mp3 = join(out, `${track.id}-${i}.mp3`)
      if (existsSync(mp3) && !force) return
      const v = voiceOf[seg.speaker]
      if (isB) picoClip(seg.text, mp3, v.pitch, v.rate * 0.95)
      else {
        const wav = join(tmp, 'e.wav')
        execFileSync('espeak-ng', ['-v', v?.espeak ?? 'de', '-s', '150', '-g', '4', '-w', wav, seg.text])
        toMp3(wav, mp3)
      }
      n++
    })
  }
  if (isB) {
    const mp3 = join(out, `${set.id}-instr.mp3`)
    if (!existsSync(mp3) || force) { picoClip(`Hören, Teil ${set.teil}. ${set.instruction}`, mp3, 1, 0.92); n++ }
  }
}
rmSync(tmp, { recursive: true, force: true })
console.log(`generated ${n} clips`)

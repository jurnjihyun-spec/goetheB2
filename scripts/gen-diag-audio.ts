// 간편 진단 듣기 문항 음원 생성 (SVOX Pico, ffmpeg). 실행: npx tsx scripts/gen-diag-audio.ts
// 남성 화자(H1 안내 방송, H4)는 Round 3과 같은 방식으로 음높이를 0.8배로 낮춘다.
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { DIAG_ITEMS } from '../src/data/diagnosis'

const MALE = new Set(['D-H1', 'D-H4'])
for (const it of DIAG_ITEMS.filter((i) => i.audio && i.script)) {
  const wav = join(tmpdir(), 'diag.wav')
  execFileSync('pico2wave', ['-l', 'de-DE', '-w', wav, it.script!])
  const pitch = MALE.has(it.id) ? 0.8 : 1
  const filter = pitch === 1 ? 'aresample=22050' : `asetrate=${Math.round(16000 * pitch)},aresample=22050,atempo=${(1 / pitch).toFixed(3)}`
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', wav, '-af', filter, '-ac', '1', '-ar', '22050', '-b:a', '48k', join('public', 'audio', it.audio!)])
  console.log(it.audio)
}

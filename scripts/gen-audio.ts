// espeak-ng(GPLv3 소프트웨어, 생성된 음성 파일에는 라이선스 제약 없음)로 듣기 대체 음원을 만든다.
// 실행: npm run gen:audio   (espeak-ng, ffmpeg 필요)
import { execFileSync } from 'node:child_process'
import { mkdirSync, rmSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { HOEREN_SETS } from '../src/data/practice/hoeren'

const out = join(process.cwd(), 'public', 'audio')
mkdirSync(out, { recursive: true })
const tmp = join(tmpdir(), 'b2sprint-audio')
mkdirSync(tmp, { recursive: true })

let n = 0
for (const set of HOEREN_SETS) {
  const voiceOf: Record<string, string> = {}
  let fi = 0, mi = 0
  for (const sp of set.speakers) {
    // 화자마다 다른 변형 음색
    voiceOf[sp.id] = sp.gender === 'f' ? ['de+f3', 'de+f2', 'de+f4'][fi++ % 3] : ['de+m3', 'de+m1', 'de+m4'][mi++ % 3]
  }
  for (const track of set.tracks) {
    track.segments.forEach((seg, i) => {
      const wav = join(tmp, `${track.id}-${i}.wav`)
      const mp3 = join(out, `${track.id}-${i}.mp3`)
      if (existsSync(mp3) && !process.env.FORCE) return
      execFileSync('espeak-ng', ['-v', voiceOf[seg.speaker] ?? 'de', '-s', '150', '-g', '4', '-w', wav, seg.text])
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', wav, '-ac', '1', '-ar', '22050', '-b:a', '40k', mp3])
      n++
    })
  }
}
rmSync(tmp, { recursive: true, force: true })
console.log(`generated ${n} clips`)

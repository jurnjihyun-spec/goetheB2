// 채점 표시: 시험지를 빨간 색연필로 채점한 것처럼 문항 번호에 표시한다 (제출·채점 이후에만).
// 정답 = 번호를 감싼 동그라미, 오답 = 번호를 가로지르는 사선, 미응답 = 사선 + "미응답".
// 모양(원/선)이 달라 색만으로 구분하지 않아도 된다.
export type Grade = 'right' | 'wrong' | 'blank' | null

export default function GradeMark({ n, grade, size = 'md' }: { n: number | string; grade: Grade; size?: 'sm' | 'md' }) {
  const label = grade === 'right' ? '정답' : grade === 'wrong' ? '오답' : grade === 'blank' ? '미응답' : ''
  return (
    <span className={`gm gm-${size}${grade ? ` gm-${grade}` : ''}`} aria-label={label ? `${n}번 ${label}` : undefined}>
      <span className="gm-n">{n}</span>
      {grade === 'right' && (
        <svg className="gm-svg" viewBox="0 0 48 44" aria-hidden="true">
          <path d="M31 5.5 C 18 2.5, 5.5 10, 5 22 C 4.6 33.5, 17 40.5, 29.5 38.5 C 41 36.5, 45.5 26, 42.5 16.5 C 40 9, 32 4.8, 22.5 6.2" />
        </svg>
      )}
      {(grade === 'wrong' || grade === 'blank') && (
        <svg className="gm-svg" viewBox="0 0 48 44" aria-hidden="true">
          <path d="M9.5 37 C 17 28.5, 27 17.5, 39.5 6.5" />
        </svg>
      )}
      {grade === 'blank' && <span className="gm-label">미응답</span>}
    </span>
  )
}

export const gradeOf = (value: string | null | undefined, answer: string): Grade => (!value ? 'blank' : value === answer ? 'right' : 'wrong')

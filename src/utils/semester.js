// 학기 계산 — 앱은 학기 단위만 다룬다. 입대일·전역일 같은 정확한 날짜는 받지 않는다.

/** {year, term} → 정수 인덱스 (비교·차이 계산용) */
export const semIndex = ({ year, term }) => year * 2 + (term - 1)
export const fromIndex = (i) => ({ year: Math.floor(i / 2), term: (i % 2) + 1 })

export const semLabel = (s) => `${s.year}년 ${s.term}학기`
export const semLabelLong = (s) => `${s.year}학년도 ${s.term}학기`
export const semShort = (s) => `${String(s.year).slice(2)}-${s.term}`

/** 어떤 날짜가 속한 학기. 겨울방학(1~2월)은 직전 2학기로, 여름방학(7~8월)은 1학기로 본다. */
export function semesterOf(date) {
  const m = date.getMonth() + 1
  const y = date.getFullYear()
  if (m >= 3 && m <= 8) return { year: y, term: 1 }
  if (m >= 9) return { year: y, term: 2 }
  return { year: y - 1, term: 2 }
}

/** 학기 개강일 (대략: 1학기 3월 2일, 2학기 9월 1일) */
export function startDateOf({ year, term }) {
  return term === 1 ? new Date(year, 2, 2) : new Date(year, 8, 1)
}

export function daysBetween(a, b) {
  const MS = 86400000
  const ua = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())
  const ub = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())
  return Math.round((ub - ua) / MS)
}

/** 학년·학기 위치에서 다음 위치 */
export function nextPosition({ grade, term }) {
  return term === 1 ? { grade, term: 2 } : { grade: grade + 1, term: 1 }
}
export const positionLabel = (p) => `${p.grade}학년 ${p.term}학기`

export function formatDate(d, withDay = false) {
  const days = ['일', '월', '화', '수', '목', '금', '토']
  const base = `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`
  return withDay ? `${base}(${days[d.getDay()]})` : base
}
export function formatShortDate(d) {
  return `${d.getMonth() + 1}월 ${d.getDate()}일`
}

/** "3시간 전" 같은 상대 시각 */
export function relativeTime(iso, now) {
  const diff = (now - new Date(iso)) / 1000
  if (diff < 60) return '방금'
  if (diff < 3600) return `${Math.floor(diff / 60)}분 전`
  if (diff < 86400) return `${Math.floor(diff / 3600)}시간 전`
  if (diff < 86400 * 7) return `${Math.floor(diff / 86400)}일 전`
  return formatShortDate(new Date(iso))
}

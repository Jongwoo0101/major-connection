// 복무 진행률 계산 — 입대일·군종만으로 전역일과 진행률, 예상 진급일을 구한다.
// 이 값들은 이 기기 안에서만 계산·보관하고 어디로도 보내지 않는다(store의 serviceDevice 참고).
// 복무기간: 2026년 기준 육군·해병대 18개월, 해군 20개월, 공군 21개월, 사회복무요원 21개월 (병무청)

export const BRANCHES = [
  { id: 'army', label: '육군', months: 18, ranks: true },
  { id: 'marine', label: '해병대', months: 18, ranks: true },
  { id: 'navy', label: '해군', months: 20, ranks: true },
  { id: 'airforce', label: '공군', months: 21, ranks: true },
  { id: 'reserve', label: '상근예비역', months: 18, ranks: true },
  { id: 'social', label: '사회복무요원', months: 21, ranks: false },
]
export const branchById = Object.fromEntries(BRANCHES.map((b) => [b.id, b]))

const DAY = 86400000
export const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate())

export function parseDate(iso) {
  if (!iso) return null
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return null
  return new Date(y, m - 1, d)
}
export function toISO(d) {
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/** 월 더하기 (말일 보정) */
export function addMonths(d, n) {
  const r = new Date(d.getFullYear(), d.getMonth() + n, 1)
  const last = new Date(r.getFullYear(), r.getMonth() + 1, 0).getDate()
  r.setDate(Math.min(d.getDate(), last))
  return r
}

/** 전역일 = 입대일 + 복무개월 - 1일 */
export function dischargeDate(enlist, months) {
  const r = addMonths(enlist, months)
  r.setDate(r.getDate() - 1)
  return r
}

/**
 * 예상 진급일 — 진급 최저복무기간(이병 2개월, 일병 6개월, 상병 6개월), 매월 1일 진급 기준.
 * 2025년부터 진급 심사가 있어 실제 날짜는 달라질 수 있다.
 */
export function rankSchedule(enlist) {
  const base = new Date(enlist.getFullYear(), enlist.getMonth(), 1)
  return [
    { rank: '이병', from: enlist },
    { rank: '일병', from: addMonths(base, 2) },
    { rank: '상병', from: addMonths(base, 8) },
    { rank: '병장', from: addMonths(base, 14) },
  ]
}

/** 진행 상황 전체. now는 Date (시각 포함) */
export function serviceProgress({ branch, enlistISO }, now = new Date()) {
  const b = branchById[branch]
  const enlist = parseDate(enlistISO)
  if (!b || !enlist) return null
  const end = dischargeDate(enlist, b.months)
  const endMoment = new Date(end.getTime() + DAY) // 전역일이 끝나는 순간
  const total = endMoment - enlist
  const done = Math.min(Math.max(now - enlist, 0), total)
  const ratio = total > 0 ? done / total : 0
  const today = startOfDay(now)
  const totalDays = Math.round((endMoment - enlist) / DAY)
  const servedDays = Math.min(totalDays, Math.max(0, Math.floor((today - enlist) / DAY) + 1))
  const dday = Math.round((end - today) / DAY) // 전역일까지 남은 일수
  const daysToEnlist = Math.round((enlist - today) / DAY)

  let ranks = null
  let current = null
  let next = null
  if (b.ranks) {
    ranks = rankSchedule(enlist).map((r) => ({
      ...r,
      ratio: Math.min(1, Math.max(0, (r.from - enlist) / total)),
    }))
    current = [...ranks].reverse().find((r) => today >= startOfDay(r.from)) || ranks[0]
    next = ranks.find((r) => startOfDay(r.from) > today) || null
  }

  const status = today < enlist ? 'before' : today > end ? 'done' : 'serving'
  return {
    branch: b, enlist, end, ratio, percent: ratio * 100,
    totalDays, servedDays, dday, daysToEnlist, status,
    ranks, current, next,
    daysToNext: next ? Math.round((startOfDay(next.from) - today) / DAY) : null,
  }
}

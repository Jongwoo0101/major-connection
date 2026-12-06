// 무저장(Zero-Persistence) 정책 시뮬레이터 — 명세 2.6 알고리즘 1~3
// 순수 함수만 둔다. 입력값은 화면 컴포넌트의 메모리 상태로만 들고 있고,
// 서버 요청·localStorage·분석 이벤트로 절대 보내지 않는다.

const DAY = 86400000
const day0 = (d) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())
export const diffDays = (a, b) => Math.round((day0(b) - day0(a)) / DAY)
export const subtractDays = (d, n) => { const r = new Date(d); r.setDate(r.getDate() - n); return r }

/** 대학 등록금에 관한 규칙 제6조 별표: 개시일 이후 경과일수별 반환 비율 */
export function statutoryRefundRatio(daysSinceStart) {
  if (daysSinceStart < 0) return 1
  if (daysSinceStart <= 30) return 5 / 6
  if (daysSinceStart <= 60) return 2 / 3
  if (daysSinceStart <= 90) return 1 / 2
  return 0
}

/**
 * 알고리즘 1. 학기 중 입대 성적인정 · 등록금 반환·이월 판정
 * @returns {{ zone: 'BEFORE_TERM'|'GRADE_ELIGIBLE'|'BELOW_THRESHOLD', ratio, thresholdRatio, elapsedDays, totalDays, refundKrw, carryover }}
 */
export function judgeMidTermEnlistment({ termStartDate, termEndDate, enlistmentDate, tuitionPaidKrw = 0, rules }) {
  const totalDays = diffDays(termStartDate, termEndDate)
  const elapsedDays = diffDays(termStartDate, enlistmentDate)
  const thresholdRatio = rules.enlistmentGradeThreshold === '2/3' ? 2 / 3 : 0.75
  const carryover = rules.tuitionCarryoverRule !== 'STATUTORY_REFUND_ONLY'

  if (elapsedDays < 0) {
    return { zone: 'BEFORE_TERM', ratio: 0, thresholdRatio, elapsedDays, totalDays, refundKrw: tuitionPaidKrw, carryover }
  }
  const ratio = totalDays > 0 ? elapsedDays / totalDays : 1
  if (ratio >= thresholdRatio) {
    return { zone: 'GRADE_ELIGIBLE', ratio, thresholdRatio, elapsedDays, totalDays, refundKrw: 0, carryover }
  }
  const refundKrw = Math.round(tuitionPaidKrw * statutoryRefundRatio(elapsedDays))
  return { zone: 'BELOW_THRESHOLD', ratio, thresholdRatio, elapsedDays, totalDays, refundKrw, carryover }
}

/**
 * 알고리즘 2. 군 e-러닝 · 맞춤형 e북 비용 플래너
 * serviceBranch: 'ACTIVE_SOLDIER' | 'SOCIAL_SERVICE' | 'OTHER_EXCLUDED'
 */
export const EBOOK_YEAR_CAP = 64000
export const EBOOK_SERVICE_CAP = 128000
export function planElearningAndEbook({
  serviceBranch, plannedElearningCredits = 0, plannedCourseCount = 0,
  plannedBookSpendKrw = 0, alreadyUsedEbookSubsidyThisYearKrw = 0, elearning,
}) {
  const overCap = plannedElearningCredits > elearning.semesterCreditCap
  const grossTuition = plannedElearningCredits * elearning.tuitionPerCreditKrw
  const totalSystemFee = plannedCourseCount * elearning.systemFeeKrw
  const eligible = serviceBranch === 'ACTIVE_SOLDIER' || serviceBranch === 'SOCIAL_SERVICE'
  const refundAmount = eligible ? Math.round(grossTuition * 0.8) + totalSystemFee : 0
  const netOutOfPocket = grossTuition + totalSystemFee - refundAmount

  let ebookSubsidy = 0
  const ebookEligible = serviceBranch === 'ACTIVE_SOLDIER'
  if (ebookEligible) {
    const remainingCap = Math.max(0, EBOOK_YEAR_CAP - alreadyUsedEbookSubsidyThisYearKrw)
    ebookSubsidy = Math.min(remainingCap, Math.round(plannedBookSpendKrw * 0.8))
  }
  return {
    overCap, grossTuition, totalSystemFee, eligible, refundAmount, netOutOfPocket,
    ebookEligible, ebookSubsidy, ebookNetPay: plannedBookSpendKrw - ebookSubsidy,
  }
}

/**
 * 알고리즘 3. 잔여휴가 조기복학 판정
 * @returns {{ verdict: 'REGULAR'|'LIKELY'|'UNLIKELY', earliestAttendanceDate }}
 */
export function judgeEarlyReturn({ termStartDate, quarterLineDate, expectedDischargeDate, remainingLeaveDays = 0 }) {
  const earliestAttendanceDate = subtractDays(expectedDischargeDate, remainingLeaveDays)
  if (day0(expectedDischargeDate) <= day0(termStartDate)) return { verdict: 'REGULAR', earliestAttendanceDate }
  if (day0(earliestAttendanceDate) <= day0(quarterLineDate)) return { verdict: 'LIKELY', earliestAttendanceDate }
  return { verdict: 'UNLIKELY', earliestAttendanceDate }
}

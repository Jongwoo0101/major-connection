// node --test 로 실행 (명세 2.8 QA ⑥)
import test from 'node:test'
import assert from 'node:assert/strict'
import { judgeMidTermEnlistment, planElearningAndEbook, judgeEarlyReturn, statutoryRefundRatio } from '../src/policy/simulators.js'

const d = (s) => { const [y, m, dd] = s.split('-').map(Number); return new Date(y, m - 1, dd) }
const rules34 = { enlistmentGradeThreshold: '3/4', tuitionCarryoverRule: 'FULL_BEFORE_THRESHOLD' }
const rules23 = { enlistmentGradeThreshold: '2/3', tuitionCarryoverRule: 'STATUTORY_REFUND_ONLY' }

test('인하대 예시: 3학점 30만 원 + 수수료 1.1만 원 → 환급 25.1만, 실부담 6만', () => {
  const r = planElearningAndEbook({
    serviceBranch: 'ACTIVE_SOLDIER', plannedElearningCredits: 3, plannedCourseCount: 1,
    elearning: { tuitionPerCreditKrw: 100000, systemFeeKrw: 11000, semesterCreditCap: 6 },
  })
  assert.equal(r.grossTuition, 300000)
  assert.equal(r.refundAmount, 251000)
  assert.equal(r.netOutOfPocket, 60000)
  assert.equal(r.overCap, false)
})

test('맞춤형 e북: 8만 원 → 6.4만 원 지원, 실부담 1.6만 원', () => {
  const r = planElearningAndEbook({
    serviceBranch: 'ACTIVE_SOLDIER', plannedBookSpendKrw: 80000,
    elearning: { tuitionPerCreditKrw: 0, systemFeeKrw: 11000, semesterCreditCap: 6 },
  })
  assert.equal(r.ebookSubsidy, 64000)
  assert.equal(r.ebookNetPay, 16000)
})

test('e북 연 한도: 이미 5만 원 지원받았으면 1.4만 원까지만', () => {
  const r = planElearningAndEbook({
    serviceBranch: 'ACTIVE_SOLDIER', plannedBookSpendKrw: 80000, alreadyUsedEbookSubsidyThisYearKrw: 50000,
    elearning: { tuitionPerCreditKrw: 0, systemFeeKrw: 0, semesterCreditCap: 6 },
  })
  assert.equal(r.ebookSubsidy, 14000)
})

test('환급 미대상(부사관 등)은 환급 0, e북은 현역 병만', () => {
  const r = planElearningAndEbook({
    serviceBranch: 'OTHER_EXCLUDED', plannedElearningCredits: 3, plannedCourseCount: 1, plannedBookSpendKrw: 10000,
    elearning: { tuitionPerCreditKrw: 100000, systemFeeKrw: 11000, semesterCreditCap: 6 },
  })
  assert.equal(r.refundAmount, 0)
  assert.equal(r.netOutOfPocket, 311000)
  assert.equal(r.ebookSubsidy, 0)
  const s = planElearningAndEbook({ serviceBranch: 'SOCIAL_SERVICE', plannedBookSpendKrw: 10000, elearning: { tuitionPerCreditKrw: 0, systemFeeKrw: 0, semesterCreditCap: 6 } })
  assert.equal(s.ebookSubsidy, 0)
})

test('학칙 상한 초과 경고', () => {
  const r = planElearningAndEbook({ serviceBranch: 'ACTIVE_SOLDIER', plannedElearningCredits: 8, elearning: { tuitionPerCreditKrw: 1, systemFeeKrw: 0, semesterCreditCap: 6 } })
  assert.equal(r.overCap, true)
})

test('3/4선: 경계값 정확히 75%면 성적인정 구간', () => {
  // 100일 학기, 75일째 입대
  const r = judgeMidTermEnlistment({ termStartDate: d('2026-03-02'), termEndDate: d('2026-06-10'), enlistmentDate: d('2026-05-16'), tuitionPaidKrw: 3000000, rules: rules34 })
  assert.equal(r.totalDays, 100)
  assert.equal(r.elapsedDays, 75)
  assert.equal(r.zone, 'GRADE_ELIGIBLE')
  const r2 = judgeMidTermEnlistment({ termStartDate: d('2026-03-02'), termEndDate: d('2026-06-10'), enlistmentDate: d('2026-05-15'), tuitionPaidKrw: 3000000, rules: rules34 })
  assert.equal(r2.zone, 'BELOW_THRESHOLD')
  assert.equal(r2.refundKrw, 1500000) // 74일 → 61~90일 구간 1/2
})

test('2/3선 분기와 법정 반환 비율', () => {
  const r = judgeMidTermEnlistment({ termStartDate: d('2026-03-02'), termEndDate: d('2026-06-10'), enlistmentDate: d('2026-05-08'), tuitionPaidKrw: 3000000, rules: rules23 })
  assert.equal(r.elapsedDays, 67)
  assert.equal(r.zone, 'GRADE_ELIGIBLE') // 67/100 >= 2/3
  const early = judgeMidTermEnlistment({ termStartDate: d('2026-03-02'), termEndDate: d('2026-06-10'), enlistmentDate: d('2026-03-20'), tuitionPaidKrw: 3000000, rules: rules23 })
  assert.equal(early.zone, 'BELOW_THRESHOLD')
  assert.equal(early.refundKrw, 2500000) // 18일 → 5/6
  assert.equal(early.carryover, false)
})

test('개강 전 입대는 전액', () => {
  const r = judgeMidTermEnlistment({ termStartDate: d('2026-03-02'), termEndDate: d('2026-06-10'), enlistmentDate: d('2026-02-20'), tuitionPaidKrw: 3000000, rules: rules34 })
  assert.equal(r.zone, 'BEFORE_TERM')
  assert.equal(r.refundKrw, 3000000)
})

test('법정 반환 비율 경계', () => {
  assert.equal(statutoryRefundRatio(30), 5 / 6)
  assert.equal(statutoryRefundRatio(31), 2 / 3)
  assert.equal(statutoryRefundRatio(60), 2 / 3)
  assert.equal(statutoryRefundRatio(61), 1 / 2)
  assert.equal(statutoryRefundRatio(90), 1 / 2)
  assert.equal(statutoryRefundRatio(91), 0)
})

test('조기복학 1/4선 경계값', () => {
  const base = { termStartDate: d('2027-03-02'), quarterLineDate: d('2027-03-27') }
  assert.equal(judgeEarlyReturn({ ...base, expectedDischargeDate: d('2027-02-20'), remainingLeaveDays: 0 }).verdict, 'REGULAR')
  // 전역 4/10, 휴가 14일 → 3/27 출석 가능 = 1/4선 당일 → 가능
  assert.equal(judgeEarlyReturn({ ...base, expectedDischargeDate: d('2027-04-10'), remainingLeaveDays: 14 }).verdict, 'LIKELY')
  assert.equal(judgeEarlyReturn({ ...base, expectedDischargeDate: d('2027-04-10'), remainingLeaveDays: 13 }).verdict, 'UNLIKELY')
})

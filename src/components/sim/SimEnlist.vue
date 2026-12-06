<script setup>
// 알고리즘 1. 학기 중 입대 성적인정 · 등록금 반환·이월 — 메모리 전용
import { ref, computed } from 'vue'
import ZeroBadge from './ZeroBadge.vue'
import { judgeMidTermEnlistment } from '../../policy/simulators'
import { policyProfile } from '../../store'
import { parseDate } from '../../data/service'
import './sim.css'

const y = new Date().getFullYear()
const termStart = ref(`${y + 1}-03-02`)
const termEnd = ref(`${y + 1}-06-19`)
const enlist = ref(`${y + 1}-05-20`)
const tuition = ref(3500000)
const threshold = ref(policyProfile.value.leaveAndGradeRules.enlistmentGradeThreshold)

const rules = computed(() => ({ ...policyProfile.value.leaveAndGradeRules, enlistmentGradeThreshold: threshold.value }))
const r = computed(() => {
  const a = parseDate(termStart.value), b = parseDate(termEnd.value), c = parseDate(enlist.value)
  if (!a || !b || !c || b <= a) return null
  return judgeMidTermEnlistment({ termStartDate: a, termEndDate: b, enlistmentDate: c, tuitionPaidKrw: Number(tuition.value) || 0, rules: rules.value })
})
const won = (n) => `${Math.round(n).toLocaleString('ko-KR')}원`
const pct = (x) => `${Math.round(x * 1000) / 10}%`
</script>

<template>
  <div class="sim">
    <ZeroBadge />
    <div class="sim-grid">
      <div class="group inputs">
        <div class="row"><label for="e1" class="row-title">개강일</label><input id="e1" v-model="termStart" type="date"></div>
        <div class="row"><label for="e2" class="row-title">종강일</label><input id="e2" v-model="termEnd" type="date"></div>
        <div class="row"><label for="e3" class="row-title">입대일</label><input id="e3" v-model="enlist" type="date"></div>
        <div class="row"><label for="e4" class="row-title">낸 등록금</label><input id="e4" v-model.number="tuition" type="number" inputmode="numeric" min="0" step="10000"></div>
        <div class="row">
          <label for="e5" class="row-title">우리 학교 기준선</label>
          <select id="e5" v-model="threshold"><option value="3/4">수업일수 3/4선</option><option value="2/3">수업일수 2/3선</option></select>
        </div>
      </div>

      <div v-if="r" class="result" aria-live="polite">
        <div class="verdict" :class="r.zone === 'GRADE_ELIGIBLE' ? 'v-good' : r.zone === 'BEFORE_TERM' ? 'v-info' : 'v-warn'">
          <span class="v-icon" aria-hidden="true">{{ r.zone === 'GRADE_ELIGIBLE' ? '✓' : r.zone === 'BEFORE_TERM' ? '₩' : '!' }}</span>
          <div>
            <p class="t-headline">
              {{ r.zone === 'GRADE_ELIGIBLE' ? '이번 학기 성적인정 가능 구간' : r.zone === 'BEFORE_TERM' ? '개강 전 입대: 등록금 전액' : '기준선 전 입대: 성적 불인정' }}
            </p>
            <p class="t-foot muted num">수업일수 {{ r.totalDays }}일 중 {{ Math.max(0, r.elapsedDays) }}일째 ({{ pct(r.ratio) }})</p>
          </div>
        </div>
        <div class="meter" aria-hidden="true">
          <div class="m-fill" :style="{ width: `${Math.min(100, r.ratio * 100)}%` }" />
          <span class="m-line" :style="{ left: `${r.thresholdRatio * 100}%` }" />
        </div>
        <div class="meter-labels" aria-hidden="true"><span>개강</span><span>기준선 {{ threshold }}</span><span>종강</span></div>

        <ul v-if="r.zone === 'GRADE_ELIGIBLE'" class="list">
          <li>담당 교수 확인 후 성적인정신청서(또는 조기시험원)를 내면 이번 학기 성적을 인정받아요.</li>
          <li>성적을 인정받으면 이번 학기 등록금은 소멸해요. 복학할 때 다시 내요.</li>
          <li>성적 포기를 고를 수 있는 학교도 있어요. 기준선 뒤 성적이 강제로 매겨지는 학교라면, 원치 않을 때 개강 1/4선 전에 일반휴학을 먼저 신청해야 해요.</li>
        </ul>
        <template v-else>
          <dl class="kv">
            <template v-if="r.carryover">
              <dt>복학 학기로 이월</dt><dd class="big">{{ won(Number(tuition) || 0) }}</dd>
            </template>
            <dt>{{ r.carryover ? '반환을 고르면' : '예상 반환액' }}</dt><dd :class="{ big: !r.carryover }">{{ won(r.refundKrw) }}</dd>
          </dl>
          <p class="t-foot muted">법정 반환 비율: 개강 후 30일 이내 5/6, 60일 이내 2/3, 90일 이내 1/2, 그 뒤 0. 이월 여부는 학칙에 따라요.</p>
        </template>
        <ul class="list warns">
          <li>훈련소에서 귀가조치되면 {{ policyProfile.leaveAndGradeRules.returnHomeReportDays }}일 안에 학교에 신고하세요. 늦으면 제적될 수 있어요.</li>
          <li>국가장학금 환수·이월 여부는 학사팀에 확인하세요.</li>
        </ul>
      </div>
      <p v-else class="result t-sub muted">날짜를 확인해 주세요. 종강일은 개강일보다 뒤여야 해요.</p>
    </div>
  </div>
</template>

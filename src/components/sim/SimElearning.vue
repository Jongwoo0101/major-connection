<script setup>
// 알고리즘 2. 군 e-러닝 · 맞춤형 e북 비용 플래너 — 메모리 전용
import { ref, computed } from 'vue'
import ZeroBadge from './ZeroBadge.vue'
import { planElearningAndEbook, EBOOK_YEAR_CAP, EBOOK_SERVICE_CAP } from '../../policy/simulators'
import { policyProfile, now } from '../../store'
import { ebookWindow } from '../../data/policies'
import './sim.css'

const branch = ref('ACTIVE_SOLDIER')
const credits = ref(3)
const courses = ref(1)
const perCredit = ref(policyProfile.value.militaryElearning.tuitionPerCreditKrw)
const book = ref(40000)
const used = ref(0)

const r = computed(() => planElearningAndEbook({
  serviceBranch: branch.value,
  plannedElearningCredits: Number(credits.value) || 0,
  plannedCourseCount: Number(courses.value) || 0,
  plannedBookSpendKrw: Number(book.value) || 0,
  alreadyUsedEbookSubsidyThisYearKrw: Number(used.value) || 0,
  elearning: { ...policyProfile.value.militaryElearning, tuitionPerCreditKrw: Number(perCredit.value) || 0 },
}))
const won = (n) => `${Math.round(n).toLocaleString('ko-KR')}원`
const gpa = computed(() => {
  const v = policyProfile.value.militaryElearning.countsInGpa
  return v === true ? '평점에 들어가요' : v === false ? '평점에 들어가지 않아요' : '과목마다 달라요'
})
const eb = computed(() => ebookWindow(now.value))
</script>

<template>
  <div class="sim">
    <ZeroBadge />
    <div class="sim-grid">
      <div class="group inputs">
        <div class="row">
          <label for="l0" class="row-title">복무 형태</label>
          <select id="l0" v-model="branch">
            <option value="ACTIVE_SOLDIER">현역 병·상근예비역</option>
            <option value="SOCIAL_SERVICE">사회복무요원</option>
            <option value="OTHER_EXCLUDED">부사관·산업기능요원 등</option>
          </select>
        </div>
        <div class="row"><label for="l1" class="row-title">들을 학점</label><input id="l1" v-model.number="credits" type="number" min="0" max="12"></div>
        <div class="row"><label for="l2" class="row-title">강좌 수</label><input id="l2" v-model.number="courses" type="number" min="0" max="6"></div>
        <div class="row"><label for="l3" class="row-title">학점당 수강료</label><input id="l3" v-model.number="perCredit" type="number" min="0" step="1000"></div>
        <div class="row"><label for="l4" class="row-title">살 책 금액</label><input id="l4" v-model.number="book" type="number" min="0" step="1000"></div>
        <div class="row"><label for="l5" class="row-title">올해 받은 e북 지원</label><input id="l5" v-model.number="used" type="number" min="0" :max="EBOOK_YEAR_CAP" step="1000"></div>
      </div>

      <div class="result" aria-live="polite">
        <p class="t-headline">군 e-러닝</p>
        <dl class="kv">
          <dt>수강료 + 수수료</dt><dd>{{ won(r.grossTuition + r.totalSystemFee) }}</dd>
          <dt>국방부 환급</dt><dd>{{ r.eligible ? won(r.refundAmount) : '대상 아님' }}</dd>
          <dt>실제 부담</dt><dd class="big">{{ won(r.netOutOfPocket) }}</dd>
        </dl>
        <p v-if="r.overCap" class="t-foot warn">우리 학교 학칙 상한(학기당 {{ policyProfile.militaryElearning.semesterCreditCap }}학점)을 넘어요.</p>
        <p class="t-foot muted"><span class="tag tag-change">확정 전</span> 학기당 8학점·연 16학점 확대는 입법예고 중이에요(의견수렴 12월 7일 마감). 공포와 학칙 개정 전까지는 현행 기준이에요.</p>

        <p class="t-headline sep">맞춤형 e북</p>
        <dl class="kv">
          <dt>지원금 (80%)</dt><dd>{{ r.ebookEligible ? won(r.ebookSubsidy) : '현역 병만' }}</dd>
          <dt>내가 낼 돈</dt><dd class="big">{{ won(r.ebookNetPay) }}</dd>
        </dl>
        <p class="t-foot muted">연 {{ won(EBOOK_YEAR_CAP) }}, 복무 중 최대 {{ won(EBOOK_SERVICE_CAP) }}. {{ eb.label }}.</p>

        <ul class="list warns">
          <li>우리 학교에서 군 e-러닝 성적은 {{ gpa }}.</li>
          <li v-if="!policyProfile.militaryElearning.hasMajorCourses">개설 과목이 교양 위주라 전공과는 잘 이어지지 않아요.</li>
          <li>F나 미수료일 때 환급 여부는 장병e음 최신 공지에서 확인하세요.</li>
          <li>남은 e북 한도는 다음 해로 넘어가지 않아요.</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<style scoped>
.sep { margin-top: 8px; padding-top: 12px; border-top: 0.5px solid var(--separator); }
.warn { color: var(--tag-change); font-weight: 600; }
</style>

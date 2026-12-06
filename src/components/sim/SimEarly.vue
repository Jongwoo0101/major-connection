<script setup>
// 알고리즘 3. 잔여휴가 조기복학 판정 — 메모리 전용
import { ref, computed } from 'vue'
import ZeroBadge from './ZeroBadge.vue'
import { judgeEarlyReturn } from '../../policy/simulators'
import { parseDate } from '../../data/service'
import './sim.css'

const y = new Date().getFullYear() + 1
const termStart = ref(`${y}-03-02`)
const quarter = ref(`${y}-03-27`)
const discharge = ref(`${y}-04-08`)
const leave = ref(14)

const r = computed(() => {
  const a = parseDate(termStart.value), b = parseDate(quarter.value), c = parseDate(discharge.value)
  if (!a || !b || !c) return null
  return judgeEarlyReturn({ termStartDate: a, quarterLineDate: b, expectedDischargeDate: c, remainingLeaveDays: Number(leave.value) || 0 })
})
const fmt = (d) => `${d.getMonth() + 1}월 ${d.getDate()}일`
</script>

<template>
  <div class="sim">
    <ZeroBadge />
    <div class="sim-grid">
      <div class="group inputs">
        <div class="row"><label for="r1" class="row-title">복학 학기 개강일</label><input id="r1" v-model="termStart" type="date"></div>
        <div class="row"><label for="r2" class="row-title">수업일수 1/4선</label><input id="r2" v-model="quarter" type="date"></div>
        <div class="row"><label for="r3" class="row-title">전역 예정일</label><input id="r3" v-model="discharge" type="date"></div>
        <div class="row"><label for="r4" class="row-title">남은 휴가 (일)</label><input id="r4" v-model.number="leave" type="number" min="0" max="60"></div>
      </div>
      <div v-if="r" class="result" aria-live="polite">
        <div class="verdict" :class="r.verdict === 'LIKELY' ? 'v-good' : r.verdict === 'REGULAR' ? 'v-info' : 'v-bad'">
          <span class="v-icon" aria-hidden="true">{{ r.verdict === 'LIKELY' ? '✓' : r.verdict === 'REGULAR' ? '•' : '×' }}</span>
          <div>
            <p class="t-headline">{{ r.verdict === 'LIKELY' ? '잔여휴가로 조기복학 가능성 높음' : r.verdict === 'REGULAR' ? '개강 전 전역: 일반 복학' : '이번 학기 조기복학은 어려움' }}</p>
            <p class="t-foot muted">가장 빨리 수업에 들어갈 수 있는 날: {{ fmt(r.earliestAttendanceDate) }}</p>
          </div>
        </div>
        <template v-if="r.verdict === 'LIKELY'">
          <p class="t-sub">필요한 서류 3가지</p>
          <ul class="list">
            <li>복학신청서</li>
            <li>전역(예정)증명서 또는 복무확인서</li>
            <li>부대장 취학승인서, 또는 수업 참여 가능일이 적힌 잔여휴가확인서</li>
          </ul>
          <p class="t-foot muted">총 수업일수의 3/4 이상 출석해야 해요. 허용 여부와 서류는 학교마다 달라요.</p>
        </template>
        <ul v-else-if="r.verdict === 'UNLIKELY'" class="list">
          <li>다음 학기에 복학하고, 그 전 방학 계절학기로 선수과목을 보충하는 길이 있어요.</li>
          <li>복학 예정 군 휴학생에게 계절학기를 열어 주는 학교인지 확인하세요.</li>
        </ul>
      </div>
    </div>
  </div>
</template>

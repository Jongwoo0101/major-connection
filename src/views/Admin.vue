<script setup>
// 운영자 콘솔 (명세 Module 4) — 대학 시스템 연동 없이 손으로 운영한다
import { ref, computed } from 'vue'
import NavBar from '../components/NavBar.vue'
import Icon from '../components/Icon.vue'
import Segmented from '../components/Segmented.vue'
import { TYPES } from '../data/briefings'
import { courseById } from '../data/curriculum'
import { topicLabel, validatePolicyProfile, examplePolicyProfile } from '../data/policies'
import {
  state, now, promoteFaq, setRestored, publishBriefing, REPORT_LIMIT, policyProfile, audit,
} from '../store'
import { relativeTime } from '../utils/semester'
import { showToast } from '../utils/ui'

const tab = ref('queue')
const hours = (iso) => (now.value - new Date(iso)) / 3600_000
const label = (q) => (q.topic && q.topic !== 'MAJOR_COURSE' ? topicLabel(q.topic) : courseById[q.course]?.name)

const overdue = computed(() => state.questions.filter((q) => !q.answers.length && hours(q.at) >= 48))
const faqCandidates = computed(() => state.questions.filter((q) => q.asked >= 2 && !q.faq))
const reportedItems = computed(() => [
  ...state.questions.filter((q) => q.reportCount > 0).map((q) => ({ id: q.id, kind: '질문', text: q.title, count: q.reportCount, restored: q.restored })),
  ...state.cohortPosts.filter((p) => p.reportCount > 0).map((p) => ({ id: p.id, kind: '기수방 글', text: p.text, count: p.reportCount, restored: p.restored })),
])

function promote(q) {
  if (!q.answers.length) { showToast('답변이 있어야 FAQ로 올릴 수 있어요'); return }
  promoteFaq(q.id)
  showToast('FAQ로 올렸어요')
}
function connect(q) { audit('답변자 수동 연결', q.title); showToast('답변자 연결을 기록했어요') }

/* 브리핑 발행 */
const y = new Date().getFullYear()
const form = ref({ year: y + 1, term: 1, type: 'change', area: '과목', text: '', source: '학과 공지', url: '', checked: '' })
const pubError = ref('')
function publish() {
  const f = form.value
  const res = publishBriefing({
    sem: { year: Number(f.year), term: Number(f.term) },
    item: { type: f.type, area: f.area, text: f.text.trim(), source: f.source, url: f.url.trim(), checked: f.checked },
  })
  if (!res.ok) { pubError.value = res.error; return }
  pubError.value = ''
  form.value = { ...form.value, text: '', url: '', checked: '' }
  showToast('브리핑을 발행했어요')
}

/* 정책 JSON */
const json = ref(JSON.stringify(policyProfile.value, null, 2))
const jsonErrors = ref([])
function savePolicy() {
  let parsed
  try { parsed = JSON.parse(json.value) } catch (e) { jsonErrors.value = [`JSON 형식 오류: ${e.message}`]; return }
  const errs = validatePolicyProfile(parsed)
  jsonErrors.value = errs
  if (errs.length) return
  state.policyProfile = parsed
  audit('정책 프로필 저장', parsed.universityName)
  showToast('정책 프로필을 저장했어요. 계산기에 바로 반영돼요')
}
function resetPolicy() {
  state.policyProfile = null
  json.value = JSON.stringify(examplePolicyProfile, null, 2)
  jsonErrors.value = []
}
</script>

<template>
  <div>
    <NavBar title="운영자 콘솔" :back="{ name: 'me' }" back-label="내 정보">
      <template #under>
        <p class="t-sub muted sub">시연용 콘솔이에요. 이 기기의 데이터만 바꿔요.</p>
        <div class="seg-wrap">
          <Segmented v-model="tab" :options="[{ value: 'queue', label: '질문 큐' }, { value: 'reports', label: '신고' }, { value: 'brief', label: '브리핑 발행' }, { value: 'policy', label: '정책 JSON' }, { value: 'log', label: '기록' }]" label="콘솔" />
        </div>
      </template>
    </NavBar>

    <div class="page">
      <div v-if="tab === 'queue'" class="tiles wide">
        <section>
          <div class="section-head"><h2>48시간 무응답 <span class="num muted">{{ overdue.length }}</span></h2></div>
          <ul class="group">
            <li v-for="q in overdue" :key="q.id" class="row item">
              <span class="row-main"><span class="row-title">{{ q.title }}</span><span class="row-sub">{{ label(q) }} · {{ relativeTime(q.at, now) }}</span></span>
              <button type="button" class="btn btn-small btn-tinted" @click="connect(q)">답변자 연결</button>
            </li>
            <li v-if="!overdue.length" class="row t-sub muted">48시간 넘은 질문이 없어요.</li>
          </ul>
        </section>
        <section>
          <div class="section-head"><h2>FAQ 승격 후보 <span class="num muted">{{ faqCandidates.length }}</span></h2></div>
          <ul class="group">
            <li v-for="q in faqCandidates" :key="q.id" class="row item">
              <span class="row-main"><span class="row-title">{{ q.title }}</span><span class="row-sub">같은 질문 {{ q.asked }}번 · 답변 {{ q.answers.length }}</span></span>
              <button type="button" class="btn btn-small btn-filled" @click="promote(q)">FAQ로</button>
            </li>
            <li v-if="!faqCandidates.length" class="row t-sub muted">두 번 이상 나온 질문이 없어요.</li>
          </ul>
        </section>
      </div>

      <div v-else-if="tab === 'reports'">
        <ul class="group">
          <li v-for="r in reportedItems" :key="r.id" class="row item">
            <span class="row-main">
              <span class="row-title">{{ r.text }}</span>
              <span class="row-sub">{{ r.kind }} · 신고 {{ r.count }}회 · {{ r.count >= REPORT_LIMIT && !r.restored ? '자동 블라인드' : r.restored ? '복구됨' : '노출 중' }}</span>
            </span>
            <button v-if="r.count >= REPORT_LIMIT && !r.restored" type="button" class="btn btn-small btn-gray" @click="setRestored(r.id, true)">복구</button>
            <button v-else-if="r.restored" type="button" class="btn btn-small btn-gray" @click="setRestored(r.id, false)">다시 가리기</button>
          </li>
          <li v-if="!reportedItems.length" class="row t-sub muted">신고된 글이 없어요.</li>
        </ul>
        <p class="section-foot">신고 {{ REPORT_LIMIT }}회면 자동으로 가려져요. 처리 내역은 기록에 남아요.</p>
      </div>

      <form v-else-if="tab === 'brief'" class="brief-form" @submit.prevent="publish">
        <div class="group inputs">
          <div class="row"><label for="b1" class="row-title">학기</label>
            <span class="pair"><input id="b1" v-model.number="form.year" type="number" min="2024" max="2030"> <select v-model.number="form.term" aria-label="학기"><option :value="1">1학기</option><option :value="2">2학기</option></select></span>
          </div>
          <div class="row"><label for="b2" class="row-title">유형</label>
            <select id="b2" v-model="form.type"><option v-for="(t, k) in TYPES" :key="k" :value="k">{{ t.label }}</option></select>
          </div>
          <div class="row"><label for="b3" class="row-title">영역</label>
            <select id="b3" v-model="form.area"><option>과목</option><option>졸업요건</option><option>수업 도구</option><option>학사 일정</option><option>대체과목</option></select>
          </div>
          <div class="row"><label for="b4" class="row-title">출처 이름</label><input id="b4" v-model="form.source" type="text"></div>
          <div class="row"><label for="b5" class="row-title">공식 공지 URL <span class="req">필수</span></label><input id="b5" v-model="form.url" type="url" placeholder="https://"></div>
          <div class="row"><label for="b6" class="row-title">확인일 <span class="req">필수</span></label><input id="b6" v-model="form.checked" type="date"></div>
        </div>
        <div class="group">
          <label for="b7" class="sr-only">한 줄 요약</label>
          <textarea id="b7" v-model="form.text" class="field" rows="3" maxlength="120" placeholder="항목당 한 줄로 요약" />
        </div>
        <p v-if="pubError" class="err t-sub" role="alert"><Icon name="info" :size="16" :weight="2.2" /> 발행할 수 없어요: {{ pubError }}</p>
        <button type="submit" class="btn btn-filled">발행</button>
        <p class="section-foot">공식 공지 링크와 확인일이 없으면 발행되지 않아요. 사용자 화면에는 "최종 확인은 학과사무실" 안내가 붙어요.</p>
      </form>

      <div v-else-if="tab === 'policy'" class="policy">
        <label for="pj" class="caption-up">UniversityPolicyProfile (명세 2.5)</label>
        <textarea id="pj" v-model="json" class="code" spellcheck="false" rows="24" />
        <ul v-if="jsonErrors.length" class="errs" role="alert"><li v-for="e in jsonErrors" :key="e">{{ e }}</li></ul>
        <div class="actions">
          <button type="button" class="btn btn-filled" @click="savePolicy">검증하고 저장</button>
          <button type="button" class="btn btn-gray" @click="resetPolicy">예시로 되돌리기</button>
        </div>
        <p class="section-foot">16학점 확대안이 공포되고 학칙이 바뀌면, 코드 수정 없이 여기서 상한만 바꾸면 돼요.</p>
      </div>

      <ul v-else class="group">
        <li v-for="(l, i) in state.auditLog" :key="i" class="row"><span class="row-main"><span class="row-title">{{ l.action }}</span><span class="row-sub">{{ l.target }} · {{ relativeTime(l.at, now) }}</span></span></li>
        <li v-if="!state.auditLog.length" class="row t-sub muted">아직 기록이 없어요.</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.sub { margin-top: 2px; }
.seg-wrap { padding: 14px 0 20px; max-width: 640px; }
.tiles.wide { grid-template-columns: repeat(auto-fill, minmax(min(100%, 420px), 1fr)); align-items: start; }
.section-head h2 { font-size: var(--t-title3); font-weight: 600; }
.item { gap: 12px; }
.brief-form, .policy { display: grid; gap: 14px; max-width: 760px; }
.inputs .row { gap: 12px; }
.inputs .row-title { flex: 1; }
.inputs input, .inputs select { min-height: 36px; padding: 6px 10px; border: 0; border-radius: 8px; background: var(--fill); font-size: var(--t-body); }
.inputs > .row > input, .inputs > .row > select { width: 55%; }
.pair { display: flex; gap: 8px; width: 55%; }
.pair input { flex: 1; min-width: 0; }
.req { font-size: var(--t-cap); color: var(--red); font-weight: 600; margin-left: 4px; }
.err { display: flex; gap: 6px; align-items: center; color: var(--red); }
.brief-form > .btn { justify-self: start; }
.code {
  width: 100%; padding: 14px 16px; border: 0; border-radius: var(--radius);
  background: var(--bg-raised); font-family: ui-monospace, "SF Mono", Menlo, monospace; font-size: var(--t-foot); line-height: 1.5;
}
.errs { display: grid; gap: 4px; padding: 12px 16px; border-radius: var(--radius); background: var(--tag-gone-bg); color: var(--tag-gone); font-size: var(--t-sub); }
.actions { display: flex; gap: 8px; flex-wrap: wrap; }
</style>

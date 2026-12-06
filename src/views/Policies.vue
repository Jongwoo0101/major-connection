<script setup>
// 학업제도 (명세 Module 3, P1) — 할 일 체크리스트 · 제도 · 계산기 · 우리 학교 · 특기·자격
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import NavBar from '../components/NavBar.vue'
import Icon from '../components/Icon.vue'
import Segmented from '../components/Segmented.vue'
import Sheet from '../components/Sheet.vue'
import SimEnlist from '../components/sim/SimEnlist.vue'
import SimElearning from '../components/sim/SimElearning.vue'
import SimEarly from '../components/sim/SimEarly.vue'
import ZeroBadge from '../components/sim/ZeroBadge.vue'
import {
  STAGES, LINKS, programs, programById, checklist, stageOfLifecycle, searchSpecialties, RECORD_REQUEST_TEXT,
} from '../data/policies'
import { state, lifecycle, LIFECYCLE_LABEL, toggleCheck, policyProfile } from '../store'
import { showToast } from '../utils/ui'

const route = useRoute()
const router = useRouter()
const TABS = [
  { value: 'list', label: '할 일' },
  { value: 'programs', label: '제도' },
  { value: 'calc', label: '계산기' },
  { value: 'school', label: '우리 학교' },
  { value: 'specialty', label: '특기·자격' },
]
const tab = computed({
  get: () => (TABS.some((t) => t.value === route.query.tab) ? route.query.tab : 'list'),
  set: (v) => router.replace({ query: { tab: v } }),
})

/* 할 일 */
const myStage = computed(() => stageOfLifecycle(lifecycle.value))
const stages = computed(() => {
  const order = [myStage.value, ...STAGES.map((s) => s.id).filter((id) => id !== myStage.value)]
  return order.map((id) => {
    const s = STAGES.find((x) => x.id === id)
    const items = checklist.filter((c) => c.stage === id)
    return { ...s, items, done: items.filter((c) => state.checklist[c.id]).length }
  })
})
const openStage = ref(null)
const isOpen = (id) => (openStage.value ? openStage.value.includes(id) : id === myStage.value)
function toggleStage(id) {
  const cur = openStage.value || [myStage.value]
  openStage.value = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]
}

/* 제도 */
const progFilter = ref('all')
const shownPrograms = computed(() => programs.filter((p) => progFilter.value === 'all' || p.stage === progFilter.value))
const detail = ref(null)
const detailOpen = computed({ get: () => !!detail.value, set: (v) => { if (!v) detail.value = null } })
function openSim(which) {
  detail.value = null
  calc.value = which === 'early' ? 'early' : which === 'elearning' ? 'elearning' : 'enlist'
  router.replace({ query: { tab: which === 'specialty' ? 'specialty' : 'calc' } })
}

/* 계산기 */
const calc = ref('enlist')

/* 우리 학교 */
const pp = policyProfile
const yes = (b) => (b === true ? '예' : b === false ? '아니요' : '과목마다 달라요')
const LIB = { AUTO_ALLOWED: '휴학생도 자동 허용', APPLY_REQUIRED: '휴학 중 별도 신청 필요', RESTRICTED: '휴학생 제한' }
const CARRY = { FULL_BEFORE_THRESHOLD: '기준선 전 입대 시 전액 이월', FULL_BEFORE_TERM_END: '종강 전까지 전액 이월', STATUTORY_REFUND_ONLY: '이월 없음, 법정 반환만' }

/* 특기·자격 — 검색어는 이 컴포넌트 메모리에만 */
const q = ref('')
const results = computed(() => searchSpecialties(q.value))
async function copyRequest() {
  try { await navigator.clipboard.writeText(RECORD_REQUEST_TEXT); showToast('요청 문구를 복사했어요') }
  catch { showToast('복사하지 못했어요. 길게 눌러 복사해 주세요') }
}
</script>

<template>
  <div>
    <NavBar title="학업제도">
      <template #under>
        <p class="t-sub muted sub">군대에서도 이어서 공부할 수 있는 제도와 놓치면 안 되는 행정. 지금 단계: <strong class="accent">{{ LIFECYCLE_LABEL[lifecycle] }}</strong></p>
        <div class="seg-wrap">
          <Segmented v-model="tab" :options="TABS" label="학업제도 보기" />
        </div>
      </template>
    </NavBar>

    <div class="page">
      <!-- 할 일 체크리스트 -->
      <div v-if="tab === 'list'" class="stage-grid">
        <section v-for="s in stages" :key="s.id" class="stage" :class="{ current: s.id === myStage }" :aria-labelledby="`st-${s.id}`">
          <button type="button" class="stage-head" :aria-expanded="isOpen(s.id)" @click="toggleStage(s.id)">
            <span class="row-main">
              <span :id="`st-${s.id}`" class="t-headline">{{ s.label }} <span v-if="s.id === myStage" class="tag tag-accent">지금</span></span>
              <span class="t-foot muted num">{{ s.done }} / {{ s.items.length }} 완료</span>
            </span>
            <span class="ring" :style="{ '--p': s.items.length ? s.done / s.items.length : 0 }" aria-hidden="true" />
            <Icon class="chev rot" :class="{ open: isOpen(s.id) }" name="chevron-down" :size="18" :weight="2.4" />
          </button>
          <ul v-show="isOpen(s.id)" class="group items">
            <li v-for="c in s.items" :key="c.id" class="row item">
              <button
                type="button" class="check" :class="{ on: state.checklist[c.id] }"
                :aria-pressed="!!state.checklist[c.id]" :aria-label="`${c.title} 완료`" @click="toggleCheck(c.id)"
              ><Icon v-if="state.checklist[c.id]" name="check" :size="15" :weight="3" /></button>
              <span class="row-main">
                <span class="row-title" :class="{ struck: state.checklist[c.id] }">{{ c.title }} <span v-if="c.critical" class="tag tag-gone">놓치면 큰일</span></span>
                <span v-if="c.note" class="row-sub">{{ c.note }}</span>
                <span class="item-links">
                  <a v-if="c.link" :href="LINKS[c.link].url" target="_blank" rel="noopener" class="t-foot">{{ LINKS[c.link].label }} <Icon name="external" :size="12" :weight="2.2" /></a>
                  <button v-if="c.simulator" type="button" class="t-foot linkish" @click="openSim(c.simulator)">계산기 열기</button>
                  <button v-if="c.program" type="button" class="t-foot linkish" @click="detail = programById[c.program]">제도 설명</button>
                </span>
              </span>
            </li>
          </ul>
        </section>
      </div>

      <!-- 제도 -->
      <div v-else-if="tab === 'programs'">
        <div class="chips" role="radiogroup" aria-label="단계">
          <button v-for="c in [{ id: 'all', label: '전체' }, ...STAGES]" :key="c.id" type="button" role="radio" class="chip" :class="{ on: progFilter === c.id }" :aria-checked="progFilter === c.id" @click="progFilter = c.id">{{ c.label }}</button>
        </div>
        <div class="tiles programs">
          <button v-for="p in shownPrograms" :key="p.id" type="button" class="tile prog" @click="detail = p">
            <span class="prog-top">
              <span class="tag">{{ STAGES.find(s => s.id === p.stage).label }}</span>
              <span class="t-cap muted">{{ p.axis }}</span>
            </span>
            <span class="t-headline">{{ p.title }}</span>
            <span class="t-sub muted clamp">{{ p.summary }}</span>
            <span class="t-cap muted org">{{ p.org }}</span>
          </button>
        </div>
      </div>

      <!-- 계산기 -->
      <div v-else-if="tab === 'calc'" class="calc">
        <div class="calc-seg">
          <Segmented v-model="calc" :options="[{ value: 'enlist', label: '입대 성적·등록금' }, { value: 'elearning', label: 'e러닝·e북 비용' }, { value: 'early', label: '조기복학' }]" label="계산기" />
        </div>
        <SimEnlist v-if="calc === 'enlist'" />
        <SimElearning v-else-if="calc === 'elearning'" />
        <SimEarly v-else />
      </div>

      <!-- 우리 학교 -->
      <div v-else-if="tab === 'school'" class="school">
        <header class="school-head">
          <h2 class="t-title2">{{ pp.universityName }}</h2>
          <p class="t-sub muted">{{ pp.lastVerifiedAt }} 확인 <span v-if="pp.universityId.includes('example')" class="tag tag-change">예시 값</span></p>
        </header>
        <div class="tiles">
          <section class="group">
            <h3 class="g-title">군 e-러닝</h3>
            <dl class="dl">
              <div class="row"><dt>참여</dt><dd>{{ yes(pp.militaryElearning.participates) }}</dd></div>
              <div class="row"><dt>수강</dt><dd>{{ pp.militaryElearning.lmsName }}</dd></div>
              <div class="row"><dt>학점당 수강료</dt><dd class="num">{{ pp.militaryElearning.tuitionPerCreditKrw.toLocaleString('ko-KR') }}원</dd></div>
              <div class="row"><dt>상한</dt><dd class="num">학기 {{ pp.militaryElearning.semesterCreditCap }} · 총 {{ pp.militaryElearning.totalServiceCreditCap }}학점</dd></div>
              <div class="row"><dt>평점 산입</dt><dd>{{ yes(pp.militaryElearning.countsInGpa) }}</dd></div>
              <div class="row"><dt>전공 과목</dt><dd>{{ pp.militaryElearning.hasMajorCourses ? '있음' : '없음 (교양 위주)' }}</dd></div>
              <div class="row"><dt>입대 전 과목 재수강</dt><dd>{{ pp.militaryElearning.retakeGeneralCourseAllowed ? '가능' : '불가' }}</dd></div>
              <div class="row"><dt>복학 후 인정 신청</dt><dd>{{ pp.militaryElearning.postReturnApplyRequired ? '필요' : '자동 등재' }}</dd></div>
            </dl>
            <p class="g-foot t-foot">{{ pp.militaryElearning.dischargeCutoffRule }}. {{ pp.militaryElearning.examRiskWarning }}</p>
            <p class="g-foot t-foot"><span class="tag tag-change">확정 전</span> 학기 8·연 16학점 확대안 입법예고 중</p>
          </section>
          <section class="group">
            <h3 class="g-title">휴학·성적</h3>
            <dl class="dl">
              <div class="row"><dt>학기 중 입대 기준선</dt><dd>수업일수 {{ pp.leaveAndGradeRules.enlistmentGradeThreshold }}선</dd></div>
              <div class="row"><dt>등록금</dt><dd>{{ CARRY[pp.leaveAndGradeRules.tuitionCarryoverRule] }}</dd></div>
              <div class="row"><dt>귀가조치 신고</dt><dd class="num">{{ pp.leaveAndGradeRules.returnHomeReportDays }}일 이내</dd></div>
              <div class="row"><dt>일반→군휴학 전환 학기</dt><dd>{{ pp.leaveAndGradeRules.generalToMilitaryNonCounted ? '일반휴학에서 빼 줌' : '일반휴학에 포함' }}</dd></div>
            </dl>
          </section>
          <section class="group">
            <h3 class="g-title">다른 학점 경로</h3>
            <dl class="dl">
              <div class="row"><dt>군 교육훈련 학점</dt><dd>{{ yes(pp.otherCreditPaths.militaryTrainingCreditAllowed) }}{{ pp.otherCreditPaths.militaryTrainingCanBeMajor ? ' · 전공 가능' : '' }}</dd></div>
              <div class="row"><dt>군 복무경험 학점</dt><dd>{{ yes(pp.otherCreditPaths.militaryExperienceCreditAllowed) }}{{ pp.otherCreditPaths.militaryExperienceFirstReturnOnly ? ' · 첫 복학 학기만' : '' }}</dd></div>
              <div class="row"><dt>휴학 중 K-MOOC 학점</dt><dd>{{ pp.otherCreditPaths.kmoocLeaveCreditAllowed ? '인정' : '불인정 (복습용으로)' }}</dd></div>
              <div class="row"><dt>복학 전 계절학기</dt><dd>{{ pp.otherCreditPaths.seasonalTermPreReturnAllowed ? '가능' : '불가' }}</dd></div>
              <div class="row"><dt>도서관 원격접속</dt><dd>{{ LIB[pp.libraryOffCampusForLeaveStudents] }}</dd></div>
            </dl>
          </section>
          <section class="group">
            <h3 class="g-title">공식 링크</h3>
            <a :href="pp.officialHubUrls.academicAffairs" target="_blank" rel="noopener" class="row"><span class="row-main row-title">학사 공지</span><Icon class="chev" name="external" :size="16" :weight="2" /></a>
            <a :href="pp.officialHubUrls.militaryElearningNotice" target="_blank" rel="noopener" class="row"><span class="row-main row-title">군 원격수업 안내</span><Icon class="chev" name="external" :size="16" :weight="2" /></a>
            <a :href="pp.officialHubUrls.libraryOffCampusAccess" target="_blank" rel="noopener" class="row"><span class="row-main row-title">도서관 교외접속</span><Icon class="chev" name="external" :size="16" :weight="2" /></a>
            <a v-if="pp.officialHubUrls.ctlTutoring" :href="pp.officialHubUrls.ctlTutoring" target="_blank" rel="noopener" class="row"><span class="row-main row-title">복학생 튜터링 (CTL)</span><Icon class="chev" name="external" :size="16" :weight="2" /></a>
          </section>
        </div>
        <p class="section-foot">운영팀이 학칙을 확인해 입력해요. 지금 값은 형식을 보여 주는 예시예요.</p>
      </div>

      <!-- 특기·자격 -->
      <div v-else class="spec">
        <ZeroBadge />
        <div class="group search">
          <Icon name="search" :size="20" :weight="2" />
          <label for="spq" class="sr-only">특기 키워드</label>
          <input id="spq" v-model="q" class="field" type="search" placeholder="특기 키워드 (예: 통신, 정비, 의무)" autocomplete="off">
        </div>
        <div v-if="results.length" class="tiles">
          <article v-for="r in results" :key="r.id" class="tile spec-card">
            <p class="t-cap muted">{{ r.branch }}</p>
            <h3 class="t-headline">{{ r.name }}</h3>
            <dl class="dl compact">
              <div class="row"><dt>병과학교</dt><dd>{{ r.school }}</dd></div>
              <div class="row"><dt>Q-Net 직무분야</dt><dd>{{ r.qnet.join(', ') }}</dd></div>
            </dl>
            <ul class="list">
              <li>학점은행에서 내 과정이 평가인정 과정인지 조회하세요.</li>
              <li>여러 과목에 매핑되면 1과목만 고를 수 있고, 나중에 바꿀 수 없어요.</li>
              <li>주특기 복무기간은 산업기사·기사 응시 경력으로 인정될 수 있어요.</li>
            </ul>
          </article>
        </div>
        <p v-else-if="q" class="t-sub muted pad">맞는 특기를 찾지 못했어요. 다른 낱말로 찾아보세요.</p>
        <section class="group req">
          <p class="t-headline">병적증명서 발급 때 이렇게 요청하세요</p>
          <p class="t-sub quote">“{{ RECORD_REQUEST_TEXT }}”</p>
          <button type="button" class="btn btn-tinted btn-block" @click="copyRequest"><Icon name="copy" :size="18" :weight="2" /> 문구 복사</button>
        </section>
        <div class="tiles links">
          <a :href="LINKS.cb.url" target="_blank" rel="noopener" class="tile link-tile"><span class="t-headline">학점은행제</span><span class="t-foot muted">군 교육훈련 학점 조회</span><Icon name="external" :size="16" :weight="2" /></a>
          <a :href="LINKS.qnet.url" target="_blank" rel="noopener" class="tile link-tile"><span class="t-headline">Q-Net</span><span class="t-foot muted">경력 인정 자가진단</span><Icon name="external" :size="16" :weight="2" /></a>
        </div>
        <p class="section-foot">특기 매핑은 팀이 만든 예시예요. 공식 자가진단으로 꼭 확인하세요.</p>
      </div>

      <p class="disclaimer">비공식 안내 서비스예요. 최종 학사·졸업요건은 소속 학과사무실과 공식 공지에서 확인하세요. 내용은 2026년 12월 기준 팀 조사예요.</p>
    </div>

    <Sheet v-model:open="detailOpen" :title="detail?.title || ''" cancel-label="닫기">
      <div v-if="detail" class="detail">
        <p class="t-cap muted">{{ detail.org }} · {{ STAGES.find(s => s.id === detail.stage).label }}</p>
        <p class="t-body">{{ detail.summary }}</p>
        <section>
          <h3 class="t-foot label">핵심</h3>
          <ul class="group"><li v-for="x in detail.points" :key="x" class="row t-sub">{{ x }}</li></ul>
        </section>
        <section>
          <h3 class="t-foot label">주의</h3>
          <ul class="group warn-list"><li v-for="x in detail.cautions" :key="x" class="row t-sub"><Icon name="info" :size="16" :weight="2.2" /> {{ x }}</li></ul>
        </section>
        <div class="detail-actions">
          <button v-if="detail.simulator" type="button" class="btn btn-filled btn-block" @click="openSim(detail.simulator)">
            {{ detail.simulator === 'specialty' ? '특기·자격 조회 열기' : '계산기 열기' }}
          </button>
          <a v-for="l in detail.links" :key="l" :href="LINKS[l].url" target="_blank" rel="noopener" class="btn btn-tinted btn-block">{{ LINKS[l].label }} <Icon name="external" :size="16" :weight="2" /></a>
        </div>
        <p class="t-foot muted">비공식 요약이에요. 학칙은 대학마다 다르니 공식 공지를 확인하세요.</p>
      </div>
    </Sheet>
  </div>
</template>

<style scoped>
.sub { margin-top: 2px; }
.seg-wrap { padding: 14px 0 20px; max-width: 620px; }

.stage-grid { display: grid; gap: 16px; }
@media (min-width: 1100px) { .stage-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start; } }
@media (min-width: 1500px) { .stage-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
.stage-head {
  width: 100%; display: flex; align-items: center; gap: 12px;
  padding: 12px 16px; border-radius: var(--radius);
  background: var(--bg-raised); text-align: left;
}
.current .stage-head { box-shadow: inset 0 0 0 2px var(--accent); }
.stage-head .row-main { display: grid; gap: 2px; }
.ring {
  flex: none; width: 28px; height: 28px; border-radius: 50%;
  background: conic-gradient(var(--accent) calc(var(--p) * 360deg), var(--fill-strong) 0);
  -webkit-mask: radial-gradient(circle, transparent 9px, #000 10px);
  mask: radial-gradient(circle, transparent 9px, #000 10px);
}
.rot { transition: transform 0.25s var(--ease); }
.rot.open { transform: rotate(180deg); }
.items { margin-top: 8px; }
.item { align-items: flex-start; padding: 6px 16px 12px 6px; gap: 4px; --sep-inset: 50px; }
.check { position: relative; flex: none; width: 44px; height: 44px; display: grid; place-items: center; color: var(--accent-on); }
.check::before { content: ""; position: absolute; width: 24px; height: 24px; border-radius: 50%; border: 1.5px solid var(--separator-strong); }
.check.on::before { background: var(--accent); border-color: var(--accent); }
.check svg { position: relative; }
.item .row-main { padding-top: 10px; }
.item .row-title .tag { margin-left: 4px; vertical-align: 2px; }
.struck { color: var(--label-2); text-decoration: line-through; text-decoration-color: var(--separator-strong); }
.item-links { display: flex; flex-wrap: wrap; gap: 4px 14px; margin-top: 6px; }
.item-links a, .linkish { display: inline-flex; align-items: center; gap: 2px; min-height: 28px; color: var(--accent); }

.chips { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px; }
.chip { min-height: 36px; padding: 0 14px; border-radius: 18px; background: var(--bg-raised); border: 0.5px solid var(--separator); font-size: var(--t-sub); }
.chip.on { background: var(--accent); color: var(--accent-on); border-color: transparent; font-weight: 600; }
.prog { display: grid; gap: 6px; text-align: left; align-content: start; color: var(--label); min-height: 170px; }
.prog:hover { background: color-mix(in srgb, var(--bg-raised) 92%, var(--label)); }
.prog-top { display: flex; justify-content: space-between; align-items: center; }
.clamp { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.org { margin-top: auto; }

.calc-seg { max-width: 560px; margin-bottom: 16px; }

.school-head { margin-bottom: 16px; display: grid; gap: 4px; }
.school .tiles { grid-template-columns: repeat(auto-fill, minmax(min(100%, 360px), 1fr)); align-items: start; }
.g-title { padding: 14px 16px 6px; font-size: var(--t-headline, 1.0625rem); font-weight: 600; }
.dl { margin: 0; }
.dl .row { justify-content: space-between; gap: 16px; }
.dl dt { color: var(--label-2); font-size: var(--t-sub); flex: none; }
.dl dd { margin: 0; text-align: right; font-size: var(--t-sub); font-weight: 500; }
.g-foot { padding: 4px 16px 12px; color: var(--label-2); }

.spec { display: grid; gap: 16px; }
.search { display: flex; align-items: center; padding-left: 14px; color: var(--label-2); }
.search .field { padding-left: 10px; color: var(--label); }
.spec-card { display: grid; gap: 8px; align-content: start; }
.dl.compact .row { padding: 6px 0; min-height: 0; }
.dl.compact .row::before { left: 0; }
.list { display: grid; gap: 6px; }
.list li { position: relative; padding-left: 14px; font-size: var(--t-sub); color: var(--label-2); }
.list li::before { content: ""; position: absolute; left: 2px; top: 0.6em; width: 5px; height: 5px; border-radius: 50%; background: var(--accent); }
.pad { padding: 8px 4px; }
.req { padding: 16px; display: grid; gap: 10px; }
.quote { padding: 12px 14px; border-radius: var(--radius); background: var(--fill); }
.link-tile { display: grid; gap: 2px; color: var(--label); position: relative; }
.link-tile svg { position: absolute; top: 16px; right: 16px; color: var(--label-2); }

.detail { display: grid; gap: 16px; padding-top: 4px; }
.detail .label { font-weight: 600; color: var(--label-2); padding: 0 4px 6px; }
.warn-list .row { align-items: flex-start; gap: 8px; }
.warn-list svg { flex: none; color: var(--tag-change); margin-top: 2px; }
.detail-actions { display: grid; gap: 8px; }
</style>

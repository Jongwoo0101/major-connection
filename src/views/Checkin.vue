<script setup>
// 화면 1. 연결 체크인 (가입, 5분) — 기획서 6-2
// 받는 것: 학과, 마지막으로 마친 학기, 수강한 전공과목, 복학 목표 학기, 알림 방법 (+ 웹메일 인증)
// 받지 않는 것: 부대명, 보직, 입대일·전역일의 정확한 날짜, 성적
import { reactive, ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import NavBar from '../components/NavBar.vue'
import Icon from '../components/Icon.vue'
import Segmented from '../components/Segmented.vue'
import Toggle from '../components/Toggle.vue'
import { departments, coursesUpTo, SCHOOL_DOMAIN } from '../data/curriculum'
import { cohortMembers } from '../data/people'
import { state, saveProfile } from '../store'
import {
  semIndex, fromIndex, semesterOf, semLabelLong, nextPosition, positionLabel,
} from '../utils/semester'
import { showToast } from '../utils/ui'

const route = useRoute()
const router = useRouter()
const editing = computed(() => !!route.query.edit && !!state.profile)

const DEMO_CODE = '246810'
const thisYear = new Date().getFullYear()

const p = state.profile
const f = reactive(editing.value && p ? {
  dept: p.dept,
  lastDone: { ...p.lastDone },
  taken: [...p.taken],
  returnIdx: semIndex(p.returnSem),
  notify: p.notify,
  emailId: p.email.split('@')[0],
  code: '', codeSent: true, verified: true,
  nickname: p.nickname,
  agreePrivacy: true, agreeRules: true, relayOptIn: p.relayOptIn,
  admissionYear: p.admissionYear || p.lastDone.year - 1,
  stage: p.stage || 'IN_SERVICE',
  optInDeadlines: !!p.optInDeadlines,
} : {
  dept: 'cse',
  lastDone: { year: thisYear - 1, term: 2, grade: 1 },
  taken: [],
  returnIdx: null,
  notify: 'email',
  emailId: '', code: '', codeSent: false, verified: false,
  nickname: '이음' + (10 + Math.floor(Math.random() * 89)),
  agreePrivacy: false, agreeRules: false, relayOptIn: true,
  admissionYear: thisYear - 2,
  stage: 'IN_SERVICE',
  optInDeadlines: true,
})

const steps = [
  { key: 'dept', title: '어느 학과인가요?', sub: '지금은 파일럿 학과 1곳만 열려 있어요.' },
  { key: 'lastDone', title: '마지막으로 마친 학기는요?', sub: '복학하면 이어서 들을 학기를 찾는 데 써요.' },
  { key: 'taken', title: '들었던 전공과목을 골라 주세요', sub: '교육과정표에서 가져왔어요. 듣지 않은 과목만 빼 주세요.' },
  { key: 'returnSem', title: '언제 복학할 계획인가요?', sub: '같은 학기에 복학하는 사람들과 한 방에 묶여요. 나중에 바꿀 수 있어요.' },
  { key: 'stage', title: '지금은 어떤 상태예요?', sub: '단계에 맞는 할 일을 먼저 보여 줘요. 입대일·전역일은 묻지 않아요.' },
  { key: 'contact', title: '소식은 어디로 받을까요?', sub: '복무 중에는 학기마다 한 번, 바뀐 것만 보내요.' },
  { key: 'agree', title: '마지막으로 확인해 주세요', sub: '' },
]
const step = ref(0)
const done = ref(false)
const cur = computed(() => steps[step.value])

/* 마친 학기 → 수강 과목 후보, 복학 학기 후보 */
const position = computed(() => ({ grade: f.lastDone.grade, term: f.lastDone.term }))
const candidates = computed(() => coursesUpTo(position.value))
const candidateGroups = computed(() => {
  const g = {}
  for (const c of candidates.value) (g[`${c.grade}-${c.term}`] ||= { label: positionLabel(c), items: [] }).items.push(c)
  return Object.values(g)
})
watch(() => [f.lastDone.grade, f.lastDone.term], () => {
  if (!editing.value || f.taken.length === 0) f.taken = candidates.value.map((c) => c.id)
  else f.taken = f.taken.filter((id) => candidates.value.some((c) => c.id === id))
}, { immediate: !editing.value })

const nextPos = computed(() => nextPosition(position.value))
const returnOptions = computed(() => {
  const start = Math.max(
    semIndex({ year: f.lastDone.year, term: f.lastDone.term }) + 1,
    semIndex(semesterOf(new Date())) + 1,
  )
  const out = []
  for (let i = start; out.length < 4; i++) {
    const s = fromIndex(i)
    if (s.term === nextPos.value.term) out.push({ idx: i, label: semLabelLong(s) })
  }
  return out
})
watch(returnOptions, (opts) => {
  if (!opts.some((o) => o.idx === f.returnIdx)) f.returnIdx = opts[0]?.idx ?? null
}, { immediate: true })

/* 웹메일 인증 */
const emailValid = computed(() => /^[a-z0-9._-]{3,}$/i.test(f.emailId))
const emailError = computed(() => (f.emailId && !emailValid.value ? '영문, 숫자, 점(.), 밑줄(_)로 3자 이상 입력해 주세요.' : ''))
function sendCode() {
  if (!emailValid.value) return
  f.codeSent = true
  f.code = ''
  showToast('인증번호를 보냈어요')
}
watch(() => f.code, (v) => { if (v === DEMO_CODE) f.verified = true })
watch(() => f.emailId, () => { if (!editing.value) { f.verified = false; f.codeSent = false } })
const codeError = computed(() => (f.code.length === 6 && f.code !== DEMO_CODE ? '인증번호가 맞지 않아요. 다시 확인해 주세요.' : ''))

const nickValid = computed(() => /^[가-힣a-zA-Z0-9]{2,8}$/.test(f.nickname))
const nickError = computed(() => (f.nickname && !nickValid.value ? '한글, 영문, 숫자로 2~8자예요. 실명은 쓰지 않는 걸 권해요.' : ''))

const canNext = computed(() => {
  switch (cur.value.key) {
    case 'dept': return !!f.dept
    case 'lastDone': return true
    case 'taken': return true
    case 'returnSem': return f.returnIdx !== null
    case 'stage': return !!f.stage
    case 'contact': return f.verified && nickValid.value
    case 'agree': return f.agreePrivacy && f.agreeRules
    default: return false
  }
})

function next() {
  if (!canNext.value) return
  if (step.value < steps.length - 1) { step.value++; window.scrollTo(0, 0); return }
  saveProfile({
    dept: f.dept,
    lastDone: { ...f.lastDone },
    taken: [...f.taken],
    returnSem: fromIndex(f.returnIdx),
    notify: f.notify,
    email: `${f.emailId}@${SCHOOL_DOMAIN}`,
    nickname: f.nickname,
    relayOptIn: f.relayOptIn,
    admissionYear: f.admissionYear,
    stage: f.stage,
    optInDeadlines: f.optInDeadlines,
    agreedAt: new Date().toISOString(),
  })
  if (editing.value) { showToast('체크인 정보를 고쳤어요'); router.replace({ name: 'me' }) }
  else { done.value = true; window.scrollTo(0, 0) }
}
function back() {
  if (step.value > 0) step.value--
  else router.replace(editing.value ? { name: 'me' } : { name: 'welcome' })
}
function toggleTaken(id) {
  const i = f.taken.indexOf(id)
  if (i >= 0) f.taken.splice(i, 1); else f.taken.push(id)
}

const STAGE_OPTIONS = [
  { value: 'PRE_ENLISTMENT', label: '입대 예정', sub: '휴학 전환, 학기 중 입대 성적인정부터 챙겨요' },
  { value: 'IN_SERVICE', label: '복무 중', sub: '학기마다 바뀐 것과 군에서 할 수 있는 공부를 알려 줘요' },
  { value: 'PRE_RETURN_4W', label: '전역했어요 · 복학 준비 중', sub: '4주 복습과 복학 행정을 먼저 보여 줘요' },
]
const yearOptions = [thisYear - 3, thisYear - 2, thisYear - 1, thisYear].map((y) => ({ value: y, label: `${y}` }))
const cohortLabel = computed(() => f.returnIdx !== null ? `${semLabelLong(fromIndex(f.returnIdx))} 복학 예정` : '')
</script>

<template>
  <!-- 완료 -->
  <div v-if="done" class="done">
    <div class="done-inner">
      <span class="done-check" aria-hidden="true"><Icon name="check" :size="40" :weight="3" /></span>
      <h1 class="t-title1">연결해 두었어요</h1>
      <p class="t-body muted">
        <strong class="accent">{{ cohortLabel }}</strong> 기수방에 들어갔어요.
        같은 학기에 복학하는 {{ cohortMembers.length }}명이 먼저 와 있어요.
      </p>
      <ul class="done-list t-sub">
        <li><Icon name="doc" :size="20" /> 학기마다 바뀐 것을 한 장으로 보내요</li>
        <li><Icon name="book" :size="20" /> 개강 4주 전부터 복습 카드를 주 단위로 보여 줘요</li>
        <li><Icon name="people" :size="20" /> 막히면 그 과목을 먼저 들은 선배에게 물어보세요</li>
      </ul>
    </div>
    <RouterLink :to="{ name: 'home' }" class="btn btn-filled btn-block">시작하기</RouterLink>
  </div>

  <div v-else class="checkin">
    <NavBar :title="editing ? '체크인 정보 고치기' : '연결 체크인'" :large="false">
      <template #leading>
        <button type="button" class="btn-plain back" @click="back">
          <Icon name="chevron-left" :size="24" :weight="2.4" />
          <span>{{ step === 0 ? (editing ? '취소' : '처음으로') : '이전' }}</span>
        </button>
      </template>
      <template #trailing>
        <span class="t-foot muted num step-count">{{ step + 1 }} / {{ steps.length }}</span>
      </template>
    </NavBar>
    <div class="progress" role="progressbar" :aria-valuenow="step + 1" aria-valuemin="1" :aria-valuemax="steps.length" :aria-label="`${steps.length}단계 중 ${step + 1}단계`">
      <span :style="{ width: `${((step + 1) / steps.length) * 100}%` }" />
    </div>

    <form class="page body" @submit.prevent="next">
      <header class="q">
        <h2 class="t-title1">{{ cur.title }}</h2>
        <p v-if="cur.sub" class="t-callout muted">{{ cur.sub }}</p>
      </header>

      <!-- 1. 학과 -->
      <fieldset v-if="cur.key === 'dept'" class="group fs">
        <legend class="sr-only">학과</legend>
        <label v-for="d in departments" :key="d.id" class="row" :aria-disabled="!d.open || undefined">
          <input v-model="f.dept" class="sr-only" type="radio" name="dept" :value="d.id" :disabled="!d.open">
          <span class="row-main">
            <span class="row-title">{{ d.name }}</span>
            <span v-if="!d.open" class="row-sub">준비 중</span>
          </span>
          <Icon v-if="f.dept === d.id" class="accent" name="check" :size="22" :weight="2.4" />
        </label>
      </fieldset>

      <!-- 2. 마지막으로 마친 학기 -->
      <div v-else-if="cur.key === 'lastDone'" class="stack">
        <div>
          <p class="caption-up" id="l-year">연도</p>
          <Segmented v-model="f.lastDone.year" :options="yearOptions" label="연도" />
        </div>
        <div>
          <p class="caption-up">입학년도 (교육과정표를 고르는 데 써요)</p>
          <Segmented v-model="f.admissionYear" :options="[thisYear - 4, thisYear - 3, thisYear - 2, thisYear - 1].map(y => ({ value: y, label: `${String(y).slice(2)}학번` }))" label="입학년도" />
        </div>
        <div>
          <p class="caption-up">학기</p>
          <Segmented v-model="f.lastDone.term" :options="[{ value: 1, label: '1학기' }, { value: 2, label: '2학기' }]" label="학기" />
        </div>
        <div>
          <p class="caption-up">그때 학년</p>
          <Segmented v-model="f.lastDone.grade" :options="[1, 2, 3, 4].map(g => ({ value: g, label: `${g}학년` }))" label="학년" />
        </div>
        <p class="summary t-callout">
          <strong>{{ f.lastDone.year }}년 {{ f.lastDone.term }}학기</strong>에
          <strong>{{ positionLabel(position) }}</strong>까지 마쳤어요.
          복학하면 <strong class="accent">{{ positionLabel(nextPos) }}</strong>부터 이어서 들어요.
        </p>
      </div>

      <!-- 3. 수강한 전공과목 -->
      <div v-else-if="cur.key === 'taken'" class="stack">
        <div v-for="g in candidateGroups" :key="g.label">
          <p class="caption-up">{{ g.label }}</p>
          <div class="group">
            <label v-for="c in g.items" :key="c.id" class="row" style="--sep-inset: 54px">
              <input class="sr-only" type="checkbox" :checked="f.taken.includes(c.id)" @change="toggleTaken(c.id)">
              <span class="cbox" :class="{ on: f.taken.includes(c.id) }" aria-hidden="true">
                <Icon v-if="f.taken.includes(c.id)" name="check" :size="16" :weight="3" />
              </span>
              <span class="row-main row-title">{{ c.name }}</span>
              <span class="t-foot muted">{{ c.required ? '전공필수' : '전공선택' }}</span>
            </label>
          </div>
        </div>
        <p class="section-foot">성적은 받지 않아요. 들었는지 여부만 봐요.</p>
      </div>

      <!-- 4. 복학 목표 학기 -->
      <div v-else-if="cur.key === 'returnSem'">
        <fieldset class="group fs">
          <legend class="sr-only">복학 목표 학기</legend>
          <label v-for="o in returnOptions" :key="o.idx" class="row">
            <input v-model="f.returnIdx" class="sr-only" type="radio" name="ret" :value="o.idx">
            <span class="row-main">
              <span class="row-title">{{ o.label }}</span>
              <span class="row-sub">{{ positionLabel(nextPos) }}로 복학</span>
            </span>
            <Icon v-if="f.returnIdx === o.idx" class="accent" name="check" :size="22" :weight="2.4" />
          </label>
        </fieldset>
        <p class="section-foot">{{ positionLabel(nextPos) }} 과목은 {{ nextPos.term }}학기에 열려서, {{ nextPos.term }}학기만 보여요. 전역 날짜는 묻지 않아요.</p>
      </div>

      <!-- 지금 상태 (생애주기) -->
      <fieldset v-else-if="cur.key === 'stage'" class="group fs">
        <legend class="sr-only">지금 상태</legend>
        <label v-for="o in STAGE_OPTIONS" :key="o.value" class="row">
          <input v-model="f.stage" class="sr-only" type="radio" name="stage" :value="o.value">
          <span class="row-main">
            <span class="row-title">{{ o.label }}</span>
            <span class="row-sub">{{ o.sub }}</span>
          </span>
          <Icon v-if="f.stage === o.value" class="accent" name="check" :size="22" :weight="2.4" />
        </label>
      </fieldset>

      <!-- 5. 알림 방법 + 웹메일 인증 + 별명 -->
      <div v-else-if="cur.key === 'contact'" class="stack">
        <div>
          <p class="caption-up">알림 받을 방법</p>
          <Segmented v-model="f.notify" :options="[{ value: 'email', label: '학교 웹메일' }, { value: 'push', label: '앱 알림' }, { value: 'none', label: '받지 않기' }]" label="알림 받을 방법" />
          <div class="group opt">
            <div class="row">
              <span class="row-main"><span class="row-title">제도 마감 알림</span><span class="row-sub">2·8월 장병e음 수강신청, 11월 e북 소멸 같은 때만</span></span>
              <Toggle v-model="f.optInDeadlines" label="제도 마감 알림" />
            </div>
          </div>
        </div>

        <div>
          <p class="caption-up"><label for="email">학교 웹메일 인증</label></p>
          <div class="group">
            <div class="row email-row">
              <input
                id="email" v-model.trim="f.emailId" class="field email" type="text" inputmode="email"
                autocomplete="username" autocapitalize="off" spellcheck="false" placeholder="아이디"
                :aria-invalid="!!emailError" aria-describedby="email-hint" :disabled="f.verified && editing"
              >
              <span class="domain muted">@{{ SCHOOL_DOMAIN }}</span>
            </div>
            <div v-if="f.codeSent && !f.verified" class="row">
              <label for="code" class="sr-only">인증번호</label>
              <input
                id="code" v-model.trim="f.code" class="field" type="text" inputmode="numeric"
                autocomplete="one-time-code" maxlength="6" placeholder="인증번호 6자리" :aria-invalid="!!codeError" aria-describedby="code-hint"
              >
            </div>
          </div>
          <p v-if="emailError" id="email-hint" class="hint err">{{ emailError }}</p>
          <p v-else-if="f.verified" id="email-hint" class="hint ok"><Icon name="check" :size="16" :weight="2.6" /> 인증했어요</p>
          <p v-else-if="codeError" id="code-hint" class="hint err">{{ codeError }}</p>
          <p v-else-if="f.codeSent" id="code-hint" class="hint">메일로 받은 6자리를 입력해 주세요. (시연용 인증번호: {{ DEMO_CODE }})</p>
          <p v-else id="email-hint" class="hint">재학 중인 학생인지 확인하는 데만 써요.</p>
          <button v-if="!f.verified" type="button" class="btn btn-tinted btn-block send" :disabled="!emailValid" @click="sendCode">
            {{ f.codeSent ? '인증번호 다시 보내기' : '인증번호 보내기' }}
          </button>
        </div>

        <div>
          <p class="caption-up"><label for="nick">기수방에서 쓸 별명</label></p>
          <div class="group">
            <input id="nick" v-model.trim="f.nickname" class="field" type="text" maxlength="8" autocomplete="off" :aria-invalid="!!nickError" aria-describedby="nick-hint">
          </div>
          <p id="nick-hint" class="hint" :class="{ err: nickError }">{{ nickError || '기수방과 질문방에 이 별명으로 보여요.' }}</p>
        </div>
      </div>

      <!-- 6. 동의 -->
      <div v-else-if="cur.key === 'agree'" class="stack">
        <div class="group info">
          <div class="info-col">
            <p class="t-foot muted">받는 정보</p>
            <p class="t-sub">학과, 마친 학기, 수강 과목, 복학 목표 학기, 웹메일, 별명</p>
          </div>
          <div class="info-col">
            <p class="t-foot muted">받지 않는 정보</p>
            <p class="t-sub">부대명, 보직, 입대·전역 날짜, 성적</p>
          </div>
          <p class="t-foot muted">파일럿이 끝나면 모두 지워요.</p>
        </div>

        <div class="group">
          <label class="row" style="--sep-inset: 54px">
            <input v-model="f.agreePrivacy" class="sr-only" type="checkbox">
            <span class="cbox" :class="{ on: f.agreePrivacy }" aria-hidden="true"><Icon v-if="f.agreePrivacy" name="check" :size="16" :weight="3" /></span>
            <span class="row-main"><span class="row-title">개인정보 수집·이용 동의</span><span class="row-sub">필수 · 위 정보를 파일럿 기간에만 써요</span></span>
          </label>
          <label class="row" style="--sep-inset: 54px">
            <input v-model="f.agreeRules" class="sr-only" type="checkbox">
            <span class="cbox" :class="{ on: f.agreeRules }" aria-hidden="true"><Icon v-if="f.agreeRules" name="check" :size="16" :weight="3" /></span>
            <span class="row-main"><span class="row-title">이용 규칙 동의</span><span class="row-sub">필수 · 시험문제와 족보, 교수 평가, 부대 정보는 올리지 않아요</span></span>
          </label>
          <label class="row" style="--sep-inset: 54px">
            <input v-model="f.relayOptIn" class="sr-only" type="checkbox">
            <span class="cbox" :class="{ on: f.relayOptIn }" aria-hidden="true"><Icon v-if="f.relayOptIn" name="check" :size="16" :weight="3" /></span>
            <span class="row-main"><span class="row-title">복학 후 한 학기 답변자로 참여</span><span class="row-sub">선택 · 도움받은 만큼 다음 기수를 도와요. 질문 알림은 주 1회로 묶어 보내요</span></span>
          </label>
        </div>
      </div>

      <div class="cta">
        <button type="submit" class="btn btn-filled btn-block" :disabled="!canNext">
          {{ step === steps.length - 1 ? (editing ? '저장' : '등록 마치기') : '다음' }}
        </button>
      </div>
    </form>
  </div>
</template>

<style scoped>
.back { display: inline-flex; align-items: center; padding-left: 2px; }
.step-count { padding-right: 12px; }
.progress { height: 3px; background: var(--fill); max-width: 720px; margin: 0 auto; }
.progress span { display: block; height: 100%; background: var(--accent); border-radius: 0 2px 2px 0; transition: width 0.35s var(--spring); }
.body { padding-bottom: calc(120px + env(safe-area-inset-bottom)); }
.q { padding: 20px 4px 24px; display: grid; gap: 8px; }
.fs { border: 0; padding: 0; margin: 0; min-width: 0; }
.stack { display: grid; gap: 24px; }
.summary { padding: 16px; border-radius: var(--radius); background: var(--accent-soft); color: var(--label); }
.summary strong { font-weight: 600; }
.summary .accent { color: var(--accent-soft-label); }
.cbox {
  flex: none; width: 24px; height: 24px; border-radius: 50%;
  display: grid; place-items: center;
  border: 1.5px solid var(--separator-strong);
  color: var(--accent-on);
  transition: background-color 0.15s var(--ease), border-color 0.15s var(--ease);
}
.cbox.on { background: var(--accent); border-color: var(--accent); }
.email-row { padding: 0 16px 0 0; }
.email { padding-right: 4px; }
.domain { flex: none; font-size: var(--t-body); }
.hint { padding: 8px 16px 0; font-size: var(--t-foot); color: var(--label-2); display: flex; gap: 4px; align-items: center; }
.hint.err { color: var(--red); }
.hint.ok { color: var(--accent); font-weight: 600; }
.send { margin-top: 12px; }
.info { padding: 16px; display: grid; gap: 12px; }
.opt { margin-top: 12px; }
.info-col { display: grid; gap: 2px; }
.cta {
  position: fixed; left: 0; right: 0; bottom: 0; z-index: 20;
  padding: 12px var(--gutter) calc(16px + env(safe-area-inset-bottom));
  background: linear-gradient(to top, var(--bg) 70%, transparent);
}
.cta .btn { max-width: 680px; margin: 0 auto; display: flex; }

.done {
  min-height: 100dvh; max-width: 520px; margin: 0 auto;
  display: flex; flex-direction: column;
  padding: calc(80px + env(safe-area-inset-top)) 32px calc(24px + env(safe-area-inset-bottom));
}
.done-inner { flex: 1; display: grid; align-content: start; gap: 14px; }
.done-check {
  width: 72px; height: 72px; border-radius: 50%;
  display: grid; place-items: center;
  background: var(--accent); color: var(--accent-on);
  margin-bottom: 8px;
  animation: pop 0.5s var(--spring);
}
.done-list { margin-top: 20px; display: grid; gap: 14px; }
.done-list li { display: flex; gap: 12px; align-items: flex-start; }
.done-list svg { flex: none; color: var(--accent); margin-top: 1px; }
@keyframes pop { from { transform: scale(0.6); opacity: 0; } to { transform: scale(1); opacity: 1; } }
</style>

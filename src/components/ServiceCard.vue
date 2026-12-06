<script setup>
// 복무 진행률 — 전역까지 D-day와 진행률(%)을 실시간으로. 입대일·군종은 이 기기에만 저장한다.
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import Icon from './Icon.vue'
import Sheet from './Sheet.vue'
import { BRANCHES, branchById, dischargeDate, parseDate, toISO } from '../data/service'
import { serviceProgress } from '../data/service'
import { deviceService, saveService, clearService, now, clock } from '../store'
import { confirmDialog, showToast } from '../utils/ui'

const props = defineProps({ compact: Boolean })

/* 실시간 숫자: 0.1초마다. 동작 줄이기 설정이면 1분마다 */
const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
const live = ref(Date.now())
let t = null
onMounted(() => { t = setInterval(() => { live.value = Date.now() }, reduce ? 60000 : 100) })
onBeforeUnmount(() => clearInterval(t))

// 시연 모드의 날짜 이동을 반영
const p = computed(() => {
  if (!deviceService.value) return null
  const offset = now.value - clock.value
  return serviceProgress(deviceService.value, new Date(live.value + offset))
})

const digits = reduce ? 2 : 7
const pct = computed(() => {
  if (!p.value) return { int: '0', frac: '' }
  const v = Math.min(100, Math.max(0, p.value.percent)).toFixed(digits)
  const [i, f] = v.split('.')
  return { int: i, frac: f }
})
const fmt = (d) => `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`
const ddayLabel = computed(() => {
  const s = p.value
  if (!s) return ''
  if (s.status === 'before') return `D-${s.daysToEnlist}`
  if (s.status === 'done') return '전역'
  return s.dday === 0 ? 'D-DAY' : `D-${s.dday}`
})
const markers = computed(() => {
  const s = p.value
  if (!s?.ranks) return []
  return s.ranks.slice(1).map((r) => ({ label: r.rank, ratio: r.ratio, passed: s.ratio >= r.ratio }))
})
const srSummary = computed(() => {
  const s = p.value
  if (!s) return ''
  if (s.status === 'before') return `입대까지 ${s.daysToEnlist}일 남았어요.`
  if (s.status === 'done') return '복무를 마쳤어요.'
  return `복무 ${s.percent.toFixed(1)}퍼센트. 전역까지 ${s.dday}일, ${s.servedDays}일째 복무 중.`
})

/* 입력 시트 */
const open = ref(false)
const form = ref({ branch: 'army', enlistISO: '' })
function edit() {
  form.value = deviceService.value ? { ...deviceService.value } : { branch: 'army', enlistISO: '' }
  open.value = true
}
const preview = computed(() => {
  const d = parseDate(form.value.enlistISO)
  const b = branchById[form.value.branch]
  if (!d || !b) return null
  return { end: dischargeDate(d, b.months), months: b.months }
})
function save() {
  if (!preview.value) return
  saveService({ branch: form.value.branch, enlistISO: form.value.enlistISO })
  open.value = false
  showToast('이 기기에만 저장했어요')
}
async function remove() {
  const ok = await confirmDialog({ title: '복무 정보를 지울까요?', message: '이 기기에서 입대일과 군종이 지워져요.', confirm: '지우기', destructive: true })
  if (ok) { clearService(); open.value = false }
}
const todayISO = toISO(new Date())
defineExpose({ edit })
</script>

<template>
  <section class="svc" :class="{ empty: !p, compact }" aria-labelledby="svc-h">
    <template v-if="p">
      <header class="top">
        <h2 id="svc-h" class="eyebrow">
          {{ p.status === 'before' ? '입대까지' : p.status === 'done' ? '복무 완료' : '복무 진행률' }}
          <span class="dot" aria-hidden="true">·</span> {{ p.branch.label }}
        </h2>
        <span v-if="p.current && p.status === 'serving'" class="rank"><Icon name="rank" :size="15" :weight="2.2" /> {{ p.current.rank }}</span>
        <button type="button" class="edit" aria-label="복무 정보 고치기" @click="edit"><Icon name="pencil" :size="18" :weight="2" /></button>
      </header>

      <p class="sr-only" aria-live="off">{{ srSummary }}</p>
      <div class="big" aria-hidden="true">
        <span v-if="p.status === 'before'" class="num pct">{{ ddayLabel }}</span>
        <span v-else class="num pct">{{ pct.int }}<span v-if="pct.frac" class="frac">.{{ pct.frac }}</span><span class="unit">%</span></span>
      </div>

      <div class="bar" aria-hidden="true">
        <div class="fill" :style="{ width: `${Math.min(100, p.percent)}%` }" />
        <span v-for="m in markers" :key="m.label" class="tick" :class="{ passed: m.passed }" :style="{ left: `${m.ratio * 100}%` }" />
      </div>
      <div v-if="markers.length" class="bar-labels" aria-hidden="true">
        <span v-for="m in markers" :key="m.label" :style="{ left: `${m.ratio * 100}%` }" :class="{ passed: m.passed }">{{ m.label }}</span>
        <span class="end">전역</span>
      </div>

      <dl class="stats">
        <div>
          <dt>전역까지</dt>
          <dd class="num">{{ p.status === 'done' ? '완료' : p.status === 'before' ? `${p.totalDays}일 복무` : ddayLabel }}</dd>
        </div>
        <div>
          <dt>복무한 날</dt>
          <dd class="num">{{ p.servedDays }}<small> / {{ p.totalDays }}일</small></dd>
        </div>
        <div v-if="p.next && p.status === 'serving'">
          <dt>{{ p.next.rank }} 진급</dt>
          <dd class="num">D-{{ p.daysToNext }}</dd>
        </div>
        <div v-else>
          <dt>전역일</dt>
          <dd class="num">{{ fmt(p.end).slice(2) }}</dd>
        </div>
      </dl>

      <p class="foot">
        <span class="num">{{ fmt(p.enlist) }} → {{ fmt(p.end) }}</span>
        <span class="lock"><Icon name="lock" :size="13" :weight="2.2" /> 이 기기에만 저장</span>
      </p>
      <p v-if="p.ranks && !compact" class="note">진급일은 최저복무기간 기준 예상이에요. 진급 심사에 따라 달라질 수 있어요.</p>
    </template>

    <template v-else>
      <div class="empty-body">
        <span class="empty-icon" aria-hidden="true"><Icon name="rank" :size="26" :weight="2.2" /></span>
        <div>
          <h2 id="svc-h" class="t-title3">복무 진행률을 볼까요?</h2>
          <p class="t-sub">군종과 입대일만 넣으면 전역까지 D-day, 진행률, 진급 예정일을 계산해요. 이 기기에만 저장하고 어디로도 보내지 않아요.</p>
        </div>
      </div>
      <button type="button" class="btn btn-block on-accent" @click="edit">입대일 넣기</button>
    </template>
  </section>

  <Sheet v-model:open="open" title="복무 정보" size="medium">
    <template #action>
      <button type="button" class="btn-plain strong" :class="{ dis: !preview }" :disabled="!preview" @click="save">저장</button>
    </template>
    <form class="svc-form" @submit.prevent="save">
      <p class="caption-up">군종</p>
      <div class="chips" role="radiogroup" aria-label="군종">
        <button
          v-for="b in BRANCHES" :key="b.id" type="button" role="radio" :aria-checked="form.branch === b.id"
          class="chip" :class="{ on: form.branch === b.id }" @click="form.branch = b.id"
        >{{ b.label }} <span class="chip-sub num">{{ b.months }}개월</span></button>
      </div>
      <p class="caption-up"><label for="enlist">입대일</label></p>
      <div class="group">
        <input id="enlist" v-model="form.enlistISO" class="field" type="date" min="2023-01-01" :max="`${new Date().getFullYear() + 2}-12-31`">
      </div>
      <p v-if="preview" class="t-callout preview">
        전역 예정일은 <strong class="num">{{ fmt(preview.end) }}</strong>이에요. ({{ preview.months }}개월)
      </p>
      <p class="t-foot muted privacy">
        <Icon name="lock" :size="16" :weight="2" />
        <span>입대일과 군종은 이 기기에만 저장돼요. 체크인 정보, 친구, 커뮤니티 어디에도 보이지 않고 서버로 보내지 않아요. 부대명과 보직은 묻지 않아요.</span>
      </p>
      <p class="t-cap muted">오늘은 {{ todayISO }}이에요. 조기 전역·연장 같은 예외는 반영하지 않아요.</p>
      <button v-if="deviceService" type="button" class="btn btn-gray btn-block danger" @click="remove">복무 정보 지우기</button>
    </form>
  </Sheet>
</template>

<style scoped>
.svc {
  border-radius: 20px;
  padding: 18px 18px 16px;
  background: var(--accent);
  color: var(--accent-on);
  position: relative;
  overflow: hidden;
}
.top { display: flex; align-items: center; gap: 8px; }
.eyebrow { flex: 1; font-size: var(--t-sub); font-weight: 600; opacity: 0.92; }
.dot { opacity: 0.6; }
.rank {
  display: inline-flex; align-items: center; gap: 4px;
  height: 28px; padding: 0 10px; border-radius: 14px;
  background: color-mix(in srgb, var(--accent-on) 16%, transparent);
  font-size: var(--t-foot); font-weight: 700;
}
.edit {
  width: 36px; height: 36px; margin: -4px -6px -4px 0; border-radius: 50%;
  display: grid; place-items: center; color: inherit;
}
.edit:hover { background: color-mix(in srgb, var(--accent-on) 12%, transparent); }
.big { margin-top: 6px; line-height: 1; }
.pct {
  font-family: var(--font-display);
  font-size: clamp(2.75rem, 11vw, 4.25rem);
  font-weight: 800;
  letter-spacing: -0.035em;
  font-variant-numeric: tabular-nums;
}
.frac { font-size: 0.42em; font-weight: 600; letter-spacing: -0.01em; opacity: 0.9; }
.unit { font-size: 0.5em; font-weight: 700; margin-left: 2px; }

.bar {
  position: relative; margin-top: 16px; height: 14px; border-radius: 7px;
  background: color-mix(in srgb, var(--accent-on) 22%, transparent);
  overflow: hidden;
}
.fill { height: 100%; border-radius: 7px; background: var(--accent-on); transition: width 0.4s var(--ease); }
.tick { position: absolute; top: 3px; bottom: 3px; width: 2px; margin-left: -1px; background: var(--accent); opacity: 0.5; }
.tick:not(.passed) { background: var(--accent-on); opacity: 0.55; }
.bar-labels { position: relative; height: 18px; margin-top: 4px; font-size: var(--t-cap2); font-weight: 600; }
.bar-labels span { position: absolute; transform: translateX(-50%); opacity: 0.75; white-space: nowrap; }
.bar-labels span.passed { opacity: 1; }
.bar-labels .end { right: 0; transform: none; }

.stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 14px 0 0; }
.stats div { padding: 10px 12px; border-radius: 12px; background: color-mix(in srgb, var(--accent-on) 12%, transparent); }
.stats dt { font-size: var(--t-cap); font-weight: 600; opacity: 0.85; }
.stats dd { margin: 2px 0 0; font-size: var(--t-title3); font-weight: 700; letter-spacing: -0.02em; white-space: nowrap; }
.stats small { font-size: var(--t-cap); font-weight: 600; opacity: 0.85; }
.foot { display: flex; justify-content: space-between; gap: 8px; flex-wrap: wrap; margin-top: 12px; font-size: var(--t-foot); opacity: 0.9; }
.lock { display: inline-flex; align-items: center; gap: 4px; }
.note { margin-top: 4px; font-size: var(--t-cap); opacity: 0.85; }

.empty-body { display: flex; gap: 14px; align-items: flex-start; margin-bottom: 16px; }
.empty-icon { flex: none; width: 48px; height: 48px; border-radius: 14px; display: grid; place-items: center; background: color-mix(in srgb, var(--accent-on) 16%, transparent); }
.empty-body p { margin-top: 4px; opacity: 0.92; }
.on-accent { background: var(--accent-on); color: var(--accent); }

.compact .stats dd { font-size: var(--t-body); }

/* 시트 */
.svc-form { display: grid; gap: 14px; padding-top: 6px; }
.svc-form .caption-up { margin-bottom: -6px; }
.chips { display: flex; flex-wrap: wrap; gap: 8px; }
.chip {
  min-height: 40px; padding: 0 14px; border-radius: 20px;
  background: var(--bg-raised); border: 0.5px solid var(--separator);
  font-size: var(--t-sub); font-weight: 500;
}
.chip.on { background: var(--accent); color: var(--accent-on); border-color: transparent; font-weight: 600; }
.chip-sub { font-size: var(--t-cap); opacity: 0.75; margin-left: 2px; }
.preview { padding: 14px 16px; border-radius: var(--radius); background: var(--accent-soft); }
.preview strong { color: var(--accent-soft-label); }
.privacy { display: flex; gap: 8px; align-items: flex-start; }
.privacy svg { flex: none; margin-top: 1px; }
.danger { color: var(--red); }
.dis { opacity: 0.35; }
</style>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import NavBar from '../components/NavBar.vue'
import Icon from '../components/Icon.vue'
import { bridges, courseById } from '../data/curriculum'
import { state, toggleCard } from '../store'
import { showToast } from '../utils/ui'
import { legalResources } from '../data/policies'
import { policyProfile } from '../store'
import { ENABLE_POLICY_BRIDGE } from '../flags'

const route = useRoute()
const router = useRouter()
const course = computed(() => courseById[route.params.courseId])
const cards = computed(() => bridges[route.params.courseId]?.cards || [])
const idx = computed(() => cards.value.findIndex((c) => c.id === route.params.cardId))
const card = computed(() => cards.value[idx.value])
if (!card.value) router.replace({ name: 'bridge' })

const resources = computed(() => {
  const prereq = courseById[bridges[route.params.courseId]?.prereq[0]]?.name || card.value?.from
  return legalResources(course.value?.name, prereq, policyProfile.value)
})
const prev = computed(() => cards.value[idx.value - 1])
const next = computed(() => cards.value[idx.value + 1])
const isDone = computed(() => card.value && state.doneCards.includes(card.value.id))

function finish() {
  const wasDone = isDone.value
  toggleCard(card.value.id)
  if (!wasDone) {
    if (next.value) router.replace({ name: 'card', params: { courseId: course.value.id, cardId: next.value.id } })
    else showToast(`${course.value.name} 카드를 다 봤어요`)
  }
}
</script>

<template>
  <div v-if="card">
    <NavBar :title="card.title" :large="false" :back="{ name: 'course', params: { courseId: course.id } }" :back-label="course.name" />

    <article class="page card">
      <p class="eyebrow t-foot muted num">{{ idx + 1 }} / {{ cards.length }} · {{ card.week }}주차 · {{ card.from }}</p>
      <h2 class="t-title1">{{ card.title }}</h2>

      <section class="why">
        <h3 class="t-foot label">{{ course.name }}에서 왜 필요한가</h3>
        <p class="t-body">{{ card.why }}</p>
      </section>

      <section class="block">
        <h3 class="t-foot label">다시 볼 것</h3>
        <ul class="points">
          <li v-for="pt in card.points" :key="pt" class="t-body">{{ pt }}</li>
        </ul>
      </section>

      <section class="block check">
        <h3 class="t-foot label">스스로 확인</h3>
        <p class="t-body">{{ card.check }}</p>
        <p class="t-foot muted">바로 답이 떠오르지 않으면 이 단원을 먼저 보세요.</p>
      </section>

      <div class="actions">
        <button type="button" class="btn btn-block" :class="isDone ? 'btn-gray' : 'btn-filled'" :aria-pressed="isDone" @click="finish">
          <Icon v-if="isDone" name="check" :size="20" :weight="2.6" />
          {{ isDone ? '다 봤어요' : (next ? '다 봤어요 · 다음 카드' : '다 봤어요') }}
        </button>
        <div class="pager">
          <RouterLink v-if="prev" :to="{ name: 'card', params: { courseId: course.id, cardId: prev.id } }" replace class="btn-plain pg">
            <Icon name="chevron-left" :size="18" :weight="2.4" /> {{ prev.title }}
          </RouterLink>
          <span v-else />
          <RouterLink v-if="next" :to="{ name: 'card', params: { courseId: course.id, cardId: next.id } }" replace class="btn-plain pg">
            {{ next.title }} <Icon name="chevron-right" :size="18" :weight="2.4" />
          </RouterLink>
        </div>
        <RouterLink :to="{ name: 'community', query: { tab: 'relay', ask: course.id } }" class="btn-plain ask t-sub">
          <Icon name="bubble" :size="18" :weight="2" /> 이 단원에 대해 질문하기
        </RouterLink>
      </div>
      <section v-if="ENABLE_POLICY_BRIDGE" class="res" aria-labelledby="res-h">
        <h3 id="res-h" class="t-foot label">합법·무료로 더 공부하기</h3>
        <ul class="group">
          <li v-for="r in resources" :key="r.type">
            <a :href="r.url" target="_blank" rel="noopener" class="row res-row">
              <span class="row-main">
                <span class="row-title">{{ r.title }}</span>
                <span class="row-sub">{{ r.note }}</span>
              </span>
              <span class="tag tag-accent">{{ r.costTag }}</span>
              <Icon class="chev" name="external" :size="16" :weight="2" />
            </a>
          </li>
        </ul>
      </section>

      <p class="t-cap muted src">직전 학기 수강생이 자기 말로 쓴 카드예요. 교재와 강의자료는 싣지 않아요.</p>
    </article>
  </div>
</template>

<style scoped>
.card { padding-top: 12px; display: grid; gap: 20px; }
.eyebrow { font-weight: 600; margin-bottom: -14px; }
.label { font-weight: 600; color: var(--label-2); margin-bottom: 6px; }
.why { padding: 16px; border-radius: var(--radius); background: var(--accent-soft); }
.why .label { color: var(--accent-soft-label); }
.block { padding: 16px; border-radius: var(--radius); background: var(--bg-raised); }
.points { display: grid; gap: 10px; }
.points li { position: relative; padding-left: 18px; }
.points li::before {
  content: ""; position: absolute; left: 2px; top: 0.68em;
  width: 6px; height: 6px; border-radius: 50%; background: var(--accent);
}
.check { display: grid; gap: 6px; }
.check .label { margin-bottom: 0; }
.actions { display: grid; gap: 8px; margin-top: 4px; }
.pager { display: flex; justify-content: space-between; gap: 8px; }
.pg { display: inline-flex; align-items: center; gap: 2px; font-size: var(--t-sub); }
.ask { display: inline-flex; align-items: center; justify-content: center; gap: 6px; }
.src { text-align: center; }
.res .label { padding: 0 4px; }
.res-row { align-items: flex-start; padding-top: 12px; padding-bottom: 12px; }
.res-row .tag { margin-top: 2px; }
.res-row .chev { margin-top: 3px; }
@media (min-width: 820px) { .card { max-width: 760px; } }
</style>

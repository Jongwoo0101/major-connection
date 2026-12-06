<script setup>
// 복학 학기 과목 → 그 수업 전에 다시 봐야 할 선수과목 단원 5가지
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import NavBar from '../components/NavBar.vue'
import Icon from '../components/Icon.vue'
import { bridges, courseById } from '../data/curriculum'
import { briefings, TYPES } from '../data/briefings'
import { state, toggleCard } from '../store'
import { positionLabel } from '../utils/semester'

const route = useRoute()
const router = useRouter()
const course = computed(() => courseById[route.params.courseId])
const bridge = computed(() => bridges[route.params.courseId])
if (!course.value || !bridge.value) router.replace({ name: 'bridge' })

const missing = computed(() =>
  (bridge.value?.prereq || []).filter((id) => !state.profile.taken.includes(id)).map((id) => courseById[id].name),
)
const related = computed(() =>
  briefings.flatMap((b) => b.items).filter((i) => i.relates?.includes(route.params.courseId)),
)
const faqs = computed(() =>
  state.questions.filter((q) => q.course === route.params.courseId && q.faq && !state.reported.includes(q.id)),
)
const done = computed(() => bridge.value?.cards.filter((c) => state.doneCards.includes(c.id)).length ?? 0)
const fmt = (iso) => { const [, m, d] = iso.split('-'); return `${+m}월 ${+d}일` }
</script>

<template>
  <div v-if="course && bridge">
    <NavBar :title="course.name" :back="{ name: 'bridge' }" back-label="브릿지 맵">
      <template #under>
        <p class="t-sub muted sub">{{ positionLabel(course) }} 전공필수 · {{ done }}/{{ bridge.cards.length }}장 봄</p>
      </template>
    </NavBar>

    <div class="page">
      <p v-if="missing.length" class="notice t-sub">
        <Icon name="info" :size="20" :weight="2" />
        <span>{{ missing.join(', ') }} 수강 기록이 없어요. 아래 카드가 처음 배우는 내용일 수 있으니 1주차부터 천천히 보세요.</span>
      </p>

      <div class="split">
      <div class="col">
      <section class="section" :class="{ first: !missing.length }" aria-labelledby="cards-h">
        <div class="section-head"><h2 id="cards-h">수업 전에 다시 볼 5가지</h2></div>
        <ol class="group">
          <li v-for="(c, i) in bridge.cards" :key="c.id" class="row card-row" style="--sep-inset: 64px">
            <button
              type="button" class="done-btn" :class="{ on: state.doneCards.includes(c.id) }"
              :aria-pressed="state.doneCards.includes(c.id)" :aria-label="`${c.title} 다 봤음`"
              @click="toggleCard(c.id)"
            >
              <span class="n num" aria-hidden="true">
                <Icon v-if="state.doneCards.includes(c.id)" name="check" :size="15" :weight="3" />
                <template v-else>{{ i + 1 }}</template>
              </span>
            </button>
            <RouterLink :to="{ name: 'card', params: { courseId: course.id, cardId: c.id } }" class="card-link">
              <span class="row-main">
                <span class="row-title t-headline">{{ c.title }}</span>
                <span class="row-sub">{{ c.from }} · {{ c.week }}주차</span>
              </span>
              <Icon class="chev" name="chevron-right" :size="18" :weight="2.4" />
            </RouterLink>
          </li>
        </ol>
        <p class="section-foot">{{ bridge.source }} · {{ fmt(bridge.checked) }} 확인</p>
      </section>

      </div>
      <div class="col col-side">
      <section v-if="related.length" class="section first" aria-labelledby="rel-h">
        <div class="section-head"><h2 id="rel-h">이 과목에서 바뀐 것</h2></div>
        <ul class="group">
          <li v-for="r in related" :key="r.id" class="row rel">
            <span class="tag" :class="TYPES[r.type].cls">{{ TYPES[r.type].label }}</span>
            <span class="row-main t-sub">{{ r.text }}</span>
          </li>
        </ul>
      </section>

      <section class="section" aria-labelledby="faq-h">
        <div class="section-head">
          <h2 id="faq-h">자주 묻는 질문</h2>
        </div>
        <div class="group">
          <RouterLink v-for="q in faqs" :key="q.id" :to="{ name: 'question', params: { id: q.id } }" class="row">
            <span class="row-main">
              <span class="row-title">{{ q.title }}</span>
              <span class="row-sub">같은 질문 {{ q.asked }}번 · 답변 {{ q.answers.length }}</span>
            </span>
            <Icon class="chev" name="chevron-right" :size="18" :weight="2.4" />
          </RouterLink>
          <p v-if="!faqs.length" class="row t-sub muted">아직 FAQ로 올라온 질문이 없어요.</p>
        </div>
        <RouterLink :to="{ name: 'community', query: { tab: 'relay', ask: course.id } }" class="btn btn-tinted btn-block ask">
          <Icon name="bubble" :size="20" :weight="2" />
          {{ course.name }} 질문하기
        </RouterLink>
      </section>
      </div>
      </div>
      <p class="disclaimer">비공식 안내 서비스예요. 최종 학사·졸업요건은 학과사무실과 공식 공지에서 확인하세요.</p>
    </div>
  </div>
</template>

<style scoped>
.sub { margin-top: 2px; padding-bottom: 20px; }
.notice {
  display: flex; gap: 10px; align-items: flex-start;
  padding: 14px 16px; border-radius: var(--radius);
  background: var(--tag-change-bg); color: var(--label);
}
.notice svg { flex: none; color: var(--tag-change); margin-top: 1px; }
.section.first { margin-top: 0; }
.notice + .section { margin-top: 24px; }
.rel { align-items: flex-start; }
.rel .tag { margin-top: 1px; }
.card-row { padding: 0 0 0 16px; gap: 0; }
.done-btn { flex: none; width: 44px; height: 52px; margin-left: -6px; display: grid; place-items: center; }
.n {
  width: 28px; height: 28px; border-radius: 50%;
  display: grid; place-items: center;
  font-size: var(--t-sub); font-weight: 700;
  background: var(--fill); color: var(--label);
  transition: background-color 0.15s var(--ease);
}
.done-btn.on .n { background: var(--accent); color: var(--accent-on); }
.card-link { flex: 1; display: flex; align-items: center; gap: 8px; min-height: 60px; padding: 8px 16px 8px 8px; color: var(--label); }
.card-link .row-title, .card-link .row-sub { display: block; }
.ask { margin-top: 16px; }
@media (min-width: 1100px) { .col-side > .section:first-child { margin-top: 0; } }
</style>

<script setup>
// 화면 2. 브릿지 맵 (K1 복습할 선수과목 · K2 바뀐 커리큘럼)
// 홈 화면은 따로 두지 않는다. 맨 위에 복학까지 남은 학기 수와 지금 할 일 하나.
import { computed, ref } from 'vue'
import NavBar from '../components/NavBar.vue'
import Icon from '../components/Icon.vue'
import SemesterTrack from '../components/SemesterTrack.vue'
import { TYPES } from '../data/briefings'
import { bridges, courseById } from '../data/curriculum'
import {
  state, dept, semestersLeft, daysToStart, returnStart, currentSem, phase, reviewWeek,
  returnPosition, returnCourses, myBriefings, unreadBriefingItems, reviewPlan, doneCount, totalCards,
  markBriefingRead, toggleCard,
} from '../store'
import { semLabelLong, positionLabel, formatDate } from '../utils/semester'

const p = computed(() => state.profile)

const headline = computed(() => {
  if (phase.value === 'returned') return '복학했어요'
  if (semestersLeft.value <= 1) return '다음 학기에 복학해요'
  return `복학까지 ${semestersLeft.value}학기 남았어요`
})
const subline = computed(() => {
  if (phase.value === 'returned') return `${semLabelLong(p.value.returnSem)} · ${positionLabel(returnPosition.value)}`
  return `${formatDate(returnStart.value)} 개강 · ${daysToStart.value}일 남음`
})

const isRead = (id) => state.readBriefings.includes(id)
const fmtChecked = (iso) => { const [, m, d] = iso.split('-'); return `${+m}월 ${+d}일 확인` }
function openSource(item) { markBriefingRead([item.id]) }
function markAll() { markBriefingRead(unreadBriefingItems.value.map((i) => i.id)) }

const courseProgress = (cid) => {
  const b = bridges[cid]
  if (!b) return null
  return { done: b.cards.filter((c) => state.doneCards.includes(c.id)).length, total: b.cards.length }
}
const prereqNames = (cid) => bridges[cid]?.prereq.map((id) => courseById[id]?.name).join(', ')

const openWeek = ref(null)
const weekOpen = (w) => (openWeek.value ?? reviewWeek.value ?? 1) === w
</script>

<template>
  <div>
    <NavBar title="브릿지 맵">
      <template #under>
        <p class="t-sub muted sub">{{ dept?.name }} · {{ positionLabel(returnPosition) }}로 복학</p>
      </template>
    </NavBar>

    <div class="page split">
      <div class="col">
      <!-- 상태 -->
      <section class="group status" aria-labelledby="status-h">
        <div class="status-top">
          <h2 id="status-h" class="t-title2">{{ headline }}</h2>
          <p class="t-sub muted num">{{ subline }}</p>
          <SemesterTrack :last-done="p.lastDone" :current="currentSem" :target="p.returnSem" />
        </div>
      </section>

      <!-- 복학 학기 전공필수 → 선수과목 (K1) -->
      <section class="section" aria-labelledby="courses-h">
        <div class="section-head"><h2 id="courses-h">{{ positionLabel(returnPosition) }} 전공필수</h2></div>
        <div class="group">
          <template v-for="c in returnCourses" :key="c.id">
            <RouterLink v-if="bridges[c.id]" :to="{ name: 'course', params: { courseId: c.id } }" class="row course-row">
              <span class="row-main">
                <span class="row-title t-headline">{{ c.name }}</span>
                <span class="row-sub">다시 볼 것: {{ prereqNames(c.id) }}</span>
              </span>
              <span class="prog num t-foot" :aria-label="`카드 ${courseProgress(c.id).total}장 중 ${courseProgress(c.id).done}장 봄`">
                {{ courseProgress(c.id).done }}/{{ courseProgress(c.id).total }}
              </span>
              <Icon class="chev" name="chevron-right" :size="18" :weight="2.4" />
            </RouterLink>
            <div v-else class="row" aria-disabled="true">
              <span class="row-main">
                <span class="row-title">{{ c.name }}</span>
                <span class="row-sub">카드 준비 중</span>
              </span>
            </div>
          </template>
          <p v-if="!returnCourses.length" class="row t-sub muted">이 학기 전공필수 과목이 교육과정표에 없어요.</p>
        </div>
        <p class="section-foot">파일럿은 2학년 전공필수 4과목부터 카드를 채워요. 카드는 직전 학기 수강생이 자기 말로 쓴 내용이에요.</p>
      </section>

      <!-- 4주 복습 순서 -->
      <section v-if="totalCards" id="plan" class="section" aria-labelledby="plan-h">
        <div class="section-head">
          <h2 id="plan-h">개강 전 4주 복습</h2>
          <span class="t-sub muted num">{{ doneCount }}/{{ totalCards }}장</span>
        </div>
        <div class="group weeks">
          <div v-for="w in reviewPlan" :key="w.week" class="week">
            <button
              type="button" class="row week-head" :aria-expanded="weekOpen(w.week)"
              @click="openWeek = weekOpen(w.week) ? 0 : w.week"
            >
              <span class="row-main">
                <span class="row-title t-headline">{{ w.week }}주차</span>
                <span class="row-sub">{{ w.cards.map(c => c.title).join(', ') }}</span>
              </span>
              <span v-if="reviewWeek === w.week" class="tag tag-accent">이번 주</span>
              <Icon class="chev rot" :class="{ open: weekOpen(w.week) }" name="chevron-down" :size="18" :weight="2.4" />
            </button>
            <ul v-show="weekOpen(w.week)" class="week-cards">
              <li v-for="c in w.cards" :key="c.id" class="row card-row" style="--sep-inset: 60px">
                <button
                  type="button" class="done-btn" :class="{ on: state.doneCards.includes(c.id) }"
                  :aria-pressed="state.doneCards.includes(c.id)" :aria-label="`${c.title} 다 봤음`"
                  @click="toggleCard(c.id)"
                >
                  <Icon v-if="state.doneCards.includes(c.id)" name="check" :size="15" :weight="3" />
                </button>
                <RouterLink :to="{ name: 'card', params: { courseId: c.courseId, cardId: c.id } }" class="card-link">
                  <span class="row-main">
                    <span class="row-title" :class="{ struck: state.doneCards.includes(c.id) }">{{ c.title }}</span>
                    <span class="row-sub">{{ c.courseName }} 대비</span>
                  </span>
                  <Icon class="chev" name="chevron-right" :size="18" :weight="2.4" />
                </RouterLink>
              </li>
            </ul>
          </div>
        </div>
        <p class="section-foot">매일 알림은 보내지 않아요. 개강 4주 전부터 주마다 한 번, 그 주 카드를 알려 드려요.</p>
      </section>
      </div>
      <div class="col col-side">
      <!-- 내가 없는 동안 바뀐 것 (K2) -->
      <section id="changes" class="section changes" aria-labelledby="changes-h">
        <div class="section-head">
          <h2 id="changes-h">내가 없는 동안 바뀐 것</h2>
          <button v-if="unreadBriefingItems.length" type="button" class="btn-plain more" @click="markAll">모두 읽음</button>
        </div>
        <p v-if="!myBriefings.length" class="group empty t-sub muted">아직 바뀐 것이 없어요. 학기마다 확인해서 알려 드릴게요.</p>
        <div v-for="b in myBriefings" :key="b.sem.year + '-' + b.sem.term" class="brief">
          <p class="caption-up">{{ semLabelLong(b.sem) }}</p>
          <ul class="group">
            <li v-for="item in b.items" :key="item.id" class="row brief-row" :class="{ unread: !isRead(item.id) }">
              <span class="unread-dot" :aria-label="isRead(item.id) ? undefined : '읽지 않음'" :role="isRead(item.id) ? undefined : 'img'" />
              <span class="row-main">
                <span class="brief-meta">
                  <span class="tag" :class="TYPES[item.type].cls">{{ TYPES[item.type].label }}</span>
                  <span class="t-foot muted">{{ item.area }}</span>
                </span>
                <span class="row-title brief-text">{{ item.text }}</span>
                <span v-if="item.detail" class="row-sub">{{ item.detail }}</span>
                <span class="brief-src t-foot">
                  <a :href="item.url" class="src-link" @click.prevent="openSource(item)">
                    {{ item.source }} <Icon name="external" :size="13" :weight="2" />
                  </a>
                  <span class="muted">· {{ fmtChecked(item.checked) }}</span>
                  <button v-if="!isRead(item.id)" type="button" class="read-btn" @click="markBriefingRead([item.id])">읽음</button>
                </span>
              </span>
            </li>
          </ul>
        </div>
        <p class="section-foot">팀이 공식 공지를 읽고 요약한 비공식 정보예요. 졸업요건과 학사 일정은 학과사무실에서 최종 확인하세요.</p>
      </section>

      </div>
    </div>
  </div>
</template>

<style scoped>
.sub { margin-top: 2px; padding-bottom: 20px; }
.status { overflow: hidden; }
.status-top { padding: 18px 16px 16px; display: grid; gap: 2px; }
@media (min-width: 1100px) { .changes { margin-top: 0; } }
.todo { border-top: 0.5px solid var(--separator); padding-top: 13px; padding-bottom: 13px; align-items: center; }
.todo.idle { cursor: default; }
.todo-icon {
  flex: none; width: 36px; height: 36px; border-radius: 10px;
  display: grid; place-items: center;
  background: var(--accent); color: var(--accent-on);
}
.todo.idle .todo-icon { background: var(--fill); color: var(--label-2); }
.eyebrow { display: block; font-weight: 600; }
.todo .row-title { display: block; margin-top: 1px; }
.todo .row-sub { display: block; }

.empty { padding: 16px; }
.brief + .brief { margin-top: 18px; }
.brief-row { align-items: flex-start; padding-top: 13px; padding-bottom: 13px; padding-left: 12px; --sep-inset: 32px; }
.unread-dot { flex: none; width: 8px; height: 8px; margin-top: 8px; border-radius: 50%; }
.unread .unread-dot { background: var(--accent); }
.brief-meta { display: flex; align-items: center; gap: 8px; }
.brief-text { display: block; margin-top: 6px; }
.brief-row .row-sub { display: block; margin-top: 2px; }
.brief-src { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; margin-top: 6px; }
.src-link { display: inline-flex; align-items: center; gap: 2px; min-height: 28px; }
.read-btn { margin-left: auto; color: var(--accent); font-size: var(--t-foot); min-height: 32px; padding: 0 4px; }

.course-row { padding-top: 13px; padding-bottom: 13px; }
.course-row .row-sub, .course-row .row-title { display: block; }
.prog { color: var(--label-2); }

.week + .week { border-top: 0.5px solid var(--separator); }
.week-head .row-title, .week-head .row-sub { display: block; }
.week-head .row-sub { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.rot { transition: transform 0.25s var(--ease); }
.rot.open { transform: rotate(180deg); }
.week-cards { border-top: 0.5px solid var(--separator); }
.card-row { padding: 0 0 0 16px; gap: 0; }
.card-row::before { left: 60px !important; }
.done-btn {
  position: relative;
  flex: none; width: 44px; height: 44px; margin-left: -10px;
  display: grid; place-items: center; color: var(--accent-on);
}
.done-btn::before {
  content: ""; position: absolute; width: 24px; height: 24px; border-radius: 50%;
  border: 1.5px solid var(--separator-strong);
}
.done-btn.on::before { background: var(--accent); border-color: var(--accent); }
.done-btn svg { position: relative; }
.card-link { flex: 1; display: flex; align-items: center; gap: 8px; min-height: 52px; padding: 8px 16px 8px 6px; color: var(--label); }
.card-link .row-title, .card-link .row-sub { display: block; }
.struck { color: var(--label-2); }
</style>

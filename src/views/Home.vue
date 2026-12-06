<script setup>
import { computed } from 'vue'
import NavBar from '../components/NavBar.vue'
import Icon from '../components/Icon.vue'
import ServiceCard from '../components/ServiceCard.vue'
import {
  state, dept, todo, semestersLeft, daysToStart, returnStart, phase, lifecycle, LIFECYCLE_LABEL,
  cohortName, doneCount, totalCards, unreadBriefingItems, now, blinded,
} from '../store'
import { ebookWindow } from '../data/policies'
import { ENABLE_POLICY_BRIDGE } from '../flags'
import { formatDate, relativeTime } from '../utils/semester'

const p = computed(() => state.profile)
const todoIcon = computed(() => ({ briefing: 'doc', card: 'book', wait: 'clock', check: 'list', calc: 'calc', season: 'calendar', relay: 'bubble' }[todo.value.kind] || 'people'))

const returnHeadline = computed(() => {
  if (phase.value === 'returned') return '복학했어요'
  if (semestersLeft.value <= 1) return '다음 학기 복학'
  return `복학까지 ${semestersLeft.value}학기`
})

const news = computed(() => {
  const n = now.value
  const eb = ebookWindow(n)
  const m = n.getMonth() + 1
  const nextElearning = m <= 2 ? `${n.getFullYear()}년 2월` : m <= 8 ? `${n.getFullYear()}년 8월` : `${n.getFullYear() + 1}년 2월`
  return [
    { icon: 'book', title: '맞춤형 e북 지원', text: eb.label, tag: eb.state === 'open' ? (eb.urgent ? `D-${eb.days}` : '진행 중') : '종료', tagCls: eb.state === 'open' ? 'tag-accent' : '' },
    { icon: 'doc', title: '군 원격수업 학점 상한 확대(안)', text: '학기당 6→8학점, 연 12→16학점 · 의견수렴 12월 7일 마감', tag: '확정 전', tagCls: 'tag-change' },
    { icon: 'calendar', title: '군 e-러닝 다음 수강신청', text: `보통 ${nextElearning} · 장병e음에서 신청`, tag: '예정', tagCls: 'tag-date' },
  ]
})
const cheers = computed(() => state.cheersReceived.slice(0, 2))
const openQuestions = computed(() => state.questions.filter((q) => !q.answers.length && !blinded(q) && !state.reported.includes(q.id)).slice(0, 2))
</script>

<template>
  <div>
    <NavBar title="홈">
      <template #trailing>
        <RouterLink :to="{ name: 'me' }" class="me-btn" aria-label="내 정보">{{ p.nickname.slice(0, 1) }}</RouterLink>
      </template>
      <template #under>
        <p class="t-sub muted sub">{{ dept?.name }} · {{ cohortName }} · <span class="stage">{{ LIFECYCLE_LABEL[lifecycle] }}</span></p>
      </template>
    </NavBar>

    <div class="page split">
      <div class="col">
        <ServiceCard />

        <section class="section first-sec" aria-labelledby="todo-h">
          <div class="section-head"><h2 id="todo-h">지금 할 일</h2></div>
          <component :is="todo.to ? 'RouterLink' : 'div'" :to="todo.to || undefined" class="group row todo" :class="{ idle: !todo.to }">
            <span class="todo-icon" aria-hidden="true"><Icon :name="todoIcon" :size="20" :weight="2" /></span>
            <span class="row-main">
              <span class="row-title t-headline">{{ todo.title }}</span>
              <span class="row-sub">{{ todo.sub }}</span>
            </span>
            <Icon v-if="todo.to" class="chev" name="chevron-right" :size="18" :weight="2.4" />
          </component>
        </section>

        <section class="section" aria-labelledby="ret-h">
          <div class="section-head">
            <h2 id="ret-h">복학 준비</h2>
            <RouterLink :to="{ name: 'bridge' }" class="more">브릿지 맵</RouterLink>
          </div>
          <div class="tiles three">
            <RouterLink :to="{ name: 'bridge' }" class="tile stat">
              <span class="t-foot muted">{{ formatDate(returnStart) }} 개강</span>
              <span class="t-title2">{{ returnHeadline }}</span>
              <span class="t-sub muted num">{{ daysToStart > 0 ? `${daysToStart}일 남음` : '수업 중' }}</span>
            </RouterLink>
            <RouterLink :to="{ name: 'bridge', hash: '#changes' }" class="tile stat">
              <span class="t-foot muted">바뀐 것</span>
              <span class="t-title2 num">{{ unreadBriefingItems.length ? `${unreadBriefingItems.length}개 새로` : '다 읽음' }}</span>
              <span class="t-sub muted">교육과정·학사 일정</span>
            </RouterLink>
            <RouterLink :to="{ name: 'bridge', hash: '#plan' }" class="tile stat">
              <span class="t-foot muted">4주 복습</span>
              <span class="t-title2 num">{{ doneCount }} / {{ totalCards }}장</span>
              <div class="mini-bar" aria-hidden="true"><span :style="{ width: `${totalCards ? (doneCount / totalCards) * 100 : 0}%` }" /></div>
            </RouterLink>
          </div>
        </section>
      </div>

      <div class="col col-side">
        <section v-if="ENABLE_POLICY_BRIDGE" class="section" aria-labelledby="news-h">
          <div class="section-head">
            <h2 id="news-h">제도 소식</h2>
            <RouterLink :to="{ name: 'policies' }" class="more">학업제도</RouterLink>
          </div>
          <ul class="group">
            <li v-for="n in news" :key="n.title" class="row news">
              <span class="news-icon" aria-hidden="true"><Icon :name="n.icon" :size="18" :weight="2" /></span>
              <span class="row-main">
                <span class="row-title">{{ n.title }}</span>
                <span class="row-sub">{{ n.text }}</span>
              </span>
              <span class="tag" :class="n.tagCls">{{ n.tag }}</span>
            </li>
          </ul>
          <p class="section-foot">팀이 확인한 비공식 요약이에요. 공식 공지를 꼭 확인하세요.</p>
        </section>

        <section class="section" aria-labelledby="fr-h">
          <div class="section-head">
            <h2 id="fr-h">친구</h2>
            <RouterLink :to="{ name: 'people' }" class="more">사람</RouterLink>
          </div>
          <div class="group">
            <RouterLink v-if="state.friendRequests.length" :to="{ name: 'people' }" class="row">
              <span class="news-icon req" aria-hidden="true"><Icon name="person-add" :size="18" :weight="2" /></span>
              <span class="row-main"><span class="row-title">친구 요청 {{ state.friendRequests.length }}개</span><span class="row-sub">{{ state.friendRequests.map(r => r.nickname).join(', ') }}</span></span>
              <Icon class="chev" name="chevron-right" :size="18" :weight="2.4" />
            </RouterLink>
            <div v-for="c in cheers" :key="c.id" class="row">
              <span class="news-icon cheer" aria-hidden="true"><Icon name="heart" :size="18" :weight="2" /></span>
              <span class="row-main"><span class="row-title">{{ c.text }}</span><span class="row-sub">{{ c.from }} · {{ relativeTime(c.at, now) }}</span></span>
            </div>
            <p v-if="!cheers.length && !state.friendRequests.length" class="row t-sub muted">아직 친구 소식이 없어요.</p>
          </div>
        </section>

        <section class="section" aria-labelledby="cm-h">
          <div class="section-head">
            <h2 id="cm-h">답을 기다리는 질문</h2>
            <RouterLink :to="{ name: 'community', query: { tab: 'relay' } }" class="more">커뮤니티</RouterLink>
          </div>
          <div class="group">
            <RouterLink v-for="q in openQuestions" :key="q.id" :to="{ name: 'question', params: { id: q.id } }" class="row">
              <span class="row-main"><span class="row-title">{{ q.title }}</span><span class="row-sub">{{ relativeTime(q.at, now) }}</span></span>
              <Icon class="chev" name="chevron-right" :size="18" :weight="2.4" />
            </RouterLink>
            <p v-if="!openQuestions.length" class="row t-sub muted">모든 질문에 답이 달렸어요.</p>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<style scoped>
.sub { margin-top: 2px; padding-bottom: 20px; }
.stage { color: var(--accent); font-weight: 600; }
.me-btn {
  width: 36px; height: 36px; margin-right: 6px; border-radius: 50%;
  display: grid; place-items: center;
  background: var(--accent); color: var(--accent-on); font-weight: 700;
}
@media (min-width: 820px) { .me-btn { display: none; } }
.first-sec { margin-top: 24px; }
.todo { padding-top: 14px; padding-bottom: 14px; background: var(--bg-raised); border-radius: var(--radius); }
.todo.idle { cursor: default; }
.todo-icon { flex: none; width: 40px; height: 40px; border-radius: 11px; display: grid; place-items: center; background: var(--accent-soft); color: var(--accent-soft-label); }
.todo.idle .todo-icon { background: var(--fill); color: var(--label-2); }
.more { font-size: var(--t-sub); min-height: var(--tap); display: inline-flex; align-items: center; }
.tiles.three { grid-template-columns: repeat(auto-fill, minmax(min(100%, 180px), 1fr)); }
.stat { display: grid; gap: 4px; color: var(--label); align-content: start; min-height: 112px; }
.stat:hover { background: color-mix(in srgb, var(--bg-raised) 92%, var(--label)); }
.mini-bar { height: 6px; border-radius: 3px; background: var(--fill); overflow: hidden; margin-top: 6px; }
.mini-bar span { display: block; height: 100%; background: var(--accent); border-radius: 3px; }
.news { align-items: flex-start; padding-top: 12px; padding-bottom: 12px; --sep-inset: 60px; }
.news-icon { flex: none; width: 32px; height: 32px; border-radius: 9px; display: grid; place-items: center; background: var(--fill); color: var(--label-2); }
.news-icon.req { background: var(--accent-soft); color: var(--accent-soft-label); }
.news-icon.cheer { background: var(--tag-gone-bg); color: var(--tag-gone); }
.news .tag { margin-top: 2px; }
@media (min-width: 1100px) {
  .col-side > .section:first-child { margin-top: 0; }
}
</style>

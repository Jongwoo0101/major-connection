<script setup>
// 커뮤니티 (K3) — 복학 기수방 + 릴레이 질문방
// 같은 질문이 두 번 나오면 FAQ로, 48시간 답이 없으면 운영팀이 연결, 신고 3회면 자동으로 가린다.
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import NavBar from '../components/NavBar.vue'
import Icon from '../components/Icon.vue'
import Segmented from '../components/Segmented.vue'
import Sheet from '../components/Sheet.vue'
import { bridges, courseById } from '../data/curriculum'
import { cohortMembers, meetup, findForbidden, POST_CATEGORIES } from '../data/people'
import { POLICY_TOPICS, topicLabel } from '../data/policies'
import { ENABLE_POLICY_BRIDGE } from '../flags'
import {
  state, dept, cohortName, now, addQuestion, addCohortPost, report, blinded, REPORT_LIMIT,
} from '../store'
import { relativeTime } from '../utils/semester'
import { eul, ro } from '../utils/josa'
import { confirmDialog, showToast } from '../utils/ui'

const route = useRoute()
const router = useRouter()

const tab = computed({
  get: () => (route.query.tab === 'relay' ? 'relay' : 'cohort'),
  set: (v) => router.replace({ query: { tab: v } }),
})

const visible = (x) => !blinded(x) && !state.reported.includes(x.id)

/* ---------- 기수방 ---------- */
const members = computed(() => [...cohortMembers, state.profile.nickname])
const postFilter = ref('ALL')
const posts = computed(() => state.cohortPosts.filter(visible).filter((p) => postFilter.value === 'ALL' || (p.category || 'GENERAL') === postFilter.value))
const catLabel = (id) => POST_CATEGORIES.find((c) => c.id === (id || 'GENERAL'))?.label
const meetupCount = computed(() => meetup.baseCount + (state.meetupJoined ? 1 : 0))
function toggleMeetup() {
  state.meetupJoined = !state.meetupJoined
  showToast(state.meetupJoined ? '첫 주 만남에 참여해요' : '참여를 취소했어요')
}

const postOpen = ref(false)
const post = ref({ text: '', category: 'GENERAL' })
const postHits = computed(() => findForbidden(post.value.text))
const TEMPLATES = {
  MEETUP_FIRST_WEEK: '개강 첫 주 만남 제안: 요일·시간 / 장소 / 몇 명까지',
  WARMUP_STUDY: '워밍업 스터디 모집: 과목 / 카드 범위 / 주 몇 번, 온라인 or 오프라인',
}
function openPost(category = 'GENERAL') {
  post.value = { text: TEMPLATES[category] || '', category }
  postOpen.value = true
}
function submitPost() {
  if (!post.value.text.trim() || postHits.value.length) return
  addCohortPost(post.value.text.trim(), post.value.category)
  postOpen.value = false
  showToast('기수방에 올렸어요')
}

async function reportItem(item, what) {
  const ok = await confirmDialog({
    title: `이 ${what}을 신고할까요?`,
    message: `나에게는 바로 가려지고, 신고가 ${REPORT_LIMIT}번 쌓이면 모두에게 가려져요. 운영팀이 확인해요.`,
    confirm: '신고', destructive: true,
  })
  if (ok) { report(item.id); showToast('신고했어요. 운영팀이 확인할게요') }
}

/* ---------- 릴레이 질문방 ---------- */
const pilotCourses = Object.keys(bridges).map((id) => courseById[id])
const filter = ref('all')
const filterOptions = computed(() => [
  { id: 'all', name: '전체' },
  ...pilotCourses,
  ...(ENABLE_POLICY_BRIDGE ? POLICY_TOPICS.map((t) => ({ id: t.id, name: t.label, policy: true })) : []),
])
const matches = (q) => {
  if (filter.value === 'all') return true
  if (filter.value.startsWith('POLICY_')) return q.topic === filter.value
  return (q.topic || 'MAJOR_COURSE') === 'MAJOR_COURSE' && q.course === filter.value
}
const visibleQs = computed(() => state.questions.filter(visible).filter(matches))
const faqQs = computed(() => visibleQs.value.filter((q) => q.faq))
const recentQs = computed(() => visibleQs.value.filter((q) => !q.faq).sort((a, b) => new Date(b.at) - new Date(a.at)))
const hoursSince = (iso) => (now.value - new Date(iso)) / 3600_000
const qLabel = (q) => (q.topic && q.topic !== 'MAJOR_COURSE' ? topicLabel(q.topic) : courseById[q.course]?.name)
function status(q) {
  if (q.answers.length) return { label: `답변 ${q.answers.length}`, cls: 'tag-accent' }
  if (hoursSince(q.at) >= 48) return { label: '답변자 찾는 중', cls: 'tag-change' }
  return { label: '답변 대기', cls: '' }
}

/* 질문 쓰기 */
const askOpen = ref(false)
const ask = ref({ kind: 'course', course: 'ds', topic: POLICY_TOPICS[0].id, title: '', body: '' })
function openAsk(target) {
  const isPolicy = target?.startsWith?.('POLICY_') || (!target && filter.value.startsWith('POLICY_'))
  ask.value = {
    kind: isPolicy ? 'policy' : 'course',
    course: courseById[target] ? target : (courseById[filter.value] ? filter.value : pilotCourses[0].id),
    topic: isPolicy ? (target?.startsWith?.('POLICY_') ? target : filter.value) : POLICY_TOPICS[0].id,
    title: '', body: '',
  }
  askOpen.value = true
}
watch(() => route.query.ask, (c) => { if (c) { openAsk(c); router.replace({ query: { tab: 'relay' } }) } }, { immediate: true })

const askHits = computed(() => findForbidden(`${ask.value.title} ${ask.value.body}`))
const words = (s) => s.replace(/[?!.~,]/g, ' ').split(/\s+/).filter((w) => w.length >= 2)
const similar = computed(() => {
  const mine = words(ask.value.title)
  if (mine.length < 2) return []
  const same = (q) => (ask.value.kind === 'policy' ? q.topic === ask.value.topic : q.course === ask.value.course)
  return state.questions
    .filter((q) => same(q) && visible(q))
    .map((q) => ({ q, score: words(q.title).filter((w) => mine.some((m) => w.includes(m) || m.includes(w))).length }))
    .filter((x) => x.score >= 2)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => x.q)
})
const canAsk = computed(() => ask.value.title.trim().length >= 5 && !askHits.value.length)
const askTarget = computed(() => (ask.value.kind === 'policy' ? topicLabel(ask.value.topic) : courseById[ask.value.course].name))
function submitAsk() {
  if (!canAsk.value) return
  const a = ask.value
  const { id, merged } = addQuestion({
    topic: a.kind === 'policy' ? a.topic : 'MAJOR_COURSE', course: a.course, title: a.title.trim(), body: a.body.trim(),
  })
  askOpen.value = false
  filter.value = 'all'
  if (merged) { showToast('같은 질문이 있어서 합쳤어요'); router.push({ name: 'question', params: { id } }) }
  else showToast('올렸어요. 답변자에게 주 1회 묶어서 알려요')
}
function goSimilar(id) { askOpen.value = false; router.push({ name: 'question', params: { id } }) }
</script>

<template>
  <div>
    <NavBar title="커뮤니티">
      <template #trailing>
        <button v-if="tab === 'relay'" type="button" class="icon-btn" aria-label="질문하기" @click="openAsk()">
          <Icon name="plus" :size="24" :weight="2.2" />
        </button>
        <button v-else type="button" class="icon-btn" aria-label="기수방에 글쓰기" @click="openPost()">
          <Icon name="plus" :size="24" :weight="2.2" />
        </button>
      </template>
      <template #under>
        <div class="seg-wrap">
          <Segmented v-model="tab" :options="[{ value: 'cohort', label: '복학 기수방' }, { value: 'relay', label: '질문방' }]" label="보기" />
        </div>
      </template>
    </NavBar>

    <div class="page">
      <p class="rules-banner t-foot" role="note">
        <Icon name="shield" :size="16" :weight="2.2" />
        <span>시험문제·족보, 교수 평가, 부대 정보는 올릴 수 없어요. 신고 {{ REPORT_LIMIT }}번이면 자동으로 가려져요.</span>
      </p>

      <!-- 복학 기수방 -->
      <div v-if="tab === 'cohort'" class="split">
        <div class="col">
          <div class="chips" role="radiogroup" aria-label="글 종류">
            <button
              v-for="c in [{ id: 'ALL', label: '전체' }, ...POST_CATEGORIES]" :key="c.id" type="button" role="radio"
              class="chip" :class="{ on: postFilter === c.id }" :aria-checked="postFilter === c.id" @click="postFilter = c.id"
            >{{ c.label }}</button>
          </div>
          <section class="section feed" aria-labelledby="posts-h">
            <div class="section-head">
              <h2 id="posts-h">이야기</h2>
              <button type="button" class="btn-plain more" @click="openPost()">글쓰기</button>
            </div>
            <ul class="group">
              <li v-for="p in posts" :key="p.id" class="row post">
                <span class="av sm" :class="{ me: p.mine }" aria-hidden="true">{{ p.author.slice(0, 1) }}</span>
                <div class="row-main">
                  <p class="post-meta">
                    <span class="t-sub post-author">{{ p.author }}</span>
                    <span v-if="p.category && p.category !== 'GENERAL'" class="tag" :class="p.category === 'WARMUP_STUDY' ? 'tag-new' : 'tag-date'">{{ catLabel(p.category) }}</span>
                    <span class="t-foot muted">{{ relativeTime(p.at, now) }}</span>
                  </p>
                  <p class="t-body post-text">{{ p.text }}</p>
                </div>
                <button v-if="!p.mine" type="button" class="icon-btn sm" :aria-label="`${p.author}의 글 신고`" @click="reportItem(p, '글')">
                  <Icon name="flag" :size="18" :weight="1.9" />
                </button>
              </li>
              <li v-if="!posts.length" class="row t-sub muted">아직 글이 없어요.</li>
            </ul>
          </section>
        </div>

        <div class="col col-side">
          <section class="group cohort" aria-labelledby="cohort-h">
            <div class="cohort-top">
              <h2 id="cohort-h" class="t-title3">{{ cohortName }}</h2>
              <p class="t-sub muted">{{ dept?.name }} · {{ members.length }}명</p>
              <ul class="avatars" :aria-label="`참여자 ${members.length}명`">
                <li v-for="m in members.slice(0, 7)" :key="m" class="av" :title="m" :class="{ me: m === state.profile.nickname }">{{ m.slice(0, 1) }}</li>
                <li v-if="members.length > 7" class="av more num">+{{ members.length - 7 }}</li>
              </ul>
            </div>
            <div class="row meet">
              <span class="meet-icon" aria-hidden="true"><Icon name="calendar" :size="20" :weight="2" /></span>
              <span class="row-main">
                <span class="row-title t-headline">{{ meetup.title }}</span>
                <span class="row-sub">{{ meetup.when }} · {{ meetupCount }}명 참여</span>
                <span class="row-sub">{{ meetup.where }}</span>
              </span>
              <button type="button" class="btn btn-small" :class="state.meetupJoined ? 'btn-gray' : 'btn-filled'" :aria-pressed="state.meetupJoined" @click="toggleMeetup">
                {{ state.meetupJoined ? '참여 중' : '참여' }}
              </button>
            </div>
          </section>
          <div class="quick">
            <button type="button" class="tile quick-tile" @click="openPost('MEETUP_FIRST_WEEK')">
              <Icon name="calendar" :size="22" :weight="2" />
              <span class="t-headline">첫 주 만남 제안</span>
              <span class="t-foot muted">요일·장소 템플릿</span>
            </button>
            <button type="button" class="tile quick-tile" @click="openPost('WARMUP_STUDY')">
              <Icon name="book" :size="22" :weight="2" />
              <span class="t-headline">워밍업 스터디 모집</span>
              <span class="t-foot muted">카드 범위 같이 보기</span>
            </button>
          </div>
        </div>
      </div>

      <!-- 릴레이 질문방 -->
      <div v-else class="split">
        <div class="col">
          <div class="chips" role="radiogroup" aria-label="과목·제도">
            <button
              v-for="c in filterOptions" :key="c.id" type="button" role="radio"
              class="chip" :class="{ on: filter === c.id, policy: c.policy }" :aria-checked="filter === c.id"
              @click="filter = c.id"
            >{{ c.name }}</button>
          </div>

          <section v-if="faqQs.length" class="section" aria-labelledby="faq-h">
            <div class="section-head"><h2 id="faq-h">자주 묻는 질문</h2></div>
            <div class="group">
              <RouterLink v-for="q in faqQs" :key="q.id" :to="{ name: 'question', params: { id: q.id } }" class="row q-row">
                <span class="row-main">
                  <span class="row-title">{{ q.title }}</span>
                  <span class="row-sub">{{ qLabel(q) }} · 같은 질문 {{ q.asked }}번 · 답변 {{ q.answers.length }}</span>
                </span>
                <Icon class="chev" name="chevron-right" :size="18" :weight="2.4" />
              </RouterLink>
            </div>
          </section>

          <section class="section" aria-labelledby="recent-h">
            <div class="section-head"><h2 id="recent-h">최근 질문</h2></div>
            <div class="group">
              <RouterLink v-for="q in recentQs" :key="q.id" :to="{ name: 'question', params: { id: q.id } }" class="row q-row">
                <span class="row-main">
                  <span class="row-title">{{ q.title }}</span>
                  <span class="row-sub">{{ qLabel(q) }} · {{ relativeTime(q.at, now) }}</span>
                </span>
                <span class="tag" :class="status(q).cls">{{ status(q).label }}</span>
                <Icon class="chev" name="chevron-right" :size="18" :weight="2.4" />
              </RouterLink>
              <div v-if="!recentQs.length" class="empty-q">
                <p class="t-sub muted">아직 질문이 없어요.</p>
                <button type="button" class="btn btn-tinted btn-small" @click="openAsk()">첫 질문하기</button>
              </div>
            </div>
            <p class="section-foot">48시간 동안 답이 없으면 운영팀이 답변자를 찾아 연결해요.</p>
          </section>
        </div>

        <div class="col col-side">
          <p class="relay-note t-sub">
            <Icon name="relay" :size="20" :weight="2" />
            <span>과목 질문은 그 과목을 직전 학기에 들은 재학생과 복학 선배에게, 제도 질문은 먼저 겪어 본 복학생에게 가요. 답변자에게는 주 1회 묶어서 알려요.</span>
          </p>
          <button type="button" class="btn btn-filled btn-block ask-btn" @click="openAsk()">
            <Icon name="bubble" :size="20" :weight="2" /> 질문하기
          </button>
        </div>
      </div>
    </div>

    <!-- 질문 쓰기 시트 -->
    <Sheet v-model:open="askOpen" title="질문하기">
      <template #action>
        <button type="button" class="btn-plain strong" :disabled="!canAsk" :class="{ dis: !canAsk }" @click="submitAsk">올리기</button>
      </template>
      <form class="compose" @submit.prevent="submitAsk">
        <Segmented v-if="ENABLE_POLICY_BRIDGE" v-model="ask.kind" :options="[{ value: 'course', label: '과목 질문' }, { value: 'policy', label: '제도 질문' }]" label="질문 종류" />
        <div v-if="ask.kind === 'course'" class="chips wrap" role="radiogroup" aria-label="과목">
          <button
            v-for="c in pilotCourses" :key="c.id" type="button" role="radio"
            class="chip" :class="{ on: ask.course === c.id }" :aria-checked="ask.course === c.id"
            @click="ask.course = c.id"
          >{{ c.name }}</button>
        </div>
        <div v-else class="chips wrap" role="radiogroup" aria-label="제도">
          <button
            v-for="t in POLICY_TOPICS" :key="t.id" type="button" role="radio"
            class="chip" :class="{ on: ask.topic === t.id }" :aria-checked="ask.topic === t.id"
            @click="ask.topic = t.id"
          >{{ t.label }}</button>
        </div>

        <div class="group fields">
          <label class="sr-only" for="q-title">질문 제목</label>
          <input id="q-title" v-model="ask.title" class="field" type="text" maxlength="60" placeholder="무엇이 궁금한가요?" autocomplete="off">
          <div class="divider" />
          <label class="sr-only" for="q-body">자세한 내용</label>
          <textarea id="q-body" v-model="ask.body" class="field" rows="5" maxlength="600" placeholder="상황을 조금 더 알려 주면 답하기 쉬워요 (선택)" />
        </div>

        <p v-if="askHits.length" class="warn t-foot" role="alert">
          <Icon name="info" :size="16" :weight="2.2" />
          <span>"{{ askHits[0].word }}" — {{ askHits.map(h => h.label).join(', ') }} 관련 내용은 올릴 수 없어요. 그 부분을 지워 주세요.</span>
        </p>

        <div v-if="similar.length" class="similar">
          <p class="caption-up">비슷한 질문이 이미 있어요</p>
          <div class="group">
            <button v-for="q in similar" :key="q.id" type="button" class="row" @click="goSimilar(q.id)">
              <span class="row-main">
                <span class="row-title">{{ q.title }}</span>
                <span class="row-sub">답변 {{ q.answers.length }}{{ q.faq ? ' · FAQ' : '' }}</span>
              </span>
              <Icon class="chev" name="chevron-right" :size="18" :weight="2.4" />
            </button>
          </div>
        </div>

        <ul class="rules t-foot muted">
          <li v-if="ask.kind === 'course'">{{ eul(askTarget) }} 직전 학기에 들은 답변자 2명에게 주 1회 묶어서 알려요.</li>
          <li v-else>제도 답변은 경험담이에요. 최종 확인은 학사팀과 공식 공지에서 해 주세요.</li>
          <li>시험문제와 족보, 교수 평가, 부대 정보는 올릴 수 없어요.</li>
          <li>별명 없이 "복학 예정자"로 보여요.</li>
        </ul>
      </form>
    </Sheet>

    <!-- 기수방 글쓰기 시트 -->
    <Sheet v-model:open="postOpen" title="기수방에 글쓰기" size="medium">
      <template #action>
        <button type="button" class="btn-plain strong" :class="{ dis: !post.text.trim() || postHits.length }" :disabled="!post.text.trim() || !!postHits.length" @click="submitPost">올리기</button>
      </template>
      <form class="compose" @submit.prevent="submitPost">
        <div class="chips wrap" role="radiogroup" aria-label="글 종류">
          <button
            v-for="c in POST_CATEGORIES" :key="c.id" type="button" role="radio"
            class="chip" :class="{ on: post.category === c.id }" :aria-checked="post.category === c.id"
            @click="post.category = c.id"
          >{{ c.label }}</button>
        </div>
        <div class="group fields">
          <label class="sr-only" for="post">글 내용</label>
          <textarea id="post" v-model="post.text" class="field" rows="5" maxlength="400" placeholder="같이 복학하는 사람들에게 하고 싶은 말" />
        </div>
        <p v-if="postHits.length" class="warn t-foot" role="alert">
          <Icon name="info" :size="16" :weight="2.2" />
          <span>"{{ postHits[0].word }}" — {{ postHits.map(h => h.label).join(', ') }} 관련 내용은 올릴 수 없어요.</span>
        </p>
        <p class="t-foot muted rules">{{ ro(state.profile.nickname) }} 올라가요. 부대 위치, 일과, 훈련 이야기는 쓰지 말아 주세요.</p>
      </form>
    </Sheet>
  </div>
</template>

<style scoped>
.seg-wrap { padding: 12px 0 20px; max-width: 520px; }
.icon-btn { width: var(--tap); height: var(--tap); display: grid; place-items: center; color: var(--accent); border-radius: 50%; }
.icon-btn.sm { width: 40px; height: 40px; color: var(--label-2); margin-right: -8px; flex: none; }
.rules-banner {
  display: flex; gap: 8px; align-items: flex-start;
  padding: 10px 14px; margin-bottom: 16px;
  border-radius: var(--radius); background: var(--fill); color: var(--label-2);
}
.rules-banner svg { flex: none; margin-top: 1px; color: var(--accent); }

.feed { margin-top: 16px; }
.cohort-top { padding: 18px 16px 16px; }
.avatars { display: flex; margin-top: 14px; }
.av {
  width: 34px; height: 34px; border-radius: 50%;
  display: grid; place-items: center;
  background: var(--bg-inset); color: var(--label);
  border: 2px solid var(--bg-raised);
  font-size: var(--t-sub); font-weight: 600;
}
.avatars .av + .av { margin-left: -8px; }
.av.me { background: var(--accent); color: var(--accent-on); }
.av.more { background: var(--fill-strong); font-size: var(--t-cap); }
.av.sm { width: 36px; height: 36px; flex: none; border: 0; background: var(--fill); align-self: flex-start; }
.av.sm.me { background: var(--accent); }
.meet { border-top: 0.5px solid var(--separator); padding-top: 13px; padding-bottom: 13px; }
.meet-icon { flex: none; width: 36px; height: 36px; border-radius: 10px; display: grid; place-items: center; background: var(--tag-date-bg); color: var(--tag-date); align-self: flex-start; }
.quick { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 16px; }
.quick-tile { display: grid; gap: 4px; text-align: left; justify-items: start; color: var(--label); }
.quick-tile svg { color: var(--accent); margin-bottom: 4px; }
.quick-tile:hover { background: color-mix(in srgb, var(--bg-raised) 92%, var(--label)); }

.post { align-items: flex-start; padding-top: 13px; padding-bottom: 13px; --sep-inset: 64px; }
.post-meta { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; }
.post-author { font-weight: 600; }
.post-text { margin-top: 4px; }

.chips { display: flex; gap: 8px; overflow-x: auto; padding: 2px 0 4px; margin: 0 calc(var(--gutter) * -1); padding-left: var(--gutter); padding-right: var(--gutter); scrollbar-width: none; }
.chips::-webkit-scrollbar { display: none; }
@media (min-width: 820px) { .chips { flex-wrap: wrap; margin: 0; padding-left: 0; padding-right: 0; } }
.chips.wrap { flex-wrap: wrap; overflow: visible; margin: 0; padding: 0; }
.chip {
  flex: none;
  min-height: 36px; padding: 0 14px; border-radius: 18px;
  background: var(--bg-raised); color: var(--label);
  border: 0.5px solid var(--separator);
  font-size: var(--t-sub); font-weight: 500;
}
.chip.policy { border-style: dashed; }
.chip.on { background: var(--accent); color: var(--accent-on); border-color: transparent; font-weight: 600; }

.relay-note { display: flex; gap: 10px; align-items: flex-start; padding: 14px 16px; border-radius: var(--radius); background: var(--accent-soft); }
.relay-note svg { flex: none; color: var(--accent-soft-label); margin-top: 1px; }
.ask-btn { margin-top: 12px; }
.col-side { margin-top: 24px; }
@media (min-width: 1100px) { .col-side { margin-top: 0; } }
.q-row .row-title { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.empty-q { padding: 20px 16px; display: grid; justify-items: start; gap: 10px; }

.compose { display: grid; gap: 16px; padding-top: 8px; }
.compose .caption-up { margin-bottom: -8px; }
.fields .divider { height: 0.5px; background: var(--separator); margin-left: 16px; }
.warn { display: flex; gap: 6px; align-items: flex-start; color: var(--red); padding: 0 4px; }
.warn svg { flex: none; margin-top: 1px; }
.rules { display: grid; gap: 4px; padding: 0 4px; }
.rules li { position: relative; padding-left: 12px; }
.rules li::before { content: "·"; position: absolute; left: 2px; }
.dis { opacity: 0.35; }
</style>

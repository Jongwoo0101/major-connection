<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import NavBar from '../components/NavBar.vue'
import Icon from '../components/Icon.vue'
import { courseById } from '../data/curriculum'
import { findForbidden } from '../data/people'
import { state, now, addAnswer, report, blinded, REPORT_LIMIT } from '../store'
import { topicLabel } from '../data/policies'
import { relativeTime } from '../utils/semester'
import { eul } from '../utils/josa'
import { confirmDialog, showToast } from '../utils/ui'

const route = useRoute()
const router = useRouter()
const q = computed(() => state.questions.find((x) => x.id === route.params.id && !state.reported.includes(x.id) && !blinded(x)))
if (!q.value) router.replace({ name: 'community', query: { tab: 'relay' } })

const isPolicy = computed(() => q.value?.topic && q.value.topic !== 'MAJOR_COURSE')
const course = computed(() => q.value && (isPolicy.value ? { name: topicLabel(q.value.topic) } : courseById[q.value.course]))
const waitingLong = computed(() => q.value && !q.value.answers.length && (now.value - new Date(q.value.at)) / 3600_000 >= 48)

const reply = ref('')
const hits = computed(() => findForbidden(reply.value))
function send() {
  if (!reply.value.trim() || hits.value.length) return
  addAnswer(q.value.id, reply.value.trim())
  reply.value = ''
  showToast('답변을 남겼어요')
}

async function doReport() {
  const ok = await confirmDialog({
    title: '이 질문을 신고할까요?',
    message: `나에게는 바로 가려지고, 신고가 ${REPORT_LIMIT}번 쌓이면 모두에게 가려져요.`,
    confirm: '신고', destructive: true,
  })
  if (ok) { report(q.value.id); showToast('신고했어요. 운영팀이 확인할게요'); router.replace({ name: 'community', query: { tab: 'relay' } }) }
}
</script>

<template>
  <div v-if="q">
    <NavBar :title="course.name" :large="false" :back="{ name: 'community', query: { tab: 'relay' } }" back-label="질문방">
      <template #trailing>
        <button v-if="!q.mine" type="button" class="icon-btn" aria-label="이 질문 신고" @click="doReport">
          <Icon name="flag" :size="21" :weight="2" />
        </button>
      </template>
    </NavBar>

    <div class="page">
      <article class="qa">
        <p class="meta t-foot muted">
          <span v-if="q.faq" class="tag tag-accent">FAQ</span>
          {{ course.name }} · 복학 예정자 · {{ relativeTime(q.at, now) }}
          <template v-if="q.asked > 1"> · 같은 질문 {{ q.asked }}번</template>
        </p>
        <h2 class="t-title2">{{ q.title }}</h2>
        <p v-if="q.body" class="t-body body">{{ q.body }}</p>
      </article>

      <section class="section" aria-labelledby="ans-h">
        <div class="section-head"><h2 id="ans-h">답변 {{ q.answers.length }}</h2></div>
        <p v-if="isPolicy" class="policy-note t-foot">경험담이에요. 학칙은 대학마다 달라요. 최종 확인은 학사팀과 공식 공지에서 해 주세요.</p>
        <ul v-if="q.answers.length" class="group">
          <li v-for="(a, i) in q.answers" :key="i" class="row ans">
            <div class="row-main">
              <p class="ans-meta"><span class="t-sub by" :class="{ mine: a.mine }">{{ a.by }}</span> <span class="t-foot muted">{{ relativeTime(a.at, now) }}</span></p>
              <p class="t-body">{{ a.text }}</p>
            </div>
          </li>
        </ul>
        <div v-else class="group waiting">
          <Icon :name="waitingLong ? 'relay' : 'clock'" :size="22" :weight="2" />
          <p class="t-sub">
            <template v-if="waitingLong">48시간이 지나 운영팀이 답변자를 찾고 있어요. 연결되면 알려 드릴게요.</template>
            <template v-else>{{ isPolicy ? '먼저 겪어 본 복학생' : `${eul(course.name)} 직전 학기에 들은 답변자` }}에게 이번 주 묶음 알림으로 전달돼요.</template>
          </p>
        </div>
      </section>

      <section class="section" aria-labelledby="reply-h">
        <div class="section-head"><h2 id="reply-h">답변 남기기</h2></div>
        <form class="group reply" @submit.prevent="send">
          <label for="reply" class="sr-only">답변 내용</label>
          <textarea id="reply" v-model="reply" class="field" rows="3" maxlength="600" placeholder="이 과목을 들어 봤다면 경험을 나눠 주세요" />
          <div class="reply-bar">
            <p v-if="hits.length" class="warn t-foot" role="alert">"{{ hits[0].word }}" — {{ hits.map(h => h.label).join(', ') }} 관련 내용은 올릴 수 없어요.</p>
            <span v-else class="t-foot muted">자기 말로만 써 주세요. 교재·강의자료는 옮기지 않아요.</span>
            <button type="submit" class="send" :disabled="!reply.trim() || !!hits.length" aria-label="답변 보내기">
              <Icon name="arrow-up" :size="18" :weight="2.6" />
            </button>
          </div>
        </form>
      </section>
    </div>
  </div>
</template>

<style scoped>
.icon-btn { width: var(--tap); height: var(--tap); display: grid; place-items: center; color: var(--accent); }
.qa { padding-top: 12px; display: grid; gap: 8px; }
.meta { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.body { color: var(--label); }
.ans { align-items: flex-start; padding-top: 13px; padding-bottom: 13px; }
.ans-meta { display: flex; gap: 6px; align-items: baseline; margin-bottom: 2px; }
.by { font-weight: 600; }
.by.mine { color: var(--accent); }
.policy-note { padding: 10px 14px; margin-bottom: 10px; border-radius: var(--radius); background: var(--tag-change-bg); color: var(--label); }
@media (min-width: 820px) { .page { max-width: 860px; margin: 0; } }
.waiting { display: flex; gap: 12px; align-items: flex-start; padding: 16px; color: var(--label-2); }
.waiting svg { flex: none; }
.waiting p { color: var(--label); }
.reply-bar { display: flex; align-items: center; gap: 12px; padding: 0 12px 12px 16px; }
.reply-bar > :first-child { flex: 1; }
.warn { color: var(--red); }
.send {
  flex: none; width: 34px; height: 34px; border-radius: 50%;
  display: grid; place-items: center;
  background: var(--accent); color: var(--accent-on);
}
.send:disabled { background: var(--fill-strong); color: var(--label-2); cursor: default; }
</style>

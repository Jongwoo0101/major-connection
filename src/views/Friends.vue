<script setup>
// 사람 — 친구 목록, 친구 요청, 코드로 추가, 같은 기수 추천, 받은 응원
import { ref, computed } from 'vue'
import NavBar from '../components/NavBar.vue'
import Icon from '../components/Icon.vue'
import Sheet from '../components/Sheet.vue'
import Toggle from '../components/Toggle.vue'
import { cohortMembers } from '../data/people'
import { directory } from '../data/friends'
import { bridges } from '../data/curriculum'
import {
  state, now, acceptRequest, declineRequest, findByCode, addFriend, requestFriend,
} from '../store'
import { semIndex, semLabelLong, relativeTime } from '../utils/semester'
import { showToast } from '../utils/ui'

const mySem = computed(() => semIndex(state.profile.returnSem))
const sameCohort = (f) => semIndex(f.returnSem) === mySem.value
const progressOf = (f) => {
  const entries = Object.entries(f.progress || {})
  const done = entries.reduce((n, [, v]) => n + v, 0)
  const total = entries.filter(([k]) => bridges[k]).length * 5
  return { done, total }
}

const suggestions = computed(() => {
  const taken = new Set([...state.friends.map((f) => f.nickname), ...state.friendRequests.map((r) => r.nickname), state.profile.nickname])
  return cohortMembers.filter((m) => !taken.has(m)).slice(0, 5)
})

function accept(r) { acceptRequest(r.id); showToast(`${r.nickname}님과 친구가 됐어요`) }
function decline(r) { declineRequest(r.id); showToast('요청을 거절했어요') }
function request(name) { requestFriend(name); showToast(`${name}님에게 친구 요청을 보냈어요`) }

/* 코드로 추가 */
const addOpen = ref(false)
const code = ref('')
const found = ref(null)
const searched = ref(false)
function openAdd() { code.value = ''; found.value = null; searched.value = false; addOpen.value = true }
function search() {
  searched.value = true
  found.value = findByCode(code.value)
}
function confirmAdd() {
  if (!found.value) return
  if (addFriend(found.value)) showToast(`${found.value.nickname}님을 친구로 추가했어요`)
  else showToast('이미 친구예요')
  addOpen.value = false
}

async function copyCode() {
  try { await navigator.clipboard.writeText(state.profile.friendCode); showToast('친구 코드를 복사했어요') }
  catch { showToast(state.profile.friendCode) }
}
</script>

<template>
  <div>
    <NavBar title="사람">
      <template #trailing>
        <button type="button" class="icon-btn" aria-label="친구 추가" @click="openAdd"><Icon name="person-add" :size="23" :weight="2" /></button>
      </template>
      <template #under>
        <p class="t-sub muted sub">같이 복학하는 사람, 먼저 복학한 선배와 친구가 되어 서로 응원해요.</p>
      </template>
    </NavBar>

    <div class="page split">
      <div class="col">
        <section v-if="state.friendRequests.length" class="section first" aria-labelledby="req-h">
          <div class="section-head"><h2 id="req-h">받은 친구 요청</h2></div>
          <ul class="group">
            <li v-for="r in state.friendRequests" :key="r.id" class="row person">
              <span class="av" aria-hidden="true">{{ r.nickname.slice(0, 1) }}</span>
              <span class="row-main">
                <span class="row-title t-headline">{{ r.nickname }}</span>
                <span class="row-sub">{{ semLabelLong(r.returnSem) }} 복학{{ sameCohort(r) ? ' · 같은 기수' : '' }} · {{ relativeTime(r.at, now) }}</span>
              </span>
              <span class="actions">
                <button type="button" class="btn btn-small btn-filled" @click="accept(r)">수락</button>
                <button type="button" class="btn btn-small btn-gray" @click="decline(r)">거절</button>
              </span>
            </li>
          </ul>
        </section>

        <section class="section" :class="{ first: !state.friendRequests.length }" aria-labelledby="fr-h">
          <div class="section-head">
            <h2 id="fr-h">친구 {{ state.friends.length }}</h2>
            <button type="button" class="btn-plain more" @click="openAdd">코드로 추가</button>
          </div>
          <div class="group">
            <RouterLink v-for="f in state.friends" :key="f.id" :to="{ name: 'friend', params: { id: f.id } }" class="row person">
              <span class="av" aria-hidden="true">{{ f.nickname.slice(0, 1) }}</span>
              <span class="row-main">
                <span class="row-title t-headline">{{ f.nickname }}</span>
                <span class="row-sub">{{ semLabelLong(f.returnSem) }} 복학{{ sameCohort(f) ? ' · 같은 기수' : '' }}</span>
              </span>
              <span v-if="progressOf(f).total" class="prog">
                <span class="t-foot muted num">복습 {{ progressOf(f).done }}/{{ progressOf(f).total }}</span>
                <span class="mini-bar" aria-hidden="true"><span :style="{ width: `${(progressOf(f).done / progressOf(f).total) * 100}%` }" /></span>
              </span>
              <Icon class="chev" name="chevron-right" :size="18" :weight="2.4" />
            </RouterLink>
            <div v-if="!state.friends.length" class="empty">
              <p class="t-sub muted">아직 친구가 없어요. 같은 기수 사람에게 요청해 보세요.</p>
            </div>
          </div>
        </section>

        <section v-if="suggestions.length" class="section" aria-labelledby="sg-h">
          <div class="section-head"><h2 id="sg-h">같은 기수 추천</h2></div>
          <ul class="group">
            <li v-for="m in suggestions" :key="m" class="row person">
              <span class="av soft" aria-hidden="true">{{ m.slice(0, 1) }}</span>
              <span class="row-main">
                <span class="row-title">{{ m }}</span>
                <span class="row-sub">{{ semLabelLong(state.profile.returnSem) }} 복학 기수방</span>
              </span>
              <button v-if="!state.sentRequests.includes(m)" type="button" class="btn btn-small btn-tinted" @click="request(m)">요청</button>
              <span v-else class="t-foot muted">요청함</span>
            </li>
          </ul>
        </section>
      </div>

      <div class="col col-side">
        <section class="group code-card" aria-labelledby="code-h">
          <h2 id="code-h" class="t-foot muted">내 친구 코드</h2>
          <p class="code num">{{ state.profile.friendCode }}</p>
          <button type="button" class="btn btn-tinted btn-block" @click="copyCode"><Icon name="copy" :size="18" :weight="2" /> 복사하기</button>
          <p class="t-foot muted">친구에게 이 코드를 알려 주면 바로 추가돼요.</p>
        </section>

        <section class="section" aria-labelledby="ch-h">
          <div class="section-head"><h2 id="ch-h">받은 응원</h2></div>
          <ul class="group">
            <li v-for="c in state.cheersReceived" :key="c.id" class="row">
              <span class="heart" aria-hidden="true"><Icon name="heart" :size="18" :weight="2" /></span>
              <span class="row-main"><span class="row-title">{{ c.text }}</span><span class="row-sub">{{ c.from }} · {{ relativeTime(c.at, now) }}</span></span>
            </li>
            <li v-if="!state.cheersReceived.length" class="row t-sub muted">아직 받은 응원이 없어요.</li>
          </ul>
        </section>

        <section class="section" aria-labelledby="pv-h">
          <div class="section-head"><h2 id="pv-h">친구에게 보이는 것</h2></div>
          <div class="group">
            <div class="row">
              <span class="row-main"><span class="row-title">복습 진도 보여 주기</span><span class="row-sub">카드 몇 장 봤는지만</span></span>
              <Toggle v-model="state.shareProgress" label="친구에게 복습 진도 보여 주기" />
            </div>
          </div>
          <p class="section-foot">별명, 학과, 복학 학기만 보여요. 입대일·전역일, 부대, 체크인 정보는 친구에게도 보이지 않아요.</p>
        </section>
      </div>
    </div>

    <Sheet v-model:open="addOpen" title="코드로 친구 추가" size="medium">
      <form class="add" @submit.prevent="search">
        <div class="group code-field">
          <label for="fcode" class="sr-only">친구 코드</label>
          <input id="fcode" v-model="code" class="field num" type="text" placeholder="SOL-0000" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="8">
          <button type="submit" class="btn btn-small btn-filled" :disabled="code.trim().length < 6">찾기</button>
        </div>
        <div v-if="found" class="group row person">
          <span class="av" aria-hidden="true">{{ found.nickname.slice(0, 1) }}</span>
          <span class="row-main"><span class="row-title t-headline">{{ found.nickname }}</span><span class="row-sub">{{ semLabelLong(found.returnSem) }} 복학{{ sameCohort(found) ? ' · 같은 기수' : '' }}</span></span>
          <button type="button" class="btn btn-small btn-filled" @click="confirmAdd">추가</button>
        </div>
        <p v-else-if="searched" class="t-foot err">그 코드의 사람을 찾지 못했어요. 대문자와 숫자를 다시 확인해 주세요.</p>
        <p class="t-foot muted">시연용 코드: {{ directory.map(d => d.code).join(', ') }}</p>
      </form>
    </Sheet>
  </div>
</template>

<style scoped>
.sub { margin-top: 2px; padding-bottom: 20px; }
.icon-btn { width: var(--tap); height: var(--tap); display: grid; place-items: center; color: var(--accent); }
.section.first { margin-top: 0; }
.person { --sep-inset: 68px; padding-top: 11px; padding-bottom: 11px; }
.av {
  flex: none; width: 40px; height: 40px; border-radius: 50%;
  display: grid; place-items: center;
  background: var(--accent-soft); color: var(--accent-soft-label);
  font-weight: 700;
}
.av.soft { background: var(--fill); color: var(--label); }
.actions { display: flex; gap: 6px; }
.prog { display: grid; justify-items: end; gap: 4px; }
.mini-bar { width: 64px; height: 5px; border-radius: 3px; background: var(--fill); overflow: hidden; }
.mini-bar span { display: block; height: 100%; background: var(--accent); }
.empty { padding: 16px; }
.code-card { padding: 18px 16px; display: grid; gap: 10px; }
.code { font-size: var(--t-title1); font-weight: 800; letter-spacing: 0.06em; }
.heart { flex: none; width: 32px; height: 32px; border-radius: 9px; display: grid; place-items: center; background: var(--tag-gone-bg); color: var(--tag-gone); }
.col-side { margin-top: 32px; }
@media (min-width: 1100px) { .col-side { margin-top: 0; } }
.add { display: grid; gap: 14px; padding-top: 6px; }
.code-field { display: flex; align-items: center; padding-right: 10px; }
.code-field .field { letter-spacing: 0.06em; text-transform: uppercase; }
.err { color: var(--red); }
</style>

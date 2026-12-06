<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import NavBar from '../components/NavBar.vue'
import Icon from '../components/Icon.vue'
import { bridges, courseById } from '../data/curriculum'
import { CHEER_PRESETS } from '../data/friends'
import { state, now, sendCheer, removeFriend } from '../store'
import { semIndex, semLabelLong, relativeTime } from '../utils/semester'
import { confirmDialog, showToast } from '../utils/ui'

const route = useRoute()
const router = useRouter()
const f = computed(() => state.friends.find((x) => x.id === route.params.id))
if (!f.value) router.replace({ name: 'people' })

const same = computed(() => f.value && semIndex(f.value.returnSem) === semIndex(state.profile.returnSem))
const courses = computed(() => Object.entries(f.value?.progress || {})
  .filter(([id]) => bridges[id])
  .map(([id, done]) => ({
    id, name: courseById[id].name, done, total: bridges[id].cards.length,
    mine: bridges[id].cards.filter((c) => state.doneCards.includes(c.id)).length,
  })))
const sent = computed(() => state.cheersSent.filter((c) => c.to === f.value?.id))

function cheer(text) {
  sendCheer(f.value.id, text)
  showToast(`${f.value.nickname}님에게 응원을 보냈어요`)
}
async function unfriend() {
  const ok = await confirmDialog({ title: `${f.value.nickname}님과 친구를 끊을까요?`, message: '상대에게 알림은 가지 않아요.', confirm: '친구 끊기', destructive: true })
  if (ok) { removeFriend(f.value.id); router.replace({ name: 'people' }) }
}
</script>

<template>
  <div v-if="f">
    <NavBar :title="f.nickname" :large="false" :back="{ name: 'people' }" back-label="사람" />
    <div class="page">
      <header class="hero">
        <span class="av" aria-hidden="true">{{ f.nickname.slice(0, 1) }}</span>
        <h2 class="t-title1">{{ f.nickname }}</h2>
        <p class="t-sub muted">{{ semLabelLong(f.returnSem) }} 복학 <span v-if="same" class="tag tag-accent">같은 기수</span></p>
      </header>

      <div class="split">
        <div class="col">
          <section class="section first" aria-labelledby="pg-h">
            <div class="section-head"><h2 id="pg-h">복습 진도</h2></div>
            <ul class="group">
              <li v-for="c in courses" :key="c.id" class="row prog-row">
                <span class="row-main">
                  <span class="row-title t-headline">{{ c.name }}</span>
                  <span class="bars">
                    <span class="bar-line"><span class="who t-foot">{{ f.nickname }}</span><span class="track"><span :style="{ width: `${(c.done / c.total) * 100}%` }" /></span><span class="t-foot num">{{ c.done }}/{{ c.total }}</span></span>
                    <span class="bar-line me"><span class="who t-foot">나</span><span class="track"><span :style="{ width: `${(c.mine / c.total) * 100}%` }" /></span><span class="t-foot num">{{ c.mine }}/{{ c.total }}</span></span>
                  </span>
                </span>
              </li>
              <li v-if="!courses.length" class="row t-sub muted">공유한 진도가 없어요.</li>
            </ul>
          </section>
        </div>
        <div class="col col-side">
          <section class="section first" aria-labelledby="cheer-h">
            <div class="section-head"><h2 id="cheer-h">응원 보내기</h2></div>
            <div class="cheers">
              <button v-for="t in CHEER_PRESETS" :key="t" type="button" class="chip" @click="cheer(t)">
                <Icon name="heart" :size="16" :weight="2" /> {{ t }}
              </button>
            </div>
            <ul v-if="sent.length" class="group sent">
              <li v-for="c in sent.slice(0, 4)" :key="c.id" class="row"><span class="row-main"><span class="row-title">{{ c.text }}</span><span class="row-sub">보냄 · {{ relativeTime(c.at, now) }}</span></span></li>
            </ul>
          </section>
          <section class="section">
            <div class="group"><button type="button" class="row danger" @click="unfriend"><span class="row-main row-title">친구 끊기</span></button></div>
          </section>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.hero { display: grid; justify-items: center; gap: 6px; padding: 12px 0 28px; text-align: center; }
.hero p { display: flex; align-items: center; gap: 6px; }
.av {
  width: 84px; height: 84px; border-radius: 50%;
  display: grid; place-items: center;
  background: var(--accent); color: var(--accent-on);
  font-size: var(--t-title1); font-weight: 800; margin-bottom: 4px;
}
.section.first { margin-top: 0; }
.prog-row { padding-top: 14px; padding-bottom: 14px; }
.bars { display: grid; gap: 6px; margin-top: 8px; }
.bar-line { display: grid; grid-template-columns: 64px 1fr 36px; align-items: center; gap: 10px; }
.who { color: var(--label-2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.track { height: 8px; border-radius: 4px; background: var(--fill); overflow: hidden; }
.track span { display: block; height: 100%; background: var(--label-2); border-radius: 4px; }
.me .track span { background: var(--accent); }
.me .who { color: var(--accent); font-weight: 600; }
.cheers { display: flex; flex-wrap: wrap; gap: 8px; }
.chip {
  display: inline-flex; align-items: center; gap: 6px;
  min-height: 40px; padding: 0 14px; border-radius: 20px;
  background: var(--bg-raised); border: 0.5px solid var(--separator);
  font-size: var(--t-sub);
}
.chip svg { color: var(--tag-gone); }
.chip:active { transform: scale(0.97); }
.sent { margin-top: 14px; }
.danger .row-title { color: var(--red); text-align: center; }
.col-side { margin-top: 32px; }
@media (min-width: 1100px) { .col-side { margin-top: 0; } }
</style>

<script setup>
// 큰 제목 내비게이션 바. 스크롤하면 큰 제목이 접히고 가운데 작은 제목과 재질 배경이 나타난다.
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import Icon from './Icon.vue'

const props = defineProps({
  title: { type: String, required: true },
  large: { type: Boolean, default: true },
  back: { type: [Object, String, Boolean], default: null },
  backLabel: { type: String, default: '뒤로' },
})

const router = useRouter()
const scrolled = ref(false)
const onScroll = () => { scrolled.value = window.scrollY > (props.large ? 44 : 2) }
onMounted(() => { onScroll(); window.addEventListener('scroll', onScroll, { passive: true }) })
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))

function goBack() {
  if (typeof props.back === 'object' || typeof props.back === 'string') {
    if (window.history.state?.back) router.back()
    else router.replace(props.back)
  } else router.back()
}
</script>

<template>
  <header class="nav" :class="{ scrolled, compact: !large }">
    <div class="bar">
      <div class="side lead">
        <button v-if="back" class="back" type="button" @click="goBack">
          <Icon name="chevron-left" :size="24" :weight="2.4" />
          <span>{{ backLabel }}</span>
        </button>
        <slot name="leading" />
      </div>
      <p class="inline-title" :aria-hidden="large ? 'true' : undefined">{{ title }}</p>
      <div class="side trail"><slot name="trailing" /></div>
    </div>
  </header>
  <div v-if="large" class="large-wrap">
    <h1 class="t-large">{{ title }}</h1>
    <slot name="under" />
  </div>
  <h1 v-else class="sr-only">{{ title }}</h1>
</template>

<style scoped>
.nav {
  position: sticky; top: 0; z-index: 30;
  padding-top: env(safe-area-inset-top);
  transition: background-color 0.2s var(--ease), border-color 0.2s var(--ease);
  border-bottom: 0.5px solid transparent;
}
.nav.scrolled, .nav.compact.scrolled {
  background: var(--material);
  -webkit-backdrop-filter: blur(24px) saturate(180%);
  backdrop-filter: blur(24px) saturate(180%);
  border-bottom-color: var(--separator);
}
.bar {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  height: 52px;
  padding: 0 8px;
  max-width: 760px; margin: 0 auto;
}
@media (min-width: 820px) {
  .bar { max-width: none; padding: 0 24px; }
}
.side { display: flex; align-items: center; min-width: 0; }
.trail { justify-content: flex-end; gap: 4px; }
.back {
  display: inline-flex; align-items: center; gap: 0;
  min-height: var(--tap); padding: 0 8px 0 2px;
  color: var(--accent);
  font-size: var(--t-body);
}
.inline-title {
  font-size: var(--t-body); font-weight: 600;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  max-width: 52vw;
  opacity: 0; transform: translateY(4px);
  transition: opacity 0.2s var(--ease), transform 0.2s var(--ease);
}
.scrolled .inline-title, .compact .inline-title { opacity: 1; transform: none; }
.large-wrap {
  padding: 2px var(--gutter) 0;
  max-width: 720px; margin: 0 auto;
}
@media (min-width: 820px) {
  .large-wrap { max-width: none; padding: 8px 40px 0; }
}
</style>

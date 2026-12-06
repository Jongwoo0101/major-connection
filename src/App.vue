<script setup>
import { computed, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import AppNav from './components/AppNav.vue'
import Dialogs from './components/Dialogs.vue'
import { startClock, stopClock } from './store'

const route = useRoute()
const showNav = computed(() => !route.meta.hideNav)
onMounted(() => startClock(30_000))
onBeforeUnmount(stopClock)
</script>

<template>
  <a class="skip sr-only" href="#main">본문으로 건너뛰기</a>
  <AppNav v-if="showNav" />
  <main id="main" :class="{ 'has-nav': showNav }">
    <RouterView v-slot="{ Component }">
      <component :is="Component" />
    </RouterView>
  </main>
  <Dialogs />
</template>

<style>
main { min-height: 100dvh; }
@media (min-width: 820px) {
  main.has-nav { padding-left: 248px; }
}
</style>

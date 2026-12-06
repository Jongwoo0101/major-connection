<script setup>
// 아래에서 올라오는 시트. 한 번에 하나, 손잡이를 끌어내리거나 Esc·취소로 닫는다.
import { ref, watch, nextTick, onBeforeUnmount } from 'vue'

const props = defineProps({
  open: Boolean,
  title: { type: String, default: '' },
  cancelLabel: { type: String, default: '취소' },
  size: { type: String, default: 'large' }, // 'large' | 'medium'
})
const emit = defineEmits(['update:open', 'close'])

const panel = ref(null)
const dragY = ref(0)
let startY = null
let lastFocus = null

function close() {
  emit('update:open', false)
  emit('close')
}
function onKey(e) { if (e.key === 'Escape') close() }

watch(() => props.open, async (v) => {
  if (v) {
    lastFocus = document.activeElement
    document.documentElement.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    await nextTick()
    const f = panel.value?.querySelector('[autofocus], input, textarea, select, button:not(.grab)')
    ;(f || panel.value)?.focus({ preventScroll: true })
  } else {
    document.documentElement.style.overflow = ''
    window.removeEventListener('keydown', onKey)
    dragY.value = 0
    lastFocus?.focus?.({ preventScroll: true })
  }
})
onBeforeUnmount(() => {
  document.documentElement.style.overflow = ''
  window.removeEventListener('keydown', onKey)
})

function down(e) {
  // 버튼(취소·올리기)에서 시작한 클릭은 끌기로 잡지 않는다 — 웹에서 버튼이 안 눌리던 문제
  if (e.target.closest('button, a, input, textarea')) return
  if (e.pointerType === 'mouse' && e.button !== 0) return
  startY = e.clientY
  e.currentTarget.setPointerCapture?.(e.pointerId)
}
function move(e) { if (startY !== null) dragY.value = Math.max(0, e.clientY - startY) }
function up() {
  if (startY === null) return
  if (dragY.value > 110) close()
  dragY.value = 0
  startY = null
}
</script>

<template>
  <Teleport to="body">
    <Transition name="scrim"><div v-if="open" class="scrim" @click="close" /></Transition>
    <Transition name="sheet">
      <section
        v-if="open" ref="panel" class="sheet" :class="size"
        role="dialog" aria-modal="true" :aria-label="title" tabindex="-1"
        :style="dragY ? { transform: `translateY(${dragY}px)`, transition: 'none' } : null"
      >
        <div class="grab-zone" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up">
          <span class="grab" aria-hidden="true" />
          <header class="head">
            <button type="button" class="btn-plain" @click="close">{{ cancelLabel }}</button>
            <h2 class="t-headline title">{{ title }}</h2>
            <div class="trail"><slot name="action" /></div>
          </header>
        </div>
        <div class="body"><slot /></div>
      </section>
    </Transition>
  </Teleport>
</template>

<style scoped>
.scrim { position: fixed; inset: 0; z-index: 90; background: var(--scrim); }
.sheet {
  position: fixed; z-index: 100;
  left: 0; right: 0; bottom: 0;
  margin: 0 auto;
  max-width: 640px;
  max-height: calc(100dvh - 48px);
  display: flex; flex-direction: column;
  background: var(--bg);
  border-radius: 16px 16px 0 0;
  box-shadow: 0 -4px 30px rgba(0, 0, 0, 0.18);
  transition: transform 0.38s var(--spring);
  outline: none;
}
.sheet.large { height: calc(100dvh - 48px); }
.sheet.medium { height: auto; }
@media (min-width: 820px) {
  .sheet { bottom: auto; top: 50%; transform: translateY(-50%); border-radius: 16px; max-height: min(760px, calc(100dvh - 80px)); }
  .sheet.large { height: min(760px, calc(100dvh - 80px)); }
}
.grab-zone { touch-action: none; flex: none; }
.grab { display: block; width: 36px; height: 5px; border-radius: 3px; background: var(--separator-strong); margin: 6px auto 0; }
.head {
  display: grid; grid-template-columns: 1fr auto 1fr; align-items: center;
  min-height: 48px; padding: 0 8px;
}
.title { text-align: center; }
.trail { display: flex; justify-content: flex-end; }
.body { flex: 1; overflow-y: auto; padding: 4px var(--gutter) calc(24px + env(safe-area-inset-bottom)); overscroll-behavior: contain; }

.scrim-enter-active, .scrim-leave-active { transition: opacity 0.3s var(--ease); }
.scrim-enter-from, .scrim-leave-to { opacity: 0; }
.sheet-enter-active, .sheet-leave-active { transition: transform 0.38s var(--spring), opacity 0.2s; }
.sheet-enter-from, .sheet-leave-to { transform: translateY(100%); }
@media (min-width: 820px) {
  .sheet-enter-from, .sheet-leave-to { transform: translateY(-46%); opacity: 0; }
}
</style>

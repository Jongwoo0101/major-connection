<script setup>
import { watch, ref, nextTick } from 'vue'
import { dialog, closeDialog, toast } from '../utils/ui'

const cancelBtn = ref(null)
watch(() => dialog.open, async (v) => { if (v) { await nextTick(); cancelBtn.value?.focus() } })
function onKey(e) { if (e.key === 'Escape') closeDialog(false) }
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="dialog.open" class="alert-scrim" @keydown="onKey">
        <div class="alert" role="alertdialog" aria-modal="true" aria-labelledby="alert-title" aria-describedby="alert-msg">
          <div class="alert-text">
            <h2 id="alert-title" class="t-headline">{{ dialog.title }}</h2>
            <p v-if="dialog.message" id="alert-msg" class="t-foot">{{ dialog.message }}</p>
          </div>
          <div class="alert-actions">
            <button ref="cancelBtn" type="button" class="a-btn" @click="closeDialog(false)">취소</button>
            <button type="button" class="a-btn strong" :class="{ danger: dialog.destructive }" @click="closeDialog(true)">{{ dialog.confirm }}</button>
          </div>
        </div>
      </div>
    </Transition>

    <div class="toast-wrap" aria-live="polite" role="status">
      <Transition name="toast">
        <p v-if="toast.text" :key="toast.key" class="toast">{{ toast.text }}</p>
      </Transition>
    </div>
  </Teleport>
</template>

<style scoped>
.alert-scrim { position: fixed; inset: 0; z-index: 200; display: grid; place-items: center; background: var(--scrim); padding: 24px; }
.alert {
  width: min(290px, 100%);
  border-radius: 16px;
  background: var(--bg-raised);
  box-shadow: var(--shadow-float);
  overflow: hidden;
  text-align: center;
}
.alert-text { padding: 20px 16px 16px; display: grid; gap: 4px; }
.alert-actions { display: grid; grid-template-columns: 1fr 1fr; border-top: 0.5px solid var(--separator); }
.a-btn { min-height: 46px; color: var(--accent); font-size: var(--t-body); }
.a-btn + .a-btn { border-left: 0.5px solid var(--separator); }
.a-btn.strong { font-weight: 600; }
.a-btn.danger { color: var(--red); }
.a-btn:active { background: var(--fill); }

.toast-wrap { position: fixed; z-index: 150; left: 0; right: 0; bottom: calc(96px + env(safe-area-inset-bottom)); display: flex; justify-content: center; pointer-events: none; }
@media (min-width: 820px) { .toast-wrap { bottom: 32px; padding-left: 248px; } }
.toast {
  padding: 11px 18px;
  border-radius: 999px;
  background: var(--material);
  -webkit-backdrop-filter: blur(24px) saturate(180%);
  backdrop-filter: blur(24px) saturate(180%);
  border: 0.5px solid var(--material-border);
  box-shadow: var(--shadow-float);
  font-size: var(--t-sub); font-weight: 600;
}
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s var(--ease); }
.fade-enter-from, .fade-leave-to { opacity: 0; }
.fade-enter-active .alert { transition: transform 0.25s var(--spring); }
.fade-enter-from .alert { transform: scale(1.1); }
.toast-enter-active, .toast-leave-active { transition: opacity 0.25s var(--ease), transform 0.25s var(--spring); }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateY(8px); }
</style>

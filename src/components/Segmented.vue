<script setup>
// 세그먼트 컨트롤 — 같은 화면 안에서 보기를 바꿀 때만 쓴다.
const props = defineProps({
  modelValue: { type: [String, Number], required: true },
  options: { type: Array, required: true }, // [{ value, label }]
  label: { type: String, default: '' },
})
const emit = defineEmits(['update:modelValue'])

function onKey(e, i) {
  const n = props.options.length
  let j = null
  if (e.key === 'ArrowRight') j = (i + 1) % n
  if (e.key === 'ArrowLeft') j = (i - 1 + n) % n
  if (j !== null) {
    e.preventDefault()
    emit('update:modelValue', props.options[j].value)
    e.currentTarget.parentElement.children[j]?.focus()
  }
}
</script>

<template>
  <div class="seg" role="radiogroup" :aria-label="label" :style="{ '--n': options.length, '--i': options.findIndex(o => o.value === modelValue) }">
    <span class="thumb" aria-hidden="true" />
    <button
      v-for="(o, i) in options" :key="o.value" type="button"
      role="radio" :aria-checked="o.value === modelValue"
      :tabindex="o.value === modelValue ? 0 : -1"
      class="seg-btn" :class="{ on: o.value === modelValue }"
      @click="emit('update:modelValue', o.value)" @keydown="onKey($event, i)"
    >{{ o.label }}</button>
  </div>
</template>

<style scoped>
.seg {
  position: relative;
  display: grid; grid-template-columns: repeat(var(--n), 1fr);
  padding: 2px;
  border-radius: 9px;
  background: var(--fill);
}
.thumb {
  position: absolute; top: 2px; bottom: 2px; left: 2px;
  width: calc((100% - 4px) / var(--n));
  transform: translateX(calc(100% * var(--i)));
  border-radius: 7px;
  background: var(--bg-raised);
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.12), 0 0 0 0.5px rgba(0, 0, 0, 0.04);
  transition: transform 0.3s var(--spring);
}
@media (prefers-color-scheme: dark) { .thumb { background: #636366; } }
.seg-btn {
  position: relative;
  min-height: 34px;
  font-size: var(--t-sub);
  font-weight: 500;
  border-radius: 7px;
}
.seg-btn.on { font-weight: 600; }
</style>

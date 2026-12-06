<script setup>
defineProps({ modelValue: Boolean, label: { type: String, required: true } })
defineEmits(['update:modelValue'])
</script>

<template>
  <button
    type="button" role="switch" class="sw" :class="{ on: modelValue }"
    :aria-checked="modelValue" :aria-label="label"
    @click="$emit('update:modelValue', !modelValue)"
  ><span class="knob" /></button>
</template>

<style scoped>
.sw {
  position: relative; flex: none;
  width: 51px; height: 31px; border-radius: 16px;
  background: var(--fill-strong);
  transition: background-color 0.2s var(--ease);
}
.sw.on { background: var(--accent); }
.knob {
  position: absolute; top: 2px; left: 2px;
  width: 27px; height: 27px; border-radius: 50%;
  background: #fff;
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.15), 0 1px 1px rgba(0, 0, 0, 0.16);
  transition: transform 0.25s var(--spring);
}
.sw.on .knob { transform: translateX(20px); }
</style>

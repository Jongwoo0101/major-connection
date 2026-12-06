<script setup>
// 학기 트랙 — 이 앱의 상징 요소. 학교에 있던 학기는 실선, 비어 있는 학기는 점선,
// 복학 학기에서 다시 실선으로 이어진다. "끊긴 흐름을 잇는다"를 그대로 그린 것.
import { computed } from 'vue'
import { semIndex, fromIndex, semShort, semLabel } from '../utils/semester'

const props = defineProps({
  lastDone: { type: Object, required: true }, // {year, term}
  current: { type: Object, required: true },
  target: { type: Object, required: true },
})

const cols = computed(() => {
  const a = semIndex(props.lastDone)
  const r = semIndex(props.target)
  const c = semIndex(props.current)
  const from = a - 1
  const to = Math.max(r + 1, c)
  const solid = (i) => i <= a || i >= r
  // i → i+1 구간이 실선인가: 둘 다 학교에 있던 학기이거나, 공백 없이 바로 복학할 때
  const seg = (i) => i + 1 <= a || i >= r || (i === a && r === a + 1)
  const list = []
  for (let i = from; i <= to; i++) {
    list.push({
      i,
      label: semShort(fromIndex(i)),
      left: i === from ? 'none' : seg(i - 1) ? 'solid' : 'gap',
      right: i === to ? 'none' : seg(i) ? 'solid' : 'gap',
      kind: i === r ? 'target' : i === a ? 'done' : solid(i) ? 'school' : 'away',
      isNow: i === c,
    })
  }
  return list
})

const gapCount = computed(() => Math.max(0, semIndex(props.target) - semIndex(props.lastDone) - 1))
const summary = computed(() =>
  `${semLabel(props.lastDone)}까지 다녔고, ${gapCount.value}개 학기를 쉰 뒤 ${semLabel(props.target)}에 복학해요.`,
)
</script>

<template>
  <figure class="track">
    <figcaption class="sr-only">{{ summary }}</figcaption>
    <ol class="cols" aria-hidden="true" :style="{ '--n': cols.length }">
      <li v-for="col in cols" :key="col.i" class="col" :class="[col.kind, { now: col.isNow }]">
        <span class="line l" :class="col.left" />
        <span class="line r" :class="col.right" />
        <span class="dotbox"><span class="dot" /></span>
        <span class="lbl num">{{ col.label }}</span>
        <span v-if="col.kind === 'target'" class="flag">복학</span>
        <span v-else-if="col.isNow" class="flag now-flag">지금</span>
        <span v-else-if="col.kind === 'done'" class="flag done-flag">마친 학기</span>
      </li>
    </ol>
  </figure>
</template>

<style scoped>
.track { margin: 0; padding: 28px 0 2px; }
.cols { display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); }
.col { position: relative; display: flex; flex-direction: column; align-items: center; }
.dotbox { position: relative; z-index: 1; height: 22px; display: grid; place-items: center; }
.line { position: absolute; top: 10px; height: 0; width: 50%; border-top: 2.5px solid var(--accent); }
.line.l { left: 0; }
.line.r { right: 0; }
.line.gap { border-top: 2px dashed var(--separator-strong); top: 10.25px; }
.line.none { display: none; }
.dot {
  width: 14px; height: 14px; border-radius: 50%;
  background: var(--bg-raised);
  border: 2.5px solid var(--accent);
}
.away .dot { width: 8px; height: 8px; border: 0; background: var(--separator-strong); }
.school .dot { width: 10px; height: 10px; background: var(--accent); border: 0; }
.done .dot { background: var(--accent); }
.target .dot { width: 18px; height: 18px; background: var(--accent); box-shadow: 0 0 0 4px var(--accent-soft); }
.now .dot { box-shadow: 0 0 0 4px var(--fill-strong); }
.away.now .dot { width: 12px; height: 12px; background: var(--label); }
.lbl { margin-top: 6px; font-size: var(--t-cap2); color: var(--label-2); white-space: nowrap; }
.target .lbl { color: var(--accent); font-weight: 700; }
.flag {
  position: absolute; bottom: calc(100% + 2px);
  font-size: var(--t-cap2); font-weight: 700; white-space: nowrap;
  color: var(--accent);
}
.now-flag { color: var(--label); }
.done-flag { color: var(--label-2); font-weight: 600; }
</style>

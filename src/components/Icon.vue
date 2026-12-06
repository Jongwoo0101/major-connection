<script setup>
// 선 굵기를 옆 글자 무게에 맞춰 쓰는 단색 아이콘. 장식이면 aria-hidden, 뜻이 있으면 label을 준다.
import { computed } from 'vue'

const props = defineProps({
  name: { type: String, required: true },
  size: { type: [Number, String], default: 22 },
  weight: { type: Number, default: 1.8 },
  label: { type: String, default: '' },
})

const P = {
  'chevron-right': 'M9.5 5.5 16 12l-6.5 6.5',
  'chevron-left': 'M14.5 5.5 8 12l6.5 6.5',
  'chevron-down': 'M5.5 9.5 12 16l6.5-6.5',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  bridge: 'M2 15h20M7 19.5V4.5M17 19.5V4.5M7 5.5c1.5 3.8 3.2 5.7 5 5.7s3.5-1.9 5-5.7M7 5.5C5.6 9 4.1 11.9 2.5 13.6M17 5.5c1.4 3.5 2.9 6.4 4.5 8.1M9.5 9.6V15M12 11.2V15M14.5 9.6V15',
  people: 'M9 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M15.8 4.6a3.5 3.5 0 0 1 0 6.6M18 14.4c2.1.8 3.5 2.8 3.5 5.6',
  person: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21c0-4 3.6-7 8-7s8 3 8 7',
  plus: 'M12 5v14M5 12h14',
  xmark: 'M6.5 6.5l11 11M17.5 6.5l-11 11',
  flag: 'M5.5 21V4M5.5 4.5h11l-2.2 4 2.2 4h-11',
  external: 'M9 6H6v12h12v-3M13 5h6v6M19 5l-8 8',
  bell: 'M6 16.5V11a6 6 0 1 1 12 0v5.5l1.5 2h-15ZM10 20.5a2 2 0 0 0 4 0',
  calendar: 'M4.5 6h15v14h-15ZM4.5 10.5h15M8.5 3.5v4M15.5 3.5v4',
  shield: 'M12 3l7.5 3v5.5c0 4.5-3.2 8-7.5 9.5-4.3-1.5-7.5-5-7.5-9.5V6Z',
  bubble: 'M5 5h14a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 16h-9l-4.5 3.5V16H5a1.5 1.5 0 0 1-1.5-1.5v-8A1.5 1.5 0 0 1 5 5Z',
  book: 'M4 5.5c2-1 5-1 8 .5 3-1.5 6-1.5 8-.5v13c-2-1-5-1-8 .5-3-1.5-6-1.5-8-.5ZM12 6v13.5',
  info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 11v5.5M12 7.6v.2',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7v5l3.2 2',
  envelope: 'M3.5 6h17v12h-17ZM4 6.5l8 6.5 8-6.5',
  doc: 'M6 3h8l4 4v14H6ZM14 3v4h4M9 12h6M9 16h6',
  'arrow-up': 'M12 19V5.5M6 11l6-6 6 6',
  trash: 'M4.5 6.5h15M9.5 6.5V4h5v2.5M6.5 6.5l1 14h9l1-14',
  lock: 'M6 11h12v9.5H6ZM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  relay: 'M4 8h12l-3-3M20 16H8l3 3',
  ellipsis: 'M6 12h.01M12 12h.01M18 12h.01',
  home: 'M3.5 11.5 12 4.5l8.5 7M6 10v9.5h4.5v-5h3v5H18V10',
  cap: 'M2.5 9 12 4.5 21.5 9 12 13.5ZM6.5 11v4.5c1.6 1.6 3.4 2.4 5.5 2.4s3.9-.8 5.5-2.4V11M21.5 9v5',
  community: 'M3.5 5h10a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H8l-3 2.5V13H3.5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1ZM17.5 9h3a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H19v2.5L16 17h-4.5a1 1 0 0 1-1-1v-1',
  calc: 'M6 3.5h12v17H6ZM8.5 6.5h7v3h-7ZM9 13h.01M12 13h.01M15 13h.01M9 16.5h.01M12 16.5h.01M15 16.5h.01',
  list: 'M10 6.5h10.5M10 12h10.5M10 17.5h10.5M3.5 6.5l1.3 1.3L7 5.6M3.5 12l1.3 1.3L7 11.1M3.5 17.5l1.3 1.3L7 16.6',
  search: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13ZM15.5 15.5 20 20',
  copy: 'M8.5 8.5h11v11h-11ZM5.5 15.5h-1v-11h11v1',
  logout: 'M10 4.5H5v15h5M14.5 8l4 4-4 4M18.5 12H9.5',
  heart: 'M12 19.5s-7.5-4.6-7.5-9.7A4.2 4.2 0 0 1 12 7.4a4.2 4.2 0 0 1 7.5 2.4c0 5.1-7.5 9.7-7.5 9.7Z',
  'person-add': 'M10 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM3 21c0-4 3.1-7 7-7 1.3 0 2.5.3 3.5.9M18 14v6M15 17h6',
  tray: 'M3.5 13.5 6 5h12l2.5 8.5v5h-17ZM3.5 13.5H8l1.5 2.5h5l1.5-2.5h4.5',
  rank: 'M6 8.5l6-3.5 6 3.5M6 13.5l6-3.5 6 3.5M6 18.5l6-3.5 6 3.5',
  pencil: 'M4.5 19.5l1-4L16 5l3 3L8.5 18.5Z',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  sparkle: 'M12 3.5c.6 4.4 2.6 6.4 7 7-4.4.6-6.4 2.6-7 7-.6-4.4-2.6-6.4-7-7 4.4-.6 6.4-2.6 7-7Z',
}

const d = computed(() => P[props.name] || '')
const stroke = computed(() => (props.name === 'ellipsis' ? 3 : props.weight))
</script>

<template>
  <svg
    :width="size" :height="size" viewBox="0 0 24 24"
    fill="none" stroke="currentColor" :stroke-width="stroke"
    stroke-linecap="round" stroke-linejoin="round"
    :role="label ? 'img' : undefined"
    :aria-label="label || undefined"
    :aria-hidden="label ? undefined : 'true'"
    focusable="false"
  >
    <path :d="d" />
  </svg>
</template>

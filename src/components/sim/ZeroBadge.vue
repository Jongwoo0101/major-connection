<template>
  <p class="zero t-foot">
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 11h12v9.5H6ZM8.5 11V8a3.5 3.5 0 0 1 7 0v3" /></svg>
    <span>입력한 날짜와 금액은 저장하거나 보내지 않아요. 이 화면을 떠나면 사라져요.</span>
  </p>
</template>

<style scoped>
.zero { display: flex; gap: 6px; align-items: flex-start; padding: 10px 14px; border-radius: var(--radius); background: var(--accent-soft); color: var(--accent-soft-label); }
.zero svg { flex: none; margin-top: 1px; }
</style>

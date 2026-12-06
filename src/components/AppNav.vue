<script setup>
// 좁은 화면: 아래쪽에 떠 있는 탭 바 / 넓은 화면: 왼쪽 사이드바. 같은 곳으로 간다.
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Icon from './Icon.vue'
import { state, unreadBriefingItems, logout, cohortName } from '../store'
import { ENABLE_POLICY_BRIDGE } from '../flags'
import { confirmDialog } from '../utils/ui'

const route = useRoute()
const router = useRouter()
const tabs = computed(() => [
  { key: 'home', label: '홈', icon: 'home', to: { name: 'home' } },
  { key: 'bridge', label: '브릿지 맵', short: '브릿지', icon: 'bridge', to: { name: 'bridge' }, badge: unreadBriefingItems.value.length },
  ENABLE_POLICY_BRIDGE && { key: 'policies', label: '학업제도', icon: 'cap', to: { name: 'policies' } },
  { key: 'community', label: '커뮤니티', icon: 'community', to: { name: 'community' } },
  { key: 'people', label: '사람', icon: 'people', to: { name: 'people' }, badge: state.friendRequests.length },
].filter(Boolean))
const active = computed(() => route.meta.tab)

async function doLogout() {
  const ok = await confirmDialog({ title: '로그아웃할까요?', message: '체크인 정보는 이 기기에 남아 있어요. 웹메일로 다시 로그인할 수 있어요.', confirm: '로그아웃' })
  if (ok) { logout(); router.replace({ name: 'welcome' }) }
}
</script>

<template>
  <nav class="tabbar" aria-label="주요 메뉴">
    <RouterLink
      v-for="t in tabs" :key="t.key" :to="t.to"
      class="tab" :class="{ on: active === t.key }"
      :aria-current="active === t.key ? 'page' : undefined"
    >
      <span class="tab-icon">
        <Icon :name="t.icon" :size="24" :weight="active === t.key ? 2.3 : 1.7" />
        <span v-if="t.badge" class="badge num" :aria-label="`새 소식 ${t.badge}개`">{{ t.badge }}</span>
      </span>
      <span class="tab-label">{{ t.short || t.label }}</span>
    </RouterLink>
  </nav>

  <nav class="sidebar" aria-label="주요 메뉴">
    <div class="brand">
      <span class="brand-mark" aria-hidden="true"><Icon name="bridge" :size="20" :weight="2.2" /></span>
      <span class="t-headline">전공이음</span>
    </div>

    <RouterLink :to="{ name: 'me' }" class="me-row" :class="{ on: active === 'me' }" :aria-current="active === 'me' ? 'page' : undefined">
      <span class="av" aria-hidden="true">{{ state.profile?.nickname?.slice(0, 1) }}</span>
      <span class="me-text">
        <span class="t-sub me-name">{{ state.profile?.nickname }}</span>
        <span class="t-cap muted">{{ cohortName }}</span>
      </span>
      <Icon class="muted" name="chevron-right" :size="16" :weight="2.4" />
    </RouterLink>

    <RouterLink
      v-for="t in tabs" :key="t.key" :to="t.to"
      class="side-item" :class="{ on: active === t.key }"
      :aria-current="active === t.key ? 'page' : undefined"
    >
      <Icon :name="t.icon" :size="22" :weight="active === t.key ? 2.1 : 1.8" />
      <span class="side-label">{{ t.label }}</span>
      <span v-if="t.badge" class="side-badge num">{{ t.badge }}</span>
    </RouterLink>

    <div class="side-bottom">
      <RouterLink v-if="state.adminMode" :to="{ name: 'admin' }" class="side-item" :class="{ on: route.name === 'admin' }">
        <Icon name="tray" :size="22" :weight="1.8" />
        <span class="side-label">운영자 콘솔</span>
      </RouterLink>
      <button type="button" class="side-item logout" @click="doLogout">
        <Icon name="logout" :size="22" :weight="1.9" />
        <span class="side-label">로그아웃</span>
      </button>
      <p class="side-note t-cap muted">학과 공식 서비스가 아닌 학생 팀 파일럿이에요.</p>
    </div>
  </nav>
</template>

<style scoped>
/* ---------- 탭 바 (떠 있는 기능 층에만 재질을 쓴다) ---------- */
.tabbar {
  position: fixed;
  z-index: 40;
  left: 50%;
  bottom: calc(10px + env(safe-area-inset-bottom));
  transform: translateX(-50%);
  display: flex;
  gap: 2px;
  padding: 5px;
  width: min(460px, calc(100% - 20px));
  border-radius: 32px;
  background: var(--material);
  -webkit-backdrop-filter: blur(24px) saturate(180%);
  backdrop-filter: blur(24px) saturate(180%);
  border: 0.5px solid var(--material-border);
  box-shadow: var(--shadow-float);
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .tabbar { background: var(--material-solid); }
}
.tab {
  flex: 1; min-width: 0;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 2px;
  min-height: 52px;
  border-radius: 26px;
  color: var(--label);
  transition: background-color 0.2s var(--ease), color 0.2s var(--ease);
}
.tab.on { color: var(--accent); background: var(--fill); }
.tab-icon { position: relative; }
.tab-label { font-size: var(--t-cap2); font-weight: 600; letter-spacing: -0.02em; white-space: nowrap; }
.badge {
  position: absolute; top: -4px; right: -10px;
  min-width: 18px; height: 18px; padding: 0 5px;
  border-radius: 9px;
  background: #D70015; color: #fff;
  font-size: var(--t-cap2); font-weight: 700; line-height: 18px; text-align: center;
}

/* ---------- 사이드바 ---------- */
.sidebar { display: none; }

@media (min-width: 820px) {
  .tabbar { display: none; }
  .sidebar {
    position: fixed; z-index: 40; top: 0; left: 0; bottom: 0;
    width: 248px;
    display: flex; flex-direction: column; gap: 2px;
    padding: 20px 12px;
    background: var(--bg-raised);
    border-right: 0.5px solid var(--separator);
    overflow-y: auto;
  }
  .brand { display: flex; align-items: center; gap: 10px; padding: 4px 12px 16px; }
  .brand-mark {
    width: 30px; height: 30px; border-radius: 8px;
    display: grid; place-items: center;
    background: var(--accent); color: var(--accent-on);
  }
  .me-row {
    display: flex; align-items: center; gap: 10px;
    padding: 10px 12px; margin-bottom: 12px;
    border-radius: 12px;
    background: var(--bg);
    color: var(--label);
  }
  .me-row:hover { background: var(--fill); }
  .me-row.on { background: var(--accent-soft); }
  .av {
    flex: none; width: 34px; height: 34px; border-radius: 50%;
    display: grid; place-items: center;
    background: var(--accent); color: var(--accent-on);
    font-weight: 700;
  }
  .me-text { flex: 1; min-width: 0; display: grid; }
  .me-name { font-weight: 600; }
  .me-text .t-cap { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .side-item {
    display: flex; align-items: center; gap: 12px;
    min-height: 42px; padding: 0 12px;
    border-radius: 10px;
    color: var(--label);
    font-size: var(--t-body);
    width: 100%; text-align: left;
  }
  .side-item:hover { background: var(--fill); }
  .side-item.on { background: var(--accent-soft); color: var(--accent-soft-label); font-weight: 600; }
  .side-label { flex: 1; }
  .side-badge {
    min-width: 22px; height: 22px; padding: 0 7px; border-radius: 11px;
    background: #D70015; color: #fff; font-size: var(--t-cap); font-weight: 700; line-height: 22px; text-align: center;
  }
  .side-bottom { margin-top: auto; display: grid; gap: 2px; padding-top: 16px; border-top: 0.5px solid var(--separator); }
  .logout { color: var(--red); }
  .side-note { padding: 10px 12px 0; }
}
</style>

<script setup>
import Icon from '../components/Icon.vue'
import { state } from '../store'
import { ro } from '../utils/josa'

const features = [
  { icon: 'doc', title: '바뀐 것', text: '내가 없는 동안 바뀐 과목, 졸업요건, 학사 일정을 학기마다 한 장으로 받아요.' },
  { icon: 'book', title: '복습할 것', text: '복학 학기 전공필수 수업 전에 다시 볼 선수과목 단원 5가지를 알려 줘요.' },
  { icon: 'people', title: '물어볼 사람', text: '같은 학기에 복학하는 사람, 그 과목을 먼저 들은 선배와 이어져요.' },
]
</script>

<template>
  <div class="welcome">
    <div class="inner">
      <div class="mark" aria-hidden="true"><Icon name="bridge" :size="40" :weight="2.2" /></div>
      <h1 class="t-large title">전공이음</h1>
      <p class="t-body muted lede">입대부터 복학 첫날까지,<br>끊기지 않는 전공 흐름과 학과 연결고리</p>

      <ul class="features">
        <li v-for="f in features" :key="f.title" class="feature">
          <span class="f-icon" aria-hidden="true"><Icon :name="f.icon" :size="28" :weight="1.9" /></span>
          <div>
            <h2 class="t-headline">{{ f.title }}</h2>
            <p class="t-sub muted">{{ f.text }}</p>
          </div>
        </li>
      </ul>
    </div>

    <div class="bottom">
      <p class="t-foot muted privacy">
        <Icon name="lock" :size="16" :weight="2" />
        <span>부대명, 보직, 입대·전역 날짜는 묻지 않아요. 학기 단위만 알면 돼요.</span>
      </p>
      <template v-if="state.profile?.done">
        <RouterLink :to="{ name: 'login' }" class="btn btn-filled btn-block">{{ ro(state.profile.nickname) }} 다시 로그인</RouterLink>
        <RouterLink :to="{ name: 'checkin' }" class="btn btn-gray btn-block">처음부터 체크인</RouterLink>
      </template>
      <RouterLink v-else :to="{ name: 'checkin' }" class="btn btn-filled btn-block">5분 체크인 시작</RouterLink>
      <p class="t-cap muted note">학과 공식 서비스가 아닌 학생 팀 파일럿이에요.</p>
    </div>
  </div>
</template>

<style scoped>
.welcome {
  min-height: 100dvh;
  display: flex; flex-direction: column;
  max-width: 520px; margin: 0 auto;
  padding: calc(56px + env(safe-area-inset-top)) 32px calc(24px + env(safe-area-inset-bottom));
}
.inner { flex: 1; }
.mark {
  width: 76px; height: 76px; border-radius: 18px;
  display: grid; place-items: center;
  background: var(--accent); color: var(--accent-on);
  margin-bottom: 20px;
}
.lede { margin-top: 8px; }
.features { margin-top: 44px; display: grid; gap: 26px; }
.feature { display: grid; grid-template-columns: 40px 1fr; gap: 14px; align-items: start; }
.f-icon { color: var(--accent); padding-top: 2px; }
.feature p { margin-top: 2px; }
.bottom { display: grid; gap: 14px; padding-top: 32px; }
.privacy { display: flex; gap: 8px; align-items: flex-start; }
.privacy svg { flex: none; margin-top: 1px; }
.note { text-align: center; }
</style>

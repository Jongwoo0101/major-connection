<script setup>
// 다시 로그인 — 체크인할 때 인증한 학교 웹메일로
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import Icon from '../components/Icon.vue'
import { state, login } from '../store'
import { SCHOOL_DOMAIN } from '../data/curriculum'
import { showToast } from '../utils/ui'

const router = useRouter()
const DEMO_CODE = '246810'
const id = ref('')
const code = ref('')
const sent = ref(false)
const error = ref('')
const email = computed(() => `${id.value.trim()}@${SCHOOL_DOMAIN}`)

function send() {
  error.value = ''
  if (!state.profile || state.profile.email !== email.value) {
    error.value = '체크인할 때 인증한 웹메일이 아니에요.'
    return
  }
  sent.value = true
  showToast('인증번호를 보냈어요')
}
function verify() {
  if (code.value !== DEMO_CODE) { error.value = '인증번호가 맞지 않아요.'; return }
  if (login(email.value)) router.replace({ name: 'home' })
}
</script>

<template>
  <div class="login">
    <button type="button" class="btn-plain back" @click="router.replace({ name: 'welcome' })">
      <Icon name="chevron-left" :size="24" :weight="2.4" /> 처음으로
    </button>
    <div class="inner">
      <h1 class="t-title1">다시 로그인</h1>
      <p class="t-callout muted">체크인할 때 인증한 학교 웹메일로 로그인해요.</p>

      <form class="form" @submit.prevent="sent ? verify() : send()">
        <div class="group">
          <div class="row email-row">
            <label for="lid" class="sr-only">웹메일 아이디</label>
            <input id="lid" v-model.trim="id" class="field" type="text" inputmode="email" autocomplete="username" autocapitalize="off" spellcheck="false" placeholder="아이디" :disabled="sent">
            <span class="muted domain">@{{ SCHOOL_DOMAIN }}</span>
          </div>
          <div v-if="sent" class="row">
            <label for="lcode" class="sr-only">인증번호</label>
            <input id="lcode" v-model.trim="code" class="field" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="인증번호 6자리">
          </div>
        </div>
        <p v-if="error" class="hint err" role="alert">{{ error }}</p>
        <p v-else-if="sent" class="hint">메일로 받은 6자리를 입력해 주세요. (시연용 인증번호: {{ DEMO_CODE }})</p>
        <button type="submit" class="btn btn-filled btn-block" :disabled="sent ? code.length !== 6 : id.length < 3">{{ sent ? '로그인' : '인증번호 보내기' }}</button>
      </form>
    </div>
  </div>
</template>

<style scoped>
.login { min-height: 100dvh; max-width: 520px; margin: 0 auto; padding: calc(12px + env(safe-area-inset-top)) 24px 24px; }
.back { display: inline-flex; align-items: center; margin-left: -10px; }
.inner { padding-top: 32px; display: grid; gap: 8px; }
.form { display: grid; gap: 12px; margin-top: 24px; }
.email-row { padding: 0 16px 0 0; }
.domain { flex: none; }
.hint { padding: 0 16px; font-size: var(--t-foot); color: var(--label-2); }
.err { color: var(--red); }
</style>

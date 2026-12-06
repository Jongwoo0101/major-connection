<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import NavBar from '../components/NavBar.vue'
import Icon from '../components/Icon.vue'
import Toggle from '../components/Toggle.vue'
import Segmented from '../components/Segmented.vue'
import Sheet from '../components/Sheet.vue'
import { courseById } from '../data/curriculum'
import { forbiddenRules } from '../data/people'
import { branchById } from '../data/service'
import {
  state, dept, resetAll, cohortName, logout, deviceService, clearService, lifecycle, LIFECYCLE_LABEL,
} from '../store'
import { semLabelLong } from '../utils/semester'
import { confirmDialog, showToast } from '../utils/ui'

const router = useRouter()
const p = computed(() => state.profile)
const relay = computed({
  get: () => p.value.relayOptIn,
  set: (v) => { p.value.relayOptIn = v; showToast(v ? '복학 후 답변자로 참여해요' : '답변자 참여를 껐어요') },
})
const deadlines = computed({
  get: () => !!p.value.optInDeadlines,
  set: (v) => { p.value.optInDeadlines = v },
})
const notify = computed({ get: () => p.value.notify, set: (v) => { p.value.notify = v } })
const demo = computed({ get: () => state.demo, set: (v) => { state.demo = v } })
const takenNames = computed(() => p.value.taken.map((id) => courseById[id]?.name).filter(Boolean))

const rulesOpen = ref(false)
const takenOpen = ref(false)

async function doLogout() {
  const ok = await confirmDialog({ title: '로그아웃할까요?', message: '체크인 정보는 이 기기에 남아 있어요. 웹메일로 다시 로그인할 수 있어요.', confirm: '로그아웃' })
  if (ok) { logout(); router.replace({ name: 'welcome' }) }
}
async function wipe() {
  const ok = await confirmDialog({
    title: '내 정보를 모두 지울까요?',
    message: '체크인 정보, 복무 정보, 읽은 브리핑, 복습·체크리스트 기록, 친구, 내가 쓴 글이 이 기기에서 지워져요. 되돌릴 수 없어요.',
    confirm: '모두 지우기', destructive: true,
  })
  if (ok) { resetAll(); router.replace({ name: 'welcome' }) }
}
async function wipeService() {
  const ok = await confirmDialog({ title: '복무 정보를 지울까요?', message: '이 기기에 저장된 입대일과 군종이 지워져요.', confirm: '지우기', destructive: true })
  if (ok) clearService()
}
function toggleAdmin(v) {
  state.adminMode = v
  if (v) showToast('운영자 콘솔을 켰어요')
}
</script>

<template>
  <div>
    <NavBar title="내 정보" />
    <div class="page split">
      <div class="col">
        <section class="group who">
          <span class="av" aria-hidden="true">{{ p.nickname.slice(0, 1) }}</span>
          <div class="who-text">
            <p class="t-title3">{{ p.nickname }}</p>
            <p class="t-sub muted">{{ p.email }}</p>
            <p class="t-foot"><span class="tag tag-accent">{{ LIFECYCLE_LABEL[lifecycle] }}</span></p>
          </div>
          <button type="button" class="btn btn-small logout-top" @click="doLogout">
            <Icon name="logout" :size="16" :weight="2.2" /> 로그아웃
          </button>
        </section>

        <section class="section" aria-labelledby="ci-h">
          <div class="section-head"><h2 id="ci-h">체크인 정보</h2></div>
          <div class="group">
            <div class="row"><span class="row-main row-title">학과</span><span class="row-value">{{ dept?.name }}</span></div>
            <div class="row"><span class="row-main row-title">입학년도</span><span class="row-value num">{{ p.admissionYear ? `${p.admissionYear}학번` : '—' }}</span></div>
            <div class="row"><span class="row-main row-title">마친 학기</span><span class="row-value">{{ p.lastDone.year }}년 {{ p.lastDone.term }}학기 · {{ p.lastDone.grade }}학년</span></div>
            <div class="row"><span class="row-main row-title">복학 목표</span><span class="row-value">{{ semLabelLong(p.returnSem) }}</span></div>
            <button type="button" class="row" @click="takenOpen = true">
              <span class="row-main row-title">수강한 전공과목</span>
              <span class="row-value num">{{ takenNames.length }}개</span>
              <Icon class="chev" name="chevron-right" :size="18" :weight="2.4" />
            </button>
            <div class="row"><span class="row-main row-title">기수방</span><span class="row-value">{{ cohortName }}</span></div>
          </div>
          <RouterLink :to="{ name: 'checkin', query: { edit: 1 } }" class="btn btn-tinted btn-block edit">체크인 정보 고치기</RouterLink>
        </section>

        <section class="section" aria-labelledby="sv-h">
          <div class="section-head"><h2 id="sv-h">복무 정보</h2></div>
          <div class="group">
            <div class="row">
              <Icon class="lead accent" name="lock" :size="22" />
              <span class="row-main">
                <span class="row-title">{{ deviceService ? `${branchById[deviceService.branch]?.label} · ${deviceService.enlistISO} 입대` : '입력하지 않았어요' }}</span>
                <span class="row-sub">이 기기에만 저장 · 서버·친구·커뮤니티에 보이지 않아요</span>
              </span>
            </div>
            <RouterLink :to="{ name: 'home' }" class="row"><span class="row-main row-title accent">{{ deviceService ? '홈에서 고치기' : '홈에서 입대일 넣기' }}</span><Icon class="chev" name="chevron-right" :size="18" :weight="2.4" /></RouterLink>
            <button v-if="deviceService" type="button" class="row" @click="wipeService"><span class="row-main row-title danger-text">복무 정보 지우기</span></button>
          </div>
        </section>

        <section class="section" aria-labelledby="nt-h">
          <div class="section-head"><h2 id="nt-h">알림</h2></div>
          <Segmented v-model="notify" :options="[{ value: 'email', label: '학교 웹메일' }, { value: 'push', label: '앱 알림' }, { value: 'none', label: '받지 않기' }]" label="알림 받을 방법" />
          <div class="group spaced">
            <div class="row">
              <span class="row-main"><span class="row-title">제도 마감 알림</span><span class="row-sub">2·8월 장병e음 수강신청, 11월 e북 소멸, 12월 채무자신고</span></span>
              <Toggle v-model="deadlines" label="제도 마감 알림" />
            </div>
            <div class="row"><span class="row-main"><span class="row-title">복무 중</span><span class="row-sub">학기마다 한 번, 바뀐 것 브리핑</span></span></div>
            <div class="row"><span class="row-main"><span class="row-title">개강 4주 전부터</span><span class="row-sub">주마다 한 번, 그 주 복습 카드</span></span></div>
            <div class="row"><span class="row-main"><span class="row-title">답변자일 때</span><span class="row-sub">주 1회, 새 질문만 묶어서</span></span></div>
          </div>
          <p class="section-foot">매일 오는 알림이나 연속 학습 압박은 없어요.</p>
        </section>
      </div>

      <div class="col col-side">
        <section class="section first" aria-labelledby="rl-h">
          <div class="section-head"><h2 id="rl-h">릴레이</h2></div>
          <div class="group">
            <div class="row">
              <span class="row-main"><span class="row-title">복학 후 한 학기 답변자로 참여</span></span>
              <Toggle v-model="relay" label="복학 후 한 학기 답변자로 참여" />
            </div>
          </div>
          <p class="section-foot">도움받은 사람이 다음 기수를 도와요. 과목마다 답변자를 2명 이상 두고, 같은 질문은 FAQ로 올려서 새 질문에만 답하면 돼요.</p>
        </section>

        <section class="section" aria-labelledby="pv-h">
          <div class="section-head"><h2 id="pv-h">규칙과 개인정보</h2></div>
          <div class="group">
            <button type="button" class="row" @click="rulesOpen = true">
              <Icon class="lead accent" name="shield" :size="22" />
              <span class="row-main row-title">이용 규칙</span>
              <Icon class="chev" name="chevron-right" :size="18" :weight="2.4" />
            </button>
            <div class="row">
              <Icon class="lead accent" name="lock" :size="22" />
              <span class="row-main"><span class="row-title">받지 않는 정보</span><span class="row-sub">부대명, 보직, 주특기코드, 성적. 입대일은 기기에만</span></span>
            </div>
            <div class="row">
              <Icon class="lead accent" name="info" :size="22" />
              <span class="row-main"><span class="row-title">비공식 서비스</span><span class="row-sub">학과 공식 서비스가 아닌 학생 팀 파일럿이에요. 학사 정보는 학과사무실에서 최종 확인하세요.</span></span>
            </div>
          </div>
        </section>

        <section class="section" aria-labelledby="dm-h">
          <div class="section-head"><h2 id="dm-h">시연 모드</h2></div>
          <Segmented v-model="demo" :options="[{ value: 'today', label: '오늘' }, { value: 'serving', label: '복무 중' }, { value: 'review', label: '개강 4주 전' }]" label="기준 날짜" />
          <div class="group spaced">
            <div class="row">
              <span class="row-main"><span class="row-title">운영자 콘솔</span><span class="row-sub">48시간 무응답·신고·FAQ 승격·브리핑 발행</span></span>
              <Toggle :model-value="state.adminMode" label="운영자 콘솔" @update:model-value="toggleAdmin" />
            </div>
            <RouterLink v-if="state.adminMode" :to="{ name: 'admin' }" class="row"><Icon class="lead accent" name="tray" :size="22" /><span class="row-main row-title">운영자 콘솔 열기</span><Icon class="chev" name="chevron-right" :size="18" :weight="2.4" /></RouterLink>
          </div>
          <p class="section-foot">발표와 사용자 테스트용이에요.</p>
        </section>

        <section class="section" aria-labelledby="ac-h">
          <div class="section-head"><h2 id="ac-h">계정</h2></div>
          <div class="account">
            <button type="button" class="btn btn-block logout-btn" @click="doLogout"><Icon name="logout" :size="20" :weight="2.2" /> 로그아웃</button>
            <button type="button" class="btn btn-block btn-plain wipe" @click="wipe">내 정보 모두 지우기</button>
          </div>
        </section>
      </div>
    </div>

    <Sheet v-model:open="takenOpen" title="수강한 전공과목" cancel-label="닫기" size="medium">
      <ul class="group">
        <li v-for="n in takenNames" :key="n" class="row">{{ n }}</li>
      </ul>
      <p class="section-foot">고치려면 '체크인 정보 고치기'에서 바꿔요.</p>
    </Sheet>

    <Sheet v-model:open="rulesOpen" title="이용 규칙" cancel-label="닫기">
      <div class="rules">
        <p class="t-body">전공이음은 복학 준비를 돕는 곳이에요. 아래 내용은 기수방과 질문방에 올릴 수 없어요. 신고가 3번 쌓이면 자동으로 가려지고 운영팀이 확인해요.</p>
        <ul class="group">
          <li v-for="r in forbiddenRules" :key="r.key" class="row">
            <span class="row-main">
              <span class="row-title t-headline">{{ r.label }}</span>
              <span class="row-sub">
                <template v-if="r.key === 'exam'">시험 공정성을 지키기 위해서예요. 사용 언어, 도구, 과제 형태 같은 수업 운영 변화는 괜찮아요.</template>
                <template v-else-if="r.key === 'prof'">교수와 수강생에 대한 평가 글은 올리지 않아요. 질문은 과목 단위로만 해요.</template>
                <template v-else>부대 위치, 일과, 훈련 이야기는 군 보안 때문에 쓰지 않아요.</template>
              </span>
            </span>
          </li>
          <li class="row">
            <span class="row-main">
              <span class="row-title t-headline">교재·강의자료 복제</span>
              <span class="row-sub">카드와 답변은 자기 말로 쓴 설명만 받아요. 파일·이미지 첨부는 없어요.</span>
            </span>
          </li>
        </ul>
      </div>
    </Sheet>
  </div>
</template>

<style scoped>
.who { display: flex; align-items: center; gap: 14px; padding: 16px; }
.who-text { flex: 1; min-width: 0; display: grid; gap: 2px; }
.av {
  flex: none; width: 60px; height: 60px; border-radius: 50%;
  display: grid; place-items: center;
  background: var(--accent); color: var(--accent-on);
  font-size: var(--t-title2); font-weight: 700;
}
.logout-top { flex: none; background: var(--fill); color: var(--red); align-self: flex-start; }
.who-text p { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.row-value { max-width: 60%; }
.edit { margin-top: 12px; }
.spaced { margin-top: 12px; }
.lead { flex: none; }
.danger-text { color: var(--red); }
.section.first { margin-top: 32px; }
@media (min-width: 1100px) { .section.first { margin-top: 0; } }
.account { display: grid; gap: 8px; }
.logout-btn { background: var(--bg-raised); color: var(--red); }
.wipe { color: var(--label-2); font-size: var(--t-sub); }
.rules { display: grid; gap: 16px; padding-top: 8px; }
</style>

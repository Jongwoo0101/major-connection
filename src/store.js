import { reactive, computed, watch, ref } from 'vue'
import { bridges, coursesAt, courseById, departments } from './data/curriculum'
import { briefings as staticBriefings } from './data/briefings'
import { seedQuestions, seedCohortPosts } from './data/people'
import { seedFriends, seedRequests, seedCheers, directory, makeFriendCode } from './data/friends'
import { examplePolicyProfile, checklist, ebookWindow } from './data/policies'
import { serviceProgress } from './data/service'
import {
  semIndex, fromIndex, semesterOf, startDateOf, daysBetween, nextPosition, semLabelLong,
} from './utils/semester'

/* ======================================================================
 * 저장 구역
 *  1) KEY: 학기 단위 정보, 체크 상태, 글 — 서버가 생기면 서버로 갈 수 있는 것들
 *  2) SERVICE_KEY: 복무 진행률용 입대일·군종 — 이 기기 안에서만. 어떤 내보내기·전송에도 넣지 않는다
 *  3) 계산기 입력값 — 저장하지 않는다 (각 화면의 메모리 상태로만, src/policy)
 * ==================================================================== */
const KEY = 'sol-guide:v2'
const OLD_KEY = 'sol-guide:v1'
const SERVICE_KEY = 'sol-guide:device-service'
const hoursAgoISO = (h) => new Date(Date.now() - h * 3600_000).toISOString()
const withTimes = (list) => list.map(({ hoursAgo, ...x }) => ({ ...x, at: hoursAgoISO(hoursAgo ?? 0) }))

function seed() {
  return {
    version: 2,
    loggedIn: false,
    profile: null,
    readBriefings: [],
    doneCards: [],
    meetupJoined: false,
    cohortPosts: withTimes(seedCohortPosts),
    questions: seedQuestions.map(({ hoursAgo, answers, ...q }) => ({
      ...q, at: hoursAgoISO(hoursAgo), answers: withTimes(answers),
    })),
    reported: [],          // 내가 신고한 글 (나에게는 바로 가려짐)
    checklist: {},         // 체크리스트 id → true
    friends: withTimes(seedFriends),
    friendRequests: withTimes(seedRequests),
    cheersReceived: withTimes(seedCheers),
    cheersSent: [],
    sentRequests: [],      // 내가 보낸 친구 요청 (닉네임)
    shareProgress: true,   // 친구에게 복습 진도 보여 주기
    extraBriefings: [],    // 운영자 콘솔에서 발행한 브리핑
    policyProfile: null,   // null이면 예시 프로필
    auditLog: [],
    adminMode: false,
    demo: 'today',
  }
}

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed?.version === 2) return { ...seed(), ...parsed }
    }
    // v1 → v2: 체크인 정보와 진도만 옮긴다
    const old = localStorage.getItem(OLD_KEY)
    if (old) {
      const o = JSON.parse(old)
      const s = seed()
      if (o.profile) {
        s.profile = { stage: 'IN_SERVICE', admissionYear: o.profile.lastDone?.year - 1, optInDeadlines: false, friendCode: makeFriendCode(), ...o.profile }
        s.loggedIn = true
      }
      s.readBriefings = o.readBriefings || []
      s.doneCards = o.doneCards || []
      s.meetupJoined = !!o.meetupJoined
      return s
    }
  } catch { /* 저장소를 못 쓰는 환경이면 새로 시작 */ }
  return seed()
}

export const state = reactive(load())
watch(state, (s) => {
  try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* 무시 */ }
}, { deep: true })

/* 복무 진행률 — 기기 전용 저장 */
function loadService() {
  try { return JSON.parse(localStorage.getItem(SERVICE_KEY)) || null } catch { return null }
}
export const deviceService = ref(loadService())
export function saveService(v) {
  deviceService.value = v
  try { localStorage.setItem(SERVICE_KEY, JSON.stringify(v)) } catch { /* 무시 */ }
}
export function clearService() {
  deviceService.value = null
  try { localStorage.removeItem(SERVICE_KEY) } catch { /* 무시 */ }
}

/* ---------- 시간 ---------- */
// 1초마다 갱신되는 현재 시각 (복무 진행률 숫자가 움직이도록)
export const clock = ref(new Date())
let ticker = null
export function startClock(intervalMs = 1000) {
  stopClock()
  ticker = setInterval(() => { clock.value = new Date() }, intervalMs)
}
export function stopClock() { if (ticker) clearInterval(ticker); ticker = null }

// 시연 모드: 기준 날짜를 바꿔 단계별 화면을 보여 준다
export const now = computed(() => {
  const p = state.profile
  const real = clock.value
  if (!p || state.demo === 'today') return real
  const start = startDateOf(p.returnSem)
  const d = new Date(start)
  d.setDate(d.getDate() - (state.demo === 'review' ? 17 : 300))
  d.setHours(real.getHours(), real.getMinutes(), real.getSeconds(), 0)
  return d
})

/* ---------- 파생 값 ---------- */
export const isCheckedIn = computed(() => !!state.profile?.done && state.loggedIn)
export const dept = computed(() => departments.find((d) => d.id === state.profile?.dept))

export const returnStart = computed(() => state.profile && startDateOf(state.profile.returnSem))
export const daysToStart = computed(() => state.profile ? daysBetween(now.value, returnStart.value) : 0)
export const currentSem = computed(() => semesterOf(now.value))

export const semestersLeft = computed(() => {
  if (!state.profile) return 0
  return Math.max(0, semIndex(state.profile.returnSem) - semIndex(currentSem.value))
})

/** 'serving' 복무 중·대기 / 'review' 개강 4주 전 / 'returned' 복학 후 */
export const phase = computed(() => {
  const d = daysToStart.value
  if (d <= 0) return 'returned'
  if (d <= 28) return 'review'
  return 'serving'
})

export const reviewWeek = computed(() => {
  if (phase.value !== 'review') return null
  const weeksLeft = Math.ceil(daysToStart.value / 7)
  return Math.min(4, Math.max(1, 5 - weeksLeft))
})

/** 복무 진행률 (기기 전용 값이 있을 때만) */
export const service = computed(() => deviceService.value ? serviceProgress(deviceService.value, now.value) : null)

/**
 * 생애주기 단계 (명세 LifecycleStage)
 * 복학 개강 4주 전·복학 후는 학기로 판단하고, 그 전에는 기기 전용 복무 정보 → 체크인 응답 순으로 본다.
 */
export const lifecycle = computed(() => {
  if (!state.profile) return 'IN_SERVICE'
  if (phase.value === 'returned') return 'RETURNED_MENTOR'
  if (phase.value === 'review') return 'PRE_RETURN_4W'
  const s = service.value
  if (s) {
    if (s.status === 'before') return 'PRE_ENLISTMENT'
    if (s.status === 'done') return 'PRE_RETURN_4W'
    return 'IN_SERVICE'
  }
  return state.profile.stage || 'IN_SERVICE'
})
export const LIFECYCLE_LABEL = {
  PRE_ENLISTMENT: '입대 예정', IN_SERVICE: '복무 중', PRE_RETURN_4W: '복학 준비', RETURNED_MENTOR: '복학 완료',
}

export const returnPosition = computed(() => {
  const p = state.profile
  if (!p) return null
  return nextPosition({ grade: p.lastDone.grade, term: p.lastDone.term })
})
export const returnCourses = computed(() => (returnPosition.value ? coursesAt(returnPosition.value).filter((c) => c.required) : []))
export const bridgedCourses = computed(() => returnCourses.value.filter((c) => bridges[c.id]))

/** 브리핑: 정적 + 운영자 발행분. 공식 링크·확인일이 없는 항목은 화면에 내보내지 않는다 (발행 게이트) */
export const allBriefings = computed(() => {
  const map = new Map()
  for (const b of [...staticBriefings, ...state.extraBriefings]) {
    const k = `${b.sem.year}-${b.sem.term}`
    if (!map.has(k)) map.set(k, { sem: b.sem, items: [] })
    map.get(k).items.push(...b.items.filter((i) => i.url && i.checked))
  }
  return [...map.values()]
})

export const myBriefings = computed(() => {
  const p = state.profile
  if (!p) return []
  const from = semIndex({ year: p.lastDone.year, term: p.lastDone.term })
  const to = semIndex(p.returnSem)
  return allBriefings.value
    .filter((b) => { const i = semIndex(b.sem); return i > from && i <= to })
    .map((b) => ({ ...b, items: b.items.filter((i) => !i.years || !p.admissionYear || i.years.includes(p.admissionYear)) }))
    .filter((b) => b.items.length)
    .sort((a, b) => semIndex(b.sem) - semIndex(a.sem))
})
export const unreadBriefingItems = computed(() =>
  myBriefings.value.flatMap((b) => b.items).filter((i) => !state.readBriefings.includes(i.id)),
)

export const reviewPlan = computed(() => {
  const weeks = [1, 2, 3, 4].map((w) => ({ week: w, cards: [] }))
  for (const c of bridgedCourses.value) {
    for (const card of bridges[c.id].cards) weeks[card.week - 1].cards.push({ ...card, courseId: c.id, courseName: c.name })
  }
  return weeks
})
export const totalCards = computed(() => reviewPlan.value.reduce((n, w) => n + w.cards.length, 0))
export const doneCount = computed(() =>
  reviewPlan.value.reduce((n, w) => n + w.cards.filter((c) => state.doneCards.includes(c.id)).length, 0),
)
export const cohortName = computed(() => (state.profile ? `${semLabelLong(state.profile.returnSem)} 복학 예정` : ''))

export const policyProfile = computed(() => state.policyProfile || examplePolicyProfile)
export const isChecked = (id) => !!state.checklist[id]

/* ---------- 지금 할 일 하나 (명세 F0-3 Next Best Action) ---------- */
export const todo = computed(() => {
  if (!state.profile) return null
  const lc = lifecycle.value
  const n = now.value
  const unchecked = (id) => !state.checklist[id]
  const card = (id) => checklist.find((c) => c.id === id)

  if (lc === 'PRE_ENLISTMENT') {
    if (unchecked('c-pre-2')) return { kind: 'check', title: card('c-pre-2').title, sub: '입영통지서를 받으면 입대 전에 꼭 · 안 하면 제적 위험', to: { name: 'policies', query: { tab: 'list' } } }
    if (unchecked('c-pre-3')) return { kind: 'calc', title: '학기 중 입대라면 성적인정 기준선 확인', sub: '3/4선·2/3선 계산기', to: { name: 'policies', query: { tab: 'calc' } } }
  }

  if (lc === 'PRE_RETURN_4W') {
    if (service.value?.status !== 'done' && unchecked('c-lv-1')) {
      return { kind: 'check', title: '전역 전에 장병e음 성적표 PDF 저장', sub: '전역 후엔 접속이 막힐 수 있어요', to: { name: 'policies', query: { tab: 'list' } } }
    }
  }

  if (lc === 'RETURNED_MENTOR') {
    if (unchecked('c-ret-1')) return { kind: 'check', title: '학생예비군 전입신고', sub: '훈련이 연 8시간으로 줄어요 · 1~2주 뒤 편성 확인', to: { name: 'policies', query: { tab: 'list' } } }
    const open = state.questions.find((q) => !q.answers.length && !state.reported.includes(q.id) && !blinded(q))
    if (open) return { kind: 'relay', title: '답이 없는 질문 1건 돕기', sub: open.title, to: { name: 'question', params: { id: open.id } } }
  }

  const unread = unreadBriefingItems.value
  if (unread.length) {
    return { kind: 'briefing', title: `바뀐 것 ${unread.length}개 확인하기`, sub: '내가 없는 동안 바뀐 교육과정과 학사 일정', to: { name: 'bridge', hash: '#changes' } }
  }

  if (lc === 'PRE_RETURN_4W' || phase.value === 'review') {
    const w = reviewWeek.value || 1
    const next = reviewPlan.value[w - 1].cards.find((c) => !state.doneCards.includes(c.id))
      || reviewPlan.value.flatMap((x) => x.cards).find((c) => !state.doneCards.includes(c.id))
    if (next) {
      return { kind: 'card', title: `${next.courseName} 대비: ${next.title}`, sub: `${w}주차 복습 · 카드 1장, 10분 정도`, to: { name: 'card', params: { courseId: next.courseId, cardId: next.id } } }
    }
    return { kind: 'people', title: '기수방에서 첫 주 만남 정하기', sub: '복습 카드를 모두 봤어요', to: { name: 'community' } }
  }

  if (lc === 'IN_SERVICE') {
    // 시즌 액션: 2월·8월 장병e음 수강신청, 11월 e북 소멸
    const m = n.getMonth() + 1
    if ((m === 2 || m === 8) && unchecked('c-srv-1')) return { kind: 'season', title: '장병e음 군 e-러닝 수강신청 시즌', sub: '학교 공지에서 개설 과목과 상한 확인', to: { name: 'policies', query: { tab: 'list' } } }
    const eb = ebookWindow(n)
    if (eb.state === 'open' && eb.urgent && unchecked('c-srv-3')) return { kind: 'season', title: `맞춤형 e북 한도 소멸까지 ${eb.days}일`, sub: '선수과목 교재를 80% 지원으로', to: { name: 'policies', query: { tab: 'list' } } }
  }

  const startReview = new Date(returnStart.value); startReview.setDate(startReview.getDate() - 28)
  return { kind: 'wait', title: '지금은 급한 일이 없어요', sub: `복습은 ${startReview.getMonth() + 1}월 ${startReview.getDate()}일부터 4주 동안. 그 전엔 학기마다 브리핑만 보내요`, to: null }
})

/* ---------- 신고·블라인드 (명세: 3회 누적 시 자동 가림) ---------- */
export const REPORT_LIMIT = 3
export const blinded = (x) => (x.reportCount || 0) >= REPORT_LIMIT && !x.restored

/* ---------- 동작 ---------- */
export function saveProfile(profile) {
  state.profile = { friendCode: state.profile?.friendCode || makeFriendCode(), ...profile, done: true }
  state.loggedIn = true
}
export function login(email) {
  if (state.profile?.email === email) { state.loggedIn = true; return true }
  return false
}
export function logout() { state.loggedIn = false }

export function markBriefingRead(ids) {
  for (const id of ids) if (!state.readBriefings.includes(id)) state.readBriefings.push(id)
}
export function toggleCard(id) {
  const i = state.doneCards.indexOf(id)
  if (i >= 0) state.doneCards.splice(i, 1)
  else state.doneCards.push(id)
}
export function toggleCheck(id) {
  if (state.checklist[id]) delete state.checklist[id]
  else state.checklist[id] = true
}

export function addQuestion({ topic, course, title, body }) {
  const sameTopic = (q) => (topic === 'MAJOR_COURSE' ? q.course === course : q.topic === topic)
  const same = state.questions.find((q) => sameTopic(q) && normalize(q.title) === normalize(title))
  if (same) {
    same.asked += 1
    return { id: same.id, merged: true }
  }
  const id = 'q' + Date.now().toString(36)
  state.questions.unshift({
    id, topic, course: topic === 'MAJOR_COURSE' ? course : undefined, title, body,
    asked: 1, faq: false, reportCount: 0, at: new Date().toISOString(), answers: [], mine: true,
  })
  return { id, merged: false }
}
export function addAnswer(qid, text) {
  const q = state.questions.find((x) => x.id === qid)
  if (!q) return
  const by = phase.value === 'returned' ? '복학생 · 나' : '나'
  q.answers.push({ by, text, at: new Date().toISOString(), mine: true })
}
export function addCohortPost(text, category = 'GENERAL') {
  state.cohortPosts.unshift({
    id: 'p' + Date.now().toString(36), author: state.profile?.nickname || '나', text, category,
    reportCount: 0, at: new Date().toISOString(), mine: true,
  })
}
export function report(id) {
  if (state.reported.includes(id)) return
  state.reported.push(id)
  const item = state.questions.find((q) => q.id === id) || state.cohortPosts.find((p) => p.id === id)
  if (item) item.reportCount = (item.reportCount || 0) + 1
}

/* 친구 */
export function acceptRequest(id) {
  const i = state.friendRequests.findIndex((r) => r.id === id)
  if (i < 0) return
  const [r] = state.friendRequests.splice(i, 1)
  state.friends.unshift({ ...r, at: new Date().toISOString() })
}
export function declineRequest(id) {
  const i = state.friendRequests.findIndex((r) => r.id === id)
  if (i >= 0) state.friendRequests.splice(i, 1)
}
export function findByCode(code) {
  const c = code.trim().toUpperCase()
  return directory.find((d) => d.code === c) || null
}
export function addFriend(person) {
  if (state.friends.some((f) => f.code === person.code)) return false
  state.friends.unshift({ ...person, id: 'f' + Date.now().toString(36), at: new Date().toISOString() })
  return true
}
export function requestFriend(nickname) {
  if (!state.sentRequests.includes(nickname)) state.sentRequests.push(nickname)
}
export function removeFriend(id) {
  const i = state.friends.findIndex((f) => f.id === id)
  if (i >= 0) state.friends.splice(i, 1)
}
export function sendCheer(friendId, text) {
  state.cheersSent.unshift({ id: 'cs' + Date.now().toString(36), to: friendId, text, at: new Date().toISOString() })
}

/* 운영자 */
export function audit(action, target) {
  state.auditLog.unshift({ action, target, at: new Date().toISOString() })
  if (state.auditLog.length > 100) state.auditLog.length = 100
}
export function promoteFaq(qid) {
  const q = state.questions.find((x) => x.id === qid)
  if (!q) return
  q.faq = true
  audit('FAQ 승격', q.title)
}
export function setRestored(id, restored) {
  const item = state.questions.find((q) => q.id === id) || state.cohortPosts.find((p) => p.id === id)
  if (!item) return
  item.restored = restored
  audit(restored ? '신고 글 복구' : '블라인드 유지', item.title || item.text?.slice(0, 30))
}
/** 브리핑 발행 — 공식 공지 URL과 확인일이 없으면 거부한다 (명세 F4-1, 400) */
export function publishBriefing({ sem, item }) {
  if (!item.url || !/^https?:\/\//.test(item.url)) return { ok: false, error: '공식 공지 URL(http로 시작)이 필요해요' }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(item.checked || '')) return { ok: false, error: '확인일(YYYY-MM-DD)이 필요해요' }
  if (!item.text?.trim()) return { ok: false, error: '한 줄 요약이 비어 있어요' }
  const id = 'bx' + Date.now().toString(36)
  state.extraBriefings.push({ sem, items: [{ ...item, id }] })
  audit('브리핑 발행', item.text)
  return { ok: true }
}

export function resetAll() {
  const fresh = seed()
  for (const k of Object.keys(state)) delete state[k]
  Object.assign(state, fresh)
  clearService()
}

function normalize(s) { return s.replace(/[\s?!.~]/g, '').toLowerCase() }

export { courseById, fromIndex }

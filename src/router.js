import { createRouter, createWebHashHistory } from 'vue-router'
import { isCheckedIn, state } from './store'
import { ENABLE_POLICY_BRIDGE } from './flags'

const routes = [
  { path: '/', redirect: { name: 'home' } },
  { path: '/welcome', name: 'welcome', component: () => import('./views/Welcome.vue'), meta: { hideNav: true, open: true } },
  { path: '/login', name: 'login', component: () => import('./views/Login.vue'), meta: { hideNav: true, open: true } },
  { path: '/checkin', name: 'checkin', component: () => import('./views/Checkin.vue'), meta: { hideNav: true, open: true } },
  { path: '/home', name: 'home', component: () => import('./views/Home.vue'), meta: { tab: 'home' } },
  { path: '/bridge', name: 'bridge', component: () => import('./views/Bridge.vue'), meta: { tab: 'bridge' } },
  { path: '/bridge/:courseId', name: 'course', component: () => import('./views/Course.vue'), meta: { tab: 'bridge' } },
  { path: '/bridge/:courseId/:cardId', name: 'card', component: () => import('./views/Card.vue'), meta: { tab: 'bridge' } },
  { path: '/policies', name: 'policies', component: () => import('./views/Policies.vue'), meta: { tab: 'policies', flag: 'policy' } },
  { path: '/community', name: 'community', component: () => import('./views/Community.vue'), meta: { tab: 'community' } },
  { path: '/community/q/:id', name: 'question', component: () => import('./views/Question.vue'), meta: { tab: 'community' } },
  { path: '/people', name: 'people', component: () => import('./views/Friends.vue'), meta: { tab: 'people' } },
  { path: '/people/:id', name: 'friend', component: () => import('./views/Friend.vue'), meta: { tab: 'people' } },
  { path: '/people/q/:id', redirect: (to) => ({ name: 'question', params: { id: to.params.id } }) },
  { path: '/me', name: 'me', component: () => import('./views/Me.vue'), meta: { tab: 'me' } },
  { path: '/admin', name: 'admin', component: () => import('./views/Admin.vue'), meta: { tab: 'me', admin: true } },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior(to, from, saved) {
    if (saved) return saved
    if (to.hash) return { el: to.hash, top: 64, behavior: 'smooth' }
    return { top: 0 }
  },
})

router.beforeEach((to) => {
  if (!to.meta.open && !isCheckedIn.value) return { name: 'welcome' }
  if ((to.name === 'welcome' || to.name === 'login') && isCheckedIn.value) return { name: 'home' }
  if (to.meta.flag === 'policy' && !ENABLE_POLICY_BRIDGE) return { name: 'home' }
  if (to.meta.admin && !state.adminMode) return { name: 'me' }
})

export default router

import { createRouter, createWebHashHistory } from 'vue-router'

const routes = [
  { path: '/', redirect: '/home' },
  {
    path: '/home',
    name: 'home',
    component: () => import('../views/HomeView.vue'),
    meta: { tab: 'home', title: '保研帮' },
  },
  {
    path: '/group/:id',
    name: 'groupDetail',
    component: () => import('../views/GroupDetailView.vue'),
    meta: { title: '课题组详情', back: true, hideTab: true },
  },
  {
    path: '/experience/:id',
    name: 'experienceDetail',
    component: () => import('../views/ExperienceDetailView.vue'),
    meta: { title: '保研经验', back: true, hideTab: true },
  },
  {
    path: '/resume',
    name: 'resume',
    component: () => import('../views/ResumeView.vue'),
    meta: { title: '简历管理', back: true, hideTab: true },
  },
  {
    path: '/resume/edit',
    name: 'resumeEdit',
    component: () => import('../views/ResumeEditView.vue'),
    meta: { title: '手动录入简历', back: true, hideTab: true },
  },
  {
    path: '/profile',
    name: 'profile',
    component: () => import('../views/ProfileView.vue'),
    meta: { title: '个人画像', back: true, hideTab: true },
  },
  {
    path: '/match',
    name: 'match',
    component: () => import('../views/MatchView.vue'),
    meta: { tab: 'match', title: '智能匹配' },
  },
  {
    path: '/chat',
    name: 'chat',
    component: () => import('../views/ChatView.vue'),
    meta: { tab: 'chat', title: 'AI 问答' },
  },
  {
    path: '/reminder',
    name: 'reminder',
    component: () => import('../views/ReminderView.vue'),
    meta: { tab: 'reminder', title: '申请提醒' },
  },
  {
    path: '/me',
    name: 'me',
    component: () => import('../views/MeView.vue'),
    meta: { tab: 'me', title: '我的' },
  },
  {
    path: '/favorites',
    name: 'favorites',
    component: () => import('../views/FavoritesView.vue'),
    meta: { title: '我的收藏', back: true, hideTab: true },
  },
  { path: '/:pathMatch(.*)*', redirect: '/home' },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

export default router

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import { CURRENT_USER } from '../data/mock'
import { useStore } from '../composables/useStore'

const router = useRouter()
const { state, showToast } = useStore()

const r = computed(() => state.resume)
const profileStatus = computed(() => state.profileStatus)

const MENU = [
  {
    group: '我的保研',
    items: [
      { icon: 'fileText', label: '简历管理', desc: '上传 / 更新简历文件', path: '/resume', tone: 'blue' },
      { icon: 'target', label: '个人画像', desc: '能力标签与 AI 评估', path: '/profile', tone: 'violet' },
      { icon: 'sparkles', label: '智能匹配', desc: '按画像推荐课题组', path: '/match', tone: 'teal' },
    ],
  },
  {
    group: '我的内容',
    items: [
      { icon: 'bookmark', label: '我的收藏', desc: `${state.favorites.size} 条内容`, path: '/favorites', tone: 'amber' },
      { icon: 'bell', label: '申请提醒', desc: `${state.reminders.size} 个提醒已设置`, path: '/reminder', tone: 'rose' },
    ],
  },
]

const SETTINGS = [
  { icon: 'shield', label: '隐私与数据' },
  { icon: 'info', label: '关于保研帮' },
  { icon: 'flag', label: '帮助与反馈' },
]
</script>

<template>
  <div class="page-scroll thin-scroll me">
    <!-- 个人头部 -->
    <header class="mehead">
      <div class="mehead__row">
        <div class="mehead__avatar">{{ CURRENT_USER.avatarText }}</div>
        <div class="mehead__info">
          <div class="mehead__name">{{ CURRENT_USER.name }}</div>
          <div class="mehead__meta">{{ CURRENT_USER.school }} · {{ CURRENT_USER.major }}</div>
          <div class="mehead__tags">
            <span>{{ CURRENT_USER.grade }}</span>
            <span>已登录</span>
          </div>
        </div>
        <button class="mehead__setting" @click="showToast('设置页面为原型预留入口')">
          <AppIcon name="settings" :size="17" :stroke="1.8" />
        </button>
      </div>

      <button class="mehead__profile" @click="router.push('/profile')">
        <div class="mehead__profile-left">
          <span class="mehead__dot" :class="{ 'is-on': profileStatus === 'ready' }"></span>
          <span>画像状态 · {{ profileStatus === 'ready' ? '已生成' : '待生成' }}</span>
        </div>
        <div class="mehead__profile-right">
          {{ r.interests.length }} 个兴趣标签
          <AppIcon name="chevronRight" :size="12" :stroke="2.4" />
        </div>
      </button>
    </header>

    <!-- 数据概览 -->
    <section class="stats">
      <button class="stats__item" @click="router.push('/favorites')">
        <b>{{ state.favorites.size }}</b>
        <span>收藏</span>
      </button>
      <i></i>
      <button class="stats__item" @click="router.push('/reminder')">
        <b>{{ state.reminders.size }}</b>
        <span>提醒</span>
      </button>
      <i></i>
      <button class="stats__item" @click="router.push('/profile')">
        <b>{{ r.research.length + r.projects.length }}</b>
        <span>科研项目</span>
      </button>
      <i></i>
      <button class="stats__item" @click="router.push('/profile')">
        <b>{{ r.competitions.length }}</b>
        <span>竞赛奖项</span>
      </button>
    </section>

    <div class="me__body">
      <section v-for="g in MENU" :key="g.group" class="menu">
        <h2 class="menu__title">{{ g.group }}</h2>
        <div class="menu__card">
          <button
            v-for="m in g.items"
            :key="m.label"
            class="menu__item"
            @click="router.push(m.path)"
          >
            <span class="menu__icon" :class="`menu__icon--${m.tone}`">
              <AppIcon :name="m.icon" :size="16" :stroke="1.8" />
            </span>
            <span class="menu__main">
              <b>{{ m.label }}</b>
              <small>{{ m.desc }}</small>
            </span>
            <AppIcon name="chevronRight" :size="14" :stroke="2" class="menu__arrow" />
          </button>
        </div>
      </section>

      <section class="menu">
        <h2 class="menu__title">其他</h2>
        <div class="menu__card">
          <button
            v-for="s in SETTINGS"
            :key="s.label"
            class="menu__item menu__item--simple"
            @click="showToast(`「${s.label}」为原型预留入口`)"
          >
            <AppIcon :name="s.icon" :size="15" :stroke="1.8" class="menu__simple-icon" />
            <span class="menu__main"><b>{{ s.label }}</b></span>
            <AppIcon name="chevronRight" :size="14" :stroke="2" class="menu__arrow" />
          </button>
        </div>
      </section>

      <p class="me__footer">
        保研帮 · 学生端原型 v1.0<br />
        本应用所有数据均为课程设计模拟内容
      </p>
    </div>
  </div>
</template>

<style scoped>
.me {
  background: var(--bg);
}
.mehead {
  padding: 8px 16px 16px;
  background:
    radial-gradient(360px 170px at 88% -30%, rgba(96, 165, 250, 0.42), transparent 70%),
    linear-gradient(168deg, #1e3a8a, #2563eb 76%, #3b82f6);
  color: #fff;
  border-radius: 0 0 22px 22px;
}
.mehead__row {
  display: flex;
  align-items: center;
  gap: 12px;
}
.mehead__avatar {
  flex: none;
  width: 54px;
  height: 54px;
  border-radius: 16px;
  display: grid;
  place-items: center;
  font-size: 21px;
  font-weight: 700;
  background: rgba(255, 255, 255, 0.22);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.28);
  backdrop-filter: blur(6px);
}
.mehead__info {
  flex: 1;
  min-width: 0;
}
.mehead__name {
  font-size: 17px;
  font-weight: 720;
  letter-spacing: 0.4px;
}
.mehead__meta {
  font-size: 11px;
  opacity: 0.78;
  margin-top: 2px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.mehead__tags {
  display: flex;
  gap: 5px;
  margin-top: 6px;
}
.mehead__tags span {
  font-size: 9.5px;
  padding: 1px 7px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.16);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.18);
}
.mehead__setting {
  flex: none;
  align-self: flex-start;
  width: 30px;
  height: 30px;
  border-radius: 9px;
  display: grid;
  place-items: center;
  color: #fff;
  background: rgba(255, 255, 255, 0.14);
}
.mehead__profile {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  margin-top: 14px;
  padding: 10px 12px;
  border-radius: 11px;
  background: rgba(255, 255, 255, 0.14);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.16);
  backdrop-filter: blur(6px);
  font-size: 11px;
}
.mehead__profile-left {
  display: flex;
  align-items: center;
  gap: 6px;
}
.mehead__dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #fbbf24;
}
.mehead__dot.is-on {
  background: #34d399;
  box-shadow: 0 0 0 2px rgba(52, 211, 153, 0.22);
}
.mehead__profile-right {
  display: flex;
  align-items: center;
  gap: 2px;
  opacity: 0.78;
}

.stats {
  display: flex;
  align-items: center;
  margin: -10px 16px 0;
  padding: 12px 0;
  border-radius: 14px;
  background: #fff;
  box-shadow: var(--shadow-float);
  position: relative;
  z-index: 5;
}
.stats__item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}
.stats__item b {
  font-size: 16px;
  font-weight: 720;
  color: var(--ink-900);
  font-variant-numeric: tabular-nums;
}
.stats__item span {
  font-size: 9.5px;
  color: var(--ink-400);
}
.stats i {
  width: 1px;
  height: 22px;
  background: var(--line);
}

.me__body {
  padding: 16px 16px 0;
}
.menu {
  margin-bottom: 14px;
}
.menu__title {
  margin: 0 0 7px 2px;
  font-size: 11px;
  font-weight: 620;
  color: var(--ink-400);
  letter-spacing: 0.4px;
}
.menu__card {
  border-radius: 14px;
  background: #fff;
  border: 1px solid var(--line);
  overflow: hidden;
  box-shadow: var(--shadow-card);
}
.menu__item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 11px 13px;
  text-align: left;
  border-bottom: 1px solid var(--line);
  transition: background 0.14s ease;
}
.menu__item:last-child {
  border-bottom: 0;
}
.menu__item:active {
  background: var(--bg);
}
.menu__icon {
  flex: none;
  width: 30px;
  height: 30px;
  border-radius: 9px;
  display: grid;
  place-items: center;
}
.menu__icon--blue {
  color: var(--blue-700);
  background: var(--blue-50);
}
.menu__icon--violet {
  color: #6d28d9;
  background: #f3e8ff;
}
.menu__icon--teal {
  color: #0f766e;
  background: #ccfbf1;
}
.menu__icon--amber {
  color: var(--amber-700);
  background: var(--amber-50);
}
.menu__icon--rose {
  color: var(--rose-700);
  background: var(--rose-50);
}
.menu__main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.menu__main b {
  font-size: 13px;
  font-weight: 600;
  color: var(--ink-800);
}
.menu__main small {
  font-size: 10px;
  color: var(--ink-400);
}
.menu__arrow {
  flex: none;
  color: var(--ink-300);
}
.menu__item--simple {
  padding: 12px 13px;
}
.menu__simple-icon {
  color: var(--ink-400);
}

.me__footer {
  margin: 4px 0 0;
  padding: 6px 0 14px;
  text-align: center;
  font-size: 9.5px;
  line-height: 1.7;
  color: var(--ink-300);
}
</style>

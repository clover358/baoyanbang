<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppIcon from './AppIcon.vue'
import ToastHost from './ToastHost.vue'

const props = defineProps({
  hideTab: Boolean,
  shot: Boolean,
})
defineEmits(['exit-shot'])

const route = useRoute()
const router = useRouter()

const TABS = [
  { key: 'home', label: '首页', icon: 'home', path: '/home' },
  { key: 'match', label: '智能匹配', icon: 'match', path: '/match' },
  { key: 'chat', label: 'AI 问答', icon: 'chat', path: '/chat' },
  { key: 'reminder', label: '申请提醒', icon: 'bell', path: '/reminder' },
  { key: 'me', label: '我的', icon: 'user', path: '/me' },
]

const activeTab = computed(() => route.meta.tab || '')
const now = computed(() => {
  const d = new Date()
  return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`
})
const title = computed(() => route.meta.title || '保研帮')
const showBack = computed(() => Boolean(route.meta.back))
const lightStatus = computed(() => Boolean(route.meta.lightStatus))
</script>

<template>
  <div class="phone" :class="{ 'phone--shot': shot }">
    <div class="phone__screen">
      <div v-if="!shot" class="phone__notch"></div>

      <div class="statusbar" :class="{ 'statusbar--light': lightStatus }">
        <span class="statusbar__time">{{ now }}</span>
        <span class="statusbar__right">
          <svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true">
            <rect x="0" y="8" width="3" height="4" rx="1" fill="currentColor" />
            <rect x="4.3" y="6" width="3" height="6" rx="1" fill="currentColor" />
            <rect x="8.6" y="3.4" width="3" height="8.6" rx="1" fill="currentColor" />
            <rect x="12.9" y="1" width="3" height="11" rx="1" fill="currentColor" />
          </svg>
          <svg width="15" height="12" viewBox="0 0 16 12" aria-hidden="true">
            <path d="M8 10.4a1.2 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.4Z" fill="currentColor" />
            <path d="M4.6 7.2a4.8 4.8 0 0 1 6.8 0M2.2 4.6a8.2 8.2 0 0 1 11.6 0" stroke="currentColor"
              stroke-width="1.6" fill="none" stroke-linecap="round" />
          </svg>
          <svg width="24" height="12" viewBox="0 0 26 12" aria-hidden="true">
            <rect x="0.6" y="0.9" width="21" height="10.2" rx="3" stroke="currentColor" stroke-width="1.1"
              fill="none" opacity="0.5" />
            <rect x="2" y="2.3" width="15" height="7.4" rx="1.8" fill="currentColor" />
            <path d="M23.2 4.2v3.6a2 2 0 0 0 0-3.6Z" fill="currentColor" opacity="0.5" />
          </svg>
        </span>
      </div>

      <div class="screen-body">
        <router-view v-slot="{ Component }">
          <transition name="route-fade" mode="out-in">
            <component :is="Component" :key="route.fullPath.split('?')[0]" />
          </transition>
        </router-view>
      </div>

      <nav v-if="!hideTab" class="tabbar">
        <button
          v-for="t in TABS"
          :key="t.key"
          class="tabbar__item"
          :class="{ 'is-on': activeTab === t.key }"
          @click="router.push(t.path)"
        >
          <span class="tabbar__icon">
            <AppIcon :name="t.icon" :size="21" :stroke="activeTab === t.key ? 2 : 1.7"
              :fill="activeTab === t.key && t.key === 'home'" />
            <i v-if="t.key === 'reminder'" class="tabbar__dot"></i>
          </span>
          <span>{{ t.label }}</span>
        </button>
      </nav>

      <div class="home-bar" :style="{ background: hideTab ? 'var(--bg)' : 'rgba(255,255,255,.94)' }">
        <i></i>
      </div>

      <ToastHost />
    </div>
  </div>
</template>

<style scoped>
.phone--shot {
  width: 390px;
  height: 844px;
  padding: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
}
.phone--shot .phone__screen {
  border-radius: 0;
}
</style>

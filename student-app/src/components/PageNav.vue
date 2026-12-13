<script setup>
import { useRouter } from 'vue-router'
import AppIcon from './AppIcon.vue'

defineProps({
  title: { type: String, default: '' },
  back: { type: Boolean, default: true },
  transparent: { type: Boolean, default: false },
})

const router = useRouter()
function goBack() {
  if (window.history.length > 1) router.back()
  else router.push('/home')
}
</script>

<template>
  <header class="navbar" :class="{ 'navbar--plain': transparent }">
    <button v-if="back" class="navbar__back" aria-label="返回" @click="goBack">
      <AppIcon name="chevronLeft" :size="21" :stroke="2" />
    </button>
    <h2 v-if="title" class="navbar__title">{{ title }}</h2>
    <slot name="action" />
    <span class="navbar__capsule">
      <AppIcon name="more" :size="17" :stroke="2.4" />
      <i class="nav-split"></i>
      <AppIcon name="target" :size="14" :stroke="1.6" />
    </span>
  </header>
</template>

<style scoped>
.nav-split {
  width: 1px;
  height: 15px;
  background: var(--line-strong);
}
.navbar--plain .navbar__capsule {
  background: rgba(255, 255, 255, 0.9);
}
</style>

<script setup>
import { useStore } from '../composables/useStore'
const { state } = useStore()
</script>

<template>
  <transition name="toast">
    <div v-if="state.toast.show" class="toast" :class="`toast--${state.toast.tone}`">
      {{ state.toast.text }}
    </div>
  </transition>
</template>

<style scoped>
.toast {
  position: absolute;
  left: 50%;
  bottom: 108px;
  transform: translateX(-50%);
  max-width: 78%;
  padding: 10px 18px;
  border-radius: 12px;
  background: rgba(15, 23, 42, 0.9);
  backdrop-filter: blur(8px);
  color: #fff;
  font-size: 12.5px;
  line-height: 1.5;
  text-align: center;
  z-index: 200;
  box-shadow: 0 12px 30px -12px rgba(15, 23, 42, 0.6);
  pointer-events: none;
}
.toast--success {
  background: rgba(4, 120, 87, 0.94);
}
.toast--error {
  background: rgba(190, 18, 60, 0.94);
}
.toast-enter-active,
.toast-leave-active {
  transition: opacity 0.2s ease, transform 0.24s cubic-bezier(0.22, 0.9, 0.3, 1);
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translate(-50%, 8px);
}
</style>

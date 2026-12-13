<script setup>
import { computed } from 'vue'
import AppIcon from './AppIcon.vue'
import { pageNumbers } from '../data/search'

const props = defineProps({
  page: { type: Number, required: true },
  totalPages: { type: Number, required: true },
  total: { type: Number, default: 0 },
})
const emit = defineEmits(['change'])

const nums = computed(() => pageNumbers(props.page, props.totalPages))
const atFirst = computed(() => props.page <= 1)
const atLast = computed(() => props.page >= props.totalPages)

function go(n) {
  if (n === '...') return
  if (n === props.page) return
  emit('change', n)
}
</script>

<template>
  <nav class="pager" aria-label="分页导航">
    <button
      class="pager__arrow"
      :class="{ 'is-off': atFirst }"
      :disabled="atFirst"
      aria-label="上一页"
      @click="go(page - 1)"
    >
      <AppIcon name="chevronLeft" :size="14" :stroke="2.2" />
      <span>上一页</span>
    </button>

    <div class="pager__nums">
      <button
        v-for="(n, i) in nums"
        :key="`${n}-${i}`"
        class="pager__num"
        :class="{ 'is-on': n === page, 'is-gap': n === '...' }"
        :disabled="n === '...'"
        @click="go(n)"
      >
        {{ n }}
      </button>
    </div>

    <button
      class="pager__arrow"
      :class="{ 'is-off': atLast }"
      :disabled="atLast"
      aria-label="下一页"
      @click="go(page + 1)"
    >
      <span>下一页</span>
      <AppIcon name="chevronRight" :size="14" :stroke="2.2" />
    </button>

    <p class="pager__meta">第 {{ page }} / {{ totalPages }} 页 · 共 {{ total }} 条</p>
  </nav>
</template>

<style scoped>
.pager {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 4px;
  padding: 11px 12px;
  border-radius: 13px;
  background: #fff;
  border: 1px solid var(--line);
  box-shadow: var(--shadow-card);
}
.pager__arrow {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  height: 30px;
  padding: 0 9px;
  border-radius: 8px;
  font-size: 11.5px;
  font-weight: 570;
  color: var(--ink-600);
  background: var(--bg);
  border: 1px solid var(--line-strong);
  transition: all 0.15s ease;
}
.pager__arrow:active {
  background: var(--blue-50);
  color: var(--blue-700);
  border-color: var(--blue-100);
}
.pager__arrow.is-off {
  opacity: 0.4;
  pointer-events: none;
}
.pager__nums {
  display: flex;
  align-items: center;
  gap: 4px;
}
.pager__num {
  min-width: 26px;
  height: 26px;
  padding: 0 5px;
  border-radius: 7px;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--ink-500);
  background: transparent;
  font-variant-numeric: tabular-nums;
  transition: all 0.15s ease;
}
.pager__num:active {
  background: var(--bg);
}
.pager__num.is-on {
  color: #fff;
  background: linear-gradient(160deg, #3b82f6, #2563eb);
  box-shadow: 0 4px 10px -6px rgba(37, 99, 235, 0.9);
}
.pager__num.is-gap {
  color: var(--ink-300);
  cursor: default;
  min-width: 16px;
  pointer-events: none;
}
.pager__meta {
  flex: 1 0 100%;
  margin: 0;
  text-align: center;
  font-size: 10px;
  color: var(--ink-300);
  font-variant-numeric: tabular-nums;
}
</style>

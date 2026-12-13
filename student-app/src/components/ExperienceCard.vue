<script setup>
import AppIcon from './AppIcon.vue'

defineProps({
  item: { type: Object, required: true },
  score: { type: Number, default: 0 },
  showScore: { type: Boolean, default: false },
})
</script>

<template>
  <article class="ecard card">
    <div class="ecard__top">
      <span class="ecard__school">{{ item.school }}</span>
      <span v-if="showScore && score > 0" class="ecard__rel">相关度 {{ score.toFixed(1) }}</span>
      <span class="ecard__date">{{ item.date }}</span>
    </div>
    <h3 class="ecard__title ellipsis-2">{{ item.title }}</h3>
    <p class="ecard__summary ellipsis-2">{{ item.summary }}</p>
    <footer class="ecard__foot">
      <div class="ecard__tags">
        <span v-for="t in item.tags.slice(0, 3)" :key="t" class="chip">{{ t }}</span>
      </div>
      <span class="ecard__src">
        <AppIcon name="link" :size="11.5" :stroke="1.9" />
        {{ item.source.name.replace('（模拟）', '') }}
      </span>
    </footer>
  </article>
</template>

<style scoped>
.ecard {
  padding: 13px 14px 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  transition: transform 0.16s ease;
}
.ecard:active {
  transform: scale(0.992);
}
.ecard__top {
  display: flex;
  align-items: center;
  gap: 8px;
}
.ecard__school {
  font-size: 11px;
  font-weight: 620;
  color: var(--blue-700);
  background: var(--blue-50);
  padding: 2px 7px;
  border-radius: 5px;
  letter-spacing: 0.2px;
}
.ecard__date {
  margin-left: auto;
  font-size: 10.5px;
  color: var(--ink-300);
  font-variant-numeric: tabular-nums;
}
.ecard__rel {
  font-size: 9.5px;
  font-weight: 620;
  color: var(--blue-700);
  background: var(--blue-50);
  border-radius: 4px;
  padding: 1px 6px;
  font-variant-numeric: tabular-nums;
}
.ecard__title {
  margin: 1px 0 0;
  font-size: 14px;
  font-weight: 660;
  line-height: 1.45;
  color: var(--ink-900);
  letter-spacing: 0.1px;
}
.ecard__summary {
  margin: 0;
  font-size: 12px;
  line-height: 1.6;
  color: var(--ink-500);
}
.ecard__foot {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 3px;
  padding-top: 9px;
  border-top: 1px dashed var(--line-strong);
}
.ecard__tags {
  display: flex;
  gap: 5px;
  min-width: 0;
  overflow: hidden;
}
.ecard__tags .chip {
  height: 20px;
  font-size: 10.5px;
  padding: 0 7px;
  border-radius: 5px;
}
.ecard__src {
  margin-left: auto;
  flex: none;
  display: flex;
  align-items: center;
  gap: 3px;
  font-size: 10.5px;
  color: var(--ink-400);
  max-width: 46%;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
</style>

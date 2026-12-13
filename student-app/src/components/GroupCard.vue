<script setup>
import { computed } from 'vue'
import AppIcon from './AppIcon.vue'

const props = defineProps({
  group: { type: Object, required: true },
  showMatch: { type: Boolean, default: false },
  reason: { type: String, default: '' },
  reasonFailed: { type: Boolean, default: false },
  rank: { type: Number, default: 0 },
  score: { type: Number, default: 0 },
  showScore: { type: Boolean, default: false },
})

const STATUS = {
  open: { text: '招生中', cls: 'badge--open' },
  soon: { text: '即将截止', cls: 'badge--soon' },
  closed: { text: '已截止', cls: 'badge--closed' },
}
const st = computed(() => STATUS[props.group.status] || STATUS.closed)

const daysLeft = computed(() => {
  const end = new Date(props.group.deadline + 'T00:00:00')
  const diff = Math.ceil((end - new Date()) / 86400000)
  return diff
})
</script>

<template>
  <article class="gcard card">
    <header class="gcard__top">
      <div class="gcard__logo">{{ group.schoolShort.slice(0, 1) }}</div>
      <div class="gcard__head">
        <div class="gcard__school">
          <span>{{ group.school }}</span>
          <i class="gcard__sep"></i>
          <span class="gcard__dept">{{ group.dept }}</span>
        </div>
        <h3 class="gcard__name">{{ group.group }}</h3>
      </div>
      <div v-if="showMatch" class="gcard__score">
        <b>{{ group.matchScore }}</b><small>%</small>
      </div>
      <span v-else class="badge" :class="st.cls"><i></i>{{ st.text }}</span>
    </header>

    <div class="gcard__fields">
      <AppIcon name="target" :size="13" :stroke="1.8" />
      <span>{{ group.field }}</span>
    </div>

    <div class="gcard__meta">
      <span class="gcard__meta-item">
        <AppIcon name="users" :size="12.5" :stroke="1.8" />
        {{ group.supervisor.name }} · {{ group.supervisor.title }}
      </span>
      <span class="gcard__meta-item">
        <AppIcon name="chart" :size="12.5" :stroke="1.8" />
        {{ group.seats }} 个名额
      </span>
      <span v-if="showScore && score > 0" class="gcard__rel">
        相关度 {{ score.toFixed(1) }}
      </span>
    </div>

    <div class="gcard__deadline" :class="{ 'is-urgent': daysLeft <= 10 && group.status !== 'closed' }">
      <AppIcon name="clock" :size="13" :stroke="1.9" />
      <span>报名截止 {{ group.deadlineText }}</span>
      <b v-if="group.status !== 'closed' && daysLeft > 0">剩 {{ daysLeft }} 天</b>
      <b v-else-if="group.status === 'closed'">已结束</b>
    </div>

    <div v-if="showMatch" class="gcard__reason">
      <div class="gcard__reason-head">
        <AppIcon name="sparkles" :size="13" :stroke="1.8" />
        <span>AI 匹配理由</span>
        <em v-if="rank === 1">最匹配</em>
      </div>
      <p v-if="reasonFailed" class="gcard__reason-fail">
        理由生成失败，已保留该课题组的基础匹配结果。可点击「重新匹配」再次尝试。
      </p>
      <p v-else class="gcard__reason-text">{{ reason }}</p>
    </div>
  </article>
</template>

<style scoped>
.gcard {
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 9px;
  transition: box-shadow 0.18s ease, transform 0.18s ease;
}
.gcard:active {
  transform: scale(0.992);
}

.gcard__top {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}
.gcard__logo {
  flex: none;
  width: 34px;
  height: 34px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  font-size: 15px;
  font-weight: 700;
  color: var(--blue-700);
  background: linear-gradient(150deg, #eef4ff, #dbe7fe);
  box-shadow: inset 0 0 0 1px rgba(37, 99, 235, 0.12);
  letter-spacing: 0;
}
.gcard__head {
  min-width: 0;
  flex: 1;
}
.gcard__school {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 620;
  color: var(--ink-700);
  overflow: hidden;
  white-space: nowrap;
}
.gcard__dept {
  font-weight: 500;
  color: var(--ink-400);
  font-size: 11px;
  overflow: hidden;
  text-overflow: ellipsis;
}
.gcard__sep {
  width: 2px;
  height: 2px;
  border-radius: 50%;
  background: var(--ink-300);
  flex: none;
}
.gcard__name {
  margin: 3px 0 0;
  font-size: 14.5px;
  font-weight: 680;
  color: var(--ink-900);
  letter-spacing: 0.1px;
  line-height: 1.35;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.gcard__score {
  flex: none;
  display: flex;
  align-items: baseline;
  gap: 1px;
  color: var(--blue-600);
  font-variant-numeric: tabular-nums;
  padding-top: 2px;
}
.gcard__score b {
  font-size: 19px;
  font-weight: 720;
  letter-spacing: -0.4px;
}
.gcard__score small {
  font-size: 10px;
  font-weight: 600;
  opacity: 0.75;
}

.gcard__fields {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: var(--ink-600);
  background: var(--slate-50);
  border-radius: 8px;
  padding: 6px 9px;
  line-height: 1.4;
}
.gcard__fields svg {
  color: var(--blue-500);
  flex: none;
}
.gcard__fields span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.gcard__meta {
  display: flex;
  align-items: center;
  gap: 14px;
  font-size: 11.5px;
  color: var(--ink-500);
}
.gcard__meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
}
.gcard__rel {
  margin-left: auto;
  flex: none;
  font-size: 10px;
  font-weight: 620;
  color: var(--blue-700);
  background: var(--blue-50);
  border-radius: 4px;
  padding: 1px 6px;
  font-variant-numeric: tabular-nums;
}

.gcard__deadline {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 11.5px;
  color: var(--ink-500);
  padding-top: 9px;
  border-top: 1px dashed var(--line-strong);
}
.gcard__deadline svg {
  color: var(--ink-400);
}
.gcard__deadline b {
  margin-left: auto;
  font-size: 11px;
  font-weight: 620;
  color: var(--ink-500);
}
.gcard__deadline.is-urgent {
  color: var(--amber-700);
}
.gcard__deadline.is-urgent svg,
.gcard__deadline.is-urgent b {
  color: var(--amber-700);
}

.gcard__reason {
  margin-top: 2px;
  padding: 10px 11px;
  border-radius: 10px;
  background: linear-gradient(180deg, #f7faff, #f2f7ff);
  border: 1px solid #e3ecfe;
}
.gcard__reason-head {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  font-weight: 660;
  color: var(--blue-700);
  margin-bottom: 5px;
  letter-spacing: 0.2px;
}
.gcard__reason-head em {
  font-style: normal;
  margin-left: auto;
  font-size: 9.5px;
  font-weight: 700;
  color: #fff;
  background: var(--blue-600);
  padding: 1px 6px;
  border-radius: 4px;
  letter-spacing: 0.3px;
}
.gcard__reason-text {
  margin: 0;
  font-size: 12px;
  line-height: 1.62;
  color: var(--ink-600);
}
.gcard__reason-fail {
  margin: 0;
  font-size: 11.5px;
  line-height: 1.6;
  color: var(--amber-700);
}
</style>

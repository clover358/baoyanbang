<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import { GROUPS } from '../data/mock'
import { useStore } from '../composables/useStore'

const router = useRouter()
const { state, toggleReminder } = useStore()

const items = computed(() =>
  GROUPS.filter((g) => state.reminders.has(g.id)).sort((a, b) => (a.deadline > b.deadline ? 1 : -1))
)

const timeline = computed(() =>
  GROUPS.filter((g) => g.status !== 'closed')
    .sort((a, b) => (a.deadline > b.deadline ? 1 : -1))
    .slice(0, 4)
    .map((g) => {
      const days = Math.ceil((new Date(g.deadline + 'T00:00:00') - new Date()) / 86400000)
      return { ...g, days }
    })
)

const nearCount = computed(() => timeline.value.filter((t) => t.days <= 10).length)
</script>

<template>
  <div class="page-scroll thin-scroll reminder">
    <header class="rhead">
      <h1 class="rhead__title">申请提醒</h1>
      <p class="rhead__sub">盯住每个截止时间，不错过任何一次机会</p>
      <div class="rhead__stats">
        <div class="rhead__stat">
          <b>{{ items.length }}</b>
          <span>已设提醒</span>
        </div>
        <i></i>
        <div class="rhead__stat">
          <b :class="{ 'is-warn': nearCount > 0 }">{{ nearCount }}</b>
          <span>10 天内截止</span>
        </div>
        <i></i>
        <div class="rhead__stat">
          <b>{{ state.favorites.size }}</b>
          <span>收藏课题组</span>
        </div>
      </div>
    </header>

    <div class="reminder__body">
      <!-- 我的提醒 -->
      <section>
        <div class="section__head">
          <h2 class="section__title">我的提醒</h2>
          <span class="section__more">{{ items.length }} 项</span>
        </div>

        <div v-if="items.length" class="rlist">
          <article v-for="g in items" :key="g.id" class="ritem">
            <div class="ritem__bar"></div>
            <div class="ritem__body">
              <div class="ritem__top">
                <span class="ritem__school">{{ g.school }}</span>
                <span class="badge" :class="g.status === 'closed' ? 'badge--closed' : g.status === 'soon' ? 'badge--soon' : 'badge--open'">
                  <i></i>{{ g.status === 'closed' ? '已截止' : g.status === 'soon' ? '即将截止' : '招生中' }}
                </span>
              </div>
              <h3 class="ritem__name ellipsis-2" @click="router.push(`/group/${g.id}`)">{{ g.group }}</h3>
              <div class="ritem__time">
                <AppIcon name="clock" :size="12" :stroke="1.9" />
                截止 {{ g.deadlineText }}
              </div>
              <div class="ritem__actions">
                <button class="btn btn--ghost btn--sm" @click="toggleReminder(g.id)">取消提醒</button>
                <button class="btn btn--soft btn--sm" @click="router.push(`/group/${g.id}`)">查看详情</button>
              </div>
            </div>
          </article>
        </div>

        <div v-else class="empty">
          <div class="empty__art"><AppIcon name="bell" :size="28" :stroke="1.5" /></div>
          <div class="empty__title">还没有设置任何提醒</div>
          <div class="empty__desc">在课题组详情页点击「提醒」，即可在截止前 3 天收到通知。</div>
          <div class="empty__actions">
            <button class="btn btn--primary btn--sm" @click="router.push('/home')">去看看课题组</button>
          </div>
        </div>
      </section>

      <!-- 即将截止 -->
      <section class="reminder__upcoming">
        <div class="section__head">
          <h2 class="section__title">近期截止</h2>
          <span class="section__more">按时间排序</span>
        </div>
        <div class="timeline">
          <button
            v-for="(t, i) in timeline"
            :key="t.id"
            class="tl"
            @click="router.push(`/group/${t.id}`)"
          >
            <div class="tl__left">
              <div class="tl__day" :class="{ 'is-urgent': t.days <= 10 }">
                <b>{{ t.days }}</b>
                <span>天</span>
              </div>
              <i v-if="i !== timeline.length - 1" class="tl__line"></i>
            </div>
            <div class="tl__body">
              <div class="tl__school">{{ t.school }}</div>
              <div class="tl__name ellipsis-2">{{ t.group }}</div>
              <div class="tl__meta">{{ t.deadlineText }} · {{ t.seats }} 个名额</div>
            </div>
            <AppIcon name="chevronRight" :size="14" :stroke="2" class="tl__arrow" />
          </button>
        </div>
      </section>

      <div class="notice">
        <AppIcon name="info" :size="13" :stroke="1.9" />
        <p>
          提醒功能为原型演示，暂不会真实推送通知。该入口在本版本中为预留能力，完整实现将包含站内信与微信服务通知。
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.reminder {
  background: var(--bg);
}
.rhead {
  padding: 8px 16px 16px;
  background:
    radial-gradient(340px 160px at 90% -30%, rgba(96, 165, 250, 0.4), transparent 70%),
    linear-gradient(168deg, #1e3a8a, #2563eb 76%, #3b82f6);
  color: #fff;
  border-radius: 0 0 22px 22px;
}
.rhead__title {
  margin: 0;
  font-size: 19px;
  font-weight: 730;
  letter-spacing: 0.3px;
}
.rhead__sub {
  margin: 4px 0 0;
  font-size: 11px;
  opacity: 0.75;
}
.rhead__stats {
  display: flex;
  align-items: center;
  margin-top: 14px;
  padding: 11px 0;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.14);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.16);
  backdrop-filter: blur(6px);
}
.rhead__stat {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1px;
}
.rhead__stat b {
  font-size: 17px;
  font-weight: 730;
  font-variant-numeric: tabular-nums;
}
.rhead__stat b.is-warn {
  color: #fde68a;
}
.rhead__stat span {
  font-size: 9.5px;
  opacity: 0.72;
}
.rhead__stats i {
  width: 1px;
  height: 22px;
  background: rgba(255, 255, 255, 0.18);
}

.reminder__body {
  padding: 14px 16px 16px;
}
.reminder__body .section__head {
  padding: 0;
  margin-bottom: 9px;
}
.reminder__upcoming {
  margin-top: 18px;
}

.rlist {
  display: flex;
  flex-direction: column;
  gap: 9px;
}
.ritem {
  display: flex;
  border-radius: 14px;
  overflow: hidden;
  background: #fff;
  border: 1px solid var(--line);
  box-shadow: var(--shadow-card);
}
.ritem__bar {
  flex: none;
  width: 3px;
  background: linear-gradient(180deg, #60a5fa, #2563eb);
}
.ritem__body {
  flex: 1;
  min-width: 0;
  padding: 11px 12px;
}
.ritem__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.ritem__school {
  font-size: 10.5px;
  font-weight: 620;
  color: var(--blue-700);
  background: var(--blue-50);
  padding: 1px 7px;
  border-radius: 4px;
}
.ritem__name {
  margin: 6px 0 0;
  font-size: 13px;
  font-weight: 660;
  color: var(--ink-900);
  line-height: 1.4;
}
.ritem__time {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 10.5px;
  color: var(--ink-500);
  margin-top: 5px;
  font-variant-numeric: tabular-nums;
}
.ritem__actions {
  display: flex;
  gap: 7px;
  margin-top: 9px;
  padding-top: 9px;
  border-top: 1px dashed var(--line-strong);
  justify-content: flex-end;
}
.ritem__actions .btn--sm {
  height: 28px;
  font-size: 11px;
}

.timeline {
  display: flex;
  flex-direction: column;
}
.tl {
  display: flex;
  align-items: stretch;
  gap: 10px;
  text-align: left;
  padding: 0 0 12px;
  position: relative;
}
.tl__left {
  flex: none;
  width: 42px;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.tl__day {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #fff;
  border: 1px solid var(--line-strong);
  color: var(--ink-700);
  line-height: 1;
}
.tl__day b {
  font-size: 15px;
  font-weight: 720;
  font-variant-numeric: tabular-nums;
}
.tl__day span {
  font-size: 8.5px;
  color: var(--ink-400);
  margin-top: 2px;
}
.tl__day.is-urgent {
  border-color: var(--amber-line);
  background: var(--amber-50);
  color: var(--amber-700);
}
.tl__day.is-urgent span {
  color: var(--amber-700);
  opacity: 0.75;
}
.tl__line {
  flex: 1;
  width: 1.5px;
  background: var(--line-strong);
  margin: 4px 0 -12px;
  border-radius: 99px;
}
.tl__body {
  flex: 1;
  min-width: 0;
  padding: 9px 11px;
  border-radius: 12px;
  background: #fff;
  border: 1px solid var(--line);
  box-shadow: var(--shadow-card);
}
.tl__school {
  font-size: 10px;
  color: var(--blue-700);
  font-weight: 620;
}
.tl__name {
  font-size: 12.5px;
  font-weight: 640;
  color: var(--ink-900);
  line-height: 1.4;
  margin-top: 2px;
}
.tl__meta {
  font-size: 10px;
  color: var(--ink-400);
  margin-top: 4px;
  font-variant-numeric: tabular-nums;
}
.tl__arrow {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--ink-300);
}

.notice {
  display: flex;
  gap: 7px;
  margin-top: 16px;
  padding: 10px 12px;
  border-radius: 11px;
  background: var(--slate-50);
  border: 1px solid var(--line-strong);
  font-size: 10.5px;
  line-height: 1.6;
  color: var(--ink-500);
}
.notice svg {
  flex: none;
  margin-top: 1px;
  color: var(--ink-400);
}
.notice p {
  margin: 0;
}
</style>

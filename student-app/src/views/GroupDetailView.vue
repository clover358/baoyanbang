<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import PageNav from '../components/PageNav.vue'
import { GROUPS } from '../data/mock'
import { useStore } from '../composables/useStore'

const route = useRoute()
const router = useRouter()
const { state, toggleFavorite, toggleReminder, showToast } = useStore()

const group = computed(() => GROUPS.find((g) => g.id === route.params.id) || GROUPS[0])
const isFav = computed(() => state.favorites.has(group.value.id))
const isRemind = computed(() => state.reminders.has(group.value.id))

const applied = ref(false)
const showApplySheet = ref(false)
const applyForm = ref({ contact: '', note: '' })
const applyError = ref('')

const STATUS = {
  open: { text: '招生中', cls: 'badge--open' },
  soon: { text: '即将截止', cls: 'badge--soon' },
  closed: { text: '已截止', cls: 'badge--closed' },
}
const st = computed(() => STATUS[group.value.status] || STATUS.closed)

const daysLeft = computed(() =>
  Math.ceil((new Date(group.value.deadline + 'T00:00:00') - new Date()) / 86400000)
)

const relatedGroups = computed(() =>
  GROUPS.filter((g) => g.id !== group.value.id && g.research.some((r) => group.value.research.includes(r))).slice(0, 2)
)

function onApply() {
  if (group.value.status === 'closed') {
    showToast('该课题组报名已截止，可关注下一轮招生', 'error')
    return
  }
  applyForm.value = { contact: '', note: '' }
  applyError.value = ''
  showApplySheet.value = true
}

function submitApply() {
  if (!applyForm.value.contact.trim()) {
    applyError.value = '请填写联系方式，便于课题组与你取得联系'
    return
  }
  applyError.value = ''
  showApplySheet.value = false
  applied.value = true
  showToast('申请已提交（模拟），课题组通常在 5 个工作日内回复', 'success')
}

function copyEmail() {
  showToast(`已复制邮箱：${group.value.supervisor.email}`, 'success')
}
</script>

<template>
  <div class="view detail-view">
    <div class="page-scroll thin-scroll detail">
    <div class="detail__hero">
      <PageNav transparent :title="''" />
      <div class="detail__hero-inner">
        <div class="detail__school">
          <span class="detail__logo">{{ group.schoolShort.slice(0, 1) }}</span>
          <div>
            <div class="detail__school-name">{{ group.school }}</div>
            <div class="detail__dept">{{ group.dept }}</div>
          </div>
          <span class="badge" :class="st.cls" style="margin-left: auto"><i></i>{{ st.text }}</span>
        </div>
        <h1 class="detail__title">{{ group.group }}</h1>
        <div class="detail__chips">
          <span class="detail__chip">{{ group.tag }}</span>
          <span class="detail__chip">{{ group.seats }} 个招生名额</span>
        </div>
      </div>
    </div>

    <div class="detail__body">
      <!-- 关键信息 -->
      <section class="card keyinfo">
        <div class="keyinfo__row">
          <span class="keyinfo__label"><AppIcon name="clock" :size="13" :stroke="1.9" />报名截止</span>
          <span class="keyinfo__value" :class="{ 'is-urgent': daysLeft <= 10 && group.status !== 'closed' }">
            {{ group.deadlineText }}
            <em v-if="group.status !== 'closed' && daysLeft > 0">剩 {{ daysLeft }} 天</em>
          </span>
        </div>
        <div class="keyinfo__row">
          <span class="keyinfo__label"><AppIcon name="users" :size="13" :stroke="1.9" />招生名额</span>
          <span class="keyinfo__value">{{ group.seats }} 人 · 含直博名额</span>
        </div>
        <div class="keyinfo__row">
          <span class="keyinfo__label"><AppIcon name="refresh" :size="13" :stroke="1.9" />信息来源</span>
          <button class="keyinfo__link" @click="showToast('模拟环境：将跳转原始来源链接', 'default')">
            {{ group.source.name }}
            <AppIcon name="link" :size="11" :stroke="2" />
          </button>
        </div>
        <div class="keyinfo__row keyinfo__row--last">
          <span class="keyinfo__label"><AppIcon name="calendar" :size="13" :stroke="1.9" />更新状态</span>
          <span class="keyinfo__value muted">{{ group.updatedAt }}</span>
        </div>
      </section>

      <!-- 课题组简介 -->
      <section class="block">
        <h2 class="block__title">课题组简介</h2>
        <p class="block__text">{{ group.intro }}</p>
        <div class="tags">
          <span v-for="r in group.research" :key="r" class="chip chip--soft">{{ r }}</span>
        </div>
      </section>

      <!-- 导师 -->
      <section class="block">
        <h2 class="block__title">招生导师</h2>
        <div class="tutor">
          <div class="tutor__avatar">{{ group.supervisor.avatarText }}</div>
          <div class="tutor__main">
            <div class="tutor__name">
              {{ group.supervisor.name }}
              <span class="tutor__title">{{ group.supervisor.title }}</span>
            </div>
            <p class="tutor__intro ellipsis-3">{{ group.supervisor.intro }}</p>
            <button class="tutor__mail" @click="copyEmail">
              <AppIcon name="mail" :size="12.5" :stroke="1.8" />
              {{ group.supervisor.email }}
            </button>
          </div>
        </div>
      </section>

      <!-- 招生对象 -->
      <section class="block">
        <h2 class="block__title">招生对象</h2>
        <ul class="ticks">
          <li v-for="t in group.target" :key="t">
            <AppIcon name="check" :size="13" :stroke="2.4" />
            <span>{{ t }}</span>
          </li>
        </ul>
      </section>

      <!-- 能力要求 -->
      <section class="block">
        <h2 class="block__title">能力要求</h2>
        <ul class="ticks ticks--neutral">
          <li v-for="r in group.requirements" :key="r">
            <i class="dot"></i>
            <span>{{ r }}</span>
          </li>
        </ul>
      </section>

      <!-- 相关课题组 -->
      <section v-if="relatedGroups.length" class="block">
        <h2 class="block__title">研究方向相近</h2>
        <div class="related">
          <button
            v-for="r in relatedGroups"
            :key="r.id"
            class="related__item"
            @click="router.push(`/group/${r.id}`)"
          >
            <div class="related__top">
              <span>{{ r.school }}</span>
              <span class="badge badge--blue">{{ r.seats }} 名额</span>
            </div>
            <div class="related__name ellipsis-2">{{ r.group }}</div>
            <div class="related__field">{{ r.field }}</div>
            <AppIcon name="chevronRight" :size="14" :stroke="2" class="related__arrow" />
          </button>
        </div>
      </section>

      <p class="detail__disclaimer">
        本页信息为课程设计模拟数据，非真实招生公告。请通过课题组官方渠道核实。
      </p>
      </div>
    </div>

    <!-- 底部操作栏 -->
    <div class="actionbar">
      <button class="actionbar__icon" :class="{ 'is-on': isFav }" @click="toggleFavorite(group.id)">
        <AppIcon name="bookmark" :size="19" :stroke="1.8" :fill="isFav" />
        <span>{{ isFav ? '已收藏' : '收藏' }}</span>
      </button>
      <button class="actionbar__icon" :class="{ 'is-on': isRemind }" @click="toggleReminder(group.id)">
        <AppIcon name="bell" :size="19" :stroke="1.8" />
        <span>{{ isRemind ? '已提醒' : '提醒' }}</span>
      </button>
      <button
        class="btn btn--primary actionbar__main"
        :class="{ 'is-applied': applied }"
        @click="applied ? showToast('你已提交申请，可在「申请提醒」中查看进度') : onApply()"
      >
        <AppIcon v-if="applied" name="check" :size="15" :stroke="2.6" />
        {{ applied ? '已提交申请' : '申请加入课题组' }}
      </button>
    </div>

    <!-- 申请弹层 -->
    <transition name="sheetUp">
      <div v-if="showApplySheet" class="sheet-mask" @click.self="showApplySheet = false">
        <div class="sheet">
          <div class="sheet__handle"></div>
          <h3 class="sheet__title">申请加入 · {{ group.group }}</h3>
          <p class="sheet__desc">
            申请将把你的简历画像与联系方式提交给课题组（原型演示，不会真实发送）。
          </p>

          <label class="field">
            <span class="field__label">联系方式 <b>*</b></span>
            <input v-model="applyForm.contact" class="field__input" placeholder="手机号或常用邮箱" />
          </label>
          <label class="field">
            <span class="field__label">补充说明</span>
            <textarea
              v-model="applyForm.note"
              class="field__input field__input--area"
              rows="3"
              placeholder="简要说明你的研究兴趣与相关经历（选填）"
            ></textarea>
          </label>
          <p v-if="applyError" class="field__error">{{ applyError }}</p>

          <div class="sheet__actions">
            <button class="btn btn--ghost" @click="showApplySheet = false">取消</button>
            <button class="btn btn--primary" @click="submitApply">提交申请</button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<style scoped>
.detail {
  background: var(--bg);
  padding-bottom: 8px;
}

/* ---------- 顶部 ---------- */
.detail__hero {
  position: relative;
  padding: 52px 0 18px;
  background:
    radial-gradient(380px 200px at 88% -20%, rgba(96, 165, 250, 0.42), transparent 68%),
    linear-gradient(168deg, #1e3a8a 0%, #2563eb 62%, #3b82f6 100%);
  border-radius: 0 0 24px 24px;
  color: #fff;
}
.detail__hero :deep(.navbar) {
  height: 44px;
  padding: 0 12px;
}
.detail__hero :deep(.navbar__back) {
  color: #fff;
  background: rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(6px);
}
.detail__hero :deep(.navbar__capsule) {
  border-color: rgba(255, 255, 255, 0.22);
  background: rgba(255, 255, 255, 0.14);
  color: #fff;
  backdrop-filter: blur(6px);
}
.detail__hero :deep(.nav-split) {
  background: rgba(255, 255, 255, 0.28);
}
.detail__hero-inner {
  padding: 14px 16px 0;
}
.detail__school {
  display: flex;
  align-items: center;
  gap: 9px;
}
.detail__logo {
  width: 32px;
  height: 32px;
  border-radius: 9px;
  display: grid;
  place-items: center;
  background: rgba(255, 255, 255, 0.18);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.25);
  font-size: 14px;
  font-weight: 700;
}
.detail__school-name {
  font-size: 12.5px;
  font-weight: 640;
  letter-spacing: 0.3px;
}
.detail__dept {
  font-size: 10.5px;
  opacity: 0.72;
  margin-top: 1px;
}
.detail__hero .badge {
  background: rgba(255, 255, 255, 0.92);
  box-shadow: none;
}
.detail__title {
  margin: 13px 0 0;
  font-size: 20px;
  font-weight: 720;
  line-height: 1.35;
  letter-spacing: 0.2px;
}
.detail__chips {
  display: flex;
  gap: 7px;
  margin-top: 10px;
  flex-wrap: wrap;
}
.detail__chip {
  font-size: 10.5px;
  padding: 3px 8px;
  border-radius: 5px;
  background: rgba(255, 255, 255, 0.16);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.2);
  letter-spacing: 0.2px;
}

/* ---------- 正文 ---------- */
.detail__body {
  padding: 12px 16px 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.keyinfo {
  padding: 4px 14px;
}
.keyinfo__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid var(--line);
  font-size: 12.5px;
}
.keyinfo__row--last {
  border-bottom: 0;
}
.keyinfo__label {
  display: flex;
  align-items: center;
  gap: 5px;
  color: var(--ink-500);
  flex: none;
}
.keyinfo__label svg {
  color: var(--ink-300);
}
.keyinfo__value {
  color: var(--ink-800);
  font-weight: 600;
  text-align: right;
  font-variant-numeric: tabular-nums;
}
.keyinfo__value.is-urgent {
  color: var(--amber-700);
}
.keyinfo__value em {
  font-style: normal;
  font-size: 10.5px;
  font-weight: 620;
  color: var(--amber-700);
  background: var(--amber-50);
  border-radius: 4px;
  padding: 1px 5px;
  margin-left: 5px;
}
.keyinfo__link {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--blue-600);
  font-weight: 550;
  text-align: right;
}

.block {
  background: #fff;
  border-radius: var(--r-lg);
  border: 1px solid var(--line);
  padding: 14px;
  box-shadow: var(--shadow-card);
}
.block__title {
  margin: 0 0 9px;
  font-size: 13.5px;
  font-weight: 680;
  color: var(--ink-900);
  display: flex;
  align-items: center;
  gap: 7px;
}
.block__title::before {
  content: '';
  width: 3px;
  height: 12px;
  border-radius: 99px;
  background: var(--blue-600);
}
.block__text {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.75;
  color: var(--ink-600);
  text-align: justify;
}
.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 10px;
}
.tags .chip {
  height: 24px;
  font-size: 11px;
}

.tutor {
  display: flex;
  gap: 11px;
  padding: 11px;
  border-radius: 12px;
  background: var(--bg);
  border: 1px solid var(--line);
}
.tutor__avatar {
  flex: none;
  width: 42px;
  height: 42px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  font-size: 16px;
  font-weight: 680;
  color: #fff;
  background: linear-gradient(150deg, #60a5fa, #2563eb);
  box-shadow: 0 4px 10px -5px rgba(37, 99, 235, 0.7);
}
.tutor__main {
  min-width: 0;
  flex: 1;
}
.tutor__name {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13.5px;
  font-weight: 680;
  color: var(--ink-900);
}
.tutor__title {
  font-size: 10px;
  font-weight: 600;
  color: var(--blue-700);
  background: var(--blue-50);
  border-radius: 4px;
  padding: 1px 6px;
}
.tutor__intro {
  margin: 4px 0 7px;
  font-size: 11.5px;
  line-height: 1.6;
  color: var(--ink-500);
}
.tutor__mail {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: var(--ink-600);
  background: #fff;
  border: 1px solid var(--line-strong);
  border-radius: 6px;
  padding: 3px 8px;
  font-variant-numeric: tabular-nums;
}
.tutor__mail:active {
  background: var(--slate-50);
}

.ticks {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.ticks li {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--ink-600);
}
.ticks li svg {
  flex: none;
  margin-top: 3px;
  color: var(--blue-600);
}
.ticks--neutral li .dot {
  flex: none;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--ink-300);
  margin-top: 8px;
}

/* ---------- 相关 ---------- */
.related {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.related__item {
  position: relative;
  text-align: left;
  padding: 11px 30px 11px 12px;
  border-radius: 11px;
  background: var(--bg);
  border: 1px solid var(--line);
  transition: border-color 0.16s ease;
}
.related__item:active {
  border-color: var(--blue-200, #bfdbfe);
  background: var(--blue-50);
}
.related__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 10.5px;
  color: var(--ink-500);
}
.related__name {
  font-size: 13px;
  font-weight: 650;
  color: var(--ink-900);
  margin-top: 3px;
  line-height: 1.4;
}
.related__field {
  font-size: 10.5px;
  color: var(--ink-400);
  margin-top: 3px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.related__arrow {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--ink-300);
}

.detail__disclaimer {
  font-size: 10.5px;
  line-height: 1.6;
  color: var(--ink-300);
  text-align: center;
  padding: 4px 8px 0;
}

/* ---------- 底部操作栏 ---------- */
.actionbar {
  flex: none;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 16px;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(12px);
  border-top: 1px solid var(--line);
}
.actionbar__icon {
  flex: none;
  width: 46px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  color: var(--ink-500);
  font-size: 9.5px;
  transition: color 0.16s ease;
}
.actionbar__icon.is-on {
  color: var(--blue-600);
}
.actionbar__main {
  flex: 1;
  height: 44px;
}
.actionbar__main.is-applied {
  background: var(--green-50);
  color: var(--green-700);
  box-shadow: inset 0 0 0 1px var(--green-line);
}

/* ---------- 弹层 ---------- */
.sheet-mask {
  position: absolute;
  inset: 0;
  background: rgba(15, 23, 42, 0.42);
  backdrop-filter: blur(2px);
  z-index: 150;
  display: flex;
  align-items: flex-end;
}
.sheet {
  width: 100%;
  background: #fff;
  border-radius: 22px 22px 0 0;
  padding: 8px 18px 22px;
  animation: sheetUp 0.28s cubic-bezier(0.22, 0.9, 0.3, 1);
}
@keyframes sheetUp {
  from {
    transform: translateY(100%);
  }
}
.sheet__handle {
  width: 38px;
  height: 4px;
  border-radius: 99px;
  background: var(--ink-200);
  margin: 0 auto 14px;
}
.sheet__title {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
  color: var(--ink-900);
}
.sheet__desc {
  margin: 6px 0 14px;
  font-size: 11.5px;
  line-height: 1.6;
  color: var(--ink-500);
}
.sheet__actions {
  display: flex;
  gap: 10px;
  margin-top: 16px;
}
.sheet__actions .btn {
  flex: 1;
}

.field {
  display: block;
  margin-bottom: 11px;
}
.field__label {
  display: block;
  font-size: 11.5px;
  font-weight: 620;
  color: var(--ink-600);
  margin-bottom: 6px;
}
.field__label b {
  color: var(--rose-700);
  font-weight: 600;
}
.field__input {
  width: 100%;
  height: 42px;
  padding: 0 12px;
  border-radius: 10px;
  background: var(--bg);
  border: 1px solid var(--line-strong);
  font-size: 13px;
  transition: border-color 0.16s ease, background 0.16s ease;
}
.field__input--area {
  height: auto;
  padding: 10px 12px;
  line-height: 1.6;
  resize: none;
}
.field__input:focus {
  border-color: var(--blue-500);
  background: #fff;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
}
.field__error {
  margin: 0 0 4px;
  font-size: 11.5px;
  color: var(--rose-700);
}

.sheetUp-enter-active,
.sheetUp-leave-active {
  transition: opacity 0.2s ease;
}
.sheetUp-enter-from,
.sheetUp-leave-to {
  opacity: 0;
}
</style>

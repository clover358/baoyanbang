<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import GroupCard from '../components/GroupCard.vue'
import ExperienceCard from '../components/ExperienceCard.vue'
import { GROUPS, EXPERIENCES, CURRENT_USER } from '../data/mock'
import { useStore } from '../composables/useStore'

const router = useRouter()
const { state } = useStore()

const tab = ref('groups')
const keyword = ref('')
const searchFocus = ref(false)
const panel = ref('') // school | field | status

const schoolFilter = ref('全部学校')
const fieldFilter = ref('全部方向')
const statusFilter = ref('全部状态')

const SCHOOLS = ['全部学校', ...new Set(GROUPS.map((g) => g.school))]
const FIELDS = ['全部方向', '多模态大模型', '图神经网络', '知识图谱', '系统安全', '数据可视化', '无线感知', '教育大模型']
const STATUSES = [
  { key: '全部状态', label: '全部状态' },
  { key: 'open', label: '招生中' },
  { key: 'soon', label: '即将截止' },
  { key: 'closed', label: '已截止' },
]

const listGroups = computed(() => {
  const q = keyword.value.trim()
  return GROUPS.filter((g) => {
    if (schoolFilter.value !== '全部学校' && g.school !== schoolFilter.value) return false
    if (fieldFilter.value !== '全部方向' && !g.field.includes(fieldFilter.value)) return false
    if (statusFilter.value !== '全部状态' && g.status !== statusFilter.value) return false
    if (q) {
      const hay = [g.school, g.dept, g.group, g.field, g.supervisor.name, ...g.research].join(' ')
      if (!hay.includes(q)) return false
    }
    return true
  })
})

const listExps = computed(() => {
  const q = keyword.value.trim()
  return EXPERIENCES.filter((e) => {
    if (schoolFilter.value !== '全部学校' && e.school !== schoolFilter.value && e.school !== '通用') return false
    if (q) {
      const hay = [e.title, e.school, e.summary, ...e.tags].join(' ')
      if (!hay.includes(q)) return false
    }
    return true
  })
})

const filterActive = computed(
  () =>
    schoolFilter.value !== '全部学校' ||
    fieldFilter.value !== '全部方向' ||
    statusFilter.value !== '全部状态'
)

function pickSchool(v) {
  schoolFilter.value = v
  panel.value = ''
}
function pickField(v) {
  fieldFilter.value = v
  panel.value = ''
}
function pickStatus(v) {
  statusFilter.value = v
  panel.value = ''
}
function resetFilters() {
  schoolFilter.value = '全部学校'
  fieldFilter.value = '全部方向'
  statusFilter.value = '全部状态'
  keyword.value = ''
  panel.value = ''
}
function togglePanel(name) {
  panel.value = panel.value === name ? '' : name
}

const quickLinks = [
  { key: 'match', icon: 'sparkles', title: '智能匹配', desc: '按画像推荐课题组', path: '/match', tone: 'blue' },
  { key: 'profile', icon: 'target', title: '简历画像', desc: '生成能力标签', path: '/profile', tone: 'violet' },
  { key: 'chat', icon: 'chat', title: 'AI 问答', desc: '带来源的回答', path: '/chat', tone: 'teal' },
]

const hotSearches = ['多模态大模型', '清华', '图神经网络', '教育大模型']
</script>

<template>
  <div class="page-scroll thin-scroll home">
    <!-- 顶部品牌区 -->
    <header class="hero">
      <div class="hero__bar">
        <div class="hero__brand">
          <span class="hero__logo">
            <svg width="22" height="22" viewBox="0 0 32 32" aria-hidden="true">
              <path d="M8.6 21 16 13.6 23.4 21" stroke="#fff" stroke-width="2.9" fill="none"
                stroke-linecap="round" stroke-linejoin="round" />
              <path d="M11 25.4h10" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".65" />
            </svg>
          </span>
          <div class="hero__names">
            <strong>保研帮</strong>
            <small>课题组 · 经验 · 智能匹配</small>
          </div>
        </div>
        <button class="hero__avatar" @click="router.push('/me')">
          {{ CURRENT_USER.avatarText }}
          <i></i>
        </button>
      </div>

      <div class="search" :class="{ 'is-focus': searchFocus }">
        <AppIcon name="search" :size="17" :stroke="2" />
        <input
          v-model="keyword"
          type="search"
          placeholder="搜索学校 / 课题组 / 导师 / 研究方向"
          @focus="searchFocus = true"
          @blur="searchFocus = false"
        />
        <button v-if="keyword" class="search__clear" @click="keyword = ''">
          <AppIcon name="close" :size="12" :stroke="2.6" />
        </button>
      </div>

      <div v-if="!keyword" class="hero__hot">
        <span>热门</span>
        <button v-for="h in hotSearches" :key="h" @click="keyword = h">{{ h }}</button>
      </div>
      <div v-else class="hero__result">
        找到 <b>{{ tab === 'groups' ? listGroups.length : listExps.length }}</b> 条与「{{ keyword }}」相关的{{
          tab === 'groups' ? '课题组' : '经验'
        }}
      </div>
    </header>

    <!-- 快捷入口 -->
    <section class="quick">
      <button
        v-for="q in quickLinks"
        :key="q.key"
        class="quick__item"
        :class="`quick__item--${q.tone}`"
        @click="router.push(q.path)"
      >
        <span class="quick__icon"><AppIcon :name="q.icon" :size="18" :stroke="1.85" /></span>
        <span class="quick__text">
          <b>{{ q.title }}</b>
          <small>{{ q.desc }}</small>
        </span>
      </button>
    </section>

    <!-- 标签 + 筛选 -->
    <div class="sticky">
      <div class="segment">
        <button class="segment__item" :class="{ 'is-on': tab === 'groups' }" @click="tab = 'groups'">
          课题组招生<span class="num">{{ listGroups.length }}</span>
        </button>
        <button class="segment__item" :class="{ 'is-on': tab === 'exps' }" @click="tab = 'exps'">
          保研经验<span class="num">{{ listExps.length }}</span>
        </button>
        <button v-if="filterActive" class="seg-reset" @click="resetFilters">重置</button>
      </div>

      <div class="filters">
        <button class="filter" :class="{ 'is-active': schoolFilter !== '全部学校' }" @click="togglePanel('school')">
          <span>{{ schoolFilter.replace('全部学校', '学校') }}</span>
          <AppIcon name="chevronDown" :size="12" :stroke="2.2" />
        </button>
        <button class="filter" :class="{ 'is-active': fieldFilter !== '全部方向' }" @click="togglePanel('field')">
          <span>{{ fieldFilter.replace('全部方向', '研究方向') }}</span>
          <AppIcon name="chevronDown" :size="12" :stroke="2.2" />
        </button>
        <button class="filter" :class="{ 'is-active': statusFilter !== '全部状态' }" @click="togglePanel('status')">
          <span>{{ STATUSES.find((s) => s.key === statusFilter)?.label }}</span>
          <AppIcon name="chevronDown" :size="12" :stroke="2.2" />
        </button>
      </div>

      <transition name="sheet">
        <div v-if="panel" class="panel" @click.self="panel = ''">
          <div class="panel__inner">
            <div v-if="panel === 'school'" class="panel__grid">
              <button
                v-for="s in SCHOOLS"
                :key="s"
                class="panel__opt"
                :class="{ 'is-on': schoolFilter === s }"
                @click="pickSchool(s)"
              >
                {{ s }}
                <AppIcon v-if="schoolFilter === s" name="check" :size="13" :stroke="2.6" />
              </button>
            </div>
            <div v-else-if="panel === 'field'" class="panel__grid">
              <button
                v-for="f in FIELDS"
                :key="f"
                class="panel__opt"
                :class="{ 'is-on': fieldFilter === f }"
                @click="pickField(f)"
              >
                {{ f }}
                <AppIcon v-if="fieldFilter === f" name="check" :size="13" :stroke="2.6" />
              </button>
            </div>
            <div v-else class="panel__grid">
              <button
                v-for="s in STATUSES"
                :key="s.key"
                class="panel__opt"
                :class="{ 'is-on': statusFilter === s.key }"
                @click="pickStatus(s.key)"
              >
                {{ s.label }}
                <AppIcon v-if="statusFilter === s.key" name="check" :size="13" :stroke="2.6" />
              </button>
            </div>
          </div>
        </div>
      </transition>
    </div>

    <!-- 列表 -->
    <div class="list">
      <template v-if="tab === 'groups'">
        <div v-if="listGroups.length" class="list__count">
          <span>共 {{ listGroups.length }} 个课题组</span>
          <span class="list__sort">
            <AppIcon name="filter" :size="11" :stroke="1.9" />
            按截止时间排序
          </span>
        </div>
        <button
          v-for="g in listGroups"
          :key="g.id"
          class="list__row"
          @click="router.push(`/group/${g.id}`)"
        >
          <GroupCard :group="g" />
        </button>
      </template>

      <template v-else>
        <button
          v-for="e in listExps"
          :key="e.id"
          class="list__row"
          @click="router.push(`/experience/${e.id}`)"
        >
          <ExperienceCard :item="e" />
        </button>
      </template>

      <div v-if="(tab === 'groups' ? listGroups : listExps).length === 0" class="empty">
        <div class="empty__art">
          <AppIcon name="search" :size="30" :stroke="1.5" />
        </div>
        <div class="empty__title">没有找到符合条件的结果</div>
        <div class="empty__desc">
          试着减少筛选条件，或换一个关键词。<br />当前筛选：
          {{ schoolFilter }} · {{ fieldFilter }} · {{ STATUSES.find((s) => s.key === statusFilter)?.label }}
        </div>
        <div class="empty__actions">
          <button class="btn btn--ghost btn--sm" @click="resetFilters">清空筛选条件</button>
          <button class="btn btn--soft btn--sm" @click="router.push('/match')">试试智能匹配</button>
        </div>
      </div>
    </div>

    <p class="disclaimer">
      本站招生信息均为课程设计模拟数据，不代表任何真实招生公告，请以各高校官方发布为准。
    </p>
  </div>
</template>

<style scoped>
.home {
  background: var(--bg);
  padding-bottom: 16px;
}

/* ---------- 顶部 ---------- */
.hero {
  position: relative;
  padding: 6px 16px 20px;
  background:
    radial-gradient(420px 190px at 82% -30%, rgba(59, 130, 246, 0.32), transparent 70%),
    linear-gradient(172deg, #1e3a8a 0%, #2563eb 58%, #3b82f6 100%);
  border-radius: 0 0 26px 26px;
  color: #fff;
  z-index: 12;
}
.hero::after {
  content: '';
  position: absolute;
  inset: auto 0 0 0;
  height: 34px;
  background: linear-gradient(180deg, transparent, rgba(30, 58, 138, 0.16));
  border-radius: 0 0 26px 26px;
  pointer-events: none;
}
.hero__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 42px;
}
.hero__brand {
  display: flex;
  align-items: center;
  gap: 9px;
}
.hero__logo {
  width: 33px;
  height: 33px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  background: rgba(255, 255, 255, 0.16);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.22);
  backdrop-filter: blur(6px);
}
.hero__names {
  display: flex;
  flex-direction: column;
  line-height: 1.2;
}
.hero__names strong {
  font-size: 16px;
  font-weight: 720;
  letter-spacing: 1px;
}
.hero__names small {
  font-size: 9.5px;
  letter-spacing: 0.6px;
  opacity: 0.72;
  margin-top: 2px;
}
.hero__avatar {
  position: relative;
  width: 33px;
  height: 33px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 13px;
  font-weight: 680;
  color: var(--blue-700);
  background: #fff;
  box-shadow: 0 3px 10px -3px rgba(8, 20, 50, 0.4);
}
.hero__avatar i {
  position: absolute;
  right: -1px;
  bottom: -1px;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #34d399;
  box-shadow: 0 0 0 2px #2563eb;
}

.search {
  margin-top: 14px;
  height: 42px;
  border-radius: 13px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 13px;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 8px 22px -12px rgba(8, 20, 50, 0.5);
  color: var(--ink-400);
  transition: box-shadow 0.2s ease, background 0.2s ease;
}
.search.is-focus {
  background: #fff;
  box-shadow: 0 0 0 2.5px rgba(255, 255, 255, 0.42), 0 10px 24px -12px rgba(8, 20, 50, 0.55);
}
.search input {
  flex: 1;
  min-width: 0;
  font-size: 13px;
  color: var(--ink-800);
  background: transparent;
}
.search input::placeholder {
  color: var(--ink-400);
}
.search input::-webkit-search-cancel-button {
  display: none;
}
.search__clear {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: var(--ink-200);
  color: var(--ink-500);
  flex: none;
}

.hero__hot {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 11px;
  font-size: 11px;
  overflow: hidden;
}
.hero__hot span {
  opacity: 0.65;
  flex: none;
  letter-spacing: 0.5px;
}
.hero__hot button {
  padding: 2px 9px;
  border-radius: 99px;
  background: rgba(255, 255, 255, 0.16);
  color: #fff;
  font-size: 11px;
  white-space: nowrap;
  transition: background 0.15s ease;
}
.hero__hot button:active {
  background: rgba(255, 255, 255, 0.3);
}
.hero__result {
  margin-top: 11px;
  font-size: 11.5px;
  opacity: 0.85;
}
.hero__result b {
  font-weight: 700;
  font-size: 13px;
  padding: 0 2px;
}

/* ---------- 快捷入口 ---------- */
.quick {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 9px;
  padding: 14px 16px 0;
  position: relative;
  z-index: 13;
  margin-top: -8px;
}
.quick__item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 11px 10px;
  border-radius: 14px;
  background: #fff;
  box-shadow: var(--shadow-card);
  text-align: left;
  min-width: 0;
  overflow: hidden;
  transition: transform 0.16s ease;
}
.quick__item:active {
  transform: scale(0.97);
}
.quick__icon {
  flex: none;
  width: 30px;
  height: 30px;
  border-radius: 9px;
  display: grid;
  place-items: center;
}
.quick__item--blue .quick__icon {
  color: #fff;
  background: linear-gradient(150deg, #3b82f6, #2563eb);
}
.quick__item--violet .quick__icon {
  color: #7c3aed;
  background: linear-gradient(150deg, #ede9fe, #ddd6fe);
}
.quick__item--teal .quick__icon {
  color: #0f766e;
  background: linear-gradient(150deg, #ccfbf1, #99f6e4);
}
.quick__text {
  display: flex;
  flex-direction: column;
  line-height: 1.25;
  min-width: 0;
}
.quick__text b {
  font-size: 12.5px;
  font-weight: 660;
  color: var(--ink-900);
  white-space: nowrap;
}
.quick__text small {
  font-size: 9.5px;
  color: var(--ink-400);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* ---------- sticky 筛选 ---------- */
.sticky {
  position: sticky;
  top: 0;
  z-index: 20;
  margin-top: 14px;
  background: var(--bg);
  border-radius: 18px 18px 0 0;
}
.segment {
  border-radius: 18px 18px 0 0;
  border-top: 1px solid var(--line);
  position: relative;
}
.seg-reset {
  margin-left: auto;
  align-self: center;
  font-size: 11.5px;
  color: var(--blue-600);
  font-weight: 600;
}

.filters {
  display: flex;
  gap: 8px;
  padding: 10px 16px 11px;
  background: var(--bg);
  overflow-x: auto;
  scrollbar-width: none;
  border-bottom: 1px solid var(--line);
}
.filters::-webkit-scrollbar {
  display: none;
}

/* ---------- 下拉面板 ---------- */
.panel {
  position: absolute;
  left: 0;
  right: 0;
  top: 100%;
  padding: 0 12px 12px;
  background: rgba(245, 247, 250, 0.86);
  backdrop-filter: blur(10px);
  animation: panelIn 0.2s cubic-bezier(0.22, 0.9, 0.3, 1);
}
@keyframes panelIn {
  from {
    opacity: 0;
    transform: translateY(-6px);
  }
}
.panel__inner {
  background: #fff;
  border-radius: 14px;
  padding: 8px;
  box-shadow: var(--shadow-float);
  border: 1px solid var(--line);
}
.panel__grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 6px;
}
.panel__opt {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  height: 36px;
  padding: 0 11px;
  border-radius: 9px;
  font-size: 12.5px;
  color: var(--ink-600);
  background: var(--bg);
  text-align: left;
  transition: all 0.14s ease;
}
.panel__opt.is-on {
  color: var(--blue-700);
  background: var(--blue-50);
  box-shadow: inset 0 0 0 1px var(--blue-100);
  font-weight: 620;
}
.sheet-enter-active,
.sheet-leave-active {
  transition: opacity 0.16s ease, transform 0.2s ease;
}
.sheet-enter-from,
.sheet-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

/* ---------- 列表 ---------- */
.list {
  padding: 12px 16px 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.list__count {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11.5px;
  color: var(--ink-400);
  padding: 1px 2px 0;
}
.list__sort {
  display: flex;
  align-items: center;
  gap: 4px;
  color: var(--ink-500);
}
.list__row {
  display: block;
  width: 100%;
  text-align: left;
}

.disclaimer {
  margin: 18px 16px 0;
  font-size: 10.5px;
  line-height: 1.65;
  color: var(--ink-300);
  text-align: center;
  padding-bottom: 6px;
}
</style>

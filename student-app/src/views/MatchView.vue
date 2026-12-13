<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import GroupCard from '../components/GroupCard.vue'
import { GROUPS, MATCH_REASONS } from '../data/mock'
import { useStore } from '../composables/useStore'

const router = useRouter()
const { state, hasProfile, showToast } = useStore()

const status = computed(() => state.matchStatus)
const showPanel = ref('')
const matchFailed = ref(false)

const SCHOOLS = ['全部学校', ...new Set(GROUPS.map((g) => g.school))]
const FIELDS = ['全部方向', '多模态大模型', '图神经网络', '知识图谱', '系统安全', '数据可视化']

const results = computed(() => state.matchResults)

const profileReady = computed(() => hasProfile())

const profileSummary = computed(() => {
  const r = state.resume
  return {
    major: r.major,
    gpa: r.gpa,
    rank: r.rank,
    interests: r.interests.slice(0, 3),
    count: r.interests.length,
  }
})

const conditions = computed(() => state.matchConditions)

function pick(kind, value) {
  if (kind === 'school') state.matchConditions.schools = value
  else state.matchConditions.fields = value
  state.matchResults = []
  state.matchStatus = 'idle'
  showPanel.value = ''
}

async function runMatch(reasonFail = false) {
  if (!profileReady.value) {
    showToast('请先完善简历并生成画像', 'error')
    return
  }
  state.matchStatus = 'loading'
  matchFailed.value = reasonFail
  state.matchResults = []
  await new Promise((r) => setTimeout(r, 1500))

  let list = GROUPS.filter((g) => g.status !== 'closed')
  if (conditions.value.schools !== '全部学校') {
    list = list.filter((g) => g.school === conditions.value.schools)
  }
  if (conditions.value.fields !== '全部方向') {
    list = list.filter((g) => g.field.includes(conditions.value.fields))
  }
  list = [...list].sort((a, b) => b.matchScore - a.matchScore)

  state.matchResults = list.map((g) => ({ ...g }))
  state.matchStatus = list.length ? 'done' : 'empty'
  state.matchReasonFailed = reasonFail
}

function onMatch() {
  const last = state.matchResults.length > 0 || status.value === 'empty'
  if (last) {
    state.matchResults = []
    state.matchStatus = 'idle'
    return
  }
  runMatch(false)
}

function onRematch() {
  runMatch(false)
}

function reasonFor(id) {
  return MATCH_REASONS[id] || ''
}
</script>

<template>
  <div class="page-scroll thin-scroll match">
    <!-- 顶部 -->
    <header class="mhead">
      <div class="mhead__row">
        <div>
          <h1 class="mhead__title">智能匹配</h1>
          <p class="mhead__sub">基于简历画像，推荐研究方向契合的课题组</p>
        </div>
        <span class="mhead__icon"><AppIcon name="sparkles" :size="19" :stroke="1.8" /></span>
      </div>
    </header>

    <div class="match__body">
      <!-- 画像摘要 -->
      <section class="psum">
        <div class="psum__head">
          <span class="psum__label">
            <AppIcon name="target" :size="12.5" :stroke="1.9" />
            当前画像
          </span>
          <button class="psum__edit" @click="router.push('/profile')">
            查看画像
            <AppIcon name="chevronRight" :size="11" :stroke="2.4" />
          </button>
        </div>
        <div v-if="profileReady" class="psum__content">
          <div class="psum__main">
            <b>{{ profileSummary.major }}</b>
            <span>GPA {{ profileSummary.gpa }} · 排名 {{ profileSummary.rank }}</span>
          </div>
          <div class="psum__tags">
            <span v-for="t in profileSummary.interests" :key="t">{{ t }}</span>
            <span v-if="profileSummary.count > 3" class="is-more">+{{ profileSummary.count - 3 }}</span>
          </div>
        </div>
        <div v-else class="psum__empty">
          <AppIcon name="alert" :size="14" :stroke="1.9" />
          <p>尚未生成个人画像，无法进行智能匹配。</p>
          <button class="btn btn--soft btn--sm" @click="router.push('/resume')">去完善简历</button>
        </div>
      </section>

      <!-- 筛选条件 -->
      <section class="cond">
        <div class="cond__row">
          <span class="cond__label">匹配条件</span>
          <button class="cond__reset" @click="pick('school', '全部学校'); pick('field', '全部方向')">
            重置
          </button>
        </div>
        <div class="cond__filters">
          <button class="filter" :class="{ 'is-active': conditions.schools !== '全部学校' }"
            @click="showPanel = showPanel === 'school' ? '' : 'school'">
            <span>{{ conditions.schools }}</span>
            <AppIcon name="chevronDown" :size="12" :stroke="2.2" />
          </button>
          <button class="filter" :class="{ 'is-active': conditions.fields !== '全部方向' }"
            @click="showPanel = showPanel === 'field' ? '' : 'field'">
            <span>{{ conditions.fields }}</span>
            <AppIcon name="chevronDown" :size="12" :stroke="2.2" />
          </button>
        </div>

        <transition name="panelFade">
          <div v-if="showPanel" class="cond__panel">
            <div v-if="showPanel === 'school'" class="cond__grid">
              <button v-for="s in SCHOOLS" :key="s" class="cond__opt"
                :class="{ 'is-on': conditions.schools === s }" @click="pick('school', s)">
                {{ s }}<AppIcon v-if="conditions.schools === s" name="check" :size="12" :stroke="2.6" />
              </button>
            </div>
            <div v-else class="cond__grid">
              <button v-for="f in FIELDS" :key="f" class="cond__opt"
                :class="{ 'is-on': conditions.fields === f }" @click="pick('field', f)">
                {{ f }}<AppIcon v-if="conditions.fields === f" name="check" :size="12" :stroke="2.6" />
              </button>
            </div>
          </div>
        </transition>
      </section>

      <!-- 主按钮 -->
      <div class="match__cta">
        <button
          class="btn btn--primary btn--block match__btn"
          :class="{ 'is-disabled': !profileReady }"
          :disabled="status === 'loading'"
          @click="onMatch"
        >
          <template v-if="status === 'loading'">
            <span class="dots"><i></i><i></i><i></i></span>
            正在匹配课题组…
          </template>
          <template v-else-if="status === 'done' || status === 'empty'">
            <AppIcon name="refresh" :size="15" :stroke="2" />
            重新匹配
          </template>
          <template v-else>
            <AppIcon name="sparkles" :size="15" :stroke="1.9" />
            开始匹配
          </template>
        </button>
        <p v-if="status === 'idle'" class="match__hint">
          将通过画像中的研究方向、成绩与经历综合计算匹配度
        </p>
      </div>

      <!-- 加载态 -->
      <div v-if="status === 'loading'" class="loading">
        <div class="loading__bar">
          <i></i>
        </div>
        <div class="loading__steps">
          <span class="is-done"><AppIcon name="check" :size="10" :stroke="3" />解析画像标签</span>
          <span class="is-active"><AppIcon name="refresh" :size="10" :stroke="2.4" />比对课题组方向</span>
          <span><AppIcon name="sparkles" :size="10" :stroke="1.8" />生成匹配理由</span>
        </div>
        <div class="skel">
          <div class="skel__card" v-for="i in 2" :key="i">
            <div class="skel__line skel__line--sm"></div>
            <div class="skel__line skel__line--lg"></div>
            <div class="skel__line"></div>
            <div class="skel__line skel__line--md"></div>
          </div>
        </div>
      </div>

      <!-- 结果 -->
      <template v-else-if="status === 'done'">
        <div class="result__head">
          <span>为你推荐 <b>{{ results.length }}</b> 个课题组</span>
          <span class="result__sort">按匹配度降序</span>
        </div>

        <div v-if="matchFailed || state.matchReasonFailed" class="warn">
          <AppIcon name="alert" :size="13" :stroke="1.9" />
          <span>部分匹配理由生成失败，已保留基础匹配结果，可重新匹配。</span>
        </div>

        <div class="result__list">
          <article v-for="(g, i) in results" :key="g.id" class="result__item">
            <div class="result__rank">
              <span>{{ i + 1 }}</span>
            </div>
            <GroupCard :group="g" show-match :rank="i + 1" :reason="reasonFor(g.id)"
              :reason-failed="matchFailed || state.matchReasonFailed" />
            <button class="result__detail" @click="router.push(`/group/${g.id}`)">
              查看课题组详情
              <AppIcon name="arrowRight" :size="13" :stroke="2.2" />
            </button>
          </article>
        </div>

        <p class="match__disclaimer">
          <AppIcon name="shield" :size="11.5" :stroke="1.9" />
          匹配结果由模拟模型基于画像计算得出，仅供参考，不代表实际录取结论，也不构成任何招生承诺。
        </p>
      </template>

      <!-- 无结果 -->
      <div v-else-if="status === 'empty'" class="empty">
        <div class="empty__art"><AppIcon name="target" :size="30" :stroke="1.5" /></div>
        <div class="empty__title">没有符合当前条件的课题组</div>
        <div class="empty__desc">
          当前条件：{{ conditions.schools }} · {{ conditions.fields }}<br />
          建议放宽学校或研究方向，再次进行匹配。
        </div>
        <div class="empty__actions">
          <button class="btn btn--ghost btn--sm" @click="pick('school', '全部学校'); pick('field', '全部方向')">
            清空条件
          </button>
          <button class="btn btn--soft btn--sm" @click="runMatch(false)">重新匹配</button>
        </div>
      </div>

      <!-- 初始引导 -->
      <div v-else class="guide">
        <div class="guide__art">
          <span class="guide__ring guide__ring--1"></span>
          <span class="guide__ring guide__ring--2"></span>
          <AppIcon name="target" :size="34" :stroke="1.4" />
        </div>
        <h3 class="guide__title">准备好开始匹配了吗</h3>
        <p class="guide__desc">
          系统会读取你画像中的研究方向、GPA 与科研经历，<br />为每个课题组计算匹配度并生成推荐理由。
        </p>
        <div class="guide__points">
          <div class="guide__point">
            <AppIcon name="checkCircle" :size="13" :stroke="2" />
            方向契合度优先
          </div>
          <div class="guide__point">
            <AppIcon name="checkCircle" :size="13" :stroke="2" />
            结合招生状态与截止时间
          </div>
          <div class="guide__point">
            <AppIcon name="checkCircle" :size="13" :stroke="2" />
            附 AI 匹配理由
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.match {
  background: var(--bg);
}
.mhead {
  padding: 6px 16px 14px;
  background: linear-gradient(176deg, #fff, #f8fafd);
  border-bottom: 1px solid var(--line);
}
.mhead__row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}
.mhead__title {
  margin: 0;
  font-size: 19px;
  font-weight: 730;
  color: var(--ink-900);
  letter-spacing: 0.3px;
}
.mhead__sub {
  margin: 4px 0 0;
  font-size: 11.5px;
  color: var(--ink-500);
  line-height: 1.5;
}
.mhead__icon {
  margin-left: auto;
  flex: none;
  width: 34px;
  height: 34px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  color: #fff;
  background: linear-gradient(150deg, #3b82f6, #2563eb);
  box-shadow: 0 6px 14px -8px rgba(37, 99, 235, 0.9);
}

.match__body {
  padding: 12px 16px 16px;
  display: flex;
  flex-direction: column;
  gap: 11px;
}

/* 画像摘要 */
.psum {
  padding: 12px 13px;
  border-radius: 14px;
  background: #fff;
  border: 1px solid var(--line);
  box-shadow: var(--shadow-card);
}
.psum__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}
.psum__label {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  font-weight: 640;
  color: var(--ink-500);
}
.psum__label svg {
  color: var(--blue-500);
}
.psum__edit {
  display: flex;
  align-items: center;
  gap: 1px;
  font-size: 10.5px;
  color: var(--blue-600);
  font-weight: 560;
}
.psum__main {
  display: flex;
  align-items: baseline;
  gap: 8px;
  flex-wrap: wrap;
}
.psum__main b {
  font-size: 13px;
  font-weight: 680;
  color: var(--ink-900);
}
.psum__main span {
  font-size: 10.5px;
  color: var(--ink-400);
  font-variant-numeric: tabular-nums;
}
.psum__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 8px;
}
.psum__tags span {
  font-size: 10px;
  font-weight: 550;
  color: var(--blue-700);
  background: var(--blue-50);
  border-radius: 5px;
  padding: 2px 7px;
}
.psum__tags .is-more {
  color: var(--ink-400);
  background: var(--slate-50);
}
.psum__empty {
  display: flex;
  align-items: center;
  gap: 7px;
  flex-wrap: wrap;
  color: var(--amber-700);
}
.psum__empty p {
  margin: 0;
  font-size: 11.5px;
  flex: 1;
}

/* 条件 */
.cond {
  position: relative;
  padding: 12px 13px;
  border-radius: 14px;
  background: #fff;
  border: 1px solid var(--line);
  box-shadow: var(--shadow-card);
}
.cond__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 9px;
}
.cond__label {
  font-size: 11px;
  font-weight: 640;
  color: var(--ink-500);
}
.cond__reset {
  font-size: 10.5px;
  color: var(--ink-400);
}
.cond__filters {
  display: flex;
  gap: 8px;
}
.cond__filters .filter {
  flex: 1;
  max-width: none;
  justify-content: space-between;
  height: 34px;
  border-radius: 9px;
  padding: 0 11px;
}
.cond__panel {
  margin-top: 9px;
  animation: panelIn 0.18s ease;
}
@keyframes panelIn {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }
}
.cond__grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 6px;
  padding-top: 9px;
  border-top: 1px dashed var(--line-strong);
}
.cond__opt {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 34px;
  padding: 0 10px;
  border-radius: 8px;
  font-size: 12px;
  color: var(--ink-600);
  background: var(--bg);
  text-align: left;
}
.cond__opt.is-on {
  color: var(--blue-700);
  background: var(--blue-50);
  box-shadow: inset 0 0 0 1px var(--blue-100);
  font-weight: 620;
}
.panelFade-enter-active,
.panelFade-leave-active {
  transition: opacity 0.15s ease;
}
.panelFade-enter-from,
.panelFade-leave-to {
  opacity: 0;
}

/* CTA */
.match__cta {
  padding-top: 2px;
}
.match__btn {
  height: 46px;
  font-size: 14.5px;
}
.match__hint {
  margin: 8px 0 0;
  font-size: 10.5px;
  color: var(--ink-400);
  text-align: center;
}
.dots {
  display: flex;
  gap: 3px;
  margin-right: 2px;
}
.dots i {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: #fff;
  animation: bounce 0.9s ease-in-out infinite;
}
.dots i:nth-child(2) {
  animation-delay: 0.15s;
}
.dots i:nth-child(3) {
  animation-delay: 0.3s;
}
@keyframes bounce {
  0%,
  100% {
    opacity: 0.35;
    transform: translateY(0);
  }
  50% {
    opacity: 1;
    transform: translateY(-2px);
  }
}

/* 加载 */
.loading {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.loading__bar {
  height: 4px;
  border-radius: 99px;
  background: var(--blue-50);
  overflow: hidden;
}
.loading__bar i {
  display: block;
  height: 100%;
  width: 38%;
  border-radius: 99px;
  background: linear-gradient(90deg, #60a5fa, #2563eb);
  animation: slide 1.1s ease-in-out infinite;
}
@keyframes slide {
  0% {
    transform: translateX(-110%);
  }
  100% {
    transform: translateX(280%);
  }
}
.loading__steps {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  font-size: 10px;
  color: var(--ink-300);
}
.loading__steps span {
  display: flex;
  align-items: center;
  gap: 3px;
}
.loading__steps .is-done {
  color: var(--green-700);
}
.loading__steps .is-active {
  color: var(--blue-600);
  font-weight: 620;
}
.loading__steps .is-active svg {
  animation: spin 1s linear infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
.skel {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.skel__card {
  padding: 14px;
  border-radius: var(--r-lg);
  background: #fff;
  border: 1px solid var(--line);
  display: flex;
  flex-direction: column;
  gap: 9px;
}
.skel__line {
  height: 9px;
  border-radius: 99px;
  background: linear-gradient(90deg, #f1f5f9, #e8eef7, #f1f5f9);
  background-size: 200% 100%;
  animation: shimmer 1.3s linear infinite;
  width: 100%;
}
.skel__line--sm {
  width: 34%;
  height: 8px;
}
.skel__line--lg {
  width: 72%;
  height: 12px;
}
.skel__line--md {
  width: 56%;
}
@keyframes shimmer {
  to {
    background-position: -200% 0;
  }
}

/* 结果 */
.result__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11.5px;
  color: var(--ink-500);
  padding: 2px 2px 0;
}
.result__head b {
  color: var(--blue-600);
  font-size: 13px;
  font-weight: 700;
  padding: 0 1px;
}
.result__sort {
  color: var(--ink-400);
  font-size: 10.5px;
}
.warn {
  display: flex;
  gap: 6px;
  padding: 9px 11px;
  border-radius: 10px;
  background: var(--amber-50);
  border: 1px solid var(--amber-line);
  font-size: 10.5px;
  line-height: 1.55;
  color: var(--amber-700);
}
.warn svg {
  flex: none;
  margin-top: 1px;
}
.result__list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.result__item {
  position: relative;
}
.result__rank {
  position: absolute;
  left: -1px;
  top: -1px;
  z-index: 2;
}
.result__rank span {
  display: grid;
  place-items: center;
  width: 20px;
  height: 20px;
  border-radius: 10px 0 10px 0;
  font-size: 10px;
  font-weight: 700;
  color: #fff;
  background: var(--blue-600);
  font-variant-numeric: tabular-nums;
}
.result__item:nth-child(1) .result__rank span {
  background: linear-gradient(140deg, #2563eb, #1d4ed8);
  box-shadow: 0 3px 10px -4px rgba(37, 99, 235, 0.9);
}
.result__item:nth-child(n + 4) .result__rank span {
  background: var(--ink-300);
}
.result__detail {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  width: 100%;
  height: 36px;
  margin-top: -4px;
  border-radius: 0 0 14px 14px;
  font-size: 12px;
  font-weight: 600;
  color: var(--blue-700);
  background: var(--blue-50);
  border: 1px solid var(--blue-100);
  border-top: 0;
  transition: background 0.15s ease;
}
.result__detail:active {
  background: #dbeafe;
}

.match__disclaimer {
  display: flex;
  gap: 6px;
  margin: 6px 2px 0;
  font-size: 10px;
  line-height: 1.65;
  color: var(--ink-300);
}
.match__disclaimer svg {
  flex: none;
  margin-top: 2px;
}

/* 引导 */
.guide {
  text-align: center;
  padding: 26px 18px 8px;
}
.guide__art {
  position: relative;
  width: 84px;
  height: 84px;
  margin: 0 auto 16px;
  border-radius: 26px;
  display: grid;
  place-items: center;
  color: var(--blue-600);
  background: linear-gradient(150deg, #fff, #eef4ff);
  border: 1px solid var(--blue-100);
}
.guide__ring {
  position: absolute;
  border-radius: 50%;
  border: 1px solid rgba(37, 99, 235, 0.16);
}
.guide__ring--1 {
  width: 120px;
  height: 120px;
}
.guide__ring--2 {
  width: 156px;
  height: 156px;
  border-color: rgba(37, 99, 235, 0.08);
}
.guide__title {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
  color: var(--ink-900);
}
.guide__desc {
  margin: 7px 0 0;
  font-size: 11.5px;
  line-height: 1.7;
  color: var(--ink-400);
}
.guide__points {
  display: flex;
  flex-direction: column;
  gap: 7px;
  margin-top: 18px;
  padding: 12px 14px;
  border-radius: 12px;
  background: #fff;
  border: 1px solid var(--line);
  text-align: left;
}
.guide__point {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11.5px;
  color: var(--ink-600);
}
.guide__point svg {
  color: var(--blue-500);
}
</style>

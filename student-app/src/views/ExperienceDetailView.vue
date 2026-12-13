<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import PageNav from '../components/PageNav.vue'
import { EXPERIENCES } from '../data/mock'
import { useStore } from '../composables/useStore'

const route = useRoute()
const router = useRouter()
const { state, toggleFavorite, showToast } = useStore()

const item = computed(() => EXPERIENCES.find((e) => e.id === route.params.id) || EXPERIENCES[0])
const isFav = computed(() => state.favorites.has(item.value.id))

const showReport = ref(false)
const reportType = ref('内容有误')
const reportNote = ref('')
const helpful = ref(false)
const REPORT_TYPES = ['内容有误', '信息过时', '来源失效', '涉及隐私', '其他问题']

const related = computed(() =>
  EXPERIENCES.filter((e) => e.id !== item.value.id).slice(0, 2)
)

function submitReport() {
  if (reportType.value === '其他问题' && !reportNote.value.trim()) {
    showToast('请补充问题描述，便于我们核实', 'error')
    return
  }
  showReport.value = false
  reportNote.value = ''
  showToast('纠错反馈已提交，感谢你的贡献', 'success')
}
</script>

<template>
  <div class="view">
    <div class="page-scroll thin-scroll exp">
    <PageNav title="保研经验" />

    <article class="exp__body">
      <div class="exp__head">
        <div class="exp__meta-top">
          <span class="exp__school">{{ item.school }}</span>
          <span class="exp__date">{{ item.date }}</span>
        </div>
        <h1 class="exp__title">{{ item.title }}</h1>
        <div class="exp__author">
          <span class="exp__avatar">{{ item.author.slice(0, 1) }}</span>
          <div>
            <div class="exp__author-name">{{ item.author }}</div>
            <div class="exp__author-sub">发布于保研经验分享社区 · 已核实来源</div>
          </div>
        </div>
        <div class="exp__tags">
          <span v-for="t in item.tags" :key="t" class="chip">{{ t }}</span>
        </div>
      </div>

      <div class="exp__content">
        <p v-for="(p, i) in item.content" :key="i" class="exp__para">{{ p }}</p>
      </div>

      <div class="exp__source">
        <div class="exp__source-head">
          <AppIcon name="link" :size="13" :stroke="1.9" />
          <span>原始来源</span>
          <em>模拟</em>
        </div>
        <p class="exp__source-name">{{ item.source.name }}</p>
        <button class="exp__source-link" @click="showToast('模拟环境：将打开原始来源页面')">
          {{ item.source.url }}
          <AppIcon name="arrowRight" :size="12" :stroke="2.2" />
        </button>
      </div>

      <div class="exp__feedback">
        <span>这篇经验对你有帮助吗？</span>
        <button class="exp__thumb" :class="{ 'is-on': helpful }" @click="helpful = !helpful; showToast(helpful ? '感谢反馈' : '已取消')">
          <AppIcon name="thumbUp" :size="14" :stroke="1.8" />
          {{ helpful ? '已觉得有用' : '有帮助' }}
        </button>
        <button class="exp__report" @click="showReport = true">
          <AppIcon name="flag" :size="13" :stroke="1.8" />
          纠错
        </button>
      </div>
    </article>

    <section class="exp__related">
      <h2 class="exp__related-title">相关经验</h2>
      <button
        v-for="r in related"
        :key="r.id"
        class="exp__relcard"
        @click="router.push(`/experience/${r.id}`)"
      >
        <div class="exp__relcard-top">
          <span>{{ r.school }}</span>
          <small>{{ r.date }}</small>
        </div>
        <div class="exp__relcard-title ellipsis-2">{{ r.title }}</div>
      </button>
    </section>
    </div>

    <div class="exp__bottom">
      <button class="btn btn--ghost exp__bottom-btn" @click="showToast('已复制分享链接（模拟）')">
        <AppIcon name="link" :size="15" :stroke="1.9" />
        分享
      </button>
      <button
        class="btn exp__bottom-btn"
        :class="isFav ? 'btn--soft' : 'btn--primary'"
        @click="toggleFavorite(item.id)"
      >
        <AppIcon name="bookmark" :size="15" :stroke="1.9" :fill="isFav" />
        {{ isFav ? '已收藏' : '收藏这篇经验' }}
      </button>
    </div>

    <transition name="sheetUp">
      <div v-if="showReport" class="sheet-mask" @click.self="showReport = false">
        <div class="sheet">
          <div class="sheet__handle"></div>
          <h3 class="sheet__title">反馈问题</h3>
          <p class="sheet__desc">你的反馈会帮助其他同学获得更准确的信息。</p>
          <div class="report__types">
            <button
              v-for="t in REPORT_TYPES"
              :key="t"
              class="report__type"
              :class="{ 'is-on': reportType === t }"
              @click="reportType = t"
            >
              {{ t }}
            </button>
          </div>
          <label class="field" style="margin-top: 12px">
            <span class="field__label">问题描述</span>
            <textarea
              v-model="reportNote"
              class="field__input field__input--area"
              rows="3"
              placeholder="请描述具体问题，例如数据有误、来源打不开等"
            ></textarea>
          </label>
          <div class="sheet__actions">
            <button class="btn btn--ghost" @click="showReport = false">取消</button>
            <button class="btn btn--primary" @click="submitReport">提交反馈</button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<style scoped>

<style scoped>
.exp {
  background: var(--bg);
}

.exp__body {
  background: #fff;
  padding: 14px 18px 16px;
  border-bottom: 1px solid var(--line);
}
.exp__meta-top {
  display: flex;
  align-items: center;
  gap: 8px;
}
.exp__school {
  font-size: 10.5px;
  font-weight: 640;
  color: var(--blue-700);
  background: var(--blue-50);
  padding: 2px 8px;
  border-radius: 5px;
}
.exp__date {
  margin-left: auto;
  font-size: 10.5px;
  color: var(--ink-300);
  font-variant-numeric: tabular-nums;
}
.exp__title {
  margin: 10px 0 0;
  font-size: 19px;
  font-weight: 720;
  line-height: 1.45;
  letter-spacing: 0.2px;
  color: var(--ink-900);
}
.exp__author {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-top: 14px;
}
.exp__avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 13px;
  font-weight: 680;
  color: var(--blue-700);
  background: linear-gradient(150deg, #eef4ff, #dbe7fe);
  box-shadow: inset 0 0 0 1px rgba(37, 99, 235, 0.12);
}
.exp__author-name {
  font-size: 12.5px;
  font-weight: 640;
  color: var(--ink-800);
}
.exp__author-sub {
  font-size: 10px;
  color: var(--ink-400);
  margin-top: 1px;
}
.exp__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 13px;
}
.exp__tags .chip {
  height: 23px;
  font-size: 10.5px;
}

.exp__content {
  background: #fff;
  padding: 4px 18px 6px;
}
.exp__para {
  margin: 0;
  padding: 9px 0;
  font-size: 13.5px;
  line-height: 1.88;
  color: var(--ink-700);
  text-align: justify;
  letter-spacing: 0.1px;
}
.exp__para:first-child {
  padding-top: 12px;
  color: var(--ink-800);
  font-weight: 500;
}

.exp__source {
  margin: 12px 16px 0;
  padding: 12px 13px;
  border-radius: 12px;
  background: linear-gradient(180deg, #f7faff, #f1f6ff);
  border: 1px solid #e3ecfe;
}
.exp__source-head {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  font-weight: 650;
  color: var(--blue-700);
  margin-bottom: 6px;
}
.exp__source-head em {
  font-style: normal;
  margin-left: auto;
  font-size: 9px;
  font-weight: 700;
  color: var(--ink-400);
  border: 1px solid var(--line-strong);
  border-radius: 3px;
  padding: 0 4px;
  background: #fff;
}
.exp__source-name {
  margin: 0 0 5px;
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-700);
}
.exp__source-link {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: var(--blue-600);
  font-variant-numeric: tabular-nums;
  word-break: break-all;
  text-align: left;
}

.exp__feedback {
  margin: 12px 16px 0;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 11px 13px;
  border-radius: 12px;
  background: #fff;
  border: 1px solid var(--line);
  font-size: 11.5px;
  color: var(--ink-500);
}
.exp__thumb,
.exp__report {
  display: flex;
  align-items: center;
  gap: 4px;
  height: 27px;
  padding: 0 10px;
  border-radius: 7px;
  font-size: 11px;
  font-weight: 570;
  color: var(--ink-600);
  background: var(--bg);
  border: 1px solid var(--line-strong);
  transition: all 0.15s ease;
}
.exp__thumb {
  margin-left: auto;
}
.exp__thumb.is-on {
  color: var(--blue-700);
  background: var(--blue-50);
  border-color: var(--blue-100);
}
.exp__report:active,
.exp__thumb:active {
  transform: scale(0.96);
}

.exp__related {
  padding: 16px 16px 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.exp__related-title {
  margin: 0 0 2px;
  font-size: 13px;
  font-weight: 680;
  color: var(--ink-900);
  display: flex;
  align-items: center;
  gap: 7px;
}
.exp__related-title::before {
  content: '';
  width: 3px;
  height: 12px;
  border-radius: 99px;
  background: var(--blue-600);
}
.exp__relcard {
  text-align: left;
  padding: 11px 13px;
  border-radius: 12px;
  background: #fff;
  border: 1px solid var(--line);
  box-shadow: var(--shadow-card);
}
.exp__relcard:active {
  background: var(--blue-50);
}
.exp__relcard-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 10.5px;
  color: var(--blue-700);
  font-weight: 600;
}
.exp__relcard-top small {
  color: var(--ink-300);
  font-weight: 400;
}
.exp__relcard-title {
  margin-top: 4px;
  font-size: 13px;
  font-weight: 640;
  color: var(--ink-900);
  line-height: 1.45;
}

.exp__bottom {
  flex: none;
  display: flex;
  gap: 10px;
  padding: 10px 16px;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(12px);
  border-top: 1px solid var(--line);
}
.exp__bottom-btn {
  flex: 1;
  height: 42px;
  font-size: 13.5px;
}
.exp__bottom-btn:first-child {
  flex: 0 0 92px;
}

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
  margin: 6px 0 12px;
  font-size: 11.5px;
  line-height: 1.6;
  color: var(--ink-500);
}
.sheet__actions {
  display: flex;
  gap: 10px;
  margin-top: 14px;
}
.sheet__actions .btn {
  flex: 1;
}
.report__types {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}
.report__type {
  height: 30px;
  padding: 0 12px;
  border-radius: 8px;
  font-size: 11.5px;
  color: var(--ink-600);
  background: var(--bg);
  border: 1px solid var(--line-strong);
  transition: all 0.15s ease;
}
.report__type.is-on {
  color: var(--blue-700);
  background: var(--blue-50);
  border-color: var(--blue-500);
  font-weight: 620;
}
.field {
  display: block;
}
.field__label {
  display: block;
  font-size: 11.5px;
  font-weight: 620;
  color: var(--ink-600);
  margin-bottom: 6px;
}
.field__input {
  width: 100%;
  padding: 10px 12px;
  border-radius: 10px;
  background: var(--bg);
  border: 1px solid var(--line-strong);
  font-size: 13px;
  line-height: 1.6;
  resize: none;
}
.field__input:focus {
  border-color: var(--blue-500);
  background: #fff;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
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

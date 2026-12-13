<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import PageNav from '../components/PageNav.vue'
import { useStore } from '../composables/useStore'

const router = useRouter()
const { state, uploadResume, removeResume, generateProfile, parsedFieldCount, hasParsedContent, showToast } = useStore()

const mockFiles = [
  { name: '林书言-简历-2026.pdf', size: '486 KB' },
  { name: '个人简历_扫描件.pdf', size: '1.2 MB' },
  { name: 'resume_draft.docx', size: '212 KB' },
]
const showPicker = ref(false)
const uploading = ref(false)
const confirmDelete = ref(false)

const status = computed(() => state.resumeStatus)
const r = computed(() => state.resume)
const fileName = computed(() => state.resumeFile?.name || '')

const hasContent = computed(() => hasParsedContent.value)

const STATUS_MAP = {
  empty: { text: '未上传', cls: 'badge--closed', icon: 'upload' },
  parsing: { text: '解析中', cls: 'badge--blue', icon: 'refresh' },
  success: { text: '已解析', cls: 'badge--open', icon: 'checkCircle' },
  failed: { text: '解析失败', cls: 'badge--rose', icon: 'alert' },
}
const st = computed(() => STATUS_MAP[status.value] || STATUS_MAP.empty)

async function pickFile(file) {
  showPicker.value = false
  uploading.value = true
  const fail = file.name.endsWith('.docx')
  const ok = await uploadResume(file.name, fail, { size: file.size })
  uploading.value = false
  if (ok) showToast('简历解析成功，已更新画像数据', 'success')
  else showToast('解析失败，请查看原因或改用手动填写', 'error')
}

function doRemove() {
  confirmDelete.value = false
  removeResume()
  showToast('简历已删除，解析结果已同步清除')
}

async function regenerate() {
  if (!hasContent.value) {
    showToast('简历信息不完整，请先完善后再生成画像', 'error')
    return
  }
  await generateProfile()
  showToast('画像已生成（模拟）', 'success')
  router.push('/profile')
}
</script>

<template>
  <div class="view">
    <div class="page-scroll thin-scroll resume">
    <PageNav title="简历管理" />

    <div class="resume__intro">
      <h1 class="resume__h1">上传简历，生成你的能力画像</h1>
      <p class="resume__sub">
        支持 PDF / Word。系统会自动抽取教育背景、科研与项目经历，用于智能匹配课题组。
      </p>
    </div>

    <!-- 上传区 -->
    <section class="card upload">
      <div class="upload__row">
        <div class="upload__icon" :class="`is-${status}`">
          <AppIcon :name="st.icon" :size="21" :stroke="1.9"
            :class="{ 'spin': status === 'parsing' }" />
        </div>
        <div class="upload__main">
          <div class="upload__name">
            {{ fileName || '尚未上传简历文件' }}
          </div>
          <div class="upload__meta">
            <template v-if="state.resumeFile">
              {{ state.resumeFile.size }} · {{ state.resumeFile.time }}
            </template>
            <template v-else>支持 .pdf / .docx，单个文件不超过 10 MB</template>
          </div>
        </div>
        <span class="badge" :class="st.cls">
          <i v-if="status !== 'parsing'"></i>{{ st.text }}
        </span>
      </div>

      <div v-if="status === 'parsing'" class="upload__progress">
        <div class="upload__bar"><i></i></div>
        <span>正在解析文件内容，请稍候…</span>
      </div>

      <div v-if="status === 'failed'" class="upload__fail">
        <div class="upload__fail-head">
          <AppIcon name="alert" :size="14" :stroke="1.9" />
          解析失败
        </div>
        <p>{{ state.resumeError }}</p>
        <div class="upload__fail-actions">
          <button class="btn btn--ghost btn--sm" @click="showPicker = true">重新上传</button>
          <button class="btn btn--soft btn--sm" @click="router.push('/resume/edit')">改用手动填写</button>
        </div>
      </div>

      <button class="upload__btn" :disabled="status === 'parsing'" @click="showPicker = true">
        <AppIcon name="upload" :size="15" :stroke="2" />
        {{ state.resumeFile ? '重新上传简历' : '选择文件上传' }}
      </button>
    </section>

    <!-- 解析结果 -->
    <section class="card info">
      <header class="info__head">
        <h2 class="info__title">简历信息</h2>
        <span v-if="status === 'success'" class="info__badge">
          <AppIcon name="checkCircle" :size="12" :stroke="2" />
          已解析 {{ parsedFieldCount }} 项
        </span>
        <span v-else-if="status === 'parsing'" class="info__badge info__badge--blue">
          <AppIcon name="refresh" :size="12" :stroke="2" />
          解析中
        </span>
        <span v-else-if="status === 'failed'" class="info__badge info__badge--rose">
          <AppIcon name="alert" :size="12" :stroke="2" />
          未解析
        </span>
      </header>

      <!-- 未上传 / 解析中 / 解析失败：不展示任何解析结果 -->
      <div v-if="!hasParsedContent" class="info__blank">
        <AppIcon :name="status === 'failed' ? 'alert' : status === 'parsing' ? 'refresh' : 'fileText'"
          :size="24" :stroke="1.5" />
        <p v-if="status === 'empty'">尚未上传简历，上传或手动填写后可在此查看解析出的结构化信息。</p>
        <p v-else-if="status === 'parsing'">正在解析文件内容，结构化信息将在解析完成后展示。</p>
        <p v-else>上次解析未成功，暂无结构化信息。请重新上传或改用手动填写。</p>
      </div>

      <template v-else>
      <div class="info__grid">
        <div class="info__cell">
          <span>专业</span>
          <b>{{ r.major }}</b>
        </div>
        <div class="info__cell">
          <span>GPA</span>
          <b>{{ r.gpa }}</b>
        </div>
        <div class="info__cell">
          <span>院校</span>
          <b>{{ r.school }}</b>
        </div>
        <div class="info__cell">
          <span>专业排名</span>
          <b>{{ r.rank }}</b>
        </div>
        <div class="info__cell">
          <span>英语</span>
          <b>{{ r.english }}</b>
        </div>
        <div class="info__cell">
          <span>学历年级</span>
          <b>{{ r.degree }} · {{ r.grade }}</b>
        </div>
      </div>

      <div class="info__block">
        <span class="info__label">研究兴趣</span>
        <div class="info__tags">
          <span v-for="t in r.interests" :key="t" class="chip chip--soft">{{ t }}</span>
        </div>
      </div>

      <div class="info__block">
        <span class="info__label">技能</span>
        <div class="info__tags">
          <span v-for="t in r.skills" :key="t" class="chip">{{ t }}</span>
        </div>
      </div>

      <div class="info__block">
        <span class="info__label">科研经历 · {{ r.research.length }} 项</span>
        <ul class="mini">
          <li v-for="(x, i) in r.research" :key="i">
            <i>{{ i + 1 }}</i>
            <div>
              <b>{{ x.title }}</b>
              <small>{{ x.role }} · {{ x.period }}</small>
            </div>
          </li>
        </ul>
      </div>

      <div class="info__block">
        <span class="info__label">项目与竞赛经历 · {{ r.projects.length + r.competitions.length }} 项</span>
        <ul class="mini">
          <li v-for="(x, i) in r.projects" :key="'p' + i">
            <i class="is-proj">项</i>
            <div>
              <b>{{ x.title }}</b>
              <small>{{ x.role }} · {{ x.period }}</small>
            </div>
          </li>
          <li v-for="(x, i) in r.competitions" :key="'c' + i">
            <i class="is-comp">奖</i>
            <div>
              <b>{{ x.title }}</b>
              <small>{{ x.award }} · {{ x.period }}</small>
            </div>
          </li>
        </ul>
      </div>
      </template>
    </section>

    <!-- 底部操作 -->
    <div class="resume__actions">
      <button class="btn btn--ghost" @click="router.push('/resume/edit')">
        <AppIcon name="edit" :size="15" :stroke="1.9" />
        手动填写
      </button>
      <button class="btn btn--primary" :class="{ 'is-disabled': !hasContent }" @click="regenerate">
        <AppIcon name="sparkles" :size="15" :stroke="1.9" />
        生成个人画像
      </button>
    </div>

    <button v-if="state.resumeFile" class="resume__delete" @click="confirmDelete = true">
      <AppIcon name="trash" :size="13" :stroke="1.9" />
      删除简历与解析结果
    </button>

    <p class="resume__tip">
      简历仅用于生成本地画像原型演示，不会上传至服务器。
    </p>

    <!-- 文件选择器 -->
    <transition name="fadeUp">
      <div v-if="showPicker" class="mask" @click.self="showPicker = false">
        <div class="picker">
          <div class="picker__handle"></div>
          <h3 class="picker__title">选择简历文件</h3>
          <p class="picker__desc">原型演示：点击任意文件模拟一次上传</p>
          <button v-for="f in mockFiles" :key="f.name" class="picker__file" @click="pickFile(f)">
            <span class="picker__file-icon"><AppIcon name="fileText" :size="17" :stroke="1.8" /></span>
            <span class="picker__file-main">
              <b>{{ f.name }}</b>
              <small>{{ f.size }}</small>
            </span>
            <AppIcon name="chevronRight" :size="14" :stroke="2" class="muted" />
          </button>
          <div class="picker__hint">
            <AppIcon name="info" :size="12" :stroke="1.9" />
            <span>其中 .docx 文件会模拟解析失败的场景，便于演示失败与手动填写流程。</span>
          </div>
          <button class="btn btn--ghost btn--block" style="margin-top: 12px" @click="showPicker = false">
            取消
          </button>
        </div>
      </div>
    </transition>

    <!-- 删除确认 -->
    <transition name="fadeUp">
      <div v-if="confirmDelete" class="mask" @click.self="confirmDelete = false">
        <div class="picker confirm">
          <div class="picker__handle"></div>
          <h3 class="picker__title">删除简历？</h3>
          <p class="picker__desc">
            删除后将同时清除「{{ fileName }}」的解析结果与「已解析 {{ parsedFieldCount }} 项」信息，
            个人画像也会回到未生成状态。此操作在原型中不可撤销。
          </p>
          <div class="confirm__actions">
            <button class="btn btn--ghost" @click="confirmDelete = false">取消</button>
            <button class="btn confirm__danger" @click="doRemove">确认删除</button>
          </div>
        </div>
      </div>
    </transition>
  </div>
  </div>
</template>

<style scoped>
.resume {
  background: var(--bg);
  padding-bottom: 10px;
}
.resume__intro {
  padding: 16px 18px 14px;
  background: linear-gradient(178deg, #fff, #fbfcfe);
  border-bottom: 1px solid var(--line);
}
.resume__h1 {
  margin: 0;
  font-size: 17px;
  font-weight: 720;
  color: var(--ink-900);
  letter-spacing: 0.2px;
  line-height: 1.4;
}
.resume__sub {
  margin: 6px 0 0;
  font-size: 11.5px;
  line-height: 1.65;
  color: var(--ink-500);
}

.upload {
  margin: 12px 16px 0;
  padding: 13px 14px 14px;
}
.upload__row {
  display: flex;
  align-items: center;
  gap: 11px;
}
.upload__icon {
  flex: none;
  width: 42px;
  height: 42px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  color: var(--ink-400);
  background: var(--bg);
  border: 1px dashed var(--ink-300);
  transition: all 0.2s ease;
}
.upload__icon.is-parsing {
  color: var(--blue-600);
  background: var(--blue-50);
  border-style: solid;
  border-color: var(--blue-100);
}
.upload__icon.is-success {
  color: var(--green-700);
  background: var(--green-50);
  border-style: solid;
  border-color: var(--green-line);
}
.upload__icon.is-failed {
  color: var(--rose-700);
  background: var(--rose-50);
  border-style: solid;
  border-color: #fecdd3;
}
.spin {
  animation: spin 1s linear infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
.upload__main {
  flex: 1;
  min-width: 0;
}
.upload__name {
  font-size: 13px;
  font-weight: 620;
  color: var(--ink-900);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.upload__meta {
  font-size: 10.5px;
  color: var(--ink-400);
  margin-top: 2px;
}
.upload__progress {
  margin-top: 11px;
  font-size: 11px;
  color: var(--blue-700);
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.upload__bar {
  height: 4px;
  border-radius: 99px;
  background: var(--blue-50);
  overflow: hidden;
}
.upload__bar i {
  display: block;
  height: 100%;
  width: 40%;
  border-radius: 99px;
  background: linear-gradient(90deg, #60a5fa, #2563eb);
  animation: slide 1.2s ease-in-out infinite;
}
@keyframes slide {
  0% {
    transform: translateX(-110%);
  }
  100% {
    transform: translateX(260%);
  }
}
.upload__fail {
  margin-top: 11px;
  padding: 10px 11px;
  border-radius: 10px;
  background: var(--rose-50);
  border: 1px solid #fecdd3;
}
.upload__fail-head {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 11.5px;
  font-weight: 660;
  color: var(--rose-700);
}
.upload__fail p {
  margin: 5px 0 9px;
  font-size: 11px;
  line-height: 1.6;
  color: #9f1239;
}
.upload__fail-actions {
  display: flex;
  gap: 8px;
}
.upload__btn {
  margin-top: 12px;
  width: 100%;
  height: 40px;
  border-radius: 10px;
  border: 1px dashed var(--blue-300, #93c5fd);
  background: var(--blue-50);
  color: var(--blue-700);
  font-size: 13px;
  font-weight: 620;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: all 0.15s ease;
}
.upload__btn:active {
  background: #dbeafe;
}
.upload__btn[disabled] {
  opacity: 0.5;
  pointer-events: none;
}

.info {
  margin: 12px 16px 0;
  padding: 14px;
}
.info__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}
.info__title {
  margin: 0;
  font-size: 13.5px;
  font-weight: 680;
  color: var(--ink-900);
  display: flex;
  align-items: center;
  gap: 7px;
}
.info__title::before {
  content: '';
  width: 3px;
  height: 12px;
  border-radius: 99px;
  background: var(--blue-600);
}
.info__badge {
  display: flex;
  align-items: center;
  gap: 3px;
  font-size: 10px;
  font-weight: 600;
  color: var(--green-700);
  background: var(--green-50);
  border-radius: 4px;
  padding: 2px 6px;
}
.info__badge--blue {
  color: var(--blue-700);
  background: var(--blue-50);
}
.info__badge--rose {
  color: var(--rose-700);
  background: var(--rose-50);
}
.info__blank {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 9px;
  padding: 24px 16px;
  border-radius: 11px;
  background: var(--bg);
  border: 1px dashed var(--line-strong);
  color: var(--ink-400);
  text-align: center;
}
.info__blank p {
  margin: 0;
  font-size: 11.5px;
  line-height: 1.65;
  color: var(--ink-400);
  max-width: 250px;
}
.info__grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1px;
  background: var(--line);
  border-radius: 10px;
  overflow: hidden;
}
.info__cell {
  background: #fff;
  padding: 9px 11px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.info__cell span {
  font-size: 10px;
  color: var(--ink-400);
}
.info__cell b {
  font-size: 12.5px;
  font-weight: 640;
  color: var(--ink-800);
  font-variant-numeric: tabular-nums;
}
.info__block {
  margin-top: 13px;
}
.info__label {
  display: block;
  font-size: 11px;
  font-weight: 620;
  color: var(--ink-500);
  margin-bottom: 7px;
}
.info__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.info__tags .chip {
  height: 24px;
  font-size: 11px;
}

.mini {
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.mini li {
  display: flex;
  gap: 8px;
  align-items: flex-start;
}
.mini li i {
  flex: none;
  width: 18px;
  height: 18px;
  border-radius: 5px;
  display: grid;
  place-items: center;
  font-style: normal;
  font-size: 10px;
  font-weight: 700;
  color: var(--blue-700);
  background: var(--blue-50);
  margin-top: 1px;
}
.mini li i.is-proj {
  color: #6d28d9;
  background: #f3e8ff;
}
.mini li i.is-comp {
  color: var(--amber-700);
  background: var(--amber-50);
}
.mini li div {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.mini li b {
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-800);
  line-height: 1.45;
}
.mini li small {
  font-size: 10px;
  color: var(--ink-400);
}

.resume__actions {
  display: flex;
  gap: 10px;
  padding: 16px 16px 0;
}
.resume__actions .btn {
  flex: 1;
  height: 44px;
  font-size: 13.5px;
}
.resume__actions .btn--ghost {
  flex: 0 0 118px;
}
.resume__tip {
  margin: 12px 16px 0;
  font-size: 10.5px;
  color: var(--ink-300);
  text-align: center;
}
.resume__delete {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  width: calc(100% - 32px);
  margin: 10px 16px 0;
  height: 36px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 550;
  color: var(--rose-700);
  background: var(--rose-50);
  border: 1px solid #fecdd3;
  transition: background 0.15s ease;
}
.resume__delete:active {
  background: #ffe4e6;
}
.confirm__actions {
  display: flex;
  gap: 10px;
  margin-top: 14px;
}
.confirm__actions .btn {
  flex: 1;
}
.confirm__danger {
  background: linear-gradient(180deg, #f43f5e, #e11d48);
  color: #fff;
  box-shadow: 0 6px 14px -8px rgba(225, 29, 72, 0.85);
}

/* ---------- 文件选择器 ---------- */
.mask {
  position: absolute;
  inset: 0;
  background: rgba(15, 23, 42, 0.42);
  backdrop-filter: blur(2px);
  z-index: 150;
  display: flex;
  align-items: flex-end;
}
.picker {
  width: 100%;
  background: #fff;
  border-radius: 22px 22px 0 0;
  padding: 8px 18px 22px;
  animation: up 0.28s cubic-bezier(0.22, 0.9, 0.3, 1);
}
@keyframes up {
  from {
    transform: translateY(100%);
  }
}
.picker__handle {
  width: 38px;
  height: 4px;
  border-radius: 99px;
  background: var(--ink-200);
  margin: 0 auto 14px;
}
.picker__title {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
  color: var(--ink-900);
}
.picker__desc {
  margin: 5px 0 12px;
  font-size: 11.5px;
  color: var(--ink-500);
}
.picker__file {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 10px;
  border-radius: 11px;
  border: 1px solid var(--line);
  background: var(--bg);
  margin-bottom: 7px;
  text-align: left;
  transition: border-color 0.15s ease;
}
.picker__file:active {
  border-color: var(--blue-400, #60a5fa);
  background: var(--blue-50);
}
.picker__file-icon {
  flex: none;
  width: 33px;
  height: 33px;
  border-radius: 9px;
  display: grid;
  place-items: center;
  color: var(--blue-600);
  background: #fff;
  border: 1px solid var(--line-strong);
}
.picker__file-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.picker__file-main b {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ink-800);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.picker__file-main small {
  font-size: 10px;
  color: var(--ink-400);
}
.picker__hint {
  display: flex;
  gap: 6px;
  padding: 9px 10px;
  border-radius: 9px;
  background: var(--amber-50);
  border: 1px solid var(--amber-line);
  font-size: 10.5px;
  line-height: 1.55;
  color: var(--amber-700);
  margin-top: 4px;
}
.picker__hint svg {
  flex: none;
  margin-top: 2px;
}
.fadeUp-enter-active,
.fadeUp-leave-active {
  transition: opacity 0.2s ease;
}
.fadeUp-enter-from,
.fadeUp-leave-to {
  opacity: 0;
}
</style>

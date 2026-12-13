<script setup>
import { reactive, ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import PageNav from '../components/PageNav.vue'
import { useStore } from '../composables/useStore'

const router = useRouter()
const { state, saveResume, generateProfile, showToast } = useStore()

const r = state.resume
const form = reactive({
  name: r.name,
  school: r.school,
  college: r.college,
  major: r.major,
  grade: r.grade,
  gpa: r.gpa.split(' / ')[0],
  rank: r.rank,
  english: r.english,
  interestsText: r.interests.join('、'),
  skillsText: r.skills.join('、'),
  research: JSON.parse(JSON.stringify(r.research)),
  projects: JSON.parse(JSON.stringify(r.projects)),
  competitions: JSON.parse(JSON.stringify(r.competitions)),
})

const errors = reactive({})
const submitting = ref(false)
const section = ref(0)

const SECTIONS = ['基本信息', '研究兴趣', '科研与项目', '竞赛']

const parsedInterests = computed(() =>
  form.interestsText.split(/[、,，\s]+/).map((s) => s.trim()).filter(Boolean)
)
const parsedSkills = computed(() =>
  form.skillsText.split(/[、,，\s]+/).map((s) => s.trim()).filter(Boolean)
)

function validate() {
  Object.keys(errors).forEach((k) => delete errors[k])
  if (!form.name.trim()) errors.name = '请填写姓名'
  if (!form.school.trim()) errors.school = '请填写学校'
  if (!form.major.trim()) errors.major = '请填写专业'
  if (!form.gpa.trim()) errors.gpa = '请填写 GPA'
  else if (!/^\d(\.\d{1,2})?$/.test(form.gpa.trim())) errors.gpa = 'GPA 格式应为 0-4 之间的数字，如 3.87'
  else if (Number(form.gpa) > 4) errors.gpa = 'GPA 不能超过 4.0'
  if (!form.rank.trim()) errors.rank = '请填写专业排名，如 4 / 126'
  else if (!/\d+\s*\/\s*\d+/.test(form.rank)) errors.rank = '排名格式应为「名次 / 总人数」'
  if (!form.interestsText.trim()) errors.interests = '请至少填写一个研究兴趣'
  else if (parsedInterests.value.length === 0) errors.interests = '研究兴趣格式无效'
  if (!form.skillsText.trim()) errors.skills = '请至少填写一项技能'
  if (form.research.length === 0) errors.research = '请至少填写一段科研经历'
  return Object.keys(errors).length === 0
}

async function submit() {
  if (!validate()) {
    const first = ['name', 'school', 'major', 'gpa', 'rank', 'interests', 'skills', 'research']
    const key = first.find((k) => errors[k])
    if (key === 'interests' || key === 'skills') section.value = 1
    else if (key === 'research') section.value = 2
    else section.value = 0
    showToast('请检查标红的必填项，已填写内容已保留', 'error')
    return
  }
  submitting.value = true
  saveResume({
    name: form.name,
    school: form.school,
    college: form.college,
    major: form.major,
    grade: form.grade,
    gpa: `${form.gpa.trim()} / 4.0`,
    rank: form.rank.trim(),
    english: form.english,
    interests: parsedInterests.value,
    skills: parsedSkills.value,
    research: form.research.map((x) => ({ ...x, tags: x.tags || [] })),
    projects: form.projects,
    competitions: form.competitions,
  })
  await generateProfile()
  submitting.value = false
  showToast('简历已保存，画像已更新', 'success')
  router.push('/profile')
}

function addItem(list, type) {
  list.push({ title: '', role: '', period: '', desc: '' })
}
function removeItem(list, i) {
  list.splice(i, 1)
}
</script>

<template>
  <div class="view">
    <div class="page-scroll thin-scroll edit">
    <PageNav title="手动录入简历" />

    <!-- 进度条 -->
    <div class="steps">
      <button
        v-for="(s, i) in SECTIONS"
        :key="s"
        class="steps__item"
        :class="{ 'is-on': section === i }"
        @click="section = i"
      >
        <i>{{ i + 1 }}</i>{{ s }}
      </button>
    </div>

    <div class="edit__body">
      <!-- 基本信息 -->
      <section v-show="section === 0" class="card form">
        <h2 class="form__title">基本信息与教育背景</h2>
        <label class="row">
          <span class="row__label">姓名 <b>*</b></span>
          <input v-model="form.name" class="row__input" :class="{ 'is-err': errors.name }" placeholder="请输入真实姓名" />
        </label>
        <p v-if="errors.name" class="row__err">{{ errors.name }}</p>

        <label class="row">
          <span class="row__label">学校 <b>*</b></span>
          <input v-model="form.school" class="row__input" :class="{ 'is-err': errors.school }" placeholder="如 北京师范大学" />
        </label>
        <p v-if="errors.school" class="row__err">{{ errors.school }}</p>

        <label class="row">
          <span class="row__label">学院</span>
          <input v-model="form.college" class="row__input" placeholder="如 人工智能学院" />
        </label>

        <label class="row">
          <span class="row__label">专业 <b>*</b></span>
          <input v-model="form.major" class="row__input" :class="{ 'is-err': errors.major }" placeholder="如 计算机科学与技术" />
        </label>
        <p v-if="errors.major" class="row__err">{{ errors.major }}</p>

        <div class="row row--half">
          <label class="row__half">
            <span class="row__label">GPA <b>*</b></span>
            <input v-model="form.gpa" class="row__input" :class="{ 'is-err': errors.gpa }" placeholder="3.87" inputmode="decimal" />
          </label>
          <label class="row__half">
            <span class="row__label">专业排名 <b>*</b></span>
            <input v-model="form.rank" class="row__input" :class="{ 'is-err': errors.rank }" placeholder="4 / 126" />
          </label>
        </div>
        <p v-if="errors.gpa || errors.rank" class="row__err">{{ errors.gpa || errors.rank }}</p>

        <div class="row row--half">
          <label class="row__half">
            <span class="row__label">年级</span>
            <input v-model="form.grade" class="row__input" placeholder="2023 级" />
          </label>
          <label class="row__half">
            <span class="row__label">英语成绩</span>
            <input v-model="form.english" class="row__input" placeholder="CET-6 578" />
          </label>
        </div>
      </section>

      <!-- 研究兴趣与技能 -->
      <section v-show="section === 1" class="card form">
        <h2 class="form__title">研究兴趣与技能</h2>
        <label class="row">
          <span class="row__label">研究兴趣 <b>*</b></span>
          <textarea
            v-model="form.interestsText"
            class="row__input row__input--area"
            :class="{ 'is-err': errors.interests }"
            rows="2"
            placeholder="用顿号或逗号分隔，如：多模态大模型、视觉理解"
          ></textarea>
        </label>
        <p v-if="errors.interests" class="row__err">{{ errors.interests }}</p>
        <div v-if="parsedInterests.length" class="chips">
          <span v-for="t in parsedInterests" :key="t" class="chip chip--soft">{{ t }}</span>
        </div>

        <label class="row" style="margin-top: 12px">
          <span class="row__label">技能 <b>*</b></span>
          <textarea
            v-model="form.skillsText"
            class="row__input row__input--area"
            :class="{ 'is-err': errors.skills }"
            rows="2"
            placeholder="如：Python、PyTorch、SQL"
          ></textarea>
        </label>
        <p v-if="errors.skills" class="row__err">{{ errors.skills }}</p>
        <div v-if="parsedSkills.length" class="chips">
          <span v-for="t in parsedSkills" :key="t" class="chip">{{ t }}</span>
        </div>
        <p class="form__hint">
          <AppIcon name="info" :size="12" :stroke="1.9" />
          研究兴趣将直接影响智能匹配的方向筛选，建议填写 2-4 个具体方向。
        </p>
      </section>

      <!-- 科研与项目 -->
      <section v-show="section === 2" class="card form">
        <div class="form__head">
          <h2 class="form__title">科研经历 <b>*</b></h2>
          <button class="form__add" @click="addItem(form.research)">
            <AppIcon name="plus" :size="12" :stroke="2.4" /> 添加
          </button>
        </div>
        <p v-if="errors.research" class="row__err">{{ errors.research }}</p>
        <div v-for="(x, i) in form.research" :key="'r' + i" class="entry">
          <div class="entry__head">
            <span class="entry__idx">科研 {{ i + 1 }}</span>
            <button v-if="form.research.length > 1" class="entry__del" @click="removeItem(form.research, i)">
              <AppIcon name="trash" :size="13" :stroke="1.8" />
            </button>
          </div>
          <input v-model="x.title" class="row__input" placeholder="课题 / 项目名称" />
          <div class="row row--half" style="margin-top: 7px">
            <input v-model="x.role" class="row__input" placeholder="你的角色，如 主要参与人" />
            <input v-model="x.period" class="row__input" placeholder="2025.09 - 2026.06" />
          </div>
          <textarea v-model="x.desc" class="row__input row__input--area" rows="3" style="margin-top: 7px"
            placeholder="简述研究内容、你负责的部分与量化成果"></textarea>
        </div>

        <div class="form__head" style="margin-top: 16px">
          <h2 class="form__title">项目经历</h2>
          <button class="form__add" @click="addItem(form.projects)">
            <AppIcon name="plus" :size="12" :stroke="2.4" /> 添加
          </button>
        </div>
        <div v-for="(x, i) in form.projects" :key="'p' + i" class="entry">
          <div class="entry__head">
            <span class="entry__idx entry__idx--proj">项目 {{ i + 1 }}</span>
            <button class="entry__del" @click="removeItem(form.projects, i)">
              <AppIcon name="trash" :size="13" :stroke="1.8" />
            </button>
          </div>
          <input v-model="x.title" class="row__input" placeholder="项目名称" />
          <div class="row row--half" style="margin-top: 7px">
            <input v-model="x.role" class="row__input" placeholder="角色" />
            <input v-model="x.period" class="row__input" placeholder="时间区间" />
          </div>
          <textarea v-model="x.desc" class="row__input row__input--area" rows="2" style="margin-top: 7px"
            placeholder="项目简介与技术要点"></textarea>
        </div>
      </section>

      <!-- 竞赛 -->
      <section v-show="section === 3" class="card form">
        <div class="form__head">
          <h2 class="form__title">竞赛经历</h2>
          <button class="form__add" @click="form.competitions.push({ title: '', award: '', period: '' })">
            <AppIcon name="plus" :size="12" :stroke="2.4" /> 添加
          </button>
        </div>
        <div v-for="(x, i) in form.competitions" :key="'c' + i" class="entry">
          <div class="entry__head">
            <span class="entry__idx entry__idx--comp">竞赛 {{ i + 1 }}</span>
            <button class="entry__del" @click="removeItem(form.competitions, i)">
              <AppIcon name="trash" :size="13" :stroke="1.8" />
            </button>
          </div>
          <input v-model="x.title" class="row__input" placeholder="竞赛名称" />
          <div class="row row--half" style="margin-top: 7px">
            <input v-model="x.award" class="row__input" placeholder="奖项，如 国家二等奖" />
            <input v-model="x.period" class="row__input" placeholder="2025.09" />
          </div>
        </div>
        <p v-if="form.competitions.length === 0" class="form__empty">暂无竞赛经历，可点击「添加」补充。</p>

        <p class="form__hint">
          <AppIcon name="shield" :size="12" :stroke="1.8" />
          所有内容仅保存在当前浏览器会话中，关闭页面后重置。
        </p>
      </section>
    </div>
    </div>

    <!-- 底部 -->
    <div class="edit__bottom">
      <button class="btn btn--ghost" @click="router.back()">取消</button>
      <button class="btn btn--primary edit__submit" :disabled="submitting" @click="submit">
        <AppIcon name="sparkles" :size="15" :stroke="1.9" />
        {{ submitting ? '正在生成画像…' : '保存并生成画像' }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.edit {
  background: var(--bg);
}
.steps {
  display: flex;
  gap: 6px;
  padding: 10px 16px;
  background: #fff;
  border-bottom: 1px solid var(--line);
  overflow-x: auto;
  scrollbar-width: none;
}
.steps::-webkit-scrollbar {
  display: none;
}
.steps__item {
  display: flex;
  align-items: center;
  gap: 5px;
  height: 28px;
  padding: 0 10px;
  border-radius: 99px;
  font-size: 11.5px;
  font-weight: 550;
  color: var(--ink-500);
  background: var(--bg);
  border: 1px solid transparent;
  white-space: nowrap;
  transition: all 0.15s ease;
}
.steps__item i {
  width: 15px;
  height: 15px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-style: normal;
  font-size: 9.5px;
  font-weight: 700;
  background: var(--ink-200);
  color: var(--ink-500);
}
.steps__item.is-on {
  color: var(--blue-700);
  background: var(--blue-50);
  border-color: var(--blue-100);
  font-weight: 640;
}
.steps__item.is-on i {
  background: var(--blue-600);
  color: #fff;
}

.edit__body {
  padding: 12px 16px 0;
}
.form {
  padding: 14px;
}
.form__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}
.form__title {
  margin: 0 0 12px;
  font-size: 13.5px;
  font-weight: 680;
  color: var(--ink-900);
  display: flex;
  align-items: center;
  gap: 7px;
}
.form__title::before {
  content: '';
  width: 3px;
  height: 12px;
  border-radius: 99px;
  background: var(--blue-600);
}
.form__head .form__title {
  margin: 0;
}
.form__title b {
  color: var(--rose-700);
  font-weight: 600;
  font-size: 11px;
}
.form__add {
  display: flex;
  align-items: center;
  gap: 3px;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--blue-600);
  padding: 3px 7px;
  border-radius: 6px;
  background: var(--blue-50);
}
.form__add:active {
  background: #dbeafe;
}
.form__hint {
  display: flex;
  gap: 6px;
  margin: 14px 0 0;
  padding: 9px 10px;
  border-radius: 9px;
  background: var(--bg);
  font-size: 10.5px;
  line-height: 1.55;
  color: var(--ink-500);
}
.form__hint svg {
  flex: none;
  margin-top: 1px;
  color: var(--ink-400);
}
.form__empty {
  font-size: 11.5px;
  color: var(--ink-400);
  text-align: center;
  padding: 16px 0;
}

.row {
  display: block;
  margin-bottom: 11px;
}
.row:last-of-type {
  margin-bottom: 0;
}
.row--half {
  display: flex;
  gap: 9px;
}
.row__half {
  flex: 1;
  min-width: 0;
}
.row__label {
  display: block;
  font-size: 11px;
  font-weight: 620;
  color: var(--ink-600);
  margin-bottom: 5px;
}
.row__label b {
  color: var(--rose-700);
  font-weight: 600;
}
.row__input {
  width: 100%;
  height: 40px;
  padding: 0 11px;
  border-radius: 9px;
  background: var(--bg);
  border: 1px solid var(--line-strong);
  font-size: 12.5px;
  transition: all 0.16s ease;
}
.row__input--area {
  height: auto;
  padding: 9px 11px;
  line-height: 1.6;
  resize: none;
}
.row__input:focus {
  border-color: var(--blue-500);
  background: #fff;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.09);
}
.row__input.is-err {
  border-color: #fda4af;
  background: var(--rose-50);
}
.row__err {
  margin: -6px 0 10px;
  font-size: 10.5px;
  color: var(--rose-700);
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: -4px;
}
.chips .chip {
  height: 22px;
  font-size: 10.5px;
}

.entry {
  padding: 11px;
  border-radius: 11px;
  background: var(--bg);
  border: 1px solid var(--line);
  margin-bottom: 9px;
}
.entry__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}
.entry__idx {
  font-size: 10.5px;
  font-weight: 660;
  color: var(--blue-700);
  background: var(--blue-50);
  padding: 2px 7px;
  border-radius: 4px;
}
.entry__idx--proj {
  color: #6d28d9;
  background: #f3e8ff;
}
.entry__idx--comp {
  color: var(--amber-700);
  background: var(--amber-50);
}
.entry__del {
  color: var(--ink-400);
  padding: 3px;
}
.entry__del:active {
  color: var(--rose-700);
}
.entry .row__input {
  background: #fff;
}

.edit__bottom {
  flex: none;
  display: flex;
  gap: 10px;
  padding: 10px 16px;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(12px);
  border-top: 1px solid var(--line);
}
.edit__bottom .btn {
  height: 44px;
}
.edit__bottom .btn--ghost {
  flex: 0 0 88px;
  font-size: 13.5px;
}
.edit__submit {
  flex: 1;
  font-size: 13.5px;
}
</style>

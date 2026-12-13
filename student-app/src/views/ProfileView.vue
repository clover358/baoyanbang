<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import PageNav from '../components/PageNav.vue'
import { PROFILE_TAGS } from '../data/mock'
import { useStore } from '../composables/useStore'

const router = useRouter()
const { state, generateProfile, showToast } = useStore()

const r = computed(() => state.resume)
const status = computed(() => state.profileStatus)
const generating = computed(() => status.value === 'generating')
const failed = ref(false)

const scoreRing = computed(() => 86)

async function regenerate() {
  failed.value = false
  const ok = await generateProfile()
  if (ok) showToast('画像已重新生成', 'success')
}
</script>

<template>
  <div class="view">
    <div class="page-scroll thin-scroll profile">
    <PageNav title="个人画像" />

    <!-- 画像头部 -->
    <header class="pcard">
      <div class="pcard__glow"></div>
      <div class="pcard__top">
        <div class="pcard__avatar">{{ r.name.slice(0, 1) }}</div>
        <div class="pcard__info">
          <div class="pcard__name">{{ r.name }}</div>
          <div class="pcard__meta">{{ r.school }} · {{ r.major }}</div>
        </div>
        <span class="pcard__status" :class="{ 'is-loading': generating }">
          <i></i>
          {{ generating ? '生成中' : failed ? '生成失败' : '已生成' }}
        </span>
      </div>

      <div class="pcard__stats">
        <div class="pcard__stat">
          <b>{{ r.gpa.split(' / ')[0] }}</b>
          <span>GPA</span>
        </div>
        <i class="pcard__div"></i>
        <div class="pcard__stat">
          <b>{{ r.rank }}</b>
          <span>专业排名</span>
        </div>
        <i class="pcard__div"></i>
        <div class="pcard__stat">
          <b>{{ r.research.length + r.projects.length }}</b>
          <span>科研 + 项目</span>
        </div>
        <i class="pcard__div"></i>
        <div class="pcard__stat">
          <b>{{ r.competitions.length }}</b>
          <span>竞赛奖项</span>
        </div>
      </div>
      <div class="pcard__time">
        <AppIcon name="refresh" :size="11" :stroke="2" />
        最近更新 {{ state.profileUpdatedAt }}
      </div>
    </header>

    <div class="profile__body">
      <!-- 生成中 -->
      <div v-if="generating" class="gen card">
        <div class="gen__spinner"><AppIcon name="sparkles" :size="20" :stroke="1.8" /></div>
        <div class="gen__text">
          <b>正在生成个人画像</b>
          <small>解析简历要点 · 提取能力标签 · 归纳优势与短板</small>
        </div>
      </div>

      <!-- 失败 -->
      <div v-else-if="failed" class="fail card">
        <div class="fail__head">
          <AppIcon name="alert" :size="15" :stroke="1.9" />
          画像生成失败
        </div>
        <p>模型服务暂时不可用，请稍后重试。已填写的简历信息不会丢失。</p>
        <button class="btn btn--soft btn--sm" @click="regenerate">重新生成</button>
      </div>

      <template v-else>
        <!-- 能力雷达 / 标签 -->
        <section class="card sec">
          <h2 class="sec__title">画像概览</h2>
          <p class="sec__desc">
            基于简历中的教育背景、科研项目与竞赛经历生成的综合能力评估，用于智能匹配参考。
          </p>
          <div class="bars">
            <div class="bar">
              <span>科研潜力</span>
              <div class="bar__track"><i style="width: 88%"></i></div>
              <b>88</b>
            </div>
            <div class="bar">
              <span>工程能力</span>
              <div class="bar__track"><i style="width: 92%"></i></div>
              <b>92</b>
            </div>
            <div class="bar">
              <span>理论基础</span>
              <div class="bar__track"><i style="width: 81%"></i></div>
              <b>81</b>
            </div>
            <div class="bar">
              <span>论文产出</span>
              <div class="bar__track"><i style="width: 62%"></i></div>
              <b>62</b>
            </div>
          </div>
        </section>

        <!-- 研究兴趣 -->
        <section class="card sec">
          <h2 class="sec__title">研究兴趣</h2>
          <div class="tagwrap">
            <span v-for="t in r.interests" :key="t" class="tag tag--blue">{{ t }}</span>
          </div>
        </section>

        <!-- 技能 -->
        <section class="card sec">
          <h2 class="sec__title">技能标签</h2>
          <div class="tagwrap">
            <span v-for="t in r.skills" :key="t" class="tag">{{ t }}</span>
          </div>
        </section>

        <!-- 科研经历 -->
        <section class="card sec">
          <h2 class="sec__title">科研经历</h2>
          <div class="exp-list">
            <article v-for="(x, i) in r.research" :key="i" class="exp-item">
              <div class="exp-item__line"></div>
              <div class="exp-item__dot"></div>
              <div class="exp-item__body">
                <div class="exp-item__head">
                  <h3>{{ x.title }}</h3>
                  <span>{{ x.period }}</span>
                </div>
                <div class="exp-item__role">{{ x.role }}</div>
                <p class="exp-item__desc">{{ x.desc }}</p>
                <div v-if="x.tags && x.tags.length" class="exp-item__tags">
                  <span v-for="t in x.tags" :key="t">{{ t }}</span>
                </div>
              </div>
            </article>
          </div>
        </section>

        <!-- 项目与竞赛 -->
        <section class="card sec">
          <h2 class="sec__title">项目与竞赛经历</h2>
          <div class="mini-list">
            <article v-for="(x, i) in r.projects" :key="'p' + i" class="mini-item">
              <span class="mini-item__icon mini-item__icon--proj">
                <AppIcon name="briefcase" :size="14" :stroke="1.8" />
              </span>
              <div class="mini-item__body">
                <h3>{{ x.title }}</h3>
                <p>{{ x.role }} · {{ x.period }}</p>
                <small>{{ x.desc }}</small>
              </div>
            </article>
            <article v-for="(x, i) in r.competitions" :key="'c' + i" class="mini-item">
              <span class="mini-item__icon mini-item__icon--comp">
                <AppIcon name="trophy" :size="14" :stroke="1.8" />
              </span>
              <div class="mini-item__body">
                <h3>{{ x.title }}</h3>
                <p>{{ x.award }} · {{ x.period }}</p>
              </div>
            </article>
          </div>
        </section>

        <!-- 优势与短板 -->
        <section class="card sec">
          <h2 class="sec__title">AI 评估</h2>
          <div class="eval">
            <div class="eval__col eval__col--good">
              <div class="eval__head">
                <AppIcon name="checkCircle" :size="13" :stroke="2" />
                优势
              </div>
              <ul>
                <li v-for="t in PROFILE_TAGS.strengths" :key="t">{{ t }}</li>
              </ul>
            </div>
            <div class="eval__col eval__col--warn">
              <div class="eval__head">
                <AppIcon name="alert" :size="13" :stroke="2" />
                待提升
              </div>
              <ul>
                <li v-for="t in PROFILE_TAGS.gaps" :key="t">{{ t }}</li>
              </ul>
            </div>
          </div>
          <p class="eval__note">
            以上评估由模拟模型生成，仅供参考，不代表任何录取结论。
          </p>
        </section>
      </template>
    </div>
    </div>

    <!-- 底部操作 -->
    <div class="pbottom">
      <button class="btn btn--ghost pbottom__side" @click="router.push('/resume')">
        <AppIcon name="edit" :size="15" :stroke="1.9" />
        编辑简历
      </button>
      <button class="btn btn--ghost pbottom__side" :disabled="generating" @click="regenerate">
        <AppIcon name="refresh" :size="15" :stroke="1.9" />
        重新生成
      </button>
      <button class="btn btn--primary pbottom__main" @click="router.push('/match')">
        <AppIcon name="sparkles" :size="15" :stroke="1.9" />
        开始智能匹配
      </button>
    </div>
  </div>
</template>

<style scoped>
.profile {
  background: var(--bg);
}

/* ---------- 头部卡片 ---------- */
.pcard {
  position: relative;
  margin: 0 16px;
  padding: 16px 16px 13px;
  border-radius: 18px;
  background:
    radial-gradient(300px 150px at 88% -30%, rgba(96, 165, 250, 0.5), transparent 70%),
    linear-gradient(160deg, #1e3a8a 0%, #2563eb 70%, #3b82f6 100%);
  color: #fff;
  overflow: hidden;
  box-shadow: 0 16px 30px -20px rgba(30, 58, 138, 0.9);
  margin-top: 6px;
}
.pcard__glow {
  position: absolute;
  right: -40px;
  top: -50px;
  width: 150px;
  height: 150px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.22), transparent 68%);
  pointer-events: none;
}
.pcard__top {
  display: flex;
  align-items: center;
  gap: 11px;
  position: relative;
}
.pcard__avatar {
  width: 46px;
  height: 46px;
  border-radius: 14px;
  display: grid;
  place-items: center;
  font-size: 18px;
  font-weight: 700;
  background: rgba(255, 255, 255, 0.22);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.3);
  backdrop-filter: blur(6px);
}
.pcard__info {
  min-width: 0;
  flex: 1;
}
.pcard__name {
  font-size: 16px;
  font-weight: 720;
  letter-spacing: 0.4px;
}
.pcard__meta {
  font-size: 11px;
  opacity: 0.78;
  margin-top: 2px;
}
.pcard__status {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 10px;
  font-weight: 620;
  padding: 3px 8px;
  border-radius: 99px;
  background: rgba(255, 255, 255, 0.18);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.24);
}
.pcard__status i {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #34d399;
}
.pcard__status.is-loading i {
  background: #fbbf24;
  animation: pulse 1s ease-in-out infinite;
}
@keyframes pulse {
  50% {
    opacity: 0.3;
  }
}

.pcard__stats {
  display: flex;
  align-items: center;
  margin-top: 15px;
  padding: 11px 0 10px;
  border-top: 1px solid rgba(255, 255, 255, 0.16);
  border-bottom: 1px solid rgba(255, 255, 255, 0.16);
  position: relative;
}
.pcard__stat {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}
.pcard__stat b {
  font-size: 15px;
  font-weight: 720;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.2px;
}
.pcard__stat span {
  font-size: 9.5px;
  opacity: 0.7;
  letter-spacing: 0.2px;
}
.pcard__div {
  width: 1px;
  height: 20px;
  background: rgba(255, 255, 255, 0.16);
}
.pcard__time {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 9.5px;
  opacity: 0.66;
  margin-top: 9px;
  position: relative;
}

/* ---------- 正文 ---------- */
.profile__body {
  padding: 12px 16px 0;
  display: flex;
  flex-direction: column;
  gap: 11px;
}
.sec {
  padding: 14px;
}
.sec__title {
  margin: 0 0 8px;
  font-size: 13.5px;
  font-weight: 680;
  color: var(--ink-900);
  display: flex;
  align-items: center;
  gap: 7px;
}
.sec__title::before {
  content: '';
  width: 3px;
  height: 12px;
  border-radius: 99px;
  background: var(--blue-600);
}
.sec__desc {
  margin: 0 0 12px;
  font-size: 11px;
  line-height: 1.6;
  color: var(--ink-400);
}

.bars {
  display: flex;
  flex-direction: column;
  gap: 9px;
}
.bar {
  display: flex;
  align-items: center;
  gap: 9px;
  font-size: 11px;
  color: var(--ink-600);
}
.bar > span {
  flex: 0 0 48px;
}
.bar__track {
  flex: 1;
  height: 6px;
  border-radius: 99px;
  background: var(--slate-50);
  overflow: hidden;
}
.bar__track i {
  display: block;
  height: 100%;
  border-radius: 99px;
  background: linear-gradient(90deg, #60a5fa, #2563eb);
  animation: grow 0.7s cubic-bezier(0.22, 0.9, 0.3, 1);
}
@keyframes grow {
  from {
    transform: scaleX(0);
    transform-origin: left;
  }
}
.bar b {
  flex: 0 0 22px;
  text-align: right;
  font-size: 11px;
  font-weight: 660;
  color: var(--blue-700);
  font-variant-numeric: tabular-nums;
}

.tagwrap {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.tag {
  font-size: 11px;
  font-weight: 550;
  color: var(--ink-600);
  background: var(--slate-50);
  border-radius: 7px;
  padding: 5px 10px;
}
.tag--blue {
  color: var(--blue-700);
  background: var(--blue-50);
  box-shadow: inset 0 0 0 1px var(--blue-100);
  font-weight: 600;
}

/* ---------- 科研时间线 ---------- */
.exp-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.exp-item {
  position: relative;
  padding-left: 16px;
}
.exp-item__line {
  position: absolute;
  left: 3px;
  top: 12px;
  bottom: -12px;
  width: 1.5px;
  background: var(--line-strong);
}
.exp-item:last-child .exp-item__line {
  display: none;
}
.exp-item__dot {
  position: absolute;
  left: 0;
  top: 5px;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 0 0 2px var(--blue-500);
}
.exp-item__head {
  display: flex;
  align-items: flex-start;
  gap: 8px;
}
.exp-item__head h3 {
  margin: 0;
  font-size: 12.5px;
  font-weight: 650;
  color: var(--ink-900);
  line-height: 1.45;
  flex: 1;
}
.exp-item__head span {
  flex: none;
  font-size: 9.5px;
  color: var(--ink-400);
  font-variant-numeric: tabular-nums;
  padding-top: 2px;
}
.exp-item__role {
  font-size: 10.5px;
  color: var(--blue-700);
  font-weight: 600;
  margin-top: 3px;
}
.exp-item__desc {
  margin: 5px 0 0;
  font-size: 11.5px;
  line-height: 1.68;
  color: var(--ink-500);
}
.exp-item__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 7px;
}
.exp-item__tags span {
  font-size: 9.5px;
  color: var(--ink-500);
  background: var(--bg);
  border: 1px solid var(--line);
  border-radius: 4px;
  padding: 1px 6px;
}

/* ---------- 项目竞赛 ---------- */
.mini-list {
  display: flex;
  flex-direction: column;
  gap: 9px;
}
.mini-item {
  display: flex;
  gap: 9px;
  padding: 9px;
  border-radius: 10px;
  background: var(--bg);
  border: 1px solid var(--line);
}
.mini-item__icon {
  flex: none;
  width: 28px;
  height: 28px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  background: #fff;
  border: 1px solid var(--line-strong);
}
.mini-item__icon--proj {
  color: #6d28d9;
}
.mini-item__icon--comp {
  color: var(--amber-700);
}
.mini-item__body {
  min-width: 0;
  flex: 1;
}
.mini-item__body h3 {
  margin: 0;
  font-size: 12px;
  font-weight: 630;
  color: var(--ink-900);
  line-height: 1.45;
}
.mini-item__body p {
  margin: 2px 0 0;
  font-size: 10.5px;
  color: var(--ink-500);
}
.mini-item__body small {
  display: block;
  margin-top: 4px;
  font-size: 10.5px;
  line-height: 1.55;
  color: var(--ink-400);
}

/* ---------- AI 评估 ---------- */
.eval {
  display: flex;
  gap: 9px;
}
.eval__col {
  flex: 1;
  padding: 10px;
  border-radius: 10px;
}
.eval__col--good {
  background: var(--green-50);
  border: 1px solid var(--green-line);
}
.eval__col--warn {
  background: var(--amber-50);
  border: 1px solid var(--amber-line);
}
.eval__head {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 660;
  margin-bottom: 6px;
}
.eval__col--good .eval__head {
  color: var(--green-700);
}
.eval__col--warn .eval__head {
  color: var(--amber-700);
}
.eval__col ul {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.eval__col li {
  position: relative;
  padding-left: 9px;
  font-size: 10.5px;
  line-height: 1.5;
  color: var(--ink-600);
}
.eval__col li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 6px;
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: currentColor;
  opacity: 0.45;
}
.eval__note {
  margin: 10px 0 0;
  font-size: 9.5px;
  color: var(--ink-300);
  text-align: center;
}

/* ---------- 生成中 / 失败 ---------- */
.gen {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
}
.gen__spinner {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  color: var(--blue-600);
  background: var(--blue-50);
  animation: breathe 1.6s ease-in-out infinite;
}
@keyframes breathe {
  50% {
    transform: scale(0.92);
    opacity: 0.7;
  }
}
.gen__text {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.gen__text b {
  font-size: 13px;
  font-weight: 640;
  color: var(--ink-900);
}
.gen__text small {
  font-size: 10.5px;
  color: var(--ink-400);
}
.fail {
  padding: 14px;
}
.fail__head {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 12.5px;
  font-weight: 660;
  color: var(--rose-700);
}
.fail p {
  margin: 6px 0 10px;
  font-size: 11.5px;
  line-height: 1.6;
  color: var(--ink-500);
}

/* ---------- 底部 ---------- */
.pbottom {
  flex: none;
  display: flex;
  gap: 7px;
  padding: 10px 16px;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(12px);
  border-top: 1px solid var(--line);
}
.pbottom .btn {
  height: 42px;
  font-size: 12.5px;
  padding: 0 10px;
  gap: 4px;
}
.pbottom__side {
  flex: 0 0 auto;
  flex-direction: row;
}
.pbottom__main {
  flex: 1;
}
</style>

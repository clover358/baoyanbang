<script setup>
import { computed, nextTick, reactive, ref } from 'vue'
import AppIcon from '../components/AppIcon.vue'
import { SUGGESTED_QUESTIONS, NO_SOURCE_REPLY, ERROR_REPLY, searchKnowledge } from '../data/ai'
import { useStore } from '../composables/useStore'

const { state, showToast } = useStore()

const input = ref('')
const sending = ref(false)
const scroller = ref(null)
const messages = reactive([])
// 保留最近一次提问，便于在模型异常时重发
const lastQuestion = ref('')

const welcome = computed(() => messages.length === 0)

const canSend = computed(() => input.value.trim().length > 0 && !sending.value)

const SOURCE_TYPE_TONE = {
  经验帖: 'blue',
  知识库文档: 'green',
  课题组公告: 'amber',
}

function scrollToBottom() {
  nextTick(() => {
    const el = scroller.value
    if (el) el.scrollTop = el.scrollHeight
  })
}

function renderText(text) {
  // 极简 markdown：**加粗** + 换行分段
  return text
    .split('\n')
    .filter((l) => l.trim() !== '')
    .map((line) =>
      line.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    )
}

let seq = 0
function pushUser(text) {
  messages.push({ id: ++seq, role: 'user', text })
}
function pushAi(payload) {
  messages.push({ id: ++seq, role: 'ai', ...payload })
}

async function send(preset) {
  const text = (preset ?? input.value).trim()
  if (!text) {
    showToast('请输入问题后再发送', 'error')
    return
  }
  if (sending.value) return

  if (preset == null) input.value = ''
  pushUser(text)
  sending.value = true
  scrollToBottom()

  // 保留最近一次提问，便于失败后重发
  lastQuestion.value = text

  await new Promise((r) => setTimeout(r, 820))

  // 模拟模型不可用：当问题包含特定词时触发
  const triggerError = /模型|崩溃|超时|故障/.test(text)

  if (triggerError) {
    pushAi({ kind: 'error', ...ERROR_REPLY, question: text })
  } else {
    const hit = searchKnowledge(text)
    if (hit) {
      pushAi({
        kind: 'answer',
        text: hit.answer,
        sources: hit.sources,
        question: text,
      })
    } else {
      pushAi({ kind: 'nosource', text: NO_SOURCE_REPLY, question: text })
    }
  }
  sending.value = false
  scrollToBottom()
}

function retry(question) {
  if (!question) return
  send(question)
}

function clearChat() {
  messages.splice(0, messages.length)
  showToast('已开启新对话')
}

function askSuggested(q) {
  send(q)
}

const typing = computed(() => sending.value)
</script>

<template>
  <div class="chat">
    <header class="chat__head">
      <div class="chat__head-left">
        <span class="chat__avatar">
          <AppIcon name="sparkles" :size="16" :stroke="1.7" />
        </span>
        <div>
          <h1 class="chat__title">AI 保研助手</h1>
          <div class="chat__status">
            <i></i>
            已接入知识库 · 回答附来源
          </div>
        </div>
      </div>
      <button class="chat__new" @click="clearChat">
        <AppIcon name="plus" :size="14" :stroke="2.2" />
        新对话
      </button>
    </header>

    <div ref="scroller" class="chat__scroll thin-scroll">
      <!-- 欢迎 -->
      <div v-if="welcome" class="welcome">
        <div class="welcome__avatar">
          <AppIcon name="sparkles" :size="24" :stroke="1.6" />
          <i class="welcome__ping"></i>
        </div>
        <h2 class="welcome__hi">你好，{{ state.resume.name }}</h2>
        <p class="welcome__text">
          我是保研帮的 AI 助手，可以解答保研流程、材料准备、导师选择与课题组信息。
          我的回答会尽量附上可查证的知识库来源；如果没有可靠来源，我会明确告诉你。
        </p>
        <div class="welcome__label">你可以这样问我</div>
        <div class="welcome__suggest">
          <button v-for="q in SUGGESTED_QUESTIONS" :key="q" class="suggest" @click="askSuggested(q)">
            <span>{{ q }}</span>
            <AppIcon name="arrowRight" :size="12" :stroke="2.2" />
          </button>
        </div>
        <p class="welcome__tip">
          <AppIcon name="info" :size="11" :stroke="2" />
          知识库内容为课程设计模拟数据，回答仅供参考。
        </p>
      </div>

      <!-- 消息 -->
      <div v-for="m in messages" :key="m.id" class="msg" :class="`msg--${m.role}`">
        <span v-if="m.role === 'ai'" class="msg__avatar">
          <AppIcon name="sparkles" :size="13" :stroke="1.8" />
        </span>

        <div class="msg__body">
          <div v-if="m.kind !== 'error'" class="bubble" :class="{ 'bubble--ai': m.role === 'ai' }">
            <template v-if="m.role === 'user'">{{ m.text }}</template>
            <template v-else>
              <p v-for="(line, i) in renderText(m.text)" :key="i" v-html="line"></p>
            </template>
          </div>

          <!-- 无来源 -->
          <div v-if="m.kind === 'nosource'" class="nocard">
            <div class="nocard__head">
              <AppIcon name="alert" :size="12" :stroke="2" />
              暂无可引用的来源
            </div>
            <p>该问题未能在知识库中检索到可追溯的资料，因此不提供推测性回答。</p>
          </div>

          <!-- 参考来源 -->
          <div v-if="m.sources && m.sources.length" class="sources">
            <div class="sources__head">
              <AppIcon name="layers" :size="11.5" :stroke="1.9" />
              参考来源 · {{ m.sources.length }}
            </div>
            <button
              v-for="(s, i) in m.sources"
              :key="i"
              class="source"
              @click="showToast('模拟环境：将打开原始来源页面')"
            >
              <span class="source__idx">{{ i + 1 }}</span>
              <span class="source__main">
                <b class="ellipsis-2">{{ s.title }}</b>
                <small>{{ s.url }}</small>
              </span>
              <span class="source__type" :class="`is-${SOURCE_TYPE_TONE[s.type] || 'blue'}`">{{ s.type }}</span>
            </button>
          </div>

          <!-- 异常 -->
          <div v-if="m.kind === 'error'" class="errcard">
            <div class="errcard__head">
              <AppIcon name="alert" :size="13" :stroke="2" />
              {{ m.title }}
            </div>
            <p>{{ m.desc }}</p>
            <button class="btn btn--soft btn--sm" @click="retry(m.question)">
              <AppIcon name="refresh" :size="12" :stroke="2.2" />
              重新发送
            </button>
          </div>

          <div v-if="m.role === 'ai'" class="msg__foot">
            <span>回答仅供参考</span>
            <button class="msg__copy" @click="showToast('已复制回答内容（模拟）')">
              <AppIcon name="file" :size="11" :stroke="1.9" />
              复制
            </button>
          </div>
        </div>
      </div>

      <!-- 输入中 -->
      <div v-if="typing" class="msg msg--ai">
        <span class="msg__avatar"><AppIcon name="sparkles" :size="13" :stroke="1.8" /></span>
        <div class="typing">
          <i></i><i></i><i></i>
        </div>
      </div>
    </div>

    <!-- 输入区 -->
    <footer class="chat__foot">
      <div class="composer">
        <input
          v-model="input"
          class="composer__input"
          :placeholder="sending ? 'AI 正在回答…' : '输入你的问题…'"
          @keyup.enter="send()"
        />
        <button class="composer__send" :class="{ 'is-on': canSend }" :disabled="!canSend" @click="send()">
          <AppIcon name="send" :size="16" :stroke="2" />
        </button>
      </div>
      <p class="chat__note">AI 回答基于模拟知识库生成，仅供参考，请以官方信息为准</p>
    </footer>
  </div>
</template>

<style scoped>
.chat {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  height: 100%;
  min-height: 0;
  background: var(--bg);
}

/* ---------- 头部 ---------- */
.chat__head {
  flex: none;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 16px 11px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--line);
}
.chat__head-left {
  display: flex;
  align-items: center;
  gap: 9px;
  flex: 1;
  min-width: 0;
}
.chat__avatar {
  flex: none;
  width: 34px;
  height: 34px;
  border-radius: 11px;
  display: grid;
  place-items: center;
  color: #fff;
  background: linear-gradient(150deg, #3b82f6, #2563eb);
  box-shadow: 0 5px 12px -7px rgba(37, 99, 235, 0.9);
}
.chat__title {
  margin: 0;
  font-size: 14.5px;
  font-weight: 700;
  color: var(--ink-900);
  letter-spacing: 0.2px;
}
.chat__status {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 9.5px;
  color: var(--ink-400);
  margin-top: 1px;
}
.chat__status i {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #34d399;
  box-shadow: 0 0 0 1.5px rgba(52, 211, 153, 0.24);
}
.chat__new {
  flex: none;
  display: flex;
  align-items: center;
  gap: 3px;
  height: 28px;
  padding: 0 10px;
  border-radius: 99px;
  font-size: 11px;
  font-weight: 570;
  color: var(--ink-600);
  background: var(--bg);
  border: 1px solid var(--line-strong);
}
.chat__new:active {
  background: var(--slate-50);
}

/* ---------- 滚动区 ---------- */
.chat__scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 14px 16px 10px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

/* 欢迎 */
.welcome {
  text-align: center;
  padding: 10px 2px 0;
}
.welcome__avatar {
  position: relative;
  width: 52px;
  height: 52px;
  margin: 0 auto 12px;
  border-radius: 16px;
  display: grid;
  place-items: center;
  color: #fff;
  background: linear-gradient(150deg, #3b82f6, #2563eb 70%, #1d4ed8);
  box-shadow: 0 10px 22px -12px rgba(37, 99, 235, 0.95);
}
.welcome__ping {
  position: absolute;
  right: -1px;
  top: -1px;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #34d399;
  box-shadow: 0 0 0 2.5px var(--bg);
}
.welcome__hi {
  margin: 0;
  font-size: 16px;
  font-weight: 710;
  color: var(--ink-900);
}
.welcome__text {
  margin: 7px 0 0;
  font-size: 11.5px;
  line-height: 1.75;
  color: var(--ink-500);
  text-align: left;
  padding: 11px 13px;
  border-radius: 12px;
  background: #fff;
  border: 1px solid var(--line);
  box-shadow: var(--shadow-card);
}
.welcome__label {
  margin: 16px 0 8px;
  font-size: 10.5px;
  font-weight: 620;
  color: var(--ink-400);
  letter-spacing: 0.4px;
  text-align: left;
  display: flex;
  align-items: center;
  gap: 7px;
}
.welcome__label::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--line-strong);
}
.welcome__suggest {
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.suggest {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 10px 12px;
  border-radius: 11px;
  background: #fff;
  border: 1px solid var(--line);
  font-size: 12px;
  color: var(--ink-700);
  text-align: left;
  transition: all 0.15s ease;
  box-shadow: var(--shadow-card);
}
.suggest span {
  flex: 1;
  line-height: 1.45;
}
.suggest svg {
  flex: none;
  color: var(--ink-300);
}
.suggest:active {
  border-color: var(--blue-300, #93c5fd);
  background: var(--blue-50);
}
.welcome__tip {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  margin: 14px 0 0;
  font-size: 9.5px;
  color: var(--ink-300);
}

/* ---------- 消息 ---------- */
.msg {
  display: flex;
  gap: 7px;
  align-items: flex-start;
}
.msg--user {
  flex-direction: row-reverse;
}
.msg__avatar {
  flex: none;
  width: 26px;
  height: 26px;
  border-radius: 9px;
  display: grid;
  place-items: center;
  color: #fff;
  background: linear-gradient(150deg, #3b82f6, #2563eb);
  margin-top: 1px;
}
.msg__body {
  max-width: 84%;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.msg--user .msg__body {
  align-items: flex-end;
}

.bubble {
  padding: 10px 12px;
  border-radius: 13px;
  font-size: 12.5px;
  line-height: 1.72;
  word-break: break-word;
}
.msg--user .bubble {
  background: linear-gradient(160deg, #3b82f6, #2563eb);
  color: #fff;
  border-bottom-right-radius: 5px;
  box-shadow: 0 6px 14px -10px rgba(37, 99, 235, 0.9);
}
.bubble--ai {
  background: #fff;
  border: 1px solid var(--line);
  color: var(--ink-700);
  border-bottom-left-radius: 5px;
  box-shadow: var(--shadow-card);
}
.bubble--ai p {
  margin: 0 0 7px;
  text-align: justify;
}
.bubble--ai p:last-child {
  margin-bottom: 0;
}
.bubble--ai :deep(b) {
  color: var(--ink-900);
  font-weight: 660;
}

/* 来源 */
.sources {
  border-radius: 12px;
  background: #fff;
  border: 1px solid var(--line);
  overflow: hidden;
}
.sources__head {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 7px 11px;
  font-size: 10px;
  font-weight: 650;
  color: var(--blue-700);
  background: linear-gradient(180deg, #f7faff, #f2f7ff);
  border-bottom: 1px solid #e8f0fe;
  letter-spacing: 0.2px;
}
.source {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  width: 100%;
  padding: 9px 11px;
  text-align: left;
  border-bottom: 1px solid var(--line);
  transition: background 0.14s ease;
}
.source:last-child {
  border-bottom: 0;
}
.source:active {
  background: var(--blue-50);
}
.source__idx {
  flex: none;
  width: 15px;
  height: 15px;
  border-radius: 4px;
  display: grid;
  place-items: center;
  font-size: 9px;
  font-weight: 700;
  color: var(--blue-700);
  background: var(--blue-50);
  margin-top: 1px;
}
.source__main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.source__main b {
  font-size: 11.5px;
  font-weight: 620;
  color: var(--ink-800);
  line-height: 1.45;
}
.source__main small {
  font-size: 9.5px;
  color: var(--ink-300);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.source__type {
  flex: none;
  font-size: 9px;
  font-weight: 600;
  padding: 1px 5px;
  border-radius: 4px;
  margin-top: 1px;
}
.source__type.is-blue {
  color: var(--blue-700);
  background: var(--blue-50);
}
.source__type.is-green {
  color: var(--green-700);
  background: var(--green-50);
}
.source__type.is-amber {
  color: var(--amber-700);
  background: var(--amber-50);
}

/* 无来源 */
.nocard {
  padding: 10px 12px;
  border-radius: 12px;
  background: var(--amber-50);
  border: 1px solid var(--amber-line);
}
.nocard__head {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  font-weight: 660;
  color: var(--amber-700);
  margin-bottom: 4px;
}
.nocard p {
  margin: 0;
  font-size: 10.5px;
  line-height: 1.6;
  color: #92400e;
}

/* 异常 */
.errcard {
  padding: 11px 12px;
  border-radius: 12px;
  background: var(--rose-50);
  border: 1px solid #fecdd3;
}
.errcard__head {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 11.5px;
  font-weight: 660;
  color: var(--rose-700);
}
.errcard p {
  margin: 5px 0 9px;
  font-size: 10.5px;
  line-height: 1.6;
  color: #9f1239;
}

.msg__foot {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 9.5px;
  color: var(--ink-300);
  padding-left: 2px;
}
.msg__copy {
  display: flex;
  align-items: center;
  gap: 3px;
  font-size: 9.5px;
  color: var(--ink-400);
}
.msg__copy:active {
  color: var(--blue-600);
}

/* 输入中 */
.typing {
  display: flex;
  align-items: center;
  gap: 3px;
  padding: 12px 14px;
  border-radius: 13px;
  border-bottom-left-radius: 5px;
  background: #fff;
  border: 1px solid var(--line);
}
.typing i {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--ink-300);
  animation: typing 1.1s ease-in-out infinite;
}
.typing i:nth-child(2) {
  animation-delay: 0.16s;
}
.typing i:nth-child(3) {
  animation-delay: 0.32s;
}
@keyframes typing {
  0%,
  100% {
    opacity: 0.35;
    transform: translateY(0);
  }
  50% {
    opacity: 1;
    transform: translateY(-2.5px);
  }
}

/* ---------- 输入区 ---------- */
.chat__foot {
  flex: none;
  padding: 9px 16px 11px;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(12px);
  border-top: 1px solid var(--line);
}
.composer {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 4px 4px 4px 13px;
  border-radius: 99px;
  background: var(--bg);
  border: 1px solid var(--line-strong);
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
}
.composer:focus-within {
  border-color: var(--blue-400, #60a5fa);
  background: #fff;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.08);
}
.composer__input {
  flex: 1;
  min-width: 0;
  height: 34px;
  font-size: 12.5px;
  color: var(--ink-800);
}
.composer__input::placeholder {
  color: var(--ink-400);
}
.composer__send {
  flex: none;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  color: var(--ink-400);
  background: var(--ink-200);
  transition: all 0.18s ease;
}
.composer__send.is-on {
  color: #fff;
  background: linear-gradient(160deg, #3b82f6, #2563eb);
  box-shadow: 0 5px 12px -6px rgba(37, 99, 235, 0.9);
}
.composer__send.is-on:active {
  transform: scale(0.92);
}
.chat__note {
  margin: 7px 0 0;
  font-size: 9.5px;
  color: var(--ink-300);
  text-align: center;
}
</style>

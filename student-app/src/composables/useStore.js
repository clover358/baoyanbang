// ============================================================
// 全局状态 —— 收藏、提醒、简历解析、画像、匹配、会话
// ============================================================
import { reactive, computed } from 'vue'
import { RESUME_PROFILE } from '../data/mock'

const state = reactive({
  // 收藏 / 提醒
  favorites: new Set(['e2']),
  reminders: new Set(),

  // 简历文件状态：empty | parsing | success | failed
  resumeFile: null,
  resumeStatus: 'empty',
  resumeError: '',

  // 简历内容（手动录入与解析结果共用）
  resume: JSON.parse(JSON.stringify(RESUME_PROFILE)),

  // 画像：idle | generating | ready | failed
  profileStatus: 'ready',
  profileUpdatedAt: '2026-12-10 20:14',

  // 匹配：idle | loading | done | empty
  matchStatus: 'idle',
  matchResults: [],
  matchConditions: { schools: '全部学校', fields: '全部方向' },
  matchReasonFailed: false,

  // AI 会话
  chatMessages: [],
  chatError: false,

  // 全局轻提示
  toast: { show: false, text: '', tone: 'default' },
})

let toastTimer = null
function showToast(text, tone = 'default') {
  state.toast = { show: true, text, tone }
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    state.toast.show = false
  }, 2200)
}

function toggleFavorite(id) {
  if (state.favorites.has(id)) {
    state.favorites.delete(id)
    showToast('已取消收藏')
    return false
  }
  state.favorites.add(id)
  showToast('已收藏，可在「我的」中查看')
  return true
}

function toggleReminder(id) {
  if (state.reminders.has(id)) {
    state.reminders.delete(id)
    showToast('已取消提醒')
    return false
  }
  state.reminders.add(id)
  showToast('已设置截止提醒，将于截止前 3 天通知你')
  return true
}

// 模拟简历解析
function uploadResume(fileName, shouldFail = false) {
  state.resumeFile = { name: fileName, size: '486 KB', time: '刚刚' }
  state.resumeStatus = 'parsing'
  state.resumeError = ''
  return new Promise((resolve) => {
    setTimeout(() => {
      if (shouldFail) {
        state.resumeStatus = 'failed'
        state.resumeError = '文件内容无法识别：未检测到可解析的教育背景与科研经历字段。请确认文件为文本型 PDF，或改用手动填写。'
        resolve(false)
      } else {
        state.resumeStatus = 'success'
        state.profileStatus = 'ready'
        state.profileUpdatedAt = nowText()
        resolve(true)
      }
    }, 1900)
  })
}

function nowText() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
}

function saveResume(data) {
  state.resume = { ...state.resume, ...data }
  state.resumeStatus = 'success'
  if (!state.resumeFile) {
    state.resumeFile = { name: '手动录入的简历', size: '—', time: '刚刚' }
  }
  return true
}

function generateProfile() {
  state.profileStatus = 'generating'
  return new Promise((resolve) => {
    setTimeout(() => {
      state.profileStatus = 'ready'
      state.profileUpdatedAt = nowText()
      resolve(true)
    }, 1600)
  })
}

function hasProfile() {
  const r = state.resume
  return Boolean(r && r.major && r.gpa && r.interests && r.interests.length)
}

const favoriteCount = computed(() => state.favorites.size)
const reminderCount = computed(() => state.reminders.size)

export function useStore() {
  return {
    state,
    favoriteCount,
    reminderCount,
    showToast,
    toggleFavorite,
    toggleReminder,
    uploadResume,
    saveResume,
    generateProfile,
    hasProfile,
    nowText,
  }
}

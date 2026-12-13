// ============================================================
// 信息检索 —— 关键词相关度评分、条件过滤、分页
// 说明：全部基于本地模拟数据计算，无后端依赖
// ============================================================
import { GROUPS, EXPERIENCES } from './mock'

export const ALL_SCHOOL = '全部学校'
export const ALL_FIELD = '全部方向'
export const ALL_STATUS = '全部状态'

// 各字段命中的权重：标题 / 课题组名称 > 学校 > 研究方向 / 标签 > 摘要 > 正文
const WEIGHTS = {
  title: 10,
  school: 6,
  field: 5,
  tags: 4,
  supervisor: 4,
  dept: 3,
  summary: 3,
  body: 2,
}

// 未输入关键词时的基础排序：招生中 → 即将截止 → 已截止
// 注意：截止时间仅作为卡片展示字段，不参与默认排序
const STATUS_RANK = { open: 0, soon: 1, closed: 2 }

const MAX_KEYWORD_LENGTH = 30
const SEARCHABLE = /[\u4e00-\u9fa5a-zA-Z0-9]/

export const PAGE_SIZE = { groups: 4, experiences: 3 }

/** 切分关键词：空格、中英文逗号、顿号、斜杠均可作为分隔符 */
export function tokenize(query) {
  return String(query || '')
    .toLowerCase()
    .split(/[\s,，、/\\|]+/)
    .map((t) => t.trim())
    .filter(Boolean)
    .filter((t, i, arr) => arr.indexOf(t) === i)
}

/** 查询条件合法性校验 */
export function validateQuery({ keyword, school, field, status, schools, fields, statuses }) {
  const q = String(keyword || '').trim()

  if (q.length > MAX_KEYWORD_LENGTH) {
    return {
      ok: false,
      message: `关键词过长（${q.length}/${MAX_KEYWORD_LENGTH} 个字符），请缩短后重新检索。`,
    }
  }
  if (q && !SEARCHABLE.test(q)) {
    return {
      ok: false,
      message: '关键词中未包含可识别的文字，请输入中英文或数字，例如「多模态」「清华」。',
    }
  }
  if (school && schools && !schools.includes(school)) {
    return { ok: false, message: `学校筛选值「${school}」无效，请重新选择。` }
  }
  if (field && fields && !fields.includes(field)) {
    return { ok: false, message: `研究方向筛选值「${field}」无效，请重新选择。` }
  }
  if (status && statuses && !statuses.includes(status)) {
    return { ok: false, message: `招生状态筛选值「${status}」无效，请重新选择。` }
  }
  return { ok: true, message: '' }
}

/** 统计 needle 在 hay 中出现的次数 */
function countHits(hay, needle) {
  if (!hay || !needle) return 0
  let hits = 0
  let from = 0
  for (;;) {
    const idx = hay.indexOf(needle, from)
    if (idx === -1) break
    hits += 1
    from = idx + needle.length
  }
  return hits
}

/**
 * 逐字段计算相关度。
 * 规则：所有关键词都必须至少命中一个字段（AND），
 * 同一关键词在多字段命中时累加权重，重复命中给予递减加成。
 */
function scoreFields(fields, tokens) {
  if (!tokens.length) return 0
  let total = 0
  for (const token of tokens) {
    let tokenScore = 0
    for (const [key, text] of fields) {
      if (!text) continue
      const hits = countHits(String(text).toLowerCase(), token)
      if (hits > 0) {
        tokenScore += WEIGHTS[key] * (1 + Math.min(hits - 1, 2) * 0.2)
      }
    }
    if (tokenScore === 0) return 0
    total += tokenScore
  }
  return Math.round(total * 10) / 10
}

function groupFields(g) {
  return [
    ['title', g.group],
    ['school', `${g.school} ${g.schoolShort || ''}`],
    ['dept', g.dept],
    ['field', g.field],
    ['tags', `${g.research.join(' ')} ${g.tag || ''}`],
    ['supervisor', `${g.supervisor.name} ${g.supervisor.title} ${g.supervisor.intro}`],
    ['body', `${g.intro} ${g.target.join(' ')} ${g.requirements.join(' ')}`],
  ]
}

function experienceFields(e) {
  return [
    ['title', e.title],
    ['school', `${e.school} ${e.schoolShort || ''}`],
    ['tags', e.tags.join(' ')],
    ['summary', e.summary],
    ['body', e.content.join(' ')],
  ]
}

/** 研究方向筛选：课题组按方向全串匹配，经验按标签与标题匹配 */
function matchField(text, field) {
  if (field === ALL_FIELD) return true
  return String(text).includes(field)
}

/**
 * 检索课题组
 * @returns {{ item: Object, score: number }[]} 按相关度降序
 */
export function searchGroups({ keyword, school = ALL_SCHOOL, field = ALL_FIELD, status = ALL_STATUS }) {
  const tokens = tokenize(keyword)
  const rows = []

  GROUPS.forEach((g, index) => {
    if (school !== ALL_SCHOOL && g.school !== school) return
    if (!matchField(g.field, field)) return
    if (status !== ALL_STATUS && g.status !== status) return

    const score = scoreFields(groupFields(g), tokens)
    // 有关键词时要求命中，无关键词时全部展示
    if (tokens.length && score === 0) return
    rows.push({ item: g, score, index })
  })

  rows.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score
    const ra = STATUS_RANK[a.item.status] ?? 3
    const rb = STATUS_RANK[b.item.status] ?? 3
    if (ra !== rb) return ra - rb
    return a.index - b.index
  })

  return rows.map(({ item, score }) => ({ item, score }))
}

/**
 * 检索保研经验
 * 说明：「通用」经验面向所有学校，因此在指定学校筛选时仍保留
 * @returns {{ item: Object, score: number }[]} 按相关度降序
 */
export function searchExperiences({ keyword, school = ALL_SCHOOL, field = ALL_FIELD }) {
  const tokens = tokenize(keyword)
  const rows = []

  EXPERIENCES.forEach((e, index) => {
    if (school !== ALL_SCHOOL && e.school !== school && e.school !== '通用') return
    if (!matchField(`${e.tags.join(' ')} ${e.title} ${e.summary}`, field)) return

    const score = scoreFields(experienceFields(e), tokens)
    if (tokens.length && score === 0) return
    rows.push({ item: e, score, index })
  })

  rows.sort((a, b) => (b.score !== a.score ? b.score - a.score : a.index - b.index))
  return rows.map(({ item, score }) => ({ item, score }))
}

/** 分页切片 */
export function paginate(rows, page, size) {
  const total = rows.length
  const totalPages = Math.max(1, Math.ceil(total / size))
  const current = Math.min(Math.max(1, page), totalPages)
  const start = (current - 1) * size
  return {
    items: rows.slice(start, start + size),
    total,
    totalPages,
    page: current,
    start,
    end: Math.min(start + size, total),
  }
}

/** 生成页码序列，超过 5 页时以省略号窗口展示 */
export function pageNumbers(page, totalPages) {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, i) => i + 1)
  }
  const set = new Set([1, totalPages, page, page - 1, page + 1])
  const nums = [...set].filter((n) => n >= 1 && n <= totalPages).sort((a, b) => a - b)
  const out = []
  nums.forEach((n, i) => {
    if (i > 0 && n - nums[i - 1] > 1) out.push('...')
    out.push(n)
  })
  return out
}

// Shared theme model. Pure data + validation; imported by the Host plugin and bundled into the Client.

export const TOKEN_GROUPS = [
  { id: 'basic', zh: '基础排版', en: 'Typography', tokens: [
    ['text', '正文', 'Body text'], ['heading', '标题', 'Headings'], ['strong', '加粗', 'Bold'],
    ['emphasis', '斜体', 'Emphasis'], ['del', '删除线', 'Strikethrough'], ['link', '链接', 'Links'],
    ['listMarker', '列表标记', 'List markers'], ['hr', '分割线', 'Horizontal rule'],
  ] },
  { id: 'quote', zh: '引用与行内代码', en: 'Quote & inline code', tokens: [
    ['blockquoteText', '引用文字', 'Quote text'], ['blockquoteBorder', '引用边框', 'Quote border'], ['blockquoteBg', '引用背景', 'Quote background'],
    ['inlineCodeText', '行内代码文字', 'Inline code text'], ['inlineCodeBg', '行内代码背景', 'Inline code background'],
  ] },
  { id: 'code', zh: '代码块', en: 'Code block', tokens: [
    ['codeBg', '代码块背景', 'Code block background'], ['codeText', '代码块文字', 'Code block text'], ['codeBorder', '代码块边框', 'Code block border'],
  ] },
  { id: 'table', zh: '表格', en: 'Table', tokens: [
    ['tableHeaderBg', '表头背景', 'Table header background'], ['tableHeaderText', '表头文字', 'Table header text'],
    ['tableBorder', '表格边框', 'Table border'], ['tableRowAltBg', '斑马纹行背景', 'Alternate row background'],
  ] },
]

export const TOKEN_KEYS = TOKEN_GROUPS.flatMap(group => group.tokens.map(token => token[0]))

export const HEX_COLOR = /^#[0-9a-fA-F]{6}$/

export function isHexColor(value) {
  return typeof value === 'string' && HEX_COLOR.test(value)
}

export function normalizeColor(value) {
  return typeof value === 'string' ? value.trim().toLowerCase() : value
}

export const MODES = ['auto', 'light', 'dark']

function palette(values) {
  const out = {}
  for (const key of TOKEN_KEYS) out[key] = values[key]
  return out
}

export const PRESETS = [
  {
    id: 'paper', name: '纸墨', en: 'Paper', description: '清爽克制的纸面阅读感，日间夜间都耐看。',
    light: palette({ text: '#24292f', heading: '#1a4d8f', strong: '#111827', emphasis: '#57606a', del: '#8c959f', link: '#0969da', listMarker: '#57606a', hr: '#d0d7de', blockquoteText: '#4b5563', blockquoteBorder: '#0969da', blockquoteBg: '#f0f6fc', inlineCodeText: '#cf222e', inlineCodeBg: '#eff1f3', codeBg: '#f6f8fa', codeText: '#24292f', codeBorder: '#d0d7de', tableHeaderBg: '#f0f3f6', tableHeaderText: '#1f2328', tableBorder: '#d0d7de', tableRowAltBg: '#f6f8fa' }),
    dark: palette({ text: '#e6edf3', heading: '#79c0ff', strong: '#ffffff', emphasis: '#c9d1d9', del: '#8b949e', link: '#58a6ff', listMarker: '#8b949e', hr: '#30363d', blockquoteText: '#c9d1d9', blockquoteBorder: '#58a6ff', blockquoteBg: '#161b22', inlineCodeText: '#ff7b72', inlineCodeBg: '#262c36', codeBg: '#161b22', codeText: '#e6edf3', codeBorder: '#30363d', tableHeaderBg: '#1c2128', tableHeaderText: '#f0f6fc', tableBorder: '#30363d', tableRowAltBg: '#161b22' }),
  },
  {
    id: 'midnight', name: '深海夜航', en: 'Midnight Voyage', description: '海蓝与雾白的冷静配色，适合长时间阅读。',
    light: palette({ text: '#1b2a41', heading: '#0f4c81', strong: '#0b1f33', emphasis: '#3d5a73', del: '#8296a8', link: '#0b6bcb', listMarker: '#0f4c81', hr: '#c3d4e3', blockquoteText: '#2b4a63', blockquoteBorder: '#2f80c9', blockquoteBg: '#eaf4fb', inlineCodeText: '#b02a5b', inlineCodeBg: '#e8f1f8', codeBg: '#eef5fb', codeText: '#17324d', codeBorder: '#c3d4e3', tableHeaderBg: '#dcebf7', tableHeaderText: '#0f4c81', tableBorder: '#b9d2e6', tableRowAltBg: '#f2f8fd' }),
    dark: palette({ text: '#d6e4f5', heading: '#6cb6ff', strong: '#ffffff', emphasis: '#9fb8d4', del: '#6b84a0', link: '#4fb3ff', listMarker: '#6cb6ff', hr: '#24384f', blockquoteText: '#b6cbe3', blockquoteBorder: '#3b9eff', blockquoteBg: '#0e1e33', inlineCodeText: '#ff9ec4', inlineCodeBg: '#162b45', codeBg: '#0b1628', codeText: '#d6e4f5', codeBorder: '#223a57', tableHeaderBg: '#13263f', tableHeaderText: '#e8f2ff', tableBorder: '#223a57', tableRowAltBg: '#0e1d32' }),
  },
  {
    id: 'ember', name: '暖阳琥珀', en: 'Amber Sun', description: '像午后旧书页一样的暖棕与琥珀色。',
    light: palette({ text: '#3b2f2a', heading: '#9a4a12', strong: '#2b1d16', emphasis: '#6b5145', del: '#a08b7d', link: '#b45309', listMarker: '#b45309', hr: '#e7d6c3', blockquoteText: '#6b4a36', blockquoteBorder: '#d97706', blockquoteBg: '#fff6e8', inlineCodeText: '#b42318', inlineCodeBg: '#f7eadb', codeBg: '#fbf4ea', codeText: '#3b2f2a', codeBorder: '#ead6bd', tableHeaderBg: '#f6e7d3', tableHeaderText: '#7a3e0f', tableBorder: '#e3cdb2', tableRowAltBg: '#fdf8f1' }),
    dark: palette({ text: '#f1e3d3', heading: '#ffb45e', strong: '#fff7ed', emphasis: '#d9c0a8', del: '#9c8672', link: '#ffa94d', listMarker: '#ffb45e', hr: '#4a3524', blockquoteText: '#e6cfb5', blockquoteBorder: '#ff9f43', blockquoteBg: '#2a1c11', inlineCodeText: '#ff9b8a', inlineCodeBg: '#3a2718', codeBg: '#1f1610', codeText: '#f1e3d3', codeBorder: '#44301f', tableHeaderBg: '#2c1d12', tableHeaderText: '#ffd7a6', tableBorder: '#4a3524', tableRowAltBg: '#261a11' }),
  },
  {
    id: 'forest', name: '林间青苔', en: 'Forest Moss', description: '低饱和的青绿配色，安静而清醒。',
    light: palette({ text: '#23342b', heading: '#1b6b4c', strong: '#10241a', emphasis: '#4a6557', del: '#8aa094', link: '#167a5b', listMarker: '#2e8b65', hr: '#c9dbd0', blockquoteText: '#3f5b4c', blockquoteBorder: '#2e9b70', blockquoteBg: '#eef8f1', inlineCodeText: '#a3422f', inlineCodeBg: '#e6f2ea', codeBg: '#f1f8f3', codeText: '#1f3a2c', codeBorder: '#c5dccd', tableHeaderBg: '#dcefe2', tableHeaderText: '#17573d', tableBorder: '#b8d5c2', tableRowAltBg: '#f4faf6' }),
    dark: palette({ text: '#d7eadf', heading: '#6fdcae', strong: '#f0fff7', emphasis: '#a5c9b5', del: '#6e907d', link: '#4fd1a1', listMarker: '#6fdcae', hr: '#234235', blockquoteText: '#b5d6c3', blockquoteBorder: '#3fbf8f', blockquoteBg: '#0f261d', inlineCodeText: '#ffab91', inlineCodeBg: '#173426', codeBg: '#0b1d16', codeText: '#d7eadf', codeBorder: '#214333', tableHeaderBg: '#123024', tableHeaderText: '#dcf7e8', tableBorder: '#234a38', tableRowAltBg: '#0e241b' }),
  },
  {
    id: 'neon', name: '赛博霓虹', en: 'Cyber Neon', description: '紫与洋红的霓虹撞色，适合演示与夜间模式。',
    light: palette({ text: '#2a2140', heading: '#7c2ae8', strong: '#160d2e', emphasis: '#654b8f', del: '#9b8bb8', link: '#d61f8b', listMarker: '#8b3dff', hr: '#dccdf5', blockquoteText: '#4d3a70', blockquoteBorder: '#a855f7', blockquoteBg: '#f5edff', inlineCodeText: '#c2185b', inlineCodeBg: '#f1e6ff', codeBg: '#f7f2ff', codeText: '#2a1b47', codeBorder: '#d9c7f5', tableHeaderBg: '#ece0ff', tableHeaderText: '#5b21b6', tableBorder: '#d2bdf2', tableRowAltBg: '#faf5ff' }),
    dark: palette({ text: '#e8dcff', heading: '#c084fc', strong: '#ffffff', emphasis: '#bda7e0', del: '#8673a6', link: '#ff6ad5', listMarker: '#f472b6', hr: '#3a2858', blockquoteText: '#d3c1f5', blockquoteBorder: '#c084fc', blockquoteBg: '#1e1333', inlineCodeText: '#5ff2e0', inlineCodeBg: '#2a1b47', codeBg: '#120b24', codeText: '#e8dcff', codeBorder: '#3d2a63', tableHeaderBg: '#21143a', tableHeaderText: '#f0e4ff', tableBorder: '#45306e', tableRowAltBg: '#1a102e' }),
  },
]

export const PRESET_IDS = PRESETS.map(p => p.id)

export function defaultState() {
  return { version: 1, revision: 0, activeId: 'paper', mode: 'auto', mermaidEnabled: true, customThemes: [] }
}

export function getPreset(id) {
  return PRESETS.find(p => p.id === id)
}

export function clonePalette(p) {
  return Object.fromEntries(TOKEN_KEYS.map(key => [key, p[key]]))
}

export function cloneTheme(theme) {
  return { ...theme, light: clonePalette(theme.light), dark: clonePalette(theme.dark) }
}

export function listThemes(state) {
  return [
    ...PRESETS.map(p => ({ id: p.id, name: p.name, en: p.en, description: p.description, builtin: true })),
    ...(state.customThemes || []).map(t => ({ id: t.id, name: t.name, en: t.name, description: '自定义主题', builtin: false })),
  ]
}

export function resolveTheme(state, id = state.activeId) {
  const custom = (state.customThemes || []).find(t => t.id === id)
  if (custom) return { id: custom.id, name: custom.name, en: custom.name, description: '自定义主题', builtin: false, light: custom.light, dark: custom.dark }
  const preset = getPreset(id) || getPreset('paper')
  return { id: preset.id, name: preset.name, en: preset.en, description: preset.description, builtin: true, light: preset.light, dark: preset.dark }
}

export function isKnownThemeId(state, id) {
  return typeof id === 'string' && (PRESET_IDS.includes(id) || (state.customThemes || []).some(t => t.id === id))
}

export function validateColorPatch(patch, label = 'palette') {
  if (patch === undefined || patch === null) return {}
  if (typeof patch !== 'object' || Array.isArray(patch)) throw new Error(`${label} 必须是 { token: "#rrggbb" } 对象`)
  const out = {}
  for (const [key, raw] of Object.entries(patch)) {
    if (!TOKEN_KEYS.includes(key)) throw new Error(`${label}.${key} 不是可识别的颜色项；可用项：${TOKEN_KEYS.join(', ')}`)
    if (raw === undefined) continue
    const value = normalizeColor(raw)
    if (!isHexColor(value)) throw new Error(`${label}.${key} 必须是 #rrggbb 形式的 6 位十六进制颜色，收到 ${JSON.stringify(raw)}`)
    out[key] = value
  }
  return out
}

function sanitizeName(name) {
  if (typeof name !== 'string') throw new Error('主题名称必须是字符串')
  const trimmed = name.trim()
  if (trimmed.length < 1 || trimmed.length > 40) throw new Error('主题名称长度需为 1–40 个字符')
  return trimmed
}

function nextCustomId(state) {
  const used = new Set((state.customThemes || []).map(t => t.id))
  let id
  do { id = `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}` } while (used.has(id))
  return id
}

function bump(state) {
  return { ...state, revision: (Number.isFinite(state.revision) ? state.revision : 0) + 1 }
}

/**
 * Pure state transition. Returns a new state; throws Error with a user-readable message on invalid input.
 * Operations: setActive, setMode, create, update, delete.
 */
export function applyOperation(state, op) {
  if (!op || typeof op !== 'object') throw new Error('无效的操作')
  const customs = Array.isArray(state.customThemes) ? state.customThemes : []
  switch (op.type) {
    case 'setActive': {
      if (!isKnownThemeId(state, op.id)) throw new Error(`主题不存在：${String(op.id)}`)
      if (state.activeId === op.id) return state
      return bump({ ...state, customThemes: customs, activeId: op.id })
    }
    case 'setMode': {
      if (!MODES.includes(op.mode)) throw new Error(`模式必须是 ${MODES.join(' / ')}`)
      if (state.mode === op.mode) return state
      return bump({ ...state, customThemes: customs, mode: op.mode })
    }
    case 'setMermaid': {
      if (typeof op.enabled !== 'boolean') throw new Error('enabled 必须是布尔值')
      if (state.mermaidEnabled !== op.enabled) return bump({ ...state, customThemes: customs, mermaidEnabled: op.enabled })
      return state
    }
    case 'create': {
      if (customs.length >= 30) throw new Error('自定义主题最多保存 30 套，请先删除不用的主题')
      const baseId = op.baseId || state.activeId
      if (!isKnownThemeId(state, baseId)) throw new Error(`作为基础的主题不存在：${String(baseId)}`)
      const base = resolveTheme(state, baseId)
      const lightPatch = validateColorPatch(op.light, 'light')
      const darkPatch = validateColorPatch(op.dark, 'dark')
      const theme = {
        id: nextCustomId(state),
        name: sanitizeName(op.name || `${base.name} · 自定义`),
        light: { ...clonePalette(base.light), ...lightPatch },
        dark: { ...clonePalette(base.dark), ...darkPatch },
        createdAt: new Date().toISOString(),
      }
      const next = { ...state, customThemes: [...customs, theme] }
      if (op.activate !== false) next.activeId = theme.id
      return bump(next)
    }
    case 'update': {
      const index = customs.findIndex(t => t.id === op.id)
      if (index < 0) throw new Error(op.id && PRESET_IDS.includes(op.id) ? '内置预设是只读的；请先复制为自定义主题再修改' : `自定义主题不存在：${String(op.id)}`)
      const current = customs[index]
      const lightPatch = validateColorPatch(op.light, 'light')
      const darkPatch = validateColorPatch(op.dark, 'dark')
      if (Object.keys(lightPatch).length === 0 && Object.keys(darkPatch).length === 0 && op.name === undefined) return state
      const updated = {
        ...current,
        name: op.name === undefined ? current.name : sanitizeName(op.name),
        light: { ...clonePalette(current.light), ...lightPatch },
        dark: { ...clonePalette(current.dark), ...darkPatch },
      }
      const nextCustoms = customs.slice()
      nextCustoms[index] = updated
      return bump({ ...state, customThemes: nextCustoms })
    }
    case 'delete': {
      const index = customs.findIndex(t => t.id === op.id)
      if (index < 0) throw new Error(op.id && PRESET_IDS.includes(op.id) ? '内置预设不能删除' : `自定义主题不存在：${String(op.id)}`)
      const nextCustoms = customs.filter(t => t.id !== op.id)
      return bump({ ...state, customThemes: nextCustoms, activeId: state.activeId === op.id ? 'paper' : state.activeId })
    }
    default:
      throw new Error(`未知操作：${String(op.type)}`)
  }
}

/** Coerce persisted/unknown data into a valid state, dropping malformed entries. */
export function sanitizeState(raw) {
  const state = defaultState()
  if (!raw || typeof raw !== 'object') return state
  state.revision = Number.isFinite(raw.revision) && raw.revision >= 0 ? Math.floor(raw.revision) : 0
  state.mode = MODES.includes(raw.mode) ? raw.mode : 'auto'
  state.mermaidEnabled = raw.mermaidEnabled !== false
  const customs = []
  if (Array.isArray(raw.customThemes)) {
    for (const item of raw.customThemes.slice(0, 30)) {
      if (!item || typeof item !== 'object' || typeof item.id !== 'string' || !item.id.startsWith('custom-')) continue
      if (customs.some(t => t.id === item.id)) continue
      const name = typeof item.name === 'string' && item.name.trim() ? item.name.trim().slice(0, 40) : '自定义主题'
      const paletteOrPaper = (value) => {
        const base = getPreset('paper')
        const out = {}
        for (const key of TOKEN_KEYS) out[key] = value && isHexColor(normalizeColor(value[key])) ? normalizeColor(value[key]) : base.light[key]
        return out
      }
      customs.push({ id: item.id, name, light: paletteOrPaper(item.light), dark: paletteOrPaper(item.dark), createdAt: typeof item.createdAt === 'string' ? item.createdAt : undefined })
    }
  }
  state.customThemes = customs
  state.activeId = isKnownThemeId(state, raw.activeId) ? raw.activeId : 'paper'
  return state
}

export function tokenLabel(key, lang = 'zh') {
  for (const group of TOKEN_GROUPS) for (const token of group.tokens) if (token[0] === key) return lang === 'en' ? token[2] : token[1]
  return key
}

import { promises as fs } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import {
  MODES, PRESET_IDS, PRESETS, TOKEN_GROUPS, TOKEN_KEYS, applyOperation, defaultState,
  resolveTheme, sanitizeState, tokenLabel,
} from '../shared/theme.mjs'

export const name = 'markdown-studio'
export const inject = ['tools']

// Compile the small author-facing parameter spec into the JSON Schema subset
// the tool registry accepts. Keeping the definition plain lets the plugin run
// without resolving any DSH-internal package from the linked workspace folder.
function toJsonSchema(spec) {
  const node = { type: spec.type }
  if (spec.description) node.description = spec.description
  if (spec.enum) node.enum = spec.enum
  if (spec.type === 'object') {
    node.properties = {}
    const required = []
    for (const [key, value] of Object.entries(spec.properties || {})) {
      node.properties[key] = toJsonSchema(value)
      if (value.required === true) required.push(key)
    }
    if (required.length > 0) node.required = required
    if (typeof spec.additionalProperties === 'boolean') node.additionalProperties = spec.additionalProperties
  }
  return node
}

function defineTool(options) {
  const properties = {}
  const required = []
  for (const [key, value] of Object.entries(options.parameters || {})) {
    properties[key] = toJsonSchema(value)
    if (value.required === true) required.push(key)
  }
  const parameters = { type: 'object', properties }
  if (required.length > 0) parameters.required = required
  return { ...options, parameters }
}

const API_PATH = '/api/markdown-studio/state'
const MAX_BODY = 256 * 1024

function dataDir() {
  const home = process.env.DSH_HOME && process.env.DSH_HOME.trim() ? process.env.DSH_HOME.trim() : join(homedir(), '.dsh')
  return join(home, 'markdown-studio')
}

function json(res, status, value) {
  const body = JSON.stringify(value)
  res.statusCode = status
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.setHeader('cache-control', 'no-store')
  res.setHeader('content-length', Buffer.byteLength(body))
  res.end(body)
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    req.on('data', chunk => {
      size += chunk.length
      if (size > MAX_BODY) {
        reject(Object.assign(new Error('请求体过大'), { statusCode: 413 }))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

/** Durable global theme store shared by the HTTP API and the AI color tools. */
export function createStore(file = join(dataDir(), 'theme.json')) {
  let state = null
  let queue = Promise.resolve()
  let loading = null

  async function load() {
    if (state) return state
    if (!loading) loading = (async () => {
      try {
        const raw = await fs.readFile(file, 'utf8')
        state = sanitizeState(JSON.parse(raw))
      } catch (error) {
        if (error && error.code !== 'ENOENT') console.warn('[markdown-studio] 无法读取主题存储，使用默认主题：', error.message)
        state = defaultState()
      }
      return state
    })()
    return loading
  }

  async function persist(next) {
    await fs.mkdir(dirname(file), { recursive: true })
    const tmp = `${file}.${process.pid}.${Date.now()}.tmp`
    await fs.writeFile(tmp, JSON.stringify(next, null, 2), 'utf8')
    try {
      await fs.rename(tmp, file)
    } catch (error) {
      // Windows may refuse to replace a file that another reader briefly holds open.
      await fs.writeFile(file, JSON.stringify(next, null, 2), 'utf8')
      await fs.rm(tmp, { force: true }).catch(() => {})
    }
  }

  async function read() {
    await queue.catch(() => {})
    return load()
  }

  function mutate(op) {
    const task = queue.catch(() => {}).then(async () => {
      const current = await load()
      const next = applyOperation(current, op)
      if (next !== current) {
        state = next
        try {
          await persist(next)
        } catch (error) {
          state = current
          throw new Error(`主题保存失败：${error.message}`)
        }
      }
      return state
    })
    queue = task.catch(() => {})
    return task
  }

  return { file, read, mutate }
}

function stateSnapshot(state) {
  const theme = resolveTheme(state)
  return {
    revision: state.revision,
    activeId: theme.id,
    mode: state.mode,
    mermaidEnabled: state.mermaidEnabled !== false,
    customThemes: state.customThemes,
    activeTheme: { id: theme.id, name: theme.name, builtin: theme.builtin, light: theme.light, dark: theme.dark },
  }
}

export function apply(ctx) {
  const store = createStore()

  ctx.effect(() => {
    const disposeGet = ctx.tools.register(defineTool({
      name: 'markdown_theme_get',
      description: '读取 DSH 回复 Markdown 主题的当前状态：正在使用的主题、浅色/深色两套配色（#rrggbb）、全部内置预设和可调颜色项。用户要求查看、调整或美化回复的 Markdown 配色时，先调用本工具了解现状，再用 markdown_theme_set 修改。',
      parameters: {},
      output: {
        schema: {},
        render: (_args, value) => [{ type: 'text', text: JSON.stringify(value, null, 2) }],
      },
      execute: async () => {
        const state = await store.read()
        return {
          ...stateSnapshot(state),
          tokenGroups: TOKEN_GROUPS.map(g => ({ id: g.id, label: g.zh, tokens: g.tokens.map(([key, zh, en]) => ({ key, label: zh, en })) })),
          presets: PRESETS.map(p => ({ id: p.id, name: p.name, description: p.description, light: p.light, dark: p.dark })),
          modes: MODES,
        }
      },
    }))

    const paletteProps = Object.fromEntries(TOKEN_KEYS.map(key => [key, { type: 'string', description: `${tokenLabel(key)}，格式 #rrggbb` }]))
    const disposeSet = ctx.tools.register(defineTool({
      name: 'markdown_theme_set',
      description: '修改 DSH 回复的 Markdown 配色（全局生效、实时同步到已打开会话）。只传 preset 会切换到内置预设；只传 mode 会切换明暗模式；只传 themeId 会切换到已有自定义主题；传 light 和/或 dark 颜色补丁会基于当前主题（或同时指定的 preset）创建新的自定义主题并启用。颜色均为 #rrggbb。可以只给 light 或只给 dark，另一套沿用基础主题。',
      parameters: {
        preset: { type: 'string', enum: PRESET_IDS, description: '内置预设 id；若同时传颜色/name，则作为新自定义主题的基础' },
        themeId: { type: 'string', description: '要切换到的已有自定义主题 id（custom-...）' },
        name: { type: 'string', description: '新自定义主题的名称（1–40 字符）；提供 colors 或 name 时创建新主题' },
        mode: { type: 'string', enum: MODES, description: 'auto 跟随 DSH 明暗；light 强制浅色；dark 强制深色' },
        light: { type: 'object', additionalProperties: true, properties: paletteProps, description: '浅色配色补丁，仅需包含要修改的颜色项' },
        dark: { type: 'object', additionalProperties: true, properties: paletteProps, description: '深色配色补丁，仅需包含要修改的颜色项' },
      },
      output: {
        schema: {},
        render: (_args, value) => [{ type: 'text', text: value && typeof value === 'object' && value.message ? value.message : JSON.stringify(value) }],
      },
      execute: async (args) => {
        let state = await store.read()
        const hasLight = args.light && Object.keys(args.light).length > 0
        const hasDark = args.dark && Object.keys(args.dark).length > 0
        const wantsCreate = Boolean(args.name) || hasLight || hasDark
        if (args.themeId && args.preset) throw new Error('themeId 与 preset 不能同时使用')
        if (args.themeId && wantsCreate) throw new Error('themeId 只能用于切换已有主题；要基于它创建请不传 themeId，直接传颜色或 name')
        if (!args.mode && !args.themeId && !args.preset && !wantsCreate) throw new Error('没有要修改的内容：请提供 preset、themeId、mode、name、light 或 dark')

        if (args.mode) state = await store.mutate({ type: 'setMode', mode: args.mode })
        if (args.themeId) state = await store.mutate({ type: 'setActive', id: args.themeId })
        else if (args.preset && !wantsCreate) state = await store.mutate({ type: 'setActive', id: args.preset })
        if (wantsCreate) {
          const baseId = args.preset || state.activeId
          const base = resolveTheme(state, baseId)
          state = await store.mutate({
            type: 'create',
            name: args.name || `${base.name} · AI 调色`,
            baseId,
            light: args.light,
            dark: args.dark,
            activate: true,
          })
        }
        const snapshot = stateSnapshot(state)
        const active = snapshot.activeTheme
        const changed = wantsCreate ? `已创建并启用自定义主题「${active.name}」` : `已更新主题设置，当前使用「${active.name}」`
        return {
          ok: true,
          message: `${changed}（全局生效，revision ${snapshot.revision}）。\n当前配色：\n${JSON.stringify({ id: active.id, mode: snapshot.mode, light: active.light, dark: active.dark }, null, 2)}`,
          revision: snapshot.revision,
          activeId: active.id,
          mode: snapshot.mode,
        }
      },
    }))

    return () => { disposeGet(); disposeSet() }
  })

  ctx.inject(['webServer'], (webCtx) => {
    const route = {
      kind: 'exact',
      path: API_PATH,
      handler: async (req, res) => {
        try {
          if (req.method === 'GET' || req.method === 'HEAD') {
            const state = await store.read()
            return json(res, 200, { ok: true, state: stateSnapshot(state) })
          }
          if (req.method === 'POST') {
            const text = await readBody(req)
            let body
            try { body = JSON.parse(text || '{}') } catch { return json(res, 400, { ok: false, error: '请求体不是合法 JSON' }) }
            const op = body && body.op ? body.op : body
            const state = await store.mutate(op)
            return json(res, 200, { ok: true, state: stateSnapshot(state) })
          }
          res.setHeader('allow', 'GET, POST')
          return json(res, 405, { ok: false, error: 'Method Not Allowed' })
        } catch (error) {
          const status = error && Number.isInteger(error.statusCode) ? error.statusCode : 400
          return json(res, status, { ok: false, error: error instanceof Error ? error.message : String(error) })
        }
      },
    }
    webCtx.effect(() => webCtx.webServer.register(route), 'markdown-studio: theme API')
  })
}

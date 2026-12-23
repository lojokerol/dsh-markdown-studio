import React, { useEffect, useState } from 'react'
import mermaid from 'mermaid'
import { MODES, PRESETS, TOKEN_GROUPS, isHexColor, listThemes, resolveTheme } from '../shared/theme.mjs'
import { buildThemeCss, paletteVars } from './themeCss.js'
import { STATIC_CSS } from './styles.js'

export const name = 'markdown-studio'
export const inject = ['slots', 'theme']

const API = '/api/markdown-studio/state'
const AI_PROMPT = '请调用 markdown_theme_get 查看我当前的回复主题，再调用 markdown_theme_set 帮我调色：整体更温暖柔和，正文用深棕色、标题用琥珀色、链接用橙色，并同时调整浅色和深色两套配色；保留其他颜色项，主题命名为「暖棕手账」。'

/* ------------------------------------------------------------------ */
/* Shared client store: polls the Host so AI tool edits show up live.  */
/* ------------------------------------------------------------------ */
const studio = { state: null, error: '', scheme: 'dark', busy: false, listeners: new Set() }
let inflight = 0

function emit() {
  for (const fn of [...studio.listeners]) {
    try { fn() } catch { /* a dead subscriber must not break the others */ }
  }
}

function useStudio() {
  const [, setTick] = useState(0)
  useEffect(() => {
    const fn = () => setTick(v => v + 1)
    studio.listeners.add(fn)
    return () => { studio.listeners.delete(fn) }
  }, [])
  return studio
}

function startStudio(ctx) {
  let disposed = false
  let abort = null
  let queue = Promise.resolve()
  const old = document.getElementById('dsh-markdown-studio-style')
  if (old) old.remove()
  const staticEl = document.createElement('style')
  staticEl.id = 'dsh-markdown-studio-style'
  staticEl.textContent = STATIC_CSS
  document.head.appendChild(staticEl)
  const dynamicEl = document.createElement('style')
  dynamicEl.id = 'dsh-markdown-studio-theme'
  document.head.appendChild(dynamicEl)

  const readScheme = () => {
    try { return ctx.theme.getTheme().active.colorScheme === 'light' ? 'light' : 'dark' } catch { return 'dark' }
  }
  studio.scheme = readScheme()
  studio.error = ''
  studio.state = null

  const refreshCss = () => {
    if (!studio.state) { dynamicEl.textContent = ''; return }
    const theme = resolveTheme(studio.state)
    const resolved = studio.state.mode === 'auto' ? studio.scheme : studio.state.mode
    dynamicEl.textContent = buildThemeCss(theme[resolved] || theme.dark)
  }

  const accept = (next) => {
    if (!next || typeof next.revision !== 'number') return
    if (!studio.state || next.revision >= studio.state.revision) {
      studio.state = next
      studio.error = ''
      refreshCss()
    }
  }

  const pull = async () => {
    if (disposed) return
    const ctrl = new AbortController()
    abort = ctrl
    try {
      const res = await fetch(API, { signal: ctrl.signal, cache: 'no-store', credentials: 'same-origin' })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.ok) throw new Error(data.error || `HTTP ${res.status}`)
      accept(data.state)
      emit()
    } catch (error) {
      if (disposed || error.name === 'AbortError') return
      studio.error = `无法连接主题服务：${error.message || error}`
      emit()
    }
  }

  const mutate = (op) => {
    inflight += 1
    studio.busy = true
    emit()
    const run = async () => {
      try {
        const res = await fetch(API, {
          method: 'POST', credentials: 'same-origin',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(op),
        })
        const data = await res.json().catch(() => ({}))
        if (!res.ok || !data.ok) throw new Error(data.error || `HTTP ${res.status}`)
        accept(data.state)
        return true
      } catch (error) {
        studio.error = `保存失败：${error.message || error}`
        return false
      } finally {
        inflight -= 1
        studio.busy = inflight > 0
        emit()
      }
    }
    const task = queue.then(run)
    queue = task.catch(() => {})
    return task
  }

  studio.mutate = mutate
  const timer = setInterval(() => { if (document.visibilityState !== 'hidden') pull() }, 1500)
  const onFocus = () => { pull() }
  const onVisible = () => { if (document.visibilityState === 'visible') pull() }
  window.addEventListener('focus', onFocus)
  document.addEventListener('visibilitychange', onVisible)
  let offTheme = null
  try {
    offTheme = ctx.on('theme/change', () => {
      studio.scheme = readScheme()
      refreshCss()
      emit()
    })
  } catch { /* theme/change unavailable: the CSS still follows the initial scheme */ }
  pull()

  return () => {
    disposed = true
    clearInterval(timer)
    if (abort) abort.abort()
    window.removeEventListener('focus', onFocus)
    document.removeEventListener('visibilitychange', onVisible)
    if (typeof offTheme === 'function') offTheme()
    staticEl.remove()
    dynamicEl.remove()
    studio.listeners.clear()
    studio.state = null
    studio.error = ''
  }
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    try {
      const area = document.createElement('textarea')
      area.value = text
      area.style.position = 'fixed'
      area.style.opacity = '0'
      document.body.appendChild(area)
      area.select()
      const ok = document.execCommand('copy')
      area.remove()
      return ok
    } catch { return false }
  }
}

/* ------------------------------------------------------------------ */
/* Mermaid fence layer                                                 */
/* ------------------------------------------------------------------ */
let renderChain = Promise.resolve()
let renderSeq = 0

function mermaidConfig(palette, scheme) {
  return {
    startOnLoad: false,
    securityLevel: 'loose',
    theme: 'base',
    fontFamily: 'inherit',
    themeVariables: {
      darkMode: scheme === 'dark',
      background: palette.codeBg,
      primaryColor: palette.blockquoteBg,
      primaryTextColor: palette.text,
      primaryBorderColor: palette.tableBorder,
      lineColor: palette.emphasis,
      secondaryColor: palette.tableHeaderBg,
      tertiaryColor: palette.tableRowAltBg,
      textColor: palette.text,
      mainBkg: palette.blockquoteBg,
      nodeBorder: palette.link,
      clusterBkg: palette.tableRowAltBg,
      clusterBorder: palette.tableBorder,
      titleColor: palette.heading,
      edgeLabelBackground: palette.codeBg,
      actorBkg: palette.blockquoteBg,
      actorBorder: palette.link,
      actorTextColor: palette.text,
      actorLineColor: palette.tableBorder,
      signalColor: palette.emphasis,
      signalTextColor: palette.text,
      labelBoxBkgColor: palette.tableHeaderBg,
      labelBoxBorderColor: palette.tableBorder,
      labelTextColor: palette.text,
      loopTextColor: palette.text,
      noteBkgColor: palette.blockquoteBg,
      noteTextColor: palette.blockquoteText,
      noteBorderColor: palette.blockquoteBorder,
      sequenceNumberColor: palette.codeBg,
    },
  }
}

function renderDiagram(code, palette, scheme) {
  const id = `dshMsMermaid${++renderSeq}`
  const task = renderChain.then(async () => {
    mermaid.initialize(mermaidConfig(palette, scheme))
    return mermaid.render(id, code)
  })
  renderChain = task.catch(() => {})
  return task.finally(() => {
    try {
      document.getElementById(id)?.remove()
      document.getElementById(`d${id}`)?.remove()
    } catch { /* mermaid cleans up its own scratch nodes in most versions */ }
  })
}

function formatDiagramError(error) {
  const raw = error && (error.message || error.str || error.toString()) ? String(error.message || error.str || error) : '未知错误'
  const text = raw.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
  return text.length > 420 ? `${text.slice(0, 420)}…` : text
}

function MermaidBlock({ code, scheme, palette, children }) {
  const [view, setView] = useState('diagram')
  const [result, setResult] = useState({ status: 'loading', svg: '', error: '' })
  const [copied, setCopied] = useState(false)
  const paletteKey = JSON.stringify(palette)

  useEffect(() => {
    if (view !== 'diagram') return undefined
    let cancelled = false
    setResult({ status: 'loading', svg: '', error: '' })
    renderDiagram(code, palette, scheme).then(({ svg }) => {
      if (cancelled) return
      if (svg) setResult({ status: 'ready', svg, error: '' })
      else setResult({ status: 'error', svg: '', error: '渲染器没有返回 SVG' })
    }).catch((error) => {
      if (!cancelled) setResult({ status: 'error', svg: '', error: formatDiagramError(error) })
    })
    return () => { cancelled = true }
  }, [code, scheme, paletteKey, view])

  const onCopy = async () => {
    const ok = await copyText(code)
    if (ok) {
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    }
  }

  const style = {
    '--ms-mermaid-bg': palette.codeBg,
    '--ms-mermaid-border': palette.codeBorder,
    '--ms-mermaid-fg': palette.codeText,
  }

  return (
    <div className="dsh-ms-mermaid" style={style} data-view={view}>
      <div className="dsh-ms-mermaid-bar">
        <span className="dsh-ms-mermaid-badge"><span className="dsh-ms-mermaid-dot" />Mermaid 图表</span>
        <div className="dsh-ms-mermaid-actions">
          <button type="button" className="dsh-ms-mermaid-btn" onClick={() => setView(v => (v === 'diagram' ? 'source' : 'diagram'))}>
            {view === 'diagram' ? '查看源码' : '查看图表'}
          </button>
          <button type="button" className="dsh-ms-mermaid-btn" onClick={onCopy}>{copied ? '已复制' : '复制源码'}</button>
        </div>
      </div>
      {view === 'source' ? children : result.status === 'error' ? (
        <>
          <div className="dsh-ms-mermaid-error">图表渲染失败：{result.error}</div>
          <div className="dsh-ms-mermaid-fallback">
            <div className="dsh-ms-mermaid-fallback-note">已回退显示源码，可修正 Mermaid 语法后重试。</div>
            {children}
          </div>
        </>
      ) : result.status === 'ready' ? (
        <div className="dsh-ms-mermaid-canvas" dangerouslySetInnerHTML={{ __html: result.svg }} />
      ) : (
        <div className="dsh-ms-mermaid-loading"><span className="dsh-ms-mermaid-spinner" />正在渲染图表…</div>
      )}
    </div>
  )
}

function MermaidFenceLayer({ code, streaming, children }) {
  const s = useStudio()
  if (streaming || !s.state || s.state.mermaidEnabled === false) return children ?? null
  const theme = resolveTheme(s.state)
  const resolved = s.state.mode === 'auto' ? s.scheme : s.state.mode
  const palette = theme[resolved] || theme.dark
  return <MermaidBlock code={String(code ?? '')} scheme={resolved} palette={palette}>{children}</MermaidBlock>
}

/* ------------------------------------------------------------------ */
/* Sidebar entry + main panel                                          */
/* ------------------------------------------------------------------ */
function StudioIcon({ size = 18 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l1.7 4L18 8.7l-4.3 1.7L12 14.5l-1.7-4.1L6 8.7 10.3 7 12 3z" />
      <path d="M18.8 14.4l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9.9-2.1z" />
      <path d="M5.4 13.6l.7 1.7 1.7.7-1.7.7-.7 1.7-.7-1.7-1.7-.7 1.7-.7.7-1.7z" />
    </svg>
  )
}

function HexInput({ value, onCommit }) {
  const [draft, setDraft] = useState(value)
  useEffect(() => { setDraft(value) }, [value])
  const valid = isHexColor(draft)
  const commit = () => {
    if (!valid) { setDraft(value); return }
    const norm = draft.toLowerCase()
    if (norm !== value) onCommit(norm)
  }
  return (
    <input
      className="dsh-ms-input dsh-ms-input-hex" data-invalid={!valid} value={draft} maxLength={7} spellCheck={false}
      aria-label="十六进制颜色值" onChange={e => setDraft(e.target.value)} onBlur={commit}
      onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur(); else if (e.key === 'Escape') { setDraft(value); e.currentTarget.blur() } }}
    />
  )
}

function NameEditor({ theme }) {
  const [draft, setDraft] = useState(theme.name)
  useEffect(() => { setDraft(theme.name) }, [theme.id, theme.name])
  const commit = () => {
    const value = draft.trim()
    if (!value) { setDraft(theme.name); return }
    if (value !== theme.name) studio.mutate({ type: 'update', id: theme.id, name: value })
  }
  return (
    <input
      className="dsh-ms-input" value={draft} maxLength={40} aria-label="自定义主题名称" placeholder="主题名称"
      onChange={e => setDraft(e.target.value)} onBlur={commit}
      onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur(); else if (e.key === 'Escape') { setDraft(theme.name); e.currentTarget.blur() } }}
    />
  )
}

function Preview({ palette, tab }) {
  return (
    <div className="dsh-ms-preview" data-tab={tab} style={paletteVars(palette)}>
      <h3>Markdown 主题预览</h3>
      <p>这是一段<strong>加粗强调</strong>、<em>斜体补充</em>与<del>已删除内容</del>，还有 <a href="#" onClick={e => e.preventDefault()}>可点击的链接</a> 和 <code className="ms-pv-inline">inlineCode()</code>。</p>
      <blockquote><p>引用块：好的排版让复杂内容更容易被读懂。</p></blockquote>
      <ul><li>列表标记颜色可单独调整</li><li>支持任务清单与多级列表</li></ul>
      <pre><code>{'function renderReply(theme) {\n  return `hello, ${theme.name}`\n}'}</code></pre>
      <table>
        <thead><tr><th>元素</th><th>对应颜色项</th></tr></thead>
        <tbody>
          <tr><td>标题</td><td>heading</td></tr>
          <tr><td>链接</td><td>link</td></tr>
          <tr><td>表头</td><td>tableHeaderBg</td></tr>
        </tbody>
      </table>
      <hr />
      <p style={{ marginBottom: 0 }}>正文颜色、代码块文字与表格斑马纹都会在这里实时预览。</p>
    </div>
  )
}

function StudioPanel() {
  const s = useStudio()
  const [editTab, setEditTab] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [copiedPrompt, setCopiedPrompt] = useState(false)
  const activeId = s.state ? s.state.activeId : null
  useEffect(() => { setConfirmDelete(false) }, [activeId])

  if (!s.state) {
    return (
      <div className="dsh-ms-panel">
        <div className="dsh-ms-inner">
          <div className="dsh-ms-hero">
            <div>
              <div className="dsh-ms-kicker">MARKDOWN STUDIO</div>
              <h1>回复主题与图表</h1>
              <p>{s.error || '正在连接主题服务…'}</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const state = s.state
  const active = state.activeTheme
  const tab = editTab || (s.scheme === 'dark' ? 'dark' : 'light')
  const palette = active[tab]
  const themes = listThemes(state)
  const mermaidOn = state.mermaidEnabled !== false
  const modeLabels = { auto: '跟随 DSH', light: '浅色', dark: '深色' }

  const commitColor = (which, key, value) => {
    const current = studio.state
    if (!current) return
    const theme = current.activeTheme
    const patch = { [key]: value }
    if (theme.builtin) {
      studio.mutate({
        type: 'create', name: `${theme.name.slice(0, 32)} · 自定义`, baseId: theme.id,
        light: which === 'light' ? patch : undefined, dark: which === 'dark' ? patch : undefined, activate: true,
      })
    } else {
      studio.mutate({ type: 'update', id: theme.id, light: which === 'light' ? patch : undefined, dark: which === 'dark' ? patch : undefined })
    }
  }

  const duplicate = () => {
    const theme = studio.state.activeTheme
    studio.mutate({
      type: 'create',
      name: theme.builtin ? `${theme.name.slice(0, 32)} · 自定义` : `${theme.name.slice(0, 34)} 副本`,
      baseId: theme.id, activate: true,
    })
  }

  const remove = () => {
    if (!confirmDelete) { setConfirmDelete(true); return }
    setConfirmDelete(false)
    studio.mutate({ type: 'delete', id: active.id })
  }

  const copyPrompt = async () => {
    const ok = await copyText(AI_PROMPT)
    if (ok) { setCopiedPrompt(true); setTimeout(() => setCopiedPrompt(false), 1800) }
  }

  return (
    <div className="dsh-ms-panel">
      <div className="dsh-ms-inner">
        <div className="dsh-ms-hero">
          <div>
            <div className="dsh-ms-kicker">MARKDOWN STUDIO</div>
            <h1>回复主题与图表</h1>
            <p>自定义回复正文的 Markdown 配色，并让 Mermaid 图表在定稿后自动渲染。主题全局生效，AI 调色会实时同步到已打开的会话。</p>
          </div>
          <div className="dsh-ms-status" title={`当前 DSH 明暗：${s.scheme === 'dark' ? '深色' : '浅色'}`}>
            <span className="dsh-ms-status-dot" />全局生效 · 实时同步<span style={{ opacity: 0.6 }}>rev {state.revision}</span>
          </div>
        </div>
        {s.error ? <div className="dsh-ms-error-banner" role="alert">{s.error}</div> : null}

        <div className="dsh-ms-grid">
          <div>
            <section className="dsh-ms-card">
              <div className="dsh-ms-card-title">主题预设<small>{themes.length} 套可选</small></div>
              <div className="dsh-ms-theme-list">
                {themes.map(item => {
                  const theme = resolveTheme(state, item.id)
                  const selected = state.activeId === theme.id
                  return (
                    <button type="button" key={theme.id} className="dsh-ms-theme" data-active={selected} onClick={() => { if (!selected) studio.mutate({ type: 'setActive', id: theme.id }) }}>
                      <span className="dsh-ms-swatches">
                        {[theme.light.heading, theme.light.link, theme.light.inlineCodeText, theme.light.codeBg].map((color, index) => (
                          <span key={index} className="dsh-ms-swatch" style={{ background: color }} />
                        ))}
                      </span>
                      <span className="dsh-ms-theme-meta">
                        <span className="dsh-ms-theme-name">{theme.name}{item.builtin ? <span className="dsh-ms-tag">预设</span> : <span className="dsh-ms-tag dsh-ms-tag-accent">自定义</span>}</span>
                        <span className="dsh-ms-theme-desc">{theme.description}</span>
                      </span>
                      {selected ? <span className="dsh-ms-check" aria-label="当前使用">✓</span> : null}
                    </button>
                  )
                })}
              </div>
            </section>

            <section className="dsh-ms-card">
              <div className="dsh-ms-card-title">明暗模式<small>实际回复使用</small></div>
              <div className="dsh-ms-seg" role="group" aria-label="明暗模式">
                {MODES.map(mode => (
                  <button type="button" key={mode} data-active={state.mode === mode} onClick={() => { if (state.mode !== mode) studio.mutate({ type: 'setMode', mode }) }}>{modeLabels[mode]}</button>
                ))}
              </div>
              <div className="dsh-ms-hint">
                跟随 DSH：随应用主题自动切换两套配色。当前实际使用「{modeLabels[state.mode]}」→ {state.mode === 'auto' ? (s.scheme === 'dark' ? '深色' : '浅色') : state.mode === 'dark' ? '深色' : '浅色'}配色。
              </div>
            </section>

            <section className="dsh-ms-card dsh-ms-ai">
              <div className="dsh-ms-card-title">AI 调色<span className="dsh-ms-ai-badge">✦ 对话即调色</span></div>
              <p>不用自己逐项取色：直接告诉 AI 你想要的感觉，它会调用 <code>markdown_theme_get</code> 读取当前配色，再用 <code>markdown_theme_set</code> 修改并全局生效。</p>
              <div className="dsh-ms-ai-example">“把回复调成温暖的手账风：正文深棕、标题琥珀、链接橙色，浅色深色都改，叫它暖棕手账。”</div>
              <button type="button" className="dsh-ms-btn dsh-ms-btn-primary dsh-ms-btn-block" onClick={copyPrompt}>{copiedPrompt ? '已复制，去对话里粘贴给 AI' : '复制 AI 调色示例指令'}</button>
            </section>

            <section className="dsh-ms-card">
              <div className="dsh-ms-switch-row">
                <div>
                  <b>Mermaid 图表渲染</b>
                  <span>流式输出时显示源码，定稿后自动渲染；失败回退源码，可随时切回源码或复制。</span>
                </div>
                <button type="button" className="dsh-ms-switch" data-on={mermaidOn} aria-label="开关 Mermaid 图表渲染" aria-pressed={mermaidOn} onClick={() => studio.mutate({ type: 'setMermaid', enabled: !mermaidOn })} />
              </div>
            </section>
          </div>

          <div>
            <section className="dsh-ms-card">
              <div className="dsh-ms-preview-shell">
                <div className="dsh-ms-preview-label"><span className="dsh-ms-preview-dot" />实时预览 · {tab === 'light' ? '浅色配色' : '深色配色'}</div>
                <div className="dsh-ms-hint" style={{ marginTop: 0 }}>预览底色仅为示意，实际回复保留 DSH 背景</div>
              </div>
              <Preview palette={palette} tab={tab} />
            </section>

            <section className="dsh-ms-card">
              <div className="dsh-ms-editor-head">
                <div>
                  <div className="dsh-ms-active-name">{active.name}{active.builtin ? <span className="dsh-ms-tag">内置预设</span> : <span className="dsh-ms-tag dsh-ms-tag-accent">自定义</span>}</div>
                </div>
                <div className="dsh-ms-seg" role="group" aria-label="编辑哪一套配色">
                  <button type="button" data-active={tab === 'light'} onClick={() => setEditTab('light')}>浅色配色</button>
                  <button type="button" data-active={tab === 'dark'} onClick={() => setEditTab('dark')}>深色配色</button>
                </div>
              </div>
              {active.builtin ? (
                <div className="dsh-ms-hint" style={{ marginTop: 0, marginBottom: 4 }}>内置预设只读。修改任意颜色会自动复制为自定义主题，原预设保持不变。</div>
              ) : (
                <div className="dsh-ms-name-row">
                  <NameEditor key={active.id} theme={active} />
                  <button type="button" className="dsh-ms-btn" onClick={duplicate}>复制副本</button>
                </div>
              )}
              {TOKEN_GROUPS.map(group => (
                <div key={group.id}>
                  <div className="dsh-ms-group-title">{group.zh}</div>
                  {group.tokens.map(([key, zh]) => (
                    <div className="dsh-ms-row" key={key}>
                      <label className="dsh-ms-row-label" htmlFor={`ms-color-${tab}-${key}`}>{zh}</label>
                      <input id={`ms-color-${tab}-${key}`} className="dsh-ms-color" type="color" value={palette[key]} aria-label={`${zh}取色器`} onChange={e => commitColor(tab, key, e.target.value.toLowerCase())} />
                      <HexInput value={palette[key]} onCommit={value => commitColor(tab, key, value)} />
                    </div>
                  ))}
                </div>
              ))}
              {!active.builtin ? (
                <div className="dsh-ms-custom-actions">
                  <button type="button" className="dsh-ms-btn dsh-ms-btn-danger" onClick={remove}>{confirmDelete ? '再次点击确认删除' : '删除这个自定义主题'}</button>
                </div>
              ) : null}
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Plugin entry                                                        */
/* ------------------------------------------------------------------ */
export function apply(ctx) {
  ctx.effect(() => startStudio(ctx), 'markdown-studio: theme store')
  for (const key of ['mermaid', 'mmd']) {
    ctx.slots.inject('conversation.chat.markdown.fence', () => ctx.slots.register({
      name: 'conversation.chat.markdown.fence',
      key,
      id: `dsh-markdown-studio/fence/${key}`,
    }, MermaidFenceLayer))
  }
  ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
    name: 'sidebar.panellist',
    id: 'markdown-studio',
    order: 32,
    label: () => '回复主题',
  }, StudioIcon))
  ctx.slots.inject('main', () => ctx.slots.register({
    name: 'main',
    key: 'markdown-studio',
  }, StudioPanel))
}

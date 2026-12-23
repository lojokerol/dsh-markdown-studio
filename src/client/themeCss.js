// Builds the scoped stylesheet for assistant reply Markdown only.
// Reasoning uses MarkdownText with data-markdown-variant="compact"; those nodes (and everything inside them) are excluded.
const S = '[data-chat-flow-kind="assistant-step"]'
const X = ':not([data-markdown-variant="compact"] *)'

export function buildThemeCss(p) {
  const r = []
  const add = (selector, body) => r.push(`${selector}{${body}}`)

  // Base typography
  add(`${S} p${X}, ${S} li${X}, ${S} td${X}`, `color:${p.text} !important;`)
  add(`${S} h1${X}, ${S} h2${X}, ${S} h3${X}, ${S} h4${X}, ${S} h5${X}, ${S} h6${X}`, `color:${p.heading} !important;`)
  add(`${S} strong${X}, ${S} b${X}`, `color:${p.strong} !important;`)
  add(`${S} em${X}, ${S} i${X}`, `color:${p.emphasis} !important;`)
  add(`${S} del${X}, ${S} s${X}`, `color:${p.del} !important;`)
  add(`${S} a${X}`, `color:${p.link} !important; text-decoration-color:${p.link} !important;`)
  add(`${S} ul > li${X}::marker, ${S} ol > li${X}::marker`, `color:${p.listMarker} !important;`)
  add(`${S} input[type="checkbox"]${X}`, `accent-color:${p.listMarker} !important;`)
  add(`${S} hr${X}`, `border-color:${p.hr} !important; background-color:${p.hr} !important; color:${p.hr} !important;`)

  // Blockquote
  add(`${S} blockquote${X}`, `background-color:${p.blockquoteBg} !important; border-left-color:${p.blockquoteBorder} !important; color:${p.blockquoteText} !important;`)
  add(`${S} blockquote p${X}, ${S} blockquote li${X}`, `color:${p.blockquoteText} !important;`)

  // Inline code (never inside a <pre>)
  add(`${S} code${X}:not(pre > code), ${S} kbd${X}`, `background-color:${p.inlineCodeBg} !important; color:${p.inlineCodeText} !important; border-color:${p.codeBorder} !important;`)

  // Fenced code blocks. Shiki colors live on inline styles, so the chosen text color is enforced with !important.
  add(`${S} .md-code-block${X}`, `background-color:${p.codeBg} !important; border-color:${p.codeBorder} !important; color:${p.codeText} !important;`)
  add(`${S} .md-code-block${X} [data-code-block-banner]`, `color:${p.codeText} !important;`)
  add(`${S} .md-code-block${X} pre, ${S} .md-code-block${X} code, ${S} .md-code-block${X} pre span`, `color:${p.codeText} !important; background-color:transparent !important;`)
  add(`${S} .md-code-block${X} pre`, `background-color:${p.codeBg} !important;`)

  // Tables
  add(`${S} table${X}`, `border-color:${p.tableBorder} !important;`)
  add(`${S} th${X}, ${S} td${X}`, `border-color:${p.tableBorder} !important;`)
  add(`${S} thead th${X}`, `background-color:${p.tableHeaderBg} !important; color:${p.tableHeaderText} !important;`)
  add(`${S} thead th strong${X}, ${S} thead th em${X}, ${S} thead th a${X}`, `color:inherit !important;`)
  add(`${S} tbody tr:nth-child(even) > td${X}`, `background-color:${p.tableRowAltBg} !important;`)
  add(`${S} tbody tr:nth-child(odd) > td${X}`, `background-color:transparent !important;`)
  add(`${S} tr${X}`, `border-color:${p.tableBorder} !important;`)

  return r.join('\n')
}

export function paletteVars(p) {
  const out = {}
  for (const [key, value] of Object.entries(p)) out[`--ms-p-${key}`] = value
  return out
}

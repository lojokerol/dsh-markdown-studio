# dsh-markdown-studio · 回复主题与图表

DSH 客户端显示增强插件：给**助手最终回复的 Markdown 正文**换配色，并把 `mermaid` 代码块在消息定稿后渲染成图表。不改模型输出、会话日志、复制内容或导出内容，不动推理过程。

- 当前版本：`0.1.0`
- 已验证宿主：DSH `0.3.0-rc.4`（Windows Desktop / web 客户端）
- 运行时依赖：无（Mermaid `11.12.0` 已打包进 `lib/client.js`，不访问 CDN）

## 使用

安装并启用后，左侧栏「新会话」下方出现 **回复主题** 入口。

### 主题配色

- **5 套内置预设**：纸墨、深海夜航、暖阳琥珀、林间青苔、赛博霓虹；每套含浅色 / 深色两套配色。
- **明暗模式**：跟随 DSH（默认）、浅色、深色。只影响回复正文，不切换 DSH 整体主题。
- **20 个可调颜色项**：正文、标题、加粗、斜体、删除线、链接、列表标记、分割线、引用文字 / 边框 / 背景、行内代码文字 / 背景、代码块背景 / 文字 / 边框、表头背景 / 文字、表格边框、斑马纹行背景。全部为 `#rrggbb`。
- **自定义主题**：内置预设只读；修改任意颜色会自动复制成自定义主题，可改名、复制副本、两步确认删除。
- **AI 调色**：在对话里直接描述想要的感觉即可。模型会调用两个宿主工具：
  - `markdown_theme_get`：读取当前主题、预设、颜色项清单。
  - `markdown_theme_set`：切换预设 / 模式 / 已有自定义主题，或传 `light` / `dark` 颜色补丁新建并启用自定义主题。
- 全局生效、实时同步到已打开会话；状态保存在 `~/.dsh/markdown-studio/theme.json`（遵循 `DSH_HOME`）。

### Mermaid 图表

- 支持 ```` ```mermaid ```` 围栏内的 Mermaid 图（flowchart、sequenceDiagram、classDiagram、stateDiagram、erDiagram、gantt、pie、mindmap、gitGraph 等，取决于 Mermaid 11.12 支持范围）。
- **流式输出时显示源码，消息定稿后自动渲染**。
- 卡片工具栏：**查看源码 / 查看图表** 切换、**复制源码**。
- 渲染失败时显示错误摘要并回退到原始代码块。
- 图表配色跟随当前回复主题与明暗模式。
- 设置面板底部有「Mermaid 图表渲染」总开关。
- Mermaid 以 `securityLevel: 'loose'` 运行（按用户要求，允许图内 HTML 标签与交互）；只渲染你信任来源的图表。

## 架构

| 文件 | 作用 |
| --- | --- |
| `src/shared/theme.mjs` | 预设、20 个 token、校验与状态机（纯函数） |
| `src/host/index.mjs` | 主题存储、`/api/markdown-studio/state` 路由、`markdown_theme_get/set` 工具注册 |
| `src/client/index.jsx` | 侧栏入口、主面板、`conversation.chat.markdown.fence` 的 `mermaid` 渲染层 |
| `src/client/themeCss.js` | 只在助手回复正文作用域内注入 CSS 变量，不覆盖全局 `--dsw-*` token |
| `src/client/styles.js` | 插件面板与 Mermaid 卡片样式（`dsh-ms-` 前缀） |
| `scripts/build.mjs` | esbuild 打包 host 与 client 到 `lib/` |
| `scripts/check.mjs` | 构建产物存在性与基础静态检查 |
| `.probe/check-host-tools.mjs` | 宿主工具集成探针（临时 `DSH_HOME`，不碰真实主题） |

客户端通过 `dsh.client` 由 DSH 加载预打包的 `lib/client.js`；修改源码后需 `npm run build` 并刷新页面。

## 开发

```powershell
npm install
npm run build
npm run check
node .probe/check-host-tools.mjs
```

本地安装（在 DSH 中调用 `plugin_manager`）：

```json
{ "action": "install_bundle", "target": "C:\\Users\\Administrator\\Documents\\deepseek-harness\\default-workspace\\dsh-markdown-studio" }
```

## 已知边界

- 仅增强助手**最终回复正文**：用户气泡、推理过程、工具输出、输入框、侧栏保持原样。
- 代码块内的语法高亮 token 仍由宿主 Shiki 决定；本插件只控制代码块背景、文字基色、边框。
- 仅实现 Mermaid，不含 PlantUML / Graphviz / Vega-Lite / ECharts。
- 未实现图表导出 PNG/SVG、全屏放大、缩放平移（不在首版范围）。
- 模型仍可输出原生 Mermaid 图内自定义样式，可能与主题配色不一致。
- 插件停用后回复恢复宿主默认样式；已保存的主题状态文件保留，重新启用即恢复。卸载后如需彻底清理可手动删除 `~/.dsh/markdown-studio/theme.json`。

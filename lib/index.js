// src/host/index.mjs
import { promises as fs } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";

// src/shared/theme.mjs
var TOKEN_GROUPS = [
  { id: "basic", zh: "\u57FA\u7840\u6392\u7248", en: "Typography", tokens: [
    ["text", "\u6B63\u6587", "Body text"],
    ["heading", "\u6807\u9898", "Headings"],
    ["strong", "\u52A0\u7C97", "Bold"],
    ["emphasis", "\u659C\u4F53", "Emphasis"],
    ["del", "\u5220\u9664\u7EBF", "Strikethrough"],
    ["link", "\u94FE\u63A5", "Links"],
    ["listMarker", "\u5217\u8868\u6807\u8BB0", "List markers"],
    ["hr", "\u5206\u5272\u7EBF", "Horizontal rule"]
  ] },
  { id: "quote", zh: "\u5F15\u7528\u4E0E\u884C\u5185\u4EE3\u7801", en: "Quote & inline code", tokens: [
    ["blockquoteText", "\u5F15\u7528\u6587\u5B57", "Quote text"],
    ["blockquoteBorder", "\u5F15\u7528\u8FB9\u6846", "Quote border"],
    ["blockquoteBg", "\u5F15\u7528\u80CC\u666F", "Quote background"],
    ["inlineCodeText", "\u884C\u5185\u4EE3\u7801\u6587\u5B57", "Inline code text"],
    ["inlineCodeBg", "\u884C\u5185\u4EE3\u7801\u80CC\u666F", "Inline code background"]
  ] },
  { id: "code", zh: "\u4EE3\u7801\u5757", en: "Code block", tokens: [
    ["codeBg", "\u4EE3\u7801\u5757\u80CC\u666F", "Code block background"],
    ["codeText", "\u4EE3\u7801\u5757\u6587\u5B57", "Code block text"],
    ["codeBorder", "\u4EE3\u7801\u5757\u8FB9\u6846", "Code block border"]
  ] },
  { id: "table", zh: "\u8868\u683C", en: "Table", tokens: [
    ["tableHeaderBg", "\u8868\u5934\u80CC\u666F", "Table header background"],
    ["tableHeaderText", "\u8868\u5934\u6587\u5B57", "Table header text"],
    ["tableBorder", "\u8868\u683C\u8FB9\u6846", "Table border"],
    ["tableRowAltBg", "\u6591\u9A6C\u7EB9\u884C\u80CC\u666F", "Alternate row background"]
  ] }
];
var TOKEN_KEYS = TOKEN_GROUPS.flatMap((group) => group.tokens.map((token) => token[0]));
var HEX_COLOR = /^#[0-9a-fA-F]{6}$/;
function isHexColor(value) {
  return typeof value === "string" && HEX_COLOR.test(value);
}
function normalizeColor(value) {
  return typeof value === "string" ? value.trim().toLowerCase() : value;
}
var MODES = ["auto", "light", "dark"];
function palette(values) {
  const out = {};
  for (const key of TOKEN_KEYS) out[key] = values[key];
  return out;
}
var PRESETS = [
  {
    id: "paper",
    name: "\u7EB8\u58A8",
    en: "Paper",
    description: "\u6E05\u723D\u514B\u5236\u7684\u7EB8\u9762\u9605\u8BFB\u611F\uFF0C\u65E5\u95F4\u591C\u95F4\u90FD\u8010\u770B\u3002",
    light: palette({ text: "#24292f", heading: "#1a4d8f", strong: "#111827", emphasis: "#57606a", del: "#8c959f", link: "#0969da", listMarker: "#57606a", hr: "#d0d7de", blockquoteText: "#4b5563", blockquoteBorder: "#0969da", blockquoteBg: "#f0f6fc", inlineCodeText: "#cf222e", inlineCodeBg: "#eff1f3", codeBg: "#f6f8fa", codeText: "#24292f", codeBorder: "#d0d7de", tableHeaderBg: "#f0f3f6", tableHeaderText: "#1f2328", tableBorder: "#d0d7de", tableRowAltBg: "#f6f8fa" }),
    dark: palette({ text: "#e6edf3", heading: "#79c0ff", strong: "#ffffff", emphasis: "#c9d1d9", del: "#8b949e", link: "#58a6ff", listMarker: "#8b949e", hr: "#30363d", blockquoteText: "#c9d1d9", blockquoteBorder: "#58a6ff", blockquoteBg: "#161b22", inlineCodeText: "#ff7b72", inlineCodeBg: "#262c36", codeBg: "#161b22", codeText: "#e6edf3", codeBorder: "#30363d", tableHeaderBg: "#1c2128", tableHeaderText: "#f0f6fc", tableBorder: "#30363d", tableRowAltBg: "#161b22" })
  },
  {
    id: "midnight",
    name: "\u6DF1\u6D77\u591C\u822A",
    en: "Midnight Voyage",
    description: "\u6D77\u84DD\u4E0E\u96FE\u767D\u7684\u51B7\u9759\u914D\u8272\uFF0C\u9002\u5408\u957F\u65F6\u95F4\u9605\u8BFB\u3002",
    light: palette({ text: "#1b2a41", heading: "#0f4c81", strong: "#0b1f33", emphasis: "#3d5a73", del: "#8296a8", link: "#0b6bcb", listMarker: "#0f4c81", hr: "#c3d4e3", blockquoteText: "#2b4a63", blockquoteBorder: "#2f80c9", blockquoteBg: "#eaf4fb", inlineCodeText: "#b02a5b", inlineCodeBg: "#e8f1f8", codeBg: "#eef5fb", codeText: "#17324d", codeBorder: "#c3d4e3", tableHeaderBg: "#dcebf7", tableHeaderText: "#0f4c81", tableBorder: "#b9d2e6", tableRowAltBg: "#f2f8fd" }),
    dark: palette({ text: "#d6e4f5", heading: "#6cb6ff", strong: "#ffffff", emphasis: "#9fb8d4", del: "#6b84a0", link: "#4fb3ff", listMarker: "#6cb6ff", hr: "#24384f", blockquoteText: "#b6cbe3", blockquoteBorder: "#3b9eff", blockquoteBg: "#0e1e33", inlineCodeText: "#ff9ec4", inlineCodeBg: "#162b45", codeBg: "#0b1628", codeText: "#d6e4f5", codeBorder: "#223a57", tableHeaderBg: "#13263f", tableHeaderText: "#e8f2ff", tableBorder: "#223a57", tableRowAltBg: "#0e1d32" })
  },
  {
    id: "ember",
    name: "\u6696\u9633\u7425\u73C0",
    en: "Amber Sun",
    description: "\u50CF\u5348\u540E\u65E7\u4E66\u9875\u4E00\u6837\u7684\u6696\u68D5\u4E0E\u7425\u73C0\u8272\u3002",
    light: palette({ text: "#3b2f2a", heading: "#9a4a12", strong: "#2b1d16", emphasis: "#6b5145", del: "#a08b7d", link: "#b45309", listMarker: "#b45309", hr: "#e7d6c3", blockquoteText: "#6b4a36", blockquoteBorder: "#d97706", blockquoteBg: "#fff6e8", inlineCodeText: "#b42318", inlineCodeBg: "#f7eadb", codeBg: "#fbf4ea", codeText: "#3b2f2a", codeBorder: "#ead6bd", tableHeaderBg: "#f6e7d3", tableHeaderText: "#7a3e0f", tableBorder: "#e3cdb2", tableRowAltBg: "#fdf8f1" }),
    dark: palette({ text: "#f1e3d3", heading: "#ffb45e", strong: "#fff7ed", emphasis: "#d9c0a8", del: "#9c8672", link: "#ffa94d", listMarker: "#ffb45e", hr: "#4a3524", blockquoteText: "#e6cfb5", blockquoteBorder: "#ff9f43", blockquoteBg: "#2a1c11", inlineCodeText: "#ff9b8a", inlineCodeBg: "#3a2718", codeBg: "#1f1610", codeText: "#f1e3d3", codeBorder: "#44301f", tableHeaderBg: "#2c1d12", tableHeaderText: "#ffd7a6", tableBorder: "#4a3524", tableRowAltBg: "#261a11" })
  },
  {
    id: "forest",
    name: "\u6797\u95F4\u9752\u82D4",
    en: "Forest Moss",
    description: "\u4F4E\u9971\u548C\u7684\u9752\u7EFF\u914D\u8272\uFF0C\u5B89\u9759\u800C\u6E05\u9192\u3002",
    light: palette({ text: "#23342b", heading: "#1b6b4c", strong: "#10241a", emphasis: "#4a6557", del: "#8aa094", link: "#167a5b", listMarker: "#2e8b65", hr: "#c9dbd0", blockquoteText: "#3f5b4c", blockquoteBorder: "#2e9b70", blockquoteBg: "#eef8f1", inlineCodeText: "#a3422f", inlineCodeBg: "#e6f2ea", codeBg: "#f1f8f3", codeText: "#1f3a2c", codeBorder: "#c5dccd", tableHeaderBg: "#dcefe2", tableHeaderText: "#17573d", tableBorder: "#b8d5c2", tableRowAltBg: "#f4faf6" }),
    dark: palette({ text: "#d7eadf", heading: "#6fdcae", strong: "#f0fff7", emphasis: "#a5c9b5", del: "#6e907d", link: "#4fd1a1", listMarker: "#6fdcae", hr: "#234235", blockquoteText: "#b5d6c3", blockquoteBorder: "#3fbf8f", blockquoteBg: "#0f261d", inlineCodeText: "#ffab91", inlineCodeBg: "#173426", codeBg: "#0b1d16", codeText: "#d7eadf", codeBorder: "#214333", tableHeaderBg: "#123024", tableHeaderText: "#dcf7e8", tableBorder: "#234a38", tableRowAltBg: "#0e241b" })
  },
  {
    id: "neon",
    name: "\u8D5B\u535A\u9713\u8679",
    en: "Cyber Neon",
    description: "\u7D2B\u4E0E\u6D0B\u7EA2\u7684\u9713\u8679\u649E\u8272\uFF0C\u9002\u5408\u6F14\u793A\u4E0E\u591C\u95F4\u6A21\u5F0F\u3002",
    light: palette({ text: "#2a2140", heading: "#7c2ae8", strong: "#160d2e", emphasis: "#654b8f", del: "#9b8bb8", link: "#d61f8b", listMarker: "#8b3dff", hr: "#dccdf5", blockquoteText: "#4d3a70", blockquoteBorder: "#a855f7", blockquoteBg: "#f5edff", inlineCodeText: "#c2185b", inlineCodeBg: "#f1e6ff", codeBg: "#f7f2ff", codeText: "#2a1b47", codeBorder: "#d9c7f5", tableHeaderBg: "#ece0ff", tableHeaderText: "#5b21b6", tableBorder: "#d2bdf2", tableRowAltBg: "#faf5ff" }),
    dark: palette({ text: "#e8dcff", heading: "#c084fc", strong: "#ffffff", emphasis: "#bda7e0", del: "#8673a6", link: "#ff6ad5", listMarker: "#f472b6", hr: "#3a2858", blockquoteText: "#d3c1f5", blockquoteBorder: "#c084fc", blockquoteBg: "#1e1333", inlineCodeText: "#5ff2e0", inlineCodeBg: "#2a1b47", codeBg: "#120b24", codeText: "#e8dcff", codeBorder: "#3d2a63", tableHeaderBg: "#21143a", tableHeaderText: "#f0e4ff", tableBorder: "#45306e", tableRowAltBg: "#1a102e" })
  }
];
var PRESET_IDS = PRESETS.map((p) => p.id);
function defaultState() {
  return { version: 1, revision: 0, activeId: "paper", mode: "auto", mermaidEnabled: true, customThemes: [] };
}
function getPreset(id) {
  return PRESETS.find((p) => p.id === id);
}
function clonePalette(p) {
  return Object.fromEntries(TOKEN_KEYS.map((key) => [key, p[key]]));
}
function resolveTheme(state, id = state.activeId) {
  const custom = (state.customThemes || []).find((t) => t.id === id);
  if (custom) return { id: custom.id, name: custom.name, en: custom.name, description: "\u81EA\u5B9A\u4E49\u4E3B\u9898", builtin: false, light: custom.light, dark: custom.dark };
  const preset = getPreset(id) || getPreset("paper");
  return { id: preset.id, name: preset.name, en: preset.en, description: preset.description, builtin: true, light: preset.light, dark: preset.dark };
}
function isKnownThemeId(state, id) {
  return typeof id === "string" && (PRESET_IDS.includes(id) || (state.customThemes || []).some((t) => t.id === id));
}
function validateColorPatch(patch, label = "palette") {
  if (patch === void 0 || patch === null) return {};
  if (typeof patch !== "object" || Array.isArray(patch)) throw new Error(`${label} \u5FC5\u987B\u662F { token: "#rrggbb" } \u5BF9\u8C61`);
  const out = {};
  for (const [key, raw] of Object.entries(patch)) {
    if (!TOKEN_KEYS.includes(key)) throw new Error(`${label}.${key} \u4E0D\u662F\u53EF\u8BC6\u522B\u7684\u989C\u8272\u9879\uFF1B\u53EF\u7528\u9879\uFF1A${TOKEN_KEYS.join(", ")}`);
    if (raw === void 0) continue;
    const value = normalizeColor(raw);
    if (!isHexColor(value)) throw new Error(`${label}.${key} \u5FC5\u987B\u662F #rrggbb \u5F62\u5F0F\u7684 6 \u4F4D\u5341\u516D\u8FDB\u5236\u989C\u8272\uFF0C\u6536\u5230 ${JSON.stringify(raw)}`);
    out[key] = value;
  }
  return out;
}
function sanitizeName(name2) {
  if (typeof name2 !== "string") throw new Error("\u4E3B\u9898\u540D\u79F0\u5FC5\u987B\u662F\u5B57\u7B26\u4E32");
  const trimmed = name2.trim();
  if (trimmed.length < 1 || trimmed.length > 40) throw new Error("\u4E3B\u9898\u540D\u79F0\u957F\u5EA6\u9700\u4E3A 1\u201340 \u4E2A\u5B57\u7B26");
  return trimmed;
}
function nextCustomId(state) {
  const used = new Set((state.customThemes || []).map((t) => t.id));
  let id;
  do {
    id = `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  } while (used.has(id));
  return id;
}
function bump(state) {
  return { ...state, revision: (Number.isFinite(state.revision) ? state.revision : 0) + 1 };
}
function applyOperation(state, op) {
  if (!op || typeof op !== "object") throw new Error("\u65E0\u6548\u7684\u64CD\u4F5C");
  const customs = Array.isArray(state.customThemes) ? state.customThemes : [];
  switch (op.type) {
    case "setActive": {
      if (!isKnownThemeId(state, op.id)) throw new Error(`\u4E3B\u9898\u4E0D\u5B58\u5728\uFF1A${String(op.id)}`);
      if (state.activeId === op.id) return state;
      return bump({ ...state, customThemes: customs, activeId: op.id });
    }
    case "setMode": {
      if (!MODES.includes(op.mode)) throw new Error(`\u6A21\u5F0F\u5FC5\u987B\u662F ${MODES.join(" / ")}`);
      if (state.mode === op.mode) return state;
      return bump({ ...state, customThemes: customs, mode: op.mode });
    }
    case "setMermaid": {
      if (typeof op.enabled !== "boolean") throw new Error("enabled \u5FC5\u987B\u662F\u5E03\u5C14\u503C");
      if (state.mermaidEnabled !== op.enabled) return bump({ ...state, customThemes: customs, mermaidEnabled: op.enabled });
      return state;
    }
    case "create": {
      if (customs.length >= 30) throw new Error("\u81EA\u5B9A\u4E49\u4E3B\u9898\u6700\u591A\u4FDD\u5B58 30 \u5957\uFF0C\u8BF7\u5148\u5220\u9664\u4E0D\u7528\u7684\u4E3B\u9898");
      const baseId = op.baseId || state.activeId;
      if (!isKnownThemeId(state, baseId)) throw new Error(`\u4F5C\u4E3A\u57FA\u7840\u7684\u4E3B\u9898\u4E0D\u5B58\u5728\uFF1A${String(baseId)}`);
      const base = resolveTheme(state, baseId);
      const lightPatch = validateColorPatch(op.light, "light");
      const darkPatch = validateColorPatch(op.dark, "dark");
      const theme = {
        id: nextCustomId(state),
        name: sanitizeName(op.name || `${base.name} \xB7 \u81EA\u5B9A\u4E49`),
        light: { ...clonePalette(base.light), ...lightPatch },
        dark: { ...clonePalette(base.dark), ...darkPatch },
        createdAt: (/* @__PURE__ */ new Date()).toISOString()
      };
      const next = { ...state, customThemes: [...customs, theme] };
      if (op.activate !== false) next.activeId = theme.id;
      return bump(next);
    }
    case "update": {
      const index = customs.findIndex((t) => t.id === op.id);
      if (index < 0) throw new Error(op.id && PRESET_IDS.includes(op.id) ? "\u5185\u7F6E\u9884\u8BBE\u662F\u53EA\u8BFB\u7684\uFF1B\u8BF7\u5148\u590D\u5236\u4E3A\u81EA\u5B9A\u4E49\u4E3B\u9898\u518D\u4FEE\u6539" : `\u81EA\u5B9A\u4E49\u4E3B\u9898\u4E0D\u5B58\u5728\uFF1A${String(op.id)}`);
      const current = customs[index];
      const lightPatch = validateColorPatch(op.light, "light");
      const darkPatch = validateColorPatch(op.dark, "dark");
      if (Object.keys(lightPatch).length === 0 && Object.keys(darkPatch).length === 0 && op.name === void 0) return state;
      const updated = {
        ...current,
        name: op.name === void 0 ? current.name : sanitizeName(op.name),
        light: { ...clonePalette(current.light), ...lightPatch },
        dark: { ...clonePalette(current.dark), ...darkPatch }
      };
      const nextCustoms = customs.slice();
      nextCustoms[index] = updated;
      return bump({ ...state, customThemes: nextCustoms });
    }
    case "delete": {
      const index = customs.findIndex((t) => t.id === op.id);
      if (index < 0) throw new Error(op.id && PRESET_IDS.includes(op.id) ? "\u5185\u7F6E\u9884\u8BBE\u4E0D\u80FD\u5220\u9664" : `\u81EA\u5B9A\u4E49\u4E3B\u9898\u4E0D\u5B58\u5728\uFF1A${String(op.id)}`);
      const nextCustoms = customs.filter((t) => t.id !== op.id);
      return bump({ ...state, customThemes: nextCustoms, activeId: state.activeId === op.id ? "paper" : state.activeId });
    }
    default:
      throw new Error(`\u672A\u77E5\u64CD\u4F5C\uFF1A${String(op.type)}`);
  }
}
function sanitizeState(raw) {
  const state = defaultState();
  if (!raw || typeof raw !== "object") return state;
  state.revision = Number.isFinite(raw.revision) && raw.revision >= 0 ? Math.floor(raw.revision) : 0;
  state.mode = MODES.includes(raw.mode) ? raw.mode : "auto";
  state.mermaidEnabled = raw.mermaidEnabled !== false;
  const customs = [];
  if (Array.isArray(raw.customThemes)) {
    for (const item of raw.customThemes.slice(0, 30)) {
      if (!item || typeof item !== "object" || typeof item.id !== "string" || !item.id.startsWith("custom-")) continue;
      if (customs.some((t) => t.id === item.id)) continue;
      const name2 = typeof item.name === "string" && item.name.trim() ? item.name.trim().slice(0, 40) : "\u81EA\u5B9A\u4E49\u4E3B\u9898";
      const paletteOrPaper = (value) => {
        const base = getPreset("paper");
        const out = {};
        for (const key of TOKEN_KEYS) out[key] = value && isHexColor(normalizeColor(value[key])) ? normalizeColor(value[key]) : base.light[key];
        return out;
      };
      customs.push({ id: item.id, name: name2, light: paletteOrPaper(item.light), dark: paletteOrPaper(item.dark), createdAt: typeof item.createdAt === "string" ? item.createdAt : void 0 });
    }
  }
  state.customThemes = customs;
  state.activeId = isKnownThemeId(state, raw.activeId) ? raw.activeId : "paper";
  return state;
}
function tokenLabel(key, lang = "zh") {
  for (const group of TOKEN_GROUPS) for (const token of group.tokens) if (token[0] === key) return lang === "en" ? token[2] : token[1];
  return key;
}

// src/host/index.mjs
var name = "markdown-studio";
var inject = ["tools"];
function toJsonSchema(spec) {
  const node = { type: spec.type };
  if (spec.description) node.description = spec.description;
  if (spec.enum) node.enum = spec.enum;
  if (spec.type === "object") {
    node.properties = {};
    const required = [];
    for (const [key, value] of Object.entries(spec.properties || {})) {
      node.properties[key] = toJsonSchema(value);
      if (value.required === true) required.push(key);
    }
    if (required.length > 0) node.required = required;
    if (typeof spec.additionalProperties === "boolean") node.additionalProperties = spec.additionalProperties;
  }
  return node;
}
function defineTool(options) {
  const properties = {};
  const required = [];
  for (const [key, value] of Object.entries(options.parameters || {})) {
    properties[key] = toJsonSchema(value);
    if (value.required === true) required.push(key);
  }
  const parameters = { type: "object", properties };
  if (required.length > 0) parameters.required = required;
  return { ...options, parameters };
}
var API_PATH = "/api/markdown-studio/state";
var MAX_BODY = 256 * 1024;
function dataDir() {
  const home = process.env.DSH_HOME && process.env.DSH_HOME.trim() ? process.env.DSH_HOME.trim() : join(homedir(), ".dsh");
  return join(home, "markdown-studio");
}
function json(res, status, value) {
  const body = JSON.stringify(value);
  res.statusCode = status;
  res.setHeader("content-type", "application/json; charset=utf-8");
  res.setHeader("cache-control", "no-store");
  res.setHeader("content-length", Buffer.byteLength(body));
  res.end(body);
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY) {
        reject(Object.assign(new Error("\u8BF7\u6C42\u4F53\u8FC7\u5927"), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}
function createStore(file = join(dataDir(), "theme.json")) {
  let state = null;
  let queue = Promise.resolve();
  let loading = null;
  async function load() {
    if (state) return state;
    if (!loading) loading = (async () => {
      try {
        const raw = await fs.readFile(file, "utf8");
        state = sanitizeState(JSON.parse(raw));
      } catch (error) {
        if (error && error.code !== "ENOENT") console.warn("[markdown-studio] \u65E0\u6CD5\u8BFB\u53D6\u4E3B\u9898\u5B58\u50A8\uFF0C\u4F7F\u7528\u9ED8\u8BA4\u4E3B\u9898\uFF1A", error.message);
        state = defaultState();
      }
      return state;
    })();
    return loading;
  }
  async function persist(next) {
    await fs.mkdir(dirname(file), { recursive: true });
    const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(next, null, 2), "utf8");
    try {
      await fs.rename(tmp, file);
    } catch (error) {
      await fs.writeFile(file, JSON.stringify(next, null, 2), "utf8");
      await fs.rm(tmp, { force: true }).catch(() => {
      });
    }
  }
  async function read() {
    await queue.catch(() => {
    });
    return load();
  }
  function mutate(op) {
    const task = queue.catch(() => {
    }).then(async () => {
      const current = await load();
      const next = applyOperation(current, op);
      if (next !== current) {
        state = next;
        try {
          await persist(next);
        } catch (error) {
          state = current;
          throw new Error(`\u4E3B\u9898\u4FDD\u5B58\u5931\u8D25\uFF1A${error.message}`);
        }
      }
      return state;
    });
    queue = task.catch(() => {
    });
    return task;
  }
  return { file, read, mutate };
}
function stateSnapshot(state) {
  const theme = resolveTheme(state);
  return {
    revision: state.revision,
    activeId: theme.id,
    mode: state.mode,
    mermaidEnabled: state.mermaidEnabled !== false,
    customThemes: state.customThemes,
    activeTheme: { id: theme.id, name: theme.name, builtin: theme.builtin, light: theme.light, dark: theme.dark }
  };
}
function apply(ctx) {
  const store = createStore();
  ctx.effect(() => {
    const disposeGet = ctx.tools.register(defineTool({
      name: "markdown_theme_get",
      description: "\u8BFB\u53D6 DSH \u56DE\u590D Markdown \u4E3B\u9898\u7684\u5F53\u524D\u72B6\u6001\uFF1A\u6B63\u5728\u4F7F\u7528\u7684\u4E3B\u9898\u3001\u6D45\u8272/\u6DF1\u8272\u4E24\u5957\u914D\u8272\uFF08#rrggbb\uFF09\u3001\u5168\u90E8\u5185\u7F6E\u9884\u8BBE\u548C\u53EF\u8C03\u989C\u8272\u9879\u3002\u7528\u6237\u8981\u6C42\u67E5\u770B\u3001\u8C03\u6574\u6216\u7F8E\u5316\u56DE\u590D\u7684 Markdown \u914D\u8272\u65F6\uFF0C\u5148\u8C03\u7528\u672C\u5DE5\u5177\u4E86\u89E3\u73B0\u72B6\uFF0C\u518D\u7528 markdown_theme_set \u4FEE\u6539\u3002",
      parameters: {},
      output: {
        schema: {},
        render: (_args, value) => [{ type: "text", text: JSON.stringify(value, null, 2) }]
      },
      execute: async () => {
        const state = await store.read();
        return {
          ...stateSnapshot(state),
          tokenGroups: TOKEN_GROUPS.map((g) => ({ id: g.id, label: g.zh, tokens: g.tokens.map(([key, zh, en]) => ({ key, label: zh, en })) })),
          presets: PRESETS.map((p) => ({ id: p.id, name: p.name, description: p.description, light: p.light, dark: p.dark })),
          modes: MODES
        };
      }
    }));
    const paletteProps = Object.fromEntries(TOKEN_KEYS.map((key) => [key, { type: "string", description: `${tokenLabel(key)}\uFF0C\u683C\u5F0F #rrggbb` }]));
    const disposeSet = ctx.tools.register(defineTool({
      name: "markdown_theme_set",
      description: "\u4FEE\u6539 DSH \u56DE\u590D\u7684 Markdown \u914D\u8272\uFF08\u5168\u5C40\u751F\u6548\u3001\u5B9E\u65F6\u540C\u6B65\u5230\u5DF2\u6253\u5F00\u4F1A\u8BDD\uFF09\u3002\u53EA\u4F20 preset \u4F1A\u5207\u6362\u5230\u5185\u7F6E\u9884\u8BBE\uFF1B\u53EA\u4F20 mode \u4F1A\u5207\u6362\u660E\u6697\u6A21\u5F0F\uFF1B\u53EA\u4F20 themeId \u4F1A\u5207\u6362\u5230\u5DF2\u6709\u81EA\u5B9A\u4E49\u4E3B\u9898\uFF1B\u4F20 light \u548C/\u6216 dark \u989C\u8272\u8865\u4E01\u4F1A\u57FA\u4E8E\u5F53\u524D\u4E3B\u9898\uFF08\u6216\u540C\u65F6\u6307\u5B9A\u7684 preset\uFF09\u521B\u5EFA\u65B0\u7684\u81EA\u5B9A\u4E49\u4E3B\u9898\u5E76\u542F\u7528\u3002\u989C\u8272\u5747\u4E3A #rrggbb\u3002\u53EF\u4EE5\u53EA\u7ED9 light \u6216\u53EA\u7ED9 dark\uFF0C\u53E6\u4E00\u5957\u6CBF\u7528\u57FA\u7840\u4E3B\u9898\u3002",
      parameters: {
        preset: { type: "string", enum: PRESET_IDS, description: "\u5185\u7F6E\u9884\u8BBE id\uFF1B\u82E5\u540C\u65F6\u4F20\u989C\u8272/name\uFF0C\u5219\u4F5C\u4E3A\u65B0\u81EA\u5B9A\u4E49\u4E3B\u9898\u7684\u57FA\u7840" },
        themeId: { type: "string", description: "\u8981\u5207\u6362\u5230\u7684\u5DF2\u6709\u81EA\u5B9A\u4E49\u4E3B\u9898 id\uFF08custom-...\uFF09" },
        name: { type: "string", description: "\u65B0\u81EA\u5B9A\u4E49\u4E3B\u9898\u7684\u540D\u79F0\uFF081\u201340 \u5B57\u7B26\uFF09\uFF1B\u63D0\u4F9B colors \u6216 name \u65F6\u521B\u5EFA\u65B0\u4E3B\u9898" },
        mode: { type: "string", enum: MODES, description: "auto \u8DDF\u968F DSH \u660E\u6697\uFF1Blight \u5F3A\u5236\u6D45\u8272\uFF1Bdark \u5F3A\u5236\u6DF1\u8272" },
        light: { type: "object", additionalProperties: true, properties: paletteProps, description: "\u6D45\u8272\u914D\u8272\u8865\u4E01\uFF0C\u4EC5\u9700\u5305\u542B\u8981\u4FEE\u6539\u7684\u989C\u8272\u9879" },
        dark: { type: "object", additionalProperties: true, properties: paletteProps, description: "\u6DF1\u8272\u914D\u8272\u8865\u4E01\uFF0C\u4EC5\u9700\u5305\u542B\u8981\u4FEE\u6539\u7684\u989C\u8272\u9879" }
      },
      output: {
        schema: {},
        render: (_args, value) => [{ type: "text", text: value && typeof value === "object" && value.message ? value.message : JSON.stringify(value) }]
      },
      execute: async (args) => {
        let state = await store.read();
        const hasLight = args.light && Object.keys(args.light).length > 0;
        const hasDark = args.dark && Object.keys(args.dark).length > 0;
        const wantsCreate = Boolean(args.name) || hasLight || hasDark;
        if (args.themeId && args.preset) throw new Error("themeId \u4E0E preset \u4E0D\u80FD\u540C\u65F6\u4F7F\u7528");
        if (args.themeId && wantsCreate) throw new Error("themeId \u53EA\u80FD\u7528\u4E8E\u5207\u6362\u5DF2\u6709\u4E3B\u9898\uFF1B\u8981\u57FA\u4E8E\u5B83\u521B\u5EFA\u8BF7\u4E0D\u4F20 themeId\uFF0C\u76F4\u63A5\u4F20\u989C\u8272\u6216 name");
        if (!args.mode && !args.themeId && !args.preset && !wantsCreate) throw new Error("\u6CA1\u6709\u8981\u4FEE\u6539\u7684\u5185\u5BB9\uFF1A\u8BF7\u63D0\u4F9B preset\u3001themeId\u3001mode\u3001name\u3001light \u6216 dark");
        if (args.mode) state = await store.mutate({ type: "setMode", mode: args.mode });
        if (args.themeId) state = await store.mutate({ type: "setActive", id: args.themeId });
        else if (args.preset && !wantsCreate) state = await store.mutate({ type: "setActive", id: args.preset });
        if (wantsCreate) {
          const baseId = args.preset || state.activeId;
          const base = resolveTheme(state, baseId);
          state = await store.mutate({
            type: "create",
            name: args.name || `${base.name} \xB7 AI \u8C03\u8272`,
            baseId,
            light: args.light,
            dark: args.dark,
            activate: true
          });
        }
        const snapshot = stateSnapshot(state);
        const active = snapshot.activeTheme;
        const changed = wantsCreate ? `\u5DF2\u521B\u5EFA\u5E76\u542F\u7528\u81EA\u5B9A\u4E49\u4E3B\u9898\u300C${active.name}\u300D` : `\u5DF2\u66F4\u65B0\u4E3B\u9898\u8BBE\u7F6E\uFF0C\u5F53\u524D\u4F7F\u7528\u300C${active.name}\u300D`;
        return {
          ok: true,
          message: `${changed}\uFF08\u5168\u5C40\u751F\u6548\uFF0Crevision ${snapshot.revision}\uFF09\u3002
\u5F53\u524D\u914D\u8272\uFF1A
${JSON.stringify({ id: active.id, mode: snapshot.mode, light: active.light, dark: active.dark }, null, 2)}`,
          revision: snapshot.revision,
          activeId: active.id,
          mode: snapshot.mode
        };
      }
    }));
    return () => {
      disposeGet();
      disposeSet();
    };
  });
  ctx.inject(["webServer"], (webCtx) => {
    const route = {
      kind: "exact",
      path: API_PATH,
      handler: async (req, res) => {
        try {
          if (req.method === "GET" || req.method === "HEAD") {
            const state = await store.read();
            return json(res, 200, { ok: true, state: stateSnapshot(state) });
          }
          if (req.method === "POST") {
            const text = await readBody(req);
            let body;
            try {
              body = JSON.parse(text || "{}");
            } catch {
              return json(res, 400, { ok: false, error: "\u8BF7\u6C42\u4F53\u4E0D\u662F\u5408\u6CD5 JSON" });
            }
            const op = body && body.op ? body.op : body;
            const state = await store.mutate(op);
            return json(res, 200, { ok: true, state: stateSnapshot(state) });
          }
          res.setHeader("allow", "GET, POST");
          return json(res, 405, { ok: false, error: "Method Not Allowed" });
        } catch (error) {
          const status = error && Number.isInteger(error.statusCode) ? error.statusCode : 400;
          return json(res, status, { ok: false, error: error instanceof Error ? error.message : String(error) });
        }
      }
    };
    webCtx.effect(() => webCtx.webServer.register(route), "markdown-studio: theme API");
  });
}
export {
  apply,
  createStore,
  inject,
  name
};

export const STATIC_CSS = `
/* ===== Markdown Studio · rendered Mermaid block ===== */
.dsh-ms-mermaid{margin:12px 0;border:1px solid var(--ms-mermaid-border,rgba(128,128,128,.28));border-radius:12px;overflow:hidden;background:var(--ms-mermaid-bg,transparent);color:var(--ms-mermaid-fg,inherit);}
.dsh-ms-mermaid-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 10px 6px 12px;border-bottom:1px solid var(--ms-mermaid-border,rgba(128,128,128,.22));font-size:12px;line-height:1.5;color:var(--ms-mermaid-fg,#8b949e);}
.dsh-ms-mermaid-badge{display:inline-flex;align-items:center;gap:7px;font-weight:600;letter-spacing:.03em;}
.dsh-ms-mermaid-dot{width:7px;height:7px;border-radius:50%;background:#10b981;box-shadow:0 0 0 3px rgba(16,185,129,.16);}
.dsh-ms-mermaid-actions{display:flex;align-items:center;gap:6px;}
.dsh-ms-mermaid-btn{appearance:none;border:1px solid var(--ms-mermaid-border,rgba(128,128,128,.3));background:transparent;color:var(--ms-mermaid-fg,inherit);font:inherit;font-size:12px;line-height:1.4;padding:3px 10px;border-radius:7px;cursor:pointer;opacity:.88;transition:opacity .15s,background .15s;}
.dsh-ms-mermaid-btn:hover{opacity:1;background:color-mix(in srgb,var(--ms-mermaid-fg,#888) 10%,transparent);}
.dsh-ms-mermaid-btn:focus-visible{outline:2px solid var(--ms-mermaid-border,#58a6ff);outline-offset:1px;}
.dsh-ms-mermaid-canvas{padding:18px 16px;overflow-x:auto;background:var(--ms-mermaid-bg,transparent);}
.dsh-ms-mermaid-canvas svg{display:block;max-width:100%;height:auto;margin:0 auto;}
.dsh-ms-mermaid-loading{display:flex;align-items:center;justify-content:center;gap:10px;padding:28px 16px;font-size:13px;color:var(--ms-mermaid-fg,#8b949e);opacity:.8;}
.dsh-ms-mermaid-spinner{width:15px;height:15px;border-radius:50%;border:2px solid currentColor;border-top-color:transparent;animation:dsh-ms-spin .8s linear infinite;}
@keyframes dsh-ms-spin{to{transform:rotate(360deg)}}
.dsh-ms-mermaid-error{margin:10px 12px;padding:8px 12px;border-radius:9px;background:rgba(239,68,68,.1);border:1px solid rgba(239,68,68,.25);color:#ef6b6b;font-size:12px;line-height:1.55;white-space:pre-wrap;word-break:break-word;}
.dsh-ms-mermaid-fallback{padding:0 12px 12px;}
.dsh-ms-mermaid-fallback-note{font-size:12px;opacity:.7;margin:4px 2px 8px;}

/* ===== Markdown Studio · panel ===== */
.dsh-ms-panel{box-sizing:border-box;height:100%;overflow:auto;padding:28px 34px 56px;color:var(--dsw-alias-label-primary,#e6e8ec);font-family:inherit;font-size:14px;line-height:1.5;background:var(--dsw-alias-bg-base,#111318);--ms-card:var(--dsw-alias-bg-layer-1,#181b22);--ms-card2:var(--dsw-alias-bg-layer-2,#20242d);--ms-border:var(--dsw-alias-border-l1,rgba(255,255,255,.09));--ms-border2:var(--dsw-alias-border-l2,rgba(255,255,255,.15));--ms-text:var(--dsw-alias-label-primary,#e6e8ec);--ms-muted:var(--dsw-alias-label-secondary,#98a2b3);--ms-accent:#6ea8fe;--ms-danger:var(--dsw-alias-state-error-primary,#ef6b6b);--ms-success:#34d399;}
.dsh-ms-panel *{box-sizing:border-box;}
.dsh-ms-inner{max-width:1240px;margin:0 auto;}
.dsh-ms-hero{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;flex-wrap:wrap;margin-bottom:22px;}
.dsh-ms-kicker{font-size:11px;font-weight:700;letter-spacing:.18em;color:var(--ms-accent);margin-bottom:6px;}
.dsh-ms-hero h1{font-size:28px;line-height:1.2;margin:0 0 8px;font-weight:700;letter-spacing:-.02em;color:var(--ms-text);}
.dsh-ms-hero p{margin:0;color:var(--ms-muted);font-size:13.5px;max-width:640px;}
.dsh-ms-status{display:inline-flex;align-items:center;gap:8px;padding:7px 12px;border-radius:999px;border:1px solid var(--ms-border);background:var(--ms-card);font-size:12px;color:var(--ms-muted);white-space:nowrap;}
.dsh-ms-status-dot{width:7px;height:7px;border-radius:50%;background:var(--ms-success);box-shadow:0 0 0 3px color-mix(in srgb,var(--ms-success) 20%,transparent);}
.dsh-ms-error-banner{margin-bottom:16px;padding:10px 14px;border-radius:11px;border:1px solid color-mix(in srgb,var(--ms-danger) 40%,transparent);background:color-mix(in srgb,var(--ms-danger) 10%,transparent);color:var(--ms-danger);font-size:13px;}
.dsh-ms-grid{display:grid;grid-template-columns:318px minmax(0,1fr);gap:18px;align-items:start;}
.dsh-ms-card{background:var(--ms-card);border:1px solid var(--ms-border);border-radius:16px;padding:16px 16px 18px;margin-bottom:16px;box-shadow:0 1px 0 rgba(255,255,255,.03) inset;}
.dsh-ms-card-title{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:13px;font-weight:700;letter-spacing:.02em;color:var(--ms-text);margin:0 0 12px;}
.dsh-ms-card-title small{font-weight:500;color:var(--ms-muted);font-size:11.5px;letter-spacing:0;}
.dsh-ms-theme-list{display:flex;flex-direction:column;gap:6px;}
.dsh-ms-theme{display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:9px 10px;border-radius:11px;border:1px solid transparent;background:transparent;color:inherit;cursor:pointer;font:inherit;transition:background .15s,border-color .15s;}
.dsh-ms-theme:hover{background:var(--ms-card2);}
.dsh-ms-theme[data-active="true"]{background:color-mix(in srgb,var(--ms-accent) 12%,transparent);border-color:color-mix(in srgb,var(--ms-accent) 55%,transparent);}
.dsh-ms-swatches{display:flex;gap:3px;flex-shrink:0;}
.dsh-ms-swatch{width:13px;height:22px;border-radius:4px;border:1px solid rgba(128,128,128,.28);}
.dsh-ms-swatch:first-child{border-radius:6px 4px 4px 6px;}
.dsh-ms-swatch:last-child{border-radius:4px 6px 6px 4px;}
.dsh-ms-theme-meta{min-width:0;flex:1;}
.dsh-ms-theme-name{display:flex;align-items:center;gap:6px;font-size:13px;font-weight:600;color:var(--ms-text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.dsh-ms-theme-desc{font-size:11px;color:var(--ms-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:1px;}
.dsh-ms-tag{font-size:9.5px;font-weight:600;padding:1px 5px;border-radius:5px;border:1px solid var(--ms-border2);color:var(--ms-muted);letter-spacing:.02em;flex-shrink:0;}
.dsh-ms-tag-accent{color:var(--ms-accent);border-color:color-mix(in srgb,var(--ms-accent) 45%,transparent);}
.dsh-ms-check{color:var(--ms-accent);font-size:13px;flex-shrink:0;}
.dsh-ms-seg{display:flex;gap:3px;padding:3px;border-radius:10px;background:var(--ms-card2);border:1px solid var(--ms-border);}
.dsh-ms-seg button{flex:1;appearance:none;border:0;background:transparent;color:var(--ms-muted);font:inherit;font-size:12.5px;font-weight:600;padding:6px 8px;border-radius:8px;cursor:pointer;white-space:nowrap;transition:background .15s,color .15s;}
.dsh-ms-seg button:hover{color:var(--ms-text);}
.dsh-ms-seg button[data-active="true"]{background:var(--ms-accent);color:#fff;box-shadow:0 1px 3px rgba(0,0,0,.2);}
.dsh-ms-hint{font-size:11.5px;color:var(--ms-muted);margin-top:9px;line-height:1.55;}
.dsh-ms-btn{appearance:none;display:inline-flex;align-items:center;justify-content:center;gap:6px;border:1px solid var(--ms-border2);background:var(--ms-card2);color:var(--ms-text);font:inherit;font-size:12.5px;font-weight:600;line-height:1.4;padding:7px 12px;border-radius:9px;cursor:pointer;transition:filter .15s,background .15s,opacity .15s;}
.dsh-ms-btn:hover{filter:brightness(1.08);}
.dsh-ms-btn:disabled{opacity:.55;cursor:default;}
.dsh-ms-btn-primary{background:var(--ms-accent);border-color:transparent;color:#fff;}
.dsh-ms-btn-danger{color:var(--ms-danger);border-color:color-mix(in srgb,var(--ms-danger) 40%,transparent);background:transparent;}
.dsh-ms-btn-block{width:100%;}
.dsh-ms-ai{border-color:color-mix(in srgb,#a855f7 38%,var(--ms-border));background:linear-gradient(135deg,color-mix(in srgb,#a855f7 13%,var(--ms-card)),var(--ms-card) 68%);}
.dsh-ms-ai .dsh-ms-card-title{color:var(--ms-text);}
.dsh-ms-ai-badge{display:inline-flex;align-items:center;gap:5px;font-size:10.5px;font-weight:700;padding:2px 7px;border-radius:999px;background:linear-gradient(120deg,#8b5cf6,#ec4899);color:#fff;letter-spacing:.03em;}
.dsh-ms-ai p{font-size:12.5px;color:var(--ms-muted);margin:0 0 11px;line-height:1.65;}
.dsh-ms-ai code{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11.5px;padding:1px 5px;border-radius:5px;background:rgba(168,85,247,.14);color:var(--ms-text);}
.dsh-ms-ai-example{font-size:12px;line-height:1.6;color:var(--ms-text);padding:9px 11px;border-radius:9px;background:color-mix(in srgb,var(--ms-card) 70%,transparent);border:1px dashed color-mix(in srgb,#a855f7 30%,var(--ms-border));margin-bottom:11px;}
.dsh-ms-switch-row{display:flex;align-items:center;justify-content:space-between;gap:12px;}
.dsh-ms-switch-row b{display:block;font-size:13px;font-weight:600;color:var(--ms-text);}
.dsh-ms-switch-row span{display:block;font-size:11.5px;color:var(--ms-muted);margin-top:2px;}
.dsh-ms-switch{position:relative;flex-shrink:0;width:42px;height:24px;border-radius:999px;border:0;background:var(--ms-border2);cursor:pointer;transition:background .18s;padding:0;}
.dsh-ms-switch::after{content:"";position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:transform .18s;}
.dsh-ms-switch[data-on="true"]{background:#10b981;}
.dsh-ms-switch[data-on="true"]::after{transform:translateX(18px);}
.dsh-ms-editor-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:14px;}
.dsh-ms-editor-head .dsh-ms-seg{width:200px;}
.dsh-ms-active-name{font-size:15px;font-weight:700;color:var(--ms-text);display:flex;align-items:center;gap:8px;}
.dsh-ms-name-row{display:flex;align-items:center;gap:8px;margin-bottom:4px;flex-wrap:wrap;}
.dsh-ms-input{flex:1;min-width:160px;background:var(--ms-card2);border:1px solid var(--ms-border);border-radius:9px;color:var(--ms-text);font:inherit;font-size:13px;padding:7px 10px;outline:none;transition:border-color .15s;}
.dsh-ms-input:focus{border-color:var(--ms-accent);}
.dsh-ms-input-hex{flex:none;width:96px;min-width:0;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;text-align:center;padding:5px 6px;}
.dsh-ms-input-hex[data-invalid="true"]{border-color:var(--ms-danger);color:var(--ms-danger);}
.dsh-ms-row{display:grid;grid-template-columns:minmax(120px,1fr) 44px 96px;align-items:center;gap:10px;padding:5px 0;border-bottom:1px dashed color-mix(in srgb,var(--ms-border) 75%,transparent);}
.dsh-ms-row:last-child{border-bottom:0;}
.dsh-ms-row-label{font-size:12.5px;color:var(--ms-text);}
.dsh-ms-color{appearance:none;-webkit-appearance:none;width:44px;height:30px;padding:2px;border-radius:8px;border:1px solid var(--ms-border2);background:var(--ms-card2);cursor:pointer;display:block;}
.dsh-ms-color::-webkit-color-swatch-wrapper{padding:0;}
.dsh-ms-color::-webkit-color-swatch{border:0;border-radius:5px;}
.dsh-ms-group-title{display:flex;align-items:center;gap:8px;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--ms-muted);margin:18px 0 6px;}
.dsh-ms-group-title::after{content:"";flex:1;height:1px;background:var(--ms-border);}
.dsh-ms-custom-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;}
.dsh-ms-preview-shell{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;}
.dsh-ms-preview-label{font-size:11.5px;color:var(--ms-muted);display:inline-flex;align-items:center;gap:6px;}
.dsh-ms-preview-dot{width:6px;height:6px;border-radius:50%;background:var(--ms-accent);}
.dsh-ms-preview{border-radius:12px;padding:20px 24px 22px;border:1px solid var(--ms-border);overflow-wrap:anywhere;line-height:1.7;font-size:13.5px;transition:background .2s;}
.dsh-ms-preview[data-tab="light"]{background:#ffffff;}
.dsh-ms-preview[data-tab="dark"]{background:#17181c;}
.dsh-ms-preview h3{margin:0 0 8px;font-size:20px;line-height:1.35;font-weight:700;color:var(--ms-p-heading);}
.dsh-ms-preview h4{margin:14px 0 6px;font-size:15px;font-weight:700;color:var(--ms-p-heading);}
.dsh-ms-preview p{margin:0 0 9px;color:var(--ms-p-text);}
.dsh-ms-preview strong{color:var(--ms-p-strong);font-weight:700;}
.dsh-ms-preview em{color:var(--ms-p-emphasis);}
.dsh-ms-preview del{color:var(--ms-p-del);}
.dsh-ms-preview a{color:var(--ms-p-link);text-decoration:underline;text-underline-offset:2px;}
.dsh-ms-preview ul{margin:0 0 10px;padding-left:22px;color:var(--ms-p-text);}
.dsh-ms-preview li{color:var(--ms-p-text);margin:2px 0;}
.dsh-ms-preview li::marker{color:var(--ms-p-listMarker);}
.dsh-ms-preview blockquote{margin:0 0 10px;padding:8px 13px;border-left:3px solid var(--ms-p-blockquoteBorder);background:var(--ms-p-blockquoteBg);border-radius:0 8px 8px 0;color:var(--ms-p-blockquoteText);}
.dsh-ms-preview blockquote p{margin:0;color:var(--ms-p-blockquoteText);}
.dsh-ms-preview code.ms-pv-inline{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12.5px;padding:1px 6px;border-radius:5px;background:var(--ms-p-inlineCodeBg);color:var(--ms-p-inlineCodeText);}
.dsh-ms-preview pre{margin:0 0 12px;padding:11px 13px;border-radius:9px;border:1px solid var(--ms-p-codeBorder);background:var(--ms-p-codeBg);color:var(--ms-p-codeText);overflow-x:auto;font-size:12.5px;line-height:1.6;}
.dsh-ms-preview pre code{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:var(--ms-p-codeText);background:transparent;}
.dsh-ms-preview table{width:100%;border-collapse:collapse;margin:0 0 12px;font-size:12.5px;}
.dsh-ms-preview th,.dsh-ms-preview td{border:1px solid var(--ms-p-tableBorder);padding:6px 10px;text-align:left;}
.dsh-ms-preview th{background:var(--ms-p-tableHeaderBg);color:var(--ms-p-tableHeaderText);font-weight:700;}
.dsh-ms-preview td{color:var(--ms-p-text);}
.dsh-ms-preview tbody tr:nth-child(even) td{background:var(--ms-p-tableRowAltBg);}
.dsh-ms-preview tbody tr:nth-child(odd) td{background:transparent;}
.dsh-ms-preview hr{border:0;border-top:1px solid var(--ms-p-hr);margin:13px 0;}
@media (max-width:980px){.dsh-ms-grid{grid-template-columns:1fr;}.dsh-ms-panel{padding:22px 18px 44px;}}
`

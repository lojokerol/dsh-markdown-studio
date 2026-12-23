// Host-side integration probe: registers the real plugin tools against a fake Cordis context
// and points DSH_HOME at a throwaway directory so the user's live theme is never touched.
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import assert from 'node:assert/strict';

const home = await mkdtemp(join(tmpdir(), 'dsh-ms-probe-'));
process.env.DSH_HOME = home;
const { apply } = await import('../lib/index.js');
const tools = new Map();
let effects = 0;
const ctx = {
  effect(fn) { effects += 1; fn(); },
  tools: { register(def) { tools.set(def.name, def); return () => tools.delete(def.name); } },
  inject() {},
};
apply(ctx);
assert.deepEqual([...tools.keys()].sort(), ['markdown_theme_get', 'markdown_theme_set']);
const get = () => tools.get('markdown_theme_get').execute({});
const set = (args) => tools.get('markdown_theme_set').execute(args);

const initial = await get();
assert.equal(initial.activeId, 'paper');
assert.equal(initial.revision, 0);
assert.equal(initial.presets.length, 5);
assert.equal(initial.tokenGroups.reduce((n, g) => n + g.tokens.length, 0), 20);
console.log('initial:', initial.activeId, 'rev', initial.revision, 'tokens', initial.tokenGroups.length, 'groups');

const created = await set({ name: '测试主题', dark: { heading: '#ff8800', link: '#33ccff' } });
assert.equal(created.ok, true);
assert.equal(created.activeId.startsWith('custom-'), true);
assert.equal(created.revision, 1);
const after = await get();
assert.equal(after.activeTheme.name, '测试主题');
assert.equal(after.activeTheme.dark.heading, '#ff8800');
assert.equal(after.activeTheme.dark.link, '#33ccff');
assert.equal(after.activeTheme.light.heading, initial.presets[0].light.heading, 'light palette inherits base');
console.log('create:', created.message.split('\n')[0]);

const bad = await set({ dark: { heading: 'red' } }).then(() => null, (e) => e.message);
assert.ok(bad && bad.includes('#rrggbb'), 'invalid color must reject with #rrggbb hint');
console.log('invalid color rejected:', bad);

const mode = await set({ mode: 'light' });
assert.equal(mode.mode, 'light');
assert.equal(mode.activeId, created.activeId, 'mode switch keeps custom theme');
const preset = await set({ preset: 'midnight' });
assert.equal(preset.activeId, 'midnight');
assert.equal(preset.mode, 'light');
console.log('mode/preset:', mode.mode, preset.activeId, 'rev', preset.revision);

const disk = JSON.parse(await readFile(join(home, 'markdown-studio', 'theme.json'), 'utf8'));
assert.equal(disk.activeId, 'midnight');
assert.equal(disk.customThemes.length, 1);
assert.equal(disk.customThemes[0].dark.heading, '#ff8800');
console.log('persisted:', disk.activeId, 'rev', disk.revision, 'custom', disk.customThemes.length, 'effects', effects);
await rm(home, { recursive: true, force: true });
console.log('HOST TOOLS PROBE PASS');

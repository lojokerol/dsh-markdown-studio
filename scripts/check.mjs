// Static artifact check for dsh-markdown-studio (no DSH runtime needed).
import { access, readFile, stat } from 'node:fs/promises';
import { constants } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));
assert.equal(pkg.name, 'dsh-markdown-studio');
assert.equal(pkg.dsh.bundle.patch, 'cordis.patch.yml');
assert.equal(pkg.dsh.client.platform, 'web');

const files = ['lib/index.js', 'lib/client.js', 'lib/icon.svg', 'cordis.patch.yml', 'README.md'];
for (const rel of files) {
  const full = join(root, rel);
  await access(full, constants.R_OK);
  const info = await stat(full);
  assert.ok(info.size > 0, `${rel} is empty`);
  console.log(`ok ${rel} (${info.size} bytes)`);
}
for (const rel of ['lib/index.js', 'lib/client.js', 'src/shared/theme.mjs', 'scripts/build.mjs', 'scripts/check.mjs']) {
  execFileSync(process.execPath, ['--check', join(root, rel)], { stdio: 'inherit' });
}
const host = await readFile(join(root, 'lib/index.js'), 'utf8');
assert.ok(!host.includes('@deepseek-ai/dsh-tools'), 'host must stay free of runtime @deepseek-ai imports');
assert.ok(host.includes('markdown_theme_get') && host.includes('markdown_theme_set'));
const client = await readFile(join(root, 'lib/client.js'), 'utf8');
assert.ok(client.includes('conversation.chat.markdown.fence') || client.includes('markdown.fence'), 'client must register fence layer');
assert.ok(client.includes('dsh-ms-mermaid'), 'client must include Mermaid card');
console.log('ARTIFACT CHECK PASS');

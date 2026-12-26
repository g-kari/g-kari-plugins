import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const name = 'web-development-workflow';
const folder = resolve(root, name);
const read = path => readFileSync(resolve(root, path), 'utf8');
const json = path => JSON.parse(read(path));

test('web workflow is discoverable in both catalogs with synchronized manifests', () => {
  for (const [catalog, path] of [
    ['.claude-plugin/marketplace.json', './' + name],
    ['.agents/plugins/marketplace.json', { source: 'local', path: './' + name }],
  ]) {
    const entries = json(catalog).plugins.filter(x => x.name === name);
    assert.equal(entries.length, 1);
    assert.deepEqual(entries[0].source, path);
  }
  const portable = json(name + '/plugin.json');
  const legacy = json(name + '/.claude-plugin/plugin.json');
  const overlay = json(name + '/.codex-plugin/plugin.json');
  for (const m of [portable, legacy, overlay]) {
    assert.equal(m.name, name);
    assert.equal(m.version, '0.2.0');
  }
  assert.deepEqual(portable.extensions['com.openai'].hooks, []);
  assert.deepEqual(overlay.hooks, []);
  assert.equal(overlay.skills, './skills/');
  assert.equal(legacy.hooks, undefined);
});

test('continuous work requires opt-in and checks stop before starting another task', () => {
  const skill = read(name + '/skills/' + name + '/SKILL.md');
  const section = skill.split('## 継続改善')[1]?.split('\n## ')[0];
  assert.ok(section);
  for (const rule of ['明示的に依頼', '単発', '停止指示', '重複', '探索', '提案', '着手',
    '許可範囲', '次回', '再試行', '定期実行']) assert.ok(section.includes(rule), rule);
  assert.ok(section.indexOf('停止指示') < section.indexOf('探索'));
  assert.ok(section.indexOf('提案') < section.indexOf('着手'));
});

test('package is instruction-only and does not install permissions or executable hooks', () => {
  for (const file of ['mcp.json', '.mcp.json', '.app.json', 'hooks', 'scripts']) {
    assert.equal(existsSync(resolve(folder, file)), false, file);
  }
  assert.deepEqual(readdirSync(resolve(folder, 'skills')), [name]);
  const skill = read(name + '/skills/' + name + '/SKILL.md');
  assert.match(skill, /^---\nname: web-development-workflow\ndescription: .+\n---\n/);
});

test('instruction contract preserves approved user principles and evidence boundaries', () => {
  const skill = read(name + '/skills/' + name + '/SKILL.md');
  for (const marker of [
    '単一責務', '共有ステート', '独立した評価', '最大反復回数', '無限ループは禁止',
    '決定論的', '回帰テスト', '分離環境', '実ブラウザー',
    '依頼範囲外', '承認', '評価基準を後から緩め',
    '実装完了', 'ローカル検証合格', '対象コミットのCI合格',
    'デプロイ完了', '公開先での実動作確認', '未検証',
    '利用者が本来達成したい目的',
  ]) assert.ok(skill.includes(marker), marker);
  const state = read(name + '/skills/' + name + '/references/workflow-state.md');
  for (const marker of ['acceptance', 'iteration', 'evidence', 'next_node', 'blocked', 'revision']) {
    assert.ok(state.includes(marker), marker);
  }
});

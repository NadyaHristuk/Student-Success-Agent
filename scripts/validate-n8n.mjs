import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const workflowsDir = join(root, 'n8n', 'workflows');
const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));
const templates = readJson(join(root, 'infra', 'n8n', 'credentials.template.json'));
const credentials = new Map(templates.map((item) => [item.id, item]));
assert.equal(credentials.size, templates.length, 'Duplicate credential template ID');

for (const template of templates) {
  for (const [key, value] of Object.entries(template.data ?? {})) {
    if (/^(password|apiKey)$/i.test(key)) {
      assert.ok(typeof value === 'string' && value.includes('$env.'),
        'Credential secret must be an environment reference');
    }
  }
}

const files = readdirSync(workflowsDir).filter((name) => name.endsWith('.json')).sort();
const hooks = new Map();
const pendingCalls = [];
const normalize = (path) => path.replace(/^\/+|\/+$/g, '');
const keyFor = (method, path) => method.toUpperCase() + ' ' + normalize(path);

for (const file of files) {
  const workflow = readJson(join(workflowsDir, file));
  assert.ok(Array.isArray(workflow.nodes) && workflow.nodes.length > 0, file + ': empty nodes');
  const nodes = new Set(workflow.nodes.map((node) => node.name));
  assert.equal(nodes.size, workflow.nodes.length, file + ': duplicate node name');
  const ids = new Set(workflow.nodes.map((node) => node.id));
  assert.equal(ids.size, workflow.nodes.length, file + ': duplicate node ID');

  for (const [source, outputs] of Object.entries(workflow.connections ?? {})) {
    assert.ok(nodes.has(source), file + ': missing connection source');
    for (const channel of Object.values(outputs)) {
      for (const group of channel) {
        for (const link of group ?? []) {
          assert.ok(nodes.has(link.node), file + ': missing connection target');
        }
      }
    }
  }

  for (const node of workflow.nodes) {
    for (const [type, credential] of Object.entries(node.credentials ?? {})) {
      assert.equal(credentials.get(credential.id)?.type, type, file + ': unresolved credential ID/type');
    }
    if (node.type === 'n8n-nodes-base.webhook') {
      const path = node.parameters?.path;
      assert.ok(typeof path === 'string' && normalize(path), file + ': missing webhook path');
      const key = keyFor(node.parameters?.httpMethod ?? 'GET', path);
      assert.ok(!hooks.has(key), 'Duplicate webhook: ' + key);
      hooks.set(key, file);
    }
    if (node.type === 'n8n-nodes-base.httpRequest') {
      const url = node.parameters?.url;
      if (typeof url === 'string' && url.startsWith('http://localhost:5678/webhook/')) {
        const path = url.slice('http://localhost:5678/webhook/'.length);
        pendingCalls.push({ key: keyFor(node.parameters?.method ?? 'GET', path), file });
      }
    }
  }
}

for (const endpoint of [
  'planner/batch', 'planner/analyze', 'planner/results', 'planner/status',
  'observer/run', 'analyst/run', 'strategy/run', 'communicator/run',
]) {
  assert.ok(hooks.has(keyFor('POST', endpoint)), 'Missing required webhook: ' + endpoint);
}
for (const { key, file } of pendingCalls) {
  assert.ok(hooks.has(key), file + ': unresolved local webhook: ' + key);
}
console.log('Validated ' + files.length + ' workflows, ' + hooks.size +
  ' webhooks, ' + pendingCalls.length + ' local calls and credential references.');

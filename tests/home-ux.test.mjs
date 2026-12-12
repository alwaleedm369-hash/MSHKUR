import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');

test('the photo workspace is the public first screen', () => {
  assert.match(app, /useState<Screen>\('studio'\)/);
});

test('the public shell does not render brand lockup or bottom navigation', () => {
  assert.doesNotMatch(app, /<button className="brand"/);
  assert.doesNotMatch(app, /className="workspace-dock"/);
});

test('the main photo workspace does not present unrelated stock photos as a before/after sample', () => {
  assert.doesNotMatch(app, /className="visual-inspiration"/);
  assert.doesNotMatch(app, /const DEMO\s*=/);
});

test('the explore-services action opens a real service catalogue with honest availability states', () => {
  assert.match(app, /goTo\('services'\)/);
  assert.match(app, /screen === 'services'/);
  assert.match(app, /Not connected yet/);
});

test('both the normal app and direct batch-studio route are behind the same session gate', async () => {
  const main = await readFile(new URL('../src/main.tsx', import.meta.url), 'utf8');
  const root = await readFile(new URL('../src/AuthenticatedRoot.tsx', import.meta.url), 'utf8');
  assert.match(main, /AuthenticatedRoot/);
  assert.ok(root.includes("fetch('/api/auth/me'"));
  assert.ok(root.includes("params.get('studio') === 'vehicle-batch'"));
  assert.match(root, /<VehicleBatchStudio onLogout=/);
  assert.match(root, /<App onLogout=/);
});

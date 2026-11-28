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

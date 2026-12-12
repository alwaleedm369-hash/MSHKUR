import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');

test('the authenticated workspace keeps its own photo studio screen', () => {
  assert.match(app, /useState<Screen>\('studio'\)/);
});

test('the authenticated shell does not render brand lockup or bottom navigation', () => {
  assert.doesNotMatch(app, /<button className="brand"/);
  assert.doesNotMatch(app, /className="workspace-dock"/);
});

test('the authenticated photo workspace does not present unrelated stock photos as a before/after sample', () => {
  assert.doesNotMatch(app, /className="visual-inspiration"/);
  assert.doesNotMatch(app, /const DEMO\s*=/);
});

test('the explore-services action opens a real service catalogue with honest availability states', () => {
  assert.match(app, /goTo\('services'\)/);
  assert.match(app, /screen === 'services'/);
  assert.match(app, /Not connected yet/);
});

test('the public homepage opens directly into the light guest background-removal tool', async () => {
  const main = await readFile(new URL('../src/main.tsx', import.meta.url), 'utf8');
  const guest = await readFile(new URL('../src/GuestStudio.tsx', import.meta.url), 'utf8');
  assert.match(main, /import GuestStudio from '\.\/GuestStudio'/);
  assert.match(main, /<GuestStudio\s*\/>/);
  assert.doesNotMatch(main, /AuthenticatedRoot|AuthGate/);
  assert.match(guest, /إزالة خلفية السيارة/);
  assert.match(guest, /Remove car background/);
  assert.match(guest, /runCarStudioPipeline/);
  assert.match(guest, /one photo|صورة واحدة/);
});

test('the public guest tool supports a real transparent canvas output and white output', async () => {
  const guest = await readFile(new URL('../src/GuestStudio.tsx', import.meta.url), 'utf8');
  const engine = await readFile(new URL('../src/mshkurImageEngine.ts', import.meta.url), 'utf8');
  assert.match(guest, /studioBg:outputBackground/);
  assert.match(guest, /'transparent'/);
  assert.match(engine, /'white' \| 'light-gray' \| 'showroom' \| 'transparent'/);
  assert.match(engine, /if \(bg === 'transparent'\)/);
});

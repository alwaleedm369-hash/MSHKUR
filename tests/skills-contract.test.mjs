import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const registry = JSON.parse(fs.readFileSync(path.join(root, 'skills/registry.json'), 'utf8'));

test('every skill has id, name, entrypoint and category', () => {
  assert.ok(Array.isArray(registry) && registry.length >= 5);
  for (const s of registry) {
    assert.ok(s.id, 'missing id');
    assert.ok(s.name, s.id);
    assert.ok(s.entrypoint, s.id);
    assert.ok(s.category, s.id);
  }
});

test('browser background-remove is marked browser runtime', () => {
  const bg = registry.find((s) => s.id === 'background-remove');
  assert.ok(bg);
  assert.equal(bg.runtime, 'browser');
  assert.match(bg.entrypoint, /browser|bg0/i);
});

test('car-studio-pipeline is browser and points at mshkur engine', () => {
  const p = registry.find((s) => s.id === 'car-studio-pipeline');
  assert.ok(p);
  assert.equal(p.runtime, 'browser');
  assert.match(String(p.entrypoint), /mshkurImageEngine|browser/);
});

test('license-plate-blur-region is server-executable builtin', () => {
  const p = registry.find((s) => s.id === 'license-plate-blur-region');
  assert.ok(p);
  assert.equal(p.entrypoint, 'builtin:license-plate-blur-region');
  assert.notEqual(p.runtime, 'browser');
});

test('no skill declares a paid external image API', () => {
  const banned = /remove\.bg|clipdrop|cloudinary.*ai|photoroom/i;
  for (const s of registry) {
    const blob = JSON.stringify(s);
    assert.equal(banned.test(blob), false, s.id);
  }
});


test('Founder skill is registered and defines evidence-led repair workflow', () => {
  const founder = registry.find((s) => s.id === 'founder');
  assert.ok(founder);
  assert.equal(founder.category, 'engineering-operations');
  assert.equal(founder.entrypoint, 'docs:skills/founder/SKILL.md');
  const skillDoc = fs.readFileSync(path.join(root, 'skills/founder/SKILL.md'), 'utf8');
  assert.match(skillDoc, /تحليل السبب الجذري/);
  assert.match(skillDoc, /التحقق بعد الإصلاح/);
  assert.match(skillDoc, /لا تختلق نتائج أو اختبارات/);
});


test('market opportunity and viral growth skills are registered with matching playbooks', () => {
  const market = registry.find((s) => s.id === 'market-opportunity-research');
  const viral = registry.find((s) => s.id === 'viral-growth-lab');
  assert.ok(market);
  assert.ok(viral);
  assert.equal(market.entrypoint, 'docs:skills/market-opportunity-research/SKILL.md');
  assert.equal(viral.entrypoint, 'docs:skills/viral-growth-lab/SKILL.md');
  const marketDoc = fs.readFileSync(path.join(root, 'skills/market-opportunity-research/SKILL.md'), 'utf8');
  const viralDoc = fs.readFileSync(path.join(root, 'skills/viral-growth-lab/SKILL.md'), 'utf8');
  assert.match(marketDoc, /لا تخترع أرقام سوق/);
  assert.match(marketDoc, /شرط إيقاف/);
  assert.match(viralDoc, /لا تشتري متابعين/);
  assert.match(viralDoc, /مقياس النجاح/);
});

test('ad template gallery defaults to size 2 and exposes close and choose actions', () => {
  const gallery = fs.readFileSync(path.join(root, 'src/apps/ad-studio/TemplateGallery.tsx'), 'utf8');
  assert.match(gallery, /useState<1 \| 2 \| 3>\(2\)/);
  assert.match(gallery, /setOpened\(null\)/);
  assert.match(gallery, /choose\(active\.id\)/);
  assert.match(gallery, /aria-modal="true"/);
});


test('clean replica engineering skill is registered and defines 11 clean-room modules', () => {
  const replica = registry.find((s) => s.id === 'clean-replica-engineering');
  assert.ok(replica);
  assert.equal(replica.entrypoint, 'docs:skills/clean-replica-engineering/SKILL.md');
  const doc = fs.readFileSync(path.join(root, 'skills/clean-replica-engineering/SKILL.md'), 'utf8');
  assert.match(doc, /الوحدات الإحدى عشرة المدمجة/);
  assert.match(doc, /لا تنسخ الشيفرة المصدرية الخاصة/);
  assert.match(doc, /Feature Gap Analysis/);
  assert.match(doc, /Test & Accessibility Matrix/);
});


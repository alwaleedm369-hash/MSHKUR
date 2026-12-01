import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const sourceUrl = 'https://at.adobe.com/pIVXfz9lAPFiVcQt';
const tempRoot = join(tmpdir(), 'mshkur-stitch-build');
const zipPath = join(tempRoot, 'stitch.zip');
const unpackPath = join(tempRoot, 'unpacked');
mkdirSync(tempRoot, { recursive: true });
const response = await fetch(sourceUrl, { redirect: 'follow' });
if (!response.ok) throw new Error('Unable to download the Stitch reference package: HTTP ' + response.status);
writeFileSync(zipPath, Buffer.from(await response.arrayBuffer()));
rmSync(unpackPath, { recursive: true, force: true });
mkdirSync(unpackPath, { recursive: true });
execFileSync('unzip', ['-q', zipPath, '-d', unpackPath]);
const sourceDir = join(unpackPath, 'stitch_modern_clean_homepage_ui');
if (!readdirSync(sourceDir).length) throw new Error('The Stitch archive is empty.');
const publicRoot = resolve('public');
const screenRoot = join(publicRoot, 'stitch');
const assetRoot = join(publicRoot, 'stitch-assets');
rmSync(screenRoot, { recursive: true, force: true });
rmSync(assetRoot, { recursive: true, force: true });
mkdirSync(screenRoot, { recursive: true });
mkdirSync(assetRoot, { recursive: true });
let sharedImage = null;
let screenCount = 0;
for (const folder of readdirSync(sourceDir, { withFileTypes: true })) {
 if (!folder.isDirectory()) continue;
 const file = join(sourceDir, folder.name, 'code.html');
 let html;
 try { html = readFileSync(file, 'utf8'); } catch { continue; }
 const pattern = /data:image\/(?:png|jpeg|jpg);base64,[A-Za-z0-9+/=]+/g;
 html = html.replace(pattern, match => {
  const encoded = match.slice(match.indexOf(',') + 1);
  if (encoded.length < 100000) return match;
  if (!sharedImage) sharedImage = Buffer.from(encoded, 'base64');
  return '/stitch-assets/car-stage.png';
 });
 const outDir = join(screenRoot, folder.name);
 mkdirSync(outDir, { recursive: true });
 writeFileSync(join(outDir, 'code.html'), html);
 screenCount++;
}
if (sharedImage) writeFileSync(join(assetRoot, 'car-stage.png'), sharedImage);
if (screenCount !== 23) throw new Error('Expected 23 Stitch screens, found ' + screenCount);
console.log('Prepared ' + screenCount + ' Stitch screens and shared assets.');

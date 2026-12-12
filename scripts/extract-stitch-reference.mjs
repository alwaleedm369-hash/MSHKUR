import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const sourceUrl = 'https://at.adobe.com/pIVXfz9lAPFiVcQt';
const tempRoot = join(tmpdir(), 'mshkur-stitch-build');
const zipPath = join(tempRoot, 'stitch.zip');
const unpackPath = join(tempRoot, 'unpacked');
const stageRoot = join(tempRoot, 'prepared');
const screenRoot = resolve('public/stitch');
const assetRoot = resolve('public/stitch-assets');
const expectedFolders = ['mshkur_3','mshkur_5','mshkur_6','mshkur_1','mshkur_2','_1','_2','mshkur_7','mshkur_8','_3','_8','_6','_7','bs_p03_p04','google_bs_p05','_4','mshkur_iai','iai_1','iai_2','m05_m09','_5','whatsapp_google','mshkur_4'];

function keepBuildableReferenceFallback() {
  mkdirSync(screenRoot, { recursive: true });
  for (const folder of expectedFolders) {
    const outDir = join(screenRoot, folder);
    const outputFile = join(outDir, 'code.html');
    if (existsSync(outputFile)) continue;
    mkdirSync(outDir, { recursive: true });
    writeFileSync(outputFile, `<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>مرجع تصميم مشكور</title>
<style>:root{color-scheme:dark;font-family:system-ui,sans-serif;background:#101114;color:#f4f4f5}*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px}main{max-width:440px;text-align:center;padding:28px;border:1px solid #34363c;border-radius:22px;background:#191b20}small{color:#a1a1aa;letter-spacing:.08em}h1{font-size:22px;margin:14px 0 8px}p{color:#c4c4cc;line-height:1.8;font-size:14px}</style></head>
<body><main><small>MSHKUR · DESIGN REFERENCE</small><h1>مرجع التصميم غير متاح مؤقتاً</h1><p>تعذر الوصول إلى حزمة Adobe Stitch. لم تتأثر واجهة مشكور أو ملفات المستخدم. أعد المحاولة عند توفر مصدر التصميم.</p></main></body></html>`);
  }
  console.warn('Adobe Stitch source unavailable. Existing references were preserved; placeholders were created only for missing screens.');
}

async function main() {
  mkdirSync(tempRoot, { recursive: true });
  try {
    const response = await fetch(sourceUrl, { redirect: 'follow' });
    if (!response.ok) throw new Error('Adobe Stitch returned HTTP ' + response.status);
    writeFileSync(zipPath, Buffer.from(await response.arrayBuffer()));
    rmSync(unpackPath, { recursive: true, force: true });
    mkdirSync(unpackPath, { recursive: true });
    execFileSync('unzip', ['-q', zipPath, '-d', unpackPath]);
    const sourceDir = join(unpackPath, 'stitch_modern_clean_homepage_ui');
    if (!existsSync(sourceDir)) throw new Error('The expected Stitch package folder is missing.');

    rmSync(stageRoot, { recursive: true, force: true });
    const stagedScreens = join(stageRoot, 'stitch');
    const stagedAssets = join(stageRoot, 'stitch-assets');
    mkdirSync(stagedScreens, { recursive: true });
    mkdirSync(stagedAssets, { recursive: true });
    let sharedImage = null;
    let screenCount = 0;
    for (const folder of readdirSync(sourceDir, { withFileTypes: true })) {
      if (!folder.isDirectory()) continue;
      const file = join(sourceDir, folder.name, 'code.html');
      let html;
      try { html = readFileSync(file, 'utf8'); } catch { continue; }
      const pattern = /data:image\\/(?:png|jpeg|jpg);base64,[A-Za-z0-9+/=]+/g;
      html = html.replace(pattern, match => {
        const encoded = match.slice(match.indexOf(',') + 1);
        if (encoded.length < 100000) return match;
        if (!sharedImage) sharedImage = Buffer.from(encoded, 'base64');
        return '/stitch-assets/car-stage.png';
      });
      const outDir = join(stagedScreens, folder.name);
      mkdirSync(outDir, { recursive: true });
      writeFileSync(join(outDir, 'code.html'), html);
      screenCount++;
    }
    if (screenCount !== expectedFolders.length) throw new Error('Expected ' + expectedFolders.length + ' Stitch screens, found ' + screenCount + '.');
    if (sharedImage) writeFileSync(join(stagedAssets, 'car-stage.png'), sharedImage);

    // Replace public assets only after a complete, validated download.
    rmSync(screenRoot, { recursive: true, force: true });
    rmSync(assetRoot, { recursive: true, force: true });
    cpSync(stagedScreens, screenRoot, { recursive: true });
    cpSync(stagedAssets, assetRoot, { recursive: true });
    console.log('Prepared ' + screenCount + ' Stitch screens and shared assets.');
  } catch (error) {
    console.warn('Stitch reference preparation skipped:', error instanceof Error ? error.message : String(error));
    keepBuildableReferenceFallback();
  }
}
await main();

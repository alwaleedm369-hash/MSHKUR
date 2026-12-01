import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve, sep } from 'node:path';
import { gunzipSync } from 'node:zlib';

const archivePath = resolve('design-reference/stitch-reference.tar.gz');
const outputRoot = resolve('public');
const tar = gunzipSync(readFileSync(archivePath));
let offset = 0;
let extracted = 0;
while (offset + 512 <= tar.length) {
  const header = tar.subarray(offset, offset + 512);
  if (header.every(byte => byte === 0)) break;
  const name = header.subarray(0, 100).toString('utf8').replace(/\0.*$/, '');
  const prefix = header.subarray(345, 500).toString('utf8').replace(/\0.*$/, '');
  const relative = prefix ? `${prefix}/${name}` : name;
  const sizeText = header.subarray(124, 136).toString('utf8').replace(/\0.*$/, '').trim();
  const size = Number.parseInt(sizeText || '0', 8) || 0;
  const type = header[156];
  const destination = resolve(outputRoot, relative);
  if (destination !== outputRoot && !destination.startsWith(outputRoot + sep)) throw new Error(`Unsafe archive path: ${relative}`);
  if (type === 0 || type === 48) {
    mkdirSync(dirname(destination), { recursive: true });
    writeFileSync(destination, tar.subarray(offset + 512, offset + 512 + size));
    extracted++;
  } else if (type === 53) {
    mkdirSync(destination, { recursive: true });
  }
  offset += 512 + Math.ceil(size / 512) * 512;
}
console.log(`Prepared ${extracted} Stitch reference files in public/.`);

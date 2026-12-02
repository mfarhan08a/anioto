// Generate language data, not song/anime mappings. Normal builds use the committed asset.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { gunzipSync, gzipSync } from 'node:zlib';
import path from 'node:path';

const url = 'https://registry.npmjs.org/kuromoji/-/kuromoji-0.1.2.tgz';
const integrity = 'V0dUf+C2LpcPEXhoHLMAop/bOht16Dyr+mDiIE39yX3vqau7p80De/koFqpiTcL1zzdZlc3xuHZ8u5gjYRfFaQ==';
await mkdir('local-data', { recursive: true });
const archive = path.resolve('local-data/kuromoji-0.1.2.tgz');
let bytes;
try { bytes = await readFile(archive); } catch {
  const response = await fetch(url, { signal: AbortSignal.timeout(60_000) });
  if (!response.ok) throw new Error(`Dictionary download failed: ${response.status}`);
  bytes = Buffer.from(await response.arrayBuffer());
  if (createHash('sha512').update(bytes).digest('base64') !== integrity) throw new Error('Dictionary source integrity mismatch');
  await writeFile(archive, bytes);
}
if (createHash('sha512').update(bytes).digest('base64') !== integrity) throw new Error('Dictionary source integrity mismatch');
const entry = name => execFileSync('tar', ['-xzOf', archive, `package/${name}`], { maxBuffer: 50 * 1024 * 1024 });
const records = gunzipSync(entry('dict/tid_pos.dat.gz')).toString('utf8').replace(/\0+$/, '').split('\0');
const readings = new Map();
for (const line of records) {
  const fields = line.split(',');
  const [surface] = fields;
  const reading = fields[8];
  if (!/\p{Script=Han}/u.test(surface ?? '') || !reading || !/^[\p{Script=Katakana}ー]+$/u.test(reading)) continue;
  const values = readings.get(surface) ?? new Set();
  values.add(reading);
  readings.set(surface, values);
}
const entries = [...readings].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0).map(([surface, values]) => [surface, [...values].sort()]);
const data = gzipSync(JSON.stringify({ version: 1, entries }), { level: 9 });
await writeFile('public/japanese-readings.json.gz', data);
await writeFile('public/japanese-readings-NOTICE.txt', Buffer.concat([
  Buffer.from('Anioto Japanese reading index, derived from the kuromoji 0.1.2 IPADIC data.\nModified: retain surface/readings only; remove morphology and duplicate readings.\nSource: ' + url + '\n\n'),
  entry('NOTICE.md'), Buffer.from('\n\n'), entry('LICENSE-2.0.txt'),
]));
const report = { source: url, sourceSha512: integrity, entries: entries.length, compressedBytes: data.length, sha256: createHash('sha256').update(data).digest('hex') };
await writeFile('docs/JAPANESE_READING_DATA.json', JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report));

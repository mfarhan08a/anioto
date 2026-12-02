// Live metadata verification only: no audio capture, recognition uploads, or credits.
import { build } from 'esbuild';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

await mkdir('local-data', { recursive: true });
const bundle = path.resolve('local-data/verify-six-cases.mjs');
await build({ stdin: { contents: `export { resolveAnime, clearAnimeCache } from './src/providers/anime'; export { installReadingIndex } from './src/providers/japanese-readings';`, resolveDir: process.cwd(), loader: 'ts' }, bundle: true, format: 'esm', platform: 'node', outfile: bundle });
const { resolveAnime, installReadingIndex } = await import(pathToFileURL(bundle).href);
const startLoad = performance.now();
installReadingIndex(JSON.parse(gunzipSync(await readFile('public/japanese-readings.json.gz'))));
const dictionaryLoadMs = Math.round(performance.now() - startLoad);
const cases = [
  { title: 'Gekijoron', artist: 'ZAQ', id: 15451, kind: 'possible' },
  { title: 'アキハバラ☆だんす☆なう!!', artist: 'Oreno Imoutoga Konnani Kawaii Wakeganai', id: 8769, kind: 'possible' },
  { title: 'ずっと Only You', artist: '有頂天BOYS', id: 21321, kind: 'confirmed' },
  { title: '夜明け生まれ来る少女 (Instrumental)', artist: 'Yoko Takahashi', id: 355, kind: 'version' },
  { title: '終ワリノ歌', artist: 'Kenichirou Suehiro', id: 99420, kind: 'confirmed' },
  { title: 'Ashiato - Footprints', artist: 'the peggies', id: 117193, kind: 'possible' },
];
const observations = [];
for (const { id, kind, ...song } of cases) {
  const start = performance.now();
  try {
    const matches = await resolveAnime(song);
    observations.push({ song, elapsedMs: Math.round(performance.now() - start), expectedId: id, expectedKind: kind, passed: matches.some(match => match.id === id && match.matchKind === kind), matches });
  } catch (error) { observations.push({ song, passed: false, error: String(error) }); }
}
const report = { date: new Date().toISOString(), scope: 'Live metadata, using the full bundled reading index; not a browser capture or recognition test.', dictionaryLoadMs, observations };
await writeFile('docs/SIX_CASES_LIVE_RESULTS.json', JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
if (observations.some(item => !item.passed)) process.exitCode = 1;

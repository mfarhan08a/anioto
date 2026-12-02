// Live metadata only; no audio capture or recognition request.
import { build } from 'esbuild';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

await mkdir('local-data', { recursive: true });
const bundle = path.resolve('local-data/verify-recording-labels.mjs');
await build({ stdin: { contents: `export { resolveAnime } from './src/providers/anime'; export { installReadingIndex } from './src/providers/japanese-readings';`, resolveDir: process.cwd(), loader: 'ts' }, bundle: true, format: 'esm', platform: 'node', outfile: bundle });
const { resolveAnime, installReadingIndex } = await import(pathToFileURL(bundle).href);
installReadingIndex(JSON.parse(gunzipSync(await readFile('public/japanese-readings.json.gz'))));
const cases = [
  { title: 'POP IN 2 -ルビー Solo Ver.-', artist: 'B小町 ルビー(CV:伊駒ゆりえ)', expected: /Oshi no Ko/i, kind: 'possible' },
  { title: 'World Is Mine (Kaguya&Yachiyo Runami Ver.) [Cpk! Remix]', artist: 'ryo, Kaguya(cv.Yuko Natsuyoshi) & Yachiyo Runami(cv.Saori Hayami)', expected: /Cosmic Princess Kaguya/i, kind: 'confirmed' },
  { title: 'おいで!妖精の森', artist: 'gdgd妖精s(三森すずこ/水原薫/明坂聡美)', expected: /gdgd Fairies/i, kind: 'possible' },
  { title: 'Everlasting Song', artist: 'FictionJunction ASUKA', expected: /Elemental Gelade/i, kind: 'version' },
  { title: "I'm the only ghost", artist: 'SICK HACK', expected: /Bocchi the Rock/i, kind: 'confirmed' },
  { title: 'will -TV size-(俺の妹がこんなに可愛いわけがない。)', artist: '高坂桐乃(竹達彩奈)', expected: /Oreimo.*2/i, kind: 'version' },
];
const observations = [];
for (const { expected, kind, ...song } of cases) {
  const start = performance.now();
  try {
    const matches = await resolveAnime(song);
    observations.push({ song, elapsedMs: Math.round(performance.now() - start), expected: expected.source, kind, passed: matches.some(m => expected.test(m.title) && m.matchKind === kind), matches });
  } catch (error) { observations.push({ song, elapsedMs: Math.round(performance.now() - start), passed: false, error: String(error) }); }
}
await writeFile('docs/RECORDING_LABELS_LIVE_RESULTS.json', JSON.stringify({ date: new Date().toISOString(), scope: 'Live metadata using bundled reading index; not browser capture or recognition.', observations }, null, 2) + '\n');
for (const item of observations) console.log(JSON.stringify({ ...item, matches: item.matches?.map(m => ({ id: m.id, title: m.title, kind: m.matchKind })) }));
if (observations.some(item => !item.passed)) process.exitCode = 1;

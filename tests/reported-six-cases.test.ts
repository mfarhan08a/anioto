import { afterEach, expect, it, vi } from 'vitest';
import { resolveAnisongDB } from '../src/providers/anisongdb';
import { installReadingIndex, resetReadingIndex } from '../src/providers/japanese-readings';
import { possibleTitleSpelling, releaseTitleClue } from '../src/providers/credit-matching';
afterEach(() => { vi.unstubAllGlobals(); resetReadingIndex(); });
const credit = (songName: string, songArtist: string, id: number, animeJPName = '') => ({
  songName, songArtist, animeJPName, animeENName: 'Source anime', linked_ids: { anilist: id },
});
const cases = [
  ['Gekijoron', 'ZAQ', credit('Gekijouron', 'ZAQ', 15451), 'possible'],
  ['アキハバラ☆だんす☆なう!!', 'Oreno Imoutoga Konnani Kawaii Wakeganai', credit('Akihabara☆Dance☆Now!!', 'Ayana Taketatsu, Kana Hanazawa, Hitomi Nabatame', 8769, 'Ore no Imouto ga Konnani Kawaii Wake ga Nai'), 'possible'],
  ['ずっと Only You', '有頂天BOYS', credit('Zutto Only You', 'Uchouten BOYS', 21321), 'confirmed'],
  ['夜明け生まれ来る少女 (Instrumental)', 'Yoko Takahashi', credit('Yoake Umare Kuru Shoujo', 'Yoko Takahashi', 355), 'version'],
  ['終ワリノ歌', 'Kenichirou Suehiro', credit('Owari no Uta', 'MAYUKO & Luminous', 99420), 'confirmed'],
  ['Ashiato - Footprints', 'the peggies', credit('Ashiato', 'the peggies', 117193), 'possible'],
] as const;
it.each(cases)('resolves %s using shared metadata matching with appropriate confidence', async (title, artist, row, matchKind) => {
  installReadingIndex({ version: 1, entries: [['夜明け', ['ヨアケ']], ['生まれ', ['ウマレ']], ['来る', ['クル', 'キタル']], ['少女', ['ショウジョ']], ['有頂天', ['ウチョウテン']]] });
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify([row]))));
  await expect(resolveAnisongDB({ title, artist })).resolves.toMatchObject([{ id: row.linked_ids.anilist, matchKind }]);
});
it('does not confirm vowel folds or bilingual prefixes as exact title identities', () => {
  expect(possibleTitleSpelling('Gekijoron', 'Gekijouron')).toBe(true);
  expect(possibleTitleSpelling('Ashiato - Footprints', 'Ashiato')).toBe(true);
  expect(possibleTitleSpelling('Ashiato Forever', 'Ashiato')).toBe(false);
  expect(possibleTitleSpelling('Soul', 'Sol')).toBe(false);
});
it('requires both an exact anime release name and a distinctive title token for a contextual clue', () => {
  expect(releaseTitleClue('Akihabara Dansu Nau', 'Unrelated artist', 'Akihabara Dance Now', ['Oreimo'])).toBe(false);
  expect(releaseTitleClue('Different Song', 'Oreimo', 'Akihabara Dance Now', ['Oreimo'])).toBe(false);
  expect(releaseTitleClue('Love Song', 'Oreimo', 'Love Story', ['Oreimo'])).toBe(false);
});

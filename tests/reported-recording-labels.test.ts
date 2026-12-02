import { afterEach, expect, it, vi } from 'vitest';
import { baseRecordingTitle } from '../src/providers/song-titles';
import { resolveAnisongDB } from '../src/providers/anisongdb';
import { resolveSupplemental } from '../src/providers/supplemental-songs';
import { performerNames, samePerformers, possibleTitleSpelling } from '../src/providers/credit-matching';
import { installReadingIndex, resetReadingIndex } from '../src/providers/japanese-readings';

afterEach(() => { vi.unstubAllGlobals(); resetReadingIndex(); });
const row = (songName: string, songArtist: string, id: number) => ({ songName, songArtist, animeENName: 'Source anime', linked_ids: { anilist: id } });

it('removes explicit compact solo and TV labels while preserving ordinary title content', () => {
  expect(baseRecordingTitle('POP IN 2 -ルビー Solo Ver.-')).toBe('POP IN 2');
  expect(baseRecordingTitle('will -TV size-(俺の妹がこんなに可愛いわけがない。)')).toBe('will');
  expect(baseRecordingTitle('Theme~english edition')).toBe('Theme');
  expect(baseRecordingTitle('Love - Forever')).toBeUndefined();
  expect(baseRecordingTitle('will (Different Song)')).toBeUndefined();
});

it('discovers a solo release without confirming the singer as the full group', async () => {
  const fetchMock = vi.fn(async (_url: unknown, init?: RequestInit) => {
    const body = JSON.parse(String(init?.body));
    return new Response(JSON.stringify(body.song_name_search_filter?.search === 'POP IN 2'
      ? [row('POP IN 2', 'B-Komachi', 166531)] : []));
  });
  vi.stubGlobal('fetch', fetchMock);
  await expect(resolveAnisongDB({ title: 'POP IN 2 -ルビー Solo Ver.-', artist: 'B小町 ルビー(CV:伊駒ゆりえ)' }))
    .resolves.toMatchObject([{ id: 166531, matchKind: 'possible' }]);
  expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body)).song_name_search_filter.search).toBe('POP IN 2');
});

it('retains a version match for explicit source language editions and the correct performer', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify([
    row('everlasting song~japanese edition', 'FictionJunction ASUKA', 1250),
    row('everlasting song~english edition', 'FictionJunction ASUKA', 1250),
  ]))));
  await expect(resolveAnisongDB({ title: 'Everlasting Song', artist: 'FictionJunction ASUKA' }))
    .resolves.toMatchObject([{ id: 1250, matchKind: 'version' }]);
});

it('parses explicit CV and Japanese group-member credits without replacing a solo singer with a cast', () => {
  expect(performerNames('高坂桐乃(竹達彩奈)')).toEqual(['竹達彩奈']);
  expect(performerNames('gdgd妖精s(三森すずこ/水原薫/明坂聡美)')).toEqual(['三森すずこ', '水原薫', '明坂聡美']);
  installReadingIndex({ version: 1, entries: [['三森', ['ミモリ']], ['水原', ['ミズハラ']], ['薫', ['カオル']], ['明坂', ['アケサカ']], ['聡美', ['サトミ']]] });
  const lineup = [['Satomi Akesaka'], ['Kaoru Mizuhara'], ['Suzuko Mimori']];
  expect(samePerformers('gdgd妖精s(三森すずこ/水原薫/明坂聡美)', lineup)).toBe(true);
  expect(samePerformers('三森すずこ', lineup)).toBe(false);
  expect(possibleTitleSpelling('おいで!ようせいのもり', 'Oide yo! Yousei no Mori')).toBe(true);
  expect(possibleTitleSpelling('Oide Different Song', 'Oide yo! Yousei no Mori')).toBe(false);
});

it('matches a compact TV release through its explicit actor credit, not unrelated WILL songs', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify([
    row('will', 'Ayana Taketatsu', 13659), row('WILL', 'TRUE', 103047),
  ]))));
  const matches = await resolveAnisongDB({ title: 'will -TV size-(俺の妹がこんなに可愛いわけがない。)', artist: '高坂桐乃(竹達彩奈)' });
  expect(matches).toMatchObject([{ id: 13659, matchKind: 'version' }]);
});

it('limits the reviewed CPK credit to the exact recording and performer release', () => {
  const artist = 'ryo, Kaguya(cv.Yuko Natsuyoshi) & Yachiyo Runami(cv.Saori Hayami)';
  expect(resolveSupplemental({ title: 'World Is Mine (Kaguya&Yachiyo Runami Ver.) [Cpk! Remix]', artist }, 'fallback'))
    .toMatchObject([{ title: 'Cosmic Princess Kaguya!', matchKind: 'confirmed' }]);
  expect(resolveSupplemental({ title: 'World Is Mine', artist }, 'fallback')).toEqual([]);
  expect(resolveSupplemental({ title: 'World Is Mine (Kaguya&Yachiyo Runami Ver.) [Cpk! Remix]', artist: 'Unrelated singer' }, 'fallback')).toEqual([]);
});

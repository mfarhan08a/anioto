import { afterEach, expect, it, vi } from 'vitest';
import { installReadingIndex, prepareJapaneseReadings, readingVariants, resetReadingIndex } from '../src/providers/japanese-readings';
import { sameScriptText } from '../src/providers/credit-matching';
afterEach(() => { resetReadingIndex(); vi.unstubAllGlobals(); });

const small = { version: 1, entries: [
  ['夜明け', ['ヨアケ']], ['生まれ', ['ウマレ']], ['来る', ['キタル', 'クル']], ['少女', ['ショウジョ']], ['有頂天', ['ウチョウテン']],
] };
it('combines general lexical readings while retaining alternatives and unknown kanji', () => {
  installReadingIndex(small);
  expect(sameScriptText('夜明け生まれ来る少女', 'Yoake Umare Kuru Shoujo')).toBe(true);
  expect(sameScriptText('有頂天BOYS', 'Uchouten BOYS')).toBe(true);
  expect(readingVariants('未知の名前')).toEqual(expect.arrayContaining(['未知の名前']));
  expect(sameScriptText('未知', 'Made up reading')).toBe(false);
});
it('bounds reading variants and rejects malformed dictionaries', () => {
  installReadingIndex(small);
  expect(readingVariants('来る来る来る来る来る').length).toBeLessThanOrEqual(9);
  expect(() => installReadingIndex({ version: 1, entries: [['少女', ['not kana']]] })).toThrow('Invalid');
  expect(() => installReadingIndex({ version: 2, entries: [] })).toThrow('Invalid');
});
it('loads the bundled gzip locally once and reuses it', async () => {
  vi.stubGlobal('chrome', { runtime: { getURL: (name: string) => `chrome-extension://test/${name}` } });
  const fetchMock = vi.fn(async (_url: RequestInfo | URL) => {
    const stream = new Blob([JSON.stringify(small)]).stream().pipeThrough(new CompressionStream('gzip'));
    return new Response(stream);
  });
  vi.stubGlobal('fetch', fetchMock);
  const signal = new AbortController().signal;
  await prepareJapaneseReadings(signal);
  await prepareJapaneseReadings(signal);
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(String(fetchMock.mock.calls[0]?.[0])).toContain('japanese-readings.json.gz');
  expect(sameScriptText('少女', 'Shoujo')).toBe(true);
});
it('fails open if the data cannot load, and propagates cancellation', async () => {
  vi.stubGlobal('chrome', { runtime: { getURL: () => 'chrome-extension://test/missing' } });
  vi.stubGlobal('fetch', vi.fn(async () => new Response('', { status: 404 })));
  await expect(prepareJapaneseReadings(new AbortController().signal)).resolves.toBeUndefined();
  const controller = new AbortController(); controller.abort();
  await expect(prepareJapaneseReadings(controller.signal)).rejects.toMatchObject({ name: 'AbortError' });
});

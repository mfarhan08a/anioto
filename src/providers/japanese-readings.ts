// A bounded lexical reading index. It does not translate titles or identify people.
let index: Map<string, readonly string[]> | undefined;
let loading: Promise<boolean> | undefined;
const cache = new Map<string, string[]>();
export const hasKanji = (value: string): boolean => /\p{Script=Han}/u.test(value);

/** Also used by offline verification to load the exact bundled data. */
export function installReadingIndex(payload: unknown): void {
  if (!payload || typeof payload !== 'object' || !('version' in payload) || payload.version !== 1
    || !('entries' in payload) || !Array.isArray(payload.entries) || payload.entries.length > 300_000) throw new Error('Invalid Japanese reading data');
  const next = new Map<string, readonly string[]>();
  for (const entry of payload.entries) {
    if (!Array.isArray(entry) || typeof entry[0] !== 'string' || entry[0].length > 100 || !Array.isArray(entry[1])
      || !entry[1].length || entry[1].length > 64 || !entry[1].every((value: unknown) => typeof value === 'string' && value.length <= 100 && /^[\p{Script=Katakana}ー]+$/u.test(value))) throw new Error('Invalid Japanese reading entry');
    next.set(entry[0], entry[1]);
  }
  index = next;
  cache.clear();
}

export function resetReadingIndex(): void { index = undefined; loading = undefined; cache.clear(); }

/** Only load on a kanji miss; the ordinary recognition/search path pays no startup cost. */
export async function prepareJapaneseReadings(signal: AbortSignal): Promise<void> {
  if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
  if (index || typeof chrome === 'undefined' || !chrome.runtime?.getURL) return;
  loading ??= (async () => {
    try {
      const response = await fetch(chrome.runtime.getURL('japanese-readings.json.gz'), { signal: AbortSignal.timeout(2_000) });
      if (!response.ok || !response.body) return false;
      const decoded = response.body.pipeThrough(new DecompressionStream('gzip'));
      installReadingIndex(await new Response(decoded).json());
      return true;
    } catch { return false; }
  })();
  const loaded = await loading;
  if (!loaded) loading = undefined;
  if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
}

/** Keep at most eight lexical readings; unknown kanji are preserved, never invented. */
export function readingVariants(value: string): string[] {
  if (!index || !hasKanji(value) || value.length > 160) return [value];
  const known = cache.get(value);
  if (known) return known;
  const chars = [...value.normalize('NFKC')];
  type State = { text: string; score: number };
  const states: State[][] = Array.from({ length: chars.length + 1 }, () => []);
  states[0] = [{ text: '', score: 0 }];
  for (let start = 0; start < chars.length; start++) {
    const options = [{ length: 1, text: chars[start]!, score: hasKanji(chars[start]!) ? -20 : 0 }];
    for (let size = 1; size <= Math.min(12, chars.length - start); size++) {
      const surface = chars.slice(start, start + size).join('');
      for (const reading of index.get(surface)?.slice(0, 8) ?? []) options.push({ length: size, text: reading, score: size * size });
    }
    for (const option of options) {
      const target = states[start + option.length]!;
      for (const state of states[start]!) target.push({ text: state.text + option.text, score: state.score + option.score });
      const unique = new Map<string, State>();
      for (const state of target.sort((a, b) => b.score - a.score)) if (!unique.has(state.text)) unique.set(state.text, state);
      states[start + option.length] = [...unique.values()].slice(0, 8);
    }
  }
  const result = [...new Set([value, ...states[chars.length]!.map(state => state.text)])];
  if (cache.size >= 256) cache.delete(cache.keys().next().value!);
  cache.set(value, result);
  return result;
}

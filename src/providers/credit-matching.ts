import { toRomaji } from 'wanakana';
import { canonicalArtist } from './artist-aliases';
import { normalizeSongText } from './song-titles';
import { readingVariants } from './japanese-readings';

/** A phonetic spelling key, not a translator: kanji and English loanwords stay distinct. */
export function scriptKey(value: string): string {
  return normalizeSongText(toRomaji(value.normalize('NFKC'))).replaceAll(' ', '');
}

export function scriptKeys(value: string): string[] { return [...new Set(readingVariants(value).map(scriptKey))]; }
export function sameScriptText(a: string, b: string): boolean {
  const keys = new Set(scriptKeys(a));
  return scriptKeys(b).some(key => !!key && keys.has(key));
}

/** These are hypotheses, never confirmed title identities. Require a verified artist upstream. */
export function possibleTitleSpelling(input: string, candidate: string): boolean {
  const parts = input.normalize('NFKC').split(/\s+[-–—]\s+/);
  if (parts.length === 2 && parts[0]!.length >= 4 && sameScriptText(parts[0]!, candidate)) return true;
  // A duplicated short syllable can be a release spelling discrepancy. This is
  // only a possible match, and the caller must verify the full artist credit.
  const repeated = (value: string) => value.replace(/([a-z]{2,3})\1/g, '$1');
  const fold = (value: string) => value.replace(/ou/g, 'o').replace(/([aeiou])\1/g, '$1');
  return scriptKeys(input).some(a => scriptKeys(candidate).some(b =>
    (a.length >= 12 && b.length >= 12 && /^[a-z]+$/.test(a + b) && a !== b && repeated(a) === repeated(b))
    || (/^[a-z]{8,}$/.test(a) && /^[a-z]{8,}$/.test(b) && a !== b && fold(a) === fold(b))));
}

/** A release credited with an exact anime name can provide a cautious contextual clue. */
export function releaseTitleClue(title: string, artist: string, candidateTitle: string, animeNames: string[]): boolean {
  if (!animeNames.some(name => sameScriptText(artist, name))) return false;
  const first = normalizeSongText(toRomaji(title.normalize('NFKC'))).split(' ')[0] ?? '';
  const candidateFirst = normalizeSongText(toRomaji(candidateTitle.normalize('NFKC'))).split(' ')[0];
  return first.length >= 8 && /^[a-z]+$/.test(first) && first === candidateFirst
    && scriptKey(title) !== first && scriptKey(candidateTitle) !== first;
}

/** Split release credits only at explicit separators, taking the actor inside CV labels. */
export function performerNames(value: string): string[] {
  let normalized = value.normalize('NFKC');
  // Explicit Japanese group(member/member) credits contain the complete lineup.
  const lineup = normalized.match(/^[^()]+\(([^()]+\/[^()]+)\)$/);
  if (lineup && !/[a-z]/i.test(lineup[1]!)) normalized = lineup[1]!.replaceAll('/', ',');
  return [...new Set(normalized.split(/\s*[,、&]\s*|\s+and\s+/i).map(credit => {
    const actor = credit.match(/\(\s*CV\s*[.:：]\s*([^()]+)\)/i);
    const japaneseActor = credit.match(/^[^()]+\(([\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\s]+)\)$/u);
    return (actor?.[1] ?? japaneseActor?.[1] ?? credit).trim();
  }).filter(Boolean))];
}

/** Complete, order-independent credits only; a solo member never becomes the entire group. */
export function samePerformers(input: string, source: readonly (readonly string[])[]): boolean {
  const names = performerNames(input);
  if (names.length !== source.length || !source.length) return false;
  const nameMatches = (a: string, b: string) => {
    const left = canonicalArtist(a), right = canonicalArtist(b);
    if (sameScriptText(left, right)) return true;
    // Japanese credits use family-first order; reverse exactly two Latin name
    // tokens only when the other credit actually contains Japanese script.
    const reverse = (value: string) => /^[a-z]+ [a-z]+$/i.test(value) ? value.split(' ').reverse().join(' ') : value;
    return /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(a + b)
      && (sameScriptText(reverse(left), right) || sameScriptText(left, reverse(right)));
  };
  const unused = [...source];
  for (const name of names) {
    const index = unused.findIndex(aliases => aliases.some(alias => nameMatches(alias, name)));
    if (index < 0) return false;
    unused.splice(index, 1);
  }
  return true;
}

/** Bounded discovery strings; every response still needs a full local title check. */
export function titleDiscoveryQueries(title: string): string[] {
  const reading = readingVariants(title).find(value => !/\p{Script=Han}/u.test(value)) ?? title;
  const romanized = toRomaji(reading.normalize('NFKC'));
  const clean = normalizeSongText(romanized);
  // A complete romanized title may have different word boundaries in the catalog.
  const words = clean.split(' ').filter(word => /^[a-z0-9]{4,}$/i.test(word));
  const longest = [...words].sort((a, b) => b.length - a.length)[0];
  const prefix = /\p{Script=Han}/u.test(title) && words[0] ? words[0]
    : /[\p{Script=Hiragana}\p{Script=Katakana}]/u.test(title) && /^[a-z]{8,}$/.test(clean)
      ? clean.slice(0, 6) : longest;
  return [...new Set([clean, prefix].filter((value): value is string => !!value && value.length >= 4))]
    .filter(value => value !== title).slice(0, 2);
}

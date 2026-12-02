# Recording-label and multilingual credit failures

Analyzed 25 November 2026. All six screenshots already contain recognized songs;
their failures occur during anime metadata lookup, not capture or fingerprinting.
AnimeThemes being unavailable then exposes the primary lookup miss.

| Reported metadata | Root cause | Change and confidence |
| --- | --- | --- |
| POP IN 2 -ルビー Solo Ver.- | The suffix parser did not recognize a named solo version enclosed in compact dashes, so the first title query included release metadata. The catalog credits the full B-Komachi group. | Shared explicit solo-label parsing discovers POP IN 2. Return OSHI NO KO Seasons 2/3 as possible connections; the solo singer is not confirmed as the complete group. |
| World Is Mine … Cpk! Remix | The queried catalog lacks this particular Kaguya recording. Other songs and covers with the same base title belong to different anime. | Retain the complete recording identity. Add one reviewed fallback for the exact remix duet, supported by the official film video and release credits. Do not map every World Is Mine recording to Cosmic Princess Kaguya! |
| おいで!妖精の森 | Japanese kanji readings were not used in discovery query generation. The catalog title is Oide yo! Yousei no Mori, with an additional yo. The artist field encodes a group and full Japanese cast, whose family-first order differs from the catalog. One person's name has a non-dictionary reading. | Generate bounded discovery queries from the existing local reading index, parse explicit group(member/member) credits, and compare Japanese names against reversed two-token Latin credits. A long-title repeated-syllable discrepancy is possible only after complete performer verification. Add a source-backed Satomi Akesaka identity alias; do not teach an incorrect universal kanji reading. |
| Everlasting Song | AnisongDB stores everlasting song~japanese edition and everlasting song~english edition, rather than the unsuffixed title. Local matching rejected the artist-query results. | Recognize explicit language-edition labels on the source side as well as the input side. Return Elemental Gelade as a version connection without claiming which language was recognized. |
| I'm the only ghost / SICK HACK | The release's English translation is not a transliteration of Watashi Dake Yuurei. Phonetic conversion cannot infer it. | Add a reviewed, artist-scoped English/Japanese title identity. Continue querying the live catalog for anime associations; this alias does not hardcode an anime. |
| will -TV size-(…) / 高坂桐乃(竹達彩奈) | Compact TV-size metadata and the adjacent anime-name parentheses stayed in the title. An actor credit without an explicit CV marker stayed embedded in the character name. | Parse this explicit TV-label grammar and Japanese character(actor) notation. Use a verified Ayana Taketatsu person alias. The matching artist selects Oreimo 2 over unrelated WILL credits. |

## Evidence boundaries

Shared parsing/discovery fixes do not establish translations, personal-name
identities, or missing recording credits. The added data is deliberately separated:
one translated song identity, two person identities, and one recording-specific
anime credit. No remote translation service, new host permission, dependency, or
recognition workflow was added.

Sources:

- [Official Oshi no Ko solo release](https://ichigoproduction.com/Season2/news/index00860000.html)
- [Official Kaguya remix video](https://www.youtube.com/watch?v=g6yAXqs7GpQ)
- [Kaguya recording release](https://music.apple.com/us/song/1869843676)
- [Composer's gdgd song commentary](https://ameblo.jp/jun-otomo/entry-11462499076.html)
- [Satomi Akesaka's agency](https://amuleto.jp/talents/AkesakaSatomi.html)
- [Ayana Taketatsu's official profile](https://ayanataketatsu.jp/profile.html)
- [Aniplex's SICK HACK release announcement](https://www.aniplex.co.jp/lineup/bocchi/news/detail/?id=65945)
- [English SICK HACK release](https://music.apple.com/us/album/1759548182)
- Live source rows: AnisongDB `POST /api/search_request`, queried with duplicate
  associations retained. Full resolver observations are saved below.

## Verification

- All six exact supplied metadata cases passed against live providers; see
  `RECORDING_LABELS_LIVE_RESULTS.json`. Observed total resolver times were about
  0.6–2.0 seconds, including optional title/art enrichment.
- 442 tests across 30 files passed; statement coverage 87.82%, branch coverage
  80.52%, and line coverage 94.02%.
- All four development builds, typecheck, and lint passed. Regression tests cover
  ordinary title preservation, full lineup checks, solo/group separation, language
  edition handling, and exclusion of unrelated recordings from the Kaguya fallback.
- All 32 earlier live metadata cases also passed; see
  `RECORDING_LABELS_REGRESSIONS.json`.
- No browser audio capture/recognition test was performed for this metadata-only
  change. These results do not demonstrate store-installed operation.
- Rebuilt local development folders contain the changes. Existing submitted store
  archives were not changed. Git commit/push status must be checked separately.

Repeat with `node scripts/verify-recording-labels.mjs` using Node 22.12+.

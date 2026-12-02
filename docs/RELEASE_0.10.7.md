# Anioto 0.10.7

Prepared 2 December; dependency verification updated 3 December 2026. The
`cross-spawn@7.0.6` development-tool advisory
[GHSA-ghv9-86vm-4v8m](https://github.com/advisories/GHSA-ghv9-86vm-4v8m)
was resolved by updating the compatible lockfile entry to **7.1.2**. The stale
`@humanfs/node` retry range was corrected to match official package metadata.
A clean `npm ci`, all builds/checks, and the high/critical audit now pass. Six
moderate development advisories remain; this is not a zero-advisory claim.

This is an extension update; the existing 0.10.6 Windows
companion remains compatible for the official Edge ID. The Chrome store ID has
not been configured, so the public Edge companion must not be advertised as a
ready Chrome store installer.

## Changes

- Preserve Japanese voicing marks and compare kana, romaji, and bounded lexical
  kanji readings. Reading data loads locally only when needed, with source notices.
- Discover credits through bounded title/artist queries and retain uses across
  multiple anime. Compare complete cast lineups and explicit character/CV credits.
- Handle compact TV-size and named solo labels and language-edition differences
  on both recognized and catalog titles.
- Keep possible contextual/spelling connections distinct from confirmed matches.
- Consult live credits before reviewed fallback data. Report primary misses and
  fallback outages separately, with a short cooldown after AnimeThemes HTTP 503.
- Include reviewed translated-title/person identities and one exact recording
  credit for the Kaguya CPK remix; unrelated recordings are excluded.
- Generate visible UI version labels from the package version at build time, and
  reject package/manifest version disagreement.
- Include the Japanese reading data and third-party notices in browser packages.

Recognition providers, tab capture, privacy permissions, and companion protocol
are unchanged. Audio recognition still requires network access.

## Evidence and limitations

See `GENERAL_LOOKUP_ROOT_CAUSE.md`, `SIX_CASES_LIVE_RESULTS.json`,
`RECORDING_LABELS_ROOT_CAUSE.md`, and `RECORDING_LABELS_REGRESSIONS.json` for
metadata behavior and dated live evidence. Live metadata checks do not establish
browser capture or store-installed behavior. Latest build/test evidence is
recorded in `RELEASE_0.10.7_VERIFICATION.json`. Edge upload package contents and
checksum are recorded in `EDGE_PACKAGE_0.10.7.json`.

Verification was repeated on a fresh dependency install after the lockfile fix.
Do not overwrite published 0.10.6 archives. Store review/public availability must
be recorded separately after submission.

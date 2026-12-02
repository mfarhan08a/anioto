# Anioto agent guidance

This file applies to the entire repository. Read `CONTRIBUTING.md` and the relevant
source before changing behavior. Preserve unrelated working-tree changes.

## Product and architecture

- Brand: **anioto · アニオト**. The popup uses the Manga Mono + Accent design:
  off-white, charcoal, vermilion, bold type, and restrained halftone decoration.
- The pipeline is tab capture → song recognition → documented anime credits →
  title/artwork enrichment. Diagnose these stages separately. A recognized song
  with no anime result is not evidence of poor audio capture.
- `src/background.ts`, `src/offscreen.ts`, `src/capture.ts`, and
  `src/providers/progressive-shazam.ts` own Chromium job/capture orchestration.
- `helper/` contains the Windows recognition service and native bridge.
  SongRec is the store default; Local Shazam remains selectable in Settings.
  Both use Shazam's online catalog through unofficial integrations.
- AnisongDB is the primary anime credit provider; AnimeThemes is a fallback.
  AniList supplies anime metadata. Start with `src/providers/anime.ts`,
  `anisongdb.ts`, `credit-matching.ts`, and `song-titles.ts` for lookup failures.
- Store and development builds differ. AudD is unavailable in the first local-only
  store release; AudioTag is a development option. Do not silently change defaults,
  add cloud uploads, or imply that a local recognizer works offline.
- Edge/Chrome support tab capture. Firefox/Safari use the portable file/manual
  lookup path; do not claim equivalent capture or tested Safari packaging.

## Investigate patterns before adding exceptions

The user explicitly wants shared fixes rather than a growing song-to-anime router.

1. Reproduce with the exact recognized title, artist, and album, preserving Unicode.
2. Inspect the actual provider request and returned credits. Separate an empty
   catalog result, local matching rejection, timeout, and upstream HTTP failure.
3. Check title suffixes, Japanese normalization/readings, romanization, translated
   title variants, character/CV credits, complete cast lineups, and duplicate uses.
4. Fix the narrow shared rule and test both the reported case and a negative case.
   A fixture alone does not demonstrate that the live catalog finds a song.
5. Use supplemental credits only for verified catalog gaps, with source evidence.
   Do not add a forced anime route merely to make a screenshot case pass.

Keep these matching guarantees:

- Preserve Japanese dakuten when normalizing; do not strip decomposed voicing marks.
- Query live credits before supplemental fallbacks. Retain cross-anime uses and
  deduplicate by anime identity rather than discarding provider duplicates.
- Keep discovery bounded by request counts and deadlines. Do not fetch an entire
  catalog or expand retries without measured justification.
- A solo actor is not a complete cast. A composer is not automatically a performer.
- Partial titles, bilingual spelling clues, and release-name artist metadata may
  support a **possible** association; they must not become confirmed identities.
- Keep confirmed, alternate-version, and possible matches distinct and explainable.
- Treat outages as unavailable, not definitive negative results. Preserve the
  AnimeThemes cooldown without preventing fresh primary-provider lookups.
- WanaKana handles kana/romaji; the lazy local IPADIC reading index handles lexical
  kanji readings. Neither translates titles or establishes person identities.
- Regenerate reading data through `scripts/generate-japanese-readings.mjs`;
  preserve its pinned source verification and `public/japanese-readings-NOTICE.txt`.
  Ensure every browser build includes required data and third-party notices.

## Job lifecycle and UI

- Cancellation must reach capture, requests, and helper work. An immediate restart
  must recognize the latest audio without an orphaned job holding the helper busy.
- Preserve progressive recognition, elapsed timing, progress, English/romaji title
  display and copy actions, source links, history, and local audio diagnostics.
- Keep the result and primary action usable within popup dimensions. Respect
  reduced motion and avoid heavy animation libraries for decorative effects.
- Start the companion on demand through the native bridge; preserve browser-session
  lifecycle behavior. Do not introduce boot-time/background persistence casually.

## Build and verification

Use Node.js **22.12+** (`package.json` is authoritative). On this Windows machine,
check the runtime version: PATH can select Node 20 while another installed Node is 24.

Run gates in order, stopping to fix a failing phase:

```sh
npm run build
npm run typecheck
npm run lint
npm test
```

Use `npm run coverage` when coverage is relevant. For helper changes, also run:

```powershell
.\local-data\runtime\python.exe -m unittest discover -s helper -p 'test_*.py'
```

- Use the focused metadata verification scripts for resolver changes. Live metadata
  tests do not verify tab capture, recognition, native launch, or popup rendering.
- Record actual inputs, expected anime IDs, confidence, timings, and limitations.
  Verify browser behavior for capture/lifecycle/UI changes when available; explicitly
  state when only unit, build, or metadata checks were possible.
- Historical reports in `docs/` are dated evidence, not current test totals or status.
  In particular, the six-case follow-up supersedes some unresolved examples in
  `docs/GENERAL_LOOKUP_ROOT_CAUSE.md`.
- On 3 December 2026 the invalid lockfile retry range through `@humanfs/node` was
  corrected to the official metadata's `^0.4.0`, and a clean `npm ci` passed.
  Cross-spawn was updated to 7.1.2 for the development-tool security advisory.
  Keep dated historical install-failure reports distinct from current checks.

## Git, accounts, and release boundaries

- Repository: `https://github.com/mfarhan08a/anioto`. Use **mfarhan08a for this project
  only**; do not switch global Git identity or use another account's connector.
- Inspect `git status`, the current branch, and the diff before edits/staging.
  Use focused branches and stage explicit paths. Never discard existing user work.
- Local GitHub CLI authentication is project-scoped under ignored
  `local-data/github-auth` via `GH_CONFIG_DIR`; verify the account before writes.
  Never print credentials or commit this directory.
- Keep recordings, runtime binaries, browser profiles, API keys, generated `dist*`,
  coverage, and `release-out/` outside Git as specified by `.gitignore`.
- Report separately what is edited, tested, committed, pushed, merged, packaged,
  submitted, and publicly available. One does not imply the next.
- Submitted/released archives are immutable evidence. A rebuilt development folder
  does not update a store submission. Prepare a new version/package for a release.
- Before modifying an active submission, inspect Partner Center and the release
  records. Do not cancel a submission or overwrite release assets incidentally.

## Release checkpoint (updated 2 December 2026)

- Edge version **0.10.6** was submitted on 23 November and remained **In review**
  when checked on 25 November; no public listing URL was available. Recheck current
  status rather than describing this historical observation as live approval.
- On 2 December the user reported that the extension is live. Version **0.10.7**
  is being prepared with the subsequent lookup fixes; GitHub push, store submission,
  and store approval are separate steps and must each be verified.
- Official Edge extension ID: `jbnlofkgdcmfkpafncbenbhbmoicpnnk`.
- See `docs/EDGE_SUBMISSION_0.10.6.md`, `docs/STORE_RELEASE.md`,
  `docs/STORE_VERIFICATION.md`, and `docs/WINDOWS_COMPANION.md` for release evidence.
- Generalized discovery and subsequent reading/recording-label fixes are tracked
  by PR #2. Inspect Git and the PR status rather than assuming a local fix is
  merged or included in a published store package.

Update this guidance when architecture, verified support, or release boundaries
change. Keep temporary task notes and detailed evidence in `docs/`, not here.

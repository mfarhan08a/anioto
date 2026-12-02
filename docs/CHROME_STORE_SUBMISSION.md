# Chrome Web Store submission preparation

Prepared 25 November 2026. **Not uploaded or submitted.** The developer dashboard
currently requires registration, agreement acceptance, and a $5 one-time fee.

## Package and release scope

- Upload candidate: `release-out/Anioto-0.10.6-chrome.zip` (144,357 bytes).
- SHA-256: `d9b011d528dc465003a65a13b438ecd4df4ac88e1448bfe32cfc74f1606ba3fc`.
- This is a byte-identical copy of the immutable 0.10.6 production Edge ZIP. Its
  Chromium manifest supports Chrome 120+, contains no Edge-only API or cloud
  placeholder host, and uses `com.anioto.companion` for native startup.
- It intentionally excludes the newer uncommitted generalized lookup changes.
- SongRec is default; Local Shazam is selectable; AudD is unavailable.
- Automatic recognition requires the separate Windows x64 companion and internet.
  Manual song lookup does not require the companion.
- Historical package/native validation is in `EDGE_SUBMISSION_0.10.6.md` and
  `STORE_VERIFICATION.md`. Those checks do not establish Chrome store readiness.
- The Chrome development installation connected successfully after its exact ID
  was registered. A full Chrome music test remains pending: the attempted YouTube
  playback was blocked by a sign-in check. Do not report that as a recognition pass.

## Submission sequence

1. Complete developer registration in the intended Google publisher account.
2. Upload the candidate as a new draft item and record its official Chrome ID.
3. Produce a new companion release including both that ID and the official Edge ID
   `jbnlofkgdcmfkpafncbenbhbmoicpnnk`. Do not use the unpacked development IDs.
   Do not overwrite the published Edge-only 0.10.6 companion assets.
4. Publish and verify the corresponding companion instructions/download. The
   current 0.10.6 public companion is Edge-only and is insufficient for Chrome.
5. Complete the listing, privacy questions, distribution, and reviewer instructions.
6. Test the production Chrome build with the configured companion: actual capture
   and recognition, manual search, cancel/retry, on-demand startup, and disconnect
   cleanup. Verify all listed setup links are publicly accessible.
7. Submit only when the Chrome companion and reviewer setup work. Record the
   observed review status; submission is not public availability or approval.

## Listing text

Name: **Anioto - Anime Song Finder**

Summary: **Identify music in the current tab and find documented anime associations.**

Suggested category: the dashboard's closest entertainment/music category.
Language: English (United States).

Description:

> Find the anime behind the music playing in your browser. Anioto identifies a
> song from the current tab and looks up documented anime connections, with song
> and artist details, source credits, and English and romaji anime titles.
>
> Automatic song recognition requires a separate, one-time Windows x64 companion
> installation. SongRec is the default; Local Shazam is also available in Settings.
> Both create audio fingerprints locally and query Shazam online through unofficial
> integrations. AudD is unavailable in this release. Manual search by song title
> and artist works without the companion.
>
> Play a clear music section, open Anioto, and choose Detect anime from this tab.
> Follow the progress and elapsed time, cancel a scan, copy anime titles, revisit
> recent results, or preview captured audio locally to check capture quality.
>
> Matches depend on recognition coverage and documented credits. Alternate-version
> and possible connections are labeled; some recognized songs have no documented
> anime connection. Capture starts only when requested. There is no microphone
> recording or analytics.
>
> Open-source code and support: https://github.com/mfarhan08a/anioto
> Windows setup: https://github.com/mfarhan08a/anioto/blob/main/docs/WINDOWS_COMPANION.md
> Privacy: https://github.com/mfarhan08a/anioto/blob/main/PRIVACY.md

Use `public/anioto-icon.png` and the 1280×800 screenshots in `docs/store-assets/`.
The screenshots label illustrative/simulated data; retain those labels. Verify
the current dashboard accepts their dimensions before uploading them.

## Privacy form explanations

Single purpose:

> Identify music requested by the user from the current browser tab and show its
> documented anime associations, including song credits, anime titles, and sources.

Permission justifications:

| Permission | Explanation |
| --- | --- |
| activeTab | Target the current tab after the user requests identification or a local audio diagnostic. |
| tabCapture | Capture a short sample of that tab's audio for user-requested song identification or a local preview. No microphone recording is requested. |
| offscreen | Run audio capture, processing, and identification outside the popup so the job can continue when the popup closes. |
| storage | Save provider preferences, recent results, user-saved matches, and lookup state/cache on the user's device. |
| nativeMessaging | Connect to the separately installed Anioto Windows companion to start the selected local recognizer on demand. |
| 127.0.0.1:18742 | Communicate with the local recognition companion on the same device. |
| anisongdb.com | Query documented anime song credits using recognized or manually supplied song metadata. |
| api.animethemes.moe | Query fallback anime theme credits when needed. |
| graphql.anilist.co | Retrieve anime metadata, title variants, and cover artwork for results. |

All extension executable code is bundled; external APIs return data. The separately
installed native companion is disclosed and must be explained in reviewer notes.
Review each dashboard data category against `PRIVACY.md`: audio is processed by
the companion, fingerprints go to Shazam, and song/anime queries go to metadata
providers. Do not claim no data transmission because recognition is called local.
Publisher attestations must reflect actual behavior and the current policy wording.

## Reviewer instructions (complete after the Chrome companion is published)

Provide the working public companion download/setup URL, supported Windows x64
requirement, official Chrome extension ID, selected SongRec provider, and a public
track/timestamp that has actually passed recognition in Chrome. Include a manual
search example and expected anime, cancel/retry steps, and the fact that AudD is
unavailable. Do not submit placeholder setup instructions or private credentials.

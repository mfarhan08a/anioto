# Edge update 0.10.7 — prepared, not submitted

3 December 2026. PR #2 was confirmed merged into main at
`5439493feab50d56952fb5c53b58ecfeedec7469`. The release dependency correction and
fresh verification are on `release/0.10.7-edge`, commit
`e77316096044e748afea43f5fa61cf33ad8e2b66`, with PR #3 open.

## Upload package

- File: `release-out/Anioto-0.10.7-edge.zip`
- Size: 2,113,087 bytes
- SHA-256: `dc58f76fbb5a30c4184b585c73e74021bc871f38c6e92b8345c913e6926d80d4`
- Integrity, exact built-file comparison, manifest/version, unchanged permissions,
  reading data and notices checked; see `EDGE_PACKAGE_0.10.7.json`.
- Clean dependency installation, four development/two store builds, typecheck,
  lint and 443 tests passed. Full audit has zero high/critical and six moderate
  development advisories. Existing Windows companion 0.10.6 remains compatible.

## Submission status

**Not uploaded or submitted.** Computer access failed before inspecting the
browser with `failed to write kernel assets: The system cannot find the path
specified. (os error 3)`. Resetting and reconnecting returned the same error.
This is a local computer-access failure, not a Partner Center rejection.

Existing product:
https://partner.microsoft.com/en-us/dashboard/microsoftedge/029c38e6-35f2-4804-b68f-b56e9726a697/packages/dashboard

Once browser access is restored, inspect the current submission state, choose the
existing product's update action, upload the ZIP above, wait for validation, review
the existing listing/privacy information, add the release notes below, and submit.
Do not cancel an active review or claim the update is live from an upload alone.

Suggested release notes:

> Improved anime matching for Japanese titles, character/cast credits, solo and
> TV-size recordings, and language editions. Preserves connections across multiple
> anime and labels uncertain matches clearly. Includes lookup reliability fixes,
> consistent version labels, and clearer Windows companion setup instructions.
> Existing companion users do not need to reinstall it for this update.

Record the observed validation/review state and submission date after the actual
Partner Center operation succeeds. Published 0.10.6 archives remain unchanged.

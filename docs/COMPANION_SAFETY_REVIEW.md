# Companion safety review — 2 December 2026

This is a focused maintainer-assisted source review, not an independent audit,
malware certification, or guarantee of safety.

## Artifact checked

- Public release `v0.10.6`, targeting commit
  `c5162dcf6ce9a06027a606122438585ca02a7658`.
- Fresh public download: `Anioto-0.10.6-Windows-x64.zip`, 23,400,953 bytes.
- SHA-256 matched the recorded release:
  `112471e12d4e0a3e3fefd786c4ccaa18081df15991dba3683977469b7ed4037c`.
- ZIP installer, command launcher, C# bridge source, Python service, native bridge,
  and session source matched the reviewed repository files. The SongRec download
  script matched after line-ending normalization; its raw byte hash differs.
- Windows Authenticode status of the native executable: **NotSigned**.
- Release configuration authorizes only the official Edge ID, not Chrome.

## Boundaries reviewed

- `scripts/store-companion.ps1`: LocalAppData/HKCU install; no elevation, Windows
  service, or scheduled task. Uninstall checks containment and running processes.
- `scripts/store-companion.cmd`: process-only `ExecutionPolicy Bypass`, disclosed
  in the guide; no permanent PowerShell policy change.
- `scripts/setup-songrec.ps1`: fixed official download and SHA-256 before extraction,
  without launching the graphical self-extractor. Existing extracted SongRec files
  are trusted; the installer does not rehash every installed file on every run.
- `helper/native_host.py` and `helper/NativeHost.cs`: exact caller allowlist,
  bounded framing, fixed startup command and fixed child paths; no arbitrary shell
  command interface.
- `helper/server.py`: loopback default, Host/origin/marker enforcement, known routes,
  1 MB WAV request cap, validation, worker deadlines/cancellation, temporary-file
  cleanup, and disabled request logging.
- `helper/browser_session.py`: connection leases and managed shutdown; browser
  connections can outlast the visible popup.

No reportable vulnerability was identified in those inspected boundaries under
the stated assumptions. All 30 helper tests passed, including rejected websites
and other origins, invalid messages, audio validation, cancellation and lifecycle.
Four socket tests first failed because the sandbox prohibited loopback access;
all passed when rerun with that access. No production service was reconfigured.

## Limits

- Single reviewer; no independent audit, binary decompilation or antivirus certification.
- Third-party Python/native dependencies and SongRec were not comprehensively
  vulnerability-audited. A source review is not proof of malware absence.
- No fresh clean-Windows installation or live song recognition was performed in
  this review. Earlier installation evidence is in `STORE_VERIFICATION.md` and
  `EDGE_SUBMISSION_0.10.6.md`.
- Checksums confirm expected bytes, not signed publisher identity. Repository or
  upstream compromise and modified extracted files remain outside that check.
- Origin checks do not authenticate against malicious same-user local software,
  which can forge HTTP headers or modify per-user installed files.
- A separate npm audit concerns the development dependency tree, not this Python/
  SongRec payload. Do not present it as a companion security certificate.
- Shazam receives fingerprints and network information through unofficial clients;
  its service and metadata providers may change or become unavailable.

No installer behavior or published 0.10.6 archive was changed by this review.

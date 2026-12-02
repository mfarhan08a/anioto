# Install Anioto's Windows companion

The companion connects Anioto to **SongRec** and **Local Shazam** on your Windows
device. It processes a short audio sample when you request a scan. Install it once
on Windows x64; manual song search works without it.

**Current download: companion 0.10.6 for the official Edge extension.** It is also
compatible with extension 0.10.7, so that extension update does not require a
reinstall. A Chrome store installer is not available yet: its official extension
ID must be configured first. AudD is unavailable in this release.

## What you're installing

Use the [official Anioto GitHub release](https://github.com/mfarhan08a/anioto/releases/tag/v0.10.6).
You can inspect the [installer](https://github.com/mfarhan08a/anioto/blob/v0.10.6/scripts/store-companion.ps1),
[native launcher](https://github.com/mfarhan08a/anioto/blob/v0.10.6/helper/NativeHost.cs),
and [local service](https://github.com/mfarhan08a/anioto/blob/v0.10.6/helper/server.py)
to see how it works.

**A one-time setup, under your control.** Anioto's companion runs under your
Windows account, needs no administrator access, and starts on demand. It does not
add a Windows startup service or request microphone recording.

**Checks behind this download:** the published ZIP's checksum was verified on
2 December 2026, its installer and helper source were reviewed, and all 30 helper
tests passed. Setup also checks SongRec's download against a pinned checksum
before extracting it. The [review record](COMPANION_SAFETY_REVIEW.md) has the
technical details and scope of those checks.

| Your question | What to expect |
| --- | --- |
| Does it need administrator access? | No. It installs for your Windows account under `%LOCALAPPDATA%\Anioto\Companion\0.10.6`. |
| What does setup change? | Runtime files and a current-user Edge native-messaging registration, allowing the official extension to start the companion. It creates no Windows service, sign-in task, global Python install, or PATH change. |
| Is it always running? | Anioto starts it on demand when a local provider is selected. It exits after its browser connections close. Closing just the popup does not necessarily close that connection. |
| What does it hear? | A short sample of the tab you ask Anioto to identify. This flow does not request microphone recording. |
| Does anything leave my device? | Yes. SongRec or ShazamIO creates a fingerprint locally and queries Shazam online. Shazam receives the fingerprint and normal network information. Anime services receive song metadata for lookup. |
| Does it keep recordings? | The helper keeps no recording history. SongRec uses a temporary WAV file, removed after processing, including normal cancellation/error cleanup. |
| Can websites start it? | Native startup is restricted to the official Edge extension ID. The local service listens on `127.0.0.1`, not your LAN, and checks the host, extension origin, and request marker. |

## Install in five steps

1. Download the [Windows companion ZIP](https://github.com/mfarhan08a/anioto/releases/download/v0.10.6/Anioto-0.10.6-Windows-x64.zip)
   and its [SHA-256 checksum](https://github.com/mfarhan08a/anioto/releases/download/v0.10.6/Anioto-0.10.6-Windows-x64.zip.sha256).
2. [Check the download](#check-the-download), then extract the ZIP to a folder.
   Keep the extracted files together; do not run setup from inside the ZIP.
3. Double-click **Install-Anioto.cmd**. A terminal opens to show progress. The
   launcher runs the included PowerShell script with a policy setting for that
   process only; it does not permanently change your PowerShell execution policy.
4. Keep an internet connection available. Setup downloads SongRec 0.8.2 from its
   [original release](https://github.com/marin-m/SongRec/releases/tag/0.8.2),
   verifies a pinned SHA-256, and extracts it. A mismatch stops setup. Wait for
   **“Anioto setup finished.”**, then press a key to close the terminal.
5. Open Anioto in Edge, select **SongRec** or **Local Shazam** in Settings, play a
   clear music section, and choose **Detect anime from this tab**.

<details>
<summary>Why might Windows show “Unknown publisher”?</summary>

This release's installer and native launcher are not digitally signed. Windows
therefore cannot display a verified publisher for them. Confirm you downloaded
the ZIP from the Anioto release linked above and compare its checksum before
deciding whether to run it. You do not need to disable Windows security settings.
For the checks performed on this release, see the
[review record](COMPANION_SAFETY_REVIEW.md).

</details>

Setup does not need an administrator prompt. If a warning or error does not match
these instructions, stop and ask through [GitHub Issues](https://github.com/mfarhan08a/anioto/issues).
Do not turn off antivirus or system-wide security controls to install it. Keep
keys, private recordings, and personal information out of public issues.

## Check the download

From the folder containing the ZIP, run this in PowerShell:

```powershell
Get-FileHash .\Anioto-0.10.6-Windows-x64.zip -Algorithm SHA256
```

Expected SHA-256 for companion **0.10.6**:

```text
112471e12d4e0a3e3fefd786c4ccaa18081df15991dba3683977469b7ed4037c
```

Compare the entire value, ignoring letter case, with the `.sha256` file from the
same release. Do not install a ZIP with a different hash. A matching hash verifies
the expected bytes; it is not a digital signature or proof of safety. It relies
on getting the expected value from the intended repository.

## Remove the companion

Close Edge and Chrome, then run this from the extracted folder:

```powershell
.\Install-Anioto.cmd -Uninstall
```

This removes companion 0.10.6 and its matching native-host registration. Removing
the extension alone does not uninstall the companion. The downloaded ZIP and
folder you extracted remain yours to remove separately after uninstalling.

## Components and privacy

The ZIP contains Python 3.13.17, ShazamIO 0.9.0, pinned Python dependencies, and
Anioto's native bridge. SongRec is downloaded from its original distributor at
setup. Both recognizers use unofficial Shazam integrations and need internet;
recognition availability is not guaranteed.

See the [component notices](COMPANION-NOTICES.md),
[Python inventory](COMPANION_PYTHON_COMPONENTS.json), and [privacy policy](../PRIVACY.md).
The Edge companion authorizes ID `jbnlofkgdcmfkpafncbenbhbmoicpnnk`; unpacked
development IDs differ.

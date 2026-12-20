# Movies reliability pass 3: X-Stream beta.5, YFlix retired (bundle 185)

## Published
- X-Stream 1.3.5-beta.5 (sha256 53a009cfc89159d5f3050ff2a340ff8811a7a1cc8f5b499fcf3d57f3bcfd60d9).
  = the reliability work built locally as beta.3 (never published) + the unchanged 1080p cap block from beta.4.
  Source captions forwarded and cut-matched; dead providers removed; backup asked in parallel after 6 s;
  HTML search fallback; embedded backup engine = Movy beta.7 logic; empty playlists rejected; exact titles first.
  Measured on the beta.3 build, 28 titles, UK egress, production beta.2 vs new:
  playable 28/28 in all three runs; working English subtitles 8 -> 26 and 17 -> 23 of 28 on two real evenings
  with the shared subtitle service out of quota; 90th-percentile start 20.9 s -> 10.3 s and 18.9 s -> 12.4 s.
  The combined beta.5 package was smoke-tested on 3 titles only (1080p/480p default, no 4K entries, English captions).

## Retired from the active catalogue (package stays immutable)
- YFlix 1.1.3-beta.2: single upstream with no fallback, 480p only; 28, 20 and 0 of 28 playable across three runs.
  X-Stream uses the same upstream first and has a 1080p backup.

## Not verified
- The full 28-title matrix was not re-run on the exact beta.5 bytes. No physical-device playback.

## Rollback
Forward commit restoring the previous catalogue entries and advancing the bundle.

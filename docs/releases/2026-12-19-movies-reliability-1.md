# Movies reliability pass 1 (bundle 181)

Owner request: movie sources must reach 85-90% reliability; remove what is bad, fix what is good.
Audit: 28 fixed titles (20 films, 8 TV episodes) per source, run two or three times at least 30 minutes
apart, UK egress. "Playable" = stream returned, right length, original audio, start/middle/end segments load.

## Published
- Movy 0.1.0-beta.7 (sha256 db710ebe8dafb51b53be0d1c760b3d35098675f2d708cf86eae317b982175bbf), now recommended.
  27/28 and 28/28 playable (beta.6: 26/28 and 27/28). Length check, 1080p default (4K still selectable),
  one retry on brief server errors, three dead servers removed, last-resort backup provider.
  House release gate: ALL_PASSED.
- StreamingUnity 1.0.5-beta.4 (sha256 08003bd8e9c6847a154a93b325ba50fbb096a289c13a18c352daa807091170e2).
  Subtitle tracks returned as WebVTT files: 100/100 test tracks parse (0/100 before). Streams 12/12 both passes.

## Retired from the active catalogue (packages stay immutable)
- MovieDB 0.1.0-beta.27: its own providers all fail; every play came from an embedded older Movy.
- Alpha Movies 0.2.0-beta.5: 21/28 playable, English subtitles 5-7/28; its one reliable route is now Movy's backup.
- CimaClub 1.2.0: 8/24 playable; remaining hosters are bot-gated or deleted upstream.

## Other
- YFlix no longer marked recommended (single upstream, 28/20/0 of 28 across three runs). Retirement to follow
  with the X-Stream update.

## Not verified
- No physical-device playback of these exact packages. UK egress only.

## Rollback
Forward commit restoring the previous catalogue entries and advancing the bundle.

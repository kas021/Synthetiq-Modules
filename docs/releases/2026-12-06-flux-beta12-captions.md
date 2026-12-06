# Synthetiq Flux 1.0.3-beta.12: rescue-route captions (bundle 176)

Owner-requested live-test release, 6 December 2026, with limited testing.

| Module | Version | SHA-256 (package) | SHA-256 (index.js) |
|---|---|---|---|
| Synthetiq Flux | 1.0.3-beta.12 | 0558216eb5346535c759c63fa3bb5b084d9304e9a1a18bda86b30a276f86ef8d | aa480779305bfea433a40a83bef5374edfe5d25d3391b57295cc316fbc809767 |

Bundle 176 is bundle 175 with the Flux beta.11 package replaced by beta.12;
every other member is byte-identical.

## What changed

The AniKage backup route names its caption files by a bare proxy token, not a
URL. Flux 1.0.3-beta.11 kept only `http(s)` caption entries, so on that route it
returned no subtitles and AniGo (whose `anigo` block sets `captionsRequired`)
refused every Sub clip it served.

Flux now applies the rule Synthetiq Anime 1.0.5-beta.9 already uses: on the
og.bakayaro.live proxy route only, a caption entry whose kind is empty or
caption/subtitle and whose file is a 32 to 8192 character URL-safe token is
read as `https://og.bakayaro.live/<token>`. The caption object has the same
fields as Anime's. Nothing else in the module changed; `module.json` differs
from beta.11 only in the version.

## Checks

- Offline mocks: with bare-token captions on the rescue route, beta.12 returns
  one English caption at the full URL (beta.11: none); thumbnail-kind and short
  tokens are still dropped; Dub results are identical to beta.11 in every
  scenario; the older URL-caption scenarios are identical too.
- Live, Sub only, 2 episodes through the app bridge replica: both played via the
  rescue route with English captions; each caption URL answered `text/vtt`
  starting with `WEBVTT`.

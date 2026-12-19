# Anime fixes, KickAssAnime domain move, DramaCool (bundle 184)

Owner approved the anime batch on 2026-12-19. KickAssAnime and DramaCool were found broken during the same checks.

## Published
- AniKoto-5.0.6-beta.4 (sha256 9539d18000ef65e8cf2265f881907fde1376834b62e630404973d3ba674ff062)
- Synthetiq-Flux-1.0.3-beta.15 (sha256 610a8080412992e659b61950883da126ea2fc632dff5b46a4c930e98ee54064a)
- Synthetiq-Anime-1.0.5-beta.11 (sha256 e3b05fc13f9e2f3165e7f27ada057435ba90b8b18a7cce19d10ec41f5d88cfb1)
- AniPM-0.1.0-beta.11 (sha256 074814e054189b619dbf15bf4928caa17a85939fcd4b82e92ec56640a0a06a0a)
- Miruro-4.1.3-beta.8 (sha256 193d0ca3cf6db28e75264a38720faafcfb953c66f1706d2de44955844087a596)
- KickAssAnime-4.2.1 (sha256 16929b9eb8f6308f39aaede69abc81fec095aa9a2192a2d09ae47faf742bd6e2)
- DramaCool-1.0.5-beta.1 (sha256 164301da3243ed80e72d18fb05ffc1aa7911adeb2b3e1f22ca60ea4b9590845d)

## What changed
- AniKoto: site moved to anikototv.bz; search ranks the main TV series first using the cards' type and episode count, and matches Japanese titles. Playback unchanged.
- Flux / Synthetiq Anime: Kitsu fallback when AniList is rate-limited or down (search, home, feeds, details, episode count). Playback unchanged.
- AniPM: settlar is Cloudflare-blocked and MegaPlay is gone; the AniKage backup now looks shows up by AniList id, tries rai after koto, and passes captions through.
- Miruro: hianimes.ru expired (0 episodes everywhere). Now uses KickAssAnime's plain HLS. The quality list is sent as `qualityLabels`, because the app reads a string array named `qualities` as label/url pairs (the app runtime caught this).
- KickAssAnime: kaa.lt and kaa.to now 301 to kaa.al. The redirect turns the POST search into a GET 404, so 4.2.0 returns no search results at all. Base URL is now kaa.al.
- DramaCool: an empty all-episodes block no longer falls back to the page-wide "latest episodes" sidebar (other shows' episodes).

## Tests
- App runtime (test/module_app_runtime_test.dart, real flutter_js engine) passes search, episodes, stream, playability and download probe for every package here.
- Node deep tests: AniKoto 20/20; KickAssAnime 6/10 (misses are dubs the site lacks and one title it doesn't carry); Miruro 6/10, with the same kind of misses.
- Module tester 100% for AniKoto, Flux and Synthetiq Anime.

## Not verified
- No physical-device playback. UK egress only.

## Rollback
Forward commit restoring the previous catalogue entries and advancing the bundle.

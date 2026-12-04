# One Pace 3.0.7, Aniworld 1.3.3, JustAnime 1.0.2 (bundle 174)

Owner-approved release, 4 December 2026. Fixes user reports.

| Module | Package SHA-256 |
|---|---|
| One-Pace-3.0.7.zip | 550f6fa13a691b005b0421b4e624e45ed2ab71f912906a7f1b11ba252a37b36a |
| Aniworld-1.3.3.zip | e6a18b9768747ae97115c2e60f6bf10680a1b59443726ebcfaa537b6e97a209c |
| JustAnime-1.0.2.zip | 89e60683ea360e9fa4f3df8430f59d88eb008d5ad25e8529e20a04163745505c |

## Causes
- One Pace: onepace.net redesign removed direct pixeldrain list links; episodes failed.
- Aniworld: aniworld.to redesign changed page addresses, search, episode table and hoster buttons; home and search were empty.
- JustAnime: search used the 5-result suggestions endpoint, hiding main series; AnimeGG (first server) has an expired video-server certificate as of 4 Dec 2026.

## Evidence (real Flutter runtime contract, final zips)
- One Pace: 478 episodes; Romance Dawn 01 sub and dub play (pixeldrain video/mp4 200/206).
- Aniworld: home 39; Frieren sub (38 eps) and One Piece dub (1231 entries) HLS 200 with segments.
- JustAnime: Naruto sub, One Piece dub (1180 eps), Frieren sub (28 eps) HLS 200 with segments and subtitles. Episode integrity: One Piece 1180, Bleach 366, Death Note 37.
- No captcha or bot check is solved or bypassed by any module.

## Known limits
- One Pace: onepace.net may show a browser check after several quick lookups; the module shows "try again".
- Aniworld: Doodstream skipped (bot-protected); legacy /filme/film-N links fail clearly; season 0 lists films/specials.

# 2026-12-22 — Manga update (bundle 187)

All 48 live manga and novel modules were re-tested in the app's module engine (3 titles each, two runs): 45 pass unchanged, 2 are fixed here, 1 is retired.

## Fixed
- MangaDoom 0.1.1-beta.1: browse page restored and much faster.
- ReadNovelFull 0.1.1-beta.1: home page now loads inside the app's time limit.

## Retired
- MGRead (LikeManga): the site blocks the app with a bot check on every request. Removed from the catalogue and from the bundle; the published file stays.

## New (catalogue only, not auto-installed)
- `modules/One-Piece-Manga-Online-0.1.0-beta.1.zip`
- `modules/Sakamoto-Days-0.1.0-beta.1.zip`
- `modules/Chikari-0.1.0-beta.1.zip`
- `modules/Comic-Fury-0.1.0-beta.1.zip`
- `modules/Anime-Sama-Scans-0.1.0-beta.1.zip`
- `modules/Inkora-0.1.0-beta.1.zip`
- `modules/Haikyuu-1.0.1.zip`
- `modules/The-Beginning-After-The-End-1.0.1.zip`
- `modules/Poseidon-Scans-1.0.1.zip`

## Not included
- XComic (adult sections; owner decision).
- Black Clover, Kagurabachi, NovelNeko: source sites down or misconfigured.
- NovelFire, Comic Growl: bot or region block.
- xkcd, DB Multiverse, Snafu: one image per chapter; the app requires at least three.
- MangaFire: needs a hidden browser the app does not have.

## Not tested
- No phone install. Browse pages were checked in the Node sandbox only.

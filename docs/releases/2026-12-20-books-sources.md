# 2026-12-20 — Books sources come to Player (bundle 186)

42 manga, comic and novel sources are added to the catalogue. 40 are new conversions of Synthetiq Books sources; MangaWorld and YSK Comics are fixes of earlier conversions that were never listed.

They are listed in the catalogue only. The bundle contents are unchanged from 185, so nothing is auto-installed.

## Testing
- Node sandbox: 3 titles each, two runs, search to pages/text, first images fetched.
- App module engine (real install validation, JS runtime and fetch bridge under `flutter test`): 42 of 42 pass. MangaDex (Español) returns no chapters for titles without Spanish chapters.
- Not tested on a phone, and browse/discovery pages were not tested in the app engine.

## Held back
- XComic (adult sections; owner decision).
- One Piece Manga Online, Sakamoto Days, NovelNeko, Kagurabachi, NovelFire (broken at the source).
- Inkora (untested: test network could not reach it).

## Added

| Module | Type | Language | File |
|---|---|---|---|
| Aniverse | image | French | `modules/Aniverse-0.1.0-beta.1.zip` |
| Aqua Manga | image | English | `modules/Aqua-Manga-0.1.0-beta.1.zip` |
| Asura Scans | image | English | `modules/Asura-Scans-0.1.0-beta.1.zip` |
| Attack on Titan | image | English | `modules/Attack-on-Titan-0.1.0-beta.1.zip` |
| Blue Lock | image | English | `modules/Blue-Lock-0.1.0-beta.1.zip` |
| Dynasty Reader | image | English | `modules/Dynasty-Reader-0.1.0-beta.1.zip` |
| Grabber Zone | image | English | `modules/Grabber-Zone-0.1.0-beta.1.zip` |
| Ichi the Witch | image | English | `modules/Ichi-the-Witch-0.1.0-beta.1.zip` |
| Internet Archive Scans | image | Multiple languages | `modules/Internet-Archive-Scans-0.1.0-beta.1.zip` |
| Internet Archive Text | text | Multiple languages | `modules/Internet-Archive-Text-0.1.0-beta.1.zip` |
| Kingdom | image | English | `modules/Kingdom-0.1.0-beta.1.zip` |
| Lnori | text | English | `modules/Lnori-0.1.0-beta.1.zip` |
| Manga Demon | image | English | `modules/Manga-Demon-0.1.0-beta.1.zip` |
| MangaBerri | image | English | `modules/MangaBerri-0.1.0-beta.1.zip` |
| MangaCherri | image | English | `modules/MangaCherri-0.1.0-beta.1.zip` |
| MangaDE | image | English | `modules/MangaDE-0.1.0-beta.1.zip` |
| MangaDex (Español) | image | es | `modules/MangaDex-Espa-ol-0.1.0-beta.1.zip` |
| MangaDoom | image | English | `modules/MangaDoom-0.1.0-beta.1.zip` |
| Mangafox | image | English | `modules/Mangafox-0.1.0-beta.1.zip` |
| MangaFreak | image | English | `modules/MangaFreak-0.1.0-beta.1.zip` |
| MangaHere | image | English | `modules/MangaHere-0.1.0-beta.1.zip` |
| MangaK | image | English | `modules/MangaK-0.1.0-beta.1.zip` |
| MangaMikan | image | English | `modules/MangaMikan-0.1.0-beta.1.zip` |
| Mangapill | image | English | `modules/Mangapill-0.1.0-beta.1.zip` |
| MangaRead | image | English | `modules/MangaRead-0.1.0-beta.1.zip` |
| Mangasushi | image | English | `modules/Mangasushi-0.1.0-beta.1.zip` |
| MangaTown | image | English | `modules/MangaTown-0.1.0-beta.1.zip` |
| MangaWorld | image | Italian | `modules/MangaWorld-1.0.1.zip` |
| ManhuaBuddy | image | English | `modules/ManhuaBuddy-0.1.0-beta.1.zip` |
| ManhuaPlus | image | English | `modules/ManhuaPlus-0.1.0-beta.1.zip` |
| Mgeko | image | English | `modules/Mgeko-0.1.0-beta.1.zip` |
| NovelCool | text | English | `modules/NovelCool-0.1.0-beta.1.zip` |
| One Punch Man | image | English | `modules/One-Punch-Man-0.1.0-beta.1.zip` |
| OriYami | image | English | `modules/OriYami-0.1.0-beta.1.zip` |
| ReadManga | image | English | `modules/ReadManga-0.1.0-beta.1.zip` |
| ReadNovelFull | text | English | `modules/ReadNovelFull-0.1.0-beta.1.zip` |
| SCP Foundation | text | English | `modules/SCP-Foundation-0.1.0-beta.1.zip` |
| SushiScan | image | French | `modules/SushiScan-0.1.0-beta.1.zip` |
| WEBTOON | image | English | `modules/WEBTOON-0.1.0-beta.1.zip` |
| Wikibooks | text | English | `modules/Wikibooks-0.1.0-beta.1.zip` |
| Wikisource | text | English | `modules/Wikisource-0.1.0-beta.1.zip` |
| YSK Comics | image | English | `modules/YSK-Comics-1.0.1.zip` |

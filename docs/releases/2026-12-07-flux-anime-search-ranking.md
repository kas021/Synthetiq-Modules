# Flux 1.0.3-beta.13 and Synthetiq Anime 1.0.5-beta.10 — search ranking (bundle 177)

## Problem
AniList `SEARCH_MATCH` treats every synonym equally. Searching "Demon Slayer" returned
"Onigiri" (synonym "Demon Slayer") above the real series in both modules.

## Fix (module-only)
- Local re-rank of AniList search results: main English/romaji titles score above synonyms,
  popularity breaks ties, AniList order kept for equal scores.
- 10-minute in-memory memo of AniList answers (max 80 entries) to spend less of the
  30-per-minute AniList allowance. Jikan (the fallback) was unreachable during testing.
- Playback code unchanged.

## Testing
- 12 popular titles: correct top result in both modules.
- MODULE_TESTER quick profile, 6 titles each (Demon Slayer, One Piece, Frieren, Solo Leveling,
  Naruto, Jujutsu Kaisen): all pass when runs are spaced to stay under AniList's rate limit.
- Base packages matched production beta.12 / beta.9 byte-for-byte before patching.

## Packages (SHA-256)
- Synthetiq-Flux-1.0.3-beta.13.zip — 76a7ad28e9b1791ce0d3b7285c8f6464f70f2b9689bc8c21174fc0f225ecd94e
- Synthetiq-Anime-1.0.5-beta.10.zip — f8f5fd28ee5b03d287e88c9db0dd89c076d966a49442cd642a03fdec4dd2cd0d

# Movy 0.1.0-beta.6 — faster start (bundle 179)

## Problem
User report: Movy takes long to load. Each server wave awaited every server (Promise.all),
so one stalled server (9-12 s) held playback even when a 4K route answered in under a second.
Search for "The Batman" opened the 2004 animated series before the 2022 film.

## Fix (module-only)
- Wave returns 1.5 s after the first verified original-audio route; late answers are ignored.
- Exact-title search matches sorted by TMDB popularity.
- Qualities, captions and providers unchanged.

## Testing (time to stream, old -> new)
Inception 5.8 s -> 2.0 s, Gladiator 9.9 s -> 3.9 s, Interstellar 1.9 s -> 1.5 s,
Breaking Bad, Dune, Stranger Things, The Office unchanged (2.5-4.3 s). All return 2160p/1080p/720p.
English captions verified in sync with speech on Inception (whisper vs cue times).

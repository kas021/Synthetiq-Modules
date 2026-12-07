# Synthetiq Flux 1.0.3-beta.14: distinct caption tracks (bundle 178)

7 December 2026, limited testing.

| Module | Version | SHA-256 (package) | SHA-256 (index.js) |
|---|---|---|---|
| Synthetiq Flux | 1.0.3-beta.14 | 619fe46e235fb413d357a6b443cd371df40196cfc9d76036aa683967efddc90a | 5ddc2e3513572d7e1e1590e99c65033d637c955b76efb8cb90b375fcd48f91fe |

Bundle 178 is bundle 177 with the Flux beta.13 package replaced by beta.14;
every other member is byte-identical. `module.json` differs from beta.13 only
in the version. The beta.13 search-ranking fix is kept.

## What changed

Flux verified captions through a cache keyed by language plus the label cut at
the first "-" or "(". "English - Signs & Songs" and "English" therefore shared
the key `en|english`: whichever was verified first was returned for both, and
the duplicate was dropped. When a source listed a signs-only track first, AniGo
never received the full dialogue track.

The cache is now keyed by the caption file URL, so distinct files are always
distinct tracks. Each track reaches the host with its full source label (for
example "English - Signs & Songs"), so AniGo can rank them. The default flag
still goes to an English track, except one whose label mentions signs or songs.
The AniKage rescue route was not affected and is unchanged.

## Repository tooling (applies on the next publish)

`scripts/build_repository.mjs` now adds an optional `name` to each module entry
in `repository.json`, equal to the module manifest's own name, so the app can
show the same name before and after install. It is not part of any signed
message, so existing signatures and older clients are unaffected.

## Checks

- Offline mocks (`mock-test-beta14.js`, 15/15): published beta.13 returns only the
  signs-only track for a signs-first listing; beta.14 returns both, with distinct
  URLs and full labels, in either order; same-label tracks with different URLs
  are both kept; a rejected track does not hide the next one; a single English
  track, every Sub and Dub scenario give a result identical to published beta.13;
  the source differs from beta.13 only inside the caption block.
- `build_repository.test.mjs` 6/6 and `public_release_guard.test.mjs` 8/8.
- Not tested live.

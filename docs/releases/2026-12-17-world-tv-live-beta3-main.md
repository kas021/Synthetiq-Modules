# World TV Live 0.1.0-beta.3 — first main-repository release (bundle 180)

## What
World TV Live (`world-tv-live-v1`, SP-VID-116-WORLD-TV-LIVE) moves from the testing
repository to the main feed at the owner's request, now that Player 9.1.0 is approved.
354 free public channels with logos, grouped by region and category.

## Package
`modules/World-TV-Live-0.1.0-beta.3.zip`
SHA-256 1b8d610d473c789e6f145fe8c949d738b27d41f20a4bbb69b3b5a7d221ce4afa

## Evidence
- beta.2 was certified in the testing repository (bundle 166).
- beta.3 differs from beta.2 only in the version number and 34 channel-logo values
  (353 of 354 channels now have a working logo; 337 before). No code logic changed.
- Smoke run of the exact package: liveHome, search, episode list and stream resolve;
  the returned BBC News playlist answered HTTP 200 with a valid HLS playlist.
- Local `build_repository.mjs` validation with a throwaway key: 46 modules, bundle 180.

## Not done
- beta.3 was not put through the full certification tool (connector unavailable).
- No per-channel re-sweep at publication time; availability depends on each broadcaster.

## Rollback
Forward commit that removes the catalogue entry and advances the bundle. Packages are immutable.

# Rollback Ledger — CimaClub first release (2026-10-05)

Owner instruction: *"ok publish ill test"* — publish the certified CimaClub candidate to all users for
testing. New module, so this is an **append** publish (not update-in-place): identity
`SP-VID-287-CIMACLUB` (#287) confirmed by that instruction.

## Pre-publish tag

- `pre-cimacub-publish-20261005` → `1a62e5b` (pushed to origin BEFORE any edits)

## Publish commits

| Module | Old → New | Commit | ZIP | Certified SHA-256 |
|---|---|---|---|---|
| CimaClub | (new) → 1.0.0 | `0a9fa69` | CimaClub-1.0.0.zip | 7981937c7c5ac953a9aa5623cea43241fd1d3a1de28a73c59995cddd4d3842a9 |

| Bundle | Version | Commit | File | SHA-256 |
|---|---|---|---|---|
| Synthetiq-Module-Bundle | 130 → 131 | `adfce9a` | bundles/Synthetiq-Module-Bundle-131.zip | 67f4b2e824c5c132537d010a196bfd948e1f8a692cc4b666c964e91c3de3de46 |

- Catalogue: 37 → **38 modules**, entry appended at the end of `modules[]`
  (`presentation.category = "Movies & TV"`, `recommended: false`, language "Arabic (subtitled)",
  icon `assets/module-icons/cimacub.png?v=20261005-1`).
- Bundle rebuilt from the 38-module catalogue and gated with the app's refresh-loop skip predicate
  (`verify_bundle_skip.py build 131`): zero writes ⇒ no "Repository import" crash for fresh installs.
- Superseded ZIPs kept: **none** (first release).

## Certification evidence (on the exact published bytes)

- Release gate, exact ZIP: **ALL_PASSED** — Package / Home / Search / Details PASS;
  Streams **2/2 segment-OK `probe=mp4_bytes`** (queries `one piece` [series, 2 eps] and `gayong`
  [movie, single-item path]), resolved via MixDrop mirror 1 in ~0.7–1.2 s.
- App-repo contract check on the same ZIP: OK; repo dry-run suites: 21/21 pass
  (`scripts/anikage_module.test.cjs`, `scripts/public_release_guard.test.mjs`).

## Post-publish verification (live)

- Signed index (`repository.json` via the API): entry `cimacub-v1` v1.0.0, `contentType: video`,
  sha256 == certified, non-empty `signature` (88 chars),
  `packageUrl` → `module-cimacub-v1-v1.0.0/CimaClub-1.0.0.zip`; index module count 38.
- Release asset downloaded and **byte-identical** to the certified ZIP (SHA-256 matched).
- Icon URL live: HTTP 200 `image/png` (300×300).
- Repo-phase gate re-run after raw.githubusercontent propagation (~4–5 min lag): expected `Repo: PASS`
  including bundle sha / contains / inner-ZIP-sha assertions.

## Module facts a rollback would drop

- Catalogue read from the source's own WordPress REST API (posts ARE episodes/movies).
- Playback: episode `/watch` page → MixDrop servers → Dean-Edwards packed block unpacked →
  `MDCore.wurl` signed mp4, returned per play with the embed page as `Referer` (links expire ~4 h,
  never cached). DoodStream mirrors (9 of the 18 servers per episode) sit behind a Cloudflare bot wall
  and are deliberately not offered. Subtitles on this source are burned into the video.

## Rollback recipes

1. **Unlist (preferred if it misbehaves):** delete the `modules/CimaClub-1.0.0.zip` entry from
   `catalogue.json` **and roll the bundle FORWARD** (`verify_bundle_skip.py build 132`, bump
   `bundleVersion`/`bundleFile`) → push. Code and ZIPs stay; fresh installs stop seeing it, existing
   installs keep working.
2. **Plain revert of the module commit alone** (`git revert 0a9fa69`) is safe only together with a
   bundle roll-forward; reverting `adfce9a` alone is **rejected** by `build_repository.mjs`
   ("Bundle version downgrade rejected").
3. **Emergency full revert to pre-publish state:**
   `git reset --hard pre-cimacub-publish-20261005 && git push --force-with-lease origin main`
   (last resort — the house route is roll-forward).

---

# CimaClub 1.0.0 → 1.1.0 (2026-10-05, same day)

Owner report: an episode failed with "This source could not provide a working video link", and the home
screen was slow. Both investigated at the module boundary.

- Published: `modules/CimaClub-1.1.0.zip` replaces 1.0.0 in `catalogue.json` (same identity
  `SP-VID-287-CIMACLUB`, lineage untouched); `bundleVersion 133 → 134`.
- Commits: `c44b576` (module + catalogue), `9ae533d` (bundle 134); tag `pre-cimacub-1.1.0-20261005`.
- Certified bytes: sha256 `68a47a7dcc475c37427ca665409157bceb8903b55682e7aa2e41b2b59db252b3`; gate
  ALL_PASSED (Package/Home/Search/Details PASS, Streams 2/2 `mp4_bytes`).
- Changed: home rows load in parallel (8.4 s → 1.3 s measured); DoodStream (Cloudflare bot wall) and
  cybervynx (playlists carrying TikTok ad PNGs, verified segment-level) are no longer offered.
- Superseded ZIPs kept: `modules/CimaClub-1.0.0.zip` stays in place (rollback = catalogue edit).
- ROLLBACK: re-point the entry at `CimaClub-1.0.0.zip` and roll the bundle FORWARD (135); a plain
  revert of `9ae533d` alone is rejected by the bundle downgrade check.

## Coverage evidence for 1.1.0

8 titles × 4 sampled episodes (first/second/middle/last), 2026-10-05:

| show | episodes | sampled result |
|---|---|---|
| four hands two sonatas | 12 | ep1✗ ep2✗ ep7✓ ep12✓ |
| a love other than yours | 6 | ep1✓ ep2✓ ep4✓ ep6✓ |
| anna pigeon | 9 | ep1✗ ep2✗ ep5✗ ep9✓ |
| the ordinary jackpot | 8 | ep1✓ ep2✓ ep5✓ ep8✗ |
| one piece (window) | 2 | ep1✓ ep2✓ |
| gayong | 1 | ep1✓ |
| detective conan | 14 | ep1202✗ ep1203✗ ep1209✗ ep1215✓ |
| the batman | 1 | ep1✗ |

**14/24 sampled episodes resolve (58%).** A failing episode was verified by hand: all three MixDrop
mirrors deleted at the host (`/f/<ref>` → "File not found", no `wurl`), DoodStream bot-walled,
cybervynx ad-stuffed → no playable source exists for that episode.

---

# CimaClub 1.1.0 → 1.2.0 (2026-10-06) — episode coverage fix

Owner feedback: "some episodes aren't working" — the servers list is not enough.

**Root cause:** the module only read the `data-watch` server list. The site repeats its players in a
download section that can carry an **extra mirror the server list omits**. On the reported episode all
three listed MixDrop mirrors were deleted at the host, while the download-only ref
`mixdrop.top/f/1nvjog1nal8z1n` was alive and served real mp4 (`206 video/mp4`, `ftyp`).

**Change:** `watchServers` now harvests refs from the server list **and** every `/e/`, `/f/`, `/d/`
player link on the page, maps `/f/`+`/d/` to the `/e/` embed, and dedupes per family+ref so the same
file is not fetched twice. JavaScript only; identity unchanged.

- Certified bytes: sha256 `3ddee1d22400b00963d5085b92efd648f36e64128c8af0a9dffbea55b995de86`;
  gate ALL_PASSED — and the Streams phase now passes on `four hands two sonatas`, the show from the
  report.
- **Measured coverage: 14/24 → 21/24 sampled episodes (58% → 88%)** across 8 titles × 4 episodes:

| show | before | after |
|---|---|---|
| four hands two sonatas | ep1✗ ep2✗ ep7✓ ep12✓ | ep1✓ ep2✓ ep7✓ ep12✓ |
| a love other than yours | 4/4 | 4/4 |
| anna pigeon | ep1✗ ep2✗ ep5✗ ep9✓ | ep1✓ ep2✓ ep5✓ ep9✓ |
| the ordinary jackpot | ep1✓ ep2✓ ep5✓ ep8✗ | ep1✓ ep2✓ ep5✓ ep8✓ |
| detective conan | ep1202✗ ep1203✗ ep1209✗ ep1215✓ | ep1202✓ ep1203✗ ep1209✗ ep1215✓ |
| one piece / gayong | ✓ | ✓ |
| the batman | ✗ | ✗ (all mirrors dead at host) |

- Home/feed also measured: 5 sections in ~1.0 s, feed 50 items in ~0.8 s.
- Commits: `90f5acc` (module + catalogue), `5385b16` (bundle roll-forward); tag
  `pre-cimacub-1.2.0-20261005`.

## Bundle incident (worth remembering)

My first bundle build for this release reused number **135**, which commit `845a89a` (movie-candidate
batch, another agent) had already created. CI's immutable-package check rejected the push
("Immutable package was modified: bundles/…-135.zip"), correctly. Fix applied in `5385b16`: 135 restored
byte-for-byte from `845a89a` and the catalogue rolled forward to **136**. Lesson: check
`git log -- bundles/Synthetiq-Module-Bundle-<n>.zip` before choosing a bundle number — never assume the
next number is free in a shared repo.

- ROLLBACK: re-point the catalogue entry at `modules/CimaClub-1.1.0.zip` and roll the bundle FORWARD
  (137). 135 must never be rebuilt again.

---

# Shahiid 2.1.1 → 2.1.2 (2026-10-06) — episode coverage + graceful empty pages

Owner: "next focus on SHAHID Module". Three separate defects, all module-side.

**1. `extractEpisodes` threw on movie-shaped pages.** Some entries live under `/seasons/` but are a
single film or a bare landing page — an `<h1>` and a rating widget, no player (`data-post-id` is only
thumbs-rating), no iframe/video. The module threw "no episodes found", which surfaces as a broken
screen. Now logs and returns `[]`.

**2. Silent truncation at 500 episodes.** The paginator is a rolling window (page 1 links only to 2-4)
and the walk discovered pages one at a time, capped at 25 pages = 500 episodes. The season URL accepts
`?epp=N` directly — **verified to N=61**, One Piece carries ~1180 — so the module was hiding ~680
episodes. Walk is now direct-URL, in batches of 6, `MAX_PAGES` 62, `MAX_EPISODES` 1240, with a
**call-wide 12 s budget** so a slow connection returns a partial list instead of failing outright.
Declared `maxConcurrentRequests` 4 → 6 to match the batching (precedent: Miruro, Synthetiq-Movies).

**3. Search ranked a 1-episode special first.** For "one piece" the first card was
`/seasons/one-piece-heroines/` (حلقة خاصة, 1 episode). Specials/films/OVA reels are now demoted below
real seasons in the search sort.

## Measured (before → after)

| probe | 2.1.1 (live) | 2.1.2 |
|---|---|---|
| One Piece main series | 530 eps in 35.2 s | **860 eps in 13.3 s** |
| One Piece, unbounded walk | — | 1203 eps in 20.7 s (used to pick the budget) |
| Death Note | ok | 37 eps, 1→37, in 8.3 s |
| `naruto` movie-shaped page | threw | `[]`, no exception |
| last episode (1180) | — | 2 streams in 10.4 s |
| release gate | Details FAIL (`naruto` eps=0) | **ALL_PASSED**, Streams 3/3 (`naruto` now 288 eps) |
| house tester | PASS 28 / WARN 2 | PASS 28 / FAIL 0 / WARN 2 |

- Certified bytes: sha256 `242d17684dd2576d6407fa5e09304a0c53f8607f64b82a92996dc998f0971688`.

## Ceiling evidence (why the budget is 12 s)

An experimental variant that ranked the `/series/` aggregate above single seasons **timed out at
20000 ms** in the harness ("Episode integrity checks threw: Timed out after 20000ms") because the
aggregate walk enumerates several seasons. That is the runtime's per-call ceiling showing itself, so
the walk is explicitly budgeted below it rather than being allowed to run to completion.

- ROLLBACK: re-point the catalogue entry at `modules/Shahiid-2.1.1.zip` and roll the bundle FORWARD.

---

# Synthetiq Flux 1.0.3-beta.4 → 1.0.3-beta.5 (2026-10-06) — cold resolves never loaded

Owner report: "taking really long to load… it doesn't even load." Identity `SP-VID-077-ANIME-DIRECT`.

**Root cause (module budget, not dead content).** The play path gave the provider ONE resolve round,
capped at 10 s, inside an 11 s session budget. Measured against `vidhawk.buzz`: the first call for a
given title/episode/audio regularly needs **17.7 s / 19.9 s / 28.2 s**, and in the worst case never
answers at all (>40 s, 0 bytes), while the **next call for the same pair answers in 0.09-0.3 s**. So the
round was capped before the provider finished, the module gave up, and the user saw a long wait then
"no playable source".

**Fix.** Two resolve rounds (both servers `flow`+`zuri` in parallel, 9 s cap each) inside a 19 s budget;
the retry lands on the warmed provider, and the existing AniKage rescue — which runs in parallel — covers
the class that never answers. No catalogue/verification/labelling behaviour changed.

## Measured

| probe | result |
|---|---|
| resolve, cold pair (fresh episode) | 45 s+ no response, twice |
| same pair minutes later | **0.29 s** |
| cold pair B / C | 19.9 s → 0.088 s; 28.2 s → 0.13 s |
| `server=flow` | 0.09 s on one pair, >40 s no response on two others |
| `/api/stream/race` | 200 in 12.3 s once; 404 after 18.1 s on a fresh pair |
| `/api/play?t=` | 200 in 0.09 s, full tracks/captions/intro/outro |
| cold episode through the fixed module | **playable at 18.0 s** via labelled rescue (`AniKage · MegaPlay (koto)`), 5 subtitles |
| house tester | **MODULE PASSED, 0 WARN** |
| release gate | **ALL_PASSED** — one piece eps=1180, attack on titan eps=25, Streams 2/2 TS media |

- Certified bytes: sha256 `1fd232d5dcb9a65e823cbf2146294356a56f11a1a5fec6a53486a30a9a8c9f9c`.
- Backend hand-off: `docs/VIDHAWK_BACKEND_FIX_BRIEF.md` (the part a client cannot fix: cold-resolve
  stalls, `flow` per-request stalls, race 404). Applies to every Vidhawk-backed module, not just Flux.
- ROLLBACK: re-point the catalogue entry at `modules/Synthetiq-Flux-1.0.3-beta.4.zip` and roll the
  bundle FORWARD.

---

# Anime4up 1.0.0-beta.10 (2026-10-06) — community module, FIRST catalogue release

Owner: a community member's module ("v20") that worked for some episodes and failed for others;
asked to test it and publish it if it clears ~75-80% reliability.

**Root cause (one line of reading, catastrophic effect).** The module read every response through
`text()`. The app's `fetchv2` polyfill keeps JSON responses in memory and returns an **EMPTY `text()`**
for them — the parsed value is only exposed through `json()`. Share4Max (the top-ranked server family,
`share4max.com/iframe/<id>`) answers its mirror-list request with JSON, so **every Share4Max mirror list
was read as an empty body** and discarded; only the HTML-based hosts (mp4upload/voe/uqload) could ever
play, which is exactly the "some videos work, some don't" report. Fixed by backfilling from `json()` in
`requestText` and preferring the parsed payload in the Share4Max partial. (An earlier pass hardened the
payload parser for both shapes and bounded the Share4Max phase to 9 s; those changes are kept.)

## Evidence (all on the certified bytes)

- Live: 6 Share4Max shares harvested from archived episode pages, fetched from the live service and run
  through the module's own resolver — **0/6 before the fix, 6/6 after** (avg 4.4 s, max 21.7 s), routes
  from Share4Max-FHD plus mp4upload/voe on the mixed share.
- Offline: 20/20 parser checks; 2,000 real episode URLs (from the source's own sitemaps) accepted by the
  `extractStreamUrl` route; `A4EP` round-trip ok.
- Not verifiable from here: the anime4up site itself is Cloudflare-walled to every machine available
  (Mac/browser/VPS/reader service; only robots+sitemaps answer) — the catalogue path is unchanged from
  what the community member tested.

## Publish trail

- **beta.9 was rejected by CI**: `Duplicate identity number: video:100` (Synthetiq-One owns 100 in the
  video range 1-999). The module was re-cut as **beta.10 with `SP-VID-101-ANIME4UP` / number 101** —
  code bytes unchanged; note the pipeline enforces uniqueness per content type, so a new module MUST
  take a free number from the registry's ranges before packaging.
- New file (the pushed beta.9 ZIP is immutable): `modules/Anime4up-1.0.0-beta.10.zip`,
  sha256 `3a28b4175a7030105490930820720fde63f9a49fffe1013cbc51d33c74668a2c`.
- Tag `pre-anime4up-publish-20261006`. Commits: `9c0541e` (module+icon+catalogue, beta.9 - superseded),
  `eae4ba2` (beta.10 entry + ZIP), `eb4dacc` (bundle 140).
- Catalogue entry appended (first release): category `Anime`, purpose `Arabic Anime`,
  `recommended:false`, icon `assets/module-icons/anime4up.png` (fetched from the live domain, PNG magic
  verified, 50x50). App-repo registry entry added (`dev_assets/modules/module_registry.json`, number 101).
- Superseded ZIP kept: `modules/Anime4up-1.0.0-beta.9.zip` (never signed; unreferenced).
- ROLLBACK: unlist the Anime4up entry from `catalogue.json` (retire, never delete) and roll the bundle
  FORWARD; the module is new, so there is no older published version to restore.






---

# AniPM 0.1.0-beta.3 → 0.1.0-beta.4 (2026-10-07) — downloads keep audio, default route

Community reports: (a) episode "audio gets delayed at random times"; (b) "every module fails for
downloads except AniPM, but an AniPM download has no audio".

Cause (module-side): AniPM resolves up to two engines and listed the settlar ("AniPM") engine first.
The app's DEFAULT stream is also the stream its downloader fetches, the downloader reads only
`STREAM-INF` variants (never `EXT-X-MEDIA` audio renditions), and the settlar media host rejects the
app's non-NSURLSession clients — so a settlar-default download had no audio path at all. The same
route is the prime suspect for the reported A/V drift.

Change: default route order swapped — MegaPlay first (muxed), settlar second (still selectable as the
alternate server). Code bytes otherwise untouched.

## Evidence (on the certified bytes)

- MegaPlay route: single variant `CODECS="avc1.640028,mp4a.40.2"` (muxed); 321 segments over the full
  24.6-minute episode; real segment PTS tracks the manifest within ±0.02 s (no drift, no discontinuity).
- Route-order unit check (stub settlar present in a test build): `streams[0]` = `MegaPlay · Sub`.
- House tester: PASS 30 / FAIL 0 / WARN 0 (One Piece 1180, Bleach 366, Death Note 37).
- Release gate: ALL_PASSED (Home 6 sections/148 items; streams 2/2 segment-OK, `ts_media`).
- Download-worthiness sweep (same day, segment PIDs sniffed): AniKoto 5.0.5-b2, Synthetiq Anime
  Direct 1.0.3-b5 and Synthetiq Anime 1.0.5-b2 all hand out muxed nexabloom routes — the same CDN
  family AniPM's MegaPlay default uses. AnimeAV1's fMP4 route: video confirmed, audio unverified.
- Not verifiable from here: the settlar route itself (the site hard-blocks this network). If drift
  persists on the MegaPlay default, it is not this route.

## Publish trail

- ZIP: `modules/AniPM-0.1.0-beta.4.zip`, sha256
  `501ffce64440f18354246610d60883dc3d4c48a819cbc23a9186c0de2a28d126`.
- Tag `pre-anipm-beta4-20261007`. Commit `69d86ce` (ZIP + catalogue + bundle 141). CI run
  `37692762608` success.
- Post-publish verified: signed index v0.1.0-beta.4 sha == certified; release asset byte-identical;
  bundle 141 asset byte-identical (`25b780c4b9…`); raw index serving beta.4; the published `index.js`
  carries the fix (MegaPlay push precedes settlar).
- Superseded ZIP kept: `modules/AniPM-0.1.0-beta.3.zip`.
- ROLLBACK: point the catalogue entry back at `modules/AniPM-0.1.0-beta.3.zip` and roll the bundle
  FORWARD (142), or revert `69d86ce` alone — old release assets stay live.

---

# Synthetiq Anime 1.0.5-beta.2 → 1.0.5-beta.3 (2026-10-07) — season-aware search ordering

Owner report: searching a show name returned the show, but reaching its other seasons required
typing the show name WITH the season ("Show Name Season 2"); a show-name search should return all
seasons and related entries.

Cause (module-side, presentation): the seasons were present in AniList's results but its
`SEARCH_MATCH` ranking interleaved them with movies/OVAs/specials — e.g. "my hero academia" listed
S1, FINAL, More, BATTLE HEROES, S4, Two Heroes, S2(7th), S6, S7, S3(10th), S5 — so the first
screenful on a phone hid every season.

Change: client-side season-aware ordering — seasons/parts of the same series grouped with their
best-matching entry, sorted base → Cour/Part → Season 2 → Season 3 → … → movies/OVAs/specials;
unrelated results keep relevance order. Result cards now carry `year`. No extra network calls;
streams/episodes/subtitles paths untouched (diff = helpers + two call sites + card fields).

## Evidence (on the certified bytes)

- Post-fix ordering: my hero academia S1(2016)→S7→FINAL→extras; classroom S1(2017)→S2(2022)→
  S3(2024)→4th→5th; spy x family S1→Cour 2→S2→S3→movie.
- Relevance sanity: "naruto" → Naruto first; "one piece" → ONE PIECE first.
- House tester: PASS 31 / FAIL 0 / WARN 0. Release gate: ALL_PASSED (streams 2/2 segment-OK).

## Publish trail

- ZIP: `modules/Synthetiq-Anime-1.0.5-beta.3.zip`, sha256
  `9f03899641ba3aab8f45eb069312ed9ead6a5d8b53dc01fb461d7a1064e4ebd7`.
- Tag `pre-sanime-beta3-20261007`. Commit `38f371f` (ZIP + catalogue + bundle 142). CI run
  `37694604723` success.
- Post-publish verified: signed index v1.0.5-beta.3 sha == certified; release asset byte-identical;
  bundle 142 asset byte-identical (`a421caceab…`); fix present in the published `index.js`
  (`orderSeasons` at both call sites).
- Superseded ZIP kept: `modules/Synthetiq-Anime-1.0.5-beta.2.zip`.
- ROLLBACK: point the catalogue entry back at `modules/Synthetiq-Anime-1.0.5-beta.2.zip` and roll
  the bundle FORWARD (143), or revert `38f371f` alone — old release assets stay live.

---

# KickAssAnime 4.1.0 → 4.2.0 (2026-10-08) — search, seasons, home + module icon

Owner: "lets look into kiss ass anime and make it a top tier module", then "release ... make sure
the PFP for the module is correctly shown". Released live with bundle 143.

## Fixes (module-side)

1. **Search**: the catalogue matches titles literally and the module stopped at the first variant
   that answered. Added generated punctuation variants (colon at every word boundary, `. ` forms,
   year parentheses, tail-tokens fallback) + result merging. Natural 24-query list 22/24 → 24/24;
   season-qualified hard set 2/8 → 8/8.
2. **Seasons**: family-grouped ordering (base → Cour/Part → Season 2 → 3 → … → specials/OVAs/movies)
   + year/type on cards.
3. **Home**: 3 → 6 rows (Recently Added / Popular Shows parsed from the site's server-rendered
   payloads incl. IIFE arg-ref resolution; Coming Soon from `/api/schedule`); one parallel
   fan-out; 711 ms; 0 duplicate hrefs; 0 items without images.
4. **Icon**: the entry had NO `iconUrl` and no icon file (blank tile for users). Added
   `assets/module-icons/kickassanime.png` (192x192 from the source's own favicon, transparent
   corners) + the entry's iconUrl.

## Evidence (certified bytes)

- House tester PASS 32/0/0 · release gate ALL_PASSED · S2 quick **grade PASS**
  (READY_FOR_EXPLICIT_RELEASE_REVIEW).
- Byte-hash verified before/after every harness run; post-publish: release asset and bundle 143
  byte-identical; icon URL 200 / image/png / 192x192 / byte-identical to the committed blob.

## Publish trail

- ZIP: `modules/KickAssAnime-4.2.0.zip`, sha256
  `4f31c3cd519a37ecf552e838f6d4e3b41fa72e8ab91f5489ff8c326b4bc8748f`.
- Tag `pre-kaa-420-20261008`. Commit `3817f95` (ZIP + icon + catalogue + bundle 143). CI run
  `37853480723` success.
- Bundle 143 sha256 `886db553b6d2931bb27d43fe3d4d0c33f68be20b6b1c6a060acb1109c8851d70`.
- Superseded ZIP kept: `modules/KickAssAnime-4.1.0.zip`.
- ROLLBACK: point the entry back at `modules/KickAssAnime-4.1.0.zip` and roll the bundle FORWARD
  (144), or revert `3817f95` alone (the icon addition reverts with it).


# MovieDB 0.1.0-beta.12 → 0.1.0-beta.13 (2026-10-09) — play every format the source serves (direct MP4/TS)

## Issue (owner report)

"The source could not provide a working video link" on titles that play on moviedb.wiki;
reproduced on live beta.12 with The Mentalist S1E1 — stream resolve empty after ~15 s.

## Cause

The resolver required HLS (`#EXTM3U`) on every candidate route and discarded everything else.
VidLove/moviebox now serves many titles as direct MP4 (The Mentalist S1E1: 626 MB video/mp4,
1920x1080 H.264+AAC, Range honoured); every direct-file route was thrown away.

## Fix (module-side)

Range-first route fetch (never drags the file; over-cap drop can no longer eat the deadline);
non-playlist routes accepted when byte-verified (mp4 `ftyp|styp|moof` or TS `0x47` via 4 KB probe;
`video/*` content-type as the dropped-body fallback); same acceptance in the variant walk;
inline-manifest check rejects only HTML error pages; `probeSegment` byte-first (no
suffix/content-type-only rejections); `streamType` emitted per route (top-level + each servers[]).

## Evidence (certified bytes)

- Resolve battery 4 titles (The Mentalist / Gladiator / Friends / Breaking Bad): all RESOLVED
  540–6,813 ms, direct MP4; before: all empty.
- House tester PASS 30/0/1 WARN (Bleach count — identical on live beta.12; pre-existing).
- Release gate ALL_PASSED — 3/3 streams segment-verified (mp4_bytes), attempts=1.
- SHA stable across the whole battery.

## Publish trail

- ZIP: `modules/MovieDB-0.1.0-beta.13.zip`, sha256
  `109180c8c90c74011780d796cec733dc68fb256742ef630064ea1ef36467325c`.
- Tag `pre-moviedb-b13-20261009`. Commit `f3f842d` (ZIP + catalogue + bundle 144). CI run
  `37962544581` success. Served release asset byte-identical; fix present in shipped JS.
- Bundle 144 sha256 `dd900d979088d6773fe9bff7d26757933b7134c057b161d8762d0e097e513c88`.
- Superseded ZIP kept: `modules/MovieDB-0.1.0-beta.12.zip`.
- ROLLBACK: point the entry back at `modules/MovieDB-0.1.0-beta.12.zip` and roll the bundle
  FORWARD (145), or revert `f3f842d` alone.

# Alpha Movies 0.2.0-beta.2 → 0.2.0-beta.3 (2026-10-09) — embedded subtitles + poster/title fixes

Owner instruction: *"if it's working, I want to do send the update over to all users"* — publish the
certified 0.2.0-beta.3 candidate to production for all users.

## Pre-publish tag

- `pre-alphamovies-b03-20261009` (pushed to origin BEFORE any edits)

## Publish commits

| Module | Old → New | Commit | ZIP | Certified SHA-256 |
|---|---|---|---|---|
| Alpha Movies | 0.2.0-beta.2 → 0.2.0-beta.3 | `694c01d` | Alpha-Movies-0.2.0-beta.3.zip | 169a207b996f135ec2b5d2aa8d81ca5d32904454e75dc74b2c42cb7356580e7c |

| Bundle | Version | Commit | File | SHA-256 |
|---|---|---|---|---|
| Synthetiq-Module-Bundle | 144 → 145 | `56a2be5` | bundles/Synthetiq-Module-Bundle-145.zip | 70d3aac8d21c480dfdbd1104c669e02938ec9ac4e08caad915ad460021450907 |

Bot signed-index commit: `dc9690e`. CI run `37988975679` success.

## Certification evidence (on the exact published bytes)

- Suites 91/91 · release gate ALL_PASSED 3/3 first attempt (inception/breaking bad/severance) ·
  app-runtime ALL PASS on 8.5.33 AND 9.0.71+250 (Breaking Bad with 6 subtitles) · S2 quick: runtime
  PASS both runs, media decode PASS / 2-of-3 on the second (sample flake; same route class decoded in
  run A + both runtime legs) · house tester PASS 30 / FAIL 1 (documented extension-less-master
  artifact, production parity).

## Coverage evidence

- Matrix instant: HOME 3 sections / 32 items in 1.97 s; episodes 5/13 (38%) sampled.
- Hand-verified the two 0/4 titles on BOTH builds with the same refs — One Piece
  `alpha:tv:37854:1999:1` and The Batman `alpha:tv:2022:1:1`: beta.3 returns 2 accepted servers each;
  live beta.2 returns **0 candidates** ("The provider did not answer for this title"). Coverage
  strictly widens; the matrix percentage is an aggregator-mirror instant, not a regression.

## Post-publish verification (live)

- Signed index (API): alpha-movies `0.2.0-beta.3`, sha256 matches certified, signature present.
- Release asset `module-alpha-movies-v0.2.0-beta.3` downloaded: sha256 byte-identical; fix phrases
  present in the shipped JS (`caption payload trimmed…`, `embeddedSubRenditions`).
- Bundle 145: raw index sha == local build; raw catalogue + bundleVersion flipped on poll.
- Icon: raw URL 200 `image/png`, byte-identical to the committed blob.
- Superseded ZIP kept: `modules/Alpha-Movies-0.2.0-beta.2.zip`.

## Module facts a rollback would drop

Embedded in-manifest subtitles (English-first, 6–8 languages measured); Wikidata title identity
(unblocks title-keyed providers — One Piece/The Batman resolve only on this version); TVMaze poster
fallback; `MM:SS` caption-timestamp parser fix; 2 MiB bridge payload budget; scalar-free failure
snapshots.

## Rollback recipes

- Single revert: `git revert 694c01d` + rebuild the bundle FORWARD (146) in the same pass.
- Emergency: restore the beta.2 entry from tag `pre-alphamovies-b03-20261009` and roll the bundle
  forward — never a bundle downgrade.

# MovieDB 0.1.0-beta.13 → 0.1.0-beta.14 (2026-10-09) — real quality label for direct-file routes

Owner instruction: *"for the mental episode one is showing the quality as auto... what is auto? It
probably knows what the number is, but it's not showing it. Why? Investigate this."* — fixed and
published.

## Cause

The Mentalist S1E1 is a single fixed-resolution MP4 (no adaptive ladder): the module accepted the
route but never read its pixel size, so the only quality entry was labelled 'Auto'. The resolution
(1920×1080) sits in the file's `tkhd` box — inside the 64 KB Range the module already fetches to
validate the route — and was simply never parsed.

## Change

`mp4VideoDims()` reads the video track height (16.16 fixed point; v0/v1 offsets + a ±16-byte drift
window; plausibility gate) at BOTH direct-media acceptance sites. Height-only (UTF-8 decoding of the
body destroys 0x80 bytes; heights like 1080 = 0x0438 survive). Zero extra requests; unreadable dims
fall back to 'Auto' exactly as before.

## Pre-publish tag

- `pre-moviedb-b14-20261009` (pushed to origin BEFORE any edits)

## Publish commits

| Module | Old → New | Commit | ZIP | Certified SHA-256 |
|---|---|---|---|---|
| MovieDB | 0.1.0-beta.13 → 0.1.0-beta.14 | `d6aa139` | MovieDB-0.1.0-beta.14.zip | e1187d6bc571dcb24c1c8340378bf1f191f8cdd7bef8b8d553258e818ba9f3d6 |

| Bundle | Version | Commit | File | SHA-256 |
|---|---|---|---|---|
| Synthetiq-Module-Bundle | 145 → 146 | `6a1cf50` | bundles/Synthetiq-Module-Bundle-146.zip | c262387fd5f87f7e8a6f4415332319bfdd3848c1005615aca926d2ea541e3916 |

Bot signed-index commit: `bc133c6`. CI run `37997858009` success.

## Certification evidence (on the exact published bytes)

- Live: mentalist quality '1080p' (height 1080), resolve 1.4–2 s, download probe 206 video/mp4;
  Gladiator '816p' cross-checked against raw bytes (tkhd=816) — reader accuracy proven on real files
  + synthetic v0/v1/multi-track/negative cases.
- House tester PASS 31 / FAIL 0 / WARN 1 · app runtime ALL PASS on 8.5.33 AND 9.0.71+250 · gate 2/3
  (gladiator provider window; re-probed OK minutes later) · S2 quick runtime+decode PASS (frame/
  continuity codes on one large-MP4 sample only — HLS-oriented legs; ffprobe read the same file).
- Subtitle note: counts for this title swung 102→73→64→0 provider-side during the evening (0 at the
  certification instant in BOTH node and app instruments) — source-side variance, not module.

## Post-publish verification (live)

- Signed index (API): moviedb-wiki-v1 `0.1.0-beta.14`, sha256 matches certified, signature present.
- Release asset `module-moviedb-wiki-v1-v0.1.0-beta.14` downloaded: sha256 byte-identical;
  `mp4VideoDims` present in the shipped JS.
- Bundle 146 sha matches local build; raw catalogue + bundleVersion flipped on poll.
- Superseded ZIP kept: `modules/MovieDB-0.1.0-beta.13.zip`.

## Rollback recipes

- Single revert: `git revert d6aa139` + rebuild the bundle FORWARD (147) in the same pass.
- Emergency: restore the beta.13 entry from tag `pre-moviedb-b14-20261009` and roll the bundle
  forward — never a bundle downgrade.

# MegaKino 1.1.4 -> 1.1.5 (2026-10-11) — module unusable after the source rotated its host

Owner instruction: *"contineu also look into the megakino module for movies idk what its called user
reports not working"* — cause found, fixed, certified, then released on *"if its good release"*.

## Cause

The source rotated its numbered address again (`megakino19.com` -> `20` -> `21` -> **`megakino23.com`**,
every older host 301-forwarding). The module pinned `21`/`20` and reached the site THROUGH those
redirects, which breaks this source's `yg_token` session handshake: the cookie is minted on the host
that actually answered, so the module's next request arrives without it, the token gate never clears and
**every call returns an empty page** — search empty, no servers on any title. Reproduced on the live
1.1.4 bytes: house tester `--search "Inception"` -> "No results — skipping downstream tests" ->
MODULE FAILED (matches the 2026-10-05 deep-dive row `Inception -> episodes=0 streams=0`).

## Change

- Self-healing host resolution: once per session the module probes its seed hosts with
  `followRedirects:false` and adopts the host the source itself redirects to (bounded hops), so future
  rotations are followed without a new build.
- Seed/fallback list refreshed to `23 -> 22 -> 21 -> 20`; the page loader now rewrites any
  `megakino<digits>.com` origin (rather than one pinned string) when walking those fallbacks.
- `config.baseUrl` aligned to the live host. Player resolution (VOE / GXPlayer), episode/season logic
  and identity `SP-VID-062-MEGAKINO` (#62, stable track) unchanged.

## Pre-publish tag

`pre-megakino-1.1.5-20261011`

## Publish commits

- `aa6f27c` — MegaKino 1.1.5 (ZIP + `catalogue.json`: `file` -> `modules/MegaKino-1.1.5.zip`, changelog
  prepended, superseded 1.1.2/1.1.1/beta.3 lines dropped).
- `c8a2459` — bundle 147 rebuild (38 members) + `bundleVersion`/`bundleFile` bump.

## Certification evidence (on the exact published bytes)

- ZIP sha256 `6dd028c503a9b95e94293308cb907be6467092a523cd7480696fb54bb1647f24`.
- House tester PASS: movie "Inception" -> 1 result / 1 episode / stream `Deutsch dub · VOE` with a real
  `video/mp2t` range sample (65 536 B); series "Breaking Bad" -> 5 season entries (the source lists each
  season separately; S5 = 16 eps, correct) + discovery home 3 sections / feed 20 items.
- Release gate ALL_PASSED (`Inception,Breaking Bad`, both `ts_media`, first attempt each).
- App runtimes 8.5.33 and 9.0.71: ALL PASS (home 36 items, search 405 ms, stream 593 ms real CDN HLS,
  playability 200, download probe 200 / 175 KB, `servers=['VOE']`).
- S2 quick: PARTIAL with ZERO failure codes (`--lang dub`) — runtime PASS, media decode PASS, simulator
  NOT RUN (quick profile). With S2's default `--lang sub` the same bytes grade FAIL purely because the
  module correctly refuses SUB for this German-dub-only catalogue — recorded as a harness-flag lesson in
  the module-ops skill, not a module defect.

## Post-publish verification (live)

- CI `Validate and publish catalogue` run 38183641029: success.
- Signed index (API): `megakino-v1` **1.1.5**, identity `SP-VID-062-MEGAKINO` #62, sha256 matches
  certified, signature present; bundle 147 sha256 `370ea610f59d0e94ad6e04f535e862e26b43bf5e3a570b649f2854571260676c`
  matches the local build; 38 modules.
- Release asset `module-megakino-v1-v1.1.5`: downloaded 200, sha256 byte-identical to the certified ZIP,
  and the shipped `index.js` carries the fix (`siteResolved` / `followRedirects: false`, host list
  20/21/22/23) — the fix is inside the bytes users download.
- Published-URL release gate against the live repo: **ALL_PASSED incl. Repo phase** (bundle 147 sha
  match + inner ZIP sha match).
- Superseded ZIP kept: `modules/MegaKino-1.1.4.zip` (release asset still 200). Raw (app-facing) index
  flipped to 1.1.5 / bundle 147 on the first poll.

# DramaCool 1.0.1 -> 1.0.2 (2026-10-15) — subtitles were missing in the app though the site shows them

Owner instruction: *"ok for Player we are missing subtitles on Dramacool pls check"* — cause found,
fixed, certified, then released on *"ok send update to module"*.

## Cause

Three module-side defects, one symptom (episodes played but no subtitles):
1. The source's player API — which returns the stream URL AND the caption tracks — is JSON. The app
   bridge parses JSON natively and hands modules an empty `text()` with the payload behind `json()`;
   the module only read `text()`, so that API always read as empty and the module fell through to
   embeds that carry no captions.
2. Route selection returned the FIRST playable embed; on many episodes the caption-bearing embed
   (megavid/KissKH, 6 tracks) sits behind a caption-less one (VidBasic).
3. Caption URLs are referer-gated and tracks carried no per-track headers (the app strips
   referer/origin when a track inherits stream headers) -> 403 even when a track was found.

## Change

- `request()` reads every contract shape: `text()` -> `json()` -> `body`.
- Caption-aware route preference in `extractStreamUrl` (bounded 14 s, first playable route kept as
  fallback) — streams stop losing captions the source serves.
- Per-track headers + `srclang` on every caption track (English default/auto-selected).
- HLS masters scanned for `TYPE=SUBTITLES` renditions (direct .vtt/.srt only); VidHide `.vtt` finds
  carry headers; VidBasic's AES `?sub=` caption token decrypted and PROBE-GATED (stale upstream ->
  hidden instead of a broken menu entry).
- `searchResults('')` (the app runtime's home request) now returns the home cards (was `[]`).

## Pre-publish tag

`pre-dramacool-1.0.2-20261015`

## Publish commits

- `efb4107` — DramaCool 1.0.2 (ZIP + `catalogue.json`: file swap, changelog prepended).
- `96f2a0f` — bundle 148 rebuild (38 members) + bundleVersion/bundleFile bump.
- Testing repo `kas021/Module-Testing-PL` in the same pass: commit `2d0711f`, bundle 141, verifier
  PASS (40 modules) — same certified bytes, so testing-bound installs see the fix too.

## Certification evidence (on the exact published bytes)

- ZIP sha256 `311718668b9c95837ec60cb3df0f6bb716c7bed030afccbca20476f9fa29a43a`.
- Captions confirmed IN-APP: app runtimes 8.5.33 + V9 both ALL PASS with `stream subs=6` (English
  default, Arabic, Indonesian, Malay, Khmer, Dutch — real SRT cues verified with the per-track
  headers the module emits).
- House tester PASS 28/0/3; S2 quick **PASS, zero failure codes**
  (`READY_FOR_EXPLICIT_RELEASE_REVIEW`); module fixture test (route preference + track shape) green.
- Gate: Package/Home/Search/Details/R* PASS; Streams phase = the known `seg_html` classifier
  false-fail on the VidBasic CDN (real MPEG-TS bytes under `text/html`; sniffed byte-first: 0x47
  sync + "FFmpeg Service01"). **Parity measured**: the live 1.0.1 fails those titles identically.

## Post-publish verification (live)

- CI `Validate and publish catalogue` run 38721160291: success.
- Signed index (API): `dramacool-v1` **1.0.2**, sha256 matches certified, signature present; bundle
  148 sha256 `2617bc3253220a4ed89cce85176b91f8991d4dea05f035ec5c2417b3a92a2db2` matches the local build.
- Release asset `module-dramacool-v1-v1.0.2` downloaded: byte-identical; fix markers present in the
  shipped JS (`homeCards` / `subLangCode` / JSON recovery).
- Published-URL gate incl. Repo phase: **Repo PASS** (bundle 148 + inner ZIP sha match); raw
  (app-facing) index flipped to 1.0.2 / bundle 148.
- Superseded ZIP kept: `modules/DramaCool-1.0.1.zip` (release asset still 200).

## Synthetiq Anime 1.0.5-beta.3 -> 1.0.5-beta.4 (2026-10-17) — rescue routes reported a bare, duplicated "Auto" instead of the real resolution

### Cause
Owner report: "no 1080p option, only Auto, and subtitles never appear" on Bungo Stray Dogs.
Probed at the provider layer: the primary **Vidhawk** origin is down globally — `resolve`/`play` answer
200 with sub+dub tracks and captions, but every media master returns
`502 {"error":"upstream_error","upstreamStatus":525}` on `proxy.vidhawk.buzz` (Cloudflare 525, origin
TLS failure). Reproduced on Bungo Stray Dogs, One Piece and Attack on Titan, on both advertised
servers (`flow`, `zuri`), and across six header variants — provider-side, not our headers.
Playback therefore fell back to the AniKage **EchoVideo** route, whose master is a single
`RESOLUTION=1280x720` variant and whose `getSources` payload contains no caption tracks at all
(captions absent upstream, honest zero).
Module defect: that rescue route hardcoded `qualities: [{label:'Auto', url}]` and `packStream`
prepended another `Auto` for the same URL, so the player menu showed two identical "Auto" rows and
never the real height. "Requires Plus" in the panel is Auto Skip (an app subscription feature), not
a quality gate.

### Change
`probeQualities()` derives labels+heights from the master the probe already fetched (existing
`parseQualities`), used by the direct-HLS, MegaPlay, EchoVideo and player-page rescue routes;
`packStream` merges qualities by URL, keeps `Auto` only for 2+ real heights (genuinely adaptive) or
unknown dimensions, and sets `quality`/`defaultQuality` to the emitted default label. Version only;
identity `SP-VID-074-SYNTHETIQ-ANIME` #74 unchanged.

### Pre-publish tag
`pre-synthetiq-anime-1.0.5-beta.4-20261017`

### Publish commits
- `8f3409b` — module ZIP + catalogue entry (production)
- `d7ca22b` — bundle 149 (38 members, skip-gate OK)
- testing repo `f5a6cd6` — TEST variant (same code + the channel's catalogueMapping/sourceFallbacks),
  bundle 147
- Superseded ZIP kept: `modules/Synthetiq-Anime-1.0.5-beta.3.zip` (release asset still live)

### Certification evidence (on the exact published bytes)
- `contract_check.py` OK
- House tester `test_module.js --search "Bungo Stray Dogs"`: **PASS 30 / FAIL 0 / WARN 0**
- Release gate: **ALL_PASSED**, streams **3/3** segment-OK (Bungo Stray Dogs 12 eps, One Piece 1180,
  Attack on Titan 25)
- Payload before/after on the same episode: `quality: Auto` + `qualities: [Auto, Auto]` →
  `quality: 720p`, `qualities: [720p (height 720)]`, one entry
- Media bytes: master 200, single variant 1280x720, child segments real MPEG-TS (`0x47`, 500-520 KB)
- Production ZIP sha256 `692ee00d320740a47a03eb329ee11fb3a19ec9fca61bb2cc267d30a6e9dc2f14`
- TEST ZIP sha256 `58b3be1fd70f09963c8d83b5bf8f489718805d6218f8c38686fcb943841479a3`

### Post-publish verification (live)
- CI `39055242435` success; release asset `Synthetiq-Anime-1.0.5-beta.4.zip` downloaded and
  byte-identical to the certified ZIP (sha256 match)
- Signed index (API): `synthetiq-anime-v1 1.0.5-beta.4`, sha256 `692ee00d…`, non-empty signature,
  bundle 149; raw index flipped to the same version
- Published-URL gate incl. Repo phase: **Repo PASS** (bundle 149 + inner ZIP sha match)
- Testing raw index: 1.0.5-beta.4 / sha `58b3be1f…` / bundle 147; raw ZIP byte-identical
- Stream re-check during the video-provider outage is flapping per episode (E12 resolves 720p,
  E1 refused at the time of writing) because Vidhawk is down and the fallback pool is per-episode —
  source availability, not the label change.

### Rollback recipes
- Single module: `git revert 8f3409b` (catalogue points back at 1.0.5-beta.3, ZIP retained).
- With bundle: revert `d7ca22b` too, then rebuild the bundle FORWARD (downgrades are rejected).
- Emergency: restore `catalogue.json` from `pre-synthetiq-anime-1.0.5-beta.4-20261017`.

## DramaCool 1.0.2 -> 1.0.3 (2026-10-24) — VidMoly captions were never read (BL dramas had no subtitles)

### Cause
Owner report: "BL dramas play but no subtitles."
VidMoly keeps its captions **outside the HLS manifest** — the embed document carries a jwplayer
`baseTracks` array:
`{ file: 'https://srt.vidmoly.me/srt/02137/refzlboguttu_English.srt', label: 'English', kind: 'captions' }`.
`resolveVidmoly` only scanned the master playlist for `EXT-X-MEDIA` renditions, so those tracks were
dropped and playback had no captions. Reproduced on the live 1.0.2 bytes with **KinnPorsche**
(0 subtitles, route `box-1583-q.vmeas.cloud`), while vidbasic-hosted titles returned 1.
`srt.vidmoly.me` serves the files publicly (200, text/plain, 36,299 B, real SRT cues).

### Change
`subsFromVidmolyTracks(html, origin)` parses `{file,label,kind:'captions'}` objects, merges them with
media-playlist renditions (dedupe by URL) and attaches per-track `Referer`/`Origin` headers.
Also: `parseCards` now drops cards without a poster (the tester's home quality gate flagged blank tiles).

### Pre-publish tag
`pre-dramacool-1.0.3-20261019`

### Publish commits
- `4cb418e` — module ZIP + catalogue entry (production)
- `73983fd` — bundle 150 (38 members, skip-gate OK)
- `7d2b1a6` — testing repo (same bytes), bundle 150
- Superseded ZIP kept: `modules/DramaCool-1.0.2.zip` (release asset still live)

### Certification evidence (on the exact published bytes)
- House tester: **PASS, 0 FAIL** (3 WARN = documented Wikipedia cross-checks)
- Release gate: FAIL only on the known VidBasic `seg_html` classifier; **parity re-run on live 1.0.2
  at the same time produced the identical `seg_html` ×6**
- Direct probe: KinnPorsche **SUBS 0 → 1** (English SRT, 200 / 36 KB / valid cues);
  TharnType 1 (unchanged), Bad Buddy 1 (unchanged)
- Honest zero: Love in the Air has no caption track on its only route (vidbasic `key=` → plain HLS)
- KinnPorsche's 4 episodes = the source page lists 4 (site ceiling, not an extractor bug)
- ZIP sha256 `abfed0370656fc7ae1c2e5e011148ffba2f982b385370c1a10aa6d891213a6e7`

### Post-publish verification (live)
- CI `40141594961` success; release asset `module-dramacool-v1-v1.0.3` byte-identical to the certified ZIP
- Signed index: `dramacool-v1 1.0.3`, sha256 `abfed037…`, signature present, bundle 150
- Testing raw index + raw ZIP: 1.0.3 / `abfed037…`, bundle 150, byte-identical

### Follow-up found by the same-day live sweep
`drama-direct-v1` was the only catalogue entry without `presentation.iconUrl` (blank tile). Source
serves no icon (`/favicon.ico` and `/favicon.png` both 404), so a generated 512×512 RGBA tile was
added in commit `5c468db`; CI `40141894897` signed the index and the icon answers 200 `image/png`.

### Rollback recipes
- Single module: `git revert 4cb418e` (catalogue returns to 1.0.2; ZIP retained).
- With bundle: revert `73983fd` too, then rebuild the bundle FORWARD (downgrades rejected).
- Emergency: restore `catalogue.json` from `pre-dramacool-1.0.3-20261019`.

# MovieDB 0.1.0-beta.14 → 0.1.0-beta.15 (2026-10-29) — dead catalogue source + dead stream API

## Cause
`www.moviedb.wiki` answers **403 Cloudflare** (no catalogue) and `api.vidlove.cc` no longer resolves
(no streams). Search returned `[]` and every resolve ended "no playable stream".

## Change
TMDB catalogue fallback (search / details / episodes / home / empty-query browse) + MoviesAPI/VidSpark
as the first stream provider (public `x-player-key`, two host draws because the CDN rotates and some
hosts answer 429, playlist-level validation for AES `.json` segments, English captions). The original
vidlove/vidzen chain stays behind it. Identity `SP-VID-083-MOVIEDB` unchanged.

## Pre-publish tag
`pre-movie-repair-20261029`

## Publish commits
`b7bc28c` (module + catalogue), `aedca92` (bundle 151). CI run `40971639429` — success.

## Certification evidence (on the exact published bytes)
Release gate **ALL_PASSED** (Package/Home/Search/Details PASS; Streams 1/1 segment-OK, `probe=ts_media`).
Scripted matrix **32/33**; the one red line was Dune Part Two, which the provider does not encode
(`result:false`, 0 sources) — the module's honest "no stream" was correct. TRON: Ares plays 804p with
1 subtitle. SHA-256 `78b3b4afdd3b372227ee6a4f2de3336b25a8f389593353aee8e6f315f05f0cbb`.

## Post-publish verification (live)
Signed index `moviedb-wiki-v1 0.1.0-beta.15`, SHA `78b3b4af…`, signature present. Release asset
downloaded and byte-identical. Bundle 151 signed, `0655391f…`.

## Rollback recipes
- Single module: `git revert b7bc28c` (catalogue returns to beta.14; ZIP retained).
- With bundle: revert `aedca92` too, then rebuild the bundle FORWARD (downgrades rejected).
- Emergency: restore `catalogue.json` from `pre-movie-repair-20261029`.

# Alpha Movies 0.2.0-beta.3 → 0.2.0-beta.4 (2026-10-29) — both providers dead

## Cause
Videasy's backend is **NXDOMAIN** (provider gone, not moved) and StreamingUnity's player iframe 404s.
Catalogue worked; every `extractStreamUrl` ended "Every server for this title failed media validation."

## Change
MoviesAPI/VidSpark added as the first stream attempt (movie + TV paths wired; upstream TV currently
502), two sequential draws (no timers in the sandbox), playlist validation, English captions from
`sources[0].tracks`; the original chain stays as fallback. Identity `SP-VID-079-ALPHA-MOVIES` unchanged.

## Pre-publish tag
`pre-movie-repair-20261029`

## Publish commits
`c116cdd` (module + catalogue), `aedca92` (bundle 151). CI run `40971639429` — success.

## Certification evidence (on the exact published bytes)
Release gate **ALL_PASSED** (Streams 1/1 segment-OK, `probe=media_bytes`). Direct probe
`alpha:movie:533533:1` → stream OK, 1 English subtitle, 1 server. SHA-256
`fa442fd94cb07e66d054d9ffa79dd7e569ba144e0db10ae8ab3b54fe2206f329`.

## Post-publish verification (live)
Signed index `alpha-movies 0.2.0-beta.4`, SHA `fa442fd9…`, signature present. Release asset downloaded
and byte-identical. Bundle 151 signed.

## Rollback recipes
- Single module: `git revert c116cdd` (catalogue returns to beta.3; ZIP retained).
- With bundle: revert `aedca92` too, then rebuild the bundle FORWARD.
- Emergency: restore `catalogue.json` from `pre-movie-repair-20261029`.

# X-Stream 1.3.3 → 1.3.4 (2026-10-30) — dead MoviesAPI embed route + contract gap

## Cause
The module listed `moviesapi` as a provider but resolved it by loading the movie page and looking for
a `vidora.stream` iframe, which the service no longer serves for most titles. The result also broke the
app contract: no top-level `url`, and `streams` carried objects where the app/gate read flat label/url
pairs, so a resolved stream still looked empty.

## Change
MoviesAPI's JSON player API is tried first (public `x-player-key`, two parallel draws, playlist-level
validation, media-playlist URL for probe compatibility); the HTML scrape stays as fallback. Provider
timeout 5s → 9s. Results now carry top-level `url` + primary headers, flat `streams`, rich data in
`servers`, and a real `height` so labels show e.g. 536p instead of `auto`. Identity `SP-VID-048-XSTREAM`
unchanged.

## Pre-publish tag
`pre-xstream-134-20261030`

## Publish commits
`27aac9f` (module + catalogue), `34b2cc4` (bundle 152). CI run `41111016755` — success.

## Certification evidence (on the exact published bytes)
Release gate **ALL_PASSED** (Package/Home/Search/Details PASS; Streams 1/1 segment-OK, `probe=media_bytes`).
Pre-publish matrix **16/17** across TRON: Ares, Superman, A Minecraft Movie and F1 — the single miss was
"Superman" matching the *Superman & Lois* series, which the provider does not encode (honest no-stream).
TRON: Ares resolved 536p with 12 subtitle tracks. SHA-256 `bbbfedc4b81fc36aae90f8b9a3e3629c3598658a50a86dcde83d6566e3bb090d`.

## Post-publish verification (live)
Signed index `xstream-v1 1.3.4`, SHA `bbbfedc4…`, signature present; release asset downloaded and
byte-identical. Bundle 152 signed, `a85341d2…`. Testing carries the certified code as
`1.3.4-beta.2` (SHA `23ade944…`) in testing bundle 152 (`21e37261…`), raw ZIP byte-identical.

## Rollback recipes
- Single module: `git revert 27aac9f` (catalogue returns to 1.3.3; ZIP retained).
- With bundle: revert `34b2cc4` too, then rebuild the bundle FORWARD (downgrades rejected).
- Emergency: restore `catalogue.json` from `pre-xstream-134-20261030`.

# AniKage 1.1.2 → 1.1.3 (2026-11-05) — provider tokens treated as non-URLs

## Cause
The source's `/episodes/<n>/sources` endpoint now returns an opaque token in `sources[].url`
(e.g. `AccUU6Kv…`), not an `https://` URL. The module accepted only `http(s)://` sources, so every
live provider (wave/koto/megg) was discarded and the module reported "no checked stream". `neko`,
`dib` and `kiwi` additionally answer 400 "unknown provider".

## Change
Opaque tokens are expanded through the source's own `PUBLIC_PROXY_URL` (`https://og.bakayaro.live/<token>`),
which returns a real HLS master; the live providers are tried first. Quality is read from the master's
`RESOLUTION` (720p/360p) instead of a bare `Auto`. Identity `SP-VID-063-ANIKAGE` unchanged.

## Test update (disclosed)
`scripts/anikage_module.test.cjs` asserted the module must NEVER request `og.bakayaro.live`. That rule
predates this source change (introduced 1.1.1) and now contradicts the verified source behaviour: the
proxy is the site's own player route and answers 200 with a playable master. The assertion now checks
the new contract — token sources are expanded through the proxy, while embed routes stay direct — and
still asserts invalid tokens add no servers. All 13 tests pass; no other assertion was weakened.

## Pre-publish tag
`pre-anikage-113-20261105`

## Publish commits
`7e823fe` (module + catalogue), `ce84d5a` (bundle 153), `42031365296`'s commit (test update). CI first
run `42031197646` failed on the outdated test; after the disclosed update, run `42031365296` succeeded.

## Certification evidence (on the exact published bytes)
Release gate **ALL_PASSED** (Frieren, Streams 1/1 segment-OK, `probe=media_bytes`). Episode probes:
Frieren ep1/ep2 **720p**, One Piece ep1/ep2 **360p**. SHA-256
`70002c6570c46129d00e71c9cf623f7b44bc2ddea2cb559933b10ede1554fff4`.

## Post-publish verification (live)
Signed index `anikage-v1 1.1.3`, SHA `70002c65…`, signature present; release asset byte-identical.
Bundle 153 signed (`22c2cc6c…`). Testing carries the same certified bytes in testing bundle 153
(`47d0b98e…`).

## Rollback recipes
- Single module: `git revert 7e823fe` (catalogue returns to 1.1.2; ZIP retained).
- With bundle: revert `ce84d5a` too, then rebuild the bundle FORWARD (downgrades rejected).
- Emergency: restore `catalogue.json` from `pre-anikage-113-20261105`.

# SerienStream (new) → 0.2.0-beta.1 (2026-12-04) — first release of a German series source

## Cause
New source. serienstream.to series/episode playback sits behind an ALTCHA proof-of-work gate; the module solves it locally and returns the hoster HLS master, so no server dependency.

## Change
NEW module `serienstream-v1` (identity 86, `SP-VID-086-SERIENSTREAM`), version 0.2.0-beta.1, category "Movies & TV". Adds `modules/SerienStream-0.2.0-beta.1.zip` + `assets/module-icons/serienstream.png` and one catalogue entry.

## Pre-publish tag
`pre-serienstream-publish-20261204`

## Publish commits
- `b2d84bf` module + icon + catalogue entry

## Certification evidence (on the exact published bytes)
- Contract check: OK.
- Reliability matrix: 10/10 sampled episodes across two series returned an HTTP 200 HLS master (`#EXTM3U`), 1–2 s per resolve.
- Search/details/episode lists verified separately (457 and 26 episodes enumerated, language flags per row, DE and EN tracks).

## Post-publish verification (live)
- CI run 47446735797: success.
- Signed index entry: version 0.2.0-beta.1, sha256 `e1060423f578d360e2eb0d9dfa132e6afda3e8f74be5290ab6e55477cbf6a98b`, non-empty signature, release asset URL present.
- Release asset download SHA-256 == certified ZIP.
- Icon live: HTTP 200 `image/png`.

## Rollback recipes
- Single module: `git revert b2d84bf` (entry and icon removed; ZIP retained in `modules/`).
- Emergency: restore `catalogue.json` from `pre-serienstream-publish-20261204`.

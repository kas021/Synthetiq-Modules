# Movies reliability pass 2: German sources (bundle 182)

Both sources failed every title in the audit (0/24 each, two runs, UK egress) because of module bugs.

- MegaKino 1.1.6-beta.4 (sha256 7d268003bc4c4344a9020192e87f7a2db2881134738c11bdf780a8cb73cc90d9).
  Site moved host; the module lost its session and pinned the old host. Now 11/12 on the UK run and 11/12 on a
  second run that turned out to egress via a US VPN (so only one valid UK run). Extra titles 8/8 twice.
  Parallel hosters with a 10 s budget; first segment checked to be real video.
- SerienStream 0.2.0-beta.3 (sha256 b21a0c2e9b8fbd03aa045e17535507c89bc7f61028d5d188e6d5bbcd683b2ebf).
  The app returns an empty text() for JSON responses, so the site's ALTCHA challenge was never read; earlier
  testing passed because the house tester returns JSON text. Now 12/12 and 12/12; extra titles 8/8 twice.
  Also: stream User-Agent returned, gate redirect followed, hoster mirrors recognised, season cap, search.
  Stays outside the bundle, as before.

## Not verified
- Android runtime; German/Italian egress; a second UK MegaKino run.
- House gate (unchanged) scores SerienStream 0/3 because it keeps no cookies; the app-faithful gate and the
  macOS app runtime pass.

## Rollback
Forward commit restoring the previous catalogue entries and advancing the bundle.

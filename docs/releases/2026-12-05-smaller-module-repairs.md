# Smaller module repairs (bundle 175)

Owner-approved release, 5 December 2026. Rule: publish only modules that played
on more than 70% of test titles in the real Flutter runtime contract.

| Module | Version | Titles played | SHA-256 |
|---|---|---|---|
| MegaKino | 1.1.6-beta.3 | 6/6 (dub) | 7793091f9a0ab6cb8075b24d669f6d72fd00e95da57eb58edb5147ce0bd6942d |
| DocumentaryArea | 1.0.0-beta.2 | 6/6 | fc7e4f3cf4524c8b5b733a0b8dda45e980435b2f5c1df102bb51da53cc7c7771 |
| Alpha Movies | 0.2.0-beta.5 | 5/6 (Dune failed) | c5b7a8174a958409c4633ce0622684f67f88e67a3c417d4c57775b3ae5544257 |
| Shahiid | 2.1.3-beta.4 | 6/6 | c63eaeb7e0b76364cf4c8d102840115ede3437074592a826a7543b41c625879e |
| DramaCool | 1.0.4 | 5/6 (Crash Landing on You failed) | 5c3cd962d312b3038fae6f188c5a67132797d6819ac7c4c8df96a7e9595d3370 |

Held back (below 70%): Anime4up 1.0.0-beta.11 (3/6), Drama Direct 0.1.0-beta.10 (1/3).

Causes: MegaKino domain hop (megakino30); DocumentaryArea relative video URL;
Alpha Movies stream API moved, dead hosts; Shahiid mirrors give no usable media
(VOE route added); DramaCool embed route removed.

No module solves or bypasses a captcha or bot check.

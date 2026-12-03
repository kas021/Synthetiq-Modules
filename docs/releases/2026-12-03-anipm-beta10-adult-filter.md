# AniPM 0.1.0-beta.10: adult title filter (bundle 173)

Owner-approved release, 3 December 2026.

## Change
- Hides explicit adult (hentai) titles from Home, Browse, feeds and Search.
- Built-in offline list of 1,744 anime that AniList marks `isAdult`, matched by
  AniList ID, MAL ID or exact normalised title. Titles that clash with AniList's
  top 5,000 regular shows were removed from the list.
- Ecchi and mature regular shows are not filtered.
- No network lookups; on any error the filter fails open.
- Details, episodes, stream and subtitle code is byte-identical to beta.9.
- No app change needed.

## Package
- `modules/AniPM-0.1.0-beta.10.zip`
- SHA-256 `757e4f5e5afcb23cdf1ad30717d92471f249ae552db8c2c095a3b455c231f66e`

## Evidence
- QuickJS: beta.10 removes only Overflow (both versions), Chuhai Lips, and two
  other explicit titles versus beta.9; Code Geass, High School DxD, One Piece
  results unchanged; Frieren journey identical (28 episodes, streams resolve).
- iOS simulator, Player 9.0.112+292: in-place update from beta.9; Overflow gone
  from Top Weekly, Browse and Search; Frieren episode 1 played at 1080p.
- S2 inspect pass; Flutter runtime contract pass; episode integrity pass
  (One Piece 1180, Bleach 366, Death Note 37).
- Known, unchanged from beta.9: Naruto returns no streams from ani.pm; S2
  episode-1 frame capture and simulator summary fail identically on beta.9.

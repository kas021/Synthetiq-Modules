# 2026-12-22 - World TV Live 0.1.0-beta.4 (bundle 190)

## What
978 channels, up from 354: 333 kept, 645 new. The app rejects live lists above 1000 entries.
New channels come from Free-TV, Broadcast Atlas, Zappr, Open TV Streams, Twensa, Ebaba, Doubo and TV-Indonesia.
Their routes are built into the module and re-checked on every play, so they do not depend on the Famelack index.

## Left out
Adult, shopping, religious, gambling and radio channels; entries on the iptv-org takedown list; pay-TV brands;
links with expiring tokens, plain HTTP or bare IP addresses; known third-party relays (for the new channels);
Russian, Belarusian, Iranian and North Korean state channels.

## Evidence
- Two playback sweeps (playlist, variant and a media segment over 20 KB) a few minutes apart.
- App V9.2 engine: 645 of 652 new channels resolved; the 7 failures were removed. Final package: 978 listed, 28/28 sampled channels resolved.
- 21 old channels removed: no longer listed upstream, or failed both sweeps.

## Not tested
- No phone or TV playback. Checked from the UK only; some channels will be region-locked elsewhere.
- 52 channels have no logo and show the app placeholder.

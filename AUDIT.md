RACE WEBSITE: CONTENT AND MEDIA AUDIT
Updated: 2026-11-28

Pages
- index.html: new mobile-first landing page (hero, 2026 finish log, travel clips, Instagram reels, AI work, agent architecture diagram, interactive demo).
- calendar.html: the previous index.html training calendar, kept as is with three data fixes from race-targets.json (HYROX Toronto moved to Oct 4 with 57:32, Toronto Waterfront Marathon 3:03, withdrawn 5K Jean-Drapeau removed).
- wallpaper.js and year-view.html now point at calendar.html.

Race data
Source: /root/workspace/memory/race-targets.json (lastUpdated 2026-10-21). Only races with status "done" are listed. Skipped, dropped, withdrawn and uncertain races are left out.

Media in assets/
Race clips (existing, recompressed to 720p H.264, no audio):
- tremblant.mp4, maine.mp4 (+ -poster.jpg)
Travel clips (shared iCloud album originals, 720p H.264, no audio, 4 to 6 s loops, + -poster.jpg):
- guatemala-fuego-eruption.mp4       album file 1772645678772370.MOV, 2026-03-04
- guatemala-lake-atitlan.mp4         album file IMG_0881.MOV, 2026-03-09
- guatemala-pacific-sunset.mp4       album file IMG_0384.MOV, 2026-03-01
- costa-rica-la-fortuna-waterfall.mp4  album file IMG_5466.MOV, 2023-12-26
- costa-rica-poas-crater.mp4         album file IMG_5431.MOV, 2023-12-25
- costa-rica-pacific-coast.mp4       album file IMG_5530.MOV, 2023-12-30
Hero: jacques-race-hero-cutout.png (source) and .webp (served).

Instagram
Embedded with official blockquote embeds, not re-hosted: De4Wa3ej9rW (HYROX Toronto sled pull), DfBG6z8CKhN (Toronto marathon), DfBH8aMlaeh (70.3 Maine road bike). Their source footage is not in the shared album (HYROX Toronto originals sit in a Drive folder that currently returns 404), so no originals were used.

Still missing
- Location video for Parc Jean-Drapeau (Sail Challenge Esprit) and Toronto. Both cards use a typographic fallback instead of invented media.
- The six newly added Costa Rica album clips are flagged "uncatalogued" in the footage catalog and still need annotations there.
- Early-season races shown on calendar.html (21K Nespresso, 5K NDL) are not in race-targets.json, so they are not in the new finish log.

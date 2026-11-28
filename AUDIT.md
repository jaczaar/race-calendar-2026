RACE WEBSITE: CONTENT AND MEDIA AUDIT
Updated: 2026-11-28

Pages (shared nav: Home, Work, Endurance, Travel, Races; shared assets/site.css and assets/site.js)
- index.html: Home. Name, one line, hero portrait, three video cards linking to Work, Endurance, Travel.
- work.html: Physical AI at Vention. Three robotics clips, Kotinos featured project, small "on the side" line (jaczaar.com, github.com/jaczaar).
- endurance.html: personal bests, compact 2026 finish log, Tremblant and Maine clips, link to calendar.html.
- travel.html: Guatemala and Costa Rica clips, link to Instagram (@jackzaarour).
- calendar.html: the previous index.html training calendar, kept as is with three data fixes from race-targets.json (HYROX Toronto moved to Oct 4 with 57:32, Toronto Waterfront Marathon 3:03, withdrawn 5K Jean-Drapeau removed). Only change since: a small fixed "Home" link, top left.
- wallpaper.js and year-view.html point at calendar.html.

Race data
Source: /root/workspace/memory/race-targets.json (lastUpdated 2026-10-21). Only races with status "done" are listed. Skipped, dropped, withdrawn and uncertain races are left out.

Media in assets/
Robotics clips (+ -poster.jpg):
- robotics-unstructured-picking.mp4  from his X post x.com/jaczaar/status/2098859383501238658
- robotics-cell-motion.mp4           from his X post x.com/jaczaar/status/2099971872586690826
- robotics-most-days.mp4             from his 2026-11-03 "Robotics, most days" reel
Kotinos: kotinos-desktop.jpg and kotinos-mobile.jpg, screenshots captured from kotinos-share.vercel.app.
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

Still missing
- Dedicated hand pose estimation and collision-aware path planning clips (work.html names both in its one line, but no clip shows them on their own).
- His own Instagram travel post links. travel.html uses the album originals above and links to the profile instead.
- No race video for Parc Jean-Drapeau (Sail Challenge Esprit) or Toronto; endurance.html shows only Tremblant and Maine.
- The six Costa Rica album clips are flagged "uncatalogued" in the footage catalog and still need annotations there.
- Early-season races shown on calendar.html (21K Nespresso, 5K NDL) are not in race-targets.json, so they are not in the finish log.

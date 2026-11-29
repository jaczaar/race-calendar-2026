RACE WEBSITE: CONTENT AND MEDIA AUDIT
Updated: 2026-11-29

v5 (branch site/fresh-v5): pages rebuilt from scratch with new assets/css/site.css and assets/js/site.js; off-white #dedbd6 base with all five palette colors. The design and page notes below describe the earlier rounds and no longer match the page code; media and race-data notes still apply.

Design (third pass, 2026-11-29): rebuilt on the original jaczaar.com as the baseline. Quiet top nav (name left; .dev / Endurance / Travel; Contact pill on >=640px), Newsreader for headings at modest sizes (page title ~3.2rem), Geist for body/UI, Geist Mono only in the demo run logs, small uppercase eyebrows with a short sage rule. Dark base #081b17 with off-white text, sage accents, forest-tinted surfaces; palette fixed to #dedbd6 / #849380 / #525e46 / #1c3927 / #081b17 (tints and alpha only). tools/contrast.py checks every text/background pair on the dark base: all pass AA. Dropped: Big Shoulders display type, poster-size titles, facts ticker, giant footer wordmark.

Pages (shared nav hides on scroll down, returns on scroll up; simple footer: name, GitHub, X, Instagram, jaczaar.com; shared assets/site.css and assets/site.js)
- index.html: hero carousel (Engineer: jacques-hero-crop.webp; Athlete: 2025-demi-marathon-jean-drapeau.jpg; Traveler: travel/scotland/02.mp4). Auto-rotates every 6 s with a crossfade, progress bar on the active dot, pauses on hover/focus, arrows, dots, swipe, arrow keys; no autoplay under reduced motion. Three entry links (.dev, Endurance, Travel) underneath. Carousel and links fit the first screen at 390x844 and 1440x900.
- work.html (.dev): one-line intro, three robotics clips (lead clip larger), Experience timeline with More/Less (max 2 bullets per role), Education / Skills / jaczaar.com cards, Kotinos featured card with screenshots, links and the pick-and-run scorecard demo, agent workflows pick-and-run demo. Both demos auto-start on view (unchanged JS).
- endurance.html: PB strip, "Latest race" panel (Toronto Waterfront Marathon, 3:03), eight alternating zigzag highlight rows (photo/video, swipeable 2-item galleries for Maine and Mont-Tremblant that hold maine.mp4 and tremblant.mp4), then "More races" with filter chips and thumbnails (same data and filter logic).
- travel.html: full-bleed Scotland clip header, all eight destinations with numbered headers and clip reels, Guatemala and Costa Rica album clips merged in, Instagram link.
- calendar.html: unchanged, not linked from the site pages.
- wallpaper.js and year-view.html point at calendar.html.

Verified 2026-11-29 (headless Chrome, 390x844 and 1440x900): no console errors, every local img/video/poster path exists, no horizontal overflow, carousel advances after 6 s and holds while hovered.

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
- No photo or video for the Toronto Waterfront Marathon (2026); it appears as the text-only "Latest race" panel and in the list.
- The six Costa Rica album clips are flagged "uncatalogued" in the footage catalog and still need annotations there.
- Early-season races shown on calendar.html (21K Nespresso, 5K NDL) are not in race-targets.json, so they are not in the finish log.

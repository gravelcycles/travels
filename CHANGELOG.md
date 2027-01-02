# Changelog

## 2 January 2027 — Extend arrival route trace to 2.5 s with 0.5 s end freeze

- Increased shared arrival route trace duration by an additional +0.5 s (from
  2.0 s to 2.5 s) and extended the end-of-route freeze before zooming into the
  city from 250 ms to 500 ms (`arrival-chapter.js`, [O09](docs/OWNER_DECISIONS.md#standing-decisions-and-acceptance-checks)).

## 2 January 2027 — Remove Liquid Glass & 120 Hz experiment; keep 2.0 s arrival timing and Solari train board

- Reverted all Liquid Glass and 120 Hz `OffscreenCanvas` changes back to the
  pre-Liquid-Glass O22 baseline (`1e18a9a`) and deleted `liquid-glass.js`,
  `liquid-glass.css`, `motion-120hz.js`, header `[data-glass-toggle]` buttons,
  and experimental test fixtures while preserving Heading East's clip chronology
  and Places refresh.
- Kept the 2.0-second arrival route trace (+0.5 s from 1.5 s) and enabled the
  Solari di Udine mechanical split-flap `FROM → TO` departure board and settled
  place plaque (`split-flap.js`, `arrival-chapter.css`) directly across every
  atlas, demo and fresh draft ([O23](docs/OWNER_DECISIONS.md#split-flap-departure-board-and-20-second-arrival-timing--2-january-2027)).

## 2 January 2027 — Floating title clearance in arrival framing, +0.5 s route trace, and longer split-flap board

- Included the floating Liquid Glass `.map-header` / `.mobile-header` height
  in `arrival-chapter.js` `routePadding()` (and expanded `mapPadding()` top
  clearance in `app.js`) so the start stop and northernmost endpoint labels
  never sit cut off behind the floating title bar.
- Increased the shared arrival route trace duration by +0.5 s (from 1.5 s to
  2.0 s, keeping the 250 ms arrival hold) across every atlas, demo and draft
  ([O09](docs/OWNER_DECISIONS.md#standing-decisions-and-acceptance-checks)).
- Extended the Solari split-flap `FROM → TO` drum cascade (`split-flap.js`)
  to ~1.6–2.2 s so the mechanical board spills naturally into the 2.0 s route
  animation, and added a recessed dark cassette halo + faster departing ghost
  fade (`arrival-chapter.css`) so gliding destination tiles never overhang the
  settled plaque awkwardly.

## 1 January 2027 — Photo viewer flash/jump elimination and 120 Hz / Liquid Glass polish

- Eliminated mobile fullscreen photo viewer flashes and jumps in
  `photo-swipe-raster.js`, `mobile-ux.js` and `mobile.css`: skipped redundant
  `OffscreenCanvas` resizes (preventing GPU backing-store reallocation on every
  photo change), held the swipe release offset through `updateViewer()` so
  neither DOM nor worker snaps to `0` before settling, skipped conflicting
  `pose(dx=0)` messages right before `settle()` and stale previous-frame poses
  inside `transform()`, kept the `OffscreenCanvas` invisible (`data-painted`)
  until the worker paints while seamlessly promoting already-painted swipe
  neighbors with zero native-`<img>` flicker, passed explicit per-slot fit
  offsets instead of regex-parsing live transforms, tracked exact worker settle
  position on swipe interruption, guarded neighbor `load` events during settle,
  and replaced `toggleZoom()`'s full-scale flash with pure target clamping.
- Fixed desktop photo viewer zoom, click and contrast issues (`photo-zoom.js`,
  `app.js`, `styles.css`, `liquid-glass.css`): stopped swallowing a deliberate
  second click (`>= 240 ms`) when the OS classifies it as `dblclick`, eliminated
  per-`pointermove` layout reads via cached frame bounds, prevented accidental
  backdrop closes right after drags/swipes (`wasDragged()`), scoped
  `#modal-photo` `will-change: transform` to open dialogs only, and upgraded
  desktop Liquid Glass `.photo-close` and `.open-photo-comments` to deep
  obsidian glass for >10:1 contrast over the light sidebar.
- Fixed 120 Hz route trace, split-flap, Liquid Glass and sheet-drag performance
  bugs (`arrival-chapter.js`, `split-flap.js`, `arrival-chapter.css`,
  `liquid-glass.js`, `liquid-glass.css`, `feel.css`, `motion-120hz.js`,
  `photo-comments.js`): made `traceWorkerMain` monotonic on `sync` (eliminating
  dot jitter from lagging `rAF` timestamps) with per-leg `Path2D` caching and
  error cleanup; tracked/canceled in-flight split-flap glides and departing
  ghosts (including pre-detach coordinates for phone settles, uniform scale,
  and active-only `will-change` + 3D backface Z separation); stopped
  `lensWorkerMain`'s 120 Hz WebGL loop once hover settles and mounted lens
  workers only for visible breakpoint nav bars (halving WebGL contexts on iOS
  Safari); removed redundant desktop sidebar `backdrop-filter` blur passes and
  the `feel.css` `.map-header` specular override; paused the 120 Hz booster
  while tabs are hidden; and cached sheet height once per dismiss drag.

## 1 January 2027 — Refresh Heading East saved Places and photographs

- Reviewed the same 76-entry list and matched 19 additions to existing city stays:
  46 Places, with the 30 out-of-itinerary entries excluded. Updated Bassotto’s
  same-branch name and three dated closure facts, preserving saved status and
  all traveler-authored content.
- Added 78 credited venue photographs for new Places and seven older empty
  galleries; retained the existing 56 selections exactly. Used the verified
  Cloudflare venue-image pipeline and recorded source provenance/attribution.
- Recorded the successful chronology release and fresh public mixed-media checks.
  [Trip intake](docs/HEADING_EAST.md#clip-chronology-and-places-refresh--1-january-2027)
  owns the list/photo details; [WIP](WIP.md#heading-east-clip-chronology-and-places-refresh--1-january-2027)
  records the successful Pages/public checks (`05ca1ba`, run 53166494658).

## 1 January 2027 — Restore clip chronology at native intake

- Recovered the ten last-batch Heading East `takenAt` fields from hash-verified
  original camera metadata, restoring mixed timestamp order without moving
  stills or re-encoding/re-uploading assets. Added actual batch placement checks.
- Native import/API preserve an explicit reviewed capture time; duplicate imports
  keep saved edits. Publisher plans expose dated counts and undated IDs so a
  timestamp-looking title cannot hide missing ordering data during review.
- Updated current chronology guidance. The requested Places/list/photo refresh
  remains active in [WIP](WIP.md#heading-east-clip-chronology-and-places-refresh--1-january-2027).

## 1 January 2027 — Toggleable 120 Hz iOS Safari motion, full Liquid Glass and split-flap arrival ticker

- Made the entire 120 Hz ProMotion, full Liquid Glass and split-flap departure
  board experience **toggleable on/off** from the desktop, phone and catalog
  headers (`[data-glass-toggle]`, persisted in `localStorage` as
  `atlas-liquid-glass-v1` and `?glass=on|off`, **off by default**, resolved
  synchronously in `page-entry.js` with zero first-paint flash). Classic O22
  warm-paper/solid-controls rendering stays untouched when off.

- Added shared `motion-120hz.js` (ref-counted ProMotion 120 Hz booster,
  phase-locked sampler and scroll/touch controller), upgraded opening/arrival
  route traces (`arrival-chapter.js`) and the mobile fullscreen photo stage
  (`photo-swipe-raster.js` + `mobile-ux.js`) to 120 Hz `OffscreenCanvas`
  workers where supported with automatic 2D/native fallbacks, and added 120 Hz
  drag boost + velocity-aware sheet dismiss (`photo-comments.js`,
  `places-panel.js`).
- Added full Liquid Glass styling (`liquid-glass.css`, `feel.css`) and a
  120 Hz `OffscreenCanvas` WebGL optical pill lens (`liquid-glass.js`) on
  `.mobile-nav` and `#day-navigator` across all journeys, demos, catalog and
  fresh drafts, explicitly superseding O22's solid-controls constraint per
  owner direction ([O23](docs/OWNER_DECISIONS.md#120-hz-ios-safari-motion-full-liquid-glass-and-split-flap-arrival-ticker--1-january-2027)).
- Added a Solari-style mechanical split-flap `FROM → TO` departure board
  (`split-flap.js`, `arrival-chapter.css`, `#arrival-ticker`) during framing
  and arrival animations with European diacritic support and instant
  reduced-motion settlement.
- Cleanup & full-glass pass: made desktop and phone maps run full-bleed
  underneath detached floating Liquid Glass headers, stop cards, bottom nav
  pills and full-bleed smoked glass fullscreen photo controls (with live
  `mainMap.resize()` on toggle); fixed `photo-swipe-raster.js` double-scaling,
  double-dismiss and live toggle mode-switching; capped `arrival-chapter.js`
  worker extrapolation so stalls never snap backward; fixed `liquid-glass.js`
  double-click and listener leaks and added a resting center lens pill; stacked
  the mobile split-flap board full-width above `Skip to city`; added the iOS
  Safari 10 Hz scroll-throttle opt-out (`animation-timeline: scroll(root)`) and
  gesture-synced sheet backdrop dimming + bleeding overscroll skirt.
- Follow-up fixes: restored left/right edge alignment on desktop fullscreen
  `.photo-prev`/`.photo-next` glass buttons; fixed the split-flap board
  re-flashing between `framing` and `arrival` and rebuilt it with realistic
  sequential forward Solari drum flips (~125 ms gravity-weighted cards,
  `DIN Condensed` lettering and side hinge pins); added Liquid Crystal styling
  for map stop signposts, photo bubbles, curated place orbs, rail endpoints and
  map popups when Liquid Glass is toggled on.
- Zoom smoothness fixes: promoted desktop `#modal-photo` to its own compositor
  layer, cached frame dimensions and stopped per-frame `desktopZoomed` /
  `desktopPanning` dataset writes (preventing Liquid Glass backdrop re-blurs on
  every wheel/pinch frame), cached mobile stage bounds during pinch, skipped
  off-screen neighbor and stage CSS-variable churn while zoomed, and kept the
  120 Hz `OffscreenCanvas` stage active through mobile pinch/double-tap before
  handing off to full native resolution at settle.
- Click-zoom & arrow sizing fixes: wired desktop single-click focal zoom in/out
  (`photo-zoom.js`) to match `#modal-photo`'s `zoom-in` cursor (while keeping
  drag-to-pan, swipe and double-click consistent without reversing); passed
  explicit `fitY`/`fitScale` into `photo-swipe-raster.js` so mobile 120 Hz
  zoom never double-scales; enlarged desktop Liquid Glass `.photo-nav` L/R
  arrows to `72px × clamp(112px, 22vh, 184px)` capsules with `44px` chevrons
  (and `52px` / `30px` on phone); and added dynamic `--glass-header-bottom`
  clearance in `liquid-glass.js`/`.css` so the floating desktop `.map-header`
  never covers the map `+`/`-` zoom controls.
- Authentic Solari split-flap & settled place glide: rebuilt `split-flap.js` and
  `arrival-chapter.css` with true single-card 180° 3D hinged flaps (unclipped
  perspective flare), recessed dark metal module channels, steel axle notches,
  sub-pixel centered split glyphs, four dynamic overhead/cast-shadow passes,
  `linear()` gravity-rebound easing (with `cubic-bezier` fallback), and real
  unidirectional drum-distance stepping; kept the exact same final Solari look
  once arrival completes and added a GPU FLIP glide moving the destination
  tiles from `FROM → TO` into the settled place slot (`#arrival-ticker` on
  desktop and `#mobile-day-ticker` in `.mobile-day-summary` on phone, with
  matching dark Solari arrival endpoint labels on the map).
- Flash-elimination pass: `photo-swipe-raster.js` now keeps the native `<img>`
  visible underneath until the 120 Hz OffscreenCanvas worker confirms it has
  painted the main bitmap (`painted` message), preventing 1–2 frame black
  flashes; `arrival-chapter.js` avoids resizing/wiping the OffscreenCanvas on
  unchanged `project()` calls; `split-flap.js` syncs flap landing to
  `animationend` with non-overlapping step cadence; `motion-120hz.js` moves the
  hidden ProMotion scroller off-viewport (`-4px`) and exposes an opt-in
  `?debug=1` copyable event log pill for field diagnostics.
- Feature-parity regression audit (`1e18a9a..HEAD`): restored desktop
  click-outside-photo dismissal on the dark teal letterbox stage (`photo-zoom.js`
  + `app.js`, preserving click-inside-photo zoom and updating cursor over the
  backdrop); included floating Liquid Glass headers/stop cards in `mapPadding()`
  and pin `obstacles()`; restored phone `.mobile-nav` `z-index: 1200` above
  `#places-panel` and lifted `.mobile-header` above `.trip-intro` without a top
  gap; removed dialog `overflow: visible` and `.pp-panel::after` overlap; raised
  phone `.map-status` and `.map-feedback` above floating glass chrome; and added
  scrollable `max-height` to phone `.bubble-card`.
- Performance audit & classic map markers retained: rebuilt `split-flap.js`
  around a single vsync `requestAnimationFrame` loop + GPU-composited Web
  Animations API (eliminating ~300 `offsetWidth` forced reflows and `setTimeout`
  storms per arrival, adding `contain: layout style`); reverted map markers
  (stop signposts, photo bubbles, place pins, rail dots) to their crisp
  original styling per owner preference while cutting 30–50 per-marker GPU
  `backdrop-filter` blur passes per map frame; removed nested `backdrop-filter`
  on buttons inside already-blurred glass shells and removed per-mousemove
  `--glass-x`/`--glass-y` style recalcs; gated `motion-120hz.js`'s hidden
  smooth-scroll nudge to iOS WebKit only.
- Fixed map popup stacking (`places-panel.css`, `styles.css`): set
  `.maplibregl-popup { z-index: 20 }` and raised `.map-place-card` (`18`) and
  active/hovered `.pp-pin` (`8`/`9`) so open cluster/place popups always paint
  cleanly above photo bubbles (`.bubble-anchor`) and stop signposts.
- Updated `docs/OWNER_DECISIONS.md`, `docs/FRAMEWORK.md`, `docs/FEATURES.md`,
  `docs/ARRIVAL_CITY_DEMO.md`, `WIP.md` and added
  `test/motion-liquid-splitflap.test.mjs` (all 984 tests and production build
  pass).

## 1 January 2027 — Approved 40 GB R2 video budget

- Raised the shared video publisher's account-wide preflight from 9 GB to
  40 GB on explicit owner approval, including the ten prepared Heading East
  clips. The 9 GB guard protected the free allowance; it was not a Cloudflare
  capacity limit. R2 storage overage under the new budget is accepted in O14;
  other paid services remain subject to owner direction.
- Updated current photo, setup, framework and feature guidance. Regression
  coverage accepts the observed 34.1 GB account usage and still refuses an
  upload above 40 GB or into a public bucket. All ten clips/posters are now
  privately uploaded and checksum/MIME verified. All 975 tests, build and Worker
  runtime checks pass. Release `e6a0ee5` deployed through successful
  [Pages run 53134911117](https://github.com/gravelcycles/travels/actions/runs/53134911117).
  Five fresh public files match the release (292 stills/13 clips); all ten new
  clips start playing on desktop/phone with no media or captured console errors.
  Anonymous new clip/poster requests remain 401/no-store.

## 1 January 2027 — Heading East photos published; clips held

- Finished the four full-resolution Quick Look RAWs and added the owner's
  3 December Budapest photo to the original Budapest album, with its real date.
  The remaining 17 later stills/five clips stay excluded. All 81 new stills are
  privately uploaded and checksum/MIME verified, preserving earlier edits,
  Trash and relative orders. Ten prepared clips remain local: the account-wide
  storage preflight exceeds the existing 9 GB ceiling, so no clip upload occurred.
- All 975 tests, build, private-publisher dry runs and desktop/phone preview
  and actual Worker runtime checks pass. Cloudflare browser consent completed;
  matching gateway indexes and photo release `dad2f07` are deployed through
  successful [Pages run 53133130416](https://github.com/gravelcycles/travels/actions/runs/53133130416).
  Six fresh public files match the release, and remembered-access desktop/phone
  checks confirm the Budapest addition and native-resolution RAW delivery.
  Current scope/evidence live in the
  [trip record](docs/HEADING_EAST.md#final-photo-batch--31-december-2026) and [WIP](WIP.md#heading-east-final-photo-batch--31-december-2026).
- Documented the reduced-scope device authorization in
  [Cloudflare setup](CLOUDFLARE_SETUP.md#renewing-the-existing-wrangler-authorization).

## 31 December 2026 — Heading East media prepared locally; publication blocked

- Incrementally prepared 76 stills and ten clips from the final Heading East
  folder, preserving existing photos, edits, Trash and relative album orders.
  All additions remain local; no new media is uploaded or live.
- Recorded four RAW conversion holds, 23 files awaiting a later-December destination,
  local verification, and service/environment blockers in
  [the trip record](docs/HEADING_EAST.md#final-photo-batch--31-december-2026)
  and [WIP](WIP.md#heading-east-final-photo-batch--31-december-2026).
- Made the mixed-media regression compare source membership as batches grow,
  retaining the existing placement and preservation assertions.

## 1 December 2026 — Solid brown bus routes

- Bus routes and their legend/stop-row samples use a continuous warm-brown
  line across every atlas, demo and new draft. The accessible cue says solid.
- Keep the independent dotted TBD treatment, existing transport colors,
  reviewed geometry and route/arrival behavior. Current direction is recorded
  in [O06](docs/OWNER_DECISIONS.md#standing-decisions-and-acceptance-checks).

## 1 December 2026 — Heading East ends in Timișoara

- Set the final stays to Oradea 19–22 November, Cluj-Napoca 22–23,
  Sighișoara 23–26 (interpreting the typed “36” from Brașov's arrival),
  Brașov 26–28, Arad 28–29 and Timișoara 29 November–2 December.
- End the trip in Timișoara, removing the separate Sibiu stay and planned
  onward tail from the map and navigation. The final Romanian legs are
  trains except Oradea–Cluj FlixBus, as clarified by the owner.
- Reuse reviewed rail geometry, split at the existing Arad station vertex,
  preserve all 34 unaffected lines and every saved media/editorial record.
  The [trip record](docs/HEADING_EAST.md#final-romanian-stops--1-december-2026)
  owns current facts and provenance; shared viewer behavior is unchanged.

## 20 November 2026 — Keep map stop groups local

- Fixed a chain of nearby stops merging distant places under the final
  member's marker, which highlighted Qeparo while previewing Salzburg.
- Bound each entire screen-space group to one local clustering spacing,
  retaining selected anchors, all visit choices and existing hover/keyboard/
  touch navigation. No itinerary coordinates or route lines change.
- Added actual Heading East and independent-chain regressions, with current
  guidance in [O07](docs/OWNER_DECISIONS.md#standing-decisions-and-acceptance-checks)
  and the [location-label workflow](docs/LOCATION_LABELS.md#placement-and-density).

## 20 November 2026 — Heading East dates and Romania route

- Set Bratislava to 13–14 November, Budapest to 14–19, Oradea to 19–22
  and Cluj-Napoca to 22–23 (including the owner's same-task correction).
- Add Cluj-Napoca, Sighișoara and Brașov before Sibiu; replace the direct
  Oradea–Sibiu proposal with FlixBus to Cluj and three railway corridors.
  Preserve all 49 retained lines and every saved media/editorial record.
- Extend the dated range through 23 November; later stays remain undated/TBD.
  Operator evidence, terminal uncertainty and network provenance live in the
  [current trip record](docs/HEADING_EAST.md#slovakia-hungary-and-romania-update--20-november-2026)
  and route manifest. Shared viewer behavior is unchanged.

## 18 November 2026 — Headless environment handoff

- Added current setup guidance for a cloud container using the existing
  Cloudflare backend, with runtime requirements, private-file recovery,
  separate authentication and explicit Linux media limitations.
- Prepared ignored starter and private working-file archives with inventories
  and checksums; credentials remain outside the handoff.

## 11 November 2026 — Stop thumbnails and larger catalog covers

- Every stop or day row now shows its album's first photo above the count, in
  the phone picker and the desktop list ([O22](docs/OWNER_DECISIONS.md#feel-and-finish--11-november-2026)).
  A thumbnail is created and loaded once, lazily, then kept across stop
  changes; rows with no photos are unchanged and private photos follow the
  existing access rules.
- Catalog covers are larger: a 280 px cover column on desktop and a 16:9 cover
  above the copy on phones, with the same focal points and automatic
  derivative choice. Summaries show two lines.
- `test/feel-contract.test.mjs` covers the row markup, node reuse and the
  cover layout.

## 11 November 2026 — Feel and finish

- Every control now answers a press, hover styling applies only where a
  pointer hovers, and interface motion shares three durations and two curves
  ([O22](docs/OWNER_DECISIONS.md#feel-and-finish--11-november-2026)). Swipe,
  pull-to-dismiss and location timings and the photo reveals are unchanged.
- Phone screens push in, pop out and rise as sheets over the screen being
  left; a grid photo grows from its tile and returns to it; a stop change
  settles the new title and words; desktop full screen opens out of the page.
  First paint, restored views and browser Back stay instant, and reduced
  motion shows none of the movement.
- Larger desktop lead photo and a full-width photo in phone stop details; the
  phone stop card is a rounded sheet over the map; warmer paper palette;
  sentence case for dates, transport and counts; line icons, chevron
  disclosure rows, rounded buttons and one solid family of phone full-screen
  controls. The system interface font replaces a typeface the site never
  shipped.
- New shared `feel.css` and motion, radius, elevation and font tokens;
  `test/feel-contract.test.mjs` covers inheritance, the hover guard, token use
  and the motion wiring across the reference, a demo and a fresh draft. The
  sign-in page keeps its earlier background until the access service is next
  deployed.

## 11 November 2026 — Durable Places pictures

- Restored all 56 Heading East venue pictures through our Cloudflare storage:
  40 original selections retained and 16 reviewed venue-source replacements.
  Credits, source links and original image/cache provenance remain available;
  Café August keeps its three original outdoor pictures.
- Added a shared reviewed-manifest publisher with metadata-stripped WebP,
  immutable content hashes and checksum/MIME readback verification. Public venue
  delivery has its own strict namespace inside the private R2 bucket; protected
  traveler photos keep their existing access rules.
- Added truthful `cached` source provenance and Studio preservation, shared
  reference/demo/fresh-city-draft checks, and public/private Worker regressions.
  Updated the owner decision, Places/photo/journey workflows and trip attribution.

## 11 November 2026 — Kraków, Zakopane and Bratislava itinerary

- Corrected Kraków to 6–10 November and added Zakopane for 10–13 November,
  keeping Bratislava next and its onward dates TBD. The dated range now ends
  13 November; stable existing IDs, saved media, copy and assignments remain.
- Replaced the direct Kraków–Bratislava leg with Kraków–Zakopane rail, then
  the owner's chosen FlixBus to Poprad and train to Bratislava. The map uses
  sourced network reconstructions without inventing departure times.
- Updated the [trip record](docs/HEADING_EAST.md#kraków-and-zakopane-dates--11-november-2026),
  current inventories and route provenance, with actual-trip date/transfer and
  planning-projection regressions.

## 11 November 2026 — Owner picks: photo row, readable dates, map kept

- The phone stop card shows the event's first photos above its buttons; a tile
  opens that photo and “+N” opens the album.
- Capture times display as “1 Oct 2026 · 20:44” in full screen, the photo
  card's details and comment titles. Stored data is unchanged.
- Phone stop details keep the stop's map: story and travel details, then the
  route key and map, then photos.
- Chosen by the owner from side-by-side screenshots; recorded in
  [O21](docs/OWNER_DECISIONS.md#findable-labelled-controls--11-november-2026).

## 11 November 2026 — Findable, labelled controls

- Owner-approved review of hard-to-find and misnamed controls, recorded as
  [O21](docs/OWNER_DECISIONS.md#findable-labelled-controls--11-november-2026).
- Fixed: the all-photos video badge appeared on the wrong stop because its tile
  was not a positioned element.
- Phone: the stop picker ends with Places, Unlock (while locked) and a how-to
  guide; the wordmark is the home link; the stop card leads with a larger
  Photos button, matching Details and Places, and a Replay icon; stop details
  lead with the story and drop the second map (trial); the locked album grid
  says “Photos are private” with Unlock; viewer jump buttons name the next
  and previous stop.
- Everywhere: the header says Unlock photos; the toolbar says Zoom to {place}
  and Show whole trip; stop rows pair each line sample with its transport and
  say TBD once; the selected-photo card has a larger photo, named actions and
  Close on the card; the card and full screen show one trip-wide count; recent
  comments show the photo and its stop.
- Recent comments, the guide and the phone photo card close with the same
  downward pull as a photo conversation (one shared helper).
- Login page buttons: only Unlock photos is filled. Deployed to the photo
  service the same day after a credential comparison; receipt in WIP.

## 10 November 2026 — Fewer access round trips

- A browser that never unlocked photos no longer leaves the page to check for a
  remembered session: one page load, no request to the photo service, then the
  usual prompt. Browsers that have unlocked start that check from the page head,
  before the map and trip scripts load, and it no longer leaves a duplicate page
  behind Back. A check that never returned settles as guest.
- An unexpired tab token opens the page without waiting for the status request;
  the service still authorizes every photo. A device whose clock disagrees with
  the service can unlock. A failed page script offers Retry immediately.
- Journeys with no private media show no unlock control or prompt; locked phone
  visitors get Unlock photos in the album grid header.
- Documented in [private access](PHOTO_AUTH_HANDOFF.md#fewer-access-round-trips--10-november-2026)
  and the framework entry contract. Service code is unchanged.

## 10 November 2026 — Load and interaction pass

- Trip pages download less and do less: routes are losslessly delta-encoded and
  city boundaries simplified in public data (Heading East data script 496 → 285 KB
  gzipped), stop changes restyle the existing route layers instead of rebuilding
  48 sources and 144 layers, map labels stop re-projecting every route point, and
  city framing skips far-away photos before its boundary tests.
- An unchanged view no longer rewrites browser history, a refused history write
  cannot interrupt navigation, and photo arrow keys are ignored behind Share.
- Text is at least 12 px; the phone catalog link, photo-card close and viewer
  feedback buttons have 44 px targets. The whole-trip desktop journal shows the
  traveler's introduction. Venue images their host refuses collapse out of
  place cards and headers.
- Recorded the owner's priority and scope as O20, with declined items and open
  decisions, and same-fixture [measurements](docs/PERFORMANCE_PASS_2026-11-10.md).
  Updated framework, feature and Heading East guidance. Access-check changes from
  the same pass are tracked in WIP until released.

## 10 November 2026 — Heading East album order confirmation

- Carried the owner's 2 November confirmation into the Heading East trip
  record. Six albums keep earliest-first capture order with stable ties,
  and Berlin keeps its saved order.

## 3 November 2026 — Keep the selected route colored after arrival

- Arrival completion and city framing retain the selected event’s transport
  colors, width, full opacity and route interactions. Skip, Replay arrival,
  reduced motion and map returns use the same styling; other events stay quiet.
  The temporary grey arrival guide clears when native routes return.
- Updated O09, principles, feature/framework and route/arrival guidance, replacing
  the earlier city-stage fade. Shared regressions cover the actual route painter
  and arrival callbacks, reference, demo, Heading East and an independent draft.

## 3 November 2026 — Vienna photo cleanup

- Published the owner's two new Vienna photo Trash choices from saved Studio
  sources, retaining every other edit and all private media for recovery.
- Updated Heading East provenance and rebuilt the public photo data/counts.

## 3 November 2026 — Forni clip removal and play icon

- Removed the requested 32-second portrait Forni video from the reader, keeping
  its private assets and recoverable hidden source. Other media/edits remain.
- Replaced the central “Play video” pill with an opaque circular play icon across
  the shared viewer, preserving its accessible name, keyboard and playback.
- Updated the current owner/media guidance and Heading East provenance.

## 3 November 2026 — Video gestures and landscape playback

- Enabled gallery swipes, chrome taps, pull-down return and pull-up Location on
  video pictures while keeping native playback/seeking and buttons separate.
- Kept landscape video chrome to one row at each safe edge; hiding controls
  fits the complete clip to the whole viewport. Preserved photo zoom and sources.
- Updated the shared owner decision, media contracts and regression coverage
  for real trips, a demo and an independently populated fresh draft.

## 2 November 2026 — Neighboring upload-folder videos

- Audited all sibling upload folders and deduplicated ten unique original clips
  against existing imports. Added the four accepted August family videos to
  their existing days with actual camera timestamps and blank optional copy.
- Preserved the four published Heading East clips and all still-photo edits;
  excluded the two June/July clips at the owner's explicit direction.
- Updated the family intake and private-video workflow to supersede the old hold
  only for the accepted clips and retain file-by-file audit outcomes.
- Converted full-range camera samples to standard range before strict derivative
  validation, preserving contrast and orientation; added synthetic regression
  coverage across the reference, a demo and a fresh draft.
- Used the owning event's calendar to interpret older yearless still labels as
  timestamp anchors, leaving saved photo data and order unchanged.

## 2 November 2026 — Fullscreen media fit and timestamped clips

- Bound portrait native players and fit resting phone photos/videos around
  visible controls, preserving full-source zoom and prepared-photo navigation.
- Added validated camera capture times for Heading East's four clips and
  interleaved them without changing any still order, assignment, note or Trash.
- Updated shared media/fullscreen contracts and populated inheritance checks.

## 2 November 2026 — Recovered Heading East edits and videos

- Restored IMG_3883 only and recovered six traveler notes, 33 other photo
  removals and the edited Venice album order through Studio's recovery/save flow.
- Added the four previously held supported clips through the existing private
  H.264/AAC/poster pipeline, assigned by actual capture dates to Forni and Vienna.
- Clarified mixed-media intake: use both supported importers, preserve existing
  edits and report actual failures instead of silently omitting videos.

## 2 November 2026 — Kraków–Warsaw 12:06 and Venice–Vienna photos

- Replaced the direct Kraków–Warsaw assumption with Os 34132 via Trzebinia to
  Zawiercie, then EIC 4504 on the Central Rail Line, using reviewed rail geometry.
- Added 104 new stills, skipping 47 repeats and holding four
  clips. Preserved existing photos, Trash, copy, cover and chronological albums;
  retained nine missing-GPS empty states and the owner-supplied Venice timestamp.
- Updated the trip intake/provenance, feature count and physical-corridor checks.


## 1 November 2026 — Vienna and Poland dates

- Confirmed Vienna 29 October–1 November, Warsaw 2–6 November and Kraków
  6–11 November, then retained Bratislava and the remaining undated itinerary.
- Removed Wrocław and the first Kraków night as stays. Warsaw's incoming travel
  now has three operator-checked trains via Břeclav/Bohumín to Kraków, followed
  by the fast Central Rail Line to Warsaw. Retained other route/photo/editorial data.
- Allowed intentional travel gaps between non-overlapping city stays, preserving
  supplied dates without fabricated events or gap-day photo assignments.
- Updated the trip record, shared city workflow/feature contract and regressions.

## 28 October 2026 — Forni–Vienna via Udine

- Owner follow-up: use the same 100 (Udine–Tolmezzo) and 110
  (Tolmezzo–Forni) services in both directions. Rebuilt line 100 along the A23
  without erroneous off-motorway detours, updated distances, retained legitimate
  one-way road differences and line 110 geometry, and added a corridor regression.

- Replaced the Carnia/Tarvisio bus transfer chain with buses from Forni via
  Tolmezzo to Udine, then ÖBB Railjet to Vienna, as requested by the owner.
- Restored the reviewed Tolmezzo–Udine road and full Udine–Vienna rail geometry
  unchanged, removed superseded legs/transfer-only places, and retained all
  stay dates, photos, editorial content and other routes.
- Updated the trip record, route provenance and feature inventory; departure
  times and bookings remain unconfirmed.

## 23 October 2026 — Best of Europe places and solid/TBD overlaps

- Added seven exact-branch saved places to Heading East: two Salzburg and five
  Venice/Mestre entries, bringing Places to 27. Retained source links, approximate
  pins, empty reviews and all prior venue imagery/editorial content.
- Kept confirmed routes continuous where TBD legs overlap: confirmed context
  paints above TBD, selected days remain on top, and TBD casings no longer erase
  the route underneath. Geometry, colors and dotted status stay intact.
- Updated O06, the route workflow, shared inventory/framework and trip intake;
  added source-order/selection inheritance and animation/city framing coverage.
  All 910 tests pass.


## 22 October 2026 — Salzburg–Venice photos

- Owner follow-up: assigned `IMG_3652.HEIC` the exact saved GPS pin from preceding
  Innsbruck album photo `IMG_3638.HEIC`; retained original capture metadata and
  all other photo edits/order. All 41 new photographs now have saved locations.

- Added the 41-photo camera batch incrementally to Heading East: Salzburg 15,
  Innsbruck 6, Bolzano 4 and Venice 16, in chronological city-album order.
- Preserved source timestamps, saved trip content and existing editorial choices;
  reviewed 40 camera-GPS pins and left `IMG_3652.HEIC` unlocated for owner review.
- Prepared private WebP/AVIF delivery and refreshed photo/comment/share indexes;
  deployment verification is recorded in WIP and the trip intake notes.

## 20 October 2026 — Vienna via Carnia and Tarvisio

- Replace the Forni–Vienna Udine backtrack with buses through Tolmezzo, Carnia
  station and Tarvisio autostazione to Boscoverde, then rail to Vienna.
- Reconstruct the local bus corridors and retain the reviewed Austrian railway
  from Boscoverde. Preserve all stays, dates, photos and other route sections.
- Record the owner's clarification: pasted times are for 20 October, while the
  same route is reported available on 29 October. Keep that timetable provisional
  for the 29th and retain the train's maintenance warning in the trip evidence.

## 20 October 2026 — Studio crop and rotation

- Add a draggable crop with ratio presets and precise percent fields, an exact
  degree input/slider, 90° turns and original reset in the shared photo editor.
- Keep unfinished image adjustments in normal draft recovery; use the existing
  Save/conflict flow and preserve source media, identity, text, pins and order.
- Generate matching stripped private WebPs/blur, publish them with the existing
  verifier, and retain the prior public composition until verification.
  Cropped photos never load the incompatible original AVIF.

## 20 October 2026 — quiet initial presentation on every URL

- Coordinate the requested view and confirmed photo access before revealing
  catalog/journey chrome, including shared-photo dialogs and login returns.
- Keep share redirects quiet, align automatic login progress/background, and
  provide bounded startup recovery without flashing unresolved password/error
  states. Preserve progressive images, private access and shared destinations.
- Extend O04 and the UX principles to all initial and intermediate URLs, with
  cold/cached, slow/failing, guest/remembered and desktop/phone acceptance checks.

## 20 October 2026 — first-zoom assessment

- Record the owner's positive retest of the rendering release and the separate
  first-zoom hitch once per photo. Confirm the prepared-to-native zoom boundary
  in code, distinguish the rendering hypothesis from trace evidence, and retain
  a bounded selected-photo preparation/memory experiment as follow-up. No zoom
  runtime change is included in this assessment.

## 20 October 2026 — Heading East route adjustment

- Confirm Forni di Sopra for 23–29 October, arriving by train via Udine and
  buses through Tolmezzo; extend the known calendar and photo assignment.
- Move Ljubljana/Lake Bled between Zagreb and Split, add Bratislava between
  Kraków and Budapest, and preserve Wrocław → Warsaw → Kraków as clarified.
- Reconstruct changed rail/road legs, retain/split reviewed geometry and stable
  IDs, and record the revised route/evidence in the trip provenance. All dates
  after Forni remain TBD; existing photos and saved editorial choices persist.

## 20 October 2026 — less fullscreen rendering work

- Store fitted physical photo pixels without transparent viewport letterboxing;
  preserve the same on-screen fit and full native source for zoom.
- Keep completed bitmap adoption outside horizontal drag/settling. Release
  unpresented bitmaps on replacement, resize, lock, grid and close.
- Coalesce pinch and zoomed pan into one render per animation frame, flush the
  final sample on release and cancel queued input on reset. Retain moving focal
  points, gesture interruption and the immediate first-photo display pathway.
- Record matched storage/work reductions separately from physical iPhone
  performance; remaining lag versus native Photos still needs a phone retest.

## 17 October 2026 — prepared mobile photos by default

- Enable the corrected prepared-surface renderer on ordinary mobile journey
  URLs, following the owner's positive iPhone comparison and rollout request.
  Real journeys, demos and fresh drafts share the same default.
- Initialize mobile resources only at the phone breakpoint, including a later
  desktop-to-phone resize; retain native desktop rendering and capability/error
  fallback. Preserve the immediate first-photo pathway, full-source zoom,
  private cleanup and bounded three-surface working set.
- Remove the comparison query gate; old comparison links still work. Record
  the default contract and distinguish rollout approval from new phone timings.

## 17 October 2026 — Dark All photos chooser

- Match the day/stop chooser to the day photo roll with a near-black canvas,
  compact sans-serif typography, square covers and restrained metadata.
- Keep Close visible in a sticky heading; use a full-viewport two-column grid
  on phones, retaining the existing album navigation and protected loading.

## 17 October 2026 — immediate first-swipe preparation

- Keep a pending loaded neighbor on its embedded preview until its prepared
  full surface is ready, retaining full-photo fit, transforms and native source.
- Keep first-photo loading/reveal independent of worker readiness; prioritize
  neighboring preparation over duplicate opening-photo work and avoid the first
  native-to-prepared handoff during horizontal motion. Preserve normal opening
  duration, full-image zoom, failure fallback and private-pixel cleanup.
- Record the owner clarification (immediate swipe only; three seconds avoids it)
  and explicit initial-display-speed requirement. Add failing-before startup
  regressions and delayed-worker checks; physical-iPhone retest remains pending.

## 17 October 2026 — prepared-renderer phone feedback

- Record the owner's positive physical-iPhone comparison: browsing is much
  better, with a remaining jump on the first swipe of the first photo.
- Keep startup continuity open and distinguish perceived improvement from
  numeric after-change measurements. Preserve the working opt-in renderer;
  record initial preparation/reveal handoff as investigation points, not a
  confirmed diagnosis of the residual jump.

## 17 October 2026 — physical-iPhone paint investigation

- Record both owner traces, including the screenshot-free 191.8 ms incoming
  photo paint. Keep the reported jump unresolved after the earlier handoff fix.
- Add one opt-in prepared-surface comparison from full authorized photo bytes,
  with three bounded physical-resolution canvases, serial worker preparation,
  original-image zoom and lifecycle/error fallback. Normal URLs keep the image
  renderer. Physical-iPhone benefit remains to be tested.
- Carry device evidence, recent-photo observations and the next comparison into
  the current owner decisions, framework, photo workflow and TODO.

## 16 October 2026 — steady loaded-photo swipe handoff

- Set a ready neighbor's instant reveal policy before it becomes the selected
  image. Backdrop layout previously started a new blur/opacity animation and
  the loader immediately canceled it, even though the image was already sharp.
- Keep selected and neighboring mobile images absolutely positioned through
  role changes. Preserve the same full-size image elements, source bindings,
  cold reveals, zoom, private access and desktop layout.
- Add a regression for the exact role-change ordering. Record browser evidence
  and physical-iPhone limits in the readiness measurements and current workflow.

## 16 October 2026 — retain prepared fullscreen images

- Promote the actual ready swipe-neighbor element and retain the old selected
  image for reversal. Keep three mounted images; handoff source assignments
  fall from 5 to 2, and incoming-image assignments from 2 to 0. Preserve private
  access recovery, full-WebP fallback, zoom, retry and Comments ownership.
- Defer covered main-map label/bubble geometry and bubble-owned resize until
  the viewer closes, retaining selection and immediate protected-image cleanup.
  Keep existing camera/history behavior and the separate Photo location map.
- Finish the current ready photo's opening reveal when a horizontal photo swipe
  or photo-stage pinch takes over, while keeping the idle 350 ms animation.
  Three browser trials switch reveal policy within 0–0.1 ms of swipe intent;
  first-swipe long frames remain, so this is not an overall smoothness claim.
- Record normal first-entry and natural repeat measurements separately in
  [the readiness follow-up](docs/PERFORMANCE_READINESS_2026-10-16.md). An explicit
  async-decoding hint showed no consistent benefit and was removed. Physical
  phone smoothness remains unverified; operation savings are not FPS claims.

## 16 October 2026 — continuous mobile swipes and bounded neighbor loading

- Preserve a settling photo's visible position when another touch interrupts it,
  including reversal, cancellation and pinch takeover. Eight cached browser
  checks reduce the interruption jump from 52–53 px to 0 px while retaining the
  220 ms duration. Fitted zoom resets skip redundant pan-bound calculations,
  reducing geometry reads per cached swipe from 34 to 18; no FPS gain is claimed.
- Let only the nearest directional full photo share spare request capacity with
  thumbnails after the selected image is ready. Preserve selected-photo priority,
  cancellation, auth, AVIF/WebP fallback and data-saving guards. The recurring
  thumbnail model reduces discarded bytes 784,000→0 and next-photo bytes-ready
  time 14.00→9.26 s, with the last thumbnail 0.24 s later.
- Record AVIF as a resolution upgrade (+57.60% pixels, +4.28% bytes), separate
  browser decode, revalidation and cached-render measurements, and remaining
  device/frame-time limits in [the follow-up](docs/PERFORMANCE_FOLLOWUP_2026-10-16.md).
  All 848 integrated tests pass and two builds match across 78 files. Published
  as `a940395` through Pages run `38956100537`; five pages and 43 referenced
  assets match the tested release. Live phone-layout and desktop checks pass.

## 16 October 2026 — publish later Heading East Studio review

- Preserve the owner's 19 new recoverable Trash choices and two Prague photo
  notes exactly as saved. Retain photo records, original media, pins and order.
- Regenerate public content and discussion/share eligibility for the 101 visible
  Heading East photos. Record the scoped selection in the trip intake guidance.
- Release `75f4e04` passed 837 tests, production build, real Worker runtime and
  Pages run `38955013712`. Nine fresh public files match; both saved notes and
  all 19 exclusions are verified live, with private access preserved.

## 16 October 2026 — photo thumbnails in shared links

- Give explicit photo shares metadata for the selected low-resolution thumbnail
  so messaging previews can show the photograph. Keep full-photo access private,
  preserve the selected view and retain copy/manual-link fallbacks.
- Add a generated published-photo index and signed thumbnail-only service
  routes; local drafts, Trash, full images and originals cannot become public
  preview assets. Record the correction in O18 and the photo workflow.

## 16 October 2026 — original-resolution photo delivery

- Add native-resolution AVIF from untouched originals for the full viewer,
  keeping existing WebP URLs, thumbnails, previews and authentication. Unsupported
  browsers and failed AVIF loads fall back to full WebP.
- Add resumable, additive migration and independently verified AVIF publication;
  future imports prepare the same upgrade without making a WebP import depend
  on AVIF success. Preserve all photo IDs, originals and editorial data.
- Upgrade 223 visible protected photos with 57.6% more pixels and 4.3% more
  full-photo download bytes; retain the full WebP fallbacks. Record availability,
  verification, staged rollout and rollback in current guidance. Release `62d8c69`
  passed 825 tests, Pages run `38946882288`, fresh public file comparisons and both
  real authenticated galleries, including zoom/swipe and automatic WebP recovery.
  The full release and local-pipeline receipt is recorded in WIP.

## 16 October 2026 — clarify the photo-selection proposal on both devices

- Show the proposed phone tray within the existing bottom event card and the
  desktop selection within its existing right sidebar. Explain large-photo
  fullscreen entry and return to the presenting selection/grid. Record the
  owner's confusion with the isolated first mockup; this remains a review
  proposal, with no production layout change.

## 16 October 2026 — measured interaction and loading performance

- Scope public journey data to one real trip or the demo selector; load a compact
  catalog while preserving Studio and old/new publication verification. Hash all
  local template assets and select catalog covers by crop dimensions and DPR.
- Cache media ordering/lookups and retain unchanged filmstrip controls and comment
  rows. Skip confirmed unchanged/empty draft writes while preserving failed-save
  retry, text, editors, unread tracking, privacy and history.
- Move the phone Location sheet/photo with transforms at the reviewed duration,
  coalesce dragging, defer map setup, preserve settled cameras and resume canceled
  automatic movement. Preserve rapid reversal and the concurrent zoom correction.
- Correct preexisting desktop transform ownership after CSSOM normalization so
  closing/reopening the same photo returns to fitted size. All 781 tests and the
  phone/landscape/desktop combined browser checks pass.
- Record numeric before/after results and their limits in
  [the measured pass](docs/PERFORMANCE_PASS_2026-10-16.md). Frame gaps did not improve;
  layout/CPU and page payloads did. AVIF and any justified preload scheduling are
  a separate follow-up. Release `6fefc36` passed Pages run `38945230961`; five fresh
  pages and 43 script/style assets match the tested build. Live demo/Heading East
  photo, Location and Comments checks pass with no console errors or comment posts.
  The complete deployment receipt is tracked in WIP.

## 16 October 2026 — let zoom fill the screen behind visible controls

- Remove continuous mobile header/footer backgrounds while zoomed, retaining
  opaque buttons and compact label backgrounds. Exposed photo accepts gestures;
  zooming out restores the resting bars without moving controls.
- Preserve right alignment, tap-to-hide, focal zoom and solid-button styling.
  Update current owner, photo and framework guidance. All 751 tests, the build
  and 16 rendered fixtures pass, including edge pixels and toolbar-gap panning.
- Release `fa27585` passed Pages, fresh public page/asset comparisons and live
  portrait/landscape checks for zoom coverage, solid buttons and chrome restoration.
  Delivery is recorded in [WIP](WIP.md#fullscreen-photo-controls-and-focal-zoom--16-october-2026).

## 16 October 2026 — whole-header sheet dismissal

- Make the full Comments and Photo location headers draggable, including their
  text, blank space and Close controls, while preserving normal button taps.
- Tolerate sideways starts, prevent header text selection and suppress stray
  clicks after moved/cancelled drags. Keep thread scrolling, map input, drafts,
  photo selection and one-level history intact. Record the clarification in
  O17/O08 and the photo/conversation workflows; verification is tracked in WIP.
- All 750 tests and the build pass. Release `5667d26` passed Pages, fresh public
  asset comparisons and live phone/landscape/desktop header interactions.

## 16 October 2026 — align fullscreen city and comment controls

- Keep next-city/day at the right safe edge and previous-city/day at the left,
  in their own full-width row. Reserve the Close button’s space in the top row.
- Align Comments right with Share immediately to its left, correcting the
  earlier left-aligned group. Preserve solid styling, tap hiding and focal zoom.
- Update current owner, photo, journey and framework guidance. All 740 tests,
  the build, 16 browser cases and hidden-control geometry checks pass. Release
  `8a8efe8` passed Pages, fresh public hashes and live portrait/landscape checks.
  The receipt is in [WIP](WIP.md#fullscreen-photo-controls-and-focal-zoom--16-october-2026).

## 16 October 2026 — retire the depth experiment

- Archive the rejected demo locally and remove its source, public assets, build
  hook and detailed experiment guidance from main. Preserve source trip photos
  and unrelated shared features. Record the owner’s rejection as the current rule.
- All 740 tests and the build pass. Removal release `0542c09` passed Pages;
  all ten old demo/asset URLs return 404. Delete both experiment branches and
  seven unreferenced private depth objects, preserving the local archive.

## 16 October 2026 — restore solid fullscreen photo controls

- Restore opaque phone header/footer bars and Close/Share/Comments surfaces
  after the owner flagged the translucent styling as a regression. Remove the
  floating action blur while retaining the new layout, tap-to-hide and focal zoom.
- Record the correction in O03/O08/O18, the photo workflow and feature inventory.
  All 740 tests, the build and 16 rendered browser cases pass; screenshots
  confirm solid surfaces. Release `1f9a8bf` passed Pages and fresh public
  file/mobile-viewer verification. The receipt is tracked in
  [WIP](WIP.md#fullscreen-photo-controls-and-focal-zoom--16-october-2026).

## 16 October 2026 — saved Heading East photo data

- Publish the saved map pins, zoom levels, traveler note, album order and Trash
  choices, plus four visible Berlin uploads through private photo hosting.
- Retain the two new trashed uploads locally and preserve all originals/capture
  times. Record the saved Berlin order as an exception to automatic chronology.
- Regenerate the public data and comments eligibility index; verification and
  deployment receipts are recorded in WIP and the Heading East trip record.

## 16 October 2026 — direct notification conversations

- Open notification targets as fullscreen photographs with comments immediately
  above them. Remove repeated photo thumbnail/title/navigation over fullscreen,
  and allow a deliberate downward header drag to close just the comment sheet.
- Preserve drafts, target-comment reveal, photo access, event/filter entry and
  ordinary map/sidebar selection. Record the correction in O17 and the photo/
  conversation workflows. The location-group cleanup remains a design proposal.
- Integrate concurrent fullscreen focal zoom, neutral map opening and smoother
  photo swipes/Places dragging and trip-specific update tooling; all 740
  tests and the production build pass. Browser checks and the publication receipt
  are recorded in WIP.

## 16 October 2026 — smoother phone photo swipes and draggable Places headers

- Prepare adjacent fullscreen photos when the existing public/private cache
  becomes ready, including the first swipe after entry. Keep a blur while cold
  pixels load, move the loading backdrop with the photo, pace drag transforms
  to display frames and ease the release over 220 ms. Preserve full-photo
  readiness, protected access, reduced motion and the existing gesture/history flow.
- Let the Places handle and broad list/detail header follow vertical dragging,
  including after Show map. Retain tap/keyboard switching, working header buttons,
  result scroll, the explored map camera and the landscape side sheet. Include
  Places CSS in build content hashing so returning visitors receive the new styles.
- Record the owner's follow-up in O04/O08, photo and Places workflows, feature
  inventory and framework ownership. Verification and release status are tracked
  in [WIP](WIP.md#mobile-photo-swipes-and-places-dragging--16-october-2026).
  Integrated current main; all 723 tests, the build and 30 rendered browser cases
  pass. Manual map input immediately after Show map cancels its delayed recenter.
  Deployed as `1b5ab7e`; successful Pages, all 14 fresh public HTML/assets and
  live phone photo/Places gestures verified.

## 16 October 2026 — fullscreen photo controls and focal zoom

- Place mobile Share beside Comments on the left and Close at the top-right,
  retaining Back, one-screen grid return and the mounted source grid.
- Let a single tap hide/restore photo chrome over the full-viewport mobile
  stage. Share focal-zoom math across mobile pinch/double-tap and desktop
  Ctrl+wheel/trackpad, Safari gesture events, two-pointer pinch and double-click;
  retain desktop context and bounded pan.
- Reconcile current owner/workflow/feature/framework guidance and supersede the
  old visible-on-tap and omitted-Close rules.
- Validation: 707 integrated tests, the production build and 16 synthetic-fixture browser
  combinations pass; 320 px/landscape screenshots were visually checked. Physical
  iPhone/Safari device testing is not claimed. Release `34b72b2` passed
  [Pages run 38936841288](https://github.com/gravelcycles/travels/actions/runs/38936841288);
  fresh public hashes and live mobile photo/control/zoom/return checks pass.
  See [WIP](WIP.md#fullscreen-photo-controls-and-focal-zoom--16-october-2026).

## 16 October 2026 — prepare updates separately for each trip

- Carry the owner's different-audiences-by-trip correction into O19 and the
  [update workflow](docs/UPDATE_ANNOUNCEMENTS.md). Select a trip before freezing
  a message; acknowledging it leaves other trips and later additions pending.
- Require a trip choice or deliberate combined `--all` when multiple trips are
  published, and show per-trip status. Preserve the original 3-trip/222-photo
  baseline and schema 1 history. Status attributes a share only to trips actually
  mentioned in the message, including legacy combined drafts.
- All 730 integrated tests and the production build pass with unchanged generated output.
  WIP tracks deployment and fresh public verification.

## 16 October 2026 — open the map without a selected stop

- Keep the whole-trip overview neutral on desktop and phone: no first-event
  row, signpost or route emphasis, and journey context in the existing sidebar.
- Show All days/stops in the phone picker. Next starts at the first event;
  explicit selection and deep links still open their intended event, and a
  return to overview clears selection.
- Carry the correction into O06, the feature inventory and opening workflow;
  verify shared behavior across the reference, city atlas, demo and fresh draft.
  All 682 integrated tests, the production build and desktop/phone browser
  checks pass, including whole-trip Places scope and selected-card cleanup.

## 16 October 2026 — update checkpoints for manual broadcasts

- Add a live-site baseline and new-trip/photo diffs grouped by authored location,
  with a compact copyable WhatsApp message. Hash-check public metadata, preserve
  stable identity through edits/deletions/restores and exclude unpublished media.
- Keep frozen prepared updates and recoverable local history. Preparation never
  sends or acknowledges; explicit mark-shared applies only that prepared content.
- Record the owner's bounded implementation direction under O19 and the
  [workflow](docs/UPDATE_ANNOUNCEMENTS.md). Provider automation and Studio UI are
  outside this release. All 678 tests and the production build pass with no
  generated-output changes. Save the initial verified public-metadata checkpoint
  locally for 3 trips/222 photos; a fresh read produces an empty diff. See WIP
  for the checkpoint location and release verification.

## 12 October 2026 — visible mobile Places results

- Open Places with room to read and select results. Keep search/scope visible,
  reveal category filters on demand, and label the map/list sheet toggle.
- Keep automatic pin fitting from collapsing the list; use a side sheet in
  short landscape and preserve existing list/detail/history state.
- Record the iPhone 12-and-larger acceptance requirement in O08 and the Places
  contract. All 640 tests, production build and 32 trip/viewport browser cases
  pass. Pages release `6a195a6` succeeded; fresh public output matches the build
  and the live 390 × 844 Places list shows both Luzern cards immediately.

## 12 October 2026 — chronological Heading East city photos

- Interleave both photo batches by capture date/time within each city using the
  saved album-order overrides. Keep city membership, cover, pins, copy and Trash.
- Record the owner's scoped ordering correction and future-batch guidance in
  the trip record and photo workflow; shared gallery behavior is unchanged.
- Validation: 637 tests and the production build pass; actual desktop/phone
  viewer functions confirm chronological order and unchanged membership across
  all seven cities, with generated source parity and the same journey cover.
- Pages release `42dc9d9` succeeded; fresh public HTML/data match the build and
  all seven live city albums pass the chronological check.

## 12 October 2026 — fullscreen Share in the desktop sidebar

- Move fullscreen Share into the right sidebar beside the photo count, below
  the day controls. Keep its existing native share/copy behavior and phone header.
- Record the owner’s placement correction in O18, the photo workflow and feature
  inventory; all journey pages and previews inherit the shared template.
- Validation: 637 tests, production build and reference/city/demo/independent-draft
  browser checks pass, including 1360/1024/901px sidebar placement and share/copy.
  Pages release `2797e75` succeeded; fresh public assets match and desktop sidebar
  Share, phone entry and Back/Forward are verified.

## 12 October 2026 — persistence audit and return-state repairs

- Keep All photos tiles mounted and restore dialog scroll after native focus on
  history return; About uses the same restoration.
- Preserve Places detail nodes and scroll across linked-photo returns and closing;
  browser Forward also restores each detail tab and its scroll position.
- Add regression coverage and record the owner’s audit scope in current guidance.
  See [the audit matrix](docs/PERSISTENCE_AUDIT_2026-10-12.md) for evidence and limits.
- Validation: 635 passing tests after current-main integration, successful build
  and phone/desktop browser checks. Pages release `b4e4b9a` succeeded; fresh
  public pages/assets match the build and live album Back/Forward retains scroll.

## 12 October 2026 — Studio photo data safety

- Capture every photo input before blur; retain unfinished coordinates through
  switching/reload and show them in draft review. Invalid numbers block Save
  without deleting pins. Preserve text and coordinate precision.
- Keep the selected photo stable while typing away from a search/day match.
  Delayed save/recovery/discard responses cannot replace newer edits.
- Write only changed fields and refresh independently merged values without
  moving the typing caret. Retain frames through coordinate keystrokes and
  preserve a chosen zoom on unlocated photos.
- Isolate duplicated-tab recovery streams, detach autosave snapshots, confirm
  exact disk sequences and preserve unreadable draft files. Added storage,
  delayed-response, concurrent-photo, retry and rollback regression coverage.
- Updated the owner decision, photo workflow, feature inventory and persistence
  contract with the follow-up requirement and tested behavior.

## 12 October 2026 — preserve the mobile opening trace through layout updates

- Fix the reported trace-to-full-map flash: MapLibre resize movement no longer
  interrupts playback, and delayed map redraws keep native routes hidden until
  the original three-second trace finishes. Deliberate input still cancels.
- Refit the overview immediately on resize and reproject the existing drawing;
  retain the same clock, route order, geometry and transport styles.
- Record the owner’s follow-up in O06 and current journey/framework/feature docs.
- Validation: 615 passing tests after current-main integration and production build; an actual MapLibre resize
  that previously stopped at 455 ms now permits completion at approximately
  3,000 ms. Pages release `f360382` succeeded; fresh public pages/assets match the
  build, and the live phone trace survives viewport resizing.

## 12 October 2026 — share photos and the current view

- Preserve the exact shared view through an immediate login redirect and keep
  a pending unlock prompt above a directly opened fullscreen photo.
- Keep the address bar aligned with the day/city, selected photo and map/sidebar
  or fullscreen view; preserve legacy links and the normal photo unlock.
- Add quiet Share controls using the device share sheet, copy fallback and a
  selectable link when clipboard access is unavailable. Share page identifiers
  only; retain existing Back/Forward without one history entry per photo swipe.
- Record authorization and acceptance in O18, the photo workflow and shared
  feature/architecture guidance. Exact map framing and saved resume stay excluded.
- Validation: 616 passing tests after current-main integration, successful production build, and desktop/phone
  browser checks across reference, city atlas, demo and an independent populated
  draft, including locked access, invalid IDs, history and share/copy failures.
  Pages release `32e7cdf` succeeded; public pages/assets match the tested build
  and a fresh public locked-photo login return, Share and Back/Forward pass.

## 12 October 2026 — keep the photo grid behind fullscreen

- Remove the map flash during photo dismissal by retaining the presenting grid
  behind the photo for the entire gesture and return.
- Preserve its thumbnail nodes, protected-image bindings, selection and scroll
  through cross-day browsing, cancellation and Back/Forward.
- Record the owner’s continuity correction in O08 and the current photo contract.
- Validation: 604 passing tests after current-main integration, successful build and phone/landscape browser
  checks on Heading East, reference, demo and an independently populated draft.
  Pages release `e4a7596` succeeded; fresh public pages/assets match the build.

## 12 October 2026 — Studio photo navigation and save feedback

- Add filtered, bounded left/right photo browsing and Previous/Next controls,
  keeping text, map, dialog and batch keyboard interactions intact.
- Preserve thumbnail buttons through field changes so one click switches photos.
- Show per-photo local-save checks and unsaved/saving/failure states from the
  acknowledged source snapshot, retaining newer edits during outstanding saves.
- Carry the owner correction into O11's Studio follow-up, PHOTO_WORKFLOW and
  the feature inventory. Draft recovery and publication remain separate.


## 12 October 2026 — three-second opening route trace

- Trace the full visible itinerary on the initial map reveal on desktop/phone,
  with a stationary overview, mode styling and separate legs in event order.
- Restore the complete map on completion or input; retain direct links, reduced
  motion, empty-draft handling and disabled full-trip Replay.
- Carry the owner’s direction in O06 and the journey/feature/framework guidance.
- Validation: 592 tests after current-main integration, production build and
  desktop/phone browser checks on
  reference, Heading East, demo and an independently populated local draft.
  Pages release `33cac36` succeeded; fresh public pages/assets match the build.

## 12 October 2026 — return photos to the previous screen

- Correct pull-to-dismiss and the top-left Back action to return one screen,
  including the presenting grid, instead of always exiting to the map.
- Preserve grid scroll/selection and direct map/story/Places entry; align browser
  Back/Forward with grid/photo screens and coalesce pending Back requests.
- Label both photo/grid top-left controls “Back”. Record the owner’s follow-up
  in O08 and supersede map-only exit guidance in the current workflows.
- Validation: 587 passing tests, successful build and phone/landscape browser
  checks on Heading East, reference, demo and an independently populated draft.
  Pages release `9143387` succeeded; fresh public pages/assets match the build.

## 12 October 2026 — pull down to dismiss mobile photos

- Let an unzoomed fullscreen photo follow a downward pull, with slight shrink
  and fading background, then return through the existing map/history exit.
- Snap short/cancelled pulls back; preserve sideways browsing, upward location,
  zoomed pan, pinch takeover, native video and reduced motion. Cancel pending
  dismissal when input, selection, close or layout changes.
- Record the owner's request in O08 and the photo/feature/framework guidance.
- Validation: 584 passing tests, successful build and phone/landscape browser
  checks on Heading East, reference, demo and an independently populated draft.
  Pages release `7df08e8` succeeded; fresh public pages/assets match the build.

## 11 October 2026 — desktop photos beyond map clusters

- Make ordinary desktop sidebar and fullscreen navigation continue through the
  visible trip, with the current city's reel and event jumps that skip empty
  albums. Keep clicked geographic groups separate from browsing membership.
- Preserve the selected photo across fullscreen/Comments/Back and keep explicit
  Places galleries scoped. Retain the existing sidebar/photo-entry boundary.
- Record the desktop follow-up in O03 and the photo/journey/Places contracts.
- Validation: 577 passing tests, clean production build and target/reference/
  demo/independent-draft browser checks, including cross-day Comments return.

## 11 October 2026 — opening action always visible

- Reserve a bottom action row in every journey introduction so long descriptions
  cannot push Explore the journey off-screen. Keep complete copy scrollable,
  with a full-width phone button and safe-area spacing.
- Preserve desktop cover framing, keyboard scrolling and the single whole-trip
  map entry (or the unmapped draft list fallback); update O06 and the workflow.
- All 570 tests and the build pass; desktop/phone, long-copy and enlarged-text
  checks pass. Pages release `a88dddc` succeeded and fresh public assets match.

## 11 October 2026 — trip comment notifications

- Add a top-right recent-comments bell and unread-number badges on photo
  Comments actions, returning to plain totals when read.
- Keep read comment IDs locally by trip, counting only visible comments as read;
  retain correct photo context, drafts and deep-thread notification entry.
- Add authenticated, indexed trip metadata and newest-comment pages with shared
  request caching and no per-photo count requests. Apply migration 0002 before
  deploying the Worker and Pages.
- Record the continuing behavior and acceptance checks in O17, the conversation
  contract and shared feature/architecture guidance. Verification is tracked in WIP.
- Verified 570 tests, build, Worker runtime, migration and live private reads;
  Pages release `177317e` and fresh public pages/assets passed verification.

## 11 October 2026 — Heading East copy proofreading

- Correct “2.5 weeks” and the other small spelling, capitalization, punctuation
  and grammar slips in the city stories and introduction at the owner's request.
- Retain the traveler's informal wording and record the scoped proofreading
  approval in the trip notes.

## 11 October 2026 — Heading East city stories

- Publish the owner's seven saved city descriptions, from Luzern through
  Prague, preserving their exact wording and blank optional taglines.
- Update the trip record so future edits preserve the authored stories instead
  of treating those stops as deliberately blank. Shared behavior is unchanged.

## 11 October 2026 — Compact day visibility row

- Place the three day-visibility toggles in one horizontal row in the Days/Stops
  section and full-trip map menu, including phones. Shorten visible labels to
  Past / Locked in / TBD while retaining full accessible meanings and 44px
  targets; move the Past/today explanation out of the visible layout.
- Record the owner's follow-up in the Heading East record and shared workflow.

## 11 October 2026 — one opening action and Heading East description

- Keep one Explore the journey action and open the whole-trip map. Remove the
  duplicate Whole trip map action; preserve direct day/photo links and one
  useful day/stop-list fallback for unmapped drafts.
- Replace Heading East's subtitle with the owner's exact paragraph about the
  journey after summer in Switzerland. Record the shared opening correction in
  O06 and the trip-specific wording in its intake record.
- Validation: 524 tests and the production build pass; desktop/phone checks
  confirm the supplied copy, single action and whole-trip map entry.

## 11 October 2026 — Past and future trip filters

- Replaced the shared TBD-only checkbox with Past / Future locked in / Future
  TBD toggles in the Days/Stops section and a synchronized full-trip map menu,
  including the phone picker and overview. All groups start visible.
- Group by trip-local dates and saved planning status, including ongoing stays
  under Past. Keep stable stop numbers and at least one populated group visible;
  map routes, media and Places assignments follow the selection.
- Preserve complete incoming legs, clear stale map selections, and fix journal
  navigation boundaries for filtered subsets. Record the owner's Heading East
  request and shared contract in the live trip/workflow/framework/feature docs.

This file records dated changes, not current instructions. Use
[AGENTS.md](AGENTS.md), [OWNER_DECISIONS.md](docs/OWNER_DECISIONS.md) and the
[feature inventory](docs/FEATURES.md) when starting or changing an atlas.

## 11 October 2026 — clear day/stop travel on desktop and phone

- Replace the separate pullback/re-zoom and destination flight arc with direct
  route/city eases; keep the route camera stationary during travel and arrival.
- Fix double-applied bounds padding that pushed north–south routes toward the
  top edge. Resize after the phone card changes, fit the complete incoming route,
  and clear endpoint labels and the desktop overlay without counting the phone
  card twice. Preserve shared line/marker sizes and the 1.5 s / 250 ms timing.
- Move north–south endpoint labels outside the travel path and preserve the
  quiet guide through delayed route loading; prevent false map-error overlays.
- Record the owner's desktop/mobile clarity requirement in O09 and the arrival
  workflow. Full-trip Replay remains disabled.
- Validation: all 544 tests and the production build pass. Camera regressions
  cover reference, demo, actual city stops and a populated draft, plus late
  route loading. Browser checks compare the same legs on desktop, 390/320 px
  phones and landscape, plus ordinary playback, skipping and rapid navigation.

## 11 October 2026 — phone camera roll and map return

- Preserve the exact previous map camera and scope after same-event photo/grid
  dismissal, including browser Back; prevent delayed tab fitting from undoing it.
- Browse the full visible journey in event/album order on phones, crossing city
  boundaries with photo swipes and arrows. Keep explicit Places collections.
- Add clear photo arrows and a separate swipeable city/day jump bar, skipping
  empty albums; retain the current event grid, pinch/pan and location gestures.
- Carry the correction into O08, principles and photo/journey workflows. Shared
  runtime and independent-draft regression checks cover entry, order, event
  boundaries, map return and history. All 539 tests and the production build pass; phone/desktop browser checks cover
  the reference, target, demo and independent fresh drafts (details in WIP).

## 11 October 2026 — steady sidebar photo hover

- Keep the selected sidebar photo’s blue frame visible on hover by correcting
  the image button’s CSS priority over the general pale toolbar hover style.
- Preserve photo selection, fullscreen activation, image reveals and keyboard
  focus; carry the no-flash requirement into O03 and the photo workflow.
- Validation: all 520 tests and production build pass; browser checks cover the
  reference, demo and a fresh city draft with portrait/landscape photos.

## 11 October 2026 — disable full-trip Replay

- Remove desktop/phone Replay entry and paused-return actions across the shared
  viewer; keep the retained player hidden/inert and block stale history,
  playback and Replay-map initialization. Hide Studio's chapter editor while
  preserving saved chapter data and shared route helpers.
- Keep arrival/city animation, Replay arrival and ordinary map/day/photo
  navigation. Update O09, the feature inventory, framework and journey guidance
  to supersede the earlier full-trip Replay/seeking requirement.
- Validation: 520 tests pass and the production build succeeds; reference/demo/
  populated-city-draft regressions and desktop/phone browser checks preserve
  arrival playback while full-trip Replay remains inaccessible. Pages deployment
  `38149118451` succeeded; fresh public pages and changed runtime assets match
  the tested build byte-for-byte.

## 11 October 2026 — Café August outside photos

- Replace Café August’s indoor photograph with a credited Google Maps terrace
  view, retaining the other two outdoor images and the three-photo gallery.
- Record the owner’s outside-only preference in the trip guidance and update
  attribution. Preserve the other 19 places and all personal photo content.
- Validation: 518 tests and the production build pass; all three outdoor images
  load and open in the gallery with the correct source credits.

## 11 October 2026 — keep password documentation anonymous

- At the owner’s explicit request, sanitize affected Git history and local
  recovery refs while preserving concurrent work. Delete the obsolete Actions
  run on follow-up and verify its API returns 404. The old commit and separate
  deployment record remain accessible; further removal is tracked in WIP.

- Remove identifying credential labels and password hints from Markdown,
  including historical records and command examples.
- Record the owner's correction in O14 and the password-maintenance workflow:
  documentation contains generic operations and verification results only.

## 11 October 2026 — shared photo credential maintenance

- Deploy and verify the requested credential update through the existing
  Cloudflare handler, preserving existing access and the session signing key.
- Validation: all 518 tests, build and Worker runtime checks pass. Live login,
  PKCE, remembered access, protected-image checksums and anonymous access denial
  are verified. Credential details remain in private operational storage.


## 11 October 2026 — publish Heading East location review

- Apply the owner's saved photo pins, place labels, zooms and map frame across
  both batches. All 119 visible photos have valid locations.
- Preserve the owner's recoverable Trash choice for `IMG_3388.HEIC`, retain
  all private originals and regenerate public bundles and comments eligibility.
- Resolve the original missing-location checklists in the trip documentation;
  keep camera metadata separate from later owner-reviewed locations.
- Validation: all 518 tests, production build and real Worker runtime checks
  pass; generated output retains all 119 located photos and excludes Trash.

## 11 October 2026 — Heading East second photo batch

- Add 76 new photos from `euro-eastbound-2` through the incremental upload
  manifest; skip two exact duplicates without changing the original 44 photos.
- Keep captions, notes and location labels blank, retain capture timestamps,
  and use only the one recorded GPS location. List the other 75 original
  filenames by album for the owner's map editing.
- Apply the owner's assignments: nine August photos in Luzern and six
  30 September photos in Köln, with itinerary dates and routes unchanged.
- Publish 228 protected WebP derivatives (117,715,732 bytes), capped at 3200 px
  on the longest edge. Document duplicate checks and missing-location reporting
  in the photo workflow and README.
- Validate the populated target on desktop and a 390 px phone, including
  blank-copy portrait/landscape viewing, real August dates, the Hamburg GPS pin,
  unlocated city context, album counts and return to the existing sidebar.
- Validation: 518 tests pass, production build succeeds, all original source
  checksums are unchanged and all uploaded objects pass remote SHA-256 checks.

## 11 October 2026 — keep agent guidance live after every correction

- Make ongoing documentation upkeep a standing owner priority and a task
  completion requirement, including small follow-ups and post-release reversals.
- Give new and resumed tasks a current-file reading rule and one canonical
  capture/update/check procedure with document ownership, scoped decisions,
  supersession, implementation status and actionable unfinished-work handoffs.
- Require current documentation in the same delivery as implementation; move
  the journey workflow's doc step before publication and carry this obligation
  into every reusable agent brief. Keep the latest shared photo-entry correction
  and Heading East's image/bakery choices in their existing scoped records.
- Validation: all 518 tests pass; the production build leaves checked-in public
  output unchanged. Added Markdown links and heading targets resolve. No runtime
  or trip content changed in this documentation update.

## 11 October 2026 — refresh Heading East place photographs

- Use the owner's exact Barbès and Abi’s images and curate three images for
  each remaining saved place, pairing food/drinks with atmosphere and including
  bakery counters. Prefer outdoor tables and street views where available.
- Record all 56 source-hosted images and credits, preserve verified branches,
  and document the two supplied photos whose contributor names are unavailable.
  Keep venue imagery separate from personal photos and visit records.

## 11 October 2026 — clarified photo selection and day-change cleanup

- Apply the owner's later correction: map circle bubbles and right-hand reel
  thumbnails select in the existing sidebar, without opening fullscreen. The
  large top-right selected/lead image opens fullscreen in one activation.
- Phone map bubbles select the compact photo card; its large image opens
  fullscreen. Existing album/grid, linked Places and phone swipe flows remain.
- Close old day/stop map popups and hover previews before showing the next day;
  cancel pending opens so old previews cannot reappear over it.
- This supersedes the all-photo-fullscreen behavior described in the initial
  UX entry below. That entry is retained as the implementation history.

## 11 October 2026 — direct photo opening and coherent UX flows

- Initial behavior, **superseded for map circles and right-hand reel thumbnails
  by the later same-day clarification above:** open actual photos full screen
  in one activation from map clusters, albums, sidebar and linked places; preserve the exact collection through comments,
  grids and Back/Forward, including responsive deep-link navigation.
- Consolidate phone arrival/event controls, quiet desktop tools, scope Places,
  remove empty review detours and preserve explicit photo links and blank copy.
- Add named map-only Replay seeking, content-aware empty states and truthful
  planned/TBD/partial-distance labels without changing reviewed motion timing.
- Organize Studio around Trip / Media / Places / Routes and one save action;
  put contact sheets first, use visual media choices and direct cover framing.
- Report real video transfer/preparation states with interruption safeguards;
  group sharing checks into required fixes and revision-bound choices.
- Preserve concurrent content edits using an isolated checkout. No new personal
  media or invented trip content is included in this release.

## 11 October 2026 — carry owner corrections into every atlas

- Audit available project conversations and committed corrections; distinguish
  shared preferences, trip facts, proposals and superseded decisions.
- Add a mandatory owner-decision record, consistent agent reading order and
  populated-new-atlas acceptance checks for editorial, route and interaction quality.
- Reconcile current README, journey/photo/Places workflows and prompts; mark
  historical handoffs explicitly. Remove obsolete guidance on Replay photos,
  public photo Releases, proximity links, daily lead selection and hidden photos.
- Keep all runtime and trip content unchanged; track remaining browser-level
  continuity coverage separately in W10.

## 10 September 2026 — map-only Replay

- Remove Replay images, the Map/Photos switch, photo feedback and related
  preloading on phones and desktop. Give the map the vacated mobile space.
- Keep route travel, rest days, stories, reviewed cameras and playback controls.
  Automatic timelines omit photo pauses; existing curated photo choices are
  ignored. Playback no longer waits for image readiness.
- Day photo grids and the full photo viewer remain available outside Replay.

## 10 September 2026 — isolate Replay photos from the scrolling story

- Give mobile Replay a dedicated photo stage instead of positioning its image
  outside a scrolling ancestor. Keep the same image and loader when returning
  to the desktop card, with explicit stage dimensions in both orientations.
- Add regression coverage for the shared stage and responsive image placement.

## 10 September 2026 — responsive photo controls and mobile Replay

- Accept immediate location-close taps after a drag, commit photo swipes on
  release, and allow another swipe during the short visual settling animation.
  Avoid hidden location-map work and background day-map refits during photo navigation.
- Keep photo controls visible. Use drawn icons and rounded buttons; Day Photos
  opens its grid, and visible Back/Close controls return directly to the day map.
- Give mobile Replay separate Map/Photos views, a stable media area, anchored
  playback controls and a landscape split. Empty-photo moments fall back to Map.
- Cover rapid input, delayed browser history, day exits, hidden-map work,
  Replay availability and shared real/demo/draft markup with regression checks.

## 10 September 2026 — one shared framework for every trip

- Generate real journeys, demos and draft previews from one detail template;
  generate catalog HTML from its own source template. Remove manual asset
  versions from template sources.
- Enable the shared introduction for demos and keep notes in sync when the
  sample selector changes. Give demos complete calendars/time zones, cover
  choices and an example of curated Replay using existing data fields.
- Add regression coverage for common controls/assets, template propagation,
  data-only fresh-trip inheritance, sample planning and generic browser code.
  Pages CI rejects uncommitted generated-output differences.
- Document the architecture audit, feature inventory, new-trip/promotion flow,
  staged cleanup and reusable agent prompts. Make the 99% shared-behavior
  principle a standing AGENTS.md rule.

## 10 September 2026 — mobile day maps and immersive photos

- Make each mobile day a map-led screen with a compact summary, Day details,
  Photos, and persistent previous/day-picker/next navigation. Keep the whole
  trip map, all photographs, Replay, and photo access in the journey menu.
- Give Day details its own scrolling screen with a route preview, album entry,
  and every travel leg. The desktop atlas keeps its existing layout.
- Show one uncropped, full-width photo with sideways dragging, pinch and
  double-tap zoom, bounded panning, and a day photo grid. Pull upward or tap
  “Photo location” to reveal its map; pull down to return to the photograph.
- Preserve the selected photo through grid/location navigation and browser
  Back. Keep map gestures independent, offer an explicit next-day handoff,
  respect reduced motion, and retain the private-photo loader for neighbors.
- Validation: gesture direction, thresholds, album boundaries, cancelled and
  stale swipes, nested navigation, zoom bounds, existing regression suite,
  production build, and browser checks at phone and desktop sizes.

## 10 September 2026 — quiet photo access on fresh loads

- Keep the session restoration panel hidden for fast checks in both signed-in
  and signed-out browsers. Slow checks reveal neutral progress after half a
  second; automatic failures offer recovery without exposing a password form.
- Remember a tab's guest, cancelled, or locked state so subsequent page loads
  stay on the atlas. Explicit View photos still works and successful login
  clears the guest preference. Photo authorization remains server-validated.
- Validation: all 157 tests and the production build pass, including regression
  coverage for pending checks, both session outcomes, guest reloads, and retry.

## 10 September 2026 — center photos in the full viewer area

- Give the image and its blurred preview the full available height, with equal
  space above and below and the whole photograph fitted without cropping.
- Float the caption and date at the bottom so metadata and empty captions no
  longer shift the image upward, including on small screens.
- Verified equal vertical spacing in the browser and built the production site.

## 9 September 2026 — warm day thumbnails and album covers

- Prepare the next two nonempty days’ thumbnail strips, interleaved in reviewed
  order, plus every day’s All photos cover and journal main image. Viewer and
  Replay full-size neighbors stay first; returning to the journal resumes its plan.
- Bound the larger plan to 80 distinct variants and keep one background transfer.
  New navigation reprioritizes overlapping plans; visible work still preempts
  speculation, with hidden/data-saving/2G pauses and the existing 64 MiB cache.
- Remember completed targets so cache eviction cannot cause repeated downloads.
- Validation: 153 combined tests and build pass. Local browser checks reused all eight
  Day 7 thumbnails and all 14 album covers without new requests; all 14 journal
  lead images were already fetched. No browser errors.

## 9 September 2026 — recover slow photos and preload across days

- Let full-image transfers continue while bytes arrive: 15-second inactivity
  timeout, two-minute cap per attempt, and one retry for foreground failures.
- Bound login/status/code-exchange requests and keep restoration controls visible.
  Restore remembered access once on server 401; prevent repeated redirect loops.
- Evict failed decoded blobs so Retry fetches fresh bytes. Replay waits for the
  loader's verified ready state.
- Preload two likely next photos, one behind, and the adjacent day's first photo
  and thumbnail in browsing direction. Skip empty days and duplicate requests.
  Replay prepares the next two distinct upcoming photographs.
- Keep at most six planned variants and one speculative transfer; visible loads
  preempt it. Cancel obsolete plans and stop speculation in hidden tabs, on
  data-saving connections, and while the selected image is loading or failed.
- Reuse viewer route layers within a day. Preserve immutable inner photo caches
  across Worker deployments; the public authentication gateway stays uncached.
- Validation: 138 tests, production build, and local Worker runtime passed.
  Browser fault checks: 18-second full photo succeeded in one request, the next
  day's preloaded full image was reused, and corrupt-image Retry loaded 3200px.


Keep this file current whenever a user-visible feature, content correction, or
workflow change lands. Add the newest entry first and include the matching
commit after it is known.

## 9 September 2026

### Soften the loading blur and restore map dragging

- Restore the earlier 24 px loading-preview blur and 16 px thumbnail blur,
  keeping the preview clipped to the photograph's bounds.
- Restore the original gradual easing and extend the focus-in to 650 ms, so
  detail settles into place instead of resolving almost immediately.
- Let manual map gestures cancel pending photo moves without stopping the active
  drag or zoom. Closing the viewer and switching photos still stop old transitions.

### Preserve photo map frames and simplify camera travel

- Keep the viewer map still when both photo pins are in view. Nearby moves go
  directly to the next view; longer moves use a quadratic arc with a 40 ms apex
  pause and no forced extra zoom-out.
- Add Studio controls to capture, restore, and reset map bounds independently
  of the photo pin, with a dashed frame outline. Existing frames are inferred
  from saved pins and zooms. Custom bounds fit different viewer dimensions;
  Replay retains its map-only route/day framing.
- Cover stationary navigation, travel/cancellation, frame fitting, Studio edits,
  validation and build serialization with regression tests. Browser checks
  confirm off-center frame restoration and stationary nearby-photo navigation.

### Restore a gentle image reveal

- Keep the embedded preview underneath a 480 ms fade into the sharp photograph
  in the viewer and Replay, with matching photo bounds and no dark flash.
- Show previously decoded photos immediately. Respect reduced motion and hide
  private images immediately when access locks.
- Wait for thumbnail decoding before starting its blur transition, clean up
  abandoned image listeners, and drive Replay timing from image readiness.
- Verified delayed loads, the intermediate reveal, portrait fitting, cached
  revisits, and immediate locking in a local browser fixture.

### Match the loading blur to the full photograph

- Fit the blur to the photo’s exact aspect ratio and display bounds, including
  portrait photos and window resizes, so it is replaced without a sizing jump.
- Reuse previously decoded full photos without entering the loading state.
- Remove the “Loading photograph” message from the viewer and Trip Replay.
- Verified landscape/portrait loading and cached revisits in the browser;
  all 120 tests and the build pass.

### Restore the blurred loading background

- Show the selected photo’s embedded blur behind the full-screen loading state,
  with no extra image request. Remove it when the full-size photo is ready.
- Keep the foreground full-size only and preserve small filmstrip thumbnails.
- Verified the loading backdrop and recovery to a 3200px photo in the browser;
  all 119 tests and the build pass.

### Recover photos after access expiry and interrupted decoding

- Automatically restore the remembered login when a tab’s one-hour access
  expires, preserving the current photo/day. Hidden tabs restore when visible.
- Do not let one expired tab lock other still-valid tabs; explicit lock cancels
  deferred restoration.
- Reveal a fully loaded image even if decode() stalls/rejects, while ignoring
  stale placeholder events and keeping the full-screen viewer free of previews.
- Preserve 480px thumbnails. All 119 tests and the build pass.

### Show the full photo or leave the viewer blank

- Viewer and Replay display only the largest image, after it decodes; cached
  thumbnails/previews never substitute for it. Remove the blur transition.
- Keep the photo slot blank on slow/failed loads, with retry available. Preload
  neighboring full-size photos to reduce waits.
- All 115 tests pass. A fault-server browser check verified blank loading/error
  states and successful recovery to a sharp 3200×2400 image.

### Reuse browser photo bytes across reloads

- Store successful images in the private browser cache with immutable hash
  ETags. Revalidate access before reuse and return 304 without image bytes.
- Keep auth/errors uncached and the public gateway outside shared caching.
- Browser copies may persist on the device; locking clears application blobs
  and access tokens, while subsequent HTTP reuse still requires authorization.
- All 113 tests and the Worker runtime pass, including conditional-request
  authorization and bodyless 304 responses. No paid plan changes.

### Prioritize visible photos above map downloads

Published as `fbbed8a` in successful Pages run `34387210417`. All 112 tests
passed in CI. Live navigation through the 21-photo album passed without errors;
a warmed private photo still rejects anonymous GET and HEAD with 401.

- Give visible previews and thumbnails high browser network priority; only
  speculative neighbor preloads remain low priority. Keep selected viewer
  upgrades in the foreground queue even when a preview is already displayed.
- Record server timing and fixed failure categories on image DOM attributes
  for live diagnostics, without storing credentials or changing the visible UI.

### Cache private photos after authentication and restore small thumbnails

- Enable internal Workers Cache on workers.dev while keeping the public gateway
  uncached and checking access on every request. No paid plan or domain added.
- Restore 480px filmstrip/day-card images: 99 visible thumbnails total 4.52 MB,
  compared with 34.45 MB for the previous smallest variants.
- Reuse loaded thumbnails immediately in the viewer and keep larger upgrades
  behind foreground requests. Include the stalled-download recovery fix below.
- Add cache-status/timing diagnostics and regression checks for warm-cache auth,
  stripped internal request headers, uncached errors, and thumbnail reuse.

### Recover stalled photo loads and prioritize the selected photograph

- Limit private downloads to four and background downloads to two. Selected
  photos bypass queued thumbnails/preloads; abandoned loads are canceled.
- Display a cached or quickly fetched 1280px photo while its larger viewer image
  loads. Keep that preview if the large-image request fails. Neighbor preloads
  use 1280px; unlocking respects lazy image loading and avoids duplicate observers.
- Time out stalled response headers/bodies after ten seconds and retry transient
  failures once. Offer Retry photo on failure and Unlock photos for locked access.
- All 108 tests pass. Browser QA covers the 21-photo album and a deliberately
  hung local server: the viewer surfaces Retry and recovers when service resumes.


### Photo request efficiency, delayed Replay, and site QA

- Retain up to 96 unused private image variants within 64 MiB instead of only
  twelve; keep active images alive and clear all blobs on lock. Phone viewers
  and their neighbor preloads now select an appropriate responsive size.
- Coalesce overlapping photo-access checks and throttle them to one per minute
  per tab; ignore responses from an older access session. Cache CORS preflight
  permissions for up to a day while keeping actual photos and auth uncached.
- Start Replay two seconds after either entry button or returning to Replay.
  Pause, close, day/moment selection and hiding the tab cancel the countdown.
- Fix Replay waiting forever on an already displayed cached image, and prevent
  blur placeholders from marking a private Replay photo ready too early.
- Move Replay map zoom controls below the close button, which overlapped them.
- QA: all 14 real days and 99 photo positions clicked locally; filmstrip jumps,
  day boundaries, album chooser, route inspection, notes, desktop and 390px
  layouts checked. All 22 days across four demo journeys clicked. No browser
  warnings/errors in these checks. Build, 101 tests, and Worker runtime pass.
- The user explicitly approved production publication. Worker version
  `946e0e05-267c-420e-95c7-40629afcfbf4` contains the preflight-cache change;
  the matching frontend publishes through the main-branch Pages workflow.


### Start each day album at its first photo

Published as `6bc0561` in successful Pages run `34367258218`. Fresh public
verification confirmed Day 3’s preview opens photo 1 of 13, with no browser
errors. The demo starts at photo 1 too. All 64 tests and the build pass.

- Use the first visible photo in saved album order for the large day image and
  All photos day cards, so clicking a day preview begins at photo 1.

### Use the traveler's landing-page headline

Published as `0352e29` in successful Pages run `34366574353`; the exact
headline was verified on a fresh public load. All 64 tests pass.

- Replace the catalog headline with “We wander but aren't lost...yet”.
  Keep the supporting sentence and compact journey layout.

### Compact the catalog and improve its copy

Published as `bcdca9b` in successful Pages run `34366124964`. A fresh public
load confirmed the new landing copy, compact 106 px desktop card, renamed
journey introduction, and orange photo selection with no Selected badge.
The catalog still contains only the one real trip. No browser errors.

- Replace the oversized hero/cards with “Where we went.” and a compact journey
  list: 4–5 entries at checked Mac dimensions and 2–3 at checked iPhone sizes.
  A local five-entry fixture verifies capacity; the public catalog has one trip.
- Use “Switzerland & Italy · Family trip” as the family journey's title.
- Remove the photo viewer's Selected badge and redundant accessible wording;
  preserve the orange outline and pressed state. All 64 tests and build pass.

### Publish saved photos and simplify day panels

Published as `a3112e3` in successful Pages run `34363408065`. Fresh public
checks confirmed 99 photos, an uploaded Day 8 image loading in the viewer,
blank day/Relive descriptions, the album button below the lead image, and
always-visible travel legs. Replay still defaults to 2×. No browser errors.

- Publish 13 approved uploads as 48 verified WebP derivatives and include saved
  location/visibility edits, bringing the family album to 99 visible photos.
- Clear all 14 family day descriptions and shortened Relive captions; allow
  intentionally blank Replay copy without placeholder descriptions.
- Move View photos directly below the lead image, remove See this day on the
  map, and show travel legs permanently expanded with one section heading.
- All 64 tests pass; Studio supports optional Replay copy.

### Start Relive at 2× with longer rest-day holds

Published as `47b635d` in successful Pages run `34362670497`. A fresh public
Relive launch showed speed 2× and “Playing at 2×” with no browser errors. This
deployment uses previously published trip data; local edits/uploads await approval.

- Set the initial playback speed and selector to 2× in real journeys and demos.
- Give rest days 50% more screen time at 2×; preserve 1×, half speed, and travel
  pacing. Filter local-upload overrides alongside upload manifests in tests.
- Local photo/data publishing is prepared but awaiting public-upload approval.

### Remove map photo landmarks

Published as `147229b` in successful Pages run `34362027798`. Fresh public
verification confirmed no map photo thumbnails or legend entry, working day
album/next-photo navigation, and no browser errors. Pending local uploads were
preserved and excluded from this cleanup commit.

- Retire the map thumbnail feature, including grouping, distance calculations,
  collision placement, leader lines, group chooser, map legend and movement
  handlers. Simplify day-marker placement and remove the retired feature tests.
- Keep day albums, the photo viewer and its location transitions, Studio photo
  editing, automatic batch uploads and route-led Replay cameras.
- Update current documentation; the landmark entries below are historical and
  describe a feature that is now removed. Isolate upload tests from local intake.
- All 62 remaining tests and the production build pass. Family/demo browser
  checks confirm clear maps, working photo browsing and no console errors.

### Keep photo thumbnails off routes and automatically sort batch uploads

Published as `f350a06` in successful Pages run `34359916696`. A fresh public
load verified Day 1 thumbnails clear the Zürich–Luzern route and the four-photo
chooser opens correctly, with no browser errors. Studio remains available on
port 4173. The isolated upload test server has been stopped.

- Check entire route segments when placing photo thumbnails and count badges;
  use clear positions with leader lines, reflow after camera movement, and omit
  crowded landmarks when no clear position exists. Albums retain every photo.
- Default multi-file Studio uploads to each photo's capture date in the journey
  time zone. Retain unmatched files for individual day selection and retry;
  preserve an explicit batch-day override and show all assigned days afterward.
- Document the automatic intake and exception flow. All 70 tests pass; isolated
  HTTP tests verify dated and undated uploads without changing traveler albums.

### Day-only 500 metre photo groups and route-led Replay cameras

Published as `aca28dc` in successful Pages run `34358287577`. Fresh public
checks verified Day 1’s geographic groups, zero photo landmarks after Fit route,
and Replay framing the Zürich–Luzern leg. No browser errors were reported.

- Show photo landmarks only in day view; remove them from initial overview and
  **Fit route**. Group photos only when every pair is within 500 m, independent
  of zoom. Counted thumbnails open a photo chooser.
- Make Studio **Photos from** counts match the current grid, including hidden
  photos or the selected Trash view; update counts after trash/restore.
- Frame Replay travel using the current route leg, even if its chapter contains
  a photo with a saved close-up zoom. Photo-only moments retain photo zooms.
- Preserve the latest saved traveler photo/route edits. All 65 tests pass;
  browser checks cover Day 8 counts, grouped selection, overview clearing, and
  animated travel at route scale.

### Upload and trash photos; remove generated photo prose

Published as `32cf654` in successful Pages run `34356358778`. Fresh public
checks confirmed blank generated copy, retained personal notes, and the saved
trash removals (85 visible photos at deployment). Viewer and demo checks passed
without browser errors. Studio remains running locally on port 4173.

- Add local Studio multi-file photo upload with day selection, automatic WebP
  sizes/blur previews, private originals/GPS, blank copy, duplicate detection,
  per-file errors, and separate append-only upload manifests.
- Add recoverable Trash/Restore; exclude trashed images from preview/public data.
  Automate reviewed Release asset publishing with a preview command, retries,
  immutable files and URL checks. Keep pending photos outside production.
- Clear 95 generated captions and 89 generated descriptions while preserving
  the traveler's edited copy. Label optional fields **Your caption** and **Your
  notes**. Retain the latest saved photo pins and route edits.
- Protect saves against stale Studio tabs. Document local editing, processing,
  publishing, restore, and permanent asset-removal boundaries in PHOTO_WORKFLOW.
- Validate with 60 tests and an isolated HTTP/browser upload/trash/restore check;
  install locked image-processing dependencies in Pages CI.

### Show only the selected day's photos, with individual map fans

Published as `013dacd` in successful Pages run `34354476031`. A fresh public
Day 2 load showed exactly its five landmarks; individual viewer opening passed
with no browser errors.

- Selecting a day immediately removes other days' photo landmarks, even while
  route layers load or the phone map is hidden. Viewer day navigation also
  updates the atlas, and returning to Map frames the selected day correctly.
- Nearby photos spread apart with thin lines to their exact saved locations.
  Each thumbnail opens its photo directly; placement avoids other thumbnails
  and the map key. **Fit route** restores photos from all days.
- Preserve the latest saved Studio photo pins and cleared captions. Accessible
  landmark labels fall back to photo alt text when a caption is empty.
- Validation: 55 tests and production build pass; phone day filtering, fan
  spacing, individual viewer opening, and viewer day navigation checked.

### Photo landmarks and calmer viewer transitions

Commit `f77cfb7` deployed successfully in Pages run `34352663568`. A fresh
public check verified landmarks, viewer opening, and previous/current pins during
navigation with no browser errors. Public app/helper assets match the tested build.

- Saved photo locations appear as compact thumbnail landmarks. Nearby pins share
  a counted stack that opens a photo chooser; individual photos open the viewer.
  Day focus limits landmarks to that day, and day labels avoid the thumbnails.
  Map fitting includes located photos, including pins away from the travel line.
- Moving between located photos frames both pins for 850 ms, pauses for 150 ms,
  then settles at the next photo's saved zoom over 950 ms. The previous pin is
  muted during the transition and removed on arrival. Rapid navigation, closing
  the viewer, and manual map movement cancel pending camera moves.
- Reduced motion skips animation; unlocated and coincident photos avoid an
  unnecessary two-stage move. Hidden photos never become landmarks.
- Validation: 48 tests and production build pass; desktop/mobile landmark
  selection, stacked photo chooser, viewer transition, and rapid navigation
  were checked in the browser.


### Publish saved Studio edits and editing improvements

Commit `d1ca46e` deployed successfully in Pages run `34351239971`.
The public override bundle matches the local build byte-for-byte, and a fresh
journey load passed with no browser errors.

- Include the traveler's saved photo captions, descriptions, map locations and
  Replay zooms, plus the Varenna–Fiumelatte walking-route override.
- Include the endpoint-preserving route editor, steady same-day photo map,
  explicit saved-view button, and the train-route and photo-auth handoff docs.
- Allow deliberately blank photo descriptions in the review test while checking
  that published overrides preserve every saved edit and still exclude hidden
  media. All 42 tests and the production build pass.


### Keep the photo-editing map steady within a day

- Selecting another photo in the same day preserves the current map position
  and zoom, including unlocated photos. Clearing a pin also keeps the view.
- **Switch to current point’s zoom** explicitly restores the selected photo's
  saved location and zoom; it is disabled until a location is available.
- Placing or dragging a pin still records the working map zoom for Replay.
  Switching days retains the existing automatic framing behavior.
- Validation: three photo-view regression tests and browser checks pass,
  including retained framing, explicit saved-view navigation, and pin zoom.


### Preserve detailed routes when moving an endpoint

- Studio endpoint dragging and coordinate entry now change only the selected
  terminal vertex and its adjoining line section. All other detailed coordinates
  remain exact, including existing overrides. Save locally applies directly.
- Undo/redo restores the full route edit, including geometry and smoothing;
  intermediate anchors still require an accepted proposal or manual fallback.
- Validation: endpoint regression tests and browser coordinate/undo checks pass.
  The photo-review test now allows intentionally cleared descriptions.

### Document how to reproduce rail-aligned routes

- Added `TRAIN_ROUTE_WORKFLOW.md` with the current OSM rail-geometry pipeline,
  query and manifest templates, coordinate conventions, review steps, override
  precedence, and reproducibility limitations. Linked it from the README and
  journey workflow; no route data or application behavior changed.

### Clearer photo selection, calmer Replay, and corrected Lake Luzern routes

Commit `eb11be1` deployed successfully in Pages run `34349939474`.
Fresh public checks confirmed the corrected lake loop and the last-photo
sidebar selection/continuation controls, plus live progression through Mürren's
connections with no browser errors.

- Photo thumbnails show a strong selection border, a visible Selected label,
  and pressed state. The rounded last-photo Next day button stays in its own
  sidebar row and gives three gentle pulses; reduced motion disables the pulse.
- Replay allocates travel time by distance, pauses briefly for each camera
  transition, and frames the active leg. Rest days last 2.4 seconds, Mürren's
  nine legs receive about 50 seconds, and the full trip lasts about 3m 38s at 1×.
- Day 4 now follows shoreline bicycle roads to the Kehrsiten landing and a
  direct ferry to Luzern without intermediate stops. Reviewed OSM geometry,
  preserved anchors, approximate distances, and provenance were updated.
- Validation: all 35 release-build tests pass, including distance-weighted
  Replay pacing and point-density independence. Desktop/390 px browser checks
  cover selected thumbnails, last-photo continuation, Mürren's mountain legs,
  the brief rest-day transition, and the corrected lake loop. Unrelated Studio
  photo edits remain local and are excluded from this release.

### Keep the map key in sync with highlighted routes

Commit `6754575` deployed successfully in Pages run `34348023018`. A fresh
public Day 6 check confirmed transport colors match the key, with no console errors.

- Selected days keep each transport mode's color, with thicker lines and full
  opacity against muted trip context. Inspection increases width without
  replacing the mode color. The key follows the focused day's modes and marks
  other days in grey; rail stops appear only when the map shows them.
- Validation: 33 tests pass; browser checks cover mixed-mode Day 6, inspected
  routes, stationary Day 7, the overview, and the Alpine demo's cycling day.

### Complete the non-auth backlog: planning, story, and editorial reliability

Implementation commit: `ff0587e`.
Published with short-screen fix `d822a39` in successful Pages run `34331092072`.
Fresh public checks confirmed the loaded catalog cover, mobile Replay and Day 6
exploration, the 95-photo grouped album, four demo choices, and no trip console errors.

- Completed T19: Studio edits trip titles, dates, time zones, named places, and
  ordered travel legs; previews calendar changes; preserves IDs, notes, photo
  associations, and overrides; and refuses destructive date trims. Local draft
  output remains excluded from publication. Source revision checks protect plans
  changed elsewhere, and saves keep backups.
- Fixed T23–T25: explicit GPS clearing survives reload; stale network/GPX results
  cannot replace proposals after anchor changes; raw EXIF clock matching follows
  a documented camera-local rule with explicit-offset conversion.
- Completed W02: a shared editable journey cover and photo introduction,
  story-first journal with expandable legs, immediate mobile day/map navigation,
  a grouped album, story-based empty days, album continuation, readable travel
  summaries, and clean photo timestamps/attribution.
- Added 14 editable Replay chapters (116 seconds) using the existing reviewed
  photos and ordered geometry. Replay has moment seeking, transport symbols,
  paused return from exploration, hidden-tab pause, manual reduced motion, and
  usable loading/failure/retry behavior.
- Retained both story-layout alternatives in `studio/story-review.html`; selected
  the compact card after comparing Day 6 and photo-free Day 9.
- Kept Replay photos visible on short desktop screens; verified at 1280 × 600.
- Validation: 33 tests pass. Browser QA covers desktop/phone navigation, the
  nine-leg day, empty albums, an isolated leap-day draft save/reload, cover crop
  persistence, inherited GPS clearing/restoring, slow/failed photos, unavailable
  maps, and reduced-motion chapter navigation. Auth work and the pre-existing
  local route override are excluded from this release.

## 8 September 2026

### Trip Replay and intentional media choices

Commits `edd1cc5` and `280b6de` deployed successfully in GitHub Pages run
`34282041394`. Local QA passed on the real and demo journeys at 1280 × 720 and
390 × 844. Fresh production checks confirmed the real replay animation, the
demo's exact located-photo pause, the journey catalog, and a clean browser
console.

- Added a full-screen Trip Replay that follows stored day/leg order, preserves
  transport-mode styling, accumulates completed routes, and moves a live map
  marker along reviewed geometry.
- Added reviewed lead-photo context plus exact location/zoom pauses for any
  map-pinned photo, without inventing locations for the current GPS-free set.
- Added play/pause, three speeds, previous/next day, a day scrubber, keyboard
  controls, reduced-motion behavior, explore actions, and a completion state on
  both real and demo journey pages.
- Kept the six MOV originals private until a specific clip justifies a reviewed
  video pipeline, and retained intentional no-photo states without stock media.
- Added focused replay timeline, route-slicing, and reduced-motion tests; all
  21 tests pass.

### Reviewed photos, deliberate daily leads, and private GPX intake

Commit `4801801`; deployed successfully in Pages run `34277130090` after
explicit user approval. Fresh public checks confirmed the catalog, 95 visible
photos, Day 3's independent lead at `PHOTO 14 OF 14`, Day 8's no-photo state,
and clean catalog/trip browser consoles.

- Reviewed all 104 family-trip photographs for day, copy, alt text, visibility,
  privacy, and available location evidence without inventing GPS precision.
- Kept 95 photos visible and removed eight redundant/low-quality frames plus a
  private-residence exterior from generated public photo data.
- Added explicit daily album order and independent lead-photo choices, with
  accessible Studio controls and consistent story/strip/viewer behavior.
- Added private, loopback-only GPX review for bicycle and walking legs with
  order, endpoint, gap, distance, simplification, and provenance checks.
- Added GPX and content-validation fixtures and passed desktop/390 px Studio and
  trip-preview QA without browser console errors.

### Start future trips in Studio

Commit `06f3745`; deployed successfully in Pages run `34271727907` after
explicit user approval. Fresh public checks confirmed the catalog, 14 days,
104 photos, five Day 10 legs, four demo choices, and three Alpine demo photos,
with no browser warnings or errors.

- Added **+ New trip** with name/date intake, complete calendars, stable URLs,
  local drafts, editable day plans, and selected-trip previews.
- Moved journey content into reusable source JSON with independent photo and
  route outputs, a shared page template, one deterministic build, validation,
  automatic asset cache hashes, and CI tests/builds before Pages publication.
- Kept draft content and edits out of Git/public bundles; photo import now selects
  a journey, preserves successful output on failure, and holds GPS for review.
- Fixed stale route/photo editors, wrong-trip previews and day fields, and map
  loading clearing unsaved status. Added no-destination/no-cover states and
  placed mobile day editing before the map with preview/save feedback available.
- Added regression coverage for year/leap-day boundaries, draft exclusion,
  independent photo albums, broken IDs/ownership, and deterministic generation.

### Safe mode-aware route proposals in Studio

Commit `772d051`; deployed successfully in Pages run `34195603573`.

- Added local-network route proposals for rail, ferry, road, walking, and
  bicycle modes while keeping human control points as immutable routing anchors.
- Separated original, last-saved, manual anchor-guide, and proposed lines so an
  editor can compare them before explicitly accepting a result.
- Kept the last reviewed geometry when network data is missing, too distant,
  disconnected, or ambiguous, with the failure surfaced inside Studio.
- Added successful, ambiguous, and unavailable-network service tests without
  sending journey coordinates to an external routing provider.

## 7 September 2026

### Journey-specific route geometry pipeline

Commit `8d85fb8`; deployed successfully in Pages run `34145829874`.

- Replaced the default-trip/two-file route command with journey selection and
  committed per-journey source manifests.
- Preserved ordered stops and existing reviewed geometry while surfacing
  missing, disconnected, and near-tied network inputs as explicit warnings.
- Made shared route output deterministic and added fixture tests for ordered
  stops, disconnected networks, ambiguous networks, and fallback preservation.

### Multi-journey Studio and editable day copy

Commit `14a344e`; deployed successfully in Pages run `34144643931`.

- Added a Studio journey selector covering every real and demo journey, while
  retaining per-day selection of every route leg.
- Made route start and end pins draggable and added exact endpoint coordinate
  fields that participate in route undo/redo.
- Added a Day copy mode for editing date labels, titles, and descriptions, with
  readable source overrides in `content/day-overrides.json`.
- Removed the photo accessibility-description field from Studio.

### Route stories on hover, tap, and focus

Commit `ef3841d`; deployed successfully in Pages run `34142868328`.

- Added wide invisible route hit targets without changing their visible weight.
- Added a compact route card with day, transport mode, endpoints, and concise
  story context plus a temporary gold line/day highlight.
- Kept tap-to-select behavior and made each journal route leg a focusable button
  with the equivalent keyboard interaction.

### Collision-aware day badges

Commit `2db5eb5`; deployed successfully in Pages run `34141635678`.

- Moved day badges away from their named places and added leader lines back to
  the exact map points.
- Added placement scoring against rendered basemap labels, other day badges,
  and map edges, recalculated after map movement.
- Made overview badges smaller and shortened multi-day labels so place names
  remain readable on desktop and mobile.

### Unmistakable transport modes

Commit `63e6d2c`; deployed successfully in Pages run `34113344360`.

- Gave train, ferry, bus, gondola, walk, car, and bicycle routes distinct
  color-vision-conscious colors, widths, and line patterns.
- Matched the map legend to the rendered route grammar, including a diamond cue
  for gondolas and dash-dot cue for cars.
- Preserved orange selected-route emphasis and near-white casings while keeping
  each mode's width and pattern visible.

### Atlas catalog and stable trip page

Commit `0db2121`; deployed successfully in Pages run `34112686435`.

- Changed `/travels/` into a catalog of real journeys.
- Moved *Lakes, Rails & Rain* to the neutral, shareable
  `/travels/switzerland-italy.html` URL.
- Added data-driven journey kinds and slugs so trip pages share the same viewer
  rather than cloning application logic.
- Kept fictional sample journeys isolated at `/travels/demo.html` and retained
  the site's low-discovery metadata.

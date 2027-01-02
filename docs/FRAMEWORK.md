# One framework, many trips

Architecture audit: 10 September 2026; continuity guidance reconciled
11 October 2026. Read [OWNER_DECISIONS.md](OWNER_DECISIONS.md) and
[PRINCIPLES.md](../PRINCIPLES.md) before implementation or content intake.
Sharing a renderer does not ensure that an importer preserves blank copy or a
new panel preserves an established flow. The
[continuity audit](ATLAS_CONTINUITY_AUDIT_2026-10-11.md) explains the gaps and
the [journey checklist](../JOURNEY_WORKFLOW.md#new-atlas-inheritance-checklist)
defines acceptance for populated atlases.

The owner’s guiding principle is
99% shared behavior. That is a design target, not a measured percentage of lines
of code. Switzerland–Italy is the reference experience; each trip is content
rendered by the same application.

## What the September architecture audit found

We were already close in architecture, but had weak protection against drift.
There were five journey data records (one real, four fictional), one shared
viewer, one shared stylesheet, one Studio, and shared photo/Replay libraries.
No concrete journey-ID or trip-URL conditionals were found in those shared
browser implementations. A new trip already used the same viewer as the family
trip; no application rewrite or feature-copy exercise is needed tomorrow.

| Area | Before this change | Current contract |
| --- | --- | --- |
| Real trips and local draft previews | One `journey.html` template | Retained as the single journey page template |
| Sample page | Separately maintained 215-line HTML document | Generated from the same template as real trips |
| Cover introduction | Explicitly skipped for demos in `app.js` | Same introduction and single whole-trip-map entry for demos, real trips, and drafts; the template separates scrollable content from the persistent action row; unmapped drafts enter the day/stop list |
| Catalog | Build read and rewrote the existing output HTML | Generated from `content/templates/catalog.html` |
| Demo calendars | All four lacked machine dates/time zones; the rail example skipped calendar days | Complete dated calendars and time zones usable by Studio and photo intake |
| Editorial examples | No explicit cover configuration or curated Replay example | All demos have cover choices; saved chapters remain compatible, but full-trip Replay is disabled (O09) |
| Feature inheritance | Mostly true, but no dedicated page-parity contract | Regression suite compares controls/assets and exercises a fresh data-only trip |
| Agent guidance | Scattered workflows and historical notes; AGENTS only covered delivery | Standing shared-first rules, feature inventory, task prompts, and this migration plan |

Most visible differences were content maturity: the family trip has many more
photos, reviewed routes, custom cover framing, and edited Replay chapters.
A new trip gets the *capability* to use these features, not the family’s dates,
places, pictures, locations, text, or editorial choices. Features that need
photos or routes become useful when those inputs exist. Empty states are part
of the shared experience.

Demo dates are explicitly fictional. The rail example keeps its original dated
entries and IDs, inserting blank days between them. The road and bicycle
examples use representative September 2026 calendars; these are not travel
records. Sample photos and route geometry remain illustrative, not newly
verified geographic evidence.

Route construction for new instances follows
[ROUTE_GEOMETRY_WORKFLOW.md](../ROUTE_GEOMETRY_WORKFLOW.md): GPX or mode-appropriate
network geometry, explicit provenance, geometric review and static preservation.
An unresolved original track can have a clearly labeled reconstruction; the
shared endpoint fallback is not a substitute for completing authorized route work.

## Full-trip Replay disablement — 11 October 2026

[O09](OWNER_DECISIONS.md) supersedes the Replay availability described in the
September audit and earlier UX notes. Every generated viewer removes the
full-trip entry/resume controls. Its retained dialog is hidden and inert;
opening, playback and map initialization reject the inert player, and overlay
history cannot reopen it. Studio hides the chapter editor without changing
source serialization. Existing `replayMoments`, compatibility tests and dormant
player code remain. `replay-utils.js` still supplies route interpolation to the
separate arrival/city view, which remains available with its reviewed timing.
No per-trip switch or new data field is introduced.

## Initial page presentation

[O04's sitewide entry rule](OWNER_DECISIONS.md#initial-page-presentation--20-october-2026)
applies to every initial URL. Both catalog and journey templates load
`page-entry.js` synchronously in the head. It preserves measurable layout while
hiding all page content and dialog backdrops until two milestones finish:
`view` after the catalog/intro/shared destination is restored, and `access`
after the existing photo-auth controller definitively settles. Cookie-check
navigation leaves access pending on the departing page. Returning from the check
settles only after code redemption or a confirmed guest/cancel/error result.
Back to a pending cached document settles guest browsing without redirecting
again. Demo and local access settle immediately.

Since 10 November 2026 `page-entry.js` also starts a returning browser's
remembered-access navigation from the head, before the page scripts load, and
reports it through `JOURNEY_ATLAS_ENTRY.restoring`; the build passes the service
origin in the script's `data-photo-service` attribute on real pages only. An
unexpired tab token settles `access` without a network wait. See
[private access](../PHOTO_AUTH_HANDOFF.md#fewer-access-round-trips--10-november-2026).

Only slow startup shows neutral progress (500 ms). A page script that fails to
load offers Retry at once; other missing milestones offer Retry
after 20 seconds without exposing uninitialized chrome; auth requests retain
their existing 15-second deadlines. Neither timers nor `load` bypass milestones.
No photo download, map tile, worker or neighbor-preparation readiness gates the
resolved page. Worker share redirects start with hidden fallback content and
matching background, then offer a link only if navigation stalls; login restore
retains neutral progress and shows a password form only after explicit login
confirms no remembered session. Keep server-readable preview metadata and
thumbnail-only capabilities unchanged.

## The model

```text
Trip facts + routes + photos + editorial overrides
                      |
               validated loader
                      |
     +----------------+----------------+
     |                |                |
 real trip page    sample selector   local draft preview
     +----------------+----------------+
                      |
       journey.html + shared JS/CSS
                      |
          map / arrival / journal / albums
```

Studio checks local routing readiness for every selected leg. Reviewed-preserve
policies guard unattended builds; explicit, read-only replacement proposals
remain available when local mode data exists and require acceptance before saving.

Studio edits the same sources; it is an authoring application, not a separate
trip implementation. The catalog is a separate view of the same real-journey
records. Photo protection is a shared service and namespace, not a per-page
password system.

## Where changes belong

| Source | Owns |
| --- | --- |
| `content/templates/journey.html` | All journey DOM, dialogs, control IDs, scripts and styles; real, demo, preview |
| `content/templates/catalog.html` | Public catalog shell |
| `dist/assets/photo-places.js`, `photo-bubbles.js`, `photo-bubbles.css` | Shared Photos + Places associations, stable geographic map groups separate from desktop journey browsing, protected thumbnails and selection through the existing desktop sidebar/phone compact card; map bubbles and right-hand reel thumbnails select, the large selected/lead image opens fullscreen (ordinary desktop/phone entry uses the journey roll under O03/O08; explicit Places collections retain scope); close old map popups before day changes and keep location thumbnails independent of album browsing |
| `dist/assets/photo-adjustments.js`, `studio/photo-adjustments-ui.js`, `scripts/studio-photo-adjustments.mjs` | Shared crop/rotation geometry, recoverable modal, and managed-source derivative generation. Atomic `imageEdit` overrides carry all matching WebP/blur sizes; public builds retain original/prior verified assets until the private publisher confirms the new files. `resolvePhoto` applies the complete set and clears the incompatible original AVIF; [contract](../PHOTO_WORKFLOW.md#crop-and-rotation-in-studio) |
| `studio/place-editor.js` | Owner Places, credited images, curated reviews and ordered trip-photo links through the existing plan/save/recovery flow |
| `scripts/publish-place-images.mjs`, `workers/photo-auth/place-images.mjs` | Agent-reviewed public venue derivatives, verified content-addressed R2 upload, public read-only namespace isolated from private traveler media; [intake contract](PLACES_AND_COMMENTS.md#durable-venue-image-intake) |
| `dist/assets/view-sharing.js`, `view-sharing.css` | Shared view URL parsing/serialization, coalesced URL replacement, explicit thumbnail-link preparation and native share/copy fallback; surface controllers retain history ownership; no saved resume storage |
| `workers/photo-auth/photo-sharing.mjs`, `scripts/build-photo-share-index.mjs` | Published still-photo share index, authenticated thumbnail-only link signing, server-rendered preview metadata and strictly indexed small-thumbnail delivery; public sample shares reuse public thumbnails; full-photo access is unchanged |
| `dist/assets/app.js` | Shared viewer, journal, map interaction, album, introduction; dormant full-trip Replay UI. Confirmed/TBD context stacking and transparent TBD casings preserve overlaps (O06 / route workflow), including canvas arrival/opening trails |
| `dist/assets/photo-zoom.js` | Shared focal-zoom math and pan bounds used by mobile; desktop photo-stage controller for Ctrl+wheel/trackpad pinch, Safari gesture events, two-pointer pinch, single-click and double-click focal zoom and bounded pan, with selection/close/resize/access reset. Owned transforms use the browser's CSSOM-normalized stored value so close/reopen restores fitted size without erasing a later mobile transform; this is a correctness fix, not a speed claim. |
| `dist/assets/opening-route.js` | Shared three-second initial overview trace; reuses arrival geometry/clock/canvas, owns temporary route visibility and cleanup, survives automatic map resize/refitting and resynchronizes rebuilt native layers without restarting, preserves separate legs and disabled Replay |
| `dist/assets/location-labels.js` | Shared destination grouping, compact screen-space clusters bounded across their full extent (no transitive distant chains), selected-location anchors, upright signposts, local previews and accessible day selection; [O07 correction](OWNER_DECISIONS.md#standing-decisions-and-acceptance-checks) |
| `dist/assets/map-feedback.js`, `map-feedback.css` | Shared map loading, recovery, Retry and no-location feedback; used in Studio too |
| `dist/assets/vendor/maplibre-5.24.0/` | Pinned MapLibre browser JS/CSS and license, served from the site |
| `dist/assets/map-style.js` | Shared basemap palette, restrained settlement typography, and route/label stacking for every viewer map and Studio |
| `dist/assets/atlas-utils.js` | Shared photo resolution, cover choice, camera helpers, preloading, desktop image reveals and other helpers |
| `dist/assets/group-travel.js`, `group-travel.css`, `scripts/journey-extras.mjs` | Shared group projection, roster/day route details, group/media presentation and optional data validation |
| `dist/assets/media-utils.js` | Mixed gallery items, cached reader media index by immutable journey projection/source-array identity, timestamped clip insertion preserving still order/assignments and resolving older yearless still labels only within the event calendar, opening-frame thumbnail extraction/cache, bounded native video playback and cleanup inside the shared photo viewer |
| `dist/assets/replay-utils.js` | Automatic/curated timeline, route progress, pacing |
| `dist/assets/photo-auth.js`, `workers/photo-auth/` | Shared protected-photo access, loading and caching; optional native-resolution AVIF for full loads with WebP fallback and unchanged authentication |
| `dist/assets/catalog.js`, `dist/assets/styles.css` | Catalog behavior and shared visual styles |
| `dist/assets/motion-120hz.js` | Shared ref-counted iOS Safari ProMotion 120 Hz booster, phase-locked sampler and scroll/touch controller; idle-free and disabled under reduced motion |
| `dist/assets/split-flap.js` | High-FPS Solari di Udine mechanical split-flap `FROM → TO` departure board and settled place plaque rendered inside `#arrival-ticker` and `#mobile-day-ticker`, driven by one vsync `requestAnimationFrame` loop and GPU-composited Web Animations API (zero forced reflows), unidirectional drum-distance stepping, European diacritics, FLIP destination glide on settle, and instant reduced-motion fallback |
| `dist/assets/liquid-glass.js`, `liquid-glass.css` | Shared full Liquid Glass optical material layer across catalog and journeys plus 120 Hz `OffscreenCanvas` WebGL rounded-pill refraction lens on `.mobile-nav` and `#day-navigator`, pointer-light specular tracking and CSS/2D fallbacks |
| `dist/assets/photo-swipe-raster.js` | Default mobile fitted-photo surfaces, serial worker preparation from authorized full bytes, single 120 Hz `OffscreenCanvas` stage compositor where `transferControlToOffscreen` is supported (retaining three bounded physical-resolution slots and 3-canvas `bitmaprenderer` fallback), native zoom/fallback and protected-pixel cleanup |
| `dist/assets/mobile-ux.js`, `dist/assets/mobile.css` | Shared mobile day navigation, full-viewport photo stage with overlay controls and single-tap chrome toggling, focal zoom through photo-zoom.js, continuous journey photo gestures with cache-ready neighbors and frame-paced swipe/pinch/pan transforms (final zoom sample flushed on release, pending work canceled on reset), including downward still-photo dismissal with cancellation/pinch arbitration, separate event jumps, event grids retained beneath fullscreen photos with one-level grid/photo history and scroll restoration, location panel, exact map-camera restoration on same-event Back/close and retained cross-event sidebar selection when dismissing Comments |
| `dist/assets/community-client.js`, `photo-comments.js` / `.css`, `places-comments.css`, `places-panel.js` | Shared floating photo conversations and place reviews; immediate presentation, authorized memory caches and retry behavior; Places owns direct phone sheet resizing from its handle and list/detail header |
| `dist/assets/comment-notifications.js`, `trip-notifications.js` / `.css` | Shared journey-scoped local read IDs, exact photo/trip counts, cached trip metadata and recent-feed presentation; no per-photo count requests or public comment text |
| `dist/assets/input-mode.js` | Shared pointer/keyboard focus presentation for catalog, journeys and draft previews |
| `studio/` | Local authoring UI for any selected journey |
| `studio/plan-extras.js`, `scripts/studio-plan-sources.mjs` | Studio roster/group/overnight/meetup and hosted-video forms; source-preserving persistence of photo group assignments |
| `studio/ready-to-share.js`, `scripts/studio-readiness.mjs` | Shared read-only draft/source readiness assessment, revision-bound editorial choices and agent publishing handoff; never infer a verified public version from local or Git state |
| `scripts/journey-content.mjs`, `journey-planner.mjs`, `create-journey.mjs` | Loading, validation, planner rules, fresh-trip creation |
| `scripts/build-site.mjs`, `scripts/page-data.mjs` | Public builds, per-trip/demo data and compact catalog generation; local previews retain the existing four data endpoints |
| `content/branding/`, `content/site.json`, `scripts/build-branding.mjs` | Shared globe-pin identity, reviewed icon/share rasters, public site URL and brand asset generation; see [BRANDING.md](BRANDING.md) |
| `content/journeys/<id>.json` | Reviewed trip identity, calendar, places, legs, cover and Replay choices |
| `content/route-geometry/`, `route-sources/`, `photo-manifests/` | Journey-specific reviewed assets and provenance |
| `content/*-overrides.json` | Human edits, keyed by stable day/segment/photo IDs |
| `content/drafts/`, `build/draft-assets/`, `build/studio-draft-overrides.json` | Ignored local drafts and edits |

**Compact public geometry (10 November 2026):** `scripts/public-geometry.mjs`
prepares what visitors download. Per-page `journey-data/*.js` routes are
delta-encoded strings (five decimals) or `[decimals, string]`, chosen as the
smallest precision that reproduces every source coordinate; anything that
cannot round-trip exactly stays a coordinate array. `atlas-utils.js` decodes
`JOURNEY_ATLAS_ROUTE_GEOMETRY` in place on load, so the map, arrival, Replay
data and tests keep reading arrays. The files remain four pure JSON assignments
because the [update snapshot reader](UPDATE_ANNOUNCEMENTS.md) refuses anything
else; never add executable code to them. Published city boundaries drop
vertices within 100 m of the simplified outline (kept vertices are source
points); sources, Studio previews and the legacy `route-geometry.js`
verification bundle keep full geometry. `cityFrameCoordinates` rejects points
outside a boundary's generously padded bounding box before its per-edge tests;
the shortcut must never change a frame.

**Route layers persist (10 November 2026):** `drawMainMap` restyles and
reorders the existing `main-*` layers when the journey, legs, modes, statuses
and line shapes are unchanged, and rebuilds otherwise. Both paths take paint
from `segmentLayerPaint`. A restyle must also do what a rebuild did
implicitly: restore visibility, clear feature state and remove temporary
arrival-guide layers. Map labels build route strokes from prepared Web
Mercator values with one affine projection on a flat map, and fall back to
`map.project` per point for anything else. See the
[measurements](PERFORMANCE_PASS_2026-11-10.md).

**Solid bus routes (1 December 2026):** `app.js`'s shared `modeStyles.bus`
keeps `#a85c00` and uses no mode dash; its cue is `solid`. The Bus swatch in
`styles.css` is the same continuous line. Main/story/photo maps and both
canvas traces consume this style; no trip data or geometry changes. The
independent `planningStatus: "tbd"` override still supplies dotted routes
and transparent casings. [O06](OWNER_DECISIONS.md#standing-decisions-and-acceptance-checks)
records the owner correction and supersession.

**Source/output exception:** hand-authored JS/CSS currently lives under `dist`.
Do not delete that directory or treat all its files as generated. Generated
files are public HTML, `generated-pages.json`, `generated-data.json`, and these data bundles:
`journeys.js`, `route-geometry.js`, `trip-photos.js`, `content-overrides.js`, and
`photo-service.js`, plus `catalog-data.js` and `journey-data/*.js`.
`dist/assets/brand/` is also generated: exact copies of the
reviewed assets in `content/branding/`. Edit their `content/` sources and rebuild. The build assigns
content hashes to public asset URLs; template authors do not maintain version
strings. This includes the Places sheet stylesheet; a gesture/style release must
invalidate its cached CSS alongside the runtime. Studio serves live assets with
no-store caching.

## Full-resolution photo delivery — 16 October 2026

`photo-decode.mjs` decodes untouched HEIC sources through macOS ImageIO and DNG
through Quick Look with verified native dimensions/orientation to retain RAW rendering;
`photo-variants.mjs` owns the shared WebP and native-resolution AVIF encoders.
`migrate-photo-avif.mjs` adds only optional derivatives to existing published
photos with original-match and concurrent-edit guards. Source `fullAvif` status
is independent of the existing photo's publication status. `journey-content.mjs`
validates it, `build-site.mjs` exposes only published descriptors, and the private
publisher verifies bytes, dimensions, hash and exact MIME before publication.
The browser and Worker retain old WebP behavior and auth boundaries. Operational
ordering and rollback live in the [photo workflow](../PHOTO_WORKFLOW.md#full-resolution-avif-upgrades).

## Fullscreen photo controls and focal zoom — 16 October 2026

Accepted shared behavior is recorded in
[O03/O08/O18](OWNER_DECISIONS.md#fullscreen-photo-controls-and-focal-zoom--16-october-2026)
and the [photo workflow](../PHOTO_WORKFLOW.md#fullscreen-controls-and-focal-zoom).
The shared implementation extends the existing journey template and styles:
mobile Comments aligns right with Share immediately to its left; city/day
buttons span their own full-width row, Close sits top-right, and a
single tap toggles chrome over the full-viewport photo stage. The mobile transform
updates `data-zoomed`; zoomed chrome uses opaque individual controls and labels
instead of full-width bar backgrounds, with image input passing through gaps.
`photo-zoom.js`
owns `focalZoom` and image-aware pan bounds; `mobile-ux.js` uses this math for
moving-midpoint pinch and double-tap. Its desktop controller supports
Ctrl+wheel/trackpad pinch, Safari gesture events, two-pointer pinch, double-click
zoom and bounded drag/wheel pan. Desktop zoom fills its existing photo stage and
retains the context sidebar. Selection, close, resize and access loss release
owned transforms so the phone and desktop controllers do not overwrite one
another when the layout changes.

No trip field or alternate viewer is introduced. The
existing surface controllers continue to own one-level history, the retained
source grid, map-camera restoration and explicit Places scope; the private
loader continues to own image readiness and expiry cleanup.

Synthetic-fixture browser checks pass for the reference, Heading East, Alpine
demo and an independently populated city draft at four phone/desktop sizes.
[WIP](../WIP.md#fullscreen-photo-controls-and-focal-zoom--16-october-2026) and
[TODO](../TODO.md) record current-main integration, post-integration checks
and public delivery. Physical iPhone/Safari device testing is not claimed.

## Shared control patterns — 11 November 2026

- **Pull down to close.** `JOURNEY_ATLAS_PHOTO_COMMENTS.bindDismissGesture(surface,
  handle, close, {isOpen, property, vertical})` is the one implementation for
  part-screen sheets. Conversations use the defaults (`surface.open`,
  `--comments-drag-y`). Recent comments, the guide and the phone photo card pass
  `property: '--sheet-drag-y'`; the card also passes `isOpen` (it is not a
  dialog) and `vertical: true` (its photo swipes sideways). A caller that is
  not a dialog must call the returned `reset()` after closing. Style the
  surface with `translate: 0 var(--sheet-drag-y, 0px)` and no transition while
  `data-dragging=true`. The Places sheet (resize) and Photo location keep
  their own tuned gestures.
- **Locked-only controls.** `photo-auth.js` hides every `[data-locked-only]`
  element unless access has resolved as locked on a page with private media,
  and mirrors that state in `html[data-photos-locked]` for styling (the phone
  Photos lock glyph). Add the attribute rather than reading auth state.
- **Extracted functions.** Several tests evaluate single functions cut from
  `app.js` (for example `renderDays`). Keep such a function self-contained;
  a helper declared beside it is not visible to those tests.

## 120 Hz motion, Liquid Glass and split-flap ticker — 1 January 2027

Contract for [O23](OWNER_DECISIONS.md#120-hz-ios-safari-motion-full-liquid-glass-and-split-flap-arrival-ticker--1-january-2027):

- **`motion-120hz.js`** exposes `JOURNEY_ATLAS_120HZ` (`acquireBoost`,
  `createSampler`, `createScrollController`, `supportsOffscreenCanvas`). Boosts
  are strictly ref-counted to active gestures/animations and no-op under
  `prefers-reduced-motion: reduce`.
- **120 Hz `OffscreenCanvas` traces:** `arrival-chapter.js` (`createDrawing`)
  transfers `<canvas class="arrival-trace">` to a lightweight worker running
  8 ms interpolation ticks synced to the main-thread progress clock, falling
  back automatically to synchronous 2D rendering when unavailable.
- **120 Hz `OffscreenCanvas` photo stage:** `photo-swipe-raster.js` upgrades
  to a single `.mobile-photo-stage-canvas` worker when
  `HTMLCanvasElement.prototype.transferControlToOffscreen` exists, receiving
  immediate swipe/dismiss poses with explicit per-slot fit offsets and running
  120 Hz settle curves (interruptible at exact visual position via
  `stopSettle()`) while skipping unchanged GPU buffer reallocations, gating
  canvas visibility on `data-painted` until first paint while seamlessly
  promoting already-painted swipe neighbors, and keeping three bounded fitted
  slots, native zoom ownership, lock cleanup and the 3-canvas `bitmaprenderer`
  fallback.
- **Split-flap ticker & settled place plaque:** `split-flap.js` mounts inside
  `#arrival-ticker` (sibling of `#arrival-title` in `journey.html`) during
  `framing` and `arrival`, keyed by route + mode (never `phase`, preventing
  double-flashes). A single vsync `requestAnimationFrame` loop drives
  GPU-composited Web Animations API 180° hinged flaps (`transform` + `opacity`
  only, zero `offsetWidth` forced reflows, zero `setTimeout` storms, isolated
  with `contain: layout style`) inside recessed dark metal wells with
  unidirectional forward drum stepping. On settling into `stay` / `explore`,
  `settle()` keeps the exact same Solari look for the destination place name
  and FLIP-glides the destination tiles from `FROM → TO` into their resting
  slot (`#arrival-ticker` on desktop, `#mobile-day-ticker` in
  `.mobile-day-summary` on phone) while `#arrival-title` and `#mobile-day-title`
  retain accessible text and `renderArrivalChapter` stores controllers on
  `panel._arrivalTicker` and `summary._placeTicker`.
- **Full Liquid Glass & live toggle:** `page-entry.js` resolves `?glass=on|off`
  or `localStorage['atlas-liquid-glass-v1']` synchronously in `<head>`
  (defaulting to `'off'`) and sets `html[data-liquid-glass]`. `liquid-glass.css`
  loads immediately before `feel.css` on both `journey.html` and `catalog.html`,
  scoping all glass surfaces under `:root[data-liquid-glass="on"]` while
  keeping `feel.css` last and all transitions token-based. When on, desktop and
  phone maps run full-bleed underneath detached floating Liquid Glass headers,
  stop cards and bottom pill navigation (`app.js` calls `mainMap.resize()` on
  `atlas-liquid-glass-change`), map markers (stop signposts, photo bubbles,
  curated place pins, rail dots) retain their crisp classic styling for clarity
  and GPU performance while map popups use frosted glass, nested buttons inside
  blurred shells avoid redundant nested `backdrop-filter` passes, glass panels
  use static studio specular highlights (zero mousemove style recalcs),
  fullscreen photo controls float as crystal-smoked glass pills on the left/right
  edges over full-bleed photos, `@supports (animation-timeline: scroll())`
  adds the transparent scroll-driven animation that opts iOS Safari out of its
  10 Hz URL-bar scroll throttle, and sheet drags (`bindDismissGesture`) update
  `--sheet-drag-progress` for gesture-synced backdrop dimming with bleeding
  overscroll skirts. `liquid-glass.js` binds `[data-glass-toggle]` in desktop,
  mobile and catalog headers, dispatches `atlas-liquid-glass-change`, and
  mounts/tears down the `OffscreenCanvas` WebGL SDF pill lens on `.mobile-nav`
  and `#day-navigator` without double-click bugs or listener leaks (degrading
  cleanly to 2D/CSS and disabling motion under reduced motion). When toggled
  off, `motion-120hz.js`, `arrival-chapter.js`, `photo-swipe-raster.js` and
  `split-flap.js` stay completely inactive so the classic O22 experience is
  unchanged.

## Feel and finish — 11 November 2026

Contract for [O22](OWNER_DECISIONS.md#feel-and-finish--11-november-2026);
release status in [WIP](../WIP.md#feel-and-finish--11-november-2026).

- **Tokens** live in `styles.css :root`: `--motion-fast/base/slow`,
  `--ease-out`, `--ease-in-out`, `--press-scale`, `--radius-s/m/l/pill`,
  `--shadow-1/2/3`, `--font-ui`. New interface motion uses them. The literal
  exceptions are the gesture settles in `mobile.css` that scripts wait on
  (swipe 220 ms, pull-to-dismiss 180 ms, location 220 ms), the reviewed photo
  reveals (350/650 ms) and the pin fade. Change a paired timer and its
  transition together.
- **`feel.css`** loads last in both templates and holds cross-cutting rules:
  press feedback, entry motion and the shared control shapes. Put a feature's
  own layout in its own stylesheet.
- **Press feedback** is `scale: var(--press-scale)` on `:active`, using the
  `scale` property so it composes with any `transform` a control already has.
  A wide surface sets a gentler `--press-scale`; set `1` to opt out.
- **Hover** rules go inside `@media (hover:hover)`. A test fails on a bare
  `:hover` rule.
- **Screen motion** runs only when `setMobileTab` sets
  `data-tab-motion="on"`: after the visitor's first input, on an actual tab
  change, and not during a history restore. First paint and browser Back stay
  instant ([initial presentation](#initial-page-presentation)). The three
  phone panels share one box, so `data-tab-from` keeps the screen being left
  displayed (never tappable) beneath or above the arriving one. A listener on
  the shell clears it on `animationend`/`animationcancel`, and only for the
  panel `data-tab-from` names. Code that reads `offsetParent` to ask whether
  the map is showing sees it as shown for that third of a second.
- **Stop changes** restart a short settle by alternating `data-day-swap`
  when `renderStory` shows a different stop (`data-story-key`); a re-render of
  the same stop does nothing.
- **Stop-row thumbnails.** `renderDays` only writes an empty
  `[data-day-thumb]` slot (it is evaluated alone by tests) and calls
  `globalThis.JOURNEY_ATLAS_DAY_THUMBS`. That hook fills a slot through the
  shared `photoImageMarkup`/`prepareProgressiveImages` path once, then moves
  the same node into each rebuilt row, so a stop change never restarts a load
  or a reveal. Catalog covers are sized in CSS only; `catalog.js` already picks
  a derivative for the rendered box and pixel ratio.
- **Palette** values are overridden in `feel.css :root`. The page background
  also appears in both templates' inline `html` style and in `page-entry.js`;
  the sign-in page in `workers/photo-auth` still has the earlier colour.
- **Grid photo motion** is a Web Animations layer on `#viewer-photo-frame`
  added after the photo is selected; it never gates the image. `morph()`
  measures the tile, `leave()` returns to it and falls back to `back()`.
  Clear it with `cancelMorph()` whenever the viewer layer changes.

## Rules for adding features

1. Classify the request: trip content, a generally useful capability, or a true
   exception. Put content changes in that trip’s JSON/overrides.
2. Add generally useful behavior to shared code/template. Default it on for all
   applicable data; a sample or new trip must not need a special enablement step.
3. Prefer existing data customization: `coverPhoto`, photo/day
   overrides and routing manifests already provide per-trip editorial choices.
4. If one trip really needs new behavior, add the smallest named optional data
   field and a shared renderer/helper. Validate its type and references, define
   an absent-value fallback, and document why it exists and who uses it. Test
   both present and absent cases. Add a schema migration if old data needs one.
5. Never write `if (journey.id === 'some-trip')`, trip-specific CSS selectors,
   cloned HTML, or copied application bundles. Do not invent a general plugin
   framework or a set of feature flags before a concrete feature requires it.
6. Update [FEATURES.md](FEATURES.md), the relevant workflow and tests in the same
   change. Capture reusable owner corrections and superseded choices in
   [OWNER_DECISIONS.md](OWNER_DECISIONS.md); reconcile contrary current guidance.
   Its [live update procedure](OWNER_DECISIONS.md#record-the-next-correction-before-closing-the-task)
   applies during the task and before delivery, including short follow-ups.
   Use [AGENT_PROMPTS.md](AGENT_PROMPTS.md) to brief the next agent with links
   to current guidance and any unfinished work, not a frozen copy of the rules.

Saved fourteen-chapter Replay metadata remains trip data. Full-trip playback
and its controls are disabled globally; arrival/city animation remains shared behavior.
The same distinction applies
to a chosen cover versus the introduction component, and a drawn ferry route
versus map rendering.

## How inheritance is verified

`npm test` includes `test/shared-framework.test.mjs`. It checks:

- Matching control IDs and browser asset lists for the family page, all sample
  previews, the public sample page, and a freshly generated empty draft.
- Propagation of a synthetic future template edit to real/demo/preview pages;
  editing generated HTML cannot create an independent implementation.
- Each demo’s calendar and photo-import configuration use the normal planner.
- A newly created trip can add ordered mixed-mode legs, photo ordering, cover
  choices and preserved chapter data, then build a public page.
- Full-trip Replay stays inaccessible without interrupting normal arrival playback,
  including stale overlay history on desktop and phone.
- Shared introduction behavior with/without photos and direct day/photo entry.
- No literal known trip IDs/URLs in shared browser code or page templates.

The concurrent mobile release was integrated before delivery; its controls and
assets are inherited through this same template, with mobile gesture/page
contract tests included in the release checks.

Location-label checks also exercise complete route strokes at desktop/phone sizes, repeated destinations, compact/culling behavior, source-derived anchors, and an empty then populated fresh draft. Browser map QA can omit photos/private auth while retaining the identical shared map code and route data.

Existing tests cover routing/GPX, planner preservation, photo auth/load/cache,
viewer camera, Replay camera/timing, mobile day navigation and Studio editing.
These are focused automated checks, not proof that every browser interaction
is pixel-identical or every intake path preserves editorial decisions. For UI
changes, check the affected flow on the family trip, a demo and a fresh draft
both empty and populated with independent fixtures, plus the actual target
trip/event model, at desktop/phone sizes as appropriate. Use owner-decision
acceptance checks for observable behavior, not just matching controls. A map/photo
service outage must not be confused with a template mismatch.

Pages CI runs the suite and build, then rejects uncommitted output differences
with `git diff --exit-code -- dist/`. Commit regenerated outputs with source
changes. Preserve concurrent work, fetch/integrate remote main before each
push, verify the Pages run, and check fresh public content before completion.

## Manual update checkpoints

The agent-operated `updates` command reads hash-verified public journey/photo/
override bundles into a compact inventory. `update-inventory.mjs` owns stable-ID
membership, authored destination grouping, diffs and plain text;
`update-public-snapshot.mjs` owns consistent public reads;
`update-announcements.mjs` owns a private ignored local ledger, retained backups
and frozen drafts. This is shared tooling for every real trip, separate from
viewer comment notifications and Studio's unverified-public review state.
The ledger's known IDs are already keyed by trip. Selecting `--trip` filters the
inventory before freezing a draft, so acknowledging it cannot consume another
trip's additions. Multiple published trips require a selection or explicit
`--all`; the original baseline and schema 1 history need no reset or migration.
It does not modify source content, fetch protected media or send notifications.
The [workflow](UPDATE_ANNOUNCEMENTS.md) defines initialization, prepare/copy versus
acknowledgment, recovery and public-metadata verification limits. Studio UI and
provider delivery remain optional future work, not part of this implementation.

## Comment notification architecture

The shared comment store owns authenticated photo threads and trip notification
reads. `comment-notifications.js` owns local read membership and count helpers;
`community-client.js` owns authenticated metadata/feed caches; `trip-notifications.js` owns the header bell and recent-comments dialog.
The coordinator connects the same model to photo/sidebar badges and conversation
visibility. Trip scope is independent of the selected event or route group.
No journey-specific template or backend instance is introduced.
Notification selection opens the shared fullscreen viewer before the conversation;
the comment component derives its compact presentation from that open viewer.
Whole-header dragging, including a drag starting on Close, uses the existing
history-aware overlay dismissal, preserving the underlying photo and draft.
`mobile-ux.js` owns the analogous Photo location header within the viewer;
it collapses that panel without dismissing the photo. Both retain normal control
taps and suppress the click after a drag. No separate notification viewer is introduced.

The Worker serves 500-row compact metadata pages and a separate newest-first
30-comment feed. Both use the partial trip-order D1 index and filter eligible
photos before pagination. A summary refresh is O(visible comment metadata),
coalesced and cached for thirty seconds; it avoids N photo requests and fetching
every comment body. Explicit local read IDs preserve exact unread counts through
partial scrolling, pagination and deletion/restoration. For substantially larger
trips, reconsider conditional/incremental metadata snapshots based on measured
traffic; there is no new streaming/polling service or pending infrastructure
requirement. The current contract and privacy/lifecycle details live in
[Places and comments](PLACES_AND_COMMENTS.md#comment-notifications).


## Remaining migration plan

The basic shared-instance requirement is now in place. These stages improve
maintainability without delaying creation of the next trip.

| Stage | Scope and dependency | Acceptance |
| --- | --- | --- |
| 1 — Prevent drift (delivered here) | One journey template; generated catalog; demo parity; full demo calendars; inventory, prompts, AGENTS and CI checks | A fresh data-only trip inherits the shared controls and capabilities; sample HTML cannot drift independently |
| 2 — Extract focused modules (W04) | Start from existing helper boundaries; extract shared day/photo selection, transport definitions, map/camera, albums and Replay one at a time | Family, demo and draft use the same implementations; function-level tests replace brittle source-snippet tests as each boundary moves; URLs and content unchanged |
| 3 — Separate source and output (W05) | Move authored JS/CSS to an explicit source directory and teach the build to copy/bundle it; update Studio imports and tests together | A clean checkout reproduces `dist` without reading authored code from its output directory; generated assets and photo privacy remain intact |
| 4 — Consolidate schema and promotion (W05) | Centralize schema/default documentation and validation; add reviewed migrations when shape changes; automate the documented draft promotion with dry-run review | One command can report/promote a reviewed draft, its routes/photos/overrides and catalog entry without leaking local-only assets or losing IDs |

At audit time the viewer was about 1,859 lines and Studio 1,402 lines. Both are
shared, but their size makes isolated changes harder. Photo ordering/override
resolution and transport definitions also appear in more than one application
surface. Extract those with focused behavior tests as the next related work
arrives; a framework rewrite is not a prerequisite. No time estimate is a
commitment: each stage should be a separate reviewable change with its own
checks and deployment.

HTML map pins do not participate in basemap glyph collision. Small footprints and short vertical stems reduce coverage; signpost feet/dots intentionally mark route locations. Numbered boards always stay upright above their points, using a dot fallback in tight space. Hard checks protect map controls and other pin hit targets. Dense views cluster nearby places, with edge/control culling and complete day navigation retained (T05, `docs/LOCATION_LABELS.md`).

Public real-trip pages load one bundle containing only that trip's existing
journey, route, photo and override assignments. The demo selector loads all
demos together; the catalog loads summary fields and complete resolved cover
records. Whole photo records preserve format/fallback metadata. Legacy global
bundles remain generated for Studio/export and verified publication snapshots,
but public readers do not request them. Catalog metadata contains their hashed
receipt URLs for snapshot tooling. `update-public-snapshot.mjs` verifies both
legacy releases and scoped releases and rejects mixed deployment versions.
`generated-data.json` owns removal of obsolete scoped bundles only.

The reader caches ordering/lookups for each immutable journey projection and
its photo/video/day arrays. Group/planning changes or replaced arrays rebuild
the index; public controllers must not mutate those records in place. A legacy
helper fallback keeps cached-HTML deployment transitions usable. Filmstrip
membership uses media references/indices and changes only affected selection
attributes, retaining decoded grid images. Larger collection and hidden-surface
work remains subject to measured profiling, not speculative rewrites.

The private loader retains its four-request cap and selected-photo priority.
Only the fullscreen caller's explicitly marked nearest full neighbor may use
spare capacity alongside thumbnails once the current image is ready. Other
warming remains idle-only. Cancellation, AVIF fallback and the bandwidth tradeoff
are documented in [the post-AVIF measurements](PERFORMANCE_FOLLOWUP_2026-10-16.md).

Mobile fullscreen reuses the actual prepared neighbor element when changing
selection. The three mounted images rotate roles; app/zoom/Comments references
and loader authorization metadata follow the selected element. Only the far
neighbor receives a new source. Unready neighbors retain the normal loader path.
Prepared nodes receive their instant reveal policy before the selected ID;
backdrop measurements must never start a cold filter/opacity animation between
role change and loader promotion. Both mobile image roles use absolute
positioning within the existing frame, retaining geometry through the handoff.
Recognized horizontal photo swipes and photo-stage pinches finish the current
ready image's reveal; new cold selections retain their own reveal policy.
Main-map label and bubble controllers suspend queued geometry work while the
viewer covers them, retain latest state, and refresh after final close. This
does not suspend the separate photo map, main-map camera, or MapLibre renderer.
See [the first-swipe measurements](PERFORMANCE_READINESS_2026-10-16.md) for
operation counters, rejected decoding experiment and timing limits.

Routing-data intake remains agent-operated: empty journeys show an actionable
setup state until their own mode network has been prepared. A guided retrieval
flow with access/direction-aware routing is future work (W06); the present local
graph reconstructs historical routes and is not turn-by-turn navigation.

Mobile photo display uses `photo-swipe-raster.js` by default on capable browsers,
following the owner's explicit 17 October rollout request and positive iPhone
comparison. The shared mobile controller initializes it only at the mobile
breakpoint; a desktop-open viewer can initialize it when resized to phone width.
No query parameter or per-trip flag is required. Former comparison URLs remain
usable because their obsolete parameter is ignored.

The renderer shares three slot identities with mobile-ux, reuses the loader's
authorized full Blob and prepares physical-resolution fitted surfaces in one
serial worker. Native images retain zoom, media and access ownership. Desktop
startup allocates no mobile canvases/workers; unsupported APIs, oversized
surfaces, preparation failure and a bounded stall retain native fallback.
Pending neighbors keep embedded previews until prepared, while the first
selected photo retains its ordinary native reveal without any worker-readiness
gate. Preview fit and source cleanup share the three slots; first native handoff
waits for horizontal motion to settle. [The incident record](PERFORMANCE_IPHONE_2026-10-17.md)
owns evidence, memory/lifecycle limits and the remaining physical startup retest.

## Remaining continuity work

Short-landscape Photo location has an existing layout gap: a long note can
consume the map's grid track. Preserve authored copy and reserve usable map space
in the follow-up tracked in [TODO](../TODO.md) and [WIP](../WIP.md#photo-intermediate-screens--16-october-2026).

The documentation audit closes the missing reading order, decision/supersession
record and new-atlas acceptance gaps. It does not provide automated visual or
end-to-end proof of every decision. Existing helper/controller and template
tests should remain; add focused browser coverage when the next related runtime
change warrants it, covering bulk and Studio intake through blank-copy rendering,
daily/city albums, sidebar/fullscreen/day changes and save/reload recovery.
Assertions must verify user-visible outcomes and preserved edits, not merely
source snippets. Tracked as W10 in [TODO.md](../TODO.md). Do not gate the present
documentation delivery on a speculative test-framework rewrite.

## Group routes and video follow-up — 10 September 2026

The shared optional group/video contract is documented in JOURNEY_WORKFLOW.md.
Nine to Como adds a sixth journey data instance and demonstrates nine invented
travelers taking three routes to one meetup. Filtering derives a view without
mutating the source; empty drafts and existing trips retain absent defaults.
Regression checks cover scoped/shared legs and media, overnight places, meetup
references, mixed photo/video selection, first-frame caching and cleanup,
native mobile gesture ownership, hidden/local video exclusion, planner
preservation and template inheritance. Day details derive each group's roster,
route and overnight from the source itinerary, even while a group is selected.
Videos now use the existing photo viewer and all album/grid entry points.
The shared template/styles supply an opaque circular play icon with an accessible
“Play video” name; the 3 November follow-up replaces the visible text pill while
retaining explicit playback, keyboard focus and native controls.
The 3 November correction gives video pictures the same horizontal browsing,
chrome taps and pull navigation; native playback/seeking retains its own lower
control strip. Short landscape uses compact chrome, and hidden chrome releases
all video insets. Measurements stay outside pointer-move frames; photo zoom,
prepared surfaces and native fullscreen video retain their existing ownership.
See the [mixed-media contract](../JOURNEY_WORKFLOW.md#day-videos).

Private video intake was implemented on 8 October: bounded local FFmpeg
derivatives/posters, source-preserving Studio intake, authenticated native byte
ranges under the existing photo policy, public-clip transcripts/timed captions, and
checksum-verified publication. No family footage was uploaded as part of the
implementation. The Worker streams from the same private R2 bucket. See
`PHOTO_WORKFLOW.md` for asset status, grant scope and the owner-approved
40 GB account-wide video publishing ceiling (1 January 2027; supersedes 9 GB).
Native import also accepts an explicit validated `takenAt` camera time; the
matching HTTP parameter preserves it. Publisher review plans expose dated
counts and undated IDs. The 1 January repeated chronology correction recovered
ten missing source fields without changing the existing interleaving algorithm,
still order or encoded assets; see [the intake contract](../PHOTO_WORKFLOW.md#private-video-intake-and-publishing--8-october-2026).
The 2 November family intake exposed full-range camera footage: the shared
converter now converts samples and tags to limited range before strict H.264
validation. Synthetic rotated-footage checks cover the reference, a demo and a
fresh independently populated draft; originals and metadata remain private.
Studio now edits rosters, membership, leg/photo/video assignments, group
overnights, meetup and hosted public video entries through the validated
planner. Photo assignments retain their canonical manifest layout; checks are
read-only and saves use source/state revisions and backups. Per-day changes to
individual group membership are still future work; groups have stable
membership. See W07 in TODO.md.


## UX review follow-up — 12 September 2026

The audit's 20 authorized findings are addressed in shared code. Visitor
URL/reload persistence (V1) is explicitly excluded. Studio recovery and conflict
review were subsequently authorized and delivered (see the follow-up below).
Explicit sharing, publication readiness and labeled Replay seeking were proposed
in that review. Batch photo editing and private video intake were subsequently
authorized on 8 October. Batch uses one shared Studio transaction model and
contact sheet for real trips, demos and fresh drafts through existing
save/recovery. Private video uses the same protected media service as photos.
This review gate does not block delivery of authorized changes.

Ready to share was authorized on 8 October and now uses the shared Studio
validator against the current in-memory plan and overrides. It reports source
and derivative blockers, deliberate editorial choices and a revision-bound
agent handoff. It never writes sources or claims a local/Git state is live.
Live deployment verification remains an agent-operated delivery check; adding
a verifiable deployment receipt is a possible later integration, not a claimed
capability of this panel.

The [8 October workstream checkpoint](../WIP.md) records the local day-experience
prototype and two design demos on separate branches. They are review artifacts,
not alternate production implementations. W04–W06 remain the migration backlog;
W07 remains the private-media service follow-up; W08 has a community implementation and a separate provisioning/rollout checklist. The newly recorded
Live Photos investigation (W09) needs paired input and must reuse W07 rather
than introducing a separate media/auth service. No new capability is introduced
by this documentation checkpoint.

## Studio persistence follow-up — 15 September 2026

The owner subsequently requested reload recovery, readable draft review, and usable Save conflict handling. Those are now shared capabilities: local revision snapshots support three-way saves, independent changes combine, and conflicting fields require an explicit saved/draft choice. No force overwrite is inferred from a reload. Editable day taglines, preserved story paragraphs and compact expandable travel details use the existing shared templates and editorial overrides for real trips, demos and fresh drafts.

The 12 October photo data-safety follow-up adds raw `photoFields` to private
schema-1 recovery snapshots; invalid numbers stay out of source overrides and
block explicit Save. Input snapshots are detached before debounce. Recovery
streams use document-lifetime Web Locks and a versioned session key; duplicate
tabs fork the copied draft into a new stream. Without Web Locks, each document
uses a new stream while recovering its predecessor. Old streams remain available
for recovery. Persist a new session pointer only after browser/disk capture.
Disk acknowledgements must match the sent sequence; the server refuses reused
sequences containing different edits. Corrupt draft reads return an error and
preserve the file. Loading, save acknowledgement, restore and discard each guard
against replacing newer edits. See [the editing contract](../PHOTO_WORKFLOW.md#editing-reliability--12-september-2026)
and the recovery, photo-editing, real-handler and real-API regressions.


## Places and conversations — updated 20 September 2026

`pointsOfInterest` is a validated optional annotation collection, independent of
itinerary `places`. `scripts/places-content.mjs` owns validation. Shared template
shells mount `places-panel.js` / `.css` and `photo-comments.js` / `.css`; the
`places-comments.js` coordinator supplies the local UX persistence adapter.
`journeys.js` carries curated records through the generated bundle. Ordinary
Studio saves preserve them. Data is authored in the shared Studio Places editor or through chat; approved image intake remains agent-operated;
there are no concrete journey branches or Maps API calls in shared code.

All journeys inherit the layer, search/filter/empty states, galleries and
Map-style list/detail organization refined for the atlas. Alpine Crossing has
real places and credited venue/Commons photos, with explicitly fictional group
reviews. Drafts preserve unfinished local review/comment text through navigation;
removals are recoverable through Undo. A local visitor ID outlives the display
name and tab session. Comments/unlock join the existing shared overlay history;
parent photo dismissal unwinds nested layers. Places/gallery history preserves
other atlas state. Pins cluster by rendered distance.

The `experience=places|comments` query now exposes the local UX simulation only
on fictional demos. Published real journeys show Comments without that query,
using the existing photo access token, a server-signed visitor ID and D1. Curated
place reviews remain prompt-authored public content: a visitor password does
not confer traveler/editor permission. Empty drafts have the same shells but no
eligible public target until promotion.

`community-client.js` is the asynchronous live adapter; `photo-comments.js`
retains the shared presentation, draft recovery and overlay history. The Worker
community helper enforces access on reads and writes, target eligibility, own
edits/deletion, five-minute Undo, idempotent posts, cursor pagination and write
limits. A separate administrator secret authorizes reversible moderation and
private export. No database content is bundled into GitHub Pages.

Builds deterministically regenerate `workers/photo-auth/community-index.mjs`
from published real photos, excluding local and trashed items. CI checks its
freshness. Deploy this index with the Worker before each Pages publication that
changes photo eligibility. D1 provisioning and public rollout remain explicit
operations in [COMMUNITY_OPERATIONS.md](COMMUNITY_OPERATIONS.md), alongside
Free-plan limits and identity/retention behavior. Venue-image intake now uses
the agent-operated verified Cloudflare publisher described in the
[Places workflow](PLACES_AND_COMMENTS.md#durable-venue-image-intake), with a public
`places/v1/` object namespace and strict read-only Worker route. The bucket itself
remains private. `cached` retains original source/date without asserting rights;
ordinary builds and the viewer never scrape or fetch image candidates. Further
automated discovery remains separate backlog work. Curated group reviews now
have owner-only local Studio editing; visitor write authorization has not changed.

## City events — 8 October 2026

The shared event contract now supports `eventMode: "city"` and per-event
`calendarEndDate`, with the existing `days`/`dayId` storage and URL IDs retained.
Daily calendars remain the absent default. Creation, validation, planner edits,
photo capture-date assignment, catalog, journal, location labels, mobile controls,
albums inherit it; saved Replay metadata remains compatible. City validation
allows non-overlapping stays separated by travel gaps; incoming legs belong to
the next represented city, and photo intake does not fill omitted stays.
Heading East is a data instance with 24 dated city stops and 36 reconstructed legs,
ending in Timișoara on 2 December after the
[final Romania update](HEADING_EAST.md#final-romanian-stops--1-december-2026),
not another page implementation.

Remaining route evidence: personal departures and historical diversions are
unconfirmed; the DB Monday notice establishes the probable replacement-bus
endpoints but not the actual coach streets. See `docs/HEADING_EAST.md`. No new
framework migration is required for additional cities or later photo intake.

Private video follow-ups: protected speech transcript/timed-caption delivery is pending; private clips reject those fields. Public-clip timed caption editing currently uses content/agent operations; Studio provides plain transcript editing. Per-day group membership and paired Live Photos remain separate follow-ups. Held footage requires owner review/publication authorization; the [family audit](workstreams/family-content.md#neighboring-upload-folder-video-audit--2-november-2026) records the four accepted and two excluded originals.


Photos + Places production follow-up (8 October): `point.photoIds` is the one
optional association field, with an absent empty default and journey-local
reference validation. Explicit order persists in journey JSON. Only owner-saved
links associate photos with places; GPS proximity does not generate labels, About
buttons or nearby-photo suggestions. All pages load the same modules. Family, Alpine sample and a fresh blank draft have parity regressions;
behavior tests cover source persistence, conflicts, eligibility, selected-group
stability, cross-day navigation and auth image cleanup. No-coordinate places are
not yet supported: unfinished Studio points require a known coordinate before
Save, with recovery retaining the unfinished draft. Image-file intake/permission
research remains agent-operated; the editor manages approved image references.

## TBD itineraries — 8 October 2026

Optional day `planningStatus` (`confirmed`/`tbd`, absent = existing behavior)
provides shared confidence styling and a non-mutating visibility projection.
All incoming legs inherit their event's status; geometry quality stays separate.
An undated TBD tail is validated without extending the known calendar. The viewer,
Studio, photo assignment and calendar moves retain the shared contracts. Heading
East supplies the content instance; family/demo/fresh-draft tests cover inheritance.
No separate trip implementation or framework migration is introduced.
The 11 October Heading East filter request extends this projection through shared
`journeyToday`, `planningCategory`, `planningCounts` and `projectPlanning` helpers:
three synchronized visibility groups, source-preserving map/media scoping,
and complete incoming legs. The boolean `projectPlanning` API remains compatible.
The [journey workflow](../JOURNEY_WORKFLOW.md#tbd-stops-and-legs) owns grouping,
empty-state, numbering and navigation semantics.

## Arrival/city playback — approved 10 October 2026

The reviewed `codex/arrival-stay-demo` work adds shared arrival playback and destination-focused
stay/photo framing without new journey fields or trip-specific branches.
`arrival-chapter.js` isolates the clock and cancellation from map rendering.
It caches an overhead timing outline and projected canvas paths once per arrival,
then paints the route and a plain orange tracking circle at display cadence
without GeoJSON worker updates. The circle contains no arrow or symbol.
The 11 October owner correction replaces the old separate pullback/re-zoom
with one cancellable direct route ease. Bounds padding is applied once after
resizing for the arrival card; endpoint labels and the circle clear controls on
desktop and phone. Named endpoints and the route title retain geographic context.
Playback waits for camera completion and keeps that view stationary. Late route
redraws preserve the canvas trace and quiet guide, guarding missing layers. All routed events play linearly for 2.0 seconds (increased
+0.5 s from 1.5 s per 2 January 2027 owner direction), hold for 250 ms, then
start the city zoom; empty/reduced-motion stays skip playback and the hold.
The overlay is transient shared rendering, with regular map layers restored on
completion/cancellation and projection refreshed on resize. City framing leaves
the selected route’s normal transport colors, width, opacity and interactions
intact, including completion, Skip to city, Replay arrival, reduced motion and
map returns. Only other events remain quiet; the 3 November correction in
[O09](OWNER_DECISIONS.md) supersedes the former city-stage fade. Restoring native
route layers also hides the temporary grey guide so it cannot cover their colors.
The local review generator renders the shared template with explicitly synthetic
media; original content and private services remain outside the fixture.
The owner approved deployment on 10 October 2026, including timing and
photo/place-aware city framing. See [ARRIVAL_CITY_DEMO.md](ARRIVAL_CITY_DEMO.md).
The follow-up city fit uses shared geometry helpers in `atlas-utils.js` to include
photos inside or within five miles of optional sourced `places[].cityBoundary`
geometry, plus marked places. Without boundaries, proximity uses the destination
coordinate. No network calls or trip ID branches are needed at playback time.


## UX flow corrections — 11 October 2026

The owner authorized the complete sixteen-item [UX review](UX_REVIEW_2026-10-11.md)
and direct one-click photo opening. A later same-day clarification supersedes
the first all-photo-fullscreen interpretation: map circle bubbles and right-hand
reel thumbnails select in the existing sidebar/card; the large top-right
selected/lead image opens fullscreen. Phone grid/swipe and existing album/linked
Places entry are retained. Close old map popups and pending hover previews before
switching days/stops. These boundaries live in O03/O07. Shared changes consolidate the phone event
card, quiet desktop chrome, scope Places, preserve exact photo/comment collections,
use current event labels and deliberate empty states. Named map-only Replay
seeking was added here, then superseded by full-trip disablement (O09). Studio task navigation, visual media choices, batch contact sheets,
truthful video progress and a grouped sharing review retain existing persistence
and access services. Approved arrival and image reveal timing is unchanged.

Behavior regressions cover photo selection versus large-image fullscreen,
map-popup cleanup on day changes, collection/history boundaries,
deep-link responsive Back, reference/demo/independently populated fresh-draft
inheritance, sharing choices, batch edits, visual metadata and upload interruption.
W10 remains the broader browser/accessibility continuity backlog; this release
does not claim device, screen-reader or every service-failure certification.

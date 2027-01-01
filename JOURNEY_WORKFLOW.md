# Building a journey atlas

Before intake, follow [AGENTS.md](AGENTS.md)'s reading order and read
[OWNER_DECISIONS.md](docs/OWNER_DECISIONS.md) and [PRINCIPLES.md](PRINCIPLES.md).
New trips inherit these editorial and interaction decisions, not just the
template. Use the [inheritance checklist](#new-atlas-inheritance-checklist)
before calling a new trip or content import complete.

For local arrival/city interaction checks, use the shared-template
[local demo workflow](docs/ARRIVAL_CITY_DEMO.md). Its labelled placeholder media
stays in ignored preview files. The shared arrival experience was approved for
deployment on 10 October 2026; production uses each journey's own content.

City framing fits geotagged photos inside the destination's optional
`places[].cityBoundary` or within five miles of that boundary, and all marked
places assigned to the stop (including excursions). Nearby marked places also
count. Missing boundaries use five miles from the destination coordinate.
`cityBoundary` is GeoJSON Polygon/MultiPolygon geometry with closed rings,
`sourceUrl` (HTTPS) and `retrievedAt` (YYYY-MM-DD); it is content, never hardcoded
in the viewer. Use reviewed municipal boundaries, retain attribution, and do not
substitute a search bounding box for city limits. The camera fits actual content,
not the whole municipality, and caps close-up zoom at 12.5. Location-less photos
retain this city view; individual located-photo views keep their normal framing.

Start with [the framework contract](docs/FRAMEWORK.md) and
[feature inventory](docs/FEATURES.md). Use [the new-trip prompt](docs/AGENT_PROMPTS.md)
for a fresh agent. Create a data instance with Studio or `journey:new`; never
copy Switzerland–Italy's page, itinerary, scripts, or photo manifests. The same
template, runtime, and Studio provide every trip's available features.

Browser icons and link-preview artwork are shared automatically, including in
fresh draft previews. A published journey uses its own title/subtitle and slug
with the common globe-pin card; no per-trip logo or photograph is needed. See
[the brand workflow](docs/BRANDING.md) for global artwork updates.

Selecting a day from the map, day arrows, albums or a direct link also brings
its selected row into view in the left day list. Only that list scrolls, and
already visible rows stay put; reduced motion uses an immediate scroll.

This is the reusable handoff for adding another real trip. The user supplies
the trip facts, photos, corrections, and visual judgment. The agent owns the
terminal, local servers, asset generation, research, implementation, QA,
commits, pushes, and deployment checks. Shell commands below are operational
notes for agents; do not ask the user to run them.

## Opening route trace

O06 requires the initial whole-trip map reveal after **Explore the journey** to
trace the visible route from start to end over **3,000 ms**, on desktop and phone.
Fit the complete route immediately and hold the camera steady during the trace.
Reuse resolved route geometry and transport styling; order legs by the visible
events and their segment IDs, draw each leg separately and never connect gaps.
The final overview restores its normal routes, endpoints and signposts, with no
selected day/stop. Keep the internal fallback event separate from visible map
selection: overview rows and signposts have no active/aria-current state, routes
have no selected-event emphasis, the existing desktop sidebar introduces the
journey, and the phone picker says All days/stops. The contextual Places action
uses the whole journey while no event is selected. Choosing an event or opening
a direct day/photo link selects that event; returning to overview clears it.
The phone next arrow from overview begins with the first event, even when the
journey contains only one. Verify these states before/during/after the opening
trace and after returning from a selected event. See [O06](docs/OWNER_DECISIONS.md).

The cover remains the single entry action. Wait for map readiness if entry is
early; do not spend the trace behind the cover or replay it on All days, resize
or map Retry. Day/photo links retain direct entry. Pointer, keyboard, wheel,
navigation and backgrounding interrupt and restore the complete map immediately.
Automatic map/browser resizing and delayed route-source redraws must keep the
same three-second clock; MapLibre emits movestart during resize even without
user movement. Reproject/refit the trace and hide rebuilt native route layers
until completion; do not cancel or restart it for these internal updates.
Reduced motion and route-less drafts skip motion. Full-trip Replay stays disabled.
Verify reference, city-stay atlas, demo and an independently populated fresh draft
at desktop/phone sizes, including early entry, interruption and empty routes.

## Inputs to request

Start with the smallest useful intake and fill gaps incrementally:

- trip name and URL slug;
- date range and event structure: calendar days (default), or one city stay per event;
- each day's ordered legs: mode, from, to, known intermediate stops, and any
  service/route name;
- day title and a few factual notes;
- private photo folder, plus any photos to exclude;
- optional GPX files for bicycle, walking, or other recorded routes; and
- corrections that override inferred schedules or geography.

Never invent a stop, exact timetable, photo coordinate, or route. Record what
is approximate. Exact dates, personal references, and precise photo locations
need a privacy review before broader sharing.

## Studio navigation

Trip contains Overview and Stories; Media contains Photos and Videos. Places
and Routes open their existing editors directly. Save locally is one shared
action across all workspaces and preserves the existing recovery and conflict
flow. Cover and linked-photo choices use searchable visual grids with capture
metadata; crop framing supports direct selection and keyboard position controls.

## Ready to share review

In Studio, **Review for sharing** checks the selected journey's current draft and
trip plan without saving it. It separately reports unsaved draft edits, the
current source files on disk, and the public version. The public version is
**unverified**: a saved file, `published: true`, an uploaded derivative, or a
branch on GitHub does not prove that the reviewed content is live.

Resolve invalid data and unsaved/stale source baselines through the linked
editors and normal **Save locally** flow. Local photo and private-video assets
remain blockers until the agent publishes them; missing or empty derivatives
are called out. Trashed photos and hidden videos are excluded from this check.
The panel never uploads, changes the trip's publication status or modifies sources.

Review the actual selected media, missing photo pins, empty/photo-only days,
cover fallback, and provisional route evidence. Required fixes are shown first;
choices are grouped into Photos and videos, Routes and Trip details. **Keep this choice**
records an explicit choice for this exact assessment. It does not certify a
provisional line or invent a location. Blank captions and optional stories are
valid; empty drafts need no copied itinerary. A local draft does still need the
agent's normal source promotion before it can enter a public build.

**Prepare publishing handoff** (or **Prepare handoff with open items**) rechecks the current draft and saved files and
produces a copyable brief, including unresolved blockers, chosen review items,
the draft/source/route fingerprints and the publishing checklist. **Copy handoff**
also rechecks. An edit, journey switch, source change or changed asset finding
invalidates older choices. These choices last only in the open Studio session;
the copied handoff records them. Checking or copying never saves or deploys.

The agent follows the handoff: reconcile concurrent changes, publish and verify
pending protected assets, fetch/integrate current remote main, run tests/build,
commit generated output, deploy, and verify the Pages run and a fresh public
page and its media. Report the verified public commit and URL separately.

After publication, use [update checkpoints](docs/UPDATE_ANNOUNCEMENTS.md) when
the owner wants a manual broadcast message. `updates prepare --trip TRIP_ID`
compares that trip's live photo IDs with its acknowledged history; it does not
save content, publish or send. Different trips keep independent acknowledgment
in the same ledger; combined updates require an explicit `--all` choice.
Only the owner's confirmation of sharing a specific prepared update permits
`mark-shared`. Keep the ignored checkpoint/history across release worktrees.

## Stable data model

Use stable, slug-like IDs for journeys, days, places, route segments, and
photos. A day owns an ordered `segmentIds` array; this is the source of truth
for which legs appear and in what order. A segment owns its transport `mode`,
`from`, `to`, distance/duration when known, and optional named `stops`.

When removing an arrival day, preserve the retained riding dates and stable IDs,
renumber display days, and update the trip's date range. Remove the deleted legs
from geometry and source manifests, plus arrival-only places, meetup references
and obsolete route groups. Otherwise stale pins can still expand the overview.
Retain the traveler roster and reviewed geometry for the remaining days.

Keep these concepts separate:

- `stops`: meaningful, named places displayed to the reader;
- `controlPoints`: human-chosen anchors used to influence a route;
- `geometry`: the detailed rendered line in GeoJSON order, `[lng, lat]`;
- photo `location`: the exact viewpoint, also stored as longitude/latitude;
- day `placeId`: the overnight/base place;
- day `destinationId`: the meaningful destination used in the story label.

Journey sources live in `content/journeys/<journey-id>.json`. The root catalog
and stable trip-detail URLs are generated from each journey's `kind`, `published`,
and `slug`. `dist/assets/journeys.js` is generated; do not edit it by hand.

For concise editorial copy, day `text` can contain only the campsite name and
`tagline` can be omitted. Leave `text` empty when there is no campsite to list;
retain route research and planning estimates in source records and intake docs.

Optional `overviewBounds: [[west, south], [east, north]]` adds geographic context
to the full-trip map. Use valid longitude/latitude corners with positive area;
the viewer includes these bounds together with every route and place, so they
cannot crop travel. Without the field, framing uses route/place bounds as before;
empty drafts retain their empty map. Day and photo cameras are unaffected.
Switzerland–Italy uses `[[5.9, 45.75], [10.55, 47.85]]` to show all of Switzerland
around its itinerary. Keep such editorial coordinates in the journey source.

## City stays instead of calendar days

Choose **City stay** in Studio's New trip form, or pass `--events city` to
`journey:new`. Optional journey `eventMode` accepts `day` (the default when
absent) or `city`. City journeys reuse the same `days`, `dayId`, photo overrides,
route ownership and deep links; do not build another viewer or expand a stay
into empty daily events. Public controls say Stop/Stops throughout the map,
journal and albums. Existing trips retain Day/Days.

In city mode, each entry has an arrival `calendarDate` and a departure or last
known `calendarEndDate`, both ISO dates. End cannot precede start; consecutive
stays may meet on a shared transfer date or leave a travel gap, but cannot overlap.
Keep owner-supplied dates when an overnight/transfer is intentionally omitted;
attach its incoming legs to the next represented city without inventing a stay.
Photo matching covers only each represented stay's dates, not the gap.
The first/last boundaries match
the journey range. A same-date origin or arrival-only final stop is valid.
`date` remains an editable display label. Use a city title and destination;
assign incoming travel legs to the arriving city. Transfer stations do not
need separate events. See [Heading East](docs/HEADING_EAST.md) for an example.

When extending a city journey, preserve its existing event IDs, close the previous
final stay on the new arrival date, and update the journey end date and display
range. Add the new incoming legs and reviewed geometry to each arriving city.
Heading East's Salzburg → Innsbruck → Bolzano → Venice extension uses this flow.
Its [later Romania update](docs/HEADING_EAST.md#slovakia-hungary-and-romania-update--20-november-2026)
shows confirming existing undated stays and inserting new cities before the
remaining undated tail without moving any saved media or inventing dates.
Its [final Romanian itinerary](docs/HEADING_EAST.md#final-romanian-stops--1-december-2026)
shows confirming the remaining stays and ending a trip earlier than its old
plan: keep retained stay IDs and media, add Arad as a new stay, remove obsolete
tail events and their unused places/legs/geometry/manifest entries, and update
both machine and displayed end dates. A former stay used only as a rail
shaping anchor does not become a visit or asserted transfer.

Studio's Stop copy edits city titles and stories; Trip plan edits arrival and
departure dates and adds city stops. Adjust both sides of a changed transfer date. Changing the trip
range preserves city records; moving the itinerary shifts their dates together.
Invalid shortening is rejected rather than dropping a city or its content.
Photo imports (bulk and Studio) match the entire stay; on a shared transfer date
they default to the later city. Manually assign origin/departure-city photos
when needed. An unknown final departure can be extended when the next facts
arrive. Do not invent photos, stay descriptions or exact services.

## Map location labels

Basemap typography and layer order live in `dist/assets/map-style.js` and apply
to all journeys, photo maps, mobile previews and Studio. City, town and
village names use regular charcoal text and a compact opaque warm-white halo;
city names cap at 15 px, towns at 13 px and villages at 11.5 px, with a small
upward offset to clear nearby stop dots. Only these settlement labels sit above
journey routes. Highway shields, road names and
other basemap features remain beneath the routes. Preserve the provider's
zoom visibility and label collision rules; do not enable overlapping labels.
Check route/label intersections at overview and close-up zooms on desktop and
phone after changing this shared treatment.

Map pins inherit automatically from each day's `destinationId` (or `placeId`),
plus group destinations when viewing everyone. Keep place names factual and
concise; do not author positions or trip-specific offsets. Pins anchor to the
last reviewed arrival vertex for that destination, then a reviewed departure
or the named place for a rest day. Unknown locations stay unmarked.

One-day stops use a small upright numbered signpost; repeated stays and nearby
places share a quiet dot with explicit day choices. Zoom separates nearby places.
Group the whole local extent, never a chain whose distant ends span the map;
see the [20 November compact-group correction](docs/LOCATION_LABELS.md#placement-and-density).
A short vertical stem keeps the number above its location; posts never rotate
or flip. The stem can extend slightly to clear a route, with a dot fallback
when the upright shape cannot fit. Complete marker targets stay clear of
controls and each other. Pins remain attached while moving and settle their
grouping/stem height afterward. Nearby journey stops remain available in day
focus. Desktop hover or keyboard focus links the pin, route
and day row, with one small place preview and no camera movement. Single-day
taps navigate directly; repeated stops open a day picker. Phone targets are
44 px. Review linked previews, pointer handoff, Escape, repeat-day selection,
zoom and resize at desktop and 390 px, including an empty fresh draft.
See [the design decision and sources](docs/LOCATION_LABELS.md).

## Start small, as a local draft

Studio's **+ New trip** needs only a title and start/end dates. It creates every
calendar day (including year crossings and leap days), opens Day copy, and
supports a local preview before places or routes are known. Use `calendarDate`
(`YYYY-MM-DD`) for machine date matching; `date` is only the editable display
label. Set an IANA `timeZone` for photo intake. Never use a fake coordinate for
an unknown destination.

The agent can do the same with `npm run journey:new -- --title "Trip name"
--slug stable-url --start YYYY-MM-DD --end YYYY-MM-DD --timezone Area/City`.
Studio **Trip → Overview** handles later title/date/time-zone changes,
named places, day insertion/reordering, and ordered leg creation. Choose whether
a date change keeps content on its calendar date or shifts the full itinerary.
Preview shows added/removed dates before saving; a shortened range cannot
silently discard notes, overrides, photos, or legs. IDs and the page slug remain
stable. Default day date labels follow moves; custom date labels and photo
capture timestamps remain editorial data. Existing reviewed geometry is retained;
new legs start as explicitly provisional endpoint guides and need route review.

The opening has one **Explore the journey** button that enters the whole-trip
map, without focusing a day or playing its arrival. Do not restore the separate
Whole trip map button. Unmapped drafts retain a single day/stop-list entry;
direct day/photo links bypass the opening. Journey `subtitle` supplies the
opening description and stays traveler-authored (O06/O10). Keep the action in
its own bottom row, visible from first load regardless of description length.
On desktop the cover fills the left side and the text scrolls above the action;
on phones the photo/title/full description scroll together above a full-width
button with safe-area padding. The scroll region is keyboard-accessible. Check
long text, 320/390px phones, short landscape and enlarged text; preserve full
copy and direct-entry behavior in reference, demo and fresh-draft checks.

The editor stores `coverPhoto: { photoId, focal: [xPercent, yPercent] }` for the
catalog and opening, with visible-photo/text fallback. Full-trip Replay is
disabled across all viewers and its Studio chapter editor is hidden (O09,
11 October 2026). Existing ordered `replayMoments` remain source-compatible:
preserve their IDs, day/segment references, captions, timing, optional photo IDs
and reviewed camera targets when saving. Do not add chapters for new trips or
reactivate the player. Shared route helpers remain for normal arrival playback.
Save the plan directly; checking changes is optional. The editor checks the source
revision to avoid overwriting a trip changed in another session.

Source/output structure:

- `content/atlas.json`: default journey and existing catalog order.
- `content/journeys/<id>.json`: reviewed journeys; IDs and page slugs stay stable.
- `content/drafts/<id>.json`: ignored local drafts (`published: false`).
- `content/templates/journey.html`: shared detail-page template.
- `content/templates/catalog.html`: catalog template. Both the catalog and
  demo HTML are generated; no public HTML is an alternate journey template.
- `content/route-geometry/<id>.json`: reviewed generated network geometry.
- `content/photo-manifests/<id>.json`: reviewed derivative metadata per journey.
- `build/draft-assets/<id>/`: ignored draft routes, photos, and route sources.
- `build/studio-draft-overrides.json`: ignored draft day/photo/route edits.
- `content/*-overrides.json`: published-journey editorial overrides.

`npm run build` validates IDs, route/day/photo ownership, geometry coordinates,
calendar ranges, and overrides before generating public pages and bundles.
Published photos are keyed by journey ID in `JOURNEY_ATLAS_PHOTOS`; changing the
default journey cannot transfer an album. Builds are deterministic and asset
URLs use content hashes. Pages CI runs `npm test` and `npm run build`, then
rejects uncommitted changes to generated `dist/` output.

To publish a reviewed draft, the agent first inventories its source, assets,
overrides and outstanding route/photo review. Promotion is currently an
agent-operated source migration, not a Studio Publish button:

| Local source | Reviewed source destination |
| --- | --- |
| `content/drafts/<id>.json` | `content/journeys/<id>.json`, retaining IDs/slug and setting `published: true` |
| `build/draft-assets/<id>/routes.json` | `content/route-geometry/<id>.json` |
| `build/draft-assets/<id>/route-sources.json` | `content/route-sources/<id>.json` |
| `build/draft-assets/<id>/photos.json` | `content/photo-manifests/<id>.json` |
| `build/draft-assets/<id>/uploads.json` | `content/photo-manifests/<id>-uploads.json` |
| This trip's entries in `build/studio-draft-overrides.json` | Merge into the corresponding `content/day-overrides.json`, `photo-overrides.json`, `route-overrides.json` |

Only move files that exist; preserve other trips' overrides and drafts. Keep a
local backup, remove the promoted draft source so there is only one record for
its ID, and add its ID to `content/atlas.json` if an explicit catalog position
is wanted. Do not change the default trip just to publish another journey.

Run the private photo publisher from [PHOTO_WORKFLOW.md](PHOTO_WORKFLOW.md) for
pending derivatives and verify protected asset availability before the Pages
delivery. A local-only photo must not be treated as published; the site build
omits it. Never revive the retired public photo Releases for a new trip.
Run the build/tests, include generated pages/bundles in the commit, and follow
normal deployment checks. Merely creating or editing a draft never publishes it.
Drafts are local files, so they need a private backup if they must survive loss
of the workspace.

## Route geometry priority

Follow [ROUTE_GEOMETRY_WORKFLOW.md](ROUTE_GEOMETRY_WORKFLOW.md) to turn route
links, GPX files or itinerary endpoints into reviewed multimodal geometry.
Detailed network geometry is part of completing a route; a new trip does not
stop at the default straight-line fallback when reconstruction is authorized.

Use the highest-quality available source for every leg:

1. A traveler-supplied GPX recording.
2. A mode-appropriate network route constrained by known stops and user
   control points.
3. Reviewed manual control points.
4. A straight endpoint line only as a clearly temporary fallback.

The rendered result must be checked at close zoom. Trains stay on rails,
ferries stay on navigable water, and roads/trails stay on land. More points are
not automatically more accurate; the important thing is using the correct
network and enough meaningful anchors to disambiguate it.

Map credits start collapsed behind the info button in every shared map,
including photo, day preview and Studio maps. During desktop/phone QA,
check that credits stay closed after tiles load and can still be opened and
closed with the info button; route framing needs no extra attribution margin.

Upright destination signposts have a small foot at their mapped locations.
At a visible rail endpoint, the orange dot replaces that foot and the short
stem meets the top of its outer ring. Repeat-stop pickers keep their full hit
target without covering the orange center with a teal dot.
Select a numbered pin or choose a visit from a repeat-stop dot; journal/day navigation remains
available. Check pin placement and rail stops at desktop and phone sizes after
changing routes. Intermediate rail
stops have small 5 px orange centers and 2 px white rims (9 px total). The orange
sits inside the selected blue line; the white rims overlap the route's white
casing and remain visible over the blue line. Both endpoints of every train
leg use larger 12 px dots, 2 px white borders and orange outer rings in both
full and day views, including transfer stations and turnaround points.
Intermediate stops appear only in day maps. Shared endpoints combine at the same
location and retain their endpoint style if another leg
also lists that station as an intermediate stop. Intermediate display dots snap
to that leg's line without changing source stop coordinates or reviewed
geometry. Stop names and endpoint roles remain available on hover.
Stop dots remain hidden until the displayed train lines have rendered, including
in the photo map. Switch between full view and days quickly during review: an abandoned view's pending
markers must never appear over the next day's routes. Slow basemap tiles do not
delay stops once their train lines are visible.

### Train routes

For the complete recipe, query and manifest templates, coordinate conventions,
and troubleshooting, read [TRAIN_ROUTE_WORKFLOW.md](TRAIN_ROUTE_WORKFLOW.md).

Research the actual or representative service's ordered stops first and cite
the source in `ROUTE_SOURCES.md`. Obtain an OpenStreetMap rail-network extract
covering the full corridor and all alternatives. The current builder accepts
an Overpass JSON export containing ways and child nodes, builds a connected
rail graph, snaps the endpoints/stops to a common component, finds the shortest
network path through them, and simplifies the result:

Each journey with generated network routes has a committed manifest at
`content/route-sources/<journey-id>.json`. It maps segment IDs to named network
inputs and records provider, retrieval date, query/filter, bounds, snapping,
gap-welding, simplification, and reviewed-preserve exceptions. Build exactly
one journey with:

```sh
npm run routes:build -- --journey switzerland-italy-family-2026
```

The builder routes through the segment's endpoints and ordered `stops`/`via`
points, updates only IDs named by that journey's manifest, writes journey-specific geometry and builds shared
static output deterministically, and warns about disconnected or near-tied
network components. If an input is unavailable or routing fails, the last
reviewed geometry is retained. `--strict` treats any warning as a failed build
and leaves the output unchanged. Raw network exports remain in ignored
`build/route-inputs/`; commit the manifest, provenance, and reviewed result.

### Ferry routes

Use OpenStreetMap `route=ferry` ways/relations when they represent the actual
service. Confirm the ordered ports and inspect the full line over the basemap;
an endpoint-only chord can cross land even when both ports are correct. If the
network extract is disconnected or contains the wrong service, add reviewed
water control points and record the exception instead of silently accepting a
bad shortest path.

### Road, walking, and bicycle routes

Use a router with the matching profile: road/transit corridor for buses and
cars, pedestrian for walks, and bicycle for bike days. Record the service,
profile, retrieval date, waypoints, and any manual correction. Do not route a
bus using the generic straight-line fallback.

When the traveler has a GPX file, prefer it for bicycle/walking geometry. Atlas
Studio's **Traveler GPX track** importer now:

- read tracks and route points in their recorded order;
- convert them to `[lng, lat]` GeoJSON coordinates;
- remove invalid and immediately duplicated points;
- retain endpoints and meaningful turns while simplifying for the browser;
- report distance and any large gaps instead of joining them silently;
- keep the original GPX private unless the user explicitly approves it; and
- write reviewed static geometry plus source/provenance notes.

The loopback service rejects reversed tracks, endpoints that do not align
safely with the selected leg, and gaps above the review threshold. It reports
recorded distance from unsimplified points, simplifies each recorded section in
meters, and requires explicit acceptance before the saved route changes. Only
the reviewed `[lng, lat]` line and non-identifying private-source provenance are
saved; the uploaded filename and original GPX are not persisted.

GPX elevation can be retained for a future elevation profile, but it should not
be mixed into the two-dimensional map coordinate array.

## Mobile review

The shared day map keeps a persistent compact header with the Journey Atlas
link. Full-trip Replay has no entry action; the normal map retains arrival
playback. Below the map are the compact date/title, Day details
and Photos, plus the bottom event picker and previous/next arrows. The picker
shows All days/stops in overview and names the event after a deliberate
selection. It lists all days and the other journey-wide actions
(whole map, all photos, unlock and about). Its Day button also returns to the current map. Transport
and stop keys live in Day details; pinch/drag operate the uncluttered map.
Tap **All days** at the top of a focused day map to show the whole journey again.
Tap the bottom event picker to open the all-days/stops list. Mobile route
taps select the day without opening a tooltip; mobile travel cards also omit
tooltips. Desktop map routes retain inspection. In Travel details, desktop legs
are focusable rows: hover or keyboard focus highlights only that leg and greys
all other routes, including other legs of the same day. They do not click,
open a popup or move the camera. Leaving the row, moving focus away or Escape
restores the map; overlapping legs keep the highlighted route on top. Check
same-day leg transitions, keyboard focus, day changes and desktop/phone resizing
on the reference trip, a demo and a fresh draft. Mobile rows retain tap-to-map.
Desktop headers omit Sample journeys, the trip badge and About this atlas.

Photo and grid headers use Back to return one screen, including the presenting
grid. The [16 October fullscreen correction](PHOTO_WORKFLOW.md#fullscreen-controls-and-focal-zoom)
adds right-aligned mobile Comments with Share immediately to its left,
full-width city/day controls, top-right Close, single-tap
hiding/restoring of photo chrome and full-viewport focal zoom. These behaviors
are implemented; public delivery status remains in WIP. Double-tap zooms around the tapped point and
back out; pinch follows the moving midpoint and desktop zoom follows the pointer.
Pinch and drag remain immediate and interrupt an in-progress zoom. Reduced
motion uses immediate double-tap zoom. Pull up
on an unzoomed photo, tap Photo location, or drag its handle to reveal the map.
Pull down on the photo or panel heading to dismiss it. When zoomed, dragging
the photo pans it instead. Sideways swipes and grid round trips must not reopen
a closed location; a new deliberate upward drag must reopen it.
Location changes update the photo entry; grid/photo navigation uses separate
history entries. The fullscreen top-left control says Back, and Back/pull-down
return to the preceding screen (including the presenting grid). Preserve grid
scroll/selection and keep that grid mounted beneath the photo throughout
dismissal, without a map or thumbnail-reload flash. Preserve the presenting map/story/Places surface; browser
Back/Forward follows the same layers. Escape collapses location first, then goes
Back. See [the photo return contract](PHOTO_WORKFLOW.md#automated-publishing-after-review).
Check these flows on the reference trip, city-stay atlas, a demo and an
independently populated fresh draft, with the empty draft fallback as well.

## Editing and regeneration

Studio automatically captures edits in browser storage immediately and writes an
unpublished recovery snapshot to ignored `build/studio-drafts/` after a brief
pause. Reloading the same tab restores unfinished day/photo/route/plan edits,
including invalid or incomplete forms. Other tab drafts remain available under
**Recover local drafts**. This does not change content sources, local atlas
previews, or public output. **Save locally** validates and applies edits to the
content sources in one click; **Check changes** is optional and read-only.
**Preview atlas** opens the selected day’s story using the last explicitly saved content, including on phones. Day copy has separate title, optional short tagline, and full story fields. Short taglines appear in italics in the day list and journal, including on phones. Blank taglines omit the subtitle; the viewer no longer generates a “stayed here” line beneath the day title. Days without recorded travel omit the automatic “In one place” label from the journal, day list and map legend. Story paragraphs retain their line breaks. Travel details begins collapsed as one compact row; expand it to inspect every leg. Save and autosave
status are always visible. A failed Save retains the draft and exposes
**Download draft**. **Review / discard draft** compares each changed field with
the current saved files, including after a reload. Changes are grouped by day,
photo, route or trip, with a count, photo thumbnails and readable field names.
Saved values and your changes appear side by side; changed words are marked,
photo/day references use names, and full route coordinates expand on demand.
**Discard all draft edits**
returns Studio to the saved version and keeps an undo copy under **Recover local
drafts**. Neither review nor discard writes trip content. Studio retains the exact saved versions under ignored `build/studio-revisions/`, including across server restarts. Save combines independent draft and disk edits automatically. If both changed the same field, a dialog shows the saved value and your draft and requires a choice for that field. Choices are checked against the displayed disk revision; a further disk change triggers review again. Older drafts without a recoverable baseline also require choices before replacing differing fields. Cancelling keeps the draft, and failed builds roll back content writes. Automatic drafts include editor data,
not pending upload file bytes or unaccepted generated route proposals.

The local Atlas Studio is the review surface. The agent runs `npm run studio`,
opens `http://127.0.0.1:4173/studio/` for the user, and stops the server after
the editing session. The user should never need to run the command.

Studio writes durable `controlPoints` and the last explicitly accepted
`geometry` to `content/route-overrides.json`; the public site loads the generated
`dist/assets/content-overrides.js`. Moving an anchor does not replace the saved
geometry, except for endpoint edits: dragging the first/last marker or applying
endpoint coordinates updates only the corresponding terminal vertex of the
current detailed geometry. The adjoining line section changes; every other
coordinate stays exact. **Save locally** persists that edit without accepting a
network proposal or simplified manual guide. Undo/redo restores both anchors
and the complete geometry, including pre-existing overrides.
**Generate route** sends the anchors only to the loopback
Studio service, which uses the journey manifest's local mode network. Original,
saved, anchor-guide, and proposed lines stay separate until the editor accepts
the network result or deliberately chooses the manual guide as a fallback.
Missing, distant, disconnected, or ambiguous networks retain the reviewed
geometry. These overrides take precedence over base route geometry and survive
regeneration of `dist/assets/route-geometry.js`.

### Clean up an inferred route

1. Choose the leg in **Route drawing**. Studio checks its local routing data before enabling **Generate [mode] route**.
2. Select an unwanted numbered intermediate point and use **Delete point N**, or drag it to the intended road or stop. Keep meaningful destinations and turns, not every bend in the old inferred line.
3. Generate again and inspect the green proposal. Generation uses the current points; it does not save or publish a replacement.
4. Choose **Use proposed route**, then **Save locally**. Point edits invalidate earlier proposals, so an outdated result cannot be accepted.

`strategy: "preserve"` protects base geometry during unattended route builds;
it does not prohibit a deliberate Studio proposal from a configured network.
Existing geometry is retained until explicit acceptance. **Restore original
route** removes all local edits for the selected leg (including endpoints); it
is not the point-cleanup workflow. **Smooth anchor guide** only rounds manual
lines and does not follow roads.

If routing data is missing, Studio disables generation and explains what the
agent must prepare. The agent retrieves or reuses a mode-appropriate local
extract, records its provenance and bounds, maps it in the journey manifest,
and verifies a proposal from the current points. Reselect the leg to refresh
readiness. New trips and demos use this same process; no per-trip code change
or copied family route is needed. The current service reconstructs historical
routes on an undirected local graph; it is not a live navigation service.

Studio day-copy edits live in `content/day-overrides.json`. Studio can switch
between journey IDs, while override keys remain stable day, route, and photo IDs.

The local proposal service supports rail, ferry, road, walking, and bicycle
network extracts declared through `modeNetworks`; it does not send precise
anchors to an external routing service. Gondolas remain manual. A route rebuild
must never overwrite user anchors.

## Photos

Keep original photos and generated binaries out of Git. Follow
`PHOTO_WORKFLOW.md` for metadata-preserving intake, derivative generation,
location review, private Cloudflare R2 publishing, and Studio annotation.
Derivatives use immutable content-hash paths. The old public GitHub Release
publisher is retired. Captions, notes and place labels remain blank unless
traveler-supplied; alt text, filenames and nearby venues are not copy fallbacks.
Review both bulk import and Studio uploads against the same rules. Preserve
actual capture timestamps, album order, pins, frames, cover and authored edits.

## Agent-owned implementation flow

For each new journey, the agent should:

1. Follow `AGENTS.md`'s reading order and the target trip's intake/provenance.
   Read the route/photo/Places workflow before work in that area. Historical
   handoffs are evidence only; current owner decisions govern the experience.
2. Turn the intake into stable places, ordered segments, and calendar days or
   city stays as requested. Keep unknown dates/locations explicit.
3. Research and cite routes; generate or import mode-correct geometry.
4. Launch Atlas Studio for any user review that benefits from the map or photo
   interface, then save the resulting overrides.
5. Build all generated assets and keep source data separate from outputs.
6. Complete the inheritance checklist below and the affected owner-decision
   checks on the target atlas. Shared changes also need the reference, a demo
   and a fresh empty-then-populated draft using independent fixture content.
7. Review the Git diff for private originals, sensitive metadata, generated
   binaries, or unintended changes.
8. Complete the [live-documentation check](docs/OWNER_DECISIONS.md#record-the-next-correction-before-closing-the-task)
   before publishing. Capture corrections throughout intake/review, including
   later follow-ups, in trip provenance or the shared owner decision as scoped.
   Update the applicable current workflow and feature inventory; reconcile
   conflicting entry points. Update WIP/TODO for changed status and CHANGELOG
   for the change. Docs and implementation belong in the same delivery.
9. Fetch/integrate remote main, reread affected guidance changed by concurrent
   work, run `npm test` and `npm run build`, commit source, current docs and
   regenerated output, push, verify GitHub Pages and a fresh public URL.
   Record the observed delivery result without claiming unfinished work is live.

## New-atlas inheritance checklist

Record observed results and any unavailable checks in the trip's intake/delivery
notes. Apply relevant checks to the actual new atlas even for content-only work.
For shared implementation changes, also exercise Switzerland–Italy, a demo and
a fresh draft, first empty and then populated with independent synthetic data.
Use local labelled fixtures when real media is unavailable; never publish them.

- [ ] **Decisions:** Identify the applicable owner-decision IDs and any explicit
  trip-specific exceptions. Carry forward the latest choices, including removal
  decisions; no copied family itinerary, prose, photos or frames.
- [ ] **Event/content model:** Use the requested daily or city-stay model, stable
  IDs, actual dates/time zone and ordered legs. Check transfer dates and TBD
  stops when present. Empty stories/taglines/media remain valid and free of filler.
- [ ] **Routes:** Inspect the rendered geometry, including overrides, at close
  zoom for every supplied leg. Network reconstruction and booking certainty are
  separately described. Reviewed anchors survive regeneration; guides are not
  passed off as completed routes. Unknown destinations have no invented pins.
- [ ] **Photo intake:** Account for all supplied files; preserve actual timestamps
  and reviewed pins, leave missing GPS unset. Blank captions/notes/place labels
  stay blank through import, save and public rendering; preserve authored text.
  Check album order and first-photo entry, with cover chosen separately.
- [ ] **Photo/Places interaction:** Test map bubble → existing sidebar → image
  click/fullscreen → close, album entry and a day switch. On desktop, navigate
  beyond the clicked cluster through the rest of the city and the next city;
  check event jumps, explicit Places scope and Comments/Back selection. Try portrait and
  landscape images, an unlocated image and a blank-caption image. Layout and
  map thumbnails remain stable. Nearby but unlinked photos get no venue label
  or About button; saved links work. No curated places means no viewer Places
  button, while Studio still supports adding the first one.
- [ ] **Phone/map/motion:** Check desktop and 390 px phone; use 320 px/landscape
  for changed overlays/gestures. Verify visible map context, labels/mode key,
  day/stop list selection, event grid → continuous camera roll, cross-event
  photo swipes/event jumps, same-event map zoom preservation on close,
  location close/swipe, Back/Forward and reduced motion. Full-trip Replay stays
  disabled; arrival/city framing uses this trip's content.
- [ ] **Loading/save:** Check cold and cached photo loads without flashes or
  unnecessary refetches; retry without losing selection/text. For editor changes,
  check save → preview → reload recovery, readable diff and conflict handling.
- [ ] **Delivery:** Verify protected derivatives and eligible IDs before site
  publication; run tests/build, review the diff, integrate remote main and verify
  Pages plus fresh public content. Record route/media limitations and remaining
  user inputs. A local preview, uploaded file or green build alone is not live.

## Definition of done for a new trip

- The root atlas links to a stable trip-detail URL.
- Daily trips include every calendar day, including rest days; city trips use
  contiguous confirmed stays and explicitly undated TBD entries where needed.
- Legs are ordered correctly and use visually distinct mode styling.
- Detailed lines follow the intended physical network at close zoom.
- Day markers and routes do not obscure essential place labels.
- Supplied GPX tracks or manual anchors survive regeneration.
- Photos are responsive, progressively loaded, day-linked, and privacy-reviewed.
- Desktop/mobile and deployed-page checks pass without browser errors.
- All sources, limitations, and remaining review items are in Markdown.
- Applicable inheritance checks above have observed results, and reusable
  corrections and scoped trip refinements are in their current records. The
  live-documentation check includes all follow-ups, not only the initial brief.

## Travelers taking different routes

Use optional `travelers: [{ id, name }]` and `routeGroups: [{ id, label,
travelerIds }]` in the journey source. A traveler belongs to one named group;
there is no nine-person limit. Assign a leg to one or more groups with
`segment.groupIds`; omit the field for a leg everyone shares. Keep each day's
`segmentIds` in each group's travel order, including shared legs only once.
The validator checks connected, ordered legs within each group. This supports
stable groups that split and rejoin; changing a person's group during a trip
is not modeled yet.

A day may use `groupPlaces: { "group-id": "place-id" }` for different overnight
places, including rest days. A `meetup: { dayId, placeId, label }` announces the
shared arrival; each group's last leg on that day (or overnight place on a
rest day) must end there. Omit all of these fields for a single-party trip.
No existing trip needs migration or a feature flag.

The group selector shows the roster and meetup and projects the map, ordered
legs, photos and day videos from the original data. Shared legs/media
remain visible in every group. Unfiltered distance totals mean all routes
combined, not distance traveled by each person. Transport colors still indicate
transport mode; cards identify the route group in text.

Day details also show every group's members, route endpoints, transport modes,
leg count and overnight place. The meetup day names the shared arrival. These
cards remain available while one group is selected, so the other travelers'
plans stay visible; **Show this route** selects its map/legs/media. Rest days
show where each group stays. These details derive from the same itinerary and
roster, with no duplicate editorial fields.

Studio **Trip → Overview → Travelers & route groups** adds, renames and removes
travelers/groups and assigns each traveler to one group. Create the groups,
then use **Days & ordered travel legs** to choose which groups took each leg
and set group overnight places. No groups checked means everyone shares the
leg. **Photo route groups** assigns existing photos through the same rule;
**Shared meetup** edits the day, place and description. Membership is stable
throughout the trip. Referenced groups must be reassigned before removal, so
removing a group cannot silently turn a group-specific photo or leg into a shared one.

Choose **Check changes**, fix any roster/route/arrival errors, and **Save trip
plan locally**. Preview atlas then opens the saved data through the shared
viewer. The validated JSON/planner API remains available to the agent. Photo
assignments change only `groupIds` in their original inline/reviewed/upload
manifest; photo files, metadata, IDs and reviewed route geometry stay intact.
The planner's `photoGroups` request field is an operation on existing photos,
not a new field stored in journey content. Checks never write files. Saves
require matching journey and editorial-state revisions, back up changed
sources, and reject stale checks made before later form edits.
Run the normal build/tests and inspect every group's arrival before publishing.
`demo.html?journey=nine-to-como#day=nine-to-como-d1` opens the fictional
nine-person example. `journey` selects a sample; optional `group` preserves a
route selection in a shared link. No per-trip page or application is copied.

## Day videos

Studio **Media → Videos** adds, edits, reorders and removes hosted
clips. Fill in the title, public MP4/WebM link, day and optional opening-frame
image/caption. **Preview video** opens the shared native player and fills an
empty duration from the clip's metadata; duration can also be entered manually.
Use the group checkboxes to scope a clip. **Credit and publication** records
attribution, confirms the link is intended for public viewing, hides a clip,
marks sample footage, or keeps it local until a later published build. A local
preview flag is not private video storage. Check changes and save locally to
include the clip in Preview atlas; publication still uses the normal deployment
workflow. **Add a private video** accepts MOV/MP4/WebM clips up to five minutes
and 250 MB, with an explicit day and title. Processing preserves the original
privately and prepares a bounded MP4 and WebP poster. Imported clips remain local
until the reviewed video publishing workflow in `PHOTO_WORKFLOW.md` succeeds.

An optional journey `videos` list adds videos alongside photos in day previews,
albums, the phone grid and the existing full-screen photo viewer. There is no
separate video dialog. Each item has a stable `id` unique across photos and
videos in all journeys,
`dayId`, `title`, `caption`, an HTTPS `src`, `mimeType` (`video/mp4` or
`video/webm`), positive `durationSeconds`, and explicit `visibility: "public"`.
Optional `poster` and `creditUrl` use HTTPS; `credit` supplies attribution text.
Optional `groupIds` use the same audience rule as legs/photos. `hidden: true`
and `assetStatus: "local"` entries are omitted from public bundles. Omitted
videos preserve the ordinary photo-only experience. A day containing only
video still has a working gallery. Existing photo order and day assignments
are preserved. A clip's optional `takenAt` records a reviewed camera-local
`YYYY-MM-DD · HH:mm` timestamp, with optional `:ss`; invalid dates/times fail
validation. Native bulk imports must
pass the reviewed value as `takenAt` to `importStudioVideo` (or the matching
`/api/videos/import` parameter); a timestamp-looking title does not supply it.
The publisher's review plan reports `datedVideos` and `undatedVideoIds` so a
missing field is visible before upload. Verify positions in the actual newly
populated albums, including clips before the first and between the last stills.
This carries the owner's repeated **1 January 2027** chronology correction
forward to intake, not only the sorter. Interleave dated clips against the
longest chronological sequence of dated stills inside that event's calendar range. Ignore out-of-place stills
as ordering anchors without moving them. A timestamped clip before/after the
available anchors goes before/after that sequence. Older still labels such as
`16 Aug · 11:00` resolve their missing year only from the owning event's calendar
range; labels outside that range remain ignored without rewriting photo data.
Undated clips retain their
stable tail order, and an explicit existing media position wins. Do not infer
capture time from a title, filename, export date or host time zone. Omitted
timestamps preserve legacy source order. This **2 November 2026** correction
supersedes appending every clip after stills. Full-trip Replay stays disabled.

Use a reviewed MP4 (H.264/AAC is the intended intake format), a poster, and a
useful caption/transcript where needed. Thumbnail tiles show the opening frame,
a play badge and duration. A supplied poster avoids loading video for thumbnails.
Without one, the browser requests metadata/an opening frame from a public clip,
then releases its source and caches the result for the journal, filmstrip and
player. Extraction is serialized and the cache is bounded. The video host must
permit cross-origin frame extraction; supply a reviewed HTTPS poster when it
does not. A thumbnail failure leaves the video playable with a fallback label.

Playback starts with a simple opaque circular play icon (64 px), with the
accessible name “Play video” and normal keyboard activation/focus. No visible
text pill; it hides while playing. This later **3 November 2026** owner correction
applies to the shared template/styles, including demos and fresh drafts.
Playback uses native play/pause/seek/volume/
fullscreen controls, `playsinline` and `preload="none"`. Opening a video does not
autoplay. Captions sit outside the player controls. Switching to a photo,
changing groups/trips or closing the viewer releases the source; opening the
phone grid or backgrounding pauses it. Failures offer retry. The video picture
shares horizontal gallery swipes, pull-down return, pull-up Location and a tap
to hide/restore chrome. The lower 56 px of a video with controls visible belongs
to native playback/seeking, and a native fullscreen player keeps its own input.
Buttons never start gallery gestures; cancellation snaps back without changing
selection. A second finger cancels a video navigation gesture; photo pinch/zoom
keeps its existing behavior. This 3 November 2026 correction supersedes excluding
the entire video from gallery gestures.

Short phone landscape uses one compact control row at each safe edge; the
redundant next-event banner is hidden while event jumps remain in the header.
Tapping to hide chrome removes the video insets and playback buttons, fitting
the complete clip to the whole viewport. Restoring chrome fits it between the
controls again. No crop/stretch, autoplay or change to source/detail/access is
introduced. Video and adjacent still previews follow the swipe together.

Private entries instead require `visibility: "private"`, `protected: true`,
`mimeType: "video/mp4"`, and explicit `assetStatus: "local" | "published"`. Their
`src` is `/private-videos/assets/v1/<sha256>.mp4`; `poster` uses the existing
`/private-photos/assets/v1/<sha256>.webp` namespace. Intake records `width`,
`height`, `durationSeconds`, `bytes`, `posterBytes`, and a source hash. Original
filenames and camera metadata stay in ignored local storage; source hashes are
omitted from public bundles. Studio can change editorial fields, order, day and
groups, but cannot forge derivative paths or publication status through plan saves.

For public clips only, optional `transcript` is plain supplied text (at most 20,000 characters), shown
in the native viewer and editable in Studio. Optional `captions` are up to 500
ordered, non-overlapping `{start, end, text}` cues in seconds within the clip;
`captionLanguage` optionally supplies a language tag. The viewer creates a native
WebVTT track from this text. Nothing invents or automatically transcribes speech.
Timed cue authoring is currently source/agent operated. Private clips reject speech
transcripts/timed captions until protected text delivery is implemented; titles
and brief editorial notes remain public like other journey stories. Hosted samples
are unchanged.
Never place a private original URL in journey JSON. Per-day group membership and
Live Photos pairing remain follow-ups; video intake itself is implemented.


## Audit fixes — 12 September 2026

New same-place and multi-leg round trips can omit the optional day destination;
the viewer labels them using known endpoints. Empty destinations use a neutral
world view with a no-location message, never a previous day's framing. Maps
share loading, failure and Retry feedback. MapLibre 5.24.0 is bundled locally
with its license so external script delivery cannot stall the journal.

In Studio, remove an unused newly added place with **Remove new place**. A
place used by a leg, destination, group overnight or meetup must be unassigned
first. Existing places retain their current lifecycle. Route acceptance,
smoothing and **Restore original** enter Undo/Redo history with complete
geometry. A blank optional Replay sentence is saved as an empty string.
Replay's retired Photograph picker and the retired daily lead-photo control
are removed; legacy values remain readable, and moving a legacy photo does
not invalidate a map-only chapter.

Album, About and photo presentation participate in browser Back and
Forward. Empty-media album days open their story. These history entries do
not change the URL or restore the last selection on reload: the owner excluded
that audit item. The proposed new features require a local demo and owner
review before implementation on the live site. Studio draft recovery and save
conflict handling were subsequently authorized and delivered; visitor reload
behavior remains excluded. See [WIP.md](WIP.md) for current proposal status,
checkpoint branches and the local day-experience review workflow.


## Places, meals and group memories

The viewer shows its desktop and phone Places buttons only when the trip has
at least one curated place. Studio's Places editor stays available to add the
first place; an empty day or search result does not hide the viewer buttons.

Use **Studio → Places** to add/edit/remove points in the journey's optional
`pointsOfInterest` array, or ask the agent for researched content; supply a place name or Maps link, day(s), visited/saved
status and the group's actual ratings and notes. Never invent a visit or import
Google's ratings as our group's opinions. The agent researches source links,
reviews coordinates and attribution, proposes image candidates, and imports
approved derivatives. Google Maps is an optional outbound reference; there is
no Maps API or automatic photo scraper. Prefer our own, permission-backed or
licensed imagery for stored copies. Reviewed Cloudflare derivatives are the
default after the owner's 11 November 2026 storage correction; follow
[durable venue-image intake](docs/PLACES_AND_COMMENTS.md#durable-venue-image-intake).
Use `cached` with original image URL/date for owner-requested source copies
without claiming reuse rights. Existing source-hosted references use `linked`;
neither category asserts ownership or a license. Check every selected photo and
exact branch; never bypass a refusing host or publish an unverified storage URL.

These annotations do not alter route nodes or saved chapter data. Their content and reviews
are public; private original images do not belong in journey JSON. Record an
image's source, credit and permission basis, with a license URL where applicable.
The validated schema and reusable intake prompt are in [PLACES_AND_COMMENTS.md](docs/PLACES_AND_COMMENTS.md).

For a shared Maps list, match the exact saved branch and its coordinates to the
journey's city stays, including TBD stays; passing through a city does not create
a stay. Record the selection boundary and omitted detours in the trip's intake
document. Keep the source list and individual Maps links, add factual venue
sources where available, and default imported suggestions to `status: "saved"`.
List membership alone does not establish a visit, a group rating or permission
to reuse photographs. Heading East's [list intake](docs/HEADING_EAST.md#saved-places--10-october-2026)
demonstrates this using the existing Places fields.
The Places editor includes name, category, description, memory, visit status,
known coordinates/accuracy, assigned days, fact sources, credited venue images,
owner-authored group reviews and ordered trip-photo links. New unfinished places
remain in draft recovery; Save requires a real known coordinate and source, with
no invented `[0,0]` pin. Remove offers Undo; normal Review/Discard and three-way
Save conflicts also cover these records. A calendar cannot drop an assigned day
until its Places references are updated. Ordinary photo/itinerary saves preserve
these fields and split photo-manifest layouts. Validate/build, check the
map at desktop/phone sizes, then follow the normal publishing workflow.

Use `demo.html?journey=alpine-crossing&experience=places` for the group review
preview or `experience=comments` for the display-name/password/photo-comment
preview. The sample password is `demo`. Preview reviews/comments stay in this
browser; they are not authored trip data and do not synchronize to other
visitors. Real shared comments use the existing deployed Worker/D1 service.

The place-card presentation follows a Maps-style list → detail →
Overview/Reviews/Photos flow. The photo list tiles, star breakdown, quick actions
and expandable mobile sheet all read the same `pointsOfInterest` records;
no Google service integration is required. Ratings may omit written text. Each
photo’s source and credit remain visible in the gallery. Group review edits in the
`experience` preview remain browser-local.

The polished preview retains searches, filter state and per-place/per-photo drafts.
Check rating-only reviews, edit/delete/Undo, full-screen gallery attribution,
name changes and browser Back/Forward as part of UX validation. Use the desktop,
phone and short-screen matrix in `docs/PLACES_UX_REVIEW_2026-09-20.md`. A reset
requires confirmation and affects only browser-local edits for this journey.

## Initial route-link intake example

[Florence–Genoa](docs/FLORENCE_GENOA.md) records an initial seven-day plan when
traveler route shares are unavailable. Keep the latest table as the active
itinerary, retain superseded facts in provenance, and mark every unreviewed
leg `geometryStatus: "provisional"`. Never present endpoint guides as imported
tracks. Use the existing roster/group assignments for separate arrivals and
omit `groupIds` on shared cycling days. Missing origins stay in notes until
known; dates follow the confirmed intake, with any inferred year documented.

## TBD stops and legs

Set optional day/stop `planningStatus: "tbd"` for a planned, unconfirmed event.
All of that event's incoming legs inherit its status in the shared viewer.
`"confirmed"` or an absent field keeps the existing presentation. This records
itinerary confidence independently of `geometryStatus`: a TBD leg can and should
have detailed, reviewed network geometry.

Undated TBD entries omit both machine date fields, use `date: "TBD"`, and follow
the dated itinerary. They retain ordinary stable IDs and consecutive numbers.
The trip's `startDate`/`endDate` cover only its dated portion; describe the onward
uncertainty in `dates`. Dated TBD entries are also supported, with the usual
calendar continuity rules. Never invent stay dates to satisfy a calendar check.

The viewer keeps badges, dotted mode-colored routes and explicit dates-to-decide
copy. All events start visible. Shared **Past**, **Future locked in**, and
**Future TBD** checkboxes replace Show TBD stops, with the same selection in the
Days/Stops list and the full-trip map's **Filter days/stops** menu on desktop and
phone. The controls appear when more than one group is populated; unavailable
groups and the last visible populated group are disabled. Keep all three toggles
in one horizontal row, including at 320px, with 44px-high label targets. Visible
labels are Past / Locked in / TBD; accessible labels retain Future, and the
Past/today explanation is an accessible description and hover hint rather than
another visible paragraph (owner follow-up, 11 October 2026).

Classification uses the current calendar date in `journey.timeZone` (UTC when
absent). Past includes today and city stays whose arrival has already occurred;
this never asserts a visit. Later dated events without `planningStatus: "tbd"`
are Future locked in. Upcoming or undated TBD events are Future TBD. Legacy
undated confirmed content follows the trip's planned/past status without
inventing dates. Labels explicitly explain the inclusion of ongoing stays.

Filtering projects the map, day navigation, Places assignments and albums
together without changing sources or renumbering events. Retain a visible active
stop; otherwise move to the next visible stop, or the last visible stop if none
follows. Clear old map popups and selections first. Return the map to the filtered
trip overview, fit only its geography, and restore authored overview bounds when
all groups return. Incoming legs remain complete, including their origin in an
excluded stay. Navigation ends use visible indices while labels retain original
numbers. Visibility is session state and resets on reload or changing trips.
The [Heading East request](docs/HEADING_EAST.md#day-visibility-filters--11-october-2026)
provides the scope and actual city-stay acceptance case.

Studio's Trip plan has **+ TBD stop**, a planning-status selector and **Dates
TBD**. Add places/legs normally. Keep undated entries after the dated itinerary;
Save validates the boundary. To confirm one, supply its arrival/departure dates,
close the preceding stay, extend the trip range as needed, and set Confirmed.
Calendar shifts leave undated TBD entries undated. Photo date matching never
assigns an image automatically to an undated entry; manual assignment remains
available. Route research and generated geometry follow the normal workflow.

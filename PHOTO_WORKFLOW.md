# iPhone photo workflow

Read [AGENTS.md](AGENTS.md), [OWNER_DECISIONS.md](docs/OWNER_DECISIONS.md) and
[PRINCIPLES.md](PRINCIPLES.md) before any photo intake or editing. The same
blank-copy, preserved-edit, reviewed-location and private-publication rules
apply to bulk imports, Studio uploads, manual manifests and every new atlas.
The [inheritance checklist](JOURNEY_WORKFLOW.md#new-atlas-inheritance-checklist)
includes visible-copy and sidebar checks after content is populated.

The atlas can use an iPhone photo's capture time and GPS position to associate
it with a day and show its location in the photo viewer. Day maps show sparse thumbnail bubbles alongside curated Places pins. Selecting
a bubble keeps its photo group and current photo stable while panning or zooming.
Stationary refreshes retain the bubble and its thumbnail load. A group can anchor
to another visible member if its first photo is offscreen or crowded by a place
pin, without reordering the album. Groups fully outside the view or without room
remain available in the album. Preserve the original metadata during
transfer, then publish separate optimized derivatives.

Venue pictures are separate public media, not protected traveler photographs.
The 11 November 2026 owner direction stores reviewed copies in Cloudflare so
expiring source links cannot blank the cards. Follow the
[durable venue-image intake](docs/PLACES_AND_COMMENTS.md#durable-venue-image-intake)
for source review, truthful provenance, optimized derivatives and verified public
delivery. Never make the private photo bucket public or reuse family derivatives
as venue images.

## Album appearance

The shared video viewer also inherits picture swipes, chrome taps and pull
navigation, with native playback/seeking kept in its control strip. Short
landscape uses compact chrome and hiding it gives the clip the full viewport.
Its central play control is an opaque circular icon, without visible text, with
an accessible “Play video” name, keyboard focus and a minimum 44 px target.
The [mixed-media contract](JOURNEY_WORKFLOW.md#day-videos) owns
the 3 November 2026 correction and its input boundaries; verify paused and
playing photo ↔ video ↔ video navigation without changing photo zoom or access.

The **All photos** day/stop chooser shares the day photo roll's near-black
canvas, compact sans-serif heading, white titles and muted metadata. Use square
photo covers directly on that canvas, with a sticky heading and solid Close
control; phones use the full viewport and two columns. Preserve dates, counts,
album order, empty-event story entry, protected loading and existing history.
This is the owner's 17 October 2026 styling correction; it applies to every atlas.
Verify real private photos in Codex's internal browser using the existing
remembered session, as explicitly authorized by the owner; do not use the
owner's personal browser for these checks.

## Reader performance

The reader performance pass retains the reviewed full-photo reveal timings.
Ordering/lookups are cached by immutable journey projection; changing group or
planning filters rebuilds the index. The retained grid compares media references
and indices, updates only changed selection controls, and keeps decoded image
nodes. Catalog covers select an existing derivative from the rendered crop box
and DPR; fullscreen continues to request the full derivative. Numeric performance
comparisons must separate these runtime/load changes from the concurrent AVIF
migration and preserve authorization and WebP fallback.

Phone Location changes the fitted stage at animation endpoints and moves the
full photo/blur/video frame and sheet with transforms during the existing 220 ms
transition. Pointer moves coalesce into one frame; interruption resumes from the
visible position. Map setup waits until the sheet can paint and is canceled if
it closes first. Unchanged reopening retains the explored camera and avoids a
canvas resize; an interrupted automatic move remains eligible to finish. Check
rapid reversal, canceled drags, orientation changes, zoom and reduced motion.

Desktop Close releases its zoom transform, so reopening the same photo restores
the fitted image (verified at 2.5× → 1×). Compare ownership with the transform
stored by the browser after CSSOM normalization, while preserving a later mobile
transform. This fixes reset correctness; it is not an animation-speed result.

## Crop and rotation in Studio

Owner request, 20 October 2026: build basic crop and degree-based rotation into
the photo editor. Choose **Media → Photos → Crop & rotate**. Drag the frame or
its corners, choose Freeform, 1:1, 4:3, 3:2, 16:9, 4:5, 2:3 or 9:16, and enter
an exact angle (−180° to 180°, including decimals). The slider and 90° buttons
use the same angle. Rotation trims empty corners; quarter turns retain the
whole image. Arrow keys move the focused crop; **Precise crop** provides percent
position/size fields. **Reset crop & angle** starts over in the editor;
**Restore original** removes the adjustment. **Apply to photo**, then **Save
locally**, uses the ordinary revision/conflict/save flow. Publishing is separate.

Every input updates the existing recoverable draft. Closing retains unfinished
work; Save reopens an unfinished adjustment rather than silently dropping it.
Failed processing keeps the recipe and offers retry. The image adjustment is
one conflict unit, so concurrent crop/rotation/assets cannot silently combine.
Captions, pins, album order, photo IDs, intake manifests and originals stay intact.

`imageEdit` overrides store rotation, a normalized crop within the safe rotated
frame, the unedited source URL, and matching private WebP/blur descriptors. The
server reads only managed local derivatives or the bundled sample photographs;
it never accepts arbitrary paths or fetch URLs. It uses the original AVIF when
available, otherwise the unedited full WebP, and regenerates thumbnail/preview/
full WebP sizes without upscaling or retaining camera metadata. Reopening always
starts from that same unedited source. A missing local source is a visible error.
Edited photos currently use WebP at the normal maximum 3200-pixel long edge;
the unedited AVIF is retained but never overlaid on a cropped/rotated photo.

`photos:publish` includes pending adjusted derivatives with its existing private
checksum/MIME verifier. Until verification, public output retains the previous
published crop (or the original for a first edit); draft recipes/local asset URLs
never enter a public bundle. Publication rereads sources/edits before marking
assets published and preserves independently changed copy. Old immutable assets
remain for recovery. Deploy a changed generated photo-share index through the
existing Worker workflow before Pages, so signed previews use the same verified
crop; access policy is unchanged. **Restore original** deliberately returns to
the source on the next deployment. Check exact-angle pixels, presets, pointer/keyboard editing,
reload, local Save, publication failure/races and original reset on reference,
sample and independently populated draft photos.

## Upload and delete in Studio

Open **Photos → Upload photos**, leave **Automatically match capture dates**
selected, and choose multiple JPEG, PNG, WebP or HEIC files in one batch. Choose
**Add photos locally**. Each photo is assigned to its own journey day using its
capture date and the journey time zone, following the camera clock rule below.
The file picker shows the selected count and names. A batch spanning days opens
the **All days** grid so every successful import is available.

Photos with missing, invalid, or out-of-trip dates stay in an individual day
review list. Choose a day beside each file and click **Add this photo**; the
file stays available in the tab without selecting it again. Finish these choices
before closing the tab. You can also choose an explicit day for an entire batch
when camera dates are wrong; a message explains any date mismatch.

Each file can be up to 50 MB. Processing happens one photo at a time with per-file
results; a failed file does not undo successful imports. Repeating identical
uploaded bytes returns the existing photo and preserves its day and edits.

The importer automatically rotates the image, makes the source-supported
thumbnail (up to 480 px wide), preview (up to 1280 px wide) and full (up to 3200 px longest-edge) WebPs without enlarging small images, and creates
a tiny blurred preview. It also prepares an original-resolution AVIF for the
full viewer (quality 65, effort 5, 8-bit sRGB, 4:4:4; no enlargement). If that
optional encode fails or exceeds the 16 MiB delivery limit, the WebP import
succeeds with a warning and remains publishable. It strips private metadata
from every derivative. Untouched originals,
camera timestamps, and candidate GPS stay under ignored
`photos/studio-uploads/<journey-id>/`. GPS is never turned into a public pin
without a manual location edit. HEIC uses macOS ImageIO to decode the full
source before resizing; other still formats use Sharp. Video and animated/multipage images are rejected.

**Your caption** and **Your notes** start blank. They are optional and contain
only the traveler's words. Place labels are optional traveler-written text too;
do not generate photo names, scene descriptions, city/GPS labels, or substitute
alt text or filenames into visible copy. Blank captions remain blank in both the
selected-photo card and full viewer. An unlabeled card uses the capture date/time
as its heading unless it has an owner-saved Place link. Keep capture timestamps,
reviewed pins and source filenames for identification in Studio. Resizing,
metadata extraction, asset upload, and manifest
updates are deterministic code tasks; no LLM or API key is needed. Accessibility
alt text is a separate field; new uploads use a neutral day-based label.

**Photos from** counts exactly the photos shown in the current Studio grid:
all non-trashed photos are included. The separate Hide from atlas feature was
removed at the owner's request on 14 September 2026; legacy `hidden` photo flags
are ignored throughout Studio, publication and the atlas. Deleted photos remain
in Trash and appear in Studio only with **Show trash** enabled.

Select a photo and choose **Move photo to trash**, then **Save locally**. It is
removed from the local preview, and from the live atlas after deployment. Use
**Show trash → Restore photo from trash → Save locally** to recover it. Trashing
preserves day order, pins, captions, and other metadata, and the cover
photo falls back to another visible photo. There is no separate Hide checkbox.
Trash is recoverable album deletion: originals and already-hosted private R2
objects remain. Permanent erasure requires checking every journey reference,
removing the exact unreferenced objects, and verifying their authenticated URLs.
The historical public Releases were retired during cutover;
see [PHOTO_AUTH_HANDOFF.md](PHOTO_AUTH_HANDOFF.md).

Uploads are saved immediately in an append-only intake manifest separate from
bulk imports: `content/photo-manifests/<journey-id>-uploads.json` for published
trips, or ignored `build/draft-assets/<journey-id>/uploads.json` for drafts.
Do not run a full camera reimport to add or delete a photo. Pending uploads have
`assetStatus: "local"`: Studio can review them, but production builds exclude
them until asset publishing succeeds. This prevents broken live photo links.

For another camera-folder batch, compare original SHA-256 hashes against both
the base and upload manifests before calling the incremental importer. An exact
repeat keeps its existing photo ID, day, edits and location. When duplicates are
explicitly flagged, also compare decoded images for metadata-only or differently
encoded repeated exports; visually verify matches before excluding one. Nearby
capture times or similar scenes alone do not establish a duplicate. Keep originals
private and intact; deduplication skips repeat imports rather than erasing files.
Record every supplied file as imported, already present, or held for a stated
reason. Give the owner
a filename/date list of new photos without GPS; leave their pins unset. Dates
outside the itinerary require an owner-selected album while retaining the real
capture date. No full reimport is needed.

Respect trip-specific ordering corrections when merging batches. Heading East
uses [chronological city albums](docs/HEADING_EAST.md#chronological-city-albums--12-october-2026)
across both manifests, saved through day `photoOrder` overrides. Preserve its
reviewed city assignments and use actual capture times; other trips retain
their existing editorial order.

For manual announcements after publishing, [update checkpoints](docs/UPDATE_ANNOUNCEMENTS.md)
count stable newly visible photo IDs by their saved city/day destination. Photo
edits, moves, reordering and restoring an already acknowledged photo do not
count as additions. Preparing or copying a message never advances the checkpoint.

## Batch editing in Studio

Choose **Media → Photos → Select multiple** for a contact sheet. Search filenames,
capture dates, captions, notes or locations, and use **Photos from** or
**Show trash** to narrow the view. **Select all shown** changes only the visible
selection. Changing filters keeps already-selected photos; the selection count
explicitly reports photos outside the current filter, with **Show selected** to inspect them. The contact sheet comes first; batch actions stay in the bottom action bar. **Clear selection** starts
over. Batch actions apply to every selected photo, including those outside the
filter. **Done selecting** returns to individual photo and map editing.

- **Assign to a day / stop** appends moved photos after the destination album's
  existing photos. It retains each source album's order, regardless of click
  order. Photos already assigned to that destination keep their place.
- **Move to start of each album** puts selected photos first within each of their
  current albums, preserving the relative order of selected and unselected photos.
  Restore trashed photos before reordering them.
- **Move to trash / Restore from trash** is the same recoverable deletion as the
  individual editor. It keeps original files, captions, map pins and album order.
  Legacy `hidden` flags stay untouched and ignored; batch editing does not restore
  the retired Hide feature.

Each operation validates the complete selection before changing any draft field.
**Undo batch** reverses the latest batch in this tab while preserving unrelated
later edits. If an affected field changed again, Undo refuses the whole reversal
and points to **Review / discard draft**. Undo is available until reload or a
journey switch; it is not a separate saved history. Reload still recovers batch
changes through Studio's normal browser/disk draft autosave, and saved edits use
the existing revision/conflict review. Switching journeys clears the selection.

Use **Save locally** to apply the edited draft to the sources, then preview and
publish through the normal agent workflow. Batch edits change overrides only;
intake manifests, originals and publication status remain intact.

## Automated publishing after review

The agent owns these commands; the user does not need a terminal. After the
traveler reviews the selected photos and saves any day, location, visibility,
or caption changes in Studio:

1. Preview the pending assets:
   `npm run photos:publish -- --journey <journey-id>`.
2. Publish the reviewed visible uploads:
   `npm run photos:publish -- --journey <journey-id> --publish`.
3. Run `npm test` and `npm run build`, inspect the source/generated diff, commit
   the changes, and push through the existing Pages workflow.
4. Wait for Pages, then open a fresh public journey and verify day assignment,
   photo viewer, and any deleted-photo absence. Record the deployment receipt.

On phones, Photos and View photos open the selected event’s grid. Selecting a
thumbnail opens that photograph in the journey camera roll, preserving event and
album order. Image swipes and clear previous/next photo arrows continue across
city/day boundaries; the distinct event bar supports city/day jumps, skipping
events without media. Its sideways swipe jumps events without competing with
image swipe/pinch. Explicitly selected Places collections retain their own scope.
The grid shows the current event (or that explicit collection). The top-left
photo and grid control says **Back**, with no destination name. Back and
pull-to-dismiss return one screen: a photo opened from a grid returns to that
grid with its scroll/selection, then Back returns to the grid’s presenting
screen. Keep that source grid mounted behind the fullscreen photo, with the
same thumbnail nodes, selection and scroll, even while foreground browsing
crosses days. Fade the photo background over this grid; never reveal the map or
a blank frame before the grid appears. Reuse the existing protected-image
bindings instead of cloning image pixels. Direct photo entry returns to its
presenting map/story/Places surface.
The All photos overview also retains its existing event tiles and scroll when
returning from a day grid or through browser history. Rebuild tiles only when
their content changes; restore dialog scroll after native focus on reopening.
Grid/photo transitions have distinct history entries, so browser Back/Forward
matches these controls; location reveal stays within its photo entry. Rapid Back
requests coalesce while a traversal is pending. Save the departing layer before
media refreshes can replace it. On return to a map, preserve its exact center,
zoom, bearing, pitch and scope for the same event; direct cross-event browsing
keeps the current event on the presenting surface. Capture the original map before photo/grid
entry can settle or refit it. This supersedes the map-only exit from the initial
12 October gesture release, following the owner’s same-day return-screen report.
Check grid → photo → pull/Back → grid → Back, direct map/story entry, album and
explicit Places entry, browser Back/Forward, Escape, grid scroll and explored map
cameras. Use the actual app callbacks, including synchronous media refresh.
The [16 October fullscreen contract](#fullscreen-controls-and-focal-zoom)
requires single-tap chrome toggling and full-viewport focal zoom; it supersedes
the earlier rule that controls stay visible on photo taps. Double-tap or pinch
to zoom, and drag upward or tap Photo location to reveal its map. Hide location
or a downward drag from anywhere in its header collapses it without leaving the
photo (owner clarification, 16 October). The title, subtitle, blank space and
Close control are all drag origins; a normal Close tap still works. Allow a
natural diagonal start, keep text from selecting and suppress the drag's click.
Short/cancelled or multi-finger header pulls restore the panel; its map and copy
retain independent interaction. Pull an unzoomed still photo downward to dismiss fullscreen: the photo
follows the finger, shrinks slightly and fades the backdrop. A deliberate
pull or quick downward flick returns to the preceding screen through history;
a short, reversed or cancelled pull snaps back without changing the photo.
An open location panel collapses first; upward pulls reveal location, horizontal
swipes browse, zoomed drags pan, and a second finger cancels dismissal for pinch.
The gesture stays off grids, buttons and native videos. Reduced motion omits
shrink/settling animation. New input, photo changes, close and resize cancel a
pending dismissal so it cannot close a later viewer. Keep Back and the added
top-right Close visible when chrome is shown; both return one surface. Check
same-event camera return, cross-event return, Back/Forward,
short/cancelled pulls, portrait/landscape photos and 320/390px plus landscape.
This implements the owner's 12 October “pull the photo away” request in O08.
Verify a quick hide-then-swipe keeps location closed. Full-trip Replay is disabled under O09; arrival/city playback remains on the
main map. Browse photographs through the event albums.
Keep selected-thumbnail scrolling inside the grid: grid selection and city
changes must leave fullscreen headers and footers at the viewport edges.
Check the affected flow on a demo and a fresh draft as well as the real trip.
Full-screen photos use a 350 ms blur-to-clear reveal on desktop and phones.
Desktop covers, journal images and thumbnails (including video posters) retain
their 650 ms reveal. Desktop reveals run on every appearance, including cached
revisits, and wait for readiness and visibility without re-fetching bytes.
Rapid selections cancel the previous animation, and reduced-motion preferences
disable the reveal. Cached phone revisits retain their immediate presentation.
The full viewer keeps its blurred preview underneath the desktop reveal until
the actual animation finishes, avoiding a dark flash when a new photo becomes
ready. Completion, cancellation and reduced motion clear this temporary backdrop;
loaded full-screen photos must have clean edges after the reveal.
Mobile swipe-neighbor images stay hidden on desktop, before initialization and
after closing; also check resizing an open viewer from phone to desktop width.
The first mobile swipe must be as continuous as later swipes (owner correction,
16 October 2026). Refresh adjacent image bindings when bounded full-photo
preloads become ready, including public sample images, without refetching or
promoting speculative downloads. Prepare the drag width once, coalesce pointer
updates to display frames, and preserve the incoming image through release.
When an adjacent full-size image is ready on its actual element, promote that
element to the selected role without assigning its source again. Retain the old
selected element as the reverse neighbor and recycle only the far slot; keep the
carousel bounded to three images. Selected/neighbor authorization, fallback,
priority, retry, zoom and Comments ownership must follow the new roles. If the
neighbor is unavailable, use the existing full-photo loading path.
Mark a prepared image's reveal `instant` **before** assigning `modal-photo`.
The app measures backdrop geometry before promoting the loader binding; a
layout flush in that interval otherwise starts `photo-resolve` on an already
sharp image, then cancels it again. Keep both mobile roles absolutely positioned
in the same frame so promotion/demotion does not change their layout model.
The owner's later 16 October report isolates this loaded-next-photo case and
notes possible iPhone-only reproduction. Check for transient animation creation
during selection, not only animation state after the handler returns; desktop
browser checks alone cannot certify the physical-iPhone outcome.
The 17 October physical-iPhone traces still show 115–192 ms incoming-image
paints after that handoff correction, including without screenshot capture.
The owner explicitly requested default rollout on 17 October after the positive
iPhone comparison. Supported mobile viewers now use three bounded physical-
resolution canvases prepared serially in a worker from authorized full bytes;
native originals retain zoom/access ownership. Ordinary links need no parameter,
and former comparison URLs still work. Desktop startup allocates no mobile
canvases/workers; resizing an open viewer to phone width initializes the same
shared renderer once. Preserve the reveal and clear surfaces on lock/close/grid/resize;
unsupported/failed preparation falls back. The later owner retest confirms
substantially improved phone browsing; the remaining first-photo jump occurs
only with an immediate swipe and disappears after a three-second wait. Keep the
first photo's load/reveal independent of worker and neighbor readiness. During
startup, a pending neighbor retains its embedded preview until its prepared
full surface is ready; missing previews or preparation failure retain native
fallback. Preserve its transform/aspect fit and original full source on promotion.
Prepare neighbors ahead of duplicate selected-photo work during its opening
reveal, and avoid a first native-to-prepared swap during horizontal motion.
Clear preview backgrounds on source changes/lock/close with the bitmap storage.
The 20 October residual-lag follow-up stores only the fitted photo's physical
pixels, centering the canvas within the existing frame rather than retaining
transparent letterboxing. Defer completed bitmap adoption until horizontal
drag/settling ends; discard/close any unpresented bitmap on source or access
changes. Pinch and zoomed pan consume the latest pointer positions once per
animation frame. Release flushes the final sample before a finger disappears;
close, selection, access reset and resize cancel queued input work. Preserve
moving focal points, scale/pan limits, one-finger continuation and full sources.
The first photo must acquire no added wait. First-swipe resolution and numeric
phone gains remain unverified. See
[the evidence, memory limits and acceptance checks](docs/PERFORMANCE_IPHONE_2026-10-17.md).

Suspend main-map label/bubble layout while the photo dialog covers the map,
including work queued before entry. Keep current selection and model updates,
clear protected pixels on lock, and coalesce pending layout after final close.
The separate Photo location map remains interactive. Preserve the existing map
camera and Back behavior; decoration suspension does not pause the map renderer.
Measure first entry under the normal preload lifecycle separately from natural
return/repeat swipes. Cached bytes, a load event, explicit decode completion and
compositor presentation are different observations; do not infer physical-phone
smoothness from a ready flag or desktop viewport timing.
Once a horizontal photo swipe or photo-stage pinch takes ownership, finish the
current ready image's opening reveal so the full-photo blur/opacity effect does
not compete with direct manipulation. Idle entry retains the 350 ms reveal;
taps and vertical Location gestures do not finish it. The next cold source
selects its normal reveal policy independently. Check reduced motion, video,
grid, desktop, loading and header gestures as exclusions.
If a new touch interrupts the 220 ms settle, capture the visible horizontal
translation before canceling its transition and continue from that position.
Do not snap to the declared endpoint. Keep that offset through reversal,
stationary cancellation and pinch takeover; read geometry only at interruption,
not on each drag update. Cached-image tests must separate positional continuity
from frame-time and download claims.
Resetting a photo to fitted scale clears pan directly; do not measure zoomed
pan bounds whose result is necessarily zero. Zoomed images retain focal bounds.
Check cold entry with delayed neighbors, cached revisits, rapid direction changes,
cancelled swipes, collection ends and reduced motion. Slow or failed images
retain the existing preview/access lifecycle; do not substitute sharp thumbnails
for full derivatives. Pinch/pan, pull-to-dismiss, location and grid return keep
their existing behavior.
Check taps/clicks through the grid, location panel and Back without lingering
focus rings; Tab/Shift-Tab must still visibly identify the focused control with
the shared slim slate outline, including in dialogs. Focus indicators are never
orange; that color remains reserved for journey/album selections.
The next-day button has no pulsing halo at the end of an album.
The selected thumbnail keeps its separate album-selection border.

`--publish` uses Wrangler's owner authorization to upload to private R2. It
refuses public bucket settings, checks WebP/AVIF metadata and content hashes, uploads
missing objects, then downloads and verifies every selected object before marking
its manifest published. It also verifies the exact serving MIME type. It skips
trash, refuses draft publication, and
never uploads originals, overwrites mismatched objects, commits or pushes.
Retries reuse matching objects. Use `--all` for a complete reviewed migration;
the default selects pending local photos and pending AVIF upgrades on published
photos. `--avif-only` restricts the selection to those upgrades. Both bulk imports and Studio share
this publisher and derivative pipeline. Credentials never enter the atlas page.
Photo status and optional AVIF status are independent; a published WebP stays
visible while its AVIF upgrade is local. Publication rereads the source before
changing status, preserves concurrent editorial edits and refuses replaced assets.

On a slow or unreliable connection, append `--concurrency 1` to upload and
verify one derivative at a time, with progress after every verified file. The
default remains four parallel files; allowed values are 1–4. A retry checks and
reuses existing matching objects before uploading missing ones.
Each file gets up to three attempts after a network failure or timeout. An
uncertain upload is re-read and checksum-verified before any further upload;
authentication, HTTP failures and checksum mismatches still stop publication.

Studio retains draft recovery and saved baselines. Independent disk/draft edits
merge; conflicting fields require a saved/draft choice checked against the
current revision. Reload restores the unpublished draft, not permission to
overwrite newer work. Failed saves retain edits. See
[editing and regeneration](JOURNEY_WORKFLOW.md#editing-and-regeneration).

## Full-resolution AVIF upgrades

The optional `fullAvif` descriptor contains `src`, `width`, `height`, `bytes` and
source-only `assetStatus` (`local` or `published`). Builds expose only verified,
published AVIF descriptors and strip the status. Existing `src`, `srcset` and
photo dimensions continue to describe the WebP fallback. Both formats use the
same authenticated private Worker and immutable SHA-256 object names; AVIF
must remain within the existing 16 MiB / 100 megapixel delivery limits.

The browser probes AVIF decoding without delaying initial image loading. Only
full-viewer loads and their bounded neighbor preloads select a supported AVIF;
thumbnail/preview requests keep WebP. Late support detection does not replace
an already-started WebP load. Missing, failed, invalid-MIME or undecodable AVIF
falls back to the existing full WebP; authentication failures still lock access.
Photo IDs, captions, pins, order, originals and navigation remain unchanged.

For an existing published collection, the agent runs:

1. `npm run photos:avif -- --journey <id>` to verify original matches without
   changing manifests. Never guess an ambiguous match.
2. `npm run photos:avif -- --journey <id> --apply --concurrency 4` to add local
   AVIFs only. The migration backs up manifests under ignored
   `build/avif-migration/`, verifies original checksums after encoding and resumes
   already-verified local files. Individual failures retain the published WebP.
3. Fetch/integrate current main, test and deploy backward-compatible Worker
   support before exposing any new descriptor. Capture the old Worker version.
4. `npm run photos:publish -- --journey <id> --avif-only` to review the exact
   visible, already-published upgrade set, then add `--publish` to upload and
   download-verify it. This does not publish unrelated pending uploads or Trash.
5. Run the full tests/build and rendered viewer/fallback checks, fetch/integrate
   current main again, publish Pages and verify fresh authenticated AVIF/WebP
   responses, phone swipes/zoom and unchanged albums. Record the release receipt.

Keep every existing WebP object and path. To roll back the frontend, restore the
previous Pages release/source without deleting the added AVIF objects; the new
Worker remains compatible with old clients. For a Worker regression, restore
its captured version and verify old WebP delivery. Do not rotate credentials,
change privacy settings, or remove fallback assets during this migration.

## Removal of generated copy · 9 September 2026

Compared saved photo copy with the original editorial review in commit
`4801801`: cleared 95 unchanged generated captions and 89 generated descriptions.
Three traveler-edited captions and three personal descriptions were preserved,
along with existing blank fields, all pins, visibility, and ordering. Accessibility
alt text remains separate. A private pre-migration snapshot is in
`build/studio-backups/before-generated-copy-removal.json`. Do not regenerate the
removed prose. Future imports leave both visible text fields blank.

## Historical public Studio upload · 9 September 2026

Historical record only: the public Releases described here were subsequently
retired during the private-media cutover. Use the private publisher above.

The traveler approved 13 new photos and saved location/visibility edits for
public publication. Their 48 optimized WebP derivatives are in the
`switzerland-italy-family-2026-uploads-v1` Release; originals remain private.
Together with the saved visibility change, the family album now has 99 visible
photos, including photos on Days 8, 9, 11 and 14. The family day descriptions
and shortened Replay prose have been cleared; personal photo notes remain.

## Best transfer from iPhone

1. In Photos, select the images and open the Share sheet.
2. Tap **Options**.
3. Leave **Location** enabled and turn on **All Photos Data**.
4. AirDrop the selection to the Mac, or create an iCloud link and download the
   originals before that link expires.
5. Put the untouched originals in a private folder or archive—not in this
   public repository.

If the images are already in Photos on the Mac, select them and use
**File → Export → Export Unmodified Original**. Avoid screenshots and social or
messaging-app downloads; they may omit or rewrite EXIF metadata.

## What to send for atlas import

- Prefer the original HEIC/JPEG files in a ZIP archive.
- Do not resize, convert, or strip location before sending.
- If Photos shows no location for an image, add or correct it there first, or
  provide the intended day/place alongside the filename.
- Include only images you are comfortable using for the project.

## Camera clock and time-zone rule

The importer reads raw EXIF timestamps (`reviveValues: false`). An explicit
`OffsetTimeOriginal`, `OffsetTimeDigitized`, or embedded UTC offset defines an
instant, converted to the selected journey's IANA time zone before day matching.
Without an offset, the camera's date and clock are treated as already local to
the journey; the importing computer's time zone never participates. This also
avoids guessing between repeated DST clock times. If a camera stayed on its
home time zone while traveling, correct its timestamps before import or review
and reassign the inferred days in Studio. Invalid raw dates/offsets stop a
successful import from replacing reviewed output.

**Clear location** writes `location: null`, which explicitly suppresses inherited
GPS in Studio and the viewer. Entering reviewed coordinates restores a pin;
deleting the override entirely restores the base metadata. Original media is
never changed by either action.

## Historical initial Switzerland–Italy import (before private migration)

`npm run photos:build -- --journey switzerland-italy-family-2026` reads `photos/switzerland-italy-trip/` and writes public-ready
derivatives to the ignored `build/trip-photos-v1/` directory. The current run:

- matched 104 stills to journey days from local capture dates;
- found no GPS coordinates, so photos are day-linked but not map-pinned;
- held six MOV files for a future video-specific pipeline;
- excluded four stills captured outside 13–26 August 2026;
- generated 356 WebP files totaling about 169 MB; and
- generated `dist/assets/trip-photos.js`, including embedded 32 px blurred
  previews and pinned GitHub Release URLs.

All 104 photographs received an editorial review on 8 September 2026. Their
date-inferred day assignments were retained, with alt text, visibility decisions,
and review status. The generated captions and descriptions from that review were
removed on 9 September; only traveler-written visible copy remains.
Because none contains GPS, every photo remains explicitly marked as reviewed
but unlocated rather than receiving an inferred viewpoint. The original review hid nine images. The owner removed the Hide feature on
14 September 2026: previously hidden photos now appear in the atlas unless they
were also moved to Trash. Deleted photos remain deleted.

## Other journeys

Always pass `--journey <id>`; the importer never guesses from the default trip.
Each journey has ISO `calendarDate` values and an IANA `timeZone`. Optional
`photoImport` configuration holds `sourceDirectory`, `releaseTag`, and a legacy
`idPrefix`; new trips default to their journey ID for unique photo names.
`--source`, `--release`, and `--timezone` can override the intake configuration.

The importer writes `content/photo-manifests/<id>.json` for published trips or
ignored `build/draft-assets/<id>/photos.json` for drafts. GPS candidates remain
in the private build report for review; no automatic precise map pin is exposed.
Failed/empty imports retain the previous manifest and derivative directory;
successful replacements keep a local backup. Review results, then run
`npm run build` to generate the public bundle. Original HEIC decoding uses macOS ImageIO at source resolution; JPEG/PNG
imports use Sharp directly.

Bulk intake also accepts DNG stills through macOS Quick Look at the original
resolution, preserving its established RAW rendering and the untouched originals
privately. The decoder checks the native dimensions and EXIF orientation and
rejects a smaller or incorrectly oriented preview. Capture labels retain the actual ISO date
and local time, including within multi-day city albums. Undated TBD stops are
skipped during date matching, so a planned onward itinerary does not block
imports into its dated portion. On transfer dates, review camera GPS and move
departure-city photos back to that city's album when needed. GPS pins require
review; missing GPS stays unlocated until the owner places it in Studio.
Both intake paths read the raw GPS coordinate/reference tags before converting
them to signed coordinates; GPS candidates stay in the private report until
reviewed location overrides are saved.

The importer treats naive EXIF timestamps as journey-local camera time; the
computer host time zone never participates. Review camera-clock mistakes manually.

## Video and fallback-media decisions

Private-video intake and protected delivery were implemented on 8 October;
use the documented Studio video workflow for authorized clips. The owner's
2 November neighboring-folder audit authorizes the four in-trip family MOVs;
the two with June/July capture dates are explicitly excluded. The exact intake
and publication state live in [the family record](docs/workstreams/family-content.md#neighboring-upload-folder-video-audit--2-november-2026).
Do not redesign the existing pipeline or pass MOV files through the still-photo
importer. A folder audit checks all sibling upload directories, deduplicates
original hashes against imported clips, and reports out-of-trip inputs without
inventing dates or assigning them to the currently open atlas.

Days without a visible family photograph use an intentional empty state, with
no stock or third-party fallback images. Day headings, routes and navigation
remain available. The Studio uploads above have now added photographs to all
14 family journey days.

## Local annotation with Atlas Studio

Run `npm run studio`, then open `http://127.0.0.1:4173/studio/`. The Studio uses
the ignored local WebPs in `build/private-photo-assets/v1/`, so reviewing
photos does not require Cloudflare login or repeated remote downloads.

For each photo:

1. Confirm or change its journey day.
2. Click the map at the actual viewpoint, then drag the pin if needed.
3. Optionally supply your own place label. Pan and zoom, then choose **Use current map frame**
   to save the visible area independently of the photo’s pin. **Show saved frame**
   restores it; **Reset frame to pin** uses the saved 2–20 zoom around the pin.
   Existing photos infer their frame automatically from their pin and zoom.
4. Optionally write your own caption or notes. Leave them blank when unwanted;
   generated prose must not be added.
5. Move unwanted photos to Trash. All other photos remain in the atlas.
6. Use **Move earlier** and **Move later** to establish the daily album order.
   The first visible photo is the day preview; choose the journey cover separately.
7. Choose **Save locally**. Review the JSON diff before committing.

Saves write `content/photo-overrides.json` and rebuild the static
`dist/assets/content-overrides.js` consumed by the atlas. They do not modify the
originals or hosted R2 objects. A custom frame is stored as `mapFrame.bounds`,
two `[longitude, latitude]` corners (southwest and northeast), separate from
`location` and `zoom`. The viewer fits this area to its screen; existing photos
without bounds retain their pin and zoom. When both pins are already visible,
photo navigation keeps the map still. Longer moves use a quadratic zoom arc
with a 40 ms apex pause. Replay continues to frame its routes and days.

## Generated image sizes and private publishing

The shared pipeline makes up to three WebP sizes: 480 px thumbnails, 1280 px
previews and a full fallback capped at a 3200 px longest edge, without upscaling.
An optional original-resolution AVIF serves supported full viewers after verified
publication; see [AVIF upgrades](#full-resolution-avif-upgrades). Unloaded photos
use embedded 32 px blur placeholders. See
[PHOTO_AUTH_HANDOFF.md](PHOTO_AUTH_HANDOFF.md) for authenticated loading and
password maintenance. Derivatives use content hashes and identical bytes reuse one object.
The shared loader prioritizes visible media and bounded full-screen neighbors,
then warms event previews/thumbnails within its cache/request limits after
authentication. Replay performs no photo preloading.

Once the selected fullscreen photo is ready, only the explicitly marked nearest
full neighbor in the current browsing direction may share the four-request
budget with visible thumbnails. It remains speculative: new selected-photo work
reclaims its slot, selecting that same neighbor reuses its request, and stale
plans, private-access locking, hidden tabs, data saving and 2G still cancel or
suppress warming. Its full-WebP fallback keeps the same marker. Finishing it
does not promote farther entries; all other warming remains idle-only. No
thumbnail is canceled or deliberately held, although shared bandwidth can make
thumbnail completion later. This policy applies only to fullscreen still-photo
browsing; journal, grid, video and Replay do not mark an immediate neighbor.

The old public GitHub Release publisher is retired. Do not create or repopulate
`trip-photos-v1` or `<journey-id>-uploads-v1`. Both historical Releases were
removed during the verified privacy cutover. The historical import figures above
record earlier work; they are not instructions for future publishing.

Keep originals private. Review day/location assignments, strip derivative
metadata, upload through the private publisher, then deploy the matching manifest.
Trashing alone is not permanent media erasure; the old Hide feature is retired.

## Apple references

- [Share photos and videos on iPhone](https://support.apple.com/guide/iphone/iphf28f17237/ios)
- [Export unmodified originals from Photos on Mac](https://support.apple.com/guide/photos/pht6e157c5f/mac)
- [Review or adjust photo information on iPhone](https://support.apple.com/guide/iphone/iph0edb9c18f/ios)

## Video sample boundary — 10 September 2026

Day-linked public MP4/WebM clips from a journey's optional `videos` list now
share the photo viewer, journal previews, album overview and phone grid. Tiles
show an opening-frame poster and play/duration badge. Supply a reviewed HTTPS
poster to avoid thumbnail video requests; absent posters are extracted once
per cached source in the browser when the host permits CORS. Opening a video
does not autoplay; switching media or closing releases it, and opening the
phone grid/backgrounding pauses it. See `JOURNEY_WORKFLOW.md` for the contract. The fictional
Nine to Como example uses the public [MDN video test](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/video),
with attribution and explicit test labeling; it is not actual trip footage.
No video binary or new photo binary is committed or republished.

The ordinary photo importer still rejects videos. For an owner-authorized mixed
media-folder intake, send supported clips through the video pipeline as well as
stills through the photo pipeline. Do not hold or omit a supported clip merely
because the still importer rejects it. Preserve file-by-file intake outcomes;
report an actual unsupported input, failed processing or out-of-scope clip.
The owner's 2 November Heading East correction reaffirms this existing support.
Use **Media → Videos → Add a private video** for local clips. Private delivery now shares the
existing photo password policy and R2 bucket, using a separate range-aware video
route; public MDN playback is unchanged. **Photo route groups** continues to edit
existing photo assignments without changing their files.

## Private video intake and publishing — 8 October 2026

**Capture-time correction, 1 January 2027:** when original camera metadata gives
a reviewed local capture time, pass it explicitly as `takenAt` during native
bulk import; the service/API validates and saves that field. Never substitute
a display title, source filename, export date or the host time zone. Duplicate
imports preserve the existing saved time and other edits. Dry-run/publication
reports include `datedVideos` and `undatedVideoIds`; review every missing time
before publishing a camera batch. Truly undated clips retain the documented
tail order. Verify the actual new clips among stills in each city/day, including
grid, filmstrip and previous/next browsing. A successful playback check alone
does not verify chronological placement. Contract: [day videos](JOURNEY_WORKFLOW.md#day-videos).

Install FFmpeg/ffprobe (`brew install ffmpeg` on macOS; `apt-get install ffmpeg`
on Linux). `ATLAS_FFMPEG` and `ATLAS_FFPROBE` may specify executable paths. The
build itself never transcodes existing assets. Tests use generated color/motion
and sine-wave footage, not family originals; CI ensures FFmpeg is available.

Studio requires a file, title and journey day. It accepts MOV/MP4/M4V/WebM up to
250 MiB and five minutes. FFmpeg prepares one fast-start H.264/AAC MP4, at most
1280 pixels on either edge, 30 fps, with bounded video/audio rates. It drops
metadata, chapters, subtitles/data tracks and prepares a metadata-stripped WebP
opening-frame poster. Original bytes and full probe metadata stay under ignored
`photos/studio-video-uploads/<journey>/`; derivatives stay under ignored
`build/private-video-assets/v1/` and `build/private-photo-assets/v1/`.
Full-range camera samples are converted to standard limited range before being
tagged, preserving contrast and passing the same strict H.264 `yuv420p` checks;
rotation is applied to the derivative pixels rather than retained as metadata.
Private speech transcripts and timed captions are rejected until protected text
delivery is available. Titles and brief editorial notes remain public journey
text, like existing photo captions. Public videos may use supplied transcripts
and timed captions. Repeated imports preserve existing days and edits. A failed conversion leaves
journey sources unchanged. Source revisions, local draft recovery and backups
preserve editorial work during later saves.

The upload reports measured transfer progress, then an indeterminate preparing
stage while FFmpeg runs. Cancel is available during transfer only; it cannot
promise to stop a conversion already accepted by the server. A persistent status
and View in Media action retain access across workspaces. Journey switching is
blocked during the import, and reload/close uses an unload guard. Connection
failure explains how to retry; checksum deduplication prevents duplicate clips.

Preview locally before publishing. Implementing this pipeline alone does not
authorize publishing held footage; later explicit owner intake instructions
govern their stated scope. The family audit above supersedes the original
six-clip hold for its four accepted inputs only. For a specific reviewed clip,
run a dry run and then the explicitly authorized upload:

```sh
npm run videos:publish -- --journey <id> --video <video-id>
npm run videos:publish -- --journey <id> --video <video-id> --publish
```

Dry run checks local hashes, sizes, metadata and encoding with no network writes.
Publish first verifies public bucket access is disabled and reads account-wide
R2 metrics. It stops if usage is unavailable or projected payload/metadata usage
would exceed **40 GB**, the owner-approved account-wide video publishing budget
of **1 January 2027** under [O14](docs/OWNER_DECISIONS.md#standing-decisions-and-acceptance-checks).
This supersedes the former 9 GB free-allowance guard. The owner explicitly
approved “40 GB and publish the ten clips” after reviewing the account-wide
34.1 GB usage, the Heading East batch's 128 MB addition and storage pricing.
R2 usage charges above the included allowance are accepted for this budget;
other paid services/plans still require owner direction. This check is not an
account-wide billing cap: other uploaders, concurrent usage, monthly operations
and analytics lag still require review. No Cloudflare subscription setting changes.
The R2 [account metrics endpoint](https://developers.cloudflare.com/api/r2/)
is the preflight source.

Bucket analytics can distinguish atlas use from other projects, but the guard
continues to measure the whole account. Do not silently substitute bucket-only
usage for that approved scope. Cloudflare's [current pricing](https://developers.cloudflare.com/r2/pricing/)
includes 10 GB-month of Standard storage. Existing pre-2027 pay-as-you-go
subscriptions retain $0.015/GB-month through 14 March 2027, then $0.0185;
new subscriptions use $0.0185 from 1 January. At a steady 40 GB for a full month,
storage alone is approximately $0.45 or $0.56 respectively after the allowance,
before requests/taxes. Rates, rounding and monthly usage must be rechecked for
later budget decisions; this is not a measured invoice or guaranteed monthly bill.

Upload writes only missing immutable objects, checks every remote byte against
SHA-256, and never replaces an existing object on mismatch. Only then does the
exact verified video/poster pair become `assetStatus: "published"`; failures keep
local status so reruns are safe. The public build excludes local/hidden clips.
Commit the reviewed source/generated output and deploy the shared Worker/site
normally. MP4 objects use `video/v1/<hash>.mp4` in the existing private bucket;
posters use `v1/<hash>.webp`. Nothing uploads original footage.

Native playback requests a scoped grant using the current photo bearer in a POST
header. Its URL contains a separate grant for one immutable MP4, one allowed
origin, and at most ten minutes or the remaining photo session, whichever is
shorter. Every range/HEAD request checks signature, expiry, active credential and
signing key before touching R2. Signing-key rotation or credential removal revokes
it. Grants cannot authorize other videos or photos. The Worker streams ranges
without buffering clips, returns 206/416 correctly, and sends no-store/no-referrer
headers. Client locking stops playback; a paused clip whose grant expires can be
retried to obtain fresh access. The gateway and R2 remain on the existing plan;
video reads perform one HEAD plus a bounded GET and count against usage limits.

## Editing reliability — 12 September 2026

Owner follow-up, 12 October 2026: **← / →** and the Previous/Next photo buttons
browse the current day/search/Trash filter in album order, stopping at its ends.
Arrow keys remain ordinary cursor/control keys while typing, using the map,
inside a dialog or selecting a batch. Clicking a thumbnail after editing switches
on the first click; blur/change must not replace its pointer target.

Each selected photo shows a check with **Saved locally**, or a labeled unsaved,
saving or failed-save state. This compares its copy, pin/frame, day, Trash and
album order with the acknowledged local source snapshot. Other photos' changes
do not make an unchanged photo look unsaved. Typing during an outstanding save
stays unsaved until a later acknowledgement includes it. Draft recovery autosave
does not earn the saved check; use **Save locally** to apply changes. Publishing
remains separate. Check reference, demo and an independently populated draft.

Data-safety follow-up, 12 October 2026: capture every photo input immediately,
including raw latitude/longitude/zoom before blur. Unfinished or invalid numbers
remain in the browser/disk recovery draft and its review/download; they keep
the previous valid pin and block Save with a focused correction. They must never
silently clear a pin or discard coordinate precision. Preserve authored text
exactly. Save only changed fields: blank defaults must not overwrite independent
edits merged from disk. Refresh merged fields without moving the typing caret.
Keep a custom map frame through intermediate coordinate keystrokes; validate the
final pin/frame pair on blur or Save. A chosen zoom survives even before a pin
is placed. Switching photos, journeys or modes retains unfinished fields. Editing
away from a search/day match keeps the selected photo until deliberate navigation
or a filter change. The editor stays disabled until sources and recovery load.

Save acknowledges only the sent snapshot; later input stays dirty. Restore and
discard cannot replace newer typing or race an active Save. Discard requires an
acknowledged recovery archive. Each tab owns its recovery stream, including
Duplicate Tab; old draft streams remain recoverable during migration. Browser
storage failures keep a close warning until disk autosave succeeds, and failed
recovery reads never clear an unread draft. Test these failure/race paths, lost
responses and source rollback as behavior, not just successful Save clicks.

Changing **Photos from** selects a photo in that day or clears the editor when
there are no matches. The complete upload form scrolls within its panel on a
phone. Save status and **Preview atlas** remain visible at tablet widths.
If you keep editing during a save, the acknowledged snapshot is saved and the
newer edits remain visibly unsaved. Save again to persist them. Failed saves
retain the edits and the warning on leaving the page.

Phone photo captions appear in **Details & location**. Grids defer full photos
until selection; swipe neighbors use the full-photo cache without promoting
speculative work to a foreground download. Public-photo Retry uses the public
loader and never asks for private-photo access.


## Fullscreen controls and focal zoom

Owner correction, **16 October 2026**, under
[O03/O08/O18](docs/OWNER_DECISIONS.md#fullscreen-photo-controls-and-focal-zoom--16-october-2026).
Implemented and deployed in the shared viewer. Verification and
deployment status live in
[WIP](WIP.md#fullscreen-photo-controls-and-focal-zoom--16-october-2026).

In mobile fullscreen, align Comments to the right safe edge and place Share
immediately to its left. Keep previous/next city/day buttons at opposite safe
edges of their own full-width row, with the event label centered between them,
including in short landscape. Reserve Close’s space only in the top control
row; Close stays at the top-right of the photograph, clear of safe areas. Preserve the
top-left Back label and the existing presenting-screen history. Close and Back
return to that same preceding screen, including its mounted grid, scroll and
selection. The grid does not acquire a second dismissal control. Desktop Share
keeps its right-sidebar placement.
The later 16 October corrections retain solid individual buttons and resting
header/footer bars, but remove the continuous bar backgrounds while zoomed.
The zoomed photograph reaches the screen edges behind visible controls; labels
use compact opaque backgrounds and disabled buttons stay opaque too. Do not add
glass fills or backdrop blur. Exposed image between controls remains pannable,
pinchable and tappable. Zooming out restores the bars without moving controls.


On phones, a single tap on the photograph toggles all viewer chrome: navigation, event and
photo labels, Share/Comments, Back/Close and location affordances. The hidden
state shows only the photograph; another tap restores the controls. Controls,
grids and native videos keep their own input behavior. A double-tap, swipe,
pan, pinch, cancelled gesture or completed dismissal must not schedule a stray
single-tap toggle. Revealing controls and keyboard use must provide a reachable
exit; hiding chrome must not lose the current photo or presenting screen.

The fitted photograph remains complete and undistorted. The **2 November 2026**
correction also fits resting photos and native videos between visible controls,
including landscape phones, and bounds the native video grid's intrinsic minimum.
Reserve the actual measured header/footer/action space; do not crop tall media
or cover its ends with opaque bars. Native and prepared photo surfaces share
the fitted transform, and zoom/pan bounds use that same base size. Keep layout
measurements out of pointer frames and retain the full derivative for zoom.
Mobile zoomed photos
use the full viewport, including the area behind overlaid controls; do not clip
the zoom to a smaller resting photo frame. Desktop zoom fills the existing
photo stage and retains its context sidebar. During pinch, preserve the photo point
under the starting midpoint and keep it under the midpoint as both fingers move.
Start from the current scale and pan so a second pinch does not jump. On desktop,
zoom at the cursor or touch midpoint through Ctrl+wheel/trackpad pinch, Safari
gesture events, two-pointer pinch and double-click. Drag or scroll pans the
zoomed photo. Shared `photo-zoom.js` focal math serves both layouts. Clamp panning to the actual image bounds only;
short axes remain centered when smaller than the viewport. Reset cleanly on
photo change, dismissal and layout changes. The established blurred full-image
reveal, private loader and expiry cleanup remain authoritative.

Check reference, city-stay atlas, demo and an independently populated draft,
with portrait/landscape photos at 320/390 px, short landscape and desktop.
Exercise off-center zoom, a moving pinch midpoint, zoom after pan, both edges,
zoom-out reset, double-tap versus single tap, buttons and hidden-chrome recovery.
Preserve swipe order, location-first collapse, pinch takeover from pull-down,
short-pull snap-back, one-level Back/Close/pull, grid continuity and reduced motion.
Browser automation is not physical iPhone/trackpad certification; report the
actual checks and any device limits with the delivery receipt.

## Sharing a photo or view

Owner-approved under [O18](docs/OWNER_DECISIONS.md#photo-and-view-sharing--12-october-2026),
12 October 2026. The address bar follows day/city selection, a selected sidebar
or map-card photo, and fullscreen/grid entry. The shared hash uses stable `day`
and optional `photo` IDs, `view=map|story|photo|grid`, and `scope=journey` for an
overview. Existing `#photo=…`, `?photo=…` and day links remain supported. Explicit
view links survive reload; bare journey URLs keep the usual introduction.

Share photo sits beside the lead/selected photo. In desktop fullscreen it sits
in the right sidebar beside the photo count, below the day controls. The
16 October phone correction places fullscreen Share immediately left of
right-aligned Comments; see the [fullscreen contract](#fullscreen-controls-and-focal-zoom) and WIP
for public delivery status. It shares the photo/view through the
native device sheet where available. Otherwise it copies the link with a brief “Link copied” status; denied clipboard access opens a
selectable link. Cancelling the share sheet does nothing. Shared links carry only
journey/group context and view state, never session credentials or
local preview switches. Local previews still yield local links; they do not
claim a draft is published. Private media retains the normal unlock flow and
returns to the requested view. Restoring a link writes its final URL synchronously
before authentication can capture the return hash; a pending unlock prompt stays
above the restored photo viewer. Ordinary navigation updates
wait until the surface event settles. Removed/unknown photos fall back to a valid day.

The 16 October correction gives explicit photo shares a small photo thumbnail
in messaging previews. On Share, the existing service issues a stable signed
link for the selected published still. Private-photo shares require current
photo access; public sample photos need no private login. The signature permits
only that indexed thumbnail, never full WebP/AVIF, originals or conversations.
It is minted on the explicit Share action, not while browsing/preloading. The
address bar and its history continue to use ordinary atlas view URLs.
If preparing the link outlasts the browser's native-share activation, a small
Share photo dialog retains the prepared link. Its Share photo button opens the
device sheet from a fresh tap without another network request or changing the
selected photo. Copying the displayed link remains available.

`/share/<journey>/<photo>/<signature>` returns HTML with Open Graph/Twitter
metadata before JavaScript. Its image route serves only the indexed WebP
thumbnail (at most 480 pixels wide); no caller-supplied asset key or image URL
is fetched. Opening the link returns to the canonical atlas page and selected
view, retaining the normal unlock flow. The generated share index excludes
unpublished/local/trashed photos and is rebuilt with the site. Deploy that Worker
index before corresponding Pages changes. Removing an indexed photo or rotating
the signing key invalidates its preview link; messaging clients may retain
previously cached thumbnails. No new photo derivative or public media bucket is
created for private photos. Public samples carry explicit small derivatives in
their normal `srcset` alongside their full images. Videos, local drafts and unavailable preview requests keep the ordinary
page-link fallback. Apple preview validation uses its native LinkPresentation
framework; physical iPhone delivery still depends on the receiving app.

Photo browsing uses `replaceState`, preserving the existing surface history.
Opening/closing photos, grids and conversations still follows O03/O08; Back does
not walk through every swipe. URL synchronization runs after a selection settles,
and history traversal is restored by the existing surface controllers. Exact
map camera coordinates and collection membership are not serialized; recipients
start the ordinary photo roll, while existing in-tab Places collections remain
unchanged. No new visitor-resume storage is introduced.

Check reference, city-stay atlas, demo and independently populated draft:
selected photo versus fullscreen fresh links, day/overview, cross-event browsing,
reload, grid → photo → Back, browser Back/Forward, locked/unlocked photo entry,
invalid/deleted IDs, native share cancellation and clipboard denial. Verify a
320px phone controls, landscape and desktop controls without overlaps.

## Comment counts and read state

Photo Comments actions inherit the shared notification contract: a red numbered
badge for unread comments and a plain total otherwise. Read IDs stay locally
scoped to the trip; the top-right bell opens its most recent conversations.
Preserve the presenting collection and unfinished text when opening a comment.
Notification entry opens the target fullscreen photograph with its compact
comment sheet immediately above it. The sheet omits repeated photo details and
supports a downward drag across the entire header, including title, blank space
and Close, to close back to the same photograph; ordinary taps still work, scrolling
and typing remain independent. See the 16 October correction in O17.
See [the complete contract](docs/PLACES_AND_COMMENTS.md#comment-notifications)
and [owner decision O17](docs/OWNER_DECISIONS.md#comment-notifications--11-october-2026).


## Link photos to Places

Open **Studio → Places**, choose a place, then use **Trip photo links**. Link
existing photos, unlink them, or move them earlier/later in the place's selection.
Use **Edit photo** for the ordinary caption, day, location, map frame and Trash
controls. These remain the same photos and keep their original privacy policy.
A link never assigns GPS. Unlocated linked photos remain browseable; Locate is
disabled until a known photo location exists. Trashed photos retain their saved
links and return when restored, but never appear in the public selection.

Only explicitly saved links associate photos with Places. GPS proximity never
creates a photo label, an About button or a nearby-photo suggestion, even when a
photo and venue share coordinates. Venue/landmark imagery has its own public
credits and source links, separate from the trip album. Place membership and
order remain owner-controlled.

Desktop days stay on the left, the map in the center and the journal/photo
sidebar on the right. Under the owner's later 11 October clarification, clicking
or keyboard-activating a map circle bubble (including a cluster) or a thumbnail
in the right-hand reel selects the photo in that existing sidebar, without
opening fullscreen. The large top-right selected/lead image opens fullscreen
directly in one activation. Selection must not add another photo panel. Existing
album/grid and explicitly linked Places viewer entry retain their flow. Ordinary
desktop sidebar arrows browse every visible trip photo in event/album
order, even after entry through a small map cluster; the adjacent reel still
shows the current city/day. Ordinary fullscreen on both desktop and phone uses
the continuous journey camera roll. Its filmstrip/grid shows the current event,
while arrows continue across event boundaries and event jumps skip empty albums.
Desktop Comments preserve this same trip order and the selected photo on return.
Explicitly selected Places collections alone keep their own order/count through
comments, fullscreen and grids. The owner's later 11 October desktop follow-up
(O03) supersedes the previous desktop entry-day/map-group restriction.
Keep a clicked map group's geographic members separate from browsing membership:
continuing to another photo must not merge the entire city's map bubbles.

The existing sidebar frame remains uncropped and stable across portrait and
landscape photos, with adjacent thumbnails and expandable day details. Hovering
the large photo must retain its blue background without a white flash; its image
button stays transparent instead of inheriting the toolbar's pale hover fill.
Check pointer entry/exit with both photo orientations and retain keyboard focus.
Only traveler-supplied captions appear. An About-place action requires an explicit
saved link. Phone map screens have one date/title block and Photos action,
contextual Places and secondary arrival controls, plus one bottom event picker.
Phone map bubbles select the existing compact photo card; its large image opens
fullscreen. Event grids lead into the continuous phone camera roll (O08).

Map bubbles retain their representative image at its actual location. Album and
Places browsing do not regroup map bubbles; only a clicked map group retains its
membership while zooming. Cross-day selections draw only that day's members.
Before any displayed day/stop change, close the old map popups and hover previews
and cancel pending opens so they cannot clutter or reappear over the new map.
Changing days, including through fullscreen photo navigation, clears the previous
day's map selection. Auth expiry
clears protected photo pixels from bubbles and the card; unlock uses the existing
photo service.

# Backpacking Europe: Heading East

## Clip chronology and Places refresh — 1 January 2027

The owner reported that the latest clips were all at their albums' ends and
reaffirmed timestamp interleaving, then requested a Places/list/photo refresh
using the established intake history. The ten final-batch clips had their camera
times in display titles but lacked `takenAt`. Recovered the ten ordering fields
from the original intake's camera metadata and rechecked each untouched MOV's
SHA-256 against its source record; no title/filename inference was used.

The existing shared sorter now interleaves all six Kraków clips among the
6 November stills, places Zakopane's 07:10 clip before the final 07:13 still,
and puts the 23 November Sighișoara clip before its 25–26 November stills.
Cluj-Napoca/Arad remain video-only albums. Prior Forni/Vienna/family placement,
all still relative order, saved edits, Trash, media IDs and derivative bytes
are preserved. Native import/API now retain explicit validated `takenAt`, and
publisher review plans list undated IDs. Targeted reference/demo/fresh-draft
and actual Heading East regressions pass (79 targeted / 984 full-suite tests),
as does the production build. Local desktop filmstrip and 390 × 844 phone grid
confirm the actual mixed positions above without console errors. Published as
`b1df453` through successful [Pages run 53162486376](https://github.com/gravelcycles/travels/actions/runs/53162486376).
Fresh public desktop/phone checks confirm the same six Kraków positions,
video → next still navigation, Zakopane 5/6 and Sighișoara 1/5, without console
errors. Anonymous native-media playback remains protected.

Reopened [the same saved list](https://maps.app.goo.gl/T9fLzATAEPPBb7k78) and
reviewed all **76 entries**, up from 49 in October. Exact branch pins, addresses
and Maps CIDs identify **19 additions** within the existing nine city stays
below, for **46 Places** total. Locations remain approximate venue pins, not
surveyed entrances. Every addition is saved, with factual venue copy and explicit
city assignment; no list-author reminders, Google ratings/reviews, traveler
memories, inferred visits or trip-photo links were imported. Good Bye Lenin is
a saved hostel idea, not an assertion of accommodation; Highline Warsaw is a
sight. Neither changes the itinerary.

| Assigned city | New saved places |
| --- | --- |
| Vienna | Taqueria Los Mexikas; Schokov (Siebensterngasse); Akrap Espressobar |
| Warsaw | ROLA PAO; Pijalnia Czekolady E.Wedel (Szpitalna); Highline Warsaw; Zapiecek (Piwna) |
| Kraków | WOLNA; Pod Baranem |
| Zakopane | Good Bye Lenin |
| Bratislava | Kakaotéria KakawCo+; Bratislava Flagship Restaurant |
| Budapest | Rengeteg RomKafé |
| Oradea | Ristretto Caffé (Piața Unirii) |
| Cluj-Napoca | Acadeea Napoca; Zama |
| Brașov | Astrology Coffee; Egg & Smash House; Prato Restaurant |

Eight new list entries remain outside the trip: Gasthaus Lendplatzl (Graz),
Panificio Delizie Senza Glutine (Palermo), Pizzaioli Veraci Toledo (Naples), and
Pandalì, Spazio Sette Libreria, Neve di Latte, Gelateria La Romana and Eggs Roma
(Rome). Together with the 22 earlier detours, **30 entries remain excluded**.
The 24 stays, routes and 2 December endpoint are unchanged.

Same-CID detail review updates Bassotto’s display name to **Bistrot Bassotto**,
still at Pštrossova 1926/4 in Prague. Maps reports El Fradeo Quebrado permanently
closed, Arcicchetti Bakaro temporarily closed and Yomy’s temporarily closed,
checked **1 January 2027**. Their summaries retain these dated facts; saved
status, historical membership and existing imagery remain. These checks do not
establish their operating status during the trip.

The image refresh selects **78 new pictures across 26 venues**: three for each
new Place and each of the seven older empty galleries, for **134 total**. The
prior **56 image records and selections remain identical**, including Café
August outdoors only and the last verified Barbès/Abi’s choices. Sets use food
or drinks plus atmosphere and outdoor views where available, including bakery
counters; hostel/deck sets show their own setting. Pod Baranem and Mister Pizza
Mestre each use an additional official-gallery dining-room photograph where the
public Maps selection lacked a second atmosphere still. All complete downloaded
compositions and displayed contributor/publisher credits were reviewed.

Followed the November durable-image workflow: ordinary public requests,
metadata-stripped WebP, proportional resize ≤1600 px without upscaling, isolated
public venue keys in the existing private R2 bucket, and checksum/MIME readback.
The 78 derivatives total **20,969,992 bytes**. Copies are `cached` references,
with original URL/date/source and no reuse-license assertion. Originals,
review manifest and verification reports stay under ignored
`build/heading-east-order-places/` in the isolated worktree and primary
checkout. The
[attribution record](../dist/assets/places/ATTRIBUTION.md#heading-east--1-january-2027-list-refresh)
owns per-gallery credits; journey image records own exact source/hosted URLs.

All 78 uploads passed SHA-256/MIME readback. A source comparison preserves all
other journey data and every existing hosted image record. All 984 tests and
the production build pass; all 134 hosted images decode anonymously and match
their immutable SHA-256/MIME. Native still/video requests remain 401/no-store
without access. Local desktop and actual 390 × 844 phone checks cover the
46-place list, Cluj’s two-place stop filter, new bakery gallery and the filled
Mister Pizza gallery through image 3, including contributor/source links and
no console errors. Published as `05ca1ba` through successful
[Pages run 53166494658](https://github.com/gravelcycles/travels/actions/runs/53166494658).
Six fresh public HTML/data/attribution files match the release exactly. Live
desktop and 390 × 844 phone checks confirm the new city filter, bakery gallery,
filled Venice/Mestre galleries through image 3 with credits/source, the dated
closure facts and all six Kraków clip positions. Public data retains 292 stills,
13 visible clips, 24 stops and the same route/photo/editorial data. No console
errors or requested intake gaps remain.
[WIP](../WIP.md#heading-east-clip-chronology-and-places-refresh--1-january-2027)
records the operating receipt.

## Final photo batch — 31 December 2026

Owner request: “there's a new batch of heading east photos. pls process and
upload those”. The new ignored folder is `photos/last-of-heading-east/`: 113
originals, comprising 98 stills and 15 MOV clips. None exactly matches a prior
still's SHA-256. Preserve all prior records, edits, Trash, album order, cover,
itinerary and saved places; add incrementally through the existing private-media
pipeline, with blank optional copy and real camera dates. Existing chronology
exceptions remain authoritative.

80 stills and ten clips fall within the current trip's ending on 2 December.
18 stills and five clips have later December capture dates. On **1 January
2027**, the owner clarified: “leave them out for now. for the one in budapest,
include it in the og budapest leg (etc for vienna if any)”. Include
`IMG_4708.jpg` (3 December, 09:16; reviewed Budapest GPS) in the original
Budapest album, retaining its real capture date. No later-December source has
Vienna GPS. The remaining 17 stills and five clips stay held; do not extend the
itinerary or assign them to Timișoara by default. This resolves the earlier
album-scope question without adding a stay. Camera GPS also identifies transfer-day photos in the
departing city and several Kraków/Budapest photos outside their existing stay
dates. Preserve their actual capture dates and review city membership separately.

As of **1 January 2027**, all **81 stills** are privately uploaded and
checksum/MIME verified, with `assetStatus: published`; **ten videos/posters** are
now privately uploaded and verified too (20 objects, 128,397,447 bytes).
Existing 271 still records, 388 photo overrides, 60 Trash
choices, old relative album orders, cover, stories, routes and four prior video
records are unchanged. The source preview has 305 visible media items; the
live public release now exposes 292 stills/13 clips (305 items), including the
ten clips authorized after the budget review.

| City album | Added stills |
| --- | ---: |
| Warsaw | 11 |
| Kraków | 19 |
| Zakopane | 5 |
| Bratislava | 11 |
| Budapest | 25 |
| Oradea | 4 |
| Sighișoara | 4 |
| Brașov | 2 |

Camera GPS review corrects departing-city assignments on 10/13/14/26 November,
puts the 1/12 November Kraków images in Kraków, and retains the actual 2 December
timestamps on the two Budapest images. These are photo assignments, not new
stays or an itinerary revision. Existing photo copy/Places links remain intact;
new optional copy is blank. No exact source-hash repeats were found against
the previous still collection, and the first 76 decoded stills have no identical
oriented pixel hashes. Different edits and adjacent frames are retained.

Native ImageIO command-line conversion failed in the 31 December restricted session.
The 76 non-RAW files use full-canvas FFmpeg HEVC decoding or ordinary Sharp
decoding; all were checked for nonblank pixels and upright orientation on four
private contact sheets. Responsive WebP and original-canvas AVIF copies pass
the existing publisher's size/hash/metadata checks: 303 objects, 121,626,528 bytes.
All ten bounded H.264/AAC clips/posters also pass local publication checks:
20 objects, 128,397,447 bytes. Original bytes are retained and all 113 source
hashes are reverified. This one-off preparation does not change the shared
importer's default decoder.

On 1 January native Quick Look successfully rendered
`cgc_00032.DNG` (14 November, 12:50),
`cgc_00135.DNG` (17 November, 14:52), `cgc_00148.DNG` (18 November, 14:18), and
`cgc_00155.DNG` (18 November, 14:45) at the verified original oriented resolution,
3024 × 4032. All four are visually reviewed and merged into their original
Bratislava/Budapest albums. No smaller embedded preview or different RAW renderer
was substituted. Together with `IMG_4708.jpg`, the complete still batch now passes
the publisher's local checks: **323 objects, 130,196,743 bytes**. The ten clips
bring the total to **343 objects, 258,594,190 bytes**. Two supplied stills have no GPS:

| Filename | Actual capture time | Current outcome |
| --- | --- | --- |
| `IMG_4650.PNG` | 26 November 2026, 11:22 | Prepared in Brașov, explicitly unlocated |
| `IMG_4797.HEIC` | 10 December 2026, 10:47 | Held with later December material; unlocated |

Checks on 1 January: all **975 tests**, actual Worker runtime, production build, publisher dry runs,
preservation and diff checks pass with local-server access.
The old fixed 214-item fixture assertion now checks complete source membership
as batches grow; its placement/preservation checks pass. Browser review is
now complete on desktop and a 390 × 844 phone viewport: 305 visible items,
Budapest's real 3 December capture date within the original November album,
full-resolution/upright stills, cross-city navigation, advancing native Cluj
video playback without errors, and Back to its city map. No console errors
captured. Contact-sheet, automated and responsive-browser review are not
physical-device certification.

The owner approved renewing the existing Wrangler authorization on 1 January
and completed browser consent. All **323 still-photo objects** (130,196,743
bytes) are privately uploaded and remotely checksum/MIME verified. No bucket
policy changed. The ten clip uploads were stopped before any object write:
Cloudflare reports **34,139,237,524 bytes across the account**, above the
publisher's existing 9 GB safety ceiling; these clips would add 128,397,447
bytes. Account-wide usage does not establish this atlas bucket's size. Their
prepared sources initially stayed local pending the owner's storage/hold choice.
The 17 later stills/five clips remain excluded
by owner direction. Terminal Git fetch succeeds and remote main still matches
the starting `a1fab54`. Matching Worker indexes are deployed as
`528b8fe8-1847-49ec-ba27-efff365c3d7b`, with prior
`26e6b633-287b-4e63-a92e-28b34b02ed45` retained as rollback reference.
Photo release `dad2f07` is published through successful
[Pages run 53133130416](https://github.com/gravelcycles/travels/actions/runs/53133130416).
All six changed public HTML/data files match the tested release bytes. Fresh
remembered-access browser checks confirm the 3 December Budapest photo in its
original November album at 4032 × 3024 and upright Bratislava RAW at 3024 × 4032
on a 390 × 844 phone viewport, with 295 visible items and no captured console
errors. Anonymous new WebP/AVIF/thumbnail and existing video requests remain
401/no-store. All still-photo work is complete. In the same day's follow-up, the owner asked
to raise the cap and explicitly approved **40 GB and publishing the ten clips**
after the account-wide usage and storage cost explanation. The shared
[O14 budget](OWNER_DECISIONS.md#standing-decisions-and-acceptance-checks)
supersedes the 9 GB guard. All ten clips/posters are now uploaded and remotely
checksum/MIME verified, with all 975 tests, build and actual Worker runtime
checks passing. The generated Worker indexes remain identical; the deployed
gateway supports these clips. Clip/budget release `e6a0ee5` is published through
successful [Pages run 53134911117](https://github.com/gravelcycles/travels/actions/runs/53134911117).
All five changed public HTML/data files match the tested release bytes. Fresh
remembered-access browser checks started all ten new clips successfully (five
desktop, five at 390 × 844): readyState 4, playing, elapsed time above zero and
no media error. No console errors captured; phone Back returns to the Sighișoara
map with four photos/one video and the temporary viewport is reset. Anonymous new
clip/poster requests remain 401/no-store. This is responsive-browser smoke coverage,
not an entire watch-through or physical-device certification. All authorized
media publication is complete.
This does not change the separate hold on 17 later stills/five clips.
Exact file outcomes, metadata, source/preservation checks and resumable prepared
records stay ignored under `build/last-heading-east-intake/`. See
[WIP](../WIP.md#heading-east-final-photo-batch--31-december-2026) for the exact
next action and remaining verification.

## Final Romanian stops — 1 December 2026

Owner direction: “we're ending the trip in timisoara”, followed by the final
stay dates below. The same-task clarification, “everything by train except
oradea to cluj”, confirms train for the remaining Romanian legs and retains
the existing FlixBus leg to Cluj-Napoca. No departure or precise railway
corridor was supplied.

| Stay | Arrival–departure, 2026 |
| --- | --- |
| Oradea | 19–22 November |
| Cluj-Napoca | 22–23 November |
| Sighișoara | 23–26 November |
| Brașov | 26–28 November |
| Arad | 28–29 November |
| Timișoara | 29 November–2 December |

The typed Sighișoara end “36” is interpreted as **26 November**, matching
Brașov's supplied arrival; this is a recorded typo interpretation, not a
separate owner-confirmed correction. Timișoara is the final stay and `endDate`
becomes **2 December 2026**. Remove the separate Sibiu stay and all planned
stays after Timișoara, with their unused routes, geometry and itinerary places.
This supersedes the 20 November onward/TBD plan and the itinerary summary
below. Retain existing stay IDs and all traveler copy, media, album order,
photo pins and overrides; Arad receives its own new stable stay ID. A railway
passing through a city does not add a stay there.

Acceptance: 24 dated stays ending Sighișoara → Brașov → Arad → Timișoara,
no TBD tail or southward map extension, and no navigation after Timișoara.
Check transfer-date matching into each arriving city, the cross-month final
range, network geometry and desktop/phone navigation. Implementation,
verification and publication status live in
[WIP](../WIP.md#final-romanian-stops--1-december-2026).

The final map has **24 stays and 36 legs (29 rail, seven bus)**. All 34
unaffected route lines are unchanged. Brașov → Arad joins the reviewed
Brașov–Sibiu line to the Sibiu–Arad prefix of the former Timișoara leg;
Arad → Timișoara reuses its remaining suffix, including the reviewed local
OSM railway graph. The Sibiu join is identical and Arad splits at an existing
station vertex: no connector, rerouting or resimplification is introduced.
Measured lengths are **474.4 km** to Arad and **63.7 km** to Timișoara.
Sibiu remains only a shaping anchor in the representative rail corridor,
without a stay or an asserted transfer.

[MÁV's Arad route table](https://www.mavcsoport.hu/sites/default/files/upload/page/nk_mnr_arad.pdf)
supports the Brașov–Sibiu–Simeria–Arad and Arad–Timișoara topology. It is used
as corridor evidence, not a date-specific timetable result. The owner confirms
the mode; the exact train, track, routing and transfers remain unrecorded.
[CFR's November works notice](https://www.cfrcalatori.ro/comunicate/modificari-in-circulatia-trenurilor-ca-urmare-a-lucrarilor-efectuate-de-catre-cfr-sa-pe-sectiunea-sag-aradu-nou/)
ends before the supplied 29 November leg and is not evidence of a replacement
bus on that date. Original provider queries, source hashes and local graph
provenance remain nested in the [route manifest](../content/route-sources/backpacking-europe-heading-east.json),
alongside the exact derivation and split vertex. Geometry input counts and
distances for the derived legs refer to the already reviewed slices; the
original unsimplified response diagnostics stay in their source provenance.
No photo, saved-place, video or override source changes are required.

Verification: all **974 tests**, the production build and strict route build
pass (36 lines preserved, zero warnings). Source comparisons confirm all 34
unaffected lines, retained place records, traveler copy and media are unchanged;
the final two lines exactly reproduce their reviewed source slices. Transfer
matching now reaches the arriving city on 23, 26, 28 and 29 November and keeps
2 December within Timișoara. Desktop/390 px internal-browser checks show the
six supplied date/mode rows, Arad's map/travel details, the final empty-media
state and disabled Next navigation without captured console errors. This is
responsive local-preview coverage, not physical-device or exact-service
certification. Published implementation `49f4a31` through successful
[Pages run 46650131226](https://github.com/gravelcycles/travels/actions/runs/46650131226).
Six fresh public HTML/data files match the tested release; a fresh public guest
browser confirms the six final date/mode rows, 24 stays and Timișoara's disabled
Next control without captured console errors. The main working checkout is
synchronized and the temporary preview server is stopped. No requested work
remains; the linked WIP entry retains the delivery receipt.

## Slovakia, Hungary and Romania update — 20 November 2026

Historical release receipt: the onward order, undated tail, end date and counts
are superseded by [the final Romanian stops](#final-romanian-stops--1-december-2026).
Retained earlier dates, mode evidence and geometry provenance remain relevant.

Owner direction: “some dates have solidified and some routes have changed
slightly … figure out train/buses accordingly”. Confirm Bratislava **13–14
November**, Budapest **14–19 November** and Oradea **19–22 November 2026**.
Add **Cluj-Napoca, 22–23 November**, reached from Oradea by **FlixBus**, then
**Sighișoara → Brașov → Sibiu → Timișoara**. The same-task owner correction
“update: cluj is just 22-23” replaces the initial tentative 22–24 range.
Use the corrected supplied range without a TBD flag; Sighișoara and all
later stays remain undated/TBD. The owner explicitly specifies train
to Sighișoara and Brașov; research the other connections under the standing
rail preference. Continue the existing itinerary from Timișoara through
Belgrade, Zagreb, Ljubljana, Lake Bled, Split, Dubrovnik, Sarajevo, Ohrid,
Qeparo and Athens, with no invented stay dates or bookings.

This supersedes the 11 November undated Bratislava/Budapest/Oradea tail and
the direct Oradea → Sibiu proposal. Preserve stable existing event IDs,
retained geometry, traveler copy, albums, media assignments, pins and edits.
`endDate` follows the last supplied date, **23 November**. Stay certainty does not prove
an exact service, departure or ticket.

Acceptance: 34 stays in this order, four newly supplied date ranges,
corrected Cluj dates and FlixBus incoming leg, then rail to Sighișoara,
Brașov and Sibiu; remove the superseded Oradea–Sibiu line from journey,
manifest and geometry. Check full network reconstruction, retained media and
both desktop/phone navigation before publishing. Research, implementation
and delivery are recorded in [WIP](../WIP.md#slovakia-hungary-and-romania-update--20-november-2026).

Researched connections (checked 20 November; no personal departures selected):

| Leg | Mode and candidate corridor | Evidence / remaining choice |
| --- | --- | --- |
| Bratislava → Budapest, 14 November | Direct rail via Nové Zámky, Štúrovo, Szob and Vác to Budapest-Nyugati | [MÁV international table](https://www.mavcsoport.hu/sites/default/files/upload/page/nk_mnr_praha.pdf); retain reviewed geometry, exact train unknown |
| Budapest → Oradea, 19 November | Rail via Cegléd, Szolnok, Püspökladány and Biharkeresztes | [MÁV border table](https://www.mavcsoport.hu/sites/default/files/upload/page/nk_mnr_nagyvarad.pdf) lists connecting Budapest trains and Püspökladány–Oradea services; allow a change at Püspökladány rather than claiming a booked through train |
| Oradea → Cluj-Napoca, 22 November | FlixBus; representative road reconstruction through Aleșd, Ciucea and Huedin, then DN1J/DN1F toward Baciu | [FlixBus route](https://www.flixbus.com/bus-routes/bus-oradea-cluj-napoca) lists several terminals and a minimum 2h45m; neither a dated departure nor the coach's exact streets is verified |
| Cluj-Napoca → Sighișoara, after Cluj's 23 November departure | Train via Câmpia Turzii, Războieni, Teiuș, Blaj, Copșa Mică and Mediaș | [CFR Cluj board](https://bilete.cfrcalatori.ro/ro-RO/Statie/Cluj-Napoca); no invented Sighișoara stay dates or selected train |
| Sighișoara → Brașov, TBD | Train via Rupea, Racoș, Augustin and Feldioara | [CFR Sighișoara](https://bilete.cfrcalatori.ro/ro-RO/Statie/Sighisoara) and [Feldioara](https://bilete.cfrcalatori.ro/ro-RO/Statie/Feldioara) boards; reconstructed existing loop, not an assumed new tunnel |
| Brașov → Sibiu, TBD | Train via Codlea, Făgăraș, Avrig, Podu Olt and Tălmaciu | [CFR Sibiu board](https://bilete.cfrcalatori.ro/ro-RO/Statie/Sibiu); rail candidate under the standing preference, no required transfer asserted |
| Sibiu → Timișoara, TBD | Retain the reviewed rail candidate via Vințu de Jos, Simeria and Arad | Existing [Romanian evidence](#evidence-and-limitations); check works and actual connections once dated |

The CFR search index exposes recent station itineraries, while direct static
page reads return only the planner shell. This establishes candidate corridors,
not a successful date-specific booking search. The four new lines use full
OpenRailRouting/OSRM network responses, simplified at 0.00003 with five-decimal
coordinates. Measured distances: **156.0 km** bus to Cluj, **199.3 km** rail to
Sighișoara, **127.2 km** to Brașov and **148.5 km** to Sibiu. There are now
**34 stays and 53 legs (33 rail, 20 bus)**; all 49 retained lines are identical.
The previous Oradea–Sibiu line is absent from journey, geometry and manifest.

Rail endpoints are within 45 m of sourced stations; shaping anchors snap within
28 m. Largest raw gaps (up to 3.10 km) remain the provider's straight railway
sections; no artificial densification is applied. The representative FlixBus
terminals are **Oradea Autogara Intrans** and **Cluj Autogara Fany**, taken from
the operator's map links. Snapped road endpoints are 20 m/7 m from those
terminals but 3,774 m/439 m from the journey's rail-station pins. Keep the gaps
honest; no walking connector, extra visit or booked terminal pair is invented.
The shortest road reconstruction is a candidate and may differ from the actual
coach. Exact requests, OSM station sources, hashes, point/length diagnostics and
these limitations are retained in the [manifest](../content/route-sources/backpacking-europe-heading-east.json).
Raw responses and rejected shaping-point road variant remain ignored in
`build/route-inputs/backpacking-europe-heading-east/romania-20261120/`.

Verification: all **971 tests** and the production build pass; strict routing
preserves all 53 lines without warnings. Source comparisons preserve every
existing stay ID/story, media record, album assignment, Places entry and
photo/day/route override. Internal-browser checks at 1440 × 1000 and 390 × 844
show the corrected dates/order, four detailed new corridors, selected transport
colors and TBD styling, deliberate empty-media states, travel rows and onward
navigation with no captured console errors. Implementation `072ac59` is
published through successful [Pages run 44802318477](https://github.com/gravelcycles/travels/actions/runs/44802318477).
Six fresh public HTML/data files match the tested release; the fresh public
guest browser shows the corrected Cluj range, all 34 stops and the revised
Romanian order without console errors. The [WIP receipt](../WIP.md#slovakia-hungary-and-romania-update--20-november-2026)
records delivery. No physical-device or exact-service certification is claimed.

## Kraków and Zakopane dates — 11 November 2026

Historical release receipt: its Bratislava/onward date uncertainty and total
counts are superseded by the [20 November update](#slovakia-hungary-and-romania-update--20-november-2026).
Kraków/Zakopane dates and the Poprad connection remain current.

Owner correction: “krakow 6-10 (not 11), then zakopane (10-13) then bratislava”.
Kraków is **6–10 November 2026**; add **Zakopane, 10–13 November**, then retain
Bratislava and the onward itinerary with dates TBD. This supersedes the
1 November Kraków departure of 11 November and direct Kraków → Bratislava
sequence only. Keep Kraków's stable event ID, every existing photo assignment,
saved copy, pin, album order and all unrelated itinerary content. The journey's
last confirmed departure and `endDate` become **13 November**.

Owner follow-up in the same task: “we will take flix to poprad and then train
to brat”. Bratislava's incoming travel is **FlixBus Zakopane → Poprad**, then
**train Poprad-Tatry → Bratislava**. Poprad is a transfer, not a separate stay.
Kraków → Zakopane remains a researched rail
candidate under the trip's standing rail preference, rather than an owner-
confirmed service. Confirmed stay dates and chosen onward modes do not establish
bookings, departure times or the exact road/track used.

The 50 preserved network legs (31 rail, 19 bus) include three new lines:
Kraków → Zakopane **135.9 km**, Zakopane → Poprad **72.6 km**, and
Poprad → Bratislava **341.0 km**. All 47 unrelated geometries remain identical;
the superseded direct Kraków → Bratislava line is removed from source, manifest
and public output. The FlixBus terminal endpoints remain 137 m from the adjacent
rail-station pins; no walking connector or road onto a railway platform is drawn.

Primary corridor evidence: [Koleje Małopolskie timetables](https://kolejemalopolskie.com.pl/pl/rozklad-jazdy/rozklady-kolejowe/krakow-glowny-zakopane),
[FlixBus Zakopane–Poprad](https://www.flixbus.com/bus-routes/bus-zakopane-poprad),
[FlixBus N1365 timetable](https://cdn-cf.cms.flixbus.com/drupal-assets/2026-03/N1365%20RJ%20od%202026.03.30.pdf)
and [ŽSR tables 180/120](https://www.zsr.sk/sluzby-verejnosti/pre-cestujucich/cestovny-poriadok-2025-2026). Exact operator sources, OSM station nodes, network
requests, hashes, vertex/length checks and limitations are retained in the
[route manifest](../content/route-sources/backpacking-europe-heading-east.json).

Acceptance: 31 stays, Kraków 6–10 November followed by Zakopane 10–13 November,
then Bratislava with two incoming legs in bus/train order and no Poprad stay.
All fifteen stays from Bratislava remain undated/TBD. Existing media and edits
remain unchanged; transfer-day photo intake on 10 November defaults to Zakopane
without moving previously assigned photos. Geometry, source review and delivery
checks are tracked in [WIP](../WIP.md#kraków-and-zakopane-dates--11-november-2026).

Verification: all 955 tests pass after integrating current main and its shared
controls update. Strict routing preserves all 50 routes with no warnings;
production build and diff checks pass. Desktop and 390 px browser checks confirm
correct dates/order, the empty Zakopane state and both Bratislava travel rows.
Saved media, photo/comment eligibility and Worker indexes are unchanged.
Published `3ceaa1e` through successful
[Pages run 42981346025](https://github.com/gravelcycles/travels/actions/runs/42981346025).
Six fresh public HTML/data files match the tested release bytes; the public
browser confirms both date ranges and the Poprad bus/train transfer without
console errors. Primary Studio sources are synchronized and rebuild cleanly.
The [WIP receipt](../WIP.md#kraków-and-zakopane-dates--11-november-2026) retains
the delivery evidence and verification limits. No requested work remains.

## Vienna photo cleanup — 3 November 2026

Owner follow-up after editing in localhost Studio: “deleted a couple of photos.
pls update”. The saved source differs from the last release in exactly two
`trashed: true` fields, both in Vienna:

| Photo ID suffix | Capture time on 31 October |
| --- | --- |
| `upload-45558162b72ea4a90efd` | 16:45 |
| `upload-6d238f9b0292a3896d88` | 17:51 |

Both IDs use the `backpacking-europe-heading-east-` prefix. Honor these removals
through the existing recoverable Trash flow; originals and derivatives remain
private. All other overrides, notes, pins, album order, cover and trip/video
sources are unchanged. The latest Studio recovery snapshot is clean with no
unfinished photo fields. The reader now has **211 stills + three videos = 214
items**; Vienna has five stills and its retained video. The earlier counts below
describe their dated releases. Verify the two photos are absent from the public
photo arrays and Vienna album while IMG_3883 stays restored and the 32-second
Forni clip stays hidden. Release checks are recorded in [WIP](../WIP.md#vienna-photo-cleanup--3-november-2026).

## Remove the last Forni clip — 3 November 2026

Owner follow-up: “remove the last forni di sopra video … the 32 second one”.
Hide `backpacking-europe-heading-east-video-6652cc4e8af2dd47f003`, the portrait
`B8A7934C-B9EC-44F8-9B52-157B1816CFBF.MP4`, whose reviewed duration is
31.507667 seconds and camera capture is 26 October 14:51:40. This supersedes the
2 November inclusion of that clip only. Preserve its private original,
derivatives and recoverable source record (`hidden: true`). The reader must omit
it from all albums, previews, counts and public video bundles. The remaining
213 stills and three clips keep their saved content/order; Forni has 35 stills
and two clips (positions 15 and 17), Vienna seven stills and one clip. The
retained Forni sequence is IMG_3838 → IMG_3849 video → IMG_3850 → A001 video →
IMG_3856. All earlier four-clip counts below describe their dated release.
The same follow-up's shared play-icon preference is recorded in the
[owner decision](OWNER_DECISIONS.md#fullscreen-photo-controls-and-focal-zoom--16-october-2026).

## Fullscreen media fit and clip placement — 2 November 2026

Owner follow-up after the recovery release: “there's some sizing issues with
the vids and photos. you should be able to see the full photo in full screen.
also insert vids where they should be within the trip by timestamp (ignore out
of place photos, etc)”. Fit the complete unzoomed media in the viewer. Insert
the four clips by their actual camera capture times within their assigned
Forni/Vienna albums. Preserve the still-photo sequence and assignments even
where a photo's timestamp appears out of order; do not move or re-sort those
photos. This supersedes appending these clips after all stills. Capture evidence
and private asset publication remain as recorded below. The validated optional
`takenAt` values are 26 October **14:47:49**, **14:48:56**, **14:51:40** and
30 October **06:51:57**, in journey-local camera time. Forni's sequence is
IMG_3838 → IMG_3849 video → IMG_3850 → A001 video → B8A… video → IMG_3856;
Vienna's IMG_3985 video precedes IMG_5973. All 213 stills and their relative
order/assignments remain unchanged; no Trash or notes change.

Fixed portrait player overflow (960 × 1707 inside a 960 × 720 shell) and fitted
phone media around visible controls. Desktop player now remains 960 × 720;
phone-landscape reference photos and native videos fit between y=102 and y=260
at 844 × 390. Browser checks cover portrait/landscape, zoom, resize, location,
photo/video switches and the reference/demo/populated fresh draft. All 914 tests
and the production build pass. Complete: published `aab5362` through successful
[Pages run 41523801258](https://github.com/gravelcycles/travels/actions/runs/41523801258).
All 14 changed public outputs match the tested bytes. Fresh live checks confirm
the bounded portrait player, complete phone-landscape IMG_3883, Forni positions
15/17/18, Vienna's first clip, and advancing private video playback without media
errors. Anonymous clips/posters remain 401/no-store. Primary Studio's scoped
sources/order/player and current guidance are synchronized; its 60 targeted tests
and build pass. Unrelated working files and the original branch/HEAD are retained.

## Restored photo, recovered edits and videos — 2 November 2026

Owner follow-up: “please add back IMG_3883 (i removed it)”, “did you cut out
the videos??? i thought we supported them”, and “i also made a bunch of edits.
please add them back”. This authorizes restoring that one photograph, recovering
the latest Heading East edits, and processing/publishing all four supported clips
in `photos/venice-vienna ish/`. It supersedes the earlier same-day clip hold and
the latest draft's Trash choice for `IMG_3883.HEIC` only. Preserve every other
removal, exact traveler note, pin, order and saved edit; do not restore all Trash.
The owner subsequently explicitly approved uploading these four named clips to
the existing private R2 bucket with the same protected access as trip photos.

The primary saved sources initially matched the published release; the newer
edits were in the 19:51 UTC Heading East recovery snapshot, not lost from the
manifests. Recovered through Studio's ordinary flow. An intervening save placed
IMG_3883 in Trash; the explicit owner restore resolves that field to the draft's
restored value. Other fields merge normally. Preserve the original snapshot and
local backups. The new Venice order is traveler-edited and takes precedence over
the earlier same-day chronology verification for that album.

The four source clips are `IMG_3849.MOV`, `A001_10261448_C080.mov`,
`B8A7934C-B9EC-44F8-9B52-157B1816CFBF.MP4` (26 October, Forni) and
`IMG_3985.MOV` (30 October, Vienna). Use actual QuickTime capture dates, rather
than later export/container dates. Titles are capture timestamps; captions stay
blank. Prepare bounded H.264/AAC copies and opening-frame posters, retain private
originals, verify orientation and playback, then publish through the existing
private media gateway. Video support already exists; no new viewer or access
policy is needed. Recovered six notes verbatim, 33 retained new Trash choices
and the Venice reorder; IMG_3883 is visible. Together with the 25 prior Trash
choices, 213 still photos remain visible. All 271 still-source records and
original derivatives are preserved. The four reviewed clips run approximately
35.3, 11.8, 31.5 and 15.1 seconds; the first three belong to Forni and the last
to Vienna. Their eight optimized objects total 24,860,703 bytes. Poster review
confirms the three landscape clips and one portrait clip are upright. The
publisher checks private access, account storage, bytes and hashes before any
clip enters the public bundle. All eight objects are uploaded and byte/hash
verified; account storage was 903,285,142 bytes before this 24,860,703-byte upload,
below the existing 9 GB ceiling. Desktop playback passed for all four clips;
responsive phone playback passed at 390 × 844. All 910 tests, the production
build and actual Worker runtime checks pass. All eight remote objects also pass
MIME verification. Matching gateway indexes are deployed as
`181409f3-bf05-4314-9b4c-b5110ad220eb` before Pages (rollback:
`2d7374c0-f95b-4a74-87d9-1393cd1558fd`).

Complete: published `277e87b` through successful
[Pages run 41518545583](https://github.com/gravelcycles/travels/actions/runs/41518545583).
All seven changed public outputs match the tested bytes. Fresh live browser
checks confirm IMG_3883 at 2400 × 3200 and all four private clips playing with
advancing time, readyState 4 and no media error. The viewer holds 213 stills plus
four clips; Forni has 35 stills/three clips and Vienna seven stills/one clip.
Anonymous video/poster access remains 401/no-store. Primary Studio sources,
private originals/metadata and eight derivatives are synchronized; its build
and 60 targeted tests pass. Unrelated pending work and the original branch/HEAD
are preserved. Phone playback verification is responsive browser coverage,
without a new physical-device certification.

## Kraków–Warsaw train and photo batch — 2 November 2026

Owner direction: “we ended up taking the 12:06 from krakow to warsaw today”;
redo the track and add `photos/venice-vienna ish/`, removing duplicates. The
owner explicitly asks the agent to determine the train. ÖBB's date-specific
planner, checked for 2 November 2026, identifies **Os 34132** Kraków Główny
12:06 → Zawiercie 13:12, then **EIC 4504** Zawiercie 13:34 → Warszawa Centralna
15:24. The regional train runs via Trzebinia, Jaworzno Szczakowa, Sosnowiec Maczki,
Dąbrowa Górnicza Ząbkowice and Łazy. The express uses the Central Rail Line and
stops at Warszawa Zachodnia. This supersedes the prior unset direct fast-train
assumption for this inbound journey only. Warsaw → Kraków on 6 November remains
unchanged. Timetable details are researched; actual delays and parallel tracks
are not independently recorded.

Sources: [ÖBB planner](https://shop.oebbtickets.at/en/ticket/timetable), searched
Krakow Glowny → Warszawa Centralna, 02.11.2026, departure 12:00; station coordinates
from [PKP PLK](https://portalpasazera.pl/KatalogStacji?stacja=Zawiercie). The two
new rail lines are 89.0 km and 252.7 km, reconstructed on OpenRailRouting's
standard-gauge network (OSM 1 November). Exact requests, response hashes, snaps
and diagnostics live in the route manifest; raw evidence stays in ignored
`build/route-inputs/backpacking-europe-heading-east/krakow-warsaw-20261102/`.
All 46 other lines remain unchanged. Zawiercie is a transfer, not a new stay:
30 stays, 48 legs, five incoming train rows for Warsaw.

Photo intake: 155 supplied files, comprising 151 stills and four video clips.
45 stills exactly match existing source hashes; two further exports repeat
`IMG_3850.HEIC` and `IMG_5933.HEIC`. Skip these 47 repeats without deleting
private originals or restoring Trash. Distinct adjacent shots remain distinct.
The remaining **104 new stills** include three DNGs: Salzburg 8, Innsbruck 10,
Bolzano 1, Venice 19, Forni 54 and Vienna 12. After merging, these albums hold
23, 16, 5, 35, 54 and 12 visible photos respectively. The 95 available camera
pins are reviewed against the actual city/excursion/transfer context. Keep all prior 167 intake
records, 25 Trash decisions, edits, saved places and cover. Expected visible
trip total after verified publication: **246**. Captions, notes and place labels
start blank. Camera GPS candidates require geographic review before saving;
missing GPS stays unlocated. At this earlier checkpoint four clips were held
for separate video review/intake. The later owner correction and explicit
private-upload approval above supersede that hold; the clips use the video
pipeline rather than the still importer.

The owner supplies **20 October 2026 at 13:09** for
`7B61E942-B2F4-45C7-8660-D78C6860AF7B_71BA6BE1-918D-498D-8B4E-3AC6574728BC.JPG`,
whose file has no embedded date. Assign it to Venice and preserve that owner
provenance separately from camera metadata. On 29 October, `IMG_3960.jpg` and
`IMG_3968.HEIC` remain in Forni because their GPS precedes departure; the two
Tarvisio photos belong to Vienna's incoming journey. Preserve actual timestamps
and insert new photos chronologically without changing existing relative order.

On 2 November 2026, the owner reaffirmed earliest-first ordering by capture
time for Salzburg, Innsbruck, Bolzano, Venice, Forni di Sopra and Vienna.
Preserve the saved relative order for equal timestamps. At that checkpoint,
all 145 visible photos across those six albums were already in order in the
saved overrides and Studio grids. Retain the
[saved Berlin exception](#saved-photo-and-metadata-publication--16-october-2026).

Nine new stills have no embedded GPS and must have no fabricated exact pin:

| File | Capture date/time | Album |
| --- | --- | --- |
| `IMG_5621.HEIC` | 11 Oct 10:48 | Salzburg (incoming train) |
| `7B61E942…JPG` (full name above) | 20 Oct 13:09, owner supplied | Venice |
| `79DB1CEF-AE4B-4C48-ADE6-27578265809D.DNG` | 24 Oct 08:34 | Forni |
| `8ED788F2-35DE-4E73-8B39-269FDB51075C.JPG` | 25 Oct 16:17 | Forni |
| `IMG_5942.HEIC` | 25 Oct 19:21 | Forni |
| `IMG_3803.HEIC` | 26 Oct 11:07 | Forni |
| `F4F1DAC8-A43A-4001-9953-124800412D08.JPG` | 26 Oct 14:51 | Forni |
| `4B591C21-B1AD-48D7-90FC-F127E04B3141.JPG` | 26 Oct 14:59 | Forni |
| `586BB2BE-1260-44D0-B62D-46C87C053B48.JPG` | 31 Oct 15:53 | Vienna |

All 416 optimized private WebP/AVIF objects (246,181,038 bytes) passed remote
SHA-256 and MIME verification. O01/O02/O03/O05/O08/O10/O11/O14/O15 inheritance
checks retain blank copy, explicit-only Place links, reviewed/missing pin states,
existing sidebar/fullscreen boundaries, chronology and cross-city navigation.
Actual-model desktop/phone automation passes; desktop browser review includes
the rail corridor, five travel rows, populated Forni album, a full RAW and an
unlocated image. Phone checks are automated, not physical-device certification.
All 910 tests, strict preservation of 48 routes, repeat builds and the actual
Worker runtime checks pass. Release `c511345` passed
[Pages run 41482521182](https://github.com/gravelcycles/travels/actions/runs/41482521182); eight freshly fetched public files match
the release exactly. The live browser confirms the train details and new private
full-photo/RAW rendering, with 246 visible photos. New WebP/AVIF URLs still reject
anonymous reads with 401/no-store. Worker version
`2d7374c0-f95b-4a74-87d9-1393cd1558fd` deployed both indexes before Pages.
Local Studio sources/assets match the addition, preserving all old photo edits
and unrelated working changes; its build and 13 targeted tests pass. The trip
record and deduplication workflow are current. No requested implementation or
publication remains; four clips and the nine absent GPS pins retain the boundaries
above. Detailed delivery and preservation receipts live in WIP.

## Vienna and Poland dates — 1 November 2026

The [11 November correction](#kraków-and-zakopane-dates--11-november-2026)
supersedes this release's Kraków end date and direct Bratislava connection.
The earlier Vienna/Warsaw dates and reviewed incoming geometry remain current.

Owner direction: “vienna is oct 29-nov 1”, then Warsaw “nov 2 - nov 6”,
Kraków “nov 6 - nov 11”, then “jump right to bratislava”. The first Kraków
night on 1 November is deliberately omitted as a stay: show its railway within
Warsaw's incoming travel. This supersedes the 20 October Vienna → Wrocław →
Warsaw → Kraków order and the undated status of Vienna, Warsaw and Kraków.
Remove Wrocław, retain the three existing city IDs and all other stay content,
and leave Bratislava and the onward itinerary undated/TBD. That release set the last confirmed
departure and journey `endDate` to 11 November; the
[11 November correction](#kraków-and-zakopane-dates--11-november-2026) now sets
Kraków to 6–10 November and adds Zakopane through 13 November before Bratislava. The gap between Vienna's
1 November departure and Warsaw's 2 November arrival represents travel; do not
extend either city or invent an extra event to fill it.

The owner specifies departure from Vienna at 11:10 on 1 November, three trains,
and the fast train from Kraków to Warsaw on 2 November. When asked for change
stations, the owner replied “you can figure it out”: research the operator
planner rather than asking again or inventing transfers. ÖBB's live planner,
checked for **1 November 2026**, confirms:

| Train | Route | Departure | Arrival |
| --- | --- | --- | --- |
| RJ 252 | Wien Hbf → Břeclav | 11:10 | 12:04 |
| EC 130 | Břeclav → Bohumín | 12:15 | 14:23 |
| IC 115 | Bohumín → Kraków Główny | 14:32 | 16:38 |

[Date-specific ÖBB search](https://shop.oebbtickets.at/en/ticket?cref=nightride&outwardDateTime=2026-11-01T11%3A10&stationDestName=Krakow&stationOrigName=Wien).
The operator lists the IC 115 corridor via Zebrzydowice, Czechowice-Dziedzice,
Oświęcim, Chrzanów Śródmieście, Trzebinia and Krzeszowice. Keep these distinct
from the retained Kraków–Bratislava proposal via Katowice. That release used the reviewed Central Rail Line in reverse for Kraków → Warsaw;
its unset departure is superseded by the [2 November correction](#krakówwarsaw-train-and-photo-batch--2-november-2026). Planner times are a checked timetable,
not confirmation of tickets or actual running.

The 47 legs (29 rail, 18 bus) preserve all 43 retained geometries exactly.
Vienna–Břeclav (89.2 km) and Břeclav–Bohumín (192.4 km) clip the reviewed
Vienna–Wrocław line at existing station-track vertices. The new Bohumín–Kraków
line is 138.2 km through the six operator-listed stations, reconstructed from
OpenRailRouting's standard-gauge network (OSM data 30 October), with station
node sources, exact request, response hash and diagnostics in the manifest.
Its 1,176 raw vertices simplify to 377, changing length by 0.013%; all request
station snaps are within 7 m. The 293.7 km Kraków–Warsaw line exactly reverses
the retained Warsaw–Kraków Central Rail Line. Other routes, Forni buses and
the Kraków–Bratislava proposal are unchanged. Raw research and comparison files
are ignored under `build/route-inputs/backpacking-europe-heading-east/poland-20261101/`.

Acceptance: 30 stays, Vienna/Warsaw/Kraków dates exactly as supplied, only one
Kraków stay (after Warsaw), no Wrocław, four incoming train rows for Warsaw,
and retained Kraków → Bratislava travel. All existing photos, saved copy,
Forni bus corridors and unrelated geometry remain unchanged.

Verification: all 910 tests pass, including independent fresh-city gap/photo/
calendar regressions and reference/demo inheritance. Strict routing preserves
47 legs without warnings; repeat builds are byte-identical. Actual-trip
desktop/phone renderers show the four correct train rows. Desktop browser
review confirms the dates, stay list and full incoming corridor. Phone coverage
is automated; no physical-device check is claimed. Released as `e962141` through
successful [Pages run 41288815485](https://github.com/gravelcycles/travels/actions/runs/41288815485).
Six freshly fetched public HTML/data files match the tested release exactly,
and a fresh public browser view confirms the requested dates/order and train
rows. The primary Studio copy is synchronized with a passing build and 58
targeted tests; all unrelated working files and its branch/HEAD are preserved.

Intake and research: 8 October 2026. The owner confirmed 2026 and corrected the
Rhine stops to Köln on 29–30 September, then Düsseldorf on 30 September–1 October.
Each city is one event. Taglines remain blank; the owner added the first seven
city stories in Studio on 11 October. The photo intake is recorded below.

## Saved places extension — 23 October 2026

Owner request: import Best of Europe places near the newly added Salzburg–Venice
locations. Reopened [the shared list](https://maps.app.goo.gl/T9fLzATAEPPBb7k78),
now **49 entries**, and matched seven additions to the existing city stays:

| Assigned city | New saved places |
| --- | --- |
| Salzburg | Casa Napoli; Die Weisse |
| Venice | El Fradeo Quebrado; Hostaria alla Bandiera dal 2015; Mister Pizza Venezia Mestre; Caffè Cannaregio; Arcicchetti Bakaro |

The trip now has **27** curated places. Exact saved branch pins, addresses and
individual Maps CIDs were checked against the list. Positions remain
`approximate`, not surveyed entrances. Six pins are 0.47–2.23 km from their
city's station anchor; Mister Pizza is in Mestre, within Venice municipality,
9.30 km from Santa Lucia. Include that mainland branch under Venice rather
than creating a stay. No new matches were found in Innsbruck or Bolzano.
The eighth new list entry, Mosborough Miners Welfare in England, is outside
this trip. Earlier Trento/Verona and other detours remain excluded; proximity
to an incoming railway alone does not make a new city stay.

All seven are `saved` with explicit city `dayIds`, short factual descriptions
and list/individual source links. Die Weisse, Hostaria, Mister Pizza and Caffè
Cannaregio also retain checked operator sources. Casa Napoli's linked site
currently resolves to a reservation system, so its basic facts use the saved
Maps listing. No list-author reminders, Google reviews/ratings, presumed visits,
photo associations or new image references were imported. Existing 20 places,
56 venue images, albums, stories, cover, route geometry and owner edits remain
unchanged. This extends the original 10 October intake below; its original
41-entry/20-match counts describe that earlier snapshot.

The shared solid/TBD rendering correction follows O06: confirmed routes remain
continuous in overview, TBD gaps have no continuous casing, and selected days
and leg previews retain foreground priority. Stored network geometry and
itinerary confidence are unchanged. Tests cover both source orders and
reference/demo/independently populated city-draft inheritance. All 910 tests,
the production build and diff checks pass. Browser review covers the actual
142-photo journey on desktop and 390 × 844 phone: 27-place overview, the Venice
five-place filter, exact branch details, empty reviews and map-pin coexistence.

Published as `ae76e11` through successful
[Pages run 39912715119](https://github.com/gravelcycles/travels/actions/runs/39912715119).
Seven fresh public HTML/data/runtime files match the tested release exactly;
the live browser confirms all seven additions and 27 places. Local Studio also
retains the seven additions and applicable overlap correction without replacing
its pending source edits; its build and 73 targeted tests pass.

## Salzburg–Venice photo batch — 22 October 2026

Owner request: add and upload the new folder `photos/salzburg-venice/` to the
existing Heading East trip. All 41 supplied HEIC files have distinct original
SHA-256 hashes, with no matches in either existing intake manifest. Import
incrementally; retain every existing source record, saved edit, cover, story,
route, Trash selection and Berlin's explicitly saved ordering.

New albums: Salzburg 15, Innsbruck 6, Bolzano 4 and Venice 16, all in actual
capture-time order. Salzburg includes four 11 October photos from the Linz
transfer, assigned to the incoming Salzburg event without adding a city stay.
`IMG_3664.HEIC` (18 October, 11:03) remains in Innsbruck and `IMG_3687.HEIC`
(19 October, 11:11) remains in Bolzano because their camera GPS is still in the
departing city. The 18 October Brenner-corridor photo stays with Bolzano's
incoming journey. Capture dates, itinerary dates and exact GPS are retained.

Forty photos contain camera GPS, reviewed against the transfer/city/corridor
context before saving pins. No photo–venue links or location labels are inferred.
`IMG_3652.HEIC`, **17 October 2026 at 14:36**, has no embedded GPS and belongs
in Innsbruck. The owner subsequently requested the same GPS as the preceding
photo in its saved chronological album, `IMG_3638.HEIC` (16 October, 17:14).
Its saved pin is therefore **47.276266666666665, 11.394122222222222**, copied
exactly from that photograph. This is an explicit owner assignment, superseding
the initially unset pin; it is not camera GPS for `IMG_3652.HEIC`. Preserve the
original capture metadata, blank copy, album order and all other photo edits.
New captions, notes and place labels stay blank. Untouched originals remain
private; publish metadata-stripped WebP sizes and full-resolution AVIF through
the existing private Cloudflare pipeline. The current release has 101 visible existing photos and 25 recoverable Trash
records. Preserve those choices; the expected visible trip total is 142 photos. All 164 protected WebP/AVIF objects (89,536,726 bytes) passed remote checksum/MIME
verification; all 907 tests, the production build and actual Worker runtime
checks pass. Desktop and 390 px phone previews verify the new city albums,
blank copy, exact timestamps, grid return and unlocated city context. Deployment
and primary-Studio synchronization receipts are recorded in WIP. Release
`95175ba` passed [Pages deployment](https://github.com/gravelcycles/travels/actions/runs/39849720539).
Fresh public HTML/data matches the release and includes all 41 additions with
142 visible photos; private media/comments still reject anonymous reads.
The primary Studio checkout contains the same new data and verified assets,
with its unrelated pending work preserved.
The owner-assigned missing-pin correction is live in `49933ca` via successful
[Pages run 39850896347](https://github.com/gravelcycles/travels/actions/runs/39850896347).
All 907 tests/build pass; five fresh public files match the tested release and
confirm the two saved pins are identical. Local Studio carries the same edit.

## Route adjustment — 20 October 2026

Owner direction in “Update Europe trip route”: stay in Forni di Sopra from
23–29 October, reach it by train to Udine followed by buses, move Slovenia
between Zagreb and the remaining Croatia stops, and add Bratislava immediately
after Poland. The owner's initial “keep that section as is” clarification for
Vienna → Wrocław → Warsaw → Kraków superseded the 8 October order. Its Poland
sequence and undated status are now superseded by the
[1 November correction](#vienna-and-poland-dates--1-november-2026), which removes
Wrocław and omits the first Kraków night as a stay. Forni and Slovenia remain.

Current itinerary after Venice:
Forni di Sopra (23–29 October) → Vienna (29 October–1 November) →
Warsaw (2–6 November, via Kraków) → Kraków (6–10 November) →
Zakopane (10–13 November) → Bratislava
 (13–14 November) → Budapest (14–19 November) → Oradea (19–22 November) →
Cluj-Napoca (22–23 November) → Sighișoara (23–26 November) →
Brașov (26–28 November) → Arad (28–29 November) →
Timișoara (29 November–2 December), where the trip ends.

All 24 stays are dated, without a TBD tail. `endDate` is 2 December 2026.
The [1 December final itinerary](#final-romanian-stops--1-december-2026)
supersedes the Sibiu stay and the planned continuation beyond Timișoara.
The [20 November update](#slovakia-hungary-and-romania-update--20-november-2026)
retains the Slovakia/Hungary dates and earlier Romanian route evidence; the
[11 November correction](#kraków-and-zakopane-dates--11-november-2026) retains
the Poland dates and Poprad connection.
Retain the original eleven
city IDs/dates, existing photo albums, saved stories/notes, pins and ordering.
Udine and Tolmezzo are transfers, not overnight stays. The Venice rail corridor
passes through Mestre; no specific train departure has been selected here.

| Changed incoming stay | Reconstructed candidate corridor |
| --- | --- |
| Forni di Sopra | Train Venice–Mestre–Treviso–Pordenone–Udine; bus 100 Udine–Tolmezzo and bus 110 Tolmezzo–Ampezzo–Forni |
| Vienna | Bus 110 Forni–Tolmezzo, bus 100 Tolmezzo–Udine, then ÖBB Railjet via Tarvisio, Villach, Klagenfurt, the Koralmbahn, Graz, Bruck and Semmering (28 October correction) |
| Zakopane | Researched Kraków–Zakopane rail candidate (11 November addition) |
| Bratislava | FlixBus from Zakopane to Poprad, then rail from Poprad-Tatry (owner follow-up, 11 November; supersedes direct Kraków route) |
| Budapest | Remaining retained Bratislava–Štúrovo–Vác railway |
| Arad | Representative retained rail via Făgăraș, Sibiu, Vințu de Jos and Simeria; no Sibiu stay |
| Timișoara | Reviewed Arad–Timișoara railway suffix; final stay through 2 December |

### Matching Forni bus corridors — 28 October follow-up

The stay/leg counts below describe that release; current dates/counts are in
the [1 November correction](#vienna-and-poland-dates--1-november-2026). Its
reviewed Forni bus geometry remains current and unchanged.

Owner clarification: travel to/from Forni should use the “same bus routes”,
“100 to the 110”; fix the differing map lines. Inbound is **100 Udine → Tolmezzo,
then 110 Tolmezzo → Forni di Sopra**. Outbound is **110 Forni → Tolmezzo, then
100 Tolmezzo → Udine**, followed by the retained Railjet to Vienna.
[TPL FVG’s current list](https://tplfvg.it/it/servizi/nuoviservizi/area_udinese_revisione_orari_sett26/),
updated 26 October and checked 28 October, confirms 100 via the motorway and
110 through Ampezzo. No departure-specific timetable is newly asserted.

The earlier road reconstruction used off-motorway shaping anchors and created
false detours: 69.7 km inbound and 61.6 km outbound for line 100. Replace both
with independently routed A23 motorway corridors: 50.0 km inbound, 51.0 km
outbound. Reviewed road steps identify A23/Autostrada Alpe-Adria and the SS52
Tolmezzo approach. The corrected durable A23 anchors sit on the actual line.
Both directions now stay within 315 m of each other, including one-way urban
streets and separated motorway carriageways; those small legal differences
are intentional. Do not force exact reversal through one-way roads.

Line 110 already followed the same SS52 valley through Ampezzo in both
directions. Retain its reviewed 43.2/42.6 km geometry; the small directional
Tolmezzo street differences stay within 272 m. The manifest identifies services
100/110 for all four legs, preserves original/new request URLs and hashes, and
explains the superseded detours. Raw responses and review data are ignored in
`build/route-inputs/backpacking-europe-heading-east/bus-100-110-20261028/`.

Acceptance: exactly the same 100/110 services and physical corridor in both
directions, with a regression rejecting separation over 350 m. Updated source
and displayed distances must agree. All other geometry, 31 stays, confirmed/TBD
dates, photos, saved copy and Railjet remain unchanged; still 45 legs. Test/build,
strict preservation, fresh public files and local Studio synchronization are
recorded in WIP. The earlier same-day release below documents the initial Vienna
access correction; its bus geometry is superseded by this follow-up.

Delivered in `90273c1` through successful
[Pages run 40677073577](https://github.com/gravelcycles/travels/actions/runs/40677073577).
All 910 tests and strict/reproducible builds pass; six fresh public files match
the release exactly. Studio is synchronized with a passing build and 15 targeted
checks. All other trip/working data is preserved.

### Vienna access correction — 28 October 2026

The undated Vienna status and total counts below describe that release; the
[1 November correction](#vienna-and-poland-dates--1-november-2026) supersedes
those dates/counts while preserving these incoming legs.

Owner direction: “bus to udine and then train (railjet) to vienna”. This
supersedes the 20 October Carnia/Tarvisio bus-transfer choice and its timetable
below. Vienna’s incoming travel is Forni di Sopra → Tolmezzo → Udine by bus,
then Udine → Vienna by ÖBB Railjet. Tolmezzo and Udine remain transfers, not
stays. Rail passes Tarvisio, Villach, Klagenfurt, the Koralmbahn, Graz, Bruck and
Semmering. [ÖBB’s direct-service list](https://www.obb-italia.com/de/zugverbindungen/verbindungen-ab-italien),
checked 28 October, supports the Udine–Villach–Graz–Wien Railjet corridor.
Exact departures, bookings and travel-date works are not newly verified.

The initial correction restored the Tolmezzo–Udine road and full Udine–Vienna
railway from `93fc1f6`. The railway (493.5 km) remains unchanged; the same-day
100/110 follow-up above replaces the road detours while retaining line 110.
The manifest preserves original router requests, source hashes, restoration
and supersession provenance. Remove the superseded three bus legs and Boscoverde-start train,
and the now-unused Carnia/Tarvisio bus-transfer places. All other routes,
31 stay IDs/order/dates, photos, saved copy and overrides remain intact. Forni
is still confirmed through 29 October; Vienna and later stays remain TBD.

Acceptance: Vienna has exactly three ordered rows (bus, bus, train), ending
at Tolmezzo, Udine and Vienna; the note identifies Railjet. No old four-bus
transfer chain or 20 October departure time remains active. The atlas has
45 reconstructed legs (27 rail, 18 bus). Verify detailed geometry, source/output
parity, desktop/phone arrival and travel rows, strict preservation, full tests,
reproducible build and fresh public deployment. WIP holds the delivery receipt.

Delivered in `65b16e9` through successful
[Pages run 40675338999](https://github.com/gravelcycles/travels/actions/runs/40675338999):
all 910 tests/build pass, strict routing preserves 45 legs without warnings,
and six freshly fetched public files exactly match the tested release. The
actual-trip renderer passes desktop/phone three-row checks; browser visual
review was blocked by automatic private-photo origin approval. Studio is synced
with a passing local build and 15 targeted checks.

### Vienna access correction — 20 October follow-up

**Historical: superseded by the [28 October correction](#vienna-access-correction--28-october-2026).**

The owner supplied a route through Carnia and Tarvisio Boscoverde, replacing
our proposed backtrack via Udine. They clarified the pasted times are for
**20 October**, while the same route is available on **29 October**. Preserve
that distinction: do not present today's timetable as independently verified
for the 29th or turn Vienna's undated stay into a confirmed booking.

Reference supplied by the owner: leave Forni at 12:25, walk about 700 m/9 min
to Cella; bus 110 12:34–13:49 to Tolmezzo; bus 150 14:30–14:47 to Carnia station;
bus 200 15:20–16:29 to Tarvisio autostazione; bus 203 17:13–17:18 to Boscoverde;
allow about 6 min to reach the train; RJX 17:57–22:07 to Wien Hbf.
“Gemona” and “Valico di Fusine” are destination signs, not extra transfers or
stays. Stay aboard only until Carnia station and Boscoverde respectively.
The reference is 9h42 overall, with 41/33/44-minute bus connections and 39 minutes
from the last bus arrival to train departure (about 33 after the quoted walk).
These are useful buffers, not a transfer guarantee.

The lodging's exact starting point is not supplied; retain its walk duration
in the source note without drawing a fabricated path from the city anchor.
Cella is the actual outbound boarding stop in the reference; its exact stop
pin is not resolved in the map data. The retained Forni city anchor illustrates
the broad bus corridor, not the lodging or exact boarding point. Station access
is likewise separate from the rail line. Existing inbound Venice–Udine–Forni travel, all
stay IDs/dates, Poland/Slovenia order, photos and saved copy remain unchanged.

[TPL FVG's current regional timetables](https://tplfvg.it/it/servizi/nuoviservizi/area_udinese_revisione_orari_sett26/)
support the 110/150/200/203 corridors. The
[Trenitalia Pontebba notice](https://www.trenitalia.com/it/informazioni/lavori-programmati/20260928-linee-wien-hbf-tarvisio-bv-udine-trieste-cle-venezia-sl.html)
covers 28 September–9 November and warns of changed ÖBB train times on some
dates. This confirms relevant works, not the exact cause or effect of the
Google warning on the owner's particular train. Recheck the 29 October
connection in the operator planner before travel. All 907 integrated tests,
strict preservation of 47 legs and reproducible build pass. Desktop/390 px
checks show the five Vienna travel rows. Release `7ace011` passed
[Pages deployment](https://github.com/gravelcycles/travels/actions/runs/39389821508);
eleven fresh public files match the tested release exactly. WIP retains the
verification receipt. The 29 October timetable remains a separate travel check.

The return through Zagreb is a transfer within Split's incoming travel, not a
second city stay. Onward modes/corridors are proposals; no tickets, departure
times, transfer guarantees or additional dates are asserted.

Evidence checked on 20 October:
[TPL FVG's September service update](https://tplfvg.it/it/servizi/nuoviservizi/area_udinese_revisione_orari_sett26/)
lists bus 100 (Tolmezzo–Udine via motorway) and 110 (Pieve di Cadore–Forni–Ampezzo–Tolmezzo).
[ÖBB's Venice service page](https://www.oebb.at/de/reiseplanung-services/oebb-zugverbindungen/zugverbindungen-europa/venedig)
supports the Vienna/Graz–Venice Koralmbahn corridor.
[SŽ's Zagreb page](https://potniski.sz.si/en/international-travel/croatia-hr/zagreb/)
supports the Zagreb–Dobova–Ljubljana connection. Check travel dates for works,
including the Ljubljana–Lesce corridor; exact services remain unsettled.

The 20 October correction contained 47 reconstructed legs (27 rail, 20 bus), 31 stays and
about 10,578 km including TBD travel. Changed legs use full network responses from
OpenRailRouting (OSM data 20 October, `all_tracks_1435`) and OSRM (`driving`).
Bratislava's two legs and Lesce–Zagreb reuse reviewed coordinates by splitting
or reversing them, without smoothing. Unchanged geometry is byte-for-byte
identical as coordinate arrays. Remove the superseded Venice–Ljubljana,
Lesce–Vienna and unsplit Kraków–Budapest legs from source/manifest/geometry.
The 20 October Vienna correction removed Tolmezzo–Udine and Udine–Vienna;
the 28 October correction restores both unchanged and supersedes that removal.

Raw responses and the adjustment scripts are ignored under
`build/route-inputs/backpacking-europe-heading-east/adjustment-20261020/`.
The later Carnia/Tarvisio inputs are in the adjacent `tarvisio-20261020/` folder.
The three new bus legs follow reviewed road anchors, with Tolmezzo–Carnia about
12.2 km, Carnia–Tarvisio about 51.7 km and the station shuttle about 2.8 km.
Avoid snapping Camporosso to the parallel motorway tunnel: use its mapped road
bus stop. Boscoverde–Vienna clips the already reviewed railway at the projection
of the station node onto its rail segment (11 m offset), retaining all following
vertices and measuring about 404.8 km. No station/lodging walk is fabricated.
Failed Overpass exports were discarded; public Photon/OSM stop nodes supply
Carnia and the Tarvisio endpoints, with provenance retained in the manifest.
The committed manifest retains exact request URLs/coordinates, response hashes,
source date, derived-source identities, measured distances and uncertainty.
New endpoints are within 96 m of source anchors; rail-section joins are zero.
Udine's source anchor is the railway platform; the nearby bus road endpoint is
kept separate. Rail tunnel sections retain provider geometry. Road routing is
a reconstructed corridor, not a bus operator's GPS trace or exact terminal map.

Acceptance: Forni is available in the locked-in calendar and photo assignment
through 29 October; hiding TBD leaves twelve stays. The exact onward order,
continuous incoming leg references and detailed geometry must pass validation.
All 894 integrated tests and the production build pass; a repeated build is
reproducible. Desktop and 390 px checks verify the new stops, dates, travel
rows and confirmed-only filter. Release `20ff638` passed
[Pages deployment](https://github.com/gravelcycles/travels/actions/runs/39387171368);
eleven fresh public files match the tested release byte-for-byte. WIP records
the browser access limitation and the independent public-file verification.

## Later Studio photo selections and notes — 16 October 2026

The owner saved another Studio review and requested “pls publish my updates”.
The saved photo overrides add 19 recoverable Trash selections (two in Köln and
17 in Prague) and two traveler-written Prague notes. These supersede the prior
visible membership only; preserve source records, originals, album order, pins,
frames, capture dates and all other copy. The visible total is now 101 photos:
Luzern 9, Freiburg 17, Hamburg 16, Köln 8, Düsseldorf 1, Berlin 24 and Prague 26.
The earlier 120-photo count below describes that earlier publication.

Publish these saved overrides on current main and regenerate the public data,
comment eligibility and thumbnail-share index. Deploy the matching Worker before
Pages so removed photos are unavailable through both discussions and share
previews. No new media upload is needed. Verification must compare all saved
overrides and the visible membership with fresh public output; retain the two
notes exactly as entered. All 837 tests, the production build and real Worker
runtime checks pass. Exact-source and generated-data checks confirm the saved
selection, notes and unchanged remaining photo/route/day data. Published as
`75f4e04` through successful
[Pages run 38955013712](https://github.com/gravelcycles/travels/actions/runs/38955013712).
The updated Worker was activated first. Nine fresh public files match the tested
release exactly, including both notes; live browser counts confirm 101 total,
Köln 8 and Prague 26. All 19 removed photos reject discussion and share requests.
Retained private media still requires and accepts the existing access. WIP records
the Worker version and rollback receipt.

## Saved photo and metadata publication — 16 October 2026

The owner requested publication of the local photo data/metadata. Preserve the
saved notes, pins, zoom levels, Trash choices and album ordering in the photo/day
overrides. Six new Studio source records are retained: four visible photos are
assigned to Berlin, while two remain in recoverable Trash. Three previously
visible photos are also trashed. Originals and capture timestamps stay intact;
the July timestamps on the Berlin additions do not override the owner's saved
city assignment or placement among the October photos.

This saved Berlin order is an explicit exception to the chronological default
below. Do not automatically re-sort it from capture dates on a later build or
import. The other cities retain their existing relative ordering. Preserve the
already released opening description and other concurrent content.

Publish only the four visible additions through the existing private derivative
pipeline, then deploy the regenerated comments eligibility index before Pages.
The expected visible total is 120 photos: Luzern 9, Freiburg 17, Hamburg 16,
Köln 10, Düsseldorf 1, Berlin 24 and Prague 43. Verify the saved metadata and
ordering against fresh public bundles, including the absence of every trashed
photo. Published as `0cef1bb` through successful
[Pages run 38939110454](https://github.com/gravelcycles/travels/actions/runs/38939110454)
after 740 passing tests, a reproducible build and real Worker runtime checks.
All 11 visible derivatives (4,643,194 bytes) were checksum-verified remotely.
The matching Worker index was activated before Pages. Fresh public HTML and
metadata bundles match the release exactly; authenticated browser review confirms
Berlin's 24 photos and the new second photo with its actual timestamp and pin.
Anonymous photo/comment access remains denied. Studio's four published statuses
are synchronized; unrelated local work and update-announcement history remain
intact. WIP retains the full service/deployment receipt.

## Chronological city albums — 12 October 2026

The owner requested: “order them chrono-wise within each city”. Each populated
city album now combines both intake batches in ascending capture-date/time
order, using the existing `photoOrder` fields in `content/day-overrides.json`.
Equal recorded timestamps retain their previous relative order. This supersedes
the second batch's append-after-existing ordering and preserved first photos;
the first chronological visible photo becomes the city preview. The separate
journey cover, city assignments, actual timestamps, pins, frames, copy and Trash
choices remain unchanged. The August photos still belong to Luzern and the
six reassigned 30 September photos still belong to Köln.

Except for later explicitly saved ordering, including the 16 October Berlin
selection above, keep this chronological order when adding another batch: merge
new photos into their assigned city's sequence rather than appending a separate
batch. This is a trip-specific editorial choice, not a change to other trips'
reviewed album orders. Source orders retain trashed IDs so an explicit restore
returns them to their chronological position without restoring them now.

Acceptance: every city's visible album has nondecreasing `takenAt` values and
the same photo membership; generated overrides carry the exact saved order.
Verify all seven populated cities, both batches, earliest/latest photos and
the unchanged cover and other content before publication.

Validation: all 637 tests and the production build pass. The actual desktop and
phone viewer ordering/entry functions verify all 119 visible photos across the
seven cities; generated orders match sources exactly, with unchanged membership,
cover and non-order content. No image upload or Worker deployment is needed.

Published as `42dc9d9` through successful
[Pages run 38264639120](https://github.com/gravelcycles/travels/actions/runs/38264639120).
Fresh public Heading East HTML and the journey/photo/override bundles match the
release byte-for-byte; all seven live city albums pass the chronological check.

## Owner-supplied opening description — 11 October 2026

The owner replaced the generated itinerary-count subtitle with their paragraph
beginning “After a summer in Switzerland”. Store that text verbatim in the
journey's `subtitle`, with the later owner-authorized proofreading below; it is
the source for the opening description and other existing subtitle surfaces.
Do not replace it with a city-count or route-summary fallback. This does not
change dates, route evidence, place records or captions. The single opening
button follows the shared O06 whole-trip-map rule.

Published as `841bc0f` after 524 passing tests, a successful build and desktop/
390px opening checks. Pages run `38150354580` succeeded; fresh public HTML and
the opening runtime match the tested release.

## Day visibility filters — 11 October 2026

Owner request: a toggle in the Days section for “past, future locked in, and
future tbd”, also available from the full-trip view. This replaces this trip's
single Show TBD stops control. Implement through the shared viewer; do not
change saved dates, confirmation status, route accuracy or traveler content.

The implementation uses three independent, synchronized visibility toggles,
initially all on. Past includes today and city stays whose arrival has already
occurred, using the trip's time zone; this is calendar grouping, not evidence
of a visit. Future locked in uses dated upcoming events without TBD status;
Future TBD uses upcoming/undated TBD events. Both controls filter the same list,
map and albums. Keep original stop numbers and at least one populated
group visible. Verify desktop Days and full-trip map controls, the phone picker
and whole-trip map, including hiding the selected stop and restoring all stops.
See the [shared contract](../JOURNEY_WORKFLOW.md#tbd-stops-and-legs).

Later owner correction, 11 October: “horizontal in a row so it takes up less
vert space.” Both filter locations must keep the three toggles in one compact
row, including at 320px. Visible labels shorten to Past / Locked in / TBD, with
full future labels and the Past/today explanation available to assistive
technology. The explanatory paragraph no longer consumes visible vertical space.
This supersedes the initial stacked checkbox layout, not its filtering behavior.

Validation: all 523 integration tests and the production build pass. Desktop and
phone checks verify synchronized controls and the actual 8 past/current, 3 locked-in
and 18 TBD stays on 11 October. The reference, demo and independent city draft
retain shared behavior, including 320px and landscape checks. Full-trip Replay
remains disabled under O09. Private images were omitted in local map QA.
Published in `e58f939`; [Pages deployment](https://github.com/gravelcycles/travels/actions/runs/38149951215)
succeeded, and freshly fetched public HTML plus all five changed browser assets
match the tested release byte-for-byte.

The compact-row follow-up passed all 524 tests, the production build and desktop/
320/390px browser checks, including synchronized filtering from either location.
Published as `6073b0c`; [Pages deployment](https://github.com/gravelcycles/travels/actions/runs/38150899171)
succeeded, and fresh public Heading East HTML and shared CSS match the tested
release byte-for-byte.

## Owner-written city stories — 11 October 2026

The owner saved descriptions in Studio and requested their publication:
“ok saved some chagnes pls publish them. mostly content changes”. Seven
city stories now live in `content/day-overrides.json`: Luzern, Freiburg,
Hamburg, Köln, Düsseldorf, Berlin and Prague. Preserve the saved wording
with its informal voice and the later proofreading corrections below; this supersedes the earlier blank-story
state for those stops. The owner's blank taglines and all later stop stories
remain blank. Existing date labels and city titles are retained.

This is a content-only update through the shared story renderer. Photo
locations, Trash, assets, routes, saved places and the opening description
retain their existing sources. No image upload or Worker change is needed.

Validation after integrating current main: all **539 tests passed** and the
production build succeeded. Each
of the seven generated day overrides matches the owner-saved source exactly;
all other day overrides remain unchanged.

## Copy proofreading — 11 October 2026

The owner corrected “2.5 weks” to **“2.5 weeks”**, then asked to check and fix
other typos. This authorizes small spelling, capitalization, punctuation and
obvious grammar corrections to Heading East's new city stories and introduction.
It supersedes preserving the original typos, while retaining the owner's meaning,
informal voice, names and blank optional fields.

The Freiburg story now uses “Black Forest”, punctuation around “though”, and
“until the end”. The Düsseldorf greeting and Prague's “holy moly” sentence gain
commas. The introduction uses plural “bags”, “Düsseldorf” and “rail passes”.
No itinerary facts, personal names or other traveler wording are rewritten.
Validation: all 544 tests and the production build pass; only three story text
fields and the introduction changed in the content sources.

## Owner-reviewed photo locations — 11 October 2026

After editing the locations in Studio, the owner requested **“ok i updated all
locations. pls update and publish.”** The saved overrides now give every one
of the **119 non-trashed photos** a valid map location. The owner also moved
`IMG_3388.HEIC` to recoverable Trash; preserve that selection and its private
original. The 120 source records remain intact.

These owner-placed pins supersede the first batch's five unresolved locations
and the second batch's 75 missing-GPS review items below. Original GPS metadata
and intake status labels remain provenance; effective saved coordinates govern
current location completeness. Preserve the owner's place labels, zoom levels
and separately composed map frame. Captions, notes, capture timestamps, album
assignments, cover, itinerary and routes retain their saved values.

Visible album counts are Luzern 10, Freiburg 18, Hamburg 16, Köln 10,
Düsseldorf 1, Berlin 21 and Prague 43. All image assets were already published;
this release changes saved photo metadata, generated public output and the
comments eligibility index for the trashed photo. No image upload is required.

Release validation: all **518 tests passed**, the production build succeeded,
and the real Worker runtime passed authentication, protected-media and D1
comment checks. Generated data matches every saved photo override, includes
119 located photos, and excludes the trashed photo from both the public gallery
and comments index.

Publication verified: release `f30c96f` passed
[GitHub Pages deployment](https://github.com/gravelcycles/travels/actions/runs/38137058086).
A fresh public journey page and both photo-data bundles were fetched after
completion; their SHA-256 hashes match the release output, all 119 visible
photos have locations, and the trashed ID is absent. Private Worker version
`fbf39667-85d1-498b-8244-990752fb8c3a` was deployed before Pages with the reduced
comments index; anonymous comments access still returns HTTP 401.

## Second photo batch — 11 October 2026

The owner requested intake of `photos/euro-eastbound-2/` and a list of photos
without locations. The folder contains 78 stills (77 HEIC and one JPEG).
Two original SHA-256 hashes match photos already in the first batch:
`snapseed_camera_capture_20260926_162059_473.HEIC` and
`snapseed_camera_capture_20260926_180426_392.HEIC`. Keep their existing IDs and
edits; add the remaining 76 through the separate incremental upload manifest.

Only `IMG_3388.HEIC` among the new files has camera GPS, in Hamburg. The other
75 have no GPS and were kept unlocated at intake. The owner subsequently
placed all 75 pins in Studio; see the current location review above. The
[filename and capture-date checklist](HEADING_EAST_PHOTO_LOCATIONS_BATCH_2.md)
retains the original review inventory. Do not infer future missing locations
from other photographs, filenames or nearby venues.

Nine photographs predate the trip calendar (28–30 August). The owner explicitly
answered **“Add them to Luzern”** on 11 October. Assign those to the existing
Luzern album, preserve their actual timestamps, and leave itinerary dates and
route geometry unchanged. The owner also confirmed **“Put all six in Köln”**
for the unlocated 30 September photos, overriding the calendar's Düsseldorf
arrival assignment. Other photos follow the capture-date calendar.

All captions, notes and location labels began blank. Preserve the original
44 photos and subsequent owner edits to pins, labels, frames, order and cover. New derivatives use the
existing private 480/1280/full-size WebP pipeline, capped at a 3200 px longest
edge. The original files and complete metadata remain ignored/private.

Intake verification accounts for all 78 unchanged source checksums, 76 new IDs
and two exact duplicates. At intake, new photos appended within their assigned
albums in capture order, preserving the existing first photos and cover. The
[12 October correction](#chronological-city-albums--12-october-2026) supersedes
that batch ordering. Combined album
counts are Luzern 10, Freiburg 18, Hamburg 17, Köln 10, Düsseldorf 1, Berlin 21
and Prague 43 (120 total).

Applicable inheritance checks: O01/O02/O05/O10/O11/O14 preserve blank optional
copy, capture times, unset unknown pins, explicit-only venue links and private
media. O03's existing sidebar/fullscreen boundary remains intact. Desktop and
390 px phone checks on the populated target confirm portrait/landscape images,
the actual August timestamps, the new Hamburg GPS pin, unlocated city context,
grid navigation and return to the selected sidebar photo. Studio filename
search finds the new originals with empty location and editorial fields where
appropriate. Shared runtime, trip dates, routes, places and cover are unchanged.

The owner approved this batch's existing private Cloudflare destination on
11 October. All 228 metadata-stripped WebP objects (117,715,732 bytes) were
uploaded one at a time and downloaded for SHA-256 verification before the
76 new manifest entries were marked published. The eligible-photo index
contains all 120 trip photo IDs.

Delivery verification: **518 tests passed**, production build succeeded and a
repeat build left checked-in output unchanged. Private Worker version
`5fff255d-6a7c-49ae-8efa-c62fa681f7f8` serves the updated eligible IDs and rejects
an anonymous new-photo request with HTTP 401. Photo release `635c35c` passed
[GitHub Pages deployment](https://github.com/gravelcycles/travels/actions/runs/38134402030).
A fresh public page shows the 120-photo total, corrected city counts, retained
August timestamp and a fully loaded new protected image without generated copy.
The original checkout retains every pre-existing photo override and its pending
UX documentation edits; new private derivatives and Studio originals are also
available there for continued editing.

## Photo intake — 10 October 2026

The owner requested all 44 stills from ignored `photos/euro-eastbound/`:
39 HEIC, two JPEG and three DNG originals, captured 1 September–10 October.
All are included with blank traveler captions/notes, actual capture dates,
chronological city albums and protected WebP derivatives. Originals and full
camera metadata remain private; no image binaries are committed.

39 photos contain camera GPS. The owner requested their locations; these pins
retain the recorded coordinates. GPS corrects transfer-date assignments:
`IMG_3095` belongs to Luzern, `IMG_3429` to Hamburg, and `IMG_3442`, `IMG_3444`,
`IMG_3448` and the 30 September Snapseed photo to Köln. The two Dresden photos
remain in the Prague arrival album with their actual Dresden coordinates.
No route or city-stay dates change.

Five photos had no GPS at intake. The owner subsequently located all five
in Studio on 11 October; they remain in Freiburg's album. Original review cues:

| Original filename | Owner review cue |
| --- | --- |
| `14958536-E214-4631-A39C-56DAAD35E9D6.DNG` | 1 September, backpack on a street |
| `BED4A0A8-76CD-4410-A3C0-F8DED20FEC54.DNG` | 1 September, second backpack photograph |
| `34D92B6E-8842-43D9-994C-1F59AF75A0CB.DNG` | 4 September, hillside view over Freiburg |
| `D8FAA1C1-CF77-4D26-84F6-B48BE7D8E63E.JPG` | 6 September, Biosk kiosk |
| `77C09C57-D680-425D-A2A2-43D5FCA96C57.JPG` | 12 September, garden café with prayer flags |

Studio **Photos → Photos from → Freiburg** shows all five. Search the source
filename in **Select multiple**, or select the matching photograph individually
to review its saved map location. Original filenames remain available in Studio; only
derivatives are served as images, never the original files.

All 132 metadata-stripped WebP objects were uploaded sequentially to the
existing private R2 bucket and downloaded for SHA-256 verification (57,993,024
bytes total). The full-size DNG derivatives are 1.66–2.10 MiB, at most 3200 px on
the longest edge. Original checksums match the supplied files. Album counts are
Luzern 1, Freiburg 7, Hamburg 10, Köln 4, Düsseldorf 1, Berlin 7 and Prague 14.
Desktop/390 px phone previews and Studio confirm photos, real capture dates,
GPS location controls and blank locations for the five owner-review items.

| City event | Arrival–departure / last known date | Incoming travel |
| --- | --- | --- |
| Luzern | 1 September departure | Origin; no earlier stay dates supplied |
| Freiburg | 1–17 September | Luzern → Basel SBB → Freiburg Hbf |
| Hamburg | 17–29 September | Freiburg → Karlsruhe → Mannheim → Frankfurt → Fulda → Kassel-Wilhelmshöhe → Göttingen → Hannover → Hamburg |
| Köln | 29–30 September | Hamburg → Bremen → Osnabrück → Münster → Dortmund → Essen → Duisburg → Düsseldorf → Köln |
| Düsseldorf | 30 September–1 October | Köln → Düsseldorf |
| Berlin | 1–5 October | Düsseldorf → Duisburg → Essen → Dortmund → Hamm → Bielefeld → Hannover → Wolfsburg → Berlin-Spandau → Berlin Hbf |
| Prague | 5–11 October | Berlin → Dresden by train; Dresden → Ústí nad Labem by replacement bus; Ústí → Prague by train |
| Salzburg | 11–15 October | Prague → Tábor → České Budějovice → Summerau → Linz; Linz → Wels → Attnang-Puchheim → Salzburg |
| Innsbruck | 15–18 October | Salzburg → Rosenheim bypass → Kufstein → Wörgl → Jenbach → Innsbruck Hbf |
| Bolzano | 18–19 October | Innsbruck Hbf → Brennero/Brenner → Fortezza/Franzensfeste → Bressanone/Brixen → Bolzano/Bozen |
| Venice | 19–23 October | Bolzano → Trento → Rovereto → Verona Porta Nuova → Vicenza → Padova → Venezia Mestre → Venezia Santa Lucia |

The owner extended the itinerary on 8 October through Venice on 19–23 October.
The 20 October adjustment extends the machine range through Forni on 29 October;
see [the current route](#route-adjustment--20-october-2026).
Dresden, Basel, Ústí and Linz are transit places, not additional city stays.
Incoming legs belong to the arriving city;
passing through Düsseldorf en route to Köln does not create an earlier stay.

## Evidence and confidence

These are researched **candidate corridors**, not verified personal service
records. City endpoints, order, dates, train travel and one replacement bus are
owner-supplied facts. Tickets/departure times were unavailable. Do not infer train
numbers, platforms, precise travel durations, passenger calls at every shaping
anchor, or the particular track used from network geometry.

- [SBB IR27](https://network.sbb.ch/de/linie/IR27) and
  [Luzern–Olten connections](https://network.sbb.ch/de/bahnhof/LZ/ziel/OL)
  support the Luzern–Olten–Liestal–Basel corridor. Basel Bad Bf constrains the
  onward Rhine railway to Freiburg. The particular Swiss/DB trains are unknown.
- [DB ICE network](https://cms.static-bahn.de/wmedia/redaktion/aushaenge/streckenkarte/Liniennetz%20ICE%20IC%202025.pdf)
  provides the corridor structure. [DB's ICE Sprinter overview](https://www.bahn.de/service/ueber-uns/zugtypen/ice-sprinter)
  corroborates Hamburg/Hannover–Frankfurt and Hamburg–Ruhr–Köln services.
  Freiburg–Hamburg is reconstructed through Frankfurt and the north–south
  high-speed route; the Rhine/Ruhr services use representative corridors.
  The network map is an older topology reference, not proof of a 2026 departure
  or construction diversion. Hamburg–Köln can also run via Wuppertal/Hagen;
  the Essen/Duisburg corridor shown here remains unconfirmed.
- [DB's Monday replacement-bus timetable](https://assets-ri.extranet.deutschebahn.com/db_fernverkehr/2026-05-11/884f1b2b-6ba2-4217-8be6-626bdbc8ca04%25C3%259Cbersicht%2BSEV%2BDresden%2BHbf%2B-%2BUsti%2Bnad%2BLabem.pdf)
  explicitly covers Mondays from 1 June through 7 December 2026, including
  5 October. It names Dresden Hbf **Strehlener Straße** and Ústí nad Labem hl. n.,
  with onward trains to Prague. This strongly supports the bus endpoints; it
  does not identify which departure the traveler used. The detailed road line
  follows B170 → A17 → D8 → road 613 into Ústí. Station forecourt approaches are
  approximate; OSRM driving geometry is not an operator's recorded coach track.
- [European Sleeper's disruption notice](https://europeansleeper.eu/de/disruptions)
  describes direct Dresden–Prague replacement buses on 1, 3 and 6 October.
  Those are different dates and a different service; that notice was not used
  to draw a direct Dresden–Prague bus for 5 October.
- [ČD's Austria connections](https://www.cd.cz/scripts/detail.php?pgid=2797)
  describe the Prague–Tábor–České Budějovice–Linz EuroCity corridor.
  [ČD's Tábor station page](https://www.cd.cz/en/stanice/5473622/?lang=en&nazev=5473622)
  supplies the corrected station anchor (49.4146, 14.67646).
  [ÖBB timetable images](https://www.oebb.at/en/fahrplan/fahrplanbilder), table
  101, establish Linz–Wels–Attnang-Puchheim–Salzburg. The 11 October departure
  and any date-specific alteration remain unconfirmed; no additional bus has
  been invented for this planned leg.
- [ÖBB timetable 300](https://www.oebb.at/en/dam/jcr:fb78ad2b-8968-4e55-8eb5-24a656cf650e/kif300.pdf),
  valid from 14 June 2026, supports Salzburg–Kufstein–Wörgl–Jenbach–Innsbruck
  and Innsbruck–Brennero/Brenner. Salzburg–Innsbruck is drawn on the German
  corridor through the Rosenheim bypass, without an invented Rosenheim Hbf
  passenger stop. The selected service and Lower Inn Valley track remain
  unconfirmed.
- [Südtirolmobil timetable 100](https://www.suedtirolmobil.info/de/meine-fahrt/fahrplaene)
  covers Brenner–Bolzano–Trento–Rovereto–Verona through 12 December 2026.
  The route is constrained over the existing Brenner summit railway, not the
  unfinished base tunnel. [ÖBB's Brenner works notice](https://presse-oebb.at/news-oebb-starten-bauarbeiten-auf-der-brennerstrecke?id=245281&l=deutsch&menueid=27020)
  concerned 17 July–1 August; it does not justify adding a second replacement
  bus on 18 October. This is not a guarantee against later timetable changes.
- [Trenitalia's route overview](https://www.trenitalia.com/en/connections/frecce/frecciarossa.html)
  corroborates the Verona–Vicenza–Padova–Venice corridor. The mapped arrival
  reaches **Venezia Santa Lucia**, across the lagoon railway from Mestre.
  Bolzano–Venice is one mapped rail leg, potentially involving a change at
  Verona; no direct train, departure time or transfer is asserted as booked.

## Geometry and preservation

All fourteen legs have detailed static network geometry: thirteen rail legs and one
road leg. Rail requests use OpenRailRouting's `tgv_all` profile with explicit
station constraints; `/info` reported OSM data dated 8 October 2026, 04:00 UTC.
Road geometry uses OSRM's driving profile. `via` entries are shaping anchors,
not asserted passenger stops. No endpoint-only guide remains.

The committed `content/route-sources/backpacking-europe-heading-east.json`
records exact request URLs, provider/profile, raw hashes, counts, measured
lengths, endpoint and intermediate-anchor offsets, largest raw gaps, and
simplification settings. Raw responses and request inventory remain ignored
under `build/route-inputs/backpacking-europe-heading-east/`. Reviewed geometry
is preserved against unattended regeneration. Distances measure the mapped
reconstruction, not ticket mileage; road-router durations are not bus schedules.

QA: all endpoints are within 81 m of station anchors; intermediate anchors
are within 250 m. Simplification uses 0.00003 tolerance with five-decimal output,
under 1% length change, and no artificial densification. Long straight rail
vertices can span tunnels or straight tracks; they are retained from the
network, not converted into guessed road segments. Geometry is approximately
3,380 km across the fourteen legs. Service-level uncertainty remains visible in
each leg's Travel details as “Reconstructed corridor · service unconfirmed”.

Validation: the full test suite passes (366 tests), including daily-reference,
demo and freshly generated city-draft contracts, transfer-date photo assignment,
planner shifts and invalid ranges. Desktop and 390 px phone reviews covered the
new city journey, Switzerland–Italy and Alpine Crossing using photo-free QA
fixtures with the identical map/runtime. City navigation, Prague travel details
and map-only Replay were checked. Studio showed the original eight stop ranges and the
new city authoring controls. Temporary QA pages are excluded from publication.

Extension QA: the same 366-test suite and production build pass with the three
new stays. Desktop route review covered the German corridor, Brenner curves and
the Verona–Venice railway; raw tunnel metadata supports the long Brenner tunnel
vertices. All three new routes retain ordered station anchors and less than 1%
simplification loss. The 390 px phone view exposes all eleven stops, the correct
Venice date range and its incoming line. Replay reaches Venice at moment 15/15.

## Original TBD extension — 8 October 2026 (superseded order)

Historical intake and geometry receipt: the current route order, date range and
leg counts are superseded by [20 October](#route-adjustment--20-october-2026).
The evidence for retained corridors below remains relevant.

The owner added eighteen **planned, unconfirmed** stays, without dates:
Ljubljana → Lake Bled → Vienna → Wrocław → Warsaw → Kraków → Budapest →
Oradea → Sibiu → Timișoara → Belgrade → Zagreb → Split → Dubrovnik → Sarajevo →
Ohrid → Qeparo → Athens. Kraków appears once: it connects the typed list to the
numbered image. Skopje and Tirana are transit points in that image. Novi Pazar,
Lesce-Bled and Sarandë are researched transfer points, not extra stays.

The original eleven stays and their dates remain unchanged. `endDate` still
means the last supplied date, 23 October, rather than an invented Athens arrival.
Every new stay has `planningStatus: "tbd"` and no machine dates. All incoming
legs inherit that status through shared code. The viewer includes them by
default and exposes **Show TBD stops**; hiding them returns to the dated route.
No tickets, departures, overnight lengths or durations have been invented.

| Incoming TBD stay | Candidate network corridor |
| --- | --- |
| Ljubljana | Rail from Venice via Trieste, Villa Opicina, Sežana, Divača and Postojna |
| Lake Bled | Rail Ljubljana–Kranj–Lesce-Bled; local bus from the station to Bled |
| Vienna | Bus back to Lesce-Bled; rail via Ljubljana, Zidani Most, Celje, Maribor, Graz and Semmering |
| Wrocław | Rail via Břeclav, Bohumín, Racibórz and Opole |
| Warsaw | Rail via Ostrów Wielkopolski, Kalisz, Łódź and Skierniewice |
| Kraków | Rail on the Central Rail Line, via Włoszczowa and Miechów |
| Budapest | Rail via Katowice, Bohumín, Břeclav, Bratislava, Štúrovo and Vác |
| Oradea | Rail from Budapest Nyugati via Cegléd, Szolnok, Püspökladány and Biharkeresztes; changes may be needed |
| Sibiu | Rail via Arad, Simeria and Vințu de Jos, avoiding the Oradea–Cluj works corridor |
| Timișoara | Rail via Vințu de Jos, Simeria and Arad; proposed connection, works may require changes |
| Belgrade | Bus via Moravița and Vršac |
| Zagreb | Bus along the Belgrade–Batrovci–Zagreb motorway corridor |
| Split | Rail via Karlovac, Oštarije, Gospić and Knin |
| Dubrovnik | Bus via Ploče, the Pelješac bridge corridor and Ston |
| Sarajevo | Bus via Neum, Metković, Mostar and Konjic |
| Ohrid | Separate bus legs via Novi Pazar and Skopje; the middle leg goes via Ribariće, Mitrovica and Pristina |
| Qeparo | Bus via Struga, Qafë Thanë and Elbasan to Tirana; onward via Vlorë, Dhërmi and Himarë |
| Athens | Coastal bus to Sarandë; onward bus via Gjirokastër, Kakavia, Ioannina, Rio and Corinth |

### Evidence and limitations

- [SŽ's 2026 Ljubljana–Trieste leaflet](https://potniski.sz.si/wp-content/uploads/2026/05/Letak-Ljubljana%E2%80%93Trst-in-okolica-in-obratno.pdf)
  supports the Italian/Slovenian rail connection. Venice–Trieste is the
  connecting Italian regional corridor; no through service is claimed.
- [SŽ's autumn works notice](https://potniski.sz.si/vecje-zapore-gorenjske-in-bohinjske-proge-v-septembru-in-oktobru/)
  and the [Slovenian infrastructure notice](https://www.gov.si/novice/2026-09-04-popolna-zapora-odsekov-zelezniskih-prog-zaradi-nadgradnje-zelezniskega-vozlisca-jesenice/)
  identify the Jesenice closure through 12 November, plus intermittent
  Ljubljana–Lesce closures. The proposal uses Lesce-Bled and local buses,
  then the [Vienna route via Maribor and Semmering](https://potniski.sz.si/wp-content/uploads/2026/05/Letak-Ljubljana%E2%80%93Dunaj-via-Maribor-in-obratno.pdf).
  Travel dates must be checked against replacement buses. It does not claim
  Bled Jezero–Jesenice trains operate during the closure.
- [MÁV's Poland route table](https://www.mavcsoport.hu/sites/default/files/upload/page/nk_mnr_lengyel.pdf)
  supports the Kraków–Bohumín–Břeclav–Budapest corridor. The Austrian/Polish
  and domestic Polish lines are representative rail-network connections,
  with no selected departure or claim that they are direct trains.
- [CFR's current journey planner](https://bilete.cfrcalatori.ro/en-GB/Itineraries)
  remains the date-specific authority for the Romanian connections.
  [CFR's infrastructure works notices](https://www.cfrcalatori.ro/comunicate/page/3/)
  document changing rail/bus arrangements around Arad and Timișoara; the
  proposed rail alignments are not assurances of uninterrupted service.
- [FlixBus's Belgrade–Timișoara route](https://www.flixbus.com/bus-routes/bus-belgrade-timisoara)
  and [Belgrade bus station](https://www.bas.rs/en/bus-lines/belgrade-to-timisoara)
  corroborate the road connection. Dates and terminal choices are TBD.
- [HŽPP's coastal rail services](https://www.hzpp.hr/en/promotions-and-benefits/to-the-seaside-by-rail)
  support Zagreb–Split. [Arriva's route list](https://www.arriva.com.hr/hr-hr/relacije)
  includes Split–Dubrovnik and Dubrovnik–Sarajevo. The road lines are candidate
  corridors; these pages do not certify each street or which bridge a bus uses.
- [Balbuss Sarajevo–Novi Pazar](https://balbuss.rs/autobus/sarajevo-novi-pazar/)
  supports the first connection toward Ohrid. The [Serbian international bus
  route register](https://www.prevozputnika.rs/info/redovi/Makedonija.pdf), route
  Z 2126, lists Novi Pazar–Ribariće–Mitrovica–Pristina–Skopje. It supports the
  corridor but is not a guarantee that transfers connect on an unknown date.
- The [North Macedonian bus-line allocation](https://portal.mdt.gov.mk/post-documents/preliminarna-raspredelba-na-avtobuski-linii-document-EjZp.pdf)
  identifies Ohrid–Tirana. Tirana–Qeparo and Qeparo–Sarandë remain proposed
  local bus corridors with unconfirmed operators, stops and frequencies.
- [Saranda Express](https://saranda-express.com/) advertises Sarandë–Athens.
  [Hellenic Train's passenger terms](https://www.hellenictrain.gr/sites/default/files/2025-07/2025.07.04-PASSENGER%20TERMS%20AND%20CONDITIONS-EN.pdf)
  state that international rail services are suspended until further notice.
  The Athens connection therefore uses roads through Kakavia and western
  Greece, without inventing an Albania–Greece train.

### Geometry review

The extension has **24 detailed legs: 11 rail and 13 bus**, approximately
6,888 km. Together with the original route there are 38 legs and 29 stays.
All bus geometry comes from OSRM's full driving-network response, with ordered
corridor anchors. It follows actual mapped streets and roads; it is not a
straight line, Google Maps screenshot trace, booked bus service or coach GPS log.

New rail geometry uses OpenRailRouting's standard-gauge profile, which includes
unelectrified tracks. Independent station sections permit real reversals at
transfer points; section joins differ by at most one metre. The hosted graph
misrouted Postojna–Ljubljana around Austria and failed Arad–Timișoara. Both were
replaced with paths through local OSM extracts using the repository graph tools.
The Slovenian graph includes mapped `railway=construction, construction=rail`
sections near Borovnica/Preserje: their physical corridor is known, while works
and passenger operation remain date-dependent. Neither local graph needs gap
welding. No long connector or guessed straight gap is inserted.

All new endpoints lie within 72 m of their source anchors. Simplification at
0.00003 and five decimal places changes each length by less than 0.35%. Preserve
entries record exact requests, raw hashes, source dates, counts, lengths,
endpoint offsets and local graph inputs. Original request-anchor offsets remain
visible in the evidence; source `via` shaping points are moved onto the reviewed
network and never asserted as passenger calls. Raw inputs are ignored under
`build/route-inputs/backpacking-europe-heading-east/tbd/`.

Validation: all 421 tests pass after integrating the latest shared Photos and
Places changes; the production build and strict route-preservation build pass.
Desktop review covered the Ljubljana rail approach and road-following Dubrovnik
leg. At 390 px, the toggle changes 29 stops to the original eleven and retains a
valid selected stop. Switzerland–Italy, the demo, and a freshly generated empty
draft retain the shared viewer; the fresh draft also shows and hides an undated
TBD entry without requiring route or photo content. QA fixtures are not published.

## Saved places — 10 October 2026

The owner supplied [The Best of Europe](https://maps.app.goo.gl/T9fLzATAEPPBb7k78),
a shared Google Maps list containing 41 entries, and requested places near this
trip's cities. The list opened without sign-in after reloading. Twenty entries
are in seven existing city stays, approximately 0.3–6.9 km in a straight line
from their itinerary station anchors. This is a city-only selection, not a
claim about walking distance or journey time. All 29 confirmed/TBD stays were
considered; transit-only towns were not treated as stays.

| Assigned city | Saved places |
| --- | --- |
| Luzern | Barbès; Abi’s Luzern |
| Freiburg | bis POWI; Yomy’s – Arepas & Food; Origin Coffee Stories; Café August; Tibet Kailash Gartencafé |
| Hamburg | Jill – Neapolitanische Pizza; Isabella Glutenfree Pasteries (Alter Wall) |
| Köln | Freddy Schilling – Die Hamburger Manufaktur (Eigelstein) |
| Düsseldorf | Zurheide Feine Kost – EDEKA Frischecenter (Berliner Allee) |
| Berlin | AERA (Rosenthaler Straße); Magic John’s Pizza (Oranienburger Straße); Oshione Glutenfree (Weichselstraße) |
| Prague | Bassotto – Kavárna – Vinárna; Naše maso; Antonínovo pekařství (Náměstí Míru); Popocafepetl – Michalska; Restaurace U Agamy; Alriso Risotteria Italiana |

Each source record retains the exact saved venue's address, Maps link and list
link. Coordinates are the list's venue pins, rounded to seven decimal places and
marked `approximate`, not surveyed entrance points. Short factual descriptions
link to venue/operator or local tourism sources; Yomy’s is supported by its
individual Maps listing because no official website was found. Branches were
matched by address. bis POWi uses the operator's current name rather than older
tourism copy referring to La Cornerie. Dietary descriptions reflect the venues'
own descriptions; there is no inferred dietary guarantee, opening-hours feed or
copied rating.

Every entry has `status: "saved"` and its existing city `dayIds`. Past itinerary
dates and list membership do not prove a visit. No list-author personal reminders,
Google reviews or ratings were imported. Reviews use the shared viewer's empty
state. Photos were added in the follow-up described below. Route nodes, dates, geometry and Replay
are unchanged; the shared Places control appears because the trip now has data.

The other 21 entries are excluded as separate detours, approximately 50.8–290.6 km
from the nearest city-stay anchor. They remain available in the source list:

| Area | Omitted entries |
| --- | --- |
| Trento / Cavedine | MaTì bakery; Casa del Caffè; Fior di Gusto Trento; Laghetto Piazza Dante; Agricamping Agritur Bauer; Lido Paradise Lago di Cavedine |
| Verona / Isola della Scala | Gli Sglutinati; Camping Castel San Pietro; Zeno Ice Cream And Chocolate; Risotteria Melotti Isola della Scala |
| Maggia | Cascata del Salto |
| Lake Como | Gelateria Anakena (Gravedona); Sorgente del Fiumelatte; WOLFOX Coffee Roasters (Como); Green Enoteca Bistrot and Green Village Accommodations (Colico); Ristorante da Michele (Como) |
| Other cities | L’Angolo Di Napoli (Milan); ZeroG (Genoa); Sgrano (Florence); Gelateria Sorbetteria 5 Terre (Manarola) |

Trento lies along the planned Bolzano–Venice corridor, but is not an authored city
stay. Its entries can be added later as explicitly labelled excursion ideas if
the owner wants a wider selection. This intake uses only trip content and the
existing shared Places feature; no new ingestion service or account is needed.

Validation: all 422 tests and the production build pass. The Places tests now
select their explicit Alpine Crossing fixture, so adding real place data cannot
silently substitute a different trip for the demo. Shared checks cover the
family reference, demo, fresh draft and published real places. Browser review
confirmed 20 desktop entries, six entries under Prague's stop filter, the saved
status/address/Maps link, and detail-sheet expansion at 390 px. Local UI review
used the existing local-photo mode; no private photographs were needed.


### Place photos — 10 October 2026

**Superseded selection:** the single-photo sets below were replaced by the
11 October refresh recorded after this section. The separation from traveler
photos still applies; the 11 November hosted release below supersedes external
storage.

The owner explicitly requested at least one Google Maps photo for each of the
20 saved places. Each place has one reviewed image from its exact branch's
public listing, with a short visual description, the contributor's displayed
name and an outbound source link. Venue-uploaded images are preferred when
available. The existing factual venue descriptions remain in place.

Images load from Google's public image host and use `permission: "linked"`.
This is provenance for an external reference; it does not claim that an image
is owned, licensed for reuse or part of the travelers' personal photographs.
No venue-photo binaries are published in this repository. Temporary downloaded
previews were used to review all 20 images; the browser galleries keep the
original composition. Availability depends on the source host, with the shared
viewer’s existing unavailable-image and retry states.

The shared validator and Studio preserve this provenance for real trips,
samples and new drafts. A linked image must use HTTPS and cannot declare a
local public asset or a reuse-license URL. Credits are listed in
[the place photo attribution record](../dist/assets/places/ATTRIBUTION.md).


Validation after integrating the concurrent arrival/city-framing release: all
448 tests and the production build pass. All 20 source images
were retrieved successfully and visually reviewed. Browser QA confirmed 20
image-bearing cards, a complete portrait image with attribution on desktop,
and a complete landscape image with contributor/source on a 390 × 844 phone
viewport. The existing shared unavailable-image fallback remains in place.

### Place image refresh — 11 October 2026

The owner supplied exact replacements for Barbès (tagines) and Abi’s Luzern
(a takeaway meal on a table). Those two places retain one image each. Each of
the other 18 saved places now has three distinct photographs, for 56 total.
The requested mix is food and two atmosphere views, preferably outdoors;
the owner's follow-up specifically includes the counter for bakeries.

**Café August correction, 11 October:** the owner clarified, “for cafe august,
we want only outside photos.” Keep all three Café August images outdoors,
including any food photograph; no interior dining-room or counter views. This
supersedes the earlier indoor fallback for this venue only. Preserve the other
19 places' selections. Acceptance: visually inspect all three images and verify
the live gallery contains no interior photograph. The indoor image was replaced
with Georgia Syrrou Ohmygourd’s terrace photograph from Google Maps
(`CIABIhBC4kRCGgtZJ1Jq5zIp0WEu`); the credit and exterior scene were checked in
the Maps viewer. All three selected photographs were visually reviewed and show
outdoor scenes. All 518 tests and the production build pass; local browser QA
confirmed all three images load, show their credits and open in the gallery.
A source comparison confirms only Café August’s third image changed.

The selected sets include street fronts, terraces and courtyards where suitable
images were available. Isabella, AERA, Oshione and Antonínovo include their
display counters. Indoor dining/shop views complete sets without a suitable
verified exterior. Popocafepetl uses drinks and bar atmosphere. Its wide bar
image comes from HaBalyan's explicitly Michalská-labeled 2015 gallery; bis POWI's
food-counter image comes from Grünhof's Café POW/bis POWI page. Source dates and
visible menus are not current venue information.

Maps candidates were matched to the exact saved branch, visually reviewed and
paired with their loaded contributor credit and photo ID. The two supplied
photos load from their exact image URLs, but the signed-out Maps viewer redirects
their deep links to a cover photo, so their uploader names could not be verified.
They use a source-only Google Maps credit identifying owner selection; no
photographer is guessed. Both original photo IDs and supplied deep links are
preserved. Website references name the source publisher, not an assumed author.
The complete selection and credits are in
[the attribution record](../dist/assets/places/ATTRIBUTION.md#heading-east--linked-place-photographs).

At that release all images were `linked` external references with HTTPS sources. No image
binaries, trip-photo associations, visits, ratings, itinerary or shared behavior
are added by this content refresh. Future edits should retain this selection
intent and the explicit two-photo replacements unless the owner changes it.

Validation: all 56 selected URLs returned decodable images; all 518 tests and
the production build passed. Desktop and 390 × 844 browser checks confirmed
the three-image bakery gallery, complete compositions, contributor/source
display and navigation through the final image. Non-image journey fields were
compared with the previous source and remain unchanged.

# City framing boundaries — 10 October 2026

The destination view fits geotagged photos inside the municipal boundary or
within five miles of it, plus marked places associated with the stop. Sourced
OpenStreetMap Polygon/MultiPolygon boundaries are saved on 28 destination places
as `cityBoundary`; each retains its relation URL and retrieval date. Geometry
was retrieved once through [Nominatim polygon output](https://nominatim.org/release-docs/latest/api/Search/#polygon-output)
with a 0.0002-degree simplification tolerance (about 22 metres north/south).
Attribution: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright),
ODbL. Playback uses the saved geometry and sends no photo locations to geocoders.
Qeparo returned village points without a boundary polygon, so its view uses
the shared five-mile destination-radius fallback plus all marked stop places.

### Venue image availability — 10 November 2026

All 54 Google-hosted venue image links (the `gps-cs-s/…=s1200-k-no` form)
returned HTTP 403 to a plain request on 10 November, and every Berlin place
card showed “Photo unavailable” on the live site. They loaded on 11 October, so
these links are time-limited rather than permanent. The two venue-website
images still load. Selections, credits and source links are unchanged.

Shared presentation now collapses a refused image out of the place card and
header ([O20](OWNER_DECISIONS.md#load-interaction-and-flow-fixes--10-november-2026)).
That hid the symptom only. The 11 November owner direction below resolves the
durable-source decision and supersedes the linked-only storage choice. Do not
fetch images with a spoofed referrer or another workaround for a host's refusal.

### Durable venue pictures — 11 November 2026

The owner requested storing pictures in Cloudflare to avoid source-host blocks
and authorized re-finding photos. All **56 existing images across 20 places**
now use our public venue-image route. The other seven saved places retain their
intentional no-image state. No place facts, status, ratings, trip-photo links,
traveler edits, albums or itinerary fields changed; the concurrent Kraków and
Zakopane correction is retained.

**40 original selections are preserved:** 38 recovered through their exact
public Maps photo pages using fresh image URLs, plus the two website originals.
Barbès keeps the exact three-tagine image; its displayed uploader was verified
as **Barbès-Restaurant-Bar** and the source-only credit was refined accordingly.
Café August keeps all three original outdoor views. All 17 original Prague
Maps pictures, the original Berlin bakery counters and Origin Coffee's original
set were recovered. No source restriction was bypassed.

**16 replacements** fill the other slots. Magic John's third photo was no
longer offered by its public viewer. Maps later required CAPTCHA during recovery;
the agent stopped and used ordinary venue/operator pages for the remaining
images. Abi’s replacement shows its actual counter/interior in revolutionSCREEN's
Restaurant ABIS project gallery; it is not the original takeaway-meal image.
Jill and Isabella use their exact branch pages, Tibet its garden-café page,
Freddy Schilling its Eigelstein interior and operator menu, and Zurheide its
Crown/Berliner Allee department and pâtisserie pages. The full per-slot credits,
subjects and superseded original IDs are in
[attribution](../dist/assets/places/ATTRIBUTION.md#heading-east--hosted-venue-photographs-11-november-2026).

Each source record uses `permission: "cached"`, preserving credit, source page,
original image URL and cache timestamp without asserting ownership or a license.
The [shared intake workflow](PLACES_AND_COMMENTS.md#durable-venue-image-intake)
owns future preparation: reviewed, metadata-stripped WebP, at most 1600 px without
upscaling, content-addressed R2 storage and verified public delivery. Originals
remain ignored. The two small Zurheide department images retain 400×284 source
resolution; they are not enlarged. Venue pictures remain public and distinct
from the existing protected traveler media.

All 56 objects (8,686,744 bytes) passed R2 readback SHA-256/MIME checks and a
separate anonymous public download, checksum and decode check. Public HEAD and
immutable ETag revalidation work; anonymous private-photo GET/HEAD still return
401. All 965 tests, the production build and Worker runtime checks pass after
integrating current main. Desktop checks cover restored cards/detail/gallery,
all three Café August outdoor views and a populated independent city draft.
Delivery and remaining verification are recorded in
[WIP](../WIP.md#durable-places-pictures--11-november-2026).


(function () {
  "use strict";

  const data = window.JOURNEY_ATLAS_DATA;
  const mediaUtils = window.JOURNEY_ATLAS_MEDIA;
  const videoPosters = mediaUtils.createPosterLoader(document);
  const replayUtils = window.JOURNEY_ATLAS_REPLAY;
  const contentOverrides = window.JOURNEY_ATLAS_CONTENT_OVERRIDES || { photos: {}, routes: {}, days: {} };
  data.journeys.forEach((item) => {
    item.days = item.days.map((day) => ({ ...day, ...(contentOverrides.days?.[day.id] || {}) }));
    item.segments.forEach((segment) => {
      const override = contentOverrides.routes?.[segment.id];
      if (override?.geometry?.length > 1) segment.geometry = override.geometry;
    });
    const basePhotos = window.JOURNEY_ATLAS_PHOTOS?.[item.id] || item.photos || [];
    item.photos = basePhotos
      .map((photo) => {
        const override = contentOverrides.photos?.[photo.id] || {};
        return window.JOURNEY_ATLAS_UTILS.resolvePhoto(photo, override);
      })
      .filter((photo) => !photo.trashed);
  });
  const OPENFREEMAP_STYLE = "https://tiles.openfreemap.org/styles/liberty";
  const PHOTO_ZOOM_LIMITS = { min: 2, max: 20 };
  const palette = {
    route: "#006f92",
    selected: "#d4512c",
    casing: "#fffef8",
    muted: "#71878a"
  };
  const labels = { train: "Train", boat: "Ferry", bus: "Bus", gondola: "Gondola", walk: "Walk", car: "Car", bike: "Bike" };
  const modeStyles = {
    train: { color: "#0072b2", width: 5.8, dash: null, cue: "solid" },
    boat: { color: "#007f8b", width: 5.1, dash: [1.1, 1.6], cue: "short dash" },
    bus: { color: "#a85c00", width: 5, dash: null, cue: "solid" },
    gondola: { color: "#7b4ba3", width: 4.2, dash: [0.5, 2.1], cue: "spaced dot" },
    walk: { color: "#3d4a4d", width: 4, dash: [0.1, 1.5], cue: "fine dot" },
    car: { color: "#a43a2f", width: 5.4, dash: [7, 1.8, 1.2, 1.8], cue: "dash-dot" },
    bike: { color: "#24804f", width: 4.7, dash: [2.4, 1.2], cue: "medium dash" }
  };

  const pageScope = document.body.dataset.journeyScope;
  const requestedJourneyId = new URLSearchParams(location.search).get("journey") || document.body.dataset.journeyId;
  const isDemoPage = pageScope === "demo";
  const availableJourneys = isDemoPage
    ? data.journeys.filter((item) => item.kind === "demo")
    : data.journeys.filter((item) => item.kind === "real");
  let journey = availableJourneys.find((item) => item.id === requestedJourneyId)
    || availableJourneys.find((item) => item.id === data.defaultJourneyId)
    || availableJourneys[0]
    || data.journeys[0];
  const groupTravel = window.JOURNEY_ATLAS_GROUPS;
  let sourceJourney = journey;
  let activeGroupId = new URLSearchParams(location.search).get('group') || '';
  if (!sourceJourney.routeGroups?.some(group => group.id === activeGroupId)) activeGroupId = '';
  let planningVisibility = {past: true, locked: true, tbd: true};
  journey = window.JOURNEY_ATLAS_UTILS.projectPlanning(groupTravel.projectJourney(sourceJourney, activeGroupId), planningVisibility);
  let activeDayId = journey.days[0].id;
  let mapScope = "journey";
  let arrivalChapter, arrivalDrawing;
  let arrivalPlan = null;
  let arrivalPlaceMarkers = [];
  let mainMap;
  let viewerMap;
  let replayMap;
  let mainMapReady = false;
  let viewerMapReady = false;
  let replayMapReady = false;
  let mainDecorations = { layerIds: [], sourceIds: [], markers: [], hitLayerIds: [] };
  let viewerCameraPhoto = null;
  let viewerMapSize = '', viewerMapFrame = null;
  let viewerCameraMoving = false;
  let viewerRouteKey = null, viewerPhotoMarkers = [];
  let preloadSelection = null, preloadDirection = 1;
  let viewerTransition = null;
  let viewerDecorations = { layerIds: [], sourceIds: [], markers: [], hitLayerIds: [] };
  let replayDecorations = { layerIds: [], sourceIds: [], markers: [], hitLayerIds: [] };
  let replayTimeline = [];
  let replayJourneyId = null;
  let replayMomentIndex = 0;
  let replayPlaying = false;
  let replayCompleted = false;
  let replayFrame = null;
  let replayAutoplayTimer = null;
  let replayLastTimestamp = null;
  let replayElapsed = 0;
  let replayProgress = 0;
  let replaySpeed = 2;
  let replayActiveSourceId = null;
  let replayPositionMarker = null;
  let replayDrawnSegmentId = null;
  let replayLabeledSegmentId = null;
  const modeSymbols = {train:"🚆",boat:"⛴",bus:"🚌",gondola:"🚠",walk:"🚶",car:"🚗",bike:"🚲"};
  let inspectedSegmentId = null;
  let routeInspectionPinned = false;
  let viewerDayId = activeDayId;
  let viewerPhotoIndex = 0;
  let viewerCollection = null;
  let photoZoom = null;
  let storyMap, storyMapReady = false;
  let storyMapDay = null;
  let storyDecorations = { layerIds: [], sourceIds: [], markers: [], hitLayerIds: [] };
  let hasPlayedOpeningMove = false;
  let openingRoutePending = false, openingRoute = null;
  let locationLabels;
  let placesUI;
  let photoBubbles;
  let mainMapCovered = false;
  let previewDayIds = [], previewSource = null, previewShowCard = false, previewClearTimer = null;
  let previewSegmentId = null;
  let pendingMapAction = null;
  let mobileMapTimer = null;
  const preloadedPhotoUrls = new Set();
  const decodedPhotoUrls = new Set();
  const lazyImageObserver = "IntersectionObserver" in window
    ? new IntersectionObserver((entries, observer) => {
        entries.filter((entry) => entry.isIntersecting).forEach((entry) => {
          hydrateImage(entry.target);
          observer.unobserve(entry.target);
        });
      }, { rootMargin: "700px 300px" })
    : null;

  const $ = (selector) => document.querySelector(selector);
  const dayList = $("#day-list");
  const detailPanel = $("#story-detail");
  const storyMedia = $("#story-media");
  const photoStrip = $("#photo-strip");
  const photoDialog = $("#photo-dialog");
  const replayDialog = $("#replay-dialog");
  const mapStatus = $("#map-status");

  function placeById(id) {
    return journey.places.find((place) => place.id === id);
  }

  function segmentById(id) {
    return journey.segments.find((segment) => segment.id === id);
  }

  function dayById(id) {
    return journey.days.find((day) => day.id === id);
  }

  function photoById(id) {
    if (mediaUtils.index) return mediaUtils.index(journey).byId.get(id);
    return mediaUtils.items(journey).find((photo) => photo.id === id);
  }

  function activeDay() {
    return dayById(activeDayId) || journey.days[0];
  }

  function destinationForDay(day) {
    return placeById(day.destinationId || day.placeId);
  }

  function segmentsForDay(day) {
    return day.segmentIds.map(segmentById).filter(Boolean);
  }

  function photosForDay(dayId) {
    if (mediaUtils.index) return mediaUtils.index(journey).byDay.get(dayId) || [];
    // Cached HTML can briefly mix an older media helper with this runtime.
    // Keep its working reader path until navigation fetches the new asset hash.
    const photos = mediaUtils.items(journey).filter((photo) => photo.dayId === dayId);
    if (mediaUtils.orderForDay) return mediaUtils.orderForDay(photos,dayById(dayId));
    const order = dayById(dayId)?.photoOrder || [];
    const positions = new Map(order.map((id, index) => [id, index]));
    return photos.map((photo, index) => ({ photo, index })).sort((a, b) => {
      const aPosition = positions.has(a.photo.id) ? positions.get(a.photo.id) : order.length + a.index;
      const bPosition = positions.has(b.photo.id) ? positions.get(b.photo.id) : order.length + b.index;
      return aPosition - bPosition || a.index - b.index;
    }).map(({ photo }) => photo);
  }

  function orderedPhotos() {
    if (mediaUtils.index) return mediaUtils.index(journey).ordered;
    return journey.days.flatMap((day) => photosForDay(day.id));
  }

  function photoAssetUrl(url) {
    if (!url) return "";
    if (url.startsWith("./assets/")) return new URL(url.slice(9), new URL(".", document.querySelector('script[src*="/app.js"]').src)).href;
    const useLocalAssets = new URLSearchParams(window.location.search).get("photoSource") === "local";
    const release = url.match(/^https:\/\/github\.com\/gravelcycles\/travels\/releases\/download\/([a-z0-9-]+)\/([^/]+\.webp)$/);
    if (useLocalAssets && release) return `../build/${release[1]}/${release[2]}`;
    return url;
  }

  function photoSrcset(photo) {
    return (photo.srcset || []).map((variant) => `${photoAssetUrl(variant.src)} ${variant.width}w`).join(", ");
  }

  function photoImageMarkup(photo, options = {}) {
    if (mediaUtils.isVideo(photo)) return mediaUtils.thumbnail(photo, options);
    if (window.JOURNEY_ATLAS_AUTH?.isProtected(photo)) return window.JOURNEY_ATLAS_AUTH.markup(photo, options);
    const alt = options.alt ?? photo.alt ?? "";
    if (!photo.blur || !photo.srcset?.length) {
      return `<img src="${escapeHtml(photo.src)}" alt="${escapeHtml(alt)}" loading="${options.eager ? "eager" : "lazy"}" decoding="async" />`;
    }
    return `<img class="progressive-image" src="${escapeHtml(photo.blur)}" data-src="${escapeHtml(photoAssetUrl(photo.src))}" data-srcset="${escapeHtml(photoSrcset(photo))}" sizes="${escapeHtml(options.sizes || "100vw")}" alt="${escapeHtml(alt)}" width="${photo.width}" height="${photo.height}" loading="${options.eager ? "eager" : "lazy"}" decoding="async"${options.eager ? ' data-eager="true"' : ""} />`;
  }

  function hydrateImage(image) {
    if (image?.dataset.privateSrc) return window.JOURNEY_ATLAS_AUTH.hydrate(image);
    if (!image?.dataset.src) return;
    const markLoaded = () => {
      if (!image.complete || !image.naturalWidth || image.currentSrc?.startsWith('data:')) return;
      image.removeEventListener('load', markLoaded);
      image.classList.add("is-loaded");
    };
    image.addEventListener("load", markLoaded);
    if (image.dataset.srcset) image.srcset = image.dataset.srcset;
    image.src = image.dataset.src;
    image.removeAttribute("data-src");
    image.removeAttribute("data-srcset");
    if (image.complete) markLoaded();
  }

  function setPublicFullImage(image, photo) {
    window.JOURNEY_ATLAS_AUTH?.clearImage(image);
    const src = new URL(preferredPhotoUrl(photo, Infinity), document.baseURI).href;
    const state = value => { image.dataset.photoState = value; image.dispatchEvent(new Event('atlas-photo-state')); };
    if (image.src === src && image.dataset.photoState === 'ready' && image.complete && image.naturalWidth &&
        (!image.currentSrc || image.currentSrc === src)) {
      image.dataset.photoReveal = 'instant'; image.classList.add('is-loaded'); state('ready'); return;
    }
    const ready = () => {
      if (image.onload !== loaded || image.src !== src || image.dataset.photoState === 'ready') return;
      decodedPhotoUrls.add(src);
      image.classList.add('is-loaded');
      state('ready');
    };
    const loaded = () => {
      if (image.complete && image.naturalWidth && (!image.currentSrc || image.currentSrc === src)) ready();
    };
    image.onload = loaded;
    image.onerror = () => { if (image.src === src) state('error'); };
    image.dataset.photoReveal = decodedPhotoUrls.has(src) ? 'instant' : 'soft';
    image.srcset = '';
    state('loading');
    image.src = src;
    if (image.complete && image.naturalWidth) loaded();
    else if (image.decode) image.decode().then(ready, loaded);
  }

  function prepareProgressiveImages(container) {
    container.querySelectorAll('img[data-video-poster]').forEach(image => {
      const item = photoById(image.dataset.videoPoster);
      if (item) videoPosters.set(image, item);
    });
    window.JOURNEY_ATLAS_AUTH?.prepare(container);
    container.querySelectorAll("img.progressive-image:not([data-private-src])").forEach((image) => {
      if (image.dataset.eager === "true" || !lazyImageObserver) hydrateImage(image);
      else lazyImageObserver.observe(image);
    });
    window.JOURNEY_ATLAS_UTILS?.prepareImageReveals?.(container);
  }

  function preferredPhotoUrl(photo, targetWidth) {
    const variants = photo.srcset || [];
    const selected = variants.find((variant) => variant.width >= targetWidth) || variants[variants.length - 1];
    return photoAssetUrl(selected?.src || photo.src);
  }

  function preloadPhoto(photo, targetWidth = 1280) {
    const connection = window.navigator?.connection;
    if (document.hidden || connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType || "")) return;
    if (window.JOURNEY_ATLAS_AUTH?.isProtected(photo)) return window.JOURNEY_ATLAS_AUTH.preload(photo, targetWidth);
    if (!photo) return;
    const url = preferredPhotoUrl(photo, targetWidth);
    if (!url || preloadedPhotoUrls.has(url)) return;
    preloadedPhotoUrls.add(url);
    const image = new Image();
    const src = new URL(url, document.baseURI).href;
    const ready = () => {
      if (decodedPhotoUrls.has(src)) return;
      decodedPhotoUrls.add(src);
      window.dispatchEvent(new Event('atlas-photo-cache-ready'));
    };
    image.onload = () => { if (image.complete && image.naturalWidth) ready(); };
    image.decoding = "async";
    image.src = url;
    if (image.decode) image.decode().then(ready, () => {});
  }

  function applyPreloads(requests) {
    requests = requests.filter(request => request.photo.mediaType !== "video");
    window.JOURNEY_ATLAS_AUTH?.setPreloads(requests);
    // Demo photos keep their existing public-image path.
    for (const {photo, width} of requests) if (!window.JOURNEY_ATLAS_AUTH?.isProtected(photo)) preloadPhoto(photo, width);
  }

  function refreshPreloads() {
    if (replayDialog.open || window.JOURNEY_ATLAS_MOBILE_UI?.gridVisible()) { applyPreloads([]);return; }
    const days = journey.days.map(day => ({id:day.id, photos:photosForDay(day.id).filter(photo => photo.mediaType !== "video")}));
    if (photoDialog.open) {
      const photo = viewerPhotos()[viewerPhotoIndex];
      if (!photo || photo.mediaType === 'video') { applyPreloads([]);return; }
      const all = orderedPhotos().filter(photo => photo.mediaType !== "video"), previous = all.findIndex(item => item.id === preloadSelection), current = all.findIndex(item => item.id === photo.id);
      if (previous >= 0 && previous !== current) preloadDirection = current > previous ? 1 : -1;
      preloadSelection = photo.id;
      applyPreloads([
        ...window.JOURNEY_ATLAS_UTILS.photoPreloadPlan(days, photo.id, preloadDirection).map((request, index) =>
          index === 0 && request.width === Infinity ? {...request, immediate:true} : request),
        ...window.JOURNEY_ATLAS_UTILS.dayPreloadPlan(days, viewerDay().id, preloadDirection)
      ]);
      return;
    }
    const current = photosForDay(activeDayId)[0];
    applyPreloads([...(current ? [{photo:current, width:Infinity}] : []), ...window.JOURNEY_ATLAS_UTILS.dayPreloadPlan(days, activeDayId)]);
  }

  function modesForDay(day) {
    return [...new Set(segmentsForDay(day).map((segment) => segment.mode))];
  }

  function formatDistance(value) {
    return new Intl.NumberFormat("en", { maximumFractionDigits: 0 }).format(value) + " km";
  }

  function totalDistance() {
    return journey.segments.reduce((sum, segment) => sum + (segment.distanceKm || 0), 0);
  }

  function dayDistance(day) {
    return segmentsForDay(day).reduce((sum, segment) => sum + (segment.distanceKm || 0), 0);
  }

  function dayDuration(day) {
    return window.JOURNEY_ATLAS_UTILS.travelDuration(segmentsForDay(day));
  }

  function renderRouteLegs(day) {
    const segments = segmentsForDay(day);
    if (!segments.length) return "";
    const mobile = window.matchMedia("(max-width: 900px)").matches;
    const tag = mobile ? "button" : "div";
    return `
      <div class="route-legs">
        <ol>
          ${segments.map((segment) => {
            const from = placeById(segment.from);
            const to = placeById(segment.to);
            const stopCount = (segment.stops || []).length + 2;
            return `
              <li>
                <${tag} class="leg-card" ${mobile ? 'type="button"' : 'tabindex="0" role="group"'} data-route-segment="${escapeHtml(segment.id)}" aria-label="${mobile ? "Explore" : "Highlight"} ${escapeHtml(labels[segment.mode] || segment.mode)} route from ${escapeHtml(from.name)} to ${escapeHtml(to.name)}">
                  <span class="leg-mode">${lineSwatch(segment.mode)}${escapeHtml(labels[segment.mode] || segment.mode)}</span>
                  <strong>${journey.routeGroups?.length ? `<span class="leg-audience">${escapeHtml(groupTravel.audience(journey, segment))}</span>` : ""}${segment.planningStatus === "tbd" ? '<span class="tbd-badge">TBD</span> ' : ""}${escapeHtml(from.name)} → ${escapeHtml(to.name)}</strong>
                  <small>${segment.distanceKm ? formatDistance(segment.distanceKm) : "Distance not added"}${segment.duration ? ` · ${escapeHtml(segment.duration)}` : ""}${segment.stops ? ` · ${stopCount} stops` : ""}${segment.geometryStatus === "provisional" ? " · Provisional route" : segment.geometryStatus === "reconstructed" ? " · Reconstructed corridor · service unconfirmed" : ""}</small>
                </${tag}>
              </li>
            `;
          }).join("")}
        </ol>
      </div>
    `;
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function segmentCoordinates(segment) {
    const from = placeById(segment.from);
    const to = placeById(segment.to);
    const detailedGeometry = segment.geometry || window.JOURNEY_ATLAS_ROUTE_GEOMETRY?.[segment.id];
    if (Array.isArray(detailedGeometry) && detailedGeometry.length >= 2) {
      return detailedGeometry;
    }
    const points = segment.via || segment.stops || [];
    return [
      [from.lng, from.lat],
      ...points.map((point) => Array.isArray(point) ? [point[1], point[0]] : [point.lng, point.lat]),
      [to.lng, to.lat]
    ];
  }

  function dayCoordinates(day) {
    const coordinates = segmentsForDay(day).flatMap(segmentCoordinates)
      .concat(photosForDay(day.id).filter(window.JOURNEY_ATLAS_UTILS.locatedPhoto).map(photo => [photo.lng, photo.lat]));
    if (coordinates.length) return coordinates;
    const place = destinationForDay(day);
    return place ? [[place.lng, place.lat]] : [];
  }

  function journeyCoordinates() {
    return journey.segments.flatMap(segmentCoordinates).concat(journey.places.map((place) => [place.lng, place.lat]));
  }

  function boundsFromCoordinates(coordinates) {
    if (!coordinates.length || !window.maplibregl) return null;
    return coordinates.reduce(
      (bounds, coordinate) => bounds.extend(coordinate),
      new maplibregl.LngLatBounds(coordinates[0], coordinates[0])
    );
  }

  function routeLabel(day) {
    const segments = segmentsForDay(day);
    const place = destinationForDay(day);
    if (!segments.length) return place ? `${place.name} · ${journey.status === "planned" ? "planned stay" : "stayed here"}` : "Destination to plan";
    if (!activeGroupId && journey.routeGroups?.length > 1 && segments.some(segment => segment.groupIds?.length)) {
      const destinations = [...new Set(segments.map(segment => placeById(segment.to).name))];
      return `${journey.routeGroups.length} group routes · ${destinations.join(' / ')}`;
    }
    const from = placeById(segments[0].from);
    const to = placeById(segments[segments.length - 1].to);
    if (from.id === to.id) return `${(place || from).name} · day trip`;
    return `${from.name} → ${to.name}`;
  }

  function modeLabel(day) {
    const modes = modesForDay(day);
    return modes.length ? modes.map((mode) => labels[mode]).join(" + ") : (journey.status === "planned" ? "To plan" : "");
  }

  function dayForSegment(segmentId) {
    return journey.days.find((day) => day.segmentIds.includes(segmentId));
  }

  function conciseDayStory(day) {
    const text = String(day?.text || "").trim();
    const firstSentence = text.match(/^.*?[.!?](?:\s|$)/)?.[0]?.trim() || text;
    return firstSentence.length > 175 ? `${firstSentence.slice(0, 172).trimEnd()}…` : firstSentence;
  }

  function syncInspectionClasses() {
    const inspectedDay = inspectedSegmentId ? dayForSegment(inspectedSegmentId) : null;
    const dayIds = previewDayIds.length ? previewDayIds : inspectedDay ? [inspectedDay.id] : [];
    const segmentIds = new Set(previewSegmentId ? [previewSegmentId] : dayIds.flatMap(id => dayById(id)?.segmentIds || []));
    document.querySelectorAll(".day-row").forEach(row => row.classList.toggle("route-preview", dayIds.includes(row.dataset.dayId)));
    document.querySelectorAll(".leg-card").forEach(card => card.classList.toggle("route-preview", segmentIds.has(card.dataset.routeSegment)));
    locationLabels?.setPreview(dayIds, { show: previewShowCard, preserveCard: previewSource === 'pin' });
  }

  function setDayPreview(ids, source, showCard = true, segmentId = null) {
    window.clearTimeout(previewClearTimer); previewClearTimer = null;
    const next = [...new Set(ids)].filter(id => dayById(id));
    segmentId = segmentId && next.some(id => dayById(id).segmentIds.includes(segmentId)) ? segmentId : null;
    if (previewSource === source && next.join('|') === previewDayIds.join('|') && previewShowCard === showCard && previewSegmentId === segmentId) return;
    const previousSegmentId = previewSegmentId;
    previewSegmentId = segmentId;
    previewDayIds = next; previewSource = next.length ? source : null; previewShowCard = Boolean(next.length && showCard);
    const segments = new Set(segmentId ? [segmentId] : next.flatMap(id => dayById(id).segmentIds));
    if (mainMapReady) journey.segments.forEach(segment => {
      const sourceId = `main-source-${segment.id}`;
      if (mainMap.getSource(sourceId)) mainMap.setFeatureState({source:sourceId,id:segment.id}, {previewed:segments.has(segment.id), previewMuted:Boolean(next.length) && !segments.has(segment.id), legMuted:Boolean(segmentId) && segment.id !== segmentId});
    });
    if (mainMapReady && (previousSegmentId || segmentId) && previousSegmentId !== segmentId) {
      // Keep an overlapping outbound/return leg above its greyed context;
      // restore the original day ordering as soon as the preview ends.
      const before = window.JOURNEY_ATLAS_MAP_STYLE.routeInsertionLayer(mainMap);
      const foreground = new Set([`main-casing-${segmentId}`, `main-line-${segmentId}`]);
      const layers = mainDecorations.layerIds.filter(id => mainMap.getLayer(id));
      [...layers.filter(id => !foreground.has(id)), ...layers.filter(id => foreground.has(id))]
        .forEach(id => mainMap.moveLayer(id, before));
    }
    syncInspectionClasses();
  }

  function previewRouteLeg(segmentId) {
    if (window.matchMedia('(max-width: 900px)').matches) return;
    const day = dayForSegment(segmentId);
    if (!day) return;
    clearSegmentInspection(true);
    setDayPreview([day.id], 'leg', false, segmentId);
  }

  function deferDayPreviewClear(source) {
    if (source !== previewSource || previewClearTimer !== null) return;
    previewClearTimer = window.setTimeout(() => { previewClearTimer = null; clearDayPreview(source); }, 240);
  }

  function clearDayPreview(source) {
    if (source && source !== previewSource) return;
    setDayPreview([], null, false);
  }

  function setInspectedFeatureState(segmentId, inspected) {
    if (!mainMapReady || !segmentId) return;
    const sourceId = `main-source-${segmentId}`;
    if (mainMap.getSource(sourceId)) mainMap.setFeatureState({ source: sourceId, id: segmentId }, { inspected });
  }

  function routeHoverEnabled() {
    return !window.matchMedia('(max-width: 900px)').matches && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  }

  function inspectSegment(segmentId, pinned = false) {
    if (window.matchMedia('(max-width: 900px)').matches) {
      clearSegmentInspection(true);
      return;
    }
    const segment = segmentById(segmentId);
    const day = dayForSegment(segmentId);
    if (!segment || !day) return;
    if (routeInspectionPinned && !pinned && inspectedSegmentId !== segmentId) return;
    if (inspectedSegmentId && inspectedSegmentId !== segmentId) setInspectedFeatureState(inspectedSegmentId, false);
    inspectedSegmentId = segmentId;
    routeInspectionPinned = pinned || routeInspectionPinned;
    setInspectedFeatureState(segmentId, true);
    setDayPreview([day.id], 'route', !routeInspectionPinned);
    const from = placeById(segment.from);
    const to = placeById(segment.to);
    $("#route-inspector").hidden = !routeInspectionPinned;
    $("#route-inspector-meta").textContent = `${eventWord('title')} ${day.number} · ${labels[segment.mode] || segment.mode}${segment.planningStatus === "tbd" ? " · TBD — unconfirmed" : ""}`;
    $("#route-inspector-title").textContent = `${from.name} → ${to.name}`;
    $("#route-inspector-story").textContent = conciseDayStory(day);
  }

  function clearSegmentInspection(force = false) {
    if (routeInspectionPinned && !force) return;
    setInspectedFeatureState(inspectedSegmentId, false);
    inspectedSegmentId = null;
    routeInspectionPinned = false;
    if (force) { clearDayPreview('route'); clearDayPreview('leg'); }
    else deferDayPreviewClear('route');
    $("#route-inspector").hidden = true;
    syncInspectionClasses();
  }

  function routeFeatureAtPoint(point) {
    const layers = mainDecorations.hitLayerIds.filter((id) => mainMap.getLayer(id));
    if (!layers.length) return null;
    return mainMap.queryRenderedFeatures(point, { layers }).find((feature) => feature.properties?.segmentId) || null;
  }

  function mapIsReady(map) {
    return map && map.isStyleLoaded();
  }

  function applyBasemapTreatment(map) {
    window.JOURNEY_ATLAS_MAP_STYLE.applyBasemapTreatment(map);
  }

  function createMap(container) {
    const options = {
      container,
      style: OPENFREEMAP_STYLE,
      center: [0, 20],
      zoom: 1.5,
      minZoom: 1,
      attributionControl: false
    };
    const map = new maplibregl.Map(options);
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
    window.JOURNEY_ATLAS_UTILS.addMapAttribution(map, maplibregl);
    return map;
  }

  let mainFeedback, viewerFeedback, storyFeedback, replayFeedback;
  function resetMapDecorations(decorations) {
    decorations.cancelStopReveal?.();
    decorations.markers.forEach(marker => marker.remove());
    return {layerIds:[], sourceIds:[], markers:[], hitLayerIds:[], routeLayers:[]};
  }
  function retryMainMap() {
    cancelArrival();
    mainFeedback?.destroy(); locationLabels?.destroy(); locationLabels = null;
    mainDecorations = resetMapDecorations(mainDecorations);
    mainMap?.remove(); mainMap = null; mainMapReady = false; hasPlayedOpeningMove = false;
    initMainMap();
  }
  function retryViewerMap() {
    viewerFeedback?.destroy(); viewerTransition?.cancel();
    viewerDecorations = resetMapDecorations(viewerDecorations);
    viewerPhotoMarkers.forEach(marker=>marker.remove()); viewerPhotoMarkers=[];
    viewerMap?.remove(); viewerMap=null; viewerMapReady=false; viewerRouteKey=null; viewerCameraPhoto=null;
    initViewerMap();
  }
  function retryStoryMap() {
    storyFeedback?.destroy(); storyDecorations=resetMapDecorations(storyDecorations);
    storyMap?.remove(); storyMap=null; storyMapReady=false; storyMapDay=null; renderStoryMap();
  }
  function retryReplayMap() {
    replayFeedback?.destroy(); replayDecorations=resetMapDecorations(replayDecorations);
    replayMap?.remove(); replayMap=null; replayMapReady=false; initReplayMap();
  }
  function initMainMap() {
    mapStatus.hidden = true;
    try { mainMap = createMap("map"); }
    catch (_error) { mainFeedback = window.JOURNEY_ATLAS_MAP_FEEDBACK.create('map', retryMainMap); mainFeedback.fail(); return; }
    mainFeedback = window.JOURNEY_ATLAS_MAP_FEEDBACK.create('map', retryMainMap); mainFeedback.watch(mainMap);
    const owner = mainMap;
    let setupAttempts = 0;
    const finishMainMapSetup = () => {
      if (mainMap !== owner || mainMapReady) return;
      if (!mapIsReady(mainMap)) {
        setupAttempts += 1;
        if (setupAttempts < 24) window.setTimeout(finishMainMapSetup, 500);
        return;
      }
      mainMapReady = true;
      mainFeedback.ready(); mapStatus.hidden = true;
      applyBasemapTreatment(mainMap);
      locationLabels = window.JOURNEY_ATLAS_LOCATION_LABELS.create({
        map: mainMap, maplibregl, eventWord, onSelectDay: id => setActiveDay(id, true),
        onPreviewDays: ids => {
          if (ids.length) { setDayPreview(ids, 'pin', false); clearSegmentInspection(true); }
          else clearDayPreview('pin');
        },
        obstacles: () => {
          const mapRect = mainMap.getContainer().getBoundingClientRect();
          const glass = document.documentElement.dataset.liquidGlass === 'on';
          const selectors = ['#day-navigator', '#map-planning-filter', '#map-legend', '#arrival-chapter', '#route-inspector', '.maplibregl-ctrl-top-right', '.maplibregl-ctrl-bottom-right'];
          if (glass) selectors.push('.map-header', '.mobile-header', '.mobile-day-summary', '.mobile-nav');
          return selectors
            .map(selector => mainMap.getContainer().querySelector(selector) || $(selector))
            .filter(element => element && !element.hidden && element.getClientRects().length)
            .map(element => { const r = element.getBoundingClientRect(); return { left: r.left - mapRect.left, right: r.right - mapRect.left, top: r.top - mapRect.top, bottom: r.bottom - mapRect.top }; })
            .filter(r => r.right > 0 && r.bottom > 0 && r.left < mapRect.width && r.top < mapRect.height);
        }
      });
      locationLabels.setSuspended(mainMapCovered);
      drawMainMap(false);
      placesUI?.mapReady();
      photoBubbles?.mapReady();
      if (!hasPlayedOpeningMove) {
        hasPlayedOpeningMove = true;
        window.requestAnimationFrame(() => {
          if (openingRoute) return;
          if (document.body.classList.contains('places-open') && sourceJourney.pointsOfInterest?.length) return;
          if(mapScope === 'day') {
            if($('.map-panel').offsetParent !== null) {
              if (pendingMapAction === 'arrival') startArrival(activeDay()); else showCity(activeDay(), 0);
              pendingMapAction=null;
            }
          } else {
            fitJourneyBounds(0);
            playOpeningRoute();
          }
        });
      }
    };
    mainMap.on("styledata", finishMainMapSetup);
    mainMap.on("load", finishMainMapSetup);
    finishMainMapSetup();
    mainMap.on("click", (event) => {
      const feature = routeFeatureAtPoint(event.point);
      if (!feature) {
        clearSegmentInspection(true);
        return;
      }
      const segmentId = feature.properties.segmentId;
      const day = dayForSegment(segmentId);
      if (day) setActiveDay(day.id, true);
      inspectSegment(segmentId, true);
    });
    mainMap.on("mousemove", (event) => {
      // Revealing the map beneath a day-list tap can emit compatibility mouse
      // events. Mobile route taps select the day without a tooltip.
      if (!routeHoverEnabled()) return;
      const feature = routeFeatureAtPoint(event.point);
      mainMap.getCanvas().style.cursor = feature ? "pointer" : "";
      if (feature) inspectSegment(feature.properties.segmentId);
      else clearSegmentInspection();
    });
    mainMap.on('movestart', event => {
      if (event.originalEvent && ['framing','arrival'].includes(arrivalChapter?.phase)) {
        restoreArrivalLine(); arrivalChapter.explore();
      }
    });
    mainMap.on("mouseleave", () => {
      mainMap.getCanvas().style.cursor = "";
      clearSegmentInspection();
    });

  }

  function clearDecorations(map, decorations) {
    decorations.cancelStopReveal?.();
    decorations.markers.forEach((marker) => marker.remove());
    decorations.layerIds.slice().reverse().forEach((id) => {
      if (map.getLayer(id)) map.removeLayer(id);
    });
    decorations.sourceIds.slice().reverse().forEach((id) => {
      if (map.getSource(id)) map.removeSource(id);
    });
    decorations.layerIds = [];
    decorations.sourceIds = [];
    decorations.markers = [];
    decorations.hitLayerIds = [];
    decorations.routeLayers = [];
    decorations.routeSignature = null;
  }

  // The parts of a route's style that follow the current selection. A fresh
  // layer and a restyled existing layer both take their paint from here, so
  // the two paths cannot drift apart.
  function segmentLayerPaint(segment, options) {
    const modeStyle = modeStyles[segment.mode] || { color: palette.route, width: 4.7, dash: null };
    const baseColor = options.color || modeStyle.color;
    const baseWidth = modeStyle.width + (options.selected ? 1.4 : 0);
    const line = {
      "line-color": ["case", ["boolean", ["feature-state", "previewed"], false], modeStyle.color, ["boolean", ["feature-state", "legMuted"], false], "#92999a", baseColor],
      "line-width": ["case", ["any", ["boolean", ["feature-state", "inspected"], false], ["boolean", ["feature-state", "previewed"], false]], baseWidth + 3, baseWidth],
      "line-opacity": ["case", ["boolean", ["feature-state", "previewed"], false], 1, ["boolean", ["feature-state", "previewMuted"], false], 0.24, options.opacity]
    };
    if (segment.planningStatus === 'tbd') line["line-dasharray"] = [1, 1.4];
    else if (modeStyle.dash) line["line-dasharray"] = modeStyle.dash;
    return {
      casing: {
        "line-color": palette.casing,
        "line-width": ["case", ["any", ["boolean", ["feature-state", "inspected"], false], ["boolean", ["feature-state", "previewed"], false]], modeStyle.width + (options.selected ? 8.2 : 6.8), modeStyle.width + (options.selected ? 5.2 : 3.8)],
        // A continuous casing would erase solid routes through the TBD gaps.
        "line-opacity": segment.planningStatus === "tbd" ? 0 : ["case", ["boolean", ["feature-state", "previewed"], false], 0.96, ["boolean", ["feature-state", "previewMuted"], false], 0.2, options.opacity * (options.selected ? 0.96 : 0.82)]
      },
      line
    };
  }

  function addSegmentLayer(map, decorations, segment, options) {
    const prefix = options.prefix;
    const sourceId = `${prefix}-source-${segment.id}`;
    const casingId = `${prefix}-casing-${segment.id}`;
    const lineId = `${prefix}-line-${segment.id}`;
    const hitId = `${prefix}-hit-${segment.id}`;
    const modeStyle = modeStyles[segment.mode] || { color: palette.route, width: 4.7, dash: null };
    map.addSource(sourceId, {
      type: "geojson",
      promoteId: "segmentId",
      data: {
        type: "Feature",
        id: segment.id,
        properties: { segmentId: segment.id },
        geometry: { type: "LineString", coordinates: options.coordinates || segmentCoordinates(segment) }
      }
    });
    const beforeLabelId = window.JOURNEY_ATLAS_MAP_STYLE.routeInsertionLayer(map);
    const paint = segmentLayerPaint(segment, options);
    map.addLayer({
      id: casingId,
      type: "line",
      source: sourceId,
      layout: { "line-cap": "round", "line-join": "round" },
      paint: paint.casing
    }, beforeLabelId);
    map.addLayer({
      id: lineId,
      type: "line",
      source: sourceId,
      layout: { "line-cap": "round", "line-join": "round" },
      paint: paint.line
    }, beforeLabelId);
    if (options.interactive) {
      map.addLayer({
        id: hitId,
        type: "line",
        source: sourceId,
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": "#000000", "line-width": Math.max(22, modeStyle.width + 14), "line-opacity": 0.001 }
      }, beforeLabelId);
      decorations.hitLayerIds.push(hitId);
      decorations.layerIds.push(hitId);
    }
    decorations.sourceIds.push(sourceId);
    decorations.layerIds.push(casingId, lineId);
    (decorations.routeLayers ||= []).push({ segmentId: segment.id, sourceId, lineId });
  }

  // Changing the day or scope leaves the trip's routes where they are. Restyle
  // and reorder the layers already on the map instead of removing and re-adding
  // a GeoJSON source and three layers for every leg. The outcome matches a fresh
  // draw: same paint, same order, default visibility, no leftover feature state
  // and no temporary (arrival guide) layers. Returns false when the map has to
  // be drawn from scratch.
  function restyleMainRoutes(ordered, optionsFor, signature) {
    const map = mainMap, decorations = mainDecorations;
    if (!signature || decorations.routeSignature !== signature) return false;
    if (!['setPaintProperty', 'setLayoutProperty', 'moveLayer', 'removeFeatureState'].every(name => typeof map[name] === 'function')) return false;
    const parts = segment => ['casing', 'line', 'hit'].map(part => `main-${part}-${segment.id}`);
    if (!ordered.every(segment => map.getSource(`main-source-${segment.id}`) && parts(segment).every(id => map.getLayer(id)))) return false;
    decorations.cancelStopReveal?.();
    decorations.markers.forEach(marker => marker.remove());
    const kept = new Set(ordered.flatMap(parts)), keptSources = new Set(ordered.map(segment => `main-source-${segment.id}`));
    decorations.layerIds.filter(id => !kept.has(id)).reverse().forEach(id => { if (map.getLayer(id)) map.removeLayer(id); });
    decorations.sourceIds.filter(id => !keptSources.has(id)).reverse().forEach(id => { if (map.getSource(id)) map.removeSource(id); });
    Object.assign(decorations, { layerIds: [], sourceIds: [], markers: [], hitLayerIds: [], routeLayers: [] });
    const beforeLabelId = window.JOURNEY_ATLAS_MAP_STYLE.routeInsertionLayer(map);
    for (const segment of ordered) {
      const sourceId = `main-source-${segment.id}`, [casingId, lineId, hitId] = parts(segment);
      const paint = segmentLayerPaint(segment, optionsFor(segment));
      map.removeFeatureState({ source: sourceId });
      for (const [id, values] of [[casingId, paint.casing], [lineId, paint.line]]) {
        map.setLayoutProperty(id, 'visibility', 'visible');
        for (const [property, value] of Object.entries(values)) map.setPaintProperty(id, property, value);
        map.moveLayer(id, beforeLabelId);
      }
      map.moveLayer(hitId, beforeLabelId);
      decorations.hitLayerIds.push(hitId);
      decorations.layerIds.push(hitId, casingId, lineId);
      decorations.sourceIds.push(sourceId);
      decorations.routeLayers.push({ segmentId: segment.id, sourceId, lineId });
    }
    return true;
  }

  function railStopCoordinate(map, stop, coordinates) {
    const point = map.project([stop.lng, stop.lat]);
    let nearest = null, distance = Infinity;
    for (let index = 1; index < coordinates.length; index++) {
      const start = map.project(coordinates[index - 1]), end = map.project(coordinates[index]);
      const dx = end.x - start.x, dy = end.y - start.y;
      const lengthSquared = dx * dx + dy * dy;
      const fraction = lengthSquared ? Math.max(0, Math.min(1, ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared)) : 0;
      const candidate = [start.x + fraction * dx, start.y + fraction * dy];
      const candidateDistance = (point.x - candidate[0]) ** 2 + (point.y - candidate[1]) ** 2;
      if (candidateDistance < distance) { nearest = candidate; distance = candidateDistance; }
    }
    return nearest ? map.unproject(nearest).toArray() : [stop.lng, stop.lat];
  }

  function dayMapStops(map, day) {
    // The whole-trip view shows endpoints only; day maps also show rail stops.
    const segments = day ? segmentsForDay(day) : journey.segments;
    const byLocation = new Map();
    const keyFor = coordinate => coordinate.map(value => value.toFixed(7)).join(',');
    segments.filter((segment) => segment.mode === "train").forEach((segment) => {
      const from = placeById(segment.from);
      const to = placeById(segment.to);
      const coordinates = segmentCoordinates(segment);
      const stops = [
        { name: from.name, coordinate: coordinates[0], endpoint: "Start" },
        ...(day ? segment.stops || [] : []).map(stop => ({ ...stop, coordinate: railStopCoordinate(map, stop, coordinates) })),
        { name: to.name, coordinate: coordinates.at(-1), endpoint: "End" }
      ];
      stops.forEach((stop) => {
        const key = keyFor(stop.coordinate), previous = byLocation.get(key);
        // Every train leg gets large endpoints. Shared transfer/return points
        // stay large even if another leg also lists them as an intermediate stop.
        const endpoint = previous?.endpoint && stop.endpoint && previous.endpoint !== stop.endpoint
          ? "Start and end" : previous?.endpoint || stop.endpoint;
        byLocation.set(key, { ...stop, endpoint });
      });
    });
    return [...byLocation.values()];
  }

  function revealStopsWithRoutes(map, decorations, day, elements, isCurrent = () => true) {
    decorations.cancelStopReveal?.();
    if (!elements.length) return;
    const trainIds = new Set((day ? segmentsForDay(day) : journey.segments).filter(segment => segment.mode === "train").map(segment => segment.id));
    const routes = (decorations.routeLayers || []).filter(route => trainIds.has(route.segmentId))
      .map(route => ({ ...route, source: map.getSource(route.sourceId) }));
    if (!routes.length) return;
    let cancelled = false;
    const cancel = () => {
      cancelled = true;
      map.off("render", reveal);
      map.off("remove", cancel);
      if (decorations.cancelStopReveal === cancel) decorations.cancelStopReveal = null;
    };
    const reveal = () => {
      if (cancelled) return;
      if (!isCurrent(day)) { cancel(); return; }
      if (!routes.every(route => route.source && map.getSource(route.sourceId) === route.source
        && map.getLayer(route.lineId) && map.isSourceLoaded(route.sourceId))) return;
      // Source readiness alone is too early: wait for a frame containing the
      // train lines. Offscreen routes wait until the camera brings them into view.
      if (!map.queryRenderedFeatures({ layers: routes.map(route => route.lineId) }).length) return;
      elements.forEach(element => { element.style.visibility = ""; });
      cancel();
    };
    decorations.cancelStopReveal = cancel;
    map.on("render", reveal);
    map.on("remove", cancel);
    map.triggerRepaint();
  }

  function addDayStopMarkers(map, decorations, day, isCurrent) {
    const elements = [];
    const stops = dayMapStops(map, day);
    stops.forEach(stop => {
      const element = document.createElement("div");
      element.style.visibility = "hidden";
      element.className = `rail-stop-marker${stop.endpoint ? " route-endpoint-marker" : ""}`;
      const label = `${stop.endpoint || "Rail stop"}: ${stop.name}`;
      element.title = label;
      element.setAttribute("role", "img");
      element.setAttribute("aria-label", label);
      const marker = new maplibregl.Marker({ element, anchor: "center" })
        .setLngLat(stop.coordinate)
        .addTo(map);
      decorations.markers.push(marker);
      elements.push(element);
    });
    revealStopsWithRoutes(map, decorations, day, elements, isCurrent);
    return stops;
  }

  function drawMainMap(fit, attempt = 0) {
    renderPlanningFilters();
    if (typeof placesUI !== 'undefined') placesUI?.update();
    photoBubbles?.refresh();
    renderLegend();
    if (!mainMapReady) return;
    if (!mapIsReady(mainMap)) {
      if (attempt < 24) window.setTimeout(() => drawMainMap(fit, attempt + 1), 500);
      return;
    }
    clearDayPreview();
    const selectedSegments = new Set(mapScope === "day" ? activeDay().segmentIds : []);
    const ordered = [...journey.segments]
      .sort((a, b) => Number(selectedSegments.has(a.id)) - Number(selectedSegments.has(b.id))
        // Confirmed routes stay continuous on shared corridors in the overview.
        || Number(b.planningStatus === "tbd") - Number(a.planningStatus === "tbd"));
    const optionsFor = (segment) => {
      const selected = selectedSegments.has(segment.id);
      return {
        prefix: "main",
        interactive: true,
        selected,
        color: mapScope === "day" && !selected ? palette.muted : undefined,
        opacity: selected ? 1 : (mapScope === "day" ? 0.32 : 0.78)
      };
    };
    // The same journey, legs, modes, statuses and line shapes can keep their layers.
    const signature = [journey.id, ...journey.segments.map((segment) => {
      const coordinates = segmentCoordinates(segment);
      return [segment.id, segment.mode, segment.planningStatus || "", coordinates.length, coordinates[0], coordinates.at(-1)].join(":");
    })].join("|");
    if (!restyleMainRoutes(ordered, optionsFor, signature)) {
      clearDecorations(mainMap, mainDecorations);
      ordered.forEach((segment) => addSegmentLayer(mainMap, mainDecorations, segment, optionsFor(segment)));
      mainDecorations.routeSignature = signature;
    }
    syncArrivalLayers();
    openingRoute?.syncLayers();
    const stopJourney = journey;
    const stops = addDayStopMarkers(mainMap, mainDecorations, mapScope === "day" ? activeDay() : null,
      day => journey === stopJourney && (day ? mapScope === "day" && activeDayId === day.id : mapScope !== "day"));
    if (inspectedSegmentId) setInspectedFeatureState(inspectedSegmentId, true);
    renderDayNavigator();
    locationLabels?.update(
      window.JOURNEY_ATLAS_LOCATION_LABELS.groupsForJourney(journey, { destinationForDay, segmentsForDay, segmentCoordinates, includeGroupPlaces: !activeGroupId }, mapScope === 'day' ? activeDayId : null, 'journey'),
      journey.segments.map(segment => ({ dayIds: journey.days.filter(day => day.segmentIds.includes(segment.id)).map(day => day.id), coordinates: segmentCoordinates(segment), padding: (modeStyles[segment.mode]?.width || 4.7) / 2 + 6 })),
      stops.filter(stop => stop.endpoint).map(stop => stop.coordinate)
    );
    if (fit) fitJourneyBounds();
  }

  function renderDayNavigator() {
    renderPlanningFilters();
    const navigator = $("#day-navigator");
    const dayIndex = journey.days.findIndex((day) => day.id === activeDayId);
    window.JOURNEY_ATLAS_MOBILE_UI?.renderDay();
    window.JOURNEY_ATLAS_SHARING_UI?.changed();
    $('#arrival-chapter').style.bottom = window.matchMedia('(max-width: 900px)').matches
      ? `${$('.mobile-day-summary').offsetHeight + 12}px` : '18px';
    navigator.hidden = mapScope !== "day";
    navigator.style.top = `${$("#map").offsetTop + 14}px`;
    $("#focused-day-label").textContent = `${eventWord('title')} ${activeDay().number} · ${activeDay().title}`;
    $("#previous-day").disabled = dayIndex <= 0;
    $("#next-day").disabled = dayIndex >= journey.days.length - 1;
  }

  function moveActiveDay(delta) {
    const currentIndex = mapScope === "day" ? journey.days.findIndex((day) => day.id === activeDayId) : -1;
    const next = journey.days[currentIndex + delta];
    if (next) setActiveDay(next.id, true);
  }

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function mapPadding(extraBottom) {
    const mapElement = $("#map");
    const legend = $("#map-legend");
    const width = Math.max(mapElement.clientWidth, 320);
    const height = Math.max(mapElement.clientHeight, 260);
    const side = Math.max(28, Math.min(62, Math.floor(width * 0.08)));
    const filterRoom = mapScope === 'journey' && !$('#map-planning-filter').hidden ? 68 : 0;
    let top = Math.max(filterRoom, 28, Math.min(56, Math.floor(height * 0.11)));
    const legendRoom = legend ? legend.offsetHeight + 30 : 70;
    let bottom = Math.min(Math.max(legendRoom, extraBottom || 0), Math.floor(height * 0.36));
    if (document.documentElement.dataset.liquidGlass === 'on') {
      const mapRect = mapElement.getBoundingClientRect();
      const phone = window.matchMedia('(max-width: 900px)').matches;
      const topBar = $(phone ? '.mobile-header' : '.map-header');
      if (topBar && topBar.getClientRects().length) {
        const barBottom = topBar.getBoundingClientRect().bottom - mapRect.top;
        if (barBottom > 0) top = Math.max(top, Math.min(Math.ceil(barBottom + 54), Math.floor(height * 0.40)));
      }
      if (phone) {
        const card = $('.mobile-day-summary');
        const nav = $('.mobile-nav');
        const bottomEl = card && card.getClientRects().length ? card : nav;
        if (bottomEl && bottomEl.getClientRects().length) {
          const overlap = mapRect.bottom - bottomEl.getBoundingClientRect().top;
          if (overlap > 0) bottom = Math.max(bottom, Math.min(Math.ceil(overlap + 18), Math.floor(height * 0.44)));
        }
      }
    }
    return { top, right: side, bottom, left: side };
  }

  function fitJourneyBounds(duration = 650) {
    if (!mainMapReady) return;
    const bounds = boundsFromCoordinates(journeyCoordinates());
    mainFeedback?.empty(!bounds);
    if (bounds) {
      // Editorial context can widen the overview without cropping any route.
      for (const coordinate of journey.overviewBounds || []) bounds.extend(coordinate);
      mainMap.fitBounds(bounds, { padding: mapPadding(112), maxZoom: 8, duration });
    }
    else mainMap.easeTo({ center: [0, 20], zoom: 1.5, duration: 0 });
  }

  function fitRoute() {
    cancelArrival();
    mapScope = "journey";
    photoBubbles?.close();
    renderDays(); renderStory();
    drawMainMap(false);
    fitJourneyBounds();
    window.JOURNEY_ATLAS_SHARING_UI?.changed();
  }

  function cancelOpeningRoute() {
    openingRoutePending = false;
    openingRoute?.cancel(); openingRoute = null;
  }

  function openJourneyMap() {
    cancelArrival();
    mapScope = 'journey';
    renderDays(); renderStory();
    setMobileTab('map');
    // This entry resizes and fits synchronously below, so the ordinary tab
    // resize is redundant. Later browser resizes preserve the running trace.
    clearTimeout(mobileMapTimer); mobileMapTimer = null;
    drawMainMap(false);
    openingRoutePending = true;
    playOpeningRoute();
  }

  function playOpeningRoute() {
    if (!openingRoutePending || !mainMapReady || document.hidden) return;
    openingRoutePending = false;
    if (mapScope !== 'journey' || document.body.classList.contains('intro-open')) return;
    mainMap.stop(); mainMap.resize(); fitJourneyBounds(0);
    openingRoute = window.JOURNEY_ATLAS_OPENING_ROUTE.start({
      map: mainMap, journey, coordinates: segmentCoordinates, reducedMotion: prefersReducedMotion(),
      fit: () => fitJourneyBounds(0),
      styleForSegment: segment => {
        const style = modeStyles[segment.mode] || {color:palette.route,width:4.7};
        return {color:style.color,width:style.width,casing:segment.planningStatus==='tbd'?null:palette.casing,casingWidth:style.width+3.8,
          dash:segment.planningStatus==='tbd'?[1,1.4]:style.dash};
      }
    });
  }

  function focusDay(day, duration = 650, linear = false, eventData) {
    const scopeChanged = mapScope !== "day";
    mapScope = "day";
    if (scopeChanged) { renderDays(); renderStory(); }
    renderLegend();
    if (!mainMapReady) { pendingMapAction="focus"; return; }
    drawMainMap(false);
    const coordinates = dayCoordinates(day);
    mainFeedback?.empty(!coordinates.length);
    if (coordinates.length > 1) {
      mainMap.fitBounds(boundsFromCoordinates(coordinates), { padding: mapPadding(112), maxZoom: 12.5, duration, linear }, eventData);
    } else if (coordinates.length === 1) {
      mainMap.easeTo({ center: coordinates[0], zoom: 12, duration }, eventData);
    } else mainMap.easeTo({center:[0,20], zoom:1.5, duration:0}, eventData);
  }

  function arrivalKey(day) { return `${journey.id}:${day.id}`; }

  function cityCoordinate(day) {
    return window.JOURNEY_ATLAS_ARRIVAL.destination(day, journey.places, segmentsForDay(day), segmentCoordinates);
  }

  function cityCamera(map, day, padding = 32) {
    const coordinates = window.JOURNEY_ATLAS_UTILS.cityFrameCoordinates({
      center:cityCoordinate(day), boundary:destinationForDay(day)?.cityBoundary,
      photos:mediaUtils.items(journey), places:journey.pointsOfInterest || [], dayId:day.id
    });
    if (!coordinates.length) return null;
    const unwrapped = coordinates.map(([lng,lat]) => [lng+360*Math.round((coordinates[0][0]-lng)/360),lat]);
    return coordinates.length > 1 ? map.cameraForBounds(boundsFromCoordinates(unwrapped), {padding,maxZoom:12.5}) : {center:coordinates[0],zoom:12.5};
  }

  function restoreArrivalLine() {
    arrivalDrawing?.destroy(); arrivalDrawing = null;
    arrivalPlaceMarkers.forEach(item => item.marker.remove()); arrivalPlaceMarkers = [];
    if (mainMapReady) for (const leg of arrivalPlan?.legs || []) {
      for (const part of ['line', 'casing']) {
        const id = `main-${part}-${leg.segment.id}`;
        if (mainMap.getLayer(id)) mainMap.setLayoutProperty(id, 'visibility', 'visible');
        const guideId = `arrival-guide-${part}-${leg.segment.id}`;
        if (mainMap.getLayer(guideId)) mainMap.setLayoutProperty(guideId, 'visibility', 'none');
      }
    }
  }

  function cancelArrival() {
    cancelOpeningRoute();
    const panel = $('#arrival-chapter'), summary = $('.mobile-day-summary');
    panel?._arrivalTicker?.clear();
    if (panel?.dataset) delete panel.dataset.tickerVisible;
    summary?._placeTicker?.clear();
    if (summary?.dataset) delete summary.dataset.placeTicker;
    restoreArrivalLine(); arrivalChapter?.cancel(); arrivalPlan = null;
  }

  function renderArrivalChapter(phase = arrivalChapter?.phase || 'idle') {
    const panel = $('#arrival-chapter'), day = activeDay();
    const phone = window.matchMedia('(max-width: 900px)').matches;
    const summary = $('.mobile-day-summary');
    const glassOn = typeof document !== 'undefined' && document.documentElement?.dataset?.liquidGlass === 'on';
    const traveling = ['framing','arrival'].includes(phase);
    const placeTickerEl = $('#mobile-day-ticker');
    // Capture destination tiles' live screen coordinates before toggling the
    // phone card from traveling -> settled so the place name can glide home.
    const capturedPhoneDest = phone && glassOn && !traveling && summary.dataset.arrivalTraveling === 'true'
      ? panel._arrivalTicker?.captureDestination?.() || null
      : null;
    // Arrival is a state of the selected stop, not a second stop card.
    if (phone && panel.parentElement !== summary) summary.append(panel);
    else if (!phone && panel.parentElement !== $('.map-panel')) $('#route-inspector').before(panel);
    panel.hidden = mapScope !== 'day' || phase === 'idle';
    panel.dataset.phase = phase;
    summary.dataset.arrivalTraveling = String(!panel.hidden && traveling);
    if (panel.hidden) {
      delete panel.dataset.tickerVisible;
      panel._arrivalTicker?.clear();
      delete summary.dataset.placeTicker;
      summary._placeTicker?.clear();
      return;
    }
    const name = destinationForDay(day)?.name || day.title;
    const subtitle = `${day.date || 'City chapter'}${day.planningStatus === 'tbd' ? ' · TBD' : ''}`;
    if (phase === 'framing') $('#arrival-progress').style.transform = 'scaleX(0)';
    $('#arrival-eyebrow').textContent = traveling ? `Getting here · ${modeLabel(day)}` : subtitle;
    $('#arrival-title').textContent = traveling ? routeLabel(day) : phase === 'explore' ? `Explore ${name}` : `In ${name}`;
    const tickerEl = $('#arrival-ticker');
    if (tickerEl && window.JOURNEY_ATLAS_SPLIT_FLAP) {
      if (!panel._arrivalTicker) panel._arrivalTicker = window.JOURNEY_ATLAS_SPLIT_FLAP.create(tickerEl);
      if (placeTickerEl && !summary._placeTicker) summary._placeTicker = window.JOURNEY_ATLAS_SPLIT_FLAP.create(placeTickerEl);
      if (glassOn) {
        if (traveling) {
          panel.dataset.tickerVisible = 'true';
          panel._arrivalTicker.show(routeLabel(day), { phase, mode: modeLabel(day), reducedMotion: prefersReducedMotion() });
          delete summary.dataset.placeTicker;
          summary._placeTicker?.clear();
        } else if (phone && summary._placeTicker) {
          delete panel.dataset.tickerVisible;
          panel._arrivalTicker.clear();
          summary.dataset.placeTicker = 'true';
          summary._placeTicker.settle(name, { phase, showStatus: false, reducedMotion: prefersReducedMotion(), glideFrom: capturedPhoneDest });
        } else {
          panel.dataset.tickerVisible = 'true';
          panel._arrivalTicker.settle(name, { phase, subtitle, reducedMotion: prefersReducedMotion() });
          delete summary.dataset.placeTicker;
          summary._placeTicker?.clear();
        }
      } else {
        delete panel.dataset.tickerVisible;
        panel._arrivalTicker.clear();
        delete summary.dataset.placeTicker;
        summary._placeTicker?.clear();
      }
    }
    $('#arrival-replay').hidden = traveling || !segmentsForDay(day).length;
    $('#arrival-city').textContent = traveling ? 'Skip to city' : phase === 'explore' ? 'Back to city' : photosForDay(day.id).length ? `${photosForDay(day.id).some(mediaUtils.isVideo) ? 'Photos & videos' : 'Photos'} · ${photosForDay(day.id).length}` : day.text?.trim() ? 'Read story' : `View ${eventWord()}`;
  }

  function showCity(day, duration = 900) {
    const scopeChanged = mapScope !== 'day';
    mapScope = 'day';
    if (scopeChanged) { renderDays(); renderStory(); drawMainMap(false); }
    if (!mainMapReady) { pendingMapAction = 'city'; return; }
    mainMap.resize();
    const padding = mapPadding(112), camera = cityCamera(mainMap,day,padding);
    mainFeedback?.empty(!camera);
    // cameraForBounds already includes the screen offset for its padding.
    if (camera) mainMap.easeTo({...camera, duration:prefersReducedMotion()?0:duration});
    else mainMap.easeTo({center:[0,20],zoom:1.5,duration:0});
    renderDayNavigator();
    renderArrivalChapter('stay');
  }

  function settleAtCity(day = activeDay()) {
    if (arrivalChapter?.key === arrivalKey(day)) arrivalChapter.stay();
    else {
      cancelArrival(); drawMainMap(false);
      arrivalChapter.start(arrivalKey(day), {legs:[],duration:0}, {reducedMotion:true});
    }
  }

  function startArrival(day, previousDay = day) {
    if (!mainMapReady) { pendingMapAction = 'arrival'; return; }
    photoBubbles?.close();
    cancelArrival();
    arrivalPlan = window.JOURNEY_ATLAS_ARRIVAL.plan(segmentsForDay(day), segmentCoordinates);
    const reducedMotion = prefersReducedMotion();
    if (reducedMotion || !arrivalPlan.legs.length) drawMainMap(false);
    arrivalChapter.start(arrivalKey(day), arrivalPlan, { reducedMotion,
      prepare: ready => prepareArrivalView(day, previousDay, ready)
    });
  }

  function prepareArrivalView(day, previousDay, ready) {
    mapScope = 'day'; drawMainMap(false);
    // Rendering the phone arrival card changes the available map height.
    mainMap.resize();
    const from = {center:mainMap.getCenter().toArray(),zoom:mainMap.getZoom()};
    const coordinates = arrivalPlan.legs.flatMap(leg => leg.coordinates);
    const previous = from.zoom > 4 && previousDay && previousDay.id !== day.id ? cityCoordinate(previousDay) : null;
    const glassOn = document.documentElement?.dataset?.liquidGlass === 'on';
    const phone = Boolean(window.matchMedia?.('(max-width: 900px)')?.matches);
    const headerEl = glassOn ? $(phone ? '.mobile-header' : '.map-header') : null;
    const headerRect = headerEl && (!headerEl.getClientRects || headerEl.getClientRects().length)
      ? headerEl.getBoundingClientRect() : null;
    const padding = window.JOURNEY_ATLAS_ARRIVAL.routePadding(
      $('#map').getBoundingClientRect(), $('#arrival-chapter').getBoundingClientRect(), headerRect);
    const route = mainMap.cameraForBounds(boundsFromCoordinates(coordinates), {padding,maxZoom:12.5});
    const first = arrivalPlan.legs[0], last = arrivalPlan.legs.at(-1);
    const places = [
      {coordinate:first.coordinates[0],name:placeById(first.segment.from)?.name || 'Start',label:'Start',above:first.coordinates[0][1] > last.coordinates.at(-1)[1]},
      {coordinate:last.coordinates.at(-1),name:placeById(last.segment.to)?.name || day.title,label:'Arrive',above:last.coordinates.at(-1)[1] > first.coordinates[0][1]}
    ];
    if (Math.hypot(places[0].coordinate[0]-places[1].coordinate[0],places[0].coordinate[1]-places[1].coordinate[1]) < 0.0001) { places[0].label = 'Start & finish'; places.pop(); }
    if (previous && !places.some(place => Math.hypot(place.coordinate[0]-previous[0],place.coordinate[1]-previous[1]) < 0.001)) places.push({coordinate:previous,name:destinationForDay(previousDay)?.name || previousDay.title,label:'Previous view',contextOnly:true});
    for (const place of places) {
      const element = document.createElement('div'); element.className = 'arrival-place-label';
      const label = document.createElement('small'); label.textContent = place.label;
      const name = document.createElement('strong'); name.textContent = place.name;
      element.append(label,name);
      const marker = new maplibregl.Marker({element,anchor:place.above?'bottom':'top',offset:[0,place.above?-18:18]}).setLngLat(place.coordinate).addTo(mainMap);
      arrivalPlaceMarkers.push({marker,contextOnly:place.contextOnly});
    }
    const moves = window.JOURNEY_ATLAS_ARRIVAL.cameraMoves(from, route);
    // As with fitBounds, do not apply padding again to the computed camera.
    return window.JOURNEY_ATLAS_ARRIVAL.afterCamera(mainMap, moves.map(camera => eventData => mainMap.easeTo(camera,eventData)), ready);
  }

  function drawArrival(current) {
    if (current.key !== arrivalKey(activeDay()) || !mainMapReady) return;
    arrivalPlaceMarkers.filter(item => item.contextOnly).forEach(item => item.marker.remove());
    arrivalPlaceMarkers = arrivalPlaceMarkers.filter(item => !item.contextOnly);
    if (arrivalPlan.legs.length && !prefersReducedMotion()) {
      arrivalDrawing = window.JOURNEY_ATLAS_ARRIVAL.createDrawing({ map: mainMap, plan: arrivalPlan, styleForSegment: segment => {
        const style = modeStyles[segment.mode] || {color:palette.route,width:4.7};
        return {color:style.color,width:style.width+1.4,casing:segment.planningStatus==='tbd'?null:palette.casing,casingWidth:style.width+5.2,dash:segment.planningStatus==='tbd'?[1,1.4]:style.dash};
      }});
      syncArrivalLayers();
    }
  }

  function syncArrivalLayers() {
    if (!arrivalDrawing) return;
    for (const leg of arrivalPlan.legs) {
      if (!mainMap.getLayer(`arrival-guide-line-${leg.segment.id}`)) {
        addSegmentLayer(mainMap, mainDecorations, leg.segment, {prefix:'arrival-guide',color:palette.muted,opacity:0.35,selected:false});
      }
      for (const part of ['line','casing']) {
        const id = `main-${part}-${leg.segment.id}`;
        if (mainMap.getLayer(id)) mainMap.setLayoutProperty(id, 'visibility', 'none');
      }
    }
  }

  function restoreDayCamera() {
    if (!['framing','arrival'].includes(arrivalChapter?.phase)) showCity(activeDay(), 0);
  }

  const eventWord = (form) => window.JOURNEY_ATLAS_UTILS.eventWord(journey, form);

  function renderJourneyIdentity() {
    window.JOURNEY_ATLAS_UTILS.applyEventCopy(journey, document);
    $("#journey-name").textContent = journey.label;
    $("#notes-journey-title").textContent = journey.title;
    $("#notes-journey-note").textContent = journey.note || "";
    document.title = `${journey.title} · ${isDemoPage ? "Journey samples" : "Journey Atlas"}`;
  }

  function renderOverview() {
    $("#journey-kicker").textContent = journey.kicker;
    $("#journey-title").textContent = journey.title;
    $("#journey-subtitle").textContent = journey.subtitle;
    $("#day-count").textContent = `${journey.days.length} ${eventWord(journey.days.length === 1 ? 'singular' : 'plural')}`;
    const album = orderedPhotos(), hasVideos = album.some(mediaUtils.isVideo);
    $('#show-all-photos').innerHTML = `${hasVideos ? 'Photos & videos' : 'All photos'} · <span id="photo-count">${album.length}</span>`;
    $('#show-all-photos').disabled = !album.length;
    $("#focus-day").disabled = !dayCoordinates(activeDay()).length;
    $("#fit-route").disabled = !journeyCoordinates().length;
    $("#journey-summary").innerHTML = `
      <div><strong>${escapeHtml(journey.dates)}</strong><span>TRAVEL DATES</span></div>
      <div><strong>${journey.status === "planned" && !journey.segments.length ? "To plan" : (journey.segments.some(segment => Number.isFinite(segment.distanceKm)) ? formatDistance(totalDistance()) : "Distance pending")}</strong><span>${!activeGroupId && journey.routeGroups?.length > 1 ? "ALL ROUTES COMBINED" : journey.days.some(day => day.planningStatus === "tbd") ? "ROUTE LENGTH · INCLUDES TBD" : "ROUTE LENGTH"}</span></div>
      <div><strong>${journey.days.length}</strong><span>${eventWord('plural').toUpperCase()}</span></div>
    `;
  }

  function lineSwatch(mode, color, opacity = 1) {
    return `<i class="line-swatch ${escapeHtml(mode)}"${color ? ` style="--swatch:${escapeHtml(color)};opacity:${opacity}"` : ""} aria-hidden="true"></i>`;
  }

  function renderLegend() {
    const focused = mapScope === "day";
    const segments = focused ? segmentsForDay(activeDay()) : journey.segments;
    const modes = [...new Set(segments.map((segment) => segment.mode))];
    const selectedSegments = new Set(activeDay().segmentIds);
    const stateKey = (label, color, opacity = 1) => `<span>${lineSwatch("train", color, opacity)}${escapeHtml(label)}</span>`;
    let markup = focused ? `<strong class="legend-heading">${eventWord('title')} ${activeDay().number}${modes.length ? " routes" : ""}</strong>` : "";
    markup += modes.map((mode) => {
      const cue = modeStyles[mode]?.cue || "route";
      return `<span title="${escapeHtml(`${labels[mode]} · ${cue}`)}" aria-label="${escapeHtml(`${labels[mode]}, ${cue} line`)}">${lineSwatch(mode, modeStyles[mode]?.color)}${labels[mode]}</span>`;
    }).join("");
    if (focused && journey.segments.some((segment) => !selectedSegments.has(segment.id))) markup += stateKey(`Other ${eventWord("plural")}`, palette.muted, 0.32);
    if (focused && modes.includes("train")) markup += '<span><i class="rail-stop-swatch" aria-hidden="true"></i>Rail stop</span>';
    if (segments.some(segment => segment.planningStatus === 'tbd')) markup += '<span><i class="line-swatch tbd" aria-hidden="true"></i>TBD · unconfirmed</span>';
    $("#map-legend").innerHTML = markup;
  }

  function renderJourneyPicker() {
    const picker = $("#journey-picker");
    const select = $("#journey-select");
    picker.hidden = !isDemoPage || availableJourneys.length < 2;
    if (picker.hidden) return;
    select.innerHTML = availableJourneys.map((item) => `<option value="${escapeHtml(item.id)}" ${item.id === journey.id ? "selected" : ""}>${escapeHtml(item.label)}</option>`).join("");
  }

  // Stop-row thumbnails. renderDays rebuilds every row on each selection, so
  // a loaded picture is kept and moved into the new row rather than fetched and
  // revealed again; only a row's first appearance creates and loads an image.
  const dayThumbNodes = new Map();
  globalThis.JOURNEY_ATLAS_DAY_THUMBS = container => {
    container.querySelectorAll?.('[data-day-thumb]').forEach(slot => {
      const id = slot.dataset.dayThumb, kept = dayThumbNodes.get(id);
      if (kept) { slot.replaceWith(kept); return; }
      const photo = photoById(id);
      if (!photo) { slot.remove(); return; }
      slot.innerHTML = photoImageMarkup(photo, { alt: "", sizes: "48px", targetWidth: 160 });
      prepareProgressiveImages(slot);
      dayThumbNodes.set(id, slot);
    });
  };

  function renderDays() {
    dayList.innerHTML = journey.days.map((day) => {
      const modes = modesForDay(day);
      const photos = photosForDay(day.id);
      const pattern = modes[0] || "stay";
      const selected = mapScope === "day" && day.id === activeDayId;
      // The TBD badge beside the title already says it; drop a repeated prefix from the date line.
      const date = day.planningStatus === "tbd" ? (day.date || '').replace(/^TBD\s*[·:–-]\s*/i, '').replace(/^./, letter => letter.toUpperCase()) : day.date || '';
      const mode = modeLabel(day) || '';
      return `
        <button class="day-row ${selected ? "active" : ""}" data-day-id="${escapeHtml(day.id)}" type="button" ${selected ? 'aria-current="true"' : ""}>
          <span class="day-index">${String(day.number).padStart(2, "0")}</span>
          <span class="day-copy">
            <small>${escapeHtml(date)}${date && mode ? ' · ' : ''}${mode ? `<span class="day-mode">${pattern !== "stay" ? lineSwatch(pattern) : ""}${escapeHtml(mode)}</span>` : ''}</small>
            <strong>${day.planningStatus === "tbd" ? '<span class="tbd-badge">TBD</span> ' : ""}${escapeHtml(day.title)}</strong>
            ${day.tagline?.trim() ? `<em>${escapeHtml(day.tagline)}</em>` : ""}
          </span>
          <span class="day-meta">${photos.length ? `<span class="day-thumb" data-day-thumb="${escapeHtml(photos[0].id)}" aria-hidden="true"></span>${mediaUtils.label(photos)}` : ""}</span>
        </button>
      `;
    }).join("");
    // Each row shows its album's first photo. The pictures are filled in by a
    // hook kept outside this function so the rows stay plain markup.
    globalThis.JOURNEY_ATLAS_DAY_THUMBS?.(dayList);
    syncInspectionClasses();

  }

  function dayCopyMarkup(day) {
    return `${day.planningStatus === 'tbd' ? '<p class="planning-note"><span class="tbd-badge">TBD</span> Planned · not confirmed</p>' : ''}<h2>${escapeHtml(day.title)}</h2>
      ${day.tagline?.trim() ? `<p class="place-line">${escapeHtml(day.tagline)}</p>` : ''}
      ${day.text?.trim() ? `<p class="day-story">${escapeHtml(day.text)}</p>` : ''}`;
  }

  function renderStory() {
    // A newly shown stop's title and words settle in (feel.css). Alternating the
    // value restarts the animation; a re-render of the same stop leaves it alone.
    const feelShell = $(".atlas-shell"), feelKey = mapScope === 'journey' ? 'journey' : activeDayId;
    if (feelShell?.dataset && feelShell.dataset.storyKey !== feelKey) {
      feelShell.dataset.storyKey = feelKey;
      feelShell.dataset.daySwap = feelShell.dataset.daySwap === 'a' ? 'b' : 'a';
    }
    if (mapScope === 'journey') {
      $('#sidebar-day-summary').textContent = 'Journey details';
      $('#focus-day').disabled = true;
      $('#focus-day').textContent = `Zoom to ${eventWord()}`;
      storyMedia.innerHTML = `<div class="story-empty"><span>The whole journey</span><strong>${escapeHtml(journey.title)}</strong><small>${escapeHtml(journey.dates)}</small></div>`;
      // The whole-trip view has no event story; show the traveler's own
      // introduction (when written) rather than leaving the journal empty.
      detailPanel.innerHTML = `${journey.subtitle?.trim() ? `<p class="day-story journey-overview-intro">${escapeHtml(journey.subtitle.trim())}</p>` : ''}<p class="day-story journey-overview-hint">Choose a ${eventWord()} to explore its route and photos.</p>`;
      photoStrip.innerHTML = '';
      const overviewRow = $('#mobile-day-strip');
      if (overviewRow) { overviewRow.innerHTML = ''; overviewRow.hidden = true; }
      $('.photo-section').hidden = true;
      $('#story-view-photos').hidden = true;
      $('#share-lead-photo').hidden = true;
      window.JOURNEY_ATLAS_MOBILE_UI?.renderDay();
      window.JOURNEY_ATLAS_SHARING_UI?.changed();
      return;
    }
    const day = activeDay();
    $("#sidebar-day-summary").textContent = `${eventWord("title")} details · ${day.title}`;
    $("#focus-day").disabled = !dayCoordinates(day).length;
    $("#focus-day").textContent = `Zoom to ${destinationForDay(day)?.name || day.title || eventWord()}`;
    const photos = photosForDay(day.id);
    const firstPhoto = photos[0];
    if (firstPhoto) {
      storyMedia.innerHTML = `
        <button type="button" data-open-photo="${escapeHtml(firstPhoto.id)}" aria-label="Open ${escapeHtml(firstPhoto.caption || firstPhoto.alt || 'photo')} full screen">
          ${photoImageMarkup(firstPhoto, { alt: firstPhoto.alt, sizes: "(max-width: 900px) 100vw, 26vw", eager: true })}
          <span>${eventWord('upper')} ${String(day.number).padStart(2, "0")} · ${mediaUtils.label(photos).toUpperCase()}</span>
          <small>${escapeHtml(firstPhoto.caption)}</small>
        </button>
      `;
    } else {
      storyMedia.innerHTML = `
        <div class="story-empty" aria-label="A page from the journey">
          <span>${eventWord('upper')} ${String(day.number).padStart(2, "0")}</span>
          <strong>${escapeHtml((destinationForDay(day)?.name || "Destination to plan"))}</strong>
          <small>${escapeHtml(day.date)} · A page from the journey</small>
        </div>
      `;
    }

    $('#story-view-photos').hidden = !photos.length;
    $('#story-view-photos').textContent = `View ${mediaUtils.label(photos)}`;

    const distance = dayDistance(day);
    const duration = dayDuration(day);
    const travelSummary = [distance ? formatDistance(distance) : '', modeLabel(day), duration].filter(Boolean).join(' · ');
    detailPanel.innerHTML = `
      <div class="detail-eyebrow">${eventWord('upper')} ${String(day.number).padStart(2, "0")} · ${escapeHtml(day.date)}</div>
      ${dayCopyMarkup(day)}
      ${travelSummary ? `<p class="travel-summary">${escapeHtml(travelSummary)}</p>` : ''}
      ${day.segmentIds.length ? `<details class="travel-details"><summary>Travel details <span>${day.segmentIds.length} leg${day.segmentIds.length===1?'':'s'}</span></summary>${renderRouteLegs(day)}</details>` : ''}
      ${groupTravel.dayDetails(sourceJourney, sourceJourney.days.find(item => item.id === day.id), activeGroupId)}
      <nav class="journal-day-nav" aria-label="Journal ${eventWord('plural')}"><button type="button" data-journal-step="-1" ${journey.days[0].id===day.id?'disabled':''}><svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m14 6-6 6 6 6"/></svg><span>Previous ${eventWord()}</span></button><span>${eventWord('title')} ${day.number} of ${sourceJourney.days.length}</span><button type="button" data-journal-step="1" ${journey.days.at(-1).id===day.id?'disabled':''}><span>Next ${eventWord()}</span><svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m10 6 6 6-6 6"/></svg></button></nav>
    `;

    photoStrip.innerHTML = photos.length
      ? photos.map((photo, index) => `
          <button type="button" data-open-photo="${escapeHtml(photo.id)}" aria-label="${mediaUtils.isVideo(photo) ? 'Play' : 'Select'} ${escapeHtml(photo.caption || photo.alt || 'photo')}">
            ${photoImageMarkup(photo, { alt: "", sizes: "180px", targetWidth: 480 })}
            <span>${String(index + 1).padStart(2, "0")}</span>
            <small>${escapeHtml(photo.caption)}</small>
          </button>
        `).join("")
      : "";
    $(".photo-section").hidden = !photos.length;
    // Phone stop card: the event's first photos, with the last tile leading to
    // the whole album. Tiles open that photo; "+N" opens the grid.
    const mobileRow = $('#mobile-day-strip');
    if (mobileRow) {
      const shown = photos.slice(0, 4), more = photos.length - shown.length;
      mobileRow.hidden = !shown.length;
      mobileRow.innerHTML = shown.map((photo, index) => {
        const image = photoImageMarkup(photo, { alt: "", sizes: "25vw", targetWidth: 480 });
        return more > 0 && index === shown.length - 1
          ? `<button type="button" data-open-day-album aria-label="See all ${escapeHtml(mediaUtils.label(photos))}">${image}<span aria-hidden="true">+${more}</span></button>`
          : `<button type="button" data-open-photo="${escapeHtml(photo.id)}" aria-label="Open ${mediaUtils.isVideo(photo) ? 'video' : 'photo'} ${index + 1} of ${photos.length} full screen">${image}</button>`;
      }).join("");
      prepareProgressiveImages(mobileRow);
    }
    prepareProgressiveImages(storyMedia);
    prepareProgressiveImages(photoStrip);
    syncInspectionClasses();
    window.JOURNEY_ATLAS_MOBILE_UI?.renderDay();
    $('#share-lead-photo').hidden = !photos.length;
    window.JOURNEY_ATLAS_SHARING_UI?.changed();
    if (!photoDialog.open && !replayDialog.open) refreshPreloads();

  }

  function renderParty() {
    const panel = $('#travel-party'), groups = sourceJourney.routeGroups || [];
    panel.hidden = !sourceJourney.travelers?.length;
    $(".route-panel").classList.toggle("has-travel-party", !panel.hidden);
    $('#mobile-routes-action').hidden = !groups.length;
    if (panel.hidden) return;
    const selected = groups.find(group => group.id === activeGroupId);
    $('#mobile-routes-action').textContent = `Routes · ${selected?.label || 'Everyone'}`;
    const meetup = journey.meetup;
    const destination = journey.places.find(place => place.id === meetup?.placeId);
    const day = journey.days.find(day => day.id === meetup?.dayId);
    panel.innerHTML = `<h3>${sourceJourney.travelers.length} travelers${groups.length ? ` · ${groups.length} routes` : ''}</h3>
      ${meetup ? `<p class="party-meetup"><strong>Meet in ${escapeHtml(destination.name)}</strong><span>${eventWord('title')} ${day.number} · ${escapeHtml(meetup.label)}</span></p>` : ''}
      ${groups.length ? `<button type="button" class="party-all" data-route-group="" aria-pressed="${!activeGroupId}">Everyone · all routes</button>` : ''}
      <div class="party-groups">${groups.map(group => `<button type="button" data-route-group="${escapeHtml(group.id)}" aria-pressed="${activeGroupId === group.id}"><strong>${escapeHtml(group.label)} <span>${group.travelerIds.length}</span></strong><small>${group.travelerIds.map(id => escapeHtml(sourceJourney.travelers.find(person => person.id === id).name)).join(' · ')}</small></button>`).join('')}</div>
      ${groups.length ? `<p class="party-view" role="status">Viewing ${escapeHtml(selected?.label || 'everyone')} · map & journal</p>` : `<p>${sourceJourney.travelers.map(person => escapeHtml(person.name)).join(' · ')}</p>`}`;
  }

  function selectRouteGroup(id) {
    cancelArrival();
    if (id && !sourceJourney.routeGroups?.some(group => group.id === id)) return;
    clearSegmentInspection(true); pauseReplay(); replayJourneyId = null;
    videoPlayer.stop(); if (photoDialog.open) photoDialog.close();
    activeGroupId = id;
    journey = window.JOURNEY_ATLAS_UTILS.projectPlanning(groupTravel.projectJourney(sourceJourney, id), planningVisibility);
    if (!dayById(activeDayId)) activeDayId = journey.days[0].id;
    storyMapDay = null; viewerRouteKey = null;
    const url = new URL(location.href);
    if (id) url.searchParams.set('group', id); else url.searchParams.delete('group');
    history.replaceState(history.state, '', url);
    renderAll({ fit: false });
    if ($('.map-panel').offsetParent === null) pendingMapAction = mapScope === 'day' ? 'focus' : 'fit';
    else if (mapScope === 'day') focusDay(activeDay()); else fitJourneyBounds();
    const button = Array.from($('#travel-party').querySelectorAll('[data-route-group]')).find(button => button.dataset.routeGroup === id);
    button?.focus({ preventScroll: true });
  }

  function renderPlanningFilters() {
    const counts = window.JOURNEY_ATLAS_UTILS.planningCounts(sourceJourney);
    const available = Object.keys(counts).filter(key => counts[key]);
    const selected = available.filter(key => planningVisibility[key]);
    $('#planning-filter').hidden = available.length < 2;
    document.querySelectorAll('[data-planning-category]').forEach(input => {
      const key = input.dataset.planningCategory;
      input.checked = planningVisibility[key] && counts[key] > 0;
      input.disabled = !counts[key] || (input.checked && selected.length === 1);
      const label = input.closest?.('label'); if (label) label.hidden = !counts[key];
      input.title = !counts[key] ? `No ${eventWord('plural')} in this group`
        : input.disabled ? 'Keep at least one group visible' : '';
    });
    document.querySelectorAll('[data-planning-count]').forEach(count => {
      count.textContent = counts[count.dataset.planningCount];
    });
    const labels = {past: 'Past', locked: 'Future locked in', tbd: 'Future TBD'};
    $('#map-planning-summary').textContent = `Filter ${eventWord('plural')} · ${selected.length === available.length ? 'All' : selected.length === 1 ? labels[selected[0]] : `${selected.length} groups`}`;
    const mapFilter = $('#map-planning-filter');
    mapFilter.hidden = available.length < 2 || mapScope !== 'journey';
    mapFilter.style.top = `${$('#map').offsetTop + 14}px`;
  }

  function selectPlanningCategory(category, visible) {
    if (!Object.hasOwn(planningVisibility, category)) return;
    const next = {...planningVisibility, [category]: visible};
    const projected = window.JOURNEY_ATLAS_UTILS.projectPlanning(groupTravel.projectJourney(sourceJourney, activeGroupId), next);
    if (!projected.days.length) { renderPlanningFilters(); return; }
    cancelArrival();
    locationLabels?.closePreview(); clearDayPreview(); placesUI?.dayChanged();
    photoBubbles?.clearMap?.(); photoBubbles?.close();
    clearSegmentInspection(true); pauseReplay(); replayJourneyId = null;
    videoPlayer.stop(); if (photoDialog.open) photoDialog.close();
    const previousIndex = sourceJourney.days.findIndex(day => day.id === activeDayId);
    planningVisibility = next;
    journey = projected;
    if (!dayById(activeDayId)) {
      activeDayId = journey.days.find(day => sourceJourney.days.findIndex(item => item.id === day.id) >= previousIndex)?.id || journey.days.at(-1).id;
    }
    viewerDayId = activeDayId; storyMapDay = null; viewerRouteKey = null;
    mapScope = 'journey';
    renderAll({fit: false});
    if ($('.map-panel').offsetParent === null) pendingMapAction = 'fit'; else fitJourneyBounds();
  }

  function renderAll(options) {
    renderParty();
    renderPlanningFilters();
    renderJourneyIdentity();
    renderOverview();
    renderJourneyPicker();
    renderLegend();
    renderDays();
    renderStory();
    drawMainMap(Boolean(options && options.fit));
  }

  function scrollActiveDayIntoView() {
    const row = dayList.querySelector('.day-row.active');
    if (!row || !dayList.clientHeight) return;
    const listRect = dayList.getBoundingClientRect(), rowRect = row.getBoundingClientRect();
    const margin = 12;
    const top = rowRect.top < listRect.top + margin ? rowRect.top - listRect.top - margin
      : rowRect.bottom > listRect.bottom - margin ? rowRect.bottom - listRect.bottom + margin : 0;
    if (top) dayList.scrollBy({ top, behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
  }

  function setActiveDay(id, focus, {preservePhotoSelection = false, animateArrival = true} = {}) {
    if (!dayById(id)) return;
    const previousDay = dayById(activeDayId);
    const changed = id !== activeDayId || arrivalChapter?.key !== arrivalKey(dayById(id));
    if (id !== activeDayId) {
      locationLabels?.closePreview();
      clearDayPreview();
      placesUI?.dayChanged();
      photoBubbles?.clearMap?.();
      if (!preservePhotoSelection) photoBubbles?.close();
    }
    if (changed) cancelArrival();
    clearSegmentInspection(true);
    activeDayId = id;
    mapScope = "day";
    renderDays();
    scrollActiveDayIntoView();
    renderStory();
    if (focus) {
      if ($(".map-panel").offsetParent === null) {
        mapScope = "day";
        pendingMapAction = animateArrival && changed ? "arrival" : "city";
        drawMainMap(false);
      } else {
        if (animateArrival && changed) startArrival(activeDay(), previousDay);
        else if (!['framing','arrival'].includes(arrivalChapter?.phase)) settleAtCity();
      }
    } else {
      drawMainMap(false);
    }
  }

  function captureMapView() {
    if (!mainMapReady || !mainMap) return null;
    return {dayId:activeDayId, scope:mapScope, camera:{
      center:mainMap.getCenter().toArray(), zoom:mainMap.getZoom(),
      bearing:mainMap.getBearing(), pitch:mainMap.getPitch(), padding:{...mainMap.getPadding()}
    }};
  }

  function restoreMapView(view) {
    if (!mainMapReady || !view?.camera || view.dayId !== activeDayId) return;
    clearTimeout(mobileMapTimer); mobileMapTimer = null; pendingMapAction = null;
    const scopeChanged = mapScope !== view.scope;
    mapScope = view.scope;
    if (scopeChanged) { renderDays(); renderStory(); drawMainMap(false); renderArrivalChapter(); }
    mainMap.stop(); mainMap.resize(); mainMap.jumpTo(view.camera);
  }

  function setMobileTab(tab, {preserveCamera = false} = {}) {
    clearTimeout(mobileMapTimer); mobileMapTimer = null;
    if (tab === 'story') settleAtCity();
    const shell = $(".atlas-shell");
    // An arriving screen settles in only for a forward move the visitor made.
    // First paint, restored views and browser Back stay instant (feel.css).
    shell.dataset.tabMotion = shell.dataset.tabMotionArmed === 'true' && shell.dataset.mobileTab !== tab && !window.JOURNEY_ATLAS_MOBILE_UI?.restoring?.() ? 'on' : 'off';
    // The screen being left stays in place beneath (or slides away above) the
    // arriving one; feel.css reads this and an animationend listener clears it.
    if (shell.dataset.tabMotion === 'on') shell.dataset.tabFrom = shell.dataset.mobileTab; else delete shell.dataset.tabFrom;
    shell.dataset.mobileTab = tab;
    window.JOURNEY_ATLAS_MOBILE_UI?.tabChanged();
    window.JOURNEY_ATLAS_SHARING_UI?.changed();
    if (tab === "map" && mainMap) {
      mobileMapTimer = window.setTimeout(() => {
        mobileMapTimer = null;
        mainMap.resize();
        renderDayNavigator();
        if (!mainMapReady) return;
        if (preserveCamera) { pendingMapAction = null; return; }
        if (placesUI?.isOpen()) { pendingMapAction = null; return; }
        if (pendingMapAction === "fit") fitJourneyBounds();
        else if (pendingMapAction === "arrival") startArrival(activeDay());
        else if (mapScope === "day") restoreDayCamera();
        pendingMapAction = null;
      }, 80);
    }
  }

  function renderStoryMap() {
    if (!window.matchMedia('(max-width: 900px)').matches || $('.atlas-shell').dataset.mobileTab !== 'story') return;
    if (!storyMap) {
      try { storyMap = new maplibregl.Map({container:'story-map-preview',style:OPENFREEMAP_STYLE,center:[0,20],zoom:1.5,minZoom:1,interactive:false,attributionControl:false}); }
      catch (_error) { storyFeedback?.destroy(); storyFeedback=window.JOURNEY_ATLAS_MAP_FEEDBACK.create('story-map-preview',retryStoryMap);storyFeedback.fail();return; }
      storyFeedback=window.JOURNEY_ATLAS_MAP_FEEDBACK.create('story-map-preview',retryStoryMap);storyFeedback.watch(storyMap);
      window.JOURNEY_ATLAS_UTILS.addMapAttribution(storyMap, maplibregl);
      storyMap.on('load',()=>{applyBasemapTreatment(storyMap);storyMapReady=true;renderStoryMap();});
      return;
    }
    if (!storyMapReady) return;
    storyMap.resize();
    const day = activeDay();
    if (storyMapDay !== day.id) {
      clearDecorations(storyMap, storyDecorations);
      day.segmentIds.map(segmentById).filter(Boolean).forEach(segment => addSegmentLayer(storyMap,storyDecorations,segment,{prefix:'story',selected:true,opacity:1}));
      storyMapDay = day.id;
    }
    const destination = cityCoordinate(day);
    const coordinates = destination ? [destination] : [];
    if (coordinates.length > 1) storyMap.fitBounds(boundsFromCoordinates(coordinates),{padding:{top:40,right:25,bottom:25,left:25},maxZoom:11,duration:0});
    else if (coordinates.length) storyMap.jumpTo({center:coordinates[0],zoom:12.5});
    else storyMap.jumpTo({center:[0,20],zoom:1.5});
    storyFeedback?.empty(!coordinates.length);
  }

  function initViewerMap() {
    if (viewerMap) {
      const container = $('#photo-map');
      const size = `${container.clientWidth}:${container.clientHeight}`;
      const resized = size !== viewerMapSize;
      if (resized) {
        viewerMapSize = size;
        viewerMap.resize();
      }
      // A sheet round trip preserves the explored camera, marker and layers.
      // A new photo or changed map dimensions still refreshes its context.
      if (resized || !viewerMapReady || viewerCameraPhoto !== viewerPhotos()[viewerPhotoIndex]) syncViewerMap();
      return;
    }
    try { viewerMap = createMap("photo-map"); }
    catch (_error) { viewerFeedback?.destroy(); viewerFeedback=window.JOURNEY_ATLAS_MAP_FEEDBACK.create('photo-map',retryViewerMap);viewerFeedback.fail();return; }
    const container = $('#photo-map');
    viewerMapSize = `${container.clientWidth}:${container.clientHeight}`;
    viewerFeedback=window.JOURNEY_ATLAS_MAP_FEEDBACK.create('photo-map',retryViewerMap);viewerFeedback.watch(viewerMap);
    viewerTransition = window.JOURNEY_ATLAS_UTILS.photoMapTransition(viewerMap);
    const stopPhotoTransition = event => { if (event.originalEvent) { viewerCameraMoving = false; viewerTransition.cancel({ stopMap: false }); } };
    viewerMap.on("movestart", stopPhotoTransition);
    viewerMap.on("zoomstart", stopPhotoTransition);
    const finishViewerMapSetup = () => {
      if (viewerMapReady || !mapIsReady(viewerMap)) return;
      viewerMapReady = true;
      applyBasemapTreatment(viewerMap);
      syncViewerMap();
    };
    viewerMap.on("styledata", finishViewerMapSetup);
    viewerMap.on("load", finishViewerMapSetup);
  }

  function pauseViewerLocation() {
    window.cancelAnimationFrame(viewerMapFrame); viewerMapFrame = null;
    // An unfinished automatic trip must resume on reopening. A settled or
    // user-interrupted camera remains exactly where the traveler left it.
    if (viewerCameraMoving) viewerCameraPhoto = null;
    viewerTransition?.cancel();
  }

  function showViewerLocation() {
    window.cancelAnimationFrame(viewerMapFrame);
    if (!window.JOURNEY_ATLAS_MOBILE_UI?.enabled()) { initViewerMap(); return; }
    // Let the sheet paint before constructing a WebGL map. Closing, changing
    // layers or leaving the viewer makes either queued frame harmless.
    const visible = () => photoDialog.open && window.JOURNEY_ATLAS_MOBILE_UI.locationVisible() && !window.JOURNEY_ATLAS_MOBILE_UI.gridVisible();
    viewerMapFrame = window.requestAnimationFrame(() => {
      viewerMapFrame = null;
      if (!visible()) return;
      viewerMapFrame = window.requestAnimationFrame(() => {
        viewerMapFrame = null;
        if (visible()) initViewerMap();
      });
    });
  }

  function renderViewerFilmstrip(photos) {
    const strip = $("#viewer-filmstrip");
    // Keep the actual source grid mounted beneath its fullscreen photo. Its
    // protected image bindings and decoded thumbnails survive the round trip.
    const origin = window.JOURNEY_ATLAS_MOBILE_UI?.gridOrigin?.();
    const collection = origin ? origin.collection : viewerCollection;
    const dayId = origin ? origin.dayId : viewerDay().id;
    const selectedIndex = origin ? origin.index : viewerPhotoIndex;
    if (origin) {
      const ordered = orderedPhotos();
      const byId = new Map(ordered.map(photo => [photo.id, photo]));
      photos = collection ? collection.ids.map(id => byId.get(id)).filter(Boolean) : ordered;
    }
    const entries = photos.map((photo, index) => ({photo, index})).filter(({photo}) =>
      collection || photo.dayId === dayId);
    const previous = strip.atlasAlbumEntries;
    if (!previous || previous.length !== entries.length || entries.some((entry, i) =>
      entry.photo !== previous[i].photo || entry.index !== previous[i].index)) {
      strip.atlasAlbumEntries = entries;
      strip.innerHTML = entries.length
      ? entries.map(({photo, index}, albumIndex) => `
          <button type="button" data-viewer-index="${index}" class="${index === selectedIndex ? "active" : ""}" aria-pressed="${index === selectedIndex}" aria-label="Show ${mediaUtils.isVideo(photo) ? 'video' : 'photo'} ${albumIndex + 1} of ${entries.length}: ${escapeHtml(photo.caption || photo.alt || '')}">
            ${photoImageMarkup(photo, { alt: "", sizes: "180px", targetWidth: 480 })}
            <span>${String(albumIndex + 1).padStart(2, "0")}</span>
          </button>
        `).join("")
      : "";
      prepareProgressiveImages(strip);
    }
    for (const button of strip.querySelectorAll('[data-viewer-index]')) {
      const selected = Number(button.dataset.viewerIndex) === selectedIndex;
      if (button.atlasSelected !== selected) {
        button.atlasSelected = selected;
        button.classList.toggle('active', selected);
        button.setAttribute('aria-pressed', String(selected));
      }
    }
    const activeThumb = $("#viewer-filmstrip .active");
    if (origin || !activeThumb || !strip.clientWidth || !strip.clientHeight || window.JOURNEY_ATLAS_MOBILE_UI?.enabled() && !window.JOURNEY_ATLAS_MOBILE_UI.gridVisible()) return;
    // Only the filmstrip/grid may scroll. scrollIntoView also scrolls the
    // fullscreen shell, moving its fixed header and footer off the phone.
    const frame = strip.getBoundingClientRect(), thumb = activeThumb.getBoundingClientRect();
    if (thumb.top < frame.top) strip.scrollTop += thumb.top - frame.top;
    else if (thumb.bottom > frame.bottom) strip.scrollTop += thumb.bottom - frame.bottom;
    if (thumb.left < frame.left) strip.scrollLeft += thumb.left - frame.left;
    else if (thumb.right > frame.right) strip.scrollLeft += thumb.right - frame.right;
  }

  function viewerPhotos() {
    if (!viewerCollection) return photosForDay(viewerDay().id).length ? orderedPhotos() : [];
    const visible = new Map(orderedPhotos().map(photo => [photo.id, photo]));
    return viewerCollection.ids.map(id => visible.get(id)).filter(Boolean);
  }

  function viewerDay() {
    return dayById(viewerDayId) || activeDay();
  }

  function sizeViewerBackdrop() {
    const frame = $('#viewer-photo-frame'), image = $('#modal-photo');
    const ratio = Number(image.getAttribute('width')) / Number(image.getAttribute('height'));
    const width = Number.isFinite(ratio) && ratio > 0 ? Math.min(frame.clientWidth, frame.clientHeight * ratio) : 0;
    frame.style.setProperty('--photo-backdrop-width', `${width}px`);
    frame.style.setProperty('--photo-backdrop-height', `${width ? width / ratio : 0}px`);
  }

  function updateViewer() {
    const photos = viewerPhotos();
    viewerPhotoIndex = Math.max(0, Math.min(photos.length - 1, viewerPhotoIndex));
    const photo = photos[viewerPhotoIndex];
    const preparedImage = window.JOURNEY_ATLAS_MOBILE_UI?.preparePhoto?.(photo);
    if (preparedImage) { viewerImage = preparedImage; photoZoom?.setImage(preparedImage); }
    photoZoom?.setPhoto(photo);
    if (photo) viewerDayId = photo.dayId;
    const day = viewerDay();
    const dayChanged = activeDayId !== day.id;
    const scopeChanged = mapScope !== "day";
    // setActiveDay must see the previous day so it clears its Places/photo selection.
    if (!dayChanged) mapScope = "day";
    const modalPhoto = $("#modal-photo");
    window.JOURNEY_ATLAS_UTILS?.resetImageReveal?.(modalPhoto);
    const photoStage = modalPhoto.closest('.photo-stage');
    // The embedded blur is decoration only; the foreground still waits for the full photo.
    const backdrop = photo?.blur;
    photoStage.style.setProperty('--photo-backdrop', /^data:image\/(webp|png|jpeg);base64,/.test(backdrop || '') ? `url("${backdrop}")` : 'none');
    photoStage.classList.remove('is-photo-loading');
    const emptyStage = $("#viewer-empty");
    const isVideo = mediaUtils.isVideo(photo);
    $('.photo-viewer').dataset.mediaType = isVideo ? 'video' : 'photo';
    $('#viewer-media-title').hidden = !isVideo;
    $('#viewer-media-title').textContent = isVideo ? photo.title : '';
    modalPhoto.hidden = !photo || isVideo;
    if (!isVideo) videoPlayer.stop();
    emptyStage.hidden = Boolean(photo);
    $('#viewer-photo-feedback').hidden=true;
    if (photo) {
      if (window.JOURNEY_ATLAS_MOBILE_UI?.gridVisible()) {
        videoPlayer.stop();
        window.JOURNEY_ATLAS_AUTH?.clearImage(modalPhoto);
        modalPhoto.onload = modalPhoto.onerror = null;
        modalPhoto.removeAttribute("src"); modalPhoto.removeAttribute("srcset");
      } else if (isVideo) {
        window.JOURNEY_ATLAS_AUTH?.clearImage(modalPhoto);
        modalPhoto.onload = modalPhoto.onerror = null;
        modalPhoto.removeAttribute('src'); modalPhoto.removeAttribute('srcset');
        videoPlayer.show(photo);
      } else {
        if (!preparedImage) {
          modalPhoto.onload = null;
          modalPhoto.onerror = null;
          modalPhoto.className = photo.blur ? "progressive-image" : "";
          modalPhoto.srcset = "";
        } else modalPhoto.classList.toggle('progressive-image', Boolean(photo.blur));
        modalPhoto.alt = photo.alt;
        modalPhoto.sizes = "(max-width: 900px) 100vw, 75vw";
        if (photo.width) modalPhoto.width = photo.width;
        if (photo.height) modalPhoto.height = photo.height;
        sizeViewerBackdrop();
        if (window.JOURNEY_ATLAS_AUTH?.isProtected(photo)) {
          window.JOURNEY_ATLAS_AUTH.setImage(modalPhoto, photo, Infinity, {fullOnly:true});
        } else {
          setPublicFullImage(modalPhoto, photo);
        }
      }
      $("#modal-caption").textContent = window.JOURNEY_ATLAS_UTILS.photoCaption(photo, day);
      $("#modal-time").textContent = (window.JOURNEY_ATLAS_UTILS.displayTakenAt?.(photo.takenAt) ?? photo.takenAt) || day.date;
      $("#modal-location").textContent = photo.locationLabel ? `⌖ ${photo.locationLabel}` : "";
      $("#mobile-photo-caption").textContent = photo.caption || "";
      $("#modal-description").textContent = photo.description || "";
    } else {
      window.JOURNEY_ATLAS_AUTH?.clearImage(modalPhoto);
      modalPhoto.onload = null;
      modalPhoto.onerror = null;
      modalPhoto.removeAttribute("src");
      modalPhoto.removeAttribute("srcset");
      modalPhoto.alt = "";
      $("#modal-caption").textContent = "";
      $("#modal-location").textContent = "";
      $("#mobile-photo-caption").textContent = "";
      $("#modal-description").textContent = "";
      $("#modal-time").textContent = day.date;
      emptyStage.innerHTML = `<strong>${escapeHtml(day.title)}</strong><span>${escapeHtml(day.text || routeLabel(day))}</span>`;
    }
    $("#modal-progress").textContent = photo ? `${viewerCollection ? "" : "TRIP "}${isVideo ? "VIDEO" : "PHOTO"} ${viewerPhotoIndex + 1} OF ${photos.length}` : `${eventWord('upper')} ${day.number}`;
    $("#modal-day-title").textContent = day.title;
    $("#modal-day-route").textContent = routeLabel(day);
    $("#viewer-day-label").textContent = `${eventWord('title')} ${day.number} · ${day.date}`;
    $("#viewer-day-label").setAttribute("aria-label", `${eventWord('title')} ${day.number} · ${day.date}`);
    const dayIndex = journey.days.findIndex((item) => item.id === day.id);
    for (const [selector, delta] of [['#viewer-previous-day', -1], ['#viewer-next-day', 1]]) {
      const target = !viewerCollection && window.JOURNEY_ATLAS_MOBILE.eventPhotoTarget(orderedPhotos(), journey.days, day.id, delta);
      $(selector).disabled = !target;
      $(selector).setAttribute('aria-label', `${delta < 0 ? 'Previous' : 'Next'} ${journey.eventMode === 'city' ? 'city' : 'day'} with photos${target ? ` · ${target.day.title}` : ''}`);
    }
    $(".viewer-day-nav").hidden = Boolean(viewerCollection);
    $("#viewer-filmstrip").setAttribute('aria-label', viewerCollection?.label || `Photos and videos from ${day.title}`);
    $(".photo-prev").disabled = !photo || viewerPhotoIndex === 0;
    $(".photo-next").disabled = !photo || viewerPhotoIndex === photos.length - 1;
    const next = journey.days.slice(dayIndex+1).find(d => photosForDay(d.id).length);
    const continuation = $("#album-continue");
    continuation.hidden = Boolean(window.JOURNEY_ATLAS_MOBILE_UI?.enabled() || viewerCollection || photo && viewerPhotoIndex < photos.length-1);
    continuation.dataset.day = next?.id || '';
    continuation.innerHTML = next ? `<strong>${photo ? `Next ${eventWord()}` : `Next ${eventWord()} with photos or videos`} <span aria-hidden="true">→</span></strong><small>${eventWord('title')} ${next.number} · ${escapeHtml(next.title)}</small>` : '<strong>Back to journey →</strong>';
    renderViewerFilmstrip(photos);
    window.JOURNEY_ATLAS_MOBILE_UI?.update({day, photos, index: viewerPhotoIndex, collectionLabel: viewerCollection?.label, scoped: Boolean(viewerCollection), gridPhotos: viewerCollection ? photos : photosForDay(day.id)});
    photoBubbles?.viewerPhotoChanged?.(photo);
    if (dayChanged) setActiveDay(day.id, true, {animateArrival:false, preservePhotoSelection:Boolean(photoBubbles?.collection()?.browseJourney)});
    else if (scopeChanged) { drawMainMap(false); settleAtCity(day); }
    if (viewerMapReady) syncViewerMap();
    // Conversation context follows the newly selected image, including its auth state.
    if (typeof placesUI !== 'undefined') placesUI?.photoChanged(photo);
    refreshPreloads();
  }

  function syncViewerMap(attempt = 0) {
    if (!viewerMapReady || !photoDialog.open) return;
    const mobile = window.JOURNEY_ATLAS_MOBILE_UI;
    if (mobile?.enabled() && !mobile.locationVisible()) return;
    if (!mapIsReady(viewerMap)) {
      if (attempt < 24) window.setTimeout(() => syncViewerMap(attempt + 1), 500);
      return;
    }
    const day = viewerDay();
    const photo = viewerPhotos()[viewerPhotoIndex];
    const previous = viewerCameraPhoto;
    const photoChanged = previous?.id !== photo?.id;
    if (photoChanged) viewerTransition?.cancel();
    viewerCameraPhoto = photo || null;
    viewerPhotoMarkers.forEach(marker => marker.remove());viewerPhotoMarkers = [];
    const routeKey = `${journey.id}:${day.id}`;
    const routeChanged = viewerRouteKey !== routeKey;
    if (routeChanged) {
      clearDecorations(viewerMap, viewerDecorations);
      const selectedSegments = new Set(day.segmentIds);
      [...journey.segments]
        .sort((a, b) => Number(selectedSegments.has(a.id)) - Number(selectedSegments.has(b.id))
          // Confirmed context stays continuous on shared corridors.
          || Number(b.planningStatus === "tbd") - Number(a.planningStatus === "tbd"))
        .forEach((segment) => {
        addSegmentLayer(viewerMap, viewerDecorations, segment, {
          prefix: "viewer",
          selected: selectedSegments.has(segment.id),
          opacity: selectedSegments.has(segment.id) ? 1 : 0.24
        });
      });
      addDayStopMarkers(viewerMap, viewerDecorations, day, candidate => {
        if (viewerDay().id === candidate.id) return true;
        // A cancelled reveal must be rebuilt even if navigation returns to this
        // cached day before the next route redraw. Closing alone keeps it valid.
        viewerRouteKey = null;
        return false;
      });
      viewerRouteKey = routeKey;
    }
    viewerFeedback?.empty(!window.JOURNEY_ATLAS_UTILS.locatedPhoto(photo) && !dayCoordinates(day).length);
    if (photo && Number.isFinite(photo.lng) && Number.isFinite(photo.lat)) {
      const element = document.createElement("div");
      element.className = "photo-location-marker";
      element.setAttribute("aria-label", "Current photo location");
      const marker = new maplibregl.Marker({ element, anchor: "center" }).setLngLat([photo.lng, photo.lat]).addTo(viewerMap);
      viewerPhotoMarkers.push(marker);
      if (photoChanged) {
        let previousMarker;
        if (window.JOURNEY_ATLAS_UTILS.locatedPhoto(previous) && !prefersReducedMotion()) {
          const oldPoint = document.createElement("div");
          oldPoint.className = "photo-location-marker photo-location-previous";
          oldPoint.setAttribute("aria-label", "Previous photo location");
          previousMarker = new maplibregl.Marker({ element: oldPoint, anchor: "center" }).setLngLat([previous.lng, previous.lat]).addTo(viewerMap);
          viewerPhotoMarkers.push(previousMarker);
        }
        const canvas = viewerMap.getCanvas();
        const padding = Math.max(16, Math.min(40, canvas.clientWidth / 5, canvas.clientHeight / 5));
        viewerCameraMoving = true;
        viewerTransition.move(previous, photo, { reducedMotion: prefersReducedMotion(), padding, onFinish: () => { viewerCameraMoving = false; previousMarker?.remove(); } });
      }
    } else {
      viewerTransition?.cancel();
      if (routeChanged || !previous || window.JOURNEY_ATLAS_UTILS.locatedPhoto(previous)) {
        const camera = cityCamera(viewerMap,day);
        viewerCameraMoving = Boolean(camera) && !prefersReducedMotion();
        if (viewerCameraMoving) viewerMap.once?.('moveend', () => { viewerCameraMoving = false; });
        if (camera) viewerMap.easeTo({...camera,duration:prefersReducedMotion()?0:650});
        else viewerMap.easeTo({center:[0,20],zoom:1.5,duration:0});
      }
    }
  }

  function selectPhoto(photoId, { photos: collection, collectionLabel = '', preserveCollection = false } = {}) {
    const photo = photoById(photoId);
    if (!photo) return;
    if (mediaUtils.isVideo(photo)) { openPhoto(photoId); return; }
    if (photo.dayId !== activeDayId && !preserveCollection) setActiveDay(photo.dayId, true, {animateArrival:false});
    if (['framing','arrival'].includes(arrivalChapter?.phase)) settleAtCity();
    const browseJourney = !collection && !window.JOURNEY_ATLAS_MOBILE_UI?.enabled();
    const photos = (collection || (browseJourney ? orderedPhotos() : photosForDay(photo.dayId))).filter(item => !mediaUtils.isVideo(item));
    photoBubbles.open(photos, photoId, {label:collectionLabel || (browseJourney ? journey.title || 'Journey photos' : dayById(photo.dayId).title),browseJourney,...(preserveCollection ? {preserveCollection:true} : {})});
  }

  function handlePhotoEntry(event) {
    const button = event.target.closest('[data-open-photo]');
    if (!button) return;
    if (event.currentTarget === photoStrip) selectPhoto(button.dataset.openPhoto);
    else openPhoto(button.dataset.openPhoto);
  }

  function openCommentPhoto(photoId, options) {
    if (photoDialog.open) openPhoto(photoId, options);
    else selectPhoto(photoId, options);
  }

  function openNotificationPhoto(photoId) {
    // Notifications cover the entire trip. Reveal a target outside the current
    // route/planning filter through the existing controls before selecting it.
    const photo = sourceJourney.photos?.find(photo => photo.id === photoId);
    const day = photo && sourceJourney.days.find(day => day.id === photo.dayId);
    if (!day) return false;
    const category = window.JOURNEY_ATLAS_UTILS.planningCategory(day, sourceJourney);
    if (!planningVisibility[category]) selectPlanningCategory(category, true);
    // A hidden planning category alone must not clear the chosen route group.
    if (!photoById(photoId) && activeGroupId) selectRouteGroup('');
    if (!photoById(photoId)) return false;
    // A notification is a direct conversation destination: its photograph is
    // already fullscreen beneath the sheet, including entry from the map.
    openPhoto(photoId);
    return true;
  }

  function setMainMapCovered(value) {
    if (mainMapCovered === value || !value && photoDialog.open) return;
    mainMapCovered = value;
    photoBubbles?.setSuspended(value);
    // Bubble layout may resize the map. Queue it first so its resize event
    // joins the labels' pending frame instead of rebuilding labels twice.
    locationLabels?.setSuspended(value);
  }

  function openPhoto(photoId, { photos: collection, collectionLabel = '', preserveCollection = false } = {}) {
    const photo = photoById(photoId);
    if (!photo) return;
    window.JOURNEY_ATLAS_MOBILE_UI?.prepareOpen?.();
    setMainMapCovered(true);
    // Ordinary entry uses the journey roll; only deliberate Places collections
    // constrain navigation through Comments and Back.
    if (!preserveCollection || !photoDialog.open) {
      viewerCollection = collection?.some(item => item.id === photoId)
        ? { ids: [...new Set(collection.map(item => item.id))], label: collectionLabel }
        : null;
    }
    if (photo.dayId !== activeDayId) setActiveDay(photo.dayId, true, {animateArrival:false});
    if (['framing','arrival'].includes(arrivalChapter?.phase)) settleAtCity();
    viewerDayId = photo.dayId;
    const photos = viewerPhotos();
    const index = photos.findIndex(photo => photo.id === photoId);
    viewerPhotoIndex = index >= 0 ? index : 0;
    window.JOURNEY_ATLAS_MOBILE_UI?.open();
    if (!photoDialog.open) photoDialog.showModal();
    updateViewer();
    if (!window.JOURNEY_ATLAS_MOBILE_UI?.enabled()) window.requestAnimationFrame(initViewerMap);
  }

  function moveViewer(delta) {
    const photos = viewerPhotos();
    const next = Math.max(0, Math.min(photos.length - 1, viewerPhotoIndex + delta));
    if (next === viewerPhotoIndex) return;
    viewerPhotoIndex = next;
    updateViewer();
  }

  function openDayViewer(dayId = activeDayId, options = {}) {
    window.JOURNEY_ATLAS_MOBILE_UI?.prepareOpen?.();
    setMainMapCovered(true);
    viewerCollection = options.collection || null;
    if (dayId !== activeDayId) setActiveDay(dayId, true, {animateArrival:false});
    if (arrivalChapter?.phase !== "stay") settleAtCity();
    viewerDayId = dayById(dayId)?.id || journey.days[0].id;
    viewerPhotoIndex = !viewerCollection
      ? Math.max(0, viewerPhotos().findIndex(photo => photo.dayId === viewerDayId)) : 0;
    window.JOURNEY_ATLAS_MOBILE_UI?.open(options);
    if (!photoDialog.open) photoDialog.showModal();
    updateViewer();
    if (!window.JOURNEY_ATLAS_MOBILE_UI?.enabled()) window.requestAnimationFrame(initViewerMap);
  }

  function openDayPhotos(dayId = activeDayId) {
    if (window.JOURNEY_ATLAS_MOBILE_UI?.enabled()) window.JOURNEY_ATLAS_MOBILE_UI.openGrid(dayId);
    else openDayViewer(dayId);
  }

  function moveViewerDay(delta) {
    if (viewerCollection) return;
    const target = window.JOURNEY_ATLAS_MOBILE.eventPhotoTarget(orderedPhotos(), journey.days, viewerDay().id, delta);
    if (!target) return;
    viewerDayId = target.day.id;
    viewerPhotoIndex = target.index;
    updateViewer();
  }

  function currentReplayMoment() {
    return replayTimeline[replayMomentIndex];
  }

  function replayMomentDay(moment = currentReplayMoment()) {
    return dayById(moment?.dayId) || journey.days[0];
  }

  function replaySegment(moment = currentReplayMoment()) {
    return segmentById(replayUtils.routePhase(moment, replayProgress).segmentId) || null;
  }

  function replayMomentProgress(moment) {
    return replayUtils.initialMomentProgress(moment, prefersReducedMotion());
  }

  function replayMapPadding() {
    if (window.matchMedia("(max-width: 900px)").matches) {
      return { top: 24, right: 24, bottom: 34, left: 24 };
    }
    return { top: 70, right: 70, bottom: 145, left: 405 };
  }

  function fitReplayMoment(moment) {
    if (!replayMapReady || !moment) return;
    const day = replayMomentDay(moment);
    const duration = prefersReducedMotion() ? 0 : 700;
    const segment = replaySegment(moment);
    replayFeedback?.empty(!dayCoordinates(day).length && !moment.camera?.reviewed);
    // Active travel legs take precedence over a chapter's saved camera.
    if (segment) {
      const coordinates = segmentCoordinates(segment);
      if (coordinates.length > 1) replayMap.fitBounds(boundsFromCoordinates(coordinates), { padding: replayMapPadding(), maxZoom: 13, duration });
      else if (coordinates.length === 1) replayMap.easeTo({ center: coordinates[0], zoom: 10.5, duration });
      return;
    }
    if (moment.camera?.reviewed) { replayMap.easeTo({center:moment.camera.center,zoom:moment.camera.zoom,duration}); return; }
    const coordinates = dayCoordinates(day);
    if (coordinates.length > 1) {
      replayMap.fitBounds(boundsFromCoordinates(coordinates), { padding: replayMapPadding(), maxZoom: 13, duration });
    } else if (coordinates.length === 1) {
      replayMap.easeTo({ center: coordinates[0], zoom: 10.5, duration });
    } else {
      replayMap.easeTo({center:[0,20],zoom:1.5,duration:0});
    }
  }

  function addReplayMarker(coordinate, className, label, color) {
    if (!coordinate || !replayMapReady) return null;
    const element = document.createElement("div");
    element.className = className;
    element.setAttribute("role", "img");
    element.setAttribute("aria-label", label);
    if (color) element.style.setProperty("--marker-color", color);
    const marker = new maplibregl.Marker({ element, anchor: "center" }).setLngLat(coordinate).addTo(replayMap);
    replayDecorations.markers.push(marker);
    return marker;
  }

  function drawReplayMomentMap(moment, progress, fit = true) {
    if (!replayMapReady || !moment) return;
    clearDecorations(replayMap, replayDecorations);
    replayActiveSourceId = null;
    replayPositionMarker = null;

    journey.segments.forEach((segment) => {
      addSegmentLayer(replayMap, replayDecorations, segment, {
        prefix: "replay-base",
        color: palette.muted,
        opacity: 0.15,
        selected: false
      });
    });

    const completedSegmentIds = new Set(replayTimeline.slice(0, replayMomentIndex)
      .flatMap((item) => item.segmentIds || (item.segmentId ? [item.segmentId] : [])));
    replayUtils.routePhase(moment, progress).completed.forEach(id => completedSegmentIds.add(id));
    journey.segments.filter((segment) => completedSegmentIds.has(segment.id)).forEach((segment) => {
      addSegmentLayer(replayMap, replayDecorations, segment, {
        prefix: "replay-complete",
        opacity: 0.9,
        selected: false
      });
    });

    const segment = replaySegment(moment);
    if (segment) {
      const coordinates = replayUtils.partialLine(segmentCoordinates(segment), replayUtils.routePhase(moment,progress).progress);
      addSegmentLayer(replayMap, replayDecorations, segment, {
        prefix: "replay-active",
        coordinates,
        opacity: 1,
        selected: false
      });
      replayDrawnSegmentId=segment.id;
      replayActiveSourceId = `replay-active-source-${segment.id}`;
      replayPositionMarker = addReplayMarker(
        coordinates[coordinates.length - 1],
        "replay-position-marker",
        `Current ${labels[segment.mode] || segment.mode} position`,
        modeStyles[segment.mode]?.color || palette.route
      );
      if(replayPositionMarker) replayPositionMarker.getElement().textContent=modeSymbols[segment.mode] || "";
    } else {
      const place = destinationForDay(replayMomentDay(moment));
      if (place) addReplayMarker([place.lng, place.lat], "replay-place-marker", `${eventWord('title')} destination: ${place.name}`, palette.selected);
    }
    if (fit) fitReplayMoment(moment);
  }

  function setReplayProgress(progress) {
    replayProgress = replayUtils.clamp(progress);
    const moment = currentReplayMoment();
    const segment = replaySegment(moment);
    if (segment && segment.id !== replayLabeledSegmentId) renderReplayRouteLabel(moment);
    if (replayMapReady && segment && segment.id !== replayDrawnSegmentId) drawReplayMomentMap(moment,replayProgress,true);
    if (!segment || !replayMapReady || !replayActiveSourceId) return;
    const coordinates = replayUtils.partialLine(segmentCoordinates(segment), replayUtils.routePhase(moment,replayProgress).progress);
    const source = replayMap.getSource(replayActiveSourceId);
    if (source) {
      source.setData({
        type: "Feature",
        id: segment.id,
        properties: { segmentId: segment.id },
        geometry: { type: "LineString", coordinates }
      });
    }
    if (replayPositionMarker) replayPositionMarker.setLngLat(coordinates[coordinates.length - 1]);
  }

  function updateReplayControls(day) {
    const dayIndex = journey.days.findIndex((item) => item.id === day.id);
    const timeline = $("#replay-timeline");
    timeline.max = Math.max(0, replayTimeline.length - 1);
    timeline.value = replayMomentIndex;
    timeline.setAttribute("aria-valuetext", `Moment ${replayMomentIndex+1} of ${replayTimeline.length}, ${eventWord('title')} ${day.number}: ${day.title}`);
    $("#replay-day-label").textContent = `${replayMomentIndex+1} / ${replayTimeline.length}`;
    const chapterPicker = $('#replay-chapter');
    const chapterOptions = replayTimeline.map((moment,index) => {
      const chapterDay = replayMomentDay(moment), leg = moment.segmentId ? segmentById(moment.segmentId) : null;
      const detail = moment.caption || (leg ? `${placeById(leg.from)?.name || ''} → ${placeById(leg.to)?.name || ''}` : '');
      return `<option value="${index}">${escapeHtml(`${eventWord('title')} ${chapterDay.number} · ${chapterDay.title}${detail ? ` — ${detail}` : ''}`)}</option>`;
    }).join('');
    if (chapterPicker.innerHTML !== chapterOptions) chapterPicker.innerHTML = chapterOptions;
    chapterPicker.value = replayMomentIndex;
    timeline.setAttribute('aria-label', `Journey timeline: ${day.title}`);
    $("#replay-previous-day").disabled = replayMomentIndex <= 0;
    $("#replay-next-day").disabled = replayMomentIndex >= replayTimeline.length - 1;
    $("#replay-toggle").textContent = (replayPlaying || replayAutoplayTimer !== null) ? "Pause" : (replayCompleted ? "Replay" : "Play");
    $("#replay-toggle").setAttribute("aria-label", (replayPlaying || replayAutoplayTimer !== null) ? "Pause Trip Replay" : "Play Trip Replay");
    $("#replay-status").textContent = replayPlaying
      ? `Playing at ${replaySpeed}×${prefersReducedMotion() ? " with reduced motion" : ""}`
      : replayAutoplayTimer !== null ? "Starting in 2 seconds…" : `Paused${prefersReducedMotion() ? " · reduced motion" : ""}`;
    window.JOURNEY_ATLAS_MOBILE_UI?.replayControlsChanged({playing:replayPlaying || replayAutoplayTimer !== null,completed:replayCompleted,day});
  }

  function renderReplayMoment({ fit = true } = {}) {
    const moment = currentReplayMoment();
    if (!moment) return;
    const day = replayMomentDay(moment);
    $("#replay-complete").hidden = true;
    $("#replay-eyebrow").textContent = `${eventWord('upper')} ${String(day.number).padStart(2, "0")} · ${day.date}`;
    $("#replay-title").textContent = day.title;
    $("#replay-copy").textContent = moment.caption || (activeGroupId ? `${sourceJourney.routeGroups.find(group => group.id === activeGroupId).label} · ${routeLabel(day)}` : conciseDayStory(day));
    renderReplayRouteLabel(moment);
    updateReplayControls(day);
    drawReplayMomentMap(moment, replayProgress, fit);
  }

  function renderReplayRouteLabel(moment) {
    const day=replayMomentDay(moment), segment=replaySegment(moment);
    replayLabeledSegmentId=segment?.id || null;
    if (segment) {
      const from = placeById(segment.from);
      const to = placeById(segment.to);
      $("#replay-mode").innerHTML = `${lineSwatch(segment.mode)}${escapeHtml(labels[segment.mode] || segment.mode)} · leg ${day.segmentIds.indexOf(segment.id) + 1} of ${day.segmentIds.length}`;
      $("#replay-route").textContent = `${from.name} → ${to.name}${journey.routeGroups?.length ? ` · ${groupTravel.audience(journey, segment)}` : ""}`;
    } else {
      $("#replay-mode").textContent = journey.status === "planned" ? `Planned ${eventWord()}` : "A chapter of the journey";
      $("#replay-route").textContent = routeLabel(day);
    }
  }

  function replayMomentDuration(moment) {
    const restDay = replayMomentDay(moment).segmentIds.length === 0;
    const hold = replaySpeed === 2 && restDay ? 1.5 : 1;
    return (moment?.duration || 2.4) * 1000 * hold;
  }

  function cancelReplayAutoplay() {
    if (replayAutoplayTimer !== null) window.clearTimeout(replayAutoplayTimer);
    replayAutoplayTimer = null;
  }

  function scheduleReplayAutoplay() {
    cancelReplayAutoplay();
    replayAutoplayTimer = window.setTimeout(() => {
      replayAutoplayTimer = null;
      if (replayDialog.open && !document.hidden) startReplay();
    }, 2000);
    updateReplayControls(replayMomentDay());
  }

  function pauseReplay() {
    cancelReplayAutoplay();
    replayPlaying = false;
    replayLastTimestamp = null;
    if (replayFrame !== null) window.cancelAnimationFrame(replayFrame);
    replayFrame = null;
    const day = replayMomentDay();
    if (day) updateReplayControls(day);
  }

  function finishReplay() {
    replayPlaying = false;
    replayCompleted = true;
    replayLastTimestamp = null;
    replayFrame = null;
    replayElapsed = 0;
    setReplayProgress(1);
    updateReplayControls(replayMomentDay());
    $("#replay-status").textContent = "Journey complete";
    $("#replay-complete-title").textContent = journey.title;
    $("#replay-complete").hidden = false;
    $("#replay-again").focus();
  }

  function advanceReplayMoment() {
    if (replayMomentIndex >= replayTimeline.length - 1) {
      finishReplay();
      return false;
    }
    replayMomentIndex += 1;
    replayElapsed = 0;
    replayProgress = replayMomentProgress(currentReplayMoment());
    renderReplayMoment({ fit: replayMomentDay(replayTimeline[replayMomentIndex - 1]).id !== replayMomentDay().id });
    return true;
  }

  function replayTick(timestamp) {
    if (!replayPlaying || !replayDialog.open) return;
    if (replayLastTimestamp === null) replayLastTimestamp = timestamp;
    const elapsed = Math.min(100, timestamp - replayLastTimestamp);
    replayLastTimestamp = timestamp;
    replayElapsed += elapsed * replaySpeed;
    const moment = currentReplayMoment();
    const duration = replayMomentDuration(moment);
    if ((moment.type === "segment" || moment.segmentIds?.length) && !prefersReducedMotion()) setReplayProgress(replayElapsed / duration);
    else if (replayProgress < 1) setReplayProgress(1);
    if (replayElapsed >= duration && !advanceReplayMoment()) return;
    replayFrame = window.requestAnimationFrame(replayTick);
  }

  function startReplay() {
    if (replayDialog.inert) return;
    cancelReplayAutoplay();
    if (!replayTimeline.length) return;
    if (replayCompleted) {
      replayMomentIndex = 0;
      replayCompleted = false;
      replayElapsed = 0;
      replayProgress = replayMomentProgress(currentReplayMoment());
      renderReplayMoment();
    }
    replayPlaying = true;
    replayLastTimestamp = null;
    updateReplayControls(replayMomentDay());
    if (replayFrame !== null) window.cancelAnimationFrame(replayFrame);
    replayFrame = window.requestAnimationFrame(replayTick);
  }

  function toggleReplay() {
    if (replayPlaying || replayAutoplayTimer !== null) pauseReplay();
    else startReplay();
  }

  function jumpReplayToMoment(index) {
    if(!replayTimeline.length) return;
    pauseReplay(); replayMomentIndex=Math.max(0,Math.min(replayTimeline.length-1,index));
    replayCompleted=false; replayElapsed=0; replayProgress=replayMomentProgress(currentReplayMoment());
    renderReplayMoment();
  }
  function jumpReplayToDay(dayIndex) { jumpReplayToMoment(replayUtils.firstMomentIndexForDay(replayTimeline, journey.days[dayIndex]?.id)); }
  function stepReplayDay(delta) { jumpReplayToMoment(replayMomentIndex+delta); }

  function initReplayMap() {
    if (replayDialog.inert) return;
    if (replayMap) {
      if (replayMap) {
        replayMap.resize();
        if (replayMapReady) drawReplayMomentMap(currentReplayMoment(), replayProgress, true);
      } else {
        $("#replay-map-error").hidden=false;
      }
      return;
    }
    try { replayMap = createMap("replay-map"); }
    catch(_error) { replayFeedback?.destroy();replayFeedback=window.JOURNEY_ATLAS_MAP_FEEDBACK.create('replay-map',retryReplayMap);replayFeedback.fail();return; }
    replayFeedback=window.JOURNEY_ATLAS_MAP_FEEDBACK.create('replay-map',retryReplayMap);replayFeedback.watch(replayMap);
    let setupAttempts = 0;
    const finishReplayMapSetup = () => {
      if (replayMapReady) return;
      try {
        applyBasemapTreatment(replayMap);
        replayMapReady = true;
        $("#replay-map-error").hidden=true;
        window.requestAnimationFrame(() => {
          replayMap.resize();
          drawReplayMomentMap(currentReplayMoment(), replayProgress, true);
        });
      } catch (_error) {
        replayMapReady = false;
        setupAttempts += 1;
        replayFeedback.fail();
      }
    };
    replayMap.on("load", finishReplayMapSetup);
    replayMap.on("style.load", finishReplayMapSetup);

  }

  function openReplay() {
    // Disabled globally (O09); stale history must not interrupt arrival playback.
    if (replayDialog.inert) return;
    if (['framing','arrival'].includes(arrivalChapter?.phase)) settleAtCity();
    if (!replayUtils) return;
    pauseReplay();
    if (replayJourneyId !== journey.id) {
      replayJourneyId = journey.id;
      replayTimeline = replayUtils.createTimeline(journey);
      replayMomentIndex = 0;
      replayCompleted = false;
      replayElapsed = 0;
      replayProgress = replayMomentProgress(currentReplayMoment());
    }
    window.JOURNEY_ATLAS_MOBILE_UI.presentOverlay("replay-dialog");
    refreshPreloads();
    renderReplayMoment({ fit: false });
    scheduleReplayAutoplay();
    window.requestAnimationFrame(() => {
      if(!replayDialog.open) return;
      initReplayMap();
      $("#replay-toggle").focus({preventScroll:true});
    });
  }

  function exploreReplayDay() {
    const day = replayMomentDay();
    pauseReplay();
    window.JOURNEY_ATLAS_MOBILE_UI.dismissOverlay('replay-dialog', () => {
      setActiveDay(day.id, true); showJournal(true);
    });
  }

  function exploreReplayJourney() {
    pauseReplay();
    window.JOURNEY_ATLAS_MOBILE_UI.dismissOverlay('replay-dialog', () => {
      fitRoute(); setMobileTab('map');
    });
  }

  function showJournal(atHeading = false) {
    if (window.matchMedia('(max-width: 900px)').matches) setMobileTab('story');
    if (atHeading) { $('.story-panel').scrollTop=0; detailPanel.querySelector('h2')?.setAttribute('tabindex','-1'); detailPanel.querySelector('h2')?.focus({preventScroll:true}); }
  }
  function openAlbum() {
    $('#album-title').textContent = `${journey.videos?.length ? 'Photos & videos' : 'All photos'} · ${orderedPhotos().length}`;
    const album = $('#album-days');
    const signature = JSON.stringify([journey.days, orderedPhotos()]);
    if (album.dataset.album !== signature) {
      album.dataset.album = signature;
      album.innerHTML = journey.days.map(day=>{
        const photos=photosForDay(day.id); const first=photos[0];
        return `<button class="album-day" data-album-day="${escapeHtml(day.id)}">${first?photoImageMarkup(first,{sizes:'280px',targetWidth:480}):`<span class="album-text-scene">${day.text?.trim() ? 'From the journal' : `View ${eventWord()}`}</span>`}<strong>${eventWord('title')} ${day.number} · ${escapeHtml(day.title)}</strong><small>${escapeHtml(day.date)} · ${photos.length?mediaUtils.label(photos):day.text?.trim()?'Read the story':`View ${eventWord()}`} </small></button>`;
      }).join('');
      prepareProgressiveImages(album);
    }
    window.JOURNEY_ATLAS_MOBILE_UI.presentOverlay('album-dialog');
  }
  function renderIntroduction() {
    const intro=$('#trip-intro');
    if(location.hash || new URLSearchParams(location.search).has('day') || new URLSearchParams(location.search).has('photo') || ['places','comments'].includes(new URLSearchParams(location.search).get('experience'))) { intro.hidden=true; return; }
    const {photo,position}=window.JOURNEY_ATLAS_UTILS.resolveCover(journey,journey.photos);
    const presentation=window.JOURNEY_ATLAS_UTILS.journeyPresentation(journey,orderedPhotos());
    $('.intro-photo').style.setProperty('--cover-position',position);
    $('.intro-photo').innerHTML=photo?photoImageMarkup(photo,{eager:true,sizes:'(max-width: 900px) 100vw, 60vw'}):'<div class="intro-text-art">A journey taking shape</div>';
    $('.intro-copy').innerHTML=`<span>${escapeHtml(journey.dates)} · ${journey.days.length} ${eventWord('plural')}</span><h1>${escapeHtml(journey.title)}</h1><p>${escapeHtml(presentation.introduction)}</p>`;
    $('#intro-relive').textContent=presentation.entryLabel;
    $('.intro-scroll').scrollTop=0;
    intro.hidden=false; document.body.classList.add('intro-open'); $('.atlas-shell').inert=true; $('.mobile-nav').inert=true;
    prepareProgressiveImages(intro);
    $('#intro-relive').onclick=()=>{dismissIntroduction();if(!presentation.hasMap){setMobileTab('route');dayList.querySelector('button')?.focus();}else openJourneyMap();};
  }
  function dismissIntroduction() { window.JOURNEY_ATLAS_SHARING_UI?.changed(); document.body.classList.remove('intro-open'); $('#trip-intro').hidden=true; $('.atlas-shell').inert=false; $('.mobile-nav').inert=false; }
  function currentSharedView(button) {
    if (document.body.classList.contains('intro-open')) return null;
    const grid = photoDialog.open && window.JOURNEY_ATLAS_MOBILE_UI?.gridVisible();
    const lead = button?.dataset.shareView === 'lead';
    const photo = lead ? photosForDay(activeDayId)[0] : photoDialog.open ? viewerPhotos()[viewerPhotoIndex] : !$('#map-photo-card').hidden ? photoBubbles?.currentPhoto() : null;
    return {dayId:photo?.dayId || activeDayId, photoId:grid ? '' : photo?.id || '',
      view:photoDialog.open && !lead ? grid ? 'grid' : 'photo' : $('.atlas-shell').dataset.mobileTab === 'story' ? 'story' : 'map',
      scope:photoDialog.open ? 'day' : mapScope};
  }
  function restoreSharedView(target) {
    cancelOpeningRoute();
    const photo = photoById(target.photoId);
    const day = dayById(photo?.dayId || target.dayId) || activeDay();
    dismissIntroduction();
    if (replayDialog.open) replayDialog.close();
    $('#album-dialog').close();
    if (photoDialog.open) photoDialog.close();
    photoBubbles?.close({write:false});
    setActiveDay(day.id, true, {animateArrival:false});
    setMobileTab(target.view === 'story' ? 'story' : 'map');
    if (target.scope === 'journey' && target.view !== 'photo' && target.view !== 'grid') fitRoute();
    // A fresh photo link needs a real map/day entry to return to. Do this before
    // the ordinary photo entry pushes its single history layer.
    window.JOURNEY_ATLAS_SHARING_UI?.sync(true);
    if (target.view === 'grid') openDayViewer(day.id, {grid:true});
    else if (photo && target.view === 'photo') openPhoto(photo.id);
    else if (photo) { selectPhoto(photo.id); if (target.view === 'story') setMobileTab('story'); }
    window.JOURNEY_ATLAS_AUTH?.raisePrompt?.();
  }
  // Any deliberate input wins over the opening, including while the map loads.
  document.addEventListener('pointerdown', cancelOpeningRoute, true);
  document.addEventListener('keydown', cancelOpeningRoute, true);
  document.addEventListener('wheel', cancelOpeningRoute, {capture:true,passive:true});
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancelOpeningRoute(); });
  window.addEventListener('atlas-photos-unlocked',refreshPreloads);
  window.addEventListener('atlas-photos-renewing',()=>window.JOURNEY_ATLAS_SHARING_UI?.sync(true));
  $('#close-album').addEventListener('click',()=>$('#album-dialog').close());
  $('#album-days').addEventListener('click', event => {
    const button = event.target.closest('[data-album-day]');
    if (!button) return;
    const dayId = button.dataset.albumDay;
    if (photosForDay(dayId).length) openDayPhotos(dayId);
    else window.JOURNEY_ATLAS_MOBILE_UI.dismissOverlay('album-dialog', () => {setActiveDay(dayId,true);showJournal(true);});
  });
  $('#album-continue').addEventListener('click',()=>{const id=$('#album-continue').dataset.day;if(id)openDayViewer(id);else {photoDialog.close();showJournal();}});
  $('#return-to-journal').addEventListener('click',()=>showJournal());

  const videoPlayer = mediaUtils.createVideoPlayer({ video: $('#journey-video'), shell: $('#viewer-video'), play: $('#viewer-video-play'), status: $('#video-status'), retry: $('#retry-video'), sourceLink: $('#video-credit'), posters: videoPosters });
  document.addEventListener('click', event => {
    const group = event.target.closest('[data-route-group]');
    if (group) {
      const fromDay = group.hasAttribute('data-day-route-group');
      selectRouteGroup(group.dataset.routeGroup);
      if (fromDay) {
        showJournal();
        const selected = detailPanel.querySelector('.day-group.is-selected');
        selected?.scrollIntoView({ block: 'nearest' }); selected?.querySelector('button')?.focus({ preventScroll: true });
      }
    }
  });
  $('#mobile-routes-action').addEventListener('click', () => { setMobileTab('route'); $('#travel-party button')?.focus(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) videoPlayer.pause(); });

  document.querySelectorAll('[data-planning-category]').forEach(input => {
    input.addEventListener('change', () => selectPlanningCategory(input.dataset.planningCategory, input.checked));
  });
  $('#map-planning-filter').addEventListener('toggle', () => locationLabels?.refresh());

  $("#journey-select").addEventListener("change", (event) => {
    const nextJourney = availableJourneys.find((item) => item.id === event.target.value);
    if (!nextJourney) return;
    cancelArrival();
    clearSegmentInspection(true);
    pauseReplay(); replayJourneyId = null; storyMapDay = null; viewerRouteKey = null;
    videoPlayer.stop(); if (photoDialog.open) photoDialog.close();
    sourceJourney = nextJourney; activeGroupId = '';
    planningVisibility = {past: true, locked: true, tbd: true};
    journey = window.JOURNEY_ATLAS_UTILS.projectPlanning(nextJourney, planningVisibility);
    const url = new URL(location.href);
    url.searchParams.set('journey', journey.id); url.searchParams.delete('group');
    url.searchParams.delete('day'); url.searchParams.delete('photo'); url.hash = '';
    history.replaceState(history.state, '', url);
    activeDayId = journey.days[0].id;
    viewerDayId = activeDayId;
    mapScope = "journey";
    renderAll({ fit: false });
    if ($(".map-panel").offsetParent === null) {
      pendingMapAction = "fit";
    } else {
      fitJourneyBounds();
    }
  });

  dayList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-day-id]");
    if (button) { setActiveDay(button.dataset.dayId, true); if(window.JOURNEY_ATLAS_MOBILE_UI?.enabled())window.JOURNEY_ATLAS_MOBILE_UI.selectedDay();else showJournal(true); }
  });

  dayList.addEventListener('mouseover', event => {
    if (!routeHoverEnabled()) return;
    const row = event.target.closest('[data-day-id]');
    if (row && !row.contains(event.relatedTarget)) { clearSegmentInspection(true); setDayPreview([row.dataset.dayId], 'list'); }
  });
  dayList.addEventListener('mouseout', event => {
    const row = event.target.closest('[data-day-id]');
    if (row && !row.contains(event.relatedTarget)) deferDayPreviewClear('list');
  });
  dayList.addEventListener('focusin', event => {
    const row = event.target.closest('[data-day-id]');
    if (row && document.documentElement.dataset.inputMode === 'keyboard') { clearSegmentInspection(true); setDayPreview([row.dataset.dayId], 'list'); }
  });
  dayList.addEventListener('focusout', event => {
    const row = event.target.closest('[data-day-id]');
    if (row && !row.contains(event.relatedTarget)) deferDayPreviewClear('list');
  });

  detailPanel.addEventListener("mouseover", (event) => {
    if (!routeHoverEnabled()) return;
    const card = event.target.closest("[data-route-segment]");
    if (card && !card.contains(event.relatedTarget)) previewRouteLeg(card.dataset.routeSegment);
  });
  detailPanel.addEventListener("mouseout", (event) => {
    const card = event.target.closest("[data-route-segment]");
    if (card && !card.contains(event.relatedTarget)) clearDayPreview('leg');
  });
  detailPanel.addEventListener("focusin", (event) => {
    const card = event.target.closest("[data-route-segment]");
    if (!card) return;
    previewRouteLeg(card.dataset.routeSegment);
  });
  detailPanel.addEventListener("focusout", (event) => {
    const card = event.target.closest("[data-route-segment]");
    if (card && !card.contains(event.relatedTarget)) clearDayPreview('leg');
  });
  detailPanel.addEventListener("click", (event) => {
    const card = event.target.closest("[data-route-segment]");
    if (card && window.matchMedia("(max-width: 900px)").matches) {
      setMobileTab("map"); pendingMapAction = null;
      window.setTimeout(() => { if(mainMapReady) { mainMap.resize(); mainMap.fitBounds(boundsFromCoordinates(segmentCoordinates(segmentById(card.dataset.routeSegment))), {padding:mapPadding(100),maxZoom:13,duration:prefersReducedMotion()?0:500}); } },100);
    }
    const step=event.target.closest('[data-journal-step]'); if(step) { moveActiveDay(Number(step.dataset.journalStep)); showJournal(true); }
  });

  window.matchMedia("(max-width: 900px)").addEventListener("change", () => {
    clearSegmentInspection(true);
    const legs = detailPanel.querySelector(".route-legs");
    if (legs) legs.outerHTML = renderRouteLegs(activeDay());
  });

  [storyMedia, photoStrip].forEach(container => container.addEventListener('click', handlePhotoEntry));
  $('#mobile-day-strip')?.addEventListener('click', event => {
    if (event.target.closest('[data-open-day-album]')) $('#mobile-day-photos').click();
    else handlePhotoEntry(event);
  });

  $("#fit-route").addEventListener("click", fitRoute);
  $("#focus-day").addEventListener("click", () => { cancelArrival(); focusDay(activeDay()); renderArrivalChapter('explore'); });
  $('#arrival-replay').addEventListener('click', () => startArrival(activeDay()));
  $('#arrival-city').addEventListener('click', () => {
    if ($('#arrival-chapter').dataset.phase !== 'stay') settleAtCity();
    else if (photosForDay(activeDayId).length) openDayPhotos(); else showJournal(true);
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && ['framing','arrival'].includes(arrivalChapter?.phase)) settleAtCity(); });
  window.addEventListener('atlas-liquid-glass-change', () => {
    if (mainMapReady) requestAnimationFrame(() => mainMap.resize());
    if (arrivalChapter && arrivalChapter.phase !== 'idle') renderArrivalChapter();
  });
  $("#previous-day").addEventListener("click", () => moveActiveDay(-1));
  $("#next-day").addEventListener("click", () => moveActiveDay(1));
  $("#story-view-photos").addEventListener("click", () => openDayPhotos());
  $("#show-all-photos").addEventListener("click", () => {
    openAlbum();
  });
  $("#close-route-inspector").addEventListener("click", () => clearSegmentInspection(true));
  // The guide is a part-screen sheet on phones; it closes with the shared heading pull.
  window.JOURNEY_ATLAS_PHOTO_COMMENTS?.bindDismissGesture?.($('#notes-dialog'), $('#notes-dialog .dialog-top'), () => $('#notes-dialog').close(), {property:'--sheet-drag-y'});
  let viewerImage = $('#modal-photo');
  photoZoom = window.JourneyPhotoZoom?.createController({
    dialog: photoDialog, frame: $('#viewer-photo-frame'), image: viewerImage,
    viewer: $('.photo-viewer'), onSwipe: moveViewer, onBackdropClick: () => photoDialog.close()
  });
  new ResizeObserver(sizeViewerBackdrop).observe($('#viewer-photo-frame'));
  $('#viewer-photo-frame').addEventListener('atlas-photo-state', event => {
    if (event.target !== viewerImage) return;
    const state=viewerImage.dataset.photoState, feedback=$('#viewer-photo-feedback');
    viewerImage.closest('.photo-stage').classList.toggle('is-photo-loading', state === 'loading');
    feedback.hidden=!['error','locked'].includes(state);
    $('#viewer-photo-message').textContent=state==='error'?'This photo could not load. Try again.':state==='locked'?'Unlock photos to see this photograph.':'';
    $('#viewer-photo-retry').hidden=state==='loading';
    $('#viewer-photo-retry').textContent=state==='locked'?'Unlock photos':'Retry photo';
  }, true);
  $('#viewer-photo-retry').addEventListener('click', () => {
    const photo = viewerPhotos()[viewerPhotoIndex];
    if (!photo) return;
    if (!window.JOURNEY_ATLAS_AUTH?.isProtected(photo)) setPublicFullImage(viewerImage, photo);
    else if (!window.JOURNEY_ATLAS_AUTH.unlocked) window.JOURNEY_ATLAS_AUTH.showPrompt();
    else window.JOURNEY_ATLAS_AUTH.setImage(viewerImage, photo, Infinity, {fullOnly:true});
  });
  $(".photo-close").addEventListener("click", () => photoDialog.close());
  photoDialog.addEventListener("close", () => {
    if (photoDialog.open) return; // Ignore a queued close after a replacement entry.
    videoPlayer.stop();
    window.JOURNEY_ATLAS_MOBILE_UI?.closed();
    setMainMapCovered(false);
    window.JOURNEY_ATLAS_SHARING_UI?.changed();
    viewerTransition?.cancel();viewerCameraPhoto = null;preloadSelection = null;preloadDirection = 1;
    window.JOURNEY_ATLAS_AUTH?.clearImage(viewerImage);viewerImage.removeAttribute('src');
    refreshPreloads();
  });
  $(".photo-prev").addEventListener("click", () => moveViewer(-1));
  $(".photo-next").addEventListener("click", () => moveViewer(1));
  $("#viewer-previous-day").addEventListener("click", () => moveViewerDay(-1));
  $("#viewer-next-day").addEventListener("click", () => moveViewerDay(1));
  $(".replay-close").addEventListener("click", () => replayDialog.close());
  $("#replay-toggle").addEventListener("click", toggleReplay);
  $("#replay-previous-day").addEventListener("click", () => stepReplayDay(-1));
  $("#replay-next-day").addEventListener("click", () => stepReplayDay(1));
  $("#replay-speed").addEventListener("change", (event) => {
    replaySpeed = Number(event.target.value) || 2;
    updateReplayControls(replayMomentDay());
  });
  $("#replay-timeline").addEventListener("input", (event) => jumpReplayToMoment(Number(event.target.value)));
  $('#replay-chapter').addEventListener('change', event => jumpReplayToMoment(Number(event.target.value)));
  $("#replay-explore-day").addEventListener("click", exploreReplayDay);
  $("#replay-again").addEventListener("click", startReplay);
  $("#replay-explore-journey").addEventListener("click", exploreReplayJourney);
  replayDialog.addEventListener("close", ()=>{ pauseReplay(); if(replayMap) replayMap.stop();refreshPreloads(); });
  document.addEventListener('visibilitychange',()=>{if(document.hidden) { pauseReplay(); viewerTransition?.cancel(); }});
  $('#replay-retry-map').addEventListener('click',retryReplayMap);
  // Screen motion waits for the visitor's first input, so nothing the page does
  // on its own while opening (entry, restore, shared link) is animated.
  for (const type of ['pointerdown', 'keydown']) document.addEventListener(type, () => { $(".atlas-shell").dataset.tabMotionArmed = 'true'; }, {capture:true, once:true, passive:true});
  // The screen left behind is hidden again once its exit (or its wait beneath
  // the arriving screen) has finished.
  for (const type of ['animationend', 'animationcancel']) $(".atlas-shell").addEventListener(type, event => {
    // Only the panel currently named as left behind may clear the state: a
    // cancelled animation from the previous move must not end the new one.
    const shell = event.currentTarget;
    if (/^feel-(hold|recede|pop-out|sheet-down)$/.test(event.animationName) && event.target.classList?.contains(`${shell.dataset.tabFrom}-panel`)) delete shell.dataset.tabFrom;
  });
  $("#viewer-filmstrip").addEventListener("click", (event) => {
    const button = event.target.closest("[data-viewer-index]");
    if (!button) return;
    const origin = button.getBoundingClientRect();
    viewerPhotoIndex = Number(button.dataset.viewerIndex);
    updateViewer();
    window.JOURNEY_ATLAS_MOBILE_UI?.gridSelected(origin);
  });
  photoDialog.addEventListener("click", (event) => {
    if (event.target === photoDialog) { photoDialog.close(); return; }
    if (photoZoom?.wasDragged?.()) return;
    // On desktop, clicking the dark teal stage/backdrop outside the photo, video,
    // buttons or context sidebar also exits photo viewing mode cleanly.
    if (!window.matchMedia('(max-width: 900px)').matches &&
        (event.target === $('.photo-stage') || event.target === $('.photo-stage figure') ||
         event.target === $('#viewer-empty') ||
         (event.target === $('#viewer-photo-frame') && $('.photo-viewer').dataset.mediaType === 'video'))) {
      photoDialog.close();
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.target.closest('#viewer-video')) return;
    if (replayDialog.open) {
      const tag = event.target.tagName;
      if (event.key === " " && !["BUTTON", "INPUT", "SELECT"].includes(tag)) {
        event.preventDefault();
        toggleReplay();
      } else if (event.key === "ArrowLeft" && !["INPUT", "SELECT"].includes(tag)) {
        event.preventDefault();
        stepReplayDay(-1);
      } else if (event.key === "ArrowRight" && !["INPUT", "SELECT"].includes(tag)) {
        event.preventDefault();
        stepReplayDay(1);
      } else if (event.key === "Home" && !["INPUT", "SELECT"].includes(tag)) {
        event.preventDefault();
        jumpReplayToDay(0);
      } else if (event.key === "End" && !["INPUT", "SELECT"].includes(tag)) {
        event.preventDefault();
        jumpReplayToMoment(replayTimeline.length - 1);
      }
      return;
    }
    if (event.key === "Escape" && !photoDialog.open && (inspectedSegmentId || previewSegmentId)) {
      clearSegmentInspection(true);
      return;
    }
    if (!photoDialog.open || document.querySelector('#comments-dialog[open], #experience-unlock[open], #trip-notifications-dialog[open], #share-link-dialog[open]') || window.JOURNEY_ATLAS_MOBILE_UI?.keyTarget(event) || ['INPUT','SELECT','TEXTAREA'].includes(event.target.tagName)) return;
    if (event.key === "ArrowLeft" && event.shiftKey) moveViewerDay(-1);
    else if (event.key === "ArrowRight" && event.shiftKey) moveViewerDay(1);
    else if (event.key === "ArrowLeft") moveViewer(-1);
    else if (event.key === "ArrowRight") moveViewer(1);
  });
  window.JOURNEY_ATLAS_MOBILE_UI = window.JOURNEY_ATLAS_MOBILE.create({
    eventWord, day:activeDay, days:()=>journey.days, scope:()=>mapScope, title:()=>journey.title,
    destinationName:day=>cityCoordinate(day) ? (destinationForDay(day)?.name || day.title) : '',
    dayInfo:day=>({route:routeLabel(day),tagline:day.tagline?.trim() || '',meta:[dayDistance(day)?formatDistance(dayDistance(day)):'',modeLabel(day),dayDuration(day)].filter(Boolean).join(' · '),count:photosForDay(day.id).length,hasVideos:photosForDay(day.id).some(mediaUtils.isVideo),albumCount:orderedPhotos().length,albumHasVideos:orderedPhotos().some(mediaUtils.isVideo)}),
    selectDay:id=>setActiveDay(id,true), stepDay:moveActiveDay, tab:setMobileTab, preview:renderStoryMap,
    captureMapView, restoreMapView,
    viewChanged:()=>window.JOURNEY_ATLAS_SHARING_UI?.changed(),
    collection:()=>viewerCollection,
    sidebarPhoto:()=>photoBubbles?.currentPhoto?.(),
    openDay:openDayViewer, move:moveViewer, moveEvent:moveViewerDay, selectPhoto:index=>{viewerPhotoIndex=index;updateViewer();},
    layoutChanged:photoId=>{viewerPhotoIndex=Math.max(0,viewerPhotos().findIndex(photo=>photo.id===photoId));updateViewer();},
    overview:fitRoute, album:openAlbum, replay:openReplay,
    restoreOverlay:id=>{if(id==='album-dialog')openAlbum();else if(id==='replay-dialog')openReplay();else if(['comments-dialog','experience-unlock','trip-notifications-dialog'].includes(id))placesUI?.restoreOverlay(id);else window.JOURNEY_ATLAS_MOBILE_UI.presentOverlay(id);},
    location:showViewerLocation,
    pauseLocation:pauseViewerLocation,
    replayMap:()=>{if(replayMapReady && replayDialog.open){replayMap.resize();drawReplayMomentMap(currentReplayMoment(),replayProgress,true);}},
    pauseMedia:()=>videoPlayer.pause(),
    resumePhoto:updateViewer,
    refreshGrid:()=>renderViewerFilmstrip(viewerPhotos()),
    suspendPhotos:()=>{videoPlayer.pause();window.JOURNEY_ATLAS_AUTH?.clearImage(viewerImage);viewerImage.onload=viewerImage.onerror=null;viewerImage.removeAttribute('src');applyPreloads([]);},
    clearImage:node=>{delete node.dataset.videoPoster;window.JOURNEY_ATLAS_AUTH?.clearImage(node);},
    loadImage:(node,photo)=>{if(mediaUtils.isVideo(photo))return false;if(window.JOURNEY_ATLAS_AUTH?.isProtected(photo))return window.JOURNEY_ATLAS_AUTH.setCachedImage(node,photo);if(!decodedPhotoUrls.has(new URL(preferredPhotoUrl(photo,Infinity),document.baseURI).href))return false;setPublicFullImage(node,photo);return true;}
  });
  window.addEventListener("resize", () => {
    if (mainMap) mainMap.resize();
    if (viewerMap && photoDialog.open) viewerMap.resize();
    if (replayMap && replayDialog.open) { replayMap.resize(); fitReplayMoment(currentReplayMoment()); }
    renderDayNavigator();
    renderArrivalChapter();
  });

  $('#focused-day-label').addEventListener('click',()=>$('#mobile-day-picker').click());
  placesUI = window.JOURNEY_ATLAS_PLACES.create({
    journey: () => sourceJourney, dayId: () => mapScope === 'day' ? activeDayId : null, map: () => mainMap,
    resolvedDay: dayById, visibleDayIds: () => journey.days.map(day => day.id),
    photoCollection: () => photoDialog.open ? {photos:viewerPhotos(),label:viewerCollection?.label || journey.title} : photoBubbles?.collection() || {photos:photosForDay(activeDayId),label:activeDay().title},
    photos: () => orderedPhotos().filter(photo => !mediaUtils.isVideo(photo)), openPhoto, photoUrl:preferredPhotoUrl,
    openCommentPhoto, openNotificationPhoto,
    browsePhotos: (photos, collectionLabel = '') => { if (photos.length) openPhoto(photos[0].id,{photos,collectionLabel}); },
    onPlacesVisibility: () => photoBubbles?.placesChanged(),
    mapScope: () => mapScope,
    protected: photo => window.JOURNEY_ATLAS_AUTH?.isProtected(photo),
    unlocked: () => window.JOURNEY_ATLAS_AUTH?.unlocked,
    unlock: () => window.JOURNEY_ATLAS_AUTH?.showPrompt(),
    // Recent comments show which photo they belong to (same access rules as every thumbnail).
    photoThumbnail: photo => photo ? photoImageMarkup(photo, { alt: '', sizes: '56px', targetWidth: 160 }) : '',
    prepareImages: container => prepareProgressiveImages(container),
    explore: () => { dismissIntroduction(); setMobileTab('map'); },
    restoreMap: () => mapScope === 'day' ? restoreDayCamera() : fitJourneyBounds(),
    canRestoreMapCamera: () => mainMapReady && hasPlayedOpeningMove && !mainMap?.isMoving()
  });
  photoBubbles = window.JOURNEY_ATLAS_PHOTO_BUBBLES.create({
    journey:()=>sourceJourney, dayId:()=>activeDayId, photos:()=>orderedPhotos().filter(photo=>!mediaUtils.isVideo(photo)),
    // The fullscreen roll counts photos and videos; report the same position.
    tripPosition:photo=>{const roll=orderedPhotos(),index=roll.findIndex(item=>item.id===photo.id);return index<0?null:{index,total:roll.length};},
    map:()=>mainMap, ready:()=>mainMapReady, scope:()=>mapScope,
    photoUrl:preferredPhotoUrl, fullscreen:(id,photos,collectionLabel,{browseJourney}={})=>openPhoto(id,browseJourney || window.JOURNEY_ATLAS_MOBILE_UI?.enabled()?{}:{photos,collectionLabel}),
    explore:()=>{dismissIntroduction();clearSegmentInspection(true);if($('.atlas-shell').dataset.mobileTab!=='map')setMobileTab('map');},
    placesOpen:()=>placesUI.isOpen(), closePlaces:()=>placesUI.closeForPhotos(),openPlace:id=>placesUI.openPlace(id),
    selectPhotoDay:id=>{if(id!==activeDayId)setActiveDay(id,true,{preservePhotoSelection:true,animateArrival:false});},
    photoChanged:photo=>{
      window.JOURNEY_ATLAS_SHARING_UI?.changed();
      // The modal viewer owns selection while it is open. Background map
      // refreshes must not move Comments back to the map anchor photograph.
      if (mainMapCovered || photoDialog.open) return;
      for(const button of photoStrip.querySelectorAll('[data-open-photo]')) {
        if(button.dataset.openPhoto===photo?.id){
          button.setAttribute('aria-current','true');
          const box=button.getBoundingClientRect(),strip=photoStrip.getBoundingClientRect();
          if(box.left<strip.left||box.right>strip.right)photoStrip.scrollLeft+=box.left-strip.left-(strip.width-box.width)/2;
        }
        else button.removeAttribute('aria-current');
      }
      placesUI.photoChanged(photo);
    },comments:()=>placesUI.openComments(),commentsAvailable:()=>placesUI.commentsAvailable()
  });
  photoBubbles.setSuspended(mainMapCovered);
  arrivalChapter = window.JOURNEY_ATLAS_ARRIVAL.create({
    onState: renderArrivalChapter,
    onArrival: drawArrival,
    onFrame: (frame, current) => {
      if (current.key !== arrivalKey(activeDay()) || !mainMapReady) return;
      arrivalDrawing?.draw(frame);
      $('#arrival-progress').style.transform = `scaleX(${frame.progress})`;
    },
    onStay: current => { if (current.key !== arrivalKey(activeDay())) return; restoreArrivalLine(); showCity(activeDay()); }
  });
  let preparedShare = null;
  function showShareLink(url, payload = null) {
    preparedShare = payload;
    $('#share-link-input').value = url;
    $('#share-link-title').textContent = payload ? 'Share photo' : 'Copy link';
    $('#share-link-description').textContent = payload ? 'Share this photo, or copy its link.' : 'Select and copy this link to share the current view.';
    $('#retry-share-link').hidden = !payload;
    if (!$('#share-link-dialog').open) window.JOURNEY_ATLAS_MOBILE_UI.presentOverlay('share-link-dialog');
    if (payload) $('#retry-share-link').focus();
    else { $('#share-link-input').focus(); $('#share-link-input').select(); }
  }
  window.JOURNEY_ATLAS_SHARING_UI = window.JOURNEY_ATLAS_SHARING.create({
    state:currentSharedView, restore:restoreSharedView, title:()=>journey.title,
    photoShareLink:(url,state)=>{
      const photo = photoById(state.photoId);
      if (!sourceJourney.published || !photo || mediaUtils.isVideo(photo) || photo.assetStatus === 'local' || ['localhost','127.0.0.1'].includes(location.hostname)) return '';
      return window.JOURNEY_ATLAS_AUTH?.photoShareLink({journeyId:sourceJourney.id,photoId:photo.id,view:state.view,scope:state.scope,group:new URL(url).searchParams.get('group') || ''}, {protectedPhoto:window.JOURNEY_ATLAS_AUTH.isProtected(photo)});
    },
    pending:()=>!photoDialog.open && history.state?.mobileAtlas?.viewer,
    announce:(message,button)=>{
      const status = button?.closest('dialog')?.querySelector('[data-share-status]') || $('#atlas-share-status');
      status.textContent = message;
      clearTimeout(status.shareTimer); status.shareTimer = setTimeout(()=>{status.textContent='';},3000);
    },
    fallback:url=>showShareLink(url), ready:payload=>showShareLink(payload.url,payload)
  });
  $('#retry-share-link').addEventListener('click',()=>{
    if (!preparedShare) return;
    const button = $('#retry-share-link'); button.disabled = true;
    // Invoke the native share synchronously in this fresh click, using the
    // original photo's prepared URL even if selection has since changed.
    window.JOURNEY_ATLAS_SHARING.shareLink(preparedShare, {navigator, fallback:url=>showShareLink(url), announce:()=>{}})
      .then(result=>{if (result === 'shared' || result === 'copied') $('#share-link-dialog').close();})
      .finally(()=>{button.disabled=false;});
  });
  document.querySelectorAll('[data-share-view]').forEach(button=>button.addEventListener('click',()=>window.JOURNEY_ATLAS_SHARING_UI.share(button)));
  $('#close-share-link').addEventListener('click',()=>$('#share-link-dialog').close());
  renderAll({ fit: false });
  initMainMap();
  setMobileTab('map');
  renderIntroduction();
  window.JOURNEY_ATLAS_SHARING_UI.start();
  placesUI.start();
  window.JOURNEY_ATLAS_ENTRY?.ready('view');
})();

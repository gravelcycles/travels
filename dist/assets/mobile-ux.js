(function (root) {
  'use strict';
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  function gestureAxis(dx, dy) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 9) return null;
    if (Math.abs(dx) > Math.abs(dy) * 1.2) return 'x';
    if (Math.abs(dy) > Math.abs(dx) * 1.2) return 'y';
    return null;
  }
  function swipeStep(dx, elapsed, width, index, count) {
    const commit = Math.abs(dx) > Math.min(90, width * .22) || (Math.abs(dx) > 28 && Math.abs(dx) / Math.max(1, elapsed) > .5);
    const step = dx < 0 ? 1 : -1;
    return commit && index + step >= 0 && index + step < count ? step : 0;
  }
  function panLimit(size, scale, viewport) { return Math.max(0, (size * scale - viewport) / 2); }
  function eventPhotoTarget(photos, days, dayId, delta) {
    const direction = Math.sign(delta), current = days.findIndex(day => day.id === dayId);
    if (!direction || current < 0) return null;
    for (let i = current + direction; i >= 0 && i < days.length; i += direction) {
      const index = photos.findIndex(photo => photo.dayId === days[i].id);
      if (index >= 0) return {day: days[i], index};
    }
    return null;
  }

  function create(api) {
    const eventWord = form => api.eventWord?.(form) || ({title:'Day',upper:'DAY',plural:'days'}[form] || 'day');
    const $ = selector => document.querySelector(selector);
    const media = matchMedia('(max-width: 900px)'), reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const dialog = $('#photo-dialog'), viewer = $('.photo-viewer'), stage = $('.photo-stage');
    let img = $('#modal-photo');
    const panel = $('#photo-location-panel'), locationHeading = $('.photo-location-heading'), strip = $('#viewer-filmstrip');
    const videoElement = $('#journey-video'), videoShell = $('#viewer-video');
    let current = { photos: [], index: 0, day: null }, locationOpen = false, grid = false, chrome = true, gridOrigin = null;
    let reveal = 0, paintedReveal = 0, locationHeight = 300, scale = 1, panX = 0, panY = 0;
    let gesture = null, pointers = new Map(), pinch = null, suppressClick = false;
    let locationTimer, locationFrame, revealFrame, settleLocation = false, swipeTimer, swipeFrame, dragFrame, zoomFrame, zoomInputFrame, dismissTimer, tapTimer;
    let locationFoot = 84, viewerHeight = 0, locationWidth = 0, locationStageHeight = 0;
    let mediaHead = 0, mediaFoot = 0, chromeHead = 0, chromeFoot = 0;
    let locationAnimating = false, revealDragging = false, locationVisualHeight = null;
    let dragOffset = 0, dragWidth = 0, swipeOffset = 0, pendingSwipeOffset = null;
    let replayState = null;
    let overlay = null, overlayDepth = 0, afterDismiss = null;
    const overlayScrolls = new Map();
    let restoring = false, previousState = null, lastTap = null, viewerDepth = 0, fromAlbum = false, preparedEntry = null, backPending = false;
    const neighbors = [-1, 1].map(delta => {
      const node = document.createElement('img'); node.className = 'mobile-photo-neighbor'; node.hidden = true; node.alt = ''; node.setAttribute('aria-hidden', 'true'); node.draggable = false;
      $('#viewer-photo-frame').append(node); return {node, delta};
    });
    const enabled = () => media.matches;
    const mediaRatios = new WeakMap();
    for (const node of [img,...neighbors.map(item=>item.node)]) node.addEventListener('load',()=>{
      const ratio=node.naturalWidth/node.naturalHeight;
      if(ratio>0)mediaRatios.set(node,ratio);
      if(enabled() && dialog.open && !grid && !viewer.classList.contains('is-swipe-settling'))transform(swipeOffset,locationWidth || stage.clientWidth);
    });
    let swipeRaster = null, rasterInitialized = false, releaseMotionBoost = null, zoomActive = false, cachedStageRect = null;
    function setMotionBoost(on) {
      if (on && !releaseMotionBoost) releaseMotionBoost = root.JOURNEY_ATLAS_120HZ?.acquireBoost?.() || null;
      else if (!on && releaseMotionBoost) { releaseMotionBoost(); releaseMotionBoost = null; }
    }
    function initSwipeRaster() {
      if (rasterInitialized || !enabled()) return;
      rasterInitialized = true;
      swipeRaster = root.JourneyPhotoSwipeRaster?.create({stage, frame:$('#viewer-photo-frame'),
        enabled:()=>enabled() && dialog.open && !grid,
        preview:node=>neighbors.find(neighbor=>neighbor.node === node)?.photo?.blur || '',
        moving:()=>Boolean(gesture?.axis === 'x' || swipeOffset || viewer.classList.contains('is-swipe-settling'))});
      if (swipeRaster) {
        swipeRaster.register(img, 0);
        neighbors.forEach(neighbor => swipeRaster.register(neighbor.node, neighbor.delta));
      }
    }
    initSwipeRaster();
    function snapshot() {
      return {overlay, overlayDepth, overlayScroll:overlay ? {top:$(`#${overlay}`).scrollTop || 0,left:$(`#${overlay}`).scrollLeft || 0} : null, dayId: api.day().id, tab: $('.atlas-shell').dataset.mobileTab || 'map', viewer: dialog.open,
        viewerDay: current.day?.id, collection: dialog.open ? api.collection?.() || null : null, index: current.index, scope:api.scope(), mapView:api.captureMapView?.() || null, depth:dialog.open?viewerDepth:0, fromAlbum, gridOrigin:dialog.open ? gridOrigin : null, gridScroll:grid ? {top:strip.scrollTop || 0,left:strip.scrollLeft || 0} : null, layer: grid ? 'grid' : locationOpen ? 'location' : 'photo'};
    }
    function save(push = false) {
      if (restoring) return;
      const state = snapshot();
      // Resizes, repeated renders and photo steps ask for this far more often
      // than the view changes. Rewriting an identical entry is wasted work, and
      // WebKit rejects more than 100 history writes in 30 seconds; a rejected
      // write must never abort the navigation that requested it.
      const recorded = history.state?.mobileAtlas;
      if (push || !recorded || JSON.stringify(recorded) !== JSON.stringify(state)) {
        try { history[push ? 'pushState' : 'replaceState']({...history.state, mobileAtlas: state}, '', location.href); }
        catch { /* The entry keeps its previous snapshot; the page itself is current. */ }
      }
      previousState = state;
      api.viewChanged?.();
    }
    function presentOverlay(id) {
      cancelTap();
      const surface = $(`#${id}`);
      if (!surface || surface.inert || surface.open) return;
      resetDismiss();
      if (!restoring) { save(); history.pushState({...history.state}, '', location.href); }
      overlay = id; if (!restoring) overlayDepth++; surface.showModal(); save();
    }
    function dismissOverlay(id, after) {
      afterDismiss = after || null;
      $(`#${id}`).close();
    }
    for (const id of ['album-dialog', 'replay-dialog', 'notes-dialog', 'comments-dialog', 'experience-unlock', 'trip-notifications-dialog', 'share-link-dialog']) {
      $(`#${id}`).addEventListener('scroll', () => {
        if (overlay === id && $(`#${id}`).open && !restoring) overlayScrolls.set(id, {top:$(`#${id}`).scrollTop || 0,left:$(`#${id}`).scrollLeft || 0});
      }, {passive:true});
      $(`#${id}`).addEventListener('close', () => {
        // Native close events are queued. A replacement may already own the entry.
        if ($(`#${id}`).open || overlay !== id) return;
        overlay = null;
        if (!restoring && history.state?.mobileAtlas?.overlay === id) history.back();
      });
    }
    function openGrid(dayId) { api.openDay(dayId, {grid:true}); setGrid(true); }
    function back() {
      if (backPending) return;
      if (history.state?.mobileAtlas?.viewer) { backPending = true; history.back(); return; }
      dialog.close();
    }
    function navigate(tab, push = true) {
      if (push) { save(); history.pushState({...history.state}, '', location.href); }
      api.tab(tab); save();
    }
    function overview() {
      save(); history.pushState({...history.state}, '', location.href);
      api.overview(); api.tab('map'); renderDay(); save();
    }
    function measureReplay() {
      const player = $('.replay-player');
      if (!enabled() || !$('#replay-dialog').open) return;
      player.style.setProperty('--replay-controls-height', `${$('.replay-controls').offsetHeight}px`);
      player.style.setProperty('--replay-story-height', `${$('.replay-story').offsetHeight}px`);
    }
    function replayControlsChanged({playing, completed, day}) {
      replayState = {playing, completed, day};
      $('#replay-explore-day').textContent = `Explore ${eventWord('title')} ${day.number}`;
      if (enabled()) {
        const symbol = playing ? '<path d="M8 5v14M16 5v14" stroke-width="4"/>' : completed ? '<path d="M5 8a8 8 0 1 1-1 8M5 3v5h5"/>' : '<path d="m9 5 11 7-11 7Z" fill="currentColor" stroke="none"/>';
        $('#replay-toggle').innerHTML = `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false">${symbol}</svg>`;
      } else $('#replay-toggle').textContent = playing ? 'Pause' : completed ? 'Replay' : 'Play';
      measureReplay();
    }
    $('#mobile-replay-back').onclick = () => $('#replay-dialog').close();
    const replayLayoutObserver = new ResizeObserver(measureReplay);
    replayLayoutObserver.observe($('.replay-controls')); replayLayoutObserver.observe($('.replay-story'));
    new ResizeObserver(() => { if (enabled() && $('#replay-dialog').open) api.replayMap?.(); }).observe($('#replay-map'));
    function renderDay() {
      const day = api.day(), info = api.dayInfo(day), focused = api.scope() === 'day';
      const index = focused ? api.days().findIndex(d => d.id === day.id) : -1;
      for (const prefix of ['mobile-day', 'mobile-story']) {
        $(`#${prefix}-date`).textContent = prefix === 'mobile-day' ? day.date : `${eventWord('title')} ${day.number} · ${day.date}`;
        $(`#${prefix}-title`).textContent = day.title;
        $(`#${prefix}-tagline`).textContent = info.tagline || '';
        $(`#${prefix}-tagline`).hidden = !info.tagline;
        $(`#${prefix}-meta`).textContent = info.meta;
      }
      $('#mobile-story-legend').innerHTML = $('#map-legend').innerHTML;
      $('#mobile-day-photos').textContent = info.count ? `${info.hasVideos ? "Photos & videos" : "Photos"} · ${info.count}` : 'No photos yet';
      $('#mobile-day-photos').disabled = !info.count;
      if(api.scope()==='journey') {
        $('#mobile-day-tagline').hidden=true;
        $('#mobile-day-date').textContent='The whole journey';$('#mobile-day-title').textContent=api.title();
        $('#mobile-day-meta').textContent=`${api.days().length} ${eventWord('plural')} · Choose a ${eventWord()} to explore its route`;
        $('#mobile-day-photos').textContent=info.albumHasVideos?'Photos & videos':'All photos';$('#mobile-day-photos').disabled=info.albumCount === 0;
      }
      // The whole-trip card keeps this as its fallback action; a selected stop shows a short label.
      $('#mobile-day-details').textContent=api.scope()==='journey'?`Choose a ${eventWord()}`:'Details';
      $('#mobile-day-details').setAttribute('aria-label',api.scope()==='journey'?`Choose a ${eventWord()}`:`${eventWord('title')} details`);
      $('#mobile-previous-day').disabled = index <= 0;
      $('#mobile-next-day').disabled = index >= api.days().length - 1;
      $('#mobile-day-picker .button-label').textContent = focused ? `${eventWord('title')} ${day.number} · ${day.title || day.date || ''}` : `All ${eventWord('plural')}`;
      $('.mobile-day-summary').setAttribute('aria-label', focused ? `Selected ${eventWord()}` : 'Whole journey');
      $('.map-panel').style.setProperty('--day-summary-height', `${$('.mobile-day-summary').offsetHeight}px`);
      tabChanged();
      // Deep links and desktop day selection use the same renderer. Keep the
      // current entry in sync before another surface (for example Places)
      // inherits it, so its Back action cannot resurrect the initial stop.
      save();
    }
    function tabChanged() {
      const tab = $('.atlas-shell').dataset.mobileTab;
      $('.atlas-shell').dataset.mapScope = api.scope();
      $('#mobile-back .button-label').textContent = tab === 'map' ? `All ${eventWord('plural')}` : api.scope() === 'journey' ? 'Whole journey map' : `${eventWord('title')} map`;
      $('#mobile-day-picker').setAttribute('aria-expanded', String(tab === 'route'));
      $('#mobile-day-picker').setAttribute('aria-label', api.scope() === 'journey'
        ? tab === 'route' ? 'Return to whole journey map' : `Choose a ${eventWord()}`
        : `${tab === 'route' ? 'Return to' : `Choose a ${eventWord()}, current`} ${eventWord('title')} ${api.day().number}`);
      if (enabled() && tab === 'story') requestAnimationFrame(api.preview);
    }
    function mediaFit(photo = current.photos[current.index], node = img, readDimensions = false) {
      const width = locationWidth || stage.clientWidth, height = locationStageHeight || stage.clientHeight;
      const ratio = photo?.width / photo?.height || (readDimensions ? node.naturalWidth / node.naturalHeight : mediaRatios.get(node));
      if (!ratio) return {width,height,fit:1,y:0};
      const fullWidth = Math.min(width,height*ratio);
      const foot=locationOpen?0:mediaFoot;
      const fittedWidth = Math.min(width,Math.max(1,height-mediaHead-foot)*ratio);
      return {width:fittedWidth,height:fittedWidth/ratio,fit:fittedWidth/Math.max(1,fullWidth),y:(mediaHead-foot)/2};
    }
    function transform(dx = 0, width = locationWidth || stage.clientWidth, { skipWorkerPose = false } = {}) {
      swipeOffset = dx;
      const zoomed = String(scale > 1);
      if (viewer.dataset.zoomed !== zoomed) viewer.dataset.zoomed = zoomed;
      const fit = mediaFit();
      img.style.transform = `translate3d(${dx + panX}px,${panY + fit.y}px,0) scale(${scale * fit.fit})`;
      swipeRaster?.setSlotFit?.(img, fit.y, fit.fit);
      // Avoid thrashing stage custom properties and off-screen neighbor styles
      // on every zoom/pan frame while zoomed in.
      if (scale === 1 || dx !== 0) {
        const fitScaleStr = `${fit.fit}`, fitYStr = `${fit.y}px`, dxStr = `${dx}px`;
        if (stage.style.getPropertyValue?.('--photo-fit-scale') !== fitScaleStr) stage.style.setProperty('--photo-fit-scale', fitScaleStr);
        if (stage.style.getPropertyValue?.('--photo-fit-y') !== fitYStr) stage.style.setProperty('--photo-fit-y', fitYStr);
        if (stage.style.getPropertyValue?.('--photo-swipe-x') !== dxStr) stage.style.setProperty('--photo-swipe-x', dxStr);
        if (current.photos[current.index]?.mediaType === 'video') videoShell.style.transform = `translate3d(${dx}px,0,0)`;
        neighbors.forEach(({node,delta,photo}) => {
          const nFit = mediaFit(photo, node);
          swipeRaster?.setSlotFit?.(node, nFit.y, nFit.fit);
          node.style.transform = `translate3d(${dx + delta * (width + 16)}px,${nFit.y ? `${nFit.y}px` : '0'},0)${nFit.fit===1?'':` scale(${nFit.fit})`}`;
        });
      }
      swipeRaster?.setRoles?.(img, neighbors.find(n => n.delta === -1)?.node, neighbors.find(n => n.delta === 1)?.node);
      // In 120 Hz OffscreenCanvas mode, keep the GPU-ready bitmap live through
      // active pinch / double-tap zoom so first zoom never stalls on a cold
      // native 12 MP paint; hand back to full native <img> once zoom settles.
      const rasterForZoom = Boolean(zoomActive && swipeRaster?.isOffscreen?.());
      // Skip sync's fallback pose so we never emit a stale previous-frame pose
      // right before the fresh pose (or right before settle() takes ownership).
      swipeRaster?.active((scale === 1 || rasterForZoom) && !grid, { skipPose: true });
      if (!skipWorkerPose) {
        swipeRaster?.pose?.({ dx, panX, panY, zoomScale: scale, fitY: fit.y, fitScale: fit.fit, gap: 16 });
      }
    }
    function queueSwipe(dx, width) {
      dragOffset = dx; dragWidth = width;
      if (dragFrame) return;
      dragFrame = requestAnimationFrame(() => { dragFrame = null; transform(dragOffset, dragWidth); });
    }
    function clearNeighbors() {
      neighbors.forEach(neighbor => {
        api.clearImage(neighbor.node); neighbor.node.removeAttribute('src'); neighbor.node.hidden = true;
        neighbor.photo = null; neighbor.bound = false;
      });
    }
    function refreshNeighbors() {
      if (!enabled() || !dialog.open || grid) return;
      // Cache completion can arrive after the first viewer update. Bind those
      // bytes before the first drag, without starting or promoting a download.
      neighbors.forEach(neighbor => {
        const {node, delta} = neighbor, photo = current.photos[current.index + delta];
        if (neighbor.photo !== photo) {
          api.clearImage(node); node.removeAttribute('src'); node.classList.remove('is-loaded');
          neighbor.photo = photo; neighbor.bound = false;
          if (photo?.blur) node.src = photo.blur;
        }
        node.hidden = !photo || photo.mediaType === 'video';
        if (!node.hidden && !neighbor.bound) neighbor.bound = Boolean(api.loadImage(node, photo));
      });
      swipeRaster?.prepareAll();
    }
    function preparePhoto(photo) {
      const previous = current.photos[current.index];
      if (!enabled() || !dialog.open || grid || !previous || previous.mediaType === 'video' ||
          !photo || photo.mediaType === 'video' || previous === photo || img.dataset.photoState !== 'ready') return null;
      const incoming = neighbors.find(neighbor => neighbor.photo === photo && neighbor.bound &&
        !neighbor.node.hidden && neighbor.node.dataset.photoState === 'ready' && neighbor.node.classList.contains('is-loaded') &&
        neighbor.node.complete && neighbor.node.naturalWidth && neighbor.node.src &&
        !neighbor.node.src.startsWith('data:') && (!neighbor.node.currentSrc || neighbor.node.currentSrc === neighbor.node.src));
      if (!incoming) return null;
      const opposite = neighbors.find(neighbor => neighbor !== incoming);
      const outgoing = img, prepared = incoming.node;
      // Keep the incoming pixels on their existing element. The old main image
      // becomes the reverse neighbor; only the far slot needs a different photo.
      incoming.node = opposite.node; incoming.photo = opposite.photo; incoming.bound = opposite.bound;
      opposite.node = outgoing; opposite.photo = previous; opposite.bound = Boolean(api.loadImage(outgoing, previous));
      outgoing.removeAttribute('id'); outgoing.classList.remove('progressive-image');
      outgoing.classList.add('mobile-photo-neighbor'); outgoing.setAttribute('aria-hidden', 'true'); outgoing.alt = '';
      // The role change makes the ready node match the opening-reveal CSS.
      // App layout reads can start that filter/opacity animation before the
      // foreground loader promotes it. Keep its already visible pixels steady
      // from the very first style resolution, including on iPhone/WebKit.
      prepared.dataset.photoReveal = 'instant';
      prepared.id = 'modal-photo'; prepared.classList.remove('mobile-photo-neighbor'); prepared.removeAttribute('aria-hidden');
      img = prepared;
      return img;
    }
    window.addEventListener('atlas-photo-cache-ready', refreshNeighbors);
    window.addEventListener('atlas-photos-locked', () => {
      neighbors.forEach(neighbor => { neighbor.bound = false; });
      if (enabled() && dialog.open) {
        pointers.clear(); gesture = pinch = null; cancelTap(); suppressClick = true;
        stopZoom(); zoom(1);
      }
    });
    function clampZoomTarget(next, nextPanX, nextPanY) {
      if (next <= 1) return { scale: 1, x: 0, y: 0, viewportWidth: locationWidth || stage.clientWidth };
      const viewportWidth = cachedStageRect?.width || locationWidth || stage.clientWidth;
      const viewportHeight = cachedStageRect?.height || locationStageHeight || stage.clientHeight;
      const {width,height,y} = mediaFit(undefined,img,true);
      const cover = Math.max(viewportWidth / Math.max(1, width), viewportHeight / Math.max(1, height));
      const clampedScale = clamp(next, 1, Math.max(4, cover));
      if (clampedScale === 1) return { scale: 1, x: 0, y: 0, viewportWidth };
      const xLimit = panLimit(width, clampedScale, viewportWidth);
      const verticalLimit = panLimit(height, clampedScale, viewportHeight);
      return {
        scale: clampedScale,
        x: clamp(nextPanX, -xLimit, xLimit),
        y: height * clampedScale > viewportHeight ? clamp(nextPanY, -verticalLimit - y, verticalLimit - y) : 0,
        viewportWidth
      };
    }
    function zoom(next) {
      // At fitted size all pan bounds collapse to zero, even while the next
      // photo's natural dimensions are not ready. Avoid measuring those bounds
      // twice during each selection update.
      if (next <= 1) { scale = 1; panX = panY = 0; transform(pendingSwipeOffset ?? 0); return; }
      const clamped = clampZoomTarget(next, panX, panY);
      scale = clamped.scale; panX = clamped.x; panY = clamped.y;
      transform(0, clamped.viewportWidth);
    }
    function renderZoomGesture() {
      if (pinch && pointers.size === 2) {
        const [a,b] = [...pointers.values()];
        const next = pinch.scale * Math.hypot(a.x-b.x,a.y-b.y) / Math.max(1,pinch.distance);
        // zoom() owns the same bounds used by buttons and double-tap. Clamp the
        // target before focal calculation so a scale limit cannot move focus.
        const width = cachedStageRect?.width || stage.clientWidth;
        const height = cachedStageRect?.height || stage.clientHeight;
        const {width:fittedWidth,height:fittedHeight} = mediaFit(undefined,img,true);
        const targetScale = clamp(next, 1, Math.max(4, width / Math.max(1,fittedWidth), height / Math.max(1,fittedHeight)));
        const target = root.JourneyPhotoZoom.focalZoom(pinch, targetScale, pinch.center, photoPoint((a.x+b.x)/2,(a.y+b.y)/2));
        panX = target.x; panY = target.y; zoom(targetScale);
      } else if (gesture && scale > 1 && !gesture.handle) {
        panX = gesture.panX + gesture.dx; panY = gesture.panY + gesture.dy; zoom(scale);
      }
    }
    function queueZoomGesture() {
      if (zoomInputFrame) return;
      zoomInputFrame = requestAnimationFrame(() => { zoomInputFrame = null; renderZoomGesture(); });
    }
    function flushZoomGesture() {
      if (!zoomInputFrame) return;
      cancelAnimationFrame(zoomInputFrame); zoomInputFrame = null;
      renderZoomGesture();
    }
    function stopZoom() {
      cancelAnimationFrame(zoomFrame); zoomFrame = null;
      cancelAnimationFrame(zoomInputFrame); zoomInputFrame = null;
      cachedStageRect = null;
      if (zoomActive) { zoomActive = false; setMotionBoost(false); }
    }
    function toggleZoom(event) {
      stopZoom();
      const {width,height} = mediaFit(undefined,img,true);
      const from = {scale, x:panX, y:panY};
      const next = scale > 1 ? 1 : Math.max(2, (locationWidth || stage.clientWidth) / Math.max(1,width), (locationStageHeight || stage.clientHeight) / Math.max(1,height));
      // Keep the tapped part of the image under the finger, within its edges.
      // Compute clamped target purely so we never flash the final zoom before
      // starting the animated curve.
      const focal = root.JourneyPhotoZoom.focalZoom(from, next, photoPoint(event.clientX,event.clientY));
      const target = clampZoomTarget(next, focal.x, focal.y);
      if (reduced.matches) { panX = target.x; panY = target.y; zoom(target.scale); return; }
      const start = performance.now();
      cachedStageRect = stage.getBoundingClientRect();
      zoomActive = true; setMotionBoost(true);
      const frame = now => {
        const progress = clamp((now - start) / 280, 0, 1), eased = 1 - (1 - progress) ** 3;
        panX = from.x + (target.x - from.x) * eased;
        panY = from.y + (target.y - from.y) * eased;
        if (progress < 1) {
          zoom(from.scale + (target.scale - from.scale) * eased);
          zoomFrame = requestAnimationFrame(frame);
        } else {
          cachedStageRect = null; zoomActive = false; setMotionBoost(false); zoomFrame = null;
          zoom(target.scale);
        }
      };
      zoomFrame = requestAnimationFrame(frame);
    }
    function setChrome(value) {
      const changed = chrome !== value;
      chrome = value; viewer.dataset.chrome = String(chrome);
      const nativeControls = !enabled() || chrome;
      if (videoElement.controls !== nativeControls) videoElement.controls = nativeControls;
      if (changed) applyMediaInsets();
      for (const selector of ['.mobile-photo-header', '.mobile-photo-footer', '.mobile-photo-actions', '.photo-close', '#album-continue']) {
        $(selector).inert = enabled() && (grid || !chrome);
      }
    }
    function applyMediaInsets() {
      const reserve = chrome || current.photos[current.index]?.mediaType !== 'video';
      mediaHead = reserve ? chromeHead : 0;
      mediaFoot = reserve ? chromeFoot : 0;
      viewer.style.setProperty('--media-head', `${mediaHead}px`);
      viewer.style.setProperty('--media-foot', `${mediaFoot}px`);
      if (enabled() && dialog.open && !grid) transform(swipeOffset,locationWidth || stage.clientWidth);
    }
    function cancelTap() {
      clearTimeout(tapTimer); tapTimer = null; lastTap = null;
    }
    function measure() {
      if (!enabled()) return;
      initSwipeRaster();
      stopZoom();
      locationHeight = Math.min(360, Math.max(150, (viewer.clientHeight - 138) * .52));
      viewerHeight = viewer.clientHeight;
      locationWidth = viewer.clientWidth;
      locationFoot = $('.mobile-photo-footer').offsetHeight;
      const actions = $('.mobile-photo-actions');
      const header = $('.mobile-photo-header'), footer = $('.mobile-photo-footer');
      chromeHead = header.offsetWidth ? header.offsetHeight : 0;
      chromeFoot = Math.max(footer.offsetWidth ? locationFoot : 0,
        actions.offsetWidth ? viewerHeight - actions.offsetTop : 0);
      applyMediaInsets();
      viewer.style.setProperty('--location-height', `${locationHeight}px`);
      reveal = locationOpen ? locationHeight : 0;
      stopLocation();
      locationStageHeight = viewerHeight - locationInset(reveal);
      stage.style.setProperty('--location-inset', `${locationInset(reveal)}px`);
      swipeRaster?.resize(locationWidth, locationStageHeight);
      revealTo(reveal);
      zoom(scale);
      $('.map-panel').style.setProperty('--day-summary-height', `${$('.mobile-day-summary').offsetHeight}px`);
    }
    function stopSwipe(preserveVisual = false) {
      const workerDx = swipeRaster?.stopSettle?.();
      let offset = preserveVisual ? (typeof workerDx === 'number' ? workerDx : swipeOffset) : 0;
      if (preserveVisual && typeof workerDx !== 'number' && viewer.classList.contains('is-swipe-settling')) {
        // The declared transform is already the endpoint. Read the rendered
        // translation before removing its transition so a new touch can take
        // over at the visible position, including a reversal halfway through.
        const matrix = root.getComputedStyle(img).transform.match(/^matrix(3d)?\((.+)\)$/);
        if (matrix) offset = Number(matrix[2].split(',')[matrix[1] ? 12 : 4]) - panX;
      }
      cancelAnimationFrame(swipeFrame); cancelAnimationFrame(dragFrame); swipeFrame = dragFrame = null; clearTimeout(swipeTimer);
      viewer.classList.remove('is-swipe-settling');
      setMotionBoost(false);
      if (preserveVisual && offset) transform(offset);
      return offset;
    }
    function animateLocation() {
      stopLocation(true); settleLocation = true;
    }
    function stopLocation(preserveVisual = false) {
      let visible = preserveVisual && locationVisualHeight !== null ? {reveal, height:locationVisualHeight} : null;
      if (preserveVisual && locationAnimating && enabled()) {
        const frame = $('#viewer-photo-frame').getBoundingClientRect();
        const sheet = panel.getBoundingClientRect(), bounds = viewer.getBoundingClientRect();
        // Reverse from the rendered position, including between the first
        // paint and the next frame, rather than snapping to the old target.
        if (Number.isFinite(sheet.bottom)) visible = {
          reveal:clamp(viewerHeight - locationFoot + locationHeight - (sheet.bottom - bounds.top), 0, locationHeight),
          height:2 * (frame.top - stage.getBoundingClientRect().top + frame.height / 2)
        };
      }
      clearTimeout(locationTimer); cancelAnimationFrame(locationFrame); cancelAnimationFrame(revealFrame);
      locationFrame = revealFrame = null; settleLocation = locationAnimating = revealDragging = false;
      viewer.classList.remove('is-location-settling');
      viewer.classList.remove('is-location-dragging');
      locationVisualHeight = visible?.height ?? null;
      if (visible) {
        reveal = paintedReveal = visible.reveal; viewer.style.setProperty('--reveal', `${reveal}px`);
        fitLocationPhoto(visible.height);
        revealDragging = true; viewer.classList.add('is-location-dragging');
      } else stage.style.setProperty('--location-photo-transform', 'none');
    }
    function settleSwipe(offset) {
      pendingSwipeOffset = null;
      stopSwipe();
      if (reduced.matches || !offset) { transform(); return; }
      transform(offset);
      // Start the incoming photo at the finger's release position. Selection
      // already changed; another gesture can interrupt this visual settling.
      img.getBoundingClientRect();
      swipeFrame = requestAnimationFrame(() => {
        swipeFrame = null;
        viewer.classList.add('is-swipe-settling');
        // Update native/3-canvas elements to 0 for CSS transition while letting
        // the 120 Hz OffscreenCanvas worker own the continuous settle curve
        // without snapping to 0 first.
        transform(0, locationWidth || stage.clientWidth, { skipWorkerPose: Boolean(swipeRaster?.isOffscreen?.()) });
        swipeRaster?.settle?.({ fromDx: offset, toDx: 0, fromDy: 0, toDy: 0, fromScale: 1, toScale: 1, fromAlpha: 1, toAlpha: 1, duration: 220 });
        swipeTimer = setTimeout(() => { viewer.classList.remove('is-swipe-settling'); setMotionBoost(false); swipeRaster?.sync({ skipPose: true }); }, 220);
      });
    }
    // A grid photo grows out of its thumbnail and, on Back or Close, returns
    // to it: the mirror of pull-to-dismiss. The grid stays mounted beneath, the
    // photograph itself is never delayed, and any touch on it ends the motion.
    let morphs = [], morphLeaving = false;
    function cancelMorph() { const active = morphs; morphs = []; morphLeaving = false; active.forEach(animation => animation.cancel()); }
    function gridThumb() {
      const rect = strip.querySelector?.('.active')?.getBoundingClientRect?.(), bounds = strip.getBoundingClientRect?.();
      return rect?.width && bounds && rect.bottom > bounds.top && rect.top < bounds.bottom ? rect : null;
    }
    function morph(rect, leaving = false) {
      cancelMorph();
      const frame = $('#viewer-photo-frame');
      if (!rect?.width || !rect.height || !frame?.animate || !frame.getBoundingClientRect) return false;
      const box = frame.getBoundingClientRect(), fit = mediaFit();
      if (!fit.width || !fit.height || !box.width) return false;
      const size = Math.max(rect.width / fit.width, rect.height / fit.height);
      const x = rect.left + rect.width / 2 - box.left - box.width / 2, y = rect.top + rect.height / 2 - box.top - box.height / 2 - fit.y * size;
      const side = Math.max(0, (box.width - rect.width / size) / 2), half = rect.height / size / 2;
      const small = {transform:`translate3d(${x}px,${y}px,0) scale(${size})`, clipPath:`inset(${Math.max(0, box.height / 2 + fit.y - half)}px ${side}px ${Math.max(0, box.height / 2 - fit.y - half)}px)`};
      const full = {transform:'translate3d(0,0,0) scale(1)', clipPath:'inset(0px 0px 0px)'};
      const timing = {duration:leaving ? 220 : 280, easing:'cubic-bezier(.22,.68,.25,1)', fill:leaving ? 'forwards' : 'none'};
      const fade = leaving ? [{opacity:1},{opacity:0}] : [{opacity:0},{opacity:1}];
      morphLeaving = leaving;
      morphs = [frame.animate(leaving ? [full, small] : [small, full], timing), viewer.animate(fade, {...timing, pseudoElement:'::before'})];
      for (const selector of ['.mobile-photo-header', '.mobile-photo-footer', '.mobile-photo-actions', '.photo-close', '#album-continue']) {
        morphs.push($(selector).animate(fade, {duration:leaving ? 120 : 180, delay:leaving ? 0 : 100, fill:'both', easing:'linear'}));
      }
      const started = morphs;
      started[0].finished.then(() => { if (morphs === started && !leaving) cancelMorph(); }, () => {});
      return started[0];
    }
    function leave() {
      // Back and Close set the photograph down on its thumbnail when the grid
      // it came from is visible beneath; otherwise they return at once.
      if (morphLeaving || backPending) return;
      const rect = gridOrigin && !grid && dialog.open && scale === 1 && !locationOpen && !reduced.matches && gridThumb();
      const animation = rect && morph(rect, true);
      if (!animation) { back(); return; }
      cancelTap(); stopSwipe();
      animation.finished.then(() => { if (morphLeaving) back(); }, () => {});
    }
    function resetDismiss() {
      clearTimeout(dismissTimer); dismissTimer = null;
      if (dialog.classList.contains('is-photo-dismissing')) setMotionBoost(false);
      dialog.classList.remove('is-photo-dismissing');
      dialog.classList.remove('is-dismiss-settling');
      for (const [name, value] of Object.entries({x:'0px', y:'0px', scale:1, backdrop:1, chrome:1, image:1})) {
        dialog.style.setProperty(`--dismiss-${name}`, String(value));
      }
    }
    function dragDismiss(dx, dy, leaving = false) {
      const distance = Math.max(0, dy), progress = clamp(distance / Math.max(1, stage.clientHeight * .65), 0, 1);
      const dismissScale = reduced.matches ? 1 : 1 - progress * .18;
      dialog.classList.add('is-photo-dismissing');
      dialog.style.setProperty('--dismiss-x', `${dx}px`);
      dialog.style.setProperty('--dismiss-y', `${distance}px`);
      dialog.style.setProperty('--dismiss-scale', String(dismissScale));
      dialog.style.setProperty('--dismiss-backdrop', String(leaving ? 0 : 1 - progress * .9));
      dialog.style.setProperty('--dismiss-chrome', String(leaving ? 0 : 1 - clamp(progress * 2, 0, 1)));
      dialog.style.setProperty('--dismiss-image', leaving ? '0' : '1');
    }
    function settleDismiss(action, cancelled) {
      const distance = Math.max(0, action.dy), elapsed = Math.max(1, performance.now() - action.time);
      const commit = !cancelled && (distance > Math.min(120, Math.max(64, stage.clientHeight * .22)) || distance > 36 && distance / elapsed > .55);
      const finish = () => { setMotionBoost(false); if (commit && dialog.open) back(); else resetDismiss(); };
      if (reduced.matches) { finish(); return; }
      // Animate from the finger's release position. New input, selection or
      // closing cancels this timer so it cannot dismiss a later photograph.
      $('#viewer-photo-frame').getBoundingClientRect();
      dialog.classList.add('is-dismiss-settling');
      dragDismiss(commit ? action.dx : 0, commit ? Math.max(distance, stage.clientHeight * .7) : 0, commit);
      dismissTimer = setTimeout(finish, 180);
    }
    function locationInset(value) {
      return (locationFoot + locationHeight) * value / Math.max(1, locationHeight);
    }
    function fitLocationPhoto(height, baseHeight = locationStageHeight) {
      const photo = current.photos[current.index];
      const video = $('#journey-video');
      const ratio = (photo?.width / photo?.height) || (photo?.mediaType === 'video' ? video.videoWidth / video.videoHeight : 0) || img.naturalWidth / img.naturalHeight || 1;
      const width = locationWidth;
      const fit = Math.min(width, height * ratio) / Math.max(1, Math.min(width, baseHeight * ratio));
      stage.style.setProperty('--location-photo-transform', `translate3d(0,${(height - baseHeight) / 2}px,0) scale(${fit})`);
    }
    function revealTo(value) {
      const previousHeight = locationVisualHeight ?? viewerHeight - locationInset(paintedReveal);
      locationVisualHeight = null;
      reveal = clamp(value, 0, locationHeight);
      const nextHeight = viewerHeight - locationInset(reveal);
      cancelAnimationFrame(revealFrame); revealFrame = null;
      if (settleLocation) {
        settleLocation = false;
        revealDragging = false; viewer.classList.remove('is-location-dragging');
        // Lay out only the endpoint. The full image, its blur and native video
        // then travel together between their fitted sizes on the compositor.
        locationStageHeight = nextHeight;
        stage.style.setProperty('--location-inset', `${locationInset(reveal)}px`);
        swipeRaster?.resize(locationWidth, locationStageHeight);
        transform(swipeOffset,locationWidth);
        fitLocationPhoto(reduced.matches ? nextHeight : previousHeight);
        if (!reduced.matches) {
          $('#viewer-photo-frame').getBoundingClientRect();
          viewer.classList.add('is-location-settling');
          locationAnimating = true;
          locationFrame = requestAnimationFrame(() => {
            locationFrame = null; fitLocationPhoto(nextHeight);
            locationTimer = setTimeout(() => { locationAnimating = false; viewer.classList.remove('is-location-settling'); }, 220);
          });
        }
      } else fitLocationPhoto(nextHeight);
      viewer.style.setProperty('--reveal', `${reveal}px`);
      paintedReveal = reveal;
      viewer.dataset.locationVisible = String(reveal > 0);
    }
    function queueReveal(value) {
      // Pointer events can outnumber display frames; keep only the latest pull.
      reveal = clamp(value, 0, locationHeight);
      revealDragging = true;
      viewer.classList.add('is-location-dragging');
      if (revealFrame) return;
      revealFrame = requestAnimationFrame(() => { revealFrame = null; revealTo(reveal); });
    }
    function setLocation(value, record = true) {
      cancelTap();
      if (value && !current.photos.length) return;
      const changed = value !== locationOpen;
      const target = value ? locationHeight : 0;
      if (!changed && reveal === target && !revealFrame && !revealDragging) return;
      resetDismiss(); locationOpen = value; stopZoom(); setChrome(true); zoom(1); animateLocation(); revealTo(target);
      panel.inert = !value; panel.setAttribute('aria-hidden', String(!value));
      $('#mobile-photo-location').setAttribute('aria-expanded', String(value));
      $('#mobile-photo-location .location-hint').textContent = value ? 'Hide location' : 'Photo location';

      if (value) api.location();
      else { api.pauseLocation?.(); if (enabled()) $('#mobile-photo-location').focus({preventScroll:true}); }
      // Layers share the viewer's history entry. Dismissing one must not queue
      // a traversal that can later restore an obsolete location or grid state.
      if (record && changed) save();
    }
    function renderGridTitle() {
      const photos = current.gridPhotos || current.photos;
      const videos = photos.filter(item => item.mediaType === 'video').length, stills = photos.length - videos;
      $('#mobile-grid-title').textContent = gridOrigin?.title || (current.collectionLabel ? `${current.collectionLabel} · ` : '') + [stills ? `${stills} photo${stills === 1 ? '' : 's'}` : '', videos ? `${videos} video${videos === 1 ? '' : 's'}` : ''].filter(Boolean).join(' · ') || 'No photos or videos';
    }
    function setGrid(value, record = true) {
      cancelTap(); cancelMorph();
      const changed = grid !== value;
      if (!changed) return;
      stopSwipe(); stopLocation(); pointers.clear(); gesture = pinch = null;
      const origin = !value && record ? {dayId:current.day.id, collection:api.collection?.() || null, index:current.index,
        title:$('#mobile-grid-title').textContent, scroll:{top:strip.scrollTop || 0,left:strip.scrollLeft || 0}} : null;
      if (record && !restoring && dialog.open && enabled()) {
        // Preserve the screen being left before media refreshes can save the
        // new layer. Grid selection and Back must never skip this entry.
        save();
        history.pushState({...history.state}, '', location.href);
        viewerDepth++;
      }
      if (value) { api.pauseMedia?.(); api.pauseLocation?.(); }
      resetDismiss(); grid = value; viewer.dataset.grid = String(value);
      if (value || record) gridOrigin = origin;
      viewer.dataset.gridOrigin = String(Boolean(gridOrigin));
      renderGridTitle();
      $('.mobile-grid-heading').inert = !value; $('.mobile-grid-heading').setAttribute('aria-hidden',String(!value));
      stage.inert = value; $('.mobile-photo-header').inert = value || !chrome; $('.mobile-photo-footer').inert = value || !chrome;
      panel.inert = value || !locationOpen; $('#album-continue').inert = value || !chrome; strip.inert = !value && enabled();
      setChrome(value ? true : chrome);
      if (value) { $('#mobile-grid-back').focus({preventScroll:true}); }
      else if (enabled()) $('#mobile-photo-grid').focus({preventScroll:true});
      if (value) { api.suspendPhotos?.(); clearNeighbors(); api.refreshGrid?.(); }
      if (value) swipeRaster?.clear();
      else api.resumePhoto?.();
      if (record && changed) save();
    }
    function update(data) {
      current = data; resetDismiss(); stopSwipe(); stopZoom(); cancelTap();
      if (!enabled()) { save(); return; }
      pointers.clear(); gesture = pinch = null; zoom(1);
      viewer.dataset.gridOrigin = String(Boolean(gridOrigin));
      $('.mobile-grid-heading').inert = !grid; $('.mobile-grid-heading').setAttribute('aria-hidden',String(!grid));
      panel.inert=!locationOpen||grid;panel.setAttribute('aria-hidden',String(!locationOpen||grid));strip.inert=!grid;
      $('#mobile-photo-back .button-label').textContent = 'Back';
      $('#mobile-photo-count').textContent = data.photos.length ? `${data.index + 1} of ${data.photos.length}` : 'No photos';
      $('#mobile-grid-back .button-label').textContent = 'Back';
      renderGridTitle();
      if (gridOrigin) { strip.scrollTop = gridOrigin.scroll.top; strip.scrollLeft = gridOrigin.scroll.left; }
      const previousEvent = data.scoped ? null : eventPhotoTarget(data.photos, api.days(), data.day.id, -1);
      const nextEvent = data.scoped ? null : eventPhotoTarget(data.photos, api.days(), data.day.id, 1);
      const eventName = eventWord() === 'stop' ? 'City' : 'Day';
      const eventNav = $('.mobile-photo-event-nav');
      eventNav.hidden = Boolean(data.scoped || !previousEvent && !nextEvent);
      eventNav.setAttribute('aria-label', `Browse photo ${eventName === 'City' ? 'cities' : 'days'}`);
      // The map, picker and location sheet say Stop/Day; the viewer uses the same word.
      $('#mobile-photo-event-label').textContent = `${eventWord('title')} ${data.day.number} · ${data.day.title}`;
      for (const [direction, target] of [['previous', previousEvent], ['next', nextEvent]]) {
        const button = $(`#mobile-photo-${direction}-event`);
        button.disabled = !target;
        // Each jump names where it goes: the city for stays, the numbered day otherwise.
        $(`#mobile-photo-${direction}-event .button-label`).textContent = !target ? eventWord('title') : eventName === 'City' && target.day.title ? target.day.title : `${eventWord('title')} ${target.day.number}`;
        const label = `${direction === 'previous' ? 'Previous' : 'Next'} ${eventName.toLowerCase()}${target ? ` · ${target.day.title}` : ''}`;
        button.setAttribute('aria-label', label); button.title = label;
      }
      const photo = data.photos[data.index];
      $('#mobile-photo-time').textContent = photo?.mediaType === 'video' ? photo.title || photo.caption : (root.JOURNEY_ATLAS_UTILS?.displayTakenAt?.(photo?.takenAt) ?? photo?.takenAt) || data.day.date;
      $('#mobile-photo-prev').disabled = data.index <= 0;
      $('#mobile-photo-next').disabled = data.index >= data.photos.length - 1;
      $('#mobile-photo-location').disabled = !photo;
      $('#mobile-photo-grid').disabled = !data.photos.length;
      $('#mobile-photo-grid').setAttribute('aria-label', data.collectionLabel ? `Show ${data.collectionLabel} collection` : `Show this ${eventWord()}'s photos and videos`);
      $('#photo-location-title').textContent = photo?.locationLabel || (photo?.mediaType === 'video' ? 'Video location' : 'Photo location');
      $('#mobile-photo-location .location-hint').textContent = photo?.caption || photo?.description ? 'Details & location' : photo?.mediaType === 'video' ? 'Video location' : 'Photo location';
      $('#photo-location-subtitle').textContent = Number.isFinite(photo?.lng) && Number.isFinite(photo?.lat) ? `${eventWord('title')} ${data.day.number} · ${data.day.title}` : api.destinationName?.(data.day) ? `No exact photo location · showing ${api.destinationName(data.day)}` : 'No saved photo location';
      if (grid) clearNeighbors(); else refreshNeighbors();
      measure(); transform(pendingSwipeOffset ?? 0); save();
    }
    function prepareOpen() {
      if (!restoring && !dialog.open && !preparedEntry) preparedEntry = snapshot();
    }
    function open(options = {}) {
      if (!dialog.open) {
        if (!restoring) {
          // Entry may settle an arrival or select a different event before
          // showing the dialog. Keep the map from before those operations.
          if (preparedEntry) {
            history.replaceState({...history.state, mobileAtlas:preparedEntry}, '', location.href);
            previousState = preparedEntry;
          } else save();
          history.pushState({...history.state}, '', location.href);
        }
        preparedEntry = null;
        if (overlay) { const previousOverlay = overlay; overlay = null; overlayDepth = 0; $(`#${previousOverlay}`).close(); }
        viewerDepth = 1;
        if (!restoring) gridOrigin = null;
        if (!enabled()) return;
        locationOpen = false; grid = Boolean(options.grid && enabled()); viewer.dataset.grid = String(grid); setChrome(true); revealTo(0);
        panel.inert = true; panel.setAttribute('aria-hidden','true'); strip.inert = !grid; stage.inert = grid; $('.mobile-photo-header').inert = $('.mobile-photo-footer').inert = grid;
        $('#mobile-photo-location').setAttribute('aria-expanded','false');
        $('#mobile-photo-location .location-hint').textContent = 'Photo location';

      }
    }
    function closed() {
      cancelMorph();
      setMotionBoost(false);
      swipeRaster?.clear();
      scale = 1; panX = panY = 0; viewer.dataset.zoomed = 'false';
      cancelTap();
      stopLocation(); api.pauseLocation?.();
      resetDismiss();
      gridOrigin = null; viewer.dataset.gridOrigin = 'false';
      clearNeighbors();
      stopSwipe(); stopZoom(); pointers.clear(); gesture = pinch = null; lastTap = null;
      if (!restoring && history.state?.mobileAtlas?.viewer) history.go(-Math.max(1, viewerDepth + (history.state.mobileAtlas.overlayDepth || 0)));
    }
    window.addEventListener('popstate', event => {
      cancelTap();
      backPending = false; cancelMorph(); resetDismiss();
      const state = event.state?.mobileAtlas;
      if (!state) return;
      // A Places/gallery entry can change while this atlas snapshot is identical.
      // Leave its camera and focused input alone; that surface restores itself.
      if (JSON.stringify(state) === JSON.stringify(previousState) && !afterDismiss) return;
      const old = previousState; restoring = true;
      gridOrigin = state.gridOrigin || null;
      const collectionChanged = JSON.stringify(api.collection?.() || null) !== JSON.stringify(state.collection || null);
      // A conversation can browse an explicit collection across days. Closing
      // it reveals the current photograph, not the image saved before opening.
      const returningFromViewerOverlay = Boolean(old?.viewer && state.viewer && old.overlay && !collectionChanged);
      const leavingViewer = Boolean(old?.viewer && !state.viewer);
      const sidebarPhoto = !old?.viewer && old?.overlay === 'comments-dialog' && !state.viewer ? api.sidebarPhoto?.() : null;
      viewerDepth = state.depth || 0; overlayDepth = state.overlayDepth || 0;
      const oldOverlay = overlay; overlay = state.overlay || null;
      if (oldOverlay && oldOverlay !== overlay) $(`#${oldOverlay}`).close();
      const targetDay = sidebarPhoto?.dayId || (leavingViewer || returningFromViewerOverlay ? current.day?.id || state.dayId : state.dayId);
      const returnMap = leavingViewer && state.mapView?.dayId === targetDay ? state.mapView : null;
      if(api.day().id !== targetDay || !returnMap && state.scope === 'day' && api.scope() !== 'day') api.selectDay(targetDay);
      const targetTab = state.tab;
      if ($('.atlas-shell').dataset.mobileTab !== targetTab) api.tab(targetTab, {preserveCamera:Boolean(returnMap)});
      if(!state.viewer && state.scope === 'journey' && !old?.viewer && !sidebarPhoto)api.overview();
      if (state.viewer) {
        if (!returningFromViewerOverlay) {
          if (!dialog.open || current.day?.id !== state.viewerDay || collectionChanged) api.openDay(state.viewerDay, {grid:state.layer === 'grid',collection:state.collection});
          if (collectionChanged || !(old?.viewer && old.viewerDay === state.viewerDay) || old.layer !== state.layer) api.selectPhoto(state.index || 0);
        }
        if (enabled()) {
          setLocation(state.layer === 'location', false); setGrid(state.layer === 'grid', false);
          if (grid && state.gridScroll) { strip.scrollTop = state.gridScroll.top; strip.scrollLeft = state.gridScroll.left; }
        }
      } else if (dialog.open) { dialog.close(); fromAlbum=false; }
      if (returnMap) api.restoreMapView?.(returnMap);
      if (overlay) {
        api.restoreOverlay(overlay);
        // Native dialog reopening focuses its first control and can reset the
        // scroller even when all of the underlying content stayed mounted.
        const scroll = overlayScrolls.get(overlay) || state.overlayScroll;
        if (scroll) { $(`#${overlay}`).scrollTop = scroll.top; $(`#${overlay}`).scrollLeft = scroll.left; }
      }
      if(state.viewer && old?.layer === 'grid' && state.layer !== 'grid')$('#mobile-photo-grid').focus({preventScroll:true});
      else if(state.viewer && old?.layer === 'location' && state.layer !== 'location')$('#mobile-photo-location').focus({preventScroll:true});
      renderDay();
      restoring = false; previousState = state;
      api.viewChanged?.();
      // Direct cross-event browsing deliberately changes the returning event.
      // Save that actual return, so the next viewer cannot resurrect an old day.
      if (leavingViewer || sidebarPhoto) save();
      if (afterDismiss) { const after = afterDismiss; afterDismiss = null; after(); save(); }
    });
    function finishPhotoReveal() {
      const photo = current.photos[current.index];
      if (!enabled() || !dialog.open || grid || reduced.matches || !photo || photo.mediaType === 'video' ||
          img.dataset.photoState !== 'ready' || img.dataset.photoReveal === 'instant') return;
      // Direct manipulation takes over from the idle reveal. Source selection
      // still chooses its own reveal policy for the next photograph.
      img.dataset.photoReveal = 'instant';
      swipeRaster?.prepareAll();
    }
    function pointerDown(event) {
      if (!enabled() || grid || event.button > 0) return;
      if (morphLeaving) return;
      cancelMorph();
      // Only discard the click generated by this drag. A fresh tap (including
      // a tap on Close immediately after dragging) must always be accepted.
      suppressClick = false;
      const locationHeader = event.currentTarget === locationHeading;
      if ((!locationHeader && event.target.closest('button:not(#mobile-photo-location)')) || nativeVideoControl(event)) return;
      resetDismiss();
      const offset = stopSwipe(event.currentTarget === stage && scale === 1);
      flushZoomGesture();
      stopZoom(); stopLocation(true);
      refreshNeighbors();
      pointers.set(event.pointerId, {x:event.clientX,y:event.clientY});
      // Keep button-origin capture on that button: native taps still reach it,
      // and drag events bubble to the header without a capture-transfer cancel.
      const capture = locationHeader && event.target.closest('button') || event.currentTarget;
      capture.setPointerCapture(event.pointerId);
      // The whole location header, including its Close control, is a sheet
      // handle. A second finger cancels that drag instead of zooming the photo.
      if (pointers.size >= 2 && (locationHeader || gesture?.locationHeader)) {
        gesture = pinch = null; cancelTap(); suppressClick = true;
        animateLocation(); revealTo(locationOpen ? locationHeight : 0); return;
      }
      if (pointers.size === 2) {
        if (current.photos[current.index]?.mediaType === 'video') { gesture = null; cancelTap(); suppressClick = true; return; }
        if (event.currentTarget === stage && !gesture?.handle) finishPhotoReveal();
        // A pinch takes ownership of the visible translation, not the swipe's
        // old endpoint. Subsequent focal zoom keeps that image point anchored.
        if (offset) { panX += offset; transform(); }
        const [a,b] = [...pointers.values()];
        cachedStageRect = stage.getBoundingClientRect();
        zoomActive = true; setMotionBoost(true);
        pinch = {distance:Math.hypot(a.x-b.x,a.y-b.y),scale,x:panX,y:panY,center:photoPoint((a.x+b.x)/2,(a.y+b.y)/2)};
        gesture = null; cancelTap(); suppressClick = true; return;
      }
      if (pointers.size > 2) return;
      gesture = {x:event.clientX,y:event.clientY,time:performance.now(),axis:null,dx:0,dy:0,width:stage.clientWidth,startReveal:reveal,panX,panY,swipeOffset:offset,handle:event.currentTarget !== stage,locationHeader};
    }
    function pointerMove(event) {
      if (!pointers.has(event.pointerId)) return;
      pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
      if (pinch) {
        queueZoomGesture();
        return;
      }
      if (!gesture) return;
      gesture.dx = event.clientX-gesture.x; gesture.dy = event.clientY-gesture.y;
      if (gesture.locationHeader && Math.hypot(gesture.dx, gesture.dy) >= 9) {
        suppressClick = true;
      }
      if (!gesture.axis) {
        // A heading has no horizontal navigation. Keep listening through a
        // sideways start and accept a natural diagonal downward pull.
        gesture.axis = gesture.locationHeader
          ? (Math.abs(gesture.dy) >= 9 && Math.abs(gesture.dy) >= Math.abs(gesture.dx) * .75 ? 'y' : null)
          : gestureAxis(gesture.dx, gesture.dy);
        gesture.dismiss = gesture.axis === 'y' && gesture.dy > 0 && !gesture.handle &&
          scale === 1 && !locationOpen && gesture.startReveal === 0 &&
          current.photos[current.index];
      }
      if (!gesture.axis) return;
      if (gesture.axis === 'y' && gesture.swipeOffset) {
        settleSwipe(gesture.swipeOffset); gesture.swipeOffset = 0;
      }
      cancelTap();
      suppressClick = true;
      if (scale > 1 && !gesture.handle) { queueZoomGesture(); return; }
      if (gesture.dismiss) { setMotionBoost(true); dragDismiss(gesture.dx, gesture.dy); return; }
      if (gesture.axis === 'x' && !gesture.handle) {
        setMotionBoost(true);
        finishPhotoReveal();
        const edge = gesture.dx > 0 ? current.index === 0 : current.index === current.photos.length-1;
        const offset = gesture.swipeOffset + gesture.dx * (edge ? .2 : 1);
        const fit = mediaFit();
        // Push immediately to the 120 Hz OffscreenCanvas worker with exact fit
        // coordinates so dragging never waits on 60 Hz rAF or jumps vertically.
        swipeRaster?.pose?.({ dx: offset, panX: 0, panY: 0, zoomScale: 1, fitY: fit.y, fitScale: fit.fit, gap: 16 });
        queueSwipe(offset, gesture.width);
      } else if (gesture.axis === 'y' && current.photos.length) {
        setMotionBoost(true);
        setChrome(true); queueReveal(gesture.startReveal - gesture.dy);
      }
    }
    function pointerEnd(event) {
      if (!pointers.has(event.pointerId)) return;
      // Commit the last sampled position before a finger disappears, even if
      // release precedes the next animation frame. Close/reset cancels instead.
      flushZoomGesture();
      pointers.delete(event.pointerId);
      const cancelled = event.type !== 'pointerup';
      if (cancelled) cancelTap();
      if (pinch) {
        suppressClick = true;
        if (cancelled) pointers.clear();
        if (pointers.size < 2) {
          pinch = null; cachedStageRect = null; zoomActive = false; setMotionBoost(false);
          zoom(scale < 1.1 ? 1 : scale);
          const remaining = [...pointers.values()][0];
          gesture = remaining && scale > 1 ? {x:remaining.x,y:remaining.y,time:performance.now(),axis:null,dx:0,dy:0,startReveal:reveal,panX,panY,handle:false} : null;
        }
        return;
      }
      const action = gesture; gesture = null;
      if (!action) { setMotionBoost(false); return; }
      if (!action.axis && locationVisualHeight !== null) {
        setMotionBoost(false); animateLocation(); revealTo(locationOpen ? locationHeight : 0); return;
      }
      if (!action.axis && action.swipeOffset) { settleSwipe(action.swipeOffset); return; }
      if (scale > 1 && !action.handle) { setMotionBoost(false); return; }
      if (action.dismiss) { settleDismiss(action, cancelled); return; }
      if (action.axis === 'x' && !action.handle) {
        const delta = cancelled ? 0 : swipeStep(action.dx, performance.now()-action.time, stage.clientWidth, current.index, current.photos.length);
        const offset = action.swipeOffset + action.dx + delta * (stage.clientWidth + 16);
        if (delta) {
          // Hold the release offset through updateViewer() -> update() -> measure()
          // so neither native DOM nor the 120 Hz OffscreenCanvas snaps to 0 for a frame.
          pendingSwipeOffset = offset;
          try { api.move(delta); } finally { pendingSwipeOffset = null; }
        }
        settleSwipe(delta ? offset : action.swipeOffset + action.dx * (current.index === 0 && action.dx > 0 || current.index === current.photos.length - 1 && action.dx < 0 ? .2 : 1));
      } else if (action.axis === 'y') {
        setMotionBoost(false);
        const target = cancelled ? locationOpen : action.dy < -35 ? true : action.dy > 35 ? false : reveal > locationHeight*.45;
        setLocation(target);
      } else {
        setMotionBoost(false);
      }
    }
    dialog.addEventListener('pointerdown', event => {
      if (!gesture?.locationHeader || pointers.has(event.pointerId)) return;
      // The registered photo/header surfaces already arbitrate two fingers.
      // A second touch on the map or body must also cancel the header pull,
      // while retaining that surface's native interaction.
      if (event.target.closest('.photo-location-heading,#mobile-photo-location') ||
          event.target.closest('.photo-stage') && !event.target.closest('button') && !nativeVideoControl(event)) return;
      gesture = pinch = null; cancelTap(); suppressClick = true;
      animateLocation(); revealTo(locationOpen ? locationHeight : 0);
    }, true);
    [stage,$('#mobile-photo-location'),locationHeading].forEach(node => {
      node.addEventListener('pointerdown',pointerDown);node.addEventListener('pointermove',pointerMove);
      node.addEventListener('pointerup',pointerEnd);node.addEventListener('pointercancel',pointerEnd);
      node.addEventListener('lostpointercapture',pointerEnd);
      node.addEventListener('click', event => {
        const dragged = suppressClick; suppressClick = false;
        if (dragged && event.detail !== 0 && (node === locationHeading || !event.target.closest('button:not(#mobile-photo-location)'))) {
          event.preventDefault(); event.stopImmediatePropagation();
        }
      }, true);
    });
    function nativeVideoControl(event) {
      const video = event.target.closest('video');
      if (!video) return false;
      if (document.fullscreenElement === video || video.webkitDisplayingFullscreen) return true;
      if (!video.controls) return false;
      // Native controls are in a closed browser shadow tree. Leave their lower
      // touch strip alone; the rest of the video uses the gallery gestures.
      return event.clientY >= video.getBoundingClientRect().bottom - 56;
    }
    stage.addEventListener('click', event => {
      if (!enabled() || event.target.closest('button') || nativeVideoControl(event) || grid) return;
      if (current.photos[current.index]?.mediaType === 'video') {
        event.preventDefault(); cancelTap();
        if (chrome && locationOpen) setLocation(false);
        setChrome(!chrome); return;
      }
      const now = performance.now();
      if (lastTap && now-lastTap.time < 280 && Math.hypot(event.clientX-lastTap.x,event.clientY-lastTap.y) < 40) { cancelTap(); toggleZoom(event); }
      else {
        cancelTap(); lastTap={time:now,x:event.clientX,y:event.clientY};
        tapTimer = setTimeout(() => {
          const visible = !chrome;
          cancelTap();
          if (!visible && locationOpen) setLocation(false);
          setChrome(visible);
        }, 280);
      }
    });
    function photoPoint(x, y) {
      const rect = cachedStageRect || stage.getBoundingClientRect();
      return {x:x-rect.left-rect.width/2,y:y-rect.top-rect.height/2-mediaFit().y};
    }
    $('.photo-close').addEventListener('click', event => {
      if (!enabled()) return;
      event.preventDefault(); event.stopImmediatePropagation(); cancelTap(); leave();
    }, true);
    window.addEventListener('keydown', event => {
      // Making the focused control inert can move focus out of the viewer.
      if (enabled() && dialog.open && !overlay && event.key === 'Tab' && !chrome) setChrome(true);
    });
    // The event header owns city/day jumps; image gestures always browse or pan
    // photographs. Starting on a button remains a normal tap, never a swipe.
    let eventGesture = null;
    const eventNav = $('.mobile-photo-event-nav');
    eventNav.addEventListener('pointerdown', event => {
      if (!enabled() || grid || current.scoped || event.button > 0 || event.isPrimary === false || event.target.closest('button')) return;
      eventGesture = {id:event.pointerId, x:event.clientX, y:event.clientY, time:performance.now(), dx:0, dy:0};
      eventNav.setPointerCapture(event.pointerId);
    });
    eventNav.addEventListener('pointermove', event => {
      if (!eventGesture || eventGesture.id !== event.pointerId) return;
      eventGesture.dx = event.clientX - eventGesture.x; eventGesture.dy = event.clientY - eventGesture.y;
    });
    const finishEventSwipe = event => {
      if (!eventGesture || eventGesture.id !== event.pointerId) return;
      const action = eventGesture; eventGesture = null;
      if (event.type === 'pointercancel' || gestureAxis(action.dx, action.dy) !== 'x') return;
      const delta = swipeStep(action.dx, performance.now() - action.time, eventNav.clientWidth, 1, 3);
      if (delta && eventPhotoTarget(current.photos, api.days(), current.day.id, delta)) api.moveEvent?.(delta);
    };
    eventNav.addEventListener('pointerup', finishEventSwipe);
    eventNav.addEventListener('pointercancel', finishEventSwipe);
    $('#mobile-photo-previous-event').onclick=()=>api.moveEvent?.(-1);
    $('#mobile-photo-next-event').onclick=()=>api.moveEvent?.(1);
    $('#mobile-photo-location').onclick=()=>setLocation(!locationOpen);
    $('#mobile-location-close').onclick=()=>setLocation(false);
    $('#mobile-photo-grid').onclick=()=>setGrid(true);
    $('#mobile-grid-back').onclick=back;
    $('#mobile-photo-back').onclick=leave;
    $('#mobile-photo-prev').onclick=()=>api.move(-1);$('#mobile-photo-next').onclick=()=>api.move(1);
    dialog.addEventListener('cancel',event=>{if(!enabled())return;event.preventDefault();if(locationOpen&&!grid)setLocation(false);else back();});
    $('#mobile-back').onclick=()=>$('.atlas-shell').dataset.mobileTab==='map'?overview():navigate('map');
    $('#mobile-day-picker').onclick=()=>navigate($('.atlas-shell').dataset.mobileTab==='route'?'map':'route');
    $('#mobile-previous-day').onclick=()=>{api.stepDay(-1);save();};$('#mobile-next-day').onclick=()=>{api.stepDay(1);save();};
    $('#mobile-day-details').onclick=()=>{navigate(api.scope()==='journey'?'route':'story');$('.story-panel').scrollTop=0;};
    $('#mobile-day-photos').onclick=()=>api.scope()==='journey'?api.album():openGrid(api.day().id);
    $('#mobile-story-expand').onclick=()=>navigate('map');
    $('#mobile-journey-actions').onclick=event=>{
      const action=event.target.closest('[data-journey-action]')?.dataset.journeyAction;if(!action)return;
      // Whole-trip map, the album and the catalog have their own controls
      // (header Back, the Photos button, the home wordmark); this list holds
      // only what has no other home. Photo access hides Unlock when not needed.
      if(action==='unlock')window.JOURNEY_ATLAS_AUTH?.showPrompt();
      else if(action==='about')presentOverlay('notes-dialog');
    };
    media.addEventListener('change',()=>{
      swipeRaster?.clear();
      cancelTap();
      resetDismiss(); stopSwipe(); pointers.clear(); gesture = pinch = null; stopZoom();
      if (dialog.open) api.layoutChanged?.(current.photos[current.index]?.id);
      if (!enabled()) {viewer.dataset.zoomed='false';setGrid(false,false);setLocation(false,false);setChrome(true);panel.inert=false;panel.removeAttribute('aria-hidden');strip.inert=false;img.style.transform='';neighbors.forEach(({node})=>node.hidden=true);if(dialog.open)api.location();}
      else if(dialog.open) {
        if(!history.state?.mobileAtlas?.viewer || !history.state.mobileAtlas.depth) {
          history.replaceState({...history.state,mobileAtlas:{...snapshot(),viewer:false,depth:0}},'',location.href);
          history.pushState({...history.state},'',location.href);viewerDepth=1;
        }
        update(current);
      }
      if(replayState)replayControlsChanged(replayState);
      renderDay();save();
    });
    window.addEventListener('resize',()=>{swipeRaster?.clear();cancelTap(); resetDismiss(); stopSwipe(); pointers.clear(); gesture = pinch = null; videoElement.controls = !enabled() || chrome; measure();measureReplay();});
    new ResizeObserver(()=>{ $('.map-panel').style.setProperty('--day-summary-height',`${$('.mobile-day-summary').offsetHeight}px`); }).observe($('.mobile-day-summary'));
    save();
    return {enabled,presentOverlay,dismissOverlay,renderDay,tabChanged,update,preparePhoto,prepareOpen,open,closed,openGrid,replayControlsChanged,locationVisible:()=>locationOpen,gridVisible:()=>enabled()&&grid,gridOrigin:()=>enabled()?gridOrigin:null,
      fromAlbum:()=>{fromAlbum=true;},selectedDay:()=>navigate('map'),gridSelected:origin=>{if(!grid)return;setGrid(false);if(origin&&!reduced.matches&&enabled())morph(origin);},restoring:()=>restoring, keyTarget:event=>enabled()&&(grid||event.target.closest('#photo-map'))};
  }
  const exported = {gestureAxis,swipeStep,panLimit,eventPhotoTarget,create};
  if (typeof module !== 'undefined' && module.exports) module.exports = exported;
  else root.JOURNEY_ATLAS_MOBILE = exported;
})(typeof window !== 'undefined' ? window : globalThis);

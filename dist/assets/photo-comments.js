(function (root) {
  'use strict';
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const MAX_COMMENT = 1000;
  const uuid = () => root.crypto?.randomUUID?.() || `visitor-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  function displayName(value) {
    const name = String(value || '').trim();
    if (!name || name.length > 40) throw new Error('Choose a name between 1 and 40 characters.');
    return name;
  }
  function initials(name) { return Array.from(String(name || '').trim())[0]?.toLocaleUpperCase() || '·'; }
  function commentState(value, busy = false) {
    const text = String(value || '');
    return { count: text.length, remaining: MAX_COMMENT - text.length, valid: Boolean(text.trim()) && text.trim().length <= MAX_COMMENT && !busy };
  }
  function photoNavigation(photos, id) {
    const index = photos.findIndex(photo => photo.id === id);
    const photograph = photo => !photo.mimeType && photo.mediaType !== 'video';
    return { index, count: photos.length, previous: index > 0 ? photos.slice(0, index).reverse().find(photograph) || null : null, next: index >= 0 ? photos.slice(index + 1).find(photograph) || null : null };
  }
  function photoTitle(photo, day = {}) {
    // Accessibility descriptions are not captions. Keep owner-written text and
    // the same capture-time fallback as the presenting viewer.
    return root.JOURNEY_ATLAS_UTILS?.photoCaption?.(photo || {}, day) || photo?.caption || (root.JOURNEY_ATLAS_UTILS?.displayTakenAt?.(photo?.takenAt) ?? photo?.takenAt) || 'Photograph';
  }
  function photoCollection(value, fallback = []) {
    return Array.isArray(value) ? { photos: value, label: '' } : value && Array.isArray(value.photos) ? { photos: value.photos, label: value.label || '' } : { photos: fallback, label: '' };
  }
  // Shared pull-down-to-close for sheets that cover part of the screen: the
  // conversation, recent comments and the map photo card. `isOpen` lets a
  // non-dialog surface opt in, `property` names the CSS offset it animates and
  // `vertical` ignores drags that travel further sideways than down (for a
  // surface whose content also swipes left and right).
  function bindDismissGesture(surface, heading, close, { isOpen = () => surface.open, property = '--comments-drag-y', vertical = false } = {}) {
    let drag = null, suppressClick = false, releaseBoost = null;
    function reset() {
      if (!drag && !surface.dataset.dragging) { releaseBoost?.(); releaseBoost = null; return; }
      const previous = drag; drag = null;
      suppressClick ||= Boolean(previous?.moved);
      delete surface.dataset.dragging;
      surface.style.removeProperty(property);
      surface.style.removeProperty('--sheet-drag-progress');
      releaseBoost?.(); releaseBoost = null;
      if (previous?.capture.hasPointerCapture?.(previous.id)) previous.capture.releasePointerCapture(previous.id);
    }
    surface.addEventListener('pointerdown', event => {
      // A second finger may land in the conversation or composer, outside the
      // heading listener. Cancel only the active drag; leave that touch native.
      if (drag && event.pointerId !== drag.id) reset();
    }, true);
    heading.addEventListener('pointerdown', event => {
      if (drag && drag.id !== event.pointerId) { reset(); return; }
      if (!isOpen() || event.isPrimary === false || event.button !== 0) return;
      suppressClick = false;
      // Button capture preserves its native tap target while drag events still
      // bubble to the header, even if an initial sideways wobble leaves it.
      const capture = event.target.closest('button,a') || heading;
      const now = () => root.performance?.now ? root.performance.now() : Date.now();
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, time: now(), distance: 0, active: false, moved: false, capture };
      capture.setPointerCapture?.(event.pointerId);
    });
    heading.addEventListener('pointermove', event => {
      if (!drag || event.pointerId !== drag.id) return;
      const y = event.clientY - drag.y;
      drag.moved ||= Math.hypot(event.clientX - drag.x, y) >= 8;
      if (!drag.active) {
        // Sideways thumb wobble is harmless on a header; it must not lock out
        // the downward drag the traveler makes next.
        if (y < 8 || vertical && y <= Math.abs(event.clientX - drag.x)) return;
        drag.active = true; surface.dataset.dragging = 'true';
        const height = surface.getBoundingClientRect().height;
        drag.span = Math.max(160, height * .6);
        drag.threshold = Math.min(96, Math.max(64, height * .16));
        releaseBoost = root.JOURNEY_ATLAS_120HZ?.acquireBoost?.() || null;
      }
      event.preventDefault();
      drag.distance = Math.max(0, y);
      surface.style.setProperty(property, `${drag.distance}px`);
      surface.style.setProperty('--sheet-drag-progress', String(Math.min(1, drag.distance / drag.span)));
    });
    heading.addEventListener('pointerup', event => {
      if (!drag || event.pointerId !== drag.id) return;
      const threshold = drag.threshold ?? Math.min(96, Math.max(64, surface.getBoundingClientRect().height * .16));
      const distance = Math.max(0, event.clientY - drag.y);
      const elapsed = (root.performance?.now ? root.performance.now() : Date.now()) - drag.time;
      const flick = elapsed >= 25 && distance >= 44 && distance / elapsed > .65;
      const shouldClose = drag.active && (distance >= threshold || flick);
      suppressClick = drag.moved || Math.hypot(event.clientX - drag.x, event.clientY - drag.y) >= 8;
      // Keep a committed drag in place until history dismisses the surface.
      // Small or cancelled gestures return to their resting position via CSS.
      if (shouldClose) { drag = null; releaseBoost?.(); releaseBoost = null; close(); } else reset();
    });
    heading.addEventListener('pointercancel', reset);
    heading.addEventListener('lostpointercapture', () => { if (drag) reset(); });
    heading.addEventListener('click', event => {
      if (!suppressClick || event.detail === 0) return;
      suppressClick = false;
      event.preventDefault(); event.stopImmediatePropagation();
    }, true);
    surface.addEventListener('close', reset);
    return { reset };
  }
  // The visitor's stable local identity survives a session; demo access does not.
  // Neither record is a private-photo credential or changes the real auth service.
  function createIdentityStore(storage, session, makeId = uuid) {
    const key = 'atlas-experience-visitor-v2', accessKey = 'atlas-experience-access-v2';
    let visitor = null, access = false;
    try { const saved = JSON.parse(storage?.getItem(key) || 'null'); if (typeof saved?.id === 'string' && saved.id && typeof saved.name === 'string') visitor = { id: saved.id, name: displayName(saved.name) }; } catch { /* Fresh visitor if storage is absent or corrupt. */ }
    try {
      if (!visitor) {
        const previous = JSON.parse(session?.getItem('atlas-experience-visitor-v1') || 'null');
        if (typeof previous?.id === 'string' && previous.id && typeof previous.name === 'string') {
          visitor = { id: previous.id, name: displayName(previous.name) };
          storage?.setItem(key, JSON.stringify(visitor)); session?.setItem(accessKey, visitor.id); session?.removeItem('atlas-experience-visitor-v1');
        }
      }
      access = Boolean(visitor && session?.getItem(accessKey) === visitor.id);
    } catch { /* In-memory access is still usable. */ }
    return {
      get: () => visitor,
      allowed: () => access,
      save(name, grantAccess = false) {
        const next = { id: visitor?.id || makeId(), name: displayName(name) };
        let persistent = true;
        try { storage.setItem(key, JSON.stringify(next)); } catch { persistent = false; }
        visitor = next;
        if (grantAccess) { access = true; try { session?.setItem(accessKey, visitor.id); } catch { /* Current-page access remains available. */ } }
        return { visitor, persistent };
      },
      lock() { access = false; try { session?.removeItem(accessKey); } catch { /* No persisted access to clear. */ } }
    };
  }
  const icons = {
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    comment: '<path d="M20 11.5a8 8 0 0 1-8 8H5l-3 2 1.5-5A8 8 0 1 1 20 11.5Z"/>',
    back: '<path d="m14 6-6 6 6 6"/>', next: '<path d="m10 6 6 6-6 6"/>',
    arrow: '<path d="m7 11 5-5 5 5M12 6v13"/>',
    more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    pin: '<path d="M18 10c0 5-6 11-6 11S6 15 6 10a6 6 0 1 1 12 0Z"/><circle cx="12" cy="10" r="2"/>'
  };
  const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.comment}</svg>`;
  function create(options) {
    const $ = selector => document.querySelector(selector);
    const preview = Boolean(options.preview), live = Boolean(options.live), enabled = preview || live, dialog = $('#comments-dialog'), unlock = $('#experience-unlock'), bar = $('#experience-bar');
    if (!dialog || !unlock || !bar) return { photoChanged() {}, update() {}, start() {} };
    let storage, session;
    try { storage = root.localStorage; } catch { /* Browser restrictions are reflected when a write is attempted. */ }
    try { session = root.sessionStorage; } catch { /* Current-page visitor state remains usable. */ }
    let identity = live ? options.store().identity : createIdentityStore(storage, session);
    const script = document.querySelector('script[src*="/photo-comments.js"]');
    const assetBase = new URL('.', script?.src || location.href);
    let currentPhoto = null, journeyId = '', store, lastPhotoId = '', afterUnlock = null, unlockMode = 'unlock', busy = false, editingId = '', deleted = null, photoOpener = null;
    const transientDrafts = new Map(), persistedDrafts = new Map(), editsByPhoto = new Map();
    const renderedRows = new Map();
    let renderedThread = '', emptyMarkup = '';
    let loadState = 'idle', loadRevision = 0, thumbnailKey = '', identityRequired = false, unsubscribeStore, visibility, revealCommentId = '';
    const draftKey = (photoId = currentPhoto?.id) => `photo-comment:${photoId}`;
    const fallbackKey = key => `${journeyId}:${key}`;
    function readDraft(key, fallback = '') {
      if (transientDrafts.has(fallbackKey(key))) { const value = transientDrafts.get(fallbackKey(key)); return typeof value === 'string' ? value : fallback; }
      try { const value = store?.draft(key); persistedDrafts.set(fallbackKey(key), value ?? null); return typeof value === 'string' ? value : fallback; } catch { return fallback; }
    }
    function saveDraft(key, value) {
      const scoped = fallbackKey(key);
      transientDrafts.set(scoped, value);
      // Only confirmed writes are memoized; a failed save must remain retryable.
      if (persistedDrafts.has(scoped) && persistedDrafts.get(scoped) === value) return true;
      try { store.draft(key, value); persistedDrafts.set(scoped, value); return true; } catch { return false; }
    }
    function present(id) {
      if ($(`#${id}`).open) return;
      const overlays = root.JOURNEY_ATLAS_MOBILE_UI;
      if (overlays?.presentOverlay) overlays.presentOverlay(id); else $(`#${id}`).showModal();
    }
    function dismiss(id, after) {
      const surface = $(`#${id}`);
      if (!surface.open) { after?.(); return; }
      const overlays = root.JOURNEY_ATLAS_MOBILE_UI;
      if (overlays?.dismissOverlay) overlays.dismissOverlay(id, after); else { surface.close(); after?.(); }
    }
    const status = (message = '', error = false) => { const node = $('#comment-status'); node.textContent = message; node.dataset.error = String(error); };
    function announce(message, error = false) { const node = $('#experience-status'); if (node) { node.textContent = message; node.dataset.error = String(error); } }
    function mount() {
      bar.className = 'experience-bar';
      bar.innerHTML = `<span class="experience-preview-label">UX preview</span><div class="experience-switch" role="group" aria-label="Preview feature"><button id="experience-places" type="button">${icon('pin')}<span>Places</span></button><button id="experience-comments" type="button">${icon('comment')}<span>Comments</span></button></div><details class="experience-menu"><summary aria-label="Preview options">${icon('more')}</summary><div><p>Changes stay in this browser.</p><button id="experience-reset" type="button">Reset preview edits…</button><a id="experience-exit">Exit preview</a></div></details><span id="experience-status" role="status"></span>`;
      dialog.innerHTML = `<header class="comments-heading"><span class="comments-drag-handle" aria-hidden="true"></span><div class="comments-heading-label"><h2 id="comments-title">Photo comments</h2><span id="comments-heading-count" hidden></span></div><button id="close-comments" class="comments-icon-button" type="button" aria-label="Close comments">${icon('close')}</button></header><section class="comments-photo-context" aria-label="Current photograph"><button id="comments-view-photo" class="comments-photo-preview" type="button" aria-label="Return to photograph"><img id="comments-photo-image" alt=""/><span>${icon('comment')}</span></button><div><p id="comments-photo-title"></p><span id="comments-photo-position"></span></div><div class="comments-photo-navigation"><button id="comments-previous-photo" class="comments-icon-button" type="button" aria-label="Previous photograph">${icon('back')}</button><button id="comments-next-photo" class="comments-icon-button" type="button" aria-label="Next photograph">${icon('next')}</button></div></section><div class="comments-meta"><span id="comments-count"></span><span>${live ? 'Shared with people who have photo access' : 'Saved in this browser'}</span></div><div id="comments-thread" class="comments-thread" tabindex="-1"><div id="comments-list" class="comments-list" tabindex="-1" aria-busy="false"></div><div class="comments-load-status" role="status"><span id="comments-loading"></span><button id="comments-retry" type="button" hidden>Try again</button></div><button id="comments-load-more" class="comments-load-more" type="button" hidden>Load more comments</button></div><div id="comment-undo" class="comment-undo" hidden><span>Comment deleted.</span><button id="comment-undo-button" type="button">Undo</button><button id="comment-undo-dismiss" class="comments-icon-button" type="button" aria-label="Dismiss undo">${icon('close')}</button></div><form id="comment-form" class="comment-form"><div class="comment-byline"><span id="comment-self-avatar" class="comment-avatar" aria-hidden="true"></span><span>Commenting as <strong id="comment-author"></strong></span><button id="comment-change-name" type="button">Change name</button></div><label for="comment-body" class="comments-sr-only">Your comment</label><div class="comment-compose"><textarea id="comment-body" maxlength="1000" rows="2" placeholder="Add a comment…" aria-describedby="comment-status comment-character-count"></textarea><div class="comment-compose-footer"><span id="comment-draft-state"></span><span id="comment-character-count" hidden></span><button id="comment-submit" class="experience-primary" type="submit" disabled><span>Post</span>${icon('arrow')}</button></div></div><p id="comment-status" role="status"></p></form>`;
      const trigger = $('#open-photo-comments');
      trigger.innerHTML = `${icon('comment')}<span>Comments</span><span id="photo-comments-count" data-comment-count aria-hidden="true" hidden></span>`;
      trigger.setAttribute('aria-expanded', 'false');
      const exit = new URL(location.href); exit.searchParams.delete('experience'); $('#experience-exit').href = exit.href;
    }
    function updateToolbar() {
      $('#experience-places').setAttribute('aria-pressed', String(document.body.classList.contains('places-open')));
      $('#experience-comments').setAttribute('aria-pressed', String(dialog.open || unlock.open && unlockMode === 'unlock'));
    }
    function resizeComposer(textarea = $('#comment-body')) {
      textarea.style.height = 'auto'; textarea.style.height = `${Math.min(textarea.scrollHeight, 140)}px`;
    }
    function updateComposer() {
      const field = $('#comment-body'), state = commentState(field.value, busy || live && !identity.allowed());
      $('#comment-submit').disabled = !state.valid;
      $('#comment-character-count').hidden = state.count < 750;
      $('#comment-character-count').textContent = `${state.count.toLocaleString()} / 1,000`;
      resizeComposer(field);
    }
    function persistComposer() {
      if (!currentPhoto || !store) return;
      const body = $('#comment-body').value;
      const persisted = saveDraft(draftKey(), body || null);
      $('#comment-draft-state').textContent = body ? (persisted ? 'Draft saved' : 'Draft kept on this page') : '';
    }
    function clearUndo() { deleted = null; $('#comment-undo').hidden = true; }
    function updateIdentity() {
      const visitor = identity.get();
      $('#comment-author').textContent = visitor?.name || 'you';
      $('#comment-self-avatar').textContent = initials(visitor?.name);
      $('#comment-change-name').textContent = visitor?.name ? 'Change name' : 'Add your name';
      $('#comment-change-name').disabled = live && !visitor;
    }
    function refreshCounts() {
      const summary = (!live || options.unlocked()) ? store?.notificationSummary?.() : null;
      const count = summary?.loaded ? summary.photos[currentPhoto?.id]?.total || 0 : currentPhoto && store ? store.comments(currentPhoto.id).length : 0;
      const ui = root.JOURNEY_ATLAS_TRIP_NOTIFICATIONS;
      ui?.updatePhotoBadge($('#open-photo-comments'), summary, currentPhoto?.id);
      const sidebar = $('#map-photo-card');
      ui?.updatePhotoBadge($('[data-bubble-comments]'), summary, sidebar?.dataset.photoId || currentPhoto?.id);
      const known = summary?.loaded || !live || store?.hasLoaded(currentPhoto?.id);
      const total = `${count}${!summary?.loaded && live && store?.hasMore(currentPhoto?.id) ? '+' : ''}`;
      $('#comments-count').textContent = known ? `${total} ${count === 1 ? 'comment' : 'comments'}` : 'Comments';
      $('#comments-heading-count').textContent = known ? total : '';
      $('#comments-heading-count').setAttribute('aria-label', known ? `${total} ${count === 1 ? 'comment' : 'comments'}` : '');
      $('#comments-heading-count').hidden = dialog.dataset.presentation !== 'photo' || !known;
    }
    const collection = () => photoCollection(options.photoCollection?.(), options.photos());
    function syncThumbnail() {
      const image = $('#comments-photo-image'), photo = currentPhoto;
      if (!photo || dialog.dataset.presentation === 'photo') return;
      const key = `${photo.id}:${Boolean(options.unlocked())}`;
      if (thumbnailKey === key) return;
      thumbnailKey = key;
      root.JOURNEY_ATLAS_AUTH?.clearImage(image);
      if(options.protected(photo) && options.unlocked() && root.JOURNEY_ATLAS_AUTH?.setImage){image.hidden=false;root.JOURNEY_ATLAS_AUTH.setImage(image,photo,480);return;}
      let src = '';
      if (options.protected(photo)) {
        const visible = $('#modal-photo');
        const sources = [photo.src, ...(photo.srcset || []).map(source => source.src)];
        if (options.unlocked() && visible?.dataset.photoState === 'ready' && sources.includes(visible.dataset.privateSrc)) src = visible.currentSrc || visible.src;
      } else if (photo.src) { const source = options.photoUrl?.(photo,160) || photo.src; src = source.startsWith('./assets/') ? new URL(source.slice(9), assetBase).href : source; }
      if (src) { image.src = src; image.hidden = false; } else { image.removeAttribute('src'); image.hidden = true; }
    }
    function renderPhotoContext() {
      const fullscreen = Boolean($('#photo-dialog')?.open);
      dialog.dataset.presentation = fullscreen ? 'photo' : 'context';
      $('#comments-title').textContent = fullscreen ? 'Comments' : 'Photo comments';
      dialog.querySelector('.comments-photo-context').hidden = fullscreen;
      dialog.querySelector('.comments-meta').hidden = fullscreen;
      if (fullscreen) {
        thumbnailKey = '';
        root.JOURNEY_ATLAS_AUTH?.clearImage($('#comments-photo-image'));
        $('#comments-photo-image').removeAttribute('src');
        return;
      }
      $('#comments-photo-title').textContent = photoTitle(currentPhoto, options.resolvedDay?.(currentPhoto?.dayId));
      const presenting = collection(), navigation = photoNavigation(presenting.photos, currentPhoto?.id);
      const kind = presenting.photos.some(photo => photo.mimeType || photo.mediaType === 'video') ? 'Item' : 'Photo';
      $('#comments-photo-position').textContent = navigation.index >= 0 ? `${kind} ${navigation.index + 1} of ${navigation.count}${presenting.label ? ` · ${presenting.label}` : ''}` : '';
      $('#comments-previous-photo').disabled = !navigation.previous;
      $('#comments-next-photo').disabled = !navigation.next;
      syncThumbnail();
    }
    function dateHtml(comment) {
      const date = new Date(comment.createdAt);
      const readable = Number.isFinite(date.getTime()) ? date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : '';
      return `<time${readable ? ` datetime="${date.toISOString()}" title="${escape(date.toLocaleString())}"` : ''}>${escape(readable)}${comment.editedAt ? ' · edited' : ''}</time>`;
    }
    function resetThread() {
      renderedRows.clear(); renderedThread = ''; emptyMarkup = '';
      $('#comments-list').replaceChildren();
    }
    function renderRows(comments, visitor) {
      const list = $('#comments-list'), thread = `${journeyId}:${currentPhoto?.id || ''}`;
      let changed = false;
      if (thread !== renderedThread) { resetThread(); renderedThread = thread; changed = true; }
      if (!comments.length) {
        const markup = live && !store?.hasLoaded(currentPhoto?.id) ? `<div class="comments-empty"><span class="comments-empty-symbol" aria-hidden="true">${icon('comment')}</span><h3>${loadState === 'error' ? 'Comments unavailable' : 'Loading comments…'}</h3><p>${loadState === 'error' ? 'Try again when your connection is ready.' : 'You can start writing while we fetch the conversation.'}</p></div>` : `<div class="comments-empty"><span class="comments-empty-symbol" aria-hidden="true">${icon('comment')}</span><h3>No comments yet</h3><p>Share a memory or start the conversation.</p></div>`;
        if (emptyMarkup !== markup || renderedRows.size) {
          list.innerHTML = markup; emptyMarkup = markup; renderedRows.clear(); changed = true;
        }
        return changed;
      }
      if (emptyMarkup) { list.replaceChildren(); emptyMarkup = ''; changed = true; }
      const retained = new Set();
      for (const [index, comment] of comments.entries()) {
        retained.add(comment.id);
        const own = comment.visitorId === visitor?.id, editing = own && editingId === comment.id;
        // Keep a live editor intact while another comment or profile refreshes.
        // Its text, selection, disabled state and error belong to the editing flow.
        const signature = JSON.stringify(editing ? [comment.id, own, true] :
          [comment.id, comment.displayName, comment.body, comment.createdAt, comment.editedAt, own, false]);
        let record = renderedRows.get(comment.id);
        if (!record || record.signature !== signature) {
          const node = document.createElement('article');
          node.className = `photo-comment${own ? ' is-own' : ''}`; node.dataset.commentId = comment.id;
          node.innerHTML = `<span class="comment-avatar" aria-hidden="true">${escape(initials(comment.displayName))}</span><div class="photo-comment-content"><header><div><strong>${escape(comment.displayName)}</strong>${own ? '<span class="comment-you">you</span>' : ''}${dateHtml(comment)}</div>${own && !editing ? `<details class="comment-actions"><summary aria-label="Options for your comment">${icon('more')}</summary><div><button data-edit-comment="${escape(comment.id)}" type="button">Edit comment</button><button data-delete-comment="${escape(comment.id)}" type="button">Delete comment</button></div></details>` : ''}</header>${editing ? `<form class="comment-edit-form" data-edit-form="${escape(comment.id)}"><label class="comments-sr-only" for="comment-edit-body">Edit your comment</label><textarea id="comment-edit-body" maxlength="1000" rows="3">${escape(readDraft(`comment-edit:${comment.id}`, comment.body))}</textarea><div><span id="comment-edit-count"></span><button data-cancel-edit type="button">Cancel</button><button class="experience-primary" type="submit">Save</button></div><p class="comment-edit-status" role="status"></p></form>` : `<p>${escape(comment.body)}</p>`}</div>`;
          record?.node.replaceWith(node);
          record = {node, signature}; renderedRows.set(comment.id, record); changed = true;
        }
        if (list.children[index] !== record.node) { list.insertBefore(record.node, list.children[index] || null); changed = true; }
      }
      for (const [id, record] of renderedRows) if (!retained.has(id)) {
        record.node.remove(); renderedRows.delete(id); changed = true;
      }
      return changed;
    }
    function renderComments({ revealId } = {}) {
      updateIdentity(); renderPhotoContext(); refreshCounts();
      const visitor = identity.get(), comments = currentPhoto && store ? store.comments(currentPhoto.id) : [];
      $('#comments-list').setAttribute('aria-busy', String(loadState === 'loading'));
      const changed = renderRows(comments, visitor);
      const targetId = revealId || revealCommentId;
      if (targetId) requestAnimationFrame(() => {
        const row = [...$('#comments-list').querySelectorAll('[data-comment-id]')].find(node => node.dataset.commentId === targetId);
        row?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
        if (row && revealCommentId && loadState === 'idle') { row.tabIndex = -1; row.focus({ preventScroll: true }); revealCommentId = ''; }
      });
      if (changed || targetId) visibility?.refresh();
      if (editingId) updateEditForm();
    }
    function beginUnlock(mode = 'unlock', after) {
      dismissGesture.reset();
      unlockMode = mode; afterUnlock = after || null;
      const visitor = identity.get(), rename = mode === 'name', reset = mode === 'reset';
      unlock.innerHTML = `<button id="experience-unlock-cancel" class="comments-icon-button unlock-close" type="button" aria-label="${reset ? 'Cancel reset' : 'Close'}">${icon('close')}</button><div class="unlock-mark" aria-hidden="true">${icon(rename ? 'comment' : reset ? 'back' : 'lock')}</div><h2 id="experience-unlock-title">${rename ? 'What should we call you?' : reset ? 'A fresh start?' : 'Come on in.'}</h2><p class="unlock-intro">${rename ? 'Choose the name beside your next comments.' : reset ? 'Remove your comments, reviews and drafts for this journey. The original sample stays as it is.' : 'Photos to look back on.<br/>A place to leave a little memory.'}</p>${reset ? '<div class="unlock-actions"><button id="experience-confirm-reset" class="experience-primary" type="button">Reset preview edits</button><button id="experience-keep-edits" class="experience-secondary" type="button">Keep my edits</button></div><p id="experience-unlock-error" role="alert"></p>' : `<form id="experience-unlock-form" novalidate><label for="experience-display-name">Your display name</label><input id="experience-display-name" maxlength="40" placeholder="Your name" value="${escape(visitor?.name || '')}" autocomplete="nickname" enterkeyhint="${rename ? 'done' : 'next'}" aria-describedby="experience-name-hint"/><small id="experience-name-hint">${rename ? 'Your earlier comments keep their original name.' : 'No account needed. Just a name for your comments.'}</small>${rename ? '' : `<label for="experience-password">Shared password</label><div class="experience-password-field"><input id="experience-password" type="password" autocomplete="off" enterkeyhint="go" aria-describedby="experience-password-hint"/><button id="experience-show-password" type="button" aria-label="Show password" aria-pressed="false">${icon('eye')}</button></div><small id="experience-password-hint">Try it with <button id="experience-use-demo" type="button">demo</button>. Private photos keep their own password.</small>`}<p id="experience-unlock-error" role="alert"></p><button class="experience-primary" type="submit">${rename ? 'Save name' : 'Unlock & join in'}${icon(rename ? 'check' : 'next')}</button><button id="experience-maybe-later" class="experience-secondary" type="button">${rename ? 'Cancel' : 'Maybe later'}</button></form>`}`;
      present('experience-unlock'); updateToolbar();
      if (rename) $('#experience-display-name').focus(); else $('#experience-unlock-cancel').focus();
    }
    async function openComments({ comment } = {}) {
      if (!enabled || !currentPhoto) return;
      if (options.protected(currentPhoto) && !options.unlocked()) { options.unlock(); return; }
      if (live && !options.unlocked()) { options.unlock(); return; }
      if (!live && !identity.allowed()) { beginUnlock('unlock', openComments); return; }
      dismissGesture.reset();
      if (comment?.photoId === currentPhoto.id) { store.includeComment?.(comment); revealCommentId = comment.id; }
      loadState = live && !store.hasLoaded(currentPhoto.id) ? 'loading' : 'idle';
      if (!dialog.open) {
        photoOpener = document.activeElement;
        $('#comment-body').value = readDraft(draftKey());
        editingId = editsByPhoto.get(currentPhoto.id) || '';
        status(); renderComments();
        document.body.classList.add('comments-open');
        present('comments-dialog'); $('#close-comments').focus();
        visibility?.refresh();
        $('#open-photo-comments').setAttribute('aria-expanded', 'true');
        updateComposer(); persistComposer(); updateViewport();
      }
      updateToolbar();
      if (live) store.refreshSummary?.(journeyId).catch(() => {});
      if (live) await refreshComments();
    }
    async function refreshComments(more = false, force = false) {
      const photo = currentPhoto?.id, activeStore = store, revision = ++loadRevision; if (!photo) return;
      const cached = activeStore.hasLoaded(photo);
      loadState = cached ? 'refreshing' : 'loading';
      $('#comments-loading').textContent = cached ? (activeStore.fresh(photo) && !force && !more ? '' : 'Updating…') : 'Loading comments…';
      $('#comments-retry').hidden = true; identityRequired = false; $('#comments-load-more').disabled = true;
      renderComments(); updateComposer();
      const results = await Promise.allSettled([activeStore.profile(), activeStore.refresh(journeyId, photo, more, force)]);
      if (revision !== loadRevision || currentPhoto?.id !== photo || activeStore !== store || !dialog.open) return;
      const error = results.find(result => result.status === 'rejected')?.reason;
      loadState = error ? 'error' : 'idle';
      $('#comments-loading').textContent = error ? (cached ? 'Couldn’t update. Showing saved comments.' : error.message || 'Couldn’t load comments.') : '';
      identityRequired = error?.code === 'identity_required';
      $('#comments-retry').textContent = identityRequired ? 'Unlock photos' : 'Try again';
      $('#comments-retry').hidden = !error; $('#comments-load-more').disabled = false;
      renderComments(); updateComposer(); $('#comments-load-more').hidden = !store.hasMore(photo);
      if (error?.code === 'identity_required') { $('#comments-loading').textContent = 'Unlock photos again to use comments.'; }
    }
    function closeComments() { persistComposer(); dismiss('comments-dialog'); }
    function startComments() {
      if (!enabled) return;
      const photo = currentPhoto || options.photos().find(photo => !options.protected(photo)) || options.photos()[0];
      if (!photo) { announce('There are no photos in this journey yet.'); return; }
      // The real viewer and its real credential check always own private media.
      options.openPhoto(photo.id);
      if (options.protected(photo) && !options.unlocked()) { options.unlock(); return; }
      openComments();
    }
    function updateEditForm() {
      const field = $('#comment-edit-body'); if (!field) return;
      const state = commentState(field.value);
      const form = field.closest('form'); form.querySelector('[type=submit]').disabled = !state.valid;
      $('#comment-edit-count').textContent = state.count >= 750 ? `${state.count} / 1,000` : '';
      resizeComposer(field);
    }
    function editComment(id) {
      const comment = store.comments(currentPhoto.id).find(row => row.id === id && row.visitorId === identity.get()?.id);
      if (!comment) return;
      editingId = id; editsByPhoto.set(currentPhoto.id, id);
      renderComments({ revealId: id });
      $('#comment-edit-body').focus(); $('#comment-edit-body').setSelectionRange(comment.body.length, comment.body.length);
    }
    function finishEditing(discard = false) { const id = editingId; if (discard) saveDraft(`comment-edit:${id}`, null); editingId = ''; editsByPhoto.delete(currentPhoto.id); renderComments({ revealId: id }); }
    function updateViewport() {
      dismissGesture.reset();
      const viewport = root.visualViewport;
      document.documentElement.style.setProperty('--comments-viewport-height', `${viewport?.height || innerHeight}px`);
      document.documentElement.style.setProperty('--comments-keyboard-inset', `${Math.max(0, innerHeight - (viewport?.height || innerHeight) - (viewport?.offsetTop || 0))}px`);
      dialog.dataset.keyboard = String(Boolean(viewport && viewport.height < innerHeight * .75));
      if (dialog.open && dialog.dataset.keyboard === 'true' && dialog.contains(document.activeElement)) requestAnimationFrame(() => document.activeElement?.scrollIntoView({ block: 'nearest', behavior: 'instant' }));
    }
    mount();
    const dismissGesture = bindDismissGesture(dialog, dialog.querySelector('.comments-heading'), closeComments);
    visibility = root.JOURNEY_ATLAS_TRIP_NOTIFICATIONS?.observeVisible({ container: $('#comments-thread'), active: () => dialog.open && !unlock.open && (!live || options.unlocked()), read: ids => store?.markRead?.(ids) });
    $('#open-photo-comments').addEventListener('click', openComments);
    $('#close-comments').addEventListener('click', closeComments);
    $('#comments-view-photo').addEventListener('click', closeComments);
    dialog.addEventListener('cancel', event => { event.preventDefault(); closeComments(); });
    unlock.addEventListener('cancel', event => { event.preventDefault(); afterUnlock = null; dismiss('experience-unlock'); });
    dialog.addEventListener('close', () => {
      if (dialog.open) return;
      loadRevision++; thumbnailKey = ''; revealCommentId = ''; visibility?.stop();
      root.JOURNEY_ATLAS_AUTH?.clearImage($('#comments-photo-image'));$('#comments-photo-image').removeAttribute('src');
      persistComposer(); document.body.classList.remove('comments-open'); $('#open-photo-comments').setAttribute('aria-expanded', 'false');
      updateToolbar();
      if (!unlock.open && photoOpener?.isConnected && photoOpener.getClientRects().length) photoOpener.focus({ preventScroll: true });
    });
    unlock.addEventListener('close', () => { if (!unlock.open) { updateToolbar(); visibility?.refresh(); } });
    dialog.addEventListener('keydown', event => {
      const menu = dialog.querySelector('.comment-actions[open]');
      if (event.key === 'Escape' && menu) { event.preventDefault(); event.stopPropagation(); menu.open = false; menu.querySelector('summary').focus(); }
    });
    bar.addEventListener('keydown', event => {
      const menu = bar.querySelector('details[open]');
      if (event.key === 'Escape' && menu) { event.preventDefault(); event.stopPropagation(); menu.open = false; menu.querySelector('summary').focus(); }
    });
    for (const surface of [dialog, unlock]) surface.addEventListener('click', event => {
      if (event.target !== surface) return;
      const rect = surface.getBoundingClientRect();
      if (event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom) return;
      if (surface === dialog) closeComments(); else { afterUnlock = null; dismiss('experience-unlock'); }
    });
    $('#comment-body').addEventListener('input', () => { persistComposer(); updateComposer(); status(); });
    $('#comment-body').addEventListener('keydown', event => {
      if (event.key === 'Enter' && (event.metaKey || event.ctrlKey) && commentState(event.currentTarget.value, busy).valid) { event.preventDefault(); $('#comment-form').requestSubmit(); }
    });
    $('#comments-retry').addEventListener('click', () => identityRequired ? root.JOURNEY_ATLAS_AUTH.begin() : refreshComments(false, true));
    $('#comments-load-more').addEventListener('click', () => refreshComments(true));
    $('#comment-form').addEventListener('submit', async event => {
      event.preventDefault();
      if (!currentPhoto || !identity.allowed() || !commentState($('#comment-body').value, busy).valid) return;
      busy = true; updateComposer(); $('#comment-submit span').textContent = 'Posting…';
      try {
        const photoId = currentPhoto.id, activeStore = store, postingJourney = journeyId, submitted = $('#comment-body').value;
        const comment = await activeStore.addComment(photoId, identity.get(), submitted, uuid(), live ? postingJourney : undefined);
        activeStore.markRead?.([comment]);
        const key = `${postingJourney}:photo-comment:${photoId}`;
        if (transientDrafts.get(key) === submitted) transientDrafts.set(key, null);
        try { if (activeStore.draft(`photo-comment:${photoId}`) === submitted) { activeStore.draft(`photo-comment:${photoId}`, null); persistedDrafts.set(key, null); } } catch { /* The confirmed comment remains visible; a local draft is harmless. */ }
        if (currentPhoto?.id !== photoId || store !== activeStore) return;
        if ($('#comment-body').value === submitted) $('#comment-body').value = ''; persistComposer(); renderComments({ revealId: comment.id });
        status('Comment added.'); $('#comment-body').focus();
      } catch (error) { status(error.message || 'Your comment could not be saved. Your draft is still here; try again.', true); }
      finally { busy = false; $('#comment-submit span').textContent = 'Post'; updateComposer(); }
    });
    $('#comment-change-name').addEventListener('click', () => beginUnlock('name', () => { updateIdentity(); updateComposer(); $('#comment-change-name').focus(); }));
    unlock.addEventListener('click', event => {
      if (event.target.closest('#experience-unlock-cancel, #experience-maybe-later, #experience-keep-edits')) { afterUnlock = null; dismiss('experience-unlock'); }
      if (event.target.closest('#experience-show-password')) {
        const field = $('#experience-password'), button = $('#experience-show-password'), show = field.type === 'password';
        field.type = show ? 'text' : 'password'; button.setAttribute('aria-label', show ? 'Hide password' : 'Show password'); button.setAttribute('aria-pressed', String(show));
      }
      if (event.target.closest('#experience-use-demo')) { $('#experience-password').value = 'demo'; $('#experience-password').focus(); }
      if (event.target.closest('#experience-confirm-reset')) {
        try { store.reset(); transientDrafts.clear(); persistedDrafts.clear(); editsByPhoto.clear(); editingId = ''; $('#comment-body').value = ''; clearUndo(); renderComments(); updateComposer(); options.onReset?.(); dismiss('experience-unlock', () => announce('Your preview edits have been reset.')); }
        catch (error) { $('#experience-unlock-error').textContent = error.message; }
      }
    });
    unlock.addEventListener('input', event => { event.target.removeAttribute('aria-invalid'); $('#experience-unlock-error').textContent = ''; });
    unlock.addEventListener('submit', async event => {
      event.preventDefault();
      let name;
      try { name = displayName($('#experience-display-name').value); }
      catch (error) { $('#experience-display-name').setAttribute('aria-invalid', 'true'); $('#experience-unlock-error').textContent = error.message; $('#experience-display-name').focus(); return; }
      if (unlockMode !== 'name' && $('#experience-password').value !== 'demo') {
        $('#experience-password').setAttribute('aria-invalid', 'true'); $('#experience-unlock-error').textContent = 'Use “demo” for this preview. Your real trip password is not needed.'; $('#experience-password').focus(); return;
      }
      let result; try { result = await identity.save(name, unlockMode !== 'name'); } catch (error) { $('#experience-unlock-error').textContent = error.message; return; }
      const callback = afterUnlock;
      afterUnlock = null; if ($('#experience-password')) $('#experience-password').value = '';
      dismiss('experience-unlock', () => { callback?.(); if (!result.persistent) status('Your name is kept for this page. Browser storage is unavailable.', true); });
    });
    $('#comments-list').addEventListener('click', async event => {
      if (event.target.closest('#write-first-comment')) $('#comment-body').focus();
      const edit = event.target.closest('[data-edit-comment]'); if (edit) editComment(edit.dataset.editComment);
      const remove = event.target.closest('[data-delete-comment]');
      if (remove) {
        try { const photoId = currentPhoto.id, activeStore = store; const row = await activeStore.removeComment(remove.dataset.deleteComment, identity.get().id, photoId); if (currentPhoto?.id !== photoId || activeStore !== store) return; deleted = row; $('#comment-undo').hidden = false; renderComments(); status(); $('#comment-undo-button').focus(); }
        catch (error) { status(error.message, true); }
      }
      if (event.target.closest('[data-cancel-edit]')) finishEditing(true);
    });
    $('#comments-list').addEventListener('input', event => { if (event.target.id === 'comment-edit-body') { saveDraft(`comment-edit:${editingId}`, event.target.value); updateEditForm(); } });
    $('#comments-list').addEventListener('keydown', event => {
      if (event.target.id !== 'comment-edit-body') return;
      if (event.key === 'Escape') { event.stopPropagation(); event.preventDefault(); finishEditing(true); }
      if (event.key === 'Enter' && (event.metaKey || event.ctrlKey) && commentState(event.target.value).valid) { event.preventDefault(); event.target.closest('form').requestSubmit(); }
    });
    $('#comments-list').addEventListener('submit', async event => {
      const form = event.target.closest('[data-edit-form]'); if (!form) return;
      event.preventDefault();
      const id = form.dataset.editForm, photoId = currentPhoto.id, activeStore = store, field = $('#comment-edit-body');
      if (field.disabled) return;
      field.disabled = true; form.querySelector('[type=submit]').disabled = true;
      try { await activeStore.editComment(id, identity.get().id, field.value); if (currentPhoto?.id !== photoId || activeStore !== store || editingId !== id) return; saveDraft(`comment-edit:${id}`, null); finishEditing(); status('Changes saved.'); }
      catch (error) { if (form.isConnected) form.querySelector('.comment-edit-status').textContent = error.message; }
      finally { if (field.isConnected) { field.disabled = false; updateEditForm(); } }
    });
    $('#comment-undo-button').addEventListener('click', async () => {
      if (!deleted) return;
      try { const target = deleted, activeStore = store, id = target.id; await activeStore.restoreComment(target, identity.get().id); if (deleted !== target || store !== activeStore || currentPhoto?.id !== target.photoId) return; clearUndo(); renderComments({ revealId: id }); status('Comment restored.'); $('#comment-body').focus(); }
      catch (error) { status(error.message, true); }
    });
    $('#comment-undo-dismiss').addEventListener('click', clearUndo);
    for (const [id, direction] of [['comments-previous-photo', 'previous'], ['comments-next-photo', 'next']]) $(`#${id}`).addEventListener('click', () => {
      const presenting = collection(), photo = photoNavigation(presenting.photos, currentPhoto?.id)[direction]; if (!photo) return;
      if (options.protected(photo) && !options.unlocked()) { options.unlock(); return; }
      options.openPhoto(photo.id, { photos: presenting.photos, collectionLabel: presenting.label, preserveCollection: true }); $(`#${id}`).focus();
    });
    $('#experience-places').addEventListener('click', () => { options.onPlaces?.(); updateToolbar(); });
    $('#experience-comments').addEventListener('click', startComments);
    $('#experience-reset').addEventListener('click', () => { bar.querySelector('details').open = false; beginUnlock('reset'); });
    document.addEventListener('click', event => {
      for (const details of document.querySelectorAll('.experience-menu[open], .comment-actions[open]')) if (!details.contains(event.target)) details.open = false;
    });
    for (const type of ['load', 'atlas-photo-state']) $('#viewer-photo-frame')?.addEventListener(type, event => {
      if (event.target.id === 'modal-photo' && dialog.open) syncThumbnail();
    }, true);
    $('#comments-photo-image').addEventListener('error', event => { thumbnailKey = ''; event.target.hidden = true; });
    $('#photo-dialog')?.addEventListener('close', () => { if (!$('#photo-dialog').open && dialog.open) dialog.close(); });
    root.addEventListener('atlas-photos-locked', () => {
      persistComposer(); loadRevision++; thumbnailKey = ''; identityRequired = false; identity.lock(); resetThread(); refreshCounts(); afterUnlock = null; $('#comments-photo-image').removeAttribute('src'); $('#comments-photo-image').hidden = true;
      const finish = () => { if (dialog.open) dismiss('comments-dialog'); };
      if (unlock.open) dismiss('experience-unlock', finish); else finish();
    });
    new MutationObserver(updateToolbar).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    root.visualViewport?.addEventListener('resize', updateViewport);
    root.visualViewport?.addEventListener('scroll', updateViewport);
    root.addEventListener('resize', updateViewport);
    function update() {
      const nextId = options.journey()?.id || '';
      if (journeyId !== nextId) {
        if (dialog.open) { persistComposer(); dialog.close(); }
        if (unlock.open) unlock.close();
        unsubscribeStore?.(); resetThread(); journeyId = nextId; store = options.store(); unsubscribeStore = store.subscribe?.(refreshCounts); if (live) identity = store.identity; currentPhoto = null; lastPhotoId = ''; editingId = ''; editsByPhoto.clear(); clearUndo(); $('#comment-body').value = '';
      } else store = options.store();
      $('#open-photo-comments').hidden = !enabled || !currentPhoto;
      refreshCounts(); updateToolbar();
    }
    return {
      update,
      open:openComments, available:()=>enabled,
      photoChanged(photo) {
        const next = photo && !photo.mimeType ? photo : null;
        if (lastPhotoId !== next?.id) {
          dismissGesture.reset();
          revealCommentId = '';
          if (currentPhoto) persistComposer();
          currentPhoto = next; lastPhotoId = next?.id || ''; editingId = editsByPhoto.get(lastPhotoId) || '';
          $('#comment-body').value = next ? readDraft(draftKey()) : ''; status(); $('#comment-undo').hidden = !deleted || deleted.photoId !== next?.id;
          if (dialog.open && next) { loadState = live && !store.hasLoaded(next.id) ? 'loading' : 'idle'; if (live) refreshComments(); renderComments(); updateComposer(); persistComposer(); $('#comments-thread').scrollTop = 0; }
          else if (dialog.open && !next) dismiss('comments-dialog');
        } else { currentPhoto = next; if (dialog.open && next) renderPhotoContext(); }
        $('#open-photo-comments').hidden = !enabled || !currentPhoto; refreshCounts();
      },
      restore(id) {
        dismissGesture.reset();
        if (id === 'comments-dialog') { if (!currentPhoto || !identity.allowed()) return; renderComments(); if (live) refreshComments(); document.body.classList.add('comments-open'); present(id); visibility?.refresh(); $('#open-photo-comments').setAttribute('aria-expanded', 'true'); updateComposer(); }
        else if (id === 'experience-unlock') { if (unlockMode === 'unlock') afterUnlock = openComments; else if (unlockMode === 'name') afterUnlock = () => { updateIdentity(); updateComposer(); }; present(id); }
        updateToolbar();
      },
      start() { update(); if (!preview) return; bar.hidden = false; updateViewport(); if (new URLSearchParams(location.search).get('experience') === 'comments') startComments(); }
    };
  }
  root.JOURNEY_ATLAS_PHOTO_COMMENTS = { displayName, initials, commentState, photoNavigation, photoTitle, photoCollection, bindDismissGesture, createIdentityStore, create };
})(typeof window === 'undefined' ? globalThis : window);

'use strict';
const data = window.XRETARGET;
const $ = selector => document.querySelector(selector);
const states = new Set();
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let globallyPaused = reducedMotion.matches;
let dialogOpen = false;
const SYNC_TOLERANCE_SECONDS = 0.25;
const END_HOLD_SECONDS = 0.05;
const CLOCK_INTERVAL_MS = 100;

const videoCard = (file, label, extra = {}) => ({
  src: file,
  poster: extra.poster || 'assets/thumbs/' + file.split('/').pop().replace(/\.mp4$/, '.jpg'),
  label,
  ...extra,
});

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function disposeWithin(container) {
  for (const state of [...states]) {
    if (!container.contains(state.root)) continue;
    visibility.unobserve(state.root);
    state.videos.forEach(video => { video.pause(); video.removeAttribute('src'); video.load(); });
    states.delete(state);
  }
}

function pauseState(state) {
  state.last = null;
  state.videos.forEach(video => video.pause());
}

function resetState(state) {
  state.elapsed = 0;
  state.last = null;
  state.videos.forEach(video => { if (video.readyState >= 1) video.currentTime = 0; });
  if (state.onReset) state.onReset();
}

const visibility = new IntersectionObserver(entries => {
  for (const entry of entries) {
    const state = [...states].find(s => s.root === entry.target);
    if (!state) continue;
    state.visible = entry.isIntersecting;
    if (state.visible) {
      state.videos.forEach(video => {
        if (!video.getAttribute('src')) { video.src = video.dataset.src; video.load(); }
      });
    } else pauseState(state);
  }
}, { threshold: 0.04 });

function group(container, cards, columns = 4, options = {}) {
  disposeWithin(container);
  container.replaceChildren();
  const root = element('div', 'media-group');
  const state = {
    root,
    videos: [],
    visible: false,
    paused: false,
    elapsed: 0,
    last: null,
    onCycle: options.onCycle,
    onFrame: options.onFrame,
    cycleDuration: options.cycleDuration,
    mediaTime: options.mediaTime,
  };
  const rows = options.rows || [{ cards, columns }];
  for (const row of rows) {
    if (row.label) root.append(element('p', 'bank-row-label', row.label));
    const grid = element('div', 'video-grid' + (row.columns === 1 ? ' single' : ''));
    grid.style.setProperty('--cols', row.columns);
    for (const card of row.cards) {
      const article = element('article', 'video-card ' + (card.shape || ''));
      const button = element('button', 'video-open');
      button.type = 'button';
      button.setAttribute('aria-label', 'Enlarge: ' + card.label);
      const video = document.createElement('video');
      video.muted = true;
      video.playsInline = true;
      video.preload = 'none';
      video.poster = card.poster;
      video.dataset.src = card.src;
      video.setAttribute('aria-label', card.label);
      video.addEventListener('error', () => {
        button.classList.add('is-error');
        console.error('Media could not load:', card.src, video.error?.message);
      });
      button.append(video);
      button.addEventListener('click', () => openVideo(card, video.currentTime));
      article.append(button);
      if (card.label && !options.hideLabels) {
        const label = element('div', 'video-label');
        label.append(element('strong', '', card.label));
        if (card.tag) label.append(element('span', '', card.tag));
        article.append(label);
      }
      if (card.note) article.append(element('p', 'video-note', card.note));
      state.videos.push(video);
      grid.append(article);
    }
    root.append(grid);
  }
  const controls = element('div', 'group-controls');
  const toggle = element('button', '', 'Ⅱ Pause group');
  toggle.type = 'button';
  toggle.setAttribute('aria-label', 'Pause or play this video group');
  toggle.addEventListener('click', () => {
    state.paused = !state.paused;
    if (!state.paused && globallyPaused) setGlobalPause(false);
    if (state.paused) pauseState(state);
    toggle.textContent = state.paused ? '▶ Play group' : 'Ⅱ Pause group';
    if (state.onPause) state.onPause(state.paused);
  });
  const replay = element('button', '', '↺ Replay together');
  replay.type = 'button';
  replay.addEventListener('click', () => {
    resetState(state);
    state.paused = false;
    setGlobalPause(false);
    toggle.textContent = 'Ⅱ Pause group';
  });
  controls.append(toggle, replay);
  root.append(controls);
  state.toggle = toggle;
  states.add(state);
  container.append(root);
  visibility.observe(root);
  return state;
}

function tick() {
  const now = performance.now();
  for (const state of states) {
    if (!state.visible || state.paused || globallyPaused || document.hidden || dialogOpen || !state.root.getClientRects().length) {
      pauseState(state);
      continue;
    }
    const playable = state.videos.filter(video => !video.error);
    if (!playable.length || playable.some(video => video.readyState < 2 || video.seeking)) {
      pauseState(state);
      continue;
    }
    const mediaDuration = Math.max(...playable.map(video => video.duration));
    const duration = state.cycleDuration ? state.cycleDuration(mediaDuration) : mediaDuration;
    if (!Number.isFinite(duration) || duration <= 0) continue;
    if (state.last !== null) state.elapsed += (now - state.last) / 1000;
    state.last = now;
    if (state.elapsed >= duration) {
      if (state.onCycle && state.onCycle(duration)) continue;
      state.elapsed %= duration;
    }
    if (state.onFrame) state.onFrame(state.elapsed, duration);
    for (const [index, video] of playable.entries()) {
      const mediaTime = state.mediaTime ? state.mediaTime(state.elapsed, index) : state.elapsed;
      const end = Math.max(0, video.duration - END_HOLD_SECONDS);
      const target = Math.max(0, Math.min(mediaTime, end));
      if (Math.abs(video.currentTime - target) > SYNC_TOLERANCE_SECONDS || (video.ended && mediaTime < end)) video.currentTime = target;
      if (mediaTime < 0 || mediaTime >= end) video.pause();
      else if (video.paused) video.play().catch(error => {
        if (error.name === 'AbortError') return;
        state.paused = true;
        state.toggle.textContent = '▶ Play group';
        if (error.name !== 'NotAllowedError') console.error('Video playback:', error);
      });
    }
  }
}
setInterval(tick, CLOCK_INTERVAL_MS);
document.addEventListener('visibilitychange', () => states.forEach(pauseState));

function setGlobalPause(paused) {
  globallyPaused = paused;
  $('#motion-toggle').setAttribute('aria-pressed', String(paused));
  $('#motion-toggle').textContent = paused ? 'Play videos ▶' : 'Pause videos Ⅱ';
  if (paused) states.forEach(pauseState);
}
$('#motion-toggle').addEventListener('click', () => setGlobalPause(!globallyPaused));
setGlobalPause(globallyPaused);

function openVideo(card, time) {
  dialogOpen = true;
  states.forEach(pauseState);
  $('#dialog-title').textContent = card.label;
  $('#dialog-description').textContent = card.note || '';
  const video = $('#dialog-video');
  video.poster = card.poster;
  video.preload = 'auto';
  video.src = card.src;
  video.muted = true;
  video.loop = true;
  video.onloadedmetadata = () => {
    video.currentTime = Math.min(time || 0, Math.max(0, video.duration - END_HOLD_SECONDS));
    video.play().catch(error => { if (error.name !== 'AbortError' && error.name !== 'NotAllowedError') console.error(error); });
  };
  video.load();
  $('#video-dialog').showModal();
}
$('#dialog-close').addEventListener('click', () => $('#video-dialog').close());
$('#video-dialog').addEventListener('click', event => {
  if (event.target === $('#video-dialog')) {
    const r = event.target.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) event.target.close();
  }
});
$('#video-dialog').addEventListener('close', () => {
  if ($('#video-dialog').open) return;
  const video = $('#dialog-video');
  video.pause(); video.removeAttribute('src'); video.load();
  dialogOpen = false;
  states.forEach(state => state.last = null);
});

function selectTab(list, button) {
  list.querySelectorAll('[role=tab]').forEach(tab => {
    const selected = tab === button;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
  });
}
document.addEventListener('keydown', event => {
  if (event.target.getAttribute('role') !== 'tab') return;
  const tabs = [...event.target.closest('[role=tablist]').querySelectorAll('[role=tab]')];
  let next;
  const index = tabs.indexOf(event.target);
  if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
  if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
  if (event.key === 'Home') next = 0;
  if (event.key === 'End') next = tabs.length - 1;
  if (next !== undefined) { event.preventDefault(); tabs[next].click(); tabs[next].focus(); }
});

// 01 / Real-robot & Highlights tabs
const highlightIndices = [0, 3, 6, 9, 12, 15];
const realTabs = {
  hardware: {
    columns: 2,
    description: 'Physical Unitree G1 executing fight and side-kick motions transferred from H1-2 and K1 (backgrounds pixelated for privacy).',
    cards: data.cases.hardware.map(item => videoCard(item.video, item.title + ' · ' + item.subtitle, { poster: item.poster, tag: item.tag })),
  },
  overview: {
    columns: 1,
    description: data.overview.note,
    cards: [videoCard(data.overview.video, data.overview.title, { poster: data.overview.poster, tag: 'Full walkthrough' })],
  },
  highlights: {
    columns: 3,
    description: 'Representative cross-robot transfers spanning Unitree G1, H1-2, H2, Booster K1, LimX Oli, and Fourier/Speed W1.',
    cards: highlightIndices.map(i => {
      const item = data.cases.lafan[i];
      return videoCard(item.video, item.title, { poster: item.poster, tag: item.subtitle });
    }),
  },
};
function showReal(key) {
  const config = realTabs[key];
  selectTab($('#real-tabs'), $('[data-real="' + key + '"]'));
  $('#real-panel').setAttribute('aria-labelledby', 'real-tab-' + key);
  $('#real-description').textContent = config.description;
  group($('#real-grid'), config.cards, config.columns);
}
$('#real-tabs').addEventListener('click', event => {
  const button = event.target.closest('[data-real]');
  if (button) showReal(button.dataset.real);
});
showReal('hardware');

// 05 / Baseline comparison switcher (row overview vs. individual methods)
let comparisonView = 'cards';
function showComparison() {
  const rowIndex = Number($('#comparison-select').value);
  const rowMeta = data.collections['row' + rowIndex];
  if (comparisonView === 'row') {
    group($('#comparison-media'), [
      videoCard(rowMeta.video, rowMeta.title + ' · ' + rowMeta.motion, { poster: rowMeta.poster, tag: 'All 7 columns' }),
    ], 1);
  } else {
    const slice = data.cases.comparison.slice((rowIndex - 1) * 7, rowIndex * 7);
    group($('#comparison-media'), slice.map(item => videoCard(item.video, item.tag, { poster: item.poster, tag: item.title, shape: 'scene' })), 4);
  }
}
$('#comparison-select').addEventListener('change', showComparison);
$('#comparison-view-pills').addEventListener('click', event => {
  const btn = event.target.closest('[data-view]');
  if (!btn) return;
  comparisonView = btn.dataset.view;
  $('#comparison-view-pills').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
  showComparison();
});
showComparison();

// 06 / Downstream tracking tabs (BeyondMimic vs SuperMimic)
const downstreamTabs = {
  beyond: {
    columns: 4,
    description: 'BeyondMimic whole-body tracking policies trained on XRetarget references across G1, H1-2, K1, and W1.',
    cards: data.cases.beyond.map(item => videoCard(item.video, item.title, { poster: item.poster, tag: item.subtitle, shape: 'scene' })),
  },
  super: {
    columns: 4,
    description: 'SuperMimic multi-motion tracking policies trained on 16 XRetarget references transferred from H1-2 to G1.',
    cards: data.cases.super.map(item => videoCard(item.video, item.title, { poster: item.poster, tag: item.subtitle, shape: 'scene' })),
  },
};
function showDownstream(key) {
  const config = downstreamTabs[key];
  selectTab($('#downstream-tabs'), $('[data-downstream="' + key + '"]'));
  $('#downstream-panel').setAttribute('aria-labelledby', 'downstream-tab-' + key);
  $('#downstream-description').textContent = config.description;
  group($('#downstream-media'), config.cards, config.columns);
}
$('#downstream-tabs').addEventListener('click', event => {
  const button = event.target.closest('[data-downstream]');
  if (button) showDownstream(button.dataset.downstream);
});
showDownstream('beyond');

// 08 / BibTeX copy
$('#copy-citation').addEventListener('click', async () => {
  const text = $('#bibtex').textContent;
  try {
    if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(text);
    else {
      const area = element('textarea', '');
      area.value = text;
      area.style.position = 'fixed';
      area.style.left = '-9999px';
      document.body.append(area);
      area.select();
      const copied = document.execCommand('copy');
      area.remove();
      if (!copied) throw new Error('Clipboard unavailable');
    }
    $('#copy-status').textContent = 'Copied.';
  } catch {
    $('#copy-status').textContent = 'Select the citation above to copy it.';
  }
});

// Sticky TOC active section tracking
const sectionObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) {
      document.querySelectorAll('.contents a').forEach(a => a.classList.toggle('active', a.hash === '#' + entry.target.id));
    }
  }
}, { rootMargin: '-10% 0px -65% 0px' });
document.querySelectorAll('main>section[id]').forEach(section => sectionObserver.observe(section));

// 07 / Animated path deviation trajectory
(() => {
  const svg = $('#path-deviation-svg');
  const pSrc = $('#path-src');
  const pXr = $('#path-xr');
  const callout = $('#path-drift-callout');
  if (!svg || !pSrc || !pXr || !callout) return;
  const lenSrc = pSrc.getTotalLength();
  const lenXr = pXr.getTotalLength();
  let timer = null;

  function showStatic() {
    pSrc.style.transition = 'none';
    pXr.style.transition = 'none';
    pSrc.style.strokeDasharray = '5 3.5';
    pSrc.style.strokeDashoffset = '0';
    pXr.style.strokeDasharray = 'none';
    pXr.style.strokeDashoffset = '0';
    callout.classList.add('is-visible');
  }

  function playPathAnim() {
    if (timer) clearTimeout(timer);
    if (reducedMotion.matches) { showStatic(); return; }
    callout.classList.remove('is-visible');
    pSrc.style.transition = 'none';
    pXr.style.transition = 'none';
    pSrc.style.strokeDasharray = `${lenSrc}`;
    pSrc.style.strokeDashoffset = `${lenSrc}`;
    pXr.style.strokeDasharray = `${lenXr}`;
    pXr.style.strokeDashoffset = `${lenXr}`;
    svg.getBoundingClientRect();
    pSrc.style.transition = 'stroke-dashoffset 2.1s cubic-bezier(.32,.02,.2,1)';
    pXr.style.transition = 'stroke-dashoffset 2.1s cubic-bezier(.32,.02,.2,1)';
    pSrc.style.strokeDashoffset = '0';
    pXr.style.strokeDashoffset = '0';
    timer = setTimeout(() => {
      pSrc.style.transition = 'none';
      pSrc.style.strokeDasharray = '5 3.5';
      callout.classList.add('is-visible');
    }, 2050);
  }

  let hasPlayed = false;
  const obs = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting && !hasPlayed) {
      hasPlayed = true;
      playPathAnim();
    }
  }, { threshold: 0.25 });
  obs.observe(svg);
  const replayBtn = $('#replay-path');
  if (replayBtn) replayBtn.addEventListener('click', playPathAnim);
})();

/* ============================================================
   NamiTube — components.js
   Shared card & carousel render functions
   ============================================================ */

const PLACEHOLDER = 'assets/img/placeholder-cover.svg';

/* ============================================================
   LUCIDE ICON HELPER (inline SVG snippets)
   ============================================================ */
const ICONS = {
  play:        `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="5 3 19 12 5 21 5 3"/></svg>`,
  playCircle:  `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/></svg>`,
  star:        `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
  chevronLeft: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>`,
  chevronRight:`<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>`,
  chevronDown: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`,
  x:           `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`,
  plus:        `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5v14"/></svg>`,
  heart:       `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`,
  bookmark:    `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>`,
  share2:      `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/></svg>`,
  externalLink:`<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>`,
  arrowRight:  `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`,
  info:        `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>`,
  check:       `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`,
};

function icon(name, size = 20, cls = '') {
  const s = {
    play: 24, playCircle: 40, star: 12, chevronLeft: 20, chevronRight: 20,
    chevronDown: 16, x: 16, plus: 16, heart: 16, bookmark: 16, share2: 16,
    externalLink: 14, arrowRight: 14, info: 16, check: 16
  };
  const templates = {
    play:         `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="${cls}"><polygon points="5 3 19 12 5 21 5 3"/></svg>`,
    playCircle:   `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="${cls}"><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/></svg>`,
    star:         `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true" class="${cls}"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
    chevronLeft:  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="${cls}"><path d="m15 18-6-6 6-6"/></svg>`,
    chevronRight: `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="${cls}"><path d="m9 18 6-6-6-6"/></svg>`,
    chevronDown:  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="${cls}"><path d="m6 9 6 6 6-6"/></svg>`,
    x:            `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="${cls}"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`,
    plus:         `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="${cls}"><path d="M5 12h14"/><path d="M12 5v14"/></svg>`,
    minus:        `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="${cls}"><path d="M5 12h14"/></svg>`,
    heart:        `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="${cls}"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`,
    bookmark:     `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="${cls}"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>`,
    share2:       `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="${cls}"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/></svg>`,
    externalLink: `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="${cls}"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>`,
    arrowRight:   `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="${cls}"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`,
    arrowLeft:    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="${cls}"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>`,
    info:         `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="${cls}"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>`,
    check:        `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="${cls}"><path d="M20 6 9 17l-5-5"/></svg>`,
    trash:        `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="${cls}"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>`,
    searchX:      `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="${cls}"><path d="m13.5 8.5-5 5"/><path d="m8.5 8.5 5 5"/><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
    clock:        `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="${cls}"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
    list:         `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="${cls}"><line x1="8" x2="21" y1="6" y2="6"/><line x1="8" x2="21" y1="12" y2="12"/><line x1="8" x2="21" y1="18" y2="18"/><line x1="3" x2="3.01" y1="6" y2="6"/><line x1="3" x2="3.01" y1="12" y2="12"/><line x1="3" x2="3.01" y1="18" y2="18"/></svg>`,
    wifiOff:      `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="${cls}"><line x1="2" x2="22" y1="2" y2="22"/><path d="M8.5 16.5a5 5 0 0 1 7 0"/><path d="M2 8.82a15 15 0 0 1 4.17-2.65"/><path d="M10.66 5c4.01-.36 8.14.9 11.34 3.76"/><path d="M16.85 11.25a10 10 0 0 1 2.22 1.68"/><path d="M5 13a10 10 0 0 1 5.24-2.76"/><line x1="12" x2="12.01" y1="20" y2="20"/></svg>`,
  };
  return templates[name] || '';
}

/* ============================================================
   SKELETON GENERATORS
   ============================================================ */
function skeletonPortraitCards(count = 6) {
  return Array.from({ length: count }, () =>
    `<div class="skeleton skeleton-card skeleton-portrait" style="width:100%;"></div>`
  ).join('');
}

function skeletonWideCards(count = 4) {
  return Array.from({ length: count }, () =>
    `<div class="skeleton skeleton-card skeleton-wide carousel-wide-item"></div>`
  ).join('');
}

/* ============================================================
   ANIME CARD — Portrait (6.1)
   ============================================================ */
function renderPortraitCard(media) {
  const title = NT.getTitle(media);
  const score = media.averageScore ? NT.formatScore(media.averageScore) : null;
  const img   = media.coverImage?.large || media.coverImage?.extraLarge || PLACEHOLDER;
  const fmt   = NT.formatFormat(media.format);
  const ep    = media.episodes ? `EP ${media.episodes}` : (media.nextAiringEpisode ? `EP ${media.nextAiringEpisode.episode - 1}+` : '');
  const meta  = [ep, fmt, 'SUB'].filter(Boolean).join(' · ');

  return `<a href="anime.html?id=${media.id}" class="card-portrait" title="${title}">
    <img class="card-img" src="${img}" alt="${title}" loading="lazy" decoding="async"
         onerror="this.src='${PLACEHOLDER}'">
    ${score ? `<div class="card-score">${icon('star', 12)} ${score}</div>` : ''}
    <div class="card-overlay">
      <div class="play-overlay" aria-hidden="true">${icon('playCircle', 40)}</div>
      <div class="card-title">${title}</div>
      <div class="card-meta">${meta}</div>
    </div>
  </a>`;
}

/* ============================================================
   ANIME CARD — Wide (6.2)
   ============================================================ */
function renderWideCard(media) {
  const title = NT.getTitle(media);
  const score = media.averageScore ? NT.formatScore(media.averageScore) : null;
  const img   = media.bannerImage || media.coverImage?.extraLarge || media.coverImage?.large || PLACEHOLDER;
  const fmt   = NT.formatFormat(media.format);
  const ep    = media.episodes ? `EP ${media.episodes}` : '';
  const meta  = [ep, fmt].filter(Boolean).join(' · ');

  return `<a href="anime.html?id=${media.id}" class="card-wide" title="${title}">
    <img class="card-img" src="${img}" alt="${title}" loading="lazy" decoding="async"
         onerror="this.src='${PLACEHOLDER}'">
    ${score ? `<div class="card-score">${icon('star', 12)} ${score}</div>` : ''}
    <div class="card-overlay">
      <div class="card-title">${title}</div>
      <div class="card-meta">${meta}</div>
    </div>
  </a>`;
}

/* ============================================================
   RANKED TOP-10 CARD (5.3)
   ============================================================ */
function renderRankedCard(media, rank) {
  const title = NT.getTitle(media);
  const img   = media.coverImage?.large || PLACEHOLDER;
  const score = media.averageScore ? NT.formatScore(media.averageScore) : null;
  const num   = String(rank).padStart(2, '0');

  return `<div class="carousel-ranked-item">
    <a href="anime.html?id=${media.id}" class="card-portrait" title="${title}" style="display:block;width:100%;">
      <img class="card-img" src="${img}" alt="${title}" loading="lazy" decoding="async"
           onerror="this.src='${PLACEHOLDER}'">
      ${score ? `<div class="card-score">${icon('star', 12)} ${score}</div>` : ''}
      <div class="rank-badge">#${rank}</div>
      <div class="card-overlay">
        <div class="play-overlay" aria-hidden="true">${icon('playCircle', 40)}</div>
        <div class="card-title">${title}</div>
      </div>
    </a>
    <div class="rank-num" aria-hidden="true">${num}</div>
  </div>`;
}

/* ============================================================
   CONTINUE WATCHING CARD (5.4)
   ============================================================ */
function renderContinueCard(entry) {
  const pct = entry.duration > 0 ? Math.min(100, (entry.progress / entry.duration) * 100) : 0;
  const img = entry.cover || PLACEHOLDER;
  return `<div class="card-continue" data-anime-id="${entry.animeId}">
    <a href="watch.html?id=${entry.animeId}&ep=${entry.episode}" style="display:block;text-decoration:none;">
      <img class="thumb" src="${img}" alt="${entry.title}" loading="lazy" decoding="async"
           onerror="this.src='${PLACEHOLDER}'">
      <div class="progress-bar" style="width:${pct}%"></div>
      <div class="continue-info">
        <div class="continue-label">Resume EP ${entry.episode}</div>
        <div class="continue-title">${entry.title}</div>
      </div>
    </a>
    <button class="remove-btn" aria-label="Remove from history" onclick="event.preventDefault();NT_removeHistory(${entry.animeId})">${icon('x', 14)}</button>
  </div>`;
}

/* ============================================================
   EDGE-ARROW CAROUSEL SECTION (5.2)
   ============================================================ */
function renderCarouselSection({ id, title, titleIcon, viewAllHref, items, itemRenderer, itemClass = 'carousel-portrait-item', extraHeader = '' }) {
  const trackId = `track-${id}`;
  return `<section class="carousel-section page-section" aria-label="${title}">
    <div class="section-header">
      <h2 class="section-title">${titleIcon ? icon(titleIcon, 20) : ''} ${title} ${extraHeader}</h2>
      ${viewAllHref ? `<a href="${viewAllHref}" class="section-link">View All ${icon('arrowRight', 14)}</a>` : ''}
    </div>
    <div class="carousel-track-wrap">
      <button class="carousel-arrow prev" aria-label="Scroll left" onclick="NT_carouselScroll('${trackId}',-1)">${icon('chevronLeft', 20)}</button>
      <div class="carousel-track" id="${trackId}">
        ${items.length ? items.map(m => `<div class="${itemClass}">${itemRenderer(m)}</div>`).join('') :
          skeletonPortraitCards(6).split('</div>').map(s => s ? `<div class="${itemClass}">${s}</div>` : '').join('')}
      </div>
      <button class="carousel-arrow next" aria-label="Scroll right" onclick="NT_carouselScroll('${trackId}',1)">${icon('chevronRight', 20)}</button>
    </div>
  </section>`;
}

/* ============================================================
   CAROUSEL SCROLL HELPER
   ============================================================ */
function NT_carouselScroll(trackId, dir) {
  const track = document.getElementById(trackId);
  if (!track) return;
  const item = track.firstElementChild;
  const scrollAmt = item ? (item.offsetWidth + 16) * 3 : 300;
  track.scrollBy({ left: dir * scrollAmt, behavior: 'smooth' });
}
window.NT_carouselScroll = NT_carouselScroll;

/* ============================================================
   SCORE RING SVG
   ============================================================ */
function renderScoreRing(score, size = 80, color = 'var(--accent)') {
  const radius = (size - 8) / 2;
  const circ   = 2 * Math.PI * radius;
  const pct    = score ? score / 100 : 0;
  const dash   = circ * (1 - pct);
  return `<div class="score-ring-wrap" style="width:${size}px;height:${size}px;">
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">
      <circle cx="${size/2}" cy="${size/2}" r="${radius}" fill="none" stroke="var(--bg-overlay)" stroke-width="6"/>
      <circle cx="${size/2}" cy="${size/2}" r="${radius}" fill="none" stroke="${color}" stroke-width="6"
        stroke-linecap="round"
        stroke-dasharray="${circ}"
        stroke-dashoffset="${circ}"
        style="transition: stroke-dashoffset 1.2s ease; transform: rotate(-90deg); transform-origin: center;"
        data-target-offset="${dash}"
        class="score-ring-circle"/>
    </svg>
    <span class="score-text">${score ? (score / 10).toFixed(1) : 'N/A'}</span>
  </div>`;
}

function animateScoreRings() {
  document.querySelectorAll('.score-ring-circle').forEach(el => {
    const target = parseFloat(el.getAttribute('data-target-offset'));
    requestAnimationFrame(() => { el.style.strokeDashoffset = target; });
  });
}

/* ============================================================
   CHARACTER CAROUSEL (5.6)
   ============================================================ */
function renderCharCarousel(characters) {
  if (!characters?.edges?.length) return '';
  const items = characters.edges.map(edge => {
    const char = edge.node;
    const va   = edge.voiceActors?.[0];
    const charImg = char.image?.large || PLACEHOLDER;
    const vaImg   = va?.image?.large || PLACEHOLDER;
    return `<div class="char-item">
      <img class="char-portrait" src="${charImg}" alt="${char.name?.full || ''}" loading="lazy" decoding="async" onerror="this.src='${PLACEHOLDER}'">
      <div class="char-name">${char.name?.full || ''}</div>
      <div class="char-role">${edge.role || ''}</div>
      ${va ? `<div class="char-va">${va.name?.full || ''}</div>` : ''}
    </div>`;
  }).join('');

  return `<section class="page-section" aria-label="Characters &amp; Voice Actors">
    <div class="section-header">
      <h2 class="section-title">Characters &amp; Voice Actors</h2>
    </div>
    <div class="carousel-track-wrap">
      <div class="carousel-track char-carousel" id="track-chars" style="gap:20px;">
        ${items}
      </div>
    </div>
  </section>`;
}

/* ============================================================
   RELATIONS GRID
   ============================================================ */
function renderRelations(relations) {
  if (!relations?.edges?.length) return '';
  const items = relations.edges.map(edge => {
    const node = edge.node;
    const title = NT.getTitle(node);
    const img = node.coverImage?.large || PLACEHOLDER;
    return `<a href="anime.html?id=${node.id}" class="relation-card">
      <img src="${img}" alt="${title}" loading="lazy" decoding="async" onerror="this.src='${PLACEHOLDER}'">
      <div class="relation-info">
        <div class="relation-type">${edge.relationType?.replace(/_/g,' ') || ''}</div>
        <div class="relation-title">${title}</div>
        <div style="font-size:0.7rem;color:var(--text-muted);margin-top:4px;">${NT.formatFormat(node.format) || ''} · ${NT.formatStatus(node.status) || ''}</div>
      </div>
    </a>`;
  }).join('');

  return `<section class="page-section" aria-label="Related Anime">
    <div class="section-header"><h2 class="section-title">Related</h2></div>
    <div class="relations-grid">${items}</div>
  </section>`;
}

/* ============================================================
   RECOMMENDATIONS CAROUSEL
   ============================================================ */
function renderRecommendations(recs) {
  const list = (recs?.nodes || []).map(n => n.mediaRecommendation).filter(Boolean);
  if (!list.length) return '';
  const items = list.map(m => `<div class="carousel-portrait-item">${renderPortraitCard(m)}</div>`).join('');
  return `<section class="carousel-section page-section" aria-label="Recommendations">
    <div class="section-header">
      <h2 class="section-title">${icon('arrowRight', 20)} You Might Also Like</h2>
    </div>
    <div class="carousel-track-wrap">
      <button class="carousel-arrow prev" aria-label="Scroll left" onclick="NT_carouselScroll('track-recs',-1)">${icon('chevronLeft', 20)}</button>
      <div class="carousel-track" id="track-recs">${items}</div>
      <button class="carousel-arrow next" aria-label="Scroll right" onclick="NT_carouselScroll('track-recs',1)">${icon('chevronRight', 20)}</button>
    </div>
  </section>`;
}

/* ============================================================
   EMPTY STATE
   ============================================================ */
function renderEmptyState(msg = 'Nothing here yet.', ctaText = 'Browse Trending', ctaHref = 'catalog.html?view=trending') {
  return `<div class="empty-state">
    ${icon('searchX', 56)}
    <div class="empty-state-title">${msg}</div>
    <div class="empty-state-msg">Check back later or explore what's trending now.</div>
    <a href="${ctaHref}" class="btn btn-primary">${ctaText}</a>
  </div>`;
}

/* ============================================================
   ERROR STATE
   ============================================================ */
function renderErrorState(msg = "Couldn't load this section. Refresh to try again.") {
  return `<div class="empty-state">
    ${icon('wifiOff', 48)}
    <div class="empty-state-title">Something went wrong</div>
    <div class="empty-state-msg">${msg}</div>
    <button class="btn btn-secondary" onclick="location.reload()">Refresh</button>
  </div>`;
}

/* ============================================================
   GENRE PILLS
   ============================================================ */
function renderGenrePills(genres = [], activeGenre = '', onClick = null) {
  return genres.map(g => {
    const isActive = g === activeGenre;
    const cls = `genre-pill${isActive ? ' active' : ''}`;
    if (onClick) {
      return `<button class="${cls}" data-genre="${g}">${g}</button>`;
    }
    return `<a href="genre.html?name=${encodeURIComponent(g)}" class="${cls}">${g}</a>`;
  }).join('');
}

/* ============================================================
   TICKER ITEM (5.5)
   ============================================================ */
function renderTickerItem(media, ep) {
  const title = NT.getTitle(media);
  const img   = media.coverImage?.large || PLACEHOLDER;
  const epNum = ep || media.nextAiringEpisode?.episode || '?';
  return `<a class="ticker-item" href="watch.html?id=${media.id}&ep=${epNum}">
    <img src="${img}" alt="${title}" loading="lazy" decoding="async" onerror="this.src='${PLACEHOLDER}'">
    <span>${title}</span>
    <span class="ticker-ep">EP ${epNum}</span>
    <span class="ticker-dot" aria-hidden="true"></span>
  </a>`;
}

/* ============================================================
   ACCORDION
   ============================================================ */
function renderAccordion(items) {
  return items.map(({ title, content }) => `
    <div class="accordion-item">
      <button class="accordion-trigger" aria-expanded="false">
        ${title}
        <span class="acc-chevron">${icon('chevronDown', 16)}</span>
      </button>
      <div class="accordion-content">
        <div class="accordion-body">${content}</div>
      </div>
    </div>`).join('');
}

function initAccordions(container = document) {
  container.querySelectorAll('.accordion-trigger').forEach(btn => {
    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
      const content = btn.nextElementSibling;
      content.classList.toggle('open', !expanded);
    });
  });
}

/* ============================================================
   STATS COUNTER (5.7)
   ============================================================ */
function renderStatsBar(stats) {
  const html = `<div class="stats-bar" id="stats-bar">
    ${stats.map(s => `<div class="stat-item">
      <span class="stat-num" data-target="${s.num}" data-suffix="${s.suffix || ''}">${s.prefix || ''}0${s.suffix || ''}</span>
      <span class="stat-label">${s.label}</span>
    </div>`).join('')}
  </div>`;
  return html;
}

function animateStatsBar() {
  const bar = document.getElementById('stats-bar');
  if (!bar) return;
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      bar.querySelectorAll('.stat-num').forEach(el => {
        const target  = parseInt(el.dataset.target, 10);
        const suffix  = el.dataset.suffix || '';
        const prefix  = el.textContent.replace(/[\d,]+.*/, '');
        const dur     = 2000;
        const start   = performance.now();
        function tick(now) {
          const t  = Math.min((now - start) / dur, 1);
          const ease = 1 - Math.pow(1 - t, 3);
          const val  = Math.round(ease * target);
          el.textContent = prefix + val.toLocaleString() + suffix;
          if (t < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
    });
  }, { threshold: 0.3 });
  io.observe(bar);
}

/* ============================================================
   SEASONAL COUNTDOWN (5.8)
   ============================================================ */
function startCountdown(elId) {
  const el = document.getElementById(elId);
  if (!el) return;
  function update() {
    const next = NT.nextSeasonDate();
    const diff = next - Date.now();
    if (diff <= 0) { el.textContent = 'New season is here!'; return; }
    const d  = Math.floor(diff / 86400000);
    const h  = Math.floor((diff % 86400000) / 3600000);
    const m  = Math.floor((diff % 3600000) / 60000);
    const s  = Math.floor((diff % 60000) / 1000);
    const full  = `${d}d ${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
    const short = `${d}d ${h}h`;
    el.innerHTML = `<span class="countdown-full">${full}</span><span class="countdown-short">${short}</span>`;
  }
  update();
  setInterval(update, 1000);
}

/* ============================================================
   MODAL
   ============================================================ */
function showModal({ title, body, confirmText = 'Confirm', confirmClass = 'btn-danger', onConfirm }) {
  const existing = document.getElementById('nt-modal');
  if (existing) existing.remove();

  const el = document.createElement('div');
  el.id = 'nt-modal';
  el.className = 'modal-backdrop';
  el.innerHTML = `<div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title">
    <h2 class="modal-title" id="modal-title">${title}</h2>
    <p class="modal-body">${body}</p>
    <div class="modal-actions">
      <button class="btn btn-ghost" id="modal-cancel">Cancel</button>
      <button class="btn ${confirmClass}" id="modal-confirm">${confirmText}</button>
    </div>
  </div>`;

  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('open'));

  const close = () => {
    el.classList.remove('open');
    setTimeout(() => el.remove(), 300);
  };

  el.querySelector('#modal-cancel').addEventListener('click', close);
  el.querySelector('#modal-confirm').addEventListener('click', () => { onConfirm?.(); close(); });
  el.addEventListener('click', e => { if (e.target === el) close(); });
  document.addEventListener('keydown', function esc(e) {
    if (e.key === 'Escape') { close(); document.removeEventListener('keydown', esc); }
  });

  el.querySelector('#modal-confirm').focus();
}

/* ============================================================
   DISQUS (Part 10)
   ============================================================ */
const DISQUS_SHORTNAME = 'coolsanime';

function loadDisqus(identifier, url) {
  window.disqus_config = function () {
    this.page.url = url;
    this.page.identifier = identifier;
  };
  if (window.DISQUS) {
    window.DISQUS.reset({ reload: true, config: window.disqus_config });
  } else {
    const s = document.createElement('script');
    s.src = `https://${DISQUS_SHORTNAME}.disqus.com/embed.js`;
    s.setAttribute('data-timestamp', String(+new Date()));
    (document.head || document.body).appendChild(s);
  }
}

/* ============================================================
   EXPORT
   ============================================================ */
window.NT = window.NT || {};
Object.assign(window.NT, {
  icon,
  skeletonPortraitCards, skeletonWideCards,
  renderPortraitCard, renderWideCard, renderRankedCard,
  renderContinueCard, renderCarouselSection,
  renderScoreRing, animateScoreRings,
  renderCharCarousel, renderRelations, renderRecommendations,
  renderEmptyState, renderErrorState, renderGenrePills,
  renderTickerItem, renderAccordion, initAccordions,
  renderStatsBar, animateStatsBar,
  startCountdown, showModal, loadDisqus,
  NT_carouselScroll,
  PLACEHOLDER
});

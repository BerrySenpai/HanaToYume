/* ============================================================
   NamiTube — home.js
   ============================================================ */

const GENRES_HOME = ['Action','Adventure','Comedy','Drama','Fantasy','Horror','Romance','Sci-Fi','Slice of Life','Sports','Supernatural','Mystery'];

let heroSlides = [];
let heroIndex  = 0;
let heroTimer  = null;
let heroPaused = false;

/* ============================================================
   MAIN INIT
   ============================================================ */
document.addEventListener('DOMContentLoaded', async () => {
  // Run all sections in parallel where possible
  loadHero();
  loadContinueWatching();
  loadTrending();
  loadAiring();
  loadTopRated();
  loadAiringTicker();
  renderCollectionSpotlight();
  renderByGenre();
  renderStatsBar_home();
  loadMovieSpotlight();
});

/* ============================================================
   1. HERO SPOTLIGHT CAROUSEL (5.1)
   ============================================================ */
function loadHero() {
  const section = document.getElementById('hero-section');
  if (!section) return;

  section.innerHTML = `<div class="hero-carousel" id="heroCarousel" aria-label="Featured anime">
    <div style="position:absolute;inset:0;background:var(--gradient-hero);display:flex;align-items:center;justify-content:center;">
      <div class="skeleton" style="width:200px;height:24px;border-radius:12px;"></div>
    </div>
  </div>`;

  const { season, year } = NT.currentSeason();
  NT.fetchSeasonal(season, year, 12).then(data => {
    heroSlides = (data?.Page?.media || []).filter(m => m.bannerImage || m.coverImage?.extraLarge).slice(0, 6);
    if (!heroSlides.length) return;
    renderHeroCarousel();
  }).catch(() => {});
}

function renderHeroCarousel() {
  const carousel = document.getElementById('heroCarousel');
  if (!carousel || !heroSlides.length) return;

  carousel.innerHTML = `
    ${heroSlides.map((m, i) => renderHeroSlide(m, i)).join('')}
    <button class="hero-arrow prev" aria-label="Previous slide" id="heroPrev">${NT.icon('chevronLeft', 24)}</button>
    <button class="hero-arrow next" aria-label="Next slide" id="heroNext">${NT.icon('chevronRight', 24)}</button>
    <div class="hero-dots" role="tablist" aria-label="Slide indicators" id="heroDots">
      ${heroSlides.map((_, i) => `<div class="hero-dot${i === 0 ? ' active' : ''}" role="tab" aria-label="Slide ${i + 1}" tabindex="0" data-slide="${i}">
        <div class="hero-dot-progress"></div>
      </div>`).join('')}
    </div>
  `;

  // Touch support
  let touchStartX = 0;
  carousel.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  carousel.addEventListener('touchend', e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) goToSlide(heroIndex + (diff > 0 ? 1 : -1));
  }, { passive: true });

  // Pause on hover/focus
  carousel.addEventListener('mouseenter', () => { heroPaused = true; });
  carousel.addEventListener('mouseleave', () => { heroPaused = false; });
  carousel.addEventListener('focusin', () => { heroPaused = true; });
  carousel.addEventListener('focusout', () => { heroPaused = false; });

  carousel.querySelector('#heroPrev')?.addEventListener('click', () => goToSlide(heroIndex - 1));
  carousel.querySelector('#heroNext')?.addEventListener('click', () => goToSlide(heroIndex + 1));

  carousel.querySelectorAll('.hero-dot').forEach(dot => {
    dot.addEventListener('click', () => goToSlide(parseInt(dot.dataset.slide)));
    dot.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') goToSlide(parseInt(dot.dataset.slide)); });
  });

  goToSlide(0, false);
  startHeroAuto();
}

function renderHeroSlide(media, i) {
  const title    = NT.getTitle(media);
  const bg       = media.bannerImage || media.coverImage?.extraLarge || media.coverImage?.large || '';
  const score    = media.averageScore;
  const synopsis = NT.cleanDescription(media.description || '').substring(0, 320);
  const genres   = (media.genres || []).slice(0, 3);

  return `<div class="hero-slide${i === 0 ? ' active' : ''}" data-slide="${i}" aria-hidden="${i !== 0}">
    <div class="hero-bg" style="background-image:url('${bg}');" role="img" aria-label="${title} background"></div>
    <div class="hero-overlay" aria-hidden="true"></div>
    <div class="hero-content">
      <div class="hero-genres" aria-label="Genres">
        ${genres.map(g => `<span class="hero-genre-pill">${g}</span>`).join('')}
      </div>
      <h2 class="hero-title">${title}</h2>
      <div class="hero-meta">
        ${score ? `<div class="hero-score">${NT.icon('star', 14)} ${NT.formatScore(score)}</div>` : ''}
        <span class="text-secondary text-mono" style="font-size:0.78rem;">${NT.formatFormat(media.format) || ''}</span>
        ${media.seasonYear ? `<span class="text-muted text-mono" style="font-size:0.78rem;">${media.seasonYear}</span>` : ''}
      </div>
      <p class="hero-synopsis">${synopsis}</p>
      <div class="hero-actions">
        <a href="watch.html?id=${media.id}&ep=1" class="btn btn-primary btn-lg">${NT.icon('play', 20)} Watch Now</a>
        <button class="btn btn-ghost btn-lg" onclick="NT_addWatchlist(${media.id}, '${title.replace(/'/g,'').replace(/"/g,'')}')">${NT.icon('bookmark', 16)} Add to Watchlist</button>
      </div>
    </div>
  </div>`;
}

function goToSlide(idx, animate = true) {
  const carousel = document.getElementById('heroCarousel');
  if (!carousel || !heroSlides.length) return;
  heroIndex = ((idx % heroSlides.length) + heroSlides.length) % heroSlides.length;

  carousel.querySelectorAll('.hero-slide').forEach((slide, i) => {
    slide.classList.toggle('active', i === heroIndex);
    slide.setAttribute('aria-hidden', String(i !== heroIndex));
  });

  carousel.querySelectorAll('.hero-dot').forEach((dot, i) => {
    dot.classList.toggle('active', i === heroIndex);
    const prog = dot.querySelector('.hero-dot-progress');
    if (prog) {
      prog.style.animation = 'none';
      prog.offsetHeight; // reflow
      if (i === heroIndex) {
        prog.style.animation = '';
      }
    }
  });

  if (animate) {
    clearTimeout(heroTimer);
    startHeroAuto();
  }
}

function startHeroAuto() {
  clearTimeout(heroTimer);
  heroTimer = setTimeout(() => {
    if (!heroPaused) goToSlide(heroIndex + 1);
    else startHeroAuto();
  }, 7000);
}

/* ============================================================
   2. CONTINUE WATCHING (5.4)
   ============================================================ */
function loadContinueWatching() {
  const section = document.getElementById('continue-watching');
  if (!section) return;

  let history = [];
  try { history = JSON.parse(localStorage.getItem('namiTube_history') || '[]'); } catch {}
  if (!history.length) { section.style.display = 'none'; return; }

  section.style.display = '';
  const recent = history.slice(0, 12);
  const cards  = recent.map(e => NT.renderContinueCard(e)).join('');

  section.innerHTML = `
    <div class="section-header" style="padding:0 clamp(16px,4vw,48px);">
      <h2 class="section-title">${NT.icon('clock', 20)} Continue Watching</h2>
      <a href="history.html" class="section-link">Clear History ${NT.icon('arrowRight', 14)}</a>
    </div>
    <div class="carousel-track-wrap" style="padding:0 clamp(16px,4vw,48px);">
      <button class="carousel-arrow prev" aria-label="Scroll left" onclick="NT_carouselScroll('track-continue',-1)">${NT.icon('chevronLeft', 20)}</button>
      <div class="carousel-track" id="track-continue">${cards}</div>
      <button class="carousel-arrow next" aria-label="Scroll right" onclick="NT_carouselScroll('track-continue',1)">${NT.icon('chevronRight', 20)}</button>
    </div>
  `;
}

/* ============================================================
   3. TRENDING NOW
   ============================================================ */
async function loadTrending() {
  const el = document.getElementById('trending-section');
  if (!el) return;
  el.innerHTML = `<div class="page-section"><div class="section-header"><h2 class="section-title">Trending Now</h2></div><div class="card-grid-portrait">${NT.skeletonPortraitCards(10)}</div></div>`;
  try {
    const data = await NT.fetchTrending(10);
    const list = data?.Page?.media || [];
    el.innerHTML = `<section class="page-section" aria-label="Trending Now">
      <div class="section-header">
        <h2 class="section-title">${NT.icon('trendingUp', 20)} Trending Now</h2>
        <a href="catalog.html?view=trending" class="section-link">View All ${NT.icon('arrowRight', 14)}</a>
      </div>
      <div class="carousel-track-wrap">
        <button class="carousel-arrow prev" aria-label="Scroll left" onclick="NT_carouselScroll('track-trending',-1)">${NT.icon('chevronLeft', 20)}</button>
        <div class="carousel-track" id="track-trending">
          ${list.map(m => `<div class="carousel-portrait-item">${NT.renderPortraitCard(m)}</div>`).join('')}
        </div>
        <button class="carousel-arrow next" aria-label="Scroll right" onclick="NT_carouselScroll('track-trending',1)">${NT.icon('chevronRight', 20)}</button>
      </div>
    </section>`;
  } catch { el.innerHTML = NT.renderErrorState(); }
}

/* ============================================================
   4. LIVE EPISODE TICKER (5.5)
   ============================================================ */
async function loadAiringTicker() {
  const el = document.getElementById('ticker-section');
  if (!el) return;
  try {
    const data = await NT.fetchAiring(20);
    const list = (data?.Page?.media || []).filter(m => m.nextAiringEpisode);
    if (!list.length) { el.style.display = 'none'; return; }

    const items = list.map(m => NT.renderTickerItem(m, m.nextAiringEpisode?.episode));
    const doubled = [...items, ...items].join('');

    el.innerHTML = `<div class="ticker-wrap" role="marquee" aria-label="Recently airing episodes">
      <div class="ticker-inner">${doubled}</div>
    </div>`;
  } catch { el.style.display = 'none'; }
}

/* ============================================================
   5. TOP 10 THIS WEEK (5.3)
   ============================================================ */
async function loadTopRated() {
  const el = document.getElementById('top10-section');
  if (!el) return;

  const skels = Array.from({ length: 10 }, () =>
    `<div class="carousel-ranked-item"><div class="skeleton skeleton-portrait" style="width:100%;"></div></div>`).join('');
  el.innerHTML = `<section class="carousel-section page-section" aria-label="Top 10 This Week">
    <div class="section-header"><h2 class="section-title">${NT.icon('award', 20)} Top 10 This Week</h2>
      <a href="catalog.html?view=top-rated" class="section-link">View All ${NT.icon('arrowRight', 14)}</a>
    </div>
    <div class="carousel-track-wrap"><div class="carousel-track" id="track-top10">${skels}</div></div>
  </section>`;

  try {
    const data = await NT.fetchTopRated(10);
    const list = data?.Page?.media || [];
    const track = document.getElementById('track-top10');
    if (track) {
      track.innerHTML = list.slice(0, 10).map((m, i) => NT.renderRankedCard(m, i + 1)).join('');
    }
  } catch { el.innerHTML = NT.renderErrorState(); }
}

/* ============================================================
   6. CURRENTLY AIRING
   ============================================================ */
async function loadAiring() {
  const el = document.getElementById('airing-section');
  if (!el) return;
  el.innerHTML = `<section class="page-section"><div class="section-header"><h2 class="section-title">Currently Airing</h2></div><div class="card-grid-portrait">${NT.skeletonPortraitCards(6)}</div></section>`;
  try {
    const data = await NT.fetchAiring(12);
    const list = data?.Page?.media || [];
    const { season, year } = NT.currentSeason();

    el.innerHTML = `<section class="carousel-section page-section" aria-label="Currently Airing">
      <div class="section-header">
        <h2 class="section-title">${NT.icon('sparkles', 20)} Currently Airing
          <span id="countdown-wrap" style="margin-left:12px;">
            <span class="countdown-chip">
              <span class="countdown-label">Next Season</span>
              <span id="homeCountdown">...</span>
            </span>
          </span>
        </h2>
        <a href="catalog.html?view=tv" class="section-link">View All ${NT.icon('arrowRight', 14)}</a>
      </div>
      <div class="carousel-track-wrap">
        <button class="carousel-arrow prev" aria-label="Scroll left" onclick="NT_carouselScroll('track-airing',-1)">${NT.icon('chevronLeft', 20)}</button>
        <div class="carousel-track" id="track-airing">
          ${list.map(m => `<div class="carousel-portrait-item">${NT.renderPortraitCard(m)}</div>`).join('')}
        </div>
        <button class="carousel-arrow next" aria-label="Scroll right" onclick="NT_carouselScroll('track-airing',1)">${NT.icon('chevronRight', 20)}</button>
      </div>
    </section>`;
    NT.startCountdown('homeCountdown');
  } catch { el.innerHTML = NT.renderErrorState(); }
}

/* ============================================================
   7. COLLECTION SPOTLIGHT (5.11)
   ============================================================ */
function renderCollectionSpotlight() {
  const el = document.getElementById('spotlight-section');
  if (!el) return;

  // "Because You Watched" personalization
  let personalCard = '';
  try {
    const history = JSON.parse(localStorage.getItem('namiTube_history') || '[]');
    if (history.length) {
      const lastEntry = history[0];
      // We'll just link to action as fallback genre
      personalCard = `<a href="catalog.html?view=popular" class="spotlight-card" aria-label="Because you watched ${lastEntry.title}">
        <div class="spotlight-bg" style="background:linear-gradient(135deg,#1a0a2e,#0a1a2e);">
          <svg width="100%" height="100%" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            ${Array.from({length:20},(_,i)=>`<circle cx="${(i*37)%400}" cy="${(i*29)%200}" r="${5+i%8}" fill="rgba(108,99,255,0.12)"/>`).join('')}
          </svg>
        </div>
        <div class="spotlight-content">
          <div class="spotlight-title">Because You Watched</div>
          <div class="spotlight-desc">${lastEntry.title}</div>
        </div>
      </a>`;
    }
  } catch {}

  el.innerHTML = `<section class="page-section" aria-label="Collection Spotlight">
    <div class="section-header"><h2 class="section-title">${NT.icon('sparkles', 20)} Collections</h2></div>
    <div class="spotlight-grid">
      <a href="catalog.html?view=top-rated" class="spotlight-card" aria-label="Award Winners">
        <div class="spotlight-bg" style="background:linear-gradient(135deg,#1a0a0a,#2e1a0a);">
          <svg width="100%" height="100%" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            ${Array.from({length:8},(_,i)=>`<ellipse cx="${50+i*45}" cy="100" rx="${20+i*5}" ry="${80}" fill="rgba(245,158,11,0.07)" transform="rotate(${i*8},${50+i*45},100)"/>`).join('')}
          </svg>
        </div>
        <div class="spotlight-content">
          <div class="spotlight-icon">${NT.icon('award', 32)}</div>
          <div class="spotlight-title">Award Winners</div>
          <div class="spotlight-desc">Top-scored anime of all time</div>
        </div>
      </a>
      <a href="catalog.html?view=popular" class="spotlight-card" aria-label="Hidden Gems">
        <div class="spotlight-bg" style="background:linear-gradient(135deg,#0a1a0a,#0a2e1a);">
          <svg width="100%" height="100%" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            ${Array.from({length:30},(_,i)=>`<circle cx="${(i*71)%400}" cy="${(i*53)%200}" r="3" fill="rgba(34,197,94,0.15)"/>`).join('')}
          </svg>
        </div>
        <div class="spotlight-content">
          <div class="spotlight-icon">${NT.icon('sparkles', 32)}</div>
          <div class="spotlight-title">Hidden Gems</div>
          <div class="spotlight-desc">Underrated anime you must see</div>
        </div>
      </a>
      <a href="catalog.html?view=movies" class="spotlight-card" aria-label="Studio Picks">
        <div class="spotlight-bg" style="background:linear-gradient(135deg,#0a0a2e,#1a0a3e);">
          <svg width="100%" height="100%" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            ${Array.from({length:6},(_,i)=>`<rect x="${i*70}" y="${20+i*10}" width="60" height="160" rx="4" fill="rgba(108,99,255,0.08)" transform="rotate(${-10+i*4},${i*70+30},100)"/>`).join('')}
          </svg>
        </div>
        <div class="spotlight-content">
          <div class="spotlight-icon">${NT.icon('film', 32)}</div>
          <div class="spotlight-title">Studio Picks</div>
          <div class="spotlight-desc">Best anime films from top studios</div>
        </div>
      </a>
      ${personalCard || `<a href="catalog.html?view=upcoming" class="spotlight-card" aria-label="Upcoming">
        <div class="spotlight-bg" style="background:linear-gradient(135deg,#1a0a2e,#2e0a1a);">
          <svg width="100%" height="100%" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <circle cx="200" cy="100" r="120" fill="rgba(255,107,157,0.05)"/>
            <circle cx="200" cy="100" r="80" fill="rgba(255,107,157,0.07)"/>
            <circle cx="200" cy="100" r="40" fill="rgba(255,107,157,0.1)"/>
          </svg>
        </div>
        <div class="spotlight-content">
          <div class="spotlight-icon">${NT.icon('calendarDays', 32)}</div>
          <div class="spotlight-title">Coming Soon</div>
          <div class="spotlight-desc">Upcoming anime to watch for</div>
        </div>
      </a>`}
    </div>
  </section>`;
}

/* ============================================================
   8. BY-GENRE SHOWCASE
   ============================================================ */
let genreGrid = null;
let activeGenre = GENRES_HOME[0];

async function renderByGenre() {
  const el = document.getElementById('by-genre');
  if (!el) return;

  el.innerHTML = `<section class="page-section" id="by-genre-section" aria-label="Browse by Genre">
    <div class="section-header"><h2 class="section-title">${NT.icon('list', 20)} Browse by Genre</h2></div>
    <div class="genre-pills" id="genre-pills-home">
      ${GENRES_HOME.map(g => `<button class="genre-pill${g === activeGenre ? ' active' : ''}" data-genre="${g}" aria-pressed="${g === activeGenre}">${g}</button>`).join('')}
    </div>
    <div id="genre-grid-home" class="card-grid-portrait">${NT.skeletonPortraitCards(12)}</div>
    <div style="text-align:center;margin-top:24px;">
      <a href="genre.html?name=${encodeURIComponent(activeGenre)}" class="btn btn-secondary" id="genre-view-all">View All ${activeGenre} ${NT.icon('arrowRight', 14)}</a>
    </div>
  </section>`;

  genreGrid = document.getElementById('genre-grid-home');
  loadGenreGrid(activeGenre);

  document.getElementById('genre-pills-home')?.addEventListener('click', e => {
    const btn = e.target.closest('.genre-pill');
    if (!btn) return;
    activeGenre = btn.dataset.genre;
    document.querySelectorAll('#genre-pills-home .genre-pill').forEach(b => {
      b.classList.toggle('active', b.dataset.genre === activeGenre);
      b.setAttribute('aria-pressed', String(b.dataset.genre === activeGenre));
    });
    const viewAll = document.getElementById('genre-view-all');
    if (viewAll) { viewAll.href = `genre.html?name=${encodeURIComponent(activeGenre)}`; viewAll.innerHTML = `View All ${activeGenre} ${NT.icon('arrowRight', 14)}`; }
    genreGrid.innerHTML = NT.skeletonPortraitCards(12);
    loadGenreGrid(activeGenre);
  });
}

async function loadGenreGrid(genre) {
  try {
    const data = await NT.fetchByGenre(genre, 1, 12);
    const list = data?.Page?.media || [];
    if (genreGrid) genreGrid.innerHTML = list.map(m => NT.renderPortraitCard(m)).join('');
  } catch {
    if (genreGrid) genreGrid.innerHTML = NT.renderErrorState();
  }
}

/* ============================================================
   9. ANIMATED STATS BAR (5.7)
   ============================================================ */
function renderStatsBar_home() {
  const el = document.getElementById('stats-section');
  if (!el) return;
  const stats = [
    { num: 12000, suffix: '+', label: 'Episodes Indexed' },
    { num: 5000,  suffix: '+', label: 'Titles Available' },
    { num: 100,   suffix: '%', label: 'Free to Watch' },
    { num: 0,     suffix: ' Ads', prefix: 'Zero ', label: 'No Ads Ever' },
  ];
  // Override last stat for animation
  const statsFixed = [
    { num: 12000, suffix: '+', label: 'Episodes Indexed' },
    { num: 5000,  suffix: '+', label: 'Titles Available' },
    { num: 100,   suffix: '%', label: 'Free Forever' },
    { num: 0,     suffix: '',  label: 'Zero Ads. Always.' },
  ];
  el.innerHTML = `<div class="page-section">${NT.renderStatsBar(statsFixed)}</div>`;
  NT.animateStatsBar();
}

/* ============================================================
   10. MOVIE SPOTLIGHT
   ============================================================ */
async function loadMovieSpotlight() {
  const el = document.getElementById('movies-section');
  if (!el) return;
  el.innerHTML = `<section class="page-section" aria-label="Movie Spotlight">
    <div class="section-header"><h2 class="section-title">${NT.icon('film', 20)} Movie Spotlight</h2>
      <a href="catalog.html?view=movies" class="section-link">View All ${NT.icon('arrowRight', 14)}</a>
    </div>
    <div class="card-grid-wide">${NT.skeletonWideCards(3)}</div>
  </section>`;
  try {
    const data = await NT.fetchMovies(6);
    const list = data?.Page?.media || [];
    el.querySelector('.card-grid-wide').innerHTML = list.slice(0, 6).map(m => NT.renderWideCard(m)).join('');
  } catch { el.innerHTML = NT.renderErrorState(); }
}

/* ============================================================
   ADD TO WATCHLIST (accessible from hero button)
   ============================================================ */
function NT_addWatchlist(id, title) {
  try {
    let wl = JSON.parse(localStorage.getItem('namiTube_watchlist') || '[]');
    if (wl.find(e => e.animeId === id)) {
      NT_showToast(`${title} is already in your watchlist`, 'info');
      return;
    }
    wl.unshift({ animeId: id, title, cover: '', addedAt: new Date().toISOString() });
    localStorage.setItem('namiTube_watchlist', JSON.stringify(wl));
    NT_showToast(`Added "${title}" to Watchlist`, 'success');
  } catch { NT_showToast('Could not save to watchlist', 'error'); }
}
window.NT_addWatchlist = NT_addWatchlist;

// Expose icon helpers used in SVG map
function icon(name, size) { return NT.icon(name, size); }

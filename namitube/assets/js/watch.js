/* ============================================================
   NamiTube — watch.js
   Watch Page — Video Player + Episode List + Comments
   ============================================================ */

const params     = new URLSearchParams(location.search);
const animeId    = parseInt(params.get('id'), 10);
let   episodeNum = parseInt(params.get('ep'), 10) || 1;
let   currentLang   = params.get('lang') || getPrefs().defaultLang || 'sub';
let   currentServer = params.get('server') || getPrefs().defaultServer || 'MegaCloud';

const SERVERS = {
  MegaCloud: {
    sub: (id, ep) => `https://megaplay.buzz/stream/ani/${id}/${ep}/sub`,
    dub: (id, ep) => `https://megaplay.buzz/stream/ani/${id}/${ep}/dub`,
  },
  VidNest: {
    sub: (id, ep) => `https://vidnest.fun/anime/${id}/${ep}/sub`,
    dub: (id, ep) => `https://vidnest.fun/anime/${id}/${ep}/dub`,
  },
  AnimePahe: {
    sub: (id, ep) => `https://vidnest.fun/animepahe/${id}/${ep}/sub`,
    dub: (id, ep) => `https://vidnest.fun/animepahe/${id}/${ep}/dub`,
  },
};

const SANDBOX_DEFAULT = 'allow-scripts allow-same-origin allow-presentation allow-forms';

function getPrefs() {
  try { return JSON.parse(localStorage.getItem('namiTube_preferences') || '{}'); } catch { return {}; }
}
function getSandboxDisabled() {
  return JSON.parse(localStorage.getItem('namiTube_sandboxDisabled') || 'false');
}

let totalEpisodes = 0;
let animeData = null;

document.addEventListener('DOMContentLoaded', async () => {
  if (!animeId) {
    document.getElementById('watch-main').innerHTML = NT.renderErrorState('No anime ID provided.');
    return;
  }
  renderPlayerShell();
  loadWatchPage();
});

/* ============================================================
   PLAYER SHELL (renders immediately)
   ============================================================ */
function renderPlayerShell() {
  const main = document.getElementById('watch-main');
  const sandboxDisabled = getSandboxDisabled();

  main.innerHTML = `
    <!-- Ambient backdrop -->
    <div class="watch-ambient" id="watchAmbient" aria-hidden="true"></div>

    <!-- Sticky Now Playing Bar -->
    <div class="now-playing-bar" id="nowPlayingBar" aria-label="Now playing">
      <img class="now-playing-thumb" id="npThumb" src="${NT.PLACEHOLDER}" alt="" loading="lazy" decoding="async">
      <div class="now-playing-info">
        <div class="now-playing-title" id="npTitle">Loading...</div>
        <div class="now-playing-ep" id="npEp">Episode ${episodeNum}</div>
      </div>
      <div class="now-playing-actions">
        <button class="btn btn-ghost btn-sm" id="npPrev" aria-label="Previous episode" onclick="changeEp(-1)">${NT.icon('chevronLeft', 16)}</button>
        <button class="btn btn-ghost btn-sm" id="npNext" aria-label="Next episode" onclick="changeEp(1)">${NT.icon('chevronRight', 16)}</button>
        <button class="btn btn-secondary btn-sm" onclick="document.getElementById('playerWrap').scrollIntoView({behavior:'smooth'})">Back to Player</button>
      </div>
    </div>

    <!-- Breadcrumb -->
    <nav class="watch-breadcrumb" aria-label="Breadcrumb">
      ${NT.icon('house', 14)} <a href="index.html">Home</a>
      <span aria-hidden="true">/</span>
      <a href="anime.html?id=${animeId}" id="breadcrumbTitle">Anime</a>
      <span aria-hidden="true">/</span>
      <span aria-current="page">Episode ${episodeNum}</span>
    </nav>

    <div class="watch-layout">
      <!-- LEFT: Player + controls + ep list + comments -->
      <div class="watch-left">
        <!-- Title block -->
        <div class="watch-title-block">
          <h1 class="watch-anime-title" id="watchTitle">Loading...</h1>
          <div class="watch-ep-label" id="watchEpLabel">Episode ${episodeNum}</div>
          <div id="watchGenres" class="anime-genres" style="margin-bottom:0;"></div>
        </div>

        <!-- Player -->
        <div id="playerWrap">
          <div class="player-wrapper">
            <div class="player-skeleton" id="playerSkeleton" aria-hidden="true"></div>
            <iframe
              id="player-iframe"
              title="Video player — Episode ${episodeNum}"
              src=""
              allowfullscreen
              allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
              referrerpolicy="no-referrer"
              sandbox="${SANDBOX_DEFAULT}"
            ></iframe>
          </div>
        </div>

        <!-- Player controls bar -->
        <div class="player-controls-bar" role="group" aria-label="Player controls">
          <div class="lang-tabs" role="tablist" aria-label="Audio language">
            <button class="lang-tab${currentLang === 'sub' ? ' active' : ''}" data-lang="sub" role="tab" aria-selected="${currentLang === 'sub'}" onclick="setLang('sub')">SUB</button>
            <button class="lang-tab${currentLang === 'dub' ? ' active' : ''}" data-lang="dub" role="tab" aria-selected="${currentLang === 'dub'}" onclick="setLang('dub')">DUB</button>
          </div>

          <div class="server-list" role="group" aria-label="Streaming server">
            ${['MegaCloud','VidNest','AnimePahe'].map(s =>
              `<button class="server-btn${s === currentServer ? ' active' : ''}" data-server="${s}" onclick="setServer('${s}')">${s}</button>`
            ).join('')}
          </div>

          <label class="sandbox-toggle-wrapper${sandboxDisabled ? ' active' : ''}" id="sandboxWrapper" aria-label="Disable Sandbox toggle">
            <input type="checkbox" id="sandboxToggle" ${sandboxDisabled ? 'checked' : ''} aria-label="Disable Sandbox">
            <div class="toggle-visual" role="presentation"></div>
            <span class="toggle-label">Disable Sandbox</span>
            <button type="button" class="info-btn" id="sandboxInfoBtn" aria-label="What does Disable Sandbox do?">
              ${NT.icon('info', 16)}
            </button>
          </label>
        </div>

        <!-- Sandbox hint -->
        <div class="sandbox-hint" id="sandboxHint" style="${sandboxDisabled ? '' : 'display:none;'}">
          If the player shows <strong>"Please disable sandbox"</strong> instead of the video,
          turn on <strong>Disable Sandbox</strong> above — the player reloads automatically with
          full permissions, same as opening it in its own tab. Turn it back off afterward for
          extra protection against pop-ups when browsing other servers.
        </div>

        <!-- Episode navigation -->
        <div class="ep-nav-controls">
          <button class="ep-nav-btn" id="epPrevBtn" onclick="changeEp(-1)" aria-label="Previous episode">
            ${NT.icon('chevronLeft', 16)} Previous
          </button>
          <span style="flex:1;text-align:center;font-family:var(--font-mono);font-size:0.85rem;color:var(--text-secondary);">EP <span id="epNumDisplay">${episodeNum}</span></span>
          <button class="ep-nav-btn" id="epNextBtn" onclick="changeEp(1)" aria-label="Next episode">
            Next ${NT.icon('chevronRight', 16)}
          </button>
        </div>

        <!-- Episode list (mobile: horizontal strip, desktop: grid) -->
        <section aria-label="Episode list">
          <div class="ep-tabs" role="tablist" style="margin-bottom:12px;">
            <button class="ep-tab active" data-lang="sub" onclick="setLang('sub')" role="tab" aria-selected="${currentLang === 'sub'}">SUB</button>
            <button class="ep-tab${currentLang === 'dub' ? ' active' : ''}" data-lang="dub" onclick="setLang('dub')" role="tab" aria-selected="${currentLang === 'dub'}">DUB</button>
          </div>
          <div class="ep-list" id="epList" role="list" aria-label="Episodes"></div>
        </section>

        <!-- Info Accordion -->
        <div id="animeAccordion" style="margin-top:24px;"></div>

        <!-- Recommendations -->
        <div id="watchRecs" style="margin-top:8px;"></div>

        <!-- Comments -->
        <section class="page-section comment-section" aria-label="Episode Discussion">
          <h3 class="section-label">Episode Discussion</h3>
          <div id="disqus_thread"></div>
          <noscript>Please enable JavaScript to view the <a href="https://disqus.com/?ref_noscript" rel="nofollow">comments powered by Disqus.</a></noscript>
        </section>
      </div>

      <!-- RIGHT: Glass info card -->
      <aside class="watch-right" aria-label="Anime info">
        <div class="glass-info-card" id="glassInfo">
          <div class="skeleton skeleton-portrait" style="margin-bottom:16px;"></div>
          <div class="skeleton skeleton-text" style="margin-bottom:8px;"></div>
          <div class="skeleton skeleton-text short"></div>
        </div>
      </aside>
    </div>
  `;

  // Sandbox toggle behavior
  const sandboxToggle = document.getElementById('sandboxToggle');
  const sandboxWrapper = document.getElementById('sandboxWrapper');
  const sandboxHint   = document.getElementById('sandboxHint');
  const sandboxInfoBtn= document.getElementById('sandboxInfoBtn');

  sandboxToggle?.addEventListener('change', (e) => {
    const disabled = e.target.checked;
    localStorage.setItem('namiTube_sandboxDisabled', JSON.stringify(disabled));
    sandboxWrapper?.classList.toggle('active', disabled);
    sandboxHint.style.display = disabled ? '' : 'none';
    renderPlayer();
    NT_showToast(disabled
      ? 'Sandbox disabled — player has full permissions.'
      : 'Sandbox enabled — restricted mode active.');
  });

  sandboxInfoBtn?.addEventListener('click', () => {
    sandboxHint.style.display = sandboxHint.style.display === 'none' ? '' : 'none';
  });

  // Sticky bar on scroll
  const bar = document.getElementById('nowPlayingBar');
  const playerWrap = document.getElementById('playerWrap');
  if (bar && playerWrap) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => bar.classList.toggle('visible', !e.isIntersecting));
    }, { threshold: 0 });
    io.observe(playerWrap);
  }

  renderPlayer();
}

/* ============================================================
   RENDER PLAYER (applies sandbox + src)
   ============================================================ */
function renderPlayer() {
  const iframe   = document.getElementById('player-iframe');
  const skeleton = document.getElementById('playerSkeleton');
  if (!iframe) return;

  if (getSandboxDisabled()) {
    iframe.removeAttribute('sandbox');
  } else {
    iframe.setAttribute('sandbox', SANDBOX_DEFAULT);
  }

  if (skeleton) skeleton.classList.remove('hidden');
  const src = SERVERS[currentServer]?.[currentLang]?.(animeId, episodeNum);
  iframe.src = src || '';
  iframe.addEventListener('load', () => {
    setTimeout(() => skeleton?.classList.add('hidden'), 500);
  }, { once: true });
}

/* ============================================================
   LOAD FULL PAGE DATA
   ============================================================ */
async function loadWatchPage() {
  try {
    const data = await NT.fetchAnimeDetail(animeId);
    animeData  = data?.Media;
    if (!animeData) return;

    const title = NT.getTitle(animeData);
    totalEpisodes = animeData.episodes || (animeData.nextAiringEpisode?.episode - 1) || 24;

    // Update SEO
    document.title = `${title} — Episode ${episodeNum} — NamiTube`;
    document.querySelector('meta[name="description"]')?.setAttribute('content', `Watch ${title} Episode ${episodeNum} on NamiTube — free streaming, Sub and Dub.`);

    // Ambient backdrop
    const ambient = document.getElementById('watchAmbient');
    if (ambient && animeData.bannerImage) {
      ambient.style.backgroundImage = `url('${animeData.bannerImage}')`;
    }

    // Dynamic accent from cover color
    if (animeData.coverImage?.color) {
      document.documentElement.style.setProperty('--accent', animeData.coverImage.color);
      document.documentElement.style.setProperty('--accent-glow', `${animeData.coverImage.color}55`);
    }

    // Update title elements
    const watchTitle   = document.getElementById('watchTitle');
    const watchEpLabel = document.getElementById('watchEpLabel');
    const breadcrumb   = document.getElementById('breadcrumbTitle');
    const npTitle      = document.getElementById('npTitle');
    const npThumb      = document.getElementById('npThumb');

    if (watchTitle)   watchTitle.textContent  = title;
    if (watchEpLabel) watchEpLabel.textContent = `Episode ${episodeNum}`;
    if (breadcrumb)  { breadcrumb.textContent = title; breadcrumb.href = `anime.html?id=${animeId}`; }
    if (npTitle)     npTitle.textContent = title;
    if (npThumb)     npThumb.src = animeData.coverImage?.large || NT.PLACEHOLDER;

    // Genres
    const genreEl = document.getElementById('watchGenres');
    if (genreEl && animeData.genres) {
      genreEl.innerHTML = animeData.genres.slice(0, 4).map(g =>
        `<a href="genre.html?name=${encodeURIComponent(g)}" class="anime-genre-pill">${g}</a>`
      ).join('');
    }

    // Update iframe title
    const iframe = document.getElementById('player-iframe');
    if (iframe) iframe.title = `${title} — Episode ${episodeNum}`;

    // Episode list
    renderEpList();

    // Glass info card
    renderGlassCard();

    // Accordion
    renderAccordion_watch();

    // Recs
    const recsEl = document.getElementById('watchRecs');
    if (recsEl) recsEl.innerHTML = NT.renderRecommendations(animeData.recommendations);

    // Ep nav buttons
    updateEpNav();

    // Save to history
    saveHistory();

    // Disqus
    NT.loadDisqus(
      `anime-${animeId}-ep-${episodeNum}`,
      `${location.origin}${location.pathname}?id=${animeId}&ep=${episodeNum}`
    );

  } catch (e) {
    console.error('[watch.js]', e);
  }
}

/* ============================================================
   RENDER EPISODE LIST
   ============================================================ */
function renderEpList() {
  const el = document.getElementById('epList');
  if (!el || !animeData) return;

  let watchedEps = new Set();
  try {
    const prog = JSON.parse(localStorage.getItem('namiTube_episodeProgress') || '{}');
    Object.keys(prog).filter(k => k.startsWith(`${animeId}_`)).forEach(k => {
      watchedEps.add(parseInt(k.split('_')[1]));
    });
  } catch {}

  const epCount = totalEpisodes;
  el.innerHTML = Array.from({ length: epCount }, (_, i) => {
    const n = i + 1;
    const isCurrent = n === episodeNum;
    const watched   = watchedEps.has(n) && !isCurrent;
    return `<a href="watch.html?id=${animeId}&ep=${n}&lang=${currentLang}&server=${currentServer}"
      class="ep-card${isCurrent ? ' current' : ''}${watched ? ' watched' : ''}"
      role="listitem"
      aria-label="Episode ${n}${isCurrent ? ', currently playing' : ''}${watched ? ', watched' : ''}">
      ${NT.icon('play', 12)} EP ${n}
    </a>`;
  }).join('');

  // Scroll current ep into view
  setTimeout(() => {
    el.querySelector('.ep-card.current')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, 300);
}

/* ============================================================
   GLASS INFO CARD
   ============================================================ */
function renderGlassCard() {
  const el = document.getElementById('glassInfo');
  if (!el || !animeData) return;

  const title  = NT.getTitle(animeData);
  const cover  = animeData.coverImage?.large || NT.PLACEHOLDER;
  const score  = animeData.averageScore;
  const status = NT.formatStatus(animeData.status);
  const eps    = animeData.episodes || '?';

  let inWatchlist = false, inFavorites = false;
  try {
    const wl = JSON.parse(localStorage.getItem('namiTube_watchlist') || '[]');
    const fv = JSON.parse(localStorage.getItem('namiTube_favorites') || '[]');
    inWatchlist = wl.some(e => e.animeId === animeId);
    inFavorites = fv.some(e => e.animeId === animeId);
  } catch {}

  el.innerHTML = `
    <a href="anime.html?id=${animeId}">
      <img src="${cover}" alt="${title}" loading="lazy" decoding="async" onerror="this.src='${NT.PLACEHOLDER}'" style="width:100%;aspect-ratio:2/3;object-fit:cover;border-radius:var(--radius-md);margin-bottom:12px;">
    </a>
    <div style="font-family:var(--font-display);font-weight:700;font-size:0.95rem;margin-bottom:8px;">
      <a href="anime.html?id=${animeId}" style="color:var(--text-primary);">${title}</a>
    </div>
    <div style="display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap;">
      ${score ? `<span class="card-score" style="position:static;">${NT.icon('star', 12)} ${NT.formatScore(score)}</span>` : ''}
      <span style="font-family:var(--font-mono);font-size:0.75rem;color:var(--text-secondary);">${eps} eps</span>
      <span style="font-family:var(--font-mono);font-size:0.75rem;color:var(--text-secondary);">${status}</span>
    </div>
    <div class="glass-info-actions">
      <button class="btn btn-secondary" style="justify-content:center;" id="glassWlBtn" onclick="toggleGlassWL(${animeId},'${title.replace(/'/g,'')}','${cover}')">
        ${NT.icon('bookmark', 16)} ${inWatchlist ? 'In Watchlist' : 'Add to Watchlist'}
      </button>
      <button class="btn btn-ghost" style="justify-content:center;" id="glassFavBtn" onclick="toggleGlassFav(${animeId},'${title.replace(/'/g,'')}','${cover}')">
        ${NT.icon('heart', 16)} ${inFavorites ? 'Favorited' : 'Favorite'}
      </button>
      <button class="btn btn-ghost" style="justify-content:center;" onclick="shareWatch('${title.replace(/'/g,'')}')">
        ${NT.icon('share2', 16)} Share
      </button>
    </div>
  `;
}

function renderAccordion_watch() {
  const el = document.getElementById('animeAccordion');
  if (!el || !animeData) return;
  const desc   = NT.cleanDescription(animeData.description || '') || 'No synopsis available.';
  const genres = (animeData.genres || []).join(', ');
  const studio = animeData.studios?.nodes?.[0]?.name || 'Unknown';

  el.innerHTML = NT.renderAccordion([
    { title: 'Synopsis', content: `<p>${desc}</p>` },
    { title: 'Genres', content: `<p>${genres || 'N/A'}</p>` },
    { title: 'Studio & Info', content: `<p><strong>Studio:</strong> ${studio}<br><strong>Format:</strong> ${NT.formatFormat(animeData.format)}<br><strong>Status:</strong> ${NT.formatStatus(animeData.status)}</p>` },
  ]);
  NT.initAccordions(el);
}

/* ============================================================
   PLAYER CONTROLS
   ============================================================ */
function setLang(lang) {
  currentLang = lang;
  document.querySelectorAll('.lang-tab').forEach(t => {
    t.classList.toggle('active', t.dataset.lang === lang);
    t.setAttribute('aria-selected', String(t.dataset.lang === lang));
  });
  document.querySelectorAll('.ep-tab').forEach(t => {
    t.classList.toggle('active', t.dataset.lang === lang);
    t.setAttribute('aria-selected', String(t.dataset.lang === lang));
  });
  renderPlayer();
}

function setServer(server) {
  currentServer = server;
  document.querySelectorAll('.server-btn').forEach(b => b.classList.toggle('active', b.dataset.server === server));
  renderPlayer();
}

function changeEp(dir) {
  const next = episodeNum + dir;
  if (next < 1 || (totalEpisodes && next > totalEpisodes)) return;
  const url = new URL(location.href);
  url.searchParams.set('ep', next);
  url.searchParams.set('lang', currentLang);
  url.searchParams.set('server', currentServer);
  location.href = url.toString();
}

function updateEpNav() {
  const prevBtn = document.getElementById('epPrevBtn');
  const nextBtn = document.getElementById('epNextBtn');
  const npPrev  = document.getElementById('npPrev');
  const npNext  = document.getElementById('npNext');
  if (prevBtn) prevBtn.disabled = episodeNum <= 1;
  if (nextBtn) nextBtn.disabled = totalEpisodes > 0 && episodeNum >= totalEpisodes;
  if (npPrev)  npPrev.disabled  = episodeNum <= 1;
  if (npNext)  npNext.disabled  = totalEpisodes > 0 && episodeNum >= totalEpisodes;
}

/* ============================================================
   HISTORY SAVE
   ============================================================ */
function saveHistory() {
  if (!animeData) return;
  try {
    let history = JSON.parse(localStorage.getItem('namiTube_history') || '[]');
    history = history.filter(e => !(e.animeId === animeId && e.episode === episodeNum));
    history.unshift({
      animeId,
      title: NT.getTitle(animeData),
      cover: animeData.coverImage?.large || '',
      episode: episodeNum,
      progress: 0,
      duration: animeData.duration ? animeData.duration * 60 : 1440,
      watchedAt: new Date().toISOString()
    });
    if (history.length > 200) history = history.slice(0, 200);
    localStorage.setItem('namiTube_history', JSON.stringify(history));
  } catch {}
}

/* ============================================================
   WATCHLIST / FAV HELPERS
   ============================================================ */
function toggleGlassWL(id, title, cover) {
  try {
    let wl = JSON.parse(localStorage.getItem('namiTube_watchlist') || '[]');
    const idx = wl.findIndex(e => e.animeId === id);
    const btn = document.getElementById('glassWlBtn');
    if (idx > -1) {
      wl.splice(idx, 1);
      localStorage.setItem('namiTube_watchlist', JSON.stringify(wl));
      if (btn) btn.innerHTML = `${NT.icon('bookmark', 16)} Add to Watchlist`;
      NT_showToast('Removed from Watchlist', 'info');
    } else {
      wl.unshift({ animeId: id, title, cover, addedAt: new Date().toISOString() });
      localStorage.setItem('namiTube_watchlist', JSON.stringify(wl));
      if (btn) btn.innerHTML = `${NT.icon('bookmark', 16)} In Watchlist`;
      NT_showToast('Added to Watchlist', 'success');
    }
  } catch { NT_showToast('Error', 'error'); }
}
window.toggleGlassWL = toggleGlassWL;

function toggleGlassFav(id, title, cover) {
  try {
    let fv = JSON.parse(localStorage.getItem('namiTube_favorites') || '[]');
    const idx = fv.findIndex(e => e.animeId === id);
    const btn = document.getElementById('glassFavBtn');
    if (idx > -1) {
      fv.splice(idx, 1);
      localStorage.setItem('namiTube_favorites', JSON.stringify(fv));
      if (btn) btn.innerHTML = `${NT.icon('heart', 16)} Favorite`;
      NT_showToast('Removed from Favorites', 'info');
    } else {
      fv.unshift({ animeId: id, title, cover, addedAt: new Date().toISOString() });
      localStorage.setItem('namiTube_favorites', JSON.stringify(fv));
      if (btn) btn.innerHTML = `${NT.icon('heart', 16)} Favorited`;
      NT_showToast('Added to Favorites', 'success');
    }
  } catch { NT_showToast('Error', 'error'); }
}
window.toggleGlassFav = toggleGlassFav;

function shareWatch(title) {
  if (navigator.share) {
    navigator.share({ title: `${title} EP ${episodeNum} — NamiTube`, url: location.href });
  } else {
    navigator.clipboard?.writeText(location.href);
    NT_showToast('Link copied!', 'success');
  }
}
window.shareWatch = shareWatch;

window.changeEp  = changeEp;
window.setLang   = setLang;
window.setServer = setServer;

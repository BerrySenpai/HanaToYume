/* ============================================================
   NamiTube — anime.js
   Anime Detail Page
   ============================================================ */

const params  = new URLSearchParams(location.search);
const animeId = parseInt(params.get('id'), 10);

document.addEventListener('DOMContentLoaded', async () => {
  if (!animeId) {
    document.getElementById('anime-main').innerHTML = NT.renderErrorState('No anime ID provided. Please go back and try again.');
    return;
  }
  loadAnimeDetail(animeId);
});

async function loadAnimeDetail(id) {
  const main = document.getElementById('anime-main');
  main.innerHTML = `<div style="padding:80px 24px;text-align:center;">${NT.renderScoreRing(0, 80)}<p style="margin-top:16px;color:var(--text-secondary);">Loading...</p></div>`;

  try {
    const data = await NT.fetchAnimeDetail(id);
    const media = data?.Media;
    if (!media) { main.innerHTML = NT.renderErrorState('Anime not found.'); return; }
    renderPage(media);
  } catch (e) {
    main.innerHTML = NT.renderErrorState('Failed to load anime details. Please try again.');
  }
}

function renderPage(media) {
  const main  = document.getElementById('anime-main');
  const title = NT.getTitle(media);
  const desc  = NT.cleanDescription(media.description || '');
  const score = media.averageScore;
  const coverImg = media.coverImage?.extraLarge || media.coverImage?.large || NT.PLACEHOLDER;
  const bannerImg= media.bannerImage || '';
  const studio   = media.studios?.nodes?.[0]?.name || 'Unknown';
  const genres   = media.genres || [];
  const eps      = media.episodes || '?';
  const dur      = media.duration ? `${media.duration} min` : 'N/A';
  const status   = NT.formatStatus(media.status);
  const season   = NT.formatSeason(media.season, media.seasonYear);
  const format   = NT.formatFormat(media.format);

  // Update SEO
  document.title = `${title} — NamiTube`;
  document.querySelector('meta[name="description"]')?.setAttribute('content', desc.substring(0, 155));
  document.querySelector('meta[property="og:title"]')?.setAttribute('content', `${title} — NamiTube`);
  document.querySelector('meta[property="og:image"]')?.setAttribute('content', bannerImg || coverImg);
  document.querySelector('meta[name="twitter:image"]')?.setAttribute('content', bannerImg || coverImg);

  // Check watchlist/favorites
  let inWatchlist = false, inFavorites = false;
  try {
    const wl = JSON.parse(localStorage.getItem('namiTube_watchlist') || '[]');
    const fv = JSON.parse(localStorage.getItem('namiTube_favorites') || '[]');
    inWatchlist = wl.some(e => e.animeId === media.id);
    inFavorites = fv.some(e => e.animeId === media.id);
  } catch {}

  // Watched episodes
  let watchedEps = new Set();
  try {
    const prog = JSON.parse(localStorage.getItem('namiTube_episodeProgress') || '{}');
    Object.keys(prog).filter(k => k.startsWith(`${media.id}_`)).forEach(k => {
      watchedEps.add(parseInt(k.split('_')[1]));
    });
  } catch {}

  const epCount = media.episodes || (media.nextAiringEpisode ? media.nextAiringEpisode.episode - 1 : 12);
  const epNums  = Array.from({ length: epCount }, (_, i) => i + 1);

  main.innerHTML = `
    <!-- Banner -->
    <div class="anime-hero-banner">
      ${bannerImg ? `<img src="${bannerImg}" alt="${title} banner" loading="lazy" decoding="async" onerror="this.style.display='none'">` : `<div style="width:100%;height:100%;background:var(--gradient-hero);"></div>`}
      <div class="banner-overlay"></div>
    </div>

    <!-- Info Panel -->
    <div class="anime-info-panel">
      <!-- Cover Column -->
      <div class="anime-cover-col">
        <img class="anime-cover" src="${coverImg}" alt="${title} cover" loading="lazy" decoding="async" onerror="this.src='${NT.PLACEHOLDER}'">
        ${NT.renderScoreRing(score, 80)}
        <div class="anime-action-btns">
          <a href="watch.html?id=${media.id}&ep=1" class="btn btn-primary" style="justify-content:center;">${NT.icon('play', 16)} Watch Now</a>
          <button class="btn btn-secondary" id="wlBtn" onclick="toggleWatchlist(${media.id},'${title.replace(/'/g,'')}','${coverImg}')" style="justify-content:center;">
            ${NT.icon('bookmark', 16)} ${inWatchlist ? 'In Watchlist' : 'Add to Watchlist'}
          </button>
          <button class="btn btn-ghost" id="favBtn" onclick="toggleFavorite(${media.id},'${title.replace(/'/g,'')}','${coverImg}')" style="justify-content:center;">
            ${NT.icon('heart', 16)} ${inFavorites ? 'Favorited' : 'Favorite'}
          </button>
          <button class="btn btn-ghost" onclick="shareAnime('${title.replace(/'/g,'')}')" style="justify-content:center;">
            ${NT.icon('share2', 16)} Share
          </button>
        </div>
      </div>

      <!-- Info Column -->
      <div class="anime-info-col">
        <h1 class="anime-title-main">${title}</h1>
        ${media.title?.native ? `<div class="anime-title-native">${media.title.native}</div>` : ''}
        <div class="anime-genres">
          ${genres.map(g => `<a href="genre.html?name=${encodeURIComponent(g)}" class="anime-genre-pill">${g}</a>`).join('')}
        </div>

        <div class="anime-stats-grid">
          <div class="anime-stat-item"><div class="anime-stat-label">Score</div><div class="anime-stat-val">${score ? (score/10).toFixed(1) + '/10' : 'N/A'}</div></div>
          <div class="anime-stat-item"><div class="anime-stat-label">Episodes</div><div class="anime-stat-val">${eps}</div></div>
          <div class="anime-stat-item"><div class="anime-stat-label">Duration</div><div class="anime-stat-val">${dur}</div></div>
          <div class="anime-stat-item"><div class="anime-stat-label">Status</div><div class="anime-stat-val">${status}</div></div>
          <div class="anime-stat-item"><div class="anime-stat-label">Season</div><div class="anime-stat-val">${season || 'N/A'}</div></div>
          <div class="anime-stat-item"><div class="anime-stat-label">Studio</div><div class="anime-stat-val">${studio}</div></div>
          <div class="anime-stat-item"><div class="anime-stat-label">Format</div><div class="anime-stat-val">${format}</div></div>
          <div class="anime-stat-item"><div class="anime-stat-label">Source</div><div class="anime-stat-val">${media.source?.replace(/_/g,' ') || 'N/A'}</div></div>
        </div>

        <div id="synopsisWrap">
          <p class="synopsis-text" id="synopsisText" style="-webkit-line-clamp:4;display:-webkit-box;-webkit-box-orient:vertical;overflow:hidden;">
            ${desc || 'No synopsis available.'}
          </p>
          ${desc.length > 300 ? `<button class="synopsis-toggle" id="synToggle" onclick="toggleSynopsis()">Read More</button>` : ''}
        </div>
      </div>
    </div>

    <!-- Episode List -->
    <section class="page-section" aria-label="Episodes">
      <div class="section-header">
        <h2 class="section-title">${NT.icon('list', 20)} Episodes</h2>
        <div class="ep-tabs" role="tablist">
          <button class="ep-tab active" role="tab" aria-selected="true" data-lang="sub" onclick="setEpLang('sub',this)">SUB</button>
          <button class="ep-tab" role="tab" aria-selected="false" data-lang="dub" onclick="setEpLang('dub',this)">DUB</button>
        </div>
      </div>
      <div class="ep-list" id="epList">
        ${epNums.map(n => {
          const watched = watchedEps.has(n);
          return `<a href="watch.html?id=${media.id}&ep=${n}" class="ep-card${watched ? ' watched' : ''}" aria-label="Episode ${n}${watched ? ', watched' : ''}">
            ${NT.icon('play', 12)} EP ${n}
          </a>`;
        }).join('')}
      </div>
    </section>

    <!-- Character Carousel -->
    ${NT.renderCharCarousel(media.characters)}

    <!-- Relations -->
    ${NT.renderRelations(media.relations)}

    <!-- Recommendations -->
    ${NT.renderRecommendations(media.recommendations)}

    <!-- General Discussion -->
    <section class="page-section comment-section" aria-label="Discussion">
      <h3 class="section-label">Discussion</h3>
      <div id="disqus_thread"></div>
      <noscript>Please enable JavaScript to view the <a href="https://disqus.com/?ref_noscript" rel="nofollow">comments powered by Disqus.</a></noscript>
    </section>
  `;

  NT.animateScoreRings();
  NT.initAccordions();
  NT.loadDisqus(`anime-${media.id}`, `${location.origin}${location.pathname}?id=${media.id}`);
}

let synOpen = false;
function toggleSynopsis() {
  synOpen = !synOpen;
  const txt = document.getElementById('synopsisText');
  const btn = document.getElementById('synToggle');
  if (txt) txt.style.webkitLineClamp = synOpen ? 'unset' : '4';
  if (btn) btn.textContent = synOpen ? 'Read Less' : 'Read More';
}
window.toggleSynopsis = toggleSynopsis;

let currentEpLang = 'sub';
function setEpLang(lang, btn) {
  currentEpLang = lang;
  document.querySelectorAll('.ep-tab').forEach(t => {
    t.classList.toggle('active', t.dataset.lang === lang);
    t.setAttribute('aria-selected', String(t.dataset.lang === lang));
  });
  document.querySelectorAll('.ep-card').forEach(a => {
    const href = a.getAttribute('href') || '';
    const base = href.replace(/&lang=\w+/, '');
    a.setAttribute('href', `${base}&lang=${lang}`);
  });
}
window.setEpLang = setEpLang;

function toggleWatchlist(id, title, cover) {
  try {
    let wl = JSON.parse(localStorage.getItem('namiTube_watchlist') || '[]');
    const idx = wl.findIndex(e => e.animeId === id);
    const btn = document.getElementById('wlBtn');
    if (idx > -1) {
      wl.splice(idx, 1);
      localStorage.setItem('namiTube_watchlist', JSON.stringify(wl));
      if (btn) btn.innerHTML = `${NT.icon('bookmark', 16)} Add to Watchlist`;
      NT_showToast(`Removed from Watchlist`, 'info');
    } else {
      wl.unshift({ animeId: id, title, cover, addedAt: new Date().toISOString() });
      localStorage.setItem('namiTube_watchlist', JSON.stringify(wl));
      if (btn) btn.innerHTML = `${NT.icon('bookmark', 16)} In Watchlist`;
      NT_showToast(`Added to Watchlist`, 'success');
    }
  } catch { NT_showToast('Could not update watchlist', 'error'); }
}
window.toggleWatchlist = toggleWatchlist;

function toggleFavorite(id, title, cover) {
  try {
    let fv = JSON.parse(localStorage.getItem('namiTube_favorites') || '[]');
    const idx = fv.findIndex(e => e.animeId === id);
    const btn = document.getElementById('favBtn');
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
  } catch { NT_showToast('Could not update favorites', 'error'); }
}
window.toggleFavorite = toggleFavorite;

function shareAnime(title) {
  if (navigator.share) {
    navigator.share({ title: `${title} — NamiTube`, url: location.href });
  } else {
    navigator.clipboard?.writeText(location.href);
    NT_showToast('Link copied to clipboard!', 'success');
  }
}
window.shareAnime = shareAnime;

/* ============================================================
   NamiTube — genre.js
   ============================================================ */

const params = new URLSearchParams(location.search);
const genreName = decodeURIComponent(params.get('name') || 'Action');

let currentPage = 1;
let hasNextPage = false;
let isLoading   = false;
let currentSort = 'POPULARITY_DESC';

const SORT_OPTIONS = [
  { value: 'POPULARITY_DESC', label: 'Popularity' },
  { value: 'SCORE_DESC',      label: 'Score' },
  { value: 'START_DATE_DESC', label: 'Newest' },
  { value: 'TITLE_ROMAJI',   label: 'A–Z' },
];

document.addEventListener('DOMContentLoaded', () => {
  document.title = `${genreName} Anime — NamiTube`;

  const main = document.getElementById('genre-main');
  main.innerHTML = `
    <!-- Hero header -->
    <div class="genre-hero">
      <svg class="genre-hero-pattern" width="100%" height="100%" viewBox="0 0 800 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        ${Array.from({length:25},(_,i)=>`<circle cx="${(i*97)%800}" cy="${(i*61)%200}" r="${10+i%15}" fill="rgba(108,99,255,0.15)"/>`).join('')}
        ${Array.from({length:15},(_,i)=>`<rect x="${(i*113)%800}" y="${(i*47)%200}" width="${20+i%30}" height="${20+i%30}" rx="4" fill="rgba(255,107,157,0.08)" transform="rotate(${i*12},${ (i*113)%800+15},${(i*47)%200+15})"/>`).join('')}
      </svg>
      <div style="position:relative;z-index:1;">
        <div style="font-size:0.78rem;color:var(--text-secondary);font-family:var(--font-mono);margin-bottom:8px;">GENRE</div>
        <h1 class="genre-hero-title">${genreName}</h1>
        <p style="color:var(--text-secondary);margin-top:8px;font-size:0.9rem;">Browse all ${genreName} anime</p>
      </div>
    </div>

    <!-- Controls -->
    <div class="page-section" style="padding-top:24px;">
      <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:20px;">
        <span style="font-size:0.85rem;color:var(--text-secondary);">Sort by:</span>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          ${SORT_OPTIONS.map(o => `<button class="genre-pill${o.value === currentSort ? ' active' : ''}" data-sort="${o.value}" aria-pressed="${o.value === currentSort}">${o.label}</button>`).join('')}
        </div>
      </div>

      <div class="card-grid-portrait" id="genreGrid"></div>
      <div id="genreSentinel" style="height:1px;margin-top:16px;"></div>
      <div id="genreLoading" style="display:none;text-align:center;padding:24px;">
        <div class="skeleton" style="height:20px;width:120px;margin:0 auto;border-radius:10px;"></div>
      </div>
    </div>
  `;

  // Sort buttons
  main.querySelectorAll('[data-sort]').forEach(btn => {
    btn.addEventListener('click', () => {
      currentSort = btn.dataset.sort;
      main.querySelectorAll('[data-sort]').forEach(b => {
        b.classList.toggle('active', b.dataset.sort === currentSort);
        b.setAttribute('aria-pressed', String(b.dataset.sort === currentSort));
      });
      resetAndLoad();
    });
  });

  // Infinite scroll
  const sentinel = document.getElementById('genreSentinel');
  if (sentinel) {
    const io = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasNextPage && !isLoading) loadMore();
    }, { rootMargin: '200px' });
    io.observe(sentinel);
  }

  resetAndLoad();
});

async function resetAndLoad() {
  currentPage = 1;
  hasNextPage = false;
  const grid = document.getElementById('genreGrid');
  if (grid) grid.innerHTML = NT.skeletonPortraitCards(12);
  await loadGenre();
}

async function loadGenre() {
  isLoading = true;
  try {
    const data = await NT.fetchByGenre(genreName, currentPage, 20, currentSort);
    const list = data?.Page?.media || [];
    const info = data?.Page?.pageInfo || {};
    hasNextPage = !!info.hasNextPage;
    currentPage = info.currentPage + 1;

    const grid = document.getElementById('genreGrid');
    if (!grid) return;

    if (currentPage === 2 && !list.length) {
      grid.innerHTML = NT.renderEmptyState(`No ${genreName} anime found`, 'Browse Trending', 'catalog.html?view=trending');
      return;
    }

    if (currentPage === 2) {
      grid.innerHTML = list.map(m => NT.renderPortraitCard(m)).join('');
    } else {
      list.forEach(m => {
        const div = document.createElement('div');
        div.innerHTML = NT.renderPortraitCard(m);
        grid.appendChild(div.firstElementChild);
      });
    }
  } catch {
    const grid = document.getElementById('genreGrid');
    if (grid) grid.innerHTML = NT.renderErrorState();
  } finally {
    isLoading = false;
    document.getElementById('genreLoading').style.display = 'none';
  }
}

async function loadMore() {
  isLoading = true;
  document.getElementById('genreLoading').style.display = '';
  await loadGenre();
}

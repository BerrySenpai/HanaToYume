/* ============================================================
   NamiTube — search.js
   ============================================================ */

const params  = new URLSearchParams(location.search);
let currentQ  = params.get('q') || '';
let currentPage = 1;
let hasNextPage = false;
let isLoading   = false;
let filters = {};

const SORT_OPTIONS = [
  { value: 'SEARCH_MATCH', label: 'Relevance' },
  { value: 'POPULARITY_DESC', label: 'Most Popular' },
  { value: 'SCORE_DESC', label: 'Highest Rated' },
  { value: 'TRENDING_DESC', label: 'Trending' },
  { value: 'TITLE_ROMAJI', label: 'A–Z' },
];

document.addEventListener('DOMContentLoaded', () => {
  const main = document.getElementById('search-main');
  main.innerHTML = `
    <div class="search-hero">
      <h1 class="section-title" style="font-size:clamp(1.5rem,5vw,2.5rem);margin-bottom:20px;">Search Anime</h1>
      <div class="search-input-wrap">
        <span class="search-main-icon">${NT.icon('search', 20)}</span>
        <input class="search-main-input" id="mainSearch" type="search" placeholder="Search titles, genres..." autocomplete="off" aria-label="Search anime" value="${escHtml(currentQ)}">
      </div>
    </div>

    <div class="page-section" style="margin-top:24px;">
      <!-- Filter toggle -->
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
        <div id="resultCount" style="font-size:0.85rem;color:var(--text-secondary);"></div>
        <button class="btn btn-ghost btn-sm" id="filterToggle" aria-expanded="false" aria-controls="filterPanel">
          ${NT.icon('list', 14)} Filters
        </button>
      </div>

      <!-- Filter panel -->
      <div class="filter-panel" id="filterPanel" style="display:none;">
        <div class="filter-grid">
          <div>
            <label style="font-size:0.78rem;color:var(--text-muted);display:block;margin-bottom:4px;">Format</label>
            <select class="filter-select" id="fFormat" aria-label="Format filter">
              <option value="">Any Format</option>
              <option value="TV">TV</option>
              <option value="MOVIE">Movie</option>
              <option value="OVA">OVA</option>
              <option value="ONA">ONA</option>
              <option value="SPECIAL">Special</option>
            </select>
          </div>
          <div>
            <label style="font-size:0.78rem;color:var(--text-muted);display:block;margin-bottom:4px;">Status</label>
            <select class="filter-select" id="fStatus" aria-label="Status filter">
              <option value="">Any Status</option>
              <option value="RELEASING">Airing</option>
              <option value="FINISHED">Finished</option>
              <option value="NOT_YET_RELEASED">Upcoming</option>
            </select>
          </div>
          <div>
            <label style="font-size:0.78rem;color:var(--text-muted);display:block;margin-bottom:4px;">Sort</label>
            <select class="filter-select" id="fSort" aria-label="Sort order">
              ${SORT_OPTIONS.map(o => `<option value="${o.value}">${o.label}</option>`).join('')}
            </select>
          </div>
          <div>
            <label style="font-size:0.78rem;color:var(--text-muted);display:block;margin-bottom:4px;">Genre</label>
            <select class="filter-select" id="fGenre" aria-label="Genre filter">
              <option value="">Any Genre</option>
              ${['Action','Adventure','Comedy','Drama','Fantasy','Horror','Romance','Sci-Fi','Slice of Life','Sports','Supernatural','Mystery','Psychological','Thriller','Mecha','Music'].map(g => `<option value="${g}">${g}</option>`).join('')}
            </select>
          </div>
          <div style="grid-column:1/-1;display:flex;justify-content:flex-end;gap:8px;margin-top:4px;">
            <button class="btn btn-ghost btn-sm" id="clearFilters">Clear Filters</button>
            <button class="btn btn-primary btn-sm" id="applyFilters">Apply</button>
          </div>
        </div>
      </div>

      <!-- Results grid -->
      <div class="card-grid-portrait" id="resultsGrid"></div>

      <!-- Infinite scroll sentinel -->
      <div id="loadMoreSentinel" style="height:1px;"></div>

      <!-- Load more spinner -->
      <div id="loadingMore" style="display:none;text-align:center;padding:24px;">
        <div class="skeleton" style="height:24px;width:160px;margin:0 auto;border-radius:12px;"></div>
      </div>
    </div>
  `;

  const mainInput  = document.getElementById('mainSearch');
  const filterToggle = document.getElementById('filterToggle');
  const filterPanel  = document.getElementById('filterPanel');
  const applyBtn     = document.getElementById('applyFilters');
  const clearBtn     = document.getElementById('clearFilters');

  // Filter toggle
  filterToggle?.addEventListener('click', () => {
    const isOpen = filterPanel.style.display !== 'none';
    filterPanel.style.display = isOpen ? 'none' : '';
    filterToggle.setAttribute('aria-expanded', String(!isOpen));
  });

  applyBtn?.addEventListener('click', () => {
    buildFilters();
    doSearch(true);
    filterPanel.style.display = 'none';
  });

  clearBtn?.addEventListener('click', () => {
    document.getElementById('fFormat').value = '';
    document.getElementById('fStatus').value = '';
    document.getElementById('fSort').value = 'SEARCH_MATCH';
    document.getElementById('fGenre').value = '';
    filters = {};
    doSearch(true);
  });

  // Search input
  let debounce = null;
  mainInput?.addEventListener('input', () => {
    clearTimeout(debounce);
    debounce = setTimeout(() => {
      currentQ = mainInput.value.trim();
      const url = new URL(location.href);
      if (currentQ) url.searchParams.set('q', currentQ);
      else url.searchParams.delete('q');
      history.replaceState(null, '', url.toString());
      doSearch(true);
    }, 300);
  });

  mainInput?.addEventListener('keydown', e => {
    if (e.key === 'Enter') { clearTimeout(debounce); currentQ = mainInput.value.trim(); doSearch(true); }
  });

  // IntersectionObserver for infinite scroll
  const sentinel = document.getElementById('loadMoreSentinel');
  if (sentinel) {
    const io = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasNextPage && !isLoading) loadMoreResults();
    }, { rootMargin: '200px' });
    io.observe(sentinel);
  }

  // Focus input and run initial search
  mainInput?.focus();
  if (currentQ) doSearch(true);
  else showEmptyPrompt();
});

function buildFilters() {
  const fmt    = document.getElementById('fFormat')?.value;
  const status = document.getElementById('fStatus')?.value;
  const sort   = document.getElementById('fSort')?.value || 'SEARCH_MATCH';
  const genre  = document.getElementById('fGenre')?.value;
  filters = {};
  if (fmt)    filters.format = fmt;
  if (status) filters.status = status;
  if (sort)   filters.sort = [sort];
  if (genre)  filters.genre = genre;
}

function escHtml(s) {
  return (s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

async function doSearch(reset = false) {
  if (reset) {
    currentPage = 1;
    hasNextPage = false;
    const grid = document.getElementById('resultsGrid');
    if (grid) grid.innerHTML = NT.skeletonPortraitCards(12);
  }

  if (!currentQ && Object.keys(filters).length === 0) {
    showEmptyPrompt();
    return;
  }

  isLoading = true;
  document.getElementById('loadingMore').style.display = reset ? 'none' : '';

  try {
    const data = await NT.fetchSearch(currentQ || undefined, filters, currentPage, 20);
    const list = data?.Page?.media || [];
    const info = data?.Page?.pageInfo || {};
    hasNextPage = !!info.hasNextPage;
    currentPage = info.currentPage + 1;

    const grid = document.getElementById('resultsGrid');
    if (!grid) return;

    const count = document.getElementById('resultCount');
    if (count) count.textContent = currentQ ? `Results for "${currentQ}"` : 'Browse results';

    if (reset) {
      if (!list.length) {
        grid.innerHTML = '';
        grid.insertAdjacentHTML('afterend', NT.renderEmptyState(`No results for "${currentQ}"`, 'Browse Popular', 'catalog.html?view=popular'));
        return;
      }
      grid.innerHTML = list.map(m => NT.renderPortraitCard(m)).join('');
    } else {
      list.forEach(m => { const div = document.createElement('div'); div.innerHTML = NT.renderPortraitCard(m); grid.appendChild(div.firstElementChild); });
    }
  } catch {
    const grid = document.getElementById('resultsGrid');
    if (grid && reset) grid.innerHTML = NT.renderErrorState();
  } finally {
    isLoading = false;
    document.getElementById('loadingMore').style.display = 'none';
  }
}

async function loadMoreResults() {
  isLoading = true;
  document.getElementById('loadingMore').style.display = '';
  await doSearch(false);
}

function showEmptyPrompt() {
  const grid = document.getElementById('resultsGrid');
  const count = document.getElementById('resultCount');
  if (grid) grid.innerHTML = '';
  if (count) count.textContent = '';
}

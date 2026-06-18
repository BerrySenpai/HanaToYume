/* ============================================================
   NamiTube — catalog.js
   ============================================================ */

const params = new URLSearchParams(location.search);
const view   = params.get('view') || 'trending';

const VIEW_CONFIG = {
  trending:   { label: 'New & Trending',   sub: 'The hottest anime right now',   icon: 'trendingUp', fn: (p) => NT.fetchTrending(20, p) },
  popular:    { label: 'Most Popular',      sub: 'All-time fan favorites',         icon: 'flame',      fn: (p) => NT.fetchPopular(20, p) },
  'top-rated':{ label: 'Top Rated',         sub: 'Highest scored anime ever',      icon: 'award',      fn: (p) => NT.fetchTopRated(20, p) },
  movies:     { label: 'Anime Movies',      sub: 'Full-length animated films',     icon: 'film',       fn: (p) => NT.fetchMovies(20, p) },
  tv:         { label: 'TV Shows',          sub: 'Serialized anime series',        icon: 'monitorPlay',fn: (p) => NT.fetchTV(20, p) },
  ova:        { label: 'OVAs & Specials',   sub: 'Original video animations and specials', icon: 'sparkles', fn: (p) => NT.fetchOVA(20, p) },
  upcoming:   { label: 'Upcoming Anime',    sub: 'Coming soon to streaming',       icon: 'calendarDays',fn:(p) => NT.fetchUpcoming(20, p) },
};

const SVG_ICONS = {
  trendingUp:   `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>`,
  flame:        `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>`,
  award:        `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>`,
  film:         `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="20" x="2" y="2" rx="2.18" ry="2.18"/><line x1="7" x2="7" y1="2" y2="22"/><line x1="17" x2="17" y1="2" y2="22"/><line x1="2" x2="22" y1="12" y2="12"/><line x1="2" x2="7" y1="7" y2="7"/><line x1="17" x2="22" y1="7" y2="7"/><line x1="17" x2="22" y1="17" y2="17"/><line x1="2" x2="7" y1="17" y2="17"/></svg>`,
  monitorPlay:  `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 7.75a.75.75 0 0 1 1.142-.638l3.664 2.249a.75.75 0 0 1 0 1.278l-3.664 2.25a.75.75 0 0 1-1.142-.64z"/><path d="M12 17v4"/><path d="M8 21h8"/><rect x="2" y="3" width="20" height="14" rx="2"/></svg>`,
  sparkles:     `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>`,
  calendarDays: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>`,
};

const config = VIEW_CONFIG[view] || VIEW_CONFIG.trending;
let currentPage = 1;
let hasNextPage = false;
let isLoading   = false;

document.addEventListener('DOMContentLoaded', () => {
  document.title = `${config.label} — NamiTube`;
  document.querySelector('meta[name="description"]')?.setAttribute('content',
    `${config.sub} — Free streaming on NamiTube, no sign-up required.`);

  const main = document.getElementById('catalog-main');
  main.innerHTML = `
    <div class="catalog-hero">
      <div style="color:var(--accent);margin-bottom:12px;">${SVG_ICONS[config.icon] || ''}</div>
      <h1 class="catalog-hero-title">${config.label}</h1>
      <p class="catalog-hero-sub">${config.sub}</p>
    </div>

    <!-- View switcher tabs -->
    <div class="page-section" style="padding-top:24px;">
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:24px;overflow-x:auto;scrollbar-width:none;">
        ${Object.entries(VIEW_CONFIG).map(([v, c]) =>
          `<a href="catalog.html?view=${v}" class="genre-pill${v === view ? ' active' : ''}" aria-current="${v === view ? 'page' : 'false'}">${c.label}</a>`
        ).join('')}
      </div>

      <div class="card-grid-portrait" id="catalogGrid">
        ${NT.skeletonPortraitCards(12)}
      </div>

      <div id="catalogSentinel" style="height:1px;margin-top:16px;"></div>
      <div id="catalogLoading" style="display:none;text-align:center;padding:24px;">
        <div class="skeleton" style="height:20px;width:120px;margin:0 auto;border-radius:10px;"></div>
      </div>
    </div>
  `;

  // Infinite scroll
  const sentinel = document.getElementById('catalogSentinel');
  if (sentinel) {
    const io = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasNextPage && !isLoading) loadMore();
    }, { rootMargin: '200px' });
    io.observe(sentinel);
  }

  loadCatalog();
});

async function loadCatalog() {
  isLoading = true;
  try {
    const data = await config.fn(currentPage);
    const list = (data?.Page?.media || []);
    const info = data?.Page?.pageInfo || {};
    hasNextPage = !!info.hasNextPage;
    currentPage = (info.currentPage || currentPage) + 1;

    const grid = document.getElementById('catalogGrid');
    if (!grid) return;

    if (currentPage === 2) {
      if (!list.length) {
        grid.innerHTML = NT.renderEmptyState('No results found.', 'Browse Trending', 'catalog.html?view=trending');
        return;
      }
      grid.innerHTML = list.map(m => NT.renderPortraitCard(m)).join('');
    } else {
      list.forEach(m => {
        const div = document.createElement('div');
        div.innerHTML = NT.renderPortraitCard(m);
        grid.appendChild(div.firstElementChild);
      });
    }
  } catch {
    const grid = document.getElementById('catalogGrid');
    if (grid) grid.innerHTML = NT.renderErrorState();
  } finally {
    isLoading = false;
    document.getElementById('catalogLoading').style.display = 'none';
  }
}

async function loadMore() {
  isLoading = true;
  document.getElementById('catalogLoading').style.display = '';
  await loadCatalog();
}

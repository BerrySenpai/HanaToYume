/* ============================================================
   NamiTube — common.js
   Shared chrome: header, drawer, search overlay, profile menu,
   toasts, back-to-top, surprise-me
   ============================================================ */

const FAVICON_URL = 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEiHE6pMgjbJ6YDLaMAtDUZCs6Zhkvxl0_fQnb0c0ZCmJOYRB_4N8dQ0ZWosBq_sZPK2wFel2E43Z2meo25JL3i7IZYkJ35FZ7lZ_BZfwlWofAKGhF1gWpFsxofeGUr87Peu6s7xtgvJMnrbtNnd4vJPtB7uG3L_wJ9tT8PKRCh-PXSxlyY9Ufn8OAzDY_Y/s320/NamiTube%20Original%20Favicon.png';
const LOGO_URL    = 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjwxClcajSZy1q1gj_1kf_9y1J7mutn4jWfqdhlBVbFjLkViz_Z3-nuIZ11W0qOd1jlFgMFYi-g_XrpIiRbQjZd-wPwg4RWWyhbR0QLw0-ZgX5DFncVPNOxrDBouMlbdz2sLvQS65JbQaLJpQReWhjceG8Rn5cxrNusoQAXieXFcX_q_LZthCYS1AsCR30/s320/NamiTube%20Original%20banner.png';

const ALL_GENRES = [
  'Action','Adventure','Comedy','Drama','Ecchi','Fantasy','Horror',
  'Mahou Shoujo','Mecha','Music','Mystery','Psychological','Romance',
  'Sci-Fi','Slice of Life','Sports','Supernatural','Thriller'
];

/* ============================================================
   LUCIDE SVG STRINGS for common.js
   ============================================================ */
function svg(paths, w = 24, h = 24) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
}
const SVG = {
  menu:         svg('<line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="18" y2="18"/>'),
  x:            svg('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'),
  search:       svg('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>'),
  user:         svg('<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>'),
  house:        svg('<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>'),
  trendingUp:   svg('<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>'),
  calendarDays: svg('<rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/><path d="M16 18h.01"/>'),
  film:         svg('<rect width="20" height="20" x="2" y="2" rx="2.18" ry="2.18"/><line x1="7" x2="7" y1="2" y2="22"/><line x1="17" x2="17" y1="2" y2="22"/><line x1="2" x2="22" y1="12" y2="12"/><line x1="2" x2="7" y1="7" y2="7"/><line x1="17" x2="22" y1="7" y2="7"/><line x1="17" x2="22" y1="17" y2="17"/><line x1="2" x2="7" y1="17" y2="17"/>'),
  monitorPlay:  svg('<path d="M10 7.75a.75.75 0 0 1 1.142-.638l3.664 2.249a.75.75 0 0 1 0 1.278l-3.664 2.25a.75.75 0 0 1-1.142-.64z"/><path d="M12 17v4"/><path d="M8 21h8"/><rect x="2" y="3" width="20" height="14" rx="2"/>'),
  sparkles:     svg('<path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/>'),
  award:        svg('<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>'),
  flame:        svg('<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>'),
  shuffle:      svg('<path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22"/><path d="m18 2 4 4-4 4"/><path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2"/><path d="m18 22 4-4-4-4"/><path d="M21.8 16c-.7-1.1-2-1.8-3.3-1.8H16"/><path d="M13.9 16.4 12 18H7.6c-1.3 0-2.5-.6-3.3-1.7L2 13"/>'),
  heart:        svg('<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>'),
  chevronDown:  svg('<path d="m6 9 6 6 6-6"/>',16,16),
  clock:        svg('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>'),
  history:      svg('<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>'),
  bookmark:     svg('<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>'),
  settings:     svg('<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>'),
  arrowUp:      svg('<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>'),
  arrowRight:   svg('<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',14,14),
  chRight:      svg('<path d="m9 18 6-6-6-6"/>',20,20),
  chLeft:       svg('<path d="m15 18-6-6 6-6"/>',20,20),
  chDown:       svg('<path d="m6 9 6 6 6-6"/>',16,16),
};

/* ============================================================
   INJECT HEADER HTML
   ============================================================ */
function buildHeader() {
  const header = document.createElement('header');
  header.className = 'site-header';
  header.setAttribute('role', 'banner');
  header.innerHTML = `
    <div class="header-left">
      <button class="hamburger-btn" id="drawerToggle" aria-label="Open navigation menu" aria-controls="navDrawer" aria-expanded="false">
        ${SVG.menu}
      </button>
      <a href="index.html" class="logo-link" aria-label="NamiTube Home">
        <img src="${LOGO_URL}" alt="NamiTube" class="logo" loading="eager" decoding="async">
      </a>
    </div>
    <div class="header-right">
      <button class="header-search-btn" id="searchToggle" aria-label="Open search">
        ${SVG.search}
      </button>
      <button class="header-profile-btn" id="profileToggle" aria-label="Open profile menu" aria-haspopup="true" aria-expanded="false">
        <div class="profile-avatar" id="headerAvatar"></div>
      </button>
    </div>
    <!-- Search overlay -->
    <div class="search-overlay" id="searchOverlay" role="search" aria-label="Site search">
      <button class="search-overlay-close" id="searchClose" aria-label="Close search">
        ${SVG.x}
      </button>
      <input class="search-overlay-input" id="searchInput" type="search" placeholder="Search anime..." autocomplete="off" aria-label="Search anime">
      <div class="search-live-results" id="searchResults" hidden></div>
    </div>
    <!-- Profile dropdown -->
    <nav class="profile-dropdown" id="profileDropdown" aria-label="Profile menu">
      <a href="profile.html">${SVG.user} Profile</a>
      <a href="history.html">${SVG.history} Watch History</a>
      <a href="watchlist.html">${SVG.bookmark} Watchlist</a>
      <a href="favorites.html">${SVG.heart} Favorites</a>
      <a href="settings.html">${SVG.settings} Settings</a>
      <div class="dropdown-divider"></div>
      <div class="dropdown-support"><a href="support.html">${SVG.heart} Support NamiTube</a></div>
    </nav>
  `;
  document.body.insertBefore(header, document.body.firstChild);
}

/* ============================================================
   INJECT DRAWER HTML
   ============================================================ */
function buildDrawer() {
  const overlay = document.createElement('div');
  overlay.className = 'drawer-overlay';
  overlay.id = 'drawerOverlay';
  document.body.appendChild(overlay);

  const drawer = document.createElement('nav');
  drawer.className = 'nav-drawer';
  drawer.id = 'navDrawer';
  drawer.setAttribute('role', 'navigation');
  drawer.setAttribute('aria-label', 'Main navigation');

  const genreLinks = ALL_GENRES.map(g =>
    `<a href="genre.html?name=${encodeURIComponent(g)}">${g}</a>`
  ).join('');

  drawer.innerHTML = `
    <div class="drawer-header">
      <a href="index.html" aria-label="NamiTube Home">
        <img src="${LOGO_URL}" alt="NamiTube" style="max-height:32px;" loading="eager" decoding="async">
      </a>
      <button class="drawer-close" id="drawerClose" aria-label="Close navigation menu">
        ${SVG.x}
      </button>
    </div>
    <div class="drawer-nav">
      <a href="index.html" data-nav="home">${SVG.house} Home</a>
      <a href="search.html" data-nav="search">${SVG.search} Search</a>
      <a href="catalog.html?view=trending" data-nav="catalog">${SVG.trendingUp} New &amp; Trending</a>
      <a href="schedule.html" data-nav="schedule">${SVG.calendarDays} Schedule</a>
      <a href="catalog.html?view=movies" data-nav="catalog">${SVG.film} Movies</a>
      <a href="catalog.html?view=tv" data-nav="catalog">${SVG.monitorPlay} TV Shows</a>
      <a href="catalog.html?view=ova" data-nav="catalog">${SVG.sparkles} OVAs &amp; Specials</a>
      <a href="catalog.html?view=top-rated" data-nav="catalog">${SVG.award} Top Rated</a>
      <a href="catalog.html?view=popular" data-nav="catalog">${SVG.flame} Popular</a>

      <button class="drawer-accordion-trigger" aria-expanded="false" aria-controls="genreAccordion" id="genreToggle">
        <span class="trigger-left">${SVG.sparkles} Genres</span>
        <span class="chevron">${SVG.chevronDown}</span>
      </button>
      <div class="drawer-accordion-content" id="genreAccordion">
        <div class="genre-links">${genreLinks}</div>
      </div>

      <button class="btn" id="surpriseMeDrawer" style="margin:12px 20px;background:var(--gradient-accent);color:#fff;width:calc(100% - 40px);justify-content:center;">
        ${SVG.shuffle} Surprise Me
      </button>

      <div class="drawer-divider"></div>
      <a href="support.html" class="drawer-support-link" data-nav="support">${SVG.heart} Support NamiTube</a>
    </div>
  `;
  document.body.appendChild(drawer);
}

/* ============================================================
   INJECT FOOTER HTML
   ============================================================ */
function buildFooter() {
  const footer = document.createElement('footer');
  footer.className = 'site-footer';
  footer.setAttribute('role', 'contentinfo');
  const page = document.body.dataset.page;
  const links = [
    { href: 'index.html',             label: 'Home',         nav: 'home',     icon: SVG.house },
    { href: 'search.html',            label: 'Search',       nav: 'search',   icon: SVG.search },
    { href: 'schedule.html',          label: 'Schedule',     nav: 'schedule', icon: SVG.calendarDays },
    { href: 'catalog.html?view=trending', label: 'Trending', nav: 'catalog',  icon: SVG.trendingUp },
    { href: 'history.html',           label: 'History',      nav: 'history',  icon: SVG.history },
    { href: 'watchlist.html',         label: 'Watchlist',    nav: 'watchlist',icon: SVG.bookmark },
    { href: 'favorites.html',         label: 'Favorites',    nav: 'favorites',icon: SVG.heart },
    { href: 'support.html',           label: 'Support',      nav: 'support',  icon: SVG.heart },
  ];

  footer.innerHTML = `
    <div class="footer-inner">
      <div class="footer-logo">
        <img src="${LOGO_URL}" alt="NamiTube" loading="lazy" decoding="async">
      </div>
      <nav class="footer-links" aria-label="Footer navigation">
        ${links.map(l => `<a href="${l.href}" class="footer-link"${l.nav === page ? ' aria-current="page"' : ''}>${l.icon} ${l.label}</a>`).join('')}
      </nav>
      <div class="footer-copy">
        &copy; 2026 NamiTube. All rights reserved.
      </div>
    </div>
  `;
  document.querySelector('main')?.after(footer) || document.body.appendChild(footer);
}

/* ============================================================
   INJECT BACK-TO-TOP & SURPRISE ME
   ============================================================ */
function buildUtilityButtons() {
  // Back to top
  const btt = document.createElement('button');
  btt.className = 'back-to-top';
  btt.id = 'backToTop';
  btt.setAttribute('aria-label', 'Back to top');
  btt.innerHTML = SVG.arrowUp;
  document.body.appendChild(btt);
  btt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  // Surprise me
  const sm = document.createElement('button');
  sm.className = 'surprise-btn';
  sm.id = 'surpriseMeFloat';
  sm.setAttribute('aria-label', 'Surprise me — open a random anime');
  sm.innerHTML = SVG.shuffle;
  document.body.appendChild(sm);

  async function doSurprise(btn) {
    btn.classList.add('spin');
    btn.disabled = true;
    setTimeout(() => { btn.classList.remove('spin'); btn.disabled = false; }, 600);
    try {
      const anime = await NT.fetchRandomAnime();
      if (anime) window.location.href = `anime.html?id=${anime.id}`;
    } catch (e) {
      NT_showToast('Could not fetch a random anime. Try again!', 'error');
    }
  }

  sm.addEventListener('click', () => doSurprise(sm));
}

/* ============================================================
   SKIP LINK
   ============================================================ */
function buildSkipLink() {
  const skip = document.createElement('a');
  skip.href = '#main-content';
  skip.className = 'skip-link';
  skip.textContent = 'Skip to content';
  document.body.insertBefore(skip, document.body.firstChild);
}

/* ============================================================
   TOAST SYSTEM
   ============================================================ */
function buildToastContainer() {
  const tc = document.createElement('div');
  tc.className = 'toast-container';
  tc.id = 'toastContainer';
  document.body.appendChild(tc);
}

function NT_showToast(message, type = 'info', duration = 3500) {
  const tc = document.getElementById('toastContainer');
  if (!tc) return;
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.textContent = message;
  tc.appendChild(t);
  requestAnimationFrame(() => { requestAnimationFrame(() => t.classList.add('show')); });
  setTimeout(() => {
    t.classList.remove('show');
    t.classList.add('hide');
    setTimeout(() => t.remove(), 350);
  }, duration);
}
window.NT_showToast = NT_showToast;

/* ============================================================
   PROFILE / AVATAR
   ============================================================ */
function getUser() {
  try { return JSON.parse(localStorage.getItem('namiTube_user')) || {}; } catch { return {}; }
}
function initUser() {
  const user = getUser();
  if (!user.joinDate) {
    user.joinDate = new Date().toISOString().slice(0, 10);
    user.displayName = user.displayName || 'Anime Watcher';
    user.avatar = user.avatar || '';
    localStorage.setItem('namiTube_user', JSON.stringify(user));
  }
  return user;
}

function renderAvatar() {
  const avatarEl = document.getElementById('headerAvatar');
  if (!avatarEl) return;
  const user = getUser();
  if (user.avatar) {
    avatarEl.innerHTML = `<img src="${user.avatar}" alt="${user.displayName || 'Profile'}" onerror="this.parentElement.textContent='${(user.displayName || 'AW').substring(0,2).toUpperCase()}'">`;
  } else {
    avatarEl.textContent = (user.displayName || 'AW').substring(0, 2).toUpperCase();
  }
}

/* ============================================================
   SEARCH OVERLAY
   ============================================================ */
let searchDebounce = null;

function initSearchOverlay() {
  const toggle  = document.getElementById('searchToggle');
  const overlay = document.getElementById('searchOverlay');
  const closeBtn= document.getElementById('searchClose');
  const input   = document.getElementById('searchInput');
  const results = document.getElementById('searchResults');

  if (!toggle || !overlay) return;

  function openSearch() {
    overlay.classList.add('active');
    toggle.setAttribute('aria-expanded', 'true');
    setTimeout(() => input?.focus(), 100);
  }
  function closeSearch() {
    overlay.classList.remove('active');
    toggle.setAttribute('aria-expanded', 'false');
    if (results) results.hidden = true;
    if (input) input.value = '';
  }

  toggle.addEventListener('click', openSearch);
  closeBtn?.addEventListener('click', closeSearch);

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && overlay.classList.contains('active')) closeSearch();
  });

  input?.addEventListener('keydown', e => {
    if (e.key === 'Enter' && input.value.trim()) {
      window.location.href = `search.html?q=${encodeURIComponent(input.value.trim())}`;
    }
  });

  input?.addEventListener('input', () => {
    clearTimeout(searchDebounce);
    const q = input.value.trim();
    if (!q) { results.hidden = true; return; }
    searchDebounce = setTimeout(async () => {
      try {
        const data = await NT.fetchSearch(q, {}, 1, 6);
        const list = data?.Page?.media || [];
        if (!list.length) { results.hidden = true; return; }
        results.hidden = false;
        results.innerHTML = list.map(m => {
          const title = NT.getTitle(m);
          const img = m.coverImage?.large || NT.PLACEHOLDER;
          return `<a class="search-live-item" href="anime.html?id=${m.id}">
            <img src="${img}" alt="${title}" loading="lazy" onerror="this.src='${NT.PLACEHOLDER}'">
            <span class="search-live-title">${title}</span>
          </a>`;
        }).join('') +
        `<a class="search-live-all" href="search.html?q=${encodeURIComponent(q)}">All results for "${q}" &rarr;</a>`;
      } catch (e) { results.hidden = true; }
    }, 300);
  });
}

/* ============================================================
   DRAWER
   ============================================================ */
function initDrawer() {
  const toggle   = document.getElementById('drawerToggle');
  const drawer   = document.getElementById('navDrawer');
  const overlay  = document.getElementById('drawerOverlay');
  const closeBtn = document.getElementById('drawerClose');
  const genreBtn = document.getElementById('genreToggle');
  const genrePanel = document.getElementById('genreAccordion');

  if (!toggle || !drawer) return;

  function openDrawer() {
    drawer.classList.add('open');
    overlay.classList.add('active');
    toggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }
  function closeDrawer() {
    drawer.classList.remove('open');
    overlay.classList.remove('active');
    toggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  toggle.addEventListener('click', openDrawer);
  closeBtn?.addEventListener('click', closeDrawer);
  overlay.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && drawer.classList.contains('open')) closeDrawer(); });

  // Genre accordion
  genreBtn?.addEventListener('click', () => {
    const isOpen = genreBtn.getAttribute('aria-expanded') === 'true';
    genreBtn.setAttribute('aria-expanded', String(!isOpen));
    genrePanel?.classList.toggle('open', !isOpen);
  });

  // Surprise Me from drawer
  const surpriseDrawerBtn = document.getElementById('surpriseMeDrawer');
  surpriseDrawerBtn?.addEventListener('click', async () => {
    closeDrawer();
    try {
      const anime = await NT.fetchRandomAnime();
      if (anime) window.location.href = `anime.html?id=${anime.id}`;
    } catch { NT_showToast('Could not fetch random anime.', 'error'); }
  });

  // Mark active nav link
  const page = document.body.dataset.page;
  const navMap = {
    home: 'home', search: 'search', catalog: 'catalog', schedule: 'schedule',
    genre: 'catalog', anime: null, watch: null,
    profile: null, history: null, watchlist: null, favorites: null,
    settings: null, support: 'support', '404': null
  };
  const activeNav = navMap[page];
  if (activeNav) {
    drawer.querySelectorAll(`a[data-nav="${activeNav}"]`).forEach(a => {
      a.setAttribute('aria-current', 'page');
    });
  }
}

/* ============================================================
   PROFILE DROPDOWN
   ============================================================ */
function initProfileDropdown() {
  const toggle   = document.getElementById('profileToggle');
  const dropdown = document.getElementById('profileDropdown');
  if (!toggle || !dropdown) return;

  toggle.addEventListener('click', e => {
    e.stopPropagation();
    const isOpen = dropdown.classList.contains('open');
    dropdown.classList.toggle('open', !isOpen);
    toggle.setAttribute('aria-expanded', String(!isOpen));
  });

  document.addEventListener('click', e => {
    if (!dropdown.contains(e.target) && e.target !== toggle) {
      dropdown.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && dropdown.classList.contains('open')) {
      dropdown.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });
}

/* ============================================================
   BACK TO TOP
   ============================================================ */
function initBackToTop() {
  const btn = document.getElementById('backToTop');
  if (!btn) return;
  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });
}

/* ============================================================
   HISTORY HELPERS (used across pages)
   ============================================================ */
function NT_removeHistory(animeId) {
  try {
    let history = JSON.parse(localStorage.getItem('namiTube_history') || '[]');
    history = history.filter(e => e.animeId !== animeId);
    localStorage.setItem('namiTube_history', JSON.stringify(history));
    const card = document.querySelector(`[data-anime-id="${animeId}"]`);
    if (card) card.remove();
    NT_showToast('Removed from history', 'info');
  } catch (e) {}
}
window.NT_removeHistory = NT_removeHistory;

/* ============================================================
   FOOTER ACTIVE STATE
   ============================================================ */
function markFooterActive() {
  const page = document.body.dataset.page;
  const footerLinks = document.querySelectorAll('.footer-link');
  const pageToHref = {
    home:      'index.html',
    search:    'search.html',
    schedule:  'schedule.html',
    catalog:   'catalog.html',
    history:   'history.html',
    watchlist: 'watchlist.html',
    favorites: 'favorites.html',
    support:   'support.html',
  };
  const activeHref = pageToHref[page];
  if (activeHref) {
    footerLinks.forEach(a => {
      if (a.getAttribute('href')?.startsWith(activeHref.split('?')[0])) {
        a.setAttribute('aria-current', 'page');
      }
    });
  }
}

/* ============================================================
   INIT
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  buildSkipLink();
  buildHeader();
  buildDrawer();
  buildToastContainer();
  buildUtilityButtons();
  buildFooter();

  initUser();
  renderAvatar();
  initSearchOverlay();
  initDrawer();
  initProfileDropdown();
  initBackToTop();
  markFooterActive();

  // Expose helpers
  window.NT = window.NT || {};
  window.NT.showToast = NT_showToast;
});

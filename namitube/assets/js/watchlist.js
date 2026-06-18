/* ============================================================
   NamiTube — watchlist.js
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  renderWatchlist();
});

function renderWatchlist() {
  let wl = [];
  try { wl = JSON.parse(localStorage.getItem('namiTube_watchlist') || '[]'); } catch {}
  const history = getHistory();

  const grid = document.getElementById('watchlistGrid');
  const count = document.getElementById('watchlistCount');
  if (count) count.textContent = `${wl.length} title${wl.length !== 1 ? 's' : ''}`;

  if (!grid) return;

  if (!wl.length) {
    grid.innerHTML = NT.renderEmptyState('Your watchlist is empty', 'Discover Trending Anime', 'catalog.html?view=trending');
    return;
  }

  grid.innerHTML = wl.map(entry => {
    const img = entry.cover || NT.PLACEHOLDER;
    // Check progress
    const histEntry = history.find(h => h.animeId === entry.animeId);
    const prog = histEntry ? `<div style="font-family:var(--font-mono);font-size:0.7rem;color:var(--accent);margin-top:4px;">Last watched: EP ${histEntry.episode}</div>` : '';
    const addedDate = entry.addedAt ? new Date(entry.addedAt).toLocaleDateString() : '';

    return `<div style="position:relative;" data-anime-id="${entry.animeId}">
      <a href="anime.html?id=${entry.animeId}" class="card-portrait" title="${entry.title}">
        <img class="card-img" src="${img}" alt="${entry.title}" loading="lazy" decoding="async" onerror="this.src='${NT.PLACEHOLDER}'">
        <div class="card-overlay">
          <div class="play-overlay" aria-hidden="true">${NT.icon('playCircle', 40)}</div>
          <div class="card-title">${entry.title}</div>
          <div class="card-meta">${addedDate}${prog}</div>
        </div>
      </a>
      <button class="btn btn-ghost btn-sm"
        style="position:absolute;top:6px;right:6px;width:28px;height:28px;padding:0;border-radius:50%;background:rgba(10,10,15,0.85);"
        aria-label="Remove from watchlist"
        onclick="removeWL(${entry.animeId}, this)">
        ${NT.icon('x', 14)}
      </button>
    </div>`;
  }).join('');
}

function removeWL(animeId, btn) {
  try {
    let wl = JSON.parse(localStorage.getItem('namiTube_watchlist') || '[]');
    wl = wl.filter(e => e.animeId !== animeId);
    localStorage.setItem('namiTube_watchlist', JSON.stringify(wl));
    btn.closest('[data-anime-id]')?.remove();
    const count = document.getElementById('watchlistCount');
    if (count) count.textContent = `${wl.length} title${wl.length !== 1 ? 's' : ''}`;
    NT_showToast('Removed from Watchlist', 'info');
    if (!wl.length) renderWatchlist();
  } catch {}
}
window.removeWL = removeWL;

function getHistory() {
  try { return JSON.parse(localStorage.getItem('namiTube_history') || '[]'); } catch { return []; }
}

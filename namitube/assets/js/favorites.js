/* ============================================================
   NamiTube — favorites.js
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  renderFavorites();
});

function renderFavorites() {
  let fv = [];
  try { fv = JSON.parse(localStorage.getItem('namiTube_favorites') || '[]'); } catch {}

  const grid  = document.getElementById('favoritesGrid');
  const count = document.getElementById('favoritesCount');
  if (count) count.textContent = `${fv.length} title${fv.length !== 1 ? 's' : ''}`;
  if (!grid) return;

  if (!fv.length) {
    grid.innerHTML = NT.renderEmptyState('No favorites yet', 'Discover Great Anime', 'catalog.html?view=top-rated');
    return;
  }

  grid.innerHTML = fv.map(entry => {
    const img = entry.cover || NT.PLACEHOLDER;
    const addedDate = entry.addedAt ? new Date(entry.addedAt).toLocaleDateString() : '';
    return `<div style="position:relative;" data-anime-id="${entry.animeId}">
      <a href="anime.html?id=${entry.animeId}" class="card-portrait" title="${entry.title}">
        <img class="card-img" src="${img}" alt="${entry.title}" loading="lazy" decoding="async" onerror="this.src='${NT.PLACEHOLDER}'">
        <div class="card-overlay">
          <div class="play-overlay" aria-hidden="true">${NT.icon('playCircle', 40)}</div>
          <div class="card-title">${entry.title}</div>
          <div class="card-meta">${addedDate}</div>
        </div>
      </a>
      <button class="btn btn-ghost btn-sm"
        style="position:absolute;top:6px;right:6px;width:28px;height:28px;padding:0;border-radius:50%;background:rgba(10,10,15,0.85);"
        aria-label="Remove from favorites"
        onclick="removeFav(${entry.animeId}, this)">
        ${NT.icon('x', 14)}
      </button>
    </div>`;
  }).join('');
}

function removeFav(animeId, btn) {
  try {
    let fv = JSON.parse(localStorage.getItem('namiTube_favorites') || '[]');
    fv = fv.filter(e => e.animeId !== animeId);
    localStorage.setItem('namiTube_favorites', JSON.stringify(fv));
    btn.closest('[data-anime-id]')?.remove();
    const count = document.getElementById('favoritesCount');
    if (count) count.textContent = `${fv.length} title${fv.length !== 1 ? 's' : ''}`;
    NT_showToast('Removed from Favorites', 'info');
    if (!fv.length) renderFavorites();
  } catch {}
}
window.removeFav = removeFav;

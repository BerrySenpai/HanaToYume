/* ============================================================
   NamiTube — history.js
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  renderHistory();

  document.getElementById('clearHistoryBtn')?.addEventListener('click', () => {
    NT.showModal({
      title: 'Clear Watch History?',
      body: 'This will permanently remove all your watch history. This action cannot be undone.',
      confirmText: 'Clear History',
      confirmClass: 'btn-danger',
      onConfirm: () => {
        localStorage.removeItem('namiTube_history');
        renderHistory();
        NT_showToast('Watch history cleared', 'info');
      }
    });
  });
});

function renderHistory() {
  let history = [];
  try { history = JSON.parse(localStorage.getItem('namiTube_history') || '[]'); } catch {}

  const grid = document.getElementById('historyGrid');
  if (!grid) return;

  if (!history.length) {
    grid.innerHTML = NT.renderEmptyState('No watch history yet', 'Browse Trending', 'catalog.html?view=trending');
    const clearBtn = document.getElementById('clearHistoryBtn');
    if (clearBtn) clearBtn.style.display = 'none';
    return;
  }

  grid.innerHTML = history.map(entry => {
    const pct  = entry.duration > 0 ? Math.min(100, (entry.progress / entry.duration) * 100) : 0;
    const img  = entry.cover || NT.PLACEHOLDER;
    const time = relativeTime(entry.watchedAt);
    return `<div style="position:relative;" data-anime-id="${entry.animeId}">
      <a href="watch.html?id=${entry.animeId}&ep=${entry.episode}" class="card-wide" title="${entry.title}">
        <img class="card-img" src="${img}" alt="${entry.title}" loading="lazy" decoding="async" onerror="this.src='${NT.PLACEHOLDER}'">
        <div class="card-overlay">
          <div class="card-title">${entry.title}</div>
          <div class="card-meta" style="font-family:var(--font-mono);font-size:0.72rem;">EP ${entry.episode} &middot; ${time}</div>
        </div>
        <div style="position:absolute;bottom:0;left:0;right:0;height:3px;background:var(--bg-overlay);">
          <div style="height:100%;width:${pct}%;background:var(--accent);transition:width 0.3s;"></div>
        </div>
      </a>
      <button class="btn btn-ghost btn-sm"
        style="position:absolute;top:6px;right:6px;width:28px;height:28px;padding:0;border-radius:50%;background:rgba(10,10,15,0.85);"
        aria-label="Remove from history"
        onclick="removeEntry(${entry.animeId}, this)">
        ${NT.icon('x', 14)}
      </button>
    </div>`;
  }).join('');
}

function removeEntry(animeId, btn) {
  try {
    let history = JSON.parse(localStorage.getItem('namiTube_history') || '[]');
    history = history.filter(e => e.animeId !== animeId);
    localStorage.setItem('namiTube_history', JSON.stringify(history));
    btn.closest('[data-anime-id]')?.remove();
    NT_showToast('Removed from history', 'info');
    if (!history.length) renderHistory();
  } catch {}
}
window.removeEntry = removeEntry;

function relativeTime(iso) {
  if (!iso) return '';
  const diff = Date.now() - new Date(iso).getTime();
  const min  = Math.floor(diff / 60000);
  const hr   = Math.floor(diff / 3600000);
  const day  = Math.floor(diff / 86400000);
  if (min < 1)  return 'just now';
  if (min < 60) return `${min}m ago`;
  if (hr < 24)  return `${hr}h ago`;
  if (day < 7)  return `${day}d ago`;
  return new Date(iso).toLocaleDateString();
}

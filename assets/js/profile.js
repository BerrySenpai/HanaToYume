/* ============================================================
   NamiTube — profile.js
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  const user = getUser();
  const history  = getArr('namiTube_history');
  const watchlist= getArr('namiTube_watchlist');
  const favorites= getArr('namiTube_favorites');

  const main = document.getElementById('profile-main');
  main.innerHTML = `
    <div class="user-profile-hero">
      <div class="user-avatar-lg" id="profileAvatarLg">
        ${user.avatar
          ? `<img src="${user.avatar}" alt="${user.displayName}" onerror="this.parentElement.textContent='${initials(user.displayName)}';">`
          : initials(user.displayName)}
      </div>
      <div class="user-display-name" id="profileName">${user.displayName || 'Anime Watcher'}</div>
      <div class="user-join-date">Member since ${formatDate(user.joinDate)}</div>
      <div class="user-quick-stats">
        <div class="user-stat">
          <div class="user-stat-num">${history.length}</div>
          <div class="user-stat-label">Watched</div>
        </div>
        <div class="user-stat">
          <div class="user-stat-num">${watchlist.length}</div>
          <div class="user-stat-label">Watchlist</div>
        </div>
        <div class="user-stat">
          <div class="user-stat-num">${favorites.length}</div>
          <div class="user-stat-label">Favorites</div>
        </div>
      </div>
    </div>

    <div class="page-section" style="max-width:560px;margin:40px auto;">
      <div class="settings-section">
        <div class="settings-section-title">${NT.icon('user', 18)} Edit Profile</div>

        <div style="margin-bottom:16px;">
          <label style="font-size:0.82rem;color:var(--text-muted);display:block;margin-bottom:6px;">Display Name</label>
          <input type="text" id="editName" value="${user.displayName || ''}"
            style="width:100%;padding:10px 14px;background:var(--bg-elevated);border:1px solid var(--border);border-radius:var(--radius-md);color:var(--text-primary);font-size:0.9rem;outline:none;"
            placeholder="Your display name" aria-label="Display name">
        </div>

        <div style="margin-bottom:16px;">
          <label style="font-size:0.82rem;color:var(--text-muted);display:block;margin-bottom:6px;">Avatar URL</label>
          <div style="display:flex;gap:10px;align-items:center;">
            <input type="url" id="editAvatar" value="${user.avatar || ''}"
              style="flex:1;padding:10px 14px;background:var(--bg-elevated);border:1px solid var(--border);border-radius:var(--radius-md);color:var(--text-primary);font-size:0.9rem;outline:none;"
              placeholder="https://..." aria-label="Avatar image URL">
            <div class="user-avatar-lg" id="avatarPreview" style="width:48px;height:48px;font-size:1rem;flex-shrink:0;">
              ${user.avatar ? `<img src="${user.avatar}" alt="preview" onerror="this.parentElement.textContent='${initials(user.displayName)}';">` : initials(user.displayName)}
            </div>
          </div>
        </div>

        <button class="btn btn-primary" id="saveProfile" style="width:100%;justify-content:center;">
          ${NT.icon('check', 16)} Save Changes
        </button>
      </div>

      <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:16px;">
        <a href="history.html"   class="btn btn-secondary" style="flex:1;justify-content:center;min-width:140px;">${NT.icon('clock', 16)} Watch History</a>
        <a href="watchlist.html" class="btn btn-secondary" style="flex:1;justify-content:center;min-width:140px;">${NT.icon('bookmark', 16)} Watchlist</a>
        <a href="favorites.html" class="btn btn-secondary" style="flex:1;justify-content:center;min-width:140px;">${NT.icon('heart', 16)} Favorites</a>
      </div>
    </div>
  `;

  // Live avatar preview
  const editAvatar  = document.getElementById('editAvatar');
  const avatarPrev  = document.getElementById('avatarPreview');
  editAvatar?.addEventListener('input', () => {
    const val = editAvatar.value.trim();
    if (val) {
      avatarPrev.innerHTML = `<img src="${val}" alt="preview" onerror="this.parentElement.textContent='${initials(document.getElementById('editName')?.value || 'AW')}';">`;
    } else {
      avatarPrev.textContent = initials(document.getElementById('editName')?.value || 'AW');
    }
  });

  // Save
  document.getElementById('saveProfile')?.addEventListener('click', () => {
    const name   = document.getElementById('editName')?.value.trim() || 'Anime Watcher';
    const avatar = document.getElementById('editAvatar')?.value.trim() || '';
    const user   = getUser();
    user.displayName = name;
    user.avatar      = avatar;
    localStorage.setItem('namiTube_user', JSON.stringify(user));

    // Update UI
    const namEl = document.getElementById('profileName');
    if (namEl) namEl.textContent = name;
    const lgEl  = document.getElementById('profileAvatarLg');
    if (lgEl) lgEl.innerHTML = avatar ? `<img src="${avatar}" alt="${name}" onerror="this.parentElement.textContent='${initials(name)}';">` : initials(name);

    NT_showToast('Profile saved!', 'success');
  });
});

function getUser() {
  try { return JSON.parse(localStorage.getItem('namiTube_user') || '{}'); } catch { return {}; }
}
function getArr(key) {
  try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch { return []; }
}
function initials(name) {
  return (name || 'AW').substring(0, 2).toUpperCase();
}
function formatDate(iso) {
  if (!iso) return 'Unknown';
  try { return new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }); }
  catch { return iso; }
}

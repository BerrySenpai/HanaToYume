/* ============================================================
   NamiTube — schedule.js
   ============================================================ */

const DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

document.addEventListener('DOMContentLoaded', () => {
  const main = document.getElementById('schedule-main');
  main.innerHTML = `
    <div class="catalog-hero">
      <h1 class="catalog-hero-title">Airing Schedule</h1>
      <p class="catalog-hero-sub">This week's anime broadcast schedule</p>
    </div>
    <div class="page-section" style="padding-top:24px;">
      <div class="schedule-day-tabs" role="tablist" id="dayTabs"></div>
      <div id="scheduleContent">
        ${Array.from({length:6},()=>`
          <div class="schedule-item">
            <div class="skeleton" style="width:48px;height:16px;border-radius:4px;"></div>
            <div class="skeleton" style="width:56px;height:80px;border-radius:6px;flex-shrink:0;"></div>
            <div style="flex:1;">
              <div class="skeleton skeleton-text" style="width:70%;"></div>
              <div class="skeleton skeleton-text short"></div>
            </div>
          </div>`).join('')}
      </div>
    </div>
  `;

  const today = new Date();
  today.setHours(0,0,0,0);
  const tabs = document.getElementById('dayTabs');

  // Build 7-day tabs (today + next 6)
  for (let i = 0; i < 7; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const label = i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : DAYS[d.getDay()];
    const btn   = document.createElement('button');
    btn.className   = `schedule-day-tab${i === 0 ? ' active' : ''}`;
    btn.textContent = label;
    btn.dataset.offset = i;
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', String(i === 0));
    btn.addEventListener('click', () => {
      tabs.querySelectorAll('.schedule-day-tab').forEach(t => {
        t.classList.toggle('active', t === btn);
        t.setAttribute('aria-selected', String(t === btn));
      });
      loadDay(parseInt(btn.dataset.offset));
    });
    tabs.appendChild(btn);
  }

  loadDay(0);
});

async function loadDay(offset) {
  const start = new Date();
  start.setHours(0,0,0,0);
  start.setDate(start.getDate() + offset);

  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  const startTs = Math.floor(start.getTime() / 1000);
  const endTs   = Math.floor(end.getTime() / 1000);

  const content = document.getElementById('scheduleContent');
  content.innerHTML = Array.from({length:6},()=>`
    <div class="schedule-item">
      <div class="skeleton" style="width:48px;height:16px;border-radius:4px;"></div>
      <div class="skeleton" style="width:56px;height:80px;border-radius:6px;flex-shrink:0;"></div>
      <div style="flex:1;"><div class="skeleton skeleton-text" style="width:70%;"></div><div class="skeleton skeleton-text short"></div></div>
    </div>`).join('');

  try {
    const data  = await NT.fetchSchedule(startTs, endTs);
    const items = data?.Page?.airingSchedules || [];

    if (!items.length) {
      content.innerHTML = NT.renderEmptyState('No airing anime for this day', 'Browse Trending', 'catalog.html?view=trending');
      return;
    }

    content.innerHTML = items.map(item => {
      const media    = item.media;
      if (!media) return '';
      const title    = NT.getTitle(media);
      const img      = media.coverImage?.large || NT.PLACEHOLDER;
      const airDate  = new Date(item.airingAt * 1000);
      const timeStr  = airDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const now      = Date.now();
      const diff     = item.airingAt * 1000 - now;
      let countdown  = '';
      if (diff > 0) {
        const h = Math.floor(diff / 3600000);
        const m = Math.floor((diff % 3600000) / 60000);
        countdown = `<div class="schedule-countdown" id="cd-${item.id}">in ${h}h ${m}m</div>`;
      } else {
        countdown = `<div class="schedule-countdown" style="color:var(--success);">Aired</div>`;
      }
      return `<div class="schedule-item">
        <div class="schedule-time">${timeStr}</div>
        <img class="schedule-thumb" src="${img}" alt="${title}" loading="lazy" decoding="async" onerror="this.src='${NT.PLACEHOLDER}'">
        <div class="schedule-info">
          <a href="anime.html?id=${media.id}" class="schedule-title">${title}</a>
          <div class="schedule-ep">EP ${item.episode}</div>
          ${countdown}
        </div>
        <a href="watch.html?id=${media.id}&ep=${item.episode}" class="btn btn-primary btn-sm"
           aria-label="Watch ${title} episode ${item.episode}">${NT.icon('play', 14)}</a>
      </div>`;
    }).join('');

    // Live countdowns
    startCountdowns(items);
  } catch {
    content.innerHTML = NT.renderErrorState();
  }
}

function startCountdowns(items) {
  const toUpdate = items.filter(i => i.airingAt * 1000 > Date.now());
  if (!toUpdate.length) return;

  const interval = setInterval(() => {
    let allDone = true;
    toUpdate.forEach(item => {
      const el   = document.getElementById(`cd-${item.id}`);
      if (!el) return;
      const diff = item.airingAt * 1000 - Date.now();
      if (diff <= 0) { el.textContent = 'Aired'; el.style.color = 'var(--success)'; return; }
      allDone = false;
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      el.textContent = `in ${h}h ${m}m ${s}s`;
    });
    if (allDone) clearInterval(interval);
  }, 1000);
}

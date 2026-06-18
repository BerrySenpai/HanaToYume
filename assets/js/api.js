/* ============================================================
   NamiTube — api.js
   AniList GraphQL client + caching layer
   ============================================================ */

const API_URL = 'https://graphql.anilist.co';

/* ---------- Cache ---------- */
const apiCache = new Map();

async function cachedQuery(key, queryFn) {
  const cached = apiCache.get(key);
  if (cached && Date.now() < cached.expires) return cached.data;
  const data = await queryFn();
  apiCache.set(key, { data, expires: Date.now() + 10 * 60 * 1000 }); // 10 min TTL
  return data;
}

/* ---------- Core fetch with retry ---------- */
async function aniQuery(query, variables = {}, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ query, variables })
      });
      if (res.status === 429) {
        await new Promise(r => setTimeout(r, (i + 1) * 1500));
        continue;
      }
      const json = await res.json();
      if (json.errors) console.warn('[AniList] API errors:', json.errors);
      return json.data;
    } catch (e) {
      if (i === retries - 1) throw e;
      await new Promise(r => setTimeout(r, (i + 1) * 800));
    }
  }
}

/* ---------- Common field fragments ---------- */
const MEDIA_FIELDS = `
  id
  title { romaji english native }
  description(asHtml: false)
  coverImage { large extraLarge color }
  bannerImage
  genres
  averageScore
  episodes
  status
  season
  seasonYear
  format
  duration
  studios(isMain: true) { nodes { name } }
  trailer { id site }
  nextAiringEpisode { episode airingAt }
`;

const MEDIA_FIELDS_FULL = `
  ${MEDIA_FIELDS}
  tags { name rank isMediaSpoiler }
  source
  countryOfOrigin
  streamingEpisodes { title thumbnail url site }
  externalLinks { url site icon color }
  characters(perPage: 12) {
    edges {
      role
      node { name { full } image { large } }
      voiceActors(language: JAPANESE) { name { full } image { large } }
    }
  }
  relations {
    edges {
      relationType
      node { id title { romaji english } coverImage { large } format status }
    }
  }
  recommendations(perPage: 8) {
    nodes {
      mediaRecommendation {
        id title { romaji english } coverImage { large } averageScore episodes format genres
      }
    }
  }
  staff(perPage: 6) {
    edges { role node { name { full } image { large } } }
  }
`;

/* ============================================================
   QUERIES
   ============================================================ */

/* 1. Seasonal / trending for homepage */
async function fetchSeasonal(season, year, perPage = 10) {
  const key = `seasonal_${season}_${year}_${perPage}`;
  return cachedQuery(key, () => aniQuery(`
    query($season: MediaSeason, $year: Int, $perPage: Int) {
      Page(perPage: $perPage) {
        media(season: $season, seasonYear: $year, type: ANIME, isAdult: false,
              sort: POPULARITY_DESC, status_not: CANCELLED) {
          ${MEDIA_FIELDS}
        }
      }
    }
  `, { season, year, perPage }));
}

/* 2. Trending */
async function fetchTrending(perPage = 20, page = 1) {
  const key = `trending_${perPage}_${page}`;
  return cachedQuery(key, () => aniQuery(`
    query($perPage: Int, $page: Int) {
      Page(page: $page, perPage: $perPage) {
        pageInfo { hasNextPage currentPage total }
        media(type: ANIME, isAdult: false, sort: TRENDING_DESC) {
          ${MEDIA_FIELDS}
        }
      }
    }
  `, { perPage, page }));
}

/* 3. Popular */
async function fetchPopular(perPage = 20, page = 1) {
  const key = `popular_${perPage}_${page}`;
  return cachedQuery(key, () => aniQuery(`
    query($perPage: Int, $page: Int) {
      Page(page: $page, perPage: $perPage) {
        pageInfo { hasNextPage currentPage total }
        media(type: ANIME, isAdult: false, sort: POPULARITY_DESC) {
          ${MEDIA_FIELDS}
        }
      }
    }
  `, { perPage, page }));
}

/* 4. Top rated */
async function fetchTopRated(perPage = 20, page = 1) {
  const key = `toprated_${perPage}_${page}`;
  return cachedQuery(key, () => aniQuery(`
    query($perPage: Int, $page: Int) {
      Page(page: $page, perPage: $perPage) {
        pageInfo { hasNextPage currentPage total }
        media(type: ANIME, isAdult: false, sort: SCORE_DESC, averageScore_greater: 60) {
          ${MEDIA_FIELDS}
        }
      }
    }
  `, { perPage, page }));
}

/* 5. Movies */
async function fetchMovies(perPage = 20, page = 1) {
  const key = `movies_${perPage}_${page}`;
  return cachedQuery(key, () => aniQuery(`
    query($perPage: Int, $page: Int) {
      Page(page: $page, perPage: $perPage) {
        pageInfo { hasNextPage currentPage total }
        media(type: ANIME, isAdult: false, format: MOVIE, sort: POPULARITY_DESC) {
          ${MEDIA_FIELDS}
        }
      }
    }
  `, { perPage, page }));
}

/* 6. TV Shows */
async function fetchTV(perPage = 20, page = 1) {
  const key = `tv_${perPage}_${page}`;
  return cachedQuery(key, () => aniQuery(`
    query($perPage: Int, $page: Int) {
      Page(page: $page, perPage: $perPage) {
        pageInfo { hasNextPage currentPage total }
        media(type: ANIME, isAdult: false, format: TV, sort: POPULARITY_DESC) {
          ${MEDIA_FIELDS}
        }
      }
    }
  `, { perPage, page }));
}

/* 7. OVAs / ONAs / Specials */
async function fetchOVA(perPage = 20, page = 1) {
  const key = `ova_${perPage}_${page}`;
  return cachedQuery(key, () => aniQuery(`
    query($perPage: Int, $page: Int) {
      Page(page: $page, perPage: $perPage) {
        pageInfo { hasNextPage currentPage total }
        media(type: ANIME, isAdult: false, format_in: [OVA, ONA, SPECIAL], sort: POPULARITY_DESC) {
          ${MEDIA_FIELDS}
        }
      }
    }
  `, { perPage, page }));
}

/* 8. Upcoming */
async function fetchUpcoming(perPage = 20, page = 1) {
  const key = `upcoming_${perPage}_${page}`;
  return cachedQuery(key, () => aniQuery(`
    query($perPage: Int, $page: Int) {
      Page(page: $page, perPage: $perPage) {
        pageInfo { hasNextPage currentPage total }
        media(type: ANIME, isAdult: false, status: NOT_YET_RELEASED, sort: POPULARITY_DESC) {
          ${MEDIA_FIELDS}
        }
      }
    }
  `, { perPage, page }));
}

/* 9. Currently Airing */
async function fetchAiring(perPage = 20, page = 1) {
  const key = `airing_${perPage}_${page}`;
  return cachedQuery(key, () => aniQuery(`
    query($perPage: Int, $page: Int) {
      Page(page: $page, perPage: $perPage) {
        pageInfo { hasNextPage currentPage total }
        media(type: ANIME, isAdult: false, status: RELEASING, sort: POPULARITY_DESC) {
          ${MEDIA_FIELDS}
        }
      }
    }
  `, { perPage, page }));
}

/* 10. Anime Detail */
async function fetchAnimeDetail(id) {
  const key = `detail_${id}`;
  return cachedQuery(key, () => aniQuery(`
    query($id: Int) {
      Media(id: $id, type: ANIME) {
        ${MEDIA_FIELDS_FULL}
      }
    }
  `, { id }));
}

/* 11. Search */
async function fetchSearch(search, filters = {}, page = 1, perPage = 20) {
  const key = `search_${search}_${JSON.stringify(filters)}_${page}`;
  return cachedQuery(key, () => aniQuery(`
    query($search: String, $genre: String, $format: MediaFormat, $status: MediaStatus,
          $sort: [MediaSort], $page: Int, $perPage: Int, $season: MediaSeason, $seasonYear: Int) {
      Page(page: $page, perPage: $perPage) {
        pageInfo { hasNextPage currentPage total }
        media(search: $search, genre: $genre, format: $format, status: $status,
              sort: $sort, season: $season, seasonYear: $seasonYear,
              type: ANIME, isAdult: false) {
          ${MEDIA_FIELDS}
        }
      }
    }
  `, { search: search || undefined, page, perPage, ...filters }));
}

/* 12. Airing Schedule (for schedule.html) */
async function fetchSchedule(start, end) {
  const key = `schedule_${start}_${end}`;
  return cachedQuery(key, () => aniQuery(`
    query($start: Int, $end: Int) {
      Page(perPage: 50) {
        airingSchedules(airingAt_greater: $start, airingAt_lesser: $end, sort: TIME) {
          id episode airingAt
          media {
            id title { romaji english }
            coverImage { large color }
            bannerImage averageScore format episodes
          }
        }
      }
    }
  `, { start, end }));
}

/* 13. Genre by name */
async function fetchByGenre(genre, page = 1, perPage = 20, sort = 'POPULARITY_DESC') {
  const key = `genre_${genre}_${page}_${sort}`;
  return cachedQuery(key, () => aniQuery(`
    query($genre: String, $page: Int, $perPage: Int, $sort: [MediaSort]) {
      Page(page: $page, perPage: $perPage) {
        pageInfo { hasNextPage currentPage total }
        media(genre: $genre, type: ANIME, isAdult: false, sort: $sort) {
          ${MEDIA_FIELDS}
        }
      }
    }
  `, { genre, page, perPage, sort: [sort] }));
}

/* 14. Genre Collection (all genre names) */
async function fetchGenreCollection() {
  return cachedQuery('genreCollection', () => aniQuery(`query { GenreCollection }`));
}

/* 15. Random popular anime (for Surprise Me) */
async function fetchRandomAnime() {
  const page = Math.floor(Math.random() * 20) + 1;
  const idx  = Math.floor(Math.random() * 20);
  const key  = `random_${page}`;
  const data = await cachedQuery(key, () => aniQuery(`
    query($page: Int) {
      Page(page: $page, perPage: 20) {
        media(type: ANIME, isAdult: false, sort: POPULARITY_DESC, averageScore_greater: 70) {
          id title { romaji english }
        }
      }
    }
  `, { page }));
  const list = data?.Page?.media || [];
  return list[Math.min(idx, list.length - 1)] || null;
}

/* ============================================================
   HELPERS
   ============================================================ */
function currentSeason() {
  const now = new Date();
  const month = now.getMonth() + 1;
  const year  = now.getFullYear();
  let season;
  if (month >= 1  && month <= 3)  season = 'WINTER';
  else if (month >= 4  && month <= 6)  season = 'SPRING';
  else if (month >= 7  && month <= 9)  season = 'SUMMER';
  else season = 'FALL';
  return { season, year };
}

function getTitle(media) {
  return media?.title?.english || media?.title?.romaji || media?.title?.native || 'Unknown Title';
}

function cleanDescription(html) {
  if (!html) return '';
  return html.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#039;/g, "'").replace(/&nbsp;/g, ' ').trim();
}

function formatScore(score) {
  if (!score) return 'N/A';
  return (score / 10).toFixed(1);
}

function formatFormat(fmt) {
  if (!fmt) return '';
  const map = { TV: 'TV', TV_SHORT: 'TV Short', MOVIE: 'Movie', OVA: 'OVA', ONA: 'ONA', SPECIAL: 'Special', MUSIC: 'Music' };
  return map[fmt] || fmt;
}

function formatStatus(s) {
  if (!s) return '';
  const map = { FINISHED: 'Finished', RELEASING: 'Airing', NOT_YET_RELEASED: 'Upcoming', CANCELLED: 'Cancelled', HIATUS: 'On Hiatus' };
  return map[s] || s;
}

function formatSeason(s, y) {
  if (!s) return y ? String(y) : '';
  const cap = s.charAt(0) + s.slice(1).toLowerCase();
  return y ? `${cap} ${y}` : cap;
}

function nextSeasonDate() {
  const now = new Date();
  const y   = now.getFullYear();
  const m   = now.getMonth() + 1;
  let next;
  if      (m <  1) next = new Date(y, 0, 1);
  else if (m <= 3) next = new Date(y, 3, 1);  // April
  else if (m <= 6) next = new Date(y, 6, 1);  // July
  else if (m <= 9) next = new Date(y, 9, 1);  // October
  else             next = new Date(y + 1, 0, 1);
  return next;
}

window.NT = window.NT || {};
Object.assign(window.NT, {
  aniQuery, cachedQuery,
  fetchSeasonal, fetchTrending, fetchPopular, fetchTopRated,
  fetchMovies, fetchTV, fetchOVA, fetchUpcoming, fetchAiring,
  fetchAnimeDetail, fetchSearch, fetchSchedule, fetchByGenre,
  fetchGenreCollection, fetchRandomAnime,
  currentSeason, getTitle, cleanDescription,
  formatScore, formatFormat, formatStatus, formatSeason, nextSeasonDate
});

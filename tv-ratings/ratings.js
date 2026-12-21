const byId = id => document.getElementById(id);
const query = byId('query');
const suggestions = byId('suggestions');
const results = byId('results');
const chart = document.querySelector('.chart');
const table = chart.querySelector('table');
const tooltip = byId('tooltip');
const defaultId = 'tt0944947';
const cinemeta = 'https://v3-cinemeta.strem.io/';
let catalog = [];
let currentShow;
let selected = -1;
let previewTimer;

// The catalog is ordered by IMDb vote count. Each show file contains seasons
// of [rating, votes, IMDb episode ID] tuples, indexed from zero, with null gaps.
async function getData(file) {
  const sources = [
    'https://raw.githubusercontent.com/amterp/imdb-ratings/main/data/',
    'https://amterp.dev/imdb-ratings/data/'
  ];
  for (const source of sources) {
    try {
      const response = await fetch(source + file, { signal: AbortSignal.timeout(8000) });
      if (response.ok) return await response.json();
    } catch {
      // Try the other host if this copy is unreachable.
    }
  }
  throw new Error('Ratings data unavailable');
}

function poster(id) {
  const image = new Image();
  image.alt = '';
  image.onerror = () => image.remove();
  image.src = 'https://images.metahub.space/poster/small/' + id + '/img';
  return image;
}

function normalize(text) {
  return text.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '')
    .replace(/[^\p{L}\p{N}]/gu, '');
}

function matches() {
  const text = query.value.trim();
  if (!text) return catalog.slice(0, 6);
  const id = text.match(/^(?:https?:\/\/(?:www\.)?imdb\.com\/title\/)?(tt\d+)\/?(?:\?.*)?$/i);
  if (id) return catalog.filter(show => show.id === id[1].toLowerCase());
  const term = normalize(text);
  if (!term) return [];
  const exact = [], prefix = [], other = [];
  const withArticle = 'the' + term;
  for (const show of catalog) {
    if (show.key === term || show.key === withArticle) exact.push(show);
    else if (show.key.startsWith(term) || show.key.startsWith(withArticle)) prefix.push(show);
    else if (other.length < 10 && show.key.includes(term)) other.push(show);
  }
  return [...exact, ...prefix, ...other].slice(0, 10);
}

function highlight(index) {
  results.children[selected]?.setAttribute('aria-selected', 'false');
  selected = index;
  const option = results.children[index];
  option.setAttribute('aria-selected', 'true');
  query.setAttribute('aria-activedescendant', option.id);
}

// Only request previews once typing pauses. Look up a catalog title, never
// the user's free-form input, to tell identically named series apart.
async function showPreviews(shows) {
  const options = Array.from(results.children);
  shows.forEach((show, i) => options[i].querySelector('.thumbnail').append(poster(show.id)));
  const duplicate = shows.find((show, i) => shows.some((other, j) => i !== j && show.key === other.key));
  if (!duplicate) return;
  try {
    const response = await fetch(cinemeta + 'catalog/series/top/search=' + encodeURIComponent(duplicate.title) + '.json');
    if (!response.ok) return;
    const { metas } = await response.json();
    for (const option of options) {
      const hit = metas.find(item => item.id === option.id);
      if (hit?.releaseInfo) option.querySelector('.year').textContent = ' (' + hit.releaseInfo + ')';
    }
  } catch {
    // Search also works without the supplemental years.
  }
}

function suggest() {
  const shows = matches();
  selected = -1;
  query.removeAttribute('aria-activedescendant');
  results.replaceChildren();
  shows.forEach((show, index) => {
    const option = document.createElement('li');
    option.setAttribute('role', 'option');
    option.id = show.id;
    const score = document.createElement('small');
    score.textContent = show.rating.toFixed(1);
    const thumbnail = document.createElement('span');
    thumbnail.className = 'thumbnail';
    const title = document.createElement('span');
    const year = document.createElement('span');
    year.className = 'year';
    title.append(show.title, year);
    option.append(thumbnail, title, score);
    option.addEventListener('mousemove', event => {
      // Opening the list under a stationary pointer must not change Enter's target.
      if (event.movementX || event.movementY) highlight(index);
    });
    option.addEventListener('click', () => choose(show.id));
    results.append(option);
  });
  clearTimeout(previewTimer);
  previewTimer = setTimeout(() => showPreviews(shows), 180);
  byId('search-status').textContent = !shows.length ? 'No matching shows. Try another title or IMDb ID.'
    : query.value.trim() ? '' : 'Popular shows';
  suggestions.hidden = false;
  suggestions.scrollTop = 0;
  query.setAttribute('aria-expanded', 'true');
}

function closeSearch() {
  clearTimeout(previewTimer);
  suggestions.hidden = true;
  query.setAttribute('aria-expanded', 'false');
  query.removeAttribute('aria-activedescendant');
}

function choose(id) {
  query.value = '';
  query.blur();
  const url = new URL(location.href);
  url.searchParams.set('show', id);
  if (url.href !== location.href) history.pushState(null, '', url);
  loadShow();
}

query.addEventListener('focus', suggest);
query.addEventListener('input', suggest);
query.addEventListener('blur', closeSearch);
suggestions.addEventListener('mousedown', event => event.preventDefault());
query.addEventListener('keydown', event => {
  if (event.isComposing) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    query.blur();
  } else if (event.key === 'Enter') {
    const option = results.children[Math.max(0, selected)];
    if (option) choose(option.id);
  } else if (['ArrowDown', 'ArrowUp'].includes(event.key) && results.children.length) {
    event.preventDefault();
    const count = results.children.length;
    const next = event.key === 'ArrowDown' ? selected + 1 : (selected < 0 ? count : selected) - 1;
    highlight((next + count) % count);
    results.children[selected].scrollIntoView({ block: 'nearest' });
  }
});
document.addEventListener('keydown', event => {
  if (event.key === '/' && !event.ctrlKey && !event.metaKey && document.activeElement !== query) {
    event.preventDefault();
    query.focus();
  }
  if (event.key === 'Escape') tooltip.hidden = true;
});

function level(score) {
  if (score >= 9.5) return 'best';
  if (score >= 9) return 'excellent';
  if (score >= 8) return 'great';
  if (score >= 7) return 'good';
  if (score >= 6) return 'fair';
  return 'poor';
}

function episodeLink(season, number, [rating, votes, id]) {
  const link = document.createElement('a');
  link.href = 'https://www.imdb.com/title/' + id + '/';
  link.target = '_blank';
  link.rel = 'noopener';
  link.textContent = rating.toFixed(1);
  link.className = level(rating);
  link.dataset.episode = 'S' + season + ' E' + number;
  link.dataset.votes = votes.toLocaleString() + ' votes';
  link.setAttribute('aria-label', link.dataset.episode + ', ' + link.textContent + ' on IMDb, ' + link.dataset.votes);
  return link;
}

function header(row, label, scope) {
  const th = document.createElement('th');
  th.scope = scope;
  th.textContent = label;
  row.append(th);
  return th;
}

function renderGrid(seasons) {
  const head = document.createElement('thead');
  const body = document.createElement('tbody');
  const labels = head.insertRow();
  header(labels, '', 'col');
  // Skip entirely unrated columns. Some daily shows have episode numbers
  // in the tens of thousands, with just a few dozen rated episodes.
  const columns = new Set();
  const rows = [];
  let count = 0;
  let hasGaps = false;
  seasons.forEach((episodes, index) => {
    const rated = episodes.filter(Boolean);
    if (!rated.length) return;
    if (rated.length < episodes.length) hasGaps = true;
    // Use integer tenths so averages ending in .05 round consistently.
    const total = rated.reduce((sum, [rating]) => sum + Math.round(rating * 10), 0);
    const average = (Math.round(total / rated.length) / 10).toFixed(1);
    rows.push({ season: index + 1, episodes, average });
    episodes.forEach((episode, i) => { if (episode) columns.add(i); });
    count += rated.length;
  });
  if (!count) return false;

  const indices = [...columns].sort((a, b) => a - b);
  for (const i of indices) header(labels, 'E' + (i + 1), 'col');
  const avg = header(labels, 'Avg', 'col');
  avg.className = 'avg';
  avg.title = 'Average of rated episodes in each season';
  for (const { season, episodes, average } of rows) {
    const row = body.insertRow();
    header(row, 'S' + season, 'row');
    for (const i of indices) {
      const cell = row.insertCell();
      if (episodes[i]) {
        cell.append(episodeLink(season, i + 1, episodes[i]));
      } else if (i < episodes.length) {
        cell.className = 'unrated';
        cell.textContent = '–';
        cell.title = 'No rating';
      }
    }
    const cell = row.insertCell();
    cell.textContent = average;
    cell.className = 'avg';
  }
  table.replaceChildren(head, body);
  chart.classList.toggle('wide', indices.length > 16);
  byId('seasons').textContent = rows.length + (rows.length === 1 ? ' season' : ' seasons');
  byId('episodes').textContent = count.toLocaleString() + (hasGaps ? ' rated' : '') + (count === 1 ? ' episode' : ' episodes');
  return true;
}

function showTooltip(event) {
  const link = event.target.closest('td a');
  if (!link) return;
  const info = document.createElement('small');
  info.textContent = link.textContent + '/10 · ' + link.dataset.votes;
  const { episode, name } = link.dataset;
  tooltip.replaceChildren(name ? episode + ' · ' + name : episode, info);
  tooltip.hidden = false;
  const rect = link.getBoundingClientRect();
  const left = rect.left + (rect.width - tooltip.offsetWidth) / 2;
  const top = rect.top - tooltip.offsetHeight - 8;
  tooltip.style.left = Math.max(8, Math.min(left, innerWidth - tooltip.offsetWidth - 8)) + 'px';
  tooltip.style.top = (top < 8 ? rect.bottom + 8 : top) + 'px';
}
table.addEventListener('mouseover', showTooltip);
table.addEventListener('focusin', showTooltip);
table.addEventListener('mouseout', () => { tooltip.hidden = true; });
table.addEventListener('focusout', () => { tooltip.hidden = true; });
document.addEventListener('scroll', () => { tooltip.hidden = true; }, true);

// Cinemeta supplies optional display text only. Ratings always come from IMDb.
async function addDetails(show) {
  try {
    const response = await fetch(cinemeta + 'meta/series/' + show.id + '.json');
    if (!response.ok || currentShow !== show) return;
    const { meta } = await response.json();
    if (currentShow !== show) return;
    byId('years').textContent = meta.year || '';
    byId('years').hidden = !meta.year;
    const titles = new Map((meta.videos || []).map(v => ['S' + v.season + ' E' + v.episode, v.name]));
    for (const link of table.querySelectorAll('a')) {
      const name = titles.get(link.dataset.episode);
      if (name) {
        link.dataset.name = name;
        link.setAttribute('aria-description', name);
      }
    }
  } catch {
    // The grid is usable even when episode names are unavailable.
  }
}

function notice(message, retry = false) {
  byId('show').hidden = true;
  byId('notice').hidden = false;
  byId('message').textContent = message;
  byId('retry').hidden = !retry;
  tooltip.hidden = true;
}

async function loadShow() {
  const id = new URLSearchParams(location.search).get('show') || defaultId;
  const show = catalog.find(item => item.id === id);
  currentShow = show;
  document.title = 'Episode Ratings';
  if (!show) return notice('This show isn’t in the catalog. Search for another title above.');
  notice('Loading ratings for ' + show.title + '…');
  try {
    const seasons = await getData(id + '.json');
    if (currentShow !== show) return;
    if (!renderGrid(seasons)) return notice('No episodes have ratings yet for ' + show.title + '.');
    document.title = show.title + ' · Episode Ratings';
    byId('art').replaceChildren(poster(id));
    byId('title').textContent = show.title;
    byId('score').textContent = show.rating.toFixed(1);
    byId('imdb').href = 'https://www.imdb.com/title/' + id + '/';
    byId('years').hidden = true;
    byId('notice').hidden = true;
    byId('show').hidden = false;
    chart.scrollTo(0, 0);
    addDetails(show);
  } catch {
    if (currentShow === show) notice('Couldn’t load ratings for ' + show.title + '.', true);
  }
}

async function start() {
  if (!catalog.length) {
    query.disabled = true;
    notice('Loading shows…');
    try {
      const shows = await getData('titleId-expanded.json');
      catalog = shows.map(show => ({ ...show, key: normalize(show.title) }));
      query.disabled = false;
    } catch {
      return notice('Couldn’t load the show catalog. Check your connection and try again.', true);
    }
  }
  loadShow();
}
byId('retry').onclick = start;
window.addEventListener('popstate', loadShow);
start();

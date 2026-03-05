'use strict';

/* ═══════════════════════════════════════════════════════════════════════════
   Страница поиска материалов
══════════════════════════════════════════════════════════════════════════════ */

const PAGE_SIZE = 20;

let currentPage    = 1;
let totalItems     = 0;
let currentSearch  = '';
let currentGroup   = '';
let currentCountry = '';
let allCountries   = [];

/* ─── DOM-ссылки ─────────────────────────────────────────────────────────── */
const elSearchInput  = document.getElementById('search-input');
const elSearchBtn    = document.getElementById('search-btn');
const elGroupSelect  = document.getElementById('filter-group');
const elCountrySelect= document.getElementById('filter-country');
const elTableBody    = document.getElementById('results-body');
const elTableHead    = document.getElementById('results-head');
const elTableWrap    = document.getElementById('table-wrap');
const elPagination   = document.getElementById('pagination');
const elResultsCount = document.getElementById('results-count');

/* ─── Инициализация ──────────────────────────────────────────────────────── */
async function init() {
  // Загружаем переводы и группы параллельно
  await Promise.all([
    loadTranslationsUI(),
    loadGroups(),
  ]);

  // Вешаем обработчики
  elSearchBtn.addEventListener('click', () => doSearch(1));
  elSearchInput.addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(1); });
  elSearchInput.addEventListener('input', debounce(() => doSearch(1), 400));
  elGroupSelect.addEventListener('change', () => { currentGroup = elGroupSelect.value; doSearch(1); });
  elCountrySelect.addEventListener('change', () => { currentCountry = elCountrySelect.value; doSearch(1); });

  // Первичная загрузка
  doSearch(1);
}

/* ─── Загрузка групп в фильтр ────────────────────────────────────────────── */
async function loadGroups() {
  try {
    const groups = await getMaterialGroups();
    const arr = Array.isArray(groups) ? groups
      : (groups.items || groups.data || []);
    arr.forEach(g => {
      const opt = document.createElement('option');
      opt.value = g.id || g.name;
      opt.textContent = g.name || g.title || g.id;
      elGroupSelect.appendChild(opt);
    });
  } catch (e) {
    console.warn('[TMiK] Не удалось загрузить группы:', e);
  }
}

/* ─── Основной поиск ─────────────────────────────────────────────────────── */
async function doSearch(page) {
  currentPage   = page;
  currentSearch = elSearchInput.value.trim();

  showLoading();

  try {
    const params = {
      page: currentPage,
      pageSize: PAGE_SIZE,
      searchText: currentSearch,
      filters: buildFilters(),
    };

    const result = await searchMaterials(params);

    let items = [];
    if (Array.isArray(result)) {
      items = result;
      totalItems = result.length;
    } else {
      items = result.items || result.data || [];
      totalItems = result.total ?? result.totalCount ?? items.length;
    }

    // Собираем уникальные страны из первой загрузки
    if (allCountries.length === 0 && items.length > 0) {
      allCountries = uniqueValues(items, 'country');
      populateCountries(allCountries);
    }

    renderTable(items);
    renderPagination(totalItems, PAGE_SIZE, currentPage);
    updateResultsCount(totalItems, items.length);

  } catch (e) {
    showError(e);
  }
}

/* ─── Построение массива фильтров ────────────────────────────────────────── */
function buildFilters() {
  const filters = [];
  if (currentGroup) {
    filters.push({ field: 'groupId', value: currentGroup, operator: 'eq' });
  }
  if (currentCountry) {
    filters.push({ field: 'country', value: currentCountry, operator: 'eq' });
  }
  return filters;
}

/* ─── Заполнение select стран из данных ──────────────────────────────────── */
function populateCountries(countries) {
  countries.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c;
    opt.textContent = c;
    elCountrySelect.appendChild(opt);
  });
}

/* ─── Рендер таблицы ─────────────────────────────────────────────────────── */
function renderTable(items) {
  if (!items || items.length === 0) {
    elTableWrap.innerHTML = emptyState('По вашему запросу ничего не найдено');
    return;
  }

  let html = `
    <table class="data-table">
      <thead id="results-head">
        <tr>
          <th>Название</th>
          <th>Стандарт</th>
          <th>Группа</th>
          <th>Статус</th>
          <th>Обновлён</th>
        </tr>
      </thead>
      <tbody>`;

  for (const item of items) {
    const id       = getField(item, 'id');
    const name     = escHtml(getField(item, 'name', 'title', 'materialName') || '—');
    const code     = getField(item, 'code', 'designation');
    const standard = escHtml(getField(item, 'standardName', 'standard.name', 'countryStandard') || '');
    const country  = escHtml(getField(item, 'country') || '');
    const group    = escHtml(getField(item, 'groupName', 'group.name', 'materialGroupName') || '—');
    const status   = getField(item, 'status', 'lifecycleState');
    const updated  = getField(item, 'updatedOn', 'updatedAt', 'modifiedOn');

    const stdDisplay = [standard, country].filter(Boolean).join(' / ');
    const codeHtml   = code ? `<span class="col-code">(${escHtml(code)})</span>` : '';

    html += `<tr data-id="${escHtml(id)}" tabindex="0" role="row">
      <td class="col-name">${name} ${codeHtml}</td>
      <td>${stdDisplay || '—'}</td>
      <td>${group}</td>
      <td>${statusBadge(status)}</td>
      <td class="col-date">${formatDateShort(updated)}</td>
    </tr>`;
  }

  html += '</tbody></table>';
  elTableWrap.innerHTML = html;

  // Клики по строкам
  elTableWrap.querySelectorAll('tr[data-id]').forEach(tr => {
    const id = tr.dataset.id;
    const navigate = () => { window.location.href = `material-card.html?id=${encodeURIComponent(id)}`; };
    tr.addEventListener('click', navigate);
    tr.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') navigate(); });
  });
}

/* ─── Пагинация ──────────────────────────────────────────────────────────── */
function renderPagination(total, pageSize, current) {
  const totalPages = Math.ceil(total / pageSize);
  if (totalPages <= 1) { elPagination.innerHTML = ''; return; }

  let html = '';

  // Назад
  html += `<button class="page-btn" ${current === 1 ? 'disabled' : ''} data-page="${current - 1}">&#8592;</button>`;

  // Страницы
  const pages = buildPageRange(current, totalPages);
  for (const p of pages) {
    if (p === '…') {
      html += `<span class="page-btn" style="cursor:default;pointer-events:none">…</span>`;
    } else {
      html += `<button class="page-btn ${p === current ? 'active' : ''}" data-page="${p}">${p}</button>`;
    }
  }

  // Вперёд
  html += `<button class="page-btn" ${current === totalPages ? 'disabled' : ''} data-page="${current + 1}">&#8594;</button>`;

  elPagination.innerHTML = html;
  elPagination.querySelectorAll('[data-page]').forEach(btn => {
    btn.addEventListener('click', () => doSearch(Number(btn.dataset.page)));
  });
}

/* ─── Диапазон страниц для пагинации ────────────────────────────────────── */
function buildPageRange(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

  const pages = new Set([1, 2, current - 1, current, current + 1, total - 1, total]);
  const sorted = [...pages].filter(p => p >= 1 && p <= total).sort((a, b) => a - b);
  const result = [];

  for (let i = 0; i < sorted.length; i++) {
    if (i > 0 && sorted[i] - sorted[i - 1] > 1) result.push('…');
    result.push(sorted[i]);
  }
  return result;
}

/* ─── Счётчик результатов ────────────────────────────────────────────────── */
function updateResultsCount(total, shown) {
  if (!elResultsCount) return;
  if (total === 0) {
    elResultsCount.textContent = 'Ничего не найдено';
  } else {
    const start = (currentPage - 1) * PAGE_SIZE + 1;
    const end   = Math.min(currentPage * PAGE_SIZE, total);
    elResultsCount.textContent = `Показано ${start}–${end} из ${total.toLocaleString('ru-RU')}`;
  }
}

/* ─── Состояния загрузки / ошибки ────────────────────────────────────────── */
function showLoading() {
  elTableWrap.innerHTML = skeletonTable(8, 5);
  elPagination.innerHTML = '';
  if (elResultsCount) elResultsCount.textContent = '';
}

function showError(e) {
  let msg = 'Ошибка при загрузке данных';
  if (e.code === 'UNAUTHORIZED') msg = 'Сессия истекла — обновите страницу';
  else if (e.message) msg = e.message;

  elTableWrap.innerHTML = errorState(msg, () => doSearch(currentPage));
  elPagination.innerHTML = '';
}

/* ─── Загрузка переводов (UI fallback) ───────────────────────────────────── */
async function loadTranslationsUI() {
  try {
    const data = await getTranslations();
    Object.assign(window.T || {}, data);
  } catch { /* используем жёстко вписанные строки */ }
}

/* ─── Старт ──────────────────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', init);

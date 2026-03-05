'use strict';

/* ═══════════════════════════════════════════════════════════════════════════
   Карточка материала
══════════════════════════════════════════════════════════════════════════════ */

const tabCache = new Map();

let materialId       = null;
let masterMaterialId = null;
let materialData     = null;

/* ─── DOM-ссылки ─────────────────────────────────────────────────────────── */
const elCardArea     = document.getElementById('card-area');
const elLoadingPage  = document.getElementById('page-loading');

/* ─── Точка входа ────────────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', async () => {
  materialId = new URLSearchParams(location.search).get('id');

  if (!materialId) {
    showPageError('Идентификатор материала не указан', 'Передайте параметр ?id= в адресной строке.');
    return;
  }

  await loadTranslationsCard();
  await loadMaterial();
});

/* ─── Загрузка переводов ──────────────────────────────────────────────────── */
async function loadTranslationsCard() {
  try {
    const data = await getTranslations();
    window.T = window.T || {};
    Object.assign(window.T, data);
  } catch { /* ignore */ }
}

/* ─── Загрузка основного объекта материала ───────────────────────────────── */
async function loadMaterial() {
  try {
    const data = await getMaterial(materialId);
    materialData = data;

    console.log('[TMiK] material object keys:', Object.keys(data));

    // Получаем masterMaterialId
    masterMaterialId = getField(data, 'masterMaterialId', 'masterMaterial.id');

    renderCardHeader(data);
    renderSidebar(data);
    initTabs(data);

    if (elLoadingPage) elLoadingPage.classList.add('hidden');
    if (elCardArea) elCardArea.classList.remove('hidden');

  } catch (e) {
    if (e.code === 'UNAUTHORIZED') {
      showPageError('Требуется авторизация', 'Сессия истекла. Обновите страницу и войдите снова.');
    } else if (e.code === 'NOT_FOUND') {
      showPageError('Материал не найден', `Материал с ID "${escHtml(materialId)}" не существует или был удалён.`);
    } else {
      showPageError('Ошибка загрузки', e.message || 'Не удалось загрузить данные материала.');
    }
  }
}

/* ─── Шапка карточки ─────────────────────────────────────────────────────── */
function renderCardHeader(data) {
  // Заголовок
  const name   = getField(data, 'name', 'title', 'materialName') || '—';
  const code   = getField(data, 'code', 'designation');
  const status = getField(data, 'status', 'lifecycleState');

  document.getElementById('card-title').textContent = name;
  document.title = `${name} — ТМиК`;

  const codeEl = document.getElementById('card-code');
  if (code) { codeEl.textContent = `(${code})`; }
  else { codeEl.textContent = ''; }

  document.getElementById('card-status').innerHTML = statusBadge(status);

  // Мета
  const country  = getField(data, 'country');
  const stdName  = getField(data, 'standardName', 'standard.name', 'countryStandard');
  const owner    = getField(data, 'ownerName', 'manufacturer', 'owner.name');
  const updated  = getField(data, 'updatedOn', 'updatedAt', 'modifiedOn');

  setMetaField('meta-standard', [stdName, country].filter(Boolean).join(' / ') || '—');
  setMetaField('meta-owner', owner || '—');
  setMetaField('meta-updated', formatDate(updated));

  // Хлебные крошки
  const groups = getField(data, 'groups') || [];
  const breadEl = document.getElementById('card-breadcrumbs');
  if (breadEl) breadEl.innerHTML = renderGroupPath(groups);
}

function setMetaField(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value || '—';
}

/* ─── Боковая панель ─────────────────────────────────────────────────────── */
function renderSidebar(data) {
  const analogsCount = getField(data, 'analogsCount', 'analogs.length') || 0;
  const updated      = getField(data, 'updatedOn', 'updatedAt', 'modifiedOn');

  const elAnalogs = document.getElementById('sidebar-analogs-count');
  if (elAnalogs) elAnalogs.textContent = analogsCount;

  const elDate = document.getElementById('sidebar-updated');
  if (elDate) elDate.innerHTML = `<strong>${formatDate(updated)}</strong>`;

  // Кнопка перекрёстных ссылок
  const showAnalogsBtn = document.getElementById('show-analogs-btn');
  if (showAnalogsBtn) {
    showAnalogsBtn.addEventListener('click', () => openAnalogsModal(materialId));
  }
}

/* ─── Инициализация вкладок ──────────────────────────────────────────────── */
function initTabs(data) {
  const tabsNav = document.getElementById('tabs-nav');
  const tabContent = document.getElementById('tab-content');

  if (!tabsNav || !tabContent) return;

  tabsNav.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      tabsNav.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      loadTab(btn.dataset.tab, tabContent);
    });
  });

  // Активируем первую вкладку
  const firstBtn = tabsNav.querySelector('.tab-btn');
  if (firstBtn) {
    firstBtn.classList.add('active');
    loadTab(firstBtn.dataset.tab, tabContent);
  }
}

/* ─── Ленивая загрузка вкладки ───────────────────────────────────────────── */
async function loadTab(tabName, container) {
  if (tabCache.has(tabName)) {
    container.innerHTML = tabCache.get(tabName);
    restoreTabEvents(tabName, container);
    return;
  }

  container.innerHTML = skeletonTable(6, 4);

  try {
    let html = '';

    switch (tabName) {
      case 'mech':   html = await buildMechPropsTab(); break;
      case 'phys':   html = await buildPhysPropsTab(); break;
      case 'chem':   html = await buildChemTab();      break;
      case 'tests':  html = await buildTestsTab();     break;
      case 'products': html = await buildProductsTab(); break;
      case 'docs':   html = await buildDocsTab();      break;
      case 'tech':   html = await buildTechTab();      break;
      default:       html = emptyState('Вкладка не найдена');
    }

    tabCache.set(tabName, html);
    container.innerHTML = html;
    restoreTabEvents(tabName, container);

  } catch (e) {
    const msg = e.code === 'UNAUTHORIZED'
      ? 'Сессия истекла — обновите страницу'
      : (e.message || 'Ошибка загрузки данных');
    container.innerHTML = errorState(msg, () => {
      tabCache.delete(tabName);
      loadTab(tabName, container);
    });
  }
}

/* ─── Восстановление событий после замены innerHTML ─────────────────────── */
function restoreTabEvents(tabName, container) {
  if (tabName === 'mech' || tabName === 'phys') {
    setupPropFilters(container);
  }
}

/* ═══════════════════════════════════════════════════════════════════════════
   ВКЛАДКА: Механические / Физические свойства
══════════════════════════════════════════════════════════════════════════════ */

async function buildMechPropsTab() {
  const data = await getMechanicalProperties(masterMaterialId, materialId);
  const items = normalizePropsArray(data);
  if (!items.length) return emptyState('Механические свойства не указаны');
  return buildPropsTabHtml(items, 'mech');
}

async function buildPhysPropsTab() {
  const data = await getPhysicalProperties(masterMaterialId, materialId);
  const items = normalizePropsArray(data);
  if (!items.length) return emptyState('Физические свойства не указаны');
  return buildPropsTabHtml(items, 'phys');
}

/* Нормализует различные форматы ответа в массив */
function normalizePropsArray(data) {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.items)) return data.items;
  if (data && Array.isArray(data.data))  return data.data;
  if (data && Array.isArray(data.properties)) return data.properties;
  return [];
}

/* Строит HTML вкладки свойств */
function buildPropsTabHtml(items, prefix) {
  // Уникальные значения для фильтров
  const heatStates  = uniqueValues(items, 'heatTreatmentState');
  const forms       = uniqueValues(items, 'productForm');
  const propNames   = uniqueValues(items, 'propertyName');

  // Температурные диапазоны
  const tempRanges = [
    { label: 'Все', min: -Infinity, max: Infinity },
    { label: '≤ 0°C',    min: -Infinity, max: 0 },
    { label: '0–30°C',   min: 0,         max: 30 },
    { label: '30–100°C', min: 30,        max: 100 },
    { label: '100–300°C',min: 100,       max: 300 },
    { label: '≥ 300°C',  min: 300,       max: Infinity },
  ];

  const chipsHtml = tempRanges.map((r, i) =>
    `<span class="chip ${i === 0 ? 'active' : ''}" data-range-idx="${i}">${escHtml(r.label)}</span>`
  ).join('');

  const heatOptHtml = ['', ...heatStates].map(v =>
    `<option value="${escHtml(v)}">${escHtml(v) || '— Все состояния —'}</option>`
  ).join('');

  const formOptHtml = ['', ...forms].map(v =>
    `<option value="${escHtml(v)}">${escHtml(v) || '— Все формы —'}</option>`
  ).join('');

  const propOptHtml = ['', ...propNames].map(v =>
    `<option value="${escHtml(v)}">${escHtml(v) || '— Все свойства —'}</option>`
  ).join('');

  // Сериализуем данные в data-атрибут для фильтрации на клиенте
  const dataAttr = escHtml(JSON.stringify(items));

  return `
    <div class="prop-filters">
      <div class="chips" id="${prefix}-temp-chips">${chipsHtml}</div>
      <select class="prop-filter-select" id="${prefix}-heat-select">
        ${heatOptHtml}
      </select>
      <select class="prop-filter-select" id="${prefix}-form-select">
        ${formOptHtml}
      </select>
      <select class="prop-filter-select" id="${prefix}-prop-select">
        ${propOptHtml}
      </select>
      <div class="view-toggle">
        <button class="view-toggle-btn active" data-view="synthetic">Синтетический</button>
        <button class="view-toggle-btn" data-view="detail">Детальный</button>
      </div>
    </div>
    <div id="${prefix}-table-area" data-items="${dataAttr}">
      ${renderPropsTable(items, true)}
    </div>`;
}

/* Рендерит таблицу свойств */
function renderPropsTable(items, synthetic) {
  if (!items.length) return emptyState('Нет данных для заданных фильтров');

  if (synthetic) {
    return renderPropsTableSynthetic(items);
  } else {
    return renderPropsTableDetail(items);
  }
}

/* Синтетический режим: одна строка на свойство, суммарный диапазон */
function renderPropsTableSynthetic(items) {
  const byProp = new Map();
  for (const row of items) {
    const key = row.propertyName || row.propertyCode || '—';
    if (!byProp.has(key)) byProp.set(key, { ...row, _rows: [row] });
    else {
      const agg = byProp.get(key);
      agg._rows.push(row);
      // Расширяем диапазон
      const rMin = getNum(row, 'valueMin', 'min');
      const rMax = getNum(row, 'valueMax', 'max');
      const aMin = getNum(agg, 'valueMin', 'min');
      const aMax = getNum(agg, 'valueMax', 'max');
      if (rMin != null) agg.valueMin = aMin == null ? rMin : Math.min(aMin, rMin);
      if (rMax != null) agg.valueMax = aMax == null ? rMax : Math.max(aMax, rMax);
    }
  }

  let html = `<div class="chem-table-wrap"><table class="props-table">
    <thead><tr>
      <th>Свойство</th><th>Обозначение</th><th>Значение</th><th>Ед. изм.</th>
    </tr></thead><tbody>`;

  for (const [, agg] of byProp) {
    const vMin = getNum(agg, 'valueMin', 'min');
    const vMax = getNum(agg, 'valueMax', 'max');
    const unit = agg.unit || agg.unitName || '';
    const code = agg.propertyCode || agg.code || '—';
    html += `<tr>
      <td>${escHtml(agg.propertyName || code)}</td>
      <td><code>${escHtml(code)}</code></td>
      <td class="prop-value">${formatPropertyValue(vMin, vMax, '')}</td>
      <td class="prop-note">${escHtml(unit)}</td>
    </tr>`;
  }

  html += '</tbody></table></div>';
  return html;
}

/* Детальный режим: строка на каждый набор условий, сгруппировано */
function renderPropsTableDetail(items) {
  // Группируем по heatTreatmentState + productForm
  const groups = new Map();
  for (const row of items) {
    const heat = row.heatTreatmentState || '';
    const form = row.productForm || row.semifinishedForm || '';
    const key  = `${heat}||${form}`;
    if (!groups.has(key)) groups.set(key, { heat, form, rows: [] });
    groups.get(key).rows.push(row);
  }

  let html = `<div class="chem-table-wrap"><table class="props-table">
    <thead><tr>
      <th>Свойство</th><th>Т (°C)</th><th>Значение</th><th>Ед. изм.</th><th>Состояние</th>
    </tr></thead><tbody>`;

  for (const [, grp] of groups) {
    const groupLabel = [grp.heat, grp.form].filter(Boolean).join(' · ') || 'Общие';
    html += `<tr class="group-header"><td colspan="5">${escHtml(groupLabel)}</td></tr>`;

    for (const row of grp.rows) {
      const vMin = getNum(row, 'valueMin', 'min');
      const vMax = getNum(row, 'valueMax', 'max');
      const temp = getNum(row, 'temperature') ?? '—';
      const unit = row.unit || row.unitName || '';
      html += `<tr>
        <td>${escHtml(row.propertyName || row.propertyCode || '—')}</td>
        <td class="prop-temp">${temp}</td>
        <td class="prop-value">${formatPropertyValue(vMin, vMax, '')}</td>
        <td class="prop-note">${escHtml(unit)}</td>
        <td class="prop-note">${escHtml(row.heatTreatmentState || '—')}</td>
      </tr>`;
    }
  }

  html += '</tbody></table></div>';
  return html;
}

/* ─── Настройка событий фильтров свойств ─────────────────────────────────── */
function setupPropFilters(container) {
  const tableAreas = container.querySelectorAll('[id$="-table-area"]');

  tableAreas.forEach(area => {
    const prefix = area.id.replace('-table-area', '');
    const allItems = JSON.parse(area.dataset.items || '[]');

    let activeRangeIdx = 0;
    let synthetic      = true;

    const tempChips  = container.getElementById
      ? null
      : container.querySelector(`#${prefix}-temp-chips`);
    const chipsWrap  = container.querySelector(`#${prefix}-temp-chips`);
    const heatSel    = container.querySelector(`#${prefix}-heat-select`);
    const formSel    = container.querySelector(`#${prefix}-form-select`);
    const propSel    = container.querySelector(`#${prefix}-prop-select`);
    const viewBtns   = container.querySelectorAll('.view-toggle-btn');

    const TEMP_RANGES = [
      { min: -Infinity, max: Infinity },
      { min: -Infinity, max: 0 },
      { min: 0,         max: 30 },
      { min: 30,        max: 100 },
      { min: 100,       max: 300 },
      { min: 300,       max: Infinity },
    ];

    function applyFilters() {
      const range   = TEMP_RANGES[activeRangeIdx];
      const heat    = heatSel ? heatSel.value : '';
      const form    = formSel ? formSel.value : '';
      const propN   = propSel ? propSel.value : '';

      const filtered = allItems.filter(row => {
        const temp = getNum(row, 'temperature');
        const inTemp = temp == null
          || (temp >= range.min && temp <= range.max);
        const inHeat = !heat || (row.heatTreatmentState || '') === heat;
        const inForm = !form || (row.productForm || row.semifinishedForm || '') === form;
        const inProp = !propN || (row.propertyName || '') === propN;
        return inTemp && inHeat && inForm && inProp;
      });

      area.innerHTML = renderPropsTable(filtered, synthetic);
    }

    // Чипы температур
    if (chipsWrap) {
      chipsWrap.querySelectorAll('.chip').forEach((chip, idx) => {
        chip.addEventListener('click', () => {
          chipsWrap.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
          chip.classList.add('active');
          activeRangeIdx = idx;
          applyFilters();
        });
      });
    }

    [heatSel, formSel, propSel].forEach(sel => {
      if (sel) sel.addEventListener('change', applyFilters);
    });

    viewBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        viewBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        synthetic = btn.dataset.view === 'synthetic';
        applyFilters();
      });
    });
  });
}

/* ═══════════════════════════════════════════════════════════════════════════
   ВКЛАДКА: Химический состав
══════════════════════════════════════════════════════════════════════════════ */

async function buildChemTab() {
  const data = await getMaterialElements(materialId, masterMaterialId);

  console.log('[TMiK] elements response:', data);

  let elements = [];
  if (Array.isArray(data)) {
    elements = data;
  } else if (data && Array.isArray(data.elements)) {
    elements = data.elements;
  } else if (data && Array.isArray(data.items)) {
    elements = data.items;
  } else if (data && Array.isArray(data.data)) {
    elements = data.data;
  }

  if (!elements.length) return emptyState('Химический состав не указан');

  let html = `<div class="chem-table-wrap"><table class="chem-table">
    <thead><tr>
      <th>Символ</th>
      <th>Элемент</th>
      <th style="text-align:right">Мин. %</th>
      <th style="text-align:right">Макс. %</th>
      <th style="text-align:right">Номин. %</th>
    </tr></thead><tbody>`;

  for (const el of elements) {
    const sym  = getField(el, 'symbol', 'elementSymbol', 'chemSymbol');
    const name = getField(el, 'nameRu', 'name', 'elementName', 'title');
    const mn   = getNum(el, 'min', 'valueMin', 'minContent', 'contentMin');
    const mx   = getNum(el, 'max', 'valueMax', 'maxContent', 'contentMax');
    const nom  = getNum(el, 'nominal', 'nominalContent', 'nomContent');

    const fmtPct = v => v != null ? Number(v).toLocaleString('ru-RU', { maximumFractionDigits: 4 }) : '—';

    html += `<tr>
      <td><span class="elem-symbol">${escHtml(sym || '?')}</span></td>
      <td>${escHtml(name || '—')}</td>
      <td>${fmtPct(mn)}</td>
      <td>${fmtPct(mx)}</td>
      <td>${fmtPct(nom)}</td>
    </tr>`;
  }

  html += '</tbody></table></div>';
  return html;
}

/* ═══════════════════════════════════════════════════════════════════════════
   ВКЛАДКА: Испытания
══════════════════════════════════════════════════════════════════════════════ */

async function buildTestsTab() {
  const data = await getMaterialTests(materialId);
  const items = normalizePropsArray(data);
  if (!items.length) return emptyState('Испытания не найдены');

  let html = `<div class="chem-table-wrap"><table class="data-table">
    <thead><tr>
      <th>Название теста</th><th>Дата</th><th>Результат</th><th>Статус</th>
    </tr></thead><tbody>`;

  for (const t of items) {
    const name   = escHtml(getField(t, 'name', 'testName', 'title') || '—');
    const date   = formatDateShort(getField(t, 'date', 'testDate', 'performedOn'));
    const result = escHtml(getField(t, 'result', 'testResult', 'conclusion') || '—');
    const status = getField(t, 'status', 'testStatus');
    html += `<tr>
      <td>${name}</td><td class="col-date">${date}</td>
      <td>${result}</td><td>${statusBadge(status)}</td>
    </tr>`;
  }

  html += '</tbody></table></div>';
  return html;
}

/* ═══════════════════════════════════════════════════════════════════════════
   ВКЛАДКА: Продукты / Полуфабрикаты
══════════════════════════════════════════════════════════════════════════════ */

async function buildProductsTab() {
  const data = await getMaterialProducts(materialId);
  const items = normalizePropsArray(data);
  if (!items.length) return emptyState('Продукты не найдены');

  let html = `<div class="chem-table-wrap"><table class="data-table">
    <thead><tr>
      <th>Тип</th><th>Форма</th><th>Размеры</th><th>Стандарт</th>
    </tr></thead><tbody>`;

  for (const p of items) {
    const type  = escHtml(getField(p, 'type', 'productType', 'semifinishedType') || '—');
    const form  = escHtml(getField(p, 'form', 'productForm', 'shape') || '—');
    const dims  = escHtml(getField(p, 'dimensions', 'size', 'sizeDescription') || '—');
    const std   = escHtml(getField(p, 'standardName', 'standard', 'standard.name') || '—');
    html += `<tr><td>${type}</td><td>${form}</td><td>${dims}</td><td>${std}</td></tr>`;
  }

  html += '</tbody></table></div>';
  return html;
}

/* ═══════════════════════════════════════════════════════════════════════════
   ВКЛАДКА: Документы
══════════════════════════════════════════════════════════════════════════════ */

async function buildDocsTab() {
  const data = await getMaterialDocuments(materialId);
  const items = Array.isArray(data) ? data : normalizePropsArray(data);
  if (!items.length) return emptyState('Нормативные документы не найдены');

  // Обновляем счётчик в боковой панели
  const elDocCount = document.getElementById('sidebar-docs-count');
  if (elDocCount) elDocCount.textContent = items.length;

  let html = `<div class="chem-table-wrap"><table class="data-table">
    <thead><tr>
      <th>Название</th><th>Тип</th><th>Номер</th><th>Дата</th>
    </tr></thead><tbody>`;

  for (const d of items) {
    const name = escHtml(getField(d, 'name', 'title', 'documentName') || '—');
    const type = escHtml(getField(d, 'type', 'documentType', 'docType') || '—');
    const num  = escHtml(getField(d, 'number', 'docNumber', 'designationNumber') || '—');
    const date = formatDateShort(getField(d, 'date', 'publicationDate', 'approvalDate'));
    html += `<tr><td>${name}</td><td>${type}</td><td>${num}</td><td class="col-date">${date}</td></tr>`;
  }

  html += '</tbody></table></div>';
  return html;
}

/* ═══════════════════════════════════════════════════════════════════════════
   ВКЛАДКА: Технологии
══════════════════════════════════════════════════════════════════════════════ */

async function buildTechTab() {
  if (!masterMaterialId) return emptyState('Master-material ID недоступен');

  const data = await getMasterMaterialTechnologies(masterMaterialId);
  const items = normalizePropsArray(data);
  if (!items.length) return emptyState('Технологические данные не найдены');

  let html = `<div class="chem-table-wrap"><table class="data-table">
    <thead><tr><th>Технология</th><th>Параметры</th><th>Описание</th></tr></thead><tbody>`;

  for (const t of items) {
    const name   = escHtml(getField(t, 'name', 'title', 'technologyName') || '—');
    const params = escHtml(getField(t, 'parameters', 'paramDescription') || '—');
    const desc   = escHtml(getField(t, 'description', 'note') || '—');
    html += `<tr><td>${name}</td><td>${params}</td><td>${desc}</td></tr>`;
  }

  html += '</tbody></table></div>';
  return html;
}

/* ═══════════════════════════════════════════════════════════════════════════
   Модальное окно перекрёстных ссылок (P2)
══════════════════════════════════════════════════════════════════════════════ */

function openAnalogsModal(id) {
  const overlay = document.getElementById('analogs-modal');
  if (!overlay) return;
  overlay.classList.add('open');

  const body = document.getElementById('analogs-modal-body');
  if (body && !body.dataset.loaded) {
    body.dataset.loaded = '1';
    body.innerHTML = skeletonTable(5, 3);

    apiGet(`/tags/${id}`)
      .catch(() => apiGet(`/analog-request?materialId=${id}`))
      .then(data => {
        const items = Array.isArray(data) ? data : (data?.items || data?.analogs || []);
        if (!items.length) { body.innerHTML = emptyState('Перекрёстные ссылки не найдены'); return; }

        let html = `<table class="data-table">
          <thead><tr><th>Материал</th><th>Стандарт</th><th>Тип связи</th></tr></thead>
          <tbody>`;
        for (const a of items) {
          const name = escHtml(getField(a, 'name', 'title', 'analogName') || '—');
          const std  = escHtml(getField(a, 'standardName', 'country') || '—');
          const rel  = escHtml(getField(a, 'relationType', 'type', 'linkType') || '—');
          const aId  = getField(a, 'id', 'analogId', 'materialId');
          const link = aId ? `<a href="material-card.html?id=${encodeURIComponent(aId)}">${name}</a>` : name;
          html += `<tr><td>${link}</td><td>${std}</td><td>${rel}</td></tr>`;
        }
        html += '</tbody></table>';
        body.innerHTML = html;
      })
      .catch(e => { body.innerHTML = errorState(e.message || 'Ошибка загрузки'); });
  }
}

/* ─── Закрытие модального окна ───────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  const overlay = document.getElementById('analogs-modal');
  if (!overlay) return;

  overlay.addEventListener('click', e => {
    if (e.target === overlay) overlay.classList.remove('open');
  });

  const closeBtn = overlay.querySelector('.modal-close');
  if (closeBtn) closeBtn.addEventListener('click', () => overlay.classList.remove('open'));
});

/* ═══════════════════════════════════════════════════════════════════════════
   Утилиты карточки
══════════════════════════════════════════════════════════════════════════════ */

/* Возвращает число из объекта по одному из ключей */
function getNum(obj, ...keys) {
  for (const k of keys) {
    const v = obj?.[k];
    if (v != null && !isNaN(Number(v))) return Number(v);
  }
  return null;
}

/* Кнопка «Назад» */
document.addEventListener('DOMContentLoaded', () => {
  const backBtn = document.getElementById('back-btn');
  if (backBtn) {
    backBtn.addEventListener('click', () => {
      if (document.referrer && document.referrer.includes('material-search')) {
        history.back();
      } else {
        window.location.href = 'material-search.html';
      }
    });
  }
});

/* Копировать ссылку */
document.addEventListener('DOMContentLoaded', () => {
  const copyBtn = document.getElementById('copy-link-btn');
  if (!copyBtn) return;
  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      showToast('Ссылка скопирована');
    } catch {
      showToast('Не удалось скопировать');
    }
  });
});

/* Toast */
function showToast(msg) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2800);
}

/* Ошибка страницы целиком */
function showPageError(title, detail) {
  if (elLoadingPage) elLoadingPage.classList.add('hidden');
  if (elCardArea) elCardArea.classList.add('hidden');

  const errEl = document.getElementById('page-error');
  if (errEl) {
    errEl.classList.remove('hidden');
    const h2 = errEl.querySelector('h2');
    const p  = errEl.querySelector('p');
    if (h2) h2.textContent = title;
    if (p)  p.textContent  = detail;
  }
}

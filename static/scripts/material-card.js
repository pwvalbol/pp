/* =====================================================================
   ТМиК Material Card — JavaScript
   ===================================================================== */

'use strict';

// ─────────────────────────────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────────────────────────────
const API_BASE = 'https://tmik.dev.igatec.com/api';
const DEFAULT_MATERIAL_TITLE = 'Aluminium 4004';

const TEMP_CHIPS = [
  { label: '≤ 0 °C',    min: -Infinity, max: 0 },
  { label: '0–30 °C',   min: 0,         max: 30 },
  { label: '30–100 °C', min: 30,        max: 100 },
  { label: '100–300 °C',min: 100,       max: 300 },
  { label: '≥ 300 °C',  min: 300,       max: Infinity },
];

// ─────────────────────────────────────────────────────────────────────
// DEMO DATA — fully populated Aluminium 4004 card (no API required)
// ─────────────────────────────────────────────────────────────────────
const DEMO_REF = 'SAAB, Product Data Sheet / Available at: www.saab.com, visited 2003';

const DEMO_MATERIAL = {
  id: 'demo-aluminium-4004',
  title: 'Aluminium 4004',
  code: 'MAT-AL4004',
  type: 'TmikMasterMaterial',
  lifecycleState: 'Released',
  policy: 'Restricted',
  country: 'PROPRIETARY',
  standard: '',
  owner: { firstName: 'SAAB', lastName: 'AB', username: 'saab' },
  classes: [
    { id: '1', title: 'Цветные Сплавы' },
    { id: '2', title: 'Алюминий' },
    { id: '3', title: 'Алюминиевый сплав' },
  ],
  // attributes used by sidebar quick-props
  attributes: [
    { name: 'Предел текучести, Rp0.2', value: 20, qualifier: 'gte', unit: 'MPa' },
    { name: 'Предел прочности',         min: 55,  max: 130, unit: 'MPa' },
    { name: 'Относительное удлинение, A', value: 4, qualifier: 'gte', unit: '%' },
    { name: 'Модуль упругости',          min: 69,  max: 79,  unit: 'GPa' },
    { name: 'Плотность',                 min: 2.6, max: 2.9, unit: 'kg/dm³' },
  ],
  // chemical composition with CAS numbers
  elements: [
    { element: 'Al', value: 99.8, min: 99.8, max: null, nominal: null, base: true,  qualifier: 'gte', casNumber: '7429-90-5', criticalRaw: false, conflictMineral: false },
    { element: 'Cu', value: 0.03, min: null,  max: 0.03, nominal: null, qualifier: 'lte', casNumber: '7440-50-8', criticalRaw: false, conflictMineral: true  },
    { element: 'Fe', value: 0.15, min: null,  max: 0.15, nominal: null, qualifier: 'lte', casNumber: '7439-89-6', criticalRaw: false, conflictMineral: false },
    { element: 'Mg', value: 0.02, min: null,  max: 0.02, nominal: null, qualifier: 'lte', casNumber: '7439-95-4', criticalRaw: false, conflictMineral: true  },
    { element: 'Mn', value: 0.02, min: null,  max: 0.02, nominal: null, qualifier: 'lte', casNumber: '7439-96-5', criticalRaw: false, conflictMineral: true  },
    { element: 'Other each', value: 0.02, min: null, max: 0.02, nominal: null, qualifier: 'lte', casNumber: null,          criticalRaw: false, conflictMineral: false },
    { element: 'Si', value: 0.15, min: null,  max: 0.15, nominal: null, qualifier: 'lte', casNumber: '7440-21-3', criticalRaw: false, conflictMineral: true  },
    { element: 'Ti', value: 0.02, min: null,  max: 0.02, nominal: null, qualifier: 'lte', casNumber: '7440-32-6', criticalRaw: false, conflictMineral: true  },
    { element: 'Zn', value: 0.06, min: null,  max: 0.06, nominal: null, qualifier: 'lte', casNumber: '7440-66-6', criticalRaw: false, conflictMineral: false },
  ],
  _compositionRef: DEMO_REF,
  tests: [],
  technologies: [],
  definedBy: [{ code: 'SAAB-PDS-2003', name: 'SAAB Product Data Sheet', standard: 'SAAB' }],
  materials: [],
  sellers: [{ name: 'SAAB AB', country: 'SE' }],
  updatedOn: 1648771200000, // 2022-04
  createdOn: 1041379200000, // 2003-01
  images: [],
  density: null,
  description: null,
};

// 9 states × 4 properties = 36 mechanical properties
const DEMO_MECH_PROPS = (() => {
  const src = DEMO_REF;
  const rt  = 'комнатная температура';
  const mkState = (name, form, ht, props) => ({ name, form, heatTreatment: ht, source: src, properties: props.map(p => ({ ...p, tempLabel: rt })) });
  return [
    mkState('Ленты; В отожженном состоянии; t = 0.05 – 2.0 mm',            'Ленты',  'В отожженном состоянии',    [
      { name: 'Предел текучести, Rp0.2',       value: 20,  qualifier: 'gte', unit: 'MPa', note: '' },
      { name: 'Предел прочности',              min: 55,    max: 85,          unit: 'MPa', note: '' },
      { name: 'Относительное удлинение, A',    value: 40,  qualifier: 'gte', unit: '%',   note: 'A5; A = 35% for A10' },
      { name: 'Твердость по Виккерсу (HV)',    min: 15,    max: 25,          unit: '',    note: '' },
    ]),
    mkState('Ленты; Упрочненое деформационно; t = 0.05 – 2.0 mm',           'Ленты',  'Упрочненое деформационно', [
      { name: 'Предел текучести, Rp0.2',       value: 60,  qualifier: 'gte', unit: 'MPa' },
      { name: 'Предел прочности',              min: 85,    max: 115,         unit: 'MPa' },
      { name: 'Относительное удлинение, A',    value: 4,   qualifier: 'gte', unit: '%'   },
      { name: 'Твердость по Виккерсу (HV)',    min: 30,    max: 38,          unit: ''    },
    ]),
    mkState('Ленты; Упрочненое деформационно; t = 0.3 – 2.0 mm',            'Ленты',  'Упрочненое деформационно', [
      { name: 'Предел текучести, Rp0.2',       value: 55,  qualifier: 'gte', unit: 'MPa' },
      { name: 'Предел прочности',              min: 80,    max: 110,         unit: 'MPa' },
      { name: 'Относительное удлинение, A',    value: 5,   qualifier: 'gte', unit: '%'   },
      { name: 'Твердость по Виккерсу (HV)',    min: 28,    max: 36,          unit: ''    },
    ]),
    mkState('Листы; В отожженном состоянии; t = 0.15 – 6.0 mm',             'Листы',  'В отожженном состоянии',   [
      { name: 'Предел текучести, Rp0.2',       value: 20,  qualifier: 'gte', unit: 'MPa' },
      { name: 'Предел прочности',              min: 55,    max: 85,          unit: 'MPa' },
      { name: 'Относительное удлинение, A',    value: 35,  qualifier: 'gte', unit: '%'   },
      { name: 'Твердость по Виккерсу (HV)',    min: 15,    max: 25,          unit: ''    },
    ]),
    mkState('Листы; Упрочненое деформационно; t = 0.15 – 3.0 mm',           'Листы',  'Упрочненое деформационно', [
      { name: 'Предел текучести, Rp0.2',       value: 60,  qualifier: 'gte', unit: 'MPa' },
      { name: 'Предел прочности',              min: 85,    max: 130,         unit: 'MPa' },
      { name: 'Относительное удлинение, A',    value: 4,   qualifier: 'gte', unit: '%'   },
      { name: 'Твердость по Виккерсу (HV)',    min: 30,    max: 40,          unit: ''    },
    ]),
    mkState('Листы; Упрочненое деформационно; t = 0.3 – 6.0 mm',            'Листы',  'Упрочненое деформационно', [
      { name: 'Предел текучести, Rp0.2',       value: 55,  qualifier: 'gte', unit: 'MPa' },
      { name: 'Предел прочности',              min: 80,    max: 120,         unit: 'MPa' },
      { name: 'Относительное удлинение, A',    value: 5,   qualifier: 'gte', unit: '%'   },
      { name: 'Твердость по Виккерсу (HV)',    min: 28,    max: 38,          unit: ''    },
    ]),
    mkState('Прутки круглого сечения; Упрочненое деформационно; t = 1.0 – 3.0 mm', 'Прутки', 'Упрочненое деформационно', [
      { name: 'Предел текучести, Rp0.2',       value: 55,  qualifier: 'gte', unit: 'MPa' },
      { name: 'Предел прочности',              min: 80,    max: 115,         unit: 'MPa' },
      { name: 'Относительное удлинение, A',    value: 4,   qualifier: 'gte', unit: '%'   },
      { name: 'Твердость по Виккерсу (HV)',    min: 28,    max: 36,          unit: ''    },
    ]),
    mkState('Трубы круглого сечения; В отожженном состоянии; t = 1.0 – 3.0 mm',    'Трубы',  'В отожженном состоянии',   [
      { name: 'Предел текучести, Rp0.2',       value: 20,  qualifier: 'gte', unit: 'MPa' },
      { name: 'Предел прочности',              min: 55,    max: 85,          unit: 'MPa' },
      { name: 'Относительное удлинение, A',    value: 30,  qualifier: 'gte', unit: '%'   },
      { name: 'Твердость по Виккерсу (HV)',    min: 15,    max: 25,          unit: ''    },
    ]),
    mkState('Трубы круглого сечения; Упрочненое деформационно; t = 1.0 – 3.0 mm',  'Трубы',  'Упрочненое деформационно', [
      { name: 'Предел текучести, Rp0.2',       value: 55,  qualifier: 'gte', unit: 'MPa' },
      { name: 'Предел прочности',              min: 80,    max: 115,         unit: 'MPa' },
      { name: 'Относительное удлинение, A',    value: 5,   qualifier: 'gte', unit: '%'   },
      { name: 'Твердость по Виккерсу (HV)',    min: 28,    max: 36,          unit: ''    },
    ]),
  ];
})();

const DEMO_PHYS_PROPS = [
  {
    name: 'Физические свойства',
    source: DEMO_REF,
    properties: [
      { name: 'Модуль упругости',        tempLabel: 'комнатная температура', min: 69, max: 79,  unit: 'GPa'    },
      { name: 'Плотность',               tempLabel: 'комнатная температура', min: 2.6, max: 2.9, unit: 'kg/dm³' },
      { name: 'Коэффициент Пуассона',    tempLabel: 'комнатная температура', value: 0.33,        unit: ''       },
    ],
  },
];

const DEMO_ANALOGS = [
  { id: 'da1',  title: 'EN AW-1080A',    country: 'EU', standard: 'EN 573-3'   },
  { id: 'da2',  title: 'AA 1080A',       country: 'USA', standard: 'ASTM B209' },
  { id: 'da3',  title: 'АД00',           country: 'RU', standard: 'ГОСТ 4784'  },
  { id: 'da4',  title: 'A1080',          country: 'JP', standard: 'JIS H4000'  },
  { id: 'da5',  title: 'L-3001',         country: 'GB', standard: 'BS 1470'    },
  { id: 'da6',  title: 'AlMin99,8',      country: 'DE', standard: 'DIN 1712'   },
  { id: 'da7',  title: 'A91080',         country: 'USA', standard: 'UNS'       },
  { id: 'da8',  title: 'EN AW-1080',     country: 'EU', standard: 'EN 573-3'   },
  { id: 'da9',  title: 'А99,8',          country: 'FR', standard: 'NF'         },
  { id: 'da10', title: 'АД0ОЧ',          country: 'RU', standard: 'ГОСТ 11069' },
  { id: 'da11', title: 'Al 99.8',        country: 'CH', standard: 'SN 185-40'  },
  { id: 'da12', title: 'P-1080',         country: 'IT', standard: 'UNI 9006'   },
  { id: 'da13', title: 'A-U4G1',         country: 'FR', standard: 'NF A50-411' },
];

// ─────────────────────────────────────────────────────────────────────
// STATE
// ─────────────────────────────────────────────────────────────────────
const state = {
  currentId:       null,
  currentMaterial: null,
  mechProps:       null,
  physProps:       null,
  analogs:         null,
  activeTab:       'mechanical',
  selectedItem:    null,
  filters: {
    tempChip:      null,
    heatTreatment: '',
    shape:         '',
    property:      '',
  },
};

// ─────────────────────────────────────────────────────────────────────
// API HELPER
// ─────────────────────────────────────────────────────────────────────
async function api(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const err = new Error(`HTTP ${res.status}`);
    err.status = res.status;
    err.path   = path;
    throw err;
  }
  return res.json();
}

// ─────────────────────────────────────────────────────────────────────
// UTILITIES
// ─────────────────────────────────────────────────────────────────────
function esc(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function highlight(text, query) {
  if (!query) return esc(text);
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return esc(text).replace(new RegExp(`(${escaped})`, 'gi'), '<mark>$1</mark>');
}

function formatValue({ min, max, value, qualifier } = {}) {
  if (qualifier === 'gte' || qualifier === 'GTE') return `≥ ${fmt(value)}`;
  if (qualifier === 'lte' || qualifier === 'LTE') return `≤ ${fmt(value)}`;
  if (min != null && max != null) return `${fmt(min)} – ${fmt(max)}`;
  if (value != null) return fmt(value);
  return '<span class="dash">—</span>';
}

function fmt(n) {
  if (n == null) return '—';
  if (typeof n === 'number') return n.toLocaleString('ru-RU');
  return String(n);
}

function fmtDate(ts) {
  if (!ts) return '—';
  return new Date(ts).toLocaleDateString('ru-RU', { year: 'numeric', month: '2-digit' });
}

function dash(val) {
  return val != null && val !== '' ? esc(val) : '<span class="dash">—</span>';
}

// ─────────────────────────────────────────────────────────────────────
// INIT
// ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', init);

async function init() {
  setupSearch();
  setupTabs();
  setupHistory();

  document.getElementById('btnDemo').addEventListener('click', loadDemoMaterial);

  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');

  if (id === 'demo') {
    loadDemoMaterial();
  } else if (id) {
    await loadMaterial(id);
  } else {
    await loadDefaultMaterial();
  }
}

// ─────────────────────────────────────────────────────────────────────
// SEARCH
// ─────────────────────────────────────────────────────────────────────
let searchTimer = null;

function setupSearch() {
  const input    = document.getElementById('materialSearch');
  const dropdown = document.getElementById('searchDropdown');
  const btnOpen  = document.getElementById('btnOpen');
  const wrap     = document.getElementById('searchWrap');

  input.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => performSearch(input.value.trim()), 300);
  });

  input.addEventListener('focus', () => {
    if (input.value.trim()) performSearch(input.value.trim());
    else performSearch('');
  });

  input.addEventListener('keydown', (e) => {
    const items = dropdown.querySelectorAll('.dd-item');
    const focused = dropdown.querySelector('.dd-item.focused');
    let idx = Array.from(items).indexOf(focused);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (idx < items.length - 1) {
        focused?.classList.remove('focused');
        items[idx + 1].classList.add('focused');
        items[idx + 1].scrollIntoView({ block: 'nearest' });
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (idx > 0) {
        focused?.classList.remove('focused');
        items[idx - 1].classList.add('focused');
        items[idx - 1].scrollIntoView({ block: 'nearest' });
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const active = focused || items[0];
      if (active) active.click();
    } else if (e.key === 'Escape') {
      dropdown.classList.add('hidden');
    }
  });

  document.addEventListener('click', (e) => {
    if (!wrap.contains(e.target)) dropdown.classList.add('hidden');
  });

  btnOpen.addEventListener('click', () => {
    if (state.selectedItem) navigateTo(state.selectedItem.id);
  });
}

async function performSearch(query) {
  const dropdown = document.getElementById('searchDropdown');
  dropdown.classList.remove('hidden');
  dropdown.innerHTML = '<div class="dd-loading">Поиск</div>';

  try {
    const filters = query
      ? [{ field: 'title', value: query, operation: 'CONTAINS' }]
      : [];

    const body = {
      exceptState: 'Archived',
      paginating: { pageSize: 30, page: 1, filters, sorting: [] },
      withAnalogs: false, withAttributes: false, withClasses: true,
      withDefinedBy: false, withElements: false, withMasterMaterials: false,
      withTargets: false, withTechnologies: false, withTests: false,
    };

    const res   = await api('/tmik/master-materials/paged', { method: 'POST', body: JSON.stringify(body) });
    const items = res.data || [];

    if (!items.length) {
      dropdown.innerHTML = '<div class="dd-empty">Ничего не найдено</div>';
      return;
    }

    dropdown.innerHTML = items.map(item => {
      const cls = item.classes?.[0]?.title ? esc(item.classes[0].title) : '';
      return `
        <div class="dd-item" data-id="${esc(item.id)}" data-title="${esc(item.title)}">
          <div style="flex:1;min-width:0;">
            <span class="dd-item-title">${highlight(item.title, query)}</span>
            ${item.code ? `<span class="dd-item-code"> ${esc(item.code)}</span>` : ''}
          </div>
          ${cls ? `<span class="dd-item-class">${cls}</span>` : ''}
        </div>
      `;
    }).join('');

    dropdown.querySelectorAll('.dd-item').forEach(el => {
      el.addEventListener('click', () => {
        const id    = el.dataset.id;
        const title = el.dataset.title;
        document.getElementById('materialSearch').value = title;
        state.selectedItem = { id, title };
        dropdown.classList.add('hidden');
        navigateTo(id);
      });
    });

  } catch (err) {
    dropdown.innerHTML = `<div class="dd-empty">Ошибка: ${esc(err.message)}</div>`;
  }
}

// ─────────────────────────────────────────────────────────────────────
// HISTORY / NAVIGATION
// ─────────────────────────────────────────────────────────────────────
function navigateTo(id) {
  if (id === state.currentId) return;
  const url = new URL(window.location.href);
  url.searchParams.set('id', id);
  history.pushState({ id }, '', url.toString());
  loadMaterial(id);
}

function setupHistory() {
  window.addEventListener('popstate', (e) => {
    const id = e.state?.id || new URLSearchParams(window.location.search).get('id');
    if (id === 'demo') loadDemoMaterial();
    else if (id)       loadMaterial(id);
    else               loadDefaultMaterial();
  });
}

// ─────────────────────────────────────────────────────────────────────
// TABS
// ─────────────────────────────────────────────────────────────────────
function setupTabs() {
  document.getElementById('tabsBar').addEventListener('click', (e) => {
    const btn = e.target.closest('.tab-btn');
    if (!btn) return;
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.activeTab = btn.dataset.tab;
    renderActiveTab();
  });
}

function renderActiveTab() {
  const el = document.getElementById('tabContent');
  switch (state.activeTab) {
    case 'mechanical':   renderMechanicalTab(el, state.mechProps, state.currentMaterial);  break;
    case 'physical':     renderPhysicalTab(el, state.physProps, state.currentMaterial);    break;
    case 'composition':  renderCompositionTab(el, state.currentMaterial);                  break;
    case 'tests':        renderTestsTab(el, state.currentMaterial);                        break;
    case 'products':     renderProductsTab(el, state.currentMaterial);                     break;
    case 'documents':    renderDocumentsTab(el, state.currentMaterial);                    break;
    case 'technologies': renderTechnologiesTab(el, state.currentMaterial);                 break;
    default: el.innerHTML = emptyState('Содержимое недоступно');
  }
}

// ─────────────────────────────────────────────────────────────────────
// PAGED HELPER — minimal flags only (multiple with* together → 500)
// ─────────────────────────────────────────────────────────────────────
function pagedMinimal(filters) {
  return api('/tmik/master-materials/paged', {
    method: 'POST',
    body: JSON.stringify({
      exceptState: 'Archived',
      paginating: { pageSize: 1, page: 1, filters, sorting: [] },
      withClasses: true,
      // All other with* flags deliberately omitted — combining them causes HTTP 500
    }),
  });
}

// ─────────────────────────────────────────────────────────────────────
// LOAD MATERIAL — entry points
// ─────────────────────────────────────────────────────────────────────
async function loadDefaultMaterial() {
  showMainSkeleton();
  try {
    // Search with minimal paged (withClasses only) — safe
    const res = await pagedMinimal([
      { field: 'title', value: DEFAULT_MATERIAL_TITLE, operation: 'CONTAINS' },
    ]);

    const basic = res.data?.[0];
    if (!basic) {
      // Show search UI so user can pick any material
      showSearchPrompt();
      return;
    }
    const url = new URL(window.location.href);
    url.searchParams.set('id', basic.id);
    history.replaceState({ id: basic.id }, '', url.toString());

    await loadMaterial(basic.id, basic);
  } catch (err) {
    showGlobalError(`Ошибка поиска материала: ${err.message}`, loadDefaultMaterial);
  }
}

// ─────────────────────────────────────────────────────────────────────
// LOAD DEMO — no API, uses hardcoded DEMO_* constants
// ─────────────────────────────────────────────────────────────────────
function loadDemoMaterial() {
  const url = new URL(window.location.href);
  if (url.searchParams.get('id') !== 'demo') {
    url.searchParams.set('id', 'demo');
    history.pushState({ id: 'demo' }, '', url.toString());
  }

  state.currentId       = 'demo-aluminium-4004';
  state.currentMaterial = DEMO_MATERIAL;
  state.mechProps       = DEMO_MECH_PROPS;
  state.physProps       = DEMO_PHYS_PROPS;
  state.analogs         = DEMO_ANALOGS;
  state.filters         = { tempChip: null, heatTreatment: '', shape: '', property: '' };
  state.activeTab       = 'mechanical';

  document.getElementById('materialSearch').value = DEMO_MATERIAL.title;

  // Reset active tab UI
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelector('.tab-btn[data-tab="mechanical"]')?.classList.add('active');

  renderBreadcrumbs(DEMO_MATERIAL);
  renderCardHeader(DEMO_MATERIAL, true); // true = show demo banner
  renderSidebar(DEMO_MATERIAL, DEMO_ANALOGS);
  renderActiveTab();
}

async function loadMaterial(id, basicHint) {
  if (!id) return;
  state.currentId = id;
  showMainSkeleton();

  try {
    // Step 1 — get classes/title via safe paged (if not already known)
    let basic = basicHint;
    if (!basic) {
      const res = await pagedMinimal([{ field: 'id', value: id, operation: 'EQUALS' }]);
      basic = res.data?.[0];
    }
    if (!basic) {
      showGlobalError('Материал не найден', () => loadMaterial(id));
      return;
    }

    // Step 2 — try GET for richer fields (owner, code, policy, density…)
    // These endpoints may return 404 for some ids — we silently fallback
    const fullData = await api(`/master-materials/${id}`)
      .catch(() => api(`/master-materials/master/${id}`))
      .catch(() => null);

    const material = fullData ? mergeObjects(basic, fullData) : basic;

    await processLoadedMaterial(material);
  } catch (err) {
    showGlobalError(`Ошибка загрузки: ${err.message}`, () => loadMaterial(id));
  }
}

function mergeObjects(base, override) {
  // Deep merge: override wins, but arrays from base are preserved if override is empty/null
  const result = { ...base };
  for (const [k, v] of Object.entries(override)) {
    if (v == null) continue;
    if (Array.isArray(v) && v.length === 0 && Array.isArray(base[k]) && base[k].length > 0) continue;
    result[k] = v;
  }
  return result;
}

async function processLoadedMaterial(material) {
  state.currentMaterial = material;
  state.currentId       = material.id;
  state.filters         = { tempChip: null, heatTreatment: '', shape: '', property: '' };

  document.getElementById('materialSearch').value = material.title || '';

  // Render what we have immediately
  renderBreadcrumbs(material);
  renderCardHeader(material);
  renderSidebarSkeleton();
  document.getElementById('tabContent').innerHTML =
    '<div class="sk-block" style="height:200px;border-radius:4px;"></div>';

  // Load all additional data in parallel — each endpoint is independent
  const [mechRes, physRes, analogsRes, elementsRes, testsRes, techsRes, docsRes] =
    await Promise.allSettled([
      fetchEndpoint(material.id, 'mechanical-properties'),
      fetchEndpoint(material.id, 'physical-properties'),
      fetchEndpoint(material.id, 'analogs', { method: 'POST', body: '{}' }),
      fetchEndpoint(material.id, 'elements'),
      fetchEndpoint(material.id, 'tests'),
      fetchEndpoint(material.id, 'technologies'),
      fetchEndpoint(material.id, 'defined-by'),
    ]);

  state.mechProps = mechRes.status === 'fulfilled' ? mechRes.value : null;
  state.physProps = physRes.status === 'fulfilled' ? physRes.value : null;
  state.analogs   = analogsRes.status === 'fulfilled' ? analogsRes.value : null;

  // Merge fetched arrays into material (override empty/null values)
  const enriched = { ...material };
  if (elementsRes.status === 'fulfilled' && elementsRes.value) {
    enriched.elements = normalizeArray(elementsRes.value);
  }
  if (testsRes.status === 'fulfilled' && testsRes.value) {
    enriched.tests = normalizeArray(testsRes.value);
  }
  if (techsRes.status === 'fulfilled' && techsRes.value) {
    enriched.technologies = normalizeArray(techsRes.value);
  }
  if (docsRes.status === 'fulfilled' && docsRes.value) {
    enriched.definedBy = normalizeArray(docsRes.value);
  }

  state.currentMaterial = enriched;

  renderSidebar(enriched, state.analogs);
  renderActiveTab();
}

// Try /master-materials/{id}/{endpoint} then /master/{id}/{endpoint}
function fetchEndpoint(id, endpoint, options) {
  return api(`/master-materials/${id}/${endpoint}`, options)
    .catch(() => api(`/master-materials/master/${id}/${endpoint}`, options));
}

function fetchMechProps(id) { return fetchEndpoint(id, 'mechanical-properties'); }
function fetchPhysProps(id)  { return fetchEndpoint(id, 'physical-properties'); }

// Unwrap {data:[...]} or [{...}] or null into an array
function normalizeArray(val) {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  if (Array.isArray(val.data)) return val.data;
  return [];
}

// ─────────────────────────────────────────────────────────────────────
// SEARCH PROMPT (shown when default material not found)
// ─────────────────────────────────────────────────────────────────────
function showSearchPrompt() {
  document.getElementById('breadcrumbs').innerHTML = '';
  document.getElementById('cardHeader').innerHTML = `
    <div style="padding:24px;text-align:center;color:var(--text-secondary);">
      <div style="font-size:32px;margin-bottom:12px;">🔍</div>
      <div style="font-size:15px;font-weight:600;color:var(--text-primary);margin-bottom:8px)">Материал не найден</div>
      <div style="font-size:13px;">Введите название материала в строке поиска выше</div>
    </div>`;
  document.getElementById('tabContent').innerHTML  = '';
  document.getElementById('sidebar').innerHTML     = '';
  // Focus search
  document.getElementById('materialSearch').focus();
}

// ─────────────────────────────────────────────────────────────────────
// RENDER: SKELETONS / GLOBAL ERROR
// ─────────────────────────────────────────────────────────────────────
function showMainSkeleton() {
  document.getElementById('breadcrumbs').innerHTML = '<div class="sk-line" style="width:320px;height:14px;"></div>';
  document.getElementById('cardHeader').innerHTML  = `
    <div class="sk-header-block">
      <div class="sk-line" style="width:220px;height:26px;margin-bottom:10px;"></div>
      <div class="sk-line" style="width:380px;height:14px;margin-bottom:8px;"></div>
      <div class="sk-line" style="width:260px;height:14px;"></div>
    </div>`;
  document.getElementById('tabContent').innerHTML  = '<div class="sk-block" style="height:200px;border-radius:4px;"></div>';
  renderSidebarSkeleton();
}

function renderSidebarSkeleton() {
  document.getElementById('sidebar').innerHTML = `
    <div class="sidebar-card">
      <div class="sidebar-card-header">Кратко о свойствах</div>
      <div class="sidebar-card-body">
        ${[100, 80, 90].map(w => `<div class="sk-line" style="width:${w}%;height:12px;margin-bottom:8px;"></div>`).join('')}
      </div>
    </div>
    <div class="sidebar-card">
      <div class="sidebar-card-header">Перекрёстные ссылки</div>
      <div class="sidebar-card-body"><div class="sk-line" style="width:60%;height:12px;"></div></div>
    </div>`;
}

function showGlobalError(msg, retryFn) {
  const html = `
    <div class="error-block">
      <div class="error-msg">${esc(msg)}</div>
      <button class="btn-retry" id="retryBtn">Повторить</button>
    </div>`;
  document.getElementById('cardHeader').innerHTML  = html;
  document.getElementById('tabContent').innerHTML  = '';
  document.getElementById('sidebar').innerHTML     = '';
  document.getElementById('breadcrumbs').innerHTML = '';
  document.getElementById('retryBtn')?.addEventListener('click', retryFn);
}

// ─────────────────────────────────────────────────────────────────────
// RENDER: BREADCRUMBS
// ─────────────────────────────────────────────────────────────────────
function renderBreadcrumbs(material) {
  const parts = [{ label: 'Главная', href: '/' }];

  const classes = material.classes || material.rootClasses || [];
  classes.forEach(cls => {
    if (cls?.title) parts.push({ label: cls.title });
  });
  parts.push({ label: material.title, current: true });

  const el = document.getElementById('breadcrumbs');
  el.innerHTML = parts.map((p, i) => {
    const sep = i > 0 ? '<span class="bc-sep">›</span>' : '';
    if (p.current) return `${sep}<span class="bc-current">${esc(p.label)}</span>`;
    if (p.href)    return `${sep}<a href="${esc(p.href)}">${esc(p.label)}</a>`;
    return `${sep}<span>${esc(p.label)}</span>`;
  }).join(' ');
}

// ─────────────────────────────────────────────────────────────────────
// RENDER: CARD HEADER
// ─────────────────────────────────────────────────────────────────────
function renderCardHeader(material, isDemo = false) {
  const badges = [];
  if (material.policy === 'Restricted') {
    badges.push('<span class="badge badge-proprietary">Proprietary</span>');
  }
  const state_ = (material.lifecycleState || '').toLowerCase();
  if (state_ === 'released') badges.push('<span class="badge badge-released">Released</span>');
  else if (state_ === 'draft') badges.push('<span class="badge badge-draft">Draft</span>');
  else if (state_ === 'archived') badges.push('<span class="badge badge-archived">Archived</span>');

  const owner = material.owner;
  const ownerName = owner
    ? [owner.firstName, owner.lastName].filter(Boolean).join(' ') || owner.username || ''
    : '';

  const classes = (material.classes || material.rootClasses || []);
  const groupPath = classes.map(c => esc(c.title)).join(' / ');

  const stdCountry = [material.country, material.standard].filter(Boolean).join(' • ');

  let imgHtml = '';
  if (material.images?.length) {
    const imgId = material.images[0];
    imgHtml = `<img class="card-header-img" src="${API_BASE}/image-service/api/${esc(imgId)}" alt="Фото материала" onerror="this.style.display='none'">`;
  }

  const el = document.getElementById('cardHeader');
  el.innerHTML = `
    <div class="card-header-inner">
      ${imgHtml}
      <div class="card-header-info">
        <div class="card-title-row">
          <h1 class="card-title">${esc(material.title)}${isDemo ? '<span class="demo-banner">DEMO</span>' : ''}</h1>
          <div class="card-badges">${badges.join('')}</div>
        </div>
        <div class="card-meta">
          ${stdCountry ? `<span class="card-meta-item"><span class="card-meta-label">Страна/Стандарт:</span> ${esc(stdCountry)}</span>` : ''}
          ${material.code ? `<span class="card-meta-item"><span class="card-meta-label">Код:</span> ${esc(material.code)}</span>` : ''}
          ${ownerName   ? `<span class="card-meta-item"><span class="card-meta-label">Владелец:</span> ${esc(ownerName)}</span>` : ''}
          ${groupPath   ? `<span class="card-meta-item"><span class="card-meta-label">Группа:</span> ${groupPath}</span>` : ''}
          ${material.description ? `<span class="card-meta-item" style="flex-basis:100%;margin-top:4px;">${esc(material.description)}</span>` : ''}
        </div>
      </div>
    </div>`;
}

// ─────────────────────────────────────────────────────────────────────
// RENDER: SIDEBAR
// ─────────────────────────────────────────────────────────────────────
function renderSidebar(material, analogs) {
  const el = document.getElementById('sidebar');

  // --- Quick props from attributes ---
  let quickPropsHtml = '';
  const attrs = material.attributes || [];

  // Extract common key properties
  const propMap = {};
  attrs.forEach(a => {
    const key = (a.name || a.attributeName || '').toLowerCase();
    if (key) propMap[key] = a;
  });

  const quickKeys = [
    { keys: ['yield strength', 'предел текучести', 'tensile yield', 'rp0.2'], label: 'Предел текучести' },
    { keys: ['tensile strength', 'предел прочности', 'uts', 'ultimate'], label: 'Прочность' },
    { keys: ['elongation', 'удлинение', 'относительное удлинение'], label: 'Удлинение' },
    { keys: ['density', 'плотность'], label: 'Плотность' },
    { keys: ['elastic modulus', "young's modulus", 'модуль упругости', 'модуль юнга'], label: 'Модуль упругости' },
  ];

  const found = [];
  quickKeys.forEach(qk => {
    for (const k of qk.keys) {
      for (const [atKey, a] of Object.entries(propMap)) {
        if (atKey.includes(k)) {
          found.push({ label: qk.label, val: formatValue(a), unit: esc(a.unit || '') });
          return;
        }
      }
    }
  });

  // Also show density from material root
  if (material.density != null && !found.find(f => f.label === 'Плотность')) {
    found.push({ label: 'Плотность', val: fmt(material.density), unit: 'г/см³' });
  }

  if (found.length) {
    quickPropsHtml = `<div class="qp-list">${
      found.map(f => `
        <div class="qp-item">
          <span class="qp-name">${esc(f.label)}</span>
          <span><span class="qp-val">${f.val}</span> <span class="qp-unit">${f.unit}</span></span>
        </div>`).join('')
    }</div>`;
  } else {
    quickPropsHtml = `<div class="text-muted" style="font-size:12px;">Данные загружаются из вкладок свойств</div>`;
  }

  // --- Analogs / Cross refs ---
  const analogList = Array.isArray(analogs) ? analogs : (analogs?.data || []);
  const analogCount = analogList.length || material.analogs?.length || 0;
  const officialCount = analogList.filter(a => a.type === 'official' || a.analogType === 'official').length;
  const otherCount    = Math.max(0, analogCount - officialCount);

  const crossrefsHtml = `
    <div class="crossref-counts">
      <span class="crossref-pill">[<strong>${analogCount}</strong>] Все</span>
      <span class="crossref-pill">[<strong>${officialCount}</strong>] Официальные</span>
      <span class="crossref-pill">[<strong>${otherCount}</strong>] Другое</span>
    </div>
    <button class="btn-crossref" onclick="alert('Таблицы аналогов: раздел в разработке')">Таблицы аналогов</button>`;

  // --- Tracker ---
  const updatedStr = material.updatedOn ? fmtDate(material.updatedOn) : '—';
  const createdStr = material.createdOn ? fmtDate(material.createdOn) : '—';
  const trackerHtml = `
    <div class="tracker-item"><strong>Обновлено:</strong> ${updatedStr}</div>
    <div class="tracker-item"><strong>Создано:</strong>   ${createdStr}</div>
    ${material.lifecycleState ? `<div class="tracker-item" style="margin-top:8px;"><strong>Состояние:</strong> ${esc(material.lifecycleState)}</div>` : ''}`;

  // --- Suppliers ---
  const sellers = material.sellers || [];
  let suppliersHtml = '';
  if (sellers.length) {
    suppliersHtml = `<div class="suppliers-list">${
      sellers.slice(0, 5).map(s => `
        <div class="supplier-item"><span>${esc(s.name || s.title || 'Поставщик')}</span><span>${esc(s.country || '')}</span></div>
      `).join('')
    }${sellers.length > 5 ? `<div class="text-muted" style="font-size:12px;margin-top:4px;">+${sellers.length - 5} ещё</div>` : ''}
    </div>`;
  } else {
    suppliersHtml = '<div class="text-muted" style="font-size:12px;">Нет данных</div>';
  }

  el.innerHTML = `
    <div class="sidebar-card">
      <div class="sidebar-card-header">Кратко о свойствах</div>
      <div class="sidebar-card-body">${quickPropsHtml}</div>
    </div>
    <div class="sidebar-card">
      <div class="sidebar-card-header">Перекрёстные ссылки</div>
      <div class="sidebar-card-body">${crossrefsHtml}</div>
    </div>
    <div class="sidebar-card">
      <div class="sidebar-card-header">Трекер</div>
      <div class="sidebar-card-body">${trackerHtml}</div>
    </div>
    <div class="sidebar-card">
      <div class="sidebar-card-header">Поставщики <span class="supplier-beta-tag">бета</span></div>
      <div class="sidebar-card-body">${suppliersHtml}</div>
    </div>`;
}

// ─────────────────────────────────────────────────────────────────────
// RENDER: MECHANICAL PROPERTIES TAB
// ─────────────────────────────────────────────────────────────────────
function renderMechanicalTab(el, props, material) {
  if (!props && !material?.attributes?.length) {
    el.innerHTML = `<div class="error-block">
      <div class="error-msg">Механические свойства недоступны для этого материала</div>
      <button class="btn-retry" onclick="retryMechProps()">Повторить</button>
    </div>`;
    window.retryMechProps = async () => {
      el.innerHTML = '<div class="sk-block" style="height:200px;border-radius:4px;"></div>';
      const res = await Promise.allSettled([fetchMechProps(state.currentId)]);
      state.mechProps = res[0].status === 'fulfilled' ? res[0].value : null;
      renderMechanicalTab(el, state.mechProps, state.currentMaterial);
    };
    return;
  }

  const rows = normalizeProps(props, material, 'mechanical');
  renderPropsTab(el, rows, 'mechanical');
}

// ─────────────────────────────────────────────────────────────────────
// RENDER: PHYSICAL PROPERTIES TAB
// ─────────────────────────────────────────────────────────────────────
function renderPhysicalTab(el, props, material) {
  if (!props && !material?.attributes?.length) {
    el.innerHTML = emptyState('Физические свойства недоступны для этого материала');
    return;
  }
  const rows = normalizeProps(props, material, 'physical');
  renderPropsTab(el, rows, 'physical');
}

// ─────────────────────────────────────────────────────────────────────
// NORMALIZE PROPS (handle multiple API response shapes)
// ─────────────────────────────────────────────────────────────────────
function normalizeProps(props, material, category) {
  // Attempt 1: array of property groups [{name, source, properties:[...]}]
  if (Array.isArray(props) && props.length && props[0]?.properties) {
    const rows = [];
    props.forEach(group => {
      rows.push({ isGroup: true, name: group.name || group.groupName || 'Свойства', source: group.source });
      (group.properties || []).forEach(p => rows.push({
        isGroup: false,
        // Inherit form/heatTreatment from group so filters work
        form:         p.form         || group.form,
        heatTreatment: p.heatTreatment || group.heatTreatment,
        ...p,
      }));
    });
    return rows;
  }

  // Attempt 2: flat array of properties
  if (Array.isArray(props) && props.length && (props[0]?.name || props[0]?.propertyName)) {
    const groups = {};
    props.forEach(p => {
      const g = p.groupName || p.group || 'Свойства';
      if (!groups[g]) groups[g] = [];
      groups[g].push(p);
    });
    const rows = [];
    Object.entries(groups).forEach(([g, items]) => {
      rows.push({ isGroup: true, name: g, source: items[0]?.source });
      items.forEach(p => rows.push({ isGroup: false, name: p.name || p.propertyName, ...p }));
    });
    return rows;
  }

  // Attempt 3: {data: [...]} shape
  if (props?.data && Array.isArray(props.data)) {
    return normalizeProps(props.data, material, category);
  }

  // Attempt 4: attributes from material object
  if (material?.attributes?.length) {
    const relevant = material.attributes.filter(a => {
      const cat = (a.category || '').toLowerCase();
      if (category === 'mechanical') return !cat || cat.includes('mech') || cat.includes('tensile') || cat.includes('strength');
      if (category === 'physical')   return cat.includes('phys') || cat.includes('thermal') || cat.includes('density');
      return true;
    });
    if (relevant.length) {
      const rows = [{ isGroup: true, name: 'Из атрибутов материала', source: '' }];
      relevant.forEach(a => rows.push({ isGroup: false, name: a.name || a.attributeName, ...a }));
      return rows;
    }
    // All attributes if no category match
    const rows = [{ isGroup: true, name: 'Атрибуты', source: '' }];
    material.attributes.forEach(a => rows.push({ isGroup: false, name: a.name || a.attributeName, ...a }));
    return rows;
  }

  return [];
}

// ─────────────────────────────────────────────────────────────────────
// RENDER PROPS TAB (shared for mech + phys)
// ─────────────────────────────────────────────────────────────────────
function renderPropsTab(el, allRows, tabKey) {
  if (!allRows.length) {
    el.innerHTML = emptyState('Данные свойств отсутствуют');
    return;
  }

  // Collect filter options
  const heatTreatments = [...new Set(allRows.filter(r => !r.isGroup && r.heatTreatment).map(r => r.heatTreatment))];
  const shapes         = [...new Set(allRows.filter(r => !r.isGroup && r.form).map(r => r.form))];
  const propNames      = [...new Set(allRows.filter(r => !r.isGroup && r.name).map(r => r.name))];

  const f = state.filters;

  function filterRows(rows) {
    return rows.filter(r => {
      if (r.isGroup) return true;
      if (f.tempChip != null) {
        const chip = TEMP_CHIPS[f.tempChip];
        const t = r.temperature ?? r.temp;
        if (t == null || t < chip.min || t > chip.max) return false;
      }
      if (f.heatTreatment && r.heatTreatment !== f.heatTreatment) return false;
      if (f.shape         && r.form !== f.shape)                   return false;
      if (f.property      && r.name !== f.property)                return false;
      return true;
    }).filter((r, i, arr) => {
      // Remove group rows with no following data rows
      if (!r.isGroup) return true;
      const next = arr[i + 1];
      return next && !next.isGroup;
    });
  }

  function rebuild() {
    const filtered = filterRows(allRows);
    tableEl.innerHTML = buildPropsTable(filtered);
  }

  el.innerHTML = `
    <div class="filters-bar" id="filtersBar_${tabKey}">
      <div class="filter-group">
        <span class="filter-label">Температура:</span>
        <div class="chips" id="tempChips_${tabKey}">
          ${TEMP_CHIPS.map((c, i) => `<button class="chip${f.tempChip === i ? ' active' : ''}" data-idx="${i}">${esc(c.label)}</button>`).join('')}
        </div>
      </div>
      ${heatTreatments.length ? `
        <div class="filter-group">
          <span class="filter-label">Термообработка:</span>
          <select class="filter-select" id="htSelect_${tabKey}">
            <option value="">Все</option>
            ${heatTreatments.map(h => `<option value="${esc(h)}" ${f.heatTreatment === h ? 'selected' : ''}>${esc(h)}</option>`).join('')}
          </select>
        </div>` : ''}
      ${shapes.length ? `
        <div class="filter-group">
          <span class="filter-label">Форма:</span>
          <select class="filter-select" id="shapeSelect_${tabKey}">
            <option value="">Все</option>
            ${shapes.map(s => `<option value="${esc(s)}" ${f.shape === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}
          </select>
        </div>` : ''}
      ${propNames.length > 3 ? `
        <div class="filter-group">
          <span class="filter-label">Свойство:</span>
          <select class="filter-select" id="propSelect_${tabKey}">
            <option value="">Все</option>
            ${propNames.map(p => `<option value="${esc(p)}" ${f.property === p ? 'selected' : ''}>${esc(p)}</option>`).join('')}
          </select>
        </div>` : ''}
    </div>
    <div class="table-wrap"><table class="props-table" id="propsTable_${tabKey}">${buildPropsTable(filterRows(allRows))}</table></div>`;

  const tableEl = document.getElementById(`propsTable_${tabKey}`);

  // Temp chips
  document.getElementById(`tempChips_${tabKey}`).querySelectorAll('.chip').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.idx, 10);
      if (f.tempChip === idx) { f.tempChip = null; btn.classList.remove('active'); }
      else {
        document.querySelectorAll(`#tempChips_${tabKey} .chip`).forEach(b => b.classList.remove('active'));
        f.tempChip = idx;
        btn.classList.add('active');
      }
      rebuild();
    });
  });

  const htSel = document.getElementById(`htSelect_${tabKey}`);
  htSel?.addEventListener('change', () => { f.heatTreatment = htSel.value; rebuild(); });

  const shapeSel = document.getElementById(`shapeSelect_${tabKey}`);
  shapeSel?.addEventListener('change', () => { f.shape = shapeSel.value; rebuild(); });

  const propSel = document.getElementById(`propSelect_${tabKey}`);
  propSel?.addEventListener('change', () => { f.property = propSel.value; rebuild(); });
}

function buildPropsTable(rows) {
  if (!rows.filter(r => !r.isGroup).length) {
    return `<tr><td colspan="5" style="padding:20px;text-align:center;color:var(--text-secondary);">Нет данных по выбранным фильтрам</td></tr>`;
  }
  const header = `
    <thead><tr>
      <th>Свойство</th><th>T (°C)</th><th>Значение</th><th>Ед.изм.</th><th>Примечание</th>
    </tr></thead>`;

  const body = rows.map(r => {
    if (r.isGroup) {
      return `<tr class="group-row"><td colspan="5">${esc(r.name)}${r.source ? `<span class="group-src">— ${esc(r.source)}</span>` : ''}</td></tr>`;
    }
    const temp    = r.temperature ?? r.temp;
    const tempCell = r.tempLabel
      ? `<span class="temp-label-text">${esc(r.tempLabel)}</span>`
      : (temp != null ? fmt(temp) : '<span class="dash">—</span>');
    const name    = r.name || r.propertyName || r.attributeName || '—';
    const valStr  = formatValue(r);
    const unit    = r.unit || r.unitCode || '';
    const note    = r.note || r.description || '';
    return `<tr class="data-row">
      <td>${esc(name)}</td>
      <td class="temp-cell">${tempCell}</td>
      <td class="val-cell">${valStr}</td>
      <td class="unit-cell">${esc(unit)}</td>
      <td class="note-cell">${esc(note)}</td>
    </tr>`;
  }).join('');

  return `${header}<tbody>${body}</tbody>`;
}

// ─────────────────────────────────────────────────────────────────────
// RENDER: COMPOSITION TAB
// ─────────────────────────────────────────────────────────────────────
function renderCompositionTab(el, material) {
  const elements = material?.elements || [];
  if (!elements.length) {
    el.innerHTML = emptyState('Данные о составе отсутствуют');
    return;
  }

  const hasCAS = elements.some(e => e.casNumber != null);

  // Find base element
  let base = elements.find(e => e.base);
  if (!base) {
    base = elements.reduce((mx, e) => (e.nominal ?? e.value ?? e.min ?? 0) > (mx?.nominal ?? mx?.value ?? mx?.min ?? 0) ? e : mx, null);
  }

  const ref = material._compositionRef || '';

  if (hasCAS) {
    // Extended view with CAS / critical raw / conflict minerals columns
    el.innerHTML = `
      ${ref ? `<div class="comp-ref-bar"><span class="comp-ref-label">Ссылка</span> ${esc(ref)}</div>` : ''}
      <div class="table-wrap">
        <table class="composition-table comp-extended">
          <thead>
            <tr>
              <th>Критерий</th>
              <th>Значение</th>
              <th>Ед.</th>
              <th>Номер CAS</th>
              <th>Критическое сырьё</th>
              <th>Конфликтные минералы</th>
            </tr>
          </thead>
          <tbody>
            ${elements.map(e => {
              const sym     = esc(e.element || e.symbol || e.name || '');
              const valStr  = formatValue(e);
              const critical = e.criticalRaw    ? '<span class="flag-yes">Да</span>'              : '<span class="dash">—</span>';
              const conflict = e.conflictMineral ? '<span class="flag-conflict">Указано в перечне</span>' : '<span class="dash">—</span>';
              return `<tr${e.base ? ' class="base-row"' : ''}>
                <td><strong>${sym}</strong></td>
                <td class="val-cell">${valStr}</td>
                <td class="unit-cell">%</td>
                <td class="text-muted">${e.casNumber ? esc(e.casNumber) : '<span class="dash">—</span>'}</td>
                <td>${critical}</td>
                <td>${conflict}</td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
      ${base ? `<div class="comp-base-note mt8">Основа: <strong>${esc(base.element || base.symbol || base.name)}</strong></div>` : ''}`;
    return;
  }

  // Standard min/max/nominal view
  const rows = elements
    .filter(e => !e.base)
    .sort((a, b) => (b.nominal ?? b.max ?? 0) - (a.nominal ?? a.max ?? 0));

  el.innerHTML = `
    <div class="table-wrap">
      <table class="composition-table">
        <thead>
          <tr><th>Элемент</th><th>Мин. %</th><th>Макс. %</th><th>Ном. %</th></tr>
        </thead>
        <tbody>
          ${rows.map(e => `
            <tr>
              <td><strong>${esc(e.element || e.symbol || e.name)}</strong></td>
              <td>${e.min     != null ? fmt(e.min)     : '<span class="dash">—</span>'}</td>
              <td>${e.max     != null ? fmt(e.max)     : '<span class="dash">—</span>'}</td>
              <td>${e.nominal != null ? fmt(e.nominal) : '<span class="dash">—</span>'}</td>
            </tr>`).join('')}
          ${base ? `
            <tr class="base-row" style="border-top:2px solid var(--border);">
              <td><strong>${esc(base.element || base.symbol || base.name)}</strong></td>
              <td colspan="3" style="color:var(--text-secondary);font-size:12px;">Основа</td>
            </tr>` : ''}
        </tbody>
      </table>
    </div>
    ${base ? `<div class="comp-base-note">Основа: <strong>${esc(base.element || base.symbol || base.name)}</strong></div>` : ''}`;
}

// ─────────────────────────────────────────────────────────────────────
// RENDER: TESTS TAB
// ─────────────────────────────────────────────────────────────────────
function renderTestsTab(el, material) {
  const tests = material?.tests || [];
  if (!tests.length) {
    el.innerHTML = emptyState('Данные об испытаниях отсутствуют');
    return;
  }

  const rows = tests.map(t => `
    <tr>
      <td>${dash(t.name || t.title)}</td>
      <td>${dash(t.type || t.testType)}</td>
      <td>${t.date || t.createdOn ? fmtDate(t.date || t.createdOn) : '<span class="dash">—</span>'}</td>
      <td>${t.status ? `<span class="status-pill status-${(t.status || '').toLowerCase()}">${esc(t.status)}</span>` : '<span class="dash">—</span>'}</td>
    </tr>`).join('');

  el.innerHTML = `
    <div class="table-wrap">
      <table class="data-table">
        <thead><tr><th>Название</th><th>Тип</th><th>Дата</th><th>Статус</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

// ─────────────────────────────────────────────────────────────────────
// RENDER: PRODUCTS TAB (from material.materials[])
// ─────────────────────────────────────────────────────────────────────
function renderProductsTab(el, material) {
  const mats = material?.materials || material?.relatedMaterials || [];
  if (!mats.length) {
    el.innerHTML = emptyState('Связанные продукты/материалы отсутствуют');
    return;
  }

  const rows = mats.map(m => `
    <tr>
      <td>${dash(m.title)}</td>
      <td>${dash(m.type)}</td>
      <td>${dash(m.code)}</td>
      <td>${m.lifecycleState ? `<span class="status-pill status-${(m.lifecycleState || '').toLowerCase()}">${esc(m.lifecycleState)}</span>` : '<span class="dash">—</span>'}</td>
    </tr>`).join('');

  el.innerHTML = `
    <div class="table-wrap">
      <table class="data-table">
        <thead><tr><th>Название</th><th>Тип</th><th>Код</th><th>Состояние</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

// ─────────────────────────────────────────────────────────────────────
// RENDER: DOCUMENTS TAB (from material.definedBy[])
// ─────────────────────────────────────────────────────────────────────
function renderDocumentsTab(el, material) {
  const docs = material?.definedBy || [];
  if (!docs.length) {
    el.innerHTML = emptyState('Нормативные документы отсутствуют');
    return;
  }

  const rows = docs.map(d => `
    <tr>
      <td>${dash(d.code || d.number)}</td>
      <td>${dash(d.name || d.title)}</td>
      <td>${dash(d.standard || d.standardCode || d.type)}</td>
    </tr>`).join('');

  el.innerHTML = `
    <div class="table-wrap">
      <table class="data-table">
        <thead><tr><th>Код</th><th>Название</th><th>Стандарт</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

// ─────────────────────────────────────────────────────────────────────
// RENDER: TECHNOLOGIES TAB
// ─────────────────────────────────────────────────────────────────────
function renderTechnologiesTab(el, material) {
  const techs = material?.technologies || [];
  if (!techs.length) {
    el.innerHTML = emptyState('Технологии не указаны');
    return;
  }

  const rows = techs.map(t => `
    <tr>
      <td>${dash(t.name || t.title)}</td>
      <td>${dash(t.type || t.technologyType)}</td>
      <td>${dash(t.description)}</td>
    </tr>`).join('');

  el.innerHTML = `
    <div class="table-wrap">
      <table class="data-table">
        <thead><tr><th>Технология</th><th>Тип</th><th>Описание</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

// ─────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────
function emptyState(msg) {
  return `
    <div class="empty-state">
      <div class="empty-state-icon">📋</div>
      <div class="empty-state-text">${esc(msg)}</div>
    </div>`;
}

'use strict';

const BASE_URL = 'https://tmik.dev.igatec.com/api';

/* ─── Переключить на true, если API недоступен ───────────────────────────── */
const USE_MOCK = false;

/* ═══════════════════════════════════════════════════════════════════════════
   MOCK-данные
══════════════════════════════════════════════════════════════════════════════ */
const MOCK_MATERIALS = [
  { id: 'mat-001', name: 'Сталь 12Х18Н10Т', code: '12Х18Н10Т',
    country: 'Россия', standardName: 'ГОСТ 5632', groupName: 'Нержавеющие стали',
    status: 'Released', updatedOn: 1704067200000, masterMaterialId: 'mm-001',
    analogsCount: 13 },
  { id: 'mat-002', name: 'Алюминиевый сплав АМг6', code: 'АМг6',
    country: 'Россия', standardName: 'ГОСТ 4784', groupName: 'Алюминиевые сплавы',
    status: 'Released', updatedOn: 1706745600000, masterMaterialId: 'mm-002',
    analogsCount: 5 },
  { id: 'mat-003', name: 'Медный сплав МН19', code: 'МН19',
    country: 'Россия', standardName: 'ГОСТ 492', groupName: 'Медные сплавы',
    status: 'Draft', updatedOn: 1700000000000, masterMaterialId: 'mm-003',
    analogsCount: 2 },
  { id: 'mat-004', name: 'Титановый сплав ВТ6', code: 'ВТ6',
    country: 'Россия', standardName: 'ГОСТ 19807', groupName: 'Титановые сплавы',
    status: 'Released', updatedOn: 1709251200000, masterMaterialId: 'mm-004',
    analogsCount: 8 },
  { id: 'mat-005', name: 'Сталь 45', code: '45',
    country: 'Россия', standardName: 'ГОСТ 1050', groupName: 'Конструкционные стали',
    status: 'Released', updatedOn: 1698796800000, masterMaterialId: 'mm-005',
    analogsCount: 21 },
];

const MOCK_MATERIAL_DETAIL = {
  id: 'mat-001', name: 'Сталь 12Х18Н10Т', code: '12Х18Н10Т',
  status: 'Released', country: 'Россия', standardName: 'ГОСТ 5632',
  ownerName: 'ИГатеком Р&Д', masterMaterialId: 'mm-001',
  updatedOn: 1704067200000, analogsCount: 13,
  groups: [{ name: 'Металлы' }, { name: 'Нержавеющие стали' }, { name: '12Х18Н10Т' }],
};

const MOCK_ELEMENTS = {
  elements: [
    { symbol: 'C',  nameRu: 'Углерод',   min: null, max: 0.12,  nominal: null },
    { symbol: 'Si', nameRu: 'Кремний',   min: null, max: 0.80,  nominal: null },
    { symbol: 'Mn', nameRu: 'Марганец',  min: null, max: 2.00,  nominal: null },
    { symbol: 'Cr', nameRu: 'Хром',      min: 17.0, max: 19.0,  nominal: 18.0 },
    { symbol: 'Ni', nameRu: 'Никель',    min: 9.0,  max: 11.0,  nominal: 10.0 },
    { symbol: 'Ti', nameRu: 'Титан',     min: 0.4,  max: 1.0,   nominal: null },
    { symbol: 'S',  nameRu: 'Сера',      min: null, max: 0.020, nominal: null },
    { symbol: 'P',  nameRu: 'Фосфор',    min: null, max: 0.035, nominal: null },
  ],
};

const MOCK_MECH_PROPS = [
  { propertyName: 'Предел прочности', propertyCode: 'Rm',
    valueMin: 540, valueMax: 740, unit: 'МПа',
    temperature: 20, heatTreatmentState: 'Отожжённое', productForm: 'Лист' },
  { propertyName: 'Предел текучести', propertyCode: 'Rp0.2',
    valueMin: 200, valueMax: null, unit: 'МПа',
    temperature: 20, heatTreatmentState: 'Отожжённое', productForm: 'Лист' },
  { propertyName: 'Относительное удлинение', propertyCode: 'A',
    valueMin: 40, valueMax: null, unit: '%',
    temperature: 20, heatTreatmentState: 'Отожжённое', productForm: 'Лист' },
  { propertyName: 'Предел прочности', propertyCode: 'Rm',
    valueMin: 490, valueMax: 690, unit: 'МПа',
    temperature: 200, heatTreatmentState: 'Отожжённое', productForm: 'Лист' },
  { propertyName: 'Предел текучести', propertyCode: 'Rp0.2',
    valueMin: 160, valueMax: null, unit: 'МПа',
    temperature: 200, heatTreatmentState: 'Отожжённое', productForm: 'Лист' },
  { propertyName: 'Предел прочности', propertyCode: 'Rm',
    valueMin: 550, valueMax: 750, unit: 'МПа',
    temperature: 20, heatTreatmentState: 'Закалка', productForm: 'Труба' },
  { propertyName: 'Предел текучести', propertyCode: 'Rp0.2',
    valueMin: 210, valueMax: null, unit: 'МПа',
    temperature: 20, heatTreatmentState: 'Закалка', productForm: 'Труба' },
];

const MOCK_GROUPS = [
  { id: 'g1', name: 'Нержавеющие стали' },
  { id: 'g2', name: 'Алюминиевые сплавы' },
  { id: 'g3', name: 'Медные сплавы' },
  { id: 'g4', name: 'Титановые сплавы' },
  { id: 'g5', name: 'Конструкционные стали' },
];

/* ═══════════════════════════════════════════════════════════════════════════
   Базовый fetch
══════════════════════════════════════════════════════════════════════════════ */
async function apiFetch(path, options = {}) {
  const url = BASE_URL + path;
  const resp = await fetch(url, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (resp.status === 401) {
    const e = new Error('UNAUTHORIZED'); e.code = 'UNAUTHORIZED'; throw e;
  }
  if (resp.status === 404) {
    const e = new Error('NOT_FOUND'); e.code = 'NOT_FOUND'; throw e;
  }
  if (resp.status === 405) {
    const e = new Error('METHOD_NOT_ALLOWED'); e.code = 'HTTP_405'; throw e;
  }
  if (!resp.ok) {
    const e = new Error(`HTTP_${resp.status}`); e.code = `HTTP_${resp.status}`; throw e;
  }

  const text = await resp.text();
  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch {
    console.error('Failed to parse JSON from', path, text.slice(0, 200));
    throw new Error('PARSE_ERROR');
  }
}

function apiGet(path) {
  return apiFetch(path, { method: 'GET' });
}

function apiPost(path, body) {
  return apiFetch(path, { method: 'POST', body: JSON.stringify(body) });
}

/* ═══════════════════════════════════════════════════════════════════════════
   API-методы
══════════════════════════════════════════════════════════════════════════════ */

/** Поиск материалов (POST /materials/paged) */
async function searchMaterials(params) {
  if (USE_MOCK) {
    const text = (params.searchText || '').toLowerCase();
    const items = text
      ? MOCK_MATERIALS.filter(m =>
          m.name.toLowerCase().includes(text) || m.code.toLowerCase().includes(text))
      : MOCK_MATERIALS;
    return { items, total: items.length };
  }
  const data = await apiPost('/materials/paged', params);
  // Логируем структуру первого элемента для отладки маппинга
  if (Array.isArray(data) && data.length > 0) {
    console.log('[TMiK] material fields:', Object.keys(data[0]));
    return { items: data, total: data.length };
  }
  if (data && Array.isArray(data.items)) {
    if (data.items.length > 0) console.log('[TMiK] material fields:', Object.keys(data.items[0]));
    return data;
  }
  if (data && Array.isArray(data.data)) {
    return { items: data.data, total: data.total ?? data.data.length };
  }
  return { items: [], total: 0 };
}

/** Группы материалов */
async function getMaterialGroups() {
  if (USE_MOCK) return MOCK_GROUPS;
  try { return await apiGet('/material-groups'); }
  catch { return await apiGet('/material-categories'); }
}

/** Один материал */
async function getMaterial(id) {
  if (USE_MOCK) return MOCK_MATERIAL_DETAIL;
  return apiGet(`/materials/${id}?parameters[includeGroups]=true&parameters[includeOwner]=true`);
}

/** Химический состав */
async function getMaterialElements(materialId, masterMaterialId) {
  if (USE_MOCK) return MOCK_ELEMENTS;
  try {
    return await apiGet(`/materials/${materialId}/elements`);
  } catch (e) {
    if ((e.code === 'HTTP_405' || e.code === 'NOT_FOUND') && masterMaterialId) {
      return apiGet(`/master-materials/${masterMaterialId}/elements`);
    }
    throw e;
  }
}

/** Механические свойства */
async function getMechanicalProperties(masterMaterialId, materialId) {
  if (USE_MOCK) return MOCK_MECH_PROPS;
  try {
    return await apiGet(`/master-materials/${masterMaterialId}/mechanical-properties`);
  } catch (e) {
    if (e.code === 'NOT_FOUND' && materialId) {
      // Fallback через versions/search-full-data
      return apiPost(
        `/tmik-objects/versions/search-full-data?parameters[materialId]=${materialId}&parameters[propertyType]=MECHANICAL`,
        []
      );
    }
    throw e;
  }
}

/** Физические свойства */
async function getPhysicalProperties(masterMaterialId, materialId) {
  if (USE_MOCK) return [];
  try {
    return await apiGet(`/master-materials/${masterMaterialId}/physical-properties`);
  } catch (e) {
    if (e.code === 'NOT_FOUND' && materialId) {
      return apiPost(
        `/tmik-objects/versions/search-full-data?parameters[materialId]=${materialId}&parameters[propertyType]=PHYSICAL`,
        []
      );
    }
    throw e;
  }
}

/** Испытания */
function getMaterialTests(materialId) {
  if (USE_MOCK) return Promise.resolve([]);
  return apiGet(`/materials/${materialId}/tests`);
}

/** Продукты */
function getMaterialProducts(materialId) {
  if (USE_MOCK) return Promise.resolve([]);
  return apiGet(`/materials/${materialId}/products?parameters[page]=1&parameters[pageSize]=50`);
}

/** Нормативные документы */
function getMaterialDocuments(materialId) {
  if (USE_MOCK) return Promise.resolve([]);
  return apiGet(`/materials/${materialId}/defined-by`);
}

/** Технологии */
function getMasterMaterialTechnologies(masterMaterialId) {
  if (USE_MOCK) return Promise.resolve([]);
  return apiGet(`/master-materials/${masterMaterialId}/technologies`);
}

/** Переводы */
async function getTranslations() {
  if (USE_MOCK) return {};
  try { return await apiGet('/translations'); }
  catch { return {}; }
}

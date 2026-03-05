'use strict';

/* ─── Форматирование даты ─────────────────────────────────────────────────── */
function formatDate(ms) {
  if (!ms) return '—';
  return new Date(ms).toLocaleDateString('ru-RU', {
    day: 'numeric', month: 'long', year: 'numeric'
  });
}

function formatDateShort(ms) {
  if (!ms) return '—';
  return new Date(ms).toLocaleDateString('ru-RU');
}

/* ─── Форматирование числового значения свойства ────────────────────────── */
function formatPropertyValue(min, max, unit) {
  const fmt = v => (v != null ? Number(v).toLocaleString('ru-RU') : null);
  const u = unit ? ' ' + unit : '';
  if (min != null && max != null && Number(min) !== Number(max))
    return `${fmt(min)} – ${fmt(max)}${u}`;
  if (min != null && max == null)
    return `≥ ${fmt(min)}${u}`;
  if (min == null && max != null)
    return `≤ ${fmt(max)}${u}`;
  if (min != null && Number(min) === Number(max))
    return `${fmt(min)}${u}`;
  return '—';
}

/* ─── Бейдж статуса ──────────────────────────────────────────────────────── */
function statusBadge(status) {
  const map = {
    'Released': ['ok',     'Выпущен'],
    'Draft':    ['orange', 'Черновик'],
    'Archived': ['muted',  'Архив'],
  };
  const [cls, label] = map[status] || ['muted', status || '?'];
  return `<span class="badge badge--${cls}">${label}</span>`;
}

/* ─── Хлебные крошки группы ──────────────────────────────────────────────── */
function renderGroupPath(groups) {
  if (!Array.isArray(groups) || !groups.length) return '—';
  return groups
    .map(g => `<span class="crumb">${escHtml(g.name || String(g))}</span>`)
    .join('<span class="crumb-sep">/</span>');
}

/* ─── Debounce ───────────────────────────────────────────────────────────── */
function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

/* ─── Escape HTML ────────────────────────────────────────────────────────── */
function escHtml(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* ─── Скелетон-загрузка ──────────────────────────────────────────────────── */
function skeletonTable(rows = 6, cols = 4) {
  let html = '<div class="skeleton-wrap">';
  for (let r = 0; r < rows; r++) {
    html += '<div class="skeleton-row">';
    for (let c = 0; c < cols; c++) {
      const w = 40 + ((r * 13 + c * 17) % 45);
      html += `<div class="skeleton-cell" style="width:${w}%"></div>`;
    }
    html += '</div>';
  }
  html += '</div>';
  return html;
}

/* ─── Пустое состояние ───────────────────────────────────────────────────── */
function emptyState(message = 'Нет данных для отображения') {
  return `<div class="empty-state">
    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
      <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
    </svg>
    <p>${escHtml(message)}</p>
  </div>`;
}

/* ─── Состояние ошибки ───────────────────────────────────────────────────── */
function errorState(message, onRetry) {
  const id = 'retry-' + Math.random().toString(36).slice(2);
  if (onRetry) {
    requestAnimationFrame(() => {
      const btn = document.getElementById(id);
      if (btn) btn.addEventListener('click', onRetry);
    });
  }
  return `<div class="error-state">
    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
      <circle cx="12" cy="12" r="10"/>
      <line x1="12" y1="8" x2="12" y2="12"/>
      <line x1="12" y1="16" x2="12.01" y2="16"/>
    </svg>
    <p>${escHtml(message)}</p>
    ${onRetry ? `<button id="${id}" class="btn btn--sm btn--retry">Повторить</button>` : ''}
  </div>`;
}

/* ─── Уникальные значения из массива объектов ────────────────────────────── */
function uniqueValues(arr, key) {
  const seen = new Set();
  const result = [];
  for (const item of arr) {
    const v = item[key];
    if (v != null && v !== '' && !seen.has(v)) {
      seen.add(v);
      result.push(v);
    }
  }
  return result.sort((a, b) => String(a).localeCompare(String(b), 'ru'));
}

/* ─── Безопасное получение вложенного поля ───────────────────────────────── */
function getField(obj, ...keys) {
  for (const key of keys) {
    if (obj == null) return undefined;
    // поддержка точечной нотации "a.b"
    const parts = key.split('.');
    let v = obj;
    for (const p of parts) { v = v?.[p]; }
    if (v != null) return v;
  }
  return undefined;
}

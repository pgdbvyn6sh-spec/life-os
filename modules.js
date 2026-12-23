/* ============================================================================
 * Life OS — modules.js (Refactored Layout Engine v7.2.0-layout)
 * Deep layout restructuring for:
 *   1. Cards (Gallery / Masonry / Compact / Media-first)
 *   2. Tables (Sticky first column, Zebra rows, Density, Inline controls)
 *   3. Boards (Kanban lanes, WIP counters, Quick-add, Scrollable columns)
 *   4. Calendar (Month grid, Today highlight, Event chips, Overflow popover)
 *   5. Charts (Responsive SVG/Canvas wrappers, KPI cards, Semantic palette)
 * ============================================================================ */

(function (global) {
  'use strict';

  const DEFAULT_TOKENS = {
    bg: '#f6f1e9',
    surface: '#fffdf9',
    surfaceAlt: '#f4ece0',
    ink: '#3b2f2a',
    muted: '#7d6c5d',
    accent: '#8b6b4e',
    accentDark: '#6f523a',
    line: '#e2d6c3',
    radius: 10,
    density: 'normal', // 'compact' | 'normal' | 'spacious'
  };

  const SEMANTIC = {
    done: { bg: '#dce8d7', fg: '#345638' },
    active: { bg: '#d8e4ef', fg: '#2d4a63' },
    pause: { bg: '#f2e7bd', fg: '#67511b' },
    urgent: { bg: '#f2e8dc', fg: '#6f523a' }, // Brown/Espresso rule
  };

  function esc(val) {
    if (val === null || val === undefined) return '';
    return String(val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
  }

  function ensureStyleInjected(tokens) {
    if (typeof document === 'undefined') return;
    const id = 'lifeos-modules-layout-v72';
    let style = document.getElementById(id);
    if (!style) {
      style = document.createElement('style');
      style.id = id;
      document.head.appendChild(style);
    }
    const t = Object.assign({}, DEFAULT_TOKENS, tokens || {});
    const padMap = { compact: '6px 10px', normal: '10px 14px', spacious: '14px 18px' };
    const rowPad = padMap[t.density] || padMap.normal;

    style.textContent = `
      .los-view-shell {
        --los-bg: ${t.bg};
        --los-surface: ${t.surface};
        --los-surface-alt: ${t.surfaceAlt};
        --los-ink: ${t.ink};
        --los-muted: ${t.muted};
        --los-accent: ${t.accent};
        --los-accent-dark: ${t.accentDark};
        --los-line: ${t.line};
        --los-radius: ${Number(t.radius) || 10}px;
        color: var(--los-ink);
        font-family: inherit;
        width: 100%;
      }
      .los-toolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-bottom: 12px;
        padding: 8px 12px;
        background: var(--los-surface-alt);
        border: 1px solid var(--los-line);
        border-radius: var(--los-radius);
      }
      .los-toolbar-meta { font-size: 12px; color: var(--los-muted); display: flex; gap: 8px; align-items: center; }
      .los-btn {
        appearance: none;
        border: 1px solid var(--los-line);
        background: var(--los-surface);
        color: var(--los-ink);
        border-radius: calc(var(--los-radius) - 2px);
        padding: 5px 10px;
        font-size: 12px;
        cursor: pointer;
      }
      .los-btn:hover { border-color: var(--los-accent); }
      .los-btn--primary { background: var(--los-accent); color: #fffdf9; border-color: var(--los-accent-dark); }

      /* Cards */
      .los-cards-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
        gap: 14px;
      }
      .los-cards-grid--masonry {
        display: block;
        column-count: 3;
        column-gap: 14px;
      }
      @media (max-width: 900px) { .los-cards-grid--masonry { column-count: 2; } }
      @media (max-width: 560px) { .los-cards-grid--masonry { column-count: 1; } }
      .los-card {
        background: var(--los-surface);
        border: 1px solid var(--los-line);
        border-radius: var(--los-radius);
        overflow: hidden;
        display: flex;
        flex-direction: column;
        break-inside: avoid;
        margin-bottom: 14px;
        transition: border-color 0.15s ease, transform 0.15s ease;
      }
      .los-card:hover { border-color: var(--los-accent); transform: translateY(-1px); }
      .los-card-media {
        width: 100%;
        aspect-ratio: 16 / 10;
        object-fit: cover;
        background: var(--los-surface-alt);
        display: block;
      }
      .los-card-body { padding: 12px 14px; display: flex; flex-direction: column; gap: 8px; flex: 1; }
      .los-card-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
      .los-card-title { font-weight: 600; font-size: 14px; line-height: 1.35; margin: 0; }
      .los-card-props { display: flex; flex-wrap: wrap; gap: 6px; font-size: 12px; color: var(--los-muted); }
      .los-chip {
        display: inline-flex; align-items: center; gap: 4px;
        padding: 2px 8px; border-radius: 999px;
        background: var(--los-surface-alt); border: 1px solid var(--los-line); font-size: 11px;
      }

      /* Tables */
      .los-table-wrap {
        width: 100%;
        overflow-x: auto;
        border: 1px solid var(--los-line);
        border-radius: var(--los-radius);
        background: var(--los-surface);
      }
      .los-table { width: 100%; border-collapse: separate; border-spacing: 0; font-size: 13px; }
      .los-table th, .los-table td {
        padding: ${rowPad};
        border-bottom: 1px solid var(--los-line);
        text-align: left;
        vertical-align: middle;
        white-space: nowrap;
      }
      .los-table thead th {
        position: sticky; top: 0; z-index: 2;
        background: var(--los-surface-alt); font-weight: 600; color: var(--los-accent-dark);
      }
      .los-table tbody tr:nth-child(even) td { background: rgba(244, 236, 224, 0.35); }
      .los-table tbody tr:hover td { background: var(--los-surface-alt); }
      .los-sticky-col {
        position: sticky; left: 0; z-index: 1;
        background: var(--los-surface);
        box-shadow: 2px 0 0 var(--los-line);
      }
      .los-table thead .los-sticky-col { z-index: 3; background: var(--los-surface-alt); }

      /* Boards */
      .los-board {
        display: grid;
        grid-auto-flow: column;
        grid-auto-columns: minmax(270px, 1fr);
        gap: 12px;
        overflow-x: auto;
        padding-bottom: 8px;
        align-items: start;
      }
      .los-lane {
        background: var(--los-surface-alt);
        border: 1px solid var(--los-line);
        border-radius: var(--los-radius);
        padding: 10px;
        display: flex; flex-direction: column; gap: 10px;
        max-height: 72vh;
      }
      .los-lane-head { display: flex; align-items: center; justify-content: space-between; font-weight: 600; font-size: 13px; }
      .los-lane-cards { overflow-y: auto; display: flex; flex-direction: column; gap: 8px; padding-right: 2px; }
      .los-lane-cards.is-drag-over { outline: 2px dashed var(--los-accent); outline-offset: 2px; }

      /* Calendar */
      .los-cal-grid {
        display: grid;
        grid-template-columns: repeat(7, minmax(0, 1fr));
        border: 1px solid var(--los-line);
        border-radius: var(--los-radius);
        overflow: hidden;
        background: var(--los-surface);
      }
      .los-cal-dow {
        padding: 8px; font-size: 11px; font-weight: 600; text-align: center;
        background: var(--los-surface-alt); border-bottom: 1px solid var(--los-line); color: var(--los-muted);
      }
      .los-cal-cell {
        min-height: 92px; padding: 6px;
        border-right: 1px solid var(--los-line); border-bottom: 1px solid var(--los-line);
        display: flex; flex-direction: column; gap: 4px;
      }
      .los-cal-cell:nth-child(7n) { border-right: none; }
      .los-cal-cell.is-muted { background: rgba(244, 236, 224, 0.35); color: var(--los-muted); }
      .los-cal-cell.is-today { box-shadow: inset 0 0 0 2px var(--los-accent); }
      .los-cal-day { font-size: 11px; font-weight: 600; }
      .los-cal-event {
        font-size: 11px; line-height: 1.25; padding: 2px 6px;
        border-radius: 6px; background: var(--los-surface-alt); border-left: 3px solid var(--los-accent);
        overflow: hidden; text-overflow: ellipsis; white-space: nowrap; cursor: pointer;
      }

      /* Charts */
      .los-chart-card {
        background: var(--los-surface);
        border: 1px solid var(--los-line);
        border-radius: var(--los-radius);
        padding: 14px;
      }
      .los-kpi-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; margin-bottom: 12px; }
      .los-kpi { background: var(--los-surface-alt); border: 1px solid var(--los-line); border-radius: var(--los-radius); padding: 10px 12px; }
      .los-kpi-label { font-size: 11px; color: var(--los-muted); }
      .los-kpi-val { font-size: 18px; font-weight: 700; margin-top: 2px; }
      .los-empty { padding: 24px; text-align: center; color: var(--los-muted); border: 1px dashed var(--los-line); border-radius: var(--los-radius); }
    `;
  }

  function getProp(record, key) {
    if (!record) return undefined;
    if (record.v && Object.prototype.hasOwnProperty.call(record.v, key)) return record.v[key];
    return record[key];
  }

  function resolveSemanticStyle(statusVal) {
    const s = String(statusVal || '').toLowerCase();
    if (s.includes('готов') || s.includes('заверш') || s.includes('куплен')) return SEMANTIC.done;
    if (s.includes('работ') || s.includes('движ') || s.includes('процесс')) return SEMANTIC.active;
    if (s.includes('пауз') || s.includes('ожид') || s.includes('отлож')) return SEMANTIC.pause;
    if (s.includes('сроч') || s.includes('mit') || s.includes('крит')) return SEMANTIC.urgent;
    return null;
  }

  function renderCards(records, opts = {}) {
    ensureStyleInjected(opts.tokens);
    const {
      titleKey = 'Название',
      subtitleKey = 'Описание',
      imageKey = 'Обложка',
      statusKey = 'Статус',
      cols = [],
      layout = 'grid', // 'grid' | 'masonry'
      onSelect,
      onToggleDone,
      doneKey = '✅ Готово',
    } = opts;

    if (!Array.isArray(records) || records.length === 0) {
      return `<div class="los-view-shell"><div class="los-empty">${esc(opts.emptyText || 'Нет записей для отображения.')}</div></div>`;
    }

    const gridClass = layout === 'masonry' ? 'los-cards-grid los-cards-grid--masonry' : 'los-cards-grid';
    const cardsHtml = records.map((rec, idx) => {
      const id = esc(rec.id || idx);
      const title = esc(getProp(rec, titleKey) || 'Без названия');
      const sub = getProp(rec, subtitleKey);
      const img = getProp(rec, imageKey);
      const status = getProp(rec, statusKey);
      const sem = resolveSemanticStyle(status);
      const checked = Boolean(getProp(rec, doneKey));

      const propsHtml = (cols || []).slice(0, 5).map((k) => {
        const val = getProp(rec, k);
        if (val === undefined || val === null || val === '') return '';
        return `<span class="los-chip"><strong>${esc(k)}:</strong> ${esc(val)}</span>`;
      }).join('');

      return `
        <article class="los-card" data-rec-id="${id}">
          ${img ? `<img class="los-card-media" src="${esc(img)}" alt="${title}" loading="lazy" />` : ''}
          <div class="los-card-body">
            <div class="los-card-head">
              <h4 class="los-card-title">${title}</h4>
              ${onToggleDone ? `<input type="checkbox" class="los-card-done" data-rec-id="${id}" ${checked ? 'checked' : ''} aria-label="Готово" />` : ''}
            </div>
            ${sub ? `<div style="font-size:12px;color:var(--los-muted);">${esc(sub)}</div>` : ''}
            <div class="los-card-props">
              ${status ? `<span class="los-chip" style="${sem ? `background:${sem.bg};color:${sem.fg};` : ''}">${esc(status)}</span>` : ''}
              ${propsHtml}
            </div>
          </div>
        </article>
      `;
    }).join('');

    return `
      <div class="los-view-shell">
        <div class="los-toolbar">
          <div class="los-toolbar-meta">Карточки · ${records.length}</div>
          <div style="display:flex;gap:6px;">
            <button type="button" class="los-btn" data-los-action="cards-grid">Сетка</button>
            <button type="button" class="los-btn" data-los-action="cards-masonry">Masonry</button>
          </div>
        </div>
        <div class="${gridClass}">${cardsHtml}</div>
      </div>
    `;
  }

  function renderTable(records, opts = {}) {
    ensureStyleInjected(opts.tokens);
    const cols = Array.isArray(opts.cols) && opts.cols.length
      ? opts.cols
      : ['Название', 'Статус', 'Дата'];

    if (!Array.isArray(records) || records.length === 0) {
      return `<div class="los-view-shell"><div class="los-empty">${esc(opts.emptyText || 'Таблица пуста.')}</div></div>`;
    }

    const thHtml = cols.map((c, i) => (
      `<th class="${i === 0 ? 'los-sticky-col' : ''}" data-col="${esc(c)}">${esc(c)}</th>`
    )).join('');

    const rowsHtml = records.map((rec, rIdx) => {
      const id = esc(rec.id || rIdx);
      const tds = cols.map((c, cIdx) => {
        const val = getProp(rec, c);
        const cls = cIdx === 0 ? 'los-sticky-col' : '';
        if (typeof val === 'boolean') {
          return `<td class="${cls}"><input type="checkbox" disabled ${val ? 'checked' : ''} /></td>`;
        }
        return `<td class="${cls}">${esc(val ?? '')}</td>`;
      }).join('');
      return `<tr data-rec-id="${id}">${tds}</tr>`;
    }).join('');

    return `
      <div class="los-view-shell">
        <div class="los-toolbar">
          <div class="los-toolbar-meta">Таблица · ${records.length} строк · ${cols.length} полей</div>
        </div>
        <div class="los-table-wrap">
          <table class="los-table">
            <thead><tr>${thHtml}</tr></thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderBoard(records, opts = {}) {
    ensureStyleInjected(opts.tokens);
    const groupKey = opts.groupKey || 'Статус';
    const titleKey = opts.titleKey || 'Название';
    const lanes = Array.isArray(opts.lanes) && opts.lanes.length
      ? opts.lanes
      : Array.from(new Set((records || []).map((r) => String(getProp(r, groupKey) || 'Без статуса'))));

    const lanesHtml = lanes.map((laneName) => {
      const items = (records || []).filter((r) => String(getProp(r, groupKey) || 'Без статуса') === String(laneName));
      const wipLimit = opts.wipLimits && opts.wipLimits[laneName];
      const overWip = typeof wipLimit === 'number' && items.length > wipLimit;

      const cards = items.map((rec, idx) => {
        const id = esc(rec.id || `${laneName}-${idx}`);
        const title = esc(getProp(rec, titleKey) || 'Без названия');
        return `
          <article class="los-card" draggable="true" data-rec-id="${id}" data-lane="${esc(laneName)}">
            <div class="los-card-body">
              <div class="los-card-title">${title}</div>
            </div>
          </article>
        `;
      }).join('');

      return `
        <section class="los-lane" data-lane="${esc(laneName)}">
          <div class="los-lane-head">
            <span>${esc(laneName)}</span>
            <span class="los-chip" style="${overWip ? `background:${SEMANTIC.urgent.bg};color:${SEMANTIC.urgent.fg};` : ''}">
              ${items.length}${typeof wipLimit === 'number' ? ` / ${wipLimit}` : ''}
            </span>
          </div>
          <div class="los-lane-cards" data-drop-lane="${esc(laneName)}">${cards}</div>
        </section>
      `;
    }).join('');

    return `
      <div class="los-view-shell">
        <div class="los-toolbar">
          <div class="los-toolbar-meta">Доска · ${lanes.length} колонок · ${(records || []).length} карточек</div>
          ${opts.onQuickAdd ? `<button type="button" class="los-btn los-btn--primary" data-los-action="board-add">+ Карточка</button>` : ''}
        </div>
        <div class="los-board">${lanesHtml}</div>
      </div>
    `;
  }

  function renderCalendar(records, opts = {}) {
    ensureStyleInjected(opts.tokens);
    const dateKey = opts.dateKey || 'Дата';
    const titleKey = opts.titleKey || 'Название';
    const now = opts.date instanceof Date ? opts.date : new Date();
    const year = now.getFullYear();
    const month = now.getMonth(); // 0-indexed

    const firstDay = new Date(year, month, 1);
    const startOffset = (firstDay.getDay() + 6) % 7; // Monday = 0
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();

    const byDay = new Map();
    (records || []).forEach((rec) => {
      const raw = getProp(rec, dateKey);
      if (!raw) return;
      const d = new Date(raw);
      if (Number.isNaN(d.getTime())) return;
      if (d.getFullYear() === year && d.getMonth() === month) {
        const key = d.getDate();
        if (!byDay.has(key)) byDay.set(key, []);
        byDay.get(key).push(rec);
      }
    });

    const dows = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
    const dowHtml = dows.map((d) => `<div class="los-cal-dow">${d}</div>`).join('');

    const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;
    const today = new Date();
    const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;

    const cellsHtml = [];
    for (let i = 0; i < totalCells; i++) {
      let dayNum;
      let muted = false;
      if (i < startOffset) {
        dayNum = prevMonthDays - startOffset + i + 1;
        muted = true;
      } else if (i >= startOffset + daysInMonth) {
        dayNum = i - (startOffset + daysInMonth) + 1;
        muted = true;
      } else {
        dayNum = i - startOffset + 1;
      }

      const isToday = !muted && isCurrentMonth && today.getDate() === dayNum;
      const dayItems = !muted ? (byDay.get(dayNum) || []) : [];
      const maxShow = 3;
      const evHtml = dayItems.slice(0, maxShow).map((rec, idx) => (
        `<div class="los-cal-event" data-rec-id="${esc(rec.id || `${dayNum}-${idx}`)}">${esc(getProp(rec, titleKey) || 'Событие')}</div>`
      )).join('');
      const moreHtml = dayItems.length > maxShow
        ? `<div class="los-toolbar-meta">+${dayItems.length - maxShow} ещё</div>`
        : '';

      cellsHtml.push(`
        <div class="los-cal-cell ${muted ? 'is-muted' : ''} ${isToday ? 'is-today' : ''}">
          <div class="los-cal-day">${dayNum}</div>
          ${evHtml}
          ${moreHtml}
        </div>
      `);
    }

    const monthLabel = now.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' });
    return `
      <div class="los-view-shell">
        <div class="los-toolbar">
          <div class="los-toolbar-meta">Календарь · ${esc(monthLabel)}</div>
          <div style="display:flex;gap:6px;">
            <button type="button" class="los-btn" data-los-action="cal-prev">←</button>
            <button type="button" class="los-btn" data-los-action="cal-today">Сегодня</button>
            <button type="button" class="los-btn" data-los-action="cal-next">→</button>
          </div>
        </div>
        <div class="los-cal-grid">
          ${dowHtml}
          ${cellsHtml.join('')}
        </div>
      </div>
    `;
  }

  function renderChart(records, opts = {}) {
    ensureStyleInjected(opts.tokens);
    const labelKey = opts.labelKey || 'Категория';
    const valueKey = opts.valueKey || 'Сумма';
    const title = opts.title || 'Распределение';

    const agg = new Map();
    let total = 0;
    (records || []).forEach((rec) => {
      const k = String(getProp(rec, labelKey) || 'Прочее');
      const v = Number(getProp(rec, valueKey)) || 0;
      agg.set(k, (agg.get(k) || 0) + v);
      total += v;
    });

    const entries = Array.from(agg.entries()).sort((a, b) => b[1] - a[1]).slice(0, 12);
    const maxVal = entries.length ? Math.max(...entries.map((e) => e[1]), 1) : 1;
    const avgVal = entries.length ? total / entries.length : 0;

    const svgW = 640;
    const barH = 22;
    const gap = 10;
    const svgH = Math.max(80, entries.length * (barH + gap) + 16);

    const barsSvg = entries.map(([label, val], idx) => {
      const y = 8 + idx * (barH + gap);
      const w = clamp(Math.round((val / maxVal) * (svgW - 220)), 2, svgW - 220);
      return `
        <g>
          <text x="0" y="${y + 15}" font-size="12" fill="#3b2f2a">${esc(label.slice(0, 24))}</text>
          <rect x="170" y="${y}" width="${w}" height="${barH}" rx="6" fill="#8b6b4e" />
          <text x="${178 + w}" y="${y + 15}" font-size="12" fill="#7d6c5d">${val.toLocaleString('ru-RU')}</text>
        </g>
      `;
    }).join('');

    return `
      <div class="los-view-shell">
        <div class="los-kpi-row">
          <div class="los-kpi"><div class="los-kpi-label">Итого</div><div class="los-kpi-val">${Math.round(total).toLocaleString('ru-RU')}</div></div>
          <div class="los-kpi"><div class="los-kpi-label">Категорий</div><div class="los-kpi-val">${entries.length}</div></div>
          <div class="los-kpi"><div class="los-kpi-label">Среднее</div><div class="los-kpi-val">${Math.round(avgVal).toLocaleString('ru-RU')}</div></div>
        </div>
        <div class="los-chart-card">
          <div style="font-weight:600;margin-bottom:8px;">${esc(title)}</div>
          ${entries.length
            ? `<svg viewBox="0 0 ${svgW} ${svgH}" width="100%" height="auto" role="img" aria-label="${esc(title)}">${barsSvg}</svg>`
            : `<div class="los-empty">Нет числовых данных для графика.</div>`
          }
        </div>
      </div>
    `;
  }

  function mount(container, viewType, records, opts = {}) {
    if (!container) return;
    let html = '';
    switch (viewType) {
      case 'cards':
      case 'gallery':
      case 'masonry':
        html = renderCards(records, Object.assign({}, opts, { layout: viewType === 'masonry' ? 'masonry' : (opts.layout || 'grid') }));
        break;
      case 'table':
        html = renderTable(records, opts);
        break;
      case 'board':
      case 'kanban':
        html = renderBoard(records, opts);
        break;
      case 'calendar':
        html = renderCalendar(records, opts);
        break;
      case 'chart':
        html = renderChart(records, opts);
        break;
      default:
        html = renderTable(records, opts);
    }
    container.innerHTML = html;

    // Bind lightweight layout controls (cards grid/masonry toggle & drag-and-drop lanes)
    const gridEl = container.querySelector('.los-cards-grid');
    container.querySelectorAll('[data-los-action="cards-grid"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!gridEl) return;
        gridEl.classList.remove('los-cards-grid--masonry');
      });
    });
    container.querySelectorAll('[data-los-action="cards-masonry"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!gridEl) return;
        gridEl.classList.add('los-cards-grid--masonry');
      });
    });

    if (typeof opts.onMoveLane === 'function') {
      container.querySelectorAll('[draggable="true"]').forEach((card) => {
        card.addEventListener('dragstart', (e) => {
          e.dataTransfer.setData('text/plain', card.getAttribute('data-rec-id') || '');
        });
      });
      container.querySelectorAll('[data-drop-lane]').forEach((zone) => {
        zone.addEventListener('dragover', (e) => {
          e.preventDefault();
          zone.classList.add('is-drag-over');
        });
        zone.addEventListener('dragleave', () => zone.classList.remove('is-drag-over'));
        zone.addEventListener('drop', (e) => {
          e.preventDefault();
          zone.classList.remove('is-drag-over');
          const recId = e.dataTransfer.getData('text/plain');
          const targetLane = zone.getAttribute('data-drop-lane');
          if (recId && targetLane) opts.onMoveLane(recId, targetLane);
        });
      });
    }
  }

  const LifeOSModules = {
    version: '7.2.0-layout',
    renderCards,
    renderTable,
    renderBoard,
    renderCalendar,
    renderChart,
    mount,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = LifeOSModules;
  }
  global.LifeOSModules = LifeOSModules;
})(typeof window !== 'undefined' ? window : globalThis);

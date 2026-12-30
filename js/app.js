import * as S from "./store.js";
import * as C from "./calc.js";

// ---------- Icons ----------

const ICONS = {
  inventory:
    '<rect x="3" y="4" width="18" height="4" rx="1.2"/><path d="M5 8v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/>',
  journal:
    '<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r=".9"/><circle cx="4" cy="12" r=".9"/><circle cx="4" cy="18" r=".9"/>',
  calc:
    '<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8 7h8M8.5 11h.01M12 11h.01M15.5 11h.01M8.5 15h.01M12 15h.01M15.5 15h.01M8.5 18h.01M12 18h.01M15.5 18h.01"/>',
  recipes:
    '<path d="M5 4.5A2.5 2.5 0 0 1 7.5 2H19v18H7.5A2.5 2.5 0 0 0 5 22V4.5Z"/><path d="M5 4.5A2.5 2.5 0 0 0 7.5 7H19"/><path d="M9 11h6M9 15h4"/>',
  aging: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  settings:
    '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  cube: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>',
  bubbles:
    '<circle cx="8" cy="15" r="3.5"/><circle cx="15.5" cy="9" r="2.5"/><circle cx="17" cy="17" r="1.5"/><circle cx="7" cy="7" r="1.2"/>',
  grain:
    '<path d="M12 21V8"/><path d="M12 8c0-3 2-5 4-5 0 3-2 5-4 5ZM12 8c0-3-2-5-4-5 0 3 2 5 4 5ZM12 13c0-3 2-5 4-5 0 3-2 5-4 5ZM12 13c0-3-2-5-4-5 0 3 2 5 4 5ZM12 18c0-3 2-5 4-5 0 3-2 5-4 5ZM12 18c0-3-2-5-4-5 0 3 2 5 4 5Z"/>',
  droplet: '<path d="M12 3s6 6.2 6 10.5A6 6 0 0 1 6 13.5C6 9.2 12 3 12 3Z"/>',
  flask:
    '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-9V3"/><path d="M8 16h8"/>',
  glass: '<path d="M5 3h14l-6 9v7"/><path d="M8 21h8"/><path d="M8 3l4 6 4-6"/>',
  archive:
    '<rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8"/><path d="M9 12h6"/>',
  tag: '<path d="M20 13 13 20l-9-9V4h7l9 9Z"/><circle cx="8" cy="8" r="1.3"/>',
  edit: '<path d="M4 20h4l11-11-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
  transfer: '<path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/>',
  arrowDown: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12l4 4 4-4"/>',
  arrowUp: '<circle cx="12" cy="12" r="9"/><path d="M12 16V8M8 12l4-4 4 4"/>',
  alert: '<path d="M12 3 2.5 20h19L12 3Z"/><path d="M12 9v5M12 17h.01"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
  sparkles:
    '<path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3ZM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z"/>',
  calendar:
    '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M8 3v4M16 3v4M3 10h18"/><path d="M8 14h2M14 14h2M8 17h2M14 17h2"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 2.6 2.6L16 9.2"/>',
  absolute:
    '<path d="M12 3s6 6.2 6 10.5A6 6 0 0 1 6 13.5C6 9.2 12 3 12 3Z"/><path d="M9.5 14h5"/>',
  blend: '<circle cx="9" cy="12" r="5.5"/><circle cx="15" cy="12" r="5.5"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/><path d="m3 17 9 4 9-4"/>',
  dot: '<circle cx="12" cy="12" r="2"/>'
};

function icon(name, className = "") {
  return `<svg class="${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.dot}</svg>`;
}

// ---------- Text and number helpers ----------

const ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ESCAPES[character]);
}

const numberFormatters = new Map();

function fmtN(value, maxDigits = 2) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "—";
  if (!numberFormatters.has(maxDigits)) {
    numberFormatters.set(
      maxDigits,
      new Intl.NumberFormat("ru-RU", { maximumFractionDigits: maxDigits, minimumFractionDigits: 0 })
    );
  }
  return numberFormatters.get(maxDigits).format(number);
}

function fmtQty(value) {
  return fmtN(value, 3);
}

function fmtAbv(value) {
  return `${fmtN(value, 1)}%`;
}

function inputNumber(value) {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) return "";
  return String(value);
}

function plural(count, one, few, many) {
  const abs = Math.abs(Number(count));
  const mod10 = abs % 10;
  const mod100 = abs % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

const MONTHS_SHORT = ["янв", "фев", "мар", "апр", "мая", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];
const MONTHS_GEN = [
  "января",
  "февраля",
  "марта",
  "апреля",
  "мая",
  "июня",
  "июля",
  "августа",
  "сентября",
  "октября",
  "ноября",
  "декабря"
];

function fmtDate(dateStr, withYear = true) {
  const date = S.parseLocalDate(dateStr);
  if (!date) return "—";
  return `${date.getDate()} ${MONTHS_SHORT[date.getMonth()]}${withYear ? ` ${date.getFullYear()}` : ""}`;
}

function formatDayTitle(dayKey) {
  const date = S.parseLocalDate(dayKey);
  if (!date) return dayKey;
  return `${date.getDate()} ${MONTHS_GEN[date.getMonth()]} ${date.getFullYear()}`;
}

function localDayKey(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return S.todayStr();
  return S.todayStr(date);
}

function formatTime(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function hexToRgba(hex, alpha) {
  const value = String(hex || "").replace("#", "");
  if (value.length !== 6) return `rgba(201, 139, 91, ${alpha})`;
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function categoryStyle(category) {
  return `--cat:${category.color};--cat-soft:${hexToRgba(category.color, 0.16)}`;
}

function categoryOf(item) {
  return S.categoryById(item?.category) || S.categoryById("other");
}

// ---------- App state and UI state ----------

let state = S.loadState();

const ui = {
  tab: "inventory",
  category: "all",
  search: "",
  journalFilter: "all"
};

const VIEW_META = {
  inventory: { title: "Запасы", subtitle: "Учёт в одном месте" },
  journal: { title: "Журнал", subtitle: "Все движения по амбару" },
  calc: { title: "Расчёт", subtitle: "Калькуляторы для винокурни" },
  recipes: { title: "Рецепты", subtitle: "Браги, настойки и купажи" },
  aging: { title: "Выдержка", subtitle: "Сроки и готовность" }
};

const CALCULATORS = [
  {
    id: "sugar",
    title: "Сахарная брага",
    desc: "Выход спирта, объём и крепость браги",
    subtitle: "По количеству сахара, воды и дрожжей — с поправкой на потери.",
    icon: "cube"
  },
  {
    id: "dilute",
    title: "Разбавление спирта",
    desc: "Сколько воды добавить до нужной крепости",
    subtitle: "Сколько воды добавить к спирту, чтобы получить нужную крепость.",
    icon: "droplet"
  },
  {
    id: "blend",
    title: "Купаж двух спиртов",
    desc: "Крепость смеси или объём второго компонента",
    subtitle: "Крепость смеси по двум объёмам или объём добавки до целевой крепости.",
    icon: "blend"
  },
  {
    id: "absolute",
    title: "Абсолютный спирт",
    desc: "Литры безводного спирта и его масса",
    subtitle: "Перевод «объём × крепость» в литры и килограммы чистого спирта.",
    icon: "absolute"
  },
  {
    id: "fractions",
    title: "Дробная перегонка",
    desc: "Головы, тело и хвосты по вашим процентам",
    subtitle: "План отбора фракций по заданным вами процентам от абсолютного спирта.",
    icon: "layers"
  },
  {
    id: "yield",
    title: "Выход после перегонки",
    desc: "Объём продукта с учётом потерь",
    subtitle: "Сколько продукта получится из спирта после потерь и разбавления.",
    icon: "flask"
  }
];

// ---------- Theme, persistence, toasts ----------

let persistRequested = false;
let activeModal = null;
let modalLastFocus = null;

function requestPersistence() {
  if (persistRequested) return;
  persistRequested = true;
  try {
    if (navigator.storage && typeof navigator.storage.persist === "function") {
      navigator.storage.persist().catch(() => {});
    }
  } catch (error) {
    // Not critical: the app still works in normal localStorage mode.
  }
}

function applyTheme(theme) {
  const next = theme === "light" ? "light" : "dark";
  state.settings.theme = next;
  document.documentElement.dataset.theme = next;
  const meta = document.getElementById("theme-color-meta");
  if (meta) meta.setAttribute("content", next === "light" ? "#f5eee4" : "#17110d");
  const button = document.getElementById("theme-toggle");
  if (button) {
    button.innerHTML = next === "light" ? icon("moon") : icon("sun");
    button.setAttribute("aria-label", next === "light" ? "Включить тёмную тему" : "Включить светлую тему");
  }
}

function updateSettingsThemeButtons() {
  const root = document.getElementById("settings-modal");
  if (!root) return;
  root.querySelectorAll('[data-action="set-theme"]').forEach((button) => {
    button.classList.toggle("is-active", button.dataset.theme === state.settings.theme);
  });
}

function setTheme(theme) {
  if (state.settings.theme === theme) return;
  applyTheme(theme);
  try {
    S.saveState(state);
  } catch (error) {
    toast("Не удалось сохранить настройки оформления.", "error");
  }
  updateSettingsThemeButtons();
  render();
}

function toast(message, kind = "success", iconName = "check") {
  const root = document.getElementById("toast-root");
  if (!root) return;
  root.querySelectorAll(".toast").forEach((existing) => existing.remove());
  const element = document.createElement("div");
  element.className = `toast${kind === "error" ? " is-error" : ""}`;
  element.innerHTML = `${icon(kind === "error" ? "alert" : iconName)}<span>${esc(message)}</span>`;
  root.appendChild(element);
  requestAnimationFrame(() => element.classList.add("is-visible"));
  setTimeout(
    () => {
      element.classList.remove("is-visible");
      setTimeout(() => element.remove(), 260);
    },
    kind === "error" ? 4600 : 2800
  );
}

function commit(message = "", iconName = "check") {
  try {
    S.saveState(state);
  } catch (error) {
    toast("Не удалось сохранить данные: возможно, закончилось место в памяти браузера.", "error");
    return;
  }
  render();
  requestPersistence();
  if (message) toast(message, "success", iconName);
}

function showFormError(element, message) {
  if (!element) return;
  element.textContent = message;
  element.classList.add("is-visible");
  if (typeof element.scrollIntoView === "function") {
    element.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }
}

function clearFormError(element) {
  if (!element) return;
  element.textContent = "";
  element.classList.remove("is-visible");
}

// ---------- Modal sheet ----------

function closeModal(restoreFocus = true) {
  const current = activeModal;
  if (!current) return;
  activeModal = null;
  document.body.classList.remove("modal-open");
  const closeCallback = current.onClose;
  current.onClose = null;
  current.overlay.classList.remove("is-open");
  current.overlay.style.pointerEvents = "none";
  setTimeout(() => current.overlay.remove(), 190);
  if (typeof closeCallback === "function") {
    try {
      closeCallback();
    } catch (error) {
      console.warn(error);
    }
  }
  if (restoreFocus) {
    const target = modalLastFocus;
    modalLastFocus = null;
    if (target) {
      setTimeout(() => {
        if (!activeModal && document.contains(target)) {
          try {
            target.focus({ preventScroll: true });
          } catch (error) {
            // Focus restoration is best-effort.
          }
        }
      }, 200);
    }
  }
}

function openSheet({ title, subtitle = "", body = "", onClose = null }) {
  if (activeModal) {
    closeModal(false);
  } else {
    modalLastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  }
  // Drop any sheet that is still fading out, so the new sheet has no duplicate ids.
  document.querySelectorAll("#modal-root .modal-overlay").forEach((element) => element.remove());
  // Old toasts should not hover over a freshly opened form.
  document.querySelectorAll("#toast-root .toast").forEach((element) => element.remove());
  const overlay = document.createElement("div");
  overlay.className = "modal-overlay";
  overlay.innerHTML = `<section class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
    <div class="sheet-grab" aria-hidden="true"></div>
    <header class="sheet-head">
      <div class="sheet-heading">
        <h2 class="sheet-title" id="sheet-title">${esc(title)}</h2>
        ${subtitle ? `<p class="sheet-subtitle">${esc(subtitle)}</p>` : ""}
      </div>
      <button class="sheet-close" type="button" data-close aria-label="Закрыть">${icon("close")}</button>
    </header>
    <div class="sheet-body">${body}</div>
  </section>`;
  const api = {
    overlay,
    body: overlay.querySelector(".sheet-body"),
    onClose
  };
  document.getElementById("modal-root").appendChild(overlay);
  activeModal = api;
  document.body.classList.add("modal-open");
  requestAnimationFrame(() => overlay.classList.add("is-open"));
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) closeModal();
  });
  return api;
}

function focusSheetField(sheet, selector = 'input:not([type="hidden"]):not([type="file"]), select, textarea') {
  setTimeout(() => {
    if (activeModal !== sheet) return;
    const target = sheet.body.querySelector(selector);
    if (target) {
      try {
        target.focus({ preventScroll: true });
      } catch (error) {
        // Ignore focus errors on older WebKit.
      }
    }
  }, 250);
}

function confirmDialog({ title, text, confirmLabel = "Подтвердить", cancelLabel = "Отмена", danger = false }) {
  return new Promise((resolve) => {
    let settled = false;
    const sheet = openSheet({
      title,
      body: `<div class="detail-block"><p class="text-block" style="color:var(--muted)">${esc(text)}</p></div>
        <div class="form-actions">
          <button type="button" class="btn btn-secondary" data-confirm="cancel">${esc(cancelLabel)}</button>
          <button type="button" class="btn ${danger ? "btn-danger" : "btn-primary"}" data-confirm="ok">${esc(confirmLabel)}</button>
        </div>`,
      onClose: () => {
        if (!settled) {
          settled = true;
          resolve(false);
        }
      }
    });
    const settle = (value) => {
      if (settled) return;
      settled = true;
      resolve(value);
      closeModal();
    };
    sheet.body.querySelector('[data-confirm="cancel"]').addEventListener("click", () => settle(false));
    sheet.body.querySelector('[data-confirm="ok"]').addEventListener("click", () => settle(true));
  });
}

function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

// ---------- Top-level render ----------

function render() {
  const meta = VIEW_META[ui.tab] || VIEW_META.inventory;
  document.getElementById("view-title").textContent = meta.title;
  document.getElementById("view-subtitle").textContent = meta.subtitle;
  document.querySelectorAll("#tabbar .tab").forEach((button) => {
    const active = button.dataset.tab === ui.tab;
    button.classList.toggle("is-active", active);
    if (active) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  const view = document.getElementById("view");
  const renderers = {
    inventory: renderInventoryView,
    journal: renderJournalView,
    calc: renderCalcView,
    recipes: renderRecipesView,
    aging: renderAgingView
  };
  view.innerHTML = (renderers[ui.tab] || renderers.inventory)();
}

function switchTab(tab) {
  if (!VIEW_META[tab] || tab === ui.tab) return;
  closeModal(false);
  ui.tab = tab;
  render();
  window.scrollTo(0, 0);
  const view = document.getElementById("view");
  if (view) view.focus({ preventScroll: true });
}

// ---------- Inventory view ----------

function renderInventoryView() {
  const items = state.items;
  const totalAs = S.totalAbsoluteAlcohol(items);
  const lowCount = items.filter(S.isLowStock).length;
  const now = S.todayStr();
  const ready = state.aging
    .map((entry) => ({ entry, info: S.agingInfo(entry, now) }))
    .filter((item) => item.info.status === "ready")
    .sort((a, b) => a.info.readyDate.localeCompare(b.info.readyDate));

  if (items.length > 0 && ui.category !== "all" && !items.some((item) => item.category === ui.category)) {
    ui.category = "all";
  }

  let readyNotice = "";
  if (ready.length > 0) {
    const first = ready[0];
    readyNotice = `<div class="notice">
      <span class="notice-icon">${icon("check")}</span>
      <span class="notice-main">
        <strong>Пора пробовать: ${ready.length} ${plural(ready.length, "партия готова", "партии готовы", "партий готовы")}</strong>
        <span>«${esc(first.entry.name)}» — готовность с ${fmtDate(first.info.readyDate)}${ready.length > 1 ? ` · и ещё ${ready.length - 1}` : ""}</span>
      </span>
      <button class="btn btn-secondary btn-small" type="button" data-action="go-tab" data-tab="aging">Открыть</button>
    </div>`;
  }

  const hero = `<section class="hero" aria-label="Сводка по запасам">
    <div class="hero-top">
      <span class="kicker">Абсолютный спирт</span>
      <span class="hero-chip">на устройстве</span>
    </div>
    <div class="hero-value"><span>${fmtN(totalAs, 2)}</span><small>л АС</small></div>
    <p class="hero-note">Суммарный спирт в браге, сырце, дистиллятах и напитках. Считается как объём × крепость — ориентировочно.</p>
    <div class="hero-stats">
      <div class="hero-stat"><strong>${items.length}</strong><span>${plural(items.length, "позиция", "позиции", "позиций")}</span></div>
      <div class="hero-stat ${lowCount > 0 ? "is-warn" : ""}"><strong>${lowCount}</strong><span>мало запасов</span></div>
      <div class="hero-stat ${ready.length > 0 ? "is-ready" : ""}"><strong>${ready.length}</strong><span>готово</span></div>
    </div>
  </section>`;

  if (items.length === 0) {
    return `<div class="page">
      ${hero}
      ${readyNotice}
      <section class="section">
        <div class="section-head"><div><h2>Позиции</h2><p class="section-sub">Сахар, дрожжи, сусло и спирт — всё в одном месте.</p></div></div>
        <div class="empty">
          <span class="empty-icon">${icon("archive")}</span>
          <h3>В амбаре пока пусто</h3>
          <p>Добавьте сахар, дрожжи, спирт или готовый напиток. Каждая операция — приход, расход, перегонка — останется в журнале.</p>
          <button class="btn btn-primary" type="button" data-action="add-item">${icon("plus")}<span>Добавить позицию</span></button>
        </div>
      </section>
    </div>`;
  }

  const counts = new Map();
  for (const item of items) counts.set(item.category, (counts.get(item.category) || 0) + 1);

  let chips = `<button class="chip ${ui.category === "all" ? "is-active" : ""}" type="button" data-action="filter-category" data-category="all">Все <span class="count">${items.length}</span></button>`;
  for (const category of S.CATEGORIES) {
    const count = counts.get(category.id) || 0;
    if (!count) continue;
    chips += `<button class="chip ${ui.category === category.id ? "is-active" : ""}" type="button" data-action="filter-category" data-category="${category.id}">
      <span class="chip-dot" style="--dot:${category.color}"></span>${esc(category.label)} <span class="count">${count}</span>
    </button>`;
  }

  return `<div class="page">
    ${hero}
    ${readyNotice}
    <section class="section">
      <div class="section-head">
        <div>
          <h2>Позиции</h2>
          <p class="section-sub">Нажмите на позицию, чтобы принять, списать или перегнать.</p>
        </div>
        <button class="btn btn-primary btn-small section-add" type="button" data-action="add-item">${icon("plus")}<span>Добавить</span></button>
      </div>
      <div class="search-box">
        <span class="search-icon">${icon("search")}</span>
        <input id="inventory-search" type="search" placeholder="Найти позицию" aria-label="Поиск по запасам" autocomplete="off" enterkeyhint="search" value="${esc(ui.search)}">
      </div>
      <div class="chips" id="category-chips" aria-label="Категории">${chips}</div>
      <div id="inventory-results">${renderInventoryList()}</div>
    </section>
  </div>`;
}

function filteredInventoryItems() {
  const query = ui.search.trim().toLowerCase();
  const order = new Map(S.CATEGORIES.map((category, index) => [category.id, index]));
  return state.items
    .filter((item) => ui.category === "all" || item.category === ui.category)
    .filter((item) => {
      if (!query) return true;
      const haystack = `${item.name} ${categoryOf(item).label} ${item.notes || ""}`.toLowerCase();
      return haystack.includes(query);
    })
    .slice()
    .sort((a, b) => {
      const byCategory = (order.get(a.category) ?? 99) - (order.get(b.category) ?? 99);
      if (byCategory !== 0) return byCategory;
      return a.name.localeCompare(b.name, "ru", { sensitivity: "base" });
    });
}

function renderInventoryList() {
  const items = filteredInventoryItems();
  if (items.length === 0) {
    return `<div class="empty">
      <span class="empty-icon">${icon("search")}</span>
      <h3>Ничего не найдено</h3>
      <p>Попробуйте изменить запрос или сбросить фильтр категории.</p>
      <button class="btn btn-secondary" type="button" data-action="reset-filters">${icon("close")}<span>Сбросить фильтры</span></button>
    </div>`;
  }
  return `<div class="list-stack">${items.map(renderItemCard).join("")}</div>`;
}

function renderItemCard(item) {
  const category = categoryOf(item);
  const asL = S.itemAbsoluteAlcohol(item);
  const low = S.isLowStock(item);
  return `<button class="item-card${low ? " is-low" : ""}" type="button" data-action="open-item" data-id="${esc(item.id)}">
    <span class="item-icon" style="${categoryStyle(category)}">${icon(category.icon)}</span>
    <span class="item-main">
      <span class="item-name">${esc(item.name)}</span>
      <span class="item-meta">
        <span>${esc(category.label)}</span>
        ${item.abv ? `<span>· ${fmtAbv(item.abv)}</span>` : ""}
        ${low ? '<span class="mini-badge">мало</span>' : ""}
      </span>
    </span>
    <span class="item-side">
      <span class="item-qty">${fmtQty(item.qty)}<small>${esc(item.unit)}</small></span>
      ${asL !== null ? `<span class="item-as">${fmtN(asL, 2)} л АС</span>` : ""}
    </span>
  </button>`;
}

// ---------- Journal view ----------

function operationIcon(type) {
  const map = { in: "arrowDown", out: "arrowUp", loss: "alert", process: "flask", transfer: "transfer", adjust: "edit" };
  return map[type] || "journal";
}

function describeOperation(operation) {
  const unit = operation.unit || "";
  const qty = fmtQty(operation.qty);
  const abv = operation.abv ? ` · ${fmtAbv(operation.abv)}` : "";
  switch (operation.type) {
    case "in":
      return `+${qty} ${unit}${abv}`;
    case "out":
      return `−${qty} ${unit}${abv}`;
    case "loss":
      return `Списано ${qty} ${unit}${abv}`;
    case "adjust": {
      const sign = operation.delta >= 0 ? "+" : "−";
      return `${sign}${fmtQty(Math.abs(operation.delta))} ${unit}${abv} — ручная корректировка`;
    }
    case "transfer": {
      const targetCategory = S.categoryById(operation.meta?.toCategory);
      return `−${qty} ${unit} → «${operation.meta?.toName || "новая позиция"}»${targetCategory ? ` · ${targetCategory.label}` : ""}`;
    }
    case "process": {
      const loss = operation.meta?.lossAsL ? ` · потери ${fmtN(operation.meta.lossAsL, 2)} л АС` : "";
      if (operation.meta?.direction === "in" || operation.delta > 0) {
        return `+${qty} ${unit}${abv} из «${operation.meta?.fromName || "—"}»${loss}`;
      }
      const productAbv = operation.meta?.producedAbv ? ` · ${fmtAbv(operation.meta.producedAbv)}` : "";
      return `−${qty} ${unit}${abv} → «${operation.meta?.producedName || "продукт"}» ${fmtQty(operation.meta?.producedQty || 0)} ${operation.meta?.producedUnit || ""}${productAbv}${loss}`;
    }
    default:
      return `${qty} ${unit}`;
  }
}

function renderJournalView() {
  const operations = state.operations.slice().sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
  const availableTypes = new Set(operations.map((operation) => operation.type));
  if (ui.journalFilter !== "all" && !availableTypes.has(ui.journalFilter)) ui.journalFilter = "all";

  const typeEntries = Object.entries(S.OPERATION_TYPES).filter(([type]) => availableTypes.has(type));
  let chips = `<button class="chip ${ui.journalFilter === "all" ? "is-active" : ""}" type="button" data-action="filter-journal" data-filter="all">Все <span class="count">${operations.length}</span></button>`;
  for (const [type, label] of typeEntries) {
    const count = operations.filter((operation) => operation.type === type).length;
    chips += `<button class="chip ${ui.journalFilter === type ? "is-active" : ""}" type="button" data-action="filter-journal" data-filter="${type}">${esc(label)} <span class="count">${count}</span></button>`;
  }

  const filtered = operations.filter((operation) => ui.journalFilter === "all" || operation.type === ui.journalFilter);

  if (operations.length === 0) {
    return `<div class="page">
      <section class="section">
        <div class="section-head"><div><h2>Журнал</h2><p class="section-sub">Каждое движение — с датой, комментарием и остатком.</p></div></div>
        <div class="empty">
          <span class="empty-icon">${icon("journal")}</span>
          <h3>Журнал пока пуст</h3>
          <p>Операции с запасами — приход, расход, перегонка и перемещение — появятся здесь.</p>
          <button class="btn btn-primary" type="button" data-action="go-tab" data-tab="inventory">${icon("archive")}<span>Перейти к запасам</span></button>
        </div>
      </section>
    </div>`;
  }

  const groups = new Map();
  for (const operation of filtered) {
    const key = localDayKey(operation.at);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(operation);
  }
  const groupKeys = [...groups.keys()].sort((a, b) => b.localeCompare(a));

  const groupsHtml = groupKeys
    .map((key) => `<div class="journal-day">
      <h3 class="day-title">${esc(formatDayTitle(key))}</h3>
      <div class="list-stack">
        ${groups
          .get(key)
          .map((operation) => {
            const label = S.OPERATION_TYPES[operation.type] || "Операция";
            const after =
              operation.after !== null && operation.after !== undefined
                ? `<p class="journal-after">Остаток после операции: ${fmtQty(operation.after)} ${esc(operation.unit)}</p>`
                : "";
            return `<article class="journal-card type-${esc(operation.type)}">
              <span class="journal-icon">${icon(operationIcon(operation.type))}</span>
              <div class="journal-main">
                <div class="journal-top">
                  <strong>${esc(operation.itemName)}</strong>
                  <span class="op-chip">${esc(label)}</span>
                </div>
                <p class="journal-desc">${esc(describeOperation(operation))}</p>
                ${operation.note ? `<p class="journal-note">${esc(operation.note)}</p>` : ""}
                ${after}
              </div>
              <div class="journal-side"><time>${esc(formatTime(operation.at))}</time></div>
            </article>`;
          })
          .join("")}
      </div>
    </div>`)
    .join("");

  const body =
    filtered.length > 0
      ? groupsHtml
      : `<div class="empty">
          <span class="empty-icon">${icon("journal")}</span>
          <h3>Нет операций этого типа</h3>
          <p>Покажите все записи, чтобы увидеть остальные движения по амбару.</p>
          <button class="btn btn-secondary" type="button" data-action="reset-journal-filter">Показать все</button>
        </div>`;

  return `<div class="page">
    <section class="section">
      <div class="section-head"><div><h2>Журнал</h2><p class="section-sub">Каждое движение — с датой, комментарием и остатком.</p></div></div>
      <div class="chips" aria-label="Типы операций">${chips}</div>
      ${body}
    </section>
  </div>`;
}

// ---------- Inventory: detail, forms, operations ----------

function openItemDetail(id) {
  const item = state.items.find((candidate) => candidate.id === id);
  if (!item) {
    toast("Позиция не найдена.", "error");
    return;
  }
  const category = categoryOf(item);
  const asL = S.itemAbsoluteAlcohol(item);
  const low = S.isLowStock(item);
  const canProcess = S.isVolumeUnit(item.unit) && item.abv > 0;
  const meterPercent = item.minQty > 0 ? Math.min(100, (item.qty / item.minQty) * 100) : 0;
  const body = `<div class="detail-hero">
      <div class="detail-metric"><span class="detail-label">Остаток</span><strong class="detail-value">${fmtQty(item.qty)}<small>${esc(item.unit)}</small></strong></div>
      ${item.abv ? `<div class="detail-metric"><span class="detail-label">Крепость</span><strong class="detail-value">${fmtN(item.abv, 1)}<small>%</small></strong></div>` : ""}
      ${asL !== null ? `<div class="detail-metric"><span class="detail-label">Абс. спирт</span><strong class="detail-value">${fmtN(asL, 2)}<small>л</small></strong></div>` : ""}
    </div>
    ${
      item.minQty
        ? `<div class="stock-box${low ? " is-low" : ""}">
            <div class="stock-box-head"><span>${low ? "Мало запаса" : "Минимальный остаток"}</span><span>${fmtQty(item.minQty)} ${esc(item.unit)}</span></div>
            <div class="meter"><span style="width:${fmtN(meterPercent, 0)}%"></span></div>
          </div>`
        : ""
    }
    ${item.notes ? `<p class="detail-note">${esc(item.notes)}</p>` : ""}
    <div class="op-grid">
      <button class="op-btn" type="button" data-action="item-op" data-op="in" data-id="${esc(item.id)}">${icon("arrowDown")}<span>Приход</span></button>
      <button class="op-btn" type="button" data-action="item-op" data-op="out" data-id="${esc(item.id)}">${icon("arrowUp")}<span>Расход</span></button>
      <button class="op-btn" type="button" data-action="item-op" data-op="loss" data-id="${esc(item.id)}">${icon("alert")}<span>Списание</span></button>
      <button class="op-btn" type="button" data-action="transfer-item" data-id="${esc(item.id)}">${icon("transfer")}<span>Переместить</span></button>
      ${canProcess ? `<button class="op-btn is-accent is-wide" type="button" data-action="process-item" data-id="${esc(item.id)}">${icon("flask")}<span>Перегонка → продукт</span></button>` : ""}
    </div>
    <div class="detail-actions">
      <button class="btn btn-secondary" type="button" data-action="edit-item" data-id="${esc(item.id)}">${icon("edit")}<span>Изменить</span></button>
      <button class="btn btn-danger-ghost" type="button" data-action="delete-item" data-id="${esc(item.id)}">${icon("trash")}<span>Удалить</span></button>
    </div>`;
  openSheet({ title: item.name, subtitle: category.label === item.name ? "Позиция в запасах" : category.label, body });
}

function numberField({ name, label, unit = "", placeholder = "", value = "", hint = "", min = "0" }) {
  const fullLabel = unit ? `${label}, ${unit}` : label;
  return `<label class="field">
    <span class="field-label">${esc(fullLabel)}</span>
    <input name="${esc(name)}" type="number" inputmode="decimal" step="any" min="${esc(min)}" placeholder="${esc(placeholder)}" value="${esc(value)}" autocomplete="off">
    ${hint ? `<span class="field-hint">${esc(hint)}</span>` : ""}
  </label>`;
}

function openItemForm(existing = null) {
  const initialCategory = existing ? categoryOf(existing) : S.categoryById("sugar");
  const initialUnit = existing && initialCategory.units.includes(existing.unit) ? existing.unit : initialCategory.defaultUnit;
  const initialAbv = existing && initialCategory.spirit && existing.abv ? inputNumber(existing.abv) : "";
  const categoryOptions = S.CATEGORIES.map(
    (category) => `<option value="${category.id}"${category.id === initialCategory.id ? " selected" : ""}>${esc(category.label)}</option>`
  ).join("");
  const unitOptions = initialCategory.units
    .map((unit) => `<option value="${esc(unit)}"${unit === initialUnit ? " selected" : ""}>${esc(unit)}</option>`)
    .join("");
  const body = `<form id="item-form" class="form" novalidate>
    <label class="field">
      <span class="field-label">Название</span>
      <input name="name" type="text" maxlength="120" placeholder="Например, Спирт-сырец" value="${esc(existing?.name || "")}" autocomplete="off">
    </label>
    <div class="field-row">
      <label class="field">
        <span class="field-label">Категория</span>
        <select name="category">${categoryOptions}</select>
      </label>
      <label class="field">
        <span class="field-label">Единица</span>
        <select name="unit">${unitOptions}</select>
      </label>
    </div>
    <div class="field-row">
      <label class="field" id="qty-field">
        <span class="field-label">Количество${existing ? "" : ", сейчас"}</span>
        <input name="qty" type="number" inputmode="decimal" step="any" min="0" placeholder="например, 5" value="${existing ? inputNumber(existing.qty) : ""}" autocomplete="off">
      </label>
      <label class="field${initialCategory.spirit ? "" : " is-hidden"}" id="abv-field">
        <span class="field-label">Крепость, %</span>
        <input name="abv" type="number" inputmode="decimal" step="any" min="0.1" max="100" placeholder="например, 48" value="${esc(initialAbv)}" autocomplete="off">
      </label>
    </div>
    <label class="field">
      <span class="field-label">Минимальный остаток <span class="optional">необязательно</span></span>
      <input name="minQty" type="number" inputmode="decimal" step="any" min="0" placeholder="для предупреждения «мало»" value="${existing?.minQty ? inputNumber(existing.minQty) : ""}" autocomplete="off">
      <span class="field-hint">Когда остаток опустится до этого числа или ниже, позиция будет отмечена как «мало».</span>
    </label>
    <label class="field">
      <span class="field-label">Комментарий <span class="optional">необязательно</span></span>
      <textarea name="notes" rows="2" maxlength="600" placeholder="Партия, условия хранения, срок...">${esc(existing?.notes || "")}</textarea>
    </label>
    ${existing ? '<p class="field-hint">Если изменить количество здесь, разница попадёт в журнал как ручная корректировка. Для обычных операций используйте «Приход» и «Расход».</p>' : ""}
    <div class="form-error" id="item-error"></div>
    <div class="form-actions">
      <button class="btn btn-secondary" type="button" data-close>Отмена</button>
      <button class="btn btn-primary" type="submit">${existing ? "Сохранить" : "Добавить позицию"}</button>
    </div>
  </form>`;
  const sheet = openSheet({
    title: existing ? "Редактировать позицию" : "Новая позиция",
    subtitle: existing ? "Изменения сохранятся в журнале" : "Запишите, что есть в запасах — остальное добавите операциями.",
    body
  });
  const form = sheet.body.querySelector("#item-form");
  const errorEl = form.querySelector("#item-error");
  const categorySelect = form.elements.namedItem("category");
  const unitSelect = form.elements.namedItem("unit");
  const abvField = form.querySelector("#abv-field");
  const qtyField = form.querySelector("#qty-field");
  const abvInput = form.elements.namedItem("abv");

  const syncCategory = (keepValues) => {
    const category = S.categoryById(categorySelect.value) || S.categoryById("other");
    const previousUnit = keepValues ? unitSelect.value : "";
    unitSelect.innerHTML = category.units
      .map((unit) => `<option value="${esc(unit)}">${esc(unit)}</option>`)
      .join("");
    unitSelect.value = category.units.includes(previousUnit) ? previousUnit : category.defaultUnit;
    abvField.classList.toggle("is-hidden", !category.spirit);
    qtyField.classList.toggle("is-wide", !category.spirit);
    if (!category.spirit) abvInput.value = "";
  };

  categorySelect.addEventListener("change", () => {
    const previousUnit = unitSelect.value;
    const category = S.categoryById(categorySelect.value) || S.categoryById("other");
    unitSelect.innerHTML = category.units
      .map((unit) => `<option value="${esc(unit)}">${esc(unit)}</option>`)
      .join("");
    unitSelect.value = category.units.includes(previousUnit) ? previousUnit : category.defaultUnit;
    abvField.classList.toggle("is-hidden", !category.spirit);
    qtyField.classList.toggle("is-wide", !category.spirit);
    if (!category.spirit) abvInput.value = "";
    else if (!abvInput.value && existing?.abv && category.spirit) abvInput.value = inputNumber(existing.abv);
  });

  // Apply initial layout (existing item might have a non-spirit category).
  syncCategory(true);
  if (existing && initialCategory.spirit) abvInput.value = initialAbv;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFormError(errorEl);
    const data = new FormData(form);
    const category = S.categoryById(data.get("category"));
    const input = {
      name: data.get("name"),
      category: data.get("category"),
      unit: data.get("unit"),
      qty: data.get("qty"),
      abv: category?.spirit ? data.get("abv") : null,
      minQty: data.get("minQty"),
      notes: data.get("notes")
    };
    try {
      if (existing) {
        S.updateItem(state, existing.id, input);
        closeModal();
        commit("Позиция обновлена", "check");
      } else {
        S.createItem(state, input);
        closeModal();
        commit("Позиция добавлена", "check");
      }
    } catch (error) {
      showFormError(errorEl, error.message || "Не удалось сохранить позицию.");
    }
  });
  focusSheetField(sheet, 'input[name="name"]');
}

function openOperationModal(itemId, type) {
  const item = state.items.find((candidate) => candidate.id === itemId);
  if (!item) {
    toast("Позиция не найдена.", "error");
    return;
  }
  if (!["in", "out", "loss"].includes(type)) return;
  const configs = {
    in: {
      title: "Приход",
      subtitle: "Добавляем остаток в позицию.",
      label: "Сколько добавить",
      confirm: "Добавить",
      placeholder: "Закупка, перегон, возврат...",
      toast: "Приход записан",
      icon: "arrowDown"
    },
    out: {
      title: "Расход",
      subtitle: "Списываем использованное количество.",
      label: "Сколько списать",
      confirm: "Списать",
      placeholder: "Закладка браги, розлив...",
      toast: "Расход записан",
      icon: "arrowUp"
    },
    loss: {
      title: "Списание потерь",
      subtitle: "Недостача, потери при перегонке или испортившийся остаток.",
      label: "Сколько списать",
      confirm: "Списать потери",
      placeholder: "Потери при перегонке...",
      toast: "Списание записано",
      icon: "alert"
    }
  };
  const config = configs[type];
  const body = `<form id="operation-form" class="form" novalidate>
    <div class="op-banner"><span>Сейчас в наличии</span><strong>${fmtQty(item.qty)} ${esc(item.unit)}</strong></div>
    <label class="field">
      <span class="field-label">${config.label}, ${esc(item.unit)}</span>
      <input name="amount" type="number" inputmode="decimal" step="any" min="0" ${type !== "in" ? `max="${inputNumber(item.qty)}"` : ""} placeholder="например, 1" autocomplete="off">
    </label>
    <label class="field">
      <span class="field-label">Комментарий <span class="optional">необязательно</span></span>
      <input name="note" type="text" maxlength="160" placeholder="${esc(config.placeholder)}" autocomplete="off">
    </label>
    <div class="form-error" id="operation-error"></div>
    <div class="form-actions">
      <button class="btn btn-secondary" type="button" data-close>Отмена</button>
      <button class="btn btn-primary" type="submit">${config.confirm}</button>
    </div>
  </form>`;
  const sheet = openSheet({ title: `${config.title}: ${item.name}`, subtitle: config.subtitle, body });
  const form = sheet.body.querySelector("#operation-form");
  const errorEl = form.querySelector("#operation-error");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFormError(errorEl);
    const data = new FormData(form);
    try {
      S.applyOperation(state, item.id, type, data.get("amount"), data.get("note"));
      closeModal();
      commit(config.toast, config.icon);
    } catch (error) {
      showFormError(errorEl, error.message || "Не удалось записать операцию.");
    }
  });
  focusSheetField(sheet, 'input[name="amount"]');
}

function openProcessModal(sourceId) {
  const source = state.items.find((candidate) => candidate.id === sourceId);
  if (!source) {
    toast("Позиция не найдена.", "error");
    return;
  }
  if (!S.isVolumeUnit(source.unit) || !(source.abv > 0)) {
    toast("Для перегонки нужна объёмная позиция с указанной крепостью.", "error");
    return;
  }
  const productOptions = S.PRODUCT_CATEGORIES
    .map((id) => S.categoryById(id))
    .filter(Boolean)
    .map((category) => `<option value="${category.id}"${category.id === "distillate" ? " selected" : ""}>${esc(category.label)}</option>`)
    .join("");
  const body = `<form id="process-form" class="form" novalidate>
    <div class="op-banner"><span>Исходник: ${fmtQty(source.qty)} ${esc(source.unit)} · ${fmtAbv(source.abv)}</span><strong>${fmtN(S.itemAbsoluteAlcohol(source) || 0, 2)} л АС</strong></div>
    <div class="field-row">
      ${numberField({ name: "amount", label: "Переработать", unit: source.unit, placeholder: "например, 10", min: "0" })}
      <label class="field">
        <span class="field-label">Категория продукта</span>
        <select name="productCategory">${productOptions}</select>
      </label>
    </div>
    <label class="field">
      <span class="field-label">Название продукта <span class="optional">необязательно</span></span>
      <input name="productName" type="text" maxlength="120" placeholder="Например, Дистиллят пшеничный" autocomplete="off">
      <span class="field-hint">Если оставить пустым, позиция получит название по категории. Продукт с таким же названием, категорией и крепостью пополнит существующую позицию.</span>
    </label>
    <div class="field-row">
      ${numberField({ name: "productQty", label: "Объём продукта", unit: source.unit, placeholder: "например, 3,5", min: "0" })}
      ${numberField({ name: "productAbv", label: "Крепость продукта", unit: "%", placeholder: "например, 60", min: "0.1" })}
    </div>
    <label class="field">
      <span class="field-label">Комментарий <span class="optional">необязательно</span></span>
      <input name="note" type="text" maxlength="160" placeholder="Вторая перегонка, дробный отбор..." autocomplete="off">
    </label>
    <p class="calc-note">Спирт в исходнике и продукте пересчитывается по объёму и крепости. Разница списывается как потери по абсолютному спирту; остаток исходника уменьшится на указанный объём.</p>
    <div class="form-error" id="process-error"></div>
    <div class="form-actions">
      <button class="btn btn-secondary" type="button" data-close>Отмена</button>
      <button class="btn btn-primary" type="submit">Записать перегонку</button>
    </div>
  </form>`;
  const sheet = openSheet({ title: `Перегонка: ${source.name}`, subtitle: "Списываем исходник и принимаем продукт в запасы.", body });
  const form = sheet.body.querySelector("#process-form");
  const errorEl = form.querySelector("#process-error");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFormError(errorEl);
    const data = new FormData(form);
    try {
      const result = S.processItem(state, source.id, {
        amount: data.get("amount"),
        productName: data.get("productName"),
        productCategory: data.get("productCategory"),
        productQty: data.get("productQty"),
        productAbv: data.get("productAbv"),
        note: data.get("note")
      });
      closeModal();
      commit(`Перегонка записана: ${fmtQty(result.product.qty)} ${result.product.unit} «${result.product.name}»`, "flask");
    } catch (error) {
      showFormError(errorEl, error.message || "Не удалось записать перегонку.");
    }
  });
  focusSheetField(sheet, 'input[name="amount"]');
}

function openTransferModal(sourceId) {
  const source = state.items.find((candidate) => candidate.id === sourceId);
  if (!source) {
    toast("Позиция не найдена.", "error");
    return;
  }
  const targets = S.compatibleTransferCategories(source);
  if (targets.length === 0) {
    toast(`Нет подходящей категории для единицы «${source.unit}»${source.abv ? "" : " без крепости"}.`, "error");
    return;
  }
  const targetOptions = targets
    .map((category) => `<option value="${category.id}">${esc(category.label)}</option>`)
    .join("");
  const body = `<form id="transfer-form" class="form" novalidate>
    <div class="op-banner"><span>Сейчас в наличии</span><strong>${fmtQty(source.qty)} ${esc(source.unit)}</strong></div>
    <div class="field-row">
      ${numberField({ name: "amount", label: "Сколько переместить", unit: source.unit, placeholder: "например, 1", min: "0" })}
      <label class="field">
        <span class="field-label">Куда переместить</span>
        <select name="targetCategory">${targetOptions}</select>
      </label>
    </div>
    <label class="field">
      <span class="field-label">Название новой позиции</span>
      <input name="name" type="text" maxlength="120" value="${esc(source.name)}" autocomplete="off">
    </label>
    <label class="field">
      <span class="field-label">Комментарий <span class="optional">необязательно</span></span>
      <input name="note" type="text" maxlength="160" placeholder="Например, перелито в новую тару..." autocomplete="off">
    </label>
    <p class="calc-note">Остаток исходной позиции уменьшится на выбранное количество. В указанной категории появится новая позиция; крепость переносится, если она есть и новая категория — спиртовая.</p>
    <div class="form-error" id="transfer-error"></div>
    <div class="form-actions">
      <button class="btn btn-secondary" type="button" data-close>Отмена</button>
      <button class="btn btn-primary" type="submit">Переместить</button>
    </div>
  </form>`;
  const sheet = openSheet({ title: `Переместить: ${source.name}`, subtitle: "Остаток переезжает в новую категорию.", body });
  const form = sheet.body.querySelector("#transfer-form");
  const errorEl = form.querySelector("#transfer-error");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFormError(errorEl);
    const data = new FormData(form);
    try {
      const result = S.transferItem(state, source.id, {
        amount: data.get("amount"),
        targetCategory: data.get("targetCategory"),
        name: data.get("name"),
        note: data.get("note")
      });
      closeModal();
      commit(`Перемещено: ${fmtQty(result.moved.qty)} ${result.moved.unit} → «${result.moved.name}»`, "transfer");
    } catch (error) {
      showFormError(errorEl, error.message || "Не удалось переместить остаток.");
    }
  });
  focusSheetField(sheet, 'input[name="amount"]');
}

async function deleteItemFlow(id) {
  const item = state.items.find((candidate) => candidate.id === id);
  if (!item) return;
  const ok = await confirmDialog({
    title: "Удалить позицию?",
    text: `Позиция «${item.name}» (${fmtQty(item.qty)} ${item.unit}) будет удалена из запасов. История операций в журнале сохранится.`,
    confirmLabel: "Удалить",
    danger: true
  });
  if (!ok) return;
  try {
    S.deleteItem(state, id);
    closeModal();
    commit("Позиция удалена", "trash");
  } catch (error) {
    toast(error.message || "Не удалось удалить позицию.", "error");
  }
}

// ---------- Calculators ----------

function numField(name, label, unit = "", value = "", placeholder = "", hint = "") {
  return numberField({ name, label, unit, value, placeholder, hint });
}

function calcFieldsHtml(id, mode = "mix") {
  if (id === "sugar") {
    return `<div class="field-row">
        ${numField("sugarKg", "Сахар", "кг", "", "например, 5")}
        ${numField("waterL", "Вода", "л", "", "например, 20")}
      </div>
      <div class="field-row">
        ${numField("yeastG", "Дрожжи", "г", "", "например, 100")}
        ${numField("lossPct", "Потери", "%", "15", "15")}
      </div>
      <p class="field-hint">Теоретический максимум — 0,683 л абсолютного спирта на 1 кг сахара. Потери задайте свои: обычно это головы, хвосты и потери при перегонке.</p>`;
  }
  if (id === "dilute") {
    return `<div class="field-row">
        ${numField("volumeL", "Объём спирта", "л", "", "например, 5")}
        ${numField("strengthPct", "Исходная крепость", "%", "", "например, 60")}
      </div>
      ${numField("targetPct", "Нужная крепость", "%", "40", "например, 40")}`;
  }
  if (id === "blend") {
    if (mode === "reach") {
      return `<div class="field-row">
          ${numField("volume1L", "Объём исходного", "л", "", "например, 5")}
          ${numField("strength1Pct", "Крепость исходного", "%", "", "например, 60")}
        </div>
        <div class="field-row">
          ${numField("strength2Pct", "Крепость добавляемого", "% (0 — вода)", "0", "0", "Для воды — 0.")}
          ${numField("targetPct", "Целевая крепость", "%", "40", "например, 40")}
        </div>`;
    }
    return `<div class="field-row">
        ${numField("volume1L", "Объём первого", "л", "", "например, 5")}
        ${numField("strength1Pct", "Крепость первого", "%", "", "например, 60")}
      </div>
      <div class="field-row">
        ${numField("volume2L", "Объём второго", "л", "", "например, 2")}
        ${numField("strength2Pct", "Крепость второго", "% (0 — вода)", "", "например, 40")}
      </div>`;
  }
  if (id === "absolute") {
    return `<div class="field-row">
      ${numField("volumeL", "Объём", "л", "", "например, 5")}
      ${numField("strengthPct", "Крепость", "%", "", "например, 60")}
    </div>`;
  }
  if (id === "fractions") {
    return `<div class="field-row">
        ${numField("volumeL", "Объём спирта", "л", "", "например, 10")}
        ${numField("strengthPct", "Крепость", "%", "", "например, 60")}
      </div>
      <div class="field-row">
        ${numField("headsPct", "Головы", "% от АС", "8", "8")}
        ${numField("tailsPct", "Хвосты", "% от АС", "20", "20")}
      </div>
      <p class="field-hint">8% и 20% — только стартовый пример, а не рекомендация. Подставьте доли, принятые в вашей технологии.</p>`;
  }
  return `<div class="field-row">
      ${numField("volumeL", "Объём исходного", "л", "", "например, 10")}
      ${numField("strengthPct", "Крепость исходного", "%", "", "например, 48")}
    </div>
    <div class="field-row">
      ${numField("targetPct", "Крепость продукта", "%", "40", "например, 40")}
      ${numField("lossPct", "Потери", "%", "10", "10")}
    </div>`;
}

function calcRequiredFields(id, mode) {
  switch (id) {
    case "sugar":
      return ["sugarKg", "waterL", "lossPct"];
    case "dilute":
      return ["volumeL", "strengthPct", "targetPct"];
    case "blend":
      return mode === "reach"
        ? ["volume1L", "strength1Pct", "strength2Pct", "targetPct"]
        : ["volume1L", "strength1Pct", "volume2L", "strength2Pct"];
    case "absolute":
      return ["volumeL", "strengthPct"];
    case "fractions":
      return ["volumeL", "strengthPct", "headsPct", "tailsPct"];
    case "yield":
      return ["volumeL", "strengthPct", "targetPct", "lossPct"];
    default:
      return [];
  }
}

function updateCalcForm(form) {
  const id = form.dataset.calc;
  const mode = form.dataset.mode || "mix";
  const resultEl = form.querySelector("#calc-result");
  if (!resultEl) return;
  const get = (name) => {
    const field = form.elements.namedItem(name);
    return field ? field.value : "";
  };
  const required = calcRequiredFields(id, mode);
  if (required.some((name) => !String(get(name)).trim())) {
    resultEl.className = "calc-result is-empty";
    resultEl.textContent = "Заполните поля — результат появится сразу.";
    return;
  }
  try {
    const data = computeCalc(id, mode, get);
    resultEl.className = "calc-result";
    resultEl.innerHTML = renderCalcResult(id, mode, data);
  } catch (error) {
    resultEl.className = "calc-result is-error";
    resultEl.textContent = error.message || "Проверьте введённые значения.";
  }
}

function computeCalc(id, mode, get) {
  switch (id) {
    case "sugar":
      return C.sugarMash({ sugarKg: get("sugarKg"), waterL: get("waterL"), yeastG: get("yeastG") || 0, lossPct: get("lossPct") });
    case "dilute":
      return C.dilute({ volumeL: get("volumeL"), strengthPct: get("strengthPct"), targetPct: get("targetPct") });
    case "blend":
      return mode === "reach"
        ? C.addToReach({
            volume1L: get("volume1L"),
            strength1Pct: get("strength1Pct"),
            strength2Pct: get("strength2Pct"),
            targetPct: get("targetPct")
          })
        : C.mixTwo({
            volume1L: get("volume1L"),
            strength1Pct: get("strength1Pct"),
            volume2L: get("volume2L"),
            strength2Pct: get("strength2Pct")
          });
    case "absolute":
      return C.absoluteAlcohol({ volumeL: get("volumeL"), strengthPct: get("strengthPct") });
    case "fractions":
      return C.fractionCut({
        volumeL: get("volumeL"),
        strengthPct: get("strengthPct"),
        headsPct: get("headsPct"),
        tailsPct: get("tailsPct")
      });
    case "yield":
      return C.yieldAfter({
        volumeL: get("volumeL"),
        strengthPct: get("strengthPct"),
        targetPct: get("targetPct"),
        lossPct: get("lossPct")
      });
    default:
      throw new Error("Калькулятор не найден.");
  }
}

function resultRows(rows) {
  return `<div class="result-rows">${rows.map(([label, value]) => `<div class="result-row"><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`).join("")}</div>`;
}

function renderCalcResult(id, mode, data) {
  if (id === "sugar") {
    const rows = [
      ["Теоретический максимум", `${fmtN(data.theoreticalAsL, 2)} л АС`],
      ["Объём браги, примерно", `${fmtN(data.mashVolumeL, 1)} л`],
      ["Крепость браги, примерно", `≈ ${fmtN(data.estimatedAbv, 1)}%`],
      ["Гидромодуль", `1 : ${fmtN(data.hydration, 1)}`],
      ["Выход при 40%", `${fmtN(data.yield40L, 2)} л`]
    ];
    if (data.yeastG > 0) rows.push(["Дрожжи", `${fmtN(data.yeastPerKgG, 1)} г на кг сахара`]);
    return `<div class="result-kicker">Практический выход</div>
      <div class="result-main"><strong>${fmtN(data.practicalAsL, 2)}</strong><span>л абсолютного спирта</span></div>
      ${resultRows(rows)}
      <p class="calc-note">Расчёт ориентировочный: объём браги и крепость посчитаны приблизительно, без учёта конкретных дрожжей и условий брожения. Проверяйте плотность и крепость измерениями.</p>`;
  }
  if (id === "dilute") {
    return `<div class="result-kicker">Добавить воды</div>
      <div class="result-main"><strong>${fmtN(data.waterToAddL, 2)}</strong><span>л воды</span></div>
      ${resultRows([
        ["Итоговый объём", `${fmtN(data.targetVolumeL, 2)} л`],
        ["Целевая крепость", `${fmtN(data.targetPct, 1)}%`],
        ["Абсолютный спирт не меняется", `${fmtN(data.absoluteL, 2)} л АС`]
      ])}
      <p class="calc-note">Без учёта контракции (сжатия объёма при смешивании). Добавляйте воду частями и проверяйте крепость ареометром при 20 °C.</p>`;
  }
  if (id === "blend") {
    if (mode === "reach") {
      return `<div class="result-kicker">Добавить второго компонента</div>
        <div class="result-main"><strong>${fmtN(data.volume2L, 2)}</strong><span>л добавить</span></div>
        ${resultRows([
          ["Итоговый объём", `${fmtN(data.totalVolumeL, 2)} л`],
          ["Итоговая крепость", `${fmtN(data.targetPct, 1)}%`],
          ["Абсолютный спирт", `${fmtN(data.absoluteL, 2)} л АС`]
        ])}
        <p class="calc-note">Объём добавки ориентировочный, без учёта контракции. Если добавляете воду, укажите крепость второго компонента 0%.</p>`;
    }
    return `<div class="result-kicker">Крепость смеси</div>
      <div class="result-main"><strong>${fmtN(data.resultStrengthPct, 1)}</strong><span>% об.</span></div>
      ${resultRows([
        ["Итоговый объём", `${fmtN(data.totalVolumeL, 2)} л`],
        ["Абсолютный спирт", `${fmtN(data.absoluteL, 2)} л АС`]
      ])}
      <p class="calc-note">Без учёта контракции. Для точной крепости измерьте смесь ареометром после выравнивания температуры.</p>`;
  }
  if (id === "absolute") {
    return `<div class="result-kicker">Содержится чистого спирта</div>
      <div class="result-main"><strong>${fmtN(data.absoluteL, 2)}</strong><span>л абсолютного спирта</span></div>
      ${resultRows([
        ["Масса чистого спирта", `${fmtN(data.pureAlcoholMassKg, 2)} кг`],
        ["Плотность этанола", "0,789 кг/л при 20 °C"]
      ])}
      <p class="calc-note">Абсолютный спирт (АС) = объём раствора × объёмная доля спирта. Масса чистого спирта — справочная величина.</p>`;
  }
  if (id === "fractions") {
    const bar =
      data.totalAsL > 0
        ? `<div class="composition-bar" aria-hidden="true">
            <span class="seg-heads" style="width:${data.headsPct}%"></span>
            <span class="seg-body" style="width:${data.bodyPct}%"></span>
            <span class="seg-tails" style="width:${data.tailsPct}%"></span>
          </div>`
        : "";
    return `<div class="result-kicker">Тело — в отбор</div>
      <div class="result-main"><strong>${fmtN(data.bodyAsL, 2)}</strong><span>л абсолютного спирта</span></div>
      ${bar}
      ${resultRows([
        ["Головы", `${fmtN(data.headsAsL, 2)} л АС ≈ ${fmtN(data.headsEqL, 2)} л при исходной крепости`],
        ["Тело", `${fmtN(data.bodyAsL, 2)} л АС ≈ ${fmtN(data.bodyEqL, 2)} л при исходной крепости`],
        ["Хвосты", `${fmtN(data.tailsAsL, 2)} л АС ≈ ${fmtN(data.tailsEqL, 2)} л при исходной крепости`],
        ["Всего в спирте", `${fmtN(data.totalAsL, 2)} л АС`]
      ])}
      <p class="calc-note">Доли задаёте вы: 8% и 20% — только пример, а не рекомендация. Реальные головы и хвосты отбирают при разной крепости, поэтому объёмы при исходной крепости — эквивалент. Головы и хвосты не предназначены для употребления внутрь.</p>`;
  }
  if (id === "yield") {
    return `<div class="result-kicker">Ожидаемый продукт</div>
      <div class="result-main"><strong>${fmtN(data.productL, 2)}</strong><span>л при ${fmtN(data.productPct, 1)}%</span></div>
      ${resultRows([
        ["Исходный абсолютный спирт", `${fmtN(data.inputAsL, 2)} л АС`],
        ["Потери", `${fmtN(data.lostAsL, 2)} л АС`],
        ["Останется спирта", `${fmtN(data.retainedAsL, 2)} л АС`],
        ["Крепость продукта", `${fmtN(data.productPct, 1)}%`]
      ])}
      <p class="calc-note">Расчёт без учёта контракции и особенностей оборудования; процент потерь задаётся вручную и ориентировочный.</p>`;
  }
  return "";
}

function collectFormValues(form) {
  const values = {};
  form.querySelectorAll("input[name], select[name]").forEach((field) => {
    values[field.name] = field.value;
  });
  return values;
}

function fillFormValues(container, values) {
  container.querySelectorAll("input[name]").forEach((field) => {
    if (Object.prototype.hasOwnProperty.call(values, field.name) && field.value === "") {
      field.value = values[field.name];
    }
  });
}

function openCalculator(id) {
  const definition = CALCULATORS.find((calculator) => calculator.id === id);
  if (!definition) return;
  const initialMode = id === "blend" ? "mix" : "mix";
  const modeSwitch =
    id === "blend"
      ? `<div class="mode-switch" id="blend-mode-switch" role="group" aria-label="Режим расчёта">
          <button type="button" class="is-active" data-calc-mode="mix">Смешать объёмы</button>
          <button type="button" data-calc-mode="reach">Добрать до крепости</button>
        </div>`
      : "";
  const body = `<form id="calc-form" class="form" data-calc="${id}" data-mode="${initialMode}" novalidate>
    ${modeSwitch}
    <div class="calc-fields" id="calc-fields-wrap">${calcFieldsHtml(id, initialMode)}</div>
    <div class="calc-result is-empty" id="calc-result">Заполните поля — результат появится сразу.</div>
  </form>`;
  const sheet = openSheet({ title: definition.title, subtitle: definition.subtitle, body });
  const form = sheet.body.querySelector("#calc-form");
  form.addEventListener("input", () => updateCalcForm(form));
  form.addEventListener("submit", (event) => event.preventDefault());
  form.addEventListener("click", (event) => {
    const modeButton = event.target.closest("[data-calc-mode]");
    if (!modeButton) return;
    event.preventDefault();
    const previous = collectFormValues(form);
    const nextMode = modeButton.dataset.calcMode;
    form.dataset.mode = nextMode;
    form.querySelectorAll("[data-calc-mode]").forEach((button) => {
      button.classList.toggle("is-active", button === modeButton);
    });
    const wrap = form.querySelector("#calc-fields-wrap");
    wrap.innerHTML = calcFieldsHtml(id, nextMode);
    fillFormValues(wrap, previous);
    updateCalcForm(form);
  });
  updateCalcForm(form);
  focusSheetField(sheet, 'input[name="sugarKg"], input[name="volumeL"]');
}

function renderCalcView() {
  const cards = CALCULATORS.map(
    (calculator) => `<button class="calc-card" type="button" data-action="open-calc" data-calc="${calculator.id}">
      <span class="calc-icon">${icon(calculator.icon)}</span>
      <span class="calc-main"><strong>${esc(calculator.title)}</strong><span>${esc(calculator.desc)}</span></span>
      <span class="chev">${icon("chevron")}</span>
    </button>`
  ).join("");
  return `<div class="page">
    <section class="section">
      <div class="section-head"><div><h2>Калькуляторы</h2><p class="section-sub">Расчёты работают офлайн. Результаты ориентировочные — сверяйтесь с измерениями.</p></div></div>
      <div class="calc-grid">${cards}</div>
      <p class="settings-list-note">Все вычисления происходят на устройстве и никуда не отправляются.</p>
    </section>
  </div>`;
}

// ---------- Recipes ----------

function ingredientRowsHtml(recipe, factor = 1) {
  if (!recipe.ingredients.length) {
    return `<div class="ingredient-row"><span>Ингредиенты не указаны</span></div>`;
  }
  return recipe.ingredients
    .map(
      (ingredient) =>
        `<div class="ingredient-row"><span>${esc(ingredient.name)}</span><strong>${fmtQty(ingredient.qty * factor)} ${esc(ingredient.unit)}</strong></div>`
    )
    .join("");
}

function renderRecipesView() {
  if (state.recipes.length === 0) {
    return `<div class="page">
      <section class="section">
        <div class="section-head"><div><h2>Рецепты</h2><p class="section-sub">Браги, настойки, купажи и готовые напитки. Состав можно пересчитать на нужный объём.</p></div></div>
        <div class="empty">
          <span class="empty-icon">${icon("recipes")}</span>
          <h3>Рецептов пока нет</h3>
          <p>Запишите проверенный рецепт браги или настойки: ингредиенты, технологию и заметки. Потом его можно будет пересчитать на другой объём.</p>
          <button class="btn btn-primary" type="button" data-action="add-recipe">${icon("plus")}<span>Новый рецепт</span></button>
        </div>
      </section>
    </div>`;
  }
  const cards = state.recipes
    .map((recipe) => {
      const kind = S.recipeKindById(recipe.kind);
      const preview = recipe.ingredients.length
        ? recipe.ingredients.map((ingredient) => `${ingredient.name} ${fmtQty(ingredient.qty)} ${ingredient.unit}`).join(" · ")
        : "Ингредиенты не указаны";
      return `<button class="recipe-card" type="button" data-action="open-recipe" data-id="${esc(recipe.id)}">
        <span class="recipe-top"><span class="kind-chip">${esc(kind.label)}</span><span class="recipe-output">${recipe.outputL ? `на ${fmtQty(recipe.outputL)} л` : "объём не указан"}</span></span>
        <span class="recipe-name">${esc(recipe.name)}</span>
        <span class="recipe-ingredients">${esc(preview)}</span>
      </button>`;
    })
    .join("");
  return `<div class="page">
    <section class="section">
      <div class="section-head"><div><h2>Рецепты</h2><p class="section-sub">Нажмите на рецепт, чтобы пересчитать состав или запланировать выдержку.</p></div><button class="btn btn-primary btn-small section-add" type="button" data-action="add-recipe">${icon("plus")}<span>Новый</span></button></div>
      <div class="list-stack">${cards}</div>
    </section>
  </div>`;
}

function openRecipe(id) {
  const recipe = state.recipes.find((candidate) => candidate.id === id);
  if (!recipe) {
    toast("Рецепт не найден.", "error");
    return;
  }
  const kind = S.recipeKindById(recipe.kind);
  const body = `<div class="detail-block">
      <h4>Ингредиенты</h4>
      ${
        recipe.outputL
          ? `<div class="scale-box">
              <label for="recipe-scale">Пересчитать на, л
                <input id="recipe-scale" type="number" inputmode="decimal" step="any" min="0.01" value="${inputNumber(recipe.outputL)}" aria-label="Объём для пересчёта, л">
              </label>
              <span class="scale-note">Базовый состав — на ${fmtQty(recipe.outputL)} л. Количество ингредиентов меняется пропорционально.</span>
            </div>`
          : `<p class="field-hint" style="margin:0 0 8px">Базовый выход не указан — состав показан как есть. Укажите объём в рецепте, чтобы пересчитывать ингредиенты.</p>`
      }
      <div class="ingredient-list" id="recipe-ingredients-detail">${ingredientRowsHtml(recipe, 1)}</div>
    </div>
    ${
      recipe.steps
        ? `<div class="detail-block"><h4>Технология</h4><p class="text-block">${esc(recipe.steps)}</p></div>`
        : ""
    }
    ${recipe.notes ? `<div class="detail-block"><h4>Заметки</h4><p class="text-block">${esc(recipe.notes)}</p></div>` : ""}
    <div class="sheet-actions">
      <button class="btn btn-primary is-wide" type="button" data-action="recipe-to-aging" data-id="${esc(recipe.id)}">${icon("clock")}<span>Запланировать выдержку</span></button>
      <button class="btn btn-secondary" type="button" data-action="edit-recipe" data-id="${esc(recipe.id)}">${icon("edit")}<span>Редактировать</span></button>
      <button class="btn btn-danger-ghost" type="button" data-action="delete-recipe" data-id="${esc(recipe.id)}">${icon("trash")}<span>Удалить</span></button>
    </div>`;
  const sheet = openSheet({
    title: recipe.name,
    subtitle: `${kind.label}${recipe.outputL ? ` · базовый выход ${fmtQty(recipe.outputL)} л` : ""}`,
    body
  });
  const scaleInput = sheet.body.querySelector("#recipe-scale");
  if (scaleInput) {
    scaleInput.addEventListener("input", () => {
      const value = S.toNumber(scaleInput.value);
      const factor = value && value > 0 ? value / recipe.outputL : 1;
      const list = sheet.body.querySelector("#recipe-ingredients-detail");
      if (list) list.innerHTML = ingredientRowsHtml(recipe, factor);
    });
  }
}

function ingredientEditorRow(ingredient = { name: "", qty: "", unit: "г" }) {
  const unitOptions = S.INGREDIENT_UNITS.map(
    (unit) => `<option value="${esc(unit)}"${unit === ingredient.unit ? " selected" : ""}>${esc(unit)}</option>`
  ).join("");
  return `<div class="ingredient-edit-row">
    <input name="ingredientName" type="text" maxlength="80" placeholder="Ингредиент" value="${esc(ingredient.name || "")}" aria-label="Название ингредиента" autocomplete="off">
    <input name="ingredientQty" type="number" inputmode="decimal" step="any" min="0" placeholder="Кол-во" value="${ingredient.qty === 0 ? "0" : inputNumber(ingredient.qty)}" aria-label="Количество ингредиента">
    <select name="ingredientUnit" aria-label="Единица ингредиента">${unitOptions}</select>
    <button class="ingredient-remove" type="button" aria-label="Убрать ингредиент">${icon("close")}</button>
  </div>`;
}

function openRecipeForm(existing = null) {
  const base = existing || {
    name: "",
    kind: "mash",
    outputL: null,
    ingredients: [],
    steps: "",
    notes: ""
  };
  const kindOptions = S.RECIPE_KINDS.map(
    (kind) => `<option value="${kind.id}"${kind.id === base.kind ? " selected" : ""}>${esc(kind.label)}</option>`
  ).join("");
  const body = `<form id="recipe-form" class="form" novalidate>
    <label class="field">
      <span class="field-label">Название</span>
      <input name="name" type="text" maxlength="120" placeholder="Например, Сахарная брага 1:5" value="${esc(base.name)}" autocomplete="off">
    </label>
    <div class="field-row">
      <label class="field">
        <span class="field-label">Тип</span>
        <select name="kind">${kindOptions}</select>
      </label>
      ${numberField({ name: "outputL", label: "Базовый выход", unit: "л", placeholder: "например, 25", value: base.outputL ? inputNumber(base.outputL) : "", min: "0" })}
    </div>
    <div class="field">
      <span class="field-label">Ингредиенты <span class="optional">на базовый выход</span></span>
      <div class="ingredients-editor" id="ingredients-editor">${(base.ingredients.length ? base.ingredients : [{}]).map((ingredient) => ingredientEditorRow(ingredient)).join("")}</div>
      <button class="add-row-btn" type="button" id="add-ingredient">${icon("plus")}<span>Добавить ингредиент</span></button>
      <p class="field-hint">Базовый выход нужен, чтобы в карточке рецепта пересчитывать состав на другой объём.</p>
    </div>
    <label class="field">
      <span class="field-label">Технология <span class="optional">необязательно</span></span>
      <textarea name="steps" rows="4" maxlength="4000" placeholder="Шаги по порядку...">${esc(base.steps)}</textarea>
    </label>
    <label class="field">
      <span class="field-label">Заметки <span class="optional">необязательно</span></span>
      <textarea name="notes" rows="2" maxlength="1500" placeholder="Наблюдения, сроки, вкусовые правки...">${esc(base.notes)}</textarea>
    </label>
    <div class="form-error" id="recipe-error"></div>
    <div class="form-actions">
      <button class="btn btn-secondary" type="button" data-close>Отмена</button>
      <button class="btn btn-primary" type="submit">${existing ? "Сохранить" : "Создать рецепт"}</button>
    </div>
  </form>`;
  const sheet = openSheet({
    title: existing ? "Редактировать рецепт" : "Новый рецепт",
    subtitle: existing ? "Изменения сохранятся сразу" : "Ингредиенты можно добавить сейчас или позже.",
    body
  });
  const form = sheet.body.querySelector("#recipe-form");
  const errorEl = form.querySelector("#recipe-error");
  const editor = form.querySelector("#ingredients-editor");
  editor.addEventListener("click", (event) => {
    const removeButton = event.target.closest(".ingredient-remove");
    if (!removeButton) return;
    const row = removeButton.closest(".ingredient-edit-row");
    if (!row) return;
    if (editor.children.length > 1) {
      row.remove();
    } else {
      row.querySelectorAll("input").forEach((input) => {
        input.value = "";
      });
      row.querySelector("select").value = "г";
    }
  });
  form.querySelector("#add-ingredient").addEventListener("click", () => {
    editor.insertAdjacentHTML("beforeend", ingredientEditorRow());
    const rows = editor.querySelectorAll(".ingredient-edit-row");
    const lastRow = rows[rows.length - 1];
    if (lastRow) {
      const input = lastRow.querySelector('input[name="ingredientName"]');
      if (input) {
        try {
          input.focus({ preventScroll: false });
        } catch (error) {
          input.focus();
        }
      }
    }
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFormError(errorEl);
    const data = new FormData(form);
    const ingredients = [...editor.querySelectorAll(".ingredient-edit-row")]
      .map((row) => ({
        name: row.querySelector('input[name="ingredientName"]')?.value || "",
        qty: row.querySelector('input[name="ingredientQty"]')?.value || "",
        unit: row.querySelector('select[name="ingredientUnit"]')?.value || "г"
      }))
      .filter((ingredient) => ingredient.name.trim());
    const input = {
      name: data.get("name"),
      kind: data.get("kind"),
      outputL: data.get("outputL"),
      ingredients,
      steps: data.get("steps"),
      notes: data.get("notes")
    };
    try {
      if (existing) {
        S.updateRecipe(state, existing.id, input);
        closeModal();
        commit("Рецепт обновлён", "check");
      } else {
        S.createRecipe(state, input);
        closeModal();
        commit("Рецепт создан", "check");
      }
    } catch (error) {
      showFormError(errorEl, error.message || "Не удалось сохранить рецепт.");
    }
  });
  focusSheetField(sheet, 'input[name="name"]');
}

async function deleteRecipeFlow(id) {
  const recipe = state.recipes.find((candidate) => candidate.id === id);
  if (!recipe) return;
  const ok = await confirmDialog({
    title: "Удалить рецепт?",
    text: `Рецепт «${recipe.name}» будет удалён. Записи о выдержке и запасы останутся на месте.`,
    confirmLabel: "Удалить",
    danger: true
  });
  if (!ok) return;
  try {
    S.deleteRecipe(state, id);
    closeModal();
    commit("Рецепт удалён", "trash");
  } catch (error) {
    toast(error.message || "Не удалось удалить рецепт.", "error");
  }
}

// ---------- Aging ----------

function renderAgingView() {
  const now = S.todayStr();
  const entries = state.aging
    .map((entry) => ({ entry, info: S.agingInfo(entry, now) }))
    .sort((a, b) => {
      const byDate = a.info.readyDate.localeCompare(b.info.readyDate);
      return byDate !== 0 ? byDate : a.entry.name.localeCompare(b.entry.name, "ru", { sensitivity: "base" });
    });

  if (entries.length === 0) {
    return `<div class="page">
      <section class="section">
        <div class="section-head"><div><h2>Выдержка</h2><p class="section-sub">Настойки, ликёры, купажи и другие партии — с датой готовности и напоминанием.</p></div></div>
        <div class="empty">
          <span class="empty-icon">${icon("clock")}</span>
          <h3>Пока ничего не выдерживается</h3>
          <p>Добавьте партию, укажите дату начала и срок. «Амбар» подскажет, когда пробовать, и позволит выгрузить напоминание в календарь.</p>
          <button class="btn btn-primary" type="button" data-action="add-aging">${icon("plus")}<span>Добавить выдержку</span></button>
        </div>
      </section>
    </div>`;
  }

  const waitingCount = entries.filter((item) => item.info.status === "waiting").length;
  const readyCount = entries.length - waitingCount;
  const cards = entries
    .map(({ entry, info }) => {
      const linked = entry.itemId ? state.items.find((item) => item.id === entry.itemId) : null;
      const foot =
        info.daysLeft > 0
          ? `Осталось ${info.daysLeft} ${plural(info.daysLeft, "день", "дня", "дней")}`
          : info.daysLeft === 0
            ? "Готово сегодня"
            : `Готово ${-info.daysLeft} ${plural(-info.daysLeft, "день", "дня", "дней")} назад`;
      return `<button class="aging-card status-${info.status}" type="button" data-action="open-aging" data-id="${esc(entry.id)}">
        <span class="aging-top">
          <span class="aging-title-wrap">
            <span class="aging-name">${esc(entry.name)}</span>
            ${linked ? `<span class="aging-link">Запас: «${esc(linked.name)}»</span>` : entry.itemId ? '<span class="aging-link">Позиция удалена из запасов</span>' : ""}
          </span>
          <span class="status-chip status-${info.status}">${info.status === "ready" ? "Готово" : "Выдерживается"}</span>
        </span>
        <span class="aging-dates">
          <span>${fmtDate(info.startDate, false)}</span>
          <span class="arrow">→</span>
          <span>${fmtDate(info.readyDate)}</span>
          <span class="days-total">· ${info.durationDays} ${plural(info.durationDays, "день", "дня", "дней")}</span>
        </span>
        <span class="progress"><span style="width:${Math.round(info.progress * 100)}%"></span></span>
        <span class="aging-foot">
          <strong>${foot}</strong>
          ${linked ? `<span>В запасе: ${fmtQty(linked.qty)} ${esc(linked.unit)}</span>` : ""}
        </span>
      </button>`;
    })
    .join("");

  return `<div class="page">
    <section class="section">
      <div class="section-head"><div><h2>Выдержка</h2><p class="section-sub">Нажмите на партию, чтобы увидеть подробности, внести правки или добавить напоминание в календарь.</p></div><button class="btn btn-primary btn-small section-add" type="button" data-action="add-aging">${icon("plus")}<span>Добавить</span></button></div>
      <div class="aging-summary">
        <div><span>На выдержке</span><strong>${waitingCount}</strong></div>
        <div><span>Готово к дегустации</span><strong>${readyCount}</strong></div>
      </div>
      <div class="list-stack">${cards}</div>
    </section>
  </div>`;
}

function openAgingDetail(id) {
  const entry = state.aging.find((candidate) => candidate.id === id);
  if (!entry) {
    toast("Запись о выдержке не найдена.", "error");
    return;
  }
  const info = S.agingInfo(entry);
  const linked = entry.itemId ? state.items.find((item) => item.id === entry.itemId) : null;
  const statusText =
    info.daysLeft > 0
      ? `Осталось ${info.daysLeft} ${plural(info.daysLeft, "день", "дня", "дней")}`
      : info.daysLeft === 0
        ? "Готово сегодня"
        : `Готово ${-info.daysLeft} ${plural(-info.daysLeft, "день", "дня", "дней")} назад`;
  const body = `<div class="detail-hero">
      <div class="detail-metric"><span class="detail-label">Готовность</span><strong class="detail-value">${fmtDate(info.readyDate)}</strong></div>
      <div class="detail-metric"><span class="detail-label">Статус</span><strong class="detail-value" style="color:${info.status === "ready" ? "var(--success)" : "var(--copper-strong)"};font-size:17px">${esc(statusText)}</strong></div>
    </div>
    <div class="progress" style="margin-bottom:14px"><span style="width:${Math.round(info.progress * 100)}%"></span></div>
    <div class="detail-block">
      <h4>Партия</h4>
      <div class="ingredient-list">
        <div class="ingredient-row"><span>Начало выдержки</span><strong>${fmtDate(info.startDate)}</strong></div>
        <div class="ingredient-row"><span>Срок</span><strong>${info.durationDays} ${plural(info.durationDays, "день", "дня", "дней")}</strong></div>
        <div class="ingredient-row"><span>Дата готовности</span><strong>${fmtDate(info.readyDate)}</strong></div>
        ${linked ? `<div class="ingredient-row"><span>Связанный запас</span><strong>${esc(linked.name)} · ${fmtQty(linked.qty)} ${esc(linked.unit)}</strong></div>` : entry.itemId ? '<div class="ingredient-row"><span>Связанный запас</span><strong>Позиция удалена</strong></div>' : ""}
      </div>
    </div>
    ${entry.notes ? `<div class="detail-block"><h4>Заметки</h4><p class="text-block">${esc(entry.notes)}</p></div>` : ""}
    <div class="sheet-actions">
      <button class="btn btn-secondary is-wide" type="button" data-action="aging-ics" data-id="${esc(entry.id)}">${icon("calendar")}<span>Напоминание в календарь (.ics)</span></button>
      <button class="btn btn-secondary" type="button" data-action="edit-aging" data-id="${esc(entry.id)}">${icon("edit")}<span>Редактировать</span></button>
      <button class="btn btn-danger-ghost" type="button" data-action="delete-aging" data-id="${esc(entry.id)}">${icon("trash")}<span>Удалить</span></button>
    </div>`;
  openSheet({ title: entry.name, subtitle: "Срок выдержки", body });
}

function openAgingForm(existing = null, prefill = null) {
  const base = existing || {
    name: prefill?.name || "",
    startDate: prefill?.startDate || S.todayStr(),
    durationDays: prefill?.durationDays ?? 30,
    itemId: prefill?.itemId || "",
    notes: prefill?.notes || ""
  };
  const itemOptions = [`<option value="">Не привязывать к запасу</option>`]
    .concat(
      state.items
        .slice()
        .sort((a, b) => a.name.localeCompare(b.name, "ru", { sensitivity: "base" }))
        .map(
          (item) =>
            `<option value="${esc(item.id)}"${item.id === base.itemId ? " selected" : ""}>${esc(item.name)} · ${fmtQty(item.qty)} ${esc(item.unit)}</option>`
        )
    )
    .join("");
  const body = `<form id="aging-form" class="form" novalidate>
    <label class="field">
      <span class="field-label">Название партии или напитка</span>
      <input name="name" type="text" maxlength="120" placeholder="Например, Кедровая настойка" value="${esc(base.name)}" autocomplete="off">
    </label>
    <div class="field-row">
      <label class="field">
        <span class="field-label">Дата начала</span>
        <input name="startDate" type="date" value="${esc(base.startDate)}">
      </label>
      ${numberField({ name: "durationDays", label: "Срок выдержки", unit: "дней", value: inputNumber(base.durationDays), placeholder: "30", min: "1" })}
    </div>
    <label class="field">
      <span class="field-label">Связанный запас <span class="optional">необязательно</span></span>
      <select name="itemId">${itemOptions}</select>
    </label>
    <label class="field">
      <span class="field-label">Заметки <span class="optional">необязательно</span></span>
      <textarea name="notes" rows="3" maxlength="1500" placeholder="Когда пробовать, в какой таре хранить, что менять в следующий раз...">${esc(base.notes)}</textarea>
    </label>
    <div class="form-error" id="aging-error"></div>
    <div class="form-actions">
      <button class="btn btn-secondary" type="button" data-close>Отмена</button>
      <button class="btn btn-primary" type="submit">${existing ? "Сохранить" : "Добавить выдержку"}</button>
    </div>
  </form>`;
  const sheet = openSheet({
    title: existing ? "Редактировать выдержку" : "Новая выдержка",
    subtitle: "Дата готовности посчитается автоматически",
    body
  });
  const form = sheet.body.querySelector("#aging-form");
  const errorEl = form.querySelector("#aging-error");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFormError(errorEl);
    const data = new FormData(form);
    const input = {
      name: data.get("name"),
      startDate: data.get("startDate"),
      durationDays: data.get("durationDays"),
      itemId: data.get("itemId"),
      notes: data.get("notes")
    };
    try {
      if (existing) {
        S.updateAging(state, existing.id, input);
        closeModal();
        commit("Запись о выдержке обновлена", "check");
      } else {
        S.createAging(state, input);
        closeModal();
        commit("Выдержка добавлена", "check");
      }
    } catch (error) {
      showFormError(errorEl, error.message || "Не удалось сохранить запись.");
    }
  });
  focusSheetField(sheet, 'input[name="name"]');
}

async function deleteAgingFlow(id) {
  const entry = state.aging.find((candidate) => candidate.id === id);
  if (!entry) return;
  const ok = await confirmDialog({
    title: "Удалить запись о выдержке?",
    text: `Партия «${entry.name}» будет удалена из плана выдержки. Запасы не изменятся.`,
    confirmLabel: "Удалить",
    danger: true
  });
  if (!ok) return;
  try {
    S.deleteAging(state, id);
    closeModal();
    commit("Запись о выдержке удалена", "trash");
  } catch (error) {
    toast(error.message || "Не удалось удалить запись.", "error");
  }
}

function escapeIcs(value) {
  return String(value ?? "")
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

function foldIcsLine(line) {
  if (line.length <= 65) return line;
  const chunks = [];
  let rest = line;
  chunks.push(rest.slice(0, 65));
  rest = rest.slice(65);
  while (rest.length > 0) {
    chunks.push(` ${rest.slice(0, 64)}`);
    rest = rest.slice(64);
  }
  return chunks.join("\r\n");
}

function makeAgingIcs(entry) {
  const info = S.agingInfo(entry);
  const [year, month, day] = info.readyDate.split("-");
  const dateCompact = `${year}${month}${day}`;
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const summary = `Амбар: ${entry.name} — проверить готовность`;
  const description = [
    `Срок выдержки: ${info.durationDays} дн.`,
    `Начало: ${fmtDate(info.startDate)}`,
    `Дата готовности: ${fmtDate(info.readyDate)}`,
    entry.notes ? `Заметки: ${entry.notes}` : ""
  ]
    .filter(Boolean)
    .join("\n");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Ambarn//Tracker//RU",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${entry.id}-${info.readyDate}@ambarn.local`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${dateCompact}T100000`,
    `DTEND:${dateCompact}T101500`,
    `SUMMARY:${escapeIcs(summary)}`,
    `DESCRIPTION:${escapeIcs(description)}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeIcs(summary)}`,
    "TRIGGER:-PT15M",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR"
  ];
  return lines.map(foldIcsLine).join("\r\n") + "\r\n";
}

function exportAgingIcs(id) {
  const entry = state.aging.find((candidate) => candidate.id === id);
  if (!entry) {
    toast("Запись о выдержке не найдена.", "error");
    return;
  }
  const info = S.agingInfo(entry);
  downloadFile(`ambarn-vyderzhka-${info.readyDate}.ics`, makeAgingIcs(entry), "text/calendar;charset=utf-8");
  toast("Файл .ics сохранён. Откройте его, чтобы добавить напоминание в Календарь.", "success", "calendar");
}

// ---------- Settings and backup ----------

function openSettings() {
  const total = state.items.length + state.operations.length + state.recipes.length + state.aging.length;
  const isEmpty = total === 0;
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  const isDark = state.settings.theme === "dark";
  const body = `<div class="settings" id="settings-modal">
    <div class="settings-group">
      <h3>Оформление</h3>
      <div class="mode-switch" role="group" aria-label="Тема оформления">
        <button type="button" class="${isDark ? "is-active" : ""}" data-action="set-theme" data-theme="dark">${icon("moon")}<span>Тёмная</span></button>
        <button type="button" class="${!isDark ? "is-active" : ""}" data-action="set-theme" data-theme="light">${icon("sun")}<span>Светлая</span></button>
      </div>
    </div>
    <div class="settings-group">
      <h3>Данные</h3>
      <div class="data-summary">
        <div class="data-stat"><strong>${state.items.length}</strong><span>${plural(state.items.length, "позиция", "позиции", "позиций")}</span></div>
        <div class="data-stat"><strong>${state.operations.length}</strong><span>${plural(state.operations.length, "операция", "операции", "операций")}</span></div>
        <div class="data-stat"><strong>${state.recipes.length}</strong><span>${plural(state.recipes.length, "рецепт", "рецепта", "рецептов")}</span></div>
        <div class="data-stat"><strong>${state.aging.length}</strong><span>${plural(state.aging.length, "выдержка", "выдержки", "выдержек")}</span></div>
      </div>
      <div class="settings-actions">
        <button class="setting-row" type="button" data-action="export-backup"><span class="setting-icon">${icon("download")}</span><span>Экспорт резервной копии</span><span class="setting-meta">JSON</span></button>
        <button class="setting-row" type="button" data-action="import-backup"><span class="setting-icon">${icon("upload")}</span><span>Импорт из файла</span><span class="setting-meta">JSON</span></button>
        <button class="setting-row" type="button" data-action="load-demo"><span class="setting-icon">${icon("sparkles")}</span><span>Заполнить примером</span><span class="setting-meta">демо</span></button>
        <button class="setting-row" type="button" data-action="clear-journal" ${state.operations.length === 0 ? "disabled" : ""}><span class="setting-icon">${icon("journal")}</span><span>Очистить журнал</span><span class="setting-meta">${state.operations.length}</span></button>
        <button class="setting-row is-danger" type="button" data-action="clear-all" ${isEmpty ? "disabled" : ""}><span class="setting-icon">${icon("trash")}</span><span>Очистить все данные</span><span class="setting-meta"></span></button>
      </div>
      <input type="file" id="import-file" accept=".json,application/json" class="hidden" aria-hidden="true" tabindex="-1">
      <p class="settings-list-note">Данные хранятся только на этом устройстве, в памяти браузера. Перед сменой телефона или очисткой Safari сделайте резервную копию.</p>
    </div>
    <div class="settings-group">
      <h3>Установка на iPhone</h3>
      <p>${standalone ? "Приложение открыто с экрана «Домой» и работает как отдельное приложение." : "Откройте этот адрес в Safari, нажмите «Поделиться» и выберите «На экран „Домой“». После первого запуска приложение работает офлайн."}</p>
    </div>
    <div class="settings-group">
      <h3>О приложении</h3>
      <div class="about-card"><strong>Амбар</strong> · версия ${esc(S.APP_VERSION)}<br>Дневник запасов, рецептов и сроков выдержки. Расчёты ориентировочные и не заменяют измерения. Приложение создано для личного домашнего учёта.</div>
    </div>
  </div>`;
  const sheet = openSheet({ title: "Настройки", subtitle: "Данные, резервные копии и оформление", body });
  const fileInput = sheet.body.querySelector("#import-file");
  if (fileInput) {
    fileInput.addEventListener("change", () => {
      handleImportFile(fileInput);
    });
  }
}

function exportBackup() {
  const backup = S.makeBackup(state);
  downloadFile(`ambarn-backup-${S.todayStr()}.json`, JSON.stringify(backup, null, 2), "application/json;charset=utf-8");
  toast("Резервная копия сохранена в файл.", "success", "download");
}

async function handleImportFile(input) {
  const file = input.files && input.files[0];
  if (!file) return;
  let imported;
  try {
    const text = await file.text();
    imported = S.parseBackup(text);
  } catch (error) {
    toast(error.message || "Не удалось прочитать файл.", "error");
    try {
      input.value = "";
    } catch (resetError) {
      // Input may be detached after a modal closed.
    }
    openSettings();
    return;
  }
  const hasCurrentData = state.items.length + state.operations.length + state.recipes.length + state.aging.length > 0;
  if (hasCurrentData) {
    const ok = await confirmDialog({
      title: "Заменить текущие данные?",
      text: `Текущие данные (${state.items.length} ${plural(state.items.length, "позиция", "позиции", "позиций")}, ${state.operations.length} ${plural(state.operations.length, "операция", "операции", "операций")}, ${state.recipes.length} ${plural(state.recipes.length, "рецепт", "рецепта", "рецептов")}, ${state.aging.length} ${plural(state.aging.length, "выдержка", "выдержки", "выдержек")}) будут заменены содержимым файла. Это действие нельзя отменить.`,
      confirmLabel: "Импортировать",
      danger: true
    });
    if (!ok) {
      try {
        input.value = "";
      } catch (resetError) {
        // Ignore detached input.
      }
      openSettings();
      return;
    }
  }
  state = imported;
  applyTheme(state.settings.theme);
  closeModal();
  commit(
    `Импортировано: ${state.items.length} ${plural(state.items.length, "позиция", "позиции", "позиций")}, ${state.recipes.length} ${plural(state.recipes.length, "рецепт", "рецепта", "рецептов")}, ${state.aging.length} ${plural(state.aging.length, "выдержка", "выдержки", "выдержек")}`,
    "upload"
  );
}

async function loadDemoFlow() {
  const hasData = state.items.length + state.operations.length + state.recipes.length + state.aging.length > 0;
  if (hasData) {
    const ok = await confirmDialog({
      title: "Заменить данные примером?",
      text: "Текущие запасы, журнал, рецепты и выдержки будут заменены демонстрационным набором. Это действие нельзя отменить.",
      confirmLabel: "Загрузить пример",
      danger: true
    });
    if (!ok) return;
  }
  const theme = state.settings.theme;
  state = S.createDemoState();
  state.settings.theme = theme;
  closeModal();
  applyTheme(theme);
  commit("Загружены демо-данные — их можно очистить в настройках", "sparkles");
}

async function clearJournalFlow() {
  if (state.operations.length === 0) {
    toast("Журнал уже пуст.", "success", "journal");
    return;
  }
  const ok = await confirmDialog({
    title: "Очистить журнал?",
    text: `Будут удалены все записи журнала (${state.operations.length}). Запасы, рецепты и выдержки не изменятся.`,
    confirmLabel: "Очистить журнал",
    danger: true
  });
  if (!ok) return;
  S.clearJournal(state);
  closeModal();
  commit("Журнал очищен", "check");
}

async function clearAllFlow() {
  const total = state.items.length + state.operations.length + state.recipes.length + state.aging.length;
  if (total === 0) {
    toast("Данных пока нет.", "success", "check");
    return;
  }
  const ok = await confirmDialog({
    title: "Очистить все данные?",
    text: `Будут удалены позиции (${state.items.length}), операции (${state.operations.length}), рецепты (${state.recipes.length}) и записи о выдержке (${state.aging.length}). Сначала экспортируйте резервную копию, если она нужна.`,
    confirmLabel: "Удалить всё",
    danger: true
  });
  if (!ok) return;
  S.resetData(state);
  closeModal();
  commit("Все данные очищены", "check");
}

// ---------- Actions and events ----------

const actions = {
  "go-tab": (element) => switchTab(element.dataset.tab),
  "filter-category": (element) => {
    ui.category = element.dataset.category || "all";
    render();
  },
  "filter-journal": (element) => {
    ui.journalFilter = element.dataset.filter || "all";
    render();
  },
  "reset-filters": () => {
    ui.category = "all";
    ui.search = "";
    render();
  },
  "reset-journal-filter": () => {
    ui.journalFilter = "all";
    render();
  },
  "add-item": () => openItemForm(),
  "open-item": (element) => openItemDetail(element.dataset.id),
  "edit-item": (element) => {
    const item = state.items.find((candidate) => candidate.id === element.dataset.id);
    if (item) openItemForm(item);
  },
  "delete-item": (element) => deleteItemFlow(element.dataset.id),
  "item-op": (element) => openOperationModal(element.dataset.id, element.dataset.op),
  "process-item": (element) => openProcessModal(element.dataset.id),
  "transfer-item": (element) => openTransferModal(element.dataset.id),
  "open-calc": (element) => openCalculator(element.dataset.calc),
  "open-recipe": (element) => openRecipe(element.dataset.id),
  "add-recipe": () => openRecipeForm(),
  "edit-recipe": (element) => {
    const recipe = state.recipes.find((candidate) => candidate.id === element.dataset.id);
    if (recipe) openRecipeForm(recipe);
  },
  "delete-recipe": (element) => deleteRecipeFlow(element.dataset.id),
  "recipe-to-aging": (element) => {
    const recipe = state.recipes.find((candidate) => candidate.id === element.dataset.id);
    if (!recipe) return;
    openAgingForm(null, { name: recipe.name, notes: `По рецепту «${recipe.name}»` });
  },
  "open-aging": (element) => openAgingDetail(element.dataset.id),
  "add-aging": () => openAgingForm(),
  "edit-aging": (element) => {
    const entry = state.aging.find((candidate) => candidate.id === element.dataset.id);
    if (entry) openAgingForm(entry);
  },
  "delete-aging": (element) => deleteAgingFlow(element.dataset.id),
  "aging-ics": (element) => exportAgingIcs(element.dataset.id),
  "open-settings": () => openSettings(),
  "export-backup": () => exportBackup(),
  "import-backup": () => {
    const fileInput = activeModal?.body.querySelector("#import-file");
    if (fileInput) fileInput.click();
  },
  "load-demo": () => loadDemoFlow(),
  "clear-journal": () => clearJournalFlow(),
  "clear-all": () => clearAllFlow(),
  "set-theme": (element) => setTheme(element.dataset.theme)
};

function handleAction(action, element, event) {
  const handler = actions[action];
  if (!handler) return;
  if (event && typeof event.preventDefault === "function") event.preventDefault();
  handler(element, event);
}

function wireEvents() {
  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    const closeTrigger = target.closest("[data-close]");
    if (closeTrigger) {
      event.preventDefault();
      closeModal();
      return;
    }
    const actionTrigger = target.closest("[data-action]");
    if (actionTrigger) {
      handleAction(actionTrigger.dataset.action, actionTrigger, event);
    }
  });

  const view = document.getElementById("view");
  view.addEventListener("input", (event) => {
    const target = event.target;
    if (target && target.id === "inventory-search") {
      ui.search = target.value;
      const results = document.getElementById("inventory-results");
      if (results) results.innerHTML = renderInventoryList();
    }
  });

  const tabbar = document.getElementById("tabbar");
  tabbar.addEventListener("click", (event) => {
    const tab = event.target instanceof Element ? event.target.closest("[data-tab]") : null;
    if (tab) switchTab(tab.dataset.tab);
  });

  const themeToggle = document.getElementById("theme-toggle");
  themeToggle.addEventListener("click", () => {
    setTheme(state.settings.theme === "dark" ? "light" : "dark");
  });

  const settingsButton = document.getElementById("settings-btn");
  settingsButton.addEventListener("click", openSettings);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && activeModal) {
      event.preventDefault();
      closeModal();
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && !activeModal) render();
  });

  window.addEventListener("online", () => {
    toast("Соединение восстановлено. Данные по-прежнему на устройстве.", "success", "check");
  });

  window.addEventListener("offline", () => {
    toast("Нет сети. «Амбар» продолжает работать с сохранёнными данными.", "success", "archive");
  });
}

function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  const secure = location.protocol === "https:" || ["localhost", "127.0.0.1"].includes(location.hostname);
  if (!secure) return;
  const register = () => {
    navigator.serviceWorker.register("./sw.js").catch((error) => {
      console.warn("Не удалось зарегистрировать service worker:", error);
    });
  };
  if (document.readyState === "complete") register();
  else window.addEventListener("load", register, { once: true });
}

function init() {
  applyTheme(state.settings.theme === "light" ? "light" : "dark");
  document.querySelectorAll("#tabbar [data-icon]").forEach((element) => {
    element.innerHTML = icon(element.dataset.icon);
  });
  document.getElementById("settings-btn").innerHTML = icon("settings");
  wireEvents();
  render();
  registerServiceWorker();
}

init();

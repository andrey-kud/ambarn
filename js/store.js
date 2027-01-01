// Data model, validation, directories and mutations for «Амбар» v2.
// Everything is stored locally in the browser (localStorage); there is no backend.

export const STORAGE_KEY = "ambarn.v1";
export const APP_VERSION = "2.0.0";
export const STATE_VERSION = 2;

export const UNITS = ["л", "мл", "кг", "г", "шт"];

export const KINDS = {
  product: { id: "product", label: "Продукт", genitive: "продукта", icon: "bottle" },
  raw: { id: "raw", label: "Сырьё", genitive: "сырья", icon: "cube" }
};
export const KIND_LIST = [KINDS.product, KINDS.raw];

export const DIRECTORY_META = {
  product: {
    title: "Виды напитков",
    subtitle: "Бренди, кальвадос, бурбон, вино, настойки и другие продукты.",
    singular: "вид напитка",
    addPlaceholder: "Например, Персиковый бренди",
    empty: "Видов напитков пока нет"
  },
  raw: {
    title: "Виды сырья",
    subtitle: "Фрукты, зерно, сахар, дрожжи, вода и другие исходные материалы.",
    singular: "вид сырья",
    addPlaceholder: "Например, Груша дичка",
    empty: "Видов сырья пока нет"
  },
  storage: {
    title: "Места хранения",
    subtitle: "Баня, кухня, подвал, гараж и любые другие места, где стоят запасы.",
    singular: "место хранения",
    addPlaceholder: "Например, Теплица",
    empty: "Мест хранения пока нет"
  }
};

export const RECIPE_KINDS = [
  { id: "mash", label: "Брага" },
  { id: "wine", label: "Вино" },
  { id: "brandy", label: "Бренди" },
  { id: "calvados", label: "Кальвадос" },
  { id: "bourbon", label: "Бурбон" },
  { id: "infusion", label: "Настойка" },
  { id: "blend", label: "Купаж" },
  { id: "drink", label: "Напиток" },
  { id: "other", label: "Другое" }
];

export const INGREDIENT_UNITS = ["г", "кг", "мл", "л", "шт"];

export const OPERATION_TYPES = {
  in: "Приход",
  out: "Расход",
  loss: "Списание",
  process: "Перегонка",
  transfer: "Перемещение",
  adjust: "Корректировка"
};

const DIRECTORY_COLORS = [
  "#a51f3f",
  "#c9435f",
  "#7e1934",
  "#d56680",
  "#8f2d50",
  "#b64f6c",
  "#e19aa9",
  "#6d2140",
  "#c47a90",
  "#963455",
  "#b58da1",
  "#d79aab"
];

function defaultDirectories() {
  const product = [
    ["prod_brandy", "Бренди", "#a51f3f"],
    ["prod_calvados", "Кальвадос", "#c9435f"],
    ["prod_bourbon", "Бурбон", "#7e1934"],
    ["prod_wine", "Вино", "#d56680"],
    ["prod_tincture", "Настойка", "#8f2d50"],
    ["prod_nalivka", "Наливка", "#b64f6c"],
    ["prod_liqueur", "Ликёр", "#e19aa9"],
    ["prod_distillate", "Дистиллят", "#6d2140"],
    ["prod_raw_spirit", "Спирт-сырец", "#963455"],
    ["prod_mash", "Брага", "#c47a90"],
    ["prod_drink", "Напиток", "#b64563"],
    ["prod_other", "Другое", "#a58a95"]
  ];
  const raw = [
    ["raw_sugar", "Сахар", "#d68a9a"],
    ["raw_yeast", "Дрожжи", "#b95a73"],
    ["raw_grain", "Зерно и солод", "#e0b0ba"],
    ["raw_corn", "Кукуруза", "#c9778b"],
    ["raw_fruit", "Фрукты и ягоды", "#a94061"],
    ["raw_grapes", "Виноград", "#7a2746"],
    ["raw_apples", "Яблоки", "#cc5d72"],
    ["raw_water", "Вода", "#b697b5"],
    ["raw_concentrate", "Концентраты", "#9c4d6a"],
    ["raw_supplies", "Тара и расходники", "#b9a1ab"],
    ["raw_other", "Другое", "#a58a95"]
  ];
  const storage = [
    ["loc_bath", "Баня", "#8f2d50"],
    ["loc_kitchen", "Кухня", "#c9435f"],
    ["loc_cellar", "Подвал", "#7e1934"],
    ["loc_pantry", "Кладовая", "#a51f3f"],
    ["loc_garage", "Гараж", "#b64f6c"],
    ["loc_cabinet", "Шкаф", "#6d2140"]
  ];
  const toEntries = (list) => list.map(([id, name, color]) => ({ id, name, color }));
  return { product: toEntries(product), raw: toEntries(raw), storage: toEntries(storage) };
}

const LEGACY_CATEGORY_MAP = {
  sugar: { kind: "raw", category: "raw_sugar" },
  yeast: { kind: "raw", category: "raw_yeast" },
  grain: { kind: "raw", category: "raw_grain" },
  concentrate: { kind: "raw", category: "raw_concentrate" },
  supplies: { kind: "raw", category: "raw_supplies" },
  other: { kind: "raw", category: "raw_other" },
  wash: { kind: "product", category: "prod_mash" },
  raw_spirit: { kind: "product", category: "prod_raw_spirit" },
  distillate: { kind: "product", category: "prod_distillate" },
  drink: { kind: "product", category: "prod_drink" }
};

export function uid(prefix = "id") {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function nowIso() {
  return new Date().toISOString();
}

export function toNumber(value) {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (value === null || value === undefined) return null;
  const cleaned = String(value).trim().replace(/\s+/g, "").replace(",", ".");
  if (!cleaned) return null;
  const number = Number(cleaned);
  return Number.isFinite(number) ? number : null;
}

export function round6(value) {
  return Math.round((Number(value) + Number.EPSILON) * 1e6) / 1e6;
}

function cleanText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function finiteOr(value, fallback = 0) {
  const n = toNumber(value);
  return n === null ? fallback : n;
}

export function isVolumeUnit(unit) {
  return unit === "л" || unit === "мл";
}

export function volumeLiters(qty, unit) {
  if (unit === "л") return qty;
  if (unit === "мл") return qty / 1000;
  return null;
}

export function massKg(qty, unit) {
  if (unit === "кг") return qty;
  if (unit === "г") return qty / 1000;
  return null;
}

export function itemAbsoluteAlcohol(item) {
  if (!item || !(item.abv > 0)) return null;
  const liters = volumeLiters(item.qty, item.unit);
  if (liters === null) return null;
  return liters * (item.abv / 100);
}

export function totalAbsoluteAlcohol(items) {
  return items.reduce((sum, item) => sum + (itemAbsoluteAlcohol(item) || 0), 0);
}

export function aggregateItems(items) {
  let volumeL = 0;
  let massKgValue = 0;
  let pieces = 0;
  let absoluteL = 0;
  for (const item of items) {
    const volume = volumeLiters(item.qty, item.unit);
    if (volume !== null) volumeL += volume;
    const mass = massKg(item.qty, item.unit);
    if (mass !== null) massKgValue += mass;
    if (item.unit === "шт") pieces += item.qty;
    const absolute = itemAbsoluteAlcohol(item);
    if (absolute !== null) absoluteL += absolute;
  }
  return {
    count: items.length,
    volumeL,
    massKg: massKgValue,
    pieces,
    absoluteL
  };
}

// ---- Directories ----

export function directoryEntries(state, type) {
  if (!state.directories || !Array.isArray(state.directories[type])) {
    state.directories = defaultState().directories;
  }
  return state.directories[type];
}

export function findDirectoryEntry(state, type, id) {
  return directoryEntries(state, type).find((entry) => entry.id === id) || null;
}

export function findCategory(state, kind, id) {
  const entry = findDirectoryEntry(state, kind, id);
  return entry ? { ...entry, kind } : null;
}

export function categoryName(state, kind, id) {
  return findDirectoryEntry(state, kind, id)?.name || "Без категории";
}

export function locationName(state, id) {
  if (!id) return "";
  return findDirectoryEntry(state, "storage", id)?.name || "";
}

export function directoryUsageCount(state, type, id) {
  if (type === "storage") return state.items.filter((item) => item.locationId === id).length;
  return state.items.filter((item) => item.kind === type && item.category === id).length;
}

function assertDirectoryType(type) {
  if (!DIRECTORY_META[type]) throw new Error("Неизвестный справочник.");
}

export function addDirectoryEntry(state, type, nameInput) {
  assertDirectoryType(type);
  const list = directoryEntries(state, type);
  const name = cleanText(nameInput);
  if (!name) throw new Error("Введите название.");
  if (name.length > 80) throw new Error("Название слишком длинное — сократите до 80 символов.");
  if (list.some((entry) => entry.name.toLowerCase() === name.toLowerCase())) {
    throw new Error("Такое название уже есть в справочнике.");
  }
  const entry = {
    id: uid(type === "storage" ? "loc" : "dir"),
    name,
    color: DIRECTORY_COLORS[list.length % DIRECTORY_COLORS.length]
  };
  list.push(entry);
  return entry;
}

export function renameDirectoryEntry(state, type, id, nameInput) {
  assertDirectoryType(type);
  const list = directoryEntries(state, type);
  const entry = list.find((candidate) => candidate.id === id);
  if (!entry) throw new Error("Пункт справочника не найден.");
  const name = cleanText(nameInput);
  if (!name) throw new Error("Название не может быть пустым.");
  if (name.length > 80) throw new Error("Название слишком длинное — сократите до 80 символов.");
  if (list.some((candidate) => candidate.id !== id && candidate.name.toLowerCase() === name.toLowerCase())) {
    throw new Error("Такое название уже есть в справочнике.");
  }
  entry.name = name;
  return entry;
}

export function deleteDirectoryEntry(state, type, id) {
  assertDirectoryType(type);
  const list = directoryEntries(state, type);
  const index = list.findIndex((candidate) => candidate.id === id);
  if (index === -1) throw new Error("Пункт справочника не найден.");
  if (list.length <= 1) throw new Error("В справочнике должен остаться хотя бы один пункт.");
  const usage = directoryUsageCount(state, type, id);
  if (usage > 0) {
    throw new Error(`Нельзя удалить: пункт используется в позициях — ${usage}. Сначала перенесите или измените эти позиции.`);
  }
  list.splice(index, 1);
  return true;
}

// ---- Dates (stored as YYYY-MM-DD, handled as calendar days, never UTC-shifted) ----

export function todayStr(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function isValidDateStr(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const probe = new Date(Date.UTC(y, m - 1, d));
  return probe.getUTCFullYear() === y && probe.getUTCMonth() === m - 1 && probe.getUTCDate() === d;
}

export function parseLocalDate(value) {
  if (!isValidDateStr(value)) return null;
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, m - 1, d, 12, 0, 0, 0);
}

export function addDays(dateStr, days) {
  if (!isValidDateStr(dateStr)) return dateStr;
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  date.setUTCDate(date.getUTCDate() + Math.trunc(days));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}

export function daysBetween(fromStr, toStr) {
  if (!isValidDateStr(fromStr) || !isValidDateStr(toStr)) return 0;
  const [y1, m1, d1] = fromStr.split("-").map(Number);
  const [y2, m2, d2] = toStr.split("-").map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
}

export function agingInfo(entry, today = todayStr()) {
  const startDate = isValidDateStr(entry.startDate) ? entry.startDate : today;
  const durationDays = Math.max(1, Math.trunc(Number(entry.durationDays) || 1));
  const readyDate = addDays(startDate, durationDays);
  const daysLeft = daysBetween(today, readyDate);
  const elapsed = Math.max(0, Math.min(durationDays, durationDays - daysLeft));
  const progress = Math.max(0, Math.min(1, elapsed / durationDays));
  let status = "waiting";
  if (daysLeft <= 0) status = "ready";
  return { startDate, readyDate, durationDays, daysLeft, elapsed, progress, status };
}

// ---- State ----

export function defaultState() {
  return {
    version: STATE_VERSION,
    items: [],
    operations: [],
    recipes: [],
    aging: [],
    directories: defaultDirectories(),
    settings: { theme: "light" },
    meta: { createdAt: nowIso(), uiVersion: STATE_VERSION }
  };
}

function normalizeDirectoryList(rawList, fallback) {
  if (!Array.isArray(rawList) || rawList.length === 0) return fallback.map((entry) => ({ ...entry }));
  const result = [];
  const seenIds = new Set();
  const seenNames = new Set();
  for (const source of rawList) {
    const name = cleanText(source?.name);
    if (!name) continue;
    const key = name.toLowerCase();
    if (seenNames.has(key)) continue;
    let id = cleanText(source?.id) || uid("dir");
    if (seenIds.has(id)) id = uid("dir");
    const color = /^#[0-9a-f]{6}$/i.test(String(source?.color || ""))
      ? source.color
      : DIRECTORY_COLORS[result.length % DIRECTORY_COLORS.length];
    result.push({ id, name: name.slice(0, 80), color });
    seenIds.add(id);
    seenNames.add(key);
  }
  return result.length > 0 ? result : fallback.map((entry) => ({ ...entry }));
}

function normalizeDirectories(rawDirectories, legacy) {
  const defaults = defaultDirectories();
  if (legacy || !rawDirectories || typeof rawDirectories !== "object") return defaults;
  return {
    product: normalizeDirectoryList(rawDirectories.product, defaults.product),
    raw: normalizeDirectoryList(rawDirectories.raw, defaults.raw),
    storage: normalizeDirectoryList(rawDirectories.storage, defaults.storage)
  };
}

function idList(directories, type) {
  return new Set(directories[type].map((entry) => entry.id));
}

function resolveLegacyOrExistingCategory(directories, categoryId, preferredKind) {
  for (const kind of ["product", "raw"]) {
    if (directories[kind].some((entry) => entry.id === categoryId)) return { kind, category: categoryId };
  }
  const mapped = LEGACY_CATEGORY_MAP[categoryId];
  if (mapped && directories[mapped.kind].some((entry) => entry.id === mapped.category)) return mapped;
  const kind = preferredKind === "product" ? "product" : "raw";
  const otherId = kind === "product" ? "prod_other" : "raw_other";
  const fallback = directories[kind].find((entry) => entry.id === otherId) || directories[kind][0];
  return { kind, category: fallback.id };
}

function normalizeCategoryRef(directories, categoryId, preferredKind) {
  for (const kind of ["product", "raw"]) {
    if (directories[kind].some((entry) => entry.id === categoryId)) return categoryId;
  }
  const mapped = LEGACY_CATEGORY_MAP[categoryId];
  if (mapped) {
    if (directories[mapped.kind].some((entry) => entry.id === mapped.category)) return mapped.category;
  }
  const resolved = resolveLegacyOrExistingCategory(directories, categoryId, preferredKind);
  return resolved.category;
}

export function normalizeState(raw) {
  const base = defaultState();
  if (!raw || typeof raw !== "object") return base;

  const rawItems = Array.isArray(raw.items) ? raw.items : [];
  const legacy = Number(raw.version || 0) < STATE_VERSION || raw?.meta?.uiVersion !== STATE_VERSION || rawItems.some((item) => item && !KINDS[item.kind]);
  const directories = normalizeDirectories(raw.directories, legacy);
  const storageIds = idList(directories, "storage");

  const items = rawItems
    .map((source) => {
      let kind = KINDS[source?.kind] ? source.kind : null;
      let categoryId = cleanText(source?.category);
      let entry = kind ? directories[kind].find((candidate) => candidate.id === categoryId) : null;
      if (!entry) {
        const resolved = resolveLegacyOrExistingCategory(directories, categoryId, kind);
        kind = resolved.kind;
        categoryId = resolved.category;
        entry = directories[kind].find((candidate) => candidate.id === categoryId);
      }
      const unit = UNITS.includes(source?.unit) ? source.unit : "л";
      const qty = Math.max(0, round6(finiteOr(source?.qty, 0)));
      const rawAbv = toNumber(source?.abv);
      let abv = volumeLiters(qty, unit) !== null && rawAbv !== null ? Math.max(0, Math.min(100, rawAbv)) : null;
      if (abv !== null && abv <= 0) abv = null;
      const locationRaw = cleanText(source?.locationId);
      const locationId = storageIds.has(locationRaw) ? locationRaw : null;
      return {
        id: cleanText(source?.id) || uid("item"),
        name: cleanText(source?.name) || entry?.name || "Без названия",
        kind,
        category: categoryId,
        unit,
        qty,
        abv,
        locationId,
        notes: typeof source?.notes === "string" ? source.notes : "",
        createdAt: typeof source?.createdAt === "string" ? source.createdAt : nowIso(),
        updatedAt: typeof source?.updatedAt === "string" ? source.updatedAt : nowIso()
      };
    })
    .filter((item) => item.qty > 0);

  const operations = (Array.isArray(raw.operations) ? raw.operations : []).map((source) => {
    const type = Object.prototype.hasOwnProperty.call(OPERATION_TYPES, source?.type) ? source.type : "adjust";
    const qty = Math.abs(finiteOr(source?.qty, 0));
    let delta = finiteOr(source?.delta, 0);
    if (type === "in") delta = Math.abs(delta || qty);
    if (type === "out" || type === "loss") delta = -Math.abs(delta || qty);
    const afterRaw = toNumber(source?.after);
    const meta = source?.meta && typeof source.meta === "object" && !Array.isArray(source.meta) ? { ...source.meta } : null;
    if (meta) {
      if (meta.toCategory !== undefined && meta.toCategory !== null && meta.toCategory !== "") {
        const resolved = resolveLegacyOrExistingCategory(directories, cleanText(meta.toCategory), meta.toKind);
        meta.toCategory = resolved.category;
        meta.toKind = resolved.kind;
      }
      if (meta.producedCategory !== undefined && meta.producedCategory !== null && meta.producedCategory !== "") {
        const resolved = resolveLegacyOrExistingCategory(directories, cleanText(meta.producedCategory), "product");
        meta.producedCategory = resolved.category;
        meta.producedKind = resolved.kind;
      }
    }
    return {
      id: cleanText(source?.id) || uid("op"),
      at: typeof source?.at === "string" ? source.at : nowIso(),
      type,
      itemId: cleanText(source?.itemId),
      itemName: cleanText(source?.itemName) || "Без названия",
      category: normalizeCategoryRef(directories, cleanText(source?.category), KINDS[source?.kind] ? source.kind : undefined),
      qty,
      delta,
      unit: cleanText(source?.unit) || "шт",
      abv: toNumber(source?.abv),
      after: afterRaw === null ? null : Math.max(0, afterRaw),
      note: typeof source?.note === "string" ? source.note : "",
      meta
    };
  });

  const recipes = (Array.isArray(raw.recipes) ? raw.recipes : []).map((source) => {
    const kind = RECIPE_KINDS.some((candidate) => candidate.id === source?.kind) ? source.kind : "other";
    const output = toNumber(source?.outputL);
    const ingredients = (Array.isArray(source?.ingredients) ? source.ingredients : [])
      .map((ingredient) => ({
        name: cleanText(ingredient?.name),
        qty: Math.max(0, finiteOr(ingredient?.qty, 0)),
        unit: INGREDIENT_UNITS.includes(ingredient?.unit) ? ingredient.unit : "г"
      }))
      .filter((ingredient) => ingredient.name);
    return {
      id: cleanText(source?.id) || uid("recipe"),
      name: cleanText(source?.name) || "Без названия",
      kind,
      outputL: output !== null && output > 0 ? output : null,
      ingredients,
      steps: typeof source?.steps === "string" ? source.steps : "",
      notes: typeof source?.notes === "string" ? source.notes : "",
      createdAt: typeof source?.createdAt === "string" ? source.createdAt : nowIso(),
      updatedAt: typeof source?.updatedAt === "string" ? source.updatedAt : nowIso()
    };
  });

  const itemIds = new Set(items.map((item) => item.id));
  const aging = (Array.isArray(raw.aging) ? raw.aging : []).map((source) => {
    const duration = Math.max(1, Math.round(finiteOr(source?.durationDays, 1)));
    const itemId = cleanText(source?.itemId);
    return {
      id: cleanText(source?.id) || uid("aging"),
      name: cleanText(source?.name) || "Без названия",
      startDate: isValidDateStr(source?.startDate) ? source.startDate : todayStr(),
      durationDays: duration,
      itemId: itemId && itemIds.has(itemId) ? itemId : null,
      notes: typeof source?.notes === "string" ? source.notes : "",
      createdAt: typeof source?.createdAt === "string" ? source.createdAt : nowIso(),
      updatedAt: typeof source?.updatedAt === "string" ? source.updatedAt : nowIso()
    };
  });

  const theme = legacy ? "light" : raw?.settings?.theme === "dark" ? "dark" : "light";
  const rawMeta = raw?.meta && typeof raw.meta === "object" ? raw.meta : {};
  return {
    version: STATE_VERSION,
    items,
    operations,
    recipes,
    aging,
    directories,
    settings: { theme },
    meta: { ...base.meta, ...rawMeta, uiVersion: STATE_VERSION }
  };
}

export function loadState() {
  try {
    if (typeof localStorage === "undefined") return defaultState();
    const text = localStorage.getItem(STORAGE_KEY);
    if (!text) return defaultState();
    return normalizeState(JSON.parse(text));
  } catch (error) {
    console.warn("Не удалось прочитать сохранённые данные «Амбара»:", error);
    return defaultState();
  }
}

export function saveState(state) {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// ---- Items and operations ----

function assertItem(state, id) {
  const item = state.items.find((candidate) => candidate.id === id);
  if (!item) throw new Error("Позиция не найдена — возможно, она уже удалена.");
  return item;
}

function addLog(state, entry) {
  state.operations.unshift({
    id: uid("op"),
    at: nowIso(),
    itemId: entry.itemId || "",
    itemName: entry.itemName || "Без названия",
    category: entry.category || "",
    qty: Math.abs(entry.qty || 0),
    delta: entry.delta || 0,
    unit: entry.unit || "шт",
    abv: entry.abv ?? null,
    after: entry.after ?? null,
    note: typeof entry.note === "string" ? entry.note.trim() : "",
    meta: entry.meta ? { ...entry.meta } : null,
    ...entry
  });
}

function resolveStorageId(state, value) {
  const locationId = cleanText(value);
  if (!locationId) return null;
  if (!findDirectoryEntry(state, "storage", locationId)) {
    throw new Error("Выбранное место хранения не найдено в справочнике.");
  }
  return locationId;
}

function buildItemFields(state, input) {
  if (!KINDS[input?.kind]) throw new Error("Выберите вид: продукт или сырьё.");
  const category = findDirectoryEntry(state, input.kind, input?.category);
  if (!category) throw new Error("Выберите категорию из справочника.");
  if (!UNITS.includes(input?.unit)) throw new Error("Выберите единицу измерения.");
  const qty = toNumber(input?.qty);
  if (qty === null || qty <= 0) throw new Error("Количество должно быть больше нуля.");
  let abv = null;
  if (isVolumeUnit(input.unit)) {
    const parsed = toNumber(input?.abv);
    if (parsed !== null) {
      if (parsed <= 0 || parsed > 100) throw new Error("Крепость должна быть от 0,1 до 100%.");
      abv = parsed;
    }
  }
  return {
    name: cleanText(input?.name) || category.name,
    kind: input.kind,
    category: category.id,
    unit: input.unit,
    qty: round6(qty),
    abv,
    locationId: resolveStorageId(state, input?.locationId),
    notes: typeof input?.notes === "string" ? input.notes.trim() : ""
  };
}

export function createItem(state, input) {
  const fields = buildItemFields(state, input);
  const timestamp = nowIso();
  const item = { id: uid("item"), ...fields, createdAt: timestamp, updatedAt: timestamp };
  state.items.unshift(item);
  addLog(state, {
    type: "in",
    itemId: item.id,
    itemName: item.name,
    category: item.category,
    qty: item.qty,
    delta: item.qty,
    unit: item.unit,
    abv: item.abv,
    after: item.qty,
    note: "Начальный остаток"
  });
  return item;
}

export function updateItem(state, id, input) {
  const item = assertItem(state, id);
  const fields = buildItemFields(state, input);
  const oldQty = item.qty;
  Object.assign(item, fields, { updatedAt: nowIso() });
  if (Math.abs(fields.qty - oldQty) > 1e-9) {
    const delta = round6(fields.qty - oldQty);
    addLog(state, {
      type: "adjust",
      itemId: item.id,
      itemName: item.name,
      category: item.category,
      qty: Math.abs(delta),
      delta,
      unit: item.unit,
      abv: item.abv,
      after: item.qty,
      note: "Корректировка остатка при редактировании"
    });
  }
  return item;
}

function removeIfEmpty(state, item) {
  if (item.qty > 1e-9) return false;
  item.qty = 0;
  const index = state.items.findIndex((candidate) => candidate.id === item.id);
  if (index !== -1) state.items.splice(index, 1);
  return true;
}

export function applyOperation(state, itemId, type, amountInput, note = "") {
  if (!["in", "out", "loss"].includes(type)) throw new Error("Неизвестный тип операции.");
  const item = assertItem(state, itemId);
  const amount = toNumber(amountInput);
  if (amount === null || amount <= 0) throw new Error("Введите количество больше нуля.");
  if (type !== "in" && amount > item.qty + 1e-9) {
    throw new Error(`Недостаточно остатка: доступно ${item.qty} ${item.unit}.`);
  }
  const newQty = round6(type === "in" ? item.qty + amount : item.qty - amount);
  item.qty = Math.max(0, newQty);
  item.updatedAt = nowIso();
  let removed = false;
  if (type !== "in") removed = removeIfEmpty(state, item);
  addLog(state, {
    type,
    itemId: item.id,
    itemName: item.name,
    category: item.category,
    qty: round6(amount),
    delta: type === "in" ? round6(amount) : -round6(amount),
    unit: item.unit,
    abv: item.abv,
    after: item.qty,
    note,
    meta: removed ? { removed: true } : null
  });
  return { item, removed };
}

export function transferItem(state, sourceId, input) {
  const source = assertItem(state, sourceId);
  const amount = toNumber(input?.amount);
  if (amount === null || amount <= 0) throw new Error("Введите количество больше нуля.");
  if (amount > source.qty + 1e-9) {
    throw new Error(`Недостаточно остатка: доступно ${source.qty} ${source.unit}.`);
  }
  if (!KINDS[input?.targetKind]) throw new Error("Выберите вид для новой позиции.");
  const targetCategory = findDirectoryEntry(state, input.targetKind, input?.targetCategory);
  if (!targetCategory) throw new Error("Выберите категорию для новой позиции.");
  const targetLocationId = resolveStorageId(
    state,
    input?.targetLocationId !== undefined ? input.targetLocationId : source.locationId
  );
  const name = cleanText(input?.name) || source.name;
  const note = cleanText(input?.note);
  const timestamp = nowIso();
  source.qty = round6(source.qty - amount);
  source.updatedAt = timestamp;
  const sourceRemoved = removeIfEmpty(state, source);
  const moved = {
    id: uid("item"),
    name,
    kind: input.targetKind,
    category: targetCategory.id,
    qty: round6(amount),
    unit: source.unit,
    abv: isVolumeUnit(source.unit) ? source.abv : null,
    locationId: targetLocationId,
    notes: `Перемещено из «${source.name}»${note ? ` · ${note}` : ""}`,
    createdAt: timestamp,
    updatedAt: timestamp
  };
  state.items.unshift(moved);
  addLog(state, {
    type: "transfer",
    itemId: source.id,
    itemName: source.name,
    category: source.category,
    qty: round6(amount),
    delta: -round6(amount),
    unit: source.unit,
    abv: source.abv,
    after: source.qty,
    note,
    meta: {
      toName: moved.name,
      toKind: moved.kind,
      toCategory: moved.category,
      toLocationId: moved.locationId,
      targetItemId: moved.id,
      sourceRemoved
    }
  });
  return { source, moved, sourceRemoved };
}

export function processItem(state, sourceId, input) {
  const source = assertItem(state, sourceId);
  if (!isVolumeUnit(source.unit)) throw new Error("Перегонка доступна только для объёмных позиций.");
  if (!(source.abv > 0)) throw new Error("Сначала укажите крепость исходной позиции.");
  const amount = toNumber(input?.amount);
  if (amount === null || amount <= 0) throw new Error("Введите количество исходника больше нуля.");
  if (amount > source.qty + 1e-9) {
    throw new Error(`Недостаточно остатка: доступно ${source.qty} ${source.unit}.`);
  }
  const productCategory = findDirectoryEntry(state, "product", input?.productCategory);
  if (!productCategory) throw new Error("Выберите вид продукта из справочника.");
  const productQty = toNumber(input?.productQty);
  if (productQty === null || productQty <= 0) throw new Error("Введите объём полученного продукта больше нуля.");
  const productAbv = toNumber(input?.productAbv);
  if (productAbv === null || productAbv <= 0 || productAbv > 100) {
    throw new Error("Укажите крепость продукта от 0,1 до 100%.");
  }
  const productName = cleanText(input?.productName) || productCategory.name;
  const productLocationId = resolveStorageId(
    state,
    input?.productLocationId !== undefined ? input.productLocationId : source.locationId
  );
  const inputAs = volumeLiters(amount, source.unit) * (source.abv / 100);
  const outputAs = volumeLiters(productQty, source.unit) * (productAbv / 100);
  if (outputAs > inputAs + 0.0001) {
    throw new Error("Выход по абсолютному спирту больше исходного — проверьте объём и крепость.");
  }
  const lossAs = Math.max(0, inputAs - outputAs);
  const note = cleanText(input?.note);
  const timestamp = nowIso();
  source.qty = round6(source.qty - amount);
  source.updatedAt = timestamp;
  const sourceRemoved = removeIfEmpty(state, source);
  const product = {
    id: uid("item"),
    name: productName,
    kind: "product",
    category: productCategory.id,
    qty: round6(productQty),
    unit: source.unit,
    abv: productAbv,
    locationId: productLocationId,
    notes: `Получено при перегонке из «${source.name}»${note ? ` · ${note}` : ""}`,
    createdAt: timestamp,
    updatedAt: timestamp
  };
  state.items.unshift(product);
  addLog(state, {
    type: "process",
    itemId: source.id,
    itemName: source.name,
    category: source.category,
    qty: round6(amount),
    delta: -round6(amount),
    unit: source.unit,
    abv: source.abv,
    after: source.qty,
    note,
    meta: {
      direction: "out",
      producedName: product.name,
      producedQty: round6(productQty),
      producedUnit: source.unit,
      producedAbv: productAbv,
      producedCategory: productCategory.id,
      producedKind: "product",
      productItemId: product.id,
      lossAsL: round6(lossAs),
      sourceRemoved
    }
  });
  addLog(state, {
    type: "process",
    itemId: product.id,
    itemName: product.name,
    category: productCategory.id,
    qty: round6(productQty),
    delta: round6(productQty),
    unit: source.unit,
    abv: productAbv,
    after: product.qty,
    note,
    meta: {
      direction: "in",
      fromName: source.name,
      fromQty: round6(amount),
      fromUnit: source.unit,
      fromAbv: source.abv,
      productItemId: product.id,
      lossAsL: round6(lossAs)
    }
  });
  return { source, product, lossAs, sourceRemoved };
}

export function deleteItem(state, id) {
  const index = state.items.findIndex((item) => item.id === id);
  if (index === -1) throw new Error("Позиция не найдена.");
  const [removed] = state.items.splice(index, 1);
  for (const entry of state.aging) {
    if (entry.itemId === removed.id) entry.itemId = null;
  }
  return removed;
}

export function clearJournal(state) {
  state.operations = [];
}

export function resetData(state) {
  state.items = [];
  state.operations = [];
  state.recipes = [];
  state.aging = [];
}

// ---- Recipes ----

export function recipeKindById(id) {
  return RECIPE_KINDS.find((kind) => kind.id === id) || RECIPE_KINDS[RECIPE_KINDS.length - 1];
}

function sanitizeRecipeInput(input) {
  const name = cleanText(input?.name);
  if (!name) throw new Error("Укажите название рецепта.");
  const kind = RECIPE_KINDS.some((candidate) => candidate.id === input?.kind) ? input.kind : "other";
  const outputRaw = toNumber(input?.outputL);
  if (outputRaw !== null && outputRaw < 0) throw new Error("Базовый выход не может быть отрицательным.");
  const ingredients = (Array.isArray(input?.ingredients) ? input.ingredients : [])
    .map((ingredient) => ({
      name: cleanText(ingredient?.name),
      qty: toNumber(ingredient?.qty) ?? 0,
      unit: INGREDIENT_UNITS.includes(ingredient?.unit) ? ingredient.unit : "г"
    }))
    .filter((ingredient) => ingredient.name);
  for (const ingredient of ingredients) {
    if (ingredient.qty < 0) throw new Error(`Количество ингредиента «${ingredient.name}» не может быть отрицательным.`);
  }
  return {
    name,
    kind,
    outputL: outputRaw !== null && outputRaw > 0 ? outputRaw : null,
    ingredients,
    steps: typeof input?.steps === "string" ? input.steps.trim() : "",
    notes: typeof input?.notes === "string" ? input.notes.trim() : ""
  };
}

export function createRecipe(state, input) {
  const timestamp = nowIso();
  const recipe = { id: uid("recipe"), ...sanitizeRecipeInput(input), createdAt: timestamp, updatedAt: timestamp };
  state.recipes.unshift(recipe);
  return recipe;
}

export function updateRecipe(state, id, input) {
  const recipe = state.recipes.find((candidate) => candidate.id === id);
  if (!recipe) throw new Error("Рецепт не найден.");
  Object.assign(recipe, sanitizeRecipeInput(input), { updatedAt: nowIso() });
  return recipe;
}

export function deleteRecipe(state, id) {
  const index = state.recipes.findIndex((recipe) => recipe.id === id);
  if (index === -1) throw new Error("Рецепт не найден.");
  state.recipes.splice(index, 1);
}

// ---- Aging ----

function sanitizeAgingInput(input) {
  const name = cleanText(input?.name);
  if (!name) throw new Error("Укажите название партии или напитка.");
  const startDate = input?.startDate;
  if (!isValidDateStr(startDate)) throw new Error("Укажите корректную дату начала.");
  const duration = toNumber(input?.durationDays);
  if (duration === null || duration < 1) throw new Error("Срок выдержки должен быть не меньше одного дня.");
  return {
    name,
    startDate,
    durationDays: Math.max(1, Math.round(duration)),
    itemId: cleanText(input?.itemId) || null,
    notes: typeof input?.notes === "string" ? input.notes.trim() : ""
  };
}

export function createAging(state, input) {
  const timestamp = nowIso();
  const entry = { id: uid("aging"), ...sanitizeAgingInput(input), createdAt: timestamp, updatedAt: timestamp };
  state.aging.unshift(entry);
  return entry;
}

export function updateAging(state, id, input) {
  const entry = state.aging.find((candidate) => candidate.id === id);
  if (!entry) throw new Error("Запись о выдержке не найдена.");
  Object.assign(entry, sanitizeAgingInput(input), { updatedAt: nowIso() });
  return entry;
}

export function deleteAging(state, id) {
  const index = state.aging.findIndex((entry) => entry.id === id);
  if (index === -1) throw new Error("Запись о выдержке не найдена.");
  state.aging.splice(index, 1);
}

// ---- Backup ----

export function makeBackup(state) {
  return {
    app: "Амбар",
    format: "ambarn-backup",
    version: STATE_VERSION,
    exportedAt: nowIso(),
    data: state
  };
}

export function parseBackup(text) {
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch (error) {
    throw new Error("Файл не похож на резервную копию: это не корректный JSON.");
  }
  const source = parsed && parsed.format === "ambarn-backup" && parsed.data ? parsed.data : parsed;
  if (!source || typeof source !== "object" || !Array.isArray(source.items)) {
    throw new Error("Это не резервная копия «Амбара»: в файле нет списка запасов.");
  }
  const hasAnyCollection = ["items", "recipes", "aging"].some((key) => Array.isArray(source[key]));
  if (!hasAnyCollection) throw new Error("Это не резервная копия «Амбара».");
  return normalizeState(source);
}

// ---- Demo data ----

export function createDemoState() {
  const state = defaultState();
  const brandy = createItem(state, {
    name: "Яблочный бренди",
    kind: "product",
    category: "prod_brandy",
    unit: "л",
    qty: 3.2,
    abv: 44,
    locationId: "loc_cellar",
    notes: "Бочка №2, выдержка с октября"
  });
  const calvados = createItem(state, {
    name: "Кальвадос молодой",
    kind: "product",
    category: "prod_calvados",
    unit: "л",
    qty: 5.5,
    abv: 42,
    locationId: "loc_cellar",
    notes: "Двойная перегонка, партия №7"
  });
  createItem(state, {
    name: "Бурбон кукурузный",
    kind: "product",
    category: "prod_bourbon",
    unit: "л",
    qty: 1.75,
    abv: 50,
    locationId: "loc_bath",
    notes: "Экспериментальная партия"
  });
  createItem(state, {
    name: "Вино сливовое",
    kind: "product",
    category: "prod_wine",
    unit: "л",
    qty: 18,
    abv: 12,
    locationId: "loc_cellar",
    notes: "Брожение завершено"
  });
  const tincture = createItem(state, {
    name: "Вишнёвая настойка",
    kind: "product",
    category: "prod_tincture",
    unit: "л",
    qty: 1.5,
    abv: 36,
    locationId: "loc_kitchen",
    notes: "На дистилляте 45%, сахар по вкусу"
  });
  createItem(state, {
    name: "Спирт-сырец яблочный",
    kind: "product",
    category: "prod_raw_spirit",
    unit: "л",
    qty: 6,
    abv: 28,
    locationId: "loc_cellar",
    notes: "Первая перегонка"
  });
  const sugar = createItem(state, {
    name: "Сахар",
    kind: "raw",
    category: "raw_sugar",
    unit: "кг",
    qty: 12,
    locationId: "loc_pantry",
    notes: "Сухой, в закрытом пакете"
  });
  const yeast = createItem(state, {
    name: "Дрожжи винные",
    kind: "raw",
    category: "raw_yeast",
    unit: "г",
    qty: 200,
    locationId: "loc_kitchen",
    notes: "Хранить в холодильнике"
  });
  const apples = createItem(state, {
    name: "Яблоки осенние",
    kind: "raw",
    category: "raw_apples",
    unit: "кг",
    qty: 30,
    locationId: "loc_bath",
    notes: "Сорт антоновка, для кальвадоса"
  });
  createItem(state, {
    name: "Бутылки 0,5 л",
    kind: "raw",
    category: "raw_supplies",
    unit: "шт",
    qty: 24,
    locationId: "loc_pantry",
    notes: "Стекло, винтовая крышка"
  });

  applyOperation(state, sugar.id, "out", 3, "Закладка яблочной браги");
  applyOperation(state, yeast.id, "out", 80, "Закладка яблочной браги");
  applyOperation(state, apples.id, "out", 20, "Сортировка и мойка");

  createRecipe(state, {
    name: "Яблочная брага для кальвадоса",
    kind: "mash",
    outputL: 30,
    ingredients: [
      { name: "Яблоки", qty: 35, unit: "кг" },
      { name: "Сахар", qty: 3, unit: "кг" },
      { name: "Вода", qty: 10, unit: "л" },
      { name: "Дрожжи винные", qty: 100, unit: "г" }
    ],
    steps:
      "1. Перебрать и вымыть яблоки.\n2. Измельчить до состояния пюре, добавить воду и сахар.\n3. Внести разброженные дрожжи при 20–24 °C.\n4. Поставить гидрозатвор, бродить до окончания выделения газа.",
    notes: "Затем перегнать на колонне с парогенератором, отобрать головы и хвосты."
  });
  createRecipe(state, {
    name: "Вишнёвая настойка",
    kind: "infusion",
    outputL: 2,
    ingredients: [
      { name: "Дистиллят 45%", qty: 2, unit: "л" },
      { name: "Вишня свежая", qty: 300, unit: "г" },
      { name: "Сахар", qty: 80, unit: "г" }
    ],
    steps:
      "1. Вишню вымыть, удалить плодоножки и слегка размять.\n2. Залить дистиллятом, убрать в тёмное место на 14–21 день.\n3. Процедить, добавить сахар по вкусу, дать отдохнуть 2–3 дня.",
    notes: "Пробовать на 14-й день; при необходимости добавить сахарный сироп."
  });

  const today = todayStr();
  createAging(state, {
    name: "Вишнёвая настойка",
    startDate: addDays(today, -25),
    durationDays: 20,
    itemId: tincture.id,
    notes: "Партия для дегустации. Проверить баланс сахара."
  });
  createAging(state, {
    name: "Кальвадос: выдержка в бочке",
    startDate: addDays(today, -14),
    durationDays: 14,
    itemId: calvados.id,
    notes: "Бочка 10 л, средний обжиг. Попробовать и решить, держать ли дальше."
  });
  createAging(state, {
    name: "Яблочный бренди",
    startDate: addDays(today, -5),
    durationDays: 30,
    itemId: brandy.id,
    notes: "Держать в подвале при стабильной температуре."
  });
  return state;
}

// Data model, validation and mutations for «Амбар».
// Everything is stored locally in the browser (localStorage); there is no backend.

export const STORAGE_KEY = "ambarn.v1";
export const APP_VERSION = "1.0.0";

export const CATEGORIES = [
  { id: "sugar", label: "Сахар", icon: "cube", color: "#d8a56d", spirit: false, units: ["кг", "г"], defaultUnit: "кг" },
  { id: "yeast", label: "Дрожжи", icon: "bubbles", color: "#c9b27e", spirit: false, units: ["г", "кг"], defaultUnit: "г" },
  { id: "grain", label: "Зерно и солод", icon: "grain", color: "#b9986a", spirit: false, units: ["кг", "г"], defaultUnit: "кг" },
  { id: "concentrate", label: "Концентраты", icon: "droplet", color: "#b4835d", spirit: false, units: ["л", "мл", "кг"], defaultUnit: "л" },
  { id: "wash", label: "Брага", icon: "bubbles", color: "#93a77d", spirit: true, units: ["л", "мл"], defaultUnit: "л" },
  { id: "raw_spirit", label: "Спирт-сырец", icon: "flask", color: "#c48e66", spirit: true, units: ["л", "мл"], defaultUnit: "л" },
  { id: "distillate", label: "Дистиллят", icon: "flask", color: "#d39a68", spirit: true, units: ["л", "мл"], defaultUnit: "л" },
  { id: "drink", label: "Готовые напитки", icon: "glass", color: "#c98676", spirit: true, units: ["л", "мл"], defaultUnit: "л" },
  { id: "supplies", label: "Тара и расходники", icon: "archive", color: "#9b9182", spirit: false, units: ["шт"], defaultUnit: "шт" },
  { id: "other", label: "Другое", icon: "tag", color: "#a79987", spirit: false, units: ["л", "мл", "кг", "г", "шт"], defaultUnit: "шт" }
];

export const RECIPE_KINDS = [
  { id: "mash", label: "Брага" },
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

export const PRODUCT_CATEGORIES = ["raw_spirit", "distillate", "drink"];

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

export function categoryById(id) {
  return CATEGORIES.find((category) => category.id === id) || null;
}

export function recipeKindById(id) {
  return RECIPE_KINDS.find((kind) => kind.id === id) || RECIPE_KINDS[RECIPE_KINDS.length - 1];
}

export function isVolumeUnit(unit) {
  return unit === "л" || unit === "мл";
}

export function volumeLiters(qty, unit) {
  if (unit === "л") return qty;
  if (unit === "мл") return qty / 1000;
  return null;
}

export function itemAbsoluteAlcohol(item) {
  if (!item || item.abv === null || item.abv === undefined) return null;
  const liters = volumeLiters(item.qty, item.unit);
  if (liters === null) return null;
  return liters * (item.abv / 100);
}

export function totalAbsoluteAlcohol(items) {
  return items.reduce((sum, item) => sum + (itemAbsoluteAlcohol(item) || 0), 0);
}

export function isLowStock(item) {
  return item.minQty !== null && item.minQty > 0 && item.qty <= item.minQty + 1e-9;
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
    version: 1,
    items: [],
    operations: [],
    recipes: [],
    aging: [],
    settings: { theme: "dark" },
    meta: { createdAt: nowIso() }
  };
}

function cleanText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function finiteOr(value, fallback = 0) {
  const n = toNumber(value);
  return n === null ? fallback : n;
}

export function normalizeState(raw) {
  const base = defaultState();
  if (!raw || typeof raw !== "object") return base;

  const items = (Array.isArray(raw.items) ? raw.items : []).map((source) => {
    const category = categoryById(source?.category) || categoryById("other");
    const unit = category.units.includes(source?.unit) ? source.unit : category.defaultUnit;
    const qty = Math.max(0, round6(finiteOr(source?.qty, 0)));
    const rawAbv = toNumber(source?.abv);
    const abv = category.spirit && rawAbv !== null ? Math.max(0, Math.min(100, rawAbv)) : null;
    const minQtyRaw = toNumber(source?.minQty);
    return {
      id: cleanText(source?.id) || uid("item"),
      name: cleanText(source?.name) || "Без названия",
      category: category.id,
      qty,
      unit,
      abv: category.spirit && abv > 0 ? abv : null,
      minQty: minQtyRaw !== null && minQtyRaw > 0 ? minQtyRaw : null,
      notes: typeof source?.notes === "string" ? source.notes : "",
      createdAt: typeof source?.createdAt === "string" ? source.createdAt : nowIso(),
      updatedAt: typeof source?.updatedAt === "string" ? source.updatedAt : nowIso()
    };
  });

  const operations = (Array.isArray(raw.operations) ? raw.operations : []).map((source) => {
    const type = Object.prototype.hasOwnProperty.call(OPERATION_TYPES, source?.type) ? source.type : "adjust";
    const qty = Math.abs(finiteOr(source?.qty, 0));
    let delta = finiteOr(source?.delta, 0);
    if (type === "in") delta = Math.abs(delta || qty);
    if (type === "out" || type === "loss") delta = -Math.abs(delta || qty);
    const afterRaw = toNumber(source?.after);
    return {
      id: cleanText(source?.id) || uid("op"),
      at: typeof source?.at === "string" ? source.at : nowIso(),
      type,
      itemId: cleanText(source?.itemId),
      itemName: cleanText(source?.itemName) || "Без названия",
      category: categoryById(source?.category)?.id || "other",
      qty,
      delta,
      unit: cleanText(source?.unit) || "шт",
      abv: toNumber(source?.abv),
      after: afterRaw === null ? null : Math.max(0, afterRaw),
      note: typeof source?.note === "string" ? source.note : "",
      meta: source?.meta && typeof source.meta === "object" && !Array.isArray(source.meta) ? { ...source.meta } : null
    };
  });

  const recipes = (Array.isArray(raw.recipes) ? raw.recipes : []).map((source) => {
    const kind = RECIPE_KINDS.some((k) => k.id === source?.kind) ? source.kind : "other";
    const output = toNumber(source?.outputL);
    const ingredients = (Array.isArray(source?.ingredients) ? source.ingredients : []).map((ingredient) => ({
      name: cleanText(ingredient?.name),
      qty: Math.max(0, finiteOr(ingredient?.qty, 0)),
      unit: INGREDIENT_UNITS.includes(ingredient?.unit) ? ingredient.unit : "г"
    })).filter((ingredient) => ingredient.name);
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

  const aging = (Array.isArray(raw.aging) ? raw.aging : []).map((source) => {
    const duration = Math.max(1, Math.round(finiteOr(source?.durationDays, 1)));
    return {
      id: cleanText(source?.id) || uid("aging"),
      name: cleanText(source?.name) || "Без названия",
      startDate: isValidDateStr(source?.startDate) ? source.startDate : todayStr(),
      durationDays: duration,
      itemId: cleanText(source?.itemId) || null,
      notes: typeof source?.notes === "string" ? source.notes : "",
      createdAt: typeof source?.createdAt === "string" ? source.createdAt : nowIso(),
      updatedAt: typeof source?.updatedAt === "string" ? source.updatedAt : nowIso()
    };
  });

  const theme = raw?.settings?.theme === "light" ? "light" : "dark";
  return {
    version: 1,
    items,
    operations,
    recipes,
    aging,
    settings: { theme },
    meta: raw?.meta && typeof raw.meta === "object" ? { ...raw.meta } : base.meta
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

// ---- Mutations ----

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
    category: entry.category || "other",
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

function buildItemFields(state, input) {
  const category = categoryById(input?.category);
  if (!category) throw new Error("Выберите категорию.");
  const name = cleanText(input?.name);
  if (!name) throw new Error("Укажите название позиции.");
  const unit = category.units.includes(input?.unit) ? input.unit : category.defaultUnit;
  const qty = toNumber(input?.qty);
  if (qty === null || qty < 0) throw new Error("Количество должно быть числом не меньше нуля.");
  let abv = null;
  if (category.spirit) {
    const parsed = toNumber(input?.abv);
    if (parsed === null || parsed <= 0 || parsed > 100) {
      throw new Error("Для спирта, браги и напитков укажите крепость от 0,1 до 100%.");
    }
    abv = parsed;
  }
  const minRaw = toNumber(input?.minQty);
  if (minRaw !== null && minRaw < 0) throw new Error("Минимальный остаток не может быть отрицательным.");
  return {
    name,
    category: category.id,
    unit,
    qty: round6(qty),
    abv,
    minQty: minRaw !== null && minRaw > 0 ? minRaw : null,
    notes: cleanText(input?.notes)
  };
}

export function createItem(state, input) {
  const fields = buildItemFields(state, input);
  const timestamp = nowIso();
  const item = { id: uid("item"), ...fields, createdAt: timestamp, updatedAt: timestamp };
  state.items.unshift(item);
  if (item.qty > 0) {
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
  }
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
    note
  });
  return item;
}

export function compatibleTransferCategories(item) {
  return CATEGORIES.filter((category) => {
    if (category.id === item.category) return false;
    if (!category.units.includes(item.unit)) return false;
    if (category.spirit && !(item.abv > 0)) return false;
    return true;
  });
}

export function transferItem(state, sourceId, input) {
  const source = assertItem(state, sourceId);
  const amount = toNumber(input?.amount);
  if (amount === null || amount <= 0) throw new Error("Введите количество больше нуля.");
  if (amount > source.qty + 1e-9) {
    throw new Error(`Недостаточно остатка: доступно ${source.qty} ${source.unit}.`);
  }
  const target = categoryById(input?.targetCategory);
  if (!target) throw new Error("Выберите категорию, куда переместить остаток.");
  if (target.id === source.category) throw new Error("Выберите другую категорию.");
  if (!target.units.includes(source.unit)) {
    throw new Error(`Категория «${target.label}» не использует единицу «${source.unit}».`);
  }
  let abv = null;
  if (target.spirit) {
    const parsed = source.abv > 0 ? source.abv : toNumber(input?.abv);
    if (parsed === null || parsed <= 0 || parsed > 100) {
      throw new Error("Для категории-спирта укажите крепость от 0,1 до 100%.");
    }
    abv = parsed;
  }
  const name = cleanText(input?.name) || source.name;
  const note = cleanText(input?.note);
  const timestamp = nowIso();
  source.qty = round6(source.qty - amount);
  source.updatedAt = timestamp;

  const moved = {
    id: uid("item"),
    name,
    category: target.id,
    qty: round6(amount),
    unit: source.unit,
    abv,
    minQty: null,
    notes: `Перемещено из «${categoryById(source.category)?.label || "Другое"}»${note ? `: ${note}` : ""}`,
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
    meta: { toName: moved.name, toCategory: target.id, targetItemId: moved.id }
  });
  return { source, moved };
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
  const productCategory = categoryById(input?.productCategory);
  if (!productCategory || !productCategory.spirit || productCategory.id === "wash") {
    throw new Error("Выберите категорию продукта: спирт-сырец, дистиллят или готовый напиток.");
  }
  if (!productCategory.units.includes(source.unit)) {
    throw new Error("Единица продукта не подходит выбранной категории.");
  }
  const productQty = toNumber(input?.productQty);
  if (productQty === null || productQty <= 0) throw new Error("Введите объём полученного продукта больше нуля.");
  const productAbv = toNumber(input?.productAbv);
  if (productAbv === null || productAbv <= 0 || productAbv > 100) {
    throw new Error("Укажите крепость продукта от 0,1 до 100%.");
  }
  let productName = cleanText(input?.productName);
  if (!productName) {
    productName = productCategory.id === "raw_spirit" ? "Спирт-сырец" : productCategory.id === "drink" ? "Напиток" : "Дистиллят";
  }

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

  // Products with the same name, category, unit and strength are accumulated into one lot.
  let product = state.items.find(
    (item) =>
      item.category === productCategory.id &&
      item.unit === source.unit &&
      item.name.toLowerCase() === productName.toLowerCase() &&
      Math.abs((item.abv || 0) - productAbv) < 1e-9
  );
  if (product) {
    product.qty = round6(product.qty + productQty);
    product.updatedAt = timestamp;
  } else {
    product = {
      id: uid("item"),
      name: productName,
      category: productCategory.id,
      qty: round6(productQty),
      unit: source.unit,
      abv: productAbv,
      minQty: null,
      notes: `Получено при перегонке из «${source.name}»`,
      createdAt: timestamp,
      updatedAt: timestamp
    };
    state.items.unshift(product);
  }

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
      productItemId: product.id,
      lossAsL: round6(lossAs)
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
  return { source, product, lossAs };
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

function sanitizeRecipeInput(input) {
  const name = cleanText(input?.name);
  if (!name) throw new Error("Укажите название рецепта.");
  const kind = RECIPE_KINDS.some((k) => k.id === input?.kind) ? input.kind : "other";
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
    version: 1,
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
  const sugar = createItem(state, {
    name: "Сахар",
    category: "sugar",
    unit: "кг",
    qty: 8,
    minQty: 3,
    notes: "Свежая партия, сухой"
  });
  const yeast = createItem(state, {
    name: "Дрожжи хлебопекарные",
    category: "yeast",
    unit: "г",
    qty: 250,
    minQty: 100,
    notes: "В холодильнике"
  });
  createItem(state, {
    name: "Брага сахарная",
    category: "wash",
    unit: "л",
    qty: 20,
    abv: 11,
    notes: "Поставлена 5 дней назад, брожение активное"
  });
  const raw = createItem(state, {
    name: "Спирт-сырец",
    category: "raw_spirit",
    unit: "л",
    qty: 12,
    abv: 48,
    notes: "Первая перегонка"
  });
  const distillate = createItem(state, {
    name: "Дистиллят пшеничный",
    category: "distillate",
    unit: "л",
    qty: 4.2,
    abv: 63,
    minQty: 5,
    notes: "Тело перегона, партия №3"
  });
  const drink = createItem(state, {
    name: "Настойка кедровая",
    category: "drink",
    unit: "л",
    qty: 1.5,
    abv: 38,
    notes: "Настаивается в тёмной таре"
  });
  createItem(state, {
    name: "Бутылки 0,5 л",
    category: "supplies",
    unit: "шт",
    qty: 24,
    minQty: 12,
    notes: "Стекло, винтовая крышка"
  });

  applyOperation(state, sugar.id, "out", 5, "Закладка сахарной браги");
  applyOperation(state, yeast.id, "out", 100, "Закладка сахарной браги");
  applyOperation(state, raw.id, "out", 4, "Вторая дробная перегонка");
  applyOperation(state, distillate.id, "in", 1.4, "Голова и тело после второй перегонки");

  createRecipe(state, {
    name: "Сахарная брага 1:5",
    kind: "mash",
    outputL: 25,
    ingredients: [
      { name: "Сахар", qty: 5, unit: "кг" },
      { name: "Вода", qty: 20, unit: "л" },
      { name: "Дрожжи", qty: 100, unit: "г" }
    ],
    steps:
      "1. Вскипятить часть воды и растворить сахар.\n2. Долить холодную воду до общего объёма 20 л.\n3. Внести разброженные дрожжи при температуре 25–28 °C.\n4. Поставить гидрозатвор, держать в тепле и темноте.",
    notes: "Гидромодуль 1:4. Ориентировочный срок брожения — 7–10 дней при 25 °C."
  });
  createRecipe(state, {
    name: "Кедровая настойка",
    kind: "infusion",
    outputL: 2,
    ingredients: [
      { name: "Дистиллят 40%", qty: 2, unit: "л" },
      { name: "Кедровые орехи", qty: 200, unit: "г" },
      { name: "Сахарный сироп 1:1", qty: 60, unit: "мл" }
    ],
    steps:
      "1. Ядра кедровых орехов слегка подсушить и переложить в чистую банку.\n2. Залить дистиллятом крепостью 40%.\n3. Настаивать 14–21 день в тёмном месте, периодически взбалтывать.\n4. Процедить, при желании добавить сироп по вкусу и дать отдохнуть.",
    notes: "После добавления сиропа крепость немного снизится."
  });

  const today = todayStr();
  createAging(state, {
    name: "Настойка кедровая",
    startDate: addDays(today, -5),
    durationDays: 30,
    itemId: drink.id,
    notes: "Пробовать на 21-й день; хранить в темноте."
  });
  createAging(state, {
    name: "Вишнёвый ликёр",
    startDate: addDays(today, -25),
    durationDays: 20,
    itemId: null,
    notes: "Партия для дегустации. Проверить баланс сахара."
  });
  createAging(state, {
    name: "Дубовая настойка",
    startDate: addDays(today, -14),
    durationDays: 14,
    itemId: null,
    notes: "Щепа обжаренная, средний кальянный обжиг."
  });
  return state;
}

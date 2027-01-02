// Data model, validation, directories, sales and mutations for «Амбар» v3.
// Everything is stored locally in the browser (localStorage); there is no backend.

export const STORAGE_KEY = "ambar.v1";
export const LEGACY_STORAGE_KEY = "ambarn.v1";
export const BACKUP_FORMAT = "ambar-backup";
export const LEGACY_BACKUP_FORMAT = "ambarn-backup";
export const APP_VERSION = "2.5.0";
export const STATE_VERSION = 6;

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
  },
  ingredient: {
    title: "Ингредиенты и фрукты",
    subtitle: "Яблоки, вишня, ягоды, виноград, зерно и другие основы вкуса напитков.",
    singular: "ингредиент / вкус",
    addPlaceholder: "Например, Груша дичка",
    empty: "Ингредиентов пока нет"
  },
  preserveType: {
    title: "Виды запасов",
    subtitle: "Овощные, фруктовые, мясные, рыбные, грибные запасы, соки, варенье и компоты.",
    singular: "вид запаса",
    addPlaceholder: "Например, Огурцы солёные",
    empty: "Видов запасов пока нет"
  },
  preserveContainer: {
    title: "Тара",
    subtitle: "Банки, бутылки, пакеты, ящики и другие виды тары для запасов.",
    singular: "вид тары",
    addPlaceholder: "Например, Банка 0,5 л",
    empty: "Видов тары пока нет"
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
export const PRESERVE_RECIPE_UNITS = ["шт", "л", "кг"];

export const PRESERVE_CONTAINERS = [
  { id: "jar", name: "Банка", color: "#d81b60", icon: "jar" },
  { id: "bottle", name: "Бутылка", color: "#fb8c00", icon: "bottle" },
  { id: "plastic_bottle", name: "Пластиковая бутылка", color: "#1e88e5", icon: "plastic_bottle" },
  { id: "bag", name: "Пакет", color: "#43a047", icon: "bag" },
  { id: "can", name: "Жестяная банка", color: "#6d4c41", icon: "can" },
  { id: "crate", name: "Ящик", color: "#8d6e63", icon: "crate" },
  { id: "bucket", name: "Ведро", color: "#00838f", icon: "bucket" },
  { id: "demijohn", name: "Бутыль", color: "#8e24aa", icon: "demijohn" },
  { id: "other", name: "Другое", color: "#78909c", icon: "archive" }
];

export function preserveContainerLabel(stateOrId, idMaybe) {
  if (stateOrId && typeof stateOrId === "object" && idMaybe !== undefined) {
    return findDirectoryEntry(stateOrId, "preserveContainer", idMaybe)?.name || "Без тары";
  }
  const id = stateOrId;
  return PRESERVE_CONTAINERS.find((entry) => entry.id === id)?.name || "Тара";
}

export const AGING_VESSELS = [
  { id: "barrel", label: "Бочка" },
  { id: "bottle", label: "Бутылка" },
  { id: "demijohn", label: "Стеклянный бутыль" },
  { id: "jar", label: "Банка" },
  { id: "plastic", label: "Пластиковая тара" },
  { id: "stainless", label: "Нержавеющая ёмкость" },
  { id: "ceramic", label: "Керамическая ёмкость" },
  { id: "other", label: "Другое" }
];

export function agingVesselLabel(id) {
  return AGING_VESSELS.find((entry) => entry.id === id)?.label || "";
}

function normalizeAgingVessel(value) {
  const id = cleanText(value);
  return AGING_VESSELS.some((entry) => entry.id === id) ? id : "";
}

export const OPERATION_TYPES = {
  in: "Приход",
  out: "Расход",
  sale: "Продано",
  loss: "Списание",
  process: "Перегонка",
  transfer: "Перемещение",
  adjust: "Корректировка"
};

export const COLOR_PALETTE = [
  "#e53935",
  "#fb8c00",
  "#fbc02d",
  "#43a047",
  "#00897b",
  "#1e88e5",
  "#3949ab",
  "#8e24aa",
  "#d81b60",
  "#00838f",
  "#6d4c41",
  "#78909c"
];

export const DIRECTORY_DEFAULT_COLOR = "#fbc02d";

export const DIRECTORY_ICON_KEYS = [
  "bottle",
  "jar",
  "plastic_bottle",
  "juice_bottle",
  "demijohn",
  "jug",
  "champagne",
  "glass",
  "tumbler",
  "mug",
  "decanter",
  "flask",
  "barrel",
  "can",
  "bag",
  "crate",
  "bucket",
  "archive",
  "bubbles",
  "droplet",
  "cocktail",
  "apple",
  "pear",
  "peach",
  "apricot",
  "plum",
  "cherry",
  "grapes",
  "strawberry",
  "raspberry",
  "blueberry",
  "currant",
  "gooseberry",
  "sea_buckthorn",
  "cranberry",
  "berry",
  "citrus",
  "watermelon",
  "melon",
  "pineapple",
  "banana",
  "tomato",
  "cucumber",
  "cabbage",
  "onion",
  "garlic",
  "carrot",
  "beet",
  "zucchini",
  "eggplant",
  "pumpkin",
  "mushroom",
  "pig",
  "cow",
  "ram",
  "turkey",
  "chicken",
  "meat_steak",
  "sausage",
  "fish",
  "fish_steak",
  "grain",
  "honey",
  "leaf",
  "cube",
  "pin",
  "home",
  "star",
  "tag"
];

const DEFAULT_ICON_BY_ID = {
  prod_brandy: "bottle",
  prod_calvados: "barrel",
  prod_bourbon: "barrel",
  prod_wine: "glass",
  prod_tincture: "bottle",
  prod_nalivka: "glass",
  prod_liqueur: "cocktail",
  prod_distillate: "flask",
  prod_raw_spirit: "flask",
  prod_mash: "bubbles",
  prod_drink: "tumbler",
  prod_other: "tag",
  raw_sugar: "cube",
  raw_yeast: "bubbles",
  raw_grain: "grain",
  raw_corn: "grain",
  raw_fruit: "apple",
  raw_grapes: "grapes",
  raw_apples: "apple",
  raw_water: "droplet",
  raw_concentrate: "droplet",
  raw_supplies: "archive",
  raw_other: "tag",
  loc_bath: "home",
  loc_kitchen: "home",
  loc_cellar: "pin",
  loc_pantry: "archive",
  loc_garage: "home",
  loc_cabinet: "archive",
  ing_apple: "apple",
  ing_pear: "pear",
  ing_cherry: "cherry",
  ing_sweet_cherry: "cherry",
  ing_shpanka: "cherry",
  ing_raspberry: "raspberry",
  ing_strawberry: "strawberry",
  ing_gooseberry: "gooseberry",
  ing_mulberry: "berry",
  ing_grapes: "grapes",
  ing_plum: "plum",
  ing_alyche: "plum",
  ing_wheat: "grain",
  ing_rye: "grain",
  ing_barley: "grain",
  ing_corn: "grain",
  ing_apricot: "apricot",
  ing_peach: "peach",
  ing_currant: "currant",
  ing_blackberry: "berry",
  ing_blueberry: "blueberry",
  ing_cranberry: "cranberry",
  ing_honey: "honey",
  ing_oak: "leaf",
  ing_other: "tag",
  preserve_vegetables: "carrot",
  preserve_fruits: "apple",
  preserve_juices: "juice_bottle",
  preserve_jam: "honey",
  preserve_compote: "jar",
  preserve_pickles: "cucumber",
  preserve_meat: "meat_steak",
  preserve_fish: "fish",
  preserve_mushrooms: "mushroom",
  preserve_other: "archive"
};

function defaultIconFor(type, id = "") {
  return (
    DEFAULT_ICON_BY_ID[id] ||
    (type === "product"
      ? "bottle"
      : type === "storage"
        ? "pin"
        : type === "ingredient"
          ? "cherry"
          : type === "preserveType"
            ? "archive"
            : type === "preserveContainer"
              ? "jar"
              : "cube")
  );
}

export function defaultDirectoryEntryIcon(type) {
  return defaultIconFor(type);
}

function defaultDirectories() {
  const product = [
    ["prod_brandy", "Бренди", "#e53935", "bottle"],
    ["prod_calvados", "Кальвадос", "#fb8c00", "barrel"],
    ["prod_bourbon", "Бурбон", "#f9a825", "barrel"],
    ["prod_wine", "Вино", "#8e24aa", "glass"],
    ["prod_tincture", "Настойка", "#d81b60", "bottle"],
    ["prod_nalivka", "Наливка", "#ec407a", "glass"],
    ["prod_liqueur", "Ликёр", "#ab47bc", "cocktail"],
    ["prod_distillate", "Дистиллят", "#00897b", "flask"],
    ["prod_raw_spirit", "Спирт-сырец", "#1e88e5", "flask"],
    ["prod_mash", "Брага", "#43a047", "bubbles"],
    ["prod_drink", "Напиток", "#00838f", "tumbler"],
    ["prod_other", "Другое", "#78909c", "tag"]
  ];
  const raw = [
    ["raw_sugar", "Сахар", "#fbc02d", "cube"],
    ["raw_yeast", "Дрожжи", "#fb8c00", "bubbles"],
    ["raw_grain", "Зерно и солод", "#6d4c41", "grain"],
    ["raw_corn", "Кукуруза", "#f9a825", "grain"],
    ["raw_fruit", "Фрукты и ягоды", "#ec407a", "apple"],
    ["raw_grapes", "Виноград", "#8e24aa", "grapes"],
    ["raw_apples", "Яблоки", "#e53935", "apple"],
    ["raw_water", "Вода", "#1e88e5", "droplet"],
    ["raw_concentrate", "Концентраты", "#00acc1", "droplet"],
    ["raw_supplies", "Тара и расходники", "#78909c", "archive"],
    ["raw_other", "Другое", "#90a4ae", "tag"]
  ];
  const storage = [
    ["loc_bath", "Баня", "#fb8c00", "home"],
    ["loc_kitchen", "Кухня", "#ff7043", "home"],
    ["loc_cellar", "Подвал", "#5c6bc0", "pin"],
    ["loc_pantry", "Кладовая", "#00897b", "archive"],
    ["loc_garage", "Гараж", "#607d8b", "home"],
    ["loc_cabinet", "Шкаф", "#ab47bc", "archive"]
  ];
  const ingredient = [
    ["ing_apple", "Яблоки", "#e53935", "apple"],
    ["ing_pear", "Груша", "#8bc34a", "pear"],
    ["ing_cherry", "Вишня", "#c62828", "cherry"],
    ["ing_sweet_cherry", "Черешня", "#ad1457", "cherry"],
    ["ing_shpanka", "Шпанка", "#e91e63", "cherry"],
    ["ing_raspberry", "Малина", "#d81b60", "berry"],
    ["ing_strawberry", "Клубника", "#ec407a", "strawberry"],
    ["ing_gooseberry", "Крыжовник", "#7cb342", "berry"],
    ["ing_mulberry", "Шелковица", "#6a1b9a", "berry"],
    ["ing_grapes", "Виноград", "#8e24aa", "grapes"],
    ["ing_plum", "Слива", "#7b1fa2", "plum"],
    ["ing_alyche", "Алыча", "#f4511e", "plum"],
    ["ing_apricot", "Абрикос", "#fb8c00", "apple"],
    ["ing_peach", "Персик", "#ff8a65", "apple"],
    ["ing_currant", "Смородина", "#c2185b", "berry"],
    ["ing_blackberry", "Ежевика", "#4a148c", "berry"],
    ["ing_blueberry", "Черника", "#3949ab", "berry"],
    ["ing_cranberry", "Клюква", "#b71c1c", "berry"],
    ["ing_wheat", "Пшеница", "#fbc02d", "grain"],
    ["ing_rye", "Рожь", "#8d6e63", "grain"],
    ["ing_barley", "Ячмень", "#a1887f", "grain"],
    ["ing_corn", "Кукуруза", "#f9a825", "grain"],
    ["ing_honey", "Мёд", "#f9a825", "honey"],
    ["ing_oak", "Дубовая щепа", "#795548", "leaf"],
    ["ing_other", "Другое", "#78909c", "tag"]
  ];
  const preserveType = [
    ["preserve_vegetables", "Овощные", "#43a047", "carrot"],
    ["preserve_fruits", "Фруктовые", "#fb8c00", "apple"],
    ["preserve_juices", "Соки", "#f9a825", "juice_bottle"],
    ["preserve_jam", "Варенье и джемы", "#d81b60", "honey"],
    ["preserve_compote", "Компоты", "#8e24aa", "jar"],
    ["preserve_pickles", "Соленья", "#00897b", "cucumber"],
    ["preserve_meat", "Мясные", "#b71c1c", "meat_steak"],
    ["preserve_fish", "Рыбные", "#0277bd", "fish"],
    ["preserve_mushrooms", "Грибные", "#6d4c41", "mushroom"],
    ["preserve_other", "Другое", "#78909c", "archive"]
  ];
  const preserveContainer = PRESERVE_CONTAINERS.map((entry) => [entry.id, entry.name, entry.color, entry.icon]);
  const toEntries = (list) => list.map(([id, name, color, icon]) => ({ id, name, color, icon }));
  return {
    product: toEntries(product),
    raw: toEntries(raw),
    storage: toEntries(storage),
    ingredient: toEntries(ingredient),
    preserveType: toEntries(preserveType),
    preserveContainer: toEntries(preserveContainer)
  };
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
  let value = 0;
  for (const item of items) {
    const volume = volumeLiters(item.qty, item.unit);
    if (volume !== null) {
      volumeL += volume;
      if (item.kind === "product" && item.pricePerLiter > 0) value += volume * item.pricePerLiter;
    }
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
    absoluteL,
    value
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
  if (type === "storage") {
    return (
      state.items.filter((item) => item.locationId === id).length +
      (state.preserves || []).filter((entry) => entry.locationId === id).length
    );
  }
  if (type === "preserveType") {
    return (state.preserves || []).filter((entry) => entry.typeId === id).length;
  }
  if (type === "preserveContainer") {
    return (state.preserves || []).filter((entry) => entry.container === id).length;
  }
  if (type === "ingredient") {
    return state.items.filter((item) => Array.isArray(item.ingredientIds) && item.ingredientIds.includes(id)).length;
  }
  return state.items.filter((item) => item.kind === type && item.category === id).length;
}

function assertDirectoryType(type) {
  if (!DIRECTORY_META[type]) throw new Error("Неизвестный справочник.");
}

function isValidColor(value) {
  return /^#[0-9a-f]{6}$/i.test(String(value || ""));
}

export function addDirectoryEntry(state, type, nameInput, input = {}) {
  assertDirectoryType(type);
  const list = directoryEntries(state, type);
  const name = cleanText(nameInput);
  if (!name) throw new Error("Введите название.");
  if (name.length > 80) throw new Error("Название слишком длинное — сократите до 80 символов.");
  if (list.some((entry) => entry.name.toLowerCase() === name.toLowerCase())) {
    throw new Error("Такое название уже есть в справочнике.");
  }
  const rawColor = cleanText(input.color);
  if (rawColor && !isValidColor(rawColor)) throw new Error("Выберите цвет из палитры.");
  const rawIcon = cleanText(input.icon);
  if (rawIcon && !DIRECTORY_ICON_KEYS.includes(rawIcon)) throw new Error("Выберите иконку из списка.");
  const entry = {
    id: uid(type === "storage" ? "loc" : "dir"),
    name,
    color: rawColor ? rawColor.toLowerCase() : DIRECTORY_DEFAULT_COLOR,
    icon: rawIcon || defaultDirectoryEntryIcon(type)
  };
  list.push(entry);
  return entry;
}

export function updateDirectoryEntryStyle(state, type, id, input) {
  assertDirectoryType(type);
  const entry = directoryEntries(state, type).find((candidate) => candidate.id === id);
  if (!entry) throw new Error("Пункт справочника не найден.");
  const icon = cleanText(input?.icon);
  const color = cleanText(input?.color);
  if (!DIRECTORY_ICON_KEYS.includes(icon)) throw new Error("Выберите иконку из списка.");
  if (!isValidColor(color)) throw new Error("Выберите цвет из палитры.");
  entry.icon = icon;
  entry.color = color.toLowerCase();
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
  list.splice(index, 1);
  const timestamp = nowIso();
  if (type === "storage") {
    for (const item of state.items) {
      if (item.locationId === id) {
        item.locationId = null;
        item.updatedAt = timestamp;
      }
    }
    for (const entry of state.preserves || []) {
      if (entry.locationId === id) {
        entry.locationId = null;
        entry.updatedAt = timestamp;
      }
    }
  } else if (type === "ingredient") {
    for (const item of state.items) {
      if (Array.isArray(item.ingredientIds) && item.ingredientIds.includes(id)) {
        item.ingredientIds = item.ingredientIds.filter((ingredientId) => ingredientId !== id);
        item.updatedAt = timestamp;
      }
    }
  } else if (type === "preserveType") {
    const fallback = list.find((entry) => entry.id === "preserve_other") || list[0] || null;
    const fallbackId = fallback?.id || "";
    for (const entry of state.preserves || []) {
      if (entry.typeId === id) {
        entry.typeId = fallbackId;
        entry.updatedAt = timestamp;
      }
    }
  } else if (type === "preserveContainer") {
    const fallback = list.find((entry) => entry.id === "other") || list.find((entry) => entry.id === "jar") || list[0] || null;
    const fallbackId = fallback?.id || "";
    for (const entry of state.preserves || []) {
      if (entry.container === id) {
        entry.container = fallbackId;
        entry.updatedAt = timestamp;
      }
    }
  } else {
    const fallback =
      list.find((entry) => entry.id === (type === "product" ? "prod_other" : "raw_other")) || list[0] || null;
    const fallbackId = fallback?.id || "";
    for (const item of state.items) {
      if (item.kind === type && item.category === id) {
        item.category = fallbackId;
        item.updatedAt = timestamp;
      }
    }
  }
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

export function addMonths(dateStr, months) {
  if (!isValidDateStr(dateStr)) return "";
  const [year, month, day] = dateStr.split("-").map(Number);
  const totalMonths = year * 12 + (month - 1) + Math.trunc(months);
  const targetYear = Math.floor(totalMonths / 12);
  const targetMonth = totalMonths % 12;
  const lastDay = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate();
  return `${targetYear}-${String(targetMonth + 1).padStart(2, "0")}-${String(Math.min(day, lastDay)).padStart(2, "0")}`;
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
    sales: [],
    recipes: [],
    aging: [],
    preserves: [],
    preserveOperations: [],
    preserveRecipes: [],
    directories: defaultDirectories(),
    settings: { theme: "light", workspace: "alcohol" },
    meta: { createdAt: nowIso(), uiVersion: STATE_VERSION }
  };
}

function normalizeDirectoryList(rawList, fallback, type, migrateStyles) {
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
    const color =
      !migrateStyles && isValidColor(source?.color)
        ? String(source.color).toLowerCase()
        : COLOR_PALETTE[result.length % COLOR_PALETTE.length];
    const icon =
      !migrateStyles && DIRECTORY_ICON_KEYS.includes(source?.icon)
        ? source.icon
        : defaultIconFor(type, id);
    result.push({ id, name: name.slice(0, 80), color, icon });
    seenIds.add(id);
    seenNames.add(key);
  }
  return result.length > 0 ? result : fallback.map((entry) => ({ ...entry }));
}

function normalizeDirectories(rawDirectories, legacy, migrateStyles) {
  const defaults = defaultDirectories();
  if (legacy || !rawDirectories || typeof rawDirectories !== "object") return defaults;
  const normalizeEntries = (type) =>
    Array.isArray(rawDirectories[type]) && rawDirectories[type].length === 0
      ? []
      : normalizeDirectoryList(rawDirectories[type], defaults[type], type, migrateStyles);
  return {
    product: normalizeEntries("product"),
    raw: normalizeEntries("raw"),
    storage: normalizeEntries("storage"),
    ingredient: normalizeEntries("ingredient"),
    preserveType: normalizeEntries("preserveType"),
    preserveContainer: normalizeEntries("preserveContainer")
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
  return { kind, category: fallback?.id || "" };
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

function normalizePreserveRecord(source, directories, storageIds) {
  const typeIds = idList(directories, "preserveType");
  const containerIds = idList(directories, "preserveContainer");
  const typeId = cleanText(source?.typeId);
  const containerRaw = cleanText(source?.container);
  let container = containerIds.has(containerRaw) ? containerRaw : "";
  if (!container) {
    container =
      ["jar", "other"].find((id) => containerIds.has(id)) || [...containerIds][0] || "";
  }
  const volumeRaw = toNumber(source?.containerVolumeL);
  const containerVolumeL = volumeRaw !== null && volumeRaw > 0 ? round6(volumeRaw) : null;
  const qty = Math.max(0, round6(finiteOr(source?.qty, 0)));
  const madeRaw = cleanText(source?.madeDate);
  const madeDate = isValidDateStr(madeRaw) ? madeRaw : "";
  const monthsRaw = toNumber(source?.shelfLifeMonths);
  const shelfLifeMonths = monthsRaw !== null && monthsRaw > 0 ? Math.min(600, Math.round(monthsRaw)) : null;
  const locationRaw = cleanText(source?.locationId);
  const locationId = locationRaw && storageIds.has(locationRaw) ? locationRaw : null;
  return {
    id: cleanText(source?.id) || uid("preserve"),
    name: cleanText(source?.name) || "Без названия",
    typeId: typeIds.has(typeId) ? typeId : "",
    container,
    containerVolumeL,
    qty,
    madeDate,
    shelfLifeMonths,
    locationId,
    notes: typeof source?.notes === "string" ? source.notes : "",
    createdAt: typeof source?.createdAt === "string" ? source.createdAt : nowIso(),
    updatedAt: typeof source?.updatedAt === "string" ? source.updatedAt : nowIso()
  };
}

function normalizePreserveSnapshot(snapshot, directories, storageIds) {
  if (!snapshot || typeof snapshot !== "object") return null;
  const record = normalizePreserveRecord(snapshot, directories, storageIds);
  return {
    name: record.name,
    typeId: record.typeId,
    container: record.container,
    containerVolumeL: record.containerVolumeL,
    qty: record.qty,
    madeDate: record.madeDate,
    shelfLifeMonths: record.shelfLifeMonths,
    locationId: record.locationId,
    notes: record.notes
  };
}

export function normalizeState(raw) {
  const base = defaultState();
  if (!raw || typeof raw !== "object") return base;

  const rawItems = Array.isArray(raw.items) ? raw.items : [];
  const rawVersion = Number(raw.version || 0);
  const legacy = rawVersion < 2 || rawItems.some((item) => item && !KINDS[item.kind]);
  const migrateStyles = !legacy && rawVersion < 3;
  const directories = normalizeDirectories(raw.directories, legacy, migrateStyles);
  const storageIds = idList(directories, "storage");
  const ingredientIdsSet = idList(directories, "ingredient");
  const preserveTypeIds = idList(directories, "preserveType");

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
      const rawPrice = toNumber(source?.pricePerLiter);
      const pricePerLiter =
        kind === "product" && volumeLiters(qty, unit) !== null && rawPrice !== null && rawPrice > 0 ? rawPrice : null;
      const ingredientSource = Array.isArray(source?.ingredientIds)
        ? source.ingredientIds
        : source?.ingredientId
          ? [source.ingredientId]
          : [];
      const ingredientIds =
        kind === "product"
          ? [...new Set(ingredientSource.map(cleanText).filter((id) => ingredientIdsSet.has(id)))]
          : [];
      return {
        id: cleanText(source?.id) || uid("item"),
        name: cleanText(source?.name) || entry?.name || "Без названия",
        kind,
        category: categoryId,
        unit,
        qty,
        abv,
        pricePerLiter,
        ingredientIds,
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
    if (type === "out" || type === "loss" || type === "sale") delta = -Math.abs(delta || qty);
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
      vessel: normalizeAgingVessel(source?.vessel),
      itemId: itemId && itemIds.has(itemId) ? itemId : null,
      notes: typeof source?.notes === "string" ? source.notes : "",
      createdAt: typeof source?.createdAt === "string" ? source.createdAt : nowIso(),
      updatedAt: typeof source?.updatedAt === "string" ? source.updatedAt : nowIso()
    };
  });

  const preserves = (Array.isArray(raw.preserves) ? raw.preserves : [])
    .map((source) => normalizePreserveRecord(source, directories, storageIds))
    .filter((entry) => entry.qty > 0);

  const preserveOperations = (Array.isArray(raw.preserveOperations) ? raw.preserveOperations : []).map((source) => {
    const type = ["in", "out", "loss", "transfer", "adjust"].includes(source?.type) ? source.type : "adjust";
    const qty = Math.abs(finiteOr(source?.qty, 0));
    let delta = finiteOr(source?.delta, 0);
    if (type === "in") delta = Math.abs(delta || qty);
    if (type === "out" || type === "loss") delta = -Math.abs(delta || qty);
    const afterRaw = toNumber(source?.after);
    const meta = source?.meta && typeof source.meta === "object" && !Array.isArray(source.meta) ? { ...source.meta } : null;
    if (meta) {
      if (meta.before) meta.before = normalizePreserveSnapshot(meta.before, directories, storageIds);
      if (meta.afterItem) meta.afterItem = normalizePreserveSnapshot(meta.afterItem, directories, storageIds);
    }
    const typeIdRaw = cleanText(source?.typeId);
    return {
      id: cleanText(source?.id) || uid("pop"),
      at: typeof source?.at === "string" ? source.at : nowIso(),
      type,
      preserveId: cleanText(source?.preserveId),
      preserveName: cleanText(source?.preserveName) || "Без названия",
      typeId: preserveTypeIds.has(typeIdRaw) ? typeIdRaw : "",
      qty,
      delta,
      after: afterRaw !== null ? afterRaw : null,
      note: typeof source?.note === "string" ? source.note : "",
      meta
    };
  });

  const preserveRecipes = (Array.isArray(raw.preserveRecipes) ? raw.preserveRecipes : []).map((source) => {
    const typeIdRaw = cleanText(source?.typeId);
    const outputQtyRaw = toNumber(source?.outputQty);
    const ingredients = (Array.isArray(source?.ingredients) ? source.ingredients : [])
      .map((ingredient) => ({
        name: cleanText(ingredient?.name),
        qty: toNumber(ingredient?.qty) ?? 0,
        unit: INGREDIENT_UNITS.includes(ingredient?.unit) ? ingredient.unit : "г"
      }))
      .filter((ingredient) => ingredient.name);
    return {
      id: cleanText(source?.id) || uid("precipe"),
      name: cleanText(source?.name) || "Без названия",
      typeId: preserveTypeIds.has(typeIdRaw) ? typeIdRaw : "",
      outputQty: outputQtyRaw !== null && outputQtyRaw > 0 ? outputQtyRaw : null,
      outputUnit: PRESERVE_RECIPE_UNITS.includes(source?.outputUnit) ? source.outputUnit : "шт",
      ingredients,
      steps: typeof source?.steps === "string" ? source.steps : "",
      notes: typeof source?.notes === "string" ? source.notes : "",
      createdAt: typeof source?.createdAt === "string" ? source.createdAt : nowIso(),
      updatedAt: typeof source?.updatedAt === "string" ? source.updatedAt : nowIso()
    };
  });

  const sales = (Array.isArray(raw.sales) ? raw.sales : [])
    .map((source) => {
      const unit = cleanText(source?.unit) || "л";
      const qty = Math.max(0, round6(finiteOr(source?.qty, 0)));
      const rawVolume = toNumber(source?.volumeL);
      const volumeL = rawVolume !== null ? Math.max(0, rawVolume) : volumeLiters(qty, unit) || 0;
      const category = normalizeCategoryRef(directories, cleanText(source?.category), "product");
      const categoryEntry = directories.product.find((entry) => entry.id === category);
      const priceRaw = toNumber(source?.pricePerLiter);
      const pricePerLiter = priceRaw !== null && priceRaw >= 0 ? priceRaw : 0;
      const rawAmount = toNumber(source?.amount);
      const amount = rawAmount !== null ? Math.max(0, Math.round(rawAmount * 100) / 100) : Math.round(volumeL * pricePerLiter * 100) / 100;
      return {
        id: cleanText(source?.id) || uid("sale"),
        at: typeof source?.at === "string" ? source.at : nowIso(),
        itemId: cleanText(source?.itemId),
        itemName: cleanText(source?.itemName) || "Без названия",
        category,
        categoryName: cleanText(source?.categoryName) || categoryEntry?.name || "Без категории",
        unit,
        qty,
        volumeL: round6(volumeL),
        pricePerLiter,
        amount,
        note: typeof source?.note === "string" ? source.note : "",
        createdAt: typeof source?.createdAt === "string" ? source.createdAt : nowIso()
      };
    })
    .filter((sale) => sale.qty > 0);

  const theme = legacy ? "light" : raw?.settings?.theme === "dark" ? "dark" : "light";
  const workspace = raw?.settings?.workspace === "preserves" ? "preserves" : "alcohol";
  const rawMeta = raw?.meta && typeof raw.meta === "object" ? raw.meta : {};
  return {
    version: STATE_VERSION,
    items,
    operations,
    sales,
    recipes,
    aging,
    preserves,
    preserveOperations,
    preserveRecipes,
    directories,
    settings: { theme, workspace },
    meta: { ...base.meta, ...rawMeta, uiVersion: STATE_VERSION }
  };
}

export function loadState() {
  try {
    if (typeof localStorage === "undefined") return defaultState();
    const currentText = localStorage.getItem(STORAGE_KEY);
    const legacyText = currentText ? null : localStorage.getItem(LEGACY_STORAGE_KEY);
    const text = currentText || legacyText;
    if (!text) return defaultState();
    const state = normalizeState(JSON.parse(text));
    if (!currentText && legacyText) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        localStorage.removeItem(LEGACY_STORAGE_KEY);
      } catch (error) {
        console.warn("Не удалось перенести данные в новый ключ хранилища:", error);
      }
    }
    return state;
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
  if (!category && directoryEntries(state, input.kind).length > 0) throw new Error("Выберите категорию из справочника.");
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
  let pricePerLiter = null;
  if (input.kind === "product" && isVolumeUnit(input.unit)) {
    const parsedPrice = toNumber(input?.pricePerLiter);
    if (parsedPrice !== null) {
      if (parsedPrice < 0) throw new Error("Цена за литр не может быть отрицательной.");
      if (parsedPrice > 0) pricePerLiter = parsedPrice;
    }
  }
  const ingredientIds = [];
  if (input.kind === "product") {
    const rawIds = Array.isArray(input?.ingredientIds) ? input.ingredientIds : [];
    for (const rawId of rawIds) {
      const id = cleanText(rawId);
      if (!id || ingredientIds.includes(id)) continue;
      if (!findDirectoryEntry(state, "ingredient", id)) {
        throw new Error("Выбранный ингредиент не найден в справочнике вкусов.");
      }
      ingredientIds.push(id);
    }
  }
  return {
    name: cleanText(input?.name) || category?.name || "Без названия",
    kind: input.kind,
    category: category?.id || "",
    unit: input.unit,
    qty: round6(qty),
    abv,
    pricePerLiter,
    ingredientIds,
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
    note: "Начальный остаток",
    meta: { before: null, afterItem: snapshotItem(item), removed: false }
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
  if (index !== -1) {
    state.items.splice(index, 1);
    for (const entry of state.aging) {
      if (entry.itemId === item.id) entry.itemId = null;
    }
  }
  return true;
}

function snapshotItem(item) {
  if (!item) return null;
  return {
    name: item.name,
    kind: item.kind,
    category: item.category,
    unit: item.unit,
    qty: item.qty,
    abv: item.abv ?? null,
    pricePerLiter: item.pricePerLiter ?? null,
    ingredientIds: Array.isArray(item.ingredientIds) ? [...item.ingredientIds] : [],
    locationId: item.locationId ?? null,
    notes: item.notes || ""
  };
}

function restoreItemFromSnapshot(state, itemId, snapshot) {
  const existing = state.items.find((candidate) => candidate.id === itemId);
  if (existing) return existing;
  if (!snapshot) throw new Error("Недостаточно данных для отмены: позиция уже удалена.");
  const kind = KINDS[snapshot.kind] ? snapshot.kind : "raw";
  let category = cleanText(snapshot.category);
  if (!findDirectoryEntry(state, kind, category)) {
    const fallback =
      findDirectoryEntry(state, kind, kind === "product" ? "prod_other" : "raw_other") ||
      directoryEntries(state, kind)[0];
    category = fallback?.id || "";
  }
  const unit = UNITS.includes(snapshot.unit) ? snapshot.unit : "л";
  const qty = Math.max(0, round6(finiteOr(snapshot.qty, 0)));
  if (!(qty > 0)) throw new Error("Не удалось восстановить позицию: в снимке нет остатка.");
  const locationId = snapshot.locationId && findDirectoryEntry(state, "storage", snapshot.locationId) ? snapshot.locationId : null;
  const rawAbv = toNumber(snapshot.abv);
  const abv = volumeLiters(qty, unit) !== null && rawAbv !== null && rawAbv > 0 ? Math.min(100, rawAbv) : null;
  const rawPrice = toNumber(snapshot.pricePerLiter);
  const pricePerLiter = kind === "product" && volumeLiters(qty, unit) !== null && rawPrice !== null && rawPrice > 0 ? rawPrice : null;
  const ingredientIds =
    kind === "product" && Array.isArray(snapshot.ingredientIds)
      ? [...new Set(snapshot.ingredientIds.map(cleanText).filter((id) => findDirectoryEntry(state, "ingredient", id)))]
      : [];
  const timestamp = nowIso();
  const restored = {
    id: itemId,
    name: cleanText(snapshot.name) || "Без названия",
    kind,
    category,
    unit,
    qty,
    abv,
    pricePerLiter,
    ingredientIds,
    locationId,
    notes: typeof snapshot.notes === "string" ? snapshot.notes : "",
    createdAt: timestamp,
    updatedAt: timestamp
  };
  state.items.unshift(restored);
  return restored;
}

function addBackToItem(state, itemId, amount, beforeSnapshot, timestamp) {
  const existing = state.items.find((candidate) => candidate.id === itemId);
  if (existing) {
    existing.qty = round6(existing.qty + amount);
    existing.updatedAt = timestamp;
    return existing;
  }
  if (!beforeSnapshot) throw new Error("Недостаточно данных для отмены: позиция уже удалена.");
  const restored = restoreItemFromSnapshot(state, itemId, beforeSnapshot);
  restored.updatedAt = timestamp;
  return restored;
}

export function applyOperation(state, itemId, type, amountInput, note = "") {
  if (!["in", "out", "loss"].includes(type)) throw new Error("Неизвестный тип операции.");
  const item = assertItem(state, itemId);
  const amount = toNumber(amountInput);
  if (amount === null || amount <= 0) throw new Error("Введите количество больше нуля.");
  if (type !== "in" && amount > item.qty + 1e-9) {
    throw new Error(`Недостаточно остатка: доступно ${item.qty} ${item.unit}.`);
  }
  const before = snapshotItem(item);
  const newQty = round6(type === "in" ? item.qty + amount : item.qty - amount);
  item.qty = Math.max(0, newQty);
  item.updatedAt = nowIso();
  let removed = false;
  if (type !== "in") removed = removeIfEmpty(state, item);
  const afterItem = snapshotItem(item);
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
    meta: { before, afterItem, removed }
  });
  return { item, removed };
}

export function sellItem(state, itemId, input) {
  const item = assertItem(state, itemId);
  if (item.kind !== "product") throw new Error("Отметить проданным можно только продукт.");
  if (!isVolumeUnit(item.unit)) {
    throw new Error("Продажа по цене за литр доступна для продуктов в литрах или миллилитрах.");
  }
  const amount = toNumber(input?.amount);
  if (amount === null || amount <= 0) throw new Error("Введите количество больше нуля.");
  if (amount > item.qty + 1e-9) {
    throw new Error(`Недостаточно остатка: доступно ${item.qty} ${item.unit}.`);
  }
  const rawPrice = toNumber(input?.pricePerLiter);
  const pricePerLiter = rawPrice !== null ? rawPrice : item.pricePerLiter;
  if (pricePerLiter === null || pricePerLiter === undefined) throw new Error("Укажите цену продажи за литр.");
  if (pricePerLiter < 0) throw new Error("Цена за литр не может быть отрицательной.");
  const note = cleanText(input?.note);
  const timestamp =
    input?.at && !Number.isNaN(new Date(input.at).getTime()) ? new Date(input.at).toISOString() : nowIso();
  const volumeL = round6(volumeLiters(amount, item.unit));
  const money = Math.round((volumeL * pricePerLiter + Number.EPSILON) * 100) / 100;
  const before = snapshotItem(item);
  item.qty = round6(item.qty - amount);
  item.updatedAt = nowIso();
  const removed = removeIfEmpty(state, item);
  if (removed) {
    for (const entry of state.aging) {
      if (entry.itemId === item.id) entry.itemId = null;
    }
  }
  const category = findDirectoryEntry(state, "product", item.category);
  const afterItem = snapshotItem(item);
  const sale = {
    id: uid("sale"),
    at: timestamp,
    itemId: item.id,
    itemName: item.name,
    category: item.category,
    categoryName: category?.name || "Без категории",
    unit: item.unit,
    qty: round6(amount),
    volumeL,
    pricePerLiter,
    amount: money,
    note,
    createdAt: nowIso()
  };
  state.sales.unshift(sale);
  addLog(state, {
    type: "sale",
    at: timestamp,
    itemId: item.id,
    itemName: item.name,
    category: item.category,
    qty: round6(amount),
    delta: -round6(amount),
    unit: item.unit,
    abv: item.abv,
    after: item.qty,
    note,
    meta: { saleId: sale.id, pricePerLiter, volumeL, amount: money, removed, before, afterItem, saleSnapshot: { ...sale } }
  });
  return { item, sale, removed, amount: money };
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
  if (!targetCategory && directoryEntries(state, input.targetKind).length > 0) {
    throw new Error("Выберите категорию для новой позиции.");
  }
  const targetLocationId = resolveStorageId(
    state,
    input?.targetLocationId !== undefined ? input.targetLocationId : source.locationId
  );
  const name = cleanText(input?.name) || source.name;
  const note = cleanText(input?.note);
  const timestamp = nowIso();
  const before = snapshotItem(source);
  source.qty = round6(source.qty - amount);
  source.updatedAt = timestamp;
  const sourceRemoved = removeIfEmpty(state, source);
  const moved = {
    id: uid("item"),
    name,
    kind: input.targetKind,
    category: targetCategory?.id || "",
    qty: round6(amount),
    unit: source.unit,
    abv: isVolumeUnit(source.unit) ? source.abv : null,
    pricePerLiter:
      input.targetKind === "product" && isVolumeUnit(source.unit) && source.kind === "product"
        ? source.pricePerLiter ?? null
        : null,
    ingredientIds:
      input.targetKind === "product" && source.kind === "product" && Array.isArray(source.ingredientIds)
        ? source.ingredientIds.filter((id) => findDirectoryEntry(state, "ingredient", id))
        : [],
    locationId: targetLocationId,
    notes: `Перемещено из «${source.name}»${note ? ` · ${note}` : ""}`,
    createdAt: timestamp,
    updatedAt: timestamp
  };
  state.items.unshift(moved);
  const sourceAfter = snapshotItem(source);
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
      sourceRemoved,
      before,
      afterItem: sourceAfter,
      toSnapshot: snapshotItem(moved)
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
  if (!productCategory && directoryEntries(state, "product").length > 0) {
    throw new Error("Выберите вид продукта из справочника.");
  }
  const productQty = toNumber(input?.productQty);
  if (productQty === null || productQty <= 0) throw new Error("Введите объём полученного продукта больше нуля.");
  const productAbv = toNumber(input?.productAbv);
  if (productAbv === null || productAbv <= 0 || productAbv > 100) {
    throw new Error("Укажите крепость продукта от 0,1 до 100%.");
  }
  const productCategoryId = productCategory?.id || "";
  const productName = cleanText(input?.productName) || productCategory?.name || "Без названия";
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
  const before = snapshotItem(source);
  const undoGroup = uid("undo");
  source.qty = round6(source.qty - amount);
  source.updatedAt = timestamp;
  const sourceRemoved = removeIfEmpty(state, source);
  const product = {
    id: uid("item"),
    name: productName,
    kind: "product",
    category: productCategoryId,
    qty: round6(productQty),
    unit: source.unit,
    abv: productAbv,
    pricePerLiter: null,
    ingredientIds:
      source.kind === "product" && Array.isArray(source.ingredientIds)
        ? source.ingredientIds.filter((id) => findDirectoryEntry(state, "ingredient", id))
        : [],
    locationId: productLocationId,
    notes: `Получено при перегонке из «${source.name}»${note ? ` · ${note}` : ""}`,
    createdAt: timestamp,
    updatedAt: timestamp
  };
  state.items.unshift(product);
  const sourceAfter = snapshotItem(source);
  const productAfter = snapshotItem(product);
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
      producedCategory: productCategoryId,
      producedKind: "product",
      productItemId: product.id,
      lossAsL: round6(lossAs),
      sourceRemoved,
      before,
      undoGroup,
      afterItem: sourceAfter,
      productSnapshot: productAfter
    }
  });
  addLog(state, {
    type: "process",
    itemId: product.id,
    itemName: product.name,
    category: productCategoryId,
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
      lossAsL: round6(lossAs),
      undoGroup,
      afterItem: productAfter,
      productSnapshot: productAfter
    }
  });
  return { source, product, lossAs, sourceRemoved };
}

export function undoOperation(state, operationId) {
  const operation = state.operations.find((candidate) => candidate.id === operationId);
  if (!operation) throw new Error("Операция не найдена.");
  if (operation.meta?.undone) throw new Error("Операция уже отменена.");
  const meta = operation.meta || {};
  const before = meta.before || null;
  const timestamp = nowIso();
  const markUndone = (operations) => {
    for (const item of operations) {
      item.meta = { ...(item.meta || {}), undone: true, undoneAt: timestamp };
    }
  };

  if (operation.type === "in") {
    const item = state.items.find((candidate) => candidate.id === operation.itemId);
    if (!item) throw new Error("Нельзя отменить приход: позиция уже удалена.");
    const newQty = round6(item.qty - operation.qty);
    if (newQty < -1e-9) throw new Error("Нельзя отменить приход: остатка уже недостаточно.");
    item.qty = Math.max(0, newQty);
    item.updatedAt = timestamp;
    removeIfEmpty(state, item);
    markUndone([operation]);
    return { operation };
  }

  if (operation.type === "out" || operation.type === "loss") {
    const exists = state.items.some((candidate) => candidate.id === operation.itemId);
    if (!exists && !before) throw new Error("Недостаточно данных для отмены: позиция уже удалена.");
    addBackToItem(state, operation.itemId, operation.qty, before, timestamp);
    markUndone([operation]);
    return { operation };
  }

  if (operation.type === "adjust") {
    const item = state.items.find((candidate) => candidate.id === operation.itemId);
    if (!item) throw new Error("Нельзя отменить корректировку: позиция уже удалена.");
    const newQty = round6(item.qty - operation.delta);
    if (newQty < -1e-9) throw new Error("Нельзя отменить корректировку: остатка уже недостаточно.");
    item.qty = Math.max(0, newQty);
    item.updatedAt = timestamp;
    removeIfEmpty(state, item);
    markUndone([operation]);
    return { operation };
  }

  if (operation.type === "sale") {
    const saleIndex = state.sales.findIndex((sale) => sale.id === meta.saleId);
    if (saleIndex === -1) throw new Error("Запись о продаже не найдена — отменить её нельзя.");
    const exists = state.items.some((candidate) => candidate.id === operation.itemId);
    if (!exists && !before) throw new Error("Недостаточно данных для отмены продажи: позиция уже удалена.");
    addBackToItem(state, operation.itemId, operation.qty, before, timestamp);
    state.sales.splice(saleIndex, 1);
    markUndone([operation]);
    return { operation };
  }

  if (operation.type === "transfer") {
    const target = state.items.find((candidate) => candidate.id === meta.targetItemId);
    if (!target) throw new Error("Нельзя отменить перемещение: новая позиция уже удалена.");
    if (target.qty + 1e-9 < operation.qty) {
      throw new Error("Нельзя отменить перемещение: в новой позиции уже не хватает остатка.");
    }
    const exists = state.items.some((candidate) => candidate.id === operation.itemId);
    if (!exists && !before) {
      throw new Error("Недостаточно данных для отмены перемещения: исходная позиция уже удалена.");
    }
    target.qty = round6(target.qty - operation.qty);
    target.updatedAt = timestamp;
    removeIfEmpty(state, target);
    addBackToItem(state, operation.itemId, operation.qty, before, timestamp);
    markUndone([operation]);
    return { operation };
  }

  if (operation.type === "process") {
    let group;
    if (meta.undoGroup) {
      group = state.operations.filter((candidate) => candidate.type === "process" && candidate.meta?.undoGroup === meta.undoGroup);
    } else {
      const productId = meta.productItemId || operation.itemId;
      group = state.operations.filter(
        (candidate) => candidate.type === "process" && (candidate.meta?.productItemId === productId || candidate.id === operation.id)
      );
    }
    if (!group.some((candidate) => candidate.id === operation.id)) group = [operation, ...group];
    if (group.some((candidate) => candidate.meta?.undone)) throw new Error("Операция уже отменена.");
    const sourceOp =
      group.find((candidate) => candidate.meta?.direction === "out" || (candidate.meta?.direction === undefined && candidate.delta < 0)) ||
      (operation.delta < 0 ? operation : null);
    const productOp =
      group.find((candidate) => candidate.meta?.direction === "in" || (candidate.meta?.direction === undefined && candidate.delta > 0)) ||
      (operation.delta > 0 ? operation : null);
    if (!sourceOp || !productOp) throw new Error("Не удалось найти связанные операции перегонки.");
    const productId = productOp.itemId || productOp.meta?.productItemId;
    const product = state.items.find((candidate) => candidate.id === productId);
    if (!product) throw new Error("Нельзя отменить перегонку: позиция продукта уже удалена.");
    if (product.qty + 1e-9 < productOp.qty) {
      throw new Error("Нельзя отменить перегонку: продукт уже израсходован или продан.");
    }
    const sourceExists = state.items.some((candidate) => candidate.id === sourceOp.itemId);
    if (!sourceExists && !sourceOp.meta?.before) {
      throw new Error("Недостаточно данных для отмены перегонки: исходная позиция уже удалена.");
    }
    product.qty = round6(product.qty - productOp.qty);
    product.updatedAt = timestamp;
    removeIfEmpty(state, product);
    addBackToItem(state, sourceOp.itemId, sourceOp.qty, sourceOp.meta?.before || null, timestamp);
    markUndone(group);
    return { operation, group };
  }

  throw new Error("Этот тип операции нельзя отменить.");
}

export function redoOperation(state, operationId) {
  const operation = state.operations.find((candidate) => candidate.id === operationId);
  if (!operation) throw new Error("Операция не найдена.");
  if (!operation.meta?.undone) throw new Error("Операция уже активна.");
  const meta = operation.meta || {};
  const before = meta.before || null;
  const afterItem = meta.afterItem || null;
  const timestamp = nowIso();
  const markActive = (operations) => {
    for (const item of operations) {
      item.meta = { ...(item.meta || {}) };
      delete item.meta.undone;
      delete item.meta.undoneAt;
    }
  };

  if (operation.type === "in") {
    const existing = state.items.find((candidate) => candidate.id === operation.itemId);
    if (existing) {
      existing.qty = round6(existing.qty + operation.qty);
      existing.updatedAt = timestamp;
    } else if (afterItem && afterItem.qty > 0) {
      const restored = restoreItemFromSnapshot(state, operation.itemId, afterItem);
      restored.updatedAt = timestamp;
    } else if (before && before.qty > 0) {
      const restored = restoreItemFromSnapshot(state, operation.itemId, before);
      restored.qty = round6(restored.qty + operation.qty);
      restored.updatedAt = timestamp;
    } else {
      throw new Error("Недостаточно данных для повтора старой операции прихода.");
    }
    markActive([operation]);
    return { operation };
  }

  if (operation.type === "out" || operation.type === "loss") {
    const existing = state.items.find((candidate) => candidate.id === operation.itemId);
    if (existing) {
      if (existing.qty + 1e-9 < operation.qty) {
        throw new Error("Нельзя повторить операцию: остатка уже недостаточно.");
      }
      existing.qty = round6(existing.qty - operation.qty);
      existing.updatedAt = timestamp;
      removeIfEmpty(state, existing);
    } else if (afterItem && afterItem.qty > 0) {
      const restored = restoreItemFromSnapshot(state, operation.itemId, afterItem);
      restored.updatedAt = timestamp;
    } else if (before) {
      if (before.qty + 1e-9 < operation.qty) {
        throw new Error("Нельзя повторить операцию: остатка уже недостаточно.");
      }
      const restored = restoreItemFromSnapshot(state, operation.itemId, before);
      restored.qty = round6(restored.qty - operation.qty);
      restored.updatedAt = timestamp;
      removeIfEmpty(state, restored);
    } else {
      throw new Error("Недостаточно данных для повтора старой операции.");
    }
    markActive([operation]);
    return { operation };
  }

  if (operation.type === "adjust") {
    const existing = state.items.find((candidate) => candidate.id === operation.itemId);
    if (existing) {
      const newQty = round6(existing.qty + operation.delta);
      if (newQty < -1e-9) throw new Error("Нельзя повторить корректировку: остатка уже недостаточно.");
      existing.qty = Math.max(0, newQty);
      existing.updatedAt = timestamp;
      removeIfEmpty(state, existing);
    } else if (afterItem && afterItem.qty > 0) {
      const restored = restoreItemFromSnapshot(state, operation.itemId, afterItem);
      restored.updatedAt = timestamp;
    } else if (before) {
      const restored = restoreItemFromSnapshot(state, operation.itemId, before);
      const newQty = round6(restored.qty + operation.delta);
      if (newQty < -1e-9) throw new Error("Нельзя повторить корректировку: остатка уже недостаточно.");
      restored.qty = Math.max(0, newQty);
      restored.updatedAt = timestamp;
      removeIfEmpty(state, restored);
    } else {
      throw new Error("Недостаточно данных для повтора старой корректировки.");
    }
    markActive([operation]);
    return { operation };
  }

  if (operation.type === "sale") {
    const saleId = meta.saleSnapshot?.id || meta.saleId || uid("sale");
    if (state.sales.some((sale) => sale.id === saleId)) {
      throw new Error("Запись о продаже уже восстановлена.");
    }
    const existing = state.items.find((candidate) => candidate.id === operation.itemId);
    if (existing) {
      if (existing.qty + 1e-9 < operation.qty) {
        throw new Error("Нельзя повторить продажу: остатка уже недостаточно.");
      }
    } else if (afterItem && afterItem.qty > 0) {
      // The item existed after the sale: restoring the post-sale snapshot is enough.
    } else if (before && before.qty + 1e-9 >= operation.qty) {
      // The item will be restored and the sale quantity subtracted.
    } else {
      throw new Error("Недостаточно данных для повтора старой продажи.");
    }
    if (existing) {
      existing.qty = round6(existing.qty - operation.qty);
      existing.updatedAt = timestamp;
      removeIfEmpty(state, existing);
    } else if (afterItem && afterItem.qty > 0) {
      const restored = restoreItemFromSnapshot(state, operation.itemId, afterItem);
      restored.updatedAt = timestamp;
    } else {
      const restored = restoreItemFromSnapshot(state, operation.itemId, before);
      restored.qty = round6(restored.qty - operation.qty);
      restored.updatedAt = timestamp;
      removeIfEmpty(state, restored);
    }
    const categoryEntry = findDirectoryEntry(state, "product", operation.category);
    const saleSnapshot = meta.saleSnapshot
      ? { ...meta.saleSnapshot }
      : {
          id: saleId,
          at: operation.at,
          itemId: operation.itemId,
          itemName: operation.itemName,
          category: operation.category,
          categoryName: categoryEntry?.name || "Без категории",
          unit: operation.unit,
          qty: operation.qty,
          volumeL: meta.volumeL ?? volumeLiters(operation.qty, operation.unit) ?? 0,
          pricePerLiter: meta.pricePerLiter ?? 0,
          amount: meta.amount ?? 0,
          note: operation.note || "",
          createdAt: nowIso()
        };
    saleSnapshot.id = saleId;
    state.sales.unshift(saleSnapshot);
    meta.saleId = saleId;
    markActive([operation]);
    return { operation };
  }

  if (operation.type === "transfer") {
    const targetId = meta.targetItemId;
    if (!targetId) throw new Error("Не удалось найти цель перемещения.");
    const existingSource = state.items.find((candidate) => candidate.id === operation.itemId);
    if (existingSource) {
      if (existingSource.qty + 1e-9 < operation.qty) {
        throw new Error("Нельзя повторить перемещение: остатка уже недостаточно.");
      }
    } else if (!before || before.qty + 1e-9 < operation.qty) {
      throw new Error("Недостаточно данных для повтора старого перемещения.");
    }
    const targetSnapshot = meta.toSnapshot || {
      name: meta.toName || operation.itemName,
      kind: meta.toKind || "product",
      category: meta.toCategory || "prod_other",
      unit: operation.unit,
      qty: operation.qty,
      abv: operation.abv ?? null,
      pricePerLiter: before?.pricePerLiter ?? null,
      locationId: meta.toLocationId ?? null,
      notes: `Перемещено из «${operation.itemName}»${operation.note ? ` · ${operation.note}` : ""}`
    };
    if (existingSource) {
      existingSource.qty = round6(existingSource.qty - operation.qty);
      existingSource.updatedAt = timestamp;
      removeIfEmpty(state, existingSource);
    } else {
      const restored = restoreItemFromSnapshot(state, operation.itemId, before);
      restored.qty = round6(restored.qty - operation.qty);
      restored.updatedAt = timestamp;
      removeIfEmpty(state, restored);
    }
    const existingTarget = state.items.find((candidate) => candidate.id === targetId);
    if (existingTarget) {
      existingTarget.qty = round6(existingTarget.qty + operation.qty);
      existingTarget.updatedAt = timestamp;
    } else {
      const restoredTarget = restoreItemFromSnapshot(state, targetId, targetSnapshot);
      restoredTarget.updatedAt = timestamp;
    }
    markActive([operation]);
    return { operation };
  }

  if (operation.type === "process") {
    let group;
    if (meta.undoGroup) {
      group = state.operations.filter((candidate) => candidate.type === "process" && candidate.meta?.undoGroup === meta.undoGroup);
    } else {
      const productId = meta.productItemId || operation.itemId;
      group = state.operations.filter(
        (candidate) => candidate.type === "process" && (candidate.meta?.productItemId === productId || candidate.id === operation.id)
      );
    }
    if (!group.some((candidate) => candidate.id === operation.id)) group = [operation, ...group];
    if (!group.every((candidate) => candidate.meta?.undone)) throw new Error("Операция уже активна.");
    const sourceOp =
      group.find((candidate) => candidate.meta?.direction === "out" || (candidate.meta?.direction === undefined && candidate.delta < 0)) ||
      (operation.delta < 0 ? operation : null);
    const productOp =
      group.find((candidate) => candidate.meta?.direction === "in" || (candidate.meta?.direction === undefined && candidate.delta > 0)) ||
      (operation.delta > 0 ? operation : null);
    if (!sourceOp || !productOp) throw new Error("Не удалось найти связанные операции перегонки.");
    const sourceBefore = sourceOp.meta?.before || null;
    const existingSource = state.items.find((candidate) => candidate.id === sourceOp.itemId);
    if (existingSource) {
      if (existingSource.qty + 1e-9 < sourceOp.qty) {
        throw new Error("Нельзя повторить перегонку: исходника уже недостаточно.");
      }
    } else if (!sourceBefore || sourceBefore.qty + 1e-9 < sourceOp.qty) {
      throw new Error("Недостаточно данных для повтора старой перегонки.");
    }
    const productId = productOp.itemId || productOp.meta?.productItemId;
    const productSnapshot = sourceOp.meta?.productSnapshot || productOp.meta?.productSnapshot || null;
    const existingProduct = state.items.find((candidate) => candidate.id === productId);
    if (!existingProduct && !productSnapshot) {
      throw new Error("Недостаточно данных для повтора старой перегонки: нет снимка продукта.");
    }
    if (existingSource) {
      existingSource.qty = round6(existingSource.qty - sourceOp.qty);
      existingSource.updatedAt = timestamp;
      removeIfEmpty(state, existingSource);
    } else {
      const restored = restoreItemFromSnapshot(state, sourceOp.itemId, sourceBefore);
      restored.qty = round6(restored.qty - sourceOp.qty);
      restored.updatedAt = timestamp;
      removeIfEmpty(state, restored);
    }
    if (existingProduct) {
      existingProduct.qty = round6(existingProduct.qty + productOp.qty);
      existingProduct.updatedAt = timestamp;
    } else {
      const restoredProduct = restoreItemFromSnapshot(state, productId, productSnapshot);
      restoredProduct.updatedAt = timestamp;
    }
    markActive(group);
    return { operation, group };
  }

  throw new Error("Этот тип операции нельзя вернуть.");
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
  state.sales = [];
  state.recipes = [];
  state.aging = [];
  state.preserves = [];
  state.preserveOperations = [];
  state.preserveRecipes = [];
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
  const vesselRaw = cleanText(input?.vessel);
  if (vesselRaw && !AGING_VESSELS.some((entry) => entry.id === vesselRaw)) {
    throw new Error("Выберите тару для выдержки из списка.");
  }
  return {
    name,
    startDate,
    durationDays: Math.max(1, Math.round(duration)),
    vessel: normalizeAgingVessel(vesselRaw),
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

// ---- Preserves ----

function assertPreserve(state, id) {
  const entry = state.preserves.find((candidate) => candidate.id === id);
  if (!entry) throw new Error("Запас не найден — возможно, он уже удалён.");
  return entry;
}

function addPreserveLog(state, entry) {
  state.preserveOperations.unshift({
    id: uid("pop"),
    at: nowIso(),
    type: entry.type || "adjust",
    preserveId: entry.preserveId || "",
    preserveName: entry.preserveName || "Без названия",
    typeId: entry.typeId || "",
    qty: Math.abs(entry.qty || 0),
    delta: entry.delta || 0,
    after: entry.after ?? null,
    note: typeof entry.note === "string" ? entry.note.trim() : "",
    meta: entry.meta ? { ...entry.meta } : null,
    ...entry
  });
}

function snapshotPreserve(entry) {
  if (!entry) return null;
  return {
    name: entry.name,
    typeId: entry.typeId || "",
    container: entry.container,
    containerVolumeL: entry.containerVolumeL ?? null,
    qty: entry.qty,
    madeDate: entry.madeDate || "",
    shelfLifeMonths: entry.shelfLifeMonths ?? null,
    locationId: entry.locationId ?? null,
    notes: entry.notes || ""
  };
}

function removeIfEmptyPreserve(state, entry) {
  if (entry.qty > 1e-9) return false;
  entry.qty = 0;
  const index = state.preserves.findIndex((candidate) => candidate.id === entry.id);
  if (index !== -1) state.preserves.splice(index, 1);
  return true;
}

function restorePreserveFromSnapshot(state, preserveId, snapshot) {
  const existing = state.preserves.find((candidate) => candidate.id === preserveId);
  if (existing) return existing;
  if (!snapshot) throw new Error("Недостаточно данных для отмены: запас уже удалён.");
  const qty = Math.max(0, round6(finiteOr(snapshot.qty, 0)));
  if (!(qty > 0)) throw new Error("Не удалось восстановить запас: в снимке нет остатка.");
  const volumeRaw = toNumber(snapshot.containerVolumeL);
  const monthsRaw = toNumber(snapshot.shelfLifeMonths);
  const timestamp = nowIso();
  let container = findDirectoryEntry(state, "preserveContainer", snapshot.container)?.id || "";
  if (!container) {
    container =
      ["jar", "other"].find((id) => findDirectoryEntry(state, "preserveContainer", id)) ||
      directoryEntries(state, "preserveContainer")[0]?.id ||
      "";
  }
  const restored = {
    id: preserveId,
    name: cleanText(snapshot.name) || "Без названия",
    typeId: findDirectoryEntry(state, "preserveType", snapshot.typeId) ? snapshot.typeId : "",
    container,
    containerVolumeL: volumeRaw !== null && volumeRaw > 0 ? round6(volumeRaw) : null,
    qty,
    madeDate: isValidDateStr(snapshot.madeDate) ? snapshot.madeDate : "",
    shelfLifeMonths: monthsRaw !== null && monthsRaw > 0 ? Math.min(600, Math.round(monthsRaw)) : null,
    locationId: snapshot.locationId && findDirectoryEntry(state, "storage", snapshot.locationId) ? snapshot.locationId : null,
    notes: typeof snapshot.notes === "string" ? snapshot.notes : "",
    createdAt: timestamp,
    updatedAt: timestamp
  };
  state.preserves.unshift(restored);
  return restored;
}

function addBackToPreserve(state, preserveId, amount, beforeSnapshot, timestamp) {
  const existing = state.preserves.find((candidate) => candidate.id === preserveId);
  if (existing) {
    existing.qty = round6(existing.qty + amount);
    existing.updatedAt = timestamp;
    return existing;
  }
  if (!beforeSnapshot) throw new Error("Недостаточно данных для отмены: запас уже удалён.");
  const restored = restorePreserveFromSnapshot(state, preserveId, beforeSnapshot);
  restored.updatedAt = timestamp;
  return restored;
}

function buildPreserveFields(state, input) {
  const name = cleanText(input?.name);
  if (!name) throw new Error("Укажите название запаса.");
  if (name.length > 120) throw new Error("Название слишком длинное — сократите до 120 символов.");
  const typeRaw = cleanText(input?.typeId);
  const preserveType = findDirectoryEntry(state, "preserveType", typeRaw);
  if (!preserveType && directoryEntries(state, "preserveType").length > 0) {
    throw new Error("Выберите вид запаса из справочника.");
  }
  const containerEntry = findDirectoryEntry(state, "preserveContainer", cleanText(input?.container));
  if (!containerEntry && directoryEntries(state, "preserveContainer").length > 0) {
    throw new Error("Выберите тару из справочника.");
  }
  const container = containerEntry?.id || "";
  const volumeRaw = toNumber(input?.containerVolumeL);
  if (volumeRaw !== null && volumeRaw <= 0) throw new Error("Объём тары должен быть больше нуля.");
  const qty = toNumber(input?.qty);
  if (qty === null || qty <= 0) throw new Error("Количество должно быть больше нуля.");
  const madeRaw = cleanText(input?.madeDate);
  if (madeRaw && !isValidDateStr(madeRaw)) throw new Error("Укажите корректную дату заготовки.");
  const monthsRaw = toNumber(input?.shelfLifeMonths);
  if (monthsRaw !== null && (monthsRaw < 1 || monthsRaw > 600)) {
    throw new Error("Срок хранения должен быть от 1 до 600 месяцев.");
  }
  return {
    name,
    typeId: preserveType?.id || "",
    container,
    containerVolumeL: volumeRaw !== null ? round6(volumeRaw) : null,
    qty: round6(qty),
    madeDate: madeRaw,
    shelfLifeMonths: monthsRaw !== null ? Math.round(monthsRaw) : null,
    locationId: resolveStorageId(state, input?.locationId),
    notes: typeof input?.notes === "string" ? input.notes.trim() : ""
  };
}

export function createPreserve(state, input) {
  const fields = buildPreserveFields(state, input);
  const timestamp = nowIso();
  const entry = { id: uid("preserve"), ...fields, createdAt: timestamp, updatedAt: timestamp };
  state.preserves.unshift(entry);
  addPreserveLog(state, {
    type: "in",
    preserveId: entry.id,
    preserveName: entry.name,
    typeId: entry.typeId,
    qty: entry.qty,
    delta: entry.qty,
    after: entry.qty,
    note: "Начальный остаток",
    meta: { before: null, afterItem: snapshotPreserve(entry), removed: false }
  });
  return entry;
}

export function updatePreserve(state, id, input) {
  const entry = assertPreserve(state, id);
  const fields = buildPreserveFields(state, input);
  const before = snapshotPreserve(entry);
  const oldLocationId = entry.locationId ?? null;
  const oldQty = entry.qty;
  Object.assign(entry, fields, { updatedAt: nowIso() });
  if (Math.abs(fields.qty - oldQty) > 1e-9) {
    const delta = round6(fields.qty - oldQty);
    addPreserveLog(state, {
      type: "adjust",
      preserveId: entry.id,
      preserveName: entry.name,
      typeId: entry.typeId,
      qty: Math.abs(delta),
      delta,
      after: entry.qty,
      note: "Корректировка количества при редактировании"
    });
  }
  if ((entry.locationId ?? null) !== oldLocationId) {
    const afterItem = snapshotPreserve(entry);
    addPreserveLog(state, {
      type: "transfer",
      preserveId: entry.id,
      preserveName: entry.name,
      typeId: entry.typeId,
      qty: entry.qty,
      delta: 0,
      after: entry.qty,
      note: "Перемещение при редактировании",
      meta: {
        before,
        afterItem,
        fromLocationId: oldLocationId,
        toLocationId: entry.locationId ?? null
      }
    });
  }
  return entry;
}

export function deletePreserve(state, id) {
  const index = state.preserves.findIndex((candidate) => candidate.id === id);
  if (index === -1) throw new Error("Запас не найден.");
  const [removed] = state.preserves.splice(index, 1);
  return removed;
}

export function applyPreserveOperation(state, preserveId, type, amountInput, note = "") {
  if (!["in", "out", "loss"].includes(type)) throw new Error("Неизвестный тип операции.");
  const entry = assertPreserve(state, preserveId);
  const amount = toNumber(amountInput);
  if (amount === null || amount <= 0) throw new Error("Введите количество больше нуля.");
  if (type !== "in" && amount > entry.qty + 1e-9) {
    throw new Error(`Недостаточно остатка: доступно ${entry.qty} шт.`);
  }
  const before = snapshotPreserve(entry);
  const newQty = round6(type === "in" ? entry.qty + amount : entry.qty - amount);
  entry.qty = Math.max(0, newQty);
  entry.updatedAt = nowIso();
  let removed = false;
  if (type !== "in") removed = removeIfEmptyPreserve(state, entry);
  const afterItem = snapshotPreserve(entry);
  addPreserveLog(state, {
    type,
    preserveId: entry.id,
    preserveName: entry.name,
    typeId: entry.typeId,
    qty: round6(amount),
    delta: type === "in" ? round6(amount) : -round6(amount),
    after: entry.qty,
    note,
    meta: { before, afterItem, removed }
  });
  return { entry, removed };
}

export function transferPreserve(state, preserveId, input) {
  const entry = assertPreserve(state, preserveId);
  const targetLocationId = resolveStorageId(state, input?.locationId);
  const before = snapshotPreserve(entry);
  entry.locationId = targetLocationId;
  entry.updatedAt = nowIso();
  const afterItem = snapshotPreserve(entry);
  addPreserveLog(state, {
    type: "transfer",
    preserveId: entry.id,
    preserveName: entry.name,
    typeId: entry.typeId,
    qty: entry.qty,
    delta: 0,
    after: entry.qty,
    note: cleanText(input?.note) || "Перемещение",
    meta: {
      before,
      afterItem,
      fromLocationId: before.locationId,
      toLocationId: targetLocationId
    }
  });
  return entry;
}

export function preserveExpiry(entry, today = todayStr()) {
  const bestBefore =
    entry?.madeDate && entry?.shelfLifeMonths ? addMonths(entry.madeDate, entry.shelfLifeMonths) : "";
  if (!bestBefore) return { bestBefore: "", daysLeft: null, status: "none" };
  const daysLeft = daysBetween(today, bestBefore);
  return {
    bestBefore,
    daysLeft,
    status: daysLeft < 0 ? "expired" : daysLeft <= 30 ? "soon" : "ok"
  };
}

export function preserveAggregate(entries) {
  let qty = 0;
  let volumeL = 0;
  for (const entry of entries) {
    qty += entry.qty;
    if (entry.containerVolumeL) volumeL += entry.qty * entry.containerVolumeL;
  }
  return { positions: entries.length, qty: round6(qty), volumeL: round6(volumeL) };
}

export function undoPreserveOperation(state, operationId) {
  const operation = state.preserveOperations.find((candidate) => candidate.id === operationId);
  if (!operation) throw new Error("Операция не найдена.");
  if (operation.meta?.undone) throw new Error("Операция уже отменена.");
  const meta = operation.meta || {};
  const before = meta.before || null;
  const timestamp = nowIso();
  const markUndone = () => {
    operation.meta = { ...(operation.meta || {}), undone: true, undoneAt: timestamp };
  };

  if (operation.type === "in") {
    const entry = state.preserves.find((candidate) => candidate.id === operation.preserveId);
    if (!entry) throw new Error("Нельзя отменить приход: запас уже удалён.");
    const newQty = round6(entry.qty - operation.qty);
    if (newQty < -1e-9) throw new Error("Нельзя отменить приход: остатка уже недостаточно.");
    entry.qty = Math.max(0, newQty);
    entry.updatedAt = timestamp;
    removeIfEmptyPreserve(state, entry);
    markUndone();
    return { operation };
  }

  if (operation.type === "out" || operation.type === "loss") {
    const exists = state.preserves.some((candidate) => candidate.id === operation.preserveId);
    if (!exists && !before) throw new Error("Недостаточно данных для отмены: запас уже удалён.");
    addBackToPreserve(state, operation.preserveId, operation.qty, before, timestamp);
    markUndone();
    return { operation };
  }

  if (operation.type === "adjust") {
    const entry = state.preserves.find((candidate) => candidate.id === operation.preserveId);
    if (!entry) throw new Error("Нельзя отменить корректировку: запас уже удалён.");
    const newQty = round6(entry.qty - operation.delta);
    if (newQty < -1e-9) throw new Error("Нельзя отменить корректировку: остатка уже недостаточно.");
    entry.qty = Math.max(0, newQty);
    entry.updatedAt = timestamp;
    removeIfEmptyPreserve(state, entry);
    markUndone();
    return { operation };
  }

  if (operation.type === "transfer") {
    const entry = state.preserves.find((candidate) => candidate.id === operation.preserveId);
    if (!entry) throw new Error("Нельзя отменить перемещение: запас уже удалён.");
    const locationId = before?.locationId && findDirectoryEntry(state, "storage", before.locationId) ? before.locationId : null;
    entry.locationId = locationId;
    entry.updatedAt = timestamp;
    markUndone();
    return { operation };
  }

  throw new Error("Этот тип операции нельзя отменить.");
}

export function redoPreserveOperation(state, operationId) {
  const operation = state.preserveOperations.find((candidate) => candidate.id === operationId);
  if (!operation) throw new Error("Операция не найдена.");
  if (!operation.meta?.undone) throw new Error("Операция уже активна.");
  const meta = operation.meta || {};
  const before = meta.before || null;
  const afterItem = meta.afterItem || null;
  const timestamp = nowIso();
  const markActive = () => {
    operation.meta = { ...(operation.meta || {}) };
    delete operation.meta.undone;
    delete operation.meta.undoneAt;
  };

  if (operation.type === "in") {
    const existing = state.preserves.find((candidate) => candidate.id === operation.preserveId);
    if (existing) {
      existing.qty = round6(existing.qty + operation.qty);
      existing.updatedAt = timestamp;
    } else if (afterItem && afterItem.qty > 0) {
      restorePreserveFromSnapshot(state, operation.preserveId, afterItem).updatedAt = timestamp;
    } else if (before && before.qty > 0) {
      const restored = restorePreserveFromSnapshot(state, operation.preserveId, before);
      restored.qty = round6(restored.qty + operation.qty);
      restored.updatedAt = timestamp;
    } else {
      throw new Error("Недостаточно данных для повтора старой операции прихода.");
    }
    markActive();
    return { operation };
  }

  if (operation.type === "out" || operation.type === "loss") {
    const existing = state.preserves.find((candidate) => candidate.id === operation.preserveId);
    if (existing) {
      if (existing.qty + 1e-9 < operation.qty) throw new Error("Нельзя повторить операцию: остатка уже недостаточно.");
      existing.qty = round6(existing.qty - operation.qty);
      existing.updatedAt = timestamp;
      removeIfEmptyPreserve(state, existing);
    } else if (afterItem && afterItem.qty > 0) {
      restorePreserveFromSnapshot(state, operation.preserveId, afterItem).updatedAt = timestamp;
    } else if (before) {
      if (before.qty + 1e-9 < operation.qty) throw new Error("Нельзя повторить операцию: остатка уже недостаточно.");
      const restored = restorePreserveFromSnapshot(state, operation.preserveId, before);
      restored.qty = round6(restored.qty - operation.qty);
      restored.updatedAt = timestamp;
      removeIfEmptyPreserve(state, restored);
    } else {
      throw new Error("Недостаточно данных для повтора старой операции.");
    }
    markActive();
    return { operation };
  }

  if (operation.type === "adjust") {
    const existing = state.preserves.find((candidate) => candidate.id === operation.preserveId);
    if (existing) {
      const newQty = round6(existing.qty + operation.delta);
      if (newQty < -1e-9) throw new Error("Нельзя повторить корректировку: остатка уже недостаточно.");
      existing.qty = Math.max(0, newQty);
      existing.updatedAt = timestamp;
      removeIfEmptyPreserve(state, existing);
    } else if (afterItem && afterItem.qty > 0) {
      restorePreserveFromSnapshot(state, operation.preserveId, afterItem).updatedAt = timestamp;
    } else if (before) {
      const restored = restorePreserveFromSnapshot(state, operation.preserveId, before);
      const newQty = round6(restored.qty + operation.delta);
      if (newQty < -1e-9) throw new Error("Нельзя повторить корректировку: остатка уже недостаточно.");
      restored.qty = Math.max(0, newQty);
      restored.updatedAt = timestamp;
      removeIfEmptyPreserve(state, restored);
    } else {
      throw new Error("Недостаточно данных для повтора старой корректировки.");
    }
    markActive();
    return { operation };
  }

  if (operation.type === "transfer") {
    const entry = state.preserves.find((candidate) => candidate.id === operation.preserveId);
    if (!entry) throw new Error("Нельзя повторить перемещение: запас уже удалён.");
    const locationId =
      afterItem?.locationId && findDirectoryEntry(state, "storage", afterItem.locationId) ? afterItem.locationId : null;
    entry.locationId = locationId;
    entry.updatedAt = timestamp;
    markActive();
    return { operation };
  }

  throw new Error("Этот тип операции нельзя повторить.");
}

export function clearPreserveJournal(state) {
  state.preserveOperations = [];
}

function sanitizePreserveRecipeInput(state, input) {
  const name = cleanText(input?.name);
  if (!name) throw new Error("Укажите название рецепта.");
  if (name.length > 120) throw new Error("Название слишком длинное — сократите до 120 символов.");
  const typeId = cleanText(input?.typeId);
  if (typeId && !findDirectoryEntry(state, "preserveType", typeId)) {
    throw new Error("Выберите вид запаса из справочника.");
  }
  const outputQty = toNumber(input?.outputQty);
  if (outputQty !== null && outputQty < 0) throw new Error("Выход не может быть отрицательным.");
  const outputUnit = PRESERVE_RECIPE_UNITS.includes(input?.outputUnit) ? input.outputUnit : "шт";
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
    typeId,
    outputQty: outputQty !== null && outputQty > 0 ? outputQty : null,
    outputUnit,
    ingredients,
    steps: typeof input?.steps === "string" ? input.steps.trim() : "",
    notes: typeof input?.notes === "string" ? input.notes.trim() : ""
  };
}

export function createPreserveRecipe(state, input) {
  const timestamp = nowIso();
  const recipe = {
    id: uid("precipe"),
    ...sanitizePreserveRecipeInput(state, input),
    createdAt: timestamp,
    updatedAt: timestamp
  };
  state.preserveRecipes.unshift(recipe);
  return recipe;
}

export function updatePreserveRecipe(state, id, input) {
  const recipe = state.preserveRecipes.find((candidate) => candidate.id === id);
  if (!recipe) throw new Error("Рецепт не найден.");
  Object.assign(recipe, sanitizePreserveRecipeInput(state, input), { updatedAt: nowIso() });
  return recipe;
}

export function deletePreserveRecipe(state, id) {
  const index = state.preserveRecipes.findIndex((recipe) => recipe.id === id);
  if (index === -1) throw new Error("Рецепт не найден.");
  state.preserveRecipes.splice(index, 1);
}

// ---- Backup ----

export function makeBackup(state) {
  return {
    app: "Амбар",
    format: BACKUP_FORMAT,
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
  const source =
    parsed && (parsed.format === BACKUP_FORMAT || parsed.format === LEGACY_BACKUP_FORMAT) && parsed.data
      ? parsed.data
      : parsed;
  if (!source || typeof source !== "object" || !Array.isArray(source.items)) {
    throw new Error("Это не резервная копия «Амбара»: в файле нет списка запасов.");
  }
  const hasAnyCollection = ["items", "recipes", "aging", "preserves"].some((key) => Array.isArray(source[key]));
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
    pricePerLiter: 2200,
    ingredientIds: ["ing_apple"],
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
    pricePerLiter: 1900,
    ingredientIds: ["ing_apple", "ing_pear"],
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
    pricePerLiter: 1500,
    ingredientIds: ["ing_corn", "ing_rye"],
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
    pricePerLiter: 450,
    ingredientIds: ["ing_grapes"],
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
    pricePerLiter: 1200,
    ingredientIds: ["ing_cherry", "ing_shpanka"],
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
    pricePerLiter: 400,
    ingredientIds: ["ing_apple"],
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

  const now = new Date();
  const today = todayStr(now);
  const previousMonth = new Date(now.getFullYear(), now.getMonth() - 1, 15, 12, 0, 0).toISOString();
  sellItem(state, brandy.id, {
    amount: 0.25,
    pricePerLiter: 2000,
    note: "Продажа в прошлом месяце",
    at: previousMonth
  });
  sellItem(state, brandy.id, { amount: 0.5, pricePerLiter: 2200, note: "Праздничный заказ" });
  sellItem(state, calvados.id, { amount: 1, pricePerLiter: 1900, note: "Продано соседу" });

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

  createAging(state, {
    name: "Вишнёвая настойка",
    startDate: addDays(today, -25),
    durationDays: 20,
    vessel: "demijohn",
    itemId: tincture.id,
    notes: "Партия для дегустации. Проверить баланс сахара."
  });
  createAging(state, {
    name: "Кальвадос: выдержка в бочке",
    startDate: addDays(today, -14),
    durationDays: 14,
    vessel: "barrel",
    itemId: calvados.id,
    notes: "Бочка 10 л, средний обжиг. Попробовать и решить, держать ли дальше."
  });
  createAging(state, {
    name: "Яблочный бренди",
    startDate: addDays(today, -5),
    durationDays: 30,
    vessel: "bottle",
    itemId: brandy.id,
    notes: "Держать в подвале при стабильной температуре."
  });

  const pickles = createPreserve(state, {
    name: "Огурцы солёные",
    typeId: "preserve_vegetables",
    container: "jar",
    containerVolumeL: 3,
    qty: 5,
    madeDate: addDays(today, -20),
    shelfLifeMonths: 18,
    locationId: "loc_cellar",
    notes: "Холодный засол, укроп и чеснок."
  });
  createPreserve(state, {
    name: "Помидоры в собственном соку",
    typeId: "preserve_vegetables",
    container: "jar",
    containerVolumeL: 1,
    qty: 8,
    madeDate: addDays(today, -12),
    shelfLifeMonths: 12,
    locationId: "loc_cellar",
    notes: "Спелые сливовидные помидоры."
  });
  createPreserve(state, {
    name: "Сок яблочный",
    typeId: "preserve_juices",
    container: "bottle",
    containerVolumeL: 3,
    qty: 5,
    madeDate: addDays(today, -5),
    shelfLifeMonths: 12,
    locationId: "loc_cellar",
    notes: "Из осенних яблок, без сахара."
  });
  createPreserve(state, {
    name: "Варенье вишнёвое",
    typeId: "preserve_jam",
    container: "jar",
    containerVolumeL: 0.5,
    qty: 3,
    madeDate: addDays(today, -30),
    shelfLifeMonths: 24,
    locationId: "loc_pantry",
    notes: "Вишня и сахар, без желирующих добавок."
  });
  createPreserve(state, {
    name: "Сок томатный",
    typeId: "preserve_juices",
    container: "bottle",
    containerVolumeL: 1,
    qty: 2,
    madeDate: addDays(today, -25),
    shelfLifeMonths: 1,
    locationId: "loc_cellar",
    notes: "Свежий томатный сок, хранить в холоде."
  });
  applyPreserveOperation(state, pickles.id, "out", 1, "Открыли банку к ужину");
  createPreserveRecipe(state, {
    name: "Огурцы солёные",
    typeId: "preserve_vegetables",
    outputQty: 5,
    outputUnit: "шт",
    ingredients: [
      { name: "Огурцы", qty: 6, unit: "кг" },
      { name: "Соль", qty: 180, unit: "г" },
      { name: "Чеснок", qty: 60, unit: "г" },
      { name: "Укроп", qty: 1, unit: "шт" }
    ],
    steps: "1. Вымыть огурцы и замочить на 2 часа в холодной воде.\n2. Уложить в стерилизованные банки с чесноком и укропом.\n3. Приготовить рассол из воды и соли, остудить и залить огурцы.\n4. Закрыть крышками и убрать в холод.",
    notes: "На 5 банок по 3 литра. Хранить в подвале при температуре до +8 °C."
  });
  createPreserveRecipe(state, {
    name: "Сок яблочный",
    typeId: "preserve_juices",
    outputQty: 10,
    outputUnit: "л",
    ingredients: [
      { name: "Яблоки", qty: 15, unit: "кг" },
      { name: "Вода", qty: 1, unit: "л" }
    ],
    steps: "1. Вымыть яблоки, удалить повреждённые места.\n2. Пропустить через соковыжималку или измельчить и отжать сок.\n3. Довести до 85 °C, не кипятить.\n4. Разлить по стерилизованным бутылкам и герметично закрыть.",
    notes: "Из осенних яблок без сахара. Хранить в подвале в темноте."
  });
  createPreserveRecipe(state, {
    name: "Тушёнка говяжья",
    typeId: "preserve_meat",
    outputQty: 6,
    outputUnit: "шт",
    ingredients: [
      { name: "Говядина", qty: 2.5, unit: "кг" },
      { name: "Соль", qty: 30, unit: "г" },
      { name: "Перец чёрный", qty: 5, unit: "г" },
      { name: "Лавровый лист", qty: 3, unit: "шт" }
    ],
    steps: "1. Нарезать мясо кусочками, посолить и поперчить.\n2. Разложить по стерилизованным банкам, добавить лавровый лист.\n3. Закрыть крышками и стерилизовать при 100 °C около 3 часов.\n4. Остудить и убрать в прохладное место.",
    notes: "На 6 банок по 0,5 литра. Стерилизацию проводить в кастрюле с водой."
  });
  return state;
}

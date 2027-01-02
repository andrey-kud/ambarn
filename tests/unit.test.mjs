import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

import * as C from "../js/calc.js";
import * as S from "../js/store.js";

const approx = (actual, expected, epsilon = 1e-6) => {
  assert.ok(Math.abs(actual - expected) <= epsilon, `${actual} ≉ ${expected}`);
};

// ---------- Calculators ----------

test("калькулятор: сахарная брага", () => {
  const result = C.sugarMash({ sugarKg: 5, waterL: 20, yeastG: 100, lossPct: 15 });
  approx(result.theoreticalAsL, 5 * 0.683);
  approx(result.practicalAsL, 5 * 0.683 * 0.85);
  approx(result.mashVolumeL, 20 + 5 * 0.63);
  approx(result.estimatedAbv, ((5 * 0.683 * 0.85) / (20 + 5 * 0.63)) * 100);
  approx(result.hydration, 4);
  approx(result.yield40L, (5 * 0.683 * 0.85) / 0.4);
});

test("калькулятор: разбавление и защита от неверных значений", () => {
  const result = C.dilute({ volumeL: 5, strengthPct: 60, targetPct: 40 });
  approx(result.targetVolumeL, 7.5);
  approx(result.waterToAddL, 2.5);
  approx(result.absoluteL, 3);
  assert.throws(() => C.dilute({ volumeL: 5, strengthPct: 40, targetPct: 60 }), /ниже исходной/);
  assert.throws(() => C.dilute({ volumeL: 0, strengthPct: 40, targetPct: 30 }), /больше нуля/);
  assert.throws(() => C.dilute({ volumeL: 5, strengthPct: 40, targetPct: 120 }), /не более 100%/);
});

test("калькулятор: купаж и подбор объёма", () => {
  const mixed = C.mixTwo({ volume1L: 5, strength1Pct: 60, volume2L: 2, strength2Pct: 40 });
  approx(mixed.totalVolumeL, 7);
  approx(mixed.absoluteL, 3.8);
  approx(mixed.resultStrengthPct, (3.8 / 7) * 100);
  const reach = C.addToReach({ volume1L: 5, strength1Pct: 60, strength2Pct: 0, targetPct: 40 });
  approx(reach.volume2L, 2.5);
  approx(reach.totalVolumeL, 7.5);
  assert.throws(() => C.addToReach({ volume1L: 5, strength1Pct: 60, strength2Pct: 0, targetPct: 70 }), /между крепостью/);
});

test("калькулятор: абсолютный спирт, дробная перегонка, выход", () => {
  const absolute = C.absoluteAlcohol({ volumeL: 5, strengthPct: 60 });
  approx(absolute.absoluteL, 3);
  approx(absolute.pureAlcoholMassKg, 3 * 0.789);

  const fractions = C.fractionCut({ volumeL: 10, strengthPct: 60, headsPct: 8, tailsPct: 20 });
  approx(fractions.totalAsL, 6);
  approx(fractions.headsAsL, 0.48);
  approx(fractions.tailsAsL, 1.2);
  approx(fractions.bodyAsL, 4.32);
  approx(fractions.bodyEqL, 7.2);
  assert.throws(
    () => C.fractionCut({ volumeL: 10, strengthPct: 60, headsPct: 80, tailsPct: 30 }),
    /не может превышать 100%/
  );

  const yieldResult = C.yieldAfter({ volumeL: 10, strengthPct: 48, targetPct: 40, lossPct: 10 });
  approx(yieldResult.inputAsL, 4.8);
  approx(yieldResult.retainedAsL, 4.32);
  approx(yieldResult.productL, 10.8);
  assert.throws(
    () => C.yieldAfter({ volumeL: 10, strengthPct: 48, targetPct: 40, lossPct: 100 }),
    /не включая 100%/
  );
});

// ---------- State and directories ----------

test("состояние v6: светлая тема, редактируемые справочники, иконки и цвета по умолчанию", () => {
  const state = S.defaultState();
  assert.equal(state.version, 6);
  assert.equal(state.settings.theme, "light");
  assert.ok(state.directories.product.every((entry) => entry.icon && /^#[0-9a-f]{6}$/.test(entry.color)));
  const brandy = state.directories.product.find((entry) => entry.id === "prod_brandy");
  assert.equal(brandy.icon, "bottle");
  assert.equal(brandy.color, "#e53935");
  const calvados = state.directories.product.find((entry) => entry.id === "prod_calvados");
  assert.equal(calvados.icon, "barrel");
  assert.equal(state.directories.product.some((entry) => entry.color === "#43a047"), true);
  assert.equal(S.COLOR_PALETTE.includes("#1e88e5"), true);
  assert.equal(S.DIRECTORY_ICON_KEYS.includes("barrel"), true);
  assert.equal(S.DIRECTORY_ICON_KEYS.includes("cocktail"), true);
  assert.equal(S.DIRECTORY_ICON_KEYS.includes("cherry"), true);
  const ingredients = state.directories.ingredient.map((entry) => entry.name);
  for (const name of ["Яблоки", "Вишня", "Черешня", "Шпанка", "Слива", "Алыча", "Малина", "Клубника", "Крыжовник", "Шелковица", "Виноград", "Пшеница"]) {
    assert.ok(ingredients.includes(name), `нет ингредиента ${name}`);
  }
  assert.equal(state.directories.product.find((entry) => entry.id === "prod_liqueur").icon, "cocktail");
  assert.equal(state.directories.product.find((entry) => entry.id === "prod_drink").icon, "tumbler");
  const products = state.directories.product.map((entry) => entry.name);
  for (const name of ["Бренди", "Кальвадос", "Бурбон", "Вино", "Настойка", "Дистиллят", "Спирт-сырец", "Брага"]) {
    assert.ok(products.includes(name), `нет продукта ${name}`);
  }
  const raw = state.directories.raw.map((entry) => entry.name);
  for (const name of ["Сахар", "Дрожжи", "Зерно и солод", "Кукуруза", "Яблоки", "Фрукты и ягоды", "Вода"]) {
    assert.ok(raw.includes(name), `нет сырья ${name}`);
  }
  const storage = state.directories.storage.map((entry) => entry.name);
  for (const name of ["Баня", "Кухня", "Подвал"]) assert.ok(storage.includes(name));
});

test("справочники: добавление, переименование, защита от дублей и удаление", () => {
  const state = S.defaultState();
  const added = S.addDirectoryEntry(state, "product", "Персиковый бренди");
  assert.ok(added.id && added.color && added.icon);
  assert.equal(added.icon, "bottle");
  assert.ok(S.COLOR_PALETTE.includes(added.color));
  assert.equal(S.directoryUsageCount(state, "product", added.id), 0);
  assert.throws(() => S.addDirectoryEntry(state, "product", "персиковый бренди"), /уже есть/);
  assert.throws(() => S.addDirectoryEntry(state, "raw", "  "), /Введите название/);
  const renamed = S.renameDirectoryEntry(state, "storage", "loc_bath", "Летняя кухня");
  assert.equal(renamed.name, "Летняя кухня");
  assert.throws(() => S.renameDirectoryEntry(state, "storage", "loc_bath", "Кухня"), /уже есть/);

  const rawAdded = S.addDirectoryEntry(state, "raw", "Груша дичка");
  const item = S.createItem(state, {
    kind: "raw",
    category: rawAdded.id,
    unit: "кг",
    qty: 5,
    locationId: "loc_bath"
  });
  assert.equal(item.name, "Груша дичка");
  assert.equal(item.abv, null);
  assert.equal(S.directoryUsageCount(state, "raw", rawAdded.id), 1);
  assert.equal(S.directoryUsageCount(state, "storage", "loc_bath"), 1);
  assert.equal(S.deleteDirectoryEntry(state, "raw", rawAdded.id), true);
  assert.equal(state.directories.raw.some((entry) => entry.id === rawAdded.id), false);
  assert.notEqual(item.category, rawAdded.id, "позиция должна перейти в оставшуюся категорию");
  assert.equal(state.items.find((entry) => entry.id === item.id).category, item.category);
  assert.equal(S.deleteDirectoryEntry(state, "storage", "loc_bath"), true);
  assert.equal(state.directories.storage.some((entry) => entry.id === "loc_bath"), false);
  assert.equal(item.locationId, null, "место хранения должно очиститься у связанной позиции");
  assert.equal(S.deleteDirectoryEntry(state, "product", added.id), true);

  const styled = S.updateDirectoryEntryStyle(state, "storage", "loc_cellar", { icon: "barrel", color: "#1e88e5" });
  assert.equal(styled.icon, "barrel");
  assert.equal(styled.color, "#1e88e5");
  assert.throws(() => S.updateDirectoryEntryStyle(state, "storage", "loc_cellar", { icon: "nope", color: "#1e88e5" }), /иконку/);
  assert.throws(() => S.updateDirectoryEntryStyle(state, "storage", "loc_cellar", { icon: "barrel", color: "red" }), /цвет/);

  const tiny = S.defaultState();
  tiny.directories.storage = [tiny.directories.storage[0]];
  assert.equal(S.deleteDirectoryEntry(tiny, "storage", tiny.directories.storage[0].id), true);
  assert.equal(tiny.directories.storage.length, 0, "можно удалить и последний пункт справочника");
});

test("справочники: при добавлении жёлтый цвет по умолчанию и иконка своего раздела", () => {
  const state = S.defaultState();
  assert.equal(S.DIRECTORY_DEFAULT_COLOR, "#fbc02d");
  const expected = {
    product: "bottle",
    raw: "cube",
    storage: "pin",
    preserveType: "archive",
    preserveContainer: "jar",
    ingredient: "cherry"
  };
  for (const [type, icon] of Object.entries(expected)) {
    const entry = S.addDirectoryEntry(state, type, `Новый пункт ${type}`);
    assert.equal(entry.color, "#fbc02d", `цвет по умолчанию для ${type}`);
    assert.equal(entry.icon, icon, `иконка по умолчанию для ${type}`);
    assert.equal(entry.color, S.DIRECTORY_DEFAULT_COLOR);
  }
  const custom = S.addDirectoryEntry(state, "product", "Цветной напиток", { color: "#43a047", icon: "star" });
  assert.equal(custom.color, "#43a047");
  assert.equal(custom.icon, "star");
  assert.throws(() => S.addDirectoryEntry(state, "product", "Плохой цвет", { color: "red" }), /цвет/);
  assert.throws(() => S.addDirectoryEntry(state, "product", "Плохая иконка", { icon: "nope" }), /иконку/);
});

test("справочники можно очистить полностью; позиции сохраняются без категории", () => {
  const state = S.defaultState();
  const item = S.createItem(state, {
    name: "Без вида",
    kind: "product",
    category: "prod_brandy",
    unit: "л",
    qty: 1,
    abv: 40
  });
  for (const entry of [...state.directories.product]) {
    S.deleteDirectoryEntry(state, "product", entry.id);
  }
  assert.equal(state.directories.product.length, 0);
  assert.equal(item.category, "");
  const normalized = S.normalizeState(JSON.parse(JSON.stringify(state)));
  assert.equal(normalized.directories.product.length, 0, "пустой справочник сохраняется после перезагрузки");
  assert.equal(normalized.items.length, 1);
  assert.equal(normalized.items[0].category, "");
  assert.equal(normalized.items[0].name, "Без вида");
  const noCategory = S.createItem(state, {
    name: "Новая без категории",
    kind: "product",
    category: "",
    unit: "л",
    qty: 1,
    abv: 30
  });
  assert.equal(noCategory.category, "");
  S.addDirectoryEntry(state, "product", "Новый вид");
  assert.equal(state.directories.product.length, 1);
});

test("позиция: необязательное название, вид, количество, крепость и место хранения", () => {
  const state = S.defaultState();
  const brandy = S.createItem(state, {
    name: "",
    kind: "product",
    category: "prod_brandy",
    unit: "л",
    qty: 1.5,
    abv: 44,
    pricePerLiter: "2200,50",
    ingredientIds: ["ing_apple", "ing_cherry", "ing_apple"],
    locationId: "loc_cellar",
    notes: "Бочка"
  });
  // Вместо пустого названия подставляется вид продукта.
  assert.equal(brandy.name, "Бренди");
  assert.equal(brandy.kind, "product");
  assert.equal(brandy.unit, "л");
  assert.equal(brandy.qty, 1.5);
  assert.equal(brandy.abv, 44);
  assert.equal(brandy.pricePerLiter, 2200.5);
  assert.deepEqual(brandy.ingredientIds, ["ing_apple", "ing_cherry"]);
  assert.equal(brandy.locationId, "loc_cellar");
  approx(S.itemAbsoluteAlcohol(brandy), 0.66);
  assert.equal(state.operations[0].type, "in");
  assert.equal(state.operations[0].note, "Начальный остаток");

  const sugar = S.createItem(state, {
    name: "Сахар",
    kind: "raw",
    category: "raw_sugar",
    unit: "кг",
    qty: 10,
    ingredientIds: ["ing_apple"],
    abv: 44,
    locationId: ""
  });
  assert.equal(sugar.abv, null);
  assert.equal(sugar.pricePerLiter, null);
  assert.deepEqual(sugar.ingredientIds, []);
  assert.equal(sugar.locationId, null);

  assert.throws(
    () => S.createItem(state, { kind: "product", category: "prod_wine", unit: "л", qty: 0 }),
    /больше нуля/
  );
  assert.throws(
    () => S.createItem(state, { kind: "product", category: "prod_wine", unit: "л", qty: 1, abv: 150 }),
    /от 0,1 до 100%/
  );
  assert.throws(
    () => S.createItem(state, { kind: "raw", category: "raw_sugar", unit: "кг", qty: 1, locationId: "nope" }),
    /не найдено/
  );
  assert.throws(
    () => S.createItem(state, { kind: "raw", category: "prod_brandy", unit: "л", qty: 1 }),
    /Выберите категорию/
  );
  assert.throws(
    () => S.createItem(state, { kind: "product", category: "prod_wine", unit: "л", qty: 1, pricePerLiter: -10 }),
    /не может быть отрицательной/
  );
  const priced = S.createItem(state, {
    kind: "product",
    category: "prod_wine",
    unit: "л",
    qty: 2,
    pricePerLiter: "0"
  });
  assert.equal(priced.pricePerLiter, null);
  assert.throws(
    () => S.createItem(state, { kind: "product", category: "prod_wine", unit: "л", qty: 1, ingredientIds: ["nope"] }),
    /ингредиент не найден/
  );
});

test("справочник ингредиентов и фруктов: заполнение, стили, использование и удаление", () => {
  const state = S.defaultState();
  const added = S.addDirectoryEntry(state, "ingredient", "Тестовый персик");
  assert.equal(added.icon, "cherry");
  assert.equal(added.color, S.DIRECTORY_DEFAULT_COLOR);
  assert.ok(S.COLOR_PALETTE.includes(added.color));
  const styled = S.updateDirectoryEntryStyle(state, "ingredient", added.id, { icon: "strawberry", color: "#d81b60" });
  assert.equal(styled.icon, "strawberry");
  assert.equal(styled.color, "#d81b60");
  const renamed = S.renameDirectoryEntry(state, "ingredient", added.id, "Тестовый нектарин");
  assert.equal(renamed.name, "Тестовый нектарин");
  const product = S.createItem(state, {
    name: "Экспериментальная настойка",
    kind: "product",
    category: "prod_tincture",
    unit: "л",
    qty: 1,
    abv: 40,
    ingredientIds: [added.id, "ing_cherry", "ing_shpanka"]
  });
  assert.deepEqual(product.ingredientIds, [added.id, "ing_cherry", "ing_shpanka"]);
  assert.equal(S.directoryUsageCount(state, "ingredient", added.id), 1);
  assert.equal(S.deleteDirectoryEntry(state, "ingredient", added.id), true);
  assert.deepEqual(product.ingredientIds, ["ing_cherry", "ing_shpanka"], "удалённый вкус убирается из продукта");
  assert.equal(state.directories.ingredient.some((entry) => entry.id === added.id), false);
  assert.equal(state.directories.ingredient.some((entry) => entry.name === "Шпанка"), true);
  assert.equal(state.directories.ingredient.some((entry) => entry.name === "Слива"), true);
  assert.equal(state.directories.ingredient.some((entry) => entry.name === "Алыча"), true);
});

test("частичное списание, удаление при нуле и ручная корректировка", () => {
  const state = S.defaultState();
  const item = S.createItem(state, {
    name: "Кальвадос",
    kind: "product",
    category: "prod_calvados",
    unit: "л",
    qty: 2,
    abv: 42,
    locationId: "loc_cellar"
  });
  const partial = S.applyOperation(state, item.id, "out", 0.5, "Дегустация");
  assert.equal(partial.removed, false);
  assert.equal(item.qty, 1.5);
  assert.equal(state.operations[0].delta, -0.5);
  assert.equal(state.items.length, 1);

  S.applyOperation(state, item.id, "loss", 0.25, "Потери");
  assert.equal(item.qty, 1.25);
  assert.equal(state.operations[0].type, "loss");
  assert.throws(() => S.applyOperation(state, item.id, "out", 5), /Недостаточно остатка/);
  assert.equal(item.qty, 1.25);

  S.updateItem(state, item.id, {
    name: "Кальвадос 2024",
    kind: "product",
    category: "prod_calvados",
    unit: "л",
    qty: 1,
    abv: 43,
    locationId: "loc_bath",
    notes: ""
  });
  assert.equal(state.operations[0].type, "adjust");
  assert.equal(state.operations[0].delta, -0.25);
  assert.equal(item.locationId, "loc_bath");
  assert.throws(
    () => S.updateItem(state, item.id, { name: "x", kind: "product", category: "prod_calvados", unit: "л", qty: 0 }),
    /больше нуля/
  );

  const full = S.applyOperation(state, item.id, "out", 1, "Всё закончилось");
  assert.equal(full.removed, true);
  assert.equal(state.items.length, 0);
  assert.equal(state.operations[0].after, 0);
  assert.equal(state.operations[0].meta.removed, true);
});

test("продажа: частичная и полная, выручка, цена за литр и история", () => {
  const state = S.defaultState();
  const brandy = S.createItem(state, {
    name: "Бренди",
    kind: "product",
    category: "prod_brandy",
    unit: "л",
    qty: 2,
    abv: 44,
    pricePerLiter: 2200,
    locationId: "loc_cellar"
  });
  const partial = S.sellItem(state, brandy.id, { amount: "0,5", note: "Заказ" });
  approx(partial.sale.volumeL, 0.5);
  approx(partial.sale.amount, 1100);
  assert.equal(partial.sale.pricePerLiter, 2200);
  assert.equal(partial.removed, false);
  assert.equal(brandy.qty, 1.5);
  assert.equal(state.sales.length, 1);
  assert.equal(state.operations[0].type, "sale");
  assert.equal(state.operations[0].delta, -0.5);
  approx(state.operations[0].meta.amount, 1100);
  assert.equal(state.operations[0].meta.removed, false);
  approx(S.aggregateItems(state.items.filter((item) => item.kind === "product")).value, 1.5 * 2200);

  const customPrice = S.sellItem(state, brandy.id, { amount: 0.5, pricePerLiter: "2000", note: "", at: "2026-12-15T10:00:00Z" });
  approx(customPrice.sale.amount, 1000);
  assert.equal(customPrice.sale.at, "2026-12-15T10:00:00.000Z");
  assert.equal(customPrice.sale.note, "");
  assert.equal(brandy.qty, 1);

  const full = S.sellItem(state, brandy.id, { amount: "1", pricePerLiter: "1900", note: "Остаток" });
  assert.equal(full.removed, true);
  assert.equal(state.items.some((item) => item.id === brandy.id), false);
  approx(full.amount, 1900);
  assert.equal(state.sales.length, 3);
  assert.equal(state.operations[0].meta.removed, true);
  assert.equal(state.sales[0].itemName, "Бренди");
  assert.equal(state.sales[0].categoryName, "Бренди");

  const raw = S.createItem(state, { name: "Сахар", kind: "raw", category: "raw_sugar", unit: "кг", qty: 5 });
  assert.throws(() => S.sellItem(state, raw.id, { amount: 1, pricePerLiter: 100 }), /только продукт/);
  const wineBottle = S.createItem(state, { name: "Вино", kind: "product", category: "prod_wine", unit: "шт", qty: 3, pricePerLiter: 500 });
  assert.equal(wineBottle.pricePerLiter, null);
  assert.throws(() => S.sellItem(state, wineBottle.id, { amount: 1, pricePerLiter: 500 }), /в литрах или миллилитрах/);
  const unpriced = S.createItem(state, { name: "Настойка", kind: "product", category: "prod_tincture", unit: "л", qty: 1 });
  assert.throws(() => S.sellItem(state, unpriced.id, { amount: 0.2 }), /Укажите цену/);
  assert.throws(() => S.sellItem(state, unpriced.id, { amount: 0.2, pricePerLiter: -5 }), /не может быть отрицательной/);
  assert.equal(S.clearJournal(state), undefined);
  state.operations = [];
  assert.equal(state.sales.length, 3, "очистка журнала не удаляет историю продаж");
  S.resetData(state);
  assert.equal(state.sales.length, 0);
});

test("перегонка: списывает исходник, создаёт отдельную позицию продукта и считает потери", () => {
  const state = S.defaultState();
  const source = S.createItem(state, {
    name: "Яблочная брага",
    kind: "product",
    category: "prod_mash",
    unit: "л",
    qty: 20,
    abv: 10,
    locationId: "loc_cellar"
  });
  const result = S.processItem(state, source.id, {
    amount: 10,
    productCategory: "prod_brandy",
    productName: "Кальвадос из яблок",
    productQty: 1.5,
    productAbv: 50,
    productLocationId: "loc_bath",
    note: "Вторая перегонка"
  });
  // 10 л × 10% = 1 л АС; 1,5 л × 50% = 0,75 л АС; потери 0,25 л АС.
  approx(result.lossAs, 0.25);
  assert.equal(result.sourceRemoved, false);
  assert.equal(source.qty, 10);
  assert.equal(result.product.name, "Кальвадос из яблок");
  assert.equal(result.product.kind, "product");
  assert.equal(result.product.category, "prod_brandy");
  assert.equal(result.product.qty, 1.5);
  assert.equal(result.product.abv, 50);
  assert.equal(result.product.locationId, "loc_bath");
  assert.equal(state.operations.filter((op) => op.type === "process").length, 2);

  const second = S.processItem(state, source.id, {
    amount: 10,
    productCategory: "prod_brandy",
    productName: "Кальвадос из яблок",
    productQty: 1.5,
    productAbv: 50,
    productNote: "",
    productLocationId: "loc_bath"
  });
  assert.equal(second.sourceRemoved, true);
  assert.equal(state.items.filter((item) => item.name === "Кальвадос из яблок").length, 2);
  assert.equal(state.items.some((item) => item.id === source.id), false);
  assert.throws(
    () => S.processItem(state, source.id, {
      amount: 1,
      productCategory: "prod_brandy",
      productQty: 1,
      productAbv: 50
    }),
    /не найдена/
  );

  const source2 = S.createItem(state, { name: "Сырец", kind: "product", category: "prod_raw_spirit", unit: "л", qty: 5, abv: 40 });
  assert.throws(
    () => S.processItem(state, source2.id, {
      amount: 1,
      productCategory: "prod_brandy",
      productQty: 2,
      productAbv: 60
    }),
    /больше исходного/
  );
  assert.throws(
    () => S.processItem(state, source2.id, { amount: 1, productCategory: "raw_sugar", productQty: 0.5, productAbv: 60 }),
    /Выберите вид продукта/
  );
});

test("перемещение: частичное и полное, смена вида, категории и места", () => {
  const state = S.defaultState();
  const source = S.createItem(state, {
    name: "Вино",
    kind: "product",
    category: "prod_wine",
    unit: "л",
    qty: 10,
    abv: 12,
    locationId: "loc_cellar"
  });
  const partial = S.transferItem(state, source.id, {
    amount: 4,
    targetKind: "product",
    targetCategory: "prod_drink",
    targetLocationId: "loc_kitchen",
    name: "Вино в бутылях",
    note: ""
  });
  assert.equal(partial.sourceRemoved, false);
  assert.equal(source.qty, 6);
  assert.equal(partial.moved.qty, 4);
  assert.equal(partial.moved.locationId, "loc_kitchen");
  assert.equal(partial.moved.abv, 12);
  assert.equal(partial.moved.category, "prod_drink");
  assert.equal(state.operations[0].type, "transfer");
  assert.equal(state.operations[0].meta.toName, "Вино в бутылях");

  const rest = S.transferItem(state, source.id, {
    amount: 6,
    targetKind: "raw",
    targetCategory: "raw_concentrate",
    targetLocationId: "loc_garage",
    name: "Вино-концентрат",
    note: "Перелито"
  });
  assert.equal(rest.sourceRemoved, true);
  assert.equal(state.items.some((item) => item.id === source.id), false);
  assert.equal(rest.moved.kind, "raw");
  assert.equal(rest.moved.locationId, "loc_garage");
});

test("даты, выдержка и уведомления о готовности", () => {
  const state = S.defaultState();
  const item = S.createItem(state, { kind: "product", category: "prod_tincture", unit: "л", qty: 1, abv: 36 });
  const entry = S.createAging(state, { name: "Настойка", startDate: "2026-12-01", durationDays: 30, vessel: "jar", itemId: item.id, notes: "" });
  assert.equal(entry.vessel, "jar");
  assert.equal(S.agingVesselLabel("jar"), "Банка");
  assert.equal(S.agingVesselLabel("demijohn"), "Стеклянный бутыль");
  const waiting = S.agingInfo(entry, "2026-12-15");
  assert.equal(waiting.readyDate, "2026-12-31");
  assert.equal(waiting.daysLeft, 16);
  assert.equal(waiting.status, "waiting");
  approx(waiting.progress, 14 / 30, 1e-9);
  assert.equal(S.agingInfo(entry, "2026-12-31").status, "ready");
  assert.equal(S.agingInfo(entry, "2027-01-02").daysLeft, -2);
  assert.equal(S.addDays("2026-02-27", 2), "2026-03-01");
  assert.equal(S.addDays("2024-02-28", 1), "2024-02-29");

  S.deleteItem(state, item.id);
  assert.equal(state.aging[0].itemId, null);
  const updated = S.updateAging(state, entry.id, { name: "Настойка вишни", startDate: "2026-12-02", durationDays: 10, vessel: "demijohn", itemId: "", notes: "x" });
  assert.equal(updated.name, "Настойка вишни");
  assert.equal(updated.vessel, "demijohn");
  assert.throws(
    () => S.createAging(state, { name: "Неправильная тара", startDate: "2026-12-01", durationDays: 5, vessel: "unknown" }),
    /тару для выдержки/
  );
  assert.equal(S.AGING_VESSELS.some((vessel) => vessel.id === "barrel" && vessel.label === "Бочка"), true);
  assert.equal(S.AGING_VESSELS.some((vessel) => vessel.id === "bottle"), true);
  assert.equal(S.AGING_VESSELS.some((vessel) => vessel.id === "plastic"), true);
  S.deleteAging(state, entry.id);
  assert.equal(state.aging.length, 0);
});

test("рецепты и их редактирование", () => {
  const state = S.defaultState();
  const recipe = S.createRecipe(state, {
    name: "Яблочная брага",
    kind: "mash",
    outputL: 30,
    ingredients: [
      { name: "Яблоки", qty: 35, unit: "кг" },
      { name: "Вода", qty: 10, unit: "л" }
    ],
    steps: "Смешать",
    notes: ""
  });
  assert.equal(recipe.kind, "mash");
  assert.equal(recipe.ingredients.length, 2);
  S.updateRecipe(state, recipe.id, { ...recipe, kind: "calvados", outputL: 15 });
  assert.equal(S.recipeKindById(state.recipes[0].kind).label, "Кальвадос");
  assert.equal(state.recipes[0].outputL, 15);
  assert.throws(() => S.createRecipe(state, { name: "", kind: "mash" }), /название рецепта/);
  S.deleteRecipe(state, recipe.id);
  assert.equal(state.recipes.length, 0);
});

test("миграция старых данных v1: категории, виды, места и светлая тема", () => {
  const legacy = {
    version: 1,
    items: [
      { id: "a", name: "Старый сахар", category: "sugar", qty: 5, unit: "кг", minQty: 2, notes: "" },
      { id: "b", name: "Кедровая настойка", category: "drink", qty: 1.5, unit: "л", abv: 38, notes: "" },
      { id: "c", name: "Пустая позиция", category: "drink", qty: 0, unit: "л", abv: 40 },
      { id: "d", name: "Брага", category: "wash", qty: 20, unit: "л", abv: 11 },
      { id: "e", name: "Дистиллят", category: "distillate", qty: 3, unit: "л", abv: 60 },
      { id: "f", name: "Сырец", category: "raw_spirit", qty: 4, unit: "л", abv: 45 }
    ],
    operations: [
      { id: "o1", type: "in", itemId: "a", itemName: "Старый сахар", category: "sugar", qty: 5, delta: 5, unit: "кг", after: 5 },
      { id: "o2", type: "transfer", itemId: "b", itemName: "Кедровая настойка", category: "drink", qty: 0.5, delta: -0.5, unit: "л", meta: { toName: "Настойка", toCategory: "drink" }, after: 1 }
    ],
    recipes: [{ id: "r", name: "Старый рецепт", kind: "mash", outputL: 25, ingredients: [{ name: "Сахар", qty: 5, unit: "кг" }] }],
    aging: [{ id: "g", name: "Старая выдержка", startDate: "2026-12-01", durationDays: 20, itemId: "b", notes: "" }],
    settings: { theme: "dark" },
    meta: { createdAt: "2026-12-01T00:00:00.000Z" }
  };
  const state = S.normalizeState(legacy);
  assert.equal(state.version, 6);
  assert.equal(state.settings.theme, "light", "новая светлая тема применяется при миграции");
  assert.equal(state.items.length, 5, "нулевая старая позиция отбрасывается");
  const sugar = state.items.find((item) => item.id === "a");
  assert.equal(sugar.kind, "raw");
  assert.equal(sugar.category, "raw_sugar");
  assert.equal(sugar.locationId, null);
  assert.equal("minQty" in sugar, false);
  const tincture = state.items.find((item) => item.id === "b");
  assert.equal(tincture.kind, "product");
  assert.equal(tincture.category, "prod_drink");
  assert.equal(tincture.abv, 38);
  assert.equal(state.items.find((item) => item.id === "d").category, "prod_mash");
  assert.equal(state.items.find((item) => item.id === "e").category, "prod_distillate");
  assert.equal(state.items.find((item) => item.id === "f").category, "prod_raw_spirit");
  assert.equal(state.operations.find((op) => op.id === "o1").category, "raw_sugar");
  assert.equal(state.operations.find((op) => op.id === "o2").meta.toCategory, "prod_drink");
  assert.equal(state.aging[0].itemId, "b");
  assert.equal(state.directories.product.length >= 10, true);
  assert.equal(state.meta.uiVersion, 6);

  const v3Dark = S.normalizeState({ ...state, settings: { theme: "dark" } });
  assert.equal(v3Dark.settings.theme, "dark", "явная тёмная тема в v3 сохраняется");

  const v2 = {
    ...state,
    version: 2,
    meta: { ...state.meta, uiVersion: 2 },
    settings: { theme: "dark" },
    sales: undefined,
    directories: Object.fromEntries(
      Object.entries(state.directories).map(([type, entries]) => [
        type,
        entries.map((entry) => ({ id: entry.id, name: entry.name, color: "#7e1934" }))
      ])
    )
  };
  const migratedV2 = S.normalizeState(v2);
  assert.equal(migratedV2.version, 6);
  assert.equal(migratedV2.settings.theme, "dark", "тёмная тема из v2 сохраняется при обновлении оформления");
  assert.equal(migratedV2.sales.length, 0);
  assert.equal(migratedV2.directories.ingredient.some((entry) => entry.name === "Шпанка"), true);
  assert.equal(migratedV2.directories.product[0].color, S.COLOR_PALETTE[0]);
  assert.equal(migratedV2.directories.product[0].icon, "bottle");
  assert.equal(migratedV2.directories.storage.find((entry) => entry.id === "loc_cellar").icon, "pin");

  const v3 = {
    ...state,
    version: 3,
    meta: { ...state.meta, uiVersion: 3 },
    settings: { theme: "dark" },
    directories: {
      product: state.directories.product,
      raw: state.directories.raw,
      storage: state.directories.storage
    },
    items: state.items.map(({ ingredientIds, ...rest }) => rest)
  };
  const migratedV3 = S.normalizeState(v3);
  assert.equal(migratedV3.version, 6);
  assert.equal(migratedV3.settings.theme, "dark");
  assert.equal(migratedV3.directories.product[0].color, state.directories.product[0].color);
  assert.equal(migratedV3.directories.ingredient.some((entry) => entry.name === "Алыча"), true);
  assert.deepEqual(migratedV3.items[0].ingredientIds, []);
});

test("резервная копия v6 сохраняет справочники, стили и данные", () => {
  const state = S.createDemoState();
  S.addDirectoryEntry(state, "storage", "Теплица");
  const custom = S.addDirectoryEntry(state, "product", "Персиковый бренди");
  S.updateDirectoryEntryStyle(state, "product", custom.id, { icon: "star", color: "#1e88e5" });
  const backup = S.makeBackup(state);
  assert.equal(backup.version, 6);
  const restored = S.parseBackup(JSON.stringify(backup));
  assert.equal(restored.items.length, state.items.length);
  assert.equal(restored.sales.length, 3);
  assert.equal(restored.directories.storage.some((entry) => entry.name === "Теплица"), true);
  assert.equal(restored.directories.product.some((entry) => entry.id === custom.id), true);
  const restoredCustom = restored.directories.product.find((entry) => entry.id === custom.id);
  assert.equal(restoredCustom.icon, "star");
  assert.equal(restoredCustom.color, "#1e88e5");
  assert.ok(restored.operations.length >= 5);
  assert.throws(() => S.parseBackup("not json"), /не корректный JSON/);
  assert.throws(() => S.parseBackup('{"hello":"world"}'), /не резервная копия/);
  const legacyBackup = S.parseBackup(JSON.stringify({ format: "ambarn-backup", version: 1, data: { items: [], operations: [], recipes: [], aging: [] } }));
  assert.equal(legacyBackup.version, 6);
});

test("запасы: справочник по умолчанию, режим и миграция v5", () => {
  const state = S.defaultState();
  assert.equal(state.version, 6);
  assert.deepEqual(state.settings, { theme: "light", workspace: "alcohol" });
  assert.deepEqual(state.preserves, []);
  assert.deepEqual(state.preserveOperations, []);
  assert.deepEqual(
    state.directories.preserveType.map((entry) => entry.name),
    [
      "Овощные",
      "Фруктовые",
      "Соки",
      "Варенье и джемы",
      "Компоты",
      "Соленья",
      "Мясные",
      "Рыбные",
      "Грибные",
      "Другое"
    ]
  );
  assert.ok(state.directories.preserveType.every((entry) => entry.icon && /^#[0-9a-f]{6}$/.test(entry.color)));
  assert.equal(state.directories.preserveType.find((entry) => entry.id === "preserve_meat").icon, "meat_steak");
  assert.equal(state.directories.preserveType.find((entry) => entry.id === "preserve_fish").icon, "fish");
  assert.equal(state.directories.preserveType.find((entry) => entry.id === "preserve_mushrooms").icon, "mushroom");
  assert.deepEqual(
    state.directories.preserveContainer.map((entry) => entry.name),
    ["Банка", "Бутылка", "Пластиковая бутылка", "Пакет", "Жестяная банка", "Ящик", "Ведро", "Бутыль", "Другое"]
  );
  assert.equal(state.directories.preserveContainer.length, 9);
  for (const key of ["pig", "cow", "ram", "turkey", "chicken", "meat_steak", "fish", "fish_steak", "mushroom", "plastic_bottle", "demijohn", "crate", "bag"]) {
    assert.ok(S.DIRECTORY_ICON_KEYS.includes(key), `нет иконки ${key}`);
  }
  for (const removed of ["lemon", "pepper", "pomegranate", "blackberry", "meat", "poultry"]) {
    assert.equal(S.DIRECTORY_ICON_KEYS.includes(removed), false, `иконка ${removed} должна быть удалена`);
  }
  assert.equal(new Set(S.DIRECTORY_ICON_KEYS).size, 69);
  assert.ok(state.directories.storage.some((entry) => entry.id === "loc_cellar"));

  const { preserveType, ...directoriesWithoutPreserves } = state.directories;
  const migrated = S.normalizeState({
    version: 5,
    items: [],
    operations: [],
    sales: [],
    recipes: [],
    aging: [],
    directories: directoriesWithoutPreserves,
    settings: { theme: "dark" },
    meta: { createdAt: "2026-12-01T00:00:00.000Z", uiVersion: 5 }
  });
  assert.equal(migrated.version, 6);
  assert.equal(migrated.settings.theme, "dark");
  assert.equal(migrated.settings.workspace, "alcohol");
  assert.deepEqual(migrated.preserves, []);
  assert.deepEqual(migrated.preserveOperations, []);
  assert.equal(migrated.directories.preserveType.length, 10);
  assert.equal(migrated.directories.preserveContainer.length, 9);
  assert.deepEqual(
    migrated.directories.storage.map((entry) => entry.id),
    state.directories.storage.map((entry) => entry.id)
  );

  const emptyDirectories = S.normalizeState({
    ...state,
    items: [],
    preserves: [],
    preserveOperations: [],
    directories: { ...state.directories, storage: [], preserveType: [], preserveContainer: [] }
  });
  assert.deepEqual(emptyDirectories.directories.storage, []);
  assert.deepEqual(emptyDirectories.directories.preserveType, []);
  assert.deepEqual(emptyDirectories.directories.preserveContainer, []);

  const preservesWorkspace = S.normalizeState({
    ...state,
    preserves: [],
    settings: { theme: "light", workspace: "preserves" }
  });
  assert.equal(preservesWorkspace.settings.workspace, "preserves");
  assert.equal(S.normalizeState({ ...state, settings: { theme: "light", workspace: "unknown" } }).settings.workspace, "alcohol");
});

test("запасы: расчёт срока, конец месяца и итоги", () => {
  assert.equal(S.addMonths("2026-01-31", 1), "2026-02-28");
  assert.equal(S.addMonths("2024-01-31", 1), "2024-02-29");
  assert.equal(S.addMonths("2026-12-31", 2), "2027-02-28");
  assert.equal(S.addMonths("2026-03-31", 1), "2026-04-30");
  assert.equal(S.addMonths("не дата", 1), "");

  const entry = { madeDate: "2026-12-03", shelfLifeMonths: 24 };
  assert.deepEqual(S.preserveExpiry(entry, "2028-12-03"), {
    bestBefore: "2028-12-03",
    daysLeft: 0,
    status: "soon"
  });
  assert.deepEqual(S.preserveExpiry(entry, "2028-12-04"), {
    bestBefore: "2028-12-03",
    daysLeft: -1,
    status: "expired"
  });
  assert.equal(S.preserveExpiry(entry, "2028-11-03").status, "soon");
  assert.equal(S.preserveExpiry(entry, "2028-11-03").daysLeft, 30);
  assert.equal(S.preserveExpiry(entry, "2028-11-02").status, "ok");
  assert.equal(S.preserveExpiry({ madeDate: "", shelfLifeMonths: 12 }, "2028-11-02").status, "none");
  assert.equal(S.preserveExpiry({ madeDate: "2026-12-03" }, "2028-11-02").status, "none");

  assert.deepEqual(
    S.preserveAggregate([
      { qty: 2, containerVolumeL: 1 },
      { qty: 3, containerVolumeL: null },
      { qty: 2, containerVolumeL: 0.5 }
    ]),
    { positions: 3, qty: 7, volumeL: 3 }
  );
  assert.deepEqual(S.preserveAggregate([]), { positions: 0, qty: 0, volumeL: 0 });
});

test("запасы: создание, проверки, корректировки и движения", () => {
  const state = S.defaultState();
  const base = {
    name: "Огурцы солёные",
    typeId: "preserve_vegetables",
    container: "jar",
    containerVolumeL: "3",
    qty: "5",
    madeDate: "2026-08-01",
    shelfLifeMonths: "18",
    locationId: "loc_cellar",
    notes: "Холодный засол"
  };
  assert.throws(() => S.createPreserve(state, { ...base, name: "  " }), /Укажите название/);
  assert.throws(() => S.createPreserve(state, { ...base, typeId: "missing" }), /Выберите вид/);
  assert.throws(() => S.createPreserve(state, { ...base, container: "barrel" }), /Выберите тару/);
  assert.throws(() => S.createPreserve(state, { ...base, containerVolumeL: "0" }), /больше нуля/);
  assert.throws(() => S.createPreserve(state, { ...base, qty: "0" }), /Количество должно быть больше нуля/);
  assert.throws(() => S.createPreserve(state, { ...base, qty: "abc" }), /Количество должно быть больше нуля/);
  assert.throws(() => S.createPreserve(state, { ...base, madeDate: "2026-02-31" }), /корректную дату/);
  assert.throws(() => S.createPreserve(state, { ...base, shelfLifeMonths: "0" }), /от 1 до 600/);
  assert.throws(() => S.createPreserve(state, { ...base, shelfLifeMonths: "601" }), /от 1 до 600/);
  assert.throws(() => S.createPreserve(state, { ...base, locationId: "missing" }), /место хранения/i);
  assert.equal(state.preserves.length, 0);

  const entry = S.createPreserve(state, base);
  assert.equal(state.preserves.length, 1);
  assert.equal(entry.name, "Огурцы солёные");
  assert.equal(entry.typeId, "preserve_vegetables");
  assert.equal(entry.container, "jar");
  assert.equal(entry.containerVolumeL, 3);
  assert.equal(entry.qty, 5);
  assert.equal(entry.locationId, "loc_cellar");
  assert.equal(entry.notes, "Холодный засол");
  assert.equal(state.preserveOperations.length, 1);
  const initialOp = state.preserveOperations[0];
  assert.equal(initialOp.type, "in");
  assert.equal(initialOp.qty, 5);
  assert.equal(initialOp.delta, 5);
  assert.equal(initialOp.after, 5);
  assert.equal(initialOp.note, "Начальный остаток");
  assert.equal(initialOp.meta.before, null);
  assert.equal(initialOp.meta.afterItem.name, "Огурцы солёные");

  S.updatePreserve(state, entry.id, { ...base, qty: "5", notes: "Обновлённая заметка" });
  assert.equal(state.preserveOperations.length, 1, "правка без изменения количества не создаёт движение");
  assert.equal(entry.notes, "Обновлённая заметка");

  S.updatePreserve(state, entry.id, { ...base, qty: "8" });
  assert.equal(entry.qty, 8);
  assert.equal(state.preserveOperations.length, 2);
  const adjustOp = state.preserveOperations[0];
  assert.equal(adjustOp.type, "adjust");
  assert.equal(adjustOp.qty, 3);
  assert.equal(adjustOp.delta, 3);
  assert.equal(adjustOp.after, 8);

  S.applyPreserveOperation(state, entry.id, "out", "2", "Открыли к ужину");
  assert.equal(entry.qty, 6);
  const outOp = state.preserveOperations[0];
  assert.equal(outOp.type, "out");
  assert.equal(outOp.delta, -2);
  assert.equal(outOp.meta.before.qty, 8);
  assert.equal(outOp.meta.afterItem.qty, 6);
  assert.equal(outOp.meta.removed, false);

  S.applyPreserveOperation(state, entry.id, "loss", "1", "Банка лопнула");
  assert.equal(entry.qty, 5);
  const lossOp = state.preserveOperations[0];
  assert.equal(lossOp.type, "loss");
  assert.equal(lossOp.note, "Банка лопнула");
  assert.equal(lossOp.after, 5);

  S.applyPreserveOperation(state, entry.id, "in", "2.5", "Добавили из новой партии");
  assert.equal(entry.qty, 7.5);
  assert.equal(state.preserveOperations[0].type, "in");
  assert.equal(state.preserveOperations[0].delta, 2.5);
  assert.equal(state.preserveOperations[0].after, 7.5);

  assert.throws(() => S.applyPreserveOperation(state, entry.id, "out", "8"), /Недостаточно остатка/);
  assert.throws(() => S.applyPreserveOperation(state, entry.id, "loss", "0"), /количество больше нуля/i);
  assert.throws(() => S.applyPreserveOperation(state, entry.id, "transfer", "1"), /Неизвестный тип/);
  assert.throws(() => S.applyPreserveOperation(state, "missing", "out", "1"), /Запас не найден/);
  assert.equal(entry.qty, 7.5);

  S.updatePreserve(state, entry.id, {
    ...base,
    qty: "7.5",
    madeDate: "2026-09-01",
    shelfLifeMonths: "24",
    locationId: "loc_kitchen"
  });
  assert.equal(entry.madeDate, "2026-09-01");
  assert.equal(entry.shelfLifeMonths, 24);
  assert.equal(entry.locationId, "loc_kitchen");
  assert.equal(entry.qty, 7.5);
  const editTransfer = state.preserveOperations[0];
  assert.equal(editTransfer.type, "transfer");
  assert.equal(editTransfer.note, "Перемещение при редактировании");
  assert.equal(editTransfer.meta.fromLocationId, "loc_cellar");
  assert.equal(editTransfer.meta.toLocationId, "loc_kitchen");
  assert.equal(editTransfer.meta.before.locationId, "loc_cellar");
  assert.equal(editTransfer.meta.afterItem.locationId, "loc_kitchen");
  assert.equal(state.preserveOperations.length, 6);

  S.transferPreserve(state, entry.id, { locationId: "loc_bath", note: "В баню" });
  assert.equal(entry.locationId, "loc_bath");
  assert.equal(state.preserveOperations[0].type, "transfer");
  assert.equal(state.preserveOperations[0].qty, 7.5);
  assert.equal(state.preserveOperations[0].delta, 0);
  assert.equal(state.preserveOperations[0].note, "В баню");
  assert.equal(state.preserveOperations[0].meta.fromLocationId, "loc_kitchen");
  assert.equal(state.preserveOperations[0].meta.toLocationId, "loc_bath");
  assert.equal(state.preserveOperations.length, 7);
});

test("запасы: отмена и возврат прихода, расхода, потерь, правки и перемещения", () => {
  const state = S.defaultState();
  const base = {
    name: "Яблочный сок",
    typeId: "preserve_juices",
    container: "bottle",
    containerVolumeL: "1",
    qty: "2",
    madeDate: "2026-10-01",
    shelfLifeMonths: "12",
    locationId: "loc_cellar",
    notes: ""
  };
  const entry = S.createPreserve(state, base);
  const initialOp = state.preserveOperations[0];
  assert.throws(() => S.undoPreserveOperation(state, "missing"), /Операция не найдена/);

  S.applyPreserveOperation(state, entry.id, "out", "1", "Проверка");
  const outOp = state.preserveOperations[0];
  assert.equal(entry.qty, 1);
  S.undoPreserveOperation(state, outOp.id);
  assert.equal(entry.qty, 2);
  assert.equal(outOp.meta.undone, true);
  assert.throws(() => S.undoPreserveOperation(state, outOp.id), /уже отменена/);
  S.redoPreserveOperation(state, outOp.id);
  assert.equal(entry.qty, 1);
  assert.equal(outOp.meta.undone, undefined);
  assert.throws(() => S.redoPreserveOperation(state, outOp.id), /уже активна/);

  const fullOut = S.applyPreserveOperation(state, entry.id, "out", "1", "Полное списание");
  const fullOutOp = state.preserveOperations[0];
  assert.equal(fullOut.removed, true);
  assert.equal(state.preserves.length, 0);
  S.undoPreserveOperation(state, fullOutOp.id);
  let current = state.preserves.find((candidate) => candidate.id === entry.id);
  assert.ok(current);
  assert.equal(current.qty, 1);
  S.redoPreserveOperation(state, fullOutOp.id);
  assert.equal(state.preserves.length, 0);
  S.undoPreserveOperation(state, fullOutOp.id);
  current = state.preserves.find((candidate) => candidate.id === entry.id);
  assert.equal(current.qty, 1);
  assert.throws(() => S.undoPreserveOperation(state, initialOp.id), /остатка уже недостаточно/);

  S.updatePreserve(state, entry.id, { ...base, qty: "3" });
  assert.equal(current.qty, 3);
  const adjustOp = state.preserveOperations[0];
  assert.equal(adjustOp.type, "adjust");
  assert.equal(adjustOp.delta, 2);
  S.undoPreserveOperation(state, adjustOp.id);
  assert.equal(current.qty, 1);
  S.redoPreserveOperation(state, adjustOp.id);
  assert.equal(current.qty, 3);

  S.applyPreserveOperation(state, entry.id, "loss", "1", "Потери");
  const lossOp = state.preserveOperations[0];
  assert.equal(current.qty, 2);
  S.undoPreserveOperation(state, lossOp.id);
  assert.equal(current.qty, 3);
  S.redoPreserveOperation(state, lossOp.id);
  assert.equal(current.qty, 2);

  S.applyPreserveOperation(state, entry.id, "in", "1", "Доливка");
  const inOp = state.preserveOperations[0];
  assert.equal(current.qty, 3);
  S.undoPreserveOperation(state, inOp.id);
  assert.equal(current.qty, 2);
  S.redoPreserveOperation(state, inOp.id);
  assert.equal(current.qty, 3);

  S.transferPreserve(state, entry.id, { locationId: "loc_kitchen" });
  const transferOp = state.preserveOperations[0];
  assert.equal(current.locationId, "loc_kitchen");
  S.undoPreserveOperation(state, transferOp.id);
  assert.equal(current.locationId, "loc_cellar");
  S.redoPreserveOperation(state, transferOp.id);
  assert.equal(current.locationId, "loc_kitchen");

  S.undoPreserveOperation(state, initialOp.id);
  assert.equal(current.qty, 1);
  assert.equal(initialOp.meta.undone, true);
  S.redoPreserveOperation(state, initialOp.id);
  assert.equal(current.qty, 3);
  assert.equal(state.preserves.length, 1);
});

test("запасы: справочники видов, тары и общих мест, удаление используемых и пустые списки", () => {
  const state = S.defaultState();
  const item = S.createItem(state, {
    name: "Сахар",
    kind: "raw",
    category: "raw_sugar",
    unit: "кг",
    qty: 2,
    locationId: "loc_cellar",
    notes: ""
  });
  const entry = S.createPreserve(state, {
    name: "Сок томатный",
    typeId: "preserve_juices",
    container: "bottle",
    containerVolumeL: "1",
    qty: "2",
    madeDate: "2026-09-01",
    shelfLifeMonths: "12",
    locationId: "loc_cellar",
    notes: ""
  });
  assert.equal(S.directoryUsageCount(state, "preserveType", "preserve_juices"), 1);
  assert.equal(S.directoryUsageCount(state, "storage", "loc_cellar"), 2);
  assert.equal(S.directoryUsageCount(state, "preserveContainer", "bottle"), 1);

  const custom = S.addDirectoryEntry(state, "preserveType", "Компот из малины");
  assert.ok(custom.id && custom.color);
  assert.equal(custom.icon, "archive");
  assert.equal(S.renameDirectoryEntry(state, "preserveType", custom.id, "Малиновый компот").name, "Малиновый компот");
  assert.throws(() => S.addDirectoryEntry(state, "preserveType", "малиновый компот"), /уже есть/);

  const customContainer = S.addDirectoryEntry(state, "preserveContainer", "Банка 0,5 л");
  assert.ok(customContainer.id && customContainer.color);
  assert.equal(customContainer.icon, "jar");
  assert.equal(customContainer.color, S.DIRECTORY_DEFAULT_COLOR);
  assert.equal(S.renameDirectoryEntry(state, "preserveContainer", customContainer.id, "Банка 0,5").name, "Банка 0,5");
  assert.throws(() => S.addDirectoryEntry(state, "preserveContainer", "банка 0,5"), /уже есть/);
  assert.equal(S.preserveContainerLabel(state, customContainer.id), "Банка 0,5");
  assert.equal(S.preserveContainerLabel(state, "missing"), "Без тары");
  assert.equal(S.preserveContainerLabel("jar"), "Банка");

  assert.equal(S.deleteDirectoryEntry(state, "preserveContainer", "bottle"), true);
  assert.equal(entry.container, "other");
  assert.equal(S.deleteDirectoryEntry(state, "preserveContainer", "other"), true);
  assert.equal(entry.container, "jar");

  assert.equal(S.deleteDirectoryEntry(state, "preserveType", "preserve_juices"), true);
  assert.equal(entry.typeId, "preserve_other");
  assert.equal(state.directories.preserveType.some((candidate) => candidate.id === "preserve_juices"), false);
  assert.equal(S.deleteDirectoryEntry(state, "preserveType", "preserve_other"), true);
  assert.equal(entry.typeId, "preserve_vegetables");

  assert.equal(S.deleteDirectoryEntry(state, "storage", "loc_cellar"), true);
  assert.equal(entry.locationId, null);
  assert.equal(item.locationId, null);
  assert.equal(S.directoryUsageCount(state, "storage", "loc_cellar"), 0);

  while (state.directories.preserveType.length > 0) {
    S.deleteDirectoryEntry(state, "preserveType", state.directories.preserveType[0].id);
  }
  assert.deepEqual(state.directories.preserveType, []);
  assert.equal(entry.typeId, "");

  while (state.directories.preserveContainer.length > 0) {
    S.deleteDirectoryEntry(state, "preserveContainer", state.directories.preserveContainer[0].id);
  }
  assert.deepEqual(state.directories.preserveContainer, []);
  assert.equal(entry.container, "");

  while (state.directories.storage.length > 0) {
    S.deleteDirectoryEntry(state, "storage", state.directories.storage[0].id);
  }
  assert.deepEqual(state.directories.storage, []);
  assert.equal(item.locationId, null);
  assert.equal(entry.locationId, null);

  const normalized = S.normalizeState(state);
  assert.deepEqual(normalized.directories.preserveType, []);
  assert.deepEqual(normalized.directories.preserveContainer, []);
  assert.deepEqual(normalized.directories.storage, []);
  assert.equal(normalized.preserves.length, 1);
  assert.equal(normalized.preserves[0].typeId, "");
  assert.equal(normalized.preserves[0].container, "");
  assert.equal(normalized.preserves[0].locationId, null);

  const added = S.addDirectoryEntry(state, "preserveType", "Новый вид");
  const addedContainer = S.addDirectoryEntry(state, "preserveContainer", "Новая тара");
  assert.equal(state.directories.preserveType.length, 1);
  assert.equal(state.directories.preserveContainer.length, 1);
  const created = S.createPreserve(state, {
    name: "Новый запас",
    typeId: added.id,
    container: addedContainer.id,
    containerVolumeL: "",
    qty: "1",
    madeDate: "",
    shelfLifeMonths: "",
    locationId: "",
    notes: ""
  });
  assert.equal(created.typeId, added.id);
  assert.equal(created.container, addedContainer.id);
  assert.equal(created.containerVolumeL, null);
  assert.equal(created.madeDate, "");
  assert.equal(created.shelfLifeMonths, null);
  assert.equal(created.locationId, null);

  const logsBeforeDelete = state.preserveOperations.length;
  assert.equal(S.deletePreserve(state, created.id).id, created.id);
  assert.equal(state.preserveOperations.length, logsBeforeDelete, "удаление позиции не стирает журнал");
  assert.throws(() => S.deletePreserve(state, created.id), /не найден/);
});

test("запасы: резервная копия, демо-набор, журнал и очистка данных", () => {
  const state = S.createDemoState();
  assert.equal(state.settings.workspace, "alcohol");
  assert.equal(state.preserves.length, 5);
  assert.equal(state.preserveOperations.length, 6);
  assert.equal(state.preserveRecipes.length, 3);
  assert.equal(state.preserveOperations.filter((operation) => operation.type === "in").length, 5);
  assert.equal(state.preserveOperations.filter((operation) => operation.type === "out").length, 1);
  assert.equal(state.preserves.find((entry) => entry.name === "Огурцы солёные").qty, 4);
  const latestOp = state.preserveOperations[0];
  assert.equal(latestOp.type, "out");
  assert.equal(latestOp.after, 4);
  assert.equal(latestOp.note, "Открыли банку к ужину");
  const aggregate = S.preserveAggregate(state.preserves);
  assert.equal(aggregate.positions, 5);
  assert.equal(aggregate.qty, 22);
  assert.equal(aggregate.volumeL, 38.5);
  const statuses = state.preserves.map((entry) => S.preserveExpiry(entry).status);
  assert.equal(statuses.filter((status) => status === "soon").length, 1);
  assert.equal(statuses.filter((status) => status === "expired").length, 0);
  assert.ok(state.preserveOperations.every((operation) => state.directories.preserveType.some((type) => type.id === operation.typeId)));

  state.settings.workspace = "preserves";
  const backup = S.makeBackup(state);
  assert.equal(backup.version, 6);
  const restored = S.parseBackup(JSON.stringify(backup));
  assert.equal(restored.version, 6);
  assert.equal(restored.settings.workspace, "preserves");
  assert.equal(restored.preserves.length, 5);
  assert.equal(restored.preserveOperations.length, 6);
  assert.equal(restored.preserveRecipes.length, 3);
  assert.equal(restored.directories.preserveType.length, 10);
  assert.equal(restored.directories.preserveContainer.length, 9);
  assert.deepEqual(restored.preserves.map((entry) => entry.name), state.preserves.map((entry) => entry.name));
  assert.deepEqual(restored.preserves.map((entry) => entry.qty), state.preserves.map((entry) => entry.qty));

  const { preserveType, preserveContainer, ...legacyDirectories } = state.directories;
  const legacyBackup = S.parseBackup(
    JSON.stringify({
      format: "ambarn-backup",
      version: 5,
      data: {
        version: 5,
        items: [],
        operations: [],
        sales: [],
        recipes: [],
        aging: [],
        directories: legacyDirectories,
        settings: { theme: "dark" }
      }
    })
  );
  assert.equal(legacyBackup.version, 6);
  assert.equal(legacyBackup.settings.theme, "dark");
  assert.equal(legacyBackup.settings.workspace, "alcohol");
  assert.deepEqual(legacyBackup.preserves, []);
  assert.deepEqual(legacyBackup.preserveOperations, []);
  assert.deepEqual(legacyBackup.preserveRecipes, []);
  assert.equal(legacyBackup.directories.preserveType.length, 10);
  assert.equal(legacyBackup.directories.preserveContainer.length, 9);

  const preservesBeforeClear = JSON.stringify(state.preserves);
  const preserveRecipesBeforeClear = JSON.stringify(state.preserveRecipes);
  const alcoholOperationsBeforeClear = state.operations.length;
  S.clearPreserveJournal(state);
  assert.deepEqual(state.preserveOperations, []);
  assert.equal(JSON.stringify(state.preserves), preservesBeforeClear);
  assert.equal(JSON.stringify(state.preserveRecipes), preserveRecipesBeforeClear);
  assert.equal(state.operations.length, alcoholOperationsBeforeClear);

  const directoriesBeforeReset = JSON.stringify(state.directories);
  const themeBeforeReset = state.settings.theme;
  S.resetData(state);
  assert.deepEqual(state.preserves, []);
  assert.deepEqual(state.preserveOperations, []);
  assert.deepEqual(state.preserveRecipes, []);
  assert.deepEqual(state.items, []);
  assert.deepEqual(state.operations, []);
  assert.equal(JSON.stringify(state.directories), directoriesBeforeReset);
  assert.equal(state.settings.theme, themeBeforeReset);
  assert.equal(state.settings.workspace, "preserves");
});

test("запасы: рецепты заготовок — создание, правка, проверка и удаление", () => {
  const state = S.defaultState();
  assert.deepEqual(state.preserveRecipes, []);
  assert.throws(() => S.createPreserveRecipe(state, { name: " " }), /Укажите название/);
  assert.throws(() => S.createPreserveRecipe(state, { name: "Рецепт", typeId: "missing" }), /Выберите вид запаса/);
  const recipe = S.createPreserveRecipe(state, {
    name: "Огурцы",
    typeId: "preserve_vegetables",
    outputQty: "6",
    outputUnit: "шт",
    ingredients: [
      { name: "Огурцы", qty: "5", unit: "кг" },
      { name: "Соль", qty: "150", unit: "г" },
      { name: " ", qty: "1", unit: "г" }
    ],
    steps: "Вымыть и засолить.",
    notes: "Хранить в подвале."
  });
  assert.equal(state.preserveRecipes.length, 1);
  assert.equal(recipe.name, "Огурцы");
  assert.equal(recipe.typeId, "preserve_vegetables");
  assert.equal(recipe.outputQty, 6);
  assert.equal(recipe.outputUnit, "шт");
  assert.equal(recipe.ingredients.length, 2);
  assert.deepEqual(recipe.ingredients[0], { name: "Огурцы", qty: 5, unit: "кг" });
  assert.throws(() => S.createPreserveRecipe(state, { name: "Минус", outputQty: "-1" }), /отрицательным/);
  assert.throws(() => S.createPreserveRecipe(state, { name: "Минус", ingredients: [{ name: "Соль", qty: "-1", unit: "г" }] }), /не может быть отрицательным/);

  S.updatePreserveRecipe(state, recipe.id, {
    name: "Огурцы солёные",
    typeId: "preserve_pickles",
    outputQty: "0",
    outputUnit: "л",
    ingredients: [{ name: "Огурцы", qty: "6", unit: "кг" }],
    steps: "Обновлённая технология.",
    notes: ""
  });
  assert.equal(recipe.name, "Огурцы солёные");
  assert.equal(recipe.typeId, "preserve_pickles");
  assert.equal(recipe.outputQty, null);
  assert.equal(recipe.outputUnit, "л");
  assert.equal(recipe.ingredients.length, 1);
  assert.throws(() => S.updatePreserveRecipe(state, "missing", { name: "Нет" }), /не найден/);

  S.deletePreserveRecipe(state, recipe.id);
  assert.equal(state.preserveRecipes.length, 0);
  assert.throws(() => S.deletePreserveRecipe(state, recipe.id), /не найден/);

  const normalized = S.normalizeState({
    ...S.defaultState(),
    directories: { ...S.defaultState().directories, preserveType: [] },
    preserveRecipes: [
      {
        name: "Старый рецепт",
        typeId: "preserve_removed",
        outputQty: "2",
        outputUnit: "kg",
        ingredients: [{ name: "Сахар", qty: "5", unit: "кг" }],
        steps: "Варить.",
        notes: ""
      }
    ]
  });
  assert.equal(normalized.preserveRecipes.length, 1);
  assert.equal(normalized.preserveRecipes[0].typeId, "");
  assert.equal(normalized.preserveRecipes[0].outputQty, 2);
  assert.equal(normalized.preserveRecipes[0].outputUnit, "шт");
  assert.deepEqual(normalized.preserveRecipes[0].ingredients, [{ name: "Сахар", qty: 5, unit: "кг" }]);
});

test("переименование: ключ ambar.v1, перенос ambarn.v1 и резервная копия ambar-backup", () => {
  assert.equal(S.STORAGE_KEY, "ambar.v1");
  assert.equal(S.LEGACY_STORAGE_KEY, "ambarn.v1");
  const previous = globalThis.localStorage;
  const memory = new Map();
  globalThis.localStorage = {
    getItem: (key) => (memory.has(key) ? memory.get(key) : null),
    setItem: (key, value) => memory.set(key, String(value)),
    removeItem: (key) => memory.delete(key)
  };
  try {
    const legacyState = S.defaultState();
    legacyState.settings.workspace = "preserves";
    S.createPreserve(legacyState, {
      name: "Старый запас",
      typeId: "preserve_vegetables",
      container: "jar",
      containerVolumeL: "1",
      qty: "2",
      locationId: "loc_cellar"
    });
    memory.set(S.LEGACY_STORAGE_KEY, JSON.stringify(legacyState));
    const loaded = S.loadState();
    assert.equal(loaded.settings.workspace, "preserves");
    assert.equal(loaded.preserves.length, 1);
    assert.equal(loaded.preserves[0].name, "Старый запас");
    assert.equal(memory.has(S.STORAGE_KEY), true);
    assert.equal(memory.has(S.LEGACY_STORAGE_KEY), false);
    assert.equal(JSON.parse(memory.get(S.STORAGE_KEY)).preserves.length, 1);

    const next = S.defaultState();
    next.settings.workspace = "alcohol";
    S.saveState(next);
    assert.equal(JSON.parse(memory.get(S.STORAGE_KEY)).settings.workspace, "alcohol");

    const backupText = JSON.stringify(S.makeBackup(next));
    assert.equal(JSON.parse(backupText).format, "ambar-backup");
    assert.equal(S.parseBackup(backupText).version, 6);
    const legacyBackup = S.parseBackup(
      JSON.stringify({
        format: "ambarn-backup",
        version: 5,
        data: { items: [], operations: [], recipes: [], aging: [], preserves: [] }
      })
    );
    assert.equal(legacyBackup.version, 6);
    assert.deepEqual(legacyBackup.preserves, []);
  } finally {
    if (previous === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = previous;
  }
});

test("запасы: нормализация повреждённых записей и снимков", () => {
  const state = S.normalizeState({
    ...S.defaultState(),
    preserves: [
      {
        id: "p1",
        name: "  ",
        typeId: "missing",
        container: "barrel",
        containerVolumeL: -2,
        qty: "3",
        madeDate: "2026-02-31",
        shelfLifeMonths: 0,
        locationId: "missing",
        notes: 5
      },
      {
        id: "p2",
        name: "Нулевой остаток",
        typeId: "preserve_juices",
        container: "bottle",
        containerVolumeL: "1",
        qty: "0",
        madeDate: "",
        shelfLifeMonths: "12",
        locationId: "loc_cellar",
        notes: ""
      },
      {
        id: "p3",
        name: "Сок",
        typeId: "preserve_juices",
        container: "bottle",
        containerVolumeL: "1.5",
        qty: "2",
        madeDate: "2026-12-03",
        shelfLifeMonths: "24",
        locationId: "loc_cellar",
        notes: "проверка"
      }
    ],
    preserveOperations: [
      {
        id: "o1",
        type: "unknown",
        preserveId: "p1",
        preserveName: " ",
        typeId: "missing",
        qty: "x",
        delta: "x",
        after: "x",
        note: 5,
        meta: "bad"
      },
      {
        id: "o2",
        type: "out",
        preserveId: "p3",
        preserveName: "Сок",
        typeId: "preserve_juices",
        qty: "1",
        delta: "-1",
        after: "1",
        note: "",
        meta: {
          before: {
            name: "Сок",
            typeId: "preserve_juices",
            container: "bottle",
            containerVolumeL: "1.5",
            qty: "2",
            madeDate: "2026-12-03",
            shelfLifeMonths: "24",
            locationId: "loc_cellar",
            notes: ""
          },
          afterItem: {
            name: "Сок",
            typeId: "preserve_juices",
            container: "bottle",
            containerVolumeL: "1.5",
            qty: "1",
            madeDate: "2026-12-03",
            shelfLifeMonths: "24",
            locationId: "loc_cellar",
            notes: ""
          }
        }
      }
    ]
  });

  assert.equal(state.preserves.length, 2);
  const p1 = state.preserves.find((entry) => entry.id === "p1");
  assert.equal(p1.name, "Без названия");
  assert.equal(p1.typeId, "");
  assert.equal(p1.container, "jar");
  assert.equal(p1.containerVolumeL, null);
  assert.equal(p1.qty, 3);
  assert.equal(p1.madeDate, "");
  assert.equal(p1.shelfLifeMonths, null);
  assert.equal(p1.locationId, null);
  assert.equal(p1.notes, "");
  assert.equal(state.preserves.some((entry) => entry.id === "p2"), false);
  const p3 = state.preserves.find((entry) => entry.id === "p3");
  assert.equal(p3.qty, 2);
  assert.equal(p3.containerVolumeL, 1.5);
  assert.equal(p3.madeDate, "2026-12-03");
  assert.equal(p3.shelfLifeMonths, 24);
  assert.equal(p3.locationId, "loc_cellar");
  assert.equal(p3.notes, "проверка");

  const o1 = state.preserveOperations.find((operation) => operation.id === "o1");
  assert.equal(o1.type, "adjust");
  assert.equal(o1.qty, 0);
  assert.equal(o1.delta, 0);
  assert.equal(o1.after, null);
  assert.equal(o1.preserveName, "Без названия");
  assert.equal(o1.typeId, "");
  assert.equal(o1.note, "");
  assert.equal(o1.meta, null);
  const o2 = state.preserveOperations.find((operation) => operation.id === "o2");
  assert.equal(o2.type, "out");
  assert.equal(o2.qty, 1);
  assert.equal(o2.delta, -1);
  assert.equal(o2.after, 1);
  assert.equal(o2.meta.before.typeId, "preserve_juices");
  assert.equal(o2.meta.before.containerVolumeL, 1.5);
  assert.equal(o2.meta.before.qty, 2);
  assert.equal(o2.meta.afterItem.qty, 1);
  assert.equal(o2.meta.afterItem.locationId, "loc_cellar");
});

test("демо-набор показывает напитки, сырьё, диаграммы и выдержку", () => {
  const state = S.createDemoState();
  assert.equal(state.settings.theme, "light");
  assert.equal(state.version, 6);
  assert.equal(state.items.filter((item) => item.kind === "product").length, 6);
  assert.equal(state.items.filter((item) => item.kind === "raw").length, 4);
  assert.equal(state.recipes.length, 2);
  assert.equal(state.aging.length, 3);
  assert.deepEqual(
    state.aging.map((entry) => entry.vessel),
    ["bottle", "barrel", "demijohn"]
  );
  const productAgg = S.aggregateItems(state.items.filter((item) => item.kind === "product"));
  approx(productAgg.volumeL, 2.45 + 4.5 + 1.75 + 18 + 1.5 + 6);
  assert.ok(productAgg.absoluteL > 8);
  approx(productAgg.value, 2.45 * 2200 + 4.5 * 1900 + 1.75 * 1500 + 18 * 450 + 1.5 * 1200 + 6 * 400);
  assert.equal(state.sales.length, 3);
  approx(state.sales.reduce((sum, sale) => sum + sale.amount, 0), 3500);
  approx(state.sales.reduce((sum, sale) => sum + sale.volumeL, 0), 1.75);
  assert.equal(state.operations.filter((op) => op.type === "sale").length, 3);
  const calvados = state.items.find((item) => item.name === "Кальвадос молодой");
  assert.deepEqual(calvados.ingredientIds, ["ing_apple", "ing_pear"]);
  const tincture = state.items.find((item) => item.name === "Вишнёвая настойка");
  assert.deepEqual(tincture.ingredientIds, ["ing_cherry", "ing_shpanka"]);
  assert.ok(state.directories.ingredient.length >= 24);
  const rawAgg = S.aggregateItems(state.items.filter((item) => item.kind === "raw"));
  approx(rawAgg.massKg, 9 + 0.12 + 10, 1e-6);
  assert.equal(rawAgg.pieces, 24);
  assert.equal(state.aging.some((entry) => S.agingInfo(entry).status === "ready"), true);
  assert.equal(state.aging.some((entry) => S.agingInfo(entry).status === "waiting"), true);
  assert.ok(state.items.some((item) => item.locationId === "loc_cellar"));
});

test("отмена операций журнала: приход, расход, корректировка, продажа, перемещение и перегонка", () => {
  const state = S.defaultState();
  const brandy = S.createItem(state, {
    name: "Бренди",
    kind: "product",
    category: "prod_brandy",
    unit: "л",
    qty: 2,
    abv: 44,
    pricePerLiter: 2200,
    locationId: "loc_cellar",
    notes: "Бочка"
  });
  const initialOp = state.operations[0];

  S.applyOperation(state, brandy.id, "out", 1, "Дегустация");
  const outOp = state.operations[0];
  assert.equal(brandy.qty, 1);
  S.undoOperation(state, outOp.id);
  assert.equal(brandy.qty, 2);
  assert.equal(outOp.meta.undone, true);
  assert.throws(() => S.undoOperation(state, outOp.id), /уже отменена/);

  S.applyOperation(state, brandy.id, "out", 2, "Всё списано");
  const removeOp = state.operations[0];
  assert.equal(state.items.length, 0);
  S.undoOperation(state, removeOp.id);
  const restored = state.items.find((item) => item.id === brandy.id);
  assert.ok(restored);
  assert.equal(restored.qty, 2);
  assert.equal(restored.abv, 44);
  assert.equal(restored.pricePerLiter, 2200);
  assert.equal(restored.locationId, "loc_cellar");
  assert.equal(restored.notes, "Бочка");

  S.applyOperation(state, brandy.id, "in", 1, "Долив");
  const inOp = state.operations[0];
  assert.equal(state.items.find((item) => item.id === brandy.id).qty, 3);
  S.undoOperation(state, inOp.id);
  assert.equal(state.items.find((item) => item.id === brandy.id).qty, 2);

  S.updateItem(state, brandy.id, {
    name: "Бренди",
    kind: "product",
    category: "prod_brandy",
    unit: "л",
    qty: 4,
    abv: 44,
    pricePerLiter: 2200,
    locationId: "loc_cellar",
    notes: "Бочка"
  });
  const adjustOp = state.operations[0];
  S.undoOperation(state, adjustOp.id);
  assert.equal(state.items.find((item) => item.id === brandy.id).qty, 2);

  S.sellItem(state, brandy.id, { amount: 0.5 });
  const partialSaleOp = state.operations[0];
  assert.equal(state.sales.length, 1);
  S.undoOperation(state, partialSaleOp.id);
  assert.equal(state.sales.length, 0);
  assert.equal(state.items.find((item) => item.id === brandy.id).qty, 2);
  assert.equal(partialSaleOp.meta.undone, true);

  S.sellItem(state, brandy.id, { amount: 2 });
  const fullSaleOp = state.operations[0];
  assert.equal(state.items.some((item) => item.id === brandy.id), false);
  assert.equal(state.sales.length, 1);
  S.undoOperation(state, fullSaleOp.id);
  assert.equal(state.sales.length, 0);
  assert.equal(state.items.find((item) => item.id === brandy.id).qty, 2);

  const wine = S.createItem(state, {
    name: "Вино",
    kind: "product",
    category: "prod_wine",
    unit: "л",
    qty: 5,
    abv: 12,
    pricePerLiter: 450,
    locationId: "loc_cellar"
  });
  S.transferItem(state, wine.id, {
    amount: 2,
    targetKind: "product",
    targetCategory: "prod_drink",
    targetLocationId: "loc_kitchen",
    name: "Вино в бутылях"
  });
  const transferOp = state.operations[0];
  assert.equal(state.items.find((item) => item.id === wine.id).qty, 3);
  assert.ok(state.items.some((item) => item.name === "Вино в бутылях"));
  S.undoOperation(state, transferOp.id);
  assert.equal(state.items.find((item) => item.id === wine.id).qty, 5);
  assert.equal(state.items.some((item) => item.name === "Вино в бутылях"), false);

  S.transferItem(state, wine.id, {
    amount: 5,
    targetKind: "product",
    targetCategory: "prod_drink",
    targetLocationId: "loc_kitchen",
    name: "Всё вино"
  });
  const transferAllOp = state.operations[0];
  assert.equal(state.items.some((item) => item.id === wine.id), false);
  S.undoOperation(state, transferAllOp.id);
  assert.equal(state.items.find((item) => item.id === wine.id).qty, 5);
  assert.equal(state.items.some((item) => item.name === "Всё вино"), false);

  const mash = S.createItem(state, {
    name: "Брага",
    kind: "product",
    category: "prod_mash",
    unit: "л",
    qty: 10,
    abv: 50,
    locationId: "loc_cellar"
  });
  S.processItem(state, mash.id, {
    amount: 5,
    productCategory: "prod_distillate",
    productName: "Дистиллят",
    productQty: 2,
    productAbv: 60,
    productLocationId: "loc_cellar"
  });
  const processSourceOp = state.operations.find((op) => op.type === "process" && op.meta.direction === "out");
  const processProductOp = state.operations.find((op) => op.type === "process" && op.meta.direction === "in");
  assert.equal(state.items.find((item) => item.id === mash.id).qty, 5);
  assert.ok(state.items.some((item) => item.name === "Дистиллят"));
  S.undoOperation(state, processProductOp.id);
  assert.equal(state.items.find((item) => item.id === mash.id).qty, 10);
  assert.equal(state.items.some((item) => item.name === "Дистиллят"), false);
  assert.equal(processSourceOp.meta.undone, true);
  assert.equal(processProductOp.meta.undone, true);

  S.processItem(state, mash.id, {
    amount: 5,
    productCategory: "prod_distillate",
    productName: "Дистиллят",
    productQty: 2,
    productAbv: 60,
    productLocationId: "loc_cellar"
  });
  const productItem = state.items.find((item) => item.name === "Дистиллят");
  S.applyOperation(state, productItem.id, "out", 1, "На дегустацию");
  const blockedProcessOp = state.operations.find((op) => op.type === "process" && op.meta.direction === "in" && !op.meta.undone);
  assert.throws(() => S.undoOperation(state, blockedProcessOp.id), /продукт уже израсходован/);
  assert.equal(state.items.find((item) => item.id === mash.id).qty, 5);
  assert.equal(state.items.find((item) => item.id === productItem.id).qty, 1);

  // Повторная отмена первоначального прихода возможна, пока остаток не израсходован.
  const fresh = S.defaultState();
  const sugar = S.createItem(fresh, {
    name: "Сахар",
    kind: "raw",
    category: "raw_sugar",
    unit: "кг",
    qty: 5,
    locationId: "loc_pantry"
  });
  const initial = fresh.operations[0];
  S.undoOperation(fresh, initial.id);
  assert.equal(fresh.items.length, 0);
  assert.equal(fresh.operations[0].meta.undone, true);
});

test("повторное применение отменённых операций возвращает их активными", () => {
  const state = S.defaultState();

  // Первоначальный приход: отмена удаляет позицию, повтор восстанавливает её из снимка.
  const sugar = S.createItem(state, {
    name: "Сахар",
    kind: "raw",
    category: "raw_sugar",
    unit: "кг",
    qty: 5,
    locationId: "loc_pantry",
    notes: "Мешок"
  });
  const initialOp = state.operations[0];
  S.undoOperation(state, initialOp.id);
  assert.equal(state.items.length, 0);
  S.redoOperation(state, initialOp.id);
  const restoredSugar = state.items.find((item) => item.id === sugar.id);
  assert.ok(restoredSugar);
  assert.equal(restoredSugar.qty, 5);
  assert.equal(restoredSugar.locationId, "loc_pantry");
  assert.equal(restoredSugar.notes, "Мешок");
  assert.equal(initialOp.meta.undone, undefined);
  assert.throws(() => S.redoOperation(state, initialOp.id), /уже активна/);

  const brandy = S.createItem(state, {
    name: "Бренди",
    kind: "product",
    category: "prod_brandy",
    unit: "л",
    qty: 2,
    abv: 44,
    pricePerLiter: 2200,
    locationId: "loc_cellar"
  });
  S.applyOperation(state, brandy.id, "out", 0.5, "Дегустация");
  const outOp = state.operations[0];
  S.undoOperation(state, outOp.id);
  assert.equal(brandy.qty, 2);
  S.redoOperation(state, outOp.id);
  assert.equal(state.items.find((item) => item.id === brandy.id).qty, 1.5);
  assert.equal(outOp.meta.undone, undefined);

  S.sellItem(state, brandy.id, { amount: 0.5 });
  const saleOp = state.operations[0];
  const saleId = state.sales[0].id;
  S.undoOperation(state, saleOp.id);
  assert.equal(state.sales.length, 0);
  assert.equal(state.items.find((item) => item.id === brandy.id).qty, 1.5);
  S.redoOperation(state, saleOp.id);
  assert.equal(state.sales.length, 1);
  assert.equal(state.sales[0].id, saleId);
  assert.equal(state.sales[0].amount, 1100);
  assert.equal(state.items.find((item) => item.id === brandy.id).qty, 1);
  assert.equal(saleOp.meta.undone, undefined);

  const wine = S.createItem(state, {
    name: "Вино",
    kind: "product",
    category: "prod_wine",
    unit: "л",
    qty: 5,
    abv: 12,
    pricePerLiter: 450,
    locationId: "loc_cellar"
  });
  S.transferItem(state, wine.id, {
    amount: 5,
    targetKind: "product",
    targetCategory: "prod_drink",
    targetLocationId: "loc_kitchen",
    name: "Вино в бутылях"
  });
  const transferOp = state.operations[0];
  S.undoOperation(state, transferOp.id);
  assert.equal(state.items.some((item) => item.name === "Вино в бутылях"), false);
  S.redoOperation(state, transferOp.id);
  assert.equal(state.items.some((item) => item.id === wine.id), false);
  const movedBack = state.items.find((item) => item.name === "Вино в бутылях");
  assert.ok(movedBack);
  assert.equal(movedBack.qty, 5);
  assert.equal(movedBack.locationId, "loc_kitchen");
  assert.equal(movedBack.pricePerLiter, 450);
  assert.equal(transferOp.meta.undone, undefined);

  const mash = S.createItem(state, {
    name: "Брага",
    kind: "product",
    category: "prod_mash",
    unit: "л",
    qty: 10,
    abv: 50,
    locationId: "loc_cellar"
  });
  S.processItem(state, mash.id, {
    amount: 5,
    productCategory: "prod_distillate",
    productName: "Дистиллят",
    productQty: 2,
    productAbv: 60,
    productLocationId: "loc_bath"
  });
  const processSource = state.operations.find((op) => op.type === "process" && op.meta.direction === "out");
  const processProduct = state.operations.find((op) => op.type === "process" && op.meta.direction === "in");
  const productId = processProduct.itemId;
  S.undoOperation(state, processSource.id);
  assert.equal(state.items.find((item) => item.id === mash.id).qty, 10);
  assert.equal(state.items.some((item) => item.id === productId), false);
  S.redoOperation(state, processProduct.id);
  assert.equal(state.items.find((item) => item.id === mash.id).qty, 5);
  const restoredProduct = state.items.find((item) => item.id === productId);
  assert.ok(restoredProduct);
  assert.equal(restoredProduct.qty, 2);
  assert.equal(restoredProduct.locationId, "loc_bath");
  assert.equal(restoredProduct.abv, 60);
  assert.equal(processSource.meta.undone, undefined);
  assert.equal(processProduct.meta.undone, undefined);
});

test("экспортные PNG и PDF собираются только системным шрифтом, без Bit Cell", async () => {
  const app = await readFile(new URL("../js/app.js", import.meta.url), "utf8");
  assert.equal(app.includes("EXPORT_PIXEL"), false);
  assert.equal(app.includes("ensureExportFonts"), false);
  const start = app.indexOf("// ---------- Export helpers: CSV, canvas and PDF ----------");
  const end = app.indexOf("function renderRecipesView(", start);
  assert.ok(start > 0 && end > start);
  const exportCode = app.slice(start, end);
  assert.equal(exportCode.includes('"Bit Cell"'), false);
  assert.equal(exportCode.includes("createInventoryPlan"), true);
  assert.equal(exportCode.includes("buildPdfBlob"), true);
});

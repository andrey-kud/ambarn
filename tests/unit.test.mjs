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

test("состояние v5: светлая тема, редактируемые справочники, иконки и цвета по умолчанию", () => {
  const state = S.defaultState();
  assert.equal(state.version, 5);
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
  assert.equal(added.icon, "apple");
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
  assert.equal(state.version, 5);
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
  assert.equal(state.meta.uiVersion, 5);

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
  assert.equal(migratedV2.version, 5);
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
  assert.equal(migratedV3.version, 5);
  assert.equal(migratedV3.settings.theme, "dark");
  assert.equal(migratedV3.directories.product[0].color, state.directories.product[0].color);
  assert.equal(migratedV3.directories.ingredient.some((entry) => entry.name === "Алыча"), true);
  assert.deepEqual(migratedV3.items[0].ingredientIds, []);
});

test("резервная копия v5 сохраняет справочники, стили и данные", () => {
  const state = S.createDemoState();
  S.addDirectoryEntry(state, "storage", "Теплица");
  const custom = S.addDirectoryEntry(state, "product", "Персиковый бренди");
  S.updateDirectoryEntryStyle(state, "product", custom.id, { icon: "star", color: "#1e88e5" });
  const backup = S.makeBackup(state);
  assert.equal(backup.version, 5);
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
  assert.equal(legacyBackup.version, 5);
});

test("демо-набор показывает напитки, сырьё, диаграммы и выдержку", () => {
  const state = S.createDemoState();
  assert.equal(state.settings.theme, "light");
  assert.equal(state.version, 5);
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

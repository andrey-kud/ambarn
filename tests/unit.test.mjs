import test from "node:test";
import assert from "node:assert/strict";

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

test("состояние v2: светлая тема и редактируемые справочники по умолчанию", () => {
  const state = S.defaultState();
  assert.equal(state.version, 2);
  assert.equal(state.settings.theme, "light");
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
  assert.ok(added.id && added.color);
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
  assert.throws(() => S.deleteDirectoryEntry(state, "raw", rawAdded.id), /используется в позициях/);
  assert.throws(() => S.deleteDirectoryEntry(state, "storage", "loc_bath"), /используется в позициях/);
  assert.equal(S.deleteDirectoryEntry(state, "product", added.id), true);

  const tiny = S.defaultState();
  tiny.directories.storage = [tiny.directories.storage[0]];
  assert.throws(() => S.deleteDirectoryEntry(tiny, "storage", tiny.directories.storage[0].id), /хотя бы один/);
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
    locationId: "loc_cellar",
    notes: "Бочка"
  });
  // Вместо пустого названия подставляется вид продукта.
  assert.equal(brandy.name, "Бренди");
  assert.equal(brandy.kind, "product");
  assert.equal(brandy.unit, "л");
  assert.equal(brandy.qty, 1.5);
  assert.equal(brandy.abv, 44);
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
    abv: 44,
    locationId: ""
  });
  assert.equal(sugar.abv, null);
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
  const entry = S.createAging(state, { name: "Настойка", startDate: "2026-12-01", durationDays: 30, itemId: item.id, notes: "" });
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
  const updated = S.updateAging(state, entry.id, { name: "Настойка вишни", startDate: "2026-12-02", durationDays: 10, itemId: "", notes: "x" });
  assert.equal(updated.name, "Настойка вишни");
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
  assert.equal(state.version, 2);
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
  assert.equal(state.meta.uiVersion, 2);

  const v2Dark = S.normalizeState({ ...state, settings: { theme: "dark" } });
  assert.equal(v2Dark.settings.theme, "dark", "явная тёмная тема в v2 сохраняется");
});

test("резервная копия v2 сохраняет справочники и данные", () => {
  const state = S.createDemoState();
  S.addDirectoryEntry(state, "storage", "Теплица");
  const custom = S.addDirectoryEntry(state, "product", "Персиковый бренди");
  const backup = S.makeBackup(state);
  const restored = S.parseBackup(JSON.stringify(backup));
  assert.equal(restored.items.length, state.items.length);
  assert.equal(restored.directories.storage.some((entry) => entry.name === "Теплица"), true);
  assert.equal(restored.directories.product.some((entry) => entry.id === custom.id), true);
  assert.ok(restored.operations.length >= 5);
  assert.throws(() => S.parseBackup("not json"), /не корректный JSON/);
  assert.throws(() => S.parseBackup('{"hello":"world"}'), /не резервная копия/);
  const legacyBackup = S.parseBackup(JSON.stringify({ format: "ambarn-backup", version: 1, data: { items: [], operations: [], recipes: [], aging: [] } }));
  assert.equal(legacyBackup.version, 2);
});

test("демо-набор показывает напитки, сырьё, диаграммы и выдержку", () => {
  const state = S.createDemoState();
  assert.equal(state.settings.theme, "light");
  assert.equal(state.items.filter((item) => item.kind === "product").length, 6);
  assert.equal(state.items.filter((item) => item.kind === "raw").length, 4);
  assert.equal(state.recipes.length, 2);
  assert.equal(state.aging.length, 3);
  const productAgg = S.aggregateItems(state.items.filter((item) => item.kind === "product"));
  approx(productAgg.volumeL, 3.2 + 5.5 + 1.75 + 18 + 1.5 + 6);
  assert.ok(productAgg.absoluteL > 8);
  const rawAgg = S.aggregateItems(state.items.filter((item) => item.kind === "raw"));
  approx(rawAgg.massKg, 9 + 0.12 + 10, 1e-6);
  assert.equal(rawAgg.pieces, 24);
  assert.equal(state.aging.some((entry) => S.agingInfo(entry).status === "ready"), true);
  assert.equal(state.aging.some((entry) => S.agingInfo(entry).status === "waiting"), true);
  assert.ok(state.items.some((item) => item.locationId === "loc_cellar"));
});

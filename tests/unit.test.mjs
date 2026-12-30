import test from "node:test";
import assert from "node:assert/strict";

import * as C from "../js/calc.js";
import * as S from "../js/store.js";

const approx = (actual, expected, epsilon = 1e-6) => {
  assert.ok(Math.abs(actual - expected) <= epsilon, `${actual} ≉ ${expected}`);
};

test("сахарная брага: теоретический и практический выход", () => {
  const result = C.sugarMash({ sugarKg: 5, waterL: 20, yeastG: 100, lossPct: 15 });
  approx(result.theoreticalAsL, 5 * 0.683);
  approx(result.practicalAsL, 5 * 0.683 * 0.85);
  approx(result.mashVolumeL, 20 + 5 * 0.63);
  approx(result.estimatedAbv, (5 * 0.683 * 0.85) / (20 + 5 * 0.63) * 100);
  approx(result.hydration, 4);
  approx(result.yield40L, (5 * 0.683 * 0.85) / 0.4);
  approx(result.yeastPerKgG, 20);
});

test("разбавление: 5 л 60% до 40%", () => {
  const result = C.dilute({ volumeL: 5, strengthPct: 60, targetPct: 40 });
  approx(result.targetVolumeL, 7.5);
  approx(result.waterToAddL, 2.5);
  approx(result.absoluteL, 3);
});

test("разбавление не повышает крепость и ловит неверные значения", () => {
  assert.throws(() => C.dilute({ volumeL: 5, strengthPct: 40, targetPct: 60 }), /ниже исходной/);
  assert.throws(() => C.dilute({ volumeL: 0, strengthPct: 40, targetPct: 30 }), /больше нуля/);
  assert.throws(() => C.dilute({ volumeL: 5, strengthPct: 40, targetPct: 120 }), /не более 100%/);
});

test("купаж: результат по двум объёмам", () => {
  const result = C.mixTwo({ volume1L: 5, strength1Pct: 60, volume2L: 2, strength2Pct: 40 });
  approx(result.totalVolumeL, 7);
  approx(result.absoluteL, 3.8);
  approx(result.resultStrengthPct, (3.8 / 7) * 100);
});

test("купаж: сколько воды нужно добрать до 40%", () => {
  const result = C.addToReach({ volume1L: 5, strength1Pct: 60, strength2Pct: 0, targetPct: 40 });
  approx(result.volume2L, 2.5);
  approx(result.totalVolumeL, 7.5);
  approx(result.absoluteL, 3);
  assert.throws(
    () => C.addToReach({ volume1L: 5, strength1Pct: 60, strength2Pct: 0, targetPct: 70 }),
    /между крепостью/
  );
  assert.throws(
    () => C.addToReach({ volume1L: 5, strength1Pct: 60, strength2Pct: 40, targetPct: 40 }),
    /совпадает/
  );
});

test("абсолютный спирт", () => {
  const result = C.absoluteAlcohol({ volumeL: 5, strengthPct: 60 });
  approx(result.absoluteL, 3);
  approx(result.pureAlcoholMassKg, 3 * 0.789);
});

test("дробная перегонка: доли от абсолютного спирта", () => {
  const result = C.fractionCut({ volumeL: 10, strengthPct: 60, headsPct: 8, tailsPct: 20 });
  approx(result.totalAsL, 6);
  approx(result.headsAsL, 0.48);
  approx(result.tailsAsL, 1.2);
  approx(result.bodyAsL, 4.32);
  approx(result.headsEqL, 0.8);
  approx(result.bodyEqL, 7.2);
  approx(result.tailsEqL, 2);
  assert.throws(
    () => C.fractionCut({ volumeL: 10, strengthPct: 60, headsPct: 80, tailsPct: 30 }),
    /не может превышать 100%/
  );
});

test("выход после перегонки", () => {
  const result = C.yieldAfter({ volumeL: 10, strengthPct: 48, targetPct: 40, lossPct: 10 });
  approx(result.inputAsL, 4.8);
  approx(result.retainedAsL, 4.32);
  approx(result.lostAsL, 0.48);
  approx(result.productL, 10.8);
  assert.throws(
    () => C.yieldAfter({ volumeL: 10, strengthPct: 48, targetPct: 40, lossPct: 100 }),
    /не включая 100%/
  );
});

test("позиция: создание, приход, расход, списание и низкий остаток", () => {
  const state = S.defaultState();
  const sugar = S.createItem(state, {
    name: "Сахар",
    category: "sugar",
    unit: "кг",
    qty: 10,
    minQty: 3,
    notes: ""
  });
  assert.equal(state.items.length, 1);
  assert.equal(state.operations.length, 1);
  assert.equal(state.operations[0].type, "in");
  assert.equal(sugar.qty, 10);

  S.applyOperation(state, sugar.id, "out", 6, "Брага");
  assert.equal(sugar.qty, 4);
  assert.equal(state.operations[0].delta, -6);
  assert.equal(state.operations[0].after, 4);
  assert.equal(S.isLowStock(sugar), false);

  S.applyOperation(state, sugar.id, "loss", 1.5, "Просыпали");
  assert.equal(sugar.qty, 2.5);
  assert.equal(S.isLowStock(sugar), true);
  assert.equal(state.operations[0].type, "loss");
  assert.throws(() => S.applyOperation(state, sugar.id, "out", 100, "Слишком много"), /Недостаточно остатка/);
  assert.equal(sugar.qty, 2.5);
});

test("спиртовая позиция требует крепость; редактирование количества пишет корректировку", () => {
  const state = S.defaultState();
  assert.throws(
    () => S.createItem(state, { name: "Сырец", category: "raw_spirit", unit: "л", qty: 5 }),
    /укажите крепость/
  );
  const item = S.createItem(state, { name: "Сырец", category: "raw_spirit", unit: "л", qty: 5, abv: 48 });
  assert.equal(S.itemAbsoluteAlcohol(item), 2.4);
  S.updateItem(state, item.id, { name: "Сырец", category: "raw_spirit", unit: "л", qty: 4, abv: 50, minQty: "", notes: "" });
  assert.equal(item.qty, 4);
  assert.equal(item.abv, 50);
  assert.equal(state.operations[0].type, "adjust");
  assert.equal(state.operations[0].delta, -1);
});

test("перегонка: списывает исходник, производит продукт и считает потери", () => {
  const state = S.defaultState();
  const source = S.createItem(state, { name: "Сырец", category: "raw_spirit", unit: "л", qty: 10, abv: 50 });
  const result = S.processItem(state, source.id, {
    amount: 10,
    productName: "Дистиллят",
    productCategory: "distillate",
    productQty: 6,
    productAbv: 70,
    note: "Вторая перегонка"
  });
  // 10 L × 50% = 5 L АС; продукт 6 L × 70% = 4.2 L АС; потери 0.8 L АС.
  approx(result.lossAs, 0.8);
  assert.equal(source.qty, 0);
  assert.equal(result.product.qty, 6);
  assert.equal(result.product.abv, 70);
  assert.equal(state.operations.filter((operation) => operation.type === "process").length, 2);
});

test("перегонка накапливает одинаковый продукт и запрещает больше спирта, чем есть", () => {
  const state = S.defaultState();
  const source = S.createItem(state, { name: "Сырец", category: "raw_spirit", unit: "л", qty: 20, abv: 50 });
  S.processItem(state, source.id, {
    amount: 10,
    productName: "Дистиллят",
    productCategory: "distillate",
    productQty: 5,
    productAbv: 70,
    note: ""
  });
  const second = S.processItem(state, source.id, {
    amount: 5,
    productName: "Дистиллят",
    productCategory: "distillate",
    productQty: 2.5,
    productAbv: 70,
    note: ""
  });
  assert.equal(second.product.qty, 7.5);
  assert.equal(second.product.id, state.items.find((item) => item.name === "Дистиллят").id);
  assert.throws(
    () =>
      S.processItem(state, source.id, {
        amount: 1,
        productName: "Дистиллят",
        productCategory: "distillate",
        productQty: 2,
        productAbv: 70,
        note: ""
      }),
    /больше исходного/
  );
});

test("перемещение меняет категорию и сохраняет крепость", () => {
  const state = S.defaultState();
  const source = S.createItem(state, { name: "Сырец", category: "raw_spirit", unit: "л", qty: 10, abv: 48 });
  const { source: updated, moved } = S.transferItem(state, source.id, {
    amount: 4,
    targetCategory: "distillate",
    name: "Дистиллят после перегонки",
    note: ""
  });
  assert.equal(updated.qty, 6);
  assert.equal(moved.qty, 4);
  assert.equal(moved.abv, 48);
  assert.equal(moved.category, "distillate");
  assert.equal(state.operations[0].type, "transfer");
  assert.equal(state.operations[0].meta.toName, "Дистиллят после перегонки");
  assert.throws(
    () => S.transferItem(state, source.id, { amount: 1, targetCategory: "sugar" }),
    /не использует единицу/
  );
});

test("рецепты: пересчёт ингредиентов, создание и обновление", () => {
  const state = S.defaultState();
  const recipe = S.createRecipe(state, {
    name: "Брага",
    kind: "mash",
    outputL: 25,
    ingredients: [
      { name: "Сахар", qty: 5, unit: "кг" },
      { name: "Вода", qty: 20, unit: "л" }
    ],
    steps: "Смешать",
    notes: ""
  });
  assert.equal(recipe.outputL, 25);
  assert.equal(recipe.ingredients.length, 2);
  S.updateRecipe(state, recipe.id, { ...recipe, outputL: 50 });
  assert.equal(state.recipes[0].outputL, 50);
  assert.throws(() => S.createRecipe(state, { name: "", kind: "mash" }), /название рецепта/);
});

test("выдержка: даты, готовность и статус", () => {
  const state = S.defaultState();
  const entry = S.createAging(state, {
    name: "Настойка",
    startDate: "2026-12-01",
    durationDays: 30,
    itemId: "",
    notes: ""
  });
  const waiting = S.agingInfo(entry, "2026-12-15");
  assert.equal(waiting.readyDate, "2026-12-31");
  assert.equal(waiting.daysLeft, 16);
  assert.equal(waiting.status, "waiting");
  approx(waiting.progress, 14 / 30, 1e-9);
  const ready = S.agingInfo(entry, "2026-12-31");
  assert.equal(ready.status, "ready");
  assert.equal(ready.daysLeft, 0);
  assert.equal(ready.progress, 1);
  const overdue = S.agingInfo(entry, "2027-01-02");
  assert.equal(overdue.daysLeft, -2);
  assert.equal(overdue.status, "ready");
  assert.equal(S.addDays("2026-02-27", 2), "2026-03-01");
  assert.equal(S.addDays("2024-02-28", 1), "2024-02-29");
  S.deleteAging(state, entry.id);
  assert.equal(state.aging.length, 0);
});

test("резервная копия: экспорт, импорт и защита от мусора", () => {
  const state = S.defaultState();
  S.createItem(state, { name: "Сахар", category: "sugar", unit: "кг", qty: 5 });
  const backup = S.makeBackup(state);
  const restored = S.parseBackup(JSON.stringify(backup));
  assert.equal(restored.items.length, 1);
  assert.equal(restored.items[0].name, "Сахар");
  assert.equal(restored.operations.length, 1);
  assert.throws(() => S.parseBackup("not json"), /не корректный JSON/);
  assert.throws(() => S.parseBackup("{}"), /не резервная копия/);
  assert.throws(() => S.parseBackup('{"hello":"world"}'), /не резервная копия/);
});

test("демо-набор содержит запасы, рецепты и три стадии выдержки", () => {
  const state = S.createDemoState();
  assert.ok(state.items.length >= 6);
  assert.ok(state.recipes.length >= 2);
  assert.equal(state.aging.length, 3);
  const statuses = state.aging.map((entry) => S.agingInfo(entry).status);
  assert.ok(statuses.includes("ready"));
  assert.ok(statuses.includes("waiting"));
  assert.ok(S.totalAbsoluteAlcohol(state.items) > 0);
  assert.equal(state.settings.theme, "dark");
});

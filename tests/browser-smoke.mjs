import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

import { connectToPage, sleep } from "./cdp.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const shots = path.join(root, "tests", "shots");
const downloads = path.join(root, "tests", "downloads");
await fs.rm(downloads, { recursive: true, force: true });
await fs.rm(shots, { recursive: true, force: true });
await fs.mkdir(downloads, { recursive: true });
await fs.mkdir(shots, { recursive: true });

const cdp = await connectToPage();
const { send, evaluate, waitFor } = cdp;

await send("Page.enable");
await send("Runtime.enable");
await send("Log.enable");
await send("DOM.enable");
await send("Network.enable");
await send("Emulation.setDeviceMetricsOverride", {
  width: 390,
  height: 844,
  deviceScaleFactor: 2,
  mobile: true
});
await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });

let downloadBehavior = "unknown";
try {
  await send("Page.setDownloadBehavior", { behavior: "allow", downloadPath: downloads });
  downloadBehavior = "Page.setDownloadBehavior";
} catch (error) {
  try {
    await send("Browser.setDownloadBehavior", { behavior: "allow", downloadPath: downloads });
    downloadBehavior = "Browser.setDownloadBehavior";
  } catch (secondError) {
    downloadBehavior = `not set: ${secondError.message}`;
  }
}
console.log("Download behavior:", downloadBehavior);

const log = (...args) => console.log(...args);
const screenshot = async (name) => {
  const { data } = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
  await fs.writeFile(path.join(shots, name), Buffer.from(data, "base64"));
};
const click = (selector) =>
  evaluate(
    `(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el) throw new Error("Нет элемента: " + ${JSON.stringify(selector)}); el.click(); return true; })()`,
    { userGesture: true }
  );
const setValue = (selector, value) =>
  evaluate(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) throw new Error("Нет поля: " + ${JSON.stringify(selector)});
    const proto = el instanceof HTMLSelectElement ? HTMLSelectElement.prototype : el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    setter.call(el, ${JSON.stringify(String(value))});
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  })()`);
const submit = (formSelector) =>
  evaluate(
    `(() => { const form = document.querySelector(${JSON.stringify(formSelector)}); if (!form) throw new Error("Нет формы"); form.querySelector('button[type="submit"]').click(); return true; })()`
  );
const stored = () => evaluate("JSON.parse(localStorage.getItem('ambarn.v1') || 'null')");
const textOf = (selector) =>
  evaluate(`document.querySelector(${JSON.stringify(selector)})?.textContent?.replace(/\\s+/g, " ").trim() || ""`);
const waitClosed = () => waitFor("!document.querySelector('.modal-overlay')");
const clickItem = (name) =>
  evaluate(
    `(() => { const card = [...document.querySelectorAll('.item-card')].find((el) => el.querySelector('.item-name')?.textContent.trim() === ${JSON.stringify(name)}); if (!card) throw new Error("Нет позиции: " + ${JSON.stringify(name)}); card.click(); return true; })()`,
    { userGesture: true }
  );
const openItem = async (name) => {
  await clickItem(name);
  await waitFor(
    `document.querySelector('.modal-overlay.is-open .sheet-title')?.textContent.trim() === ${JSON.stringify(name)}`
  );
};
const filesInDownloads = async (prefix) => {
  const entries = await fs.readdir(downloads, { withFileTypes: true });
  return entries.filter((entry) => entry.isFile() && entry.name.startsWith(prefix) && !entry.name.endsWith(".crdownload")).map((entry) => entry.name);
};
const waitForDownload = async (prefix, timeout = 6000) => {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    const files = await filesInDownloads(prefix);
    if (files.length) return path.join(downloads, files[0]);
    await sleep(100);
  }
  throw new Error(`Не дождались файла ${prefix} в ${downloads}`);
};
const setFileInput = async (selector, filePath) => {
  const document = await send("DOM.getDocument", { depth: -1, pierce: true });
  const match = await send("DOM.querySelector", { nodeId: document.root.nodeId, selector });
  if (!match.nodeId) throw new Error(`Не найден input для файла: ${selector}`);
  await send("DOM.setFileInputFiles", { files: [filePath], nodeId: match.nodeId });
};
const switchTab = async (tab) => {
  await click(`#tabbar [data-tab="${tab}"]`);
  await sleep(120);
};
const prepareScreenshot = async (name) => {
  await evaluate("window.scrollTo(0, 0)");
  const body = await evaluate("(() => { const el = document.querySelector('.modal-overlay.is-open .sheet-body'); if (el) { el.scrollTop = 0; } return true; })()");
  await sleep(120);
  await screenshot(name);
};
const reloadAndWait = async (ignoreCache = false) => {
  const loaded = new Promise((resolve) => cdp.on("Page.loadEventFired", resolve));
  await send("Page.reload", { ignoreCache });
  await loaded;
  await sleep(180);
};

await send("Page.navigate", { url: "http://127.0.0.1:8765/" });
await waitFor("document.querySelector('#view') && document.querySelector('.hero-value')", 8000);
await evaluate(`(async () => {
  localStorage.clear();
  for (const registration of await navigator.serviceWorker.getRegistrations()) await registration.unregister();
  for (const key of await caches.keys()) await caches.delete(key);
  return true;
})()`);
await reloadAndWait(true);
await waitFor("document.querySelector('#view') && document.querySelector('.empty')", 8000);
await sleep(400);

assert.equal(await evaluate("document.title"), "Амбар — учёт запасов");
log("1. Empty state loaded");
await prepareScreenshot("01-empty.png");
const swStatus = await evaluate(
  `(async () => { if (!("serviceWorker" in navigator)) return "unsupported"; const reg = await navigator.serviceWorker.ready; return { scope: reg.scope, active: !!reg.active, controller: !!navigator.serviceWorker.controller }; })()`
);
log("Service worker:", JSON.stringify(swStatus));

// ---------- Inventory: create, detail, operations, process ----------

await click('[data-action="add-item"]');
await waitFor("document.querySelector('#item-form') && document.querySelector('.modal-overlay.is-open')");
await setValue('#item-form [name="name"]', "Сахар");
await setValue('#item-form [name="qty"]', "10");
await setValue('#item-form [name="minQty"]', "3");
await setValue('#item-form [name="notes"]', "Тестовая партия");
await prepareScreenshot("02-item-form.png");
await submit("#item-form");
await waitClosed();
await waitFor("document.querySelectorAll('.item-card').length === 1");
let state = await stored();
assert.equal(state.items.length, 1);
assert.equal(state.items[0].qty, 10);
assert.equal(state.operations[0].type, "in");
log("2. Sugar item created");

await click('[data-action="add-item"]');
await waitFor("document.querySelector('#item-form')");
await setValue('#item-form [name="name"]', "Спирт-сырец");
await setValue('#item-form [name="category"]', "raw_spirit");
assert.equal(await evaluate("document.querySelector('#item-form [name=\"unit\"]').value"), "л");
assert.equal(await evaluate("!document.querySelector('#abv-field').classList.contains('is-hidden')"), true);
await setValue('#item-form [name="qty"]', "8");
await setValue('#item-form [name="abv"]', "50");
await submit("#item-form");
await waitClosed();
await waitFor("document.querySelectorAll('.item-card').length === 2");
state = await stored();
const rawCreated = state.items.find((item) => item.name === "Спирт-сырец");
assert.equal(rawCreated.abv, 50);
assert.equal(await textOf(".hero-value span"), "4");
log("3. Spirit item created; hero AS =", await textOf(".hero-value span"));

await openItem("Спирт-сырец");
await prepareScreenshot("04-item-detail.png");
await click('[data-action="item-op"][data-op="out"]');
await waitFor("document.querySelector('#operation-form')");
await setValue('#operation-form [name="amount"]', "3");
await setValue('#operation-form [name="note"]', "Перелив на хранение");
await submit("#operation-form");
await waitClosed();
await sleep(220);
state = await stored();
assert.equal(state.items.find((item) => item.name === "Спирт-сырец").qty, 5);
assert.equal(state.operations[0].type, "out");
assert.equal(state.operations[0].delta, -3);
log("4. Expense operation recorded");

await openItem("Спирт-сырец");
await click('[data-action="process-item"]');
await waitFor("document.querySelector('#process-form')");
await setValue('#process-form [name="amount"]', "5");
await setValue('#process-form [name="productName"]', "Дистиллят");
await setValue('#process-form [name="productQty"]', "2.5");
await setValue('#process-form [name="productAbv"]', "70");
await setValue('#process-form [name="note"]', "Вторая перегонка");
await prepareScreenshot("05-process-form.png");
await submit("#process-form");
await waitClosed();
await sleep(250);
state = await stored();
const rawAfter = state.items.find((item) => item.name === "Спирт-сырец");
const distillate = state.items.find((item) => item.name === "Дистиллят");
assert.equal(rawAfter.qty, 0);
assert.equal(distillate.qty, 2.5);
assert.equal(distillate.abv, 70);
assert.equal(state.operations.filter((op) => op.type === "process").length, 2);
assert.equal(await textOf(".hero-value span"), "1,75");
log("5. Distillation recorded; distillate 2.5 L 70%, AS =", await textOf(".hero-value span"));

await openItem("Сахар");
await click('[data-action="item-op"][data-op="out"]');
await waitFor("document.querySelector('#operation-form')");
await setValue('#operation-form [name="amount"]', "8");
await setValue('#operation-form [name="note"]', "Закладка браги");
await submit("#operation-form");
await waitClosed();
await sleep(220);
state = await stored();
assert.equal(state.items.find((item) => item.name === "Сахар").qty, 2);
assert.equal(await evaluate("document.querySelectorAll('.item-card.is-low').length"), 1);
assert.equal(await textOf(".hero-stat.is-warn strong"), "1");
log("6. Low-stock warning works");

await setValue("#inventory-search", "дист");
await sleep(120);
assert.equal(await evaluate("document.querySelectorAll('#inventory-results .item-card').length"), 1);
assert.equal(await textOf("#inventory-results .item-name"), "Дистиллят");
await setValue("#inventory-search", "");
await click('[data-action="filter-category"][data-category="sugar"]');
await sleep(120);
assert.equal(await evaluate("document.querySelectorAll('#inventory-results .item-card').length"), 1);
assert.equal(await textOf("#inventory-results .item-name"), "Сахар");
await click('[data-action="filter-category"][data-category="all"]');
await sleep(120);
assert.equal(await evaluate("document.querySelectorAll('#inventory-results .item-card').length"), 3);
log("7. Search and category filter work");
await sleep(2600);
await prepareScreenshot("03-inventory-built.png");

// ---------- Journal ----------

await switchTab("journal");
await waitFor("document.querySelectorAll('.journal-card').length >= 6");
const journalCount = await evaluate("document.querySelectorAll('.journal-card').length");
log("8. Journal entries:", journalCount);
await prepareScreenshot("06-journal.png");
assert.ok((await textOf(".journal-card")).includes("process") === false);
await click('[data-action="filter-journal"][data-filter="process"]');
await sleep(120);
assert.equal(await evaluate("document.querySelectorAll('.journal-card').length"), 2);
assert.equal(await evaluate("document.querySelectorAll('.journal-card:not(.type-process)').length"), 0);
await click('[data-action="filter-journal"][data-filter="all"]');
await sleep(120);
log("9. Journal filter works");

// ---------- Calculators ----------

await switchTab("calc");
await waitFor("document.querySelectorAll('.calc-card').length === 6");
assert.equal(await evaluate("document.querySelectorAll('.calc-card').length"), 6);
await click('[data-action="open-calc"][data-calc="dilute"]');
await waitFor("document.querySelector('#calc-form')");
await setValue('#calc-form [name="volumeL"]', "5");
await setValue('#calc-form [name="strengthPct"]', "60");
await setValue('#calc-form [name="targetPct"]', "40");
await sleep(120);
assert.equal(await textOf("#calc-result .result-main strong"), "2,5");
assert.ok((await textOf("#calc-result")).includes("7,5 л"));
await prepareScreenshot("07-calculator-dilute.png");
await click(".modal-overlay:last-child .sheet-close");
await waitClosed();

await click('[data-action="open-calc"][data-calc="sugar"]');
await waitFor("document.querySelector('#calc-form')");
await setValue('#calc-form [name="sugarKg"]', "5");
await setValue('#calc-form [name="waterL"]', "20");
await sleep(120);
assert.equal(await textOf("#calc-result .result-main strong"), "2,9");
assert.ok((await textOf("#calc-result")).includes("23,2 л"));
await click(".modal-overlay:last-child .sheet-close");
await waitClosed();

await click('[data-action="open-calc"][data-calc="blend"]');
await waitFor("document.querySelector('#calc-form')");
await setValue('#calc-form [name="volume1L"]', "5");
await setValue('#calc-form [name="strength1Pct"]', "60");
await setValue('#calc-form [name="volume2L"]', "2");
await setValue('#calc-form [name="strength2Pct"]', "40");
await sleep(120);
assert.equal(await textOf("#calc-result .result-main strong"), "54,3");
await click('[data-calc-mode="reach"]');
await waitFor("document.querySelector('#calc-fields-wrap input[name=\"targetPct\"]')");
assert.equal(await evaluate("document.querySelector('#calc-form [name=\"strength2Pct\"]').value"), "0");
assert.equal(await evaluate("document.querySelector('#calc-form [name=\"targetPct\"]').value"), "40");
assert.equal(await evaluate("document.querySelector('#calc-form [name=\"volume1L\"]').value"), "5");
await setValue('#calc-form [name="targetPct"]', "50");
await sleep(120);
assert.equal(await textOf("#calc-result .result-main strong"), "1");
log("10. Calculators: dilution, sugar wash and blend modes work");
await click(".modal-overlay:last-child .sheet-close");
await waitClosed();

await click('[data-action="open-calc"][data-calc="dilute"]');
await waitFor("document.querySelector('#calc-form')");
await setValue('#calc-form [name="volumeL"]', "5");
await setValue('#calc-form [name="strengthPct"]', "40");
await setValue('#calc-form [name="targetPct"]', "60");
await sleep(100);
assert.equal(await evaluate("document.querySelector('#calc-result').classList.contains('is-error')"), true);
await click(".modal-overlay:last-child .sheet-close");
await waitClosed();

// ---------- Recipes ----------

await switchTab("recipes");
await waitFor("document.querySelector('[data-action=\"add-recipe\"]')");
await click('[data-action="add-recipe"]');
await waitFor("document.querySelector('#recipe-form')");
await setValue('#recipe-form [name="name"]', "Сахарная брага тест");
await setValue('#recipe-form [name="outputL"]', "25");
await setValue('#ingredients-editor .ingredient-edit-row:nth-child(1) input[name="ingredientName"]', "Сахар");
await setValue('#ingredients-editor .ingredient-edit-row:nth-child(1) input[name="ingredientQty"]', "5");
await setValue('#ingredients-editor .ingredient-edit-row:nth-child(1) select[name="ingredientUnit"]', "кг");
await click("#add-ingredient");
await waitFor("document.querySelectorAll('#ingredients-editor .ingredient-edit-row').length === 2");
await setValue('#ingredients-editor .ingredient-edit-row:nth-child(2) input[name="ingredientName"]', "Вода");
await setValue('#ingredients-editor .ingredient-edit-row:nth-child(2) input[name="ingredientQty"]', "20");
await setValue('#ingredients-editor .ingredient-edit-row:nth-child(2) select[name="ingredientUnit"]', "л");
await setValue('#recipe-form [name="steps"]', "1. Растворить сахар.\n2. Внести дрожжи.");
await submit("#recipe-form");
await waitClosed();
await sleep(250);
state = await stored();
assert.equal(state.recipes.length, 1);
assert.equal(state.recipes[0].ingredients.length, 2);
assert.equal(await evaluate("document.querySelectorAll('.recipe-card').length"), 1);
await sleep(2400);
await prepareScreenshot("08-recipes.png");

await click('[data-action="open-recipe"]');
await waitFor("document.querySelector('.modal-overlay.is-open .sheet-title')?.textContent.includes('Сахарная брага тест')");
assert.equal(await evaluate("document.querySelector('#recipe-scale').value"), "25");
await setValue("#recipe-scale", "50");
await sleep(120);
const ingredientsText = await textOf("#recipe-ingredients-detail");
assert.ok(ingredientsText.includes("10 кг"), ingredientsText);
assert.ok(ingredientsText.includes("40 л"), ingredientsText);
await prepareScreenshot("09-recipe-detail.png");
await click('[data-action="recipe-to-aging"]');
await waitFor("document.querySelector('#aging-form')");
assert.equal(await evaluate("document.querySelector('#aging-form [name=\"name\"]').value"), "Сахарная брага тест");
await click(".modal-overlay:last-child .sheet-close");
await waitClosed();
log("11. Recipes: creation, scaling and transfer to aging work");

// ---------- Aging ----------

await switchTab("aging");
await waitFor("document.querySelector('[data-action=\"add-aging\"]')");
await click('[data-action="add-aging"]');
await waitFor("document.querySelector('#aging-form')");
await setValue('#aging-form [name="name"]', "Настойка тест");
await setValue('#aging-form [name="durationDays"]', "0");
await submit("#aging-form");
await waitFor("document.querySelector('#aging-error.is-visible')");
assert.ok((await textOf("#aging-error")).includes("не меньше одного дня"));
await setValue('#aging-form [name="durationDays"]', "10");
await evaluate(`(() => {
  const select = document.querySelector('#aging-form [name="itemId"]');
  const option = [...select.options].find((candidate) => candidate.textContent.startsWith("Дистиллят"));
  if (!option) throw new Error("Нет опции Дистиллят");
  select.value = option.value;
  select.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
})()`);
await setValue('#aging-form [name="notes"]', "Проверить на 7-й день");
await submit("#aging-form");
await waitClosed();
await sleep(260);
state = await stored();
assert.equal(state.aging.length, 1);
assert.equal(state.aging[0].durationDays, 10);
assert.ok(state.aging[0].itemId);
await waitFor("document.querySelectorAll('.aging-card').length === 1");
assert.ok((await textOf(".aging-card")).includes("Осталось 10"));
await sleep(2400);
await prepareScreenshot("10-aging.png");

await click('[data-action="open-aging"]');
await waitFor("document.querySelector('.modal-overlay.is-open .sheet-title')?.textContent.trim() === 'Настойка тест'");
await prepareScreenshot("11-aging-detail.png");
await click('[data-action="aging-ics"]');
const icsPath = await waitForDownload("ambarn-vyderzhka-");
const icsContent = await fs.readFile(icsPath, "utf8");
assert.ok(icsContent.includes("BEGIN:VCALENDAR"));
assert.ok(icsContent.includes("SUMMARY:Амбар: Настойка тест — проверить готовность"));
assert.ok(icsContent.includes("BEGIN:VALARM"));
assert.ok(icsContent.includes("TRIGGER:-PT15M"));
log("12. Aging works; ICS saved:", path.basename(icsPath));
await click(".modal-overlay:last-child .sheet-close");
await waitClosed();

// ---------- Settings, theme, backup, import, demo ----------

await click("#settings-btn");
await waitFor("document.querySelector('#settings-modal')");
await prepareScreenshot("12-settings.png");
await click('[data-action="set-theme"][data-theme="light"]');
await waitFor("document.documentElement.dataset.theme === 'light'");
assert.equal(await evaluate("document.querySelector('[data-action=\"set-theme\"][data-theme=\"light\"]').classList.contains('is-active')"), true);
await sleep(150);
await prepareScreenshot("13-settings-light.png");
await click(".modal-overlay:last-child .sheet-close");
await waitClosed();
await sleep(150);
await prepareScreenshot("14-inventory-light.png");
await click("#theme-toggle");
await waitFor("document.documentElement.dataset.theme === 'dark'");
await sleep(120);
log("13. Theme switching works");

await click("#settings-btn");
await waitFor("document.querySelector('#settings-modal')");
await click('[data-action="export-backup"]');
const backupPath = await waitForDownload("ambarn-backup-");
const backupContent = JSON.parse(await fs.readFile(backupPath, "utf8"));
assert.equal(backupContent.format, "ambarn-backup");
assert.equal(backupContent.data.items.length, 3);
assert.equal(backupContent.data.recipes.length, 1);
assert.equal(backupContent.data.aging.length, 1);
assert.ok(backupContent.data.operations.length >= 6);
log("14. Backup exported:", path.basename(backupPath));

await click('[data-action="clear-all"]');
await waitFor("document.querySelector('[data-confirm=\"cancel\"]')");
await click('[data-confirm="cancel"]');
await waitClosed();
assert.equal((await stored()).items.length, 3);
await click("#settings-btn");
await waitFor("document.querySelector('#settings-modal')");
await click('[data-action="clear-all"]');
await waitFor("document.querySelector('[data-confirm=\"ok\"]')");
await click('[data-confirm="ok"]');
await waitClosed();
await sleep(220);
state = await stored();
assert.equal(state.items.length, 0);
assert.equal(state.operations.length, 0);
assert.equal(state.recipes.length, 0);
assert.equal(state.aging.length, 0);
assert.equal(state.settings.theme, "dark");
log("15. Clear-all with cancel and confirmation works");

await click("#settings-btn");
await waitFor("document.querySelector('#settings-modal')");
assert.ok(await evaluate("Boolean(document.querySelector('[data-action=\"load-demo\"]'))"));
await setFileInput("#import-file", backupPath);
await waitFor("JSON.parse(localStorage.getItem('ambarn.v1')).items.length === 3", 8000);
await waitClosed();
await sleep(220);
state = await stored();
assert.equal(state.recipes.length, 1);
assert.equal(state.aging.length, 1);
log("16. Backup import restored data");

await click("#settings-btn");
await waitFor("document.querySelector('#settings-modal')");
await click('[data-action="load-demo"]');
await waitFor("document.querySelector('[data-confirm=\"ok\"]')");
await click('[data-confirm="ok"]');
await waitClosed();
await sleep(500);
state = await stored();
assert.ok(state.items.length >= 6);
assert.ok(state.recipes.length >= 2);
assert.equal(state.aging.length, 3);
log("17. Demo data loaded:", state.items.length, "items,", state.recipes.length, "recipes,", state.aging.length, "aging entries");

// ---------- Rich screenshots with demo data ----------

await switchTab("inventory");
await waitFor("document.querySelectorAll('.item-card').length >= 6");
await sleep(3100);
await prepareScreenshot("15-inventory-demo.png");
await switchTab("journal");
await sleep(200);
await prepareScreenshot("16-journal-demo.png");
await switchTab("calc");
await sleep(200);
await prepareScreenshot("17-calculators.png");
await switchTab("recipes");
await sleep(200);
await prepareScreenshot("18-recipes-demo.png");
await switchTab("aging");
await waitFor("document.querySelectorAll('.aging-card').length === 3");
await sleep(200);
await prepareScreenshot("19-aging-demo.png");
await switchTab("inventory");
await openItem("Спирт-сырец");
await prepareScreenshot("20-item-detail-demo.png");
await click(".modal-overlay:last-child .sheet-close");
await waitClosed();

// ---------- Offline check ----------

const controller = await evaluate(
  `(async () => { await navigator.serviceWorker.ready; return !!navigator.serviceWorker.controller; })()`
);
if (!controller) {
  await reloadAndWait(false);
  await waitFor("document.querySelector('.hero-value')", 8000);
  await sleep(250);
}
const controllerNow = await evaluate("!!navigator.serviceWorker.controller");
log("18. Service worker controller after reload:", controllerNow);
assert.equal(controllerNow, true);

await send("Network.emulateNetworkConditions", {
  offline: true,
  latency: 0,
  downloadThroughput: 0,
  uploadThroughput: 0
});
await reloadAndWait(false);
await waitFor("document.querySelector('.hero-value') && document.querySelectorAll('.item-card').length >= 6", 8000);
await sleep(400);
assert.equal(await evaluate("navigator.onLine"), false);
assert.ok((await textOf(".hero-value span")).length > 0);
assert.equal(await evaluate("JSON.parse(localStorage.getItem('ambarn.v1')).items.length >= 6"), true);
await prepareScreenshot("21-offline.png");
log("19. Offline reload works: items =", await evaluate("document.querySelectorAll('.item-card').length"));

await send("Network.emulateNetworkConditions", {
  offline: false,
  latency: 0,
  downloadThroughput: -1,
  uploadThroughput: -1
});
await reloadAndWait(false);
await waitFor("document.querySelector('.hero-value')", 8000);
await sleep(200);

const exceptions = cdp.events.exceptions;
const consoleErrors = cdp.events.console.filter((entry) => entry.type === "error");
const logErrors = cdp.events.log.filter((entry) => entry.entry?.level === "error");
log("Runtime exceptions:", exceptions.length);
for (const entry of exceptions) log(entry.exceptionDetails?.exception?.description || JSON.stringify(entry));
log("Console errors:", consoleErrors.length);
for (const entry of consoleErrors) log(JSON.stringify(entry.args?.map((arg) => arg.value || arg.description)));
log("Log errors:", logErrors.length);
for (const entry of logErrors) log(entry.entry?.text);
assert.equal(exceptions.length, 0, "Unexpected runtime exceptions");

log("ALL BROWSER CHECKS PASSED");
cdp.close();

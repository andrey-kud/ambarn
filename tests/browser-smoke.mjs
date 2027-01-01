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
await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
try {
  await send("Page.setDownloadBehavior", { behavior: "allow", downloadPath: downloads });
} catch {
  await send("Browser.setDownloadBehavior", { behavior: "allow", downloadPath: downloads });
}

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
const switchTab = async (tab) => {
  await click(`#tabbar [data-tab="${tab}"]`);
  await sleep(160);
};
const reloadAndWait = async (ignoreCache = false) => {
  const loaded = new Promise((resolve) => cdp.on("Page.loadEventFired", resolve));
  await send("Page.reload", { ignoreCache });
  await loaded;
  await sleep(180);
};
const prepareScreenshot = async (name) => {
  await evaluate("window.scrollTo(0, 0)");
  await evaluate("(() => { const el = document.querySelector('.modal-overlay.is-open .sheet-body'); if (el) el.scrollTop = 0; return true; })()");
  await sleep(150);
  await screenshot(name);
};
const clickByText = async (selector, text) => {
  const clicked = await evaluate(
    `(() => { const el = [...document.querySelectorAll(${JSON.stringify(selector)})].find((node) => node.textContent.replace(/\\s+/g, " ").trim().includes(${JSON.stringify(text)})); if (!el) return false; el.click(); return true; })()`,
    { userGesture: true }
  );
  assert.equal(clicked, true, `Не найден элемент ${selector} с текстом «${text}»`);
};
const isDisabled = (selector) => evaluate(`document.querySelector(${JSON.stringify(selector)})?.disabled === true`);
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
  throw new Error(`Не дождались файла ${prefix}`);
};
const setFileInput = async (selector, filePath) => {
  const document = await send("DOM.getDocument", { depth: -1, pierce: true });
  const match = await send("DOM.querySelector", { nodeId: document.root.nodeId, selector });
  if (!match.nodeId) throw new Error(`Не найден input для файла: ${selector}`);
  await send("DOM.setFileInputFiles", { files: [filePath], nodeId: match.nodeId });
};
const clickItemMenu = async (name) => {
  const ok = await evaluate(
    `(() => { const row = [...document.querySelectorAll('.swipe-item')].find((node) => node.querySelector('.item-name')?.textContent.trim() === ${JSON.stringify(name)}); if (!row) return false; row.querySelector('.item-menu-btn').click(); return true; })()`,
    { userGesture: true }
  );
  assert.equal(ok, true, `Не найдена позиция «${name}»`);
  await waitFor("document.querySelector('.menu-list')");
};
const swipeItemOpen = (name) =>
  evaluate(`(() => {
    const row = [...document.querySelectorAll('.swipe-item')].find((node) => node.querySelector('.item-name')?.textContent.trim() === ${JSON.stringify(name)});
    if (!row) throw new Error("Нет строки для свайпа");
    const card = row.querySelector('.item-card-main');
    const rect = card.getBoundingClientRect();
    const x = rect.left + rect.width * 0.72;
    const y = rect.top + rect.height / 2;
    card.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerType: 'touch', pointerId: 77, clientX: x, clientY: y }));
    document.getElementById('view').dispatchEvent(new PointerEvent('pointermove', { bubbles: true, cancelable: true, pointerType: 'touch', pointerId: 77, clientX: x - 125, clientY: y }));
    window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, cancelable: true, pointerType: 'touch', pointerId: 77, clientX: x - 125, clientY: y }));
    return row.classList.contains('is-open');
  })()`);
const clickRowAction = (name, action) =>
  evaluate(
    `(() => { const row = [...document.querySelectorAll('.swipe-item')].find((node) => node.querySelector('.item-name')?.textContent.trim() === ${JSON.stringify(name)}); if (!row) throw new Error("Нет строки"); row.querySelector('.swipe-btn[data-action="${action}"]').click(); return true; })()`,
    { userGesture: true }
  );

await send("Page.navigate", { url: "http://127.0.0.1:8765/" });
await waitFor("document.querySelector('#view') && document.querySelector('.kpi-grid')", 10000);
await evaluate(`(async () => {
  localStorage.clear();
  for (const registration of await navigator.serviceWorker.getRegistrations()) await registration.unregister();
  for (const key of await caches.keys()) await caches.delete(key);
  return true;
})()`);
await reloadAndWait(true);
await waitFor("document.querySelector('.kpi-grid') && document.querySelector('.empty')", 10000);
await sleep(400);

assert.equal(await evaluate("document.documentElement.dataset.theme"), "light");
assert.equal(await evaluate("document.querySelectorAll('.kpi-card').length"), 4);
assert.equal(await evaluate("Boolean(document.querySelector('.inv-toolbar .seg-btn.is-active'))"), true);
log("1. Empty v2 overview loaded in light theme; KPI cards:", await evaluate("document.querySelectorAll('.kpi-card').length"));
await prepareScreenshot("01-overview-empty.png");
const swStatus = await evaluate(
  `(async () => { const reg = await navigator.serviceWorker.ready; return { scope: reg.scope, active: !!reg.active, controller: !!navigator.serviceWorker.controller }; })()`
);
log("Service worker:", JSON.stringify(swStatus));
assert.ok(await evaluate("document.fonts.check('16px \"Pixelify Sans\"')"), "пиксельный шрифт должен загрузиться");
assert.ok((await textOf(".brand-text h1")).length > 0);

// ---------- Directories UI ----------

await click("#settings-btn");
await waitFor("document.querySelector('#settings-modal')");
assert.ok((await textOf("#settings-modal")).includes("Справочники"));
await prepareScreenshot("02-settings.png");
await click('[data-action="open-directory"][data-dir="product"]');
await waitFor("document.querySelector('.dir-editor')");
await setValue('#dir-add-form [name="dirName"]', "Тестовый бренди");
await submit("#dir-add-form");
await waitFor("JSON.parse(localStorage.getItem('ambarn.v1')).directories.product.some((e) => e.name === 'Тестовый бренди')");
let state = await stored();
const addedDir = state.directories.product.find((entry) => entry.name === "Тестовый бренди");
assert.ok(addedDir?.id);
await setValue(`[data-dir-input="${addedDir.id}"]`, "Тестовый бренди 2");
await sleep(200);
state = await stored();
assert.equal(state.directories.product.find((entry) => entry.id === addedDir.id).name, "Тестовый бренди 2");
await click(`[data-dir-delete="${addedDir.id}"]`);
await waitFor(`!document.querySelector('[data-dir-input="${addedDir.id}"]')`);
state = await stored();
assert.equal(state.directories.product.some((entry) => entry.id === addedDir.id), false);
log("2. Directory editor add / rename / delete works");
await click(".modal-overlay:last-child .sheet-close");
await waitClosed();
await click("#settings-btn");
await waitFor("document.querySelector('#settings-modal')");
await click('[data-action="open-directory"][data-dir="storage"]');
await waitFor("document.querySelector('.dir-editor')");
await setValue('#dir-add-form [name="dirName"]', "Теплица");
await submit("#dir-add-form");
await waitFor("JSON.parse(localStorage.getItem('ambarn.v1')).directories.storage.some((e) => e.name === 'Теплица')");
await click(".modal-overlay:last-child .sheet-close");
await waitClosed();

// ---------- Demo overview, KPI, charts, metric switch, category filtering ----------

await click("#settings-btn");
await waitFor("document.querySelector('#settings-modal')");
await click('[data-action="load-demo"]');
await waitClosed();
await waitFor("JSON.parse(localStorage.getItem('ambarn.v1')).items.length === 10");
await sleep(400);
assert.equal(await evaluate("document.querySelectorAll('.kpi-card').length"), 4);
assert.equal(await textOf(".kpi-card:nth-child(1) .kpi-value"), "10");
assert.equal(await textOf(".kpi-card:nth-child(2) .kpi-value"), "35,95л");
assert.equal(await textOf(".kpi-card:nth-child(3) .kpi-value"), "8,97л");
assert.equal(await textOf(".kpi-card:nth-child(4) .kpi-value"), "4поз.");
assert.equal(await evaluate("document.querySelectorAll('.chart-card').length"), 2);
assert.equal(await evaluate("document.querySelectorAll('.legend-item').length"), 6);
assert.equal(await evaluate("document.querySelectorAll('.bar-row').length"), 3);
assert.equal(await evaluate("document.querySelectorAll('.cat-kpi').length"), 10);
assert.ok((await textOf(".chart-card:nth-child(1) .chart-title")).includes("Напитки по видам"));
log("3. Demo dashboard: 4 KPI, donut, storage bars and 10 category cards");
await sleep(2600);
await prepareScreenshot("03-overview-demo.png");

await click('[data-action="chart-metric"][data-metric="count"]');
await sleep(150);
assert.ok((await textOf(".chart-card:nth-child(1) .chart-title")).includes("Позиции по видам"));
assert.equal(await textOf(".donut-center strong"), "10");
assert.equal(await evaluate("document.querySelectorAll('.legend-item').length"), 6);
assert.equal(await evaluate("document.querySelectorAll('.bar-row').length"), 4);
await prepareScreenshot("04-overview-count.png");
await click('[data-action="chart-metric"][data-metric="volume"]');
await sleep(150);

await clickByText(".cat-kpi", "Бренди");
await waitFor("document.querySelector('.inventory-list-section')");
assert.equal(await evaluate("document.querySelector('#filter-category').value"), "prod_brandy");
assert.equal(await evaluate("document.querySelector('#inventory-search').value"), "");
assert.equal(await evaluate("document.querySelectorAll('#inventory-results .item-card').length"), 1);
assert.equal(await textOf("#inventory-results .item-name"), "Яблочный бренди");
log("4. Category KPI opens the filtered positions list");
await click('[data-action="reset-inventory-filters"]');
await sleep(150);
assert.equal(await evaluate("document.querySelectorAll('#inventory-results .item-card').length"), 10);
await sleep(2600);
await prepareScreenshot("05-inventory-list.png");

// ---------- Item detail and menu operations ----------

await evaluate(
  `(() => { const card = [...document.querySelectorAll('.item-card-main')].find((node) => node.querySelector('.item-name')?.textContent.trim() === 'Кальвадос молодой'); card.click(); return true; })()`,
  { userGesture: true }
);
await waitFor("document.querySelector('.modal-overlay.is-open .sheet-title')?.textContent.trim() === 'Кальвадос молодой'");
assert.ok((await textOf(".modal-overlay.is-open .sheet-body")).includes("Подвал"));
await prepareScreenshot("06-item-detail.png");
await click(".modal-overlay:last-child .sheet-close");
await waitClosed();

await clickItemMenu("Яблочный бренди");
await prepareScreenshot("07-item-menu.png");
await clickByText(".menu-row", "Списать часть");
await waitFor("document.querySelector('#operation-form')");
assert.ok((await textOf("#operation-form .preset-row")).includes("−0,5 л"));
await clickByText(".preset-chip", "−0,5 л");
await submit("#operation-form");
await waitClosed();
await sleep(220);
state = await stored();
assert.equal(state.items.find((item) => item.name === "Яблочный бренди").qty, 2.7);
assert.equal(state.operations[0].type, "out");
assert.equal(state.operations[0].delta, -0.5);
log("5. Quick write-off preset 0.5 L works");

await clickItemMenu("Бурбон кукурузный");
await clickByText(".menu-row", "Списать часть");
await waitFor("document.querySelector('#operation-form')");
await clickByText(".preset-chip", "Весь остаток");
await submit("#operation-form");
await waitClosed();
await sleep(220);
state = await stored();
assert.equal(state.items.some((item) => item.name === "Бурбон кукурузный"), false);
assert.equal(state.items.length, 9);
assert.equal(state.operations[0].meta?.removed, true);
log("6. Writing off the whole position removes it from stock");

assert.equal(await swipeItemOpen("Яблоки осенние"), true);
await clickRowAction("Яблоки осенние", "quick-out");
await waitFor("document.querySelector('#operation-form')");
await click(".modal-overlay:last-child .sheet-close");
await waitClosed();
assert.equal(await swipeItemOpen("Яблоки осенние"), true);
await clickRowAction("Яблоки осенние", "delete-item");
await waitFor("document.querySelector('[data-confirm=\"ok\"]')");
await click('[data-confirm="ok"]');
await waitClosed();
await sleep(220);
state = await stored();
assert.equal(state.items.some((item) => item.name === "Яблоки осенние"), false);
assert.equal(state.items.length, 8);
log("7. Swipe opens actions; write-off and delete from the list work");

// ---------- Add-position form: three requested rows and optional name ----------

await click('[data-action="add-item"]');
await waitFor("document.querySelector('#item-form')");
const formStructure = await evaluate(`(() => {
  const form = document.querySelector('#item-form');
  const direct = [...form.children];
  const rows = [...form.querySelectorAll('.field-row')];
  return {
    nameFirst: Boolean(direct[0]?.classList.contains('field') && direct[0].querySelector('input[name="name"]')),
    row2: Boolean(rows[0]?.querySelector('[data-kind-option]') && rows[0]?.querySelector('select[name="category"]')),
    row3: Boolean(rows[1]?.querySelector('select[name="unit"]') && rows[1]?.querySelector('input[name="qty"]')),
    rows: rows.length
  };
})()`);
assert.equal(formStructure.nameFirst, true);
assert.equal(formStructure.row2, true);
assert.equal(formStructure.row3, true);
await prepareScreenshot("08-item-form.png");
await click('#item-form [data-kind-option="raw"]');
await sleep(100);
await setValue('#item-form [name="category"]', "raw_apples");
await setValue('#item-form [name="name"]', "");
await setValue('#item-form [name="unit"]', "кг");
await setValue('#item-form [name="qty"]', "0");
await submit("#item-form");
await waitFor("document.querySelector('#item-error.is-visible')");
assert.ok((await textOf("#item-error")).includes("больше нуля"));
await setValue('#item-form [name="qty"]', "7.5");
await setValue('#item-form [name="locationId"]', "loc_bath");
await setValue('#item-form [name="notes"]', "Тестовая позиция без названия");
await submit("#item-form");
await waitClosed();
await waitFor("JSON.parse(localStorage.getItem('ambarn.v1')).items.length === 9");
state = await stored();
const rawAdded = state.items.find((item) => item.notes === "Тестовая позиция без названия");
assert.equal(rawAdded.name, "Яблоки");
assert.equal(rawAdded.kind, "raw");
assert.equal(rawAdded.category, "raw_apples");
assert.equal(rawAdded.qty, 7.5);
assert.equal(rawAdded.locationId, "loc_bath");
assert.equal(rawAdded.abv, null);
assert.equal(await evaluate("document.querySelectorAll('#inventory-results .item-card').length"), 9);

await click('[data-action="add-item"]');
await waitFor("document.querySelector('#item-form')");
await setValue('#item-form [name="name"]', "");
await click('#item-form [data-kind-option="product"]');
await sleep(100);
await setValue('#item-form [name="category"]', "prod_calvados");
await setValue('#item-form [name="unit"]', "л");
await setValue('#item-form [name="qty"]', "2");
await setValue('#item-form [name="abv"]', "40");
await setValue('#item-form [name="locationId"]', "loc_kitchen");
await submit("#item-form");
await waitClosed();
await waitFor("JSON.parse(localStorage.getItem('ambarn.v1')).items.length === 10");
state = await stored();
const productAdded = state.items.find((item) => item.kind === "product" && item.category === "prod_calvados" && item.qty === 2 && item.abv === 40);
assert.ok(productAdded);
assert.equal(productAdded.name, "Кальвадос");
assert.equal(productAdded.locationId, "loc_kitchen");
log("8. Add form: name optional, kind + category, unit + quantity; ABV and storage are optional extras");

// ---------- Used directory deletion protection in UI, theme switch, backup ----------

await click("#settings-btn");
await waitFor("document.querySelector('#settings-modal')");
await click('[data-action="open-directory"][data-dir="storage"]');
await waitFor("document.querySelector('.dir-editor')");
assert.equal(await isDisabled('[data-dir-delete="loc_cellar"]'), true);
await click(".modal-overlay:last-child .sheet-close");
await waitClosed();
await switchTab("inventory");
await click('[data-action="inventory-tab"][data-subtab="overview"]');
await waitFor("document.querySelector('.kpi-grid')");
await click("#theme-toggle");
await waitFor("document.documentElement.dataset.theme === 'dark'");
await sleep(250);
await prepareScreenshot("09-overview-dark.png");
await click("#theme-toggle");
await waitFor("document.documentElement.dataset.theme === 'light'");
await switchTab("journal");
await waitFor("document.querySelectorAll('.journal-card').length >= 8");
await sleep(200);
await prepareScreenshot("10-journal.png");
await switchTab("calc");
await waitFor("document.querySelectorAll('.calc-card').length === 6");
await click('[data-action="open-calc"][data-calc="dilute"]');
await waitFor("document.querySelector('#calc-form')");
await setValue('#calc-form [name="volumeL"]', "5");
await setValue('#calc-form [name="strengthPct"]', "60");
await setValue('#calc-form [name="targetPct"]', "40");
await sleep(120);
assert.equal(await textOf("#calc-result .result-main strong"), "2,5");
await prepareScreenshot("11-calculator.png");
await click(".modal-overlay:last-child .sheet-close");
await waitClosed();
await switchTab("recipes");
await waitFor("document.querySelectorAll('.recipe-card').length === 2");
await sleep(200);
await prepareScreenshot("12-recipes.png");
await switchTab("aging");
await waitFor("document.querySelectorAll('.aging-card').length === 3");
await sleep(200);
await prepareScreenshot("13-aging.png");
await switchTab("inventory");
await click("#settings-btn");
await waitFor("document.querySelector('#settings-modal')");
await click('[data-action="export-backup"]');
const backupPath = await waitForDownload("ambarn-backup-");
const backup = JSON.parse(await fs.readFile(backupPath, "utf8"));
assert.equal(backup.version, 2);
assert.equal(backup.data.items.length, 10);
assert.equal(backup.data.directories.product.length >= 12, true);
assert.equal(backup.data.recipes.length, 2);
assert.equal(backup.data.aging.length, 3);
log("9. Backup v2 exported:", path.basename(backupPath));
await click(".modal-overlay:last-child .sheet-close");
await waitClosed();

// Clear all, then import the backup.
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
assert.equal(state.directories.storage.some((entry) => entry.id === "loc_cellar"), true);
await click("#settings-btn");
await waitFor("document.querySelector('#settings-modal')");
await setFileInput("#import-file", backupPath);
await waitFor("JSON.parse(localStorage.getItem('ambarn.v1')).items.length === 10", 8000);
await waitClosed();
await sleep(220);
state = await stored();
assert.equal(state.recipes.length, 2);
assert.equal(state.aging.length, 3);
log("10. Clear-all keeps directories; backup import restored positions, recipes, aging and directories");

// ---------- Offline check ----------

await waitFor("document.querySelector('.kpi-grid')");
const controller = await evaluate(
  `(async () => { await navigator.serviceWorker.ready; return !!navigator.serviceWorker.controller; })()`
);
if (!controller) {
  await reloadAndWait(false);
  await waitFor("document.querySelector('.kpi-grid')", 8000);
  await sleep(250);
}
assert.equal(await evaluate("!!navigator.serviceWorker.controller"), true);
await send("Network.emulateNetworkConditions", { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
await reloadAndWait(false);
await waitFor("document.querySelector('.kpi-grid') && document.querySelectorAll('.kpi-card').length === 4", 8000);
await sleep(500);
assert.equal(await evaluate("navigator.onLine"), false);
assert.equal(await evaluate("JSON.parse(localStorage.getItem('ambarn.v1')).items.length"), 10);
assert.equal(await evaluate("document.fonts.check('16px \"Pixelify Sans\"')"), true);
log("11. Offline reload works with KPI, data and pixel font");
await send("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
await reloadAndWait(false);
await waitFor("document.querySelector('.kpi-grid')", 8000);
await sleep(200);
await prepareScreenshot("14-overview-final.png");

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
assert.equal(consoleErrors.length, 0, "Unexpected console errors");
log("ALL v2 BROWSER CHECKS PASSED");
cdp.close();
setTimeout(() => process.exit(0), 200);

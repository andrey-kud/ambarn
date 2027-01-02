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
const stored = () => evaluate("JSON.parse(localStorage.getItem('ambar.v1') || 'null')");
const textOf = (selector) =>
  evaluate(`document.querySelector(${JSON.stringify(selector)})?.textContent?.replace(/\\s+/g, " ").trim() || ""`);
const waitClosed = () => waitFor("!document.querySelector('.modal-overlay')");
const switchTab = async (tab) => {
  await click(`#tabbar [data-tab="${tab}"]`);
  await sleep(180);
};
const reloadAndWait = async (ignoreCache = false) => {
  const loaded = new Promise((resolve) => cdp.on("Page.loadEventFired", resolve));
  await send("Page.reload", { ignoreCache });
  await loaded;
  await sleep(220);
};
const prepareScreenshot = async (name) => {
  await evaluate("window.scrollTo(0, 0)");
  await evaluate("(() => { const el = document.querySelector('.modal-overlay.is-open .sheet-body'); if (el) el.scrollTop = 0; return true; })()");
  await sleep(160);
  await screenshot(name);
};
const clickByText = async (selector, text) => {
  const clicked = await evaluate(
    `(() => { const el = [...document.querySelectorAll(${JSON.stringify(selector)})].find((node) => node.textContent.replace(/\\s+/g, " ").trim().includes(${JSON.stringify(text)})); if (!el) return false; el.click(); return true; })()`,
    { userGesture: true }
  );
  assert.equal(clicked, true, `Не найден элемент ${selector} с текстом «${text}»`);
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
const waitForDownload = async (prefix, timeout = 6000, suffix = "") => {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    const entries = await fs.readdir(downloads, { withFileTypes: true });
    const file = entries.find(
      (entry) =>
        entry.isFile() &&
        entry.name.startsWith(prefix) &&
        (!suffix || entry.name.endsWith(suffix)) &&
        !entry.name.endsWith(".crdownload")
    );
    if (file) return path.join(downloads, file.name);
    await sleep(100);
  }
  throw new Error(`Не дождались файла ${prefix}`);
};
const parseCsv = (text) => {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  const source = text.replace(/^\ufeff/, "");
  for (let index = 0; index < source.length; index += 1) {
    const character = source[index];
    if (quoted) {
      if (character === '"' && source[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else if (character === '"') {
        quoted = false;
      } else {
        cell += character;
      }
    } else if (character === '"') {
      quoted = true;
    } else if (character === ";") {
      row.push(cell);
      cell = "";
    } else if (character === "\r" || character === "\n") {
      if (character === "\r" && source[index + 1] === "\n") index += 1;
      row.push(cell);
      if (row.some((value) => value.length > 0)) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += character;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
};
const assertPngSignature = (buffer) =>
  assert.deepEqual([...buffer.subarray(0, 8)], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const pngSizeOf = (buffer) => ({ width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) });
const pdfPageCount = (buffer) => (buffer.toString("latin1").match(/\/Type \/Page\b(?!s)/g) || []).length;
const assertPdfHasRenderedPages = (buffer) => {
  const raw = buffer.toString("latin1");
  assert.equal(buffer.subarray(0, 5).toString(), "%PDF-");
  assert.ok(raw.includes("/Subtype /Image"));
  assert.ok(raw.includes("/Filter /DCTDecode"));
  const pages = (raw.match(/\/Type \/Page\b(?!s)/g) || []).length;
  const contentStreams = (raw.match(/stream\nq\s/g) || []).length;
  assert.ok(pages > 0, "в PDF должна быть хотя бы одна страница");
  assert.ok(contentStreams >= pages, "у каждой страницы PDF должен быть корректный поток содержимого");
};
const clearDownloads = async (prefix) => {
  for (const name of await fs.readdir(downloads)) {
    if (name.startsWith(prefix)) await fs.rm(path.join(downloads, name), { force: true });
  }
};
const installCanvasTextProbe = () =>
  evaluate(`(() => {
    window.__exportTexts = [];
    window.__exportFonts = [];
    if (!CanvasRenderingContext2D.prototype.fillText.__ambarProbe) {
      const original = CanvasRenderingContext2D.prototype.fillText;
      const wrapped = function (text, ...args) {
        window.__exportTexts.push(String(text));
        window.__exportFonts.push(this.font);
        return original.call(this, text, ...args);
      };
      wrapped.__ambarProbe = true;
      CanvasRenderingContext2D.prototype.fillText = wrapped;
    }
    return true;
  })()`);
const setFileInput = async (selector, filePath) => {
  const document = await send("DOM.getDocument", { depth: -1, pierce: true });
  const match = await send("DOM.querySelector", { nodeId: document.root.nodeId, selector });
  if (!match.nodeId) throw new Error(`Не найден input для файла: ${selector}`);
  await send("DOM.setFileInputFiles", { files: [filePath], nodeId: match.nodeId });
};

await send("Page.navigate", { url: "http://127.0.0.1:8765/" });
await waitFor("document.querySelector('#view') && document.querySelector('.inv-summary')", 10000);
await evaluate(`(async () => {
  localStorage.clear();
  for (const registration of await navigator.serviceWorker.getRegistrations()) await registration.unregister();
  for (const key of await caches.keys()) await caches.delete(key);
  return true;
})()`);
await reloadAndWait(true);
await waitFor("document.querySelector('.inv-summary') && document.querySelector('.empty')", 10000);
await sleep(400);

assert.equal(await evaluate("document.documentElement.dataset.theme"), "light");
assert.equal(await evaluate("document.querySelector('#view-title').textContent"), "Амбар");
assert.equal(await evaluate("document.querySelectorAll('#tabbar .tab').length"), 5);
assert.deepEqual(
  await evaluate("[...document.querySelectorAll('#tabbar .tab-label')].map((el) => el.textContent.trim())"),
  ["Ассортимент", "Отчёты", "Журнал", "Выдержка", "Прочее"]
);
assert.equal(await evaluate("document.querySelectorAll('.summary-item').length"), 4);
assert.equal(await evaluate("Boolean(document.querySelector('.brand-mark img')) && document.querySelector('.brand-mark img').naturalWidth > 0"), true);
assert.equal(await evaluate("getComputedStyle(document.body).backgroundColor"), "rgb(247, 247, 248)");
assert.equal(await evaluate("getComputedStyle(document.querySelector('.btn-primary')).backgroundColor"), "rgb(135, 0, 71)");
assert.ok((await evaluate("getComputedStyle(document.querySelector('.brand-text h1')).fontFamily")).includes("Bit Cell"));
assert.ok((await evaluate("getComputedStyle(document.querySelector('.summary-item strong')).fontFamily")).includes("Bit Cell"));
assert.equal((await evaluate("getComputedStyle(document.querySelector('.summary-item span')).fontFamily")).includes("Bit Cell"), false);
assert.equal(await evaluate("document.fonts.ready.then(() => document.fonts.check('24px \"Bit Cell\"'))"), true);
const glyphInk = await evaluate(`(() => {
  const sample = (char) => {
    const canvas = document.createElement('canvas');
    canvas.width = 160;
    canvas.height = 120;
    const ctx = canvas.getContext('2d');
    ctx.font = '80px "Bit Cell"';
    ctx.fillStyle = '#000';
    ctx.fillText(char, 16, 95);
    const data = ctx.getImageData(0, 0, 160, 120).data;
    let ink = 0;
    let hash = 0;
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] > 0) {
        ink += 1;
        hash = (hash * 31 + i + data[i]) >>> 0;
      }
    }
    return { ink, hash };
  };
  return { i: sample('и'), y: sample('й') };
})()`);
assert.ok(glyphInk.y.ink > glyphInk.i.ink, "строчная «й» должна иметь бриф сверху и отличаться от «и»");
assert.notEqual(glyphInk.y.hash, glyphInk.i.hash);
assert.ok(
  await evaluate(`Boolean([...document.querySelectorAll('meta[property="og:image"]')].find((meta) => meta.content.endsWith('/docs/social-preview.png')))`)
);
const socialPreview = await evaluate(`fetch('docs/social-preview.png', { cache: 'no-store' }).then((res) => res.ok && res.headers.get('content-type')).catch(() => '')`);
assert.equal(socialPreview, "image/png");
log("1. v2.5.0 shell: five-item bottom navigation, accent #870047, Bit Cell metrics, lowercase й and social preview");
await prepareScreenshot("01-inventory-empty.png");

// ---------- Directory icons and colors ----------

await switchTab("more");
await waitFor("document.querySelectorAll('.more-row').length === 6");
assert.deepEqual(
  await evaluate("[...document.querySelectorAll('.more-title')].map((el) => el.textContent.trim())"),
  ["Справочники", "Расчёт", "Рецепты", "Прайс-лист", "Инструкция", "Настройки"]
);
assert.ok((await evaluate("getComputedStyle(document.querySelector('.more-title')).fontFamily")).includes("Bit Cell"));
await prepareScreenshot("02-more.png");
await click('#view [data-action="go-tab"][data-tab="instruction"]');
await waitFor("document.querySelectorAll('.instruction-card').length === 5");
assert.ok((await textOf("#view")).includes("Два режима"));
assert.ok((await textOf("#view")).includes("PDF-инструкции версии 2.5.0"));
assert.equal(await evaluate("document.querySelector('#tabbar .tab.is-active')?.dataset.tab"), "more");
assert.ok(await evaluate("Boolean(document.querySelector('#view .back-link[data-tab=\"more\"]'))"));
assert.ok(await evaluate("Boolean(document.querySelector('#view a[href=\"docs/ambar-instrukciya.pdf\"]'))"));
await prepareScreenshot("02-instruction.png");
await click("#view .back-link");
await waitFor("document.querySelectorAll('.more-row').length === 6");
await click('[data-action="go-tab"][data-tab="directories"]');
await waitFor("document.querySelector('.directories-page')");
assert.ok(await evaluate("Boolean(document.querySelector('.back-link'))"), "у страницы справочников должна быть кнопка возврата");
assert.equal(await evaluate("document.querySelector('#tabbar .tab.is-active')?.dataset.tab"), "more");
await prepareScreenshot("02-directories.png");
await click('[data-action="open-directory"][data-dir="product"]');
await waitFor("document.querySelector('.dir-editor')");
assert.equal(await evaluate("Boolean(document.querySelector('#dir-add-form'))"), false, "строка добавления убрана из перечня");
assert.ok(await evaluate("Boolean(document.querySelector('[data-dir-add-open]'))"));
await click("[data-dir-add-open]");
await waitFor("document.querySelector('.modal-overlay.is-open #dir-new-name') && document.querySelector('#dir-add-editor')");
assert.equal(await evaluate("document.querySelector('.modal-overlay.is-open [data-add-icon].is-active')?.dataset.addIcon"), "bottle");
assert.equal(await evaluate("document.querySelector('.modal-overlay.is-open [data-add-color].is-active')?.dataset.addColor"), "#fbc02d");
assert.deepEqual(
  await evaluate("[...document.querySelectorAll('#dir-add-editor .field-label')].map((el) => el.textContent.trim())"),
  ["Название", "Цвет", "Иконка"]
);
assert.equal(
  await evaluate(`(() => {
    const buttons = ["dir-add-cancel", "dir-add-save"].map((id) => document.getElementById(id)?.getBoundingClientRect());
    return buttons.every((rect) => rect && rect.width > 0 && rect.top >= 0 && rect.bottom <= innerHeight);
  })()`),
  true,
  "кнопки «Назад» и «Сохранить» должны быть видны без прокрутки"
);
await setValue("#dir-new-name", "Тестовый бренди");
await prepareScreenshot("02-directory-add.png");
await click("#dir-add-save");
await waitFor("JSON.parse(localStorage.getItem('ambar.v1')).directories.product.some((e) => e.name === 'Тестовый бренди')");
await waitFor("document.querySelector('.modal-overlay.is-open .dir-editor')");
let state = await stored();
const addedDir = state.directories.product.find((entry) => entry.name === "Тестовый бренди");
assert.ok(addedDir?.icon && addedDir.color);
assert.equal(addedDir.icon, "bottle");
assert.equal(addedDir.color, "#fbc02d");
await click(`[data-dir-style="${addedDir.id}"]`);
await waitFor("document.querySelector('.modal-overlay.is-open .style-editor')");
await sleep(320);
assert.equal(await evaluate("document.querySelectorAll('.icon-choice').length"), 69);
assert.deepEqual(
  await evaluate(`(() => {
    const label = (key) => document.querySelector('.icon-choice[data-style-icon="' + key + '"]')?.getAttribute('aria-label');
    return ["pig", "cow", "ram", "turkey", "chicken", "meat_steak", "fish_steak", "fish", "sausage", "mushroom", "plastic_bottle", "jar"].map(label);
  })()`),
  ["Свинья", "Корова", "Баран", "Индейка", "Курица", "Мясной стейк", "Рыбный стейк", "Рыба", "Колбаса", "Гриб", "Пластиковая бутылка", "Банка"]
);
assert.deepEqual(
  await evaluate(`["lemon", "pepper", "pomegranate", "blackberry", "meat", "poultry"].filter((key) => document.querySelector('.icon-choice[data-style-icon="' + key + '"]'))`),
  []
);
assert.deepEqual(
  await evaluate("[...document.querySelectorAll('.style-editor .field-label')].map((el) => el.textContent.trim())"),
  ["Цвет", "Иконка"]
);
assert.equal(await evaluate("document.querySelectorAll('.color-swatch').length"), 12);
const styleButtonsVisible = () =>
  evaluate(`["style-cancel", "style-save"].every((id) => {
    const rect = document.getElementById(id)?.getBoundingClientRect();
    return rect && rect.width > 0 && rect.top >= 0 && rect.bottom <= innerHeight;
  })`);
assert.equal(await styleButtonsVisible(), true, "кнопки редактора должны быть видны без прокрутки");
await evaluate("document.querySelector('.modal-overlay.is-open .sheet-body').scrollTop = 1200");
assert.equal(await styleButtonsVisible(), true, "кнопки редактора должны оставаться видимыми при прокрутке иконок");
await click('[data-style-icon="star"]');
await click('[data-style-color="#1e88e5"]');
await prepareScreenshot("02-directory-style.png");
await click("#style-save");
await waitFor("document.querySelector('.dir-editor')");
state = await stored();
const styled = state.directories.product.find((entry) => entry.id === addedDir.id);
assert.equal(styled.icon, "star");
assert.equal(styled.color, "#1e88e5");
await setValue(`[data-dir-input="${addedDir.id}"]`, "Тестовый бренди 2");
await sleep(180);
assert.equal((await stored()).directories.product.find((entry) => entry.id === addedDir.id).name, "Тестовый бренди 2");
await click(`[data-dir-delete="${addedDir.id}"]`);
await waitFor(`!document.querySelector('[data-dir-input="${addedDir.id}"]')`);
log("2. Directory editor: add, rename, icon/color picker, save and delete work");
await click(".modal-overlay:last-child .sheet-close");
await waitClosed();
await switchTab("inventory");

// ---------- Demo data and inventory summary ----------

await click("#settings-btn");
await waitFor("document.querySelector('#settings-modal')");
assert.ok((await textOf("#settings-modal .about-card")).includes("Разработчик: Андрей Кудрявцев"));
const backupIcons = await evaluate(`(() => {
  const iconPath = (action) => document.querySelector('#settings-modal [data-action="' + action + '"] .setting-icon svg path')?.getAttribute('d') || '';
  return { exportPath: iconPath('export-backup'), importPath: iconPath('import-backup') };
})()`);
assert.ok(backupIcons.exportPath.includes("M12 16V4"), "иконка экспорта должна быть со стрелкой наружу");
assert.ok(backupIcons.importPath.includes("M12 3v12"), "иконка импорта должна быть со стрелкой внутрь");
log("1a. Иконки экспорта и импорта исправлены: экспорт — стрелка наружу, импорт — внутрь");
await click('[data-action="load-demo"]');
await waitClosed();
await waitFor("JSON.parse(localStorage.getItem('ambar.v1')).items.length === 10");
await sleep(450);
state = await stored();
assert.equal(state.version, 6);
assert.equal(state.sales.length, 3);
assert.equal(await evaluate("document.querySelectorAll('.summary-item').length"), 4);
assert.equal(await textOf(".summary-item:nth-child(1) strong"), "10");
assert.equal(await textOf(".summary-item:nth-child(2) strong"), "34,2 л");
assert.equal(await textOf(".summary-item:nth-child(3) strong"), "28 865 ₽");
assert.equal(await textOf(".summary-item:nth-child(4) strong"), "3 500 ₽");
assert.equal(await evaluate("document.querySelectorAll('#inventory-results .item-card').length"), 10);
assert.ok((await textOf("#inventory-results .item-card")).length > 0);
const brandyCard = await evaluate(`(() => { const row = [...document.querySelectorAll('.swipe-item')].find((node) => node.querySelector('.item-name')?.textContent.trim() === 'Яблочный бренди'); return row?.innerText.replace(/\\s+/g, ' ').trim() || ''; })()`);
assert.ok(brandyCard.includes("2 200 ₽/л"));
assert.ok(brandyCard.includes("Яблочный бренди"));
assert.ok(brandyCard.includes("5 390 ₽"));
assert.equal(brandyCard.includes("л АС"), false, "карточка запаса не должна быть перегружена подписью АС");
assert.equal(await evaluate("document.querySelectorAll('#inventory-results .item-as').length"), 0);
const typographyProbe = await evaluate(`(() => {
  const ctx = document.createElement('canvas').getContext('2d');
  ctx.font = '100px "Bit Cell"';
  const metrics = ctx.measureText('Запасы');
  const titleStyle = getComputedStyle(document.querySelector('.page-title'));
  const bar = document.querySelector('.inv-toolbar');
  const text = bar.children[0];
  const actions = bar.querySelector('.inv-toolbar-actions');
  return {
    fontAscent: metrics.fontBoundingBoxAscent,
    fontDescent: metrics.fontBoundingBoxDescent,
    lineRatio: parseFloat(titleStyle.lineHeight) / parseFloat(titleStyle.fontSize),
    barWidth: bar.getBoundingClientRect().width,
    textWidth: text.getBoundingClientRect().width,
    textHeight: text.getBoundingClientRect().height,
    actionsTop: actions.getBoundingClientRect().top - bar.getBoundingClientRect().top
  };
})()`);
assert.ok(Math.abs(typographyProbe.fontAscent - 46) < 1.5, "метрики Bit Cell должны соответствовать видимой высоте букв");
assert.ok(Math.abs(typographyProbe.fontDescent - 3) < 1.5);
assert.ok(Math.abs(typographyProbe.lineRatio - 0.9) < 0.02, "межстрочный интервал Bit Cell должен быть пропорционален буквам");
assert.ok(Math.abs(typographyProbe.textWidth - typographyProbe.barWidth) <= 2, "описание запасов должно занимать всю ширину, а не сжиматься из-за кнопок");
assert.ok(typographyProbe.actionsTop >= typographyProbe.textHeight - 2, "кнопки Экспорт и Добавить должны стоять отдельной строкой");
log("3. Demo stocks and compact stock summary show positions, litres, value and sold revenue");
await sleep(2600);
await prepareScreenshot("03-inventory-demo.png");

await setValue("#inventory-search", "Шпанка");
await waitFor("document.querySelectorAll('#inventory-results .item-card').length === 1");
assert.ok((await textOf("#inventory-results .item-name")).includes("Вишнёвая настойка"));
assert.ok((await evaluate("document.querySelector('#inventory-search').placeholder")).includes("вкус"));
await setValue("#inventory-search", "");
await waitFor("document.querySelectorAll('#inventory-results .item-card').length === 10");
log("3a. Поиск в запасах находит напитки по вкусам и ингредиентам (например, «Шпанка» → Вишнёвая настойка)");

// ---------- Preserves workspace ----------

const openPreserveRow = async (name) => {
  const clicked = await evaluate(
    `(() => {
      const row = [...document.querySelectorAll('.swipe-item')].find((node) => node.querySelector('.item-name')?.textContent.trim() === ${JSON.stringify(name)});
      if (!row) return false;
      row.querySelector('.item-card-main').click();
      return true;
    })()`,
    { userGesture: true }
  );
  assert.equal(clicked, true, `Не найден запас «${name}»`);
  await waitFor("document.querySelector('.modal-overlay.is-open')");
  await sleep(260);
};

await click('#workspace-switch [data-workspace="preserves"]');
await waitFor("document.querySelector('.workspace-option.is-active')?.dataset.workspace === 'preserves'");
await sleep(260);
assert.deepEqual(
  await evaluate("[...document.querySelectorAll('#tabbar .tab-label')].map((el) => el.textContent.trim())"),
  ["Ассортимент", "Отчёты", "Сроки", "Журнал", "Прочее"]
);
assert.equal(await evaluate("document.querySelector('#view-title').textContent"), "Амбар");
assert.equal(await textOf(".page-title"), "Ассортимент");
assert.equal(await evaluate("document.querySelectorAll('#view .preserve-card').length"), 5);
assert.equal(await textOf(".inv-summary .summary-item:nth-child(1) strong"), "5");
assert.equal(await textOf(".inv-summary .summary-item:nth-child(2) strong"), "22 шт");
assert.equal(await textOf(".inv-summary .summary-item:nth-child(3) strong"), "38,5 л");
assert.equal(await textOf(".inv-summary .summary-item:nth-child(4) strong"), "1");
await prepareScreenshot("03b-preserves.png");

await openPreserveRow("Варенье вишнёвое");
const preserveDetailProbe = await evaluate(`(() => {
  const hero = document.querySelector('.modal-overlay.is-open .detail-hero');
  const values = [...hero.querySelectorAll('.detail-value')];
  return {
    metrics: values.length,
    text: document.querySelector('.modal-overlay.is-open .sheet-body').innerText.replace(/\\s+/g, ' '),
    overflow: values.some((el) => el.scrollWidth > el.clientWidth + 1)
  };
})()`);
assert.equal(preserveDetailProbe.metrics, 2, "в карточке запаса две крупные метрики: количество и объём");
assert.equal(preserveDetailProbe.overflow, false, "дата срока не должна вылезать из карточки");
assert.ok(preserveDetailProbe.text.includes("Годен до"));
assert.ok(preserveDetailProbe.text.includes("Срок хранения 24 мес."));
await prepareScreenshot("03c-preserve-detail.png");
await click(".modal-overlay.is-open .sheet-close");
await waitClosed();

await click('#view [data-action="add-preserve"]');
await waitFor("document.querySelector('#preserve-form')");
await setValue('#preserve-form input[name="name"]', "Браузерная тушёнка");
await setValue('#preserve-form select[name="typeId"]', "preserve_meat");
await setValue('#preserve-form select[name="container"]', "can");
await setValue('#preserve-form input[name="containerVolumeL"]', "0.338");
await setValue('#preserve-form input[name="qty"]', "3");
await setValue('#preserve-form input[name="madeDate"]', "2026-09-01");
await setValue('#preserve-form input[name="shelfLifeMonths"]', "24");
await setValue('#preserve-form select[name="locationId"]', "loc_cellar");
await setValue('#preserve-form textarea[name="notes"]', "Проверка версии 2.5.0");
await submit("#preserve-form");
await waitClosed();
await waitFor("JSON.parse(localStorage.getItem('ambar.v1')).preserves.length === 6");
state = await stored();
const browserPreserve = state.preserves.find((entry) => entry.name === "Браузерная тушёнка");
assert.ok(browserPreserve);
assert.equal(browserPreserve.qty, 3);
assert.equal(browserPreserve.containerVolumeL, 0.338);
assert.equal(browserPreserve.typeId, "preserve_meat");
assert.equal(browserPreserve.container, "can");
assert.equal(browserPreserve.locationId, "loc_cellar");
assert.equal(state.preserveOperations.length, 7);
assert.equal(state.preserveOperations[0].type, "in");
assert.equal(state.settings.workspace, "preserves");

await openPreserveRow("Браузерная тушёнка");
await click('.modal-overlay.is-open [data-action="preserve-op"][data-op="out"]');
await waitFor("document.querySelector('#preserve-operation-form')");
await setValue('#preserve-operation-form input[name="amount"]', "1");
await setValue('#preserve-operation-form input[name="note"]', "Проверка списания");
await submit("#preserve-operation-form");
await waitClosed();
await waitFor("JSON.parse(localStorage.getItem('ambar.v1')).preserves.find((entry) => entry.name === 'Браузерная тушёнка')?.qty === 2");
state = await stored();
assert.equal(state.preserves.find((entry) => entry.id === browserPreserve.id).qty, 2);
assert.equal(state.preserveOperations.length, 8);
assert.equal(state.preserveOperations[0].type, "out");
assert.equal(state.preserveOperations[0].after, 2);

await switchTab("preserveJournal");
await waitFor("document.querySelectorAll('.journal-card').length === 8");
const preservedOutOp = (await stored()).preserveOperations[0];
assert.equal(preservedOutOp.type, "out");
assert.ok((await textOf(".journal-card")).includes("Браузерная тушёнка"));
await prepareScreenshot("03d-preserve-journal.png");
await click(`.journal-card [data-action="undo-preserve-operation"][data-id="${preservedOutOp.id}"]`);
await waitFor(`JSON.parse(localStorage.getItem('ambar.v1')).preserves.find((entry) => entry.id === ${JSON.stringify(browserPreserve.id)})?.qty === 3`);
state = await stored();
assert.equal(state.preserveOperations.find((operation) => operation.id === preservedOutOp.id).meta.undone, true);
await click(`.journal-card [data-action="redo-preserve-operation"][data-id="${preservedOutOp.id}"]`);
await waitFor(`JSON.parse(localStorage.getItem('ambar.v1')).preserves.find((entry) => entry.id === ${JSON.stringify(browserPreserve.id)})?.qty === 2`);
state = await stored();
assert.equal(state.preserveOperations.find((operation) => operation.id === preservedOutOp.id).meta?.undone, undefined);

await switchTab("preserveSchedule");
await waitFor("document.querySelector('.preserve-group-head')");
const preserveGroups = await evaluate("[...document.querySelectorAll('.preserve-group-head h3')].map((el) => el.textContent.trim())");
assert.ok(preserveGroups.includes("Скоро истекает"));
assert.ok(preserveGroups.includes("В порядке"));

await switchTab("preserveReports");
await waitFor("document.querySelectorAll('.chart-card').length === 4");
assert.equal(await evaluate("document.querySelector('#view-title').textContent"), "Амбар");
assert.equal(await evaluate("document.querySelectorAll('.kpi-card').length"), 4);
assert.equal(await evaluate("document.querySelectorAll('.cat-kpi').length"), 4);
const preserveReportText = await textOf("#view");
assert.ok(preserveReportText.includes("Запасы по видам"));
assert.ok(preserveReportText.includes("Где хранятся запасы"));
assert.ok(preserveReportText.includes("Сроки годности"));
assert.ok(preserveReportText.includes("Тара"));
assert.ok((await evaluate("document.querySelector('.donut-legend').innerText")).includes("Мясные"));
await click('[data-action="preserve-report-metric"][data-metric="volume"]');
await waitFor("document.querySelector('[data-action=\"preserve-report-metric\"][data-metric=\"volume\"]')?.classList.contains('is-active')");
assert.ok((await textOf(".chart-sub")).includes("Объём заготовок"));
await prepareScreenshot("03e-preserve-reports.png");

await click('#tabbar [data-tab="preserves"]');
await waitFor("document.querySelectorAll('#view .preserve-card').length === 6");
await click('#view [data-action="open-preserve-export"]');
await waitFor("document.querySelectorAll('.export-choice').length === 3");
assert.equal(await evaluate("document.querySelectorAll('.export-choice').length"), 3);
assert.equal(await textOf(".sheet-title"), "Экспорт ассортимента в подвале");
await prepareScreenshot("03f-preserve-export.png");
await click('[data-action="export-preserve-csv"]');
await waitClosed();
const preserveCsvPath = await waitForDownload("ambar-zapasy-v-podvale-", 8000, ".csv");
const preserveCsvRows = parseCsv(await fs.readFile(preserveCsvPath, "utf8"));
assert.equal(preserveCsvRows[0][2], "Вид запаса");
assert.equal(preserveCsvRows[0][3], "Тара");
assert.equal(preserveCsvRows.length, 7);
assert.ok(preserveCsvRows.some((row) => row[1] === "Браузерная тушёнка" && row[2] === "Мясные" && row[3] === "Жестяная банка"));

await click('#view [data-action="open-preserve-export"]');
await waitFor("document.querySelectorAll('.export-choice').length === 3");
await installCanvasTextProbe();
await click('[data-action="export-preserve-png"]');
await waitClosed();
const preservePngPath = await waitForDownload("ambar-zapasy-v-podvale-", 8000, ".png");
const preservePng = await fs.readFile(preservePngPath);
assertPngSignature(preservePng);
assert.ok(pngSizeOf(preservePng).width >= 900);
assert.ok(pngSizeOf(preservePng).height > 600);
const preserveProbe = await evaluate("({ texts: window.__exportTexts, fonts: window.__exportFonts })");
assert.ok(preserveProbe.texts.includes("Ассортимент"));
assert.equal(preserveProbe.texts.includes("Запасы"), false, "в заголовке экспорта не должно быть старого названия страницы");

await click('#view [data-action="open-preserve-export"]');
await waitFor("document.querySelectorAll('.export-choice').length === 3");
await click('[data-action="export-preserve-pdf"]');
await waitClosed();
const preservePdfPath = await waitForDownload("ambar-zapasy-v-podvale-", 8000, ".pdf");
const preservePdf = await fs.readFile(preservePdfPath);
assert.equal(preservePdf.subarray(0, 5).toString(), "%PDF-");
assert.ok(pdfPageCount(preservePdf) >= 1);
assertPdfHasRenderedPages(preservePdf);

await switchTab("preserveMore");
await waitFor("document.querySelectorAll('.more-row').length === 4");
assert.deepEqual(
  await evaluate("[...document.querySelectorAll('.more-title')].map((el) => el.textContent.trim())"),
  ["Справочники", "Рецепты", "Инструкция", "Настройки"]
);
await prepareScreenshot("03g-preserve-more.png");
await click('#view [data-action="go-tab"][data-tab="preserveRecipes"]');
await waitFor("document.querySelectorAll('.recipe-card').length === 3");
assert.deepEqual(
  await evaluate("[...document.querySelectorAll('.recipe-name')].map((el) => el.textContent.trim()).sort()"),
  ["Огурцы солёные", "Сок яблочный", "Тушёнка говяжья"]
);
await click('#view [data-action="add-preserve-recipe"]');
await waitFor("document.querySelector('.modal-overlay.is-open #preserve-recipe-form')");
await sleep(320);
assert.equal(
  await evaluate(`(() => {
    const rect = document.getElementById("preserve-recipe-save")?.getBoundingClientRect();
    return Boolean(rect && rect.width > 0 && rect.top >= 0 && rect.bottom <= innerHeight);
  })()`),
  true,
  "кнопка сохранения рецепта должна быть видна без прокрутки"
);
await setValue('#preserve-recipe-form input[name="name"]', "Проверочный компот");
await setValue('#preserve-recipe-form select[name="typeId"]', "preserve_compote");
await setValue('#preserve-recipe-form input[name="outputQty"]', "3");
await setValue('#preserve-recipe-form select[name="outputUnit"]', "шт");
await setValue('#preserve-recipe-form input[name="ingredientName"]', "Яблоки");
await setValue('#preserve-recipe-form input[name="ingredientQty"]', "2");
await setValue('#preserve-recipe-form select[name="ingredientUnit"]', "кг");
await setValue('#preserve-recipe-form textarea[name="steps"]', "Проверить и закатать.");
await click("#preserve-recipe-save");
await waitClosed();
await waitFor("JSON.parse(localStorage.getItem('ambar.v1')).preserveRecipes.length === 4");
state = await stored();
const browserRecipe = state.preserveRecipes.find((recipe) => recipe.name === "Проверочный компот");
assert.ok(browserRecipe);
assert.equal(browserRecipe.typeId, "preserve_compote");
assert.equal(browserRecipe.outputQty, 3);
assert.equal(browserRecipe.outputUnit, "шт");
assert.deepEqual(browserRecipe.ingredients, [{ name: "Яблоки", qty: 2, unit: "кг" }]);
assert.ok((await textOf("#view")).includes("Проверочный компот"));
assert.equal(await evaluate("document.querySelectorAll('.recipe-card').length"), 4);
const recipeOpened = await evaluate(
  `(() => {
    const card = [...document.querySelectorAll('.recipe-card')].find((node) => node.querySelector('.recipe-name')?.textContent.trim() === 'Проверочный компот');
    if (!card) return false;
    card.click();
    return true;
  })()`,
  { userGesture: true }
);
assert.equal(recipeOpened, true);
await waitFor("document.querySelector('.modal-overlay.is-open')");
assert.ok((await evaluate("document.querySelector('.modal-overlay.is-open .sheet-body').innerText")).includes("Яблоки"));
assert.ok((await evaluate("document.querySelector('.modal-overlay.is-open .sheet-body').innerText")).includes("Проверить и закатать."));
await prepareScreenshot("03h-preserve-recipe.png");
await click(".modal-overlay.is-open .sheet-close");
await waitClosed();
await click('#view .back-link');
await waitFor("document.querySelectorAll('.more-row').length === 4");

await click('#view [data-action="go-tab"][data-tab="instruction"]');
await waitFor("document.querySelectorAll('.instruction-card').length === 5");
assert.equal(await evaluate("document.querySelector('#tabbar .tab.is-active')?.dataset.tab"), "preserveMore");
assert.ok(await evaluate("Boolean(document.querySelector('#view .back-link[data-tab=\"preserveMore\"]'))"));
assert.ok((await textOf("#view")).includes("Режим «Запасы»"));
await prepareScreenshot("03i-preserve-instruction.png");
await click('#view .back-link');
await waitFor("document.querySelectorAll('.more-row').length === 4");

await click('#view [data-action="go-tab"][data-tab="preserveDirectories"]');
await waitFor("document.querySelector('.directories-page')");
assert.deepEqual(
  await evaluate("[...document.querySelectorAll('#view .setting-row .directory-row-main strong')].map((el) => el.textContent.trim())"),
  ["Виды запасов", "Тара", "Места хранения"]
);
await click('#view [data-action="open-directory"][data-dir="preserveContainer"]');
await waitFor("document.querySelectorAll('.modal-overlay.is-open .dir-input').length === 9");
assert.ok(await evaluate("[...document.querySelectorAll('.modal-overlay.is-open .dir-input')].some((el) => el.value === 'Жестяная банка')"));
await click(".modal-overlay.is-open .sheet-close");
await waitClosed();
await switchTab("preserves");
await waitFor("document.querySelectorAll('#view .preserve-card').length === 6");

await click('#workspace-switch [data-workspace="alcohol"]');
await waitFor("document.querySelector('.workspace-option.is-active')?.dataset.workspace === 'alcohol'");
await waitFor("document.querySelectorAll('#inventory-results .item-card').length === 10");
assert.deepEqual(
  await evaluate("[...document.querySelectorAll('#tabbar .tab-label')].map((el) => el.textContent.trim())"),
  ["Ассортимент", "Отчёты", "Журнал", "Выдержка", "Прочее"]
);
assert.equal(await textOf(".page-title"), "Ассортимент");
state = await stored();
assert.equal(state.items.length, 10);
assert.equal(state.preserves.length, 6);
assert.equal(state.settings.workspace, "alcohol");
log("3e. Запасы: переключатель режимов, справочник тары, новые виды и иконки, отчёты, экспорт PNG/PDF/CSV, журнал с отменой и возвратом; данные алкоголя не изменились");

// ---------- More → price list automatic data and exports ----------

await switchTab("more");
await click('[data-action="go-tab"][data-tab="prices"]');
await waitFor("document.querySelectorAll('.price-row').length === 6");
const priceListText = await textOf(".price-groups");
assert.ok(priceListText.includes("Яблочный бренди"));
assert.ok(priceListText.includes("Вкус: Яблоки"));
assert.ok(priceListText.includes("2 200 ₽/л"));
assert.ok(priceListText.includes("1 100 ₽ за 0,5 л"));
assert.ok(priceListText.includes("Яблоки + Груша"));
assert.ok(priceListText.includes("Вишня + Шпанка"));
assert.ok((await evaluate("getComputedStyle(document.querySelector('.price-name')).fontFamily")).includes("Bit Cell"));
assert.ok((await evaluate("getComputedStyle(document.querySelector('.price-liter')).fontFamily")).includes("Bit Cell"));
await prepareScreenshot("04-prices.png");

await installCanvasTextProbe();
await click('[data-action="export-prices-png"]');
const pricesPngPath = await waitForDownload("ambar-price-list-", 20000, ".png");
const pricesPng = await fs.readFile(pricesPngPath);
assertPngSignature(pricesPng);
assert.ok(pricesPng.length > 10000);
assert.ok(pngSizeOf(pricesPng).height <= 1900, "компактный прайс-лист в PNG должен быть заметно ниже прежнего");
const priceProbe = await evaluate("({ texts: window.__exportTexts, fonts: window.__exportFonts })");
assert.ok(priceProbe.texts.includes("Прайс-лист"));
assert.ok(priceProbe.texts.some((text) => text.includes("Яблочный бренди")));
assert.equal(priceProbe.fonts.some((font) => font.includes("Bit Cell")), false, "прайс-лист в PNG должен быть без пиксельного шрифта");

await click('[data-action="export-prices-pdf"]');
const pricesPdfPath = await waitForDownload("ambar-price-list-", 20000, ".pdf");
const pricesPdf = await fs.readFile(pricesPdfPath);
assertPdfHasRenderedPages(pricesPdf);
assert.ok(pricesPdf.length > 50000);
assert.equal(pdfPageCount(pricesPdf), 1, "компактный прайс-лист должен помещаться на одну страницу PDF");

await click('[data-action="export-prices-csv"]');
const pricesCsvPath = await waitForDownload("ambar-price-list-", 20000, ".csv");
const pricesCsvRaw = await fs.readFile(pricesCsvPath, "utf8");
assert.ok(pricesCsvRaw.startsWith("\ufeff"));
const priceRows = parseCsv(pricesCsvRaw);
assert.deepEqual(priceRows[0], [
  "Категория",
  "Напиток",
  "Вкусы и ингредиенты",
  "Крепость, %",
  "Цена за литр, ₽",
  "Цена за 0,5 л, ₽"
]);
const brandyPriceRow = priceRows.find((row) => row[1] === "Яблочный бренди");
assert.ok(brandyPriceRow);
assert.equal(brandyPriceRow[0], "Бренди");
assert.equal(brandyPriceRow[2], "Яблоки");
assert.equal(brandyPriceRow[3], "44");
assert.equal(brandyPriceRow[4], "2200");
assert.equal(brandyPriceRow[5], "1100");
assert.equal(priceRows.length, 7);
log("3b. More → Прайс-лист собран из цен и вкусов; компактные PNG/PDF и CSV экспортируются, PDF — одна страница");

// ---------- Inventory exports ----------

await switchTab("inventory");
await waitFor("document.querySelector('.inv-summary')");
assert.equal(await textOf('.inv-toolbar-actions [data-action="open-inventory-export"]'), "Экспорт");
assert.ok((await evaluate("document.querySelector('.inv-toolbar-actions [data-action=\"open-inventory-export\"]').className")).includes("btn-secondary"));
assert.ok((await evaluate("document.querySelector('.inv-toolbar-actions [data-action=\"add-item\"]').className")).includes("btn-primary"));
assert.equal(await evaluate("document.querySelectorAll('.export-bar').length"), 0);
const openInventoryExport = async () => {
  await click('[data-action="open-inventory-export"]');
  await waitFor("document.querySelector('.export-choices')");
};
await installCanvasTextProbe();
await openInventoryExport();
assert.equal(await textOf(".sheet-title"), "Экспорт ассортимента");
assert.ok((await textOf(".sheet-body")).includes("К выгрузке: 10 из 10"));
assert.equal(await evaluate("document.querySelectorAll('.export-choice').length"), 3);
await click('[data-action="export-inventory-png"]');
await waitFor("!document.querySelector('.export-choices')");
const stockPngPath = await waitForDownload("ambar-zapasy-", 30000, ".png");
const stockPng = await fs.readFile(stockPngPath);
assertPngSignature(stockPng);
assert.ok(stockPng.length > 15000);
assert.ok(pngSizeOf(stockPng).height <= 2600, "компактные запасы в PNG должны быть заметно ниже прежнего");
const stockPngLength = stockPng.length;
const stockProbe = await evaluate("({ texts: window.__exportTexts, fonts: window.__exportFonts })");
assert.equal(stockProbe.fonts.some((font) => font.includes("Bit Cell")), false, "выгрузка запасов PNG не должна использовать Bit Cell");
assert.ok(stockProbe.texts.includes("Ассортимент"));
assert.equal(stockProbe.texts.includes("Запасы"), false, "в заголовке экспорта не должно быть старого названия страницы");
assert.ok(stockProbe.texts.includes("Позиции"));
assert.ok(stockProbe.texts.includes("Стоимость запасов"));
assert.ok(stockProbe.texts.includes("Абсолютный спирт"));
assert.equal(stockProbe.texts.includes("Продано"), false, "в выгрузке запасов не должно быть карточки «Продано»");
assert.ok(stockProbe.texts.some((text) => text.includes("Яблочный бренди")));

await openInventoryExport();
await click('[data-action="export-inventory-pdf"]');
await waitFor("!document.querySelector('.export-choices')");
const stockPdfPath = await waitForDownload("ambar-zapasy-", 30000, ".pdf");
const stockPdf = await fs.readFile(stockPdfPath);
assertPdfHasRenderedPages(stockPdf);
assert.ok(stockPdf.length > 50000);
assert.equal(pdfPageCount(stockPdf), 1, "компактные запасы на демо-данных должны помещаться на одну страницу PDF");
assert.equal((await evaluate("window.__exportFonts")).some((font) => font.includes("Bit Cell")), false, "выгрузка запасов PDF не должна использовать Bit Cell");
assert.equal((await evaluate("window.__exportTexts")).includes("Продано"), false);

await openInventoryExport();
await click('[data-action="export-inventory-csv"]');
await waitFor("!document.querySelector('.export-choices')");
const stockCsvPath = await waitForDownload("ambar-zapasy-", 20000, ".csv");
const stockCsvRaw = await fs.readFile(stockCsvPath, "utf8");
assert.ok(stockCsvRaw.startsWith("\ufeff"));
const stockRows = parseCsv(stockCsvRaw);
assert.deepEqual(stockRows[0], [
  "ID",
  "Тип",
  "Название",
  "Категория",
  "Вкусы и ингредиенты",
  "Количество",
  "Единица",
  "Крепость, %",
  "Место хранения",
  "Цена за литр, ₽",
  "Стоимость остатка, ₽",
  "Абсолютный спирт, л",
  "Комментарий",
  "Создано",
  "Обновлено"
]);
assert.equal(stockRows.length, 11);
const brandyStockRow = stockRows.find((row) => row[2] === "Яблочный бренди");
assert.ok(brandyStockRow);
assert.equal(brandyStockRow[1], "Продукт");
assert.equal(brandyStockRow[3], "Бренди");
assert.equal(brandyStockRow[4], "Яблоки");
assert.equal(brandyStockRow[5], "2,45");
assert.equal(brandyStockRow[6], "л");
assert.equal(brandyStockRow[7], "44");
assert.equal(brandyStockRow[9], "2200");
assert.equal(brandyStockRow[10], "5390");
assert.equal(brandyStockRow[11], "1,078");
const rawStockRow = stockRows.find((row) => row[1] === "Сырьё");
assert.ok(rawStockRow);
assert.equal(rawStockRow[9], "");
assert.equal(rawStockRow[10], "");
log("3c. Export запасов скрыт в неакцентной кнопке «Экспорт»; компактные CSV, PNG и PDF содержат данные, а карточки «Продано» нет");

// ---------- Inventory exports respect kind and search filters ----------

await clearDownloads("ambar-zapasy-");
await click('[data-action="filter-kind"][data-kind="raw"]');
await waitFor("document.querySelectorAll('#inventory-results .item-card').length === 4");
await openInventoryExport();
let filteredSheetText = await textOf(".sheet-body");
assert.ok(filteredSheetText.includes("К выгрузке: 4 из 10"));
assert.ok(filteredSheetText.includes("Только сырьё"));
await click('[data-action="export-inventory-csv"]');
await waitFor("!document.querySelector('.export-choices')");
const rawCsvRaw = await fs.readFile(await waitForDownload("ambar-zapasy-", 20000, ".csv"), "utf8");
const rawCsvRows = parseCsv(rawCsvRaw);
assert.equal(rawCsvRows.length, 5);
assert.equal(rawCsvRows.slice(1).every((row) => row[1] === "Сырьё"), true);
assert.equal(rawCsvRows.some((row) => row[2] === "Яблочный бренди"), false);

await clearDownloads("ambar-zapasy-");
await installCanvasTextProbe();
await openInventoryExport();
await click('[data-action="export-inventory-png"]');
await waitFor("!document.querySelector('.export-choices')");
const rawPng = await fs.readFile(await waitForDownload("ambar-zapasy-", 30000, ".png"));
assertPngSignature(rawPng);
assert.ok(rawPng.length < stockPngLength, "картинка только с сырьём должна быть меньше полной выгрузки");
const rawProbe = await evaluate("({ texts: window.__exportTexts, fonts: window.__exportFonts })");
assert.ok(rawProbe.texts.some((text) => text.includes("Фильтр: Только сырьё")));
assert.ok(rawProbe.texts.includes("Сырьё"));
assert.equal(rawProbe.texts.includes("Продукты"), false);
assert.equal(rawProbe.texts.some((text) => text.includes("Яблочный бренди")), false);
assert.equal(rawProbe.fonts.some((font) => font.includes("Bit Cell")), false);

await clearDownloads("ambar-zapasy-");
await setValue("#inventory-search", "Сахар");
await waitFor("document.querySelectorAll('#inventory-results .item-card').length === 1");
await openInventoryExport();
filteredSheetText = await textOf(".sheet-body");
assert.ok(filteredSheetText.includes("К выгрузке: 1 из 10"));
assert.ok(filteredSheetText.includes("Только сырьё"));
assert.ok(filteredSheetText.includes("Поиск: «Сахар»"));
await click('[data-action="export-inventory-csv"]');
await waitFor("!document.querySelector('.export-choices')");
const searchCsvRaw = await fs.readFile(await waitForDownload("ambar-zapasy-", 20000, ".csv"), "utf8");
const searchCsvRows = parseCsv(searchCsvRaw);
assert.equal(searchCsvRows.length, 2);
assert.equal(searchCsvRows[1][2], "Сахар");

await setValue("#inventory-search", "нет такого напитка");
await waitFor("document.querySelectorAll('#inventory-results .item-card').length === 0 && document.querySelector('#inventory-results .empty')");
await openInventoryExport();
assert.ok((await textOf(".sheet-body")).includes("По текущим фильтрам ничего не найдено"));
assert.equal(await evaluate("document.querySelectorAll('.export-choice:disabled').length"), 3);
await click(".modal-overlay:last-child .sheet-close");
await waitClosed();
await click('[data-action="reset-inventory-filters"]');
await waitFor("document.querySelectorAll('#inventory-results .item-card').length === 10");
log("3d. Экспорт запасов учитывает выбранный вид и поиск; при пустом результате кнопки выгрузки отключены");

// ---------- Reports page ----------

await switchTab("reports");
await waitFor("document.querySelector('.kpi-grid') && document.querySelectorAll('.chart-card').length === 4");
assert.equal(await evaluate("document.querySelectorAll('.kpi-card').length"), 4);
assert.ok((await textOf(".kpi-card:nth-child(1) .kpi-value")).includes("28 865"));
assert.ok((await textOf(".kpi-card:nth-child(2) .kpi-value")).includes("3 500"));
assert.ok((await textOf(".kpi-card:nth-child(3) .kpi-value")).includes("1,75"));
assert.ok((await textOf(".kpi-card:nth-child(4) .kpi-value")).includes("2 000"));
assert.equal(await evaluate(`document.querySelectorAll('section[aria-label="Запасы по видам"] .legend-item').length`), 6);
assert.equal(await evaluate(`document.querySelectorAll('section[aria-label="Продажи по видам"] .bar-row').length`), 2);
assert.equal(await evaluate(`document.querySelectorAll('section[aria-label="Выручка по месяцам"] .month-col').length`), 6);
assert.equal(await evaluate(`document.querySelectorAll('section[aria-label="Где хранятся напитки"] .bar-row').length`), 3);
const distinctColors = await evaluate(`(() => {
  const colors = new Set();
  document.querySelectorAll('.bar-fill').forEach((el) => colors.add(el.style.background));
  document.querySelectorAll('.donut-svg circle').forEach((el) => { if (el.getAttribute('stroke') && !el.getAttribute('stroke').startsWith('var(')) colors.add(el.getAttribute('stroke')); });
  return colors.size;
})()`);
assert.ok(distinctColors >= 5, `ожидались цветные диаграммы, цветов: ${distinctColors}`);
assert.ok((await textOf(".sales-list")).includes("Яблочный бренди"));
const brandyBalanceCard = await evaluate(`(() => [...document.querySelectorAll('.cat-kpi')].find((card) => card.querySelector('.cat-name')?.textContent.trim() === 'Бренди')?.innerText.replace(/\\s+/g, ' ').trim() || '')()`);
assert.ok(brandyBalanceCard.includes("Стоимость: 5 390 ₽"));
await prepareScreenshot("04-reports.png");
await click('[data-action="report-metric"][data-metric="volume"]');
await sleep(180);
assert.equal(await textOf(".donut-center strong"), "34,2");
log("4. Reports: KPI, colorful donut, sales-by-kind bars, monthly chart, storage chart and sales history");

await clickByText(".cat-kpi", "Бренди");
await waitFor("document.querySelector('.inventory-list-section')");
assert.equal(await evaluate("document.querySelector('#filter-category').value"), "prod_brandy");
assert.equal(await evaluate("document.querySelectorAll('#inventory-results .item-card').length"), 1);
await click('[data-action="reset-inventory-filters"]');
await sleep(180);
log("5. Category card in Reports opens filtered stock list");

// ---------- Sale operation (including comma decimals) ----------

await clickItemMenu("Яблочный бренди");
await clickByText(".menu-row", "Продано");
await waitFor("document.querySelector('#sale-form')");
assert.equal(await evaluate("document.querySelector('#sale-form [name=\"pricePerLiter\"]').value"), "2200");
await clickByText(".preset-chip", "−0,5 л");
assert.equal(await evaluate("document.querySelector('#sale-form [name=\"amount\"]').value"), "0,5");
assert.ok((await textOf("#sale-preview")).includes("1 100 ₽"));
await prepareScreenshot("05-sale-form.png");
await submit("#sale-form");
await waitClosed();
await sleep(250);
state = await stored();
assert.equal(state.items.find((item) => item.name === "Яблочный бренди").qty, 1.95);
assert.equal(state.sales.length, 4);
assert.equal(state.operations[0].type, "sale");
assert.equal(state.operations[0].meta.amount, 1100);

await clickItemMenu("Кальвадос молодой");
await clickByText(".menu-row", "Продано");
await waitFor("document.querySelector('#sale-form')");
await setValue('#sale-form [name="amount"]', "0,25");
await setValue('#sale-form [name="pricePerLiter"]', "1900,5");
await sleep(120);
assert.equal(await textOf("#sale-preview strong"), "475,13 ₽");
await submit("#sale-form");
await waitClosed();
await sleep(250);
state = await stored();
assert.equal(state.items.find((item) => item.name === "Кальвадос молодой").qty, 4.25);
assert.equal(state.sales.length, 5);
assert.equal(state.sales[0].amount, 475.13);
log("6. «Продано»: partial sales, revenue, comma decimals (0,25 and 1900,5) work");

await switchTab("reports");
await waitFor("document.querySelector('.kpi-grid')");
assert.ok((await textOf(".kpi-card:nth-child(2) .kpi-value")).includes("5 075,13"));
assert.ok((await textOf(".kpi-card:nth-child(3) .kpi-value")).includes("2,5"));
await sleep(200);
await prepareScreenshot("06-reports-after-sales.png");

// ---------- Add/edit form: 3 rows, price, comma values, kind switch width ----------

await switchTab("inventory");
await click('[data-action="add-item"]');
await waitFor("document.querySelector('#item-form')");
const structure = await evaluate(`(() => {
  const form = document.querySelector('#item-form');
  const direct = [...form.children];
  const rows = [...form.querySelectorAll('.field-row')];
  return {
    nameFirst: Boolean(direct[0]?.classList.contains('field') && direct[0].querySelector('input[name="name"]')),
    row2: Boolean(rows[0]?.querySelector('[data-kind-option]') && rows[0]?.querySelector('select[name="category"]')),
    row3: Boolean(rows[1]?.querySelector('select[name="unit"]') && rows[1]?.querySelector('input[name="qty"]')),
    priceVisible: !document.querySelector('#price-field').classList.contains('is-hidden'),
    ingredientsVisible: !document.querySelector('#ingredients-field').classList.contains('is-hidden'),
    nameRequired: direct[0].querySelector('input[name="name"]').required,
    qtyType: rows[1].querySelector('input[name="qty"]').type,
    qtyInputMode: rows[1].querySelector('input[name="qty"]').getAttribute('inputmode')
  };
})()`);
assert.equal(structure.nameFirst, true);
assert.equal(structure.row2, true);
assert.equal(structure.row3, true);
assert.equal(structure.priceVisible, true);
assert.equal(structure.ingredientsVisible, true);
assert.equal(structure.nameRequired, false);
assert.equal(structure.qtyType, "text");
assert.equal(structure.qtyInputMode, "decimal");
const kindFits = () => evaluate(`(() => { const el = document.querySelector('#item-form .kind-switch'); const parent = el.parentElement; const a = el.getBoundingClientRect(); const b = parent.getBoundingClientRect(); return a.left >= b.left - 0.6 && a.right <= b.right + 0.6 && el.scrollWidth <= el.clientWidth + 1; })()`);
assert.equal(await kindFits(), true);
const kindLabelsFit = () => evaluate("[...document.querySelectorAll('#item-form .kind-option span')].every((span) => span.scrollWidth <= span.clientWidth + 1)");
assert.equal(await kindLabelsFit(), true, "подписи Продукт и Сырьё должны быть видны полностью");
await send("Emulation.setDeviceMetricsOverride", { width: 320, height: 720, deviceScaleFactor: 2, mobile: true });
await sleep(200);
assert.equal(await kindFits(), true, "переключатель Вид не должен вылезать на узком экране");
assert.equal(await kindLabelsFit(), true, "подписи Продукт и Сырьё должны быть видны полностью и на 320 px");
const narrowToolbar = await evaluate(`(() => {
  const bar = document.querySelector('.inv-toolbar');
  const text = bar.children[0];
  const buttons = [...bar.querySelectorAll('.inv-toolbar-actions .btn')];
  return {
    textFullWidth: Math.abs(text.getBoundingClientRect().width - bar.getBoundingClientRect().width) <= 2,
    buttonsFit: buttons.length === 2 && buttons.every((button) => button.getBoundingClientRect().right <= innerWidth - 8 && button.getBoundingClientRect().left >= 0)
  };
})()`);
assert.equal(narrowToolbar.textFullWidth, true, "на 320 px описание запасов тоже должно занимать всю ширину");
assert.equal(narrowToolbar.buttonsFit, true, "кнопки Экспорт и Добавить должны помещаться на 320 px");
await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await sleep(200);
await prepareScreenshot("07-item-form.png");
await setValue('#item-form [name="qty"]', "1,5");
await setValue('#item-form [name="abv"]', "42,5");
await setValue('#item-form [name="pricePerLiter"]', "1 800,50");
await setValue('#item-form [name="locationId"]', "loc_pantry");
await clickByText(".ingredient-chip", "Яблоки");
await clickByText(".ingredient-chip", "Шпанка");
assert.ok((await textOf("#ingredient-picker-hint")).includes("Яблоки"));
assert.ok((await textOf("#ingredient-picker-hint")).includes("Шпанка"));
await submit("#item-form");
await waitClosed();
await waitFor("JSON.parse(localStorage.getItem('ambar.v1')).items.length === 11");
state = await stored();
const addedProduct = state.items.find((item) => item.kind === "product" && item.qty === 1.5 && item.pricePerLiter === 1800.5);
assert.ok(addedProduct);
assert.equal(addedProduct.name, "Бренди");
assert.equal(addedProduct.abv, 42.5);
assert.equal(addedProduct.locationId, "loc_pantry");
assert.deepEqual(addedProduct.ingredientIds, ["ing_apple", "ing_shpanka"]);

await clickItemMenu("Бренди");
await clickByText(".menu-row", "Изменить");
await waitFor("document.querySelector('#item-form')");
assert.equal(await evaluate("document.querySelector('#item-form [name=\"qty\"]').value"), "1,5");
assert.equal(await evaluate("document.querySelector('#item-form [name=\"abv\"]').value"), "42,5");
assert.equal(await evaluate("document.querySelector('#item-form [name=\"pricePerLiter\"]').value"), "1800,5");
assert.equal(await evaluate("document.querySelectorAll('#item-form .ingredient-chip.is-active').length"), 2);
await click(".modal-overlay:last-child .sheet-close");
await waitClosed();

await click('[data-action="add-item"]');
await waitFor("document.querySelector('#item-form')");
await click('#item-form [data-kind-option="raw"]');
await sleep(100);
assert.equal(await evaluate("document.querySelector('#price-field').classList.contains('is-hidden')"), true);
assert.equal(await evaluate("document.querySelector('#ingredients-field').classList.contains('is-hidden')"), true);
await setValue('#item-form [name="category"]', "raw_apples");
await setValue('#item-form [name="unit"]', "кг");
await setValue('#item-form [name="qty"]', "2,5");
await setValue('#item-form [name="name"]', "");
await setValue('#item-form [name="locationId"]', "loc_bath");
await submit("#item-form");
await waitClosed();
await waitFor("JSON.parse(localStorage.getItem('ambar.v1')).items.length === 12");
state = await stored();
const addedRaw = state.items.find((item) => item.kind === "raw" && item.category === "raw_apples" && item.qty === 2.5);
assert.ok(addedRaw);
assert.equal(addedRaw.name, "Яблоки");
assert.equal(addedRaw.pricePerLiter, null);
assert.deepEqual(addedRaw.ingredientIds, []);
log("7. Form: three rows, optional name, price per litre, comma decimals and narrow-screen kind switch work");

// ---------- Calculator with comma decimals, other sections ----------

await switchTab("more");
await click('[data-action="go-tab"][data-tab="calc"]');
await waitFor("document.querySelectorAll('.calc-card').length === 6");
assert.ok(await evaluate("Boolean(document.querySelector('.back-link'))"), "у страницы расчёта должна быть кнопка возврата в «Прочее»");
assert.equal(await evaluate("document.querySelector('#tabbar .tab.is-active')?.dataset.tab"), "more");
await click('[data-action="open-calc"][data-calc="dilute"]');
await waitFor("document.querySelector('#calc-form')");
await setValue('#calc-form [name="volumeL"]', "2,5");
await setValue('#calc-form [name="strengthPct"]', "60,5");
await setValue('#calc-form [name="targetPct"]', "40");
await sleep(150);
assert.equal(await evaluate("document.querySelector('#calc-result').classList.contains('is-error')"), false);
assert.equal(await evaluate("document.querySelector('#calc-form [name=\"volumeL\"]').type"), "text");
await prepareScreenshot("08-calculator.png");
await click(".modal-overlay:last-child .sheet-close");
await waitClosed();
await switchTab("journal");
await waitFor("document.querySelectorAll('.journal-card').length >= 8");
assert.ok((await evaluate("document.querySelectorAll('.journal-card.type-sale').length")) >= 2);
const undoId = await evaluate(`document.querySelector('.journal-card.type-out .journal-undo')?.dataset.id || ''`);
assert.ok(undoId, "в журнале должна быть кнопка отмены расходной операции");
await click(`[data-action="undo-operation"][data-id="${undoId}"]`);
await sleep(250);
state = await stored();
assert.equal(state.operations.find((op) => op.id === undoId).meta.undone, true);
assert.ok((await evaluate("document.querySelectorAll('.journal-card.is-undone .journal-redo').length")) >= 1);
await click(`[data-action="redo-operation"][data-id="${undoId}"]`);
await sleep(250);
state = await stored();
assert.equal(state.operations.find((op) => op.id === undoId).meta.undone, undefined);
assert.equal(await evaluate("document.querySelectorAll('.journal-card.is-undone').length"), 0);
log("6b. Undo and redo/return of an operation work from the journal interface");
await sleep(160);
await prepareScreenshot("09-journal.png");
await switchTab("more");
await click('[data-action="go-tab"][data-tab="recipes"]');
await waitFor("document.querySelectorAll('.recipe-card').length === 2");
await switchTab("aging");
await waitFor("document.querySelectorAll('.aging-card').length === 3");
const agingCardsText = await textOf(".list-stack");
assert.ok(agingCardsText.includes("Стеклянный бутыль"));
assert.ok(agingCardsText.includes("Бочка"));
assert.ok(agingCardsText.includes("Бутылка"));
await click('[data-action="add-aging"]');
await waitFor("document.querySelector('#aging-form')");
assert.equal(await evaluate("document.querySelector('#aging-form [name=\"vessel\"]').value"), "barrel");
const vesselOptionLabels = await evaluate("[...document.querySelectorAll('#aging-form [name=\"vessel\"] option')].map((option) => option.textContent.trim())");
for (const label of ["Не указано", "Бочка", "Бутылка", "Стеклянный бутыль", "Банка", "Пластиковая тара", "Нержавеющая ёмкость", "Керамическая ёмкость", "Другое"]) {
  assert.ok(vesselOptionLabels.includes(label), `нет варианта тары: ${label}`);
}
await setValue('#aging-form [name="name"]', "Тестовая выдержка в пластике");
await setValue('#aging-form [name="vessel"]', "plastic");
await setValue('#aging-form [name="durationDays"]', "5");
await submit("#aging-form");
await waitFor("document.querySelectorAll('.aging-card').length === 4");
state = await stored();
const vesselAging = state.aging.find((entry) => entry.name === "Тестовая выдержка в пластике");
assert.ok(vesselAging);
assert.equal(vesselAging.vessel, "plastic");
assert.ok((await textOf(".list-stack")).includes("Пластиковая тара"));
await click(`[data-action="open-aging"][data-id="${vesselAging.id}"]`);
await waitFor("document.querySelector('.sheet-body')");
assert.ok((await textOf(".sheet-body")).includes("В чём выдерживается"));
assert.ok((await textOf(".sheet-body")).includes("Пластиковая тара"));
await prepareScreenshot("08-aging-detail.png");
await click(".modal-overlay:last-child .sheet-close");
await waitClosed();
log("6c. Выдержка показывает тару, форму и детали: бочка, бутылка, бутыль, банка, пластик и другие варианты");

// Dark theme.
await switchTab("inventory");
await click("#theme-toggle");
await waitFor("document.documentElement.dataset.theme === 'dark'");
assert.equal(await evaluate("getComputedStyle(document.body).backgroundColor"), "rgb(12, 12, 14)");
await switchTab("reports");
await waitFor("document.querySelector('.kpi-grid')");
await sleep(200);
await prepareScreenshot("10-reports-dark.png");
await click("#theme-toggle");
await waitFor("document.documentElement.dataset.theme === 'light'");

// Directory deletion of used entries + backup / clear / import.
await switchTab("more");
await waitFor("document.querySelectorAll('.more-row').length === 6");
await click('[data-action="go-tab"][data-tab="directories"]');
await waitFor("document.querySelector('.directories-page')");
await click('[data-action="open-directory"][data-dir="storage"]');
await waitFor("document.querySelector('.dir-editor')");
assert.equal(await evaluate("[...document.querySelectorAll('.dir-delete')].every((button) => !button.disabled)"), true);
await click('[data-dir-delete="loc_cellar"]');
await waitFor("!document.querySelector('[data-dir-delete=\"loc_cellar\"]')");
state = await stored();
assert.equal(state.directories.storage.some((entry) => entry.id === "loc_cellar"), false);
assert.equal(state.items.some((item) => item.locationId === "loc_cellar"), false, "после удаления места хранения позиции должны остаться без места");
await click(".modal-overlay:last-child .sheet-close");
await waitClosed();
await click("#settings-btn");
await waitFor("document.querySelector('#settings-modal')");
assert.equal(await evaluate("document.querySelectorAll('#settings-modal [data-action=\"open-directory\"]').length"), 0);
await click('[data-action="export-backup"]');
const backupPath = await waitForDownload("ambar-backup-");
const backup = JSON.parse(await fs.readFile(backupPath, "utf8"));
assert.equal(backup.version, 6);
assert.equal(backup.data.items.length, 12);
assert.equal(backup.data.sales.length, 5);
assert.equal(backup.data.preserves.length, 6);
assert.equal(backup.data.preserveOperations.length, 8);
assert.equal(backup.data.preserveRecipes.length, 4);
assert.equal(backup.data.directories.preserveType.length, 10);
assert.equal(backup.data.directories.preserveContainer.length, 9);
assert.equal(backup.data.directories.product.some((entry) => entry.icon && entry.color), true);
await click(".modal-overlay:last-child .sheet-close");
await waitClosed();
await click("#settings-btn");
await waitFor("document.querySelector('#settings-modal')");
await click('[data-action="clear-all"]');
await waitFor("document.querySelector('[data-confirm=\"ok\"]')");
await click('[data-confirm="ok"]');
await waitClosed();
await sleep(220);
state = await stored();
assert.equal(state.items.length, 0);
assert.equal(state.sales.length, 0);
await click("#settings-btn");
await waitFor("document.querySelector('#settings-modal')");
await setFileInput("#import-file", backupPath);
await waitFor("JSON.parse(localStorage.getItem('ambar.v1')).items.length === 12", 8000);
await waitClosed();
await sleep(220);
state = await stored();
assert.equal(state.sales.length, 5);
assert.equal(state.preserves.length, 6);
assert.equal(state.preserveOperations.length, 8);
assert.equal(state.preserveRecipes.length, 4);
log("8. Directories live in «Прочее»; backup v6 with prices, sales, preserves and styled directories exports, clears and imports");

// ---------- Offline and single-file PC ----------

await switchTab("inventory");
await waitFor("document.querySelector('.inv-summary')");
if (!(await evaluate("!!navigator.serviceWorker.controller"))) {
  await reloadAndWait(false);
  await waitFor("document.querySelector('.inv-summary')", 8000);
  await sleep(250);
}
assert.equal(await evaluate("!!navigator.serviceWorker.controller"), true);
await send("Network.emulateNetworkConditions", { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
const offlineStarted = Date.now();
await reloadAndWait(false);
await waitFor("document.querySelector('.inv-summary')", 8000);
await sleep(300);
assert.equal(await evaluate("navigator.onLine"), false);
assert.equal(await evaluate("JSON.parse(localStorage.getItem('ambar.v1')).items.length"), 12);
log("9. Offline reload from Home Screen cache works; load time ms:", Date.now() - offlineStarted);
await prepareScreenshot("11-offline.png");

// PC single-file build opened directly from disk, with network disabled.
await send("Page.navigate", { url: "file:///D:/deepseek-harness/run-tracker/ambar.html" });
await waitFor("document.querySelector('.inv-summary') && document.documentElement.dataset.singleFile === 'true'", 10000);
await sleep(350);
assert.equal(await evaluate("document.querySelectorAll('#tabbar .tab').length"), 5);
assert.equal(await evaluate("Boolean(document.querySelector('link[rel=\"manifest\"]'))"), false);
assert.equal(await evaluate("document.querySelectorAll('.summary-item').length"), 4);
log("10. Single file ambar.html opens directly from disk with no network and no manifest dependency");
await prepareScreenshot("12-single-file.png");
await send("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });

const exceptions = cdp.events.exceptions;
const consoleErrors = cdp.events.console.filter((entry) => entry.type === "error");
log("Runtime exceptions:", exceptions.length);
for (const entry of exceptions) log(entry.exceptionDetails?.exception?.description || JSON.stringify(entry));
log("Console errors:", consoleErrors.length);
for (const entry of consoleErrors) log(JSON.stringify(entry.args?.map((arg) => arg.value || arg.description)));
assert.equal(exceptions.length, 0, "Unexpected runtime exceptions");
assert.equal(consoleErrors.length, 0, "Unexpected console errors");
log("ALL v2.5.0 BROWSER CHECKS PASSED");
cdp.close();
setTimeout(() => process.exit(0), 200);

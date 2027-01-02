import * as S from "./store.js";
import * as C from "./calc.js";

// ---------- Icons ----------

const ICONS = {
  inventory:
    '<rect x="3" y="4" width="18" height="4" rx="1.2"/><path d="M5 8v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/>',
  journal:
    '<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r=".9"/><circle cx="4" cy="12" r=".9"/><circle cx="4" cy="18" r=".9"/>',
  calc:
    '<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8 7h8M8.5 11h.01M12 11h.01M15.5 11h.01M8.5 15h.01M12 15h.01M15.5 15h.01M8.5 18h.01M12 18h.01M15.5 18h.01"/>',
  recipes:
    '<path d="M5 4.5A2.5 2.5 0 0 1 7.5 2H19v18H7.5A2.5 2.5 0 0 0 5 22V4.5Z"/><path d="M5 4.5A2.5 2.5 0 0 0 7.5 7H19"/><path d="M9 11h6M9 15h4"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.7 2.7 0 1 1 4.5 2c-.7.5-1.4 1-1.4 2.3"/><circle cx="12" cy="17" r=".9" fill="currentColor"/>',
  aging: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  settings:
    '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  arrowLeft: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  sort: '<path d="M8 5v14M5 8l3-3 3 3M16 19V5M13 16l3 3 3-3"/>',
  more: '<circle cx="5" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="19" cy="12" r="1.5" fill="currentColor"/>',
  cube: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>',
  bottle:
    '<path d="M10 2.5h4v4l2.3 3.2a4 4 0 0 1 .7 2.3v6.5a2.5 2.5 0 0 1-2.5 2.5h-5A2.5 2.5 0 0 1 7 18.5V12a4 4 0 0 1 .7-2.3L10 6.5v-4Z"/><path d="M7 12.5h10M8.5 16h7"/>',
  jar: '<path d="M7 3h10M8 3v3M16 3v3M6 9a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3V9Z"/><path d="M6 12h12"/>',
  barrel:
    '<ellipse cx="12" cy="5" rx="6" ry="2.5"/><path d="M6 5v14c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5V5"/><path d="M6 10c1.7 1 3.7 1.5 6 1.5s4.3-.5 6-1.5M6 15c1.7 1 3.7 1.5 6 1.5s4.3-.5 6-1.5"/>',
  apple:
    '<path d="M12 8c-2-2.5-6-1.5-6 3 0 4 3 8 5 8 .8 0 1.2-.4 1-.4s.2.4 1 .4c2 0 5-4 5-8 0-4.5-4-5.5-6-3Z"/><path d="M12 8c0-2 1-3.5 3-4"/>',
  home: '<path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9L12 3Z"/>',
  cash: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M7 9v.01M17 15v.01"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
  redo: '<path d="m15 14 5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>',
  cocktail: '<path d="M4 4h16l-8 9-8-9Z"/><path d="M12 13v6M8 21h8"/><path d="M16 4l4-2"/>',
  tumbler: '<path d="M6 4h12l-1 16H7L6 4Z"/><path d="M7 10h10"/>',
  champagne: '<path d="M8 3h8l-1 9a3 3 0 0 1-6 0L8 3Z"/><path d="M12 15v5M9 21h6"/>',
  mug: '<path d="M5 6h12v11a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V6Z"/><path d="M17 8h2a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-2"/><path d="M8 10h6"/>',
  decanter: '<path d="M10 3h4v4l4 6a6 6 0 0 1-5 9h-2a6 6 0 0 1-5-9l4-6V3Z"/><path d="M8 14h8"/>',
  cherry: '<circle cx="8" cy="16" r="3.2"/><circle cx="16" cy="16" r="3.2"/><path d="M8 13c0-4 2-7 7-10M16 13c0-3 1-6 4-8"/>',
  strawberry: '<path d="M12 21c-4-3-7-6-7-10a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4-3 7-7 10Z"/><path d="M9 4h6M12 4V2"/><path d="M10 11h.01M14 11h.01M11 15h.01M15 15h.01M12 8h.01"/>',
  berry: '<circle cx="12" cy="8" r="2"/><circle cx="8" cy="11.5" r="2"/><circle cx="16" cy="11.5" r="2"/><circle cx="10" cy="15.5" r="2"/><circle cx="14" cy="15.5" r="2"/><circle cx="12" cy="19" r="2"/><path d="M12 6c1-2 3-3 5-3"/>',
  pear: '<path d="M12 3c0 3-2 4-3 6-3 4-4 8-2 10 2 2 6 2 8 0 2-2 1-6-2-10-1-2-3-3-3-6Z"/><path d="M12 3c1-1 3-1 4 1"/>',
  plum: '<circle cx="12" cy="15" r="6"/><path d="M12 9c0-3 2-5 5-6"/><path d="M9 13c0-1 1-2 2-2"/>',
  honey: '<path d="M7 9h10l1 10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L7 9Z"/><path d="M8 9V6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v3"/><path d="M9 13h6"/>',
  leaf: '<path d="M5 21c5-2 9-6 12-12"/><path d="M9 13c-2-1-3-3-3-5 2 0 4 1 5 3M13 9c-1-2 0-4 2-6 1 2 1 4-1 6M15 17c2 0 4-1 5-3-2-1-4-1-6 1"/>',
  reports: '<path d="M5 20V10M12 20V4M19 20v-8"/>',
  bubbles:
    '<circle cx="8" cy="15" r="3.5"/><circle cx="15.5" cy="9" r="2.5"/><circle cx="17" cy="17" r="1.5"/><circle cx="7" cy="7" r="1.2"/>',
  grain:
    '<path d="M12 21V8"/><path d="M12 8c0-3 2-5 4-5 0 3-2 5-4 5ZM12 8c0-3-2-5-4-5 0 3 2 5 4 5ZM12 13c0-3 2-5 4-5 0 3-2 5-4 5ZM12 13c0-3-2-5-4-5 0 3 2 5 4 5ZM12 18c0-3 2-5 4-5 0 3-2 5-4 5ZM12 18c0-3-2-5-4-5 0 3 2 5 4 5Z"/>',
  grapes:
    '<circle cx="9" cy="8" r="2.1"/><circle cx="15" cy="8" r="2.1"/><circle cx="12" cy="12" r="2.1"/><circle cx="8" cy="14.5" r="2.1"/><circle cx="16" cy="14.5" r="2.1"/><circle cx="12" cy="18" r="2.1"/><path d="M12 4.5c1.5-2 4-2.5 5.5-1.5"/>',
  droplet: '<path d="M12 3s6 6.2 6 10.5A6 6 0 0 1 6 13.5C6 9.2 12 3 12 3Z"/>',
  flask:
    '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-9V3"/><path d="M8 16h8"/>',
  glass: '<path d="M5 3h14l-6 9v7"/><path d="M8 21h8"/><path d="M8 3l4 6 4-6"/>',
  archive:
    '<rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8"/><path d="M9 12h6"/>',
  tag: '<path d="M20 13 13 20l-9-9V4h7l9 9Z"/><circle cx="8" cy="8" r="1.3"/>',
  pin: '<path d="M12 21s7-5.2 7-11a7 7 0 1 0-14 0c0 5.8 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
  pie: '<path d="M12 3a9 9 0 1 0 9 9h-9V3Z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15V3.5Z"/>',
  bars: '<path d="M5 20V10M12 20V4M19 20v-8"/>',
  folder:
    '<path d="M3 7.5A2 2 0 0 1 5 5.5h4.5l2 2H19a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9Z"/>',
  edit: '<path d="M4 20h4l11-11-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
  transfer: '<path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/>',
  arrowDown: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12l4 4 4-4"/>',
  arrowUp: '<circle cx="12" cy="12" r="9"/><path d="M12 16V8M8 12l4-4 4 4"/>',
  alert: '<path d="M12 3 2.5 20h19L12 3Z"/><path d="M12 9v5M12 17h.01"/>',
  export: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
  import: '<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>',
  sparkles:
    '<path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3ZM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z"/>',
  calendar:
    '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M8 3v4M16 3v4M3 10h18"/><path d="M8 14h2M14 14h2M8 17h2M14 17h2"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 2.6 2.6L16 9.2"/>',
  absolute:
    '<path d="M12 3s6 6.2 6 10.5A6 6 0 0 1 6 13.5C6 9.2 12 3 12 3Z"/><path d="M9.5 14h5"/>',
  blend: '<circle cx="9" cy="12" r="5.5"/><circle cx="15" cy="12" r="5.5"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/><path d="m3 17 9 4 9-4"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  dot: '<circle cx="12" cy="12" r="2"/>',
  plastic_bottle:
    '<path d="M10 2.5h4v2.8l1.5 1.8c.3.4.5.9.5 1.4V19a2.5 2.5 0 0 1-2.5 2.5h-3A2.5 2.5 0 0 1 8 19V8.5c0-.5.2-1 .5-1.4L10 5.3V2.5Z"/><path d="M8 10h8M8 14h8M8 18h8"/><path d="M10 2.5h4"/>',
  juice_bottle:
    '<path d="M9.5 2.5h5v3.2l2.2 3.4c.2.3.3.7.3 1.1v9.3a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V10.2c0-.4.1-.8.3-1.1l2.2-3.4V2.5Z"/><rect x="8.5" y="11" width="7" height="5" rx="1"/><path d="M11 13h2"/>',
  demijohn:
    '<path d="M9 3h6M10 3v3c0 1-.4 1.8-1.2 2.5C6.5 10.5 5 13 5 15.5 5 19 8 21 12 21s7-2 7-5.5c0-2.5-1.5-5-3.8-7C14.4 7.8 14 7 14 6V3"/><path d="M9 5.5H7M15 5.5h2"/><path d="M7 15h10M8 18h8"/>',
  jug:
    '<path d="M7 4h6l1.5 4c1.5 1.5 2.5 3.5 2.5 6 0 3.5-3 6-7 6s-7-2.5-7-6c0-2.5 1-4.5 2.5-6L7 4Z"/><path d="M14.5 9c2 .5 3.5 2 3.5 4.5S16.5 18 14.5 18"/><path d="M6 15h8"/>',
  can:
    '<ellipse cx="12" cy="6" rx="6" ry="2.5"/><path d="M6 6v12c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5V6"/><path d="M6 10c1.7 1 3.7 1.5 6 1.5s4.3-.5 6-1.5"/><path d="M9 15h6"/>',
  bag:
    '<path d="M7 6h10l1.5 14a2 2 0 0 1-2 2H7.5a2 2 0 0 1-2-2L7 6Z"/><path d="M9 6V4a3 3 0 0 1 6 0v2"/><path d="M9 10h6"/>',
  crate:
    '<rect x="3" y="7" width="18" height="13" rx="1.5"/><path d="M3 11h18M3 15h18M7 7v13M12 7v13M17 7v13"/><path d="M5 4h14"/>',
  bucket:
    '<path d="M5 8h14l-1.3 11.2a1.8 1.8 0 0 1-1.8 1.6H8.1a1.8 1.8 0 0 1-1.8-1.6L5 8Z"/><path d="M8 8V6a4 4 0 0 1 8 0v2"/><path d="M6 11.5h12"/>',
  peach:
    '<path d="M12 7.5c-1.5-1.7-4.5-2-6.5.5C3.5 10.5 4 15 7.5 18c2 1.7 3.5 2.5 4.5 2.5s2.5-.8 4.5-2.5C20 15 20.5 10.5 18.5 8c-2-2.5-5-2.2-6.5-.5Z"/><path d="M12 7.5c0-2 .7-3.5 2.5-4.5M12 7.5c-.5 2.2-.5 4.8 0 7.5"/><path d="M16 4.5c1-.5 2-.5 3 0"/>',
  apricot:
    '<circle cx="12" cy="14" r="6.5"/><path d="M12 7.5c0-2 .8-3.5 2.5-4.5M12 7.5c-1.2-.6-2.2-1.5-3-3"/><path d="M12 9c-1.8 1.4-2.8 3.2-3 5.5"/>',
  citrus:
    '<circle cx="12" cy="13" r="7.5"/><path d="M12 5.5V4M12 5.5c1.2-1.5 2.8-2 4.7-1.5"/><path d="M12 13h7.5M12 13L7 18.5M12 13l5 5.5M12 13l-5-5.5M12 13v7.5"/>',
  watermelon:
    '<path d="M3 12h18a9 9 0 0 1-18 0Z"/><path d="M6 14.5c1.4 2.4 3.6 4 6 4s4.6-1.6 6-4"/><path d="M9.2 16h.01M12 17h.01M14.8 16h.01"/>',
  melon:
    '<ellipse cx="12" cy="13" rx="7" ry="8"/><path d="M12 5c-2 3-2 13 0 16M8.3 6.3c1 3.7 1 9.7 0 13.4M15.7 6.3c-1 3.7-1 9.7 0 13.4"/><path d="M12 5c.8-1.5 2-2.5 4-3"/>',
  pineapple:
    '<ellipse cx="12" cy="14.5" rx="5.5" ry="6.5"/><path d="M12 8V3.5M10 7.2C9.5 5 8.3 3.5 6.5 2.5M14 7.2c.5-2.2 1.7-3.7 3.5-4.7"/><path d="M7 11.5l10 5M7 15.5l8.5 4M9.2 9.5l8.2 4.2"/>',
  banana:
    '<path d="M5 6c0 6 5 11 12 12 1.5.2 2.5-.7 2.2-2C17 9 10 6 7 4.5 5.8 4 4.8 4.7 5 6Z"/><path d="M7 4.5 5.8 3"/><path d="M7 8c2.5 2.2 5.8 4 9.5 4.5"/>',
  raspberry:
    '<circle cx="12" cy="7.5" r="1.8"/><circle cx="9.2" cy="10" r="1.8"/><circle cx="14.8" cy="10" r="1.8"/><circle cx="10.2" cy="13" r="1.8"/><circle cx="13.8" cy="13" r="1.8"/><circle cx="11" cy="16" r="1.8"/><circle cx="13" cy="16" r="1.8"/><circle cx="12" cy="19" r="1.8"/><path d="M12 5.7c1-2 2.8-3 5-3M12 5.7c-1-2-2.8-3-5-3"/>',
  blueberry:
    '<circle cx="9.5" cy="15" r="4.7"/><circle cx="16.5" cy="16" r="3.7"/><path d="M9.5 10.3c.3-1.5 1.2-2.7 2.5-3.5"/><path d="M7.7 12.5l1.2 1M8 15.7l1.5.6M10.3 17.5l1.2-1M15 12.6l1 .8M15.2 15.2l1.2.5M17.1 16.6l.9-.8"/>',
  currant:
    '<path d="M12 3v7M12 7l-4-2M12 7l4-2"/><circle cx="7" cy="13" r="3.1"/><circle cx="17" cy="13" r="3.1"/><circle cx="12" cy="18" r="3.1"/><path d="M12 10v2"/>',
  gooseberry:
    '<ellipse cx="12" cy="14" rx="5.5" ry="7"/><path d="M12 7V5M12 5c1-1.5 2.5-2.5 4.5-3"/><path d="M8 11h8M8 15h8M9.5 9h5"/>',
  sea_buckthorn:
    '<path d="M4 20c3-2 5-5 6-9M10 11c2 1 3 3 3 6"/><circle cx="8" cy="9" r="1.9"/><circle cx="12" cy="6" r="1.9"/><circle cx="15" cy="11" r="1.9"/><circle cx="7" cy="14" r="1.9"/><circle cx="13" cy="16" r="1.9"/><circle cx="18" cy="7" r="1.9"/><path d="M18 7c1-2 2-3 3-4"/>',
  cranberry:
    '<circle cx="8" cy="14" r="4.5"/><circle cx="16" cy="15" r="4"/><path d="M8 9.5c1-2.2 2.7-3.8 5-4.8M12.3 9.7c.7 0 1.4 0 2.1-.2"/><path d="M6.5 13h.01M9.5 13h.01M14.8 14h.01M17.2 14h.01"/>',
  tomato:
    '<circle cx="12" cy="14" r="6.5"/><path d="M7.5 8.8c1.5.9 3 .8 4.5-.3-1 1.1-1.4 2.1-1.4 3.1M16.5 8.8c-1.5.9-3 .8-4.5-.3 1 1.1 1.4 2.1 1.4 3.1M12 8.5V5.5"/><path d="M9.5 5c1 .8 1.7 1.8 2.1 3.2M14.5 5c-1 .8-1.7 1.8-2.1 3.2"/>',
  cucumber:
    '<path d="M5 20c0-7 5-13 12-16 1.6-.8 2.8 0 2.3 1.7C17.8 12.8 12.1 18.4 6.8 20.2 5.8 20.6 5 20.4 5 20Z"/><path d="M8 17.5c2.5-1.2 4.7-3 6.5-5.2"/><path d="M9.4 19h.01M11.5 16.5h.01M14 14h.01M15.5 11.5h.01"/>',
  cabbage:
    '<circle cx="12" cy="13.2" r="7.8"/><path d="M7.2 7.8c2.1 2.2 4.8 3.1 8.1 2.8M4.9 11.2c2.5 1.6 5 2.1 7.6 1.6M4.8 16.5c2.4-.6 4.7-1.7 6.7-3.4M8.8 20.2c1.8-1.3 3.4-3 4.5-5.1M16.1 6.2c-1.6 2.1-2 4.7-1.3 7.6M19.1 12.4c-1.5 1.5-3.2 2.5-5.1 3.1"/>',
  onion:
    '<path d="M12 7c-4.1 0-7.2 3.5-7.2 7.8 0 3.4 3 5.7 7.2 5.7s7.2-2.3 7.2-5.7C19.2 10.5 16.1 7 12 7Z"/><path d="M12 7c-1.5-1.4-2.3-2.9-2.3-4.7M12 7c1.5-1.4 2.3-2.9 2.3-4.7"/><path d="M8.2 10.8c-1.3 2.1-1.3 4.9 0 7M15.8 10.8c1.3 2.1 1.3 4.9 0 7M12 7.5V20"/>',
  garlic:
    '<path d="M12 7.8c-1.5 0-2.5 1.2-3 2.4-2.6.6-4.5 2.7-4.5 5.2 0 3 3 4.9 7.5 4.9s7.5-1.9 7.5-4.9c0-2.5-1.9-4.6-4.5-5.2-.5-1.2-1.5-2.4-3-2.4Z"/><path d="M12 7.8V5.2c0-1.2.4-2.3 1.2-3.2"/><path d="M12 8v12M9.2 11c1 2.5 1 5.5 0 8M14.8 11c-1 2.5-1 5.5 0 8"/>',
  carrot:
    '<path d="M8 7h8l-1.5 12.4c-.1.9-.8 1.6-2.5 1.6s-2.4-.7-2.5-1.6L8 7Z"/><path d="M8.7 10.3h6.6M9.5 13.6h5.1"/><path d="M9.2 7c-1.5-1.5-2.2-3-2-5 1.5.5 2.7 1.5 3.5 3M12 7V2M14.8 7c1.5-1.5 2.2-3 2-5-1.5.5-2.7 1.5-3.5 3"/>',
  beet:
    '<path d="M12 7.4c-3.5 0-6 2.8-6 6.4 0 3.5 2.5 6.3 6 6.3s6-2.8 6-6.3c0-3.6-2.5-6.4-6-6.4Z"/><path d="M12 7.4c0-2 .7-3.5 2-4.9M12 7.4c0-2-.7-3.5-2-4.9M12 7.4V3"/><path d="M9.3 14c.5 2 1.5 3.5 3 4.5M14.7 14c-.5 2-1.5 3.5-3 4.5"/>',
  zucchini:
    '<path d="M4.8 14.3c2.6-4.2 7.5-6.7 12.6-6.2 1.6.2 2.5 1.1 2.4 2.4-.1 1.3-1 2.2-2.4 2.7-2.5 1-5.3 1.5-7.9 2.4-1.3.5-2.5 1.1-3.5 1.9-.9.7-1.8.5-2.2-.4-.5-1 .1-2.1 1-2.8Z"/><path d="M7.8 13.7c2.5-.9 5.1-1.4 7.7-1.6"/><path d="M17.3 8.3c1.3-.9 2.6-1.3 4-1.3"/>',
  eggplant:
    '<path d="M13 5c2.5 0 4 2 4 4.5 0 3.1-1 5.6-2.9 7.9C12.6 19.6 10.6 21 8.2 21c-2.6 0-4.2-1.8-4.2-4.3 0-3.6 3.4-7.1 6.5-9.9C11.3 6.2 12 5 13 5Z"/><path d="M11.4 6.2c.8-1.2 2.1-2 3.8-2.3M13 5c1-1.6.5-3-1-4"/><path d="M9 12c1.5 1.5 2.5 3 3 5"/>',
  pumpkin:
    '<path d="M12 6c-2.5 0-4.5 2.6-4.5 6.5S9.5 19 12 19s4.5-2.6 4.5-6.5S14.5 6 12 6Z"/><path d="M7.5 6.8C4.7 7.5 3 9.9 3 12.8c0 2.6 1.4 4.8 4 5.8M16.5 6.8c2.8.7 4.5 3.1 4.5 6 0 2.6-1.4 4.8-4 5.8"/><path d="M12 6V3M12 6c1.5-1 2.5-2.3 3-4"/><path d="M12 6v13"/>',
  mushroom:
    '<path d="M4 11a8 8 0 0 1 16 0c0 1.4-.8 2.4-2 2.4H6c-1.2 0-2-1-2-2.4Z"/><path d="M9 13.4c0 3.7-.6 5.8-1.4 7.1h8.8c-.8-1.3-1.4-3.4-1.4-7.1"/><path d="M8.2 7.8h.01M12 6.2h.01M15.8 7.8h.01"/>',
  pig:
    '<path d="M5 12c0-3.7 3-6.4 7-6.4s7 2.7 7 6.4c0 3.7-3 6.4-7 6.4S5 15.7 5 12Z"/><path d="M6 8.6 4.5 4.8 8.5 6.3M18 8.6l1.5-3.8-4 1.5"/><circle cx="9" cy="11.4" r="1"/><circle cx="15" cy="11.4" r="1"/><path d="M9.8 14h4.4l-.7 2h-3l-.7-2Z"/><path d="M12 16v2"/>',
  cow:
    '<path d="M5.8 8 4 4.2c2.2-.2 3.9.5 5 2.1M18.2 8 20 4.2c-2.2-.2-3.9.5-5 2.1"/><path d="M6 8.8C7.4 7.1 9.4 6.3 12 6.3s4.6.8 6 2.5c1 2.1 1 4.7 0 6.8-1.4 1.7-3.4 2.5-6 2.5s-4.6-.8-6-2.5c-1-2.1-1-4.7 0-6.8Z"/><circle cx="8.7" cy="10.8" r=".9"/><circle cx="15.3" cy="10.8" r=".9"/><ellipse cx="12" cy="14" rx="2.7" ry="1.9"/><path d="M10.6 13.9h.01M13.4 13.9h.01"/><path d="M10.2 18.3c.4 1 1.1 1.7 1.8 2v1.2"/>',
  ram:
    '<path d="M7.4 9.8C5.8 9.4 4.6 8 4.6 6.4c0-1.5 1.2-2.7 2.7-2.7 1.1 0 2.1.7 2.5 1.7M16.6 9.8c1.6-.4 2.8-1.8 2.8-3.4 0-1.5-1.2-2.7-2.7-2.7-1.1 0-2.1.7-2.5 1.7"/><path d="M7.4 9.8C8.8 7.9 10.3 7 12 7s3.2.9 4.6 2.8c1 2 1 4.4-.2 6.3-1.1 1.8-2.7 2.7-4.2 2.7s-3.1-.9-4.2-2.7c-1.2-1.9-1.2-4.3-.2-6.3Z"/><circle cx="9" cy="11.6" r=".9"/><circle cx="15" cy="11.6" r=".9"/><path d="M11.2 15c.5.3 1.1.3 1.6 0M12 17v2"/>',
  turkey:
    '<path d="M12 9c2.6 0 4.7 2 4.7 4.7 0 2.9-2.1 5.1-4.7 5.1s-4.7-2.2-4.7-5.1C7.3 11 9.4 9 12 9Z"/><circle cx="12" cy="7.3" r="2.2"/><path d="M9.8 7.6 5 5.8M9.8 8.7 5.2 9.7M14.2 7.6 19 5.8M14.2 8.7l4.6 1M11.2 5.4 10 2.5M12.8 5.4l1.2-2.9"/><path d="M10.4 17.4 9.2 21h5.6l-1.2-3.6"/><path d="M12 14c.7.9 1 1.9 1 3.1"/>',
  chicken:
    '<path d="M8 10.2c0-2.5 1.8-4.6 4-4.6s4 2.1 4 4.6c0 3.4-1.6 6.3-4 8.3-2.4-2-4-4.9-4-8.3Z"/><path d="M10.2 5.8c0-2-.6-3.2-1.8-4M13.8 5.8c0-2 .6-3.2 1.8-4M12 5.7V3.5"/><circle cx="10.2" cy="9.4" r=".8"/><circle cx="13.8" cy="9.4" r=".8"/><path d="M10.6 12.2 9.2 13.2M13.4 12.2l1.4 1M12 13.2v2"/><path d="M12 18.5c0 1.5-.9 2.5-2.4 2.5"/>',
  meat_steak:
    '<path d="M4.2 9.2C4.8 6 7.8 3.8 11.4 4c3.3.2 6 2 7.2 4.7 1.3 2.9.4 6.2-2.2 8.2-2.3 1.8-5.5 2.2-8.1 1.1-2.7-1.1-4.6-3.7-4.1-6.6.1-.8.4-1.5 0-2.2Z"/><path d="M7.8 9.2c1.7-.8 3.5-1 5.3-.6M8 13.4c1.7-.8 3.5-1 5.3-.7M9.5 16.6c1.4-.7 2.9-1 4.4-.9"/>',
  sausage:
    '<path d="M4 16.5C5.8 12 9.8 8 14.8 5.6c1.9-.9 3.8-.2 4.3 1.5.5 1.8-.7 3.2-2.5 4-3.6 1.8-6.4 4.6-8.2 8.2-.8 1.8-2.2 3-4 2.5-1.8-.5-2.4-2.5-1.4-4.4.2-.4.5-.7.8-1Z"/><path d="M8.6 12.1l3.3 3.3M11.8 9l3.3 3.3"/><path d="M17.2 5.4l1-1M18.2 6.4l1-1"/>',
  fish:
    '<path d="M3 12c2.5-4 6-6 10-5.5 2.5.3 4.5 1.8 6 4-1.5 2.2-3.5 3.7-6 4-4 .5-7.5-1.5-10-2.5Z"/><path d="M19 12l2.5 3.5v-7L19 12Z"/><circle cx="7.2" cy="11.3" r=".8"/><path d="M10 9.5c1.2 1.5 1.2 3.5 0 5M13 9c1.2 1.8 1.2 4.2 0 6"/>',
  fish_steak:
    '<path d="M5 12c0-3.6 2.8-6.5 6.5-6.5 4 0 7.5 2.8 7.5 6.5s-3.5 6.5-7.5 6.5C7.8 18.5 5 15.6 5 12Z"/><path d="M9.5 12a2.5 2.5 0 0 1 5 0 2.5 2.5 0 0 1-5 0Z"/><path d="M12 7v2.5M12 14.5V17M7 9.5l2.2 1.4M14.8 13.1 17 14.5M7 14.5l2.2-1.4M14.8 10.9 17 9.5"/><path d="M18.5 12c1.3-1 2.5-1.5 3.5-1.7v3.4c-1-.2-2.2-.7-3.5-1.7Z"/>'
};

function icon(name, className = "") {
  return `<svg class="${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.dot}</svg>`;
}

const ICON_LABELS = {
  bottle: "Бутылка",
  barrel: "Бочка",
  glass: "Бокал",
  flask: "Колба",
  bubbles: "Пузырьки",
  cube: "Кубик",
  grain: "Зерно",
  grapes: "Виноград",
  apple: "Яблоко",
  droplet: "Капля",
  archive: "Ящик",
  tag: "Ярлык",
  pin: "Метка",
  home: "Дом",
  star: "Звезда",
  cocktail: "Коктейль",
  tumbler: "Стакан",
  champagne: "Шампанское",
  mug: "Кружка",
  decanter: "Графин",
  cherry: "Вишня",
  strawberry: "Клубника",
  berry: "Ягоды",
  pear: "Груша",
  plum: "Слива",
  honey: "Мёд",
  leaf: "Лист",
  jar: "Банка",
  plastic_bottle: "Пластиковая бутылка",
  juice_bottle: "Бутылка сока",
  demijohn: "Бутыль",
  jug: "Кувшин",
  can: "Жестяная банка",
  bag: "Пакет",
  crate: "Ящик",
  bucket: "Ведро",
  raspberry: "Малина",
  blueberry: "Голубика",
  currant: "Смородина",
  gooseberry: "Крыжовник",
  sea_buckthorn: "Облепиха",
  cranberry: "Клюква",
  citrus: "Цитрус",
  watermelon: "Арбуз",
  melon: "Дыня",
  pineapple: "Ананас",
  banana: "Банан",
  peach: "Персик",
  apricot: "Абрикос",
  tomato: "Помидор",
  cucumber: "Огурец",
  cabbage: "Капуста",
  onion: "Лук",
  garlic: "Чеснок",
  carrot: "Морковь",
  beet: "Свёкла",
  zucchini: "Кабачок",
  eggplant: "Баклажан",
  pumpkin: "Тыква",
  mushroom: "Гриб",
  pig: "Свинья",
  cow: "Корова",
  ram: "Баран",
  turkey: "Индейка",
  chicken: "Курица",
  meat_steak: "Мясной стейк",
  sausage: "Колбаса",
  fish: "Рыба",
  fish_steak: "Рыбный стейк"
};

// ---------- Text and number helpers ----------

const ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ESCAPES[character]);
}

const numberFormatters = new Map();

function fmtN(value, maxDigits = 2) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "—";
  if (!numberFormatters.has(maxDigits)) {
    numberFormatters.set(
      maxDigits,
      new Intl.NumberFormat("ru-RU", { maximumFractionDigits: maxDigits, minimumFractionDigits: 0 })
    );
  }
  return numberFormatters.get(maxDigits).format(number);
}

function fmtQty(value) {
  return fmtN(value, 3);
}

function fmtAbv(value) {
  return `${fmtN(value, 1)}%`;
}

function inputNumber(value) {
  if (value === null || value === undefined || value === "") return "";
  const number = Number(String(value).replace(/\s+/g, "").replace(",", "."));
  if (!Number.isFinite(number)) return "";
  return String(number).replace(".", ",");
}

function plural(count, one, few, many) {
  const abs = Math.abs(Number(count));
  const mod10 = abs % 10;
  const mod100 = abs % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

const MONTHS_SHORT = ["янв", "фев", "мар", "апр", "мая", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];
const MONTHS_GEN = [
  "января",
  "февраля",
  "марта",
  "апреля",
  "мая",
  "июня",
  "июля",
  "августа",
  "сентября",
  "октября",
  "ноября",
  "декабря"
];

function fmtDate(dateStr, withYear = true) {
  const date = S.parseLocalDate(dateStr);
  if (!date) return "—";
  return `${date.getDate()} ${MONTHS_SHORT[date.getMonth()]}${withYear ? ` ${date.getFullYear()}` : ""}`;
}

function formatDayTitle(dayKey) {
  const date = S.parseLocalDate(dayKey);
  if (!date) return dayKey;
  return `${date.getDate()} ${MONTHS_GEN[date.getMonth()]} ${date.getFullYear()}`;
}

function localDayKey(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return S.todayStr();
  return S.todayStr(date);
}

function formatTime(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function hexToRgba(hex, alpha) {
  const value = String(hex || "").replace("#", "");
  if (value.length !== 6) return `rgba(165, 31, 63, ${alpha})`;
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function categoryStyle(entry) {
  const color = entry?.color || "#a51f3f";
  return `--cat:${color};--cat-soft:${hexToRgba(color, 0.15)}`;
}

function fmtVolume(liters) {
  if (!Number.isFinite(Number(liters))) return "—";
  const value = Number(liters);
  if (value > 0 && value < 1) return `${fmtN(value * 1000, 0)} мл`;
  return `${fmtN(value, 2)} л`;
}

function fmtMass(kg) {
  if (!Number.isFinite(Number(kg))) return "—";
  const value = Number(kg);
  if (value > 0 && value < 1) return `${fmtN(value * 1000, 0)} г`;
  return `${fmtN(value, 2)} кг`;
}

function fmtAggregate(agg) {
  const parts = [];
  if (agg.volumeL > 1e-9) parts.push(fmtVolume(agg.volumeL));
  if (agg.massKg > 1e-9) parts.push(fmtMass(agg.massKg));
  if (agg.pieces > 1e-9) parts.push(`${fmtQty(agg.pieces)} шт`);
  return parts.length ? parts.join(" · ") : "0";
}

function fmtMoney(value, digits = 2) {
  return fmtN(value, digits);
}

// ---------- App state and UI state ----------

let state = S.loadState();
const startingWorkspace = state.settings?.workspace === "preserves" ? "preserves" : "alcohol";

const ui = {
  workspace: startingWorkspace,
  tab: startingWorkspace === "preserves" ? "preserves" : "inventory",
  inventoryTab: "overview",
  chartMetric: null,
  kindFilter: "all",
  categoryFilter: "all",
  storageFilter: "all",
  search: "",
  inventorySort: "default",
  journalFilter: "all",
  reportMetric: null,
  preserveSearch: "",
  preserveTypeFilter: "all",
  preserveLocationFilter: "all",
  preserveStatusFilter: "all",
  preserveSort: "default",
  preserveJournalFilter: "all",
  preserveReportMetric: "qty"
};

const VIEW_META = {
  inventory: { title: "Ассортимент", subtitle: "Продукты и сырьё" },
  reports: { title: "Отчёты", subtitle: "Дашборды и продажи" },
  journal: { title: "Журнал", subtitle: "Движения и списания" },
  calc: { title: "Расчёт", subtitle: "Калькуляторы для винокурни" },
  recipes: { title: "Рецепты", subtitle: "Браги, вина и настойки" },
  aging: { title: "Выдержка", subtitle: "Сроки и готовность" },
  more: { title: "Прочее", subtitle: "Инструменты и настройки" },
  prices: { title: "Прайс-лист", subtitle: "Цены и вкусы напитков" },
  directories: { title: "Справочники", subtitle: "Виды, места и вкусы" },
  preserves: { title: "Ассортимент", subtitle: "Домашние заготовки" },
  preserveReports: { title: "Отчёты", subtitle: "Сводка по запасам" },
  preserveRecipes: { title: "Рецепты", subtitle: "Домашние рецепты" },
  preserveSchedule: { title: "Сроки", subtitle: "Готовность и срок годности" },
  preserveJournal: { title: "Журнал", subtitle: "Движения запасов" },
  preserveMore: { title: "Прочее", subtitle: "Справочники и настройки" },
  preserveDirectories: { title: "Справочники", subtitle: "Виды, тара и места" },
  instruction: { title: "Инструкция", subtitle: "Короткая памятка" }
};

const WORKSPACE_TABS = {
  alcohol: [
    { tab: "inventory", icon: "inventory", label: "Ассортимент" },
    { tab: "reports", icon: "reports", label: "Отчёты" },
    { tab: "journal", icon: "journal", label: "Журнал" },
    { tab: "aging", icon: "aging", label: "Выдержка" },
    { tab: "more", icon: "more", label: "Прочее" }
  ],
  preserves: [
    { tab: "preserves", icon: "jar", label: "Ассортимент" },
    { tab: "preserveReports", icon: "reports", label: "Отчёты" },
    { tab: "preserveSchedule", icon: "calendar", label: "Сроки" },
    { tab: "preserveJournal", icon: "journal", label: "Журнал" },
    { tab: "preserveMore", icon: "more", label: "Прочее" }
  ]
};

const CALCULATORS = [
  {
    id: "sugar",
    title: "Сахарная брага",
    desc: "Выход спирта, объём и крепость браги",
    subtitle: "По количеству сахара, воды и дрожжей — с поправкой на потери.",
    icon: "cube"
  },
  {
    id: "dilute",
    title: "Разбавление спирта",
    desc: "Сколько воды добавить до нужной крепости",
    subtitle: "Сколько воды добавить к спирту, чтобы получить нужную крепость.",
    icon: "droplet"
  },
  {
    id: "blend",
    title: "Купаж двух спиртов",
    desc: "Крепость смеси или объём второго компонента",
    subtitle: "Крепость смеси по двум объёмам или объём добавки до целевой крепости.",
    icon: "blend"
  },
  {
    id: "absolute",
    title: "Абсолютный спирт",
    desc: "Литры безводного спирта и его масса",
    subtitle: "Перевод «объём × крепость» в литры и килограммы чистого спирта.",
    icon: "absolute"
  },
  {
    id: "fractions",
    title: "Дробная перегонка",
    desc: "Головы, тело и хвосты по вашим процентам",
    subtitle: "План отбора фракций по заданным вами процентам от абсолютного спирта.",
    icon: "layers"
  },
  {
    id: "yield",
    title: "Выход после перегонки",
    desc: "Объём продукта с учётом потерь",
    subtitle: "Сколько продукта получится из спирта после потерь и разбавления.",
    icon: "flask"
  }
];

// ---------- Theme, persistence, toasts ----------

let persistRequested = false;
let activeModal = null;
let modalLastFocus = null;

function requestPersistence() {
  if (persistRequested) return;
  persistRequested = true;
  try {
    if (navigator.storage && typeof navigator.storage.persist === "function") {
      navigator.storage.persist().catch(() => {});
    }
  } catch (error) {
    // The app still works in normal localStorage mode.
  }
}

function applyTheme(theme) {
  const next = theme === "dark" ? "dark" : "light";
  state.settings.theme = next;
  document.documentElement.dataset.theme = next;
  const meta = document.getElementById("theme-color-meta");
  if (meta) meta.setAttribute("content", next === "dark" ? "#0c0c0e" : "#f7f7f8");
  const button = document.getElementById("theme-toggle");
  if (button) {
    button.innerHTML = next === "dark" ? icon("sun") : icon("moon");
    button.setAttribute("aria-label", next === "dark" ? "Включить светлую тему" : "Включить тёмную тему");
  }
}

function updateSettingsThemeButtons() {
  const root = document.getElementById("settings-modal");
  if (!root) return;
  root.querySelectorAll('[data-action="set-theme"]').forEach((button) => {
    button.classList.toggle("is-active", button.dataset.theme === state.settings.theme);
  });
}

function setTheme(theme) {
  if (state.settings.theme === theme) return;
  applyTheme(theme);
  try {
    S.saveState(state);
  } catch (error) {
    toast("Не удалось сохранить настройки оформления.", "error");
  }
  updateSettingsThemeButtons();
  render();
}

function toast(message, kind = "success", iconName = "check") {
  const root = document.getElementById("toast-root");
  if (!root) return;
  root.querySelectorAll(".toast").forEach((existing) => existing.remove());
  const element = document.createElement("div");
  element.className = `toast${kind === "error" ? " is-error" : ""}`;
  element.innerHTML = `${icon(kind === "error" ? "alert" : iconName)}<span>${esc(message)}</span>`;
  root.appendChild(element);
  requestAnimationFrame(() => element.classList.add("is-visible"));
  setTimeout(
    () => {
      element.classList.remove("is-visible");
      setTimeout(() => element.remove(), 260);
    },
    kind === "error" ? 4600 : 2600
  );
}

function commit(message = "", iconName = "check") {
  try {
    S.saveState(state);
  } catch (error) {
    toast("Не удалось сохранить данные: возможно, закончилось место в памяти браузера.", "error");
    return;
  }
  render();
  requestPersistence();
  if (message) toast(message, "success", iconName);
}

function showFormError(element, message) {
  if (!element) return;
  element.textContent = message;
  element.classList.add("is-visible");
  if (typeof element.scrollIntoView === "function") {
    element.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }
}

function clearFormError(element) {
  if (!element) return;
  element.textContent = "";
  element.classList.remove("is-visible");
}

// ---------- Modal sheet ----------

function closeModal(restoreFocus = true) {
  const current = activeModal;
  if (!current) return;
  activeModal = null;
  document.body.classList.remove("modal-open");
  const closeCallback = current.onClose;
  current.onClose = null;
  current.overlay.classList.remove("is-open");
  current.overlay.style.pointerEvents = "none";
  setTimeout(() => current.overlay.remove(), 190);
  if (typeof closeCallback === "function") {
    try {
      closeCallback();
    } catch (error) {
      console.warn(error);
    }
  }
  if (restoreFocus) {
    const target = modalLastFocus;
    modalLastFocus = null;
    if (target) {
      setTimeout(() => {
        if (!activeModal && document.contains(target)) {
          try {
            target.focus({ preventScroll: true });
          } catch (error) {
            // Focus restoration is best-effort.
          }
        }
      }, 200);
    }
  }
}

function openSheet({ title, subtitle = "", body = "", footer = "", onClose = null }) {
  if (activeModal) {
    closeModal(false);
  } else {
    modalLastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  }
  document.querySelectorAll("#modal-root .modal-overlay").forEach((element) => element.remove());
  document.querySelectorAll("#toast-root .toast").forEach((element) => element.remove());
  const overlay = document.createElement("div");
  overlay.className = "modal-overlay";
  overlay.innerHTML = `<section class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
    <div class="sheet-grab" aria-hidden="true"></div>
    <header class="sheet-head">
      <div class="sheet-heading">
        <h2 class="sheet-title" id="sheet-title">${esc(title)}</h2>
        ${subtitle ? `<p class="sheet-subtitle">${esc(subtitle)}</p>` : ""}
      </div>
      <button class="sheet-close" type="button" data-close aria-label="Закрыть">${icon("close")}</button>
    </header>
    <div class="sheet-body">${body}</div>
    ${footer ? `<footer class="sheet-footer">${footer}</footer>` : ""}
  </section>`;
  const api = {
    overlay,
    body: overlay.querySelector(".sheet-body"),
    footer: overlay.querySelector(".sheet-footer"),
    onClose
  };
  document.getElementById("modal-root").appendChild(overlay);
  activeModal = api;
  document.body.classList.add("modal-open");
  requestAnimationFrame(() => overlay.classList.add("is-open"));
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) closeModal();
  });
  return api;
}

function focusSheetField(sheet, selector = 'input:not([type="hidden"]):not([type="file"]), select, textarea') {
  setTimeout(() => {
    if (activeModal !== sheet) return;
    const target = sheet.body.querySelector(selector);
    if (target) {
      try {
        target.focus({ preventScroll: true });
      } catch (error) {
        // Ignore focus errors on older WebKit.
      }
    }
  }, 250);
}

function confirmDialog({ title, text, confirmLabel = "Подтвердить", cancelLabel = "Отмена", danger = false }) {
  return new Promise((resolve) => {
    let settled = false;
    const sheet = openSheet({
      title,
      body: `<div class="detail-block"><p class="text-block" style="color:var(--muted)">${esc(text)}</p></div>
        <div class="form-actions">
          <button type="button" class="btn btn-secondary" data-confirm="cancel">${esc(cancelLabel)}</button>
          <button type="button" class="btn ${danger ? "btn-danger" : "btn-primary"}" data-confirm="ok">${esc(confirmLabel)}</button>
        </div>`,
      onClose: () => {
        if (!settled) {
          settled = true;
          resolve(false);
        }
      }
    });
    const settle = (value) => {
      if (settled) return;
      settled = true;
      resolve(value);
      closeModal();
    };
    sheet.body.querySelector('[data-confirm="cancel"]').addEventListener("click", () => settle(false));
    sheet.body.querySelector('[data-confirm="ok"]').addEventListener("click", () => settle(true));
  });
}

function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  downloadBlob(filename, blob);
}

function downloadBlob(filename, blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

// ---------- Category helpers ----------

function categoryByIdAny(id) {
  if (!id || id === "all") return null;
  for (const kind of ["product", "raw"]) {
    const entry = S.findDirectoryEntry(state, kind, id);
    if (entry) return { ...entry, kind };
  }
  return null;
}

function categoryOf(item) {
  const entry = S.findDirectoryEntry(state, item.kind, item.category);
  if (entry) return entry;
  return { id: "", name: "Без категории", color: "#a58a95" };
}

function locationOf(item) {
  if (!item.locationId) return null;
  return S.findDirectoryEntry(state, "storage", item.locationId);
}

function ingredientsOf(item) {
  if (!Array.isArray(item.ingredientIds)) return [];
  return item.ingredientIds
    .map((id) => S.findDirectoryEntry(state, "ingredient", id))
    .filter(Boolean);
}

function categoryIcon(entry, kind) {
  if (entry?.icon && ICONS[entry.icon]) return entry.icon;
  const map = {
    prod_brandy: "bottle",
    prod_calvados: "bottle",
    prod_bourbon: "bottle",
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
    raw_fruit: "grapes",
    raw_grapes: "grapes",
    raw_apples: "grapes",
    raw_water: "droplet",
    raw_concentrate: "droplet",
    raw_supplies: "archive",
    raw_other: "tag"
  };
  return map[entry?.id] || (kind === "product" ? "bottle" : "cube");
}

// ---------- Top-level render ----------

function rootTabFor(view) {
  if (["recipes", "prices", "calc", "directories"].includes(view)) return "more";
  if (view === "instruction") return ui.workspace === "preserves" ? "preserveMore" : "more";
  if (["preserveRecipes", "preserveDirectories"].includes(view)) return "preserveMore";
  return view;
}

function renderWorkspaceSwitch() {
  const container = document.getElementById("workspace-switch");
  if (!container) return;
  const modes = [
    { id: "alcohol", icon: "bottle", label: "Алкоголь" },
    { id: "preserves", icon: "jar", label: "Запасы" }
  ];
  container.innerHTML = modes
    .map(
      (mode) =>
        `<button type="button" class="workspace-option${ui.workspace === mode.id ? " is-active" : ""}" data-action="set-workspace" data-workspace="${mode.id}" aria-pressed="${ui.workspace === mode.id}">${icon(mode.icon)}<span>${mode.label}</span></button>`
    )
    .join("");
}

function renderTabbar() {
  const tabbar = document.getElementById("tabbar");
  if (!tabbar) return;
  const tabs = WORKSPACE_TABS[ui.workspace] || WORKSPACE_TABS.alcohol;
  const activeRootTab = rootTabFor(ui.tab);
  tabbar.style.gridTemplateColumns = `repeat(${tabs.length}, 1fr)`;
  tabbar.innerHTML = tabs
    .map(
      (tab) =>
        `<button class="tab${tab.tab === activeRootTab ? " is-active" : ""}" type="button" data-tab="${tab.tab}"${tab.tab === activeRootTab ? ' aria-current="page"' : ""}>
          <span class="tab-icon">${icon(tab.icon)}</span>
          <span class="tab-label">${esc(tab.label)}</span>
        </button>`
    )
    .join("");
}

function render() {
  const meta = VIEW_META[ui.tab] || (ui.workspace === "preserves" ? VIEW_META.preserves : VIEW_META.inventory);
  document.getElementById("view-title").textContent = "Амбар";
  document.getElementById("view-subtitle").textContent = meta.subtitle;
  renderWorkspaceSwitch();
  renderTabbar();
  const view = document.getElementById("view");
  const renderers = {
    inventory: renderInventoryView,
    reports: renderReportsView,
    journal: renderJournalView,
    calc: renderCalcView,
    recipes: renderRecipesView,
    aging: renderAgingView,
    more: renderMoreView,
    prices: renderPriceListView,
    directories: renderDirectoriesView,
    preserves: renderPreservesView,
    preserveReports: renderPreserveReportsView,
    preserveRecipes: renderPreserveRecipesView,
    preserveSchedule: renderPreserveScheduleView,
    preserveJournal: renderPreserveJournalView,
    preserveMore: renderPreserveMoreView,
    preserveDirectories: renderPreserveDirectoriesView,
    instruction: renderInstructionView
  };
  view.innerHTML = (renderers[ui.tab] || (ui.workspace === "preserves" ? renderers.preserves : renderers.inventory))();
}

function switchTab(tab) {
  if (!VIEW_META[tab] || tab === ui.tab) return;
  closeModal(false);
  closeSwipes();
  ui.tab = tab;
  render();
  window.scrollTo(0, 0);
  const view = document.getElementById("view");
  if (view) view.focus({ preventScroll: true });
}

function setWorkspace(workspace) {
  const next = workspace === "preserves" ? "preserves" : "alcohol";
  if (ui.workspace === next) return;
  if (activeModal) closeModal(false);
  closeSwipes();
  ui.workspace = next;
  state.settings.workspace = next;
  S.saveState(state);
  requestPersistence();
  ui.tab = next === "preserves" ? "preserves" : "inventory";
  render();
  window.scrollTo(0, 0);
  const view = document.getElementById("view");
  if (view) view.focus({ preventScroll: true });
}

// ---------- Inventory view ----------

function renderInventoryView() {
  if (ui.kindFilter !== "all" && !S.KINDS[ui.kindFilter]) ui.kindFilter = "all";
  if (ui.categoryFilter !== "all") {
    const exists = ui.kindFilter === "all" ? categoryByIdAny(ui.categoryFilter) : S.findDirectoryEntry(state, ui.kindFilter, ui.categoryFilter);
    if (!exists) ui.categoryFilter = "all";
  }
  if (ui.storageFilter !== "all" && ui.storageFilter !== "__none" && !S.findDirectoryEntry(state, "storage", ui.storageFilter)) {
    ui.storageFilter = "all";
  }
  const productAgg = S.aggregateItems(state.items.filter((item) => item.kind === "product"));
  const revenue = (state.sales || []).reduce((sum, sale) => sum + (sale.amount || 0), 0);
  const toolbar = `<div class="inv-toolbar">
    <div>
      <h2 class="page-title">Ассортимент</h2>
      <p class="section-sub">Отдельные позиции продуктов и сырья. Свайп влево или «⋯» — списать часть или удалить.</p>
    </div>
    <div class="inv-toolbar-actions">
      <button type="button" class="btn btn-secondary btn-small" data-action="open-inventory-export">${icon("export")}<span>Экспорт</span></button>
      <button type="button" class="btn btn-primary btn-small section-add" data-action="add-item">${icon("plus")}<span>Добавить</span></button>
    </div>
  </div>`;
  const summary = `<div class="inv-summary glass">
    <div class="summary-item"><span>Позиции</span><strong>${fmtN(state.items.length, 0)}</strong><small>продукты и сырьё</small></div>
    <div class="summary-item"><span>Напитки</span><strong>${fmtVolume(productAgg.volumeL)}</strong><small>объём остатка</small></div>
    <div class="summary-item"><span>Стоимость запасов</span><strong>${fmtMoney(productAgg.value)} ₽</strong><small>по цене за литр</small></div>
    <div class="summary-item"><span>Продано</span><strong>${fmtMoney(revenue)} ₽</strong><small>${(state.sales || []).length} ${plural((state.sales || []).length, "продажа", "продажи", "продаж")}</small></div>
  </div>`;
  return `<div class="page">${toolbar}${summary}${renderInventoryListSection()}</div>`;
}

function kpiCard({ label, value, unit, sub, iconName, tone }) {
  return `<div class="kpi-card glass kpi-${tone || "rose"}">
    <div class="kpi-top"><span class="kpi-label">${esc(label)}</span><span class="kpi-icon">${icon(iconName)}</span></div>
    <div class="kpi-value">${esc(value)}${unit ? `<small>${esc(unit)}</small>` : ""}</div>
    <div class="kpi-sub">${esc(sub)}</div>
  </div>`;
}

function resolveChartMetric() {
  if (ui.chartMetric === "volume" || ui.chartMetric === "count") return ui.chartMetric;
  const hasVolume = state.items.some(
    (item) => item.kind === "product" && (S.volumeLiters(item.qty, item.unit) || 0) > 0
  );
  return hasVolume ? "volume" : "count";
}

function chartMetricValue(item, metric) {
  return metric === "volume" ? S.volumeLiters(item.qty, item.unit) || 0 : 1;
}

function chartItemsForMetric(metric) {
  if (metric === "volume") {
    return state.items.filter(
      (item) => item.kind === "product" && (S.volumeLiters(item.qty, item.unit) || 0) > 0
    );
  }
  return state.items.filter((item) => item.qty > 0);
}

function buildSegments(items, metric, maxSegments = 6) {
  const groups = new Map();
  for (const item of items) {
    const value = chartMetricValue(item, metric);
    if (!(value > 0)) continue;
    const category = categoryOf(item);
    const key = `${item.kind}:${item.category}`;
    if (!groups.has(key)) {
      groups.set(key, {
        key,
        label: category.name,
        color: category.color || "#a51f3f",
        value: 0,
        kind: item.kind,
        category: item.category
      });
    }
    groups.get(key).value += value;
  }
  let segments = [...groups.values()].sort((a, b) => b.value - a.value);
  if (segments.length > maxSegments) {
    const rest = segments.slice(maxSegments - 1);
    const restValue = rest.reduce((sum, segment) => sum + segment.value, 0);
    segments = segments.slice(0, maxSegments - 1);
    segments.push({ label: "Другое", color: "#b9a3ad", value: restValue, other: true });
  }
  return segments;
}

function buildStorageBuckets(items, metric) {
  const buckets = new Map();
  for (const item of items) {
    const value = chartMetricValue(item, metric);
    if (!(value > 0)) continue;
    const key = item.locationId || "__none";
    const location = item.locationId ? S.findDirectoryEntry(state, "storage", item.locationId) : null;
    if (!buckets.has(key)) buckets.set(key, { key, label: location?.name || "Без места", value: 0 });
    buckets.get(key).value += value;
  }
  return [...buckets.values()].sort((a, b) => b.value - a.value);
}

function categoryGroupsForBalances(items) {
  const groups = new Map();
  for (const item of items) {
    const key = `${item.kind}:${item.category}`;
    if (!groups.has(key)) {
      const category = categoryOf(item);
      groups.set(key, {
        key,
        kind: item.kind,
        category: item.category,
        name: category.name,
        color: category.color || "#a51f3f",
        icon: category.icon || null,
        items: []
      });
    }
    groups.get(key).items.push(item);
  }
  const result = [...groups.values()].map((group) => ({ ...group, agg: S.aggregateItems(group.items) }));
  result.sort((a, b) => {
    const kindOrder = (a.kind === "product" ? 0 : 1) - (b.kind === "product" ? 0 : 1);
    if (kindOrder !== 0) return kindOrder;
    if (a.kind === "product") {
      return b.agg.volumeL - a.agg.volumeL || b.agg.absoluteL - a.agg.absoluteL || a.name.localeCompare(b.name, "ru");
    }
    return b.agg.massKg - a.agg.massKg || b.agg.volumeL - a.agg.volumeL || b.agg.pieces - a.agg.pieces || a.name.localeCompare(b.name, "ru");
  });
  return result;
}

function renderDonut(segments, total, metric) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  const circles = segments
    .map((segment) => {
      const share = total > 0 ? segment.value / total : 0;
      const length = share * circumference;
      const dasharray = `${length.toFixed(3)} ${(circumference - length).toFixed(3)}`;
      const dashoffset = (-offset).toFixed(3);
      offset += length;
      return `<circle cx="70" cy="70" r="${radius}" fill="none" stroke="${segment.color}" stroke-width="16" stroke-dasharray="${dasharray}" stroke-dashoffset="${dashoffset}" transform="rotate(-90 70 70)"/>`;
    })
    .join("");
  const legend = segments
    .map(
      (segment) => `<div class="legend-item">
        <span class="legend-dot" style="background:${segment.color}"></span>
        <span class="legend-name">${esc(segment.label)}</span>
        <strong>${metric === "volume" ? fmtVolume(segment.value) : metric === "money" ? `${fmtMoney(segment.value)} ₽` : metric === "qty" ? `${fmtQty(segment.value)} шт` : `${fmtN(segment.value, 0)} поз.`}</strong>
      </div>`
    )
    .join("");
  const centerValue =
    metric === "volume" || metric === "money" ? fmtN(total, 2) : metric === "qty" ? fmtQty(total) : fmtN(Math.round(total), 0);
  const centerUnit = metric === "volume" ? "л" : metric === "money" ? "₽" : metric === "qty" ? "шт" : "поз.";
  return `<div class="donut-layout">
    <div class="donut-box">
      <svg viewBox="0 0 140 140" class="donut-svg" role="img" aria-label="Диаграмма структуры запасов">
        <circle cx="70" cy="70" r="${radius}" fill="none" stroke="var(--chart-track)" stroke-width="16"/>
        ${circles}
      </svg>
      <div class="donut-center"><strong>${centerValue}</strong><span>${centerUnit}</span></div>
    </div>
    <div class="donut-legend">${legend}</div>
  </div>`;
}

function renderChartEmpty(message) {
  return `<div class="chart-empty"><span>${icon("pie")}</span><p>${esc(message)}</p></div>`;
}

function renderStorageBars(buckets, metric) {
  const max = Math.max(...buckets.map((bucket) => bucket.value), 0);
  const rows = buckets
    .map((bucket) => {
      const width = max > 0 ? Math.max(4, (bucket.value / max) * 100) : 4;
      const valueLabel = metric === "volume" ? fmtVolume(bucket.value) : `${fmtN(bucket.value, 0)} поз.`;
      return `<button class="bar-row" type="button" data-action="filter-storage" data-storage="${esc(bucket.key)}" data-scope="${metric === "volume" ? "product" : "all"}">
        <span class="bar-head"><span class="bar-label">${icon("pin")}<span>${esc(bucket.label)}</span></span><strong>${esc(valueLabel)}</strong></span>
        <span class="bar-track"><span class="bar-fill" style="width:${width.toFixed(1)}%"></span></span>
      </button>`;
    })
    .join("");
  return `<div class="bars-list">${rows}</div>`;
}

function renderCategoryBalanceCard(group) {
  const countLabel = `${group.items.length} ${plural(group.items.length, "позиция", "позиции", "позиций")}`;
  const asLabel = group.agg.absoluteL > 0.0001 ? `≈ ${fmtN(group.agg.absoluteL, 2)} л АС` : "";
  const valueLabel = group.agg.value > 0.0001 ? `Стоимость: ${fmtMoney(group.agg.value)} ₽` : "";
  const subLabel = [asLabel, valueLabel].filter(Boolean).join(" · ");
  const category = { id: group.category, name: group.name, color: group.color, icon: group.icon };
  return `<button class="cat-kpi glass" type="button" data-action="open-category" data-kind="${group.kind}" data-category="${esc(group.category)}">
    <span class="cat-kpi-top">
      <span class="cat-kpi-cat"><span class="cat-icon" style="${categoryStyle(category)}">${icon(categoryIcon(category, group.kind))}</span><span class="cat-kind">${esc(S.KINDS[group.kind]?.label || "")}</span></span>
      <span class="cat-count">${countLabel}</span>
    </span>
    <span class="cat-name">${esc(group.name)}</span>
    <span class="cat-value">${esc(fmtAggregate(group.agg))}</span>
    ${subLabel ? `<span class="cat-sub">${esc(subLabel)}</span>` : ""}
  </button>`;
}

// ---------- Reports ----------

function buildValueSegments(items, valueOf, maxSegments = 8) {
  const groups = new Map();
  for (const item of items) {
    const value = valueOf(item);
    if (!(value > 0)) continue;
    const category = categoryOf(item);
    const key = `${item.kind}:${item.category}`;
    if (!groups.has(key)) {
      groups.set(key, {
        key,
        label: category.name,
        color: category.color || "#1e88e5",
        icon: category.icon || null,
        value: 0
      });
    }
    groups.get(key).value += value;
  }
  let segments = [...groups.values()].sort((a, b) => b.value - a.value);
  if (segments.length > maxSegments) {
    const rest = segments.slice(maxSegments - 1);
    const restValue = rest.reduce((sum, segment) => sum + segment.value, 0);
    segments = segments.slice(0, maxSegments - 1);
    segments.push({ label: "Другое", color: "#78909c", value: restValue });
  }
  return segments;
}

function renderColoredBars(rows, { clickable = false } = {}) {
  const max = Math.max(...rows.map((row) => row.value), 0);
  return `<div class="bars-list">${rows
    .map((row) => {
      const width = max > 0 ? Math.max(4, (row.value / max) * 100) : 4;
      const attrs = clickable
        ? ` type="button" data-action="filter-storage" data-storage="${esc(row.storageKey)}" data-scope="product"`
        : "";
      const tag = clickable ? "button" : "div";
      return `<${tag} class="bar-row ${clickable ? "" : "is-static"}"${attrs}>
        <span class="bar-head">
          <span class="bar-label">
            <span class="bar-dot" style="background:${row.color}"></span>
            ${row.icon ? `<span class="bar-icon" style="color:${row.color}">${icon(row.icon)}</span>` : ""}
            <span>${esc(row.label)}</span>
          </span>
          <strong>${esc(row.valueLabel)}</strong>
        </span>
        <span class="bar-track"><span class="bar-fill" style="width:${width.toFixed(1)}%;background:${row.color}"></span></span>
        ${row.sub ? `<span class="bar-sub">${esc(row.sub)}</span>` : ""}
      </${tag}>`;
    })
    .join("")}</div>`;
}

function buildSalesCategoryRows() {
  const groups = new Map();
  const palette = S.COLOR_PALETTE;
  for (const sale of state.sales || []) {
    const key = sale.category || "other";
    if (!groups.has(key)) {
      const category = S.findDirectoryEntry(state, "product", sale.category);
      let color = category?.color;
      if (!color) {
        let hash = 0;
        for (const char of String(sale.categoryName || key)) hash = (hash + char.codePointAt(0)) % 997;
        color = palette[hash % palette.length];
      }
      groups.set(key, {
        key,
        label: category?.name || sale.categoryName || "Другое",
        color,
        icon: category?.icon || null,
        value: 0,
        volumeL: 0,
        count: 0
      });
    }
    const group = groups.get(key);
    group.value += sale.amount || 0;
    group.volumeL += sale.volumeL || 0;
    group.count += 1;
  }
  return [...groups.values()]
    .sort((a, b) => b.value - a.value)
    .map((group) => ({
      ...group,
      valueLabel: `${fmtMoney(group.value)} ₽`,
      sub: `${fmtVolume(group.volumeL)} · ${group.count} ${plural(group.count, "продажа", "продажи", "продаж")}`
    }));
}

function buildSalesMonthSeries() {
  const now = new Date();
  const months = [];
  for (let i = 5; i >= 0; i -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`,
      label: MONTHS_SHORT[date.getMonth()],
      fullLabel: `${MONTHS_GEN[date.getMonth()]} ${date.getFullYear()}`,
      value: 0,
      color: ["#1e88e5", "#43a047", "#fbc02d", "#fb8c00", "#e53935", "#8e24aa"][months.length % 6]
    });
  }
  for (const sale of state.sales || []) {
    const date = new Date(sale.at);
    if (Number.isNaN(date.getTime())) continue;
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    const bucket = months.find((month) => month.key === key);
    if (bucket) bucket.value += sale.amount || 0;
  }
  return months;
}

function renderSalesMonthChart(months) {
  const max = Math.max(...months.map((month) => month.value), 0);
  if (!(max > 0)) return renderChartEmpty("За последние 6 месяцев продаж нет. Отметьте проданную позицию через «Продано».");
  return `<div class="month-chart" role="img" aria-label="Выручка по месяцам">
    ${months
      .map((month) => {
        const height = max > 0 ? Math.max(month.value > 0 ? 5 : 0, (month.value / max) * 100) : 0;
        const valueLabel = month.value > 0 ? (month.value >= 1000 ? `${fmtN(month.value / 1000, 1)}к` : fmtN(month.value, 0)) : "—";
        return `<div class="month-col" title="${esc(month.fullLabel)}: ${fmtMoney(month.value)} ₽">
          <span class="month-value">${esc(valueLabel)}</span>
          <span class="month-track"><span class="month-bar" style="height:${height.toFixed(1)}%;background:${month.color}"></span></span>
          <span class="month-label">${esc(month.label)}</span>
        </div>`;
      })
      .join("")}
  </div>`;
}

function renderReportsView() {
  const items = state.items;
  const products = items.filter((item) => item.kind === "product");
  const productAgg = S.aggregateItems(products);
  const sales = state.sales || [];
  const soldVolume = sales.reduce((sum, sale) => sum + (sale.volumeL || 0), 0);
  const revenue = sales.reduce((sum, sale) => sum + (sale.amount || 0), 0);
  const averagePrice = soldVolume > 0 ? revenue / soldVolume : 0;

  const kpi = `<div class="kpi-grid">
    ${kpiCard({
      label: "Стоимость запасов",
      value: fmtMoney(productAgg.value),
      unit: "₽",
      sub: `${products.length} ${plural(products.length, "позиция", "позиции", "позиций")} продукта`,
      iconName: "archive",
      tone: "rose"
    })}
    ${kpiCard({
      label: "Выручка с продаж",
      value: fmtMoney(revenue),
      unit: "₽",
      sub: `${sales.length} ${plural(sales.length, "продажа", "продажи", "продаж")} за всё время`,
      iconName: "cash",
      tone: "wine"
    })}
    ${kpiCard({
      label: "Продано",
      value: fmtN(soldVolume, 2),
      unit: "л",
      sub: "объём проданных напитков",
      iconName: "bottle",
      tone: "ruby"
    })}
    ${kpiCard({
      label: "Средняя цена",
      value: fmtMoney(averagePrice),
      unit: "₽/л",
      sub: "средняя цена проданного литра",
      iconName: "tag",
      tone: "blush"
    })}
  </div>`;

  const metric = ui.reportMetric === "volume" ? "volume" : ui.reportMetric === "value" ? "value" : productAgg.value > 0 ? "value" : "volume";
  const volumeProducts = products.filter((item) => (S.volumeLiters(item.qty, item.unit) || 0) > 0);
  const valueOf = (item) => {
    const liters = S.volumeLiters(item.qty, item.unit) || 0;
    return metric === "value" ? liters * (item.pricePerLiter || 0) : liters;
  };
  const segments = buildValueSegments(volumeProducts, valueOf, 8);
  const total = segments.reduce((sum, segment) => sum + segment.value, 0);
  const stockTitle = metric === "value" ? "Запасы по видам" : "Запасы по видам";
  const stockSub = metric === "value" ? "Стоимость остатков напитков по видам" : "Объём остатков напитков по видам";
  const stockCard = `<section class="chart-card glass" aria-label="${esc(stockTitle)}">
    <div class="chart-head">
      <div><h3 class="chart-title">${esc(stockTitle)}</h3><p class="chart-sub">${esc(stockSub)}</p></div>
      <div class="metric-switch" role="group" aria-label="Показатель диаграммы">
        <button type="button" class="${metric === "value" ? "is-active" : ""}" data-action="report-metric" data-metric="value">Стоимость</button>
        <button type="button" class="${metric === "volume" ? "is-active" : ""}" data-action="report-metric" data-metric="volume">Литры</button>
      </div>
    </div>
    ${
      segments.length > 0
        ? renderDonut(segments, total, metric === "value" ? "money" : "volume")
        : renderChartEmpty(metric === "value" ? "Укажите цену за литр у продуктов, чтобы увидеть стоимость запасов." : "Пока нет напитков в литрах или миллилитрах.")
    }
    <p class="chart-note">${metric === "value" ? "Стоимость = остаток в литрах × цена за литр. Цвет каждого вида можно изменить в справочнике." : "Учитываются продукты в литрах и миллилитрах."}</p>
  </section>`;

  const salesRows = buildSalesCategoryRows();
  const salesCard = `<section class="chart-card glass" aria-label="Продажи по видам">
    <div class="chart-head">
      <div><h3 class="chart-title">Продажи по видам</h3><p class="chart-sub">Выручка по видам напитков</p></div>
    </div>
    ${salesRows.length > 0 ? renderColoredBars(salesRows) : renderChartEmpty("Продаж пока нет. В разделе «Запасы» нажмите «⋯» у продукта и выберите «Продано».")}
    <p class="chart-note">Нажмите «⋯» у продукта в запасах и отметьте, что продано, чтобы пополнить статистику.</p>
  </section>`;

  const monthCard = `<section class="chart-card glass" aria-label="Выручка по месяцам">
    <div class="chart-head">
      <div><h3 class="chart-title">Выручка по месяцам</h3><p class="chart-sub">Последние 6 месяцев, ₽</p></div>
    </div>
    ${renderSalesMonthChart(buildSalesMonthSeries())}
    <p class="chart-note">Столбцы показывают сумму продаж за календарный месяц.</p>
  </section>`;

  const storageBuckets = new Map();
  for (const item of volumeProducts) {
    const volume = S.volumeLiters(item.qty, item.unit) || 0;
    if (!(volume > 0)) continue;
    const key = item.locationId || "__none";
    const location = item.locationId ? S.findDirectoryEntry(state, "storage", item.locationId) : null;
    if (!storageBuckets.has(key)) {
      storageBuckets.set(key, {
        key,
        storageKey: key,
        label: location?.name || "Без места",
        color: location?.color || "#78909c",
        icon: location?.icon || "pin",
        value: 0
      });
    }
    storageBuckets.get(key).value += volume;
  }
  const storageRows = [...storageBuckets.values()]
    .sort((a, b) => b.value - a.value)
    .map((row) => ({ ...row, valueLabel: fmtVolume(row.value) }));
  const storageCard = `<section class="chart-card glass" aria-label="Где хранятся напитки">
    <div class="chart-head">
      <div><h3 class="chart-title">Где хранятся напитки</h3><p class="chart-sub">Объём по местам хранения</p></div>
    </div>
    ${storageRows.length > 0 ? renderColoredBars(storageRows, { clickable: true }) : renderChartEmpty("Добавьте напитки в литрах и укажите место хранения.")}
    <p class="chart-note">Нажмите на место хранения, чтобы открыть позиции этого места в разделе «Запасы».</p>
  </section>`;

  const categoryGroups = categoryGroupsForBalances(items);
  const balances = `<section class="section">
    <div class="section-head"><div><h2>Остатки по видам</h2><p class="section-sub">Нажмите на карточку, чтобы открыть позиции этой категории.</p></div></div>
    ${
      categoryGroups.length > 0
        ? `<div class="cat-grid">${categoryGroups.map(renderCategoryBalanceCard).join("")}</div>`
        : `<div class="empty glass"><span class="empty-icon">${icon("archive")}</span><h3>Запасов пока нет</h3><p>Добавьте продукты или сырьё в разделе «Запасы».</p></div>`
    }
  </section>`;

  const sortedSales = sales.slice().sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
  const salesHistory = `<section class="section">
    <div class="section-head"><div><h2>История продаж</h2><p class="section-sub">Последние отмеченные продажи — ${sortedSales.length} ${plural(sortedSales.length, "запись", "записи", "записей")}.</p></div></div>
    ${
      sortedSales.length > 0
        ? `<div class="sales-list">${sortedSales
            .slice(0, 30)
            .map((sale) => {
              const date = new Date(sale.at);
              const dateLabel = Number.isNaN(date.getTime())
                ? ""
                : `${date.getDate()} ${MONTHS_SHORT[date.getMonth()]} ${date.getFullYear()}, ${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
              return `<div class="sale-card glass">
                <div class="sale-main">
                  <strong>${esc(sale.itemName)}</strong>
                  <span>${esc(sale.categoryName || "Без категории")} · ${esc(dateLabel)}</span>
                  ${sale.note ? `<span class="sale-note">${esc(sale.note)}</span>` : ""}
                </div>
                <div class="sale-side">
                  <strong>${fmtMoney(sale.amount)} ₽</strong>
                  <span>${fmtQty(sale.qty)} ${esc(sale.unit)} · ${fmtMoney(sale.pricePerLiter)} ₽/л</span>
                </div>
              </div>`;
            })
            .join("")}</div>`
        : `<div class="empty glass"><span class="empty-icon">${icon("cash")}</span><h3>Продаж пока нет</h3><p>В разделе «Запасы» нажмите «⋯» у продукта, выберите «Продано» и укажите количество и цену за литр.</p></div>`
    }
  </section>`;

  return `<div class="page">
    <div class="section-head"><div><h2>Отчёты</h2><p class="section-sub">Стоимость запасов, продажи и дашборды по видам напитков.</p></div></div>
    ${kpi}
    <div class="chart-grid">${stockCard}${salesCard}${monthCard}${storageCard}</div>
    ${balances}
    ${salesHistory}
  </div>`;
}

function renderInventoryOverview() {
  const items = state.items;
  const productItems = items.filter((item) => item.kind === "product");
  const rawItems = items.filter((item) => item.kind === "raw");
  const productAgg = S.aggregateItems(productItems);
  const rawAgg = S.aggregateItems(rawItems);
  const totalAs = S.totalAbsoluteAlcohol(items);
  const productCount = productItems.length;
  const rawCount = rawItems.length;

  const kpi = `<div class="kpi-grid">
    ${kpiCard({
      label: "Позиции",
      value: fmtN(items.length, 0),
      sub: `Продукты: ${productCount} · Сырьё: ${rawCount}`,
      iconName: "archive",
      tone: "rose"
    })}
    ${kpiCard({
      label: "Напитки",
      value: productAgg.volumeL > 0 ? fmtN(productAgg.volumeL, 2) : "0",
      unit: "л",
      sub: `Продукты: ${productCount}${productAgg.pieces > 0 ? ` · ${fmtQty(productAgg.pieces)} шт` : ""}`,
      iconName: "bottle",
      tone: "wine"
    })}
    ${kpiCard({
      label: "Спирт, АС",
      value: fmtN(totalAs, 2),
      unit: "л",
      sub: "Расчёт по объёму и крепости",
      iconName: "flask",
      tone: "ruby"
    })}
    ${kpiCard({
      label: "Сырьё",
      value: fmtN(rawCount, 0),
      unit: "поз.",
      sub: rawCount > 0 ? fmtAggregate(rawAgg) : "Добавьте первое сырьё",
      iconName: "cube",
      tone: "blush"
    })}
  </div>`;

  if (items.length === 0) {
    return `${kpi}
      <div class="empty glass">
        <span class="empty-icon">${icon("bottle")}</span>
        <h3>В амбаре пока пусто</h3>
        <p>Добавьте первую позицию: бренди, кальвадос, вино, настойку, сахар или яблоки. Каждая позиция хранится отдельно — её можно списать по частям или удалить.</p>
        <button class="btn btn-primary" type="button" data-action="add-item">${icon("plus")}<span>Добавить позицию</span></button>
      </div>`;
  }

  const metric = resolveChartMetric();
  const chartItems = chartItemsForMetric(metric);
  const segments = buildSegments(chartItems, metric, 6);
  const total = segments.reduce((sum, segment) => sum + segment.value, 0);
  const buckets = buildStorageBuckets(chartItems, metric);
  const metricButtons = `<div class="metric-switch" role="group" aria-label="Единица диаграммы">
    <button type="button" class="${metric === "volume" ? "is-active" : ""}" data-action="chart-metric" data-metric="volume">Литры</button>
    <button type="button" class="${metric === "count" ? "is-active" : ""}" data-action="chart-metric" data-metric="count">Позиции</button>
  </div>`;
  const donutTitle = metric === "volume" ? "Напитки по видам" : "Позиции по видам";
  const donutSub = metric === "volume" ? "Структура объёма готовых напитков" : "Количество позиций во всех категориях";
  const donutBody =
    segments.length > 0
      ? renderDonut(segments, total, metric)
      : renderChartEmpty("Пока нет напитков в литрах или миллилитрах. Добавьте объёмную позицию или переключитесь на «Позиции».");
  const barsTitle = metric === "volume" ? "Где хранятся напитки" : "Где хранятся позиции";
  const barsSub = metric === "volume" ? "Объём по местам хранения" : "Количество позиций по местам хранения";
  const barsBody =
    buckets.length > 0
      ? renderStorageBars(buckets, metric)
      : renderChartEmpty("Пока нет данных для этой диаграммы. Добавьте позиции и укажите место хранения.");
  const charts = `<div class="chart-grid">
    <section class="chart-card glass" aria-label="${esc(donutTitle)}">
      <div class="chart-head">
        <div><h3 class="chart-title">${esc(donutTitle)}</h3><p class="chart-sub">${esc(donutSub)}</p></div>
        ${metricButtons}
      </div>
      ${donutBody}
      <p class="chart-note">${metric === "volume" ? "Учитываются продукты в литрах и миллилитрах. Сырьё и позиции в штуках — в карточках остатков." : "Каждая позиция считается одним сегментом, независимо от единицы измерения."}</p>
    </section>
    <section class="chart-card glass" aria-label="${esc(barsTitle)}">
      <div class="chart-head">
        <div><h3 class="chart-title">${esc(barsTitle)}</h3><p class="chart-sub">${esc(barsSub)}</p></div>
      </div>
      ${barsBody}
      <p class="chart-note">Нажмите на строку, чтобы открыть позиции этого места хранения.</p>
    </section>
  </div>`;

  const categoryGroups = categoryGroupsForBalances(items);
  const balances = `<section class="section">
    <div class="section-head"><div><h2>Остатки по видам</h2><p class="section-sub">Карточки KPI по категориям. Нажмите на карточку, чтобы открыть позиции этого вида.</p></div></div>
    <div class="cat-grid">${categoryGroups.map(renderCategoryBalanceCard).join("")}</div>
  </section>`;
  return `${kpi}${charts}${balances}`;
}

function inventoryCategoryOptions() {
  const kinds = ui.kindFilter === "all" ? ["product", "raw"] : [ui.kindFilter];
  let html = `<option value="all">Все виды</option>`;
  for (const kind of kinds) {
    const entries = S.directoryEntries(state, kind);
    html += `<optgroup label="${esc(S.KINDS[kind].label)}">`;
    for (const entry of entries) {
      html += `<option value="${esc(entry.id)}"${ui.categoryFilter === entry.id ? " selected" : ""}>${esc(entry.name)}</option>`;
    }
    html += `</optgroup>`;
  }
  return html;
}

function inventoryStorageOptions() {
  let html = `<option value="all">Все места</option><option value="__none"${ui.storageFilter === "__none" ? " selected" : ""}>Без места</option>`;
  for (const entry of S.directoryEntries(state, "storage")) {
    html += `<option value="${esc(entry.id)}"${ui.storageFilter === entry.id ? " selected" : ""}>${esc(entry.name)}</option>`;
  }
  return html;
}

function renderInventoryListSection() {
  if (state.items.length === 0) {
    return `<section class="section">
      <div class="empty glass">
        <span class="empty-icon">${icon("bottle")}</span>
        <h3>В амбаре пока пусто</h3>
        <p>Добавьте первый продукт или сырьё. Каждая позиция будет храниться отдельно: её можно списать частично, удалить кнопкой или свайпом влево.</p>
        <button class="btn btn-primary" type="button" data-action="add-item">${icon("plus")}<span>Добавить позицию</span></button>
      </div>
    </section>`;
  }
  const items = state.items;
  const productCount = items.filter((item) => item.kind === "product").length;
  const rawCount = items.filter((item) => item.kind === "raw").length;
  const kindChips = `<div class="chips kind-chips" aria-label="Вид запаса">
    <button class="chip ${ui.kindFilter === "all" ? "is-active" : ""}" type="button" data-action="filter-kind" data-kind="all">Все <span class="count">${items.length}</span></button>
    <button class="chip ${ui.kindFilter === "product" ? "is-active" : ""}" type="button" data-action="filter-kind" data-kind="product">Продукты <span class="count">${productCount}</span></button>
    <button class="chip ${ui.kindFilter === "raw" ? "is-active" : ""}" type="button" data-action="filter-kind" data-kind="raw">Сырьё <span class="count">${rawCount}</span></button>
  </div>`;
  const activeFilters =
    ui.kindFilter !== "all" || ui.categoryFilter !== "all" || ui.storageFilter !== "all" || ui.search.trim() !== "";
  return `<section class="inventory-list-section">
    <div class="search-box">
      <span class="search-icon">${icon("search")}</span>
      <input id="inventory-search" type="search" placeholder="Поиск: напиток, вкус, сырьё" aria-label="Поиск по названию, вкусу, сырью и месту" autocomplete="off" enterkeyhint="search" value="${esc(ui.search)}">
    </div>
    ${kindChips}
    <div class="filter-row">
      <select id="filter-category" aria-label="Фильтр по категории">${inventoryCategoryOptions()}</select>
      <select id="filter-storage" aria-label="Фильтр по месту хранения">${inventoryStorageOptions()}</select>
      <button type="button" class="icon-btn filter-reset${activeFilters ? " is-active" : ""}" data-action="reset-inventory-filters" aria-label="Сбросить фильтры и поиск">${icon("close")}</button>
    </div>
    <div class="sort-row">
      <button type="button" class="sort-button" data-action="open-inventory-sort">
        ${icon("sort")}<span>Сортировка: ${esc(INVENTORY_SORTS[currentInventorySort()].label)}</span>${icon("chevronDown")}
      </button>
    </div>
    <div id="inventory-results">${renderInventoryList()}</div>
  </section>`;
}

const INVENTORY_SORTS = {
  default: { label: "по видам", title: "По видам", note: "Продукты и сырьё по категориям" },
  alpha: { label: "по алфавиту", title: "По алфавиту", note: "Названия от А до Я" },
  recent: { label: "по последнему", title: "По последнему", note: "Сначала недавно добавленные" }
};

function currentInventorySort() {
  return Object.prototype.hasOwnProperty.call(INVENTORY_SORTS, ui.inventorySort) ? ui.inventorySort : "default";
}

function filteredInventoryItems() {
  const query = ui.search.trim().toLowerCase();
  const kindOrder = { product: 0, raw: 1 };
  const categoryOrder = new Map();
  for (const kind of ["product", "raw"]) {
    S.directoryEntries(state, kind).forEach((entry, index) => categoryOrder.set(entry.id, index));
  }
  const matched = state.items
    .filter((item) => {
      if (ui.kindFilter !== "all" && item.kind !== ui.kindFilter) return false;
      if (ui.categoryFilter !== "all" && item.category !== ui.categoryFilter) return false;
      if (ui.storageFilter === "__none") {
        if (item.locationId) return false;
      } else if (ui.storageFilter !== "all" && item.locationId !== ui.storageFilter) {
        return false;
      }
      if (!query) return true;
      const category = categoryOf(item);
      const location = item.locationId ? S.locationName(state, item.locationId) : "";
      const flavors = ingredientsOf(item).map((entry) => entry.name).join(" ");
      return `${item.name} ${category.name} ${location} ${S.KINDS[item.kind]?.label || ""} ${flavors} ${item.notes || ""}`
        .toLowerCase()
        .includes(query);
    })
    .slice();
  const mode = currentInventorySort();
  if (mode === "alpha") {
    return matched.sort(
      (a, b) =>
        a.name.localeCompare(b.name, "ru", { sensitivity: "base" }) ||
        (new Date(a.createdAt).getTime() || 0) - (new Date(b.createdAt).getTime() || 0)
    );
  }
  if (mode === "recent") {
    return matched.sort(
      (a, b) =>
        (new Date(b.createdAt).getTime() || 0) - (new Date(a.createdAt).getTime() || 0) ||
        a.name.localeCompare(b.name, "ru", { sensitivity: "base" })
    );
  }
  return matched.sort((a, b) => {
    const kindDifference = (kindOrder[a.kind] ?? 9) - (kindOrder[b.kind] ?? 9);
    if (kindDifference !== 0) return kindDifference;
    const categoryDifference = (categoryOrder.get(a.category) ?? 999) - (categoryOrder.get(b.category) ?? 999);
    if (categoryDifference !== 0) return categoryDifference;
    const nameDifference = a.name.localeCompare(b.name, "ru", { sensitivity: "base" });
    if (nameDifference !== 0) return nameDifference;
    return (new Date(a.createdAt).getTime() || 0) - (new Date(b.createdAt).getTime() || 0);
  });
}

function inventoryFilterParts() {
  const parts = [];
  if (ui.kindFilter === "product") parts.push("Только продукты");
  else if (ui.kindFilter === "raw") parts.push("Только сырьё");
  if (ui.categoryFilter !== "all") {
    const category = categoryByIdAny(ui.categoryFilter);
    if (category) parts.push(`Вид: ${category.name}`);
  }
  if (ui.storageFilter === "__none") {
    parts.push("Без места хранения");
  } else if (ui.storageFilter !== "all") {
    const location = S.locationName(state, ui.storageFilter);
    if (location) parts.push(`Место: ${location}`);
  }
  const query = ui.search.trim();
  if (query) parts.push(`Поиск: «${query}»`);
  return parts;
}

function renderInventoryList() {
  const items = filteredInventoryItems();
  if (items.length === 0) {
    return `<div class="empty glass">
      <span class="empty-icon">${icon("search")}</span>
      <h3>Ничего не найдено</h3>
      <p>Попробуйте изменить запрос или сбросить фильтры категории и места хранения.</p>
      <button class="btn btn-secondary" type="button" data-action="reset-inventory-filters">Сбросить фильтры</button>
    </div>`;
  }
  return `<div class="list-stack">${items.map(renderItemCard).join("")}</div>`;
}

function renderItemCard(item) {
  const kind = S.KINDS[item.kind] || S.KINDS.raw;
  const category = categoryOf(item);
  const location = locationOf(item);
  const flavors = ingredientsOf(item);
  const stockValue =
    item.kind === "product" && item.pricePerLiter > 0 && S.isVolumeUnit(item.unit)
      ? (S.volumeLiters(item.qty, item.unit) || 0) * item.pricePerLiter
      : 0;
  return `<div class="swipe-item" data-swipe-item data-id="${esc(item.id)}">
    <div class="swipe-actions">
      <button type="button" class="swipe-btn is-out" data-action="quick-out" data-id="${esc(item.id)}">${icon("minus")}<span>Списать</span></button>
      <button type="button" class="swipe-btn is-delete" data-action="delete-item" data-id="${esc(item.id)}">${icon("trash")}<span>Удалить</span></button>
    </div>
    <div class="item-card glass">
      <button type="button" class="item-card-main" data-action="open-item" data-id="${esc(item.id)}">
        <span class="item-icon" style="${categoryStyle(category)}">${icon(categoryIcon(category, item.kind))}</span>
        <span class="item-main">
          <span class="item-name">${esc(item.name)}</span>
          <span class="item-meta">
            <span class="meta-kind">${esc(category.name)}</span>
            ${location ? `<span class="meta-pin">${icon("pin")}<span>${esc(location.name)}</span></span>` : ""}
            ${item.abv ? `<span>${fmtAbv(item.abv)}</span>` : ""}
            ${item.pricePerLiter ? `<span class="meta-price">${fmtMoney(item.pricePerLiter)} ₽/л</span>` : ""}
            ${flavors.length ? `<span class="meta-flavor">Вкус: ${esc(flavors.map((entry) => entry.name).join(", "))}</span>` : ""}
          </span>
        </span>
        <span class="item-side">
          <span class="item-qty">${fmtQty(item.qty)}<small>${esc(item.unit)}</small></span>
          ${stockValue > 0 ? `<span class="item-cost">${fmtMoney(stockValue)} ₽</span>` : ""}
        </span>
      </button>
      <button type="button" class="item-menu-btn" data-action="item-menu" data-id="${esc(item.id)}" aria-label="Действия с позицией «${esc(item.name)}»">${icon("more")}</button>
    </div>
  </div>`;
}

// ---------- Item details, menu and forms ----------

function itemAbsoluteLabel(item) {
  const asL = S.itemAbsoluteAlcohol(item);
  return asL === null ? "" : `${fmtN(asL, 2)} л АС`;
}

function openItemDetail(id) {
  const item = state.items.find((candidate) => candidate.id === id);
  if (!item) {
    toast("Позиция не найдена — возможно, она уже удалена.", "error");
    return;
  }
  const kind = S.KINDS[item.kind] || S.KINDS.raw;
  const category = categoryOf(item);
  const location = locationOf(item);
  const asL = S.itemAbsoluteAlcohol(item);
  const canProcess = S.isVolumeUnit(item.unit) && item.abv > 0;
  const canSell = item.kind === "product" && S.isVolumeUnit(item.unit);
  const flavors = ingredientsOf(item);
  const body = `<div class="detail-hero">
      <div class="detail-metric"><span class="detail-label">Остаток</span><strong class="detail-value">${fmtQty(item.qty)}<small>${esc(item.unit)}</small></strong></div>
      ${item.abv ? `<div class="detail-metric"><span class="detail-label">Крепость</span><strong class="detail-value">${fmtN(item.abv, 1)}<small>%</small></strong></div>` : ""}
      ${asL !== null ? `<div class="detail-metric"><span class="detail-label">Абс. спирт</span><strong class="detail-value">${fmtN(asL, 2)}<small>л</small></strong></div>` : ""}
    </div>
    <div class="detail-tags">
      <span class="detail-tag"><span class="detail-tag-dot" style="background:${category.color}"></span>${esc(kind.label)} · ${esc(category.name)}</span>
      <span class="detail-tag">${icon("pin")}<span>${location ? esc(location.name) : "Без места"}</span></span>
      ${item.pricePerLiter ? `<span class="detail-tag">${icon("cash")}<span>${fmtMoney(item.pricePerLiter)} ₽/л</span></span>` : ""}
      ${canSell && item.pricePerLiter ? `<span class="detail-tag">Оценка остатка: ${fmtMoney((S.volumeLiters(item.qty, item.unit) || 0) * item.pricePerLiter)} ₽</span>` : ""}
      ${flavors.map((entry) => `<span class="detail-tag">${icon(entry.icon && ICONS[entry.icon] ? entry.icon : "apple")}<span>${esc(entry.name)}</span></span>`).join("")}
    </div>
    ${item.notes ? `<p class="detail-note">${esc(item.notes)}</p>` : ""}
    <div class="op-grid">
      <button class="op-btn" type="button" data-action="item-op" data-op="in" data-id="${esc(item.id)}">${icon("arrowDown")}<span>Принять</span></button>
      <button class="op-btn" type="button" data-action="item-op" data-op="out" data-id="${esc(item.id)}">${icon("arrowUp")}<span>Списать</span></button>
      <button class="op-btn" type="button" data-action="item-op" data-op="loss" data-id="${esc(item.id)}">${icon("alert")}<span>Потери</span></button>
      <button class="op-btn" type="button" data-action="transfer-item" data-id="${esc(item.id)}">${icon("transfer")}<span>Переместить</span></button>
      ${canSell ? `<button class="op-btn is-accent" type="button" data-action="sale-item" data-id="${esc(item.id)}">${icon("cash")}<span>Продано</span></button>` : ""}
      ${canProcess ? `<button class="op-btn is-accent is-wide" type="button" data-action="process-item" data-id="${esc(item.id)}">${icon("flask")}<span>Перегонка → продукт</span></button>` : ""}
    </div>
    <div class="detail-actions">
      <button class="btn btn-secondary" type="button" data-action="edit-item" data-id="${esc(item.id)}">${icon("edit")}<span>Изменить</span></button>
      <button class="btn btn-danger-ghost" type="button" data-action="delete-item" data-id="${esc(item.id)}">${icon("trash")}<span>Удалить</span></button>
    </div>`;
  openSheet({ title: item.name, subtitle: `${kind.label} · ${category.name}`, body });
}

function openItemMenu(id) {
  const item = state.items.find((candidate) => candidate.id === id);
  if (!item) {
    toast("Позиция не найдена.", "error");
    return;
  }
  const canProcess = S.isVolumeUnit(item.unit) && item.abv > 0;
  const canSell = item.kind === "product" && S.isVolumeUnit(item.unit);
  const asL = S.itemAbsoluteAlcohol(item);
  const body = `<div class="detail-hero">
      <div class="detail-metric"><span class="detail-label">Остаток</span><strong class="detail-value">${fmtQty(item.qty)}<small>${esc(item.unit)}</small></strong></div>
      ${item.abv ? `<div class="detail-metric"><span class="detail-label">Крепость</span><strong class="detail-value">${fmtN(item.abv, 1)}<small>%</small></strong></div>` : ""}
      ${asL !== null ? `<div class="detail-metric"><span class="detail-label">Абс. спирт</span><strong class="detail-value">${fmtN(asL, 2)}<small>л</small></strong></div>` : ""}
    </div>
    <div class="menu-list">
      <button class="menu-row" type="button" data-action="quick-out" data-id="${esc(item.id)}">
        <span class="menu-icon">${icon("minus")}</span>
        <span class="menu-main"><span class="menu-label">Списать часть</span><span class="menu-sub">0,5 л, другой объём или весь остаток</span></span>
        ${icon("chevron")}
      </button>
      ${canSell ? `<button class="menu-row" type="button" data-action="sale-item" data-id="${esc(item.id)}">
        <span class="menu-icon">${icon("cash")}</span>
        <span class="menu-main"><span class="menu-label">Продано</span><span class="menu-sub">Отметить проданную часть или весь остаток</span></span>
        ${icon("chevron")}
      </button>` : ""}
      <button class="menu-row" type="button" data-action="item-op" data-op="in" data-id="${esc(item.id)}">
        <span class="menu-icon">${icon("plus")}</span>
        <span class="menu-main"><span class="menu-label">Принять остаток</span><span class="menu-sub">Добавить количество к позиции</span></span>
        ${icon("chevron")}
      </button>
      <button class="menu-row" type="button" data-action="transfer-item" data-id="${esc(item.id)}">
        <span class="menu-icon">${icon("transfer")}</span>
        <span class="menu-main"><span class="menu-label">Переместить</span><span class="menu-sub">В другую категорию или место хранения</span></span>
        ${icon("chevron")}
      </button>
      ${canProcess ? `<button class="menu-row" type="button" data-action="process-item" data-id="${esc(item.id)}">
        <span class="menu-icon">${icon("flask")}</span>
        <span class="menu-main"><span class="menu-label">Перегонка → продукт</span><span class="menu-sub">Списать исходник и принять новый продукт</span></span>
        ${icon("chevron")}
      </button>` : ""}
      <button class="menu-row" type="button" data-action="edit-item" data-id="${esc(item.id)}">
        <span class="menu-icon">${icon("edit")}</span>
        <span class="menu-main"><span class="menu-label">Изменить</span><span class="menu-sub">Название, вид, категория, место, крепость, цена за литр</span></span>
        ${icon("chevron")}
      </button>
      <button class="menu-row is-danger" type="button" data-action="delete-item" data-id="${esc(item.id)}">
        <span class="menu-icon">${icon("trash")}</span>
        <span class="menu-main"><span class="menu-label">Удалить позицию</span><span class="menu-sub">Убрать весь остаток из списка</span></span>
        ${icon("chevron")}
      </button>
    </div>`;
  openSheet({ title: item.name, subtitle: "Быстрые действия", body });
}

function numberField({ name, label, unit = "", placeholder = "", value = "", hint = "", min = "0" }) {
  const fullLabel = unit ? `${label}, ${unit}` : label;
  const displayValue = value === "" || value === null || value === undefined ? "" : inputNumber(value);
  return `<label class="field">
    <span class="field-label">${esc(fullLabel)}</span>
    <input name="${esc(name)}" type="text" inputmode="decimal" enterkeyhint="done" placeholder="${esc(placeholder)}" value="${esc(displayValue)}" autocomplete="off">
    ${hint ? `<span class="field-hint">${esc(hint)}</span>` : ""}
  </label>`;
}

function categoryOptionsFor(kindId, selectedId = "") {
  const entries = S.directoryEntries(state, kindId);
  if (entries.length === 0) return `<option value="">Без категории</option>`;
  return entries
    .map(
      (entry) =>
        `<option value="${esc(entry.id)}"${entry.id === selectedId ? " selected" : ""}>${esc(entry.name)}</option>`
    )
    .join("");
}

function locationOptionsFor(selectedId = "") {
  let html = `<option value="">Без места</option>`;
  for (const entry of S.directoryEntries(state, "storage")) {
    html += `<option value="${esc(entry.id)}"${entry.id === selectedId ? " selected" : ""}>${esc(entry.name)}</option>`;
  }
  return html;
}

function openItemForm(existing = null) {
  const initialKind = existing && S.KINDS[existing.kind] ? existing.kind : "product";
  const categoryEntries = S.directoryEntries(state, initialKind);
  const initialCategory =
    existing && categoryEntries.some((entry) => entry.id === existing.category)
      ? existing.category
      : (categoryEntries[0]?.id || "");
  const initialUnit = existing && S.UNITS.includes(existing.unit) ? existing.unit : "л";
  const initialAbv = existing && S.isVolumeUnit(initialUnit) && existing.abv ? inputNumber(existing.abv) : "";
  const initialPrice =
    existing && initialKind === "product" && initialUnit && S.isVolumeUnit(initialUnit) && existing.pricePerLiter
      ? inputNumber(existing.pricePerLiter)
      : "";
  const initialLocation = existing?.locationId || "";
  const isVolume = S.isVolumeUnit(initialUnit);
  const selectedIngredientIds = new Set(Array.isArray(existing?.ingredientIds) ? existing.ingredientIds : []);
  const ingredientEntries = S.directoryEntries(state, "ingredient");
  const selectedIngredientNames = ingredientEntries.filter((entry) => selectedIngredientIds.has(entry.id)).map((entry) => entry.name);
  const ingredientChips = ingredientEntries
    .map(
      (entry) =>
        `<button type="button" class="ingredient-chip${selectedIngredientIds.has(entry.id) ? " is-active" : ""}" data-ingredient-id="${esc(entry.id)}" aria-pressed="${selectedIngredientIds.has(entry.id)}"><span class="ingredient-chip-icon" style="${categoryStyle(entry)}">${icon(entry.icon && ICONS[entry.icon] ? entry.icon : "apple")}</span><span>${esc(entry.name)}</span></button>`
    )
    .join("");
  const kindButton = (kindId, label, iconName) =>
    `<button type="button" class="kind-option ${initialKind === kindId ? "is-active" : ""}" data-kind-option="${kindId}">${icon(iconName)}<span>${esc(label)}</span></button>`;
  const body = `<form id="item-form" class="form" novalidate>
    <label class="field">
      <span class="field-label">Название <span class="optional">необязательно</span></span>
      <input name="name" type="text" maxlength="120" placeholder="Например, Кальвадос 2024" value="${esc(existing?.name || "")}" autocomplete="off">
    </label>
    <div class="field-row kind-category-row">
      <div class="field">
        <span class="field-label">Вид</span>
        <div class="kind-switch" role="group" aria-label="Вид позиции">
          ${kindButton("product", S.KINDS.product.label, "bottle")}
          ${kindButton("raw", S.KINDS.raw.label, "cube")}
        </div>
        <input type="hidden" name="kind" value="${esc(initialKind)}">
      </div>
      <label class="field">
        <span class="field-label">Категория</span>
        <select name="category">${categoryOptionsFor(initialKind, initialCategory)}</select>
      </label>
    </div>
    <div class="field-row">
      <label class="field">
        <span class="field-label">Единица измерения</span>
        <select name="unit">${S.UNITS.map((unit) => `<option value="${esc(unit)}"${unit === initialUnit ? " selected" : ""}>${esc(unit)}</option>`).join("")}</select>
      </label>
      <label class="field">
        <span class="field-label">Количество</span>
        <input name="qty" type="text" inputmode="decimal" enterkeyhint="done" placeholder="например, 1,5" value="${existing ? inputNumber(existing.qty) : ""}" autocomplete="off">
      </label>
    </div>
    <div class="form-divider"><span>Дополнительно</span></div>
    <div class="field-row">
      <label class="field${isVolume ? "" : " is-hidden"}" id="abv-field">
        <span class="field-label">Крепость, % <span class="optional">необязательно</span></span>
        <input name="abv" type="text" inputmode="decimal" enterkeyhint="done" placeholder="например, 42" value="${esc(initialAbv)}" autocomplete="off">
      </label>
      <label class="field${initialKind === "product" && isVolume ? "" : " is-hidden"}" id="price-field">
        <span class="field-label">Цена за литр, ₽ <span class="optional">необязательно</span></span>
        <input name="pricePerLiter" type="text" inputmode="decimal" enterkeyhint="done" placeholder="1800" value="${esc(initialPrice)}" autocomplete="off">
      </label>
    </div>
    <div class="field${initialKind === "product" ? "" : " is-hidden"}" id="ingredients-field">
      <span class="field-label">Основные ингредиенты и вкусы <span class="optional">можно несколько</span></span>
      <div class="ingredient-picker" id="ingredient-picker">
        <div class="ingredient-chips" role="group" aria-label="Основные ингредиенты и вкусы">
          ${ingredientChips || '<span class="field-hint">Справочник ингредиентов пуст — добавьте вкусы в настройках.</span>'}
        </div>
        <p class="field-hint" id="ingredient-picker-hint">${selectedIngredientNames.length ? `Выбрано: ${esc(selectedIngredientNames.join(", "))}` : "Необязательно. Нажмите на один или несколько вкусов."}</p>
      </div>
    </div>
    <label class="field" id="location-field">
      <span class="field-label">Место хранения</span>
      <select name="locationId">${locationOptionsFor(initialLocation)}</select>
    </label>
    <label class="field">
      <span class="field-label">Комментарий <span class="optional">необязательно</span></span>
      <textarea name="notes" rows="2" maxlength="600" placeholder="Партия, тара, условия хранения...">${esc(existing?.notes || "")}</textarea>
    </label>
    ${
      existing
        ? '<p class="field-hint">Если изменить количество здесь, разница попадёт в журнал как корректировка. Для обычного списания используйте «Списать часть».</p>'
        : ""
    }
    <div class="form-error" id="item-error"></div>
    <div class="form-actions">
      <button class="btn btn-secondary" type="button" data-close>Отмена</button>
      <button class="btn btn-primary" type="submit">${existing ? "Сохранить" : "Добавить позицию"}</button>
    </div>
  </form>`;
  const sheet = openSheet({
    title: existing ? "Редактировать позицию" : "Новая позиция",
    subtitle: existing ? "Изменения сохранятся в журнале" : "Заполните три ряда — остальное можно добавить ниже",
    body
  });
  const form = sheet.body.querySelector("#item-form");
  const errorEl = form.querySelector("#item-error");
  const kindInput = form.elements.namedItem("kind");
  const categorySelect = form.elements.namedItem("category");
  const unitSelect = form.elements.namedItem("unit");
  const abvField = form.querySelector("#abv-field");
  const priceField = form.querySelector("#price-field");
  const ingredientsField = form.querySelector("#ingredients-field");
  const abvInput = form.elements.namedItem("abv");
  const syncExtras = () => {
    const volume = S.isVolumeUnit(unitSelect.value);
    const product = kindInput.value === "product";
    const showPrice = product && volume;
    abvField.classList.toggle("is-hidden", !volume);
    abvField.classList.toggle("is-wide", volume && !showPrice);
    priceField.classList.toggle("is-hidden", !showPrice);
    ingredientsField.classList.toggle("is-hidden", !product);
    if (!volume) abvInput.value = "";
  };

  form.querySelector("#ingredient-picker")?.addEventListener("click", (event) => {
    const chip = event.target.closest("[data-ingredient-id]");
    if (!chip) return;
    const id = chip.dataset.ingredientId;
    if (selectedIngredientIds.has(id)) {
      selectedIngredientIds.delete(id);
      chip.classList.remove("is-active");
      chip.setAttribute("aria-pressed", "false");
    } else {
      selectedIngredientIds.add(id);
      chip.classList.add("is-active");
      chip.setAttribute("aria-pressed", "true");
    }
    const names = S.directoryEntries(state, "ingredient").filter((entry) => selectedIngredientIds.has(entry.id)).map((entry) => entry.name);
    const hint = form.querySelector("#ingredient-picker-hint");
    if (hint) {
      hint.textContent = names.length ? `Выбрано: ${names.join(", ")}` : "Необязательно. Нажмите на один или несколько вкусов.";
    }
  });

  form.querySelectorAll("[data-kind-option]").forEach((button) => {
    button.addEventListener("click", () => {
      const nextKind = button.dataset.kindOption;
      if (kindInput.value === nextKind) return;
      kindInput.value = nextKind;
      form.querySelectorAll("[data-kind-option]").forEach((candidate) => candidate.classList.toggle("is-active", candidate === button));
      const entries = S.directoryEntries(state, nextKind);
      const preferred = entries.find((entry) => entry.id === (nextKind === "product" ? "prod_other" : "raw_other")) || entries[0];
      categorySelect.innerHTML = categoryOptionsFor(nextKind, preferred?.id || "");
      categorySelect.value = preferred?.id || "";
      syncExtras();
    });
  });

  unitSelect.addEventListener("change", syncExtras);
  syncExtras();

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFormError(errorEl);
    const data = new FormData(form);
    const unit = data.get("unit");
    const input = {
      name: data.get("name"),
      kind: data.get("kind"),
      category: data.get("category"),
      unit,
      qty: data.get("qty"),
      abv: S.isVolumeUnit(unit) ? data.get("abv") : null,
      pricePerLiter: data.get("kind") === "product" && S.isVolumeUnit(unit) ? data.get("pricePerLiter") : null,
      ingredientIds: data.get("kind") === "product" ? [...selectedIngredientIds] : [],
      locationId: data.get("locationId"),
      notes: data.get("notes")
    };
    try {
      const item = existing ? S.updateItem(state, existing.id, input) : S.createItem(state, input);
      closeModal();
      if (!existing) {
        ui.inventoryTab = "list";
        ui.kindFilter = "all";
        ui.categoryFilter = "all";
        ui.storageFilter = "all";
        ui.search = "";
      }
      commit(existing ? "Позиция обновлена" : `Позиция «${item.name}» добавлена`, "check");
    } catch (error) {
      showFormError(errorEl, error.message || "Не удалось сохранить позицию.");
    }
  });
  focusSheetField(sheet, 'input[name="name"]');
}

function openOperationModal(itemId, type) {
  const item = state.items.find((candidate) => candidate.id === itemId);
  if (!item) {
    toast("Позиция не найдена.", "error");
    return;
  }
  if (!["in", "out", "loss"].includes(type)) return;
  const configs = {
    in: {
      title: "Принять остаток",
      subtitle: "Добавим количество к этой позиции.",
      label: "Сколько добавить",
      confirm: "Добавить",
      placeholder: "Закупка, возврат, новый остаток...",
      toast: "Остаток пополнен",
      icon: "plus"
    },
    out: {
      title: "Списать часть",
      subtitle: "Можно списать 0,5 л, другой объём или весь остаток.",
      label: "Сколько списать",
      confirm: "Списать",
      placeholder: "Дегустация, розлив, закладка браги...",
      toast: "Списание записано",
      icon: "minus"
    },
    loss: {
      title: "Списание потерь",
      subtitle: "Недостача, потери при перегонке или испортившийся остаток.",
      label: "Сколько списать",
      confirm: "Списать потери",
      placeholder: "Потери при перегонке...",
      toast: "Потери записаны",
      icon: "alert"
    }
  };
  const config = configs[type];
  const unitPresets = {
    л: [0.1, 0.25, 0.5, 1],
    мл: [50, 100, 250, 500],
    кг: [0.1, 0.5, 1],
    г: [50, 100, 250, 500],
    шт: [1, 2, 3]
  };
  let presetHtml = "";
  if (type !== "in") {
    const presets = (unitPresets[item.unit] || []).filter((preset) => preset < item.qty - 1e-9);
    presetHtml = `<div class="preset-row" aria-label="Быстрое количество">
      ${presets.map((preset) => `<button type="button" class="preset-chip" data-preset="${preset}">−${fmtQty(preset)} ${esc(item.unit)}</button>`).join("")}
      <button type="button" class="preset-chip is-all" data-preset="${inputNumber(item.qty)}">Весь остаток</button>
    </div>`;
  }
  const body = `<form id="operation-form" class="form" novalidate>
    <div class="op-banner"><span>Сейчас в наличии</span><strong>${fmtQty(item.qty)} ${esc(item.unit)}</strong></div>
    ${presetHtml}
    <label class="field">
      <span class="field-label">${config.label}, ${esc(item.unit)}</span>
      <input name="amount" type="text" inputmode="decimal" enterkeyhint="done" placeholder="например, 0,5" autocomplete="off">
    </label>
    <label class="field">
      <span class="field-label">Комментарий <span class="optional">необязательно</span></span>
      <input name="note" type="text" maxlength="160" placeholder="${esc(config.placeholder)}" autocomplete="off">
    </label>
    <p class="calc-note">${type === "in" ? "Сумма попадёт в журнал как приход." : "Остаток уменьшится сразу. Если списать всё, позиция исчезнет из списка, а операция останется в журнале."}</p>
    <div class="form-error" id="operation-error"></div>
    <div class="form-actions">
      <button class="btn btn-secondary" type="button" data-close>Отмена</button>
      <button class="btn btn-primary" type="submit">${config.confirm}</button>
    </div>
  </form>`;
  const sheet = openSheet({ title: `${config.title}: ${item.name}`, subtitle: config.subtitle, body });
  const form = sheet.body.querySelector("#operation-form");
  const errorEl = form.querySelector("#operation-error");
  const amountInput = form.elements.namedItem("amount");
  form.querySelectorAll(".preset-chip").forEach((button) => {
    button.addEventListener("click", () => {
      amountInput.value = inputNumber(button.dataset.preset);
      form.querySelectorAll(".preset-chip").forEach((candidate) => candidate.classList.toggle("is-active", candidate === button));
      amountInput.focus({ preventScroll: true });
    });
  });
  amountInput.addEventListener("input", () => {
    form.querySelectorAll(".preset-chip").forEach((candidate) => candidate.classList.remove("is-active"));
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFormError(errorEl);
    const data = new FormData(form);
    try {
      const result = S.applyOperation(state, item.id, type, data.get("amount"), data.get("note"));
      closeModal();
      if (result.removed) commit("Позиция списана полностью и убрана из запасов", "trash");
      else commit(config.toast, config.icon);
    } catch (error) {
      showFormError(errorEl, error.message || "Не удалось записать операцию.");
    }
  });
  focusSheetField(sheet, 'input[name="amount"]');
}

function openSaleModal(itemId) {
  const item = state.items.find((candidate) => candidate.id === itemId);
  if (!item) {
    toast("Позиция не найдена.", "error");
    return;
  }
  if (item.kind !== "product" || !S.isVolumeUnit(item.unit)) {
    toast("Продажа по цене за литр доступна для продуктов в литрах или миллилитрах.", "error");
    return;
  }
  const unitPresets = {
    л: [0.1, 0.25, 0.5, 1],
    мл: [50, 100, 250, 500]
  };
  const presets = (unitPresets[item.unit] || []).filter((preset) => preset < item.qty - 1e-9);
  const presetHtml = `<div class="preset-row" aria-label="Быстрое количество">
    ${presets.map((preset) => `<button type="button" class="preset-chip" data-preset="${preset}">−${fmtQty(preset)} ${esc(item.unit)}</button>`).join("")}
    <button type="button" class="preset-chip is-all" data-preset="${inputNumber(item.qty)}">Весь остаток</button>
  </div>`;
  const body = `<form id="sale-form" class="form" novalidate>
    <div class="op-banner"><span>Сейчас в наличии</span><strong>${fmtQty(item.qty)} ${esc(item.unit)} · ${item.abv ? fmtAbv(item.abv) : "крепость не указана"}</strong></div>
    <div class="field">
      <span class="field-label">Сколько продано</span>
      ${presetHtml}
    </div>
    <div class="field-row">
      <label class="field">
        <span class="field-label">Количество, ${esc(item.unit)}</span>
        <input name="amount" type="text" inputmode="decimal" enterkeyhint="done" placeholder="например, 0,5" autocomplete="off">
      </label>
      <label class="field">
        <span class="field-label">Цена продажи за литр, ₽</span>
        <input name="pricePerLiter" type="text" inputmode="decimal" enterkeyhint="done" placeholder="1800" value="${item.pricePerLiter ? inputNumber(item.pricePerLiter) : ""}" autocomplete="off">
      </label>
    </div>
    <div class="sale-preview" id="sale-preview">Сумма продажи: —</div>
    <label class="field">
      <span class="field-label">Комментарий <span class="optional">необязательно</span></span>
      <input name="note" type="text" maxlength="160" placeholder="Покупатель, заказ, подарок..." autocomplete="off">
    </label>
    <p class="calc-note">Остаток позиции уменьшится на указанное количество. Если продано всё, позиция исчезнет из запасов. Продажа сохранится в журнале и отчётах.</p>
    <div class="form-error" id="sale-error"></div>
    <div class="form-actions">
      <button class="btn btn-secondary" type="button" data-close>Отмена</button>
      <button class="btn btn-primary" type="submit">Отметить «Продано»</button>
    </div>
  </form>`;
  const sheet = openSheet({ title: `Продано: ${item.name}`, subtitle: "Отметьте проданную часть или всю позицию", body });
  const form = sheet.body.querySelector("#sale-form");
  const errorEl = form.querySelector("#sale-error");
  const amountInput = form.elements.namedItem("amount");
  const priceInput = form.elements.namedItem("pricePerLiter");
  const preview = form.querySelector("#sale-preview");
  const updatePreview = () => {
    const amount = S.toNumber(amountInput.value);
    const price = S.toNumber(priceInput.value);
    if (amount === null || price === null || amount <= 0 || price < 0) {
      preview.innerHTML = "Сумма продажи: —";
      return;
    }
    const volume = S.volumeLiters(amount, item.unit) || 0;
    preview.innerHTML = `Сумма продажи: <strong>${fmtMoney(volume * price)} ₽</strong> · ${fmtVolume(volume)} × ${fmtMoney(price)} ₽/л`;
  };
  form.querySelectorAll(".preset-chip").forEach((button) => {
    button.addEventListener("click", () => {
      amountInput.value = inputNumber(button.dataset.preset);
      form.querySelectorAll(".preset-chip").forEach((candidate) => candidate.classList.toggle("is-active", candidate === button));
      amountInput.focus({ preventScroll: true });
      updatePreview();
    });
  });
  amountInput.addEventListener("input", () => {
    form.querySelectorAll(".preset-chip").forEach((candidate) => candidate.classList.remove("is-active"));
    updatePreview();
  });
  priceInput.addEventListener("input", updatePreview);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFormError(errorEl);
    const data = new FormData(form);
    try {
      const result = S.sellItem(state, item.id, {
        amount: data.get("amount"),
        pricePerLiter: data.get("pricePerLiter"),
        note: data.get("note")
      });
      closeModal();
      commit(`Продано: ${fmtQty(result.sale.qty)} ${item.unit} на ${fmtMoney(result.amount)} ₽`, "cash");
    } catch (error) {
      showFormError(errorEl, error.message || "Не удалось отметить продажу.");
    }
  });
  focusSheetField(sheet, 'input[name="amount"]');
}

function openProcessModal(sourceId) {
  const source = state.items.find((candidate) => candidate.id === sourceId);
  if (!source) {
    toast("Позиция не найдена.", "error");
    return;
  }
  if (!S.isVolumeUnit(source.unit) || !(source.abv > 0)) {
    toast("Для перегонки нужна объёмная позиция с указанной крепостью.", "error");
    return;
  }
  const productEntries = S.directoryEntries(state, "product");
  const defaultProduct = productEntries.find((entry) => entry.id === "prod_distillate") || productEntries[0];
  const productOptions = productEntries.length
    ? productEntries
        .map(
          (entry) =>
            `<option value="${esc(entry.id)}"${entry.id === defaultProduct?.id ? " selected" : ""}>${esc(entry.name)}</option>`
        )
        .join("")
    : `<option value="">Без категории</option>`;
  const body = `<form id="process-form" class="form" novalidate>
    <div class="op-banner"><span>Исходник: ${fmtQty(source.qty)} ${esc(source.unit)} · ${fmtAbv(source.abv)}</span><strong>${fmtN(S.itemAbsoluteAlcohol(source) || 0, 2)} л АС</strong></div>
    <div class="field-row">
      ${numberField({ name: "amount", label: "Переработать", unit: source.unit, placeholder: "например, 10", min: "0" })}
      <label class="field">
        <span class="field-label">Вид продукта</span>
        <select name="productCategory">${productOptions}</select>
      </label>
    </div>
    <div class="field-row">
      ${numberField({ name: "productQty", label: "Объём продукта", unit: source.unit, placeholder: "например, 2,5", min: "0" })}
      ${numberField({ name: "productAbv", label: "Крепость продукта", unit: "%", placeholder: "например, 60", min: "0.1" })}
    </div>
    <label class="field">
      <span class="field-label">Название продукта <span class="optional">необязательно</span></span>
      <input name="productName" type="text" maxlength="120" placeholder="${esc(defaultProduct?.name || "Например, Кальвадос")}" autocomplete="off">
      <span class="field-hint">Если оставить пустым, позиция получит название вида продукта.</span>
    </label>
    <label class="field">
      <span class="field-label">Место хранения продукта</span>
      <select name="productLocationId">${locationOptionsFor(source.locationId || "")}</select>
    </label>
    <label class="field">
      <span class="field-label">Комментарий <span class="optional">необязательно</span></span>
      <input name="note" type="text" maxlength="160" placeholder="Вторая перегонка, дробный отбор..." autocomplete="off">
    </label>
    <p class="calc-note">Спирт пересчитывается по объёму и крепости; разница списывается как потери. Продукт станет отдельной позицией в списке запасов.</p>
    <div class="form-error" id="process-error"></div>
    <div class="form-actions">
      <button class="btn btn-secondary" type="button" data-close>Отмена</button>
      <button class="btn btn-primary" type="submit">Записать перегонку</button>
    </div>
  </form>`;
  const sheet = openSheet({ title: `Перегонка: ${source.name}`, subtitle: "Списываем исходник и принимаем продукт в запасы", body });
  const form = sheet.body.querySelector("#process-form");
  const errorEl = form.querySelector("#process-error");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFormError(errorEl);
    const data = new FormData(form);
    try {
      const result = S.processItem(state, source.id, {
        amount: data.get("amount"),
        productCategory: data.get("productCategory"),
        productQty: data.get("productQty"),
        productAbv: data.get("productAbv"),
        productName: data.get("productName"),
        productLocationId: data.get("productLocationId"),
        note: data.get("note")
      });
      closeModal();
      commit(`Перегонка записана: ${fmtQty(result.product.qty)} ${result.product.unit} «${result.product.name}»`, "flask");
    } catch (error) {
      showFormError(errorEl, error.message || "Не удалось записать перегонку.");
    }
  });
  focusSheetField(sheet, 'input[name="amount"]');
}

function openTransferModal(sourceId) {
  const source = state.items.find((candidate) => candidate.id === sourceId);
  if (!source) {
    toast("Позиция не найдена.", "error");
    return;
  }
  const initialKind = S.KINDS[source.kind] ? source.kind : "raw";
  const initialCategory = S.findDirectoryEntry(state, initialKind, source.category)?.id || S.directoryEntries(state, initialKind)[0]?.id || "";
  const kindOptions = S.KIND_LIST.map(
    (kind) => `<option value="${kind.id}"${kind.id === initialKind ? " selected" : ""}>${esc(kind.label)}</option>`
  ).join("");
  const body = `<form id="transfer-form" class="form" novalidate>
    <div class="op-banner"><span>Сейчас в наличии</span><strong>${fmtQty(source.qty)} ${esc(source.unit)}</strong></div>
    <div class="field-row">
      ${numberField({ name: "amount", label: "Сколько переместить", unit: source.unit, placeholder: "например, 0,5", min: "0" })}
      <label class="field">
        <span class="field-label">Новый вид</span>
        <select name="targetKind">${kindOptions}</select>
      </label>
    </div>
    <div class="field-row">
      <label class="field">
        <span class="field-label">Категория</span>
        <select name="targetCategory">${categoryOptionsFor(initialKind, initialCategory)}</select>
      </label>
      <label class="field">
        <span class="field-label">Место хранения</span>
        <select name="targetLocationId">${locationOptionsFor(source.locationId || "")}</select>
      </label>
    </div>
    <label class="field">
      <span class="field-label">Название новой позиции <span class="optional">необязательно</span></span>
      <input name="name" type="text" maxlength="120" value="${esc(source.name)}" placeholder="${esc(source.name)}" autocomplete="off">
    </label>
    <label class="field">
      <span class="field-label">Комментарий <span class="optional">необязательно</span></span>
      <input name="note" type="text" maxlength="160" placeholder="Например, перелито в другую тару..." autocomplete="off">
    </label>
    <p class="calc-note">Остаток исходной позиции уменьшится на выбранное количество. В списке появится новая отдельная позиция; крепость переносится для объёмных единиц.</p>
    <div class="form-error" id="transfer-error"></div>
    <div class="form-actions">
      <button class="btn btn-secondary" type="button" data-close>Отмена</button>
      <button class="btn btn-primary" type="submit">Переместить</button>
    </div>
  </form>`;
  const sheet = openSheet({ title: `Переместить: ${source.name}`, subtitle: "Остаток переезжает в новую позицию", body });
  const form = sheet.body.querySelector("#transfer-form");
  const errorEl = form.querySelector("#transfer-error");
  const targetKindSelect = form.elements.namedItem("targetKind");
  const targetCategorySelect = form.elements.namedItem("targetCategory");
  targetKindSelect.addEventListener("change", () => {
    const entries = S.directoryEntries(state, targetKindSelect.value);
    const preferred = entries.find((entry) => entry.id === (targetKindSelect.value === source.kind ? source.category : "")) || entries[0];
    targetCategorySelect.innerHTML = categoryOptionsFor(targetKindSelect.value, preferred?.id || "");
    targetCategorySelect.value = preferred?.id || "";
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFormError(errorEl);
    const data = new FormData(form);
    try {
      const result = S.transferItem(state, source.id, {
        amount: data.get("amount"),
        targetKind: data.get("targetKind"),
        targetCategory: data.get("targetCategory"),
        targetLocationId: data.get("targetLocationId"),
        name: data.get("name"),
        note: data.get("note")
      });
      closeModal();
      commit(`Перемещено: ${fmtQty(result.moved.qty)} ${result.moved.unit} → «${result.moved.name}»`, "transfer");
    } catch (error) {
      showFormError(errorEl, error.message || "Не удалось переместить остаток.");
    }
  });
  focusSheetField(sheet, 'input[name="amount"]');
}

function undoOperationFlow(operationId) {
  try {
    S.undoOperation(state, operationId);
    commit("Операция отменена — данные восстановлены", "undo");
  } catch (error) {
    toast(error.message || "Не удалось отменить операцию.", "error");
  }
}

function redoOperationFlow(operationId) {
  try {
    S.redoOperation(state, operationId);
    commit("Операция снова активна — действие применено повторно", "redo");
  } catch (error) {
    toast(error.message || "Не удалось вернуть операцию.", "error");
  }
}

async function deleteItemFlow(id) {
  const item = state.items.find((candidate) => candidate.id === id);
  if (!item) return;
  const ok = await confirmDialog({
    title: "Удалить позицию?",
    text: `Позиция «${item.name}» (${fmtQty(item.qty)} ${item.unit}) будет удалена из запасов. История операций в журнале сохранится.`,
    confirmLabel: "Удалить",
    danger: true
  });
  if (!ok) return;
  try {
    S.deleteItem(state, id);
    closeModal();
    commit("Позиция удалена", "trash");
  } catch (error) {
    toast(error.message || "Не удалось удалить позицию.", "error");
  }
}

// ---------- Swipe-to-actions ----------

let swipePointer = null;
let suppressClickUntil = 0;

function closeSwipes(except = null) {
  document.querySelectorAll(".swipe-item.is-open, .swipe-item.is-dragging").forEach((row) => {
    if (row === except) return;
    row.classList.remove("is-open", "is-dragging");
    row.style.removeProperty("--swipe-x");
  });
}

function swipeWidth(row) {
  return row.querySelector(".swipe-actions")?.offsetWidth || 168;
}

function onSwipePointerDown(event) {
  if (event.pointerType === "mouse") return;
  const target = event.target instanceof Element ? event.target : null;
  if (!target) return;
  const card = target.closest(".item-card");
  if (!card) return;
  if (target.closest(".item-menu-btn")) return;
  const row = card.closest(".swipe-item");
  if (!row) return;
  const width = swipeWidth(row);
  swipePointer = {
    id: event.pointerId,
    row,
    startX: event.clientX,
    startY: event.clientY,
    startOffset: row.classList.contains("is-open") ? -width : 0,
    width,
    horizontal: null,
    moved: false,
    offset: null
  };
}

function onSwipePointerMove(event) {
  if (!swipePointer || event.pointerId !== swipePointer.id) return;
  if (event.pointerType === "mouse") return;
  const pointer = swipePointer;
  const dx = event.clientX - pointer.startX;
  const dy = event.clientY - pointer.startY;
  if (pointer.horizontal === null) {
    if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
    pointer.horizontal = Math.abs(dx) > Math.abs(dy);
    if (!pointer.horizontal) {
      swipePointer = null;
      return;
    }
    closeSwipes(pointer.row);
    pointer.row.classList.add("is-dragging");
    pointer.moved = true;
  }
  if (!pointer.horizontal) return;
  if (event.cancelable) event.preventDefault();
  const offset = Math.max(-pointer.width, Math.min(0, pointer.startOffset + dx));
  pointer.offset = offset;
  pointer.row.style.setProperty("--swipe-x", `${offset}px`);
}

function onSwipePointerEnd(event) {
  if (!swipePointer) return;
  if (event && event.pointerId !== undefined && event.pointerId !== swipePointer.id) return;
  const pointer = swipePointer;
  swipePointer = null;
  if (pointer.horizontal === null) return;
  pointer.row.classList.remove("is-dragging");
  pointer.row.style.removeProperty("--swipe-x");
  if (pointer.offset !== null) {
    pointer.row.classList.toggle("is-open", pointer.offset < -pointer.width * 0.38);
  }
  if (pointer.moved) suppressClickUntil = Date.now() + 320;
}

// ---------- Journal view ----------

function operationIcon(type) {
  const map = { in: "arrowDown", out: "arrowUp", sale: "cash", loss: "alert", process: "flask", transfer: "transfer", adjust: "edit" };
  return map[type] || "journal";
}

function describeOperation(operation) {
  const unit = operation.unit || "";
  const qty = fmtQty(operation.qty);
  const abv = operation.abv ? ` · ${fmtAbv(operation.abv)}` : "";
  switch (operation.type) {
    case "in":
      return `+${qty} ${unit}${abv}`;
    case "out":
      return `−${qty} ${unit}${abv}`;
    case "loss":
      return `Списано ${qty} ${unit}${abv}`;
    case "sale": {
      const price = operation.meta?.pricePerLiter ? ` · ${fmtMoney(operation.meta.pricePerLiter)} ₽/л` : "";
      const money = operation.meta?.amount !== undefined ? ` · ${fmtMoney(operation.meta.amount)} ₽` : "";
      return `Продано ${qty} ${unit}${abv}${price}${money}`;
    }
    case "adjust": {
      const sign = operation.delta >= 0 ? "+" : "−";
      return `${sign}${fmtQty(Math.abs(operation.delta))} ${unit}${abv} — ручная корректировка`;
    }
    case "transfer": {
      const targetKind = operation.meta?.toKind;
      const targetCategory = targetKind
        ? S.findDirectoryEntry(state, targetKind, operation.meta?.toCategory)
        : categoryByIdAny(operation.meta?.toCategory);
      return `−${qty} ${unit} → «${operation.meta?.toName || "новая позиция"}»${targetCategory ? ` · ${targetCategory.name}` : ""}`;
    }
    case "process": {
      const loss = operation.meta?.lossAsL ? ` · потери ${fmtN(operation.meta.lossAsL, 2)} л АС` : "";
      if (operation.meta?.direction === "in" || operation.delta > 0) {
        return `+${qty} ${unit}${abv} из «${operation.meta?.fromName || "—"}»${loss}`;
      }
      const productAbv = operation.meta?.producedAbv ? ` · ${fmtAbv(operation.meta.producedAbv)}` : "";
      return `−${qty} ${unit}${abv} → «${operation.meta?.producedName || "продукт"}» ${fmtQty(operation.meta?.producedQty || 0)} ${operation.meta?.producedUnit || ""}${productAbv}${loss}`;
    }
    default:
      return `${qty} ${unit}`;
  }
}

function renderJournalView() {
  const operations = state.operations.slice().sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
  const availableTypes = new Set(operations.map((operation) => operation.type));
  if (ui.journalFilter !== "all" && !availableTypes.has(ui.journalFilter)) ui.journalFilter = "all";

  const typeEntries = Object.entries(S.OPERATION_TYPES).filter(([type]) => availableTypes.has(type));
  let chips = `<button class="chip ${ui.journalFilter === "all" ? "is-active" : ""}" type="button" data-action="filter-journal" data-filter="all">Все <span class="count">${operations.length}</span></button>`;
  for (const [type, label] of typeEntries) {
    const count = operations.filter((operation) => operation.type === type).length;
    chips += `<button class="chip ${ui.journalFilter === type ? "is-active" : ""}" type="button" data-action="filter-journal" data-filter="${type}">${esc(label)} <span class="count">${count}</span></button>`;
  }

  const filtered = operations.filter((operation) => ui.journalFilter === "all" || operation.type === ui.journalFilter);

  if (operations.length === 0) {
    return `<div class="page">
      <section class="section">
        <div class="section-head"><div><h2>Журнал</h2><p class="section-sub">Каждое движение — с датой, комментарием и остатком.</p></div></div>
        <div class="empty glass">
          <span class="empty-icon">${icon("journal")}</span>
          <h3>Журнал пока пуст</h3>
          <p>Операции с запасами — приход, списание, перегонка и перемещение — появятся здесь.</p>
          <button class="btn btn-primary" type="button" data-action="go-tab" data-tab="inventory">${icon("archive")}<span>Перейти к запасам</span></button>
        </div>
      </section>
    </div>`;
  }

  const groups = new Map();
  for (const operation of filtered) {
    const key = localDayKey(operation.at);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(operation);
  }
  const groupKeys = [...groups.keys()].sort((a, b) => b.localeCompare(a));

  const groupsHtml = groupKeys
    .map((key) => `<div class="journal-day">
      <h3 class="day-title">${esc(formatDayTitle(key))}</h3>
      <div class="list-stack">
        ${groups
          .get(key)
          .map((operation) => {
            const label = S.OPERATION_TYPES[operation.type] || "Операция";
            const after =
              operation.after !== null && operation.after !== undefined
                ? `<p class="journal-after">Остаток после операции: ${fmtQty(operation.after)} ${esc(operation.unit)}</p>`
                : "";
            const undone = operation.meta?.undone === true;
            return `<article class="journal-card glass type-${esc(operation.type)}${undone ? " is-undone" : ""}">
              <span class="journal-icon">${icon(operationIcon(operation.type))}</span>
              <div class="journal-main">
                <div class="journal-top">
                  <strong>${esc(operation.itemName)}</strong>
                  <span class="op-chip">${esc(label)}</span>
                </div>
                <p class="journal-desc">${esc(describeOperation(operation))}</p>
                ${operation.note ? `<p class="journal-note">${esc(operation.note)}</p>` : ""}
                ${after}
              </div>
              <div class="journal-side">
                <time>${esc(formatTime(operation.at))}</time>
                ${undone
                  ? `<button class="journal-undo journal-redo" type="button" data-action="redo-operation" data-id="${esc(operation.id)}">${icon("redo")}<span>Вернуть</span></button>`
                  : `<button class="journal-undo" type="button" data-action="undo-operation" data-id="${esc(operation.id)}">${icon("undo")}<span>Отменить</span></button>`}
              </div>
            </article>`;
          })
          .join("")}
      </div>
    </div>`)
    .join("");

  const body =
    filtered.length > 0
      ? groupsHtml
      : `<div class="empty glass">
          <span class="empty-icon">${icon("journal")}</span>
          <h3>Нет операций этого типа</h3>
          <p>Покажите все записи, чтобы увидеть остальные движения по амбару.</p>
          <button class="btn btn-secondary" type="button" data-action="reset-journal-filter">Показать все</button>
        </div>`;

  return `<div class="page">
    <section class="section">
      <div class="section-head"><div><h2>Журнал</h2><p class="section-sub">Каждое движение — с датой, комментарием и остатком.</p></div></div>
      <div class="chips" aria-label="Типы операций">${chips}</div>
      ${body}
    </section>
  </div>`;
}

// ---------- Calculators ----------

function numField(name, label, unit = "", value = "", placeholder = "", hint = "") {
  return numberField({ name, label, unit, value, placeholder, hint });
}

function calcFieldsHtml(id, mode = "mix") {
  if (id === "sugar") {
    return `<div class="field-row">
        ${numField("sugarKg", "Сахар", "кг", "", "например, 5")}
        ${numField("waterL", "Вода", "л", "", "например, 20")}
      </div>
      <div class="field-row">
        ${numField("yeastG", "Дрожжи", "г", "", "например, 100")}
        ${numField("lossPct", "Потери", "%", "15", "15")}
      </div>
      <p class="field-hint">Теоретический максимум — 0,683 л абсолютного спирта на 1 кг сахара. Потери задайте свои: головы, хвосты и потери при перегонке.</p>`;
  }
  if (id === "dilute") {
    return `<div class="field-row">
        ${numField("volumeL", "Объём спирта", "л", "", "например, 5")}
        ${numField("strengthPct", "Исходная крепость", "%", "", "например, 60")}
      </div>
      ${numField("targetPct", "Нужная крепость", "%", "40", "например, 40")}`;
  }
  if (id === "blend") {
    if (mode === "reach") {
      return `<div class="field-row">
          ${numField("volume1L", "Объём исходного", "л", "", "например, 5")}
          ${numField("strength1Pct", "Крепость исходного", "%", "", "например, 60")}
        </div>
        <div class="field-row">
          ${numField("strength2Pct", "Крепость добавляемого", "% (0 — вода)", "0", "0", "Для воды — 0.")}
          ${numField("targetPct", "Целевая крепость", "%", "40", "например, 40")}
        </div>`;
    }
    return `<div class="field-row">
        ${numField("volume1L", "Объём первого", "л", "", "например, 5")}
        ${numField("strength1Pct", "Крепость первого", "%", "", "например, 60")}
      </div>
      <div class="field-row">
        ${numField("volume2L", "Объём второго", "л", "", "например, 2")}
        ${numField("strength2Pct", "Крепость второго", "% (0 — вода)", "", "например, 40")}
      </div>`;
  }
  if (id === "absolute") {
    return `<div class="field-row">
      ${numField("volumeL", "Объём", "л", "", "например, 5")}
      ${numField("strengthPct", "Крепость", "%", "", "например, 60")}
    </div>`;
  }
  if (id === "fractions") {
    return `<div class="field-row">
        ${numField("volumeL", "Объём спирта", "л", "", "например, 10")}
        ${numField("strengthPct", "Крепость", "%", "", "например, 60")}
      </div>
      <div class="field-row">
        ${numField("headsPct", "Головы", "% от АС", "8", "8")}
        ${numField("tailsPct", "Хвосты", "% от АС", "20", "20")}
      </div>
      <p class="field-hint">8% и 20% — только стартовый пример, а не рекомендация. Подставьте доли, принятые в вашей технологии.</p>`;
  }
  return `<div class="field-row">
      ${numField("volumeL", "Объём исходного", "л", "", "например, 10")}
      ${numField("strengthPct", "Крепость исходного", "%", "", "например, 48")}
    </div>
    <div class="field-row">
      ${numField("targetPct", "Крепость продукта", "%", "40", "например, 40")}
      ${numField("lossPct", "Потери", "%", "10", "10")}
    </div>`;
}

function calcRequiredFields(id, mode) {
  switch (id) {
    case "sugar":
      return ["sugarKg", "waterL", "lossPct"];
    case "dilute":
      return ["volumeL", "strengthPct", "targetPct"];
    case "blend":
      return mode === "reach"
        ? ["volume1L", "strength1Pct", "strength2Pct", "targetPct"]
        : ["volume1L", "strength1Pct", "volume2L", "strength2Pct"];
    case "absolute":
      return ["volumeL", "strengthPct"];
    case "fractions":
      return ["volumeL", "strengthPct", "headsPct", "tailsPct"];
    case "yield":
      return ["volumeL", "strengthPct", "targetPct", "lossPct"];
    default:
      return [];
  }
}

function updateCalcForm(form) {
  const id = form.dataset.calc;
  const mode = form.dataset.mode || "mix";
  const resultEl = form.querySelector("#calc-result");
  if (!resultEl) return;
  const get = (name) => {
    const field = form.elements.namedItem(name);
    return field ? field.value : "";
  };
  const required = calcRequiredFields(id, mode);
  if (required.some((name) => !String(get(name)).trim())) {
    resultEl.className = "calc-result is-empty";
    resultEl.textContent = "Заполните поля — результат появится сразу.";
    return;
  }
  try {
    const data = computeCalc(id, mode, get);
    resultEl.className = "calc-result";
    resultEl.innerHTML = renderCalcResult(id, mode, data);
  } catch (error) {
    resultEl.className = "calc-result is-error";
    resultEl.textContent = error.message || "Проверьте введённые значения.";
  }
}

function computeCalc(id, mode, get) {
  switch (id) {
    case "sugar":
      return C.sugarMash({ sugarKg: get("sugarKg"), waterL: get("waterL"), yeastG: get("yeastG") || 0, lossPct: get("lossPct") });
    case "dilute":
      return C.dilute({ volumeL: get("volumeL"), strengthPct: get("strengthPct"), targetPct: get("targetPct") });
    case "blend":
      return mode === "reach"
        ? C.addToReach({
            volume1L: get("volume1L"),
            strength1Pct: get("strength1Pct"),
            strength2Pct: get("strength2Pct"),
            targetPct: get("targetPct")
          })
        : C.mixTwo({
            volume1L: get("volume1L"),
            strength1Pct: get("strength1Pct"),
            volume2L: get("volume2L"),
            strength2Pct: get("strength2Pct")
          });
    case "absolute":
      return C.absoluteAlcohol({ volumeL: get("volumeL"), strengthPct: get("strengthPct") });
    case "fractions":
      return C.fractionCut({
        volumeL: get("volumeL"),
        strengthPct: get("strengthPct"),
        headsPct: get("headsPct"),
        tailsPct: get("tailsPct")
      });
    case "yield":
      return C.yieldAfter({
        volumeL: get("volumeL"),
        strengthPct: get("strengthPct"),
        targetPct: get("targetPct"),
        lossPct: get("lossPct")
      });
    default:
      throw new Error("Калькулятор не найден.");
  }
}

function resultRows(rows) {
  return `<div class="result-rows">${rows.map(([label, value]) => `<div class="result-row"><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`).join("")}</div>`;
}

function renderCalcResult(id, mode, data) {
  if (id === "sugar") {
    const rows = [
      ["Теоретический максимум", `${fmtN(data.theoreticalAsL, 2)} л АС`],
      ["Объём браги, примерно", `${fmtN(data.mashVolumeL, 1)} л`],
      ["Крепость браги, примерно", `≈ ${fmtN(data.estimatedAbv, 1)}%`],
      ["Гидромодуль", `1 : ${fmtN(data.hydration, 1)}`],
      ["Выход при 40%", `${fmtN(data.yield40L, 2)} л`]
    ];
    if (data.yeastG > 0) rows.push(["Дрожжи", `${fmtN(data.yeastPerKgG, 1)} г на кг сахара`]);
    return `<div class="result-kicker">Практический выход</div>
      <div class="result-main"><strong>${fmtN(data.practicalAsL, 2)}</strong><span>л абсолютного спирта</span></div>
      ${resultRows(rows)}
      <p class="calc-note">Расчёт ориентировочный: объём браги и крепость посчитаны приблизительно, без учёта конкретных дрожжей и условий брожения. Проверяйте плотность и крепость измерениями.</p>`;
  }
  if (id === "dilute") {
    return `<div class="result-kicker">Добавить воды</div>
      <div class="result-main"><strong>${fmtN(data.waterToAddL, 2)}</strong><span>л воды</span></div>
      ${resultRows([
        ["Итоговый объём", `${fmtN(data.targetVolumeL, 2)} л`],
        ["Целевая крепость", `${fmtN(data.targetPct, 1)}%`],
        ["Абсолютный спирт не меняется", `${fmtN(data.absoluteL, 2)} л АС`]
      ])}
      <p class="calc-note">Без учёта контракции (сжатия объёма при смешивании). Добавляйте воду частями и проверяйте крепость ареометром при 20 °C.</p>`;
  }
  if (id === "blend") {
    if (mode === "reach") {
      return `<div class="result-kicker">Добавить второго компонента</div>
        <div class="result-main"><strong>${fmtN(data.volume2L, 2)}</strong><span>л добавить</span></div>
        ${resultRows([
          ["Итоговый объём", `${fmtN(data.totalVolumeL, 2)} л`],
          ["Итоговая крепость", `${fmtN(data.targetPct, 1)}%`],
          ["Абсолютный спирт", `${fmtN(data.absoluteL, 2)} л АС`]
        ])}
        <p class="calc-note">Объём добавки ориентировочный, без учёта контракции. Если добавляете воду, укажите крепость второго компонента 0%.</p>`;
    }
    return `<div class="result-kicker">Крепость смеси</div>
      <div class="result-main"><strong>${fmtN(data.resultStrengthPct, 1)}</strong><span>% об.</span></div>
      ${resultRows([
        ["Итоговый объём", `${fmtN(data.totalVolumeL, 2)} л`],
        ["Абсолютный спирт", `${fmtN(data.absoluteL, 2)} л АС`]
      ])}
      <p class="calc-note">Без учёта контракции. Для точной крепости измерьте смесь ареометром после выравнивания температуры.</p>`;
  }
  if (id === "absolute") {
    return `<div class="result-kicker">Содержится чистого спирта</div>
      <div class="result-main"><strong>${fmtN(data.absoluteL, 2)}</strong><span>л абсолютного спирта</span></div>
      ${resultRows([
        ["Масса чистого спирта", `${fmtN(data.pureAlcoholMassKg, 2)} кг`],
        ["Плотность этанола", "0,789 кг/л при 20 °C"]
      ])}
      <p class="calc-note">Абсолютный спирт (АС) = объём раствора × объёмная доля спирта. Масса чистого спирта — справочная величина.</p>`;
  }
  if (id === "fractions") {
    const bar =
      data.totalAsL > 0
        ? `<div class="composition-bar" aria-hidden="true">
            <span class="seg-heads" style="width:${data.headsPct}%"></span>
            <span class="seg-body" style="width:${data.bodyPct}%"></span>
            <span class="seg-tails" style="width:${data.tailsPct}%"></span>
          </div>`
        : "";
    return `<div class="result-kicker">Тело — в отбор</div>
      <div class="result-main"><strong>${fmtN(data.bodyAsL, 2)}</strong><span>л абсолютного спирта</span></div>
      ${bar}
      ${resultRows([
        ["Головы", `${fmtN(data.headsAsL, 2)} л АС ≈ ${fmtN(data.headsEqL, 2)} л при исходной крепости`],
        ["Тело", `${fmtN(data.bodyAsL, 2)} л АС ≈ ${fmtN(data.bodyEqL, 2)} л при исходной крепости`],
        ["Хвосты", `${fmtN(data.tailsAsL, 2)} л АС ≈ ${fmtN(data.tailsEqL, 2)} л при исходной крепости`],
        ["Всего в спирте", `${fmtN(data.totalAsL, 2)} л АС`]
      ])}
      <p class="calc-note">Доли задаёте вы: 8% и 20% — только пример, а не рекомендация. Реальные головы и хвосты отбирают при разной крепости, поэтому объёмы при исходной крепости — эквивалент. Головы и хвосты не предназначены для употребления внутрь.</p>`;
  }
  if (id === "yield") {
    return `<div class="result-kicker">Ожидаемый продукт</div>
      <div class="result-main"><strong>${fmtN(data.productL, 2)}</strong><span>л при ${fmtN(data.productPct, 1)}%</span></div>
      ${resultRows([
        ["Исходный абсолютный спирт", `${fmtN(data.inputAsL, 2)} л АС`],
        ["Потери", `${fmtN(data.lostAsL, 2)} л АС`],
        ["Останется спирта", `${fmtN(data.retainedAsL, 2)} л АС`],
        ["Крепость продукта", `${fmtN(data.productPct, 1)}%`]
      ])}
      <p class="calc-note">Расчёт без учёта контракции и особенностей оборудования; процент потерь задаётся вручную и ориентировочный.</p>`;
  }
  return "";
}

function collectFormValues(form) {
  const values = {};
  form.querySelectorAll("input[name], select[name]").forEach((field) => {
    values[field.name] = field.value;
  });
  return values;
}

function fillFormValues(container, values) {
  container.querySelectorAll("input[name]").forEach((field) => {
    if (Object.prototype.hasOwnProperty.call(values, field.name) && field.value === "") {
      field.value = values[field.name];
    }
  });
}

function openCalculator(id) {
  const definition = CALCULATORS.find((calculator) => calculator.id === id);
  if (!definition) return;
  const initialMode = "mix";
  const modeSwitch =
    id === "blend"
      ? `<div class="mode-switch" id="blend-mode-switch" role="group" aria-label="Режим расчёта">
          <button type="button" class="is-active" data-calc-mode="mix">Смешать объёмы</button>
          <button type="button" data-calc-mode="reach">Добрать до крепости</button>
        </div>`
      : "";
  const body = `<form id="calc-form" class="form" data-calc="${id}" data-mode="${initialMode}" novalidate>
    ${modeSwitch}
    <div class="calc-fields" id="calc-fields-wrap">${calcFieldsHtml(id, initialMode)}</div>
    <div class="calc-result is-empty" id="calc-result">Заполните поля — результат появится сразу.</div>
  </form>`;
  const sheet = openSheet({ title: definition.title, subtitle: definition.subtitle, body });
  const form = sheet.body.querySelector("#calc-form");
  form.addEventListener("input", () => updateCalcForm(form));
  form.addEventListener("submit", (event) => event.preventDefault());
  form.addEventListener("click", (event) => {
    const modeButton = event.target.closest("[data-calc-mode]");
    if (!modeButton) return;
    event.preventDefault();
    const previous = collectFormValues(form);
    const nextMode = modeButton.dataset.calcMode;
    form.dataset.mode = nextMode;
    form.querySelectorAll("[data-calc-mode]").forEach((button) => {
      button.classList.toggle("is-active", button === modeButton);
    });
    const wrap = form.querySelector("#calc-fields-wrap");
    wrap.innerHTML = calcFieldsHtml(id, nextMode);
    fillFormValues(wrap, previous);
    updateCalcForm(form);
  });
  updateCalcForm(form);
  focusSheetField(sheet, 'input[name="sugarKg"], input[name="volumeL"]');
}

function renderCalcView() {
  const cards = CALCULATORS.map(
    (calculator) => `<button class="calc-card glass" type="button" data-action="open-calc" data-calc="${calculator.id}">
      <span class="calc-icon">${icon(calculator.icon)}</span>
      <span class="calc-main"><strong>${esc(calculator.title)}</strong><span>${esc(calculator.desc)}</span></span>
      <span class="chev">${icon("chevron")}</span>
    </button>`
  ).join("");
  return `<div class="page">${renderBackToMore()}
    <section class="section">
      <div class="section-head"><div><h2>Калькуляторы</h2><p class="section-sub">Расчёты работают офлайн. Результаты ориентировочные — сверяйтесь с измерениями.</p></div></div>
      <div class="calc-grid">${cards}</div>
      <p class="settings-list-note">Все вычисления происходят на устройстве и никуда не отправляются.</p>
    </section>
  </div>`;
}

// ---------- Recipes ----------

function ingredientRowsHtml(recipe, factor = 1) {
  if (!recipe.ingredients.length) {
    return `<div class="ingredient-row"><span>Ингредиенты не указаны</span></div>`;
  }
  return recipe.ingredients
    .map(
      (ingredient) =>
        `<div class="ingredient-row"><span>${esc(ingredient.name)}</span><strong>${fmtQty(ingredient.qty * factor)} ${esc(ingredient.unit)}</strong></div>`
    )
    .join("");
}

// ---------- More, directories hub and price list ----------

function renderBackToMore(targetTab = "more", label = "Прочее") {
  return `<div class="subpage-bar"><button class="back-link" type="button" data-action="go-tab" data-tab="${esc(targetTab)}">${icon("arrowLeft")}<span>${esc(label)}</span></button></div>`;
}

function renderMoreView() {
  const directoryTotal = ["product", "raw", "storage", "ingredient"].reduce(
    (total, type) => total + (state.directories[type]?.length || 0),
    0
  );
  const priceOffers = buildPriceListData().rows.length;
  return `<div class="page">
    <section class="section">
      <div class="section-head"><div><h2>Прочее</h2><p class="section-sub">Справочники, расчёт, рецепты и автоматический прайс-лист — всё, что не вошло в основные разделы.</p></div></div>
      <div class="more-list">
        <button class="more-row glass" type="button" data-action="go-tab" data-tab="directories">
          <span class="more-icon">${icon("archive")}</span>
          <span class="more-main"><strong class="more-title">Справочники</strong><small>Виды напитков и сырья, места хранения, вкусы и фрукты</small></span>
          <span class="more-count">${directoryTotal}</span>
          <span class="more-chevron">${icon("chevron")}</span>
        </button>
        <button class="more-row glass" type="button" data-action="go-tab" data-tab="calc">
          <span class="more-icon">${icon("calc")}</span>
          <span class="more-main"><strong class="more-title">Расчёт</strong><small>Калькуляторы браги, разбавления, купажа, перегонки и выхода</small></span>
          <span class="more-count">${CALCULATORS.length}</span>
          <span class="more-chevron">${icon("chevron")}</span>
        </button>
        <button class="more-row glass" type="button" data-action="go-tab" data-tab="recipes">
          <span class="more-icon">${icon("recipes")}</span>
          <span class="more-main"><strong class="more-title">Рецепты</strong><small>Составы браг, вин, настоек и купажей с пересчётом на объём</small></span>
          <span class="more-count">${state.recipes.length}</span>
          <span class="more-chevron">${icon("chevron")}</span>
        </button>
        <button class="more-row glass" type="button" data-action="go-tab" data-tab="prices">
          <span class="more-icon">${icon("cash")}</span>
          <span class="more-main"><strong class="more-title">Прайс-лист</strong><small>Цены напитков и их вкусы. Экспорт в картинку, PDF и таблицу.</small></span>
          <span class="more-count">${priceOffers}</span>
          <span class="more-chevron">${icon("chevron")}</span>
        </button>
        <button class="more-row glass" type="button" data-action="go-tab" data-tab="instruction">
          <span class="more-icon">${icon("help")}</span>
          <span class="more-main"><strong class="more-title">Инструкция</strong><small>Как пользоваться приложением</small></span>
          <span class="more-chevron">${icon("chevron")}</span>
        </button>
        <button class="more-row glass" type="button" data-action="open-settings">
          <span class="more-icon">${icon("settings")}</span>
          <span class="more-main"><strong class="more-title">Настройки</strong><small>Оформление, резервные копии, установка и данные</small></span>
          <span class="more-chevron">${icon("chevron")}</span>
        </button>
      </div>
    </section>
  </div>`;
}

function renderDirectoriesView() {
  const rows = [
    { type: "product", icon: "bottle", title: "Виды напитков", note: "Категории продуктов и их оформление" },
    { type: "raw", icon: "cube", title: "Виды сырья", note: "Категории сырья и ингредиентов" },
    { type: "storage", icon: "pin", title: "Места хранения", note: "Где лежат запасы" },
    { type: "ingredient", icon: "cherry", title: "Ингредиенты и фрукты", note: "Вкусы, которые выбираются у продуктов" }
  ];
  return `<div class="page">${renderBackToMore()}
    <section class="section">
      <div class="section-head"><div><h2>Справочники</h2><p class="section-sub">Виды напитков и сырья, места хранения, вкусы и фрукты. Внутри каждого раздела можно добавлять, переименовывать и удалять любые пункты, менять иконку и цвет.</p></div></div>
      <div class="settings directories-page">
      <div class="settings-actions">
        ${rows
          .map(
            (row) => `<button class="setting-row" type="button" data-action="open-directory" data-dir="${row.type}">
              <span class="setting-icon">${icon(row.icon)}</span>
              <span class="directory-row-main"><strong>${esc(row.title)}</strong><small>${esc(row.note)}</small></span>
              <span class="setting-meta">${state.directories[row.type].length}</span>
            </button>`
          )
          .join("")}
      </div>
      <p class="settings-list-note">Удалить можно любой пункт, даже используемый в позициях: категория заменится на другую или «Без категории», место очистится, а вкус уберётся из продуктов.</p>
      </div>
    </section>
  </div>`;
}

function buildPriceListData() {
  const offers = new Map();
  for (const item of state.items) {
    if (item.kind !== "product" || !(item.pricePerLiter > 0) || !S.isVolumeUnit(item.unit)) continue;
    const category = categoryOf(item);
    const flavors = ingredientsOf(item);
    const flavorIds = flavors.map((entry) => entry.id).sort().join(",");
    const key = [item.category, item.name, flavorIds, item.abv ?? "", item.pricePerLiter].join("|");
    if (!offers.has(key)) {
      offers.set(key, {
        key,
        categoryId: item.category,
        categoryName: category.name,
        categoryColor: category.color,
        categoryIcon: categoryIcon(category, "product"),
        name: item.name,
        flavors: flavors.map((entry) => entry.name),
        abv: item.abv,
        price: item.pricePerLiter,
        priceHalf: item.pricePerLiter * 0.5,
        lots: 0
      });
    }
    offers.get(key).lots += 1;
  }
  const rows = [...offers.values()];
  const categoryOrder = new Map(state.directories.product.map((entry, index) => [entry.id, index]));
  rows.sort(
    (a, b) =>
      (categoryOrder.get(a.categoryId) ?? Number.MAX_SAFE_INTEGER) -
        (categoryOrder.get(b.categoryId) ?? Number.MAX_SAFE_INTEGER) ||
      a.name.localeCompare(b.name, "ru") ||
      (a.abv ?? 0) - (b.abv ?? 0)
  );
  const groups = [];
  for (const row of rows) {
    let group = groups.find((candidate) => candidate.categoryId === row.categoryId);
    if (!group) {
      group = {
        categoryId: row.categoryId,
        name: row.categoryName,
        color: row.categoryColor,
        icon: row.categoryIcon,
        rows: []
      };
      groups.push(group);
    }
    group.rows.push(row);
  }
  return { rows, groups, generatedAt: new Date() };
}

function exportBarHtml({ title, note, prefix, disabled = false }) {
  const disabledAttr = disabled ? " disabled" : "";
  return `<div class="export-bar glass" data-export-prefix="${esc(prefix)}">
    <div class="export-info">
      <span class="export-icon">${icon("export")}</span>
      <div><strong>${esc(title)}</strong><small>${esc(note)}</small></div>
    </div>
    <div class="export-actions">
      <button class="btn btn-secondary btn-small" type="button" data-action="export-${prefix}-png"${disabledAttr} aria-label="Экспорт в картинку PNG">${icon("export")}<span>Картинка</span></button>
      <button class="btn btn-secondary btn-small" type="button" data-action="export-${prefix}-pdf"${disabledAttr} aria-label="Экспорт в PDF">${icon("export")}<span>PDF</span></button>
      <button class="btn btn-secondary btn-small" type="button" data-action="export-${prefix}-csv"${disabledAttr} aria-label="Экспорт в таблицу CSV">${icon("export")}<span>Таблица</span></button>
    </div>
  </div>`;
}

function renderPriceListView() {
  const data = buildPriceListData();
  const hasRows = data.rows.length > 0;
  const head = `<div class="inv-toolbar">
    <div>
      <h2 class="page-title">Прайс-лист</h2>
      <p class="section-sub">Собирается автоматически из цен продуктов и выбранных у них вкусов. Цена за 0,5 л рассчитывается как половина цены за литр.</p>
    </div>
  </div>`;
  const exportBar = exportBarHtml({
    title: "Экспорт прайс-листа",
    note: hasRows
      ? `${data.rows.length} ${plural(data.rows.length, "предложение", "предложения", "предложений")} · картинка, PDF или таблица CSV`
      : "Добавьте цену за литр хотя бы одному продукту",
    prefix: "prices",
    disabled: !hasRows
  });
  if (!hasRows) {
    return `<div class="page">${renderBackToMore()}${head}${exportBar}
      <div class="empty glass">
        <span class="empty-icon">${icon("cash")}</span>
        <h3>Цен пока нет</h3>
        <p>Откройте продукт в запасах и укажите цену за литр в блоке «Дополнительно». Прайс-лист появится здесь автоматически, вместе с выбранными вкусами и крепостью.</p>
        <button class="btn btn-primary" type="button" data-action="go-tab" data-tab="inventory">${icon("inventory")}<span>К запасам</span></button>
      </div>
    </div>`;
  }
  const groups = data.groups
    .map(
      (group) => `<section class="price-group glass" data-price-category="${esc(group.categoryId)}">
        <div class="price-group-head">
          <span class="cat-icon" style="${categoryStyle({ color: group.color })}">${icon(group.icon)}</span>
          <div><h3>${esc(group.name)}</h3><small>${group.rows.length} ${plural(group.rows.length, "предложение", "предложения", "предложений")}</small></div>
        </div>
        <div class="price-rows">
          ${group.rows
            .map(
              (row) => `<div class="price-row">
                <div class="price-main">
                  <span class="price-name">${esc(row.name)}</span>
                  <span class="price-flavors">${row.flavors.length ? `Вкус: ${esc(row.flavors.join(" + "))}` : "Вкус не указан"}</span>
                  ${row.abv ? `<span class="price-abv">${fmtAbv(row.abv)}</span>` : ""}
                </div>
                <div class="price-side">
                  <span class="price-liter">${fmtMoney(row.price)} ₽<small>/л</small></span>
                  <span class="price-half">${fmtMoney(row.priceHalf)} ₽ за 0,5 л</span>
                </div>
              </div>`
            )
            .join("")}
        </div>
      </section>`
    )
    .join("");
  return `<div class="page">${renderBackToMore()}${head}${exportBar}
    <div class="price-groups">${groups}</div>
    <p class="prices-footnote">Прайс-лист сформирован по текущим запасам. Цены указаны в рублях за литр; итоговая цена за 0,5 л зависит от округления.</p>
  </div>`;
}

function openInventoryExport() {
  const items = filteredInventoryItems();
  const filters = inventoryFilterParts();
  const total = state.items.length;
  const disabled = items.length === 0;
  const disabledAttr = disabled ? " disabled" : "";
  const body = `<div class="export-sheet">
    <div class="detail-block">
      <p class="text-block" style="margin:0 0 10px;color:var(--muted)">${
        disabled
          ? total === 0
            ? "В ассортименте пока нет позиций. Добавьте продукты или сырьё, чтобы сделать выгрузку."
            : "По текущим фильтрам ничего не найдено. Измените или сбросьте фильтры на странице «Ассортимент»."
          : `К выгрузке: <strong>${items.length}</strong> из ${total} ${plural(total, "позиция", "позиции", "позиций")}. В файл попадут только строки, видимые сейчас на странице.`
      }</p>
      <div class="export-filter-note">${filters.length ? `<span>Учтённые фильтры:</span> ${esc(filters.join(" · "))}` : "Фильтры не применены — выгружаются все позиции."}</div>
    </div>
    <div class="export-choices">
      <button class="export-choice" type="button" data-action="export-inventory-png"${disabledAttr}>
        <span class="export-choice-icon">${icon("export")}</span>
        <span class="export-choice-main"><strong>Картинка PNG</strong><small>Красивая карточка с запасами для отправки</small></span>
        <span class="export-choice-chevron">${icon("chevron")}</span>
      </button>
      <button class="export-choice" type="button" data-action="export-inventory-pdf"${disabledAttr}>
        <span class="export-choice-icon">${icon("export")}</span>
        <span class="export-choice-main"><strong>PDF</strong><small>Многостраничный документ для печати и отправки</small></span>
        <span class="export-choice-chevron">${icon("chevron")}</span>
      </button>
      <button class="export-choice" type="button" data-action="export-inventory-csv"${disabledAttr}>
        <span class="export-choice-icon">${icon("export")}</span>
        <span class="export-choice-main"><strong>Таблица CSV</strong><small>Исчерпывающие данные для Excel и других таблиц</small></span>
        <span class="export-choice-chevron">${icon("chevron")}</span>
      </button>
    </div>
    <p class="export-sheet-footnote">Экспорт сохраняет файл на устройство. Данные не отправляются в интернет.</p>
  </div>`;
  const sheet = openSheet({
    title: "Экспорт ассортимента",
    subtitle: filters.length ? "Только позиции по текущим фильтрам" : "Все позиции из раздела «Ассортимент»",
    body
  });
  return sheet;
}

function preserveFilterParts() {
  const parts = [];
  if (ui.preserveTypeFilter !== "all") {
    const type = S.findDirectoryEntry(state, "preserveType", ui.preserveTypeFilter);
    if (type) parts.push(`Вид: ${type.name}`);
  }
  if (ui.preserveLocationFilter === "__none") {
    parts.push("Без места хранения");
  } else if (ui.preserveLocationFilter !== "all") {
    const location = S.findDirectoryEntry(state, "storage", ui.preserveLocationFilter);
    if (location) parts.push(`Место: ${location.name}`);
  }
  if (ui.preserveStatusFilter !== "all") {
    const labels = { ok: "В порядке", soon: "Скоро истекает", expired: "Просрочено", none: "Без срока" };
    if (labels[ui.preserveStatusFilter]) parts.push(`Срок: ${labels[ui.preserveStatusFilter]}`);
  }
  const query = ui.preserveSearch.trim();
  if (query) parts.push(`Поиск: «${query}»`);
  return parts;
}

function openPreserveExport() {
  const entries = filteredPreserves();
  const filters = preserveFilterParts();
  const total = state.preserves.length;
  const disabled = entries.length === 0;
  const disabledAttr = disabled ? " disabled" : "";
  const body = `<div class="export-sheet">
    <div class="detail-block">
      <p class="text-block" style="margin:0 0 10px;color:var(--muted)">${
        disabled
          ? total === 0
            ? "В подвале пока нет запасов. Добавьте первый запас, чтобы сделать выгрузку."
            : "По текущим фильтрам ничего не найдено. Измените или сбросьте фильтры на странице «Ассортимент»."
          : `К выгрузке: <strong>${entries.length}</strong> из ${total} ${plural(total, "запас", "запаса", "запасов")}. В файл попадут только строки, видимые сейчас на странице.`
      }</p>
      <div class="export-filter-note">${filters.length ? `<span>Учтённые фильтры:</span> ${esc(filters.join(" · "))}` : "Фильтры не применены — выгружаются все запасы."}</div>
    </div>
    <div class="export-choices">
      <button class="export-choice" type="button" data-action="export-preserve-png"${disabledAttr}>
        <span class="export-choice-icon">${icon("export")}</span>
        <span class="export-choice-main"><strong>Картинка PNG</strong><small>Красивая карточка с запасами для отправки</small></span>
        <span class="export-choice-chevron">${icon("chevron")}</span>
      </button>
      <button class="export-choice" type="button" data-action="export-preserve-pdf"${disabledAttr}>
        <span class="export-choice-icon">${icon("export")}</span>
        <span class="export-choice-main"><strong>PDF</strong><small>Многостраничный документ для печати и отправки</small></span>
        <span class="export-choice-chevron">${icon("chevron")}</span>
      </button>
      <button class="export-choice" type="button" data-action="export-preserve-csv"${disabledAttr}>
        <span class="export-choice-icon">${icon("export")}</span>
        <span class="export-choice-main"><strong>Таблица CSV</strong><small>Данные, тара, количество и сроки для Excel</small></span>
        <span class="export-choice-chevron">${icon("chevron")}</span>
      </button>
    </div>
    <p class="export-sheet-footnote">Экспорт сохраняет файл на устройство. Данные не отправляются в интернет.</p>
  </div>`;
  return openSheet({
    title: "Экспорт ассортимента в подвале",
    subtitle: filters.length ? "Только запасы по текущим фильтрам" : "Все запасы из раздела «Ассортимент»",
    body
  });
}

function openInventorySort() {
  const current = currentInventorySort();
  const options = Object.entries(INVENTORY_SORTS)
    .map(
      ([id, option]) => `<button type="button" class="sort-option${id === current ? " is-active" : ""}" data-action="set-inventory-sort" data-sort="${id}" aria-pressed="${id === current}">
        <span class="sort-radio" aria-hidden="true"></span>
        <span class="sort-option-text"><strong>${esc(option.title)}</strong><small>${esc(option.note)}</small></span>
      </button>`
    )
    .join("");
  openSheet({
    title: "Сортировка запасов",
    subtitle: "Выберите порядок списка",
    body: `<div class="sort-options">${options}</div>
      <p class="export-sheet-footnote">Порядок применяется к списку с учётом поиска и фильтров.</p>`
  });
}

// ---------- Export helpers: CSV, canvas and PDF ----------

const EXPORT_SANS = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif';
const EXPORT_COLORS = {
  background: "#f7f7f8",
  card: "#ffffff",
  text: "#17181c",
  muted: "#646b78",
  faint: "#8d94a0",
  line: "#e3e4e9",
  accent: "#870047",
  accentSoft: "rgba(135, 0, 71, 0.09)"
};
const EXPORT_WIDTH = 900;
const EXPORT_MARGIN = 44;
const EXPORT_HEADER_HEIGHT = 116;
const EXPORT_FOOTER_HEIGHT = 28;
const EXPORT_PAGE_WIDTH = 595.28;
const EXPORT_PAGE_HEIGHT = 841.89;

function exportFont(size, weight = 400) {
  return `${weight} ${size}px ${EXPORT_SANS}`;
}

function formatExportStamp(date = new Date()) {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${day}.${month}.${year}, ${hours}:${minutes}`;
}

function formatCsvDate(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return formatExportStamp(date);
}

function csvCell(value) {
  return `"${String(value ?? "").replace(/"/g, '""')}"`;
}

function csvNumber(value, digits = 2) {
  if (value === null || value === undefined || value === "") return "";
  const number = Number(value);
  if (!Number.isFinite(number)) return "";
  return String(Number(number.toFixed(digits))).replace(".", ",");
}

function buildCsv(rows) {
  return `\ufeff${rows.map((row) => row.map(csvCell).join(";")).join("\r\n")}\r\n`;
}

function stockValueOf(item) {
  if (item.kind !== "product" || !(item.pricePerLiter > 0) || !S.isVolumeUnit(item.unit)) return null;
  return (S.volumeLiters(item.qty, item.unit) || 0) * item.pricePerLiter;
}

function exportInventoryCsv() {
  const items = filteredInventoryItems();
  if (!items.length) {
    toast(state.items.length ? "По текущим фильтрам нет позиций для экспорта." : "В запасах пока нет позиций для экспорта.", "error");
    return;
  }
  const rows = [
    [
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
    ]
  ];
  for (const item of items) {
    const category = categoryOf(item);
    const location = locationOf(item);
    const flavors = ingredientsOf(item);
    const asL = S.itemAbsoluteAlcohol(item);
    const value = stockValueOf(item);
    rows.push([
      item.id,
      S.KINDS[item.kind]?.label || item.kind,
      item.name,
      category.name,
      flavors.map((entry) => entry.name).join(", "),
      csvNumber(item.qty, 3),
      item.unit,
      csvNumber(item.abv, 1),
      location?.name || "",
      csvNumber(item.pricePerLiter, 2),
      csvNumber(value, 2),
      csvNumber(asL, 3),
      item.notes || "",
      formatCsvDate(item.createdAt),
      formatCsvDate(item.updatedAt)
    ]);
  }
  downloadFile(`ambar-zapasy-${S.todayStr()}.csv`, buildCsv(rows), "text/csv;charset=utf-8");
  toast(
    inventoryFilterParts().length
      ? `Таблица сохранена: ${items.length} ${plural(items.length, "позиция", "позиции", "позиций")} по текущим фильтрам.`
      : "Таблица запасов сохранена: все позиции, вкусы, цены и стоимость.",
    "success",
    "download"
  );
}

function exportPreservesCsv() {
  const entries = filteredPreserves();
  if (!entries.length) {
    toast(state.preserves.length ? "По текущим фильтрам нет запасов для экспорта." : "В подвале пока нет запасов для экспорта.", "error");
    return;
  }
  const rows = [
    [
      "ID",
      "Название",
      "Вид запаса",
      "Тара",
      "Объём тары, л",
      "Количество, шт",
      "Общий объём, л",
      "Дата заготовки",
      "Срок хранения, мес.",
      "Годен до",
      "Статус",
      "Место хранения",
      "Заметка",
      "Создано",
      "Обновлено"
    ]
  ];
  for (const entry of entries) {
    const type = preserveTypeOf(entry);
    const container = preserveContainerOf(entry);
    const location = preserveLocationOf(entry);
    const info = S.preserveExpiry(entry);
    const totalVolume = entry.containerVolumeL ? entry.qty * entry.containerVolumeL : null;
    rows.push([
      entry.id,
      entry.name,
      type.name,
      container.name,
      csvNumber(entry.containerVolumeL, 2),
      csvNumber(entry.qty, 3),
      csvNumber(totalVolume, 2),
      entry.madeDate || "",
      csvNumber(entry.shelfLifeMonths, 0),
      info.bestBefore || "",
      PRESERVE_STATUS_LABELS[info.status] || "",
      location?.name || "",
      entry.notes || "",
      formatCsvDate(entry.createdAt),
      formatCsvDate(entry.updatedAt)
    ]);
  }
  downloadFile(`ambar-zapasy-v-podvale-${S.todayStr()}.csv`, buildCsv(rows), "text/csv;charset=utf-8");
  toast(
    preserveFilterParts().length
      ? `Таблица сохранена: ${entries.length} ${plural(entries.length, "запас", "запаса", "запасов")} по текущим фильтрам.`
      : "Таблица запасов в подвале сохранена: виды, тара, количество и сроки.",
    "success",
    "download"
  );
}

function exportPricesCsv() {
  const data = buildPriceListData();
  if (!data.rows.length) {
    toast("В прайс-листе пока нет предложений.", "error");
    return;
  }
  const rows = [["Категория", "Напиток", "Вкусы и ингредиенты", "Крепость, %", "Цена за литр, ₽", "Цена за 0,5 л, ₽"]];
  for (const row of data.rows) {
    rows.push([
      row.categoryName,
      row.name,
      row.flavors.join(", "),
      csvNumber(row.abv, 1),
      csvNumber(row.price, 2),
      csvNumber(row.priceHalf, 2)
    ]);
  }
  downloadFile(`ambar-price-list-${S.todayStr()}.csv`, buildCsv(rows), "text/csv;charset=utf-8");
  toast("Таблица прайс-листа сохранена.", "success", "download");
}

function scratchCanvasContext() {
  const canvas = document.createElement("canvas");
  canvas.width = EXPORT_WIDTH;
  canvas.height = 60;
  return canvas.getContext("2d");
}

function wrapCanvasText(ctx, text, maxWidth, maxLines = 99) {
  const words = String(text ?? "").replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
  const lines = [];
  let current = "";
  const finishLine = () => {
    if (current) {
      lines.push(current);
      current = "";
    }
  };
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
      continue;
    }
    finishLine();
    if (ctx.measureText(word).width <= maxWidth) {
      current = word;
      continue;
    }
    let chunk = "";
    for (const character of word) {
      if (chunk && ctx.measureText(chunk + character).width > maxWidth) {
        lines.push(chunk);
        chunk = character;
      } else {
        chunk += character;
      }
    }
    current = chunk;
  }
  finishLine();
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = `${kept[maxLines - 1].replace(/[,.;:\s]+$/g, "")}…`;
    return kept;
  }
  return lines.length ? lines : ["—"];
}

function roundRectPath(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function canvasIconUrl(name, color) {
  const markup = icon(name)
    .replace('stroke="currentColor"', `stroke="${color}"`)
    .replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" ');
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
}

async function loadCanvasIcons(entries) {
  const unique = new Map();
  for (const entry of entries) {
    if (!entry?.icon) continue;
    unique.set(`${entry.icon}|${entry.color}`, entry);
  }
  const images = new Map();
  await Promise.all(
    [...unique.entries()].map(async ([key, entry]) => {
      try {
        const image = new Image();
        image.src = canvasIconUrl(entry.icon, entry.color || EXPORT_COLORS.accent);
        await image.decode();
        images.set(key, image);
      } catch (error) {
        images.set(key, null);
      }
    })
  );
  return images;
}

function iconKey(entry) {
  return `${entry.icon}|${entry.color}`;
}

function drawIconTile(ctx, image, x, y, size, color, radius = 12) {
  roundRectPath(ctx, x, y, size, size, radius);
  ctx.fillStyle = hexToRgba(color || EXPORT_COLORS.accent, 0.14);
  ctx.fill();
  if (image) {
    const inner = size * 0.52;
    ctx.drawImage(image, x + (size - inner) / 2, y + (size - inner) / 2, inner, inner);
  }
}

function createExportCanvas(plan) {
  const scale = Math.max(0.8, Math.min(2, 28000 / Math.max(plan.height, 1)));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(plan.width * scale);
  canvas.height = Math.ceil(plan.height * scale);
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);
  return { canvas, ctx, scale };
}

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Не удалось подготовить изображение."))), type, quality);
  });
}

async function exportInventoryPng() {
  const items = filteredInventoryItems();
  const filters = inventoryFilterParts();
  if (!items.length) {
    toast(state.items.length ? "По текущим фильтрам нет позиций для экспорта." : "В запасах пока нет позиций для экспорта.", "error");
    return;
  }
  try {
    const plan = createInventoryPlan(items, filters);
    const icons = await loadCanvasIcons(plan.blocks.filter((block) => block.type === "row"));
    const { canvas, ctx } = createExportCanvas(plan);
    drawInventoryPlan(ctx, plan, icons);
    const blob = await canvasToBlob(canvas, "image/png");
    downloadBlob(`ambar-zapasy-${S.todayStr()}.png`, blob);
    toast(filters.length ? "Картинка с запасами сохранена с учётом фильтров." : "Красивая картинка с запасами сохранена.", "success", "download");
  } catch (error) {
    console.error(error);
    toast(error.message || "Не удалось сохранить картинку.", "error");
  }
}

async function exportInventoryPdf() {
  const items = filteredInventoryItems();
  const filters = inventoryFilterParts();
  if (!items.length) {
    toast(state.items.length ? "По текущим фильтрам нет позиций для экспорта." : "В запасах пока нет позиций для экспорта.", "error");
    return;
  }
  try {
    const plan = createInventoryPlan(items, filters);
    const icons = await loadCanvasIcons(plan.blocks.filter((block) => block.type === "row"));
    const { canvas, ctx, scale } = createExportCanvas(plan);
    drawInventoryPlan(ctx, plan, icons);
    const pages = await paginateCanvasToJpegs(canvas, plan, scale);
    downloadBlob(`ambar-zapasy-${S.todayStr()}.pdf`, buildPdfBlob(pages));
    toast(filters.length ? "PDF с запасами готов с учётом фильтров." : "PDF с запасами готов к отправке.", "success", "download");
  } catch (error) {
    console.error(error);
    toast(error.message || "Не удалось сохранить PDF.", "error");
  }
}

async function exportPreservesPng() {
  const entries = filteredPreserves();
  const filters = preserveFilterParts();
  if (!entries.length) {
    toast(state.preserves.length ? "По текущим фильтрам нет запасов для экспорта." : "В подвале пока нет запасов для экспорта.", "error");
    return;
  }
  try {
    const plan = createPreservePlan(entries, filters);
    const icons = await loadCanvasIcons(plan.blocks.filter((block) => block.type === "preserveRow"));
    const { canvas, ctx } = createExportCanvas(plan);
    drawPreservePlan(ctx, plan, icons);
    const blob = await canvasToBlob(canvas, "image/png");
    downloadBlob(`ambar-zapasy-v-podvale-${S.todayStr()}.png`, blob);
    toast(filters.length ? "Картинка с запасами сохранена с учётом фильтров." : "Красивая картинка с запасами сохранена.", "success", "download");
  } catch (error) {
    console.error(error);
    toast(error.message || "Не удалось сохранить картинку.", "error");
  }
}

async function exportPreservesPdf() {
  const entries = filteredPreserves();
  const filters = preserveFilterParts();
  if (!entries.length) {
    toast(state.preserves.length ? "По текущим фильтрам нет запасов для экспорта." : "В подвале пока нет запасов для экспорта.", "error");
    return;
  }
  try {
    const plan = createPreservePlan(entries, filters);
    const icons = await loadCanvasIcons(plan.blocks.filter((block) => block.type === "preserveRow"));
    const { canvas, ctx, scale } = createExportCanvas(plan);
    drawPreservePlan(ctx, plan, icons);
    const pages = await paginateCanvasToJpegs(canvas, plan, scale);
    downloadBlob(`ambar-zapasy-v-podvale-${S.todayStr()}.pdf`, buildPdfBlob(pages));
    toast(filters.length ? "PDF с запасами готов с учётом фильтров." : "PDF с запасами готов к отправке.", "success", "download");
  } catch (error) {
    console.error(error);
    toast(error.message || "Не удалось сохранить PDF.", "error");
  }
}

async function exportPricesPng() {
  const data = buildPriceListData();
  if (!data.rows.length) {
    toast("В прайс-листе пока нет предложений.", "error");
    return;
  }
  try {
    const plan = createPricePlan(data);
    const icons = await loadCanvasIcons(plan.blocks.filter((block) => block.type === "priceGroup"));
    const { canvas, ctx } = createExportCanvas(plan);
    drawPricePlan(ctx, plan, icons);
    const blob = await canvasToBlob(canvas, "image/png");
    downloadBlob(`ambar-price-list-${S.todayStr()}.png`, blob);
    toast("Картинка прайс-листа сохранена — её удобно отправить.", "success", "download");
  } catch (error) {
    console.error(error);
    toast(error.message || "Не удалось сохранить картинку.", "error");
  }
}

async function exportPricesPdf() {
  const data = buildPriceListData();
  if (!data.rows.length) {
    toast("В прайс-листе пока нет предложений.", "error");
    return;
  }
  try {
    const plan = createPricePlan(data);
    const icons = await loadCanvasIcons(plan.blocks.filter((block) => block.type === "priceGroup"));
    const { canvas, ctx, scale } = createExportCanvas(plan);
    drawPricePlan(ctx, plan, icons);
    const pages = await paginateCanvasToJpegs(canvas, plan, scale);
    downloadBlob(`ambar-price-list-${S.todayStr()}.pdf`, buildPdfBlob(pages));
    toast("PDF прайс-листа готов к отправке.", "success", "download");
  } catch (error) {
    console.error(error);
    toast(error.message || "Не удалось сохранить PDF.", "error");
  }
}

function buildPdfBlob(images) {
  const encoder = new TextEncoder();
  const chunks = [];
  let offset = 0;
  const writeBytes = (bytes) => {
    chunks.push(bytes);
    offset += bytes.length;
  };
  const writeText = (text) => writeBytes(encoder.encode(text));
  writeText("%PDF-1.4\n");
  const objects = new Array(2 + images.length * 3);
  const kids = [];
  const pageWidth = EXPORT_PAGE_WIDTH.toFixed(2);
  const pageHeight = EXPORT_PAGE_HEIGHT.toFixed(2);
  objects[0] = "<< /Type /Catalog /Pages 2 0 R >>";
  images.forEach((image, index) => {
    const pageId = 3 + index * 3;
    const imageId = pageId + 1;
    const contentId = pageId + 2;
    kids.push(`${pageId} 0 R`);
    objects[pageId - 1] =
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] ` +
      `/Resources << /XObject << /Im0 ${imageId} 0 R >> >> /Contents ${contentId} 0 R >>`;
    objects[imageId - 1] = { image: image.bytes, width: image.width, height: image.height };
    objects[contentId - 1] = { content: `q ${pageWidth} 0 0 ${pageHeight} 0 0 cm /Im0 Do Q` };
  });
  objects[1] = `<< /Type /Pages /Kids [${kids.join(" ")}] /Count ${images.length} >>`;
  const offsets = [];
  objects.forEach((object, index) => {
    offsets.push(offset);
    writeText(`${index + 1} 0 obj\n`);
    if (typeof object === "string") {
      writeText(`${object}\n`);
    } else if (object.content) {
      const contentBytes = encoder.encode(`${object.content}\n`);
      writeText(`<< /Length ${contentBytes.length} >>\nstream\n`);
      writeBytes(contentBytes);
      writeText("endstream\n");
    } else if (object.image) {
      writeText(
        `<< /Type /XObject /Subtype /Image /Width ${object.width} /Height ${object.height} ` +
          `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${object.image.length} >>\nstream\n`
      );
      writeBytes(object.image);
      writeText("\nendstream\n");
    }
    writeText("endobj\n");
  });
  const xrefOffset = offset;
  writeText(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`);
  offsets.forEach((value) => writeText(`${String(value).padStart(10, "0")} 00000 n \n`));
  writeText(`trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`);
  return new Blob(chunks, { type: "application/pdf" });
}

async function paginateCanvasToJpegs(canvas, plan, scale) {
  const logicalPageHeight = (plan.width * EXPORT_PAGE_HEIGHT) / EXPORT_PAGE_WIDTH;
  const breakpoints = [...new Set(plan.blocks.filter((block) => block.breakable).map((block) => block.y + block.h))]
    .filter((value) => value > 0)
    .sort((a, b) => a - b);
  breakpoints.push(plan.height);
  const parts = [];
  let start = 0;
  let pageIndex = 0;
  while (start < plan.height - 1) {
    const top = pageIndex === 0 ? 0 : 24;
    const budget = logicalPageHeight - top - 18;
    let end = plan.height;
    if (plan.height - start > budget) {
      const candidates = breakpoints.filter((value) => value > start + 40 && value <= start + budget);
      end = candidates.length ? candidates[candidates.length - 1] : Math.min(plan.height, start + budget);
    }
    parts.push({ start, end, top });
    start = end;
    pageIndex += 1;
    if (parts.length > 200) throw new Error("Слишком много страниц для PDF.");
  }
  const images = [];
  for (const part of parts) {
    const pageCanvas = document.createElement("canvas");
    pageCanvas.width = canvas.width;
    pageCanvas.height = Math.round(logicalPageHeight * scale);
    const ctx = pageCanvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
    const srcY = part.start * scale;
    const srcHeight = Math.min((part.end - part.start) * scale, canvas.height - srcY);
    ctx.drawImage(canvas, 0, srcY, canvas.width, srcHeight, 0, part.top * scale, canvas.width, srcHeight);
    const blob = await canvasToBlob(pageCanvas, "image/jpeg", 0.92);
    images.push({
      bytes: new Uint8Array(await blob.arrayBuffer()),
      width: pageCanvas.width,
      height: pageCanvas.height
    });
  }
  return images;
}

function createInventoryPlan(items, filterParts = []) {
  const stamp = formatExportStamp();
  const ctx = scratchCanvasContext();
  const width = EXPORT_WIDTH;
  const margin = EXPORT_MARGIN;
  const contentWidth = width - margin * 2;
  const padX = 16;
  const iconSize = 38;
  const iconGap = 12;
  const rightWidth = 114;
  const priceWidth = 110;
  const columnGap = 8;
  const textWidth = contentWidth - padX * 2 - iconSize - iconGap - priceWidth - rightWidth - columnGap;
  const blocks = [];
  let y = 0;
  blocks.push({ type: "header", y, h: EXPORT_HEADER_HEIGHT, title: VIEW_META.inventory.title, subtitle: `Сводка и список позиций · ${stamp}` });
  y += EXPORT_HEADER_HEIGHT;
  if (filterParts.length) {
    ctx.font = exportFont(12, 600);
    const filterLines = wrapCanvasText(ctx, `Фильтр: ${filterParts.join(" · ")}`, contentWidth - 28, 2);
    const filterHeight = 16 + filterLines.length * 16;
    blocks.push({ type: "filter", y, h: filterHeight, breakable: true, lines: filterLines });
    y += filterHeight + 10;
  }
  const productAgg = S.aggregateItems(items.filter((item) => item.kind === "product"));
  const totalAs = items.reduce((sum, item) => sum + (S.itemAbsoluteAlcohol(item) || 0), 0);
  blocks.push({
    type: "summary",
    y,
    h: 86,
    breakable: true,
    cells: [
      { label: "Позиции", value: fmtN(items.length, 0), sub: "в выгрузке" },
      { label: "Напитки", value: fmtVolume(productAgg.volumeL), sub: "объём продуктов" },
      { label: "Стоимость запасов", value: `${fmtMoney(productAgg.value)} ₽`, sub: "по цене за литр" },
      { label: "Абсолютный спирт", value: totalAs > 0.0001 ? `${fmtN(totalAs, 2)} л` : "—", sub: "по крепости" }
    ]
  });
  y += 86 + 14;
  const kinds = [
    { kind: "product", label: "Продукты" },
    { kind: "raw", label: "Сырьё" }
  ];
  const sorted = items;
  for (const { kind, label } of kinds) {
    const items = sorted.filter((item) => item.kind === kind);
    if (!items.length) continue;
    blocks.push({ type: "section", y, h: 42, breakable: false, label, count: items.length });
    y += 42;
    for (const item of items) {
      const category = categoryOf(item);
      const location = locationOf(item);
      const flavors = ingredientsOf(item);
      const asL = S.itemAbsoluteAlcohol(item);
      ctx.font = exportFont(15.5, 700);
      const nameLines = wrapCanvasText(ctx, item.name || category.name, textWidth, 2);
      const metaParts = [
        category.name,
        location ? location.name : null,
        item.abv ? fmtAbv(item.abv) : null,
        asL !== null ? `АС ≈ ${fmtN(asL, 2)} л` : null
      ].filter(Boolean);
      ctx.font = exportFont(12.5);
      const metaLines = wrapCanvasText(ctx, metaParts.join(" · "), textWidth, 2);
      const detailParts = [];
      if (flavors.length) detailParts.push(`Вкус: ${flavors.map((entry) => entry.name).join(" + ")}`);
      if (item.notes) detailParts.push(`Заметка: ${item.notes}`);
      ctx.font = exportFont(12);
      const detailLines = detailParts.length ? wrapCanvasText(ctx, detailParts.join(" · "), textWidth, 3) : [];
      const cardH = Math.max(
        84,
        12 +
          nameLines.length * 20 +
          3 +
          metaLines.length * 16.5 +
          (detailLines.length ? 2 + detailLines.length * 16 : 0) +
          12
      );
      blocks.push({
        type: "row",
        y,
        h: cardH + 6,
        cardH,
        breakable: true,
        item,
        icon: categoryIcon(category, item.kind),
        color: category.color || EXPORT_COLORS.accent,
        nameLines,
        metaLines,
        detailLines,
        stockValue: stockValueOf(item)
      });
      y += cardH + 6;
    }
  }
  y += 4;
  blocks.push({
    type: "footer",
    y,
    h: EXPORT_FOOTER_HEIGHT,
    breakable: false,
    text: `Сформировано в приложении «Амбар» · ${stamp}`
  });
  y += EXPORT_FOOTER_HEIGHT;
  return { width, height: y, blocks, stamp };
}

function createPricePlan(data) {
  const stamp = formatExportStamp(data.generatedAt);
  const ctx = scratchCanvasContext();
  const width = EXPORT_WIDTH;
  const margin = EXPORT_MARGIN;
  const contentWidth = width - margin * 2;
  const padX = 16;
  const rightWidth = 170;
  const textWidth = contentWidth - padX * 2 - rightWidth;
  const blocks = [];
  let y = 0;
  blocks.push({
    type: "header",
    y,
    h: EXPORT_HEADER_HEIGHT,
    title: "Прайс-лист",
    subtitle: `Актуально на ${stamp} · ${data.rows.length} ${plural(data.rows.length, "предложение", "предложения", "предложений")}`
  });
  y += EXPORT_HEADER_HEIGHT + 8;
  for (const group of data.groups) {
    blocks.push({
      type: "priceGroup",
      y,
      h: 44,
      breakable: false,
      group,
      icon: group.icon,
      color: group.color || EXPORT_COLORS.accent
    });
    y += 44;
    for (const row of group.rows) {
      ctx.font = exportFont(15.5, 700);
      const nameLines = wrapCanvasText(ctx, row.name, textWidth, 2);
      const flavorParts = [row.flavors.length ? `Вкус: ${row.flavors.join(" + ")}` : "Вкус не указан"];
      if (row.abv) flavorParts.push(`Крепость ${fmtAbv(row.abv)}`);
      ctx.font = exportFont(12.5);
      const flavorLines = wrapCanvasText(ctx, flavorParts.join(" · "), textWidth, 2);
      const cardH = Math.max(
        66,
        12 + nameLines.length * 20 + 4 + flavorLines.length * 16.5 + 12
      );
      blocks.push({
        type: "priceRow",
        y,
        h: cardH + 6,
        cardH,
        breakable: true,
        row,
        nameLines,
        flavorLines
      });
      y += cardH + 6;
    }
    y += 4;
  }
  y += 4;
  blocks.push({
    type: "footer",
    y,
    h: EXPORT_FOOTER_HEIGHT,
    breakable: false,
    text: "Цены указаны за литр · цена за 0,5 л рассчитана автоматически · Амбар"
  });
  y += EXPORT_FOOTER_HEIGHT;
  return { width, height: y, blocks, stamp };
}

function drawCenteredLetter(ctx, letter, cx, cy, font, color) {
  ctx.save();
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  const metrics = ctx.measureText(letter);
  const ascent = metrics.actualBoundingBoxAscent || 0;
  const descent = metrics.actualBoundingBoxDescent || 0;
  const offsetX = ((metrics.actualBoundingBoxLeft || 0) - (metrics.actualBoundingBoxRight || 0)) / 2;
  ctx.fillText(letter, cx + offsetX, cy + (ascent - descent) / 2);
  ctx.restore();
}

function drawExportHeader(ctx, block) {
  const x = EXPORT_MARGIN;
  const tileSize = 54;
  const tileY = 28;
  roundRectPath(ctx, x, tileY, tileSize, tileSize, 16);
  ctx.fillStyle = EXPORT_COLORS.accent;
  ctx.fill();
  drawCenteredLetter(ctx, "А", x + tileSize / 2, tileY + tileSize / 2, exportFont(29, 800), "#ffffff");
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = EXPORT_COLORS.text;
  ctx.font = exportFont(26, 700);
  ctx.fillText(block.title, x + tileSize + 14, 64);
  ctx.font = exportFont(13.5);
  ctx.fillStyle = EXPORT_COLORS.muted;
  ctx.fillText(block.subtitle, x + tileSize + 14, 86);
  const right = EXPORT_WIDTH - EXPORT_MARGIN;
  ctx.textAlign = "right";
  ctx.font = exportFont(11, 700);
  ctx.fillStyle = EXPORT_COLORS.accent;
  ctx.fillText("АМБАР", right, 48);
  ctx.textAlign = "left";
  ctx.strokeStyle = EXPORT_COLORS.line;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(EXPORT_MARGIN, 102);
  ctx.lineTo(right, 102);
  ctx.stroke();
  ctx.textBaseline = "alphabetic";
}

function drawExportFooter(ctx, block) {
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.font = exportFont(11);
  ctx.fillStyle = EXPORT_COLORS.faint;
  ctx.fillText(block.text, EXPORT_WIDTH / 2, block.y + 17);
  ctx.textAlign = "left";
}

function drawInventoryPlan(ctx, plan, icons) {
  ctx.fillStyle = EXPORT_COLORS.background;
  ctx.fillRect(0, 0, plan.width, plan.height);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  const margin = EXPORT_MARGIN;
  const contentWidth = plan.width - margin * 2;
  for (const block of plan.blocks) {
    if (block.type === "header") {
      drawExportHeader(ctx, block);
    } else if (block.type === "filter") {
      roundRectPath(ctx, margin, block.y, contentWidth, block.h, 12);
      ctx.fillStyle = "rgba(135, 0, 71, 0.08)";
      ctx.fill();
      ctx.textAlign = "left";
      ctx.font = exportFont(12, 600);
      ctx.fillStyle = EXPORT_COLORS.accent;
      block.lines.forEach((line, index) => {
        ctx.fillText(line, margin + 14, block.y + 17 + index * 16);
      });
    } else if (block.type === "summary") {
      const gap = 8;
      const cellWidth = (contentWidth - gap * 3) / 4;
      block.cells.forEach((cell, index) => {
        const x = margin + index * (cellWidth + gap);
        roundRectPath(ctx, x, block.y, cellWidth, 86, 14);
        ctx.fillStyle = EXPORT_COLORS.card;
        ctx.fill();
        ctx.strokeStyle = EXPORT_COLORS.line;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.textAlign = "left";
        ctx.fillStyle = EXPORT_COLORS.muted;
        ctx.font = exportFont(10.5, 600);
        ctx.fillText(cell.label, x + 14, block.y + 22);
        ctx.fillStyle = EXPORT_COLORS.text;
        ctx.font = exportFont(21, 700);
        ctx.fillText(cell.value, x + 14, block.y + 51);
        ctx.fillStyle = EXPORT_COLORS.faint;
        ctx.font = exportFont(10);
        ctx.fillText(cell.sub, x + 14, block.y + 71);
      });
    } else if (block.type === "section") {
      ctx.textAlign = "left";
      ctx.font = exportFont(18.5, 700);
      ctx.fillStyle = EXPORT_COLORS.text;
      ctx.fillText(block.label, margin, block.y + 28);
      const labelWidth = ctx.measureText(block.label).width;
      ctx.font = exportFont(12);
      ctx.fillStyle = EXPORT_COLORS.muted;
      ctx.fillText(`· ${block.count}`, margin + labelWidth + 12, block.y + 27);
    } else if (block.type === "row") {
      const x = margin;
      const y = block.y;
      const cardWidth = contentWidth;
      roundRectPath(ctx, x, y, cardWidth, block.cardH, 14);
      ctx.fillStyle = EXPORT_COLORS.card;
      ctx.fill();
      ctx.strokeStyle = EXPORT_COLORS.line;
      ctx.lineWidth = 1;
      ctx.stroke();
      drawIconTile(ctx, icons.get(iconKey(block)), x + 16, y + 12, 38, block.color, 11);
      const textX = x + 16 + 38 + 12;
      let top = y + 12;
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      ctx.font = exportFont(15.5, 700);
      ctx.fillStyle = EXPORT_COLORS.text;
      block.nameLines.forEach((line, index) => ctx.fillText(line, textX, top + 15 + index * 20));
      top += block.nameLines.length * 20;
      if (block.metaLines.length) {
        top += 3;
        ctx.font = exportFont(12.5);
        ctx.fillStyle = EXPORT_COLORS.muted;
        block.metaLines.forEach((line, index) => ctx.fillText(line, textX, top + 12 + index * 16.5));
        top += block.metaLines.length * 16.5;
      }
      if (block.detailLines.length) {
        top += 2;
        ctx.font = exportFont(12);
        ctx.fillStyle = EXPORT_COLORS.muted;
        block.detailLines.forEach((line, index) => ctx.fillText(line, textX, top + 12 + index * 16));
      }
      const rightEdge = x + cardWidth - 16;
      const priceRight = rightEdge - 114 - 8;
      const qtyText = fmtQty(block.item.qty);
      const unitText = block.item.unit;
      ctx.textAlign = "left";
      ctx.font = exportFont(12.5, 600);
      const unitWidth = ctx.measureText(unitText).width;
      ctx.font = exportFont(21, 700);
      const qtyWidth = ctx.measureText(qtyText).width;
      const qtyStart = rightEdge - qtyWidth - 3 - unitWidth;
      ctx.fillStyle = EXPORT_COLORS.text;
      ctx.fillText(qtyText, qtyStart, y + 28);
      ctx.font = exportFont(12.5, 600);
      ctx.fillStyle = EXPORT_COLORS.muted;
      ctx.fillText(unitText, qtyStart + qtyWidth + 3, y + 28);
      ctx.textAlign = "right";
      if (block.item.pricePerLiter > 0) {
        ctx.font = exportFont(12.5, 600);
        ctx.fillStyle = EXPORT_COLORS.text;
        ctx.fillText(`${fmtMoney(block.item.pricePerLiter)} ₽/л`, priceRight, y + block.cardH / 2 + 4.5);
      }
      if (block.stockValue !== null) {
        ctx.font = exportFont(14.5, 700);
        ctx.fillStyle = EXPORT_COLORS.accent;
        ctx.fillText(`${fmtMoney(block.stockValue)} ₽`, rightEdge, y + 61);
      }
    } else if (block.type === "footer") {
      drawExportFooter(ctx, block);
    }
  }
}

function createPreservePlan(entries, filterParts = []) {
  const stamp = formatExportStamp();
  const ctx = scratchCanvasContext();
  const width = EXPORT_WIDTH;
  const margin = EXPORT_MARGIN;
  const contentWidth = width - margin * 2;
  const padX = 16;
  const iconSize = 38;
  const iconGap = 12;
  const rightWidth = 126;
  const textWidth = contentWidth - padX * 2 - iconSize - iconGap - rightWidth;
  const blocks = [];
  let y = 0;
  blocks.push({ type: "header", y, h: EXPORT_HEADER_HEIGHT, title: VIEW_META.preserves.title, subtitle: `Сводка и список запасов · ${stamp}` });
  y += EXPORT_HEADER_HEIGHT;
  if (filterParts.length) {
    ctx.font = exportFont(12, 600);
    const filterLines = wrapCanvasText(ctx, `Фильтр: ${filterParts.join(" · ")}`, contentWidth - 28, 2);
    const filterHeight = 16 + filterLines.length * 16;
    blocks.push({ type: "filter", y, h: filterHeight, breakable: true, lines: filterLines });
    y += filterHeight + 10;
  }
  const aggregate = S.preserveAggregate(entries);
  const counts = preserveStatusCounts(entries);
  blocks.push({
    type: "summary",
    y,
    h: 86,
    breakable: true,
    cells: [
      { label: "Позиции", value: fmtN(entries.length, 0), sub: "в выгрузке" },
      { label: "Тара", value: `${fmtQty(aggregate.qty)} шт`, sub: "банки и бутылки" },
      { label: "Объём", value: fmtVolume(aggregate.volumeL), sub: "по объёму тары" },
      { label: "Требуют внимания", value: fmtN(counts.expired + counts.soon, 0), sub: `${counts.expired} просрочено · ${counts.soon} скоро` }
    ]
  });
  y += 86 + 14;
  let sections;
  if (currentPreserveSort() === "default") {
    const groups = new Map();
    for (const entry of entries) {
      const key = entry.typeId || "__none";
      if (!groups.has(key)) groups.set(key, { label: preserveTypeOf(entry).name || "Без категории", entries: [] });
      groups.get(key).entries.push(entry);
    }
    const typeOrder = new Map(state.directories.preserveType.map((entry, index) => [entry.id, index]));
    sections = [...groups.entries()]
      .sort((a, b) => (typeOrder.get(a[0]) ?? 999) - (typeOrder.get(b[0]) ?? 999) || a[1].label.localeCompare(b[1].label, "ru"))
      .map(([, section]) => section);
  } else {
    sections = [{ label: "Список запасов", entries }];
  }
  for (const section of sections) {
    if (!section.entries.length) continue;
    blocks.push({ type: "section", y, h: 42, breakable: false, label: section.label, count: section.entries.length });
    y += 42;
    for (const entry of section.entries) {
      const type = preserveTypeOf(entry);
      const container = preserveContainerOf(entry);
      const location = preserveLocationOf(entry);
      const info = S.preserveExpiry(entry);
      const volume = entry.containerVolumeL ? entry.qty * entry.containerVolumeL : null;
      ctx.font = exportFont(15.5, 700);
      const nameLines = wrapCanvasText(ctx, entry.name || type.name, textWidth, 2);
      const metaParts = [type.name, location ? location.name : "Без места", `${container.name}${entry.containerVolumeL ? ` · ${fmtN(entry.containerVolumeL, 2)} л` : ""}`];
      if (entry.madeDate) metaParts.push(`Заготовлено ${fmtDate(entry.madeDate)}`);
      ctx.font = exportFont(12.5);
      const metaLines = wrapCanvasText(ctx, metaParts.join(" · "), textWidth, 2);
      const detailParts = [preserveStatusText(info)];
      if (entry.notes) detailParts.push(`Заметка: ${entry.notes}`);
      ctx.font = exportFont(12);
      const detailLines = wrapCanvasText(ctx, detailParts.join(" · "), textWidth, 3);
      const cardH = Math.max(
        84,
        12 +
          nameLines.length * 20 +
          3 +
          metaLines.length * 16.5 +
          (detailLines.length ? 2 + detailLines.length * 16 : 0) +
          12
      );
      blocks.push({
        type: "preserveRow",
        y,
        h: cardH + 6,
        cardH,
        breakable: true,
        entry,
        icon: type.icon && ICONS[type.icon] ? type.icon : "archive",
        color: type.color || EXPORT_COLORS.accent,
        nameLines,
        metaLines,
        detailLines,
        volume
      });
      y += cardH + 6;
    }
    y += 4;
  }
  y += 4;
  blocks.push({
    type: "footer",
    y,
    h: EXPORT_FOOTER_HEIGHT,
    breakable: false,
    text: `Сформировано в приложении «Амбар» · ${stamp}`
  });
  y += EXPORT_FOOTER_HEIGHT;
  return { width, height: y, blocks, stamp };
}

function drawPreservePlan(ctx, plan, icons) {
  ctx.fillStyle = EXPORT_COLORS.background;
  ctx.fillRect(0, 0, plan.width, plan.height);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  const margin = EXPORT_MARGIN;
  const contentWidth = plan.width - margin * 2;
  for (const block of plan.blocks) {
    if (block.type === "header") {
      drawExportHeader(ctx, block);
    } else if (block.type === "filter") {
      roundRectPath(ctx, margin, block.y, contentWidth, block.h, 12);
      ctx.fillStyle = "rgba(135, 0, 71, 0.08)";
      ctx.fill();
      ctx.textAlign = "left";
      ctx.font = exportFont(12, 600);
      ctx.fillStyle = EXPORT_COLORS.accent;
      block.lines.forEach((line, index) => {
        ctx.fillText(line, margin + 14, block.y + 17 + index * 16);
      });
    } else if (block.type === "summary") {
      const gap = 8;
      const cellWidth = (contentWidth - gap * 3) / 4;
      block.cells.forEach((cell, index) => {
        const x = margin + index * (cellWidth + gap);
        roundRectPath(ctx, x, block.y, cellWidth, 86, 14);
        ctx.fillStyle = EXPORT_COLORS.card;
        ctx.fill();
        ctx.strokeStyle = EXPORT_COLORS.line;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.textAlign = "left";
        ctx.fillStyle = EXPORT_COLORS.muted;
        ctx.font = exportFont(10.5, 600);
        ctx.fillText(cell.label, x + 14, block.y + 22);
        ctx.fillStyle = EXPORT_COLORS.text;
        ctx.font = exportFont(21, 700);
        ctx.fillText(cell.value, x + 14, block.y + 51);
        ctx.fillStyle = EXPORT_COLORS.faint;
        ctx.font = exportFont(10);
        ctx.fillText(cell.sub, x + 14, block.y + 71);
      });
    } else if (block.type === "section") {
      ctx.textAlign = "left";
      ctx.font = exportFont(18.5, 700);
      ctx.fillStyle = EXPORT_COLORS.text;
      ctx.fillText(block.label, margin, block.y + 28);
      const labelWidth = ctx.measureText(block.label).width;
      ctx.font = exportFont(12);
      ctx.fillStyle = EXPORT_COLORS.muted;
      ctx.fillText(`· ${block.count}`, margin + labelWidth + 12, block.y + 27);
    } else if (block.type === "preserveRow") {
      const x = margin;
      const y = block.y;
      const cardWidth = contentWidth;
      roundRectPath(ctx, x, y, cardWidth, block.cardH, 14);
      ctx.fillStyle = EXPORT_COLORS.card;
      ctx.fill();
      ctx.strokeStyle = EXPORT_COLORS.line;
      ctx.lineWidth = 1;
      ctx.stroke();
      drawIconTile(ctx, icons.get(iconKey(block)), x + 16, y + 12, 38, block.color, 11);
      const textX = x + 16 + 38 + 12;
      let top = y + 12;
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      ctx.font = exportFont(15.5, 700);
      ctx.fillStyle = EXPORT_COLORS.text;
      block.nameLines.forEach((line, index) => ctx.fillText(line, textX, top + 15 + index * 20));
      top += block.nameLines.length * 20;
      if (block.metaLines.length) {
        top += 3;
        ctx.font = exportFont(12.5);
        ctx.fillStyle = EXPORT_COLORS.muted;
        block.metaLines.forEach((line, index) => ctx.fillText(line, textX, top + 12 + index * 16.5));
        top += block.metaLines.length * 16.5;
      }
      if (block.detailLines.length) {
        top += 2;
        ctx.font = exportFont(12);
        ctx.fillStyle = EXPORT_COLORS.muted;
        block.detailLines.forEach((line, index) => ctx.fillText(line, textX, top + 12 + index * 16));
      }
      const rightEdge = x + cardWidth - 16;
      const qtyText = fmtQty(block.entry.qty);
      const unitText = "шт";
      ctx.textAlign = "left";
      ctx.font = exportFont(12.5, 600);
      const unitWidth = ctx.measureText(unitText).width;
      ctx.font = exportFont(21, 700);
      const qtyWidth = ctx.measureText(qtyText).width;
      const qtyStart = rightEdge - qtyWidth - 3 - unitWidth;
      ctx.fillStyle = EXPORT_COLORS.text;
      ctx.fillText(qtyText, qtyStart, y + 28);
      ctx.font = exportFont(12.5, 600);
      ctx.fillStyle = EXPORT_COLORS.muted;
      ctx.fillText(unitText, qtyStart + qtyWidth + 3, y + 28);
      if (block.volume !== null) {
        ctx.textAlign = "right";
        ctx.font = exportFont(14.5, 700);
        ctx.fillStyle = EXPORT_COLORS.accent;
        ctx.fillText(`${fmtN(block.volume, 2)} л`, rightEdge, y + 61);
      }
    } else if (block.type === "footer") {
      drawExportFooter(ctx, block);
    }
  }
}

function drawPricePlan(ctx, plan, icons) {
  ctx.fillStyle = EXPORT_COLORS.background;
  ctx.fillRect(0, 0, plan.width, plan.height);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  const margin = EXPORT_MARGIN;
  const contentWidth = plan.width - margin * 2;
  for (const block of plan.blocks) {
    if (block.type === "header") {
      drawExportHeader(ctx, block);
    } else if (block.type === "priceGroup") {
      drawIconTile(ctx, icons.get(iconKey(block)), margin, block.y + 7, 30, block.color, 9);
      ctx.textAlign = "left";
      ctx.font = exportFont(19.5, 700);
      ctx.fillStyle = EXPORT_COLORS.text;
      ctx.fillText(block.group.name, margin + 42, block.y + 29);
      const groupWidth = ctx.measureText(block.group.name).width;
      ctx.font = exportFont(12);
      ctx.fillStyle = EXPORT_COLORS.muted;
      ctx.fillText(
        `· ${block.group.rows.length} ${plural(block.group.rows.length, "предложение", "предложения", "предложений")}`,
        margin + 42 + groupWidth + 10,
        block.y + 28
      );
    } else if (block.type === "priceRow") {
      const x = margin;
      const y = block.y;
      roundRectPath(ctx, x, y, contentWidth, block.cardH, 14);
      ctx.fillStyle = EXPORT_COLORS.card;
      ctx.fill();
      ctx.strokeStyle = EXPORT_COLORS.line;
      ctx.lineWidth = 1;
      ctx.stroke();
      const textX = x + 16;
      let top = y + 12;
      ctx.textAlign = "left";
      ctx.font = exportFont(15.5, 700);
      ctx.fillStyle = EXPORT_COLORS.text;
      block.nameLines.forEach((line, index) => ctx.fillText(line, textX, top + 15 + index * 20));
      top += block.nameLines.length * 20;
      top += 4;
      ctx.font = exportFont(12.5);
      ctx.fillStyle = EXPORT_COLORS.muted;
      block.flavorLines.forEach((line, index) => ctx.fillText(line, textX, top + 12 + index * 16.5));
      const rx = x + contentWidth - 16;
      ctx.textAlign = "right";
      ctx.fillStyle = EXPORT_COLORS.accent;
      ctx.font = exportFont(17.5, 700);
      ctx.fillText(`${fmtMoney(block.row.price)} ₽/л`, rx, y + 29);
      ctx.fillStyle = EXPORT_COLORS.muted;
      ctx.font = exportFont(11.5);
      ctx.fillText(`${fmtMoney(block.row.priceHalf)} ₽ за 0,5 л`, rx, y + 48);
    } else if (block.type === "footer") {
      drawExportFooter(ctx, block);
    }
  }
}

function renderRecipesView() {
  const back = renderBackToMore();
  if (state.recipes.length === 0) {
    return `<div class="page">${back}
      <section class="section">
        <div class="section-head"><div><h2>Рецепты</h2><p class="section-sub">Браги, вина, бренди, кальвадос, бурбон, настойки и купажи. Состав можно пересчитать на нужный объём.</p></div></div>
        <div class="empty glass">
          <span class="empty-icon">${icon("recipes")}</span>
          <h3>Рецептов пока нет</h3>
          <p>Запишите проверенный рецепт: ингредиенты, технологию и заметки. Потом его можно будет пересчитать на другой объём.</p>
          <button class="btn btn-primary" type="button" data-action="add-recipe">${icon("plus")}<span>Новый рецепт</span></button>
        </div>
      </section>
    </div>`;
  }
  const cards = state.recipes
    .map((recipe) => {
      const kind = S.recipeKindById(recipe.kind);
      const preview = recipe.ingredients.length
        ? recipe.ingredients.map((ingredient) => `${ingredient.name} ${fmtQty(ingredient.qty)} ${ingredient.unit}`).join(" · ")
        : "Ингредиенты не указаны";
      return `<button class="recipe-card glass" type="button" data-action="open-recipe" data-id="${esc(recipe.id)}">
        <span class="recipe-top"><span class="kind-chip">${esc(kind.label)}</span><span class="recipe-output">${recipe.outputL ? `на ${fmtQty(recipe.outputL)} л` : "объём не указан"}</span></span>
        <span class="recipe-name">${esc(recipe.name)}</span>
        <span class="recipe-ingredients">${esc(preview)}</span>
      </button>`;
    })
    .join("");
  return `<div class="page">${back}
    <section class="section">
      <div class="section-head"><div><h2>Рецепты</h2><p class="section-sub">Нажмите на рецепт, чтобы пересчитать состав или запланировать выдержку.</p></div><button class="btn btn-primary btn-small section-add" type="button" data-action="add-recipe">${icon("plus")}<span>Новый</span></button></div>
      <div class="list-stack">${cards}</div>
    </section>
  </div>`;
}

function openRecipe(id) {
  const recipe = state.recipes.find((candidate) => candidate.id === id);
  if (!recipe) {
    toast("Рецепт не найден.", "error");
    return;
  }
  const kind = S.recipeKindById(recipe.kind);
  const body = `<div class="detail-block">
      <h4>Ингредиенты</h4>
      ${
        recipe.outputL
          ? `<div class="scale-box">
              <label for="recipe-scale">Пересчитать на, л
                <input id="recipe-scale" type="text" inputmode="decimal" enterkeyhint="done" value="${inputNumber(recipe.outputL)}" aria-label="Объём для пересчёта, л">
              </label>
              <span class="scale-note">Базовый состав — на ${fmtQty(recipe.outputL)} л. Количество ингредиентов меняется пропорционально.</span>
            </div>`
          : `<p class="field-hint" style="margin:0 0 8px">Базовый выход не указан — состав показан как есть. Укажите объём в рецепте, чтобы пересчитывать ингредиенты.</p>`
      }
      <div class="ingredient-list" id="recipe-ingredients-detail">${ingredientRowsHtml(recipe, 1)}</div>
    </div>
    ${
      recipe.steps
        ? `<div class="detail-block"><h4>Технология</h4><p class="text-block">${esc(recipe.steps)}</p></div>`
        : ""
    }
    ${recipe.notes ? `<div class="detail-block"><h4>Заметки</h4><p class="text-block">${esc(recipe.notes)}</p></div>` : ""}
    <div class="sheet-actions">
      <button class="btn btn-primary is-wide" type="button" data-action="recipe-to-aging" data-id="${esc(recipe.id)}">${icon("clock")}<span>Запланировать выдержку</span></button>
      <button class="btn btn-secondary" type="button" data-action="edit-recipe" data-id="${esc(recipe.id)}">${icon("edit")}<span>Редактировать</span></button>
      <button class="btn btn-danger-ghost" type="button" data-action="delete-recipe" data-id="${esc(recipe.id)}">${icon("trash")}<span>Удалить</span></button>
    </div>`;
  const sheet = openSheet({
    title: recipe.name,
    subtitle: `${kind.label}${recipe.outputL ? ` · базовый выход ${fmtQty(recipe.outputL)} л` : ""}`,
    body
  });
  const scaleInput = sheet.body.querySelector("#recipe-scale");
  if (scaleInput) {
    scaleInput.addEventListener("input", () => {
      const value = S.toNumber(scaleInput.value);
      const factor = value && value > 0 ? value / recipe.outputL : 1;
      const list = sheet.body.querySelector("#recipe-ingredients-detail");
      if (list) list.innerHTML = ingredientRowsHtml(recipe, factor);
    });
  }
}

function ingredientEditorRow(ingredient = { name: "", qty: "", unit: "г" }) {
  const unitOptions = S.INGREDIENT_UNITS.map(
    (unit) => `<option value="${esc(unit)}"${unit === ingredient.unit ? " selected" : ""}>${esc(unit)}</option>`
  ).join("");
  return `<div class="ingredient-edit-row">
    <input name="ingredientName" type="text" maxlength="80" placeholder="Ингредиент" value="${esc(ingredient.name || "")}" aria-label="Название ингредиента" autocomplete="off">
    <input name="ingredientQty" type="text" inputmode="decimal" enterkeyhint="done" placeholder="Кол-во" value="${ingredient.qty === 0 ? "0" : inputNumber(ingredient.qty)}" aria-label="Количество ингредиента">
    <select name="ingredientUnit" aria-label="Единица ингредиента">${unitOptions}</select>
    <button class="ingredient-remove" type="button" aria-label="Убрать ингредиент">${icon("close")}</button>
  </div>`;
}

function openRecipeForm(existing = null) {
  const base = existing || {
    name: "",
    kind: "mash",
    outputL: null,
    ingredients: [],
    steps: "",
    notes: ""
  };
  const kindOptions = S.RECIPE_KINDS.map(
    (kind) => `<option value="${kind.id}"${kind.id === base.kind ? " selected" : ""}>${esc(kind.label)}</option>`
  ).join("");
  const body = `<form id="recipe-form" class="form" novalidate>
    <label class="field">
      <span class="field-label">Название</span>
      <input name="name" type="text" maxlength="120" placeholder="Например, Сахарная брага 1:5" value="${esc(base.name)}" autocomplete="off">
    </label>
    <div class="field-row">
      <label class="field">
        <span class="field-label">Тип</span>
        <select name="kind">${kindOptions}</select>
      </label>
      ${numberField({ name: "outputL", label: "Базовый выход", unit: "л", placeholder: "например, 25", value: base.outputL ? inputNumber(base.outputL) : "", min: "0" })}
    </div>
    <div class="field">
      <span class="field-label">Ингредиенты <span class="optional">на базовый выход</span></span>
      <div class="ingredients-editor" id="ingredients-editor">${(base.ingredients.length ? base.ingredients : [{}]).map((ingredient) => ingredientEditorRow(ingredient)).join("")}</div>
      <button class="add-row-btn" type="button" id="add-ingredient">${icon("plus")}<span>Добавить ингредиент</span></button>
      <p class="field-hint">Базовый выход нужен, чтобы в карточке рецепта пересчитывать состав на другой объём.</p>
    </div>
    <label class="field">
      <span class="field-label">Технология <span class="optional">необязательно</span></span>
      <textarea name="steps" rows="4" maxlength="4000" placeholder="Шаги по порядку...">${esc(base.steps)}</textarea>
    </label>
    <label class="field">
      <span class="field-label">Заметки <span class="optional">необязательно</span></span>
      <textarea name="notes" rows="2" maxlength="1500" placeholder="Наблюдения, сроки, вкусовые правки...">${esc(base.notes)}</textarea>
    </label>
    <div class="form-error" id="recipe-error"></div>
    <div class="form-actions">
      <button class="btn btn-secondary" type="button" data-close>Отмена</button>
      <button class="btn btn-primary" type="submit">${existing ? "Сохранить" : "Создать рецепт"}</button>
    </div>
  </form>`;
  const sheet = openSheet({
    title: existing ? "Редактировать рецепт" : "Новый рецепт",
    subtitle: existing ? "Изменения сохранятся сразу" : "Ингредиенты можно добавить сейчас или позже.",
    body
  });
  const form = sheet.body.querySelector("#recipe-form");
  const errorEl = form.querySelector("#recipe-error");
  const editor = form.querySelector("#ingredients-editor");
  editor.addEventListener("click", (event) => {
    const removeButton = event.target.closest(".ingredient-remove");
    if (!removeButton) return;
    const row = removeButton.closest(".ingredient-edit-row");
    if (!row) return;
    if (editor.children.length > 1) {
      row.remove();
    } else {
      row.querySelectorAll("input").forEach((input) => {
        input.value = "";
      });
      row.querySelector("select").value = "г";
    }
  });
  form.querySelector("#add-ingredient").addEventListener("click", () => {
    editor.insertAdjacentHTML("beforeend", ingredientEditorRow());
    const rows = editor.querySelectorAll(".ingredient-edit-row");
    const lastRow = rows[rows.length - 1];
    if (lastRow) {
      const input = lastRow.querySelector('input[name="ingredientName"]');
      if (input) {
        try {
          input.focus({ preventScroll: false });
        } catch (error) {
          input.focus();
        }
      }
    }
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFormError(errorEl);
    const data = new FormData(form);
    const ingredients = [...editor.querySelectorAll(".ingredient-edit-row")]
      .map((row) => ({
        name: row.querySelector('input[name="ingredientName"]')?.value || "",
        qty: row.querySelector('input[name="ingredientQty"]')?.value || "",
        unit: row.querySelector('select[name="ingredientUnit"]')?.value || "г"
      }))
      .filter((ingredient) => ingredient.name.trim());
    const input = {
      name: data.get("name"),
      kind: data.get("kind"),
      outputL: data.get("outputL"),
      ingredients,
      steps: data.get("steps"),
      notes: data.get("notes")
    };
    try {
      if (existing) {
        S.updateRecipe(state, existing.id, input);
        closeModal();
        commit("Рецепт обновлён", "check");
      } else {
        S.createRecipe(state, input);
        closeModal();
        commit("Рецепт создан", "check");
      }
    } catch (error) {
      showFormError(errorEl, error.message || "Не удалось сохранить рецепт.");
    }
  });
  focusSheetField(sheet, 'input[name="name"]');
}

async function deleteRecipeFlow(id) {
  const recipe = state.recipes.find((candidate) => candidate.id === id);
  if (!recipe) return;
  const ok = await confirmDialog({
    title: "Удалить рецепт?",
    text: `Рецепт «${recipe.name}» будет удалён. Записи о выдержке и запасы останутся на месте.`,
    confirmLabel: "Удалить",
    danger: true
  });
  if (!ok) return;
  try {
    S.deleteRecipe(state, id);
    closeModal();
    commit("Рецепт удалён", "trash");
  } catch (error) {
    toast(error.message || "Не удалось удалить рецепт.", "error");
  }
}

// ---------- Aging ----------

function agingVesselIcon(vessel) {
  return (
    {
      barrel: "barrel",
      bottle: "bottle",
      demijohn: "decanter",
      jar: "archive",
      plastic: "archive",
      stainless: "flask",
      ceramic: "mug",
      other: "archive"
    }[vessel] || "archive"
  );
}

function renderAgingView() {
  const now = S.todayStr();
  const entries = state.aging
    .map((entry) => ({ entry, info: S.agingInfo(entry, now) }))
    .sort((a, b) => {
      const byDate = a.info.readyDate.localeCompare(b.info.readyDate);
      return byDate !== 0 ? byDate : a.entry.name.localeCompare(b.entry.name, "ru", { sensitivity: "base" });
    });

  if (entries.length === 0) {
    return `<div class="page">
      <section class="section">
        <div class="section-head"><div><h2>Выдержка</h2><p class="section-sub">Настойки, вино, бренди, кальвадос и другие партии — с датой готовности и напоминанием.</p></div></div>
        <div class="empty glass">
          <span class="empty-icon">${icon("clock")}</span>
          <h3>Пока ничего не выдерживается</h3>
          <p>Добавьте партию, укажите дату начала и срок. «Амбар» подскажет, когда пробовать, и позволит выгрузить напоминание в календарь.</p>
          <button class="btn btn-primary" type="button" data-action="add-aging">${icon("plus")}<span>Добавить выдержку</span></button>
        </div>
      </section>
    </div>`;
  }

  const waitingCount = entries.filter((item) => item.info.status === "waiting").length;
  const readyCount = entries.length - waitingCount;
  const cards = entries
    .map(({ entry, info }) => {
      const linked = entry.itemId ? state.items.find((item) => item.id === entry.itemId) : null;
      const vesselLabel = S.agingVesselLabel(entry.vessel);
      const foot =
        info.daysLeft > 0
          ? `Осталось ${info.daysLeft} ${plural(info.daysLeft, "день", "дня", "дней")}`
          : info.daysLeft === 0
            ? "Готово сегодня"
            : `Готово ${-info.daysLeft} ${plural(-info.daysLeft, "день", "дня", "дней")} назад`;
      return `<button class="aging-card glass status-${info.status}" type="button" data-action="open-aging" data-id="${esc(entry.id)}">
        <span class="aging-top">
          <span class="aging-title-wrap">
            <span class="aging-name">${esc(entry.name)}</span>
            ${linked ? `<span class="aging-link">Запас: «${esc(linked.name)}»</span>` : entry.itemId ? '<span class="aging-link">Позиция удалена из запасов</span>' : ""}
            <span class="aging-vessel${vesselLabel ? "" : " is-empty"}">${icon(agingVesselIcon(entry.vessel))}<span>${esc(vesselLabel || "Тара не указана")}</span></span>
          </span>
          <span class="status-chip status-${info.status}">${info.status === "ready" ? "Готово" : "Выдерживается"}</span>
        </span>
        <span class="aging-dates">
          <span>${fmtDate(info.startDate, false)}</span>
          <span class="arrow">→</span>
          <span>${fmtDate(info.readyDate)}</span>
          <span class="days-total">· ${info.durationDays} ${plural(info.durationDays, "день", "дня", "дней")}</span>
        </span>
        <span class="progress"><span style="width:${Math.round(info.progress * 100)}%"></span></span>
        <span class="aging-foot">
          <strong>${foot}</strong>
          ${linked ? `<span>В запасе: ${fmtQty(linked.qty)} ${esc(linked.unit)}</span>` : ""}
        </span>
      </button>`;
    })
    .join("");

  return `<div class="page">
    <section class="section">
      <div class="section-head"><div><h2>Выдержка</h2><p class="section-sub">Нажмите на партию, чтобы увидеть подробности, внести правки или добавить напоминание в календарь.</p></div><button class="btn btn-primary btn-small section-add" type="button" data-action="add-aging">${icon("plus")}<span>Добавить</span></button></div>
      <div class="aging-summary">
        <div class="glass"><span>На выдержке</span><strong>${waitingCount}</strong></div>
        <div class="glass"><span>Готово к дегустации</span><strong>${readyCount}</strong></div>
      </div>
      <div class="list-stack">${cards}</div>
    </section>
  </div>`;
}

function openAgingDetail(id) {
  const entry = state.aging.find((candidate) => candidate.id === id);
  if (!entry) {
    toast("Запись о выдержке не найдена.", "error");
    return;
  }
  const info = S.agingInfo(entry);
  const linked = entry.itemId ? state.items.find((item) => item.id === entry.itemId) : null;
  const vesselLabel = S.agingVesselLabel(entry.vessel) || "Не указано";
  const statusText =
    info.daysLeft > 0
      ? `Осталось ${info.daysLeft} ${plural(info.daysLeft, "день", "дня", "дней")}`
      : info.daysLeft === 0
        ? "Готово сегодня"
        : `Готово ${-info.daysLeft} ${plural(-info.daysLeft, "день", "дня", "дней")} назад`;
  const body = `<div class="detail-hero">
      <div class="detail-metric"><span class="detail-label">Готовность</span><strong class="detail-value">${fmtDate(info.readyDate)}</strong></div>
      <div class="detail-metric"><span class="detail-label">Статус</span><strong class="detail-value" style="color:${info.status === "ready" ? "var(--success)" : "var(--accent)"};font-size:17px">${esc(statusText)}</strong></div>
    </div>
    <div class="progress" style="margin-bottom:14px"><span style="width:${Math.round(info.progress * 100)}%"></span></div>
    <div class="detail-block">
      <h4>Партия</h4>
      <div class="ingredient-list">
        <div class="ingredient-row"><span>Начало выдержки</span><strong>${fmtDate(info.startDate)}</strong></div>
        <div class="ingredient-row"><span>В чём выдерживается</span><strong>${esc(vesselLabel)}</strong></div>
        <div class="ingredient-row"><span>Срок</span><strong>${info.durationDays} ${plural(info.durationDays, "день", "дня", "дней")}</strong></div>
        <div class="ingredient-row"><span>Дата готовности</span><strong>${fmtDate(info.readyDate)}</strong></div>
        ${linked ? `<div class="ingredient-row"><span>Связанный запас</span><strong>${esc(linked.name)} · ${fmtQty(linked.qty)} ${esc(linked.unit)}</strong></div>` : entry.itemId ? '<div class="ingredient-row"><span>Связанный запас</span><strong>Позиция удалена</strong></div>' : ""}
      </div>
    </div>
    ${entry.notes ? `<div class="detail-block"><h4>Заметки</h4><p class="text-block">${esc(entry.notes)}</p></div>` : ""}
    <div class="sheet-actions">
      <button class="btn btn-secondary is-wide" type="button" data-action="aging-ics" data-id="${esc(entry.id)}">${icon("calendar")}<span>Напоминание в календарь (.ics)</span></button>
      <button class="btn btn-secondary" type="button" data-action="edit-aging" data-id="${esc(entry.id)}">${icon("edit")}<span>Редактировать</span></button>
      <button class="btn btn-danger-ghost" type="button" data-action="delete-aging" data-id="${esc(entry.id)}">${icon("trash")}<span>Удалить</span></button>
    </div>`;
  openSheet({ title: entry.name, subtitle: `Срок выдержки · ${vesselLabel}`, body });
}

function openAgingForm(existing = null, prefill = null) {
  const base = existing || {
    name: prefill?.name || "",
    startDate: prefill?.startDate || S.todayStr(),
    durationDays: prefill?.durationDays ?? 30,
    vessel: existing ? existing.vessel || "" : prefill?.vessel || "barrel",
    itemId: prefill?.itemId || "",
    notes: prefill?.notes || ""
  };
  const itemOptions = [`<option value="">Не привязывать к запасу</option>`]
    .concat(
      state.items
        .slice()
        .sort((a, b) => a.name.localeCompare(b.name, "ru", { sensitivity: "base" }))
        .map(
          (item) =>
            `<option value="${esc(item.id)}"${item.id === base.itemId ? " selected" : ""}>${esc(item.name)} · ${fmtQty(item.qty)} ${esc(item.unit)}</option>`
        )
    )
    .join("");
  const vesselOptions = [`<option value="">Не указано</option>`]
    .concat(
      S.AGING_VESSELS.map(
        (vessel) => `<option value="${esc(vessel.id)}"${vessel.id === base.vessel ? " selected" : ""}>${esc(vessel.label)}</option>`
      )
    )
    .join("");
  const body = `<form id="aging-form" class="form" novalidate>
    <label class="field">
      <span class="field-label">Название партии или напитка</span>
      <input name="name" type="text" maxlength="120" placeholder="Например, Кальвадос в бочке" value="${esc(base.name)}" autocomplete="off">
    </label>
    <div class="field-row">
      <label class="field">
        <span class="field-label">Дата начала</span>
        <input name="startDate" type="date" value="${esc(base.startDate)}">
      </label>
      ${numberField({ name: "durationDays", label: "Срок выдержки", unit: "дней", value: inputNumber(base.durationDays), placeholder: "30", min: "1" })}
    </div>
    <label class="field">
      <span class="field-label">В чём выдерживается</span>
      <select name="vessel">${vesselOptions}</select>
    </label>
    <label class="field">
      <span class="field-label">Связанный запас <span class="optional">необязательно</span></span>
      <select name="itemId">${itemOptions}</select>
    </label>
    <label class="field">
      <span class="field-label">Заметки <span class="optional">необязательно</span></span>
      <textarea name="notes" rows="3" maxlength="1500" placeholder="Когда пробовать, в какой таре хранить, что менять в следующий раз...">${esc(base.notes)}</textarea>
    </label>
    <div class="form-error" id="aging-error"></div>
    <div class="form-actions">
      <button class="btn btn-secondary" type="button" data-close>Отмена</button>
      <button class="btn btn-primary" type="submit">${existing ? "Сохранить" : "Добавить выдержку"}</button>
    </div>
  </form>`;
  const sheet = openSheet({
    title: existing ? "Редактировать выдержку" : "Новая выдержка",
    subtitle: "Дата готовности посчитается автоматически",
    body
  });
  const form = sheet.body.querySelector("#aging-form");
  const errorEl = form.querySelector("#aging-error");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFormError(errorEl);
    const data = new FormData(form);
    const input = {
      name: data.get("name"),
      startDate: data.get("startDate"),
      durationDays: data.get("durationDays"),
      vessel: data.get("vessel"),
      itemId: data.get("itemId"),
      notes: data.get("notes")
    };
    try {
      if (existing) {
        S.updateAging(state, existing.id, input);
        closeModal();
        commit("Запись о выдержке обновлена", "check");
      } else {
        S.createAging(state, input);
        closeModal();
        commit("Выдержка добавлена", "check");
      }
    } catch (error) {
      showFormError(errorEl, error.message || "Не удалось сохранить запись.");
    }
  });
  focusSheetField(sheet, 'input[name="name"]');
}

async function deleteAgingFlow(id) {
  const entry = state.aging.find((candidate) => candidate.id === id);
  if (!entry) return;
  const ok = await confirmDialog({
    title: "Удалить запись о выдержке?",
    text: `Партия «${entry.name}» будет удалена из плана выдержки. Запасы не изменятся.`,
    confirmLabel: "Удалить",
    danger: true
  });
  if (!ok) return;
  try {
    S.deleteAging(state, id);
    closeModal();
    commit("Запись о выдержке удалена", "trash");
  } catch (error) {
    toast(error.message || "Не удалось удалить запись.", "error");
  }
}

function escapeIcs(value) {
  return String(value ?? "")
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

function foldIcsLine(line) {
  if (line.length <= 65) return line;
  const chunks = [];
  let rest = line;
  chunks.push(rest.slice(0, 65));
  rest = rest.slice(65);
  while (rest.length > 0) {
    chunks.push(` ${rest.slice(0, 64)}`);
    rest = rest.slice(64);
  }
  return chunks.join("\r\n");
}

function makeAgingIcs(entry) {
  const info = S.agingInfo(entry);
  const [year, month, day] = info.readyDate.split("-");
  const dateCompact = `${year}${month}${day}`;
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const summary = `Амбар: ${entry.name} — проверить готовность`;
  const vesselLabel = S.agingVesselLabel(entry.vessel);
  const description = [
    `Срок выдержки: ${info.durationDays} дн.`,
    `Начало: ${fmtDate(info.startDate)}`,
    vesselLabel ? `В чём выдерживается: ${vesselLabel}` : "",
    `Дата готовности: ${fmtDate(info.readyDate)}`,
    entry.notes ? `Заметки: ${entry.notes}` : ""
  ]
    .filter(Boolean)
    .join("\n");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Ambar//Tracker//RU",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${entry.id}-${info.readyDate}@ambar.local`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${dateCompact}T100000`,
    `DTEND:${dateCompact}T101500`,
    `SUMMARY:${escapeIcs(summary)}`,
    `DESCRIPTION:${escapeIcs(description)}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeIcs(summary)}`,
    "TRIGGER:-PT15M",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR"
  ];
  return lines.map(foldIcsLine).join("\r\n") + "\r\n";
}

function exportAgingIcs(id) {
  const entry = state.aging.find((candidate) => candidate.id === id);
  if (!entry) {
    toast("Запись о выдержке не найдена.", "error");
    return;
  }
  const info = S.agingInfo(entry);
  downloadFile(`ambar-vyderzhka-${info.readyDate}.ics`, makeAgingIcs(entry), "text/calendar;charset=utf-8");
  toast("Файл .ics сохранён. Откройте его, чтобы добавить напоминание в Календарь.", "success", "calendar");
}

// ---------- Directories editor ----------

function directoryEditorHtml(type) {
  const meta = S.DIRECTORY_META[type];
  const entries = S.directoryEntries(state, type);
  const rows = entries
    .map((entry) => {
      const usage = S.directoryUsageCount(state, type, entry.id);
      const usageLabel =
        type === "preserveType" || type === "preserveContainer"
          ? `${usage} ${plural(usage, "запас", "запаса", "запасов")}`
          : `${usage} ${plural(usage, "позиция", "позиции", "позиций")}`;
      const iconKey = entry.icon && ICONS[entry.icon] ? entry.icon : categoryIcon(entry, type === "storage" ? "raw" : type);
      return `<div class="dir-row">
        <button type="button" class="dir-preview" data-dir-style="${esc(entry.id)}" style="${categoryStyle(entry)}" aria-label="Иконка и цвет пункта «${esc(entry.name)}»">${icon(iconKey)}</button>
        <input class="dir-input" data-dir-input="${esc(entry.id)}" type="text" maxlength="80" value="${esc(entry.name)}" aria-label="Название пункта справочника" autocomplete="off">
        <span class="dir-usage">${usageLabel}</span>
        <button type="button" class="dir-delete icon-btn" data-dir-delete="${esc(entry.id)}" aria-label="Удалить пункт «${esc(entry.name)}»">${icon("trash")}</button>
      </div>`;
    })
    .join("");
  const usedHint =
    type === "preserveType"
      ? "запасы получат другой вид или «Без категории»"
      : type === "preserveContainer"
        ? "запасы получат другую тару или останутся без тары"
      : type === "storage"
        ? "место очистится и у позиций, и у запасов"
        : type === "ingredient"
          ? "вкус уберётся из продуктов"
          : "позиции перейдут в другую категорию или останутся без категории";
  return `<div class="dir-editor">
    <p class="dir-intro">${
      type === "storage"
        ? "Место выбирается в карточке позиции и отображается в списке запасов."
        : type === "ingredient"
          ? "Ингредиент выбирается в форме продукта; можно отметить несколько вкусов. Переименование сразу обновляет названия во всех карточках."
          : type === "preserveType"
            ? "Вид запаса выбирается в форме запаса. Переименование сразу обновляет название во всех карточках."
            : type === "preserveContainer"
              ? "Тара выбирается в форме запаса. Переименование сразу обновляет название во всех карточках."
              : "Категория выбирается в форме позиции. Переименование сразу обновляет название во всех карточках."
    } Нажмите на иконку слева, чтобы выбрать иконку и цвет.</p>
    <button class="btn btn-primary btn-block dir-add-button" type="button" data-dir-add-open>${icon("plus")}<span>Добавить</span></button>
    <div class="dir-list">${rows}</div>
    <p class="settings-list-note">${meta.subtitle} Удалить можно любой пункт, в том числе используемый: ${usedHint}.</p>
  </div>`;
}

function openDirectoryAdd(type) {
  const meta = S.DIRECTORY_META[type];
  if (!meta) return;
  const selected = {
    color: S.DIRECTORY_DEFAULT_COLOR,
    icon: S.defaultDirectoryEntryIcon(type)
  };
  const body = `<div class="style-editor" id="dir-add-editor">
    <div class="style-preview glass" id="dir-add-preview" style="${categoryStyle(selected)}">
      <span class="style-preview-icon" id="dir-add-preview-icon">${icon(selected.icon)}</span>
      <div><strong id="dir-add-preview-name">Новое название</strong><span>${esc(meta.singular)}</span></div>
    </div>
    <label class="field">
      <span class="field-label">Название</span>
      <input id="dir-new-name" type="text" maxlength="80" placeholder="${esc(meta.addPlaceholder)}" autocomplete="off">
    </label>
    <div class="field">
      <span class="field-label">Цвет</span>
      <div class="color-picker" role="group" aria-label="Цвет">
        ${S.COLOR_PALETTE.map(
          (color) => `<button type="button" class="color-swatch${color.toLowerCase() === selected.color.toLowerCase() ? " is-active" : ""}" data-add-color="${color}" style="background:${color}" aria-label="Цвет ${color}" title="${color}"></button>`
        ).join("")}
      </div>
    </div>
    <div class="field">
      <span class="field-label">Иконка</span>
      <div class="icon-picker" role="group" aria-label="Иконка">
        ${S.DIRECTORY_ICON_KEYS.map(
          (key) => `<button type="button" class="icon-choice${key === selected.icon ? " is-active" : ""}" data-add-icon="${key}" aria-label="${esc(ICON_LABELS[key] || key)}" title="${esc(ICON_LABELS[key] || key)}">${icon(key)}</button>`
        ).join("")}
      </div>
    </div>
    <p class="calc-note">Цвет по умолчанию — жёлтый, иконка — «${esc(ICON_LABELS[selected.icon] || selected.icon)}». Их можно изменить до сохранения.</p>
  </div>`;
  const footer = `<div class="form-error" id="dir-add-error"></div>
    <div class="form-actions">
      <button class="btn btn-secondary" type="button" id="dir-add-cancel">Назад</button>
      <button class="btn btn-primary" type="button" id="dir-add-save">Сохранить</button>
    </div>`;
  const sheet = openSheet({ title: "Добавить", subtitle: meta.title, body, footer });
  const nameInput = sheet.body.querySelector("#dir-new-name");
  const errorEl = sheet.footer.querySelector("#dir-add-error");
  const updatePreview = () => {
    const preview = sheet.body.querySelector("#dir-add-preview");
    const previewIcon = sheet.body.querySelector("#dir-add-preview-icon");
    const previewName = sheet.body.querySelector("#dir-add-preview-name");
    if (preview) preview.setAttribute("style", categoryStyle(selected));
    if (previewIcon) previewIcon.innerHTML = icon(selected.icon);
    if (previewName) previewName.textContent = nameInput.value.trim() || "Новое название";
  };
  nameInput.addEventListener("input", updatePreview);
  sheet.overlay.addEventListener("click", (event) => {
    const iconButton = event.target.closest("[data-add-icon]");
    if (iconButton) {
      selected.icon = iconButton.dataset.addIcon;
      sheet.body.querySelectorAll("[data-add-icon]").forEach((button) => button.classList.toggle("is-active", button === iconButton));
      updatePreview();
      return;
    }
    const colorButton = event.target.closest("[data-add-color]");
    if (colorButton) {
      selected.color = colorButton.dataset.addColor;
      sheet.body.querySelectorAll("[data-add-color]").forEach((button) => button.classList.toggle("is-active", button === colorButton));
      updatePreview();
      return;
    }
    if (event.target.closest("#dir-add-cancel")) {
      openDirectoryEditor(type);
      return;
    }
    if (event.target.closest("#dir-add-save")) {
      clearFormError(errorEl);
      try {
        const entry = S.addDirectoryEntry(state, type, nameInput.value, selected);
        S.saveState(state);
        requestPersistence();
        render();
        openDirectoryEditor(type);
        toast(`«${entry.name}» добавлено в справочник`, "check");
      } catch (error) {
        showFormError(errorEl, error.message || "Не удалось добавить пункт.");
      }
    }
  });
  focusSheetField(sheet, "#dir-new-name");
}

function openDirectoryEditor(type) {
  const meta = S.DIRECTORY_META[type];
  if (!meta) return;
  const sheet = openSheet({ title: meta.title, subtitle: "Заполнение и редактирование справочника", body: directoryEditorHtml(type) });
  sheet.body.addEventListener("change", (event) => {
    const input = event.target.closest("[data-dir-input]");
    if (!input) return;
    const id = input.dataset.dirInput;
    try {
      S.renameDirectoryEntry(state, type, id, input.value);
      S.saveState(state);
      render();
      sheet.body.innerHTML = directoryEditorHtml(type);
      toast("Название обновлено", "edit");
    } catch (error) {
      toast(error.message || "Не удалось переименовать пункт.", "error");
      const entry = S.findDirectoryEntry(state, type, id);
      input.value = entry?.name || "";
    }
  });
  sheet.body.addEventListener("click", (event) => {
    if (event.target.closest("[data-dir-add-open]")) {
      openDirectoryAdd(type);
      return;
    }
    const styleButton = event.target.closest("[data-dir-style]");
    if (styleButton) {
      openDirectoryStyleEditor(type, styleButton.dataset.dirStyle);
      return;
    }
    const button = event.target.closest("[data-dir-delete]");
    if (!button) return;
    try {
      const usage = S.directoryUsageCount(state, type, button.dataset.dirDelete);
      S.deleteDirectoryEntry(state, type, button.dataset.dirDelete);
      S.saveState(state);
      render();
      sheet.body.innerHTML = directoryEditorHtml(type);
      toast(usage > 0 ? "Пункт удалён; связанные позиции обновлены" : "Пункт удалён из справочника", "trash");
    } catch (error) {
      toast(error.message || "Не удалось удалить пункт.", "error");
    }
  });
}

function openDirectoryStyleEditor(type, id) {
  const entry = S.findDirectoryEntry(state, type, id);
  if (!entry) {
    toast("Пункт справочника не найден.", "error");
    return;
  }
  const initialIcon = entry.icon && ICONS[entry.icon] ? entry.icon : categoryIcon(entry, type === "storage" ? "raw" : type);
  const initialColor = entry.color || S.COLOR_PALETTE[0];
  const selected = { icon: initialIcon, color: initialColor };
  const body = `<div class="style-editor">
    <div class="style-preview glass" id="style-preview" style="${categoryStyle(selected)}">
      <span class="style-preview-icon" id="style-preview-icon">${icon(selected.icon)}</span>
      <div><strong>${esc(entry.name)}</strong><span>${esc(S.DIRECTORY_META[type].singular)}</span></div>
    </div>
    <div class="field">
      <span class="field-label">Цвет</span>
      <div class="color-picker" role="group" aria-label="Цвет">
        ${S.COLOR_PALETTE.map(
          (color) => `<button type="button" class="color-swatch${color.toLowerCase() === selected.color.toLowerCase() ? " is-active" : ""}" data-style-color="${color}" style="background:${color}" aria-label="Цвет ${color}" title="${color}"></button>`
        ).join("")}
      </div>
    </div>
    <div class="field">
      <span class="field-label">Иконка</span>
      <div class="icon-picker" role="group" aria-label="Иконка">
        ${S.DIRECTORY_ICON_KEYS.map(
          (key) => `<button type="button" class="icon-choice${key === selected.icon ? " is-active" : ""}" data-style-icon="${key}" aria-label="${esc(ICON_LABELS[key] || key)}" title="${esc(ICON_LABELS[key] || key)}">${icon(key)}</button>`
        ).join("")}
      </div>
    </div>
    <p class="calc-note">Иконка и цвет сразу появятся в списке запасов, в формах и на цветных диаграммах.</p>
  </div>`;
  const footer = `<div class="form-actions">
    <button class="btn btn-secondary" type="button" id="style-cancel">Назад</button>
    <button class="btn btn-primary" type="button" id="style-save">Сохранить</button>
  </div>`;
  const sheet = openSheet({ title: "Иконка и цвет", subtitle: entry.name, body, footer });
  const updatePreview = () => {
    const preview = sheet.body.querySelector("#style-preview");
    const previewIcon = sheet.body.querySelector("#style-preview-icon");
    if (preview) preview.setAttribute("style", categoryStyle(selected));
    if (previewIcon) previewIcon.innerHTML = icon(selected.icon);
  };
  sheet.overlay.addEventListener("click", (event) => {
    const iconButton = event.target.closest("[data-style-icon]");
    if (iconButton) {
      selected.icon = iconButton.dataset.styleIcon;
      sheet.body.querySelectorAll("[data-style-icon]").forEach((button) => button.classList.toggle("is-active", button === iconButton));
      updatePreview();
      return;
    }
    const colorButton = event.target.closest("[data-style-color]");
    if (colorButton) {
      selected.color = colorButton.dataset.styleColor;
      sheet.body.querySelectorAll("[data-style-color]").forEach((button) => button.classList.toggle("is-active", button === colorButton));
      updatePreview();
      return;
    }
    if (event.target.closest("#style-cancel")) {
      openDirectoryEditor(type);
      return;
    }
    if (event.target.closest("#style-save")) {
      try {
        S.updateDirectoryEntryStyle(state, type, id, selected);
        S.saveState(state);
        requestPersistence();
        render();
        openDirectoryEditor(type);
        toast("Иконка и цвет обновлены", "check");
      } catch (error) {
        toast(error.message || "Не удалось сохранить оформление.", "error");
      }
    }
  });
}

// ---------- Preserves (cellar) ----------

const PRESERVE_STATUS_LABELS = {
  expired: "Просрочено",
  soon: "Скоро истекает",
  ok: "В порядке",
  none: "Срок не указан"
};

const PRESERVE_SORTS = {
  default: {
    label: "по видам",
    title: "По видам",
    note: "Овощные, фруктовые, мясные, рыбные, грибные запасы и соки"
  },
  alpha: { label: "по алфавиту", title: "По алфавиту", note: "Названия от А до Я" },
  recent: { label: "по последнему", title: "По последнему", note: "Сначала недавно добавленные" },
  expiry: { label: "по сроку", title: "По сроку годности", note: "Сначала то, что портится раньше" }
};

function currentPreserveSort() {
  return Object.prototype.hasOwnProperty.call(PRESERVE_SORTS, ui.preserveSort) ? ui.preserveSort : "default";
}

function preserveTypeOf(entry) {
  return (
    S.findDirectoryEntry(state, "preserveType", entry.typeId) || {
      id: "",
      name: "Без категории",
      color: "#a58a95",
      icon: "archive"
    }
  );
}

function preserveLocationOf(entry) {
  return entry.locationId ? S.findDirectoryEntry(state, "storage", entry.locationId) : null;
}

function preserveContainerOf(entry) {
  return (
    (entry.container && S.findDirectoryEntry(state, "preserveContainer", entry.container)) || {
      id: "",
      name: "Без тары",
      color: "#78909c",
      icon: "archive"
    }
  );
}

function preserveStatusText(info) {
  if (info.status === "none") return "Срок не указан";
  if (info.status === "expired") return `Просрочено · ${-info.daysLeft} дн.`;
  if (info.status === "soon") {
    return info.daysLeft === 0 ? "Истекает сегодня" : `Скоро истекает · ${info.daysLeft} дн.`;
  }
  return `Годен до ${fmtDate(info.bestBefore)}`;
}

function preserveTypeOptions() {
  let html = `<option value="all">Все виды</option>`;
  for (const entry of S.directoryEntries(state, "preserveType")) {
    html += `<option value="${esc(entry.id)}"${ui.preserveTypeFilter === entry.id ? " selected" : ""}>${esc(entry.name)}</option>`;
  }
  return html;
}

function preserveLocationOptions() {
  let html = `<option value="all">Все места</option><option value="__none"${ui.preserveLocationFilter === "__none" ? " selected" : ""}>Без места</option>`;
  for (const entry of S.directoryEntries(state, "storage")) {
    html += `<option value="${esc(entry.id)}"${ui.preserveLocationFilter === entry.id ? " selected" : ""}>${esc(entry.name)}</option>`;
  }
  return html;
}

function filteredPreserves() {
  if (ui.preserveTypeFilter !== "all" && !S.findDirectoryEntry(state, "preserveType", ui.preserveTypeFilter)) {
    ui.preserveTypeFilter = "all";
  }
  if (
    ui.preserveLocationFilter !== "all" &&
    ui.preserveLocationFilter !== "__none" &&
    !S.findDirectoryEntry(state, "storage", ui.preserveLocationFilter)
  ) {
    ui.preserveLocationFilter = "all";
  }
  if (!["all", "ok", "soon", "expired", "none"].includes(ui.preserveStatusFilter)) ui.preserveStatusFilter = "all";
  if (!Object.prototype.hasOwnProperty.call(PRESERVE_SORTS, ui.preserveSort)) ui.preserveSort = "default";
  const query = ui.preserveSearch.trim().toLowerCase();
  const today = S.todayStr();
  const typeOrder = new Map(state.directories.preserveType.map((entry, index) => [entry.id, index]));
  const nameCompare = (a, b) =>
    a.name.localeCompare(b.name, "ru", { sensitivity: "base" }) ||
    (new Date(a.createdAt).getTime() || 0) - (new Date(b.createdAt).getTime() || 0);

  const matched = state.preserves.filter((entry) => {
    if (ui.preserveTypeFilter !== "all" && entry.typeId !== ui.preserveTypeFilter) return false;
    if (ui.preserveLocationFilter === "__none") {
      if (entry.locationId) return false;
    } else if (ui.preserveLocationFilter !== "all" && entry.locationId !== ui.preserveLocationFilter) return false;
    if (ui.preserveStatusFilter !== "all" && S.preserveExpiry(entry, today).status !== ui.preserveStatusFilter) return false;
    if (!query) return true;
    const type = preserveTypeOf(entry);
    const location = preserveLocationOf(entry);
    const text = [
      entry.name,
      type.name,
      location?.name || "",
      preserveContainerOf(entry).name,
      entry.notes || ""
    ]
      .join(" ")
      .toLowerCase();
    return text.includes(query);
  });
  const sort = currentPreserveSort();
  if (sort === "alpha") return matched.slice().sort(nameCompare);
  if (sort === "recent") {
    return matched.slice().sort(
      (a, b) =>
        (new Date(b.createdAt).getTime() || 0) - (new Date(a.createdAt).getTime() || 0) ||
        nameCompare(a, b)
    );
  }
  if (sort === "expiry") {
    return matched.slice().sort((a, b) => {
      const aDate = S.preserveExpiry(a, today).bestBefore || "9999-12-31";
      const bDate = S.preserveExpiry(b, today).bestBefore || "9999-12-31";
      return aDate.localeCompare(bDate) || nameCompare(a, b);
    });
  }
  return matched.slice().sort(
    (a, b) =>
      (typeOrder.get(a.typeId) ?? 999) - (typeOrder.get(b.typeId) ?? 999) ||
      nameCompare(a, b)
  );
}

function renderPreserveCard(entry) {
  const type = preserveTypeOf(entry);
  const location = preserveLocationOf(entry);
  const info = S.preserveExpiry(entry);
  const iconKey = type.icon && ICONS[type.icon] ? type.icon : "archive";
  const volume = entry.containerVolumeL ? entry.qty * entry.containerVolumeL : null;
  return `<div class="swipe-item" data-swipe-item data-id="${esc(entry.id)}">
    <div class="swipe-actions">
      <button type="button" class="swipe-btn is-out" data-action="preserve-quick-out" data-id="${esc(entry.id)}">${icon("minus")}<span>Списать</span></button>
      <button type="button" class="swipe-btn is-delete" data-action="delete-preserve" data-id="${esc(entry.id)}">${icon("trash")}<span>Удалить</span></button>
    </div>
    <div class="item-card glass preserve-card">
      <button type="button" class="item-card-main" data-action="open-preserve" data-id="${esc(entry.id)}">
        <span class="item-icon" style="${categoryStyle(type)}">${icon(iconKey)}</span>
        <span class="item-main">
          <span class="item-name">${esc(entry.name)}</span>
          <span class="item-meta"><span class="meta-kind">${esc(type.name)}</span>${location ? `<span class="meta-pin">${icon("pin")}<span>${esc(location.name)}</span></span>` : ""}</span>
          <span class="item-meta"><span>${esc(preserveContainerOf(entry).name)}${entry.containerVolumeL ? ` · ${fmtN(entry.containerVolumeL, 2)} л` : ""}</span>${entry.madeDate ? `<span>· ${fmtDate(entry.madeDate, false)}</span>` : ""}</span>
          <span class="preserve-expiry status-${info.status}">${esc(preserveStatusText(info))}</span>
          ${entry.notes ? `<span class="preserve-note">${esc(entry.notes)}</span>` : ""}
        </span>
        <span class="item-side">
          <span class="item-qty">${fmtQty(entry.qty)}<small>шт</small></span>
          ${volume !== null ? `<span class="item-cost">${fmtN(volume, 2)} л</span>` : ""}
        </span>
      </button>
      <button type="button" class="item-menu-btn" data-action="preserve-menu" data-id="${esc(entry.id)}" aria-label="Действия с запасом «${esc(entry.name)}»">${icon("more")}</button>
    </div>
  </div>`;
}

function renderPreserveList() {
  const items = filteredPreserves();
  if (!items.length) {
    return `<div class="empty glass">
      <span class="empty-icon">${icon("search")}</span>
      <h3>Ничего не найдено</h3>
      <p>Попробуйте изменить запрос, статус или сбросить фильтры.</p>
      <button class="btn btn-secondary" type="button" data-action="reset-preserve-filters">Сбросить фильтры</button>
    </div>`;
  }
  return `<div class="list-stack">${items.map(renderPreserveCard).join("")}</div>`;
}

function preserveStatusCounts(entries) {
  const counts = { all: entries.length, ok: 0, soon: 0, expired: 0, none: 0 };
  const today = S.todayStr();
  for (const entry of entries) {
    const status = S.preserveExpiry(entry, today).status;
    counts[status] += 1;
  }
  return counts;
}

function renderPreserveListSection() {
  const activeFilters =
    ui.preserveSearch.trim() !== "" ||
    ui.preserveTypeFilter !== "all" ||
    ui.preserveLocationFilter !== "all" ||
    ui.preserveStatusFilter !== "all";
  const counts = preserveStatusCounts(state.preserves);
  const statusChips = [
    ["all", "Все"],
    ["ok", "В порядке"],
    ["soon", "Скоро истекает"],
    ["expired", "Просрочено"],
    ["none", "Без срока"]
  ]
    .map(
      ([value, label]) =>
        `<button class="chip${ui.preserveStatusFilter === value ? " is-active" : ""}" type="button" data-action="filter-preserve-status" data-status="${value}">${esc(label)} <span class="count">${counts[value]}</span></button>`
    )
    .join("");
  return `<section class="inventory-list-section">
    <div class="search-box">
      <span class="search-icon">${icon("search")}</span>
      <input id="preserve-search" type="search" placeholder="Поиск: запас, вид, место" aria-label="Поиск по запасам" autocomplete="off" enterkeyhint="search" value="${esc(ui.preserveSearch)}">
    </div>
    <div class="filter-row">
      <select id="filter-preserve-type" aria-label="Фильтр по виду запаса">${preserveTypeOptions()}</select>
      <select id="filter-preserve-location" aria-label="Фильтр по месту хранения">${preserveLocationOptions()}</select>
      <button type="button" class="icon-btn filter-reset${activeFilters ? " is-active" : ""}" data-action="reset-preserve-filters" aria-label="Сбросить фильтры и поиск">${icon("close")}</button>
    </div>
    <div class="chips preserve-status-chips" aria-label="Статус срока">${statusChips}</div>
    <div class="sort-row">
      <button type="button" class="sort-button" data-action="open-preserve-sort">
        ${icon("sort")}<span>Сортировка: ${esc(PRESERVE_SORTS[currentPreserveSort()].label)}</span>${icon("chevronDown")}
      </button>
    </div>
    <div id="preserve-results">${renderPreserveList()}</div>
  </section>`;
}

function renderPreservesView() {
  const aggregate = S.preserveAggregate(state.preserves);
  const counts = preserveStatusCounts(state.preserves);
  const toolbar = `<div class="inv-toolbar">
    <div>
      <h2 class="page-title">Ассортимент</h2>
      <p class="section-sub">Овощные, фруктовые, мясные, рыбные и грибные запасы, соки и соленья. Свайп влево или «⋯» — списать или удалить.</p>
    </div>
    <div class="inv-toolbar-actions">
      <button type="button" class="btn btn-secondary btn-small" data-action="open-preserve-export">${icon("export")}<span>Экспорт</span></button>
      <button type="button" class="btn btn-primary btn-small section-add" data-action="add-preserve">${icon("plus")}<span>Добавить</span></button>
    </div>
  </div>`;
  const summary = `<div class="inv-summary glass">
    <div class="summary-item"><span>Позиции</span><strong>${fmtN(aggregate.positions, 0)}</strong><small>видов заготовок</small></div>
    <div class="summary-item"><span>Тара</span><strong>${fmtQty(aggregate.qty)} шт</strong><small>банки и бутылки</small></div>
    <div class="summary-item"><span>Объём</span><strong>${fmtVolume(aggregate.volumeL)}</strong><small>по объёму тары</small></div>
    <div class="summary-item"><span>Сроки</span><strong>${counts.expired + counts.soon}</strong><small>${counts.expired} просрочено · ${counts.soon} скоро</small></div>
  </div>`;
  if (!state.preserves.length) {
    return `<div class="page">${toolbar}${summary}
      <div class="empty glass">
        <span class="empty-icon">${icon("jar")}</span>
        <h3>В подвале пока пусто</h3>
        <p>Добавьте первый запас: овощи, фрукты, мясо, рыбу, грибы, сок или варенье. Укажите тару, объём и срок хранения.</p>
        <button class="btn btn-primary" type="button" data-action="add-preserve">${icon("plus")}<span>Добавить запас</span></button>
      </div>
    </div>`;
  }
  return `<div class="page">${toolbar}${summary}${renderPreserveListSection()}</div>`;
}

function renderPreserveScheduleView() {
  const today = S.todayStr();
  const entries = state.preserves.map((entry) => ({ entry, info: S.preserveExpiry(entry, today) }));
  if (!entries.length) {
    return `<div class="page">
      <section class="section">
        <div class="section-head"><div><h2>Сроки</h2><p class="section-sub">Здесь появятся запасы, у которых указаны дата заготовки и срок хранения.</p></div></div>
        <div class="empty glass">
          <span class="empty-icon">${icon("calendar")}</span>
          <h3>Сроков пока нет</h3>
          <p>Добавьте запас с датой заготовки и сроком хранения — «Амбар» подскажет, когда её лучше открыть.</p>
          <button class="btn btn-primary" type="button" data-action="add-preserve">${icon("plus")}<span>Добавить запас</span></button>
        </div>
      </section>
    </div>`;
  }
  const groups = ["expired", "soon", "ok", "none"];
  const sections = groups
    .map((status) => {
      const groupEntries = entries
        .filter(({ info }) => info.status === status)
        .sort((a, b) => {
          const aDate = a.info.bestBefore || "9999-12-31";
          const bDate = b.info.bestBefore || "9999-12-31";
          return aDate.localeCompare(bDate) || a.entry.name.localeCompare(b.entry.name, "ru", { sensitivity: "base" });
        });
      if (!groupEntries.length) return "";
      return `<div class="preserve-group status-${status}">
        <div class="preserve-group-head"><h3>${esc(PRESERVE_STATUS_LABELS[status])}</h3><span>${groupEntries.length}</span></div>
        <div class="list-stack">${groupEntries.map(({ entry }) => renderPreserveCard(entry)).join("")}</div>
      </div>`;
    })
    .join("");
  return `<div class="page">
    <section class="section">
      <div class="section-head"><div><h2>Сроки</h2><p class="section-sub">Группы по сроку годности: сначала то, что уже требует внимания.</p></div><button class="btn btn-primary btn-small section-add" type="button" data-action="add-preserve">${icon("plus")}<span>Добавить</span></button></div>
      ${sections}
    </section>
  </div>`;
}

function describePreserveOperation(operation) {
  const qty = `${fmtQty(operation.qty)} шт`;
  if (operation.type === "in") return `Принято ${qty}`;
  if (operation.type === "out") return `Списано ${qty}`;
  if (operation.type === "loss") return `Списано в потери ${qty}`;
  if (operation.type === "adjust") {
    return operation.delta >= 0
      ? `Прибавлено ${fmtQty(operation.delta)} шт`
      : `Убавлено ${fmtQty(Math.abs(operation.delta))} шт`;
  }
  if (operation.type === "transfer") {
    const from = operation.meta?.fromLocationId ? S.locationName(state, operation.meta.fromLocationId) : "";
    const to = operation.meta?.toLocationId ? S.locationName(state, operation.meta.toLocationId) : "";
    return `Перемещено: ${from || "Без места"} → ${to || "Без места"}`;
  }
  return "Движение запаса";
}

function renderPreserveJournalView() {
  const operations = state.preserveOperations.slice().sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
  const availableTypes = new Set(operations.map((operation) => operation.type));
  if (ui.preserveJournalFilter !== "all" && !availableTypes.has(ui.preserveJournalFilter)) ui.preserveJournalFilter = "all";
  const typeEntries = Object.entries(S.OPERATION_TYPES).filter(([type]) => availableTypes.has(type));
  let chips = `<button class="chip ${ui.preserveJournalFilter === "all" ? "is-active" : ""}" type="button" data-action="filter-preserve-journal" data-filter="all">Все <span class="count">${operations.length}</span></button>`;
  for (const [type, label] of typeEntries) {
    const count = operations.filter((operation) => operation.type === type).length;
    chips += `<button class="chip ${ui.preserveJournalFilter === type ? "is-active" : ""}" type="button" data-action="filter-preserve-journal" data-filter="${type}">${esc(label)} <span class="count">${count}</span></button>`;
  }
  const filtered = operations.filter((operation) => ui.preserveJournalFilter === "all" || operation.type === ui.preserveJournalFilter);
  if (!operations.length) {
    return `<div class="page">
      <section class="section">
        <div class="section-head"><div><h2>Журнал запасов</h2><p class="section-sub">Каждое движение — с датой, комментарием и остатком.</p></div></div>
        <div class="empty glass">
          <span class="empty-icon">${icon("journal")}</span>
          <h3>Журнал пока пуст</h3>
          <p>Приход, списание и перемещение запасов появятся здесь.</p>
          <button class="btn btn-primary" type="button" data-action="go-tab" data-tab="preserves">${icon("jar")}<span>К запасам</span></button>
        </div>
      </section>
    </div>`;
  }
  const groups = new Map();
  for (const operation of filtered) {
    const key = localDayKey(operation.at);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(operation);
  }
  const groupKeys = [...groups.keys()].sort((a, b) => b.localeCompare(a));
  const groupsHtml = groupKeys
    .map(
      (key) => `<div class="journal-day">
        <h3 class="day-title">${esc(formatDayTitle(key))}</h3>
        <div class="list-stack">
          ${groups
            .get(key)
            .map((operation) => {
              const label = S.OPERATION_TYPES[operation.type] || "Операция";
              const after =
                operation.after !== null && operation.after !== undefined
                  ? `<p class="journal-after">Остаток после операции: ${fmtQty(operation.after)} шт</p>`
                  : "";
              const undone = operation.meta?.undone === true;
              return `<article class="journal-card glass type-${esc(operation.type)}${undone ? " is-undone" : ""}">
                <span class="journal-icon">${icon(operationIcon(operation.type))}</span>
                <div class="journal-main">
                  <div class="journal-top"><strong>${esc(operation.preserveName)}</strong><span class="op-chip">${esc(label)}</span></div>
                  <p class="journal-desc">${esc(describePreserveOperation(operation))}</p>
                  ${operation.note ? `<p class="journal-note">${esc(operation.note)}</p>` : ""}
                  ${after}
                </div>
                <div class="journal-side">
                  <time>${esc(formatTime(operation.at))}</time>
                  ${undone
                    ? `<button class="journal-undo journal-redo" type="button" data-action="redo-preserve-operation" data-id="${esc(operation.id)}">${icon("redo")}<span>Вернуть</span></button>`
                    : `<button class="journal-undo" type="button" data-action="undo-preserve-operation" data-id="${esc(operation.id)}">${icon("undo")}<span>Отменить</span></button>`}
                </div>
              </article>`;
            })
            .join("")}
        </div>
      </div>`
    )
    .join("");
  const body = filtered.length
    ? groupsHtml
    : `<div class="empty glass"><span class="empty-icon">${icon("journal")}</span><h3>Нет операций этого типа</h3><p>Покажите все записи, чтобы увидеть остальные движения по запасам.</p><button class="btn btn-secondary" type="button" data-action="filter-preserve-journal" data-filter="all">Показать все</button></div>`;
  return `<div class="page">
    <section class="section">
      <div class="section-head"><div><h2>Журнал запасов</h2><p class="section-sub">Каждое движение — с датой, комментарием и остатком.</p></div></div>
      <div class="chips" aria-label="Типы операций">${chips}</div>
      ${body}
    </section>
  </div>`;
}

function resolvePreserveReportMetric() {
  return ui.preserveReportMetric === "volume" ? "volume" : "qty";
}

function preserveReportMetricValue(entry, metric) {
  if (metric === "volume") return entry.containerVolumeL ? entry.qty * entry.containerVolumeL : 0;
  return entry.qty;
}

function buildPreserveTypeSegments(metric, maxSegments = 8) {
  const groups = new Map();
  for (const entry of state.preserves) {
    const value = preserveReportMetricValue(entry, metric);
    if (!(value > 0)) continue;
    const type = preserveTypeOf(entry);
    const key = entry.typeId || "__none";
    if (!groups.has(key)) {
      groups.set(key, {
        key,
        label: type.name || "Без категории",
        color: type.color || "#78909c",
        icon: type.icon || "archive",
        value: 0
      });
    }
    groups.get(key).value += value;
  }
  let segments = [...groups.values()].sort((a, b) => b.value - a.value || a.label.localeCompare(b.label, "ru"));
  if (segments.length > maxSegments) {
    const rest = segments.slice(maxSegments - 1);
    const restValue = rest.reduce((sum, segment) => sum + segment.value, 0);
    segments = segments.slice(0, maxSegments - 1);
    segments.push({ key: "__other", label: "Прочие", color: "#78909c", icon: "archive", value: restValue });
  }
  return segments;
}

function buildPreserveLocationRows(metric) {
  const buckets = new Map();
  for (const entry of state.preserves) {
    const value = preserveReportMetricValue(entry, metric);
    if (!(value > 0)) continue;
    const key = entry.locationId || "__none";
    const location = preserveLocationOf(entry);
    if (!buckets.has(key)) {
      buckets.set(key, {
        key,
        label: location?.name || "Без места",
        color: location?.color || "#78909c",
        icon: location?.icon || "pin",
        value: 0,
        positions: 0
      });
    }
    const bucket = buckets.get(key);
    bucket.value += value;
    bucket.positions += 1;
  }
  return [...buckets.values()]
    .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label, "ru"))
    .map((row) => ({
      ...row,
      valueLabel: metric === "volume" ? fmtVolume(row.value) : `${fmtQty(row.value)} шт`,
      sub: `${row.positions} ${plural(row.positions, "позиция", "позиции", "позиций")}`
    }));
}

function buildPreserveContainerRows() {
  const groups = new Map();
  for (const entry of state.preserves) {
    const id = entry.container || "other";
    if (!groups.has(id)) {
      const container = preserveContainerOf(entry);
      groups.set(id, {
        key: id,
        label: container.name,
        color: container.color || "#78909c",
        icon: container.icon || "archive",
        value: 0,
        positions: 0
      });
    }
    const group = groups.get(id);
    group.value += entry.qty;
    group.positions += 1;
  }
  return [...groups.values()]
    .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label, "ru"))
    .map((row) => ({
      ...row,
      valueLabel: `${fmtQty(row.value)} шт`,
      sub: `${row.positions} ${plural(row.positions, "позиция", "позиции", "позиций")}`
    }));
}

function groupPreservesByType(entries) {
  const groups = new Map();
  for (const entry of entries) {
    const key = entry.typeId || "__none";
    if (!groups.has(key)) {
      const type = preserveTypeOf(entry);
      groups.set(key, {
        typeId: entry.typeId || "",
        name: type.name || "Без категории",
        color: type.color || "#78909c",
        icon: type.icon || "archive",
        entries: []
      });
    }
    groups.get(key).entries.push(entry);
  }
  return [...groups.values()]
    .map((group) => ({ ...group, agg: S.preserveAggregate(group.entries) }))
    .sort((a, b) => b.agg.volumeL - a.agg.volumeL || b.agg.qty - a.agg.qty || a.name.localeCompare(b.name, "ru"));
}

function renderPreserveReportBars(rows, action, dataKey) {
  const max = Math.max(...rows.map((row) => row.value), 0);
  return `<div class="bars-list">${rows
    .map((row) => {
      const width = max > 0 ? Math.max(4, (row.value / max) * 100) : 4;
      return `<button class="bar-row" type="button" data-action="${esc(action)}" data-${esc(dataKey)}="${esc(row.key)}">
        <span class="bar-head">
          <span class="bar-label">
            <span class="bar-dot" style="background:${row.color}"></span>
            ${row.icon ? `<span class="bar-icon" style="color:${row.color}">${icon(row.icon)}</span>` : ""}
            <span>${esc(row.label)}</span>
          </span>
          <strong>${esc(row.valueLabel)}</strong>
        </span>
        <span class="bar-track"><span class="bar-fill" style="width:${width.toFixed(1)}%;background:${row.color}"></span></span>
        ${row.sub ? `<span class="bar-sub">${esc(row.sub)}</span>` : ""}
      </button>`;
    })
    .join("")}</div>`;
}

function renderPreserveTypeBalanceCard(group) {
  const iconKey = group.icon && ICONS[group.icon] ? group.icon : "archive";
  const countLabel = `${group.entries.length} ${plural(group.entries.length, "позиция", "позиции", "позиций")}`;
  const inner = `<span class="cat-kpi-top">
      <span class="cat-kpi-cat"><span class="cat-icon" style="${categoryStyle({ color: group.color })}">${icon(iconKey)}</span><span class="cat-kind">Запасы</span></span>
      <span class="cat-count">${countLabel}</span>
    </span>
    <span class="cat-name">${esc(group.name)}</span>
    <span class="cat-value">${esc(fmtQty(group.agg.qty))} шт</span>
    ${group.agg.volumeL > 0.0001 ? `<span class="cat-sub">Объём: ${esc(fmtVolume(group.agg.volumeL))}</span>` : ""}`;
  if (!group.typeId) {
    return `<div class="cat-kpi glass" style="cursor:default">${inner}</div>`;
  }
  return `<button class="cat-kpi glass" type="button" data-action="preserve-report-type" data-type="${esc(group.typeId)}">${inner}</button>`;
}

function renderPreserveReportsView() {
  const entries = state.preserves;
  const aggregate = S.preserveAggregate(entries);
  const counts = preserveStatusCounts(entries);
  const metric = resolvePreserveReportMetric();
  const typeSegments = buildPreserveTypeSegments(metric);
  const typeTotal = typeSegments.reduce((sum, segment) => sum + segment.value, 0);
  const locationRows = buildPreserveLocationRows(metric);
  const containerRows = buildPreserveContainerRows();
  const typeGroups = groupPreservesByType(entries);

  const kpi = `<div class="kpi-grid">
    ${kpiCard({
      label: "Позиции",
      value: fmtN(entries.length, 0),
      sub: "запасов в подвале",
      iconName: "jar",
      tone: "rose"
    })}
    ${kpiCard({
      label: "Тара",
      value: fmtQty(aggregate.qty),
      unit: "шт",
      sub: "банки, бутылки и пакеты",
      iconName: "bottle",
      tone: "wine"
    })}
    ${kpiCard({
      label: "Объём",
      value: aggregate.volumeL > 0 ? fmtN(aggregate.volumeL, 2) : "0",
      unit: "л",
      sub: "по объёму тары",
      iconName: "droplet",
      tone: "ruby"
    })}
    ${kpiCard({
      label: "Требуют внимания",
      value: fmtN(counts.expired + counts.soon, 0),
      unit: "поз.",
      sub: `${counts.expired} просрочено · ${counts.soon} скоро`,
      iconName: "clock",
      tone: "blush"
    })}
  </div>`;

  const typesCard = `<section class="chart-card glass" aria-label="Запасы по видам">
    <div class="chart-head">
      <div><h3 class="chart-title">Запасы по видам</h3><p class="chart-sub">${metric === "volume" ? "Объём заготовок по видам" : "Количество тары по видам"}</p></div>
      <div class="metric-switch" role="group" aria-label="Показатель диаграммы запасов">
        <button type="button" class="${metric === "qty" ? "is-active" : ""}" data-action="preserve-report-metric" data-metric="qty">Штуки</button>
        <button type="button" class="${metric === "volume" ? "is-active" : ""}" data-action="preserve-report-metric" data-metric="volume">Объём</button>
      </div>
    </div>
    ${
      typeSegments.length > 0
        ? renderDonut(typeSegments, typeTotal, metric)
        : renderChartEmpty(
            metric === "volume"
              ? "Укажите объём тары у запасов, чтобы увидеть объём по видам."
              : "Добавьте запасы, чтобы увидеть распределение по видам."
          )
    }
    <p class="chart-note">${
      metric === "volume"
        ? "Объём = количество тары × объём одной тары. Запасы без объёма тары не учитываются."
        : "Количество банок, бутылок и пакетов. Переключатель меняет показатель на объём."
    }</p>
  </section>`;

  const locationsCard = `<section class="chart-card glass" aria-label="Где хранятся запасы">
    <div class="chart-head"><div><h3 class="chart-title">Где хранятся запасы</h3><p class="chart-sub">${metric === "volume" ? "Объём по местам хранения" : "Количество тары по местам хранения"}</p></div></div>
    ${
      locationRows.length > 0
        ? renderPreserveReportBars(locationRows, "preserve-report-location", "location")
        : renderChartEmpty("Добавьте запасы и укажите место хранения.")
    }
    <p class="chart-note">Нажмите на место хранения, чтобы открыть его запасы.</p>
  </section>`;

  const statusRows = [
    { key: "expired", label: "Просрочено", color: "#e53935", icon: "alert", value: counts.expired },
    { key: "soon", label: "Скоро истекает", color: "#fb8c00", icon: "clock", value: counts.soon },
    { key: "ok", label: "В порядке", color: "#43a047", icon: "check", value: counts.ok },
    { key: "none", label: "Без срока", color: "#78909c", icon: "calendar", value: counts.none }
  ].map((row) => ({ ...row, valueLabel: `${row.value} поз.` }));
  const statusCard = `<section class="chart-card glass" aria-label="Сроки годности">
    <div class="chart-head"><div><h3 class="chart-title">Сроки годности</h3><p class="chart-sub">Сколько видов запасов в каждой группе</p></div></div>
    ${
      entries.length > 0
        ? renderPreserveReportBars(statusRows, "preserve-report-status", "status")
        : renderChartEmpty("Добавьте запасы, чтобы увидеть распределение по срокам.")
    }
    <p class="chart-note">«Скоро истекает» — до конца срока осталось 30 дней или меньше. Нажмите на группу, чтобы открыть её.</p>
  </section>`;

  const containersCard = `<section class="chart-card glass" aria-label="Тара запасов">
    <div class="chart-head"><div><h3 class="chart-title">Тара</h3><p class="chart-sub">Банки, бутылки, пакеты и другое</p></div></div>
    ${
      containerRows.length > 0
        ? renderColoredBars(containerRows)
        : renderChartEmpty("Добавьте запасы, чтобы увидеть, какая тара используется.")
    }
    <p class="chart-note">Количество тары по видам. Объём каждой тары указывается в карточке запаса.</p>
  </section>`;

  const balances = `<section class="section">
    <div class="section-head"><div><h2>Остатки по видам</h2><p class="section-sub">Нажмите на карточку, чтобы открыть запасы этого вида.</p></div></div>
    ${
      typeGroups.length > 0
        ? `<div class="cat-grid">${typeGroups.map(renderPreserveTypeBalanceCard).join("")}</div>`
        : `<div class="empty glass"><span class="empty-icon">${icon("jar")}</span><h3>Запасов пока нет</h3><p>Добавьте первый запас в разделе «Запасы».</p></div>`
    }
  </section>`;

  return `<div class="page">
    <div class="section-head"><div><h2>Отчёты</h2><p class="section-sub">Структура запасов по видам, местам хранения, таре и срокам годности.</p></div></div>
    ${kpi}
    <div class="chart-grid">${typesCard}${locationsCard}${statusCard}${containersCard}</div>
    ${balances}
  </div>`;
}

function openPreserveFromReport({ type = "all", location = "all", status = "all" } = {}) {
  ui.preserveSearch = "";
  ui.preserveTypeFilter = type;
  ui.preserveLocationFilter = location;
  ui.preserveStatusFilter = status;
  closeSwipes();
  ui.tab = "preserves";
  render();
  window.scrollTo(0, 0);
}

function preserveRecipeTypeOf(recipe) {
  return (
    S.findDirectoryEntry(state, "preserveType", recipe.typeId) || {
      id: "",
      name: "Без вида",
      color: "#78909c",
      icon: "archive"
    }
  );
}

function preserveRecipeOutputLabel(recipe) {
  return recipe.outputQty ? `${fmtQty(recipe.outputQty)} ${recipe.outputUnit}` : "выход не указан";
}

function renderPreserveRecipesView() {
  const back = renderBackToMore("preserveMore");
  if (state.preserveRecipes.length === 0) {
    return `<div class="page">${back}
      <section class="section">
        <div class="section-head"><div><h2>Рецепты</h2><p class="section-sub">Рецепты солений, варенья, соков, тушёнки, рыбы и других домашних запасов.</p></div></div>
        <div class="empty glass">
          <span class="empty-icon">${icon("recipes")}</span>
          <h3>Рецептов пока нет</h3>
          <p>Запишите проверенный рецепт: ингредиенты, технологию и заметки. Он останется в приложении и будет доступен в режиме «Запасы».</p>
          <button class="btn btn-primary" type="button" data-action="add-preserve-recipe">${icon("plus")}<span>Новый рецепт</span></button>
        </div>
      </section>
    </div>`;
  }
  const cards = state.preserveRecipes
    .map((recipe) => {
      const type = preserveRecipeTypeOf(recipe);
      const output = preserveRecipeOutputLabel(recipe);
      const preview = recipe.ingredients.length
        ? recipe.ingredients.map((ingredient) => `${ingredient.name} ${fmtQty(ingredient.qty)} ${ingredient.unit}`).join(" · ")
        : "Ингредиенты не указаны";
      return `<button class="recipe-card glass" type="button" data-action="open-preserve-recipe" data-id="${esc(recipe.id)}">
        <span class="recipe-top"><span class="kind-chip"><span class="detail-tag-dot" style="background:${type.color}"></span>${esc(type.name)}</span><span class="recipe-output">${esc(output)}</span></span>
        <span class="recipe-name">${esc(recipe.name)}</span>
        <span class="recipe-ingredients">${esc(preview)}</span>
      </button>`;
    })
    .join("");
  return `<div class="page">${back}
    <section class="section">
      <div class="section-head"><div><h2>Рецепты</h2><p class="section-sub">Нажмите на рецепт, чтобы открыть состав и технологию.</p></div><button class="btn btn-primary btn-small section-add" type="button" data-action="add-preserve-recipe">${icon("plus")}<span>Новый</span></button></div>
      <div class="list-stack">${cards}</div>
    </section>
  </div>`;
}

function openPreserveRecipe(id) {
  const recipe = state.preserveRecipes.find((candidate) => candidate.id === id);
  if (!recipe) {
    toast("Рецепт не найден.", "error");
    return;
  }
  const type = preserveRecipeTypeOf(recipe);
  const output = preserveRecipeOutputLabel(recipe);
  const body = `<div class="detail-tags">
      <span class="detail-tag"><span class="detail-tag-dot" style="background:${type.color}"></span>${esc(type.name)}</span>
      <span class="detail-tag">${icon("jar")}<span>${esc(output)}</span></span>
    </div>
    <div class="detail-block">
      <h4>Ингредиенты</h4>
      <div class="ingredient-list">${ingredientRowsHtml(recipe, 1)}</div>
    </div>
    ${recipe.steps ? `<div class="detail-block"><h4>Технология</h4><p class="text-block">${esc(recipe.steps)}</p></div>` : ""}
    ${recipe.notes ? `<div class="detail-block"><h4>Заметки</h4><p class="text-block">${esc(recipe.notes)}</p></div>` : ""}
    <div class="sheet-actions">
      <button class="btn btn-secondary" type="button" data-action="edit-preserve-recipe" data-id="${esc(recipe.id)}">${icon("edit")}<span>Редактировать</span></button>
      <button class="btn btn-danger-ghost" type="button" data-action="delete-preserve-recipe" data-id="${esc(recipe.id)}">${icon("trash")}<span>Удалить</span></button>
    </div>`;
  openSheet({ title: recipe.name, subtitle: `${type.name} · ${output}`, body });
}

function openPreserveRecipeForm(existing = null) {
  const entries = S.directoryEntries(state, "preserveType");
  const base = existing || {
    name: "",
    typeId: entries[0]?.id || "",
    outputQty: null,
    outputUnit: "шт",
    ingredients: [],
    steps: "",
    notes: ""
  };
  const typeOptions =
    `<option value="">Без вида</option>` +
    entries
      .map((entry) => `<option value="${esc(entry.id)}"${entry.id === base.typeId ? " selected" : ""}>${esc(entry.name)}</option>`)
      .join("");
  const unitOptions = S.PRESERVE_RECIPE_UNITS.map(
    (unit) => `<option value="${esc(unit)}"${unit === base.outputUnit ? " selected" : ""}>${esc(unit)}</option>`
  ).join("");
  const body = `<form id="preserve-recipe-form" class="form" novalidate>
    <label class="field">
      <span class="field-label">Название</span>
      <input name="name" type="text" maxlength="120" placeholder="Например, Огурцы солёные" value="${esc(base.name)}" autocomplete="off">
    </label>
    <label class="field">
      <span class="field-label">Вид запаса</span>
      <select name="typeId">${typeOptions}</select>
    </label>
    <div class="field-row">
      ${numberField({ name: "outputQty", label: "Выход", value: base.outputQty ?? "", placeholder: "например, 5", min: "0" })}
      <label class="field">
        <span class="field-label">Единица выхода</span>
        <select name="outputUnit">${unitOptions}</select>
      </label>
    </div>
    <div class="field">
      <span class="field-label">Ингредиенты <span class="optional">на указанный выход</span></span>
      <div class="ingredients-editor" id="preserve-recipe-ingredients">${(base.ingredients.length ? base.ingredients : [{}]).map((ingredient) => ingredientEditorRow(ingredient)).join("")}</div>
      <button class="add-row-btn" type="button" id="preserve-recipe-add-ingredient">${icon("plus")}<span>Добавить ингредиент</span></button>
      <p class="field-hint">Можно указать состав и технологию, а затем повторять рецепт при заготовке.</p>
    </div>
    <label class="field">
      <span class="field-label">Технология <span class="optional">необязательно</span></span>
      <textarea name="steps" rows="4" maxlength="4000" placeholder="Шаги по порядку...">${esc(base.steps)}</textarea>
    </label>
    <label class="field">
      <span class="field-label">Заметки <span class="optional">необязательно</span></span>
      <textarea name="notes" rows="2" maxlength="1500" placeholder="Особенности, сроки хранения, наблюдения...">${esc(base.notes)}</textarea>
    </label>
  </form>`;
  const footer = `<div class="form-error" id="preserve-recipe-error"></div>
    <div class="form-actions">
      <button class="btn btn-secondary" type="button" data-close>Отмена</button>
      <button class="btn btn-primary" type="submit" form="preserve-recipe-form" id="preserve-recipe-save">${existing ? "Сохранить" : "Создать рецепт"}</button>
    </div>`;
  const sheet = openSheet({
    title: existing ? "Редактировать рецепт" : "Новый рецепт",
    subtitle: "Домашние заготовки",
    body,
    footer
  });
  const form = sheet.body.querySelector("#preserve-recipe-form");
  const errorEl = sheet.footer.querySelector("#preserve-recipe-error");
  const editor = form.querySelector("#preserve-recipe-ingredients");
  editor.addEventListener("click", (event) => {
    const removeButton = event.target.closest(".ingredient-remove");
    if (!removeButton) return;
    const row = removeButton.closest(".ingredient-edit-row");
    if (!row) return;
    if (editor.children.length > 1) row.remove();
    else {
      row.querySelectorAll("input").forEach((input) => {
        input.value = "";
      });
      row.querySelector("select").value = "г";
    }
  });
  form.querySelector("#preserve-recipe-add-ingredient").addEventListener("click", () => {
    editor.insertAdjacentHTML("beforeend", ingredientEditorRow());
    const rows = editor.querySelectorAll(".ingredient-edit-row");
    const lastRow = rows[rows.length - 1];
    lastRow?.querySelector('input[name="ingredientName"]')?.focus();
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFormError(errorEl);
    const data = new FormData(form);
    const ingredients = [...editor.querySelectorAll(".ingredient-edit-row")]
      .map((row) => ({
        name: row.querySelector('input[name="ingredientName"]')?.value || "",
        qty: row.querySelector('input[name="ingredientQty"]')?.value || "",
        unit: row.querySelector('select[name="ingredientUnit"]')?.value || "г"
      }))
      .filter((ingredient) => ingredient.name.trim());
    const input = {
      name: data.get("name"),
      typeId: data.get("typeId"),
      outputQty: data.get("outputQty"),
      outputUnit: data.get("outputUnit"),
      ingredients,
      steps: data.get("steps"),
      notes: data.get("notes")
    };
    try {
      if (existing) {
        S.updatePreserveRecipe(state, existing.id, input);
        closeModal();
        commit("Рецепт обновлён", "check");
      } else {
        S.createPreserveRecipe(state, input);
        closeModal();
        commit("Рецепт создан", "check");
      }
    } catch (error) {
      showFormError(errorEl, error.message || "Не удалось сохранить рецепт.");
    }
  });
  focusSheetField(sheet, 'input[name="name"]');
}

async function deletePreserveRecipeFlow(id) {
  const recipe = state.preserveRecipes.find((candidate) => candidate.id === id);
  if (!recipe) return;
  const ok = await confirmDialog({
    title: "Удалить рецепт?",
    text: `Рецепт «${recipe.name}» будет удалён. Запасы и журнал останутся на месте.`,
    confirmLabel: "Удалить",
    danger: true
  });
  if (!ok) return;
  try {
    S.deletePreserveRecipe(state, id);
    closeModal();
    commit("Рецепт удалён", "trash");
  } catch (error) {
    toast(error.message || "Не удалось удалить рецепт.", "error");
  }
}

function renderInstructionView() {
  const back = renderBackToMore(ui.workspace === "preserves" ? "preserveMore" : "more");
  return `<div class="page">${back}
    <section class="section">
      <div class="section-head"><div><h2>Инструкция</h2><p class="section-sub">Короткая памятка по работе с приложением.</p></div></div>
      <div class="instruction-list">
        <section class="chart-card glass instruction-card">
          <h3 class="chart-title">Два режима</h3>
          <p>В шапке под названием экрана расположен переключатель <strong>«Алкоголь | Запасы»</strong>. Режим «Алкоголь» — для напитков и сырья, «Запасы» — для домашних заготовок в подвале. Выбранный режим сохраняется после перезагрузки.</p>
        </section>
        <section class="chart-card glass instruction-card">
          <h3 class="chart-title">Режим «Алкоголь»</h3>
          <ol>
            <li><strong>Ассортимент</strong> — продукты и сырьё. Кнопка «Добавить» создаёт позицию; свайп влево или «⋯» открывает действия.</li>
            <li><strong>Продажа</strong> — «⋯» → «Продано». <strong>Списание</strong> — часть остатка или весь остаток.</li>
            <li><strong>Журнал</strong> хранит движения с отменой и возвратом. <strong>Отчёты</strong> показывают стоимость, продажи и диаграммы.</li>
            <li>В <strong>Прочем</strong> находятся справочники, калькуляторы, рецепты напитков, прайс-лист, инструкция и настройки.</li>
          </ol>
        </section>
        <section class="chart-card glass instruction-card">
          <h3 class="chart-title">Режим «Запасы»</h3>
          <ol>
            <li><strong>Ассортимент</strong> — список домашних запасов. Укажите название, вид, тару, объём тары, количество, дату заготовки и срок хранения.</li>
            <li><strong>Сроки</strong> группируют запасы по сроку годности. <strong>Журнал</strong> фиксирует приход, списание, потери, перемещение и правку количества.</li>
            <li><strong>Отчёты</strong> показывают структуру по видам, местам хранения, срокам и таре. Кнопка <strong>«Экспорт»</strong> сохраняет PNG, PDF или CSV.</li>
            <li>В <strong>Прочем</strong> находятся справочники видов запасов и тары, рецепты заготовок, инструкция и настройки.</li>
          </ol>
        </section>
        <section class="chart-card glass instruction-card">
          <h3 class="chart-title">Справочники и резервные копии</h3>
          <p>В разделе «Справочники» кнопка <strong>«Добавить»</strong> открывает форму: название, цвет (по умолчанию жёлтый) и иконка. Цвет выбирается выше иконок, кнопки «Назад» и «Сохранить» всегда видны. Любой пункт можно переименовать, перекрасить или удалить, даже если он используется.</p>
          <p>Резервная копия создаётся в <strong>Настройках</strong>: она сохраняет оба режима, справочники, рецепты, журналы и сроки. Перед сменой устройства или очисткой браузера экспортируйте копию.</p>
        </section>
        <section class="chart-card glass instruction-card">
          <h3 class="chart-title">Подробная PDF-инструкция</h3>
          <p>Пошаговые сценарии, скриншоты и шпаргалка — в PDF-инструкции версии 2.5.0 на 16 страниц. В одиночном файле ambar.html ссылка работает, если рядом находится папка docs.</p>
          <div class="instruction-links">
            <a class="btn btn-secondary btn-small" href="docs/ambar-instrukciya.pdf" target="_blank" rel="noopener">${icon("recipes")}<span>Открыть PDF-инструкцию</span></a>
          </div>
        </section>
      </div>
    </section>
  </div>`;
}

function renderPreserveMoreView() {
  const typeCount = state.directories.preserveType.length;
  const containerCount = state.directories.preserveContainer.length;
  const storageCount = state.directories.storage.length;
  return `<div class="page">
    <section class="section">
      <div class="section-head"><div><h2>Прочее</h2><p class="section-sub">Справочники и настройки для учёта запасов.</p></div></div>
      <div class="more-list">
        <button class="more-row glass" type="button" data-action="go-tab" data-tab="preserveDirectories">
          <span class="more-icon">${icon("archive")}</span>
          <span class="more-main"><strong class="more-title">Справочники</strong><small>Виды запасов, тара и места хранения</small></span>
          <span class="more-count">${typeCount + containerCount + storageCount}</span>
          <span class="more-chevron">${icon("chevron")}</span>
        </button>
        <button class="more-row glass" type="button" data-action="go-tab" data-tab="preserveRecipes">
          <span class="more-icon">${icon("recipes")}</span>
          <span class="more-main"><strong class="more-title">Рецепты</strong><small>Соленья, соки, тушёнка, рыба и другие заготовки</small></span>
          <span class="more-count">${state.preserveRecipes.length}</span>
          <span class="more-chevron">${icon("chevron")}</span>
        </button>
        <button class="more-row glass" type="button" data-action="go-tab" data-tab="instruction">
          <span class="more-icon">${icon("help")}</span>
          <span class="more-main"><strong class="more-title">Инструкция</strong><small>Как пользоваться приложением</small></span>
          <span class="more-chevron">${icon("chevron")}</span>
        </button>
        <button class="more-row glass" type="button" data-action="open-settings">
          <span class="more-icon">${icon("settings")}</span>
          <span class="more-main"><strong class="more-title">Настройки</strong><small>Оформление, резервные копии, установка и данные</small></span>
          <span class="more-chevron">${icon("chevron")}</span>
        </button>
      </div>
    </section>
  </div>`;
}

function renderPreserveDirectoriesView() {
  const rows = [
    {
      type: "preserveType",
      icon: "archive",
      title: "Виды запасов",
      note: "Овощные, фруктовые, мясные, рыбные, грибные и другие"
    },
    {
      type: "preserveContainer",
      icon: "jar",
      title: "Тара",
      note: "Банки, бутылки, пакеты, ящики и другие виды тары"
    },
    { type: "storage", icon: "pin", title: "Места хранения", note: "Общие места с алкогольным режимом — например, подвал" }
  ];
  return `<div class="page">${renderBackToMore("preserveMore")}
    <section class="section">
      <div class="section-head"><div><h2>Справочники</h2><p class="section-sub">Виды запасов, тара и места хранения. Внутри можно добавлять, переименовывать и удалять любые пункты, менять иконку и цвет.</p></div></div>
      <div class="settings directories-page">
        <div class="settings-actions">
          ${rows
            .map(
              (row) => `<button class="setting-row" type="button" data-action="open-directory" data-dir="${row.type}">
                <span class="setting-icon">${icon(row.icon)}</span>
                <span class="directory-row-main"><strong>${esc(row.title)}</strong><small>${esc(row.note)}</small></span>
                <span class="setting-meta">${state.directories[row.type].length}</span>
              </button>`
            )
            .join("")}
        </div>
        <p class="settings-list-note">Удалить можно любой пункт. Если удалить используемый вид запаса, позиции получат другой вид или «Без категории»; тара заменится на другую или останется без тары; при удалении места оно очистится и у запасов, и у алкоголя.</p>
      </div>
    </section>
  </div>`;
}

function preserveTypeOptionsFor(selectedId) {
  const entries = S.directoryEntries(state, "preserveType");
  if (!entries.length) return `<option value="">Без категории</option>`;
  return entries
    .map(
      (entry) =>
        `<option value="${esc(entry.id)}"${entry.id === selectedId ? " selected" : ""}>${esc(entry.name)}</option>`
    )
    .join("");
}

function openPreserveForm(existing = null, prefill = null) {
  const entries = S.directoryEntries(state, "preserveType");
  const containerEntries = S.directoryEntries(state, "preserveContainer");
  const preferredType = existing?.typeId || prefill?.typeId || "";
  const typeId = entries.some((entry) => entry.id === preferredType) ? preferredType : entries[0]?.id || "";
  const preferredContainer =
    [existing?.container, prefill?.container].find((id) => id && containerEntries.some((entry) => entry.id === id)) ||
    containerEntries.find((entry) => entry.id === "jar")?.id ||
    containerEntries[0]?.id ||
    "";
  const defaultLocation =
    existing?.locationId || prefill?.locationId || (S.findDirectoryEntry(state, "storage", "loc_cellar")?.id || "");
  const base = existing || {
    name: prefill?.name || "",
    typeId,
    container: preferredContainer,
    containerVolumeL: prefill?.containerVolumeL ?? null,
    qty: prefill?.qty ?? "",
    madeDate: prefill?.madeDate || S.todayStr(),
    shelfLifeMonths: prefill?.shelfLifeMonths ?? null,
    locationId: defaultLocation,
    notes: prefill?.notes || ""
  };
  const typeOptions = preserveTypeOptionsFor(existing ? base.typeId || "" : typeId);
  const containerOptions = containerEntries.length
    ? containerEntries
        .map(
          (entry) =>
            `<option value="${esc(entry.id)}"${entry.id === preferredContainer ? " selected" : ""}>${esc(entry.name)}</option>`
        )
        .join("")
    : `<option value="">Без тары</option>`;
  const body = `<form id="preserve-form" class="form" novalidate>
    <label class="field">
      <span class="field-label">Название</span>
      <input name="name" type="text" maxlength="120" placeholder="Например, Огурцы солёные" value="${esc(base.name || "")}" autocomplete="off" required>
    </label>
    <div class="field-row">
      <label class="field">
        <span class="field-label">Вид запаса</span>
        <select name="typeId">${typeOptions}</select>
      </label>
      <label class="field">
        <span class="field-label">Тара</span>
        <select name="container">${containerOptions}</select>
      </label>
    </div>
    <div class="field-row">
      ${numberField({ name: "containerVolumeL", label: "Объём тары", unit: "л", value: base.containerVolumeL ?? "", placeholder: "например, 1", min: "0" })}
      ${numberField({ name: "qty", label: "Количество", unit: "шт", value: base.qty ?? "", placeholder: "например, 5", min: "0" })}
    </div>
    <div class="field-row">
      <label class="field">
        <span class="field-label">Дата заготовки <span class="optional">необязательно</span></span>
        <input name="madeDate" type="date" value="${esc(base.madeDate || "")}">
      </label>
      ${numberField({ name: "shelfLifeMonths", label: "Срок хранения", unit: "мес.", value: base.shelfLifeMonths ?? "", placeholder: "например, 12", min: "0" })}
    </div>
    <label class="field">
      <span class="field-label">Место хранения</span>
      <select name="locationId">${locationOptionsFor(base.locationId || "")}</select>
    </label>
    <label class="field">
      <span class="field-label">Заметка <span class="optional">необязательно</span></span>
      <textarea name="notes" rows="3" maxlength="1500" placeholder="Рецепт, особенности, когда открывать...">${esc(base.notes || "")}</textarea>
    </label>
    <p class="calc-note">Срок годности посчитается по дате заготовки и сроку хранения. Если дату или срок не указывать, запас всё равно сохранится — просто без напоминания о сроке.</p>
    <div class="form-error" id="preserve-error"></div>
    <div class="form-actions">
      <button class="btn btn-secondary" type="button" data-close>Отмена</button>
      <button class="btn btn-primary" type="submit">${existing ? "Сохранить" : "Добавить запас"}</button>
    </div>
  </form>`;
  const sheet = openSheet({
    title: existing ? "Редактировать запас" : "Новый запас",
    subtitle: "Укажите тару, количество и срок хранения",
    body
  });
  const form = sheet.body.querySelector("#preserve-form");
  const errorEl = form.querySelector("#preserve-error");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFormError(errorEl);
    const data = new FormData(form);
    const input = {
      name: data.get("name"),
      typeId: data.get("typeId"),
      container: data.get("container"),
      containerVolumeL: data.get("containerVolumeL"),
      qty: data.get("qty"),
      madeDate: data.get("madeDate"),
      shelfLifeMonths: data.get("shelfLifeMonths"),
      locationId: data.get("locationId"),
      notes: data.get("notes")
    };
    try {
      if (existing) {
        S.updatePreserve(state, existing.id, input);
        closeModal();
        commit("Запас обновлён", "check");
      } else {
        S.createPreserve(state, input);
        closeModal();
        commit("Запас добавлен", "jar");
      }
    } catch (error) {
      showFormError(errorEl, error.message || "Не удалось сохранить запас.");
    }
  });
  focusSheetField(sheet, 'input[name="name"]');
}

function openPreserveDetail(id) {
  const entry = state.preserves.find((candidate) => candidate.id === id);
  if (!entry) {
    toast("Запас не найден — возможно, он уже удалён.", "error");
    return;
  }
  const type = preserveTypeOf(entry);
  const location = preserveLocationOf(entry);
  const info = S.preserveExpiry(entry);
  const volume = entry.containerVolumeL ? entry.qty * entry.containerVolumeL : null;
  const body = `<div class="detail-hero">
      <div class="detail-metric"><span class="detail-label">Количество</span><strong class="detail-value">${fmtQty(entry.qty)}<small>шт</small></strong></div>
      <div class="detail-metric"><span class="detail-label">Объём</span><strong class="detail-value">${volume !== null ? fmtN(volume, 2) : "—"}<small>л</small></strong></div>
    </div>
    <div class="detail-tags">
      <span class="detail-tag"><span class="detail-tag-dot" style="background:${type.color || "#a58a95"}"></span>${esc(type.name)}</span>
      <span class="detail-tag">${icon("pin")}<span>${location ? esc(location.name) : "Без места"}</span></span>
      <span class="detail-tag">${icon(preserveContainerOf(entry).icon || "archive")}<span>${esc(preserveContainerOf(entry).name)}${entry.containerVolumeL ? ` · ${fmtN(entry.containerVolumeL, 2)} л` : ""}</span></span>
      <span class="preserve-expiry status-${info.status}">${esc(preserveStatusText(info))}</span>
    </div>
    <div class="detail-block">
      <h4>Партия</h4>
      <div class="ingredient-list">
        <div class="ingredient-row"><span>Дата заготовки</span><strong>${entry.madeDate ? fmtDate(entry.madeDate) : "Не указана"}</strong></div>
        <div class="ingredient-row"><span>Срок хранения</span><strong>${entry.shelfLifeMonths ? `${entry.shelfLifeMonths} мес.` : "Не указан"}</strong></div>
        <div class="ingredient-row"><span>Годен до</span><strong>${info.bestBefore ? fmtDate(info.bestBefore) : "Не указан"}</strong></div>
        <div class="ingredient-row"><span>Место хранения</span><strong>${location ? esc(location.name) : "Без места"}</strong></div>
      </div>
    </div>
    ${entry.notes ? `<div class="detail-block"><h4>Заметки</h4><p class="text-block">${esc(entry.notes)}</p></div>` : ""}
    <div class="op-grid">
      <button class="op-btn" type="button" data-action="preserve-op" data-op="in" data-id="${esc(entry.id)}">${icon("arrowDown")}<span>Принять</span></button>
      <button class="op-btn" type="button" data-action="preserve-op" data-op="out" data-id="${esc(entry.id)}">${icon("arrowUp")}<span>Списать</span></button>
      <button class="op-btn" type="button" data-action="preserve-op" data-op="loss" data-id="${esc(entry.id)}">${icon("alert")}<span>Потери</span></button>
      <button class="op-btn" type="button" data-action="preserve-transfer" data-id="${esc(entry.id)}">${icon("transfer")}<span>Переместить</span></button>
    </div>
    <div class="detail-actions">
      <button class="btn btn-secondary" type="button" data-action="edit-preserve" data-id="${esc(entry.id)}">${icon("edit")}<span>Изменить</span></button>
      <button class="btn btn-danger-ghost" type="button" data-action="delete-preserve" data-id="${esc(entry.id)}">${icon("trash")}<span>Удалить</span></button>
    </div>`;
  openSheet({ title: entry.name, subtitle: `${type.name}${entry.container ? ` · ${preserveContainerOf(entry).name}` : ""}`, body });
}

function openPreserveMenu(id) {
  const entry = state.preserves.find((candidate) => candidate.id === id);
  if (!entry) {
    toast("Запас не найден.", "error");
    return;
  }
  const type = preserveTypeOf(entry);
  const info = S.preserveExpiry(entry);
  const body = `<div class="detail-hero">
      <div class="detail-metric"><span class="detail-label">Остаток</span><strong class="detail-value">${fmtQty(entry.qty)}<small>шт</small></strong></div>
      <div class="detail-metric"><span class="detail-label">Объём</span><strong class="detail-value">${entry.containerVolumeL ? fmtN(entry.qty * entry.containerVolumeL, 2) : "—"}<small>л</small></strong></div>
    </div>
    <div class="detail-tags"><span class="detail-tag"><span class="detail-tag-dot" style="background:${type.color || "#a58a95"}"></span>${esc(type.name)}</span><span class="preserve-expiry status-${info.status}">${esc(preserveStatusText(info))}</span></div>
    <div class="menu-list">
      <button class="menu-row" type="button" data-action="preserve-op" data-op="in" data-id="${esc(entry.id)}">
        <span class="menu-icon">${icon("plus")}</span>
        <span class="menu-main"><span class="menu-label">Принять запас</span><span class="menu-sub">Добавить банки или бутылки в запас</span></span>
        ${icon("chevron")}
      </button>
      <button class="menu-row" type="button" data-action="preserve-op" data-op="out" data-id="${esc(entry.id)}">
        <span class="menu-icon">${icon("minus")}</span>
        <span class="menu-main"><span class="menu-label">Списать</span><span class="menu-sub">Открыли, съели или подарили</span></span>
        ${icon("chevron")}
      </button>
      <button class="menu-row" type="button" data-action="preserve-op" data-op="loss" data-id="${esc(entry.id)}">
        <span class="menu-icon">${icon("alert")}</span>
        <span class="menu-main"><span class="menu-label">Потери</span><span class="menu-sub">Испортилось или разбилось</span></span>
        ${icon("chevron")}
      </button>
      <button class="menu-row" type="button" data-action="preserve-transfer" data-id="${esc(entry.id)}">
        <span class="menu-icon">${icon("transfer")}</span>
        <span class="menu-main"><span class="menu-label">Переместить</span><span class="menu-sub">В другое место хранения</span></span>
        ${icon("chevron")}
      </button>
      <button class="menu-row" type="button" data-action="edit-preserve" data-id="${esc(entry.id)}">
        <span class="menu-icon">${icon("edit")}</span>
        <span class="menu-main"><span class="menu-label">Изменить</span><span class="menu-sub">Название, вид, тара, срок и место</span></span>
        ${icon("chevron")}
      </button>
      <button class="menu-row is-danger" type="button" data-action="delete-preserve" data-id="${esc(entry.id)}">
        <span class="menu-icon">${icon("trash")}</span>
        <span class="menu-main"><span class="menu-label">Удалить запас</span><span class="menu-sub">Убрать позицию из списка</span></span>
        ${icon("chevron")}
      </button>
    </div>`;
  openSheet({ title: entry.name, subtitle: "Быстрые действия", body });
}

function openPreserveSort() {
  const current = currentPreserveSort();
  const body = `<div class="sort-options">
    ${Object.entries(PRESERVE_SORTS)
      .map(
        ([id, option]) => `<button type="button" class="sort-option${id === current ? " is-active" : ""}" data-action="set-preserve-sort" data-sort="${id}" aria-pressed="${id === current}">
          <span class="sort-radio" aria-hidden="true"></span>
          <span class="sort-option-text"><strong>${esc(option.title)}</strong><small>${esc(option.note)}</small></span>
        </button>`
      )
      .join("")}
  </div>
  <p class="export-sheet-footnote">Порядок применяется к списку с учётом поиска и фильтров.</p>`;
  openSheet({ title: "Сортировка запасов", subtitle: "Выберите порядок списка", body });
}

function openPreserveOperationModal(id, type) {
  const entry = state.preserves.find((candidate) => candidate.id === id);
  if (!entry) {
    toast("Запас не найден.", "error");
    return;
  }
  if (!["in", "out", "loss"].includes(type)) return;
  const configs = {
    in: {
      title: "Принять запас",
      subtitle: "Добавим количество к этой позиции.",
      label: "Сколько добавить",
      confirm: "Добавить",
      placeholder: "Новый запас, возврат, подарок...",
      toast: "Запас принят",
      icon: "plus"
    },
    out: {
      title: "Списать запас",
      subtitle: "Открыли банку, съели или подарили.",
      label: "Сколько списать",
      confirm: "Списать",
      placeholder: "Открыли к ужину, подарок...",
      toast: "Списание записано",
      icon: "minus"
    },
    loss: {
      title: "Списать в потери",
      subtitle: "Испортившееся, вздувшееся или разбитое.",
      label: "Сколько списать",
      confirm: "Списать в потери",
      placeholder: "Вздулась банка, разбилась...",
      toast: "Потери записаны",
      icon: "alert"
    }
  };
  const config = configs[type];
  const body = `<form id="preserve-operation-form" class="form" novalidate>
    <div class="op-banner"><span>Сейчас в наличии</span><strong>${fmtQty(entry.qty)} шт</strong></div>
    <label class="field">
      <span class="field-label">${config.label}, шт</span>
      <input name="amount" type="text" inputmode="decimal" enterkeyhint="done" placeholder="например, 1" autocomplete="off">
    </label>
    <label class="field">
      <span class="field-label">Комментарий <span class="optional">необязательно</span></span>
      <input name="note" type="text" maxlength="160" placeholder="${esc(config.placeholder)}" autocomplete="off">
    </label>
    <p class="calc-note">${type === "in" ? "Операция попадёт в журнал запасов." : "Остаток уменьшится сразу. Если списать всё, позиция исчезнет из списка, а операция останется в журнале."}</p>
    <div class="form-error" id="preserve-operation-error"></div>
    <div class="form-actions">
      <button class="btn btn-secondary" type="button" data-close>Отмена</button>
      <button class="btn btn-primary" type="submit">${config.confirm}</button>
    </div>
  </form>`;
  const sheet = openSheet({ title: `${config.title}: ${entry.name}`, subtitle: config.subtitle, body });
  const form = sheet.body.querySelector("#preserve-operation-form");
  const errorEl = form.querySelector("#preserve-operation-error");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFormError(errorEl);
    const data = new FormData(form);
    try {
      const result = S.applyPreserveOperation(state, entry.id, type, data.get("amount"), data.get("note"));
      closeModal();
      if (result.removed) commit("Запас списан полностью и убран из списка", "trash");
      else commit(config.toast, config.icon);
    } catch (error) {
      showFormError(errorEl, error.message || "Не удалось записать операцию.");
    }
  });
  focusSheetField(sheet, 'input[name="amount"]');
}

function openPreserveTransferModal(id) {
  const entry = state.preserves.find((candidate) => candidate.id === id);
  if (!entry) {
    toast("Запас не найден.", "error");
    return;
  }
  const currentLocation = preserveLocationOf(entry);
  const body = `<form id="preserve-transfer-form" class="form" novalidate>
    <div class="op-banner"><span>Сейчас</span><strong>${currentLocation ? esc(currentLocation.name) : "Без места"}</strong></div>
    <label class="field">
      <span class="field-label">Новое место хранения</span>
      <select name="locationId">${locationOptionsFor(entry.locationId || "")}</select>
    </label>
    <label class="field">
      <span class="field-label">Комментарий <span class="optional">необязательно</span></span>
      <input name="note" type="text" maxlength="160" placeholder="Например, переставили в подвал..." autocomplete="off">
    </label>
    <p class="calc-note">Количество банок не изменится. Перемещение сохранится в журнале запасов.</p>
    <div class="form-error" id="preserve-transfer-error"></div>
    <div class="form-actions">
      <button class="btn btn-secondary" type="button" data-close>Отмена</button>
      <button class="btn btn-primary" type="submit">Переместить</button>
    </div>
  </form>`;
  const sheet = openSheet({ title: `Переместить: ${entry.name}`, subtitle: "Новое место хранения", body });
  const form = sheet.body.querySelector("#preserve-transfer-form");
  const errorEl = form.querySelector("#preserve-transfer-error");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFormError(errorEl);
    const data = new FormData(form);
    try {
      S.transferPreserve(state, entry.id, { locationId: data.get("locationId"), note: data.get("note") });
      closeModal();
      commit("Запас перемещён", "transfer");
    } catch (error) {
      showFormError(errorEl, error.message || "Не удалось переместить запас.");
    }
  });
  focusSheetField(sheet, 'select[name="locationId"]');
}

async function deletePreserveFlow(id) {
  const entry = state.preserves.find((candidate) => candidate.id === id);
  if (!entry) return;
  const ok = await confirmDialog({
    title: "Удалить запас?",
    text: `Запас «${entry.name}» (${fmtQty(entry.qty)} шт) будет удалён из списка. История операций в журнале сохранится.`,
    confirmLabel: "Удалить",
    danger: true
  });
  if (!ok) return;
  try {
    S.deletePreserve(state, id);
    closeModal();
    commit("Запас удалён", "trash");
  } catch (error) {
    toast(error.message || "Не удалось удалить запас.", "error");
  }
}

function undoPreserveOperationFlow(operationId) {
  try {
    S.undoPreserveOperation(state, operationId);
    commit("Операция с запасами отменена — данные восстановлены", "undo");
  } catch (error) {
    toast(error.message || "Не удалось отменить операцию.", "error");
  }
}

function redoPreserveOperationFlow(operationId) {
  try {
    S.redoPreserveOperation(state, operationId);
    commit("Операция с запасами снова активна", "redo");
  } catch (error) {
    toast(error.message || "Не удалось вернуть операцию.", "error");
  }
}

// ---------- Settings and backup ----------

function openSettings() {
  const total =
    state.items.length +
    state.operations.length +
    (state.sales || []).length +
    state.recipes.length +
    state.aging.length +
    state.preserves.length +
    state.preserveOperations.length +
    state.preserveRecipes.length;
  const isEmpty = total === 0;
  const preserveMode = ui.workspace === "preserves";
  const activeOpsCount = preserveMode ? state.preserveOperations.length : state.operations.length;
  const dataStatsHtml = preserveMode
    ? `<div class="data-summary">
        <div class="data-stat"><strong>${state.preserves.length}</strong><span>${plural(state.preserves.length, "запас", "запаса", "запасов")}</span></div>
        <div class="data-stat"><strong>${state.preserveOperations.length}</strong><span>${plural(state.preserveOperations.length, "операция", "операции", "операций")}</span></div>
        <div class="data-stat"><strong>${state.directories.preserveType.length}</strong><span>${plural(state.directories.preserveType.length, "вид запаса", "вида запасов", "видов запасов")}</span></div>
        <div class="data-stat"><strong>${state.directories.storage.length}</strong><span>${plural(state.directories.storage.length, "место хранения", "места хранения", "мест хранения")}</span></div>
      </div>`
    : `<div class="data-summary">
        <div class="data-stat"><strong>${state.items.length}</strong><span>${plural(state.items.length, "позиция", "позиции", "позиций")}</span></div>
        <div class="data-stat"><strong>${state.operations.length}</strong><span>${plural(state.operations.length, "операция", "операции", "операций")}</span></div>
        <div class="data-stat"><strong>${state.recipes.length}</strong><span>${plural(state.recipes.length, "рецепт", "рецепта", "рецептов")}</span></div>
        <div class="data-stat"><strong>${state.aging.length}</strong><span>${plural(state.aging.length, "выдержка", "выдержки", "выдержек")}</span></div>
      </div>`;
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  const isDark = state.settings.theme === "dark";
  const body = `<div class="settings" id="settings-modal">
    <div class="settings-group">
      <h3>Оформление</h3>
      <div class="mode-switch" role="group" aria-label="Тема оформления">
        <button type="button" class="${!isDark ? "is-active" : ""}" data-action="set-theme" data-theme="light">${icon("sun")}<span>Светлая</span></button>
        <button type="button" class="${isDark ? "is-active" : ""}" data-action="set-theme" data-theme="dark">${icon("moon")}<span>Тёмная</span></button>
      </div>
    </div>
    <div class="settings-group">
      <h3>Данные</h3>
      ${dataStatsHtml}
      <div class="settings-actions">
        <button class="setting-row" type="button" data-action="export-backup"><span class="setting-icon">${icon("export")}</span><span>Экспорт резервной копии</span><span class="setting-meta">JSON</span></button>
        <button class="setting-row" type="button" data-action="import-backup"><span class="setting-icon">${icon("import")}</span><span>Импорт из файла</span><span class="setting-meta">JSON</span></button>
        <button class="setting-row" type="button" data-action="load-demo"><span class="setting-icon">${icon("sparkles")}</span><span>Заполнить примером</span><span class="setting-meta">демо</span></button>
        <button class="setting-row" type="button" data-action="clear-journal" ${activeOpsCount === 0 ? "disabled" : ""}><span class="setting-icon">${icon("journal")}</span><span>${preserveMode ? "Очистить журнал запасов" : "Очистить журнал"}</span><span class="setting-meta">${activeOpsCount}</span></button>
        <button class="setting-row is-danger" type="button" data-action="clear-all" ${isEmpty ? "disabled" : ""}><span class="setting-icon">${icon("trash")}</span><span>Очистить все данные</span><span class="setting-meta"></span></button>
      </div>
      <input type="file" id="import-file" accept=".json,application/json" class="hidden" aria-hidden="true" tabindex="-1">
      <p class="settings-list-note">Данные хранятся только на этом устройстве, в памяти браузера. Перед сменой телефона или очисткой Safari сделайте резервную копию.</p>
    </div>
    <div class="settings-group">
      <h3>Установка на iPhone</h3>
      <p>${standalone ? "Приложение открыто с экрана «Домой» и работает как отдельное приложение." : "Откройте этот адрес в Safari, нажмите «Поделиться» и выберите «На экран „Домой“». После первого запуска приложение работает офлайн."}</p>
    </div>
    <div class="settings-group">
      <h3>О приложении</h3>
      <div class="about-card"><strong>Амбар</strong> · версия ${esc(S.APP_VERSION)}<br>Разработчик: Андрей Кудрявцев.<br>Дневник запасов, справочников, рецептов, сроков выдержки и прайс-листа. Расчёты ориентировочные и не заменяют измерения. Приложение создано для личного домашнего учёта.</div>
    </div>
  </div>`;
  const sheet = openSheet({ title: "Настройки", subtitle: "Оформление, данные и установка", body });
  const fileInput = sheet.body.querySelector("#import-file");
  if (fileInput) {
    fileInput.addEventListener("change", () => {
      handleImportFile(fileInput);
    });
  }
}

function exportBackup() {
  const backup = S.makeBackup(state);
  downloadFile(`ambar-backup-${S.todayStr()}.json`, JSON.stringify(backup, null, 2), "application/json;charset=utf-8");
  toast("Резервная копия сохранена в файл.", "success", "download");
}

async function handleImportFile(input) {
  const file = input.files && input.files[0];
  if (!file) return;
  let imported;
  try {
    const text = await file.text();
    imported = S.parseBackup(text);
  } catch (error) {
    toast(error.message || "Не удалось прочитать файл.", "error");
    try {
      input.value = "";
    } catch (resetError) {
      // Input may be detached after a modal closed.
    }
    openSettings();
    return;
  }
  const hasCurrentData =
    state.items.length +
      state.operations.length +
      (state.sales || []).length +
      state.recipes.length +
      state.aging.length +
      state.preserves.length +
      state.preserveOperations.length +
      state.preserveRecipes.length >
    0;
  if (hasCurrentData) {
    const ok = await confirmDialog({
      title: "Заменить текущие данные?",
      text: `Текущие данные (${state.items.length} ${plural(state.items.length, "позиция", "позиции", "позиций")}, ${state.operations.length} ${plural(state.operations.length, "операция", "операции", "операций")}, ${state.recipes.length} ${plural(state.recipes.length, "рецепт", "рецепта", "рецептов")}, ${state.aging.length} ${plural(state.aging.length, "выдержка", "выдержки", "выдержек")}) будут заменены содержимым файла. Это действие нельзя отменить.`,
      confirmLabel: "Импортировать",
      danger: true
    });
    if (!ok) {
      try {
        input.value = "";
      } catch (resetError) {
        // Ignore detached input.
      }
      openSettings();
      return;
    }
  }
  state = imported;
  applyTheme(state.settings.theme);
  ui.workspace = state.settings.workspace === "preserves" ? "preserves" : "alcohol";
  ui.tab = ui.workspace === "preserves" ? "preserves" : "inventory";
  closeModal();
  commit(
    `Импортировано: ${state.items.length} ${plural(state.items.length, "позиция", "позиции", "позиций")}, ${state.preserves.length} ${plural(state.preserves.length, "запас", "запаса", "запасов")}, ${state.recipes.length} ${plural(state.recipes.length, "рецепт", "рецепта", "рецептов")}, ${state.aging.length} ${plural(state.aging.length, "выдержка", "выдержки", "выдержек")}`,
    "upload"
  );
}

async function loadDemoFlow() {
  const hasData =
    state.items.length +
      state.operations.length +
      (state.sales || []).length +
      state.recipes.length +
      state.aging.length +
      state.preserves.length +
      state.preserveOperations.length +
      state.preserveRecipes.length >
    0;
  if (hasData) {
    const ok = await confirmDialog({
      title: "Заменить данные примером?",
      text: "Текущие данные обоих режимов будут заменены демонстрационным набором. Это действие нельзя отменить.",
      confirmLabel: "Загрузить пример",
      danger: true
    });
    if (!ok) return;
  }
  const theme = state.settings.theme;
  const workspace = ui.workspace;
  state = S.createDemoState();
  state.settings.theme = theme;
  state.settings.workspace = workspace;
  closeModal();
  applyTheme(theme);
  commit("Загружены демо-данные — их можно очистить в настройках", "sparkles");
}

async function clearJournalFlow() {
  const preserveMode = ui.workspace === "preserves";
  const operations = preserveMode ? state.preserveOperations : state.operations;
  if (operations.length === 0) {
    toast(preserveMode ? "Журнал запасов уже пуст." : "Журнал уже пуст.", "success", "journal");
    return;
  }
  const ok = await confirmDialog({
    title: preserveMode ? "Очистить журнал запасов?" : "Очистить журнал?",
    text: preserveMode
      ? `Будут удалены все записи журнала запасов (${operations.length}). Запасы и справочники не изменятся.`
      : `Будут удалены все записи журнала (${operations.length}). Запасы, справочники, рецепты и выдержки не изменятся.`,
    confirmLabel: preserveMode ? "Очистить журнал запасов" : "Очистить журнал",
    danger: true
  });
  if (!ok) return;
  if (preserveMode) S.clearPreserveJournal(state);
  else S.clearJournal(state);
  closeModal();
  commit(preserveMode ? "Журнал запасов очищен" : "Журнал очищен", "check");
}

async function clearAllFlow() {
  const total =
    state.items.length +
    state.operations.length +
    (state.sales || []).length +
    state.recipes.length +
    state.aging.length +
    state.preserves.length +
    state.preserveOperations.length +
    state.preserveRecipes.length;
  if (total === 0) {
    toast("Данных пока нет.", "success", "check");
    return;
  }
  const ok = await confirmDialog({
    title: "Очистить все данные?",
    text: `Будут удалены алкогольные позиции (${state.items.length}), операции (${state.operations.length}), рецепты (${state.recipes.length}), выдержки (${state.aging.length}), запасы (${state.preserves.length}), их журнал (${state.preserveOperations.length}) и рецепты запасов (${state.preserveRecipes.length}). Справочники и оформление сохранятся. Сначала экспортируйте резервную копию, если она нужна.`,
    confirmLabel: "Удалить всё",
    danger: true
  });
  if (!ok) return;
  S.resetData(state);
  closeModal();
  commit("Все данные очищены", "check");
}

// ---------- Actions and events ----------

const actions = {
  "go-tab": (element) => switchTab(element.dataset.tab),
  "set-workspace": (element) => setWorkspace(element.dataset.workspace),
  "report-metric": (element) => {
    ui.reportMetric = element.dataset.metric === "volume" ? "volume" : "value";
    render();
  },
  "filter-kind": (element) => {
    ui.kindFilter = element.dataset.kind || "all";
    ui.categoryFilter = "all";
    render();
  },
  "reset-inventory-filters": () => {
    ui.kindFilter = "all";
    ui.categoryFilter = "all";
    ui.storageFilter = "all";
    ui.search = "";
    render();
  },
  "open-category": (element) => {
    ui.kindFilter = element.dataset.kind || "all";
    ui.categoryFilter = element.dataset.category || "all";
    ui.storageFilter = "all";
    ui.search = "";
    if (ui.tab === "inventory") render();
    else switchTab("inventory");
    window.scrollTo(0, 0);
  },
  "filter-storage": (element) => {
    ui.kindFilter = element.dataset.scope === "product" ? "product" : "all";
    ui.categoryFilter = "all";
    ui.storageFilter = element.dataset.storage || "all";
    ui.search = "";
    if (ui.tab === "inventory") render();
    else switchTab("inventory");
    window.scrollTo(0, 0);
  },
  "filter-journal": (element) => {
    ui.journalFilter = element.dataset.filter || "all";
    render();
  },
  "reset-journal-filter": () => {
    ui.journalFilter = "all";
    render();
  },
  "filter-preserve-status": (element) => {
    ui.preserveStatusFilter = element.dataset.status || "all";
    render();
  },
  "filter-preserve-journal": (element) => {
    ui.preserveJournalFilter = element.dataset.filter || "all";
    render();
  },
  "reset-preserve-filters": () => {
    ui.preserveSearch = "";
    ui.preserveTypeFilter = "all";
    ui.preserveLocationFilter = "all";
    ui.preserveStatusFilter = "all";
    render();
  },
  "add-item": () => openItemForm(),
  "open-item": (element) => openItemDetail(element.dataset.id),
  "item-menu": (element) => openItemMenu(element.dataset.id),
  "quick-out": (element) => openOperationModal(element.dataset.id, "out"),
  "edit-item": (element) => {
    const item = state.items.find((candidate) => candidate.id === element.dataset.id);
    if (item) openItemForm(item);
  },
  "delete-item": (element) => deleteItemFlow(element.dataset.id),
  "item-op": (element) => openOperationModal(element.dataset.id, element.dataset.op),
  "process-item": (element) => openProcessModal(element.dataset.id),
  "sale-item": (element) => openSaleModal(element.dataset.id),
  "undo-operation": (element) => undoOperationFlow(element.dataset.id),
  "redo-operation": (element) => redoOperationFlow(element.dataset.id),
  "transfer-item": (element) => openTransferModal(element.dataset.id),
  "open-calc": (element) => openCalculator(element.dataset.calc),
  "open-recipe": (element) => openRecipe(element.dataset.id),
  "add-recipe": () => openRecipeForm(),
  "edit-recipe": (element) => {
    const recipe = state.recipes.find((candidate) => candidate.id === element.dataset.id);
    if (recipe) openRecipeForm(recipe);
  },
  "delete-recipe": (element) => deleteRecipeFlow(element.dataset.id),
  "recipe-to-aging": (element) => {
    const recipe = state.recipes.find((candidate) => candidate.id === element.dataset.id);
    if (!recipe) return;
    const vessel = recipe.kind === "wine" ? "demijohn" : recipe.kind === "infusion" ? "jar" : "barrel";
    openAgingForm(null, { name: recipe.name, vessel, notes: `По рецепту «${recipe.name}»` });
  },
  "open-aging": (element) => openAgingDetail(element.dataset.id),
  "add-aging": () => openAgingForm(),
  "edit-aging": (element) => {
    const entry = state.aging.find((candidate) => candidate.id === element.dataset.id);
    if (entry) openAgingForm(entry);
  },
  "delete-aging": (element) => deleteAgingFlow(element.dataset.id),
  "aging-ics": (element) => exportAgingIcs(element.dataset.id),
  "add-preserve": () => openPreserveForm(),
  "add-preserve-recipe": () => openPreserveRecipeForm(),
  "open-preserve-recipe": (element) => openPreserveRecipe(element.dataset.id),
  "edit-preserve-recipe": (element) => {
    const recipe = state.preserveRecipes.find((candidate) => candidate.id === element.dataset.id);
    if (recipe) openPreserveRecipeForm(recipe);
  },
  "delete-preserve-recipe": (element) => deletePreserveRecipeFlow(element.dataset.id),
  "preserve-report-metric": (element) => {
    ui.preserveReportMetric = element.dataset.metric === "volume" ? "volume" : "qty";
    render();
  },
  "preserve-report-status": (element) => openPreserveFromReport({ status: element.dataset.status || "all" }),
  "preserve-report-type": (element) => openPreserveFromReport({ type: element.dataset.type || "all" }),
  "preserve-report-location": (element) => openPreserveFromReport({ location: element.dataset.location || "all" }),
  "open-preserve": (element) => openPreserveDetail(element.dataset.id),
  "preserve-menu": (element) => openPreserveMenu(element.dataset.id),
  "preserve-op": (element) => openPreserveOperationModal(element.dataset.id, element.dataset.op),
  "preserve-quick-out": (element) => openPreserveOperationModal(element.dataset.id, "out"),
  "preserve-transfer": (element) => openPreserveTransferModal(element.dataset.id),
  "edit-preserve": (element) => {
    const entry = state.preserves.find((candidate) => candidate.id === element.dataset.id);
    if (entry) openPreserveForm(entry);
  },
  "delete-preserve": (element) => deletePreserveFlow(element.dataset.id),
  "open-preserve-sort": () => openPreserveSort(),
  "set-preserve-sort": (element) => {
    const sort = element.dataset.sort;
    if (!Object.prototype.hasOwnProperty.call(PRESERVE_SORTS, sort)) return;
    ui.preserveSort = sort;
    if (activeModal) closeModal();
    render();
  },
  "undo-preserve-operation": (element) => undoPreserveOperationFlow(element.dataset.id),
  "redo-preserve-operation": (element) => redoPreserveOperationFlow(element.dataset.id),
  "open-settings": () => openSettings(),
  "open-directories": () => switchTab("directories"),
  "open-directory": (element) => openDirectoryEditor(element.dataset.dir),
  "open-inventory-export": () => openInventoryExport(),
  "open-preserve-export": () => openPreserveExport(),
  "open-inventory-sort": () => openInventorySort(),
  "set-inventory-sort": (element) => {
    const sort = element.dataset.sort;
    if (!Object.prototype.hasOwnProperty.call(INVENTORY_SORTS, sort)) return;
    ui.inventorySort = sort;
    if (activeModal) closeModal();
    render();
  },
  "export-inventory-png": () => {
    if (activeModal) closeModal();
    exportInventoryPng();
  },
  "export-inventory-pdf": () => {
    if (activeModal) closeModal();
    exportInventoryPdf();
  },
  "export-inventory-csv": () => {
    if (activeModal) closeModal();
    exportInventoryCsv();
  },
  "export-preserve-png": () => {
    if (activeModal) closeModal();
    exportPreservesPng();
  },
  "export-preserve-pdf": () => {
    if (activeModal) closeModal();
    exportPreservesPdf();
  },
  "export-preserve-csv": () => {
    if (activeModal) closeModal();
    exportPreservesCsv();
  },
  "export-prices-png": () => exportPricesPng(),
  "export-prices-pdf": () => exportPricesPdf(),
  "export-prices-csv": () => exportPricesCsv(),
  "export-backup": () => exportBackup(),
  "import-backup": () => {
    const fileInput = activeModal?.body.querySelector("#import-file");
    if (fileInput) fileInput.click();
  },
  "load-demo": () => loadDemoFlow(),
  "clear-journal": () => clearJournalFlow(),
  "clear-all": () => clearAllFlow(),
  "set-theme": (element) => setTheme(element.dataset.theme)
};

function handleAction(action, element, event) {
  const handler = actions[action];
  if (!handler) return;
  if (event && typeof event.preventDefault === "function") event.preventDefault();
  handler(element, event);
}

function wireEvents() {
  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    if (Date.now() < suppressClickUntil && target.closest(".swipe-item") && !target.closest(".swipe-actions")) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    const openRow = target.closest(".swipe-item.is-open");
    if (openRow && target.closest(".item-card")) {
      event.preventDefault();
      event.stopPropagation();
      closeSwipes();
      return;
    }
    const closeTrigger = target.closest("[data-close]");
    if (closeTrigger) {
      event.preventDefault();
      closeSwipes();
      closeModal();
      return;
    }
    const actionTrigger = target.closest("[data-action]");
    if (actionTrigger) {
      closeSwipes();
      handleAction(actionTrigger.dataset.action, actionTrigger, event);
    } else if (!target.closest(".swipe-item")) {
      closeSwipes();
    }
  });

  const view = document.getElementById("view");
  view.addEventListener("input", (event) => {
    const target = event.target;
    if (target && target.id === "inventory-search") {
      ui.search = target.value;
      const results = document.getElementById("inventory-results");
      if (results) results.innerHTML = renderInventoryList();
    } else if (target && target.id === "preserve-search") {
      ui.preserveSearch = target.value;
      const results = document.getElementById("preserve-results");
      if (results) results.innerHTML = renderPreserveList();
    }
  });
  view.addEventListener("change", (event) => {
    const target = event.target;
    if (!target) return;
    if (target.id === "filter-category") {
      ui.categoryFilter = target.value || "all";
      render();
    } else if (target.id === "filter-storage") {
      ui.storageFilter = target.value || "all";
      render();
    } else if (target.id === "filter-preserve-type") {
      ui.preserveTypeFilter = target.value || "all";
      render();
    } else if (target.id === "filter-preserve-location") {
      ui.preserveLocationFilter = target.value || "all";
      render();
    }
  });
  view.addEventListener("pointerdown", onSwipePointerDown, { passive: true });
  view.addEventListener("pointermove", onSwipePointerMove, { passive: false });
  window.addEventListener("pointerup", onSwipePointerEnd);
  window.addEventListener("pointercancel", onSwipePointerEnd);

  const tabbar = document.getElementById("tabbar");
  tabbar.addEventListener("click", (event) => {
    const tab = event.target instanceof Element ? event.target.closest("[data-tab]") : null;
    if (tab) switchTab(tab.dataset.tab);
  });

  const themeToggle = document.getElementById("theme-toggle");
  themeToggle.addEventListener("click", () => {
    setTheme(state.settings.theme === "dark" ? "light" : "dark");
  });

  const settingsButton = document.getElementById("settings-btn");
  settingsButton.addEventListener("click", openSettings);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (activeModal) {
        event.preventDefault();
        closeModal();
      } else {
        closeSwipes();
      }
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && !activeModal) render();
  });

  window.addEventListener("online", () => {
    toast("Соединение восстановлено. Данные по-прежнему на устройстве.", "success", "check");
  });

  window.addEventListener("offline", () => {
    toast("Нет сети. «Амбар» продолжает работать с сохранёнными данными.", "success", "archive");
  });
}

function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  if (document.documentElement.dataset.singleFile === "true") return;
  const secure = location.protocol === "https:" || ["localhost", "127.0.0.1"].includes(location.hostname);
  if (!secure) return;
  const register = () => {
    navigator.serviceWorker.register("./sw.js").catch((error) => {
      console.warn("Не удалось зарегистрировать service worker:", error);
    });
  };
  if (document.readyState === "complete") register();
  else window.addEventListener("load", register, { once: true });
}

function init() {
  applyTheme(state.settings.theme === "dark" ? "dark" : "light");
  document.querySelectorAll("#tabbar [data-icon]").forEach((element) => {
    element.innerHTML = icon(element.dataset.icon);
  });
  document.getElementById("settings-btn").innerHTML = icon("settings");
  wireEvents();
  render();
  registerServiceWorker();
}

init();

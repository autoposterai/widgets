// Server-renderable iframe page (https://embed.autoposter.ai/{widgetId}) built from the widget JSON.
// Captions are in the HTML so crawlers can read them without JS.
import { renderHtml, CSS, API, ASSETS, esc, normalize } from "./render.js";

/* global __RUNTIME__ */
const RUNTIME = typeof __RUNTIME__ === "string" ? __RUNTIME__ : "";

export function renderPage(data, { api = API, assets = ASSETS } = {}) {
  const d = normalize(data);
  return `<!DOCTYPE html><html lang="${d.language}" data-api="${esc(api)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Auto Poster AI widget</title><style>html,body{margin:0;background:transparent}${CSS}</style></head><body>${renderHtml(data, { assets })}<script>${RUNTIME.replace(/<\//g, "<\\/")}</script></body></html>`;
}

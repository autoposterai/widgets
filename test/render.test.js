import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { renderHtml, normalize, safeUrl } from "../src/render.js";
import { renderPage } from "../src/iframe.js";
import { send } from "../src/behave.js";

const fx = (id) =>
  JSON.parse(readFileSync(new URL(`../demo/fixtures/${id}.json`, import.meta.url), "utf8").replaceAll("{{origin}}", "https://cdn.autoposter.ai"));
const count = (html, s) => html.split(s).length - 1;

test("every fixture renders its layout", () => {
  for (const f of readdirSync(new URL("../demo/fixtures/", import.meta.url))) {
    const d = fx(f.replace(".json", ""));
    const html = renderHtml(d);
    assert.match(html, new RegExp(`class="apai t-${d.theme} l-${d.type === "chat" ? "chat" : d.layout.kind} s-[a-z]+"`), f);
  }
});

test("grid and masonry show columns × rows posts; slider and carousel show all", () => {
  assert.equal(count(renderHtml(fx("wgt_demo_grid")), 'class="post"'), 8);
  assert.equal(count(renderHtml(fx("wgt_demo_masonry")), 'class="post"'), 12);
  assert.equal(count(renderHtml(fx("wgt_demo_slider")), 'class="post"'), 14);
  assert.equal(count(renderHtml(fx("wgt_demo_carousel")), 'class="nav '), 2);
});

test("each post links out, shows its platform icon and uses srcset", () => {
  const html = renderHtml(fx("wgt_demo_grid"));
  assert.match(html, /<a class="post" href="https:\/\/www\.instagram\.com\/p\/demo101" target="_blank" rel="noopener"/);
  assert.match(html, /<span class="pi" title="Instagram"><svg/);
  assert.match(html, /srcset="https:\/\/cdn\.autoposter\.ai\/media\/p1-320\.webp 320w, https:\/\/cdn\.autoposter\.ai\/media\/p1-640\.webp 640w"/);
  assert.match(html, /loading="lazy"/);
});

test("untrusted strings are escaped and unsafe URLs dropped", () => {
  const html = renderHtml({
    id: '"><script>',
    posts: [{ platform: "x", url: "javascript:alert(1)", media: "data:image/png;base64,AA", caption: "<img onerror=alert(1)>", srcset: "javascript:x 1w" }],
  });
  assert.doesNotMatch(html, /<script|<img onerror|javascript:|data:image/);
  assert.match(html, /&lt;img onerror=alert\(1\)&gt;/);
  assert.match(html, /<div class="post"/); // no link without a safe URL
  assert.equal(safeUrl("https://a.b/c"), "https://a.b/c");
  assert.equal(safeUrl("ftp://a.b"), "");
});

test("layout values are clamped and defaulted", () => {
  const d = normalize({ layout: { kind: "weird", columns: 99, rows: -1, gap: "x" } });
  assert.deepEqual(d.layout, { kind: "grid", columns: 8, rows: 1, gap: 8 });
});

test("chat widget renders click-to-chat links and a closed menu", () => {
  const html = renderHtml(fx("wgt_demo_chat"));
  assert.match(html, /<div class="menu" hidden>/);
  assert.match(html, /href="https:\/\/wa\.me\/15555550123"/);
  assert.match(html, /href="https:\/\/ig\.me\/m\/autoposterai"/);
  assert.match(html, /href="https:\/\/m\.me\/autoposterai"/);
  assert.match(html, /aria-expanded="false"/);
});

test("chat widget: Telegram, unknown channels dropped, one channel without badge is a direct link", () => {
  const base = { id: "w", type: "chat", badge: false };
  const many = renderHtml({ ...base, chat: { channels: [{ platform: "telegram", url: "https://t.me/autoposterai" }, { platform: "fax", url: "https://x.example" }, { platform: "whatsapp", url: "javascript:alert(1)" }] } });
  assert.match(many, /href="https:\/\/t\.me\/autoposterai"/);
  assert.doesNotMatch(many, /x\.example|javascript:/);
  const one = renderHtml({ ...base, chat: { position: "left", channels: [{ platform: "whatsapp", url: "https://wa.me/15555550123?text=Hi" }] } });
  assert.match(one, /<div class="chat left"><a class="fab one" href="https:\/\/wa\.me\/15555550123\?text=Hi"/);
  assert.doesNotMatch(one, /class="menu"/);
  // With the badge on, the menu stays so the badge has a place.
  assert.match(renderHtml({ ...base, badge: true, chat: { channels: [{ platform: "whatsapp", url: "https://wa.me/1" }] } }), /class="menu" hidden/);
});

test("iframe page is a full server-rendered document with readable captions", () => {
  const html = renderPage(fx("wgt_demo_grid"), { api: "https://api.example" });
  assert.match(html, /^<!DOCTYPE html><html lang="en" data-api="https:\/\/api\.example">/);
  assert.match(html, /<style>/);
  assert.match(html, /Behind the scenes of our latest shoot/);
  assert.match(html, /Powered by Auto Poster AI/);
});

test("events go to the beacon endpoint as text/plain JSON, with the host domain", () => {
  const calls = [];
  const g = globalThis;
  const saved = { navigator: g.navigator, location: g.location, window: g.window };
  Object.defineProperty(g, "navigator", { value: { sendBeacon: (u, b) => calls.push([u, JSON.parse(b)]) }, configurable: true });
  g.location = { hostname: "shop.example.com" };
  g.window = g;
  try {
    send("https://api.autoposter.ai", "wgt_8Kx2Lm", "post_click", { platform: "tiktok" });
    send("https://api.autoposter.ai", "wgt_8Kx2Lm", "view");
  } finally {
    Object.defineProperty(g, "navigator", { value: saved.navigator, configurable: true });
    g.location = saved.location;
    g.window = saved.window;
  }
  assert.deepEqual(calls, [
    ["https://api.autoposter.ai/v1/w/wgt_8Kx2Lm/events", { event: "post_click", domain: "shop.example.com", platform: "tiktok" }],
    ["https://api.autoposter.ai/v1/w/wgt_8Kx2Lm/events", { event: "view", domain: "shop.example.com", sample: 0.1 }],
  ]);
});

test("style and accent reach the root; bad values fall back", () => {
  const d = fx("wgt_demo_grid");
  const html = renderHtml({ ...d, options: { ...d.options, style: "polaroid", accent: "#FFD60A" } });
  assert.match(html, /class="apai [^"]* s-polaroid"/);
  assert.match(html, /--ac:#FFD60A;--acf:#111;/);
  const bad = renderHtml({ ...d, options: { ...d.options, style: "neon", accent: "red;}" } });
  assert.match(bad, / s-clean"/);
  assert.doesNotMatch(bad, /--ac:/);
});

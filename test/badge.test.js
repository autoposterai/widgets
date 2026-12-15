import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { badgeHtml, badgeHref, renderHtml, STRINGS, lang } from "../src/render.js";

const base = {
  id: "wgt_8Kx2Lm",
  preset: "instagram-feed",
  language: "en",
  badge: true,
  badgeUrl: "https://autoposter.ai/widgets/instagram-feed?utm_source=widget&utm_medium=badge&utm_campaign=instagram-feed&ref=wgt_8Kx2Lm",
  posts: [],
};

test("badge shows only when the server sets badge: true", () => {
  assert.match(badgeHtml(base), /class="badge"/);
  for (const badge of [false, undefined, "true", 1]) assert.equal(badgeHtml({ ...base, badge }), "", String(badge));
  assert.doesNotMatch(renderHtml({ ...base, badge: false }), /badge/);
});

test("badge link follows the Badge spec", () => {
  const html = badgeHtml(base);
  assert.match(html, /href="https:\/\/autoposter\.ai\/widgets\/instagram-feed\?utm_source=widget&amp;utm_medium=badge&amp;utm_campaign=instagram-feed&amp;ref=wgt_8Kx2Lm"/);
  assert.match(html, /target="_blank" rel="nofollow noopener"/);
  assert.match(html, /<img src="https:\/\/cdn\.autoposter\.ai\/widgets\/v1\/logo\.png" width="14" height="14" alt="">Powered by Auto Poster AI<\/a>/);
  assert.match(renderHtml(base), /<div class="ft"><a class="badge"/); // under the posts, not over them
});

test("badge falls back to a safe default link when badgeUrl is missing or unsafe", () => {
  const want = "https://autoposter.ai/widgets/instagram-feed?utm_source=widget&utm_medium=badge&utm_campaign=instagram-feed&ref=wgt_8Kx2Lm";
  assert.equal(badgeHref({ ...base, badgeUrl: undefined }), want);
  assert.equal(badgeHref({ ...base, badgeUrl: "javascript:alert(1)" }), want);
});

const CORE_I18N = new URL("../../core/src/i18n/index.ts", import.meta.url);

// Cross-checks the app's locale list, which only exists inside the monorepo.
test("badge text is localized for all 10 app languages", { skip: !existsSync(CORE_I18N) && "needs the monorepo" }, () => {
  const core = readFileSync(CORE_I18N, "utf8");
  const locales = [...core.match(/SUPPORTED_LOCALES = \[([^\]]+)\]/)[1].matchAll(/"(\w+)"/g)].map((m) => m[1]);
  assert.equal(locales.length, 10);
  assert.deepEqual(Object.keys(STRINGS).sort(), [...locales].sort());
  for (const l of locales) {
    assert.equal(STRINGS[l].length, 18, l);
    assert.match(STRINGS[l][7], /\{p\}/, l);
    assert.match(STRINGS[l][0], /Auto Poster AI/, l);
    assert.match(badgeHtml({ ...base, language: l }), new RegExp(STRINGS[l][0]));
  }
  assert.match(badgeHtml({ ...base, language: "ja" }), /Auto Poster AIで作成/);
  assert.equal(lang("pt-BR"), "pt");
  assert.equal(lang("xx"), "en");
  assert.match(renderHtml({ ...base, language: "ar" }), /dir="rtl"/);
});

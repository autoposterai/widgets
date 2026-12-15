import { test } from "node:test";
import assert from "node:assert/strict";
import { renderHtml, popupHtml, headerHtml, countsHtml, normalize } from "../src/render.js";

const post = (i, extra = {}) => ({
  id: `p${i}`,
  accountId: "ig",
  platform: "instagram",
  url: `https://www.instagram.com/p/${i}/`,
  media: `https://cdn.example.com/${i}.jpg`,
  type: "image",
  caption: `Post ${i}`,
  postedAt: "2026-12-01T10:00:00Z",
  ...extra,
});
const account = { id: "ig", platform: "instagram", name: "Brand", username: "brand", avatar: "https://cdn.example.com/a.jpg", followers: 12300, url: "https://www.instagram.com/brand/" };
const widget = (extra = {}) => ({
  id: "wgt_x",
  layout: { kind: "grid", columns: 2, rows: 2 },
  accounts: [account],
  posts: Array.from({ length: 10 }, (_, i) => post(i, { likes: 1200, comments: 4 })),
  ...extra,
});

test("header shows the first account with followers and a Follow link", () => {
  const html = headerHtml(normalize(widget()));
  assert.match(html, /<b><bdi>Brand<\/bdi><\/b>/);
  assert.match(html, /@brand · 12\.3K followers/);
  assert.match(html, /class="fl" href="https:\/\/www\.instagram\.com\/brand\/"/);
  assert.equal(headerHtml(normalize(widget({ options: { header: false } }))), "");
});

test("counts show on hover and skip missing or zero values", () => {
  assert.match(countsHtml({ likes: 1200, comments: 4 }, "en"), /1\.2K.*4/);
  assert.equal(countsHtml({ likes: 0 }, "en"), "");
  assert.doesNotMatch(countsHtml({ views: 50, type: "image" }, "en"), /50/);
  assert.doesNotMatch(renderHtml(widget({ options: { counts: false } })), /class="cnt"/);
});

test("Show more hides posts past columns × rows and is left out when all fit", () => {
  const html = renderHtml(widget());
  assert.equal(html.split('class="post more"').length - 1, 6);
  assert.match(html, /class="mb"/);
  assert.doesNotMatch(renderHtml(widget({ posts: [post(1)] })), /class="mb"/);
  assert.doesNotMatch(renderHtml(widget({ options: { loadMore: false } })), /class="mb"/);
});

test("popup has the full caption, counts, link out and wraps around", () => {
  const html = popupHtml(widget({ posts: [post(0, { caption: "Full caption\nline 2", likes: 5 }), post(1)] }), 0);
  assert.match(html, /role="dialog"/);
  assert.match(html, /Full caption\nline 2/);
  assert.match(html, /class="out" href="https:\/\/www\.instagram\.com\/p\/0\/"[^>]*>View on Instagram</);
  assert.match(html, /data-go="1"/);
  assert.equal(popupHtml(widget(), 99), "");
});

test("popup escapes captions and drops unsafe links", () => {
  const html = popupHtml(widget({ posts: [post(0, { caption: "<img onerror=x>", url: "javascript:alert(1)" })] }), 0);
  assert.doesNotMatch(html, /<img onerror/);
  assert.doesNotMatch(html, /javascript:/);
  assert.doesNotMatch(html, /class="out"/);
});

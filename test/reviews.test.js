import { test } from "node:test";
import assert from "node:assert/strict";
import { renderHtml, summaryHtml, starsHtml, normalize, STRINGS } from "../src/render.js";

const review = (i, extra = {}) => ({
  id: `r${i}`,
  source: "google_business",
  author: `Person ${i}`,
  avatar: `https://lh3.googleusercontent.com/${i}`,
  rating: 5,
  text: `Great place ${i}`,
  createdAt: "2026-11-20T10:00:00Z",
  ...extra,
});
const gbp = { source: "google_business", name: "Cafe", rating: 4.6, count: 1234, url: "https://search.google.com/local/writereview?placeid=X" };
const widget = (extra = {}) => ({
  id: "wgt_r",
  type: "reviews",
  preset: "reviews",
  layout: { kind: "grid", columns: 3, rows: 1 },
  summaries: [gbp],
  reviews: Array.from({ length: 5 }, (_, i) => review(i)),
  ...extra,
});

test("every language has the review strings", () => {
  for (const [l, s] of Object.entries(STRINGS)) assert.equal(s.length, 18, l);
  for (const s of Object.values(STRINGS)) {
    assert.match(s[9], /\{n\}/);
    assert.match(s[17], /\{n\}/);
    assert.match(s[12], /Facebook/);
    assert.match(s[13], /App Store/);
    assert.match(s[14], /Google Play/);
  }
});

test("type or layout reviews renders review cards, not posts", () => {
  const html = renderHtml(widget());
  assert.match(html, /l-grid/);
  assert.equal(html.split('class="rv').length - 1, 5);
  assert.doesNotMatch(html, /class="post/);
  assert.match(html, /Great place 0/);
  assert.equal(normalize(widget({ type: "feed", layout: { kind: "reviews" } })).type, "reviews");
  assert.equal(normalize(widget({ type: "feed", layout: { kind: "reviews" } })).layout.kind, "grid");
});

test("cards past the first page are hidden behind Show more", () => {
  const html = renderHtml(widget());
  assert.equal(html.split('class="rv more"').length - 1, 2);
  assert.match(html, /class="mb"/);
});

test("Google summary shows rating, count and Review us on Google", () => {
  const html = summaryHtml(normalize(widget()));
  // One source keeps the account name next to its rating.
  assert.match(html, /class="sm one"/);
  assert.match(html, /<b>Cafe<\/b>/);
  assert.match(html, /class="rn">4\.6</);
  assert.match(html, /1\.2K reviews/);
  assert.match(html, /href="https:\/\/search\.google\.com\/local\/writereview\?placeid=X"[^>]*>Review us on Google</);
  assert.match(summaryHtml(normalize(widget({ language: "de" }))), /class="rn">4,6</);
  assert.equal(summaryHtml(normalize(widget({ summaries: [{ ...gbp, count: 0, url: "" }] }))), "");
  assert.equal(summaryHtml(normalize(widget({ options: { header: false } }))), "");
  assert.doesNotMatch(summaryHtml(normalize(widget({ summaries: [{ ...gbp, url: "javascript:alert(1)" }] }))), /class="fl"/);
});

test("one combined header: weighted rating, total count, one CTA, other sources as icon links", () => {
  const html = summaryHtml(
    normalize(
      widget({
        summaries: [
          gbp,
          { source: "facebook", name: "Cafe Page", recommend: 92, count: 25, url: "https://www.facebook.com/1/reviews" },
          { source: "facebook", name: "Other Page", count: 0, url: "https://www.facebook.com/2/reviews" },
          { source: "app_store", name: "Cafe App", rating: 4.4, count: 310, url: "https://apps.apple.com/app/id1?action=write-review" },
          { source: "google_play", name: "Cafe App", rating: 0, count: 0, url: "https://play.google.com/store/apps/details?id=com.cafe" },
        ],
      }),
    ),
  );
  assert.equal(html.split('class="sm"').length - 1, 1);
  // Only the source with the most reviews gets the big button; the rest are icon links, one per source.
  assert.equal(html.split('class="fl"').length - 1, 1);
  assert.match(html, /class="fl"[^>]*>Review us on Google<\/a>/);
  assert.equal(html.split('class="pi sl"').length - 1, 3);
  assert.match(html, /aria-label="Recommend us on Facebook"/);
  assert.match(html, /aria-label="Rate us on the App Store"/);
  // Weighted over star sources only (GBP 4.6 x 128, App Store 4.4 x 310); Facebook counts toward the total.
  const avg = (4.6 * gbp.count + 4.4 * 310) / (gbp.count + 310);
  assert.match(html, new RegExp(`class="rn">${avg.toFixed(1)}<`));
  assert.match(html, />1.6K reviews</);
  assert.doesNotMatch(html, /Cafe Page|Other Page/);
});

test("the owner's pick gets the main button, even with fewer reviews", () => {
  const html = summaryHtml(
    normalize(
      widget({
        options: { reviewCta: "facebook" },
        summaries: [gbp, { source: "facebook", recommend: 90, count: 3, url: "https://www.facebook.com/1/reviews" }],
      }),
    ),
  );
  assert.match(html, /class="fl"[^>]*>Recommend us on Facebook<\/a>/);
  assert.match(html, /aria-label="Review us on Google"/);
});

test("Facebook-only header shows % recommend, and 1 review is singular", () => {
  const fbOnly = (count) =>
    summaryHtml(normalize(widget({ summaries: [{ source: "facebook", recommend: 80, count, url: "https://www.facebook.com/1/reviews" }] })));
  assert.match(fbOnly(4), /80% recommend<\/b><span class="rc">4 reviews/);
  assert.doesNotMatch(fbOnly(4), /class="st"/);
  assert.match(fbOnly(1), />1 review</);
});

test("Facebook cards show Recommends / Doesn't recommend, never stars", () => {
  const html = renderHtml(
    widget({
      reviews: [
        review(1, { source: "facebook", rating: undefined, recommends: true }),
        review(2, { source: "facebook", rating: undefined, recommends: false }),
      ],
    }),
  );
  assert.match(html, /class="rec">.*Recommends</);
  assert.match(html, /class="rec no">.*Doesn&#39;t recommend</);
  assert.doesNotMatch(html.split('class="track"')[1], /class="st"/);
  assert.match(html, /Nov 20, 2026 · Facebook/);
});

test("cards carry the source icon and label", () => {
  const html = renderHtml(widget({ reviews: [review(1, { source: "app_store", avatar: "" }), review(2, { source: "google_play" })] }));
  assert.match(html, /data-p="app_store"/);
  assert.match(html, /title="App Store"><svg/);
  assert.match(html, /· Google Play</);
});

test("stars clip to the rating and are labelled", () => {
  assert.match(starsHtml(4.5), /aria-label="4\.5\/5"><i style="width:90%">/);
  assert.match(starsHtml(9), /width:100%/);
  assert.match(starsHtml("x"), /width:0%/);
});

test("owner reply and escaping", () => {
  const html = renderHtml(widget({ reviews: [review(1, { text: "<script>x</script>", reply: { text: "Thanks!", createdAt: "2026-11-21T00:00:00Z" } })] }));
  assert.match(html, /Response from the owner<\/b>Thanks!/);
  assert.match(html, /&lt;script&gt;/);
  assert.doesNotMatch(html, /<script>/);
});

test("missing avatar falls back to the author's initial", () => {
  const html = renderHtml(widget({ reviews: [review(1, { avatar: "" })] }));
  assert.match(html, /<span class="av">P<\/span>/);
});

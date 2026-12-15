# Auto Poster AI widgets

Embeddable **social media feed**, **reviews** and **chat button** widgets for any website. Show your latest Instagram, TikTok, YouTube, LinkedIn, Facebook, Pinterest, Threads and Bluesky posts, or Google, Facebook and app store reviews, with one script tag.

![Social feed widget on a café website](screenshots/feed.jpg)

- Grid, masonry, slider, carousel, editorial, polaroid and pop layouts; light, dark or auto theme
- Shadow DOM, so your site's CSS can't break it (and it can't break yours)
- About 21 KB gzipped, no dependencies, lazy images with `srcset`
- Iframe mode for site builders that strip scripts, with auto-resize
- Floating WhatsApp / Instagram / Messenger / Telegram chat button
- Localized, accessible, works in SPAs (`MutationObserver` + `window.APAI.mount()`)

**Create a widget for free at [autoposter.ai/widgets](https://autoposter.ai/widgets)**. Connect your accounts, pick a layout, paste the snippet. Auto Poster AI keeps the feed JSON fresh on its CDN, so the widget never calls the social networks' APIs from your visitors' browsers.

Also available as WordPress plugins and Shopify apps: see [autoposter.ai/widgets](https://autoposter.ai/widgets).

## Screenshots

**Social feed** with like, comment and view counts, in a site's own colors:

![Social feed with cards and counts](screenshots/feed-cards.jpg)

**Post popup** with the full caption, video play and a link to the original post:

![Post popup](screenshots/popup.jpg)

**Reviews** from Google and Facebook with the combined rating and a "Review us" button:

![Reviews widget](screenshots/reviews.jpg)

**Chat button** that opens WhatsApp, Instagram, Messenger or Telegram:

![Chat button on desktop](screenshots/chat.jpg)

**On phones**, the feed and the chat button:

<p>
  <img src="screenshots/feed-mobile.jpg" alt="Social feed on a phone" width="300">
  <img src="screenshots/chat-mobile.jpg" alt="Chat button on a phone" width="300">
</p>

<sub>Sites, brands and reviews are made up. Photos: Unsplash (Unsplash License).</sub>

---

## How it works

Renders a widget from its JSON (`https://cdn.autoposter.ai/w/{widgetId}.json`, shape in the spec's "Widget JSON example").
No runtime dependencies; `npm install` pulls `esbuild` for the build.

```bash
npm run build # dist/ + gzip size check (fails over 30 KB)
npm test # node:test, no browser needed
npm run demo # http://localhost:4600 with fixture JSON
```

## Files

| Source | Built to | Served at |
|---|---|---|
| `src/embed.js` | `dist/embed.js` | `https://cdn.autoposter.ai/widgets/v1/embed.js` |
| `src/resize.js` | `dist/resize.js` | `https://cdn.autoposter.ai/widgets/v1/resize.js` |
| `assets/logo.png` | `dist/logo.png` | `https://cdn.autoposter.ai/widgets/v1/logo.png` (badge logo; embed.js loads it next to itself) |
| `src/iframe.js` | `dist/iframe.mjs` | import `renderPage(json)` server-side for `https://embed.autoposter.ai/{widgetId}` |
| `src/render.js` | (bundled) | pure HTML-string renderer shared by both |

## Install

```html
<div data-apai-widget="wgt_8Kx2Lm"></div>
<script src="https://cdn.autoposter.ai/widgets/v1/embed.js" async></script>
<!-- floating chat button, no div needed -->
<script src="https://cdn.autoposter.ai/widgets/v1/embed.js" data-apai-floating="wgt_C7hQ1z" async></script>
```

`<div class="apai-widget" data-widget-id="…">` (the spec's older snippet) also mounts.
Divs added later mount through a `MutationObserver`; `window.APAI.mount(el)` and `window.APAI.refresh()` exist for SPAs.
`data-apai-cdn` / `data-apai-api` on the script tag point at another host (the demo, staging).

## JSON fields beyond the spec example

All optional; embed.js works without them.

- `posts[].srcset`: `"https://…-320.webp 320w, https://…-640.webp 640w"`. Without it only `media` is used.
- `type: "chat"` with `chat: { channels: [{ platform: "whatsapp" | "instagram" | "messenger", url, label? }], title?, position?: "right" | "left" }`.

## Events

`navigator.sendBeacon(POST https://api.autoposter.ai/v1/w/{id}/events)` with a `text/plain` JSON body (no CORS preflight):
`{ event: "view" | "post_click" | "badge_click" | "chat_open", domain, platform?, url?, sample? }`.
Views are sampled in the browser at 10% and carry `sample: 0.1`. Inside the iframe, `domain` is the embedding page's host from `document.referrer`.

## Badge

Shown only when the JSON has `badge: true` (the server sets it from the plan). Link is `badgeUrl` (http/https only, otherwise a default
`/widgets/{preset}` URL with UTM tags), `target="_blank" rel="nofollow noopener"`, bottom-right under the posts, text in the widget's language.

## License

MIT

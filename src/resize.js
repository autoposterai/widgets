// https://cdn.autoposter.ai/widgets/v1/resize.js — add once to a page with Auto Poster AI iframes for auto-height.
addEventListener("message", (e) => {
  const m = e.data;
  if (!m || m.type !== "apai:resize" || !(m.height > 0)) return;
  // Only the iframe that sent the message is resized, so no other frame can change it.
  for (const f of document.getElementsByTagName("iframe")) {
    if (f.contentWindow === e.source) f.style.height = Math.min(Math.ceil(m.height), 20000) + "px";
  }
});

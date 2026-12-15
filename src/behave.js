// Interactivity shared by embed.js and the iframe page: arrows, chat menu, autoplay, popup, Show more, events.
import { popupHtml, normalize } from "./render.js";
export const VIEW_SAMPLE = 0.1;

// Beacon body is text/plain JSON so sendBeacon needs no CORS preflight.
export function send(api, id, event, extra) {
  if (!id || !navigator.sendBeacon) return;
  let domain = location.hostname;
  try {
    if (window.top !== window && document.referrer) domain = new URL(document.referrer).hostname;
  } catch {}
  const body = { event, domain, ...extra };
  if (event === "view") body.sample = VIEW_SAMPLE;
  navigator.sendBeacon(`${api}/v1/w/${encodeURIComponent(id)}/events`, JSON.stringify(body));
}

// `data` (the widget JSON) enables the popup; without it (iframe page) posts link straight out.
export function behave(root, api, rand = Math.random, data) {
  const el = root.querySelector(".apai");
  if (!el) return;
  const id = el.dataset.id;
  const ev = (e, x) => send(api, id, e, x);
  const d = data && normalize(data);
  const popup = d && d.options.popup;
  let opener = null;
  const page = el.querySelectorAll(".track>:not(.more)").length || 1; // one "Show more" reveals this many

  const close = () => {
    const pop = el.querySelector(".pop");
    if (!pop) return;
    pop.remove();
    document.removeEventListener("keydown", onKey);
    opener && opener.focus && opener.focus();
  };
  const open = (i) => {
    const old = el.querySelector(".pop");
    if (old) old.remove();
    el.insertAdjacentHTML("beforeend", popupHtml(d, i));
    const pop = el.querySelector(".pop");
    pop.querySelector(".x").focus();
    document.removeEventListener("keydown", onKey);
    document.addEventListener("keydown", onKey);
  };
  function onKey(e) {
    const pop = el.querySelector(".pop");
    if (!pop) return;
    if (e.key === "Escape") close();
    const dir = el.getAttribute("dir") === "rtl" ? -1 : 1;
    const go = e.key === "ArrowRight" ? ".next" : e.key === "ArrowLeft" ? ".prev" : "";
    const b = go && pop.querySelector(dir === 1 ? go : go === ".next" ? ".prev" : ".next");
    if (b) open(+b.dataset.go);
  }
  const track = el.querySelector(".track");
  const rtl = el.getAttribute("dir") === "rtl" ? -1 : 1;
  const step = (n) => track.scrollBy({ left: n * rtl * track.clientWidth });
  const atEnd = () => Math.abs(track.scrollLeft) + track.clientWidth >= track.scrollWidth - 4;

  el.addEventListener("click", (e) => {
    const pop = e.target.closest(".pop");
    if (pop) {
      const b = e.target.closest("button,a.out,a.pv");
      if (!b) return e.target === pop && close(); // backdrop
      if (b.matches(".x")) close();
      else if (b.dataset.go) open(+b.dataset.go);
      else ev("post_click", { postUrl: b.href });
      return;
    }
    const a = e.target.closest("a.post,a.badge,a.fab,button");
    if (!a) return;
    if (a.matches("a.post") && popup && !(e.metaKey || e.ctrlKey || e.shiftKey)) {
      e.preventDefault();
      opener = a;
      open(+a.dataset.i);
    } else if (a.matches("a.post")) ev("post_click", { postUrl: a.href });
    else if (a.matches(".mb")) {
      const hidden = el.querySelectorAll(".track>.more");
      [...hidden].slice(0, page).forEach((p) => p.classList.remove("more"));
      if (hidden.length <= page) a.parentElement.remove();
    }
    else if (a.matches("a.badge")) ev("badge_click");
    else if (a.matches(".prev")) step(-1);
    else if (a.matches(".next")) step(1);
    else if (a.matches("a.fab")) ev("chat_open"); // single channel: the bubble is the link
    else if (a.matches(".fab")) {
      const menu = el.querySelector(".menu");
      const open = menu.hidden;
      menu.hidden = !open;
      a.setAttribute("aria-expanded", String(open));
      if (open) ev("chat_open");
    }
  });

  if (el.classList.contains("l-carousel") && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let hover = false;
    el.addEventListener("mouseenter", () => (hover = true));
    el.addEventListener("mouseleave", () => (hover = false));
    setInterval(() => {
      if (hover || document.hidden) return;
      atEnd() ? track.scrollTo({ left: 0 }) : step(1);
    }, 5000);
  }

  if (rand() < VIEW_SAMPLE) ev("view");
}

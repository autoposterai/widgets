// https://cdn.autoposter.ai/widgets/v1/embed.js — mounts every div[data-apai-widget] into Shadow DOM.
import { renderHtml, CSS, CDN, API, ASSETS } from "./render.js";
import { behave } from "./behave.js";

(() => {
  if (window.APAI) return; // script pasted twice
  const script = document.currentScript || document.querySelector('script[src*="embed.js"]');
  const attr = (n) => script && script.getAttribute(n);
  // data-apai-cdn / data-apai-api override the hosts (demo page, staging).
  const cdn = (attr("data-apai-cdn") || CDN).replace(/\/$/, "");
  const api = (attr("data-apai-api") || API).replace(/\/$/, "");
  let assets = ASSETS;
  try {
    if (script && script.src) assets = new URL("./", script.src).href;
  } catch {}

  const SEL = "[data-apai-widget],.apai-widget[data-widget-id]";
  const mounted = new Set();
  const io =
    "IntersectionObserver" in window
      ? new IntersectionObserver(
          (es) => es.forEach((e) => e.isIntersecting && (io.unobserve(e.target), load(e.target))),
          { rootMargin: "300px" },
        )
      : null;

  async function load(el, fresh) {
    const id = el.getAttribute("data-apai-widget") || el.getAttribute("data-widget-id") || el.getAttribute("data-apai-floating");
    if (!id) return;
    try {
      const res = await fetch(`${cdn}/w/${encodeURIComponent(id)}.json${fresh ? `?t=${Date.now()}` : ""}`);
      if (!res.ok) throw new Error(res.status);
      const data = await res.json();
      const root = el.shadowRoot || el.attachShadow({ mode: "open" });
      root.innerHTML = `<style>:host{display:block;width:100%}${CSS}</style>${renderHtml(data, { assets })}`;
      behave(root, api, undefined, data);
    } catch (e) {
      console.warn("[Auto Poster AI] widget " + id + " failed to load", e);
    }
  }

  function mount(el) {
    if (!el || mounted.has(el)) return;
    mounted.add(el);
    io && !el.hasAttribute("data-apai-floating") ? io.observe(el) : load(el);
  }

  const scan = (n) => {
    if (n.nodeType !== 1) return;
    if (n.matches(SEL)) mount(n);
    n.querySelectorAll(SEL).forEach(mount);
  };

  window.APAI = {
    mount,
    refresh: () => mounted.forEach((el) => el.shadowRoot && load(el, true)),
  };

  const start = () => {
    scan(document.body);
    const f = attr("data-apai-floating");
    if (f) {
      const host = document.createElement("div");
      host.setAttribute("data-apai-floating", f);
      document.body.appendChild(host);
      mount(host);
    }
    new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach(scan))).observe(document.body, {
      childList: true,
      subtree: true,
    });
  };
  document.body ? start() : document.addEventListener("DOMContentLoaded", start);
})();

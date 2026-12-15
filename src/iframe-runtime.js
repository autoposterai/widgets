// Inlined into the iframe page: wires behaviour and reports height to resize.js on the parent page.
import { behave } from "./behave.js";

const api = document.documentElement.getAttribute("data-api");
behave(document, api);
const el = document.querySelector(".apai");
const post = () =>
  parent.postMessage({ type: "apai:resize", id: el && el.dataset.id, height: document.body.offsetHeight }, "*");
new ResizeObserver(post).observe(document.body);
addEventListener("load", post);
